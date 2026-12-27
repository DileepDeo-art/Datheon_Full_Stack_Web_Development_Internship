/**
 * Centralized Backend API Client for NEXUS WEATHER — OMEGA X
 * Reads VITE_API_BASE_URL (defaults to local FastAPI server).
 * Uses an anonymous browser-generated X-User-Id header to partition
 * favorites & search history (NOT authentication).
 */

const RAW_BASE =
  (typeof import.meta !== "undefined" && import.meta.env?.VITE_API_BASE_URL) ||
  "http://localhost:8000";

export const API_BASE_URL = String(RAW_BASE).replace(/\/+$/, "");

const ANON_USER_KEY = "ox_anon_user_id_v1";
const REQUEST_TIMEOUT_MS = 14000;

export function getAnonymousUserId() {
  if (typeof window === "undefined") return "server_ssr_placeholder";
  try {
    let existing = localStorage.getItem(ANON_USER_KEY);
    if (existing && /^[a-zA-Z0-9_-]{8,64}$/.test(existing)) {
      return existing;
    }
    const randomPart =
      typeof crypto !== "undefined" && crypto.randomUUID
        ? crypto.randomUUID().replace(/-/g, "")
        : `${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 12)}`;
    existing = `ox_${randomPart}`.slice(0, 48);
    localStorage.setItem(ANON_USER_KEY, existing);
    return existing;
  } catch {
    return "ox_ephemeral_browser_id";
  }
}

export class ApiClientError extends Error {
  constructor(message, code = "UNKNOWN", status = null) {
    super(message);
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
  }
}

export async function apiRequest(
  path,
  { method = "GET", params = null, body = null, signal = null, includeUserId = false } = {}
) {
  const url = new URL(`${API_BASE_URL}${path}`);
  if (params && typeof params === "object") {
    Object.entries(params).forEach(([k, v]) => {
      if (v !== null && v !== undefined && v !== "") {
        url.searchParams.set(k, String(v));
      }
    });
  }

  const controller = new AbortController();
  let timedOut = false;
  const timer = setTimeout(() => {
    timedOut = true;
    controller.abort();
  }, REQUEST_TIMEOUT_MS);

  const onAbort = () => controller.abort();
  if (signal) {
    if (signal.aborted) {
      clearTimeout(timer);
      throw new ApiClientError("Request cancelled.", "ABORTED");
    }
    signal.addEventListener("abort", onAbort, { once: true });
  }

  const headers = { Accept: "application/json" };
  if (body !== null) headers["Content-Type"] = "application/json";
  if (includeUserId) headers["X-User-Id"] = getAnonymousUserId();

  try {
    const response = await fetch(url.toString(), {
      method,
      headers,
      body: body !== null ? JSON.stringify(body) : undefined,
      signal: controller.signal,
    });

    if (response.status === 204) return null;

    const raw = await response.text();
    let data = null;
    if (raw) {
      try {
        data = JSON.parse(raw);
      } catch {
        throw new ApiClientError(
          "Backend returned an invalid JSON response.",
          "INVALID_DATA",
          response.status
        );
      }
    }

    if (!response.ok) {
      const msg =
        data?.error?.message ||
        data?.detail ||
        `Backend request failed (HTTP ${response.status}).`;
      const code =
        data?.error?.code ||
        (response.status === 429
          ? "RATE_LIMIT"
          : response.status === 404
            ? "NOT_FOUND"
            : response.status === 422
              ? "INVALID_COORDS"
              : "NETWORK");
      throw new ApiClientError(msg, code, response.status);
    }

    return data;
  } catch (err) {
    if (err instanceof ApiClientError) throw err;
    if (err?.name === "AbortError") {
      if (timedOut) {
        throw new ApiClientError(
          "Weather backend request timed out. Please retry.",
          "TIMEOUT"
        );
      }
      throw new ApiClientError("Request cancelled.", "ABORTED");
    }
    throw new ApiClientError(
      "Unable to reach NEXUS Weather backend. Ensure the FastAPI server is running.",
      "NETWORK"
    );
  } finally {
    clearTimeout(timer);
    if (signal) signal.removeEventListener("abort", onAbort);
  }
}
