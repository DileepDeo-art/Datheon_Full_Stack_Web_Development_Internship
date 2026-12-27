import asyncio
import time
from collections.abc import Awaitable, Callable
from dataclasses import dataclass
from typing import Any


@dataclass
class CacheEntry:
    value: Any
    created_at: float
    expires_at: float


@dataclass
class CacheResult:
    value: Any
    status: str  # "hit" | "miss" | "stale"
    cached_at: float
    expires_at: float
    age_seconds: float
    ttl_seconds: int


class AsyncTTLCache:
    """In-memory async TTL cache with single-flight coalescing & stale fallback."""

    def __init__(self, max_entries: int = 512) -> None:
        self._entries: dict[str, CacheEntry] = {}
        self._locks: dict[str, asyncio.Lock] = {}
        self._guard = asyncio.Lock()
        self._max_entries = max_entries
        self.hits = 0
        self.misses = 0
        self.stale_served = 0

    async def _get_lock(self, key: str) -> asyncio.Lock:
        async with self._guard:
            lock = self._locks.get(key)
            if lock is None:
                lock = asyncio.Lock()
                self._locks[key] = lock
            return lock

    def _evict_if_needed(self) -> None:
        if len(self._entries) <= self._max_entries:
            return
        # Remove earliest expiring entries first
        ordered = sorted(self._entries.items(), key=lambda item: item[1].expires_at)
        for key, _ in ordered[: len(self._entries) - self._max_entries]:
            self._entries.pop(key, None)

    async def get_or_fetch(
        self,
        key: str,
        ttl_seconds: int,
        fetcher: Callable[[], Awaitable[Any]],
        *,
        force_refresh: bool = False,
        allow_stale_on_error: bool = True,
    ) -> CacheResult:
        now = time.time()
        entry = self._entries.get(key)

        if not force_refresh and entry is not None and entry.expires_at > now:
            self.hits += 1
            return CacheResult(
                value=entry.value,
                status="hit",
                cached_at=entry.created_at,
                expires_at=entry.expires_at,
                age_seconds=round(max(0.0, now - entry.created_at), 1),
                ttl_seconds=ttl_seconds,
            )

        lock = await self._get_lock(key)
        async with lock:
            # Re-check after acquiring per-key lock (concurrent request coalescing)
            now = time.time()
            entry = self._entries.get(key)
            if not force_refresh and entry is not None and entry.expires_at > now:
                self.hits += 1
                return CacheResult(
                    value=entry.value,
                    status="hit",
                    cached_at=entry.created_at,
                    expires_at=entry.expires_at,
                    age_seconds=round(max(0.0, now - entry.created_at), 1),
                    ttl_seconds=ttl_seconds,
                )

            try:
                value = await fetcher()
            except Exception:
                if allow_stale_on_error and entry is not None:
                    self.stale_served += 1
                    return CacheResult(
                        value=entry.value,
                        status="stale",
                        cached_at=entry.created_at,
                        expires_at=entry.expires_at,
                        age_seconds=round(max(0.0, now - entry.created_at), 1),
                        ttl_seconds=ttl_seconds,
                    )
                raise

            fetched_at = time.time()
            expires_at = fetched_at + max(1, ttl_seconds)
            self._entries[key] = CacheEntry(
                value=value,
                created_at=fetched_at,
                expires_at=expires_at,
            )
            self._evict_if_needed()
            self.misses += 1
            return CacheResult(
                value=value,
                status="miss",
                cached_at=fetched_at,
                expires_at=expires_at,
                age_seconds=0.0,
                ttl_seconds=ttl_seconds,
            )

    def clear(self) -> None:
        self._entries.clear()
        self.hits = 0
        self.misses = 0
        self.stale_served = 0

    def stats(self) -> dict[str, Any]:
        now = time.time()
        active = sum(1 for e in self._entries.values() if e.expires_at > now)
        stale = len(self._entries) - active
        return {
            "entries": len(self._entries),
            "active_entries": active,
            "expired_entries": stale,
            "hits": self.hits,
            "misses": self.misses,
            "stale_served": self.stale_served,
        }


cache = AsyncTTLCache()
