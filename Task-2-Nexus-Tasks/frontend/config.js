// ==========================================
// NEXUS TASKS — CENTRAL API CONFIGURATION
// ==========================================
// Reads VITE_API_URL at build time (Vite / Vercel) or an explicit runtime
// window.NEXUS_API_URL override. Falls back to local FastAPI only on loopback.

function resolveApiUrl() {
    const viteEnvUrl = (import.meta.env?.VITE_API_URL || "").trim();
    if (viteEnvUrl) {
        return viteEnvUrl.replace(/\/+$/, "");
    }

    const runtimeUrl = (window.NEXUS_API_URL || "").trim();
    if (runtimeUrl) {
        return runtimeUrl.replace(/\/+$/, "");
    }

    const host = window.location.hostname;
    const isLocalHost =
        host === "localhost" ||
        host === "127.0.0.1" ||
        host === "::1" ||
        host === "";

    if (isLocalHost) {
        return "http://127.0.0.1:8000";
    }

    return "";
}

export const API_BASE_URL = resolveApiUrl();

// Preserve global reference for any script checking window.NEXUS_API_URL
window.NEXUS_API_URL = API_BASE_URL;
