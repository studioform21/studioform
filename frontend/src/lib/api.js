import axios from "axios";

const getBaseURL = () => {
    if (process.env.REACT_APP_BACKEND_URL) {
        return process.env.REACT_APP_BACKEND_URL;
    }
    if (typeof window !== "undefined" && (window.location.hostname === "localhost" || window.location.hostname === "127.0.0.1")) {
        return "http://localhost:5000";
    }
    return "https://studioform.onrender.com";
};

export const API = `${getBaseURL()}/api`;
export const http = axios.create({ baseURL: API });

export async function apiFetch(path, options = {}) {
    const cleanPath = path.startsWith("/") ? path : `/${path}`;
    const primaryUrl = `${API}${cleanPath}`;
    const canFallbackToSameOrigin =
        typeof window !== "undefined" &&
        !window.location.hostname.includes("localhost") &&
        !window.location.hostname.includes("127.0.0.1") &&
        !primaryUrl.startsWith("/api");

    try {
        const res = await fetch(primaryUrl, options);
        if (canFallbackToSameOrigin && (res.status === 502 || res.status === 503 || res.status === 404)) {
            const clone = res.clone();
            const body = await clone.json().catch(() => null);
            if (res.status !== 404 || body?.detail === "Not Found") {
                const fallbackRes = await fetch(`/api${cleanPath}`, options);
                if (fallbackRes.ok || fallbackRes.status < 500) {
                    return fallbackRes;
                }
            }
        }
        return res;
    } catch (err) {
        if (canFallbackToSameOrigin) {
            return fetch(`/api${cleanPath}`, options);
        }
        throw err;
    }
}
