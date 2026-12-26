import { API_BASE_URL } from "./config.js";

const DEFAULT_TIMEOUT_MS = 15000;

export function formatApiDetail(detail, fallback = "Request failed. Please try again.") {
    if (!detail) return fallback;

    if (typeof detail === "string") {
        return detail;
    }

    if (Array.isArray(detail)) {
        const messages = detail
            .map((item) => {
                if (typeof item === "string") return item;
                if (item && typeof item.msg === "string") {
                    const field = Array.isArray(item.loc)
                        ? item.loc.filter((part) => part !== "body").join(".")
                        : "";
                    const cleanMsg = item.msg.replace(/^Value error,\s*/i, "");
                    return field ? `${field}: ${cleanMsg}` : cleanMsg;
                }
                return null;
            })
            .filter(Boolean);

        if (messages.length) {
            return messages.join(" • ");
        }
    }

    return fallback;
}

export async function parseResponseSafely(response) {
    if (response.status === 204) {
        return { data: null, isJson: true, rawText: "" };
    }

    const contentType = (response.headers.get("content-type") || "").toLowerCase();
    const rawText = await response.text();

    if (!rawText || !rawText.trim()) {
        return { data: null, isJson: false, rawText: "" };
    }

    if (contentType.includes("application/json")) {
        try {
            return { data: JSON.parse(rawText), isJson: true, rawText };
        } catch {
            return { data: null, isJson: false, rawText };
        }
    }

    // Attempt parse only if payload looks like JSON; otherwise keep as non-JSON text
    const trimmed = rawText.trim();
    if (trimmed.startsWith("{") || trimmed.startsWith("[")) {
        try {
            return { data: JSON.parse(trimmed), isJson: true, rawText };
        } catch {
            return { data: null, isJson: false, rawText };
        }
    }

    return { data: null, isJson: false, rawText };
}

export async function apiFetch(endpoint, options = {}) {
    if (!API_BASE_URL) {
        const error = new Error(
            "API URL is not configured. Set VITE_API_URL in your deployment environment."
        );
        error.isConfigError = true;
        throw error;
    }

    const { timeoutMs = DEFAULT_TIMEOUT_MS, headers = {}, token, ...rest } = options;
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

    const requestHeaders = {
        Accept: "application/json",
        ...headers
    };

    if (rest.body !== undefined && !requestHeaders["Content-Type"]) {
        requestHeaders["Content-Type"] = "application/json";
    }

    if (token) {
        requestHeaders.Authorization = `Bearer ${token}`;
    }

    let response;
    try {
        response = await fetch(`${API_BASE_URL}${endpoint}`, {
            ...rest,
            headers: requestHeaders,
            signal: controller.signal
        });
    } catch (err) {
        clearTimeout(timeoutId);
        if (err.name === "AbortError") {
            const timeoutError = new Error(
                "Server request timed out. Please verify the backend is running and try again."
            );
            timeoutError.isNetworkError = true;
            throw timeoutError;
        }
        const netError = new Error(
            "Cannot reach the NEXUS backend server. Please make sure the API is running."
        );
        netError.isNetworkError = true;
        throw netError;
    } finally {
        clearTimeout(timeoutId);
    }

    const { data, isJson } = await parseResponseSafely(response);

    if (!response.ok) {
        const defaultMsg =
            response.status === 401
                ? "Invalid credentials or expired session."
                : response.status === 404
                    ? "Requested resource was not found."
                    : response.status >= 500
                        ? "Server error occurred. Please try again later."
                        : `Request failed (HTTP ${response.status}).`;

        const errorMessage = data
            ? formatApiDetail(data.detail || data.message, defaultMsg)
            : defaultMsg;

        const apiError = new Error(errorMessage);
        apiError.status = response.status;
        apiError.data = data;
        throw apiError;
    }

    if (response.status !== 204 && !isJson) {
        const formatError = new Error(
            "Received an unexpected empty or non-JSON response from the server. Check your API URL configuration."
        );
        formatError.status = response.status;
        throw formatError;
    }

    return data;
}
