import re
import time
from collections import defaultdict, deque

from fastapi import Header, HTTPException, Request, status

from app.config import get_settings

# Anonymous client IDs are NOT authentication — only data-partitioning keys
USER_ID_PATTERN = re.compile(r"^[a-zA-Z0-9_-]{8,64}$")


def resolve_user_id(x_user_id: str | None = Header(default=None, alias="X-User-Id")) -> str:
    if not x_user_id:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Missing X-User-Id anonymous browser identifier header.",
        )
    cleaned = x_user_id.strip()
    if not USER_ID_PATTERN.match(cleaned):
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Invalid X-User-Id format. Expected 8-64 alphanumeric, '_' or '-' characters.",
        )
    return cleaned


class SlidingWindowRateLimiter:
    def __init__(self, max_requests: int, window_seconds: int) -> None:
        self.max_requests = max_requests
        self.window_seconds = window_seconds
        self._hits: dict[str, deque[float]] = defaultdict(deque)

    def check(self, client_key: str) -> tuple[bool, int]:
        now = time.monotonic()
        cutoff = now - self.window_seconds
        bucket = self._hits[client_key]
        while bucket and bucket[0] <= cutoff:
            bucket.popleft()
        if len(bucket) >= self.max_requests:
            retry_after = max(1, int(self.window_seconds - (now - bucket[0])))
            return False, retry_after
        bucket.append(now)
        return True, 0

    def reset(self) -> None:
        self._hits.clear()


_settings = get_settings()
rate_limiter = SlidingWindowRateLimiter(
    max_requests=_settings.rate_limit_requests,
    window_seconds=_settings.rate_limit_window_seconds,
)


def get_client_ip(request: Request) -> str:
    # Only use direct peer address (avoid spoofable X-Forwarded-For unless behind trusted proxy config)
    return request.client.host if request.client else "unknown"
