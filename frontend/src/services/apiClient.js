import axios from "axios";

// In production the frontend calls "/api" on its own domain and Vercel forwards
// it to the backend (see vercel.json), so the auth cookie stays first-party.
const baseURL = import.meta.env.VITE_API_BASE_URL || (import.meta.env.PROD ? "/api" : "http://localhost:5000/api");

// Free hosting puts the API to sleep when idle; waking it can take about a minute.
const REQUEST_TIMEOUT_MS = 100000;
const SLOW_AFTER_MS = 4000;

// Authentication uses an HttpOnly cookie set by the API; no token is stored in JS.
const apiClient = axios.create({
    baseURL,
    headers: { "Content-Type": "application/json" },
    withCredentials: true,
    timeout: REQUEST_TIMEOUT_MS,
});

// Tell the UI when requests are slow so it can explain the wait.
let slowRequests = 0;
const emitSlow = () => {
    if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("vcode:server-slow", { detail: { pending: slowRequests } }));
    }
};

// Code execution waits on Judge0 and is often a few seconds long by itself;
// the workspace already shows its own "Running..." state for those.
const executionRequest = /\/submissions\/(run|run-batch|submit)$|\/(status|judge-status)$/;

const startSlowTimer = (config) => {
    if (executionRequest.test(config.url || "")) return config;
    config.__slowTimer = setTimeout(() => {
        config.__isSlow = true;
        slowRequests += 1;
        emitSlow();
    }, SLOW_AFTER_MS);
    return config;
};

const clearSlowTimer = (config) => {
    if (!config) return;
    clearTimeout(config.__slowTimer);
    if (config.__isSlow) {
        config.__isSlow = false;
        slowRequests = Math.max(0, slowRequests - 1);
        emitSlow();
    }
};

const authEndpoints = ["/auth/login", "/auth/signup", "/auth/logout", "/auth/me"];

apiClient.interceptors.request.use(startSlowTimer);

apiClient.interceptors.response.use(
    (response) => {
        clearSlowTimer(response.config);
        return response;
    },
    (error) => {
        clearSlowTimer(error.config);

        const status = error.response?.status;
        const requestUrl = error.config?.url || "";
        const isAuthEndpoint = authEndpoints.some((endpoint) => requestUrl.endsWith(endpoint));

        // 401 = session expired; 403 with deactivation = account disabled mid-session.
        const deactivated = status === 403 && /deactivated/i.test(error.response?.data?.message || "");

        if ((status === 401 || deactivated) && !isAuthEndpoint && typeof window !== "undefined") {
            window.dispatchEvent(new Event("vcode:session-expired"));
        }

        return Promise.reject(error);
    }
);

export default apiClient;
