import axios from "axios";

/**
 * ============================================================================
 * AXIOS HTTP API CLIENT
 * ============================================================================
 * Centralized API client targeting the Express backend at http://localhost:5001/api
 */
const API_BASE_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5001/api";

export const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
  timeout: 10000,
});

// Request Interceptor: Attach JWT Token if stored in localStorage
api.interceptors.request.use(
  (config) => {
    if (typeof window !== "undefined") {
      const token = localStorage.getItem("keepbirr_token");
      if (token) {
        config.headers.Authorization = `Bearer ${token}`;
      }
    }
    return config;
  },
  (error) => Promise.reject(error)
);

function formatApiError(error) {
  if (!error.response) {
    if (error.code === "ECONNABORTED") {
      return `Request timeout: Server at ${API_BASE_URL} took too long to respond.`;
    }
    if (error.code === "ERR_NETWORK" || error.message === "Network Error") {
      return `Network Error: Cannot reach server at ${API_BASE_URL}. Make sure the backend is running.`;
    }
    return error.message || "Network Error: Unable to connect to the server.";
  }

  const { status, data } = error.response;
  const endpoint = error.config
    ? `${(error.config.method || "GET").toUpperCase()} ${error.config.url}`
    : "";
  const serverMsg = data?.error || data?.message;
  const details = Array.isArray(data?.errors)
    ? data.errors.map((e) => e.message || e).join(", ")
    : Array.isArray(data?.issues)
      ? data.issues.map((i) => `${i.path?.join(".") || "field"}: ${i.message}`).join(", ")
      : "";

  const statusLabels = {
    400: "Bad Request",
    401: "Unauthorized",
    403: "Forbidden",
    404: "Not Found",
    409: "Conflict",
    422: "Validation Error",
    429: "Too Many Requests",
    500: "Internal Server Error",
    502: "Bad Gateway",
    503: "Service Unavailable",
  };

  const label = statusLabels[status] || (status >= 500 ? "Server Error" : "Request Error");
  const detail = details || serverMsg || error.message || "Unexpected error";
  return endpoint
    ? `${label} (${status}) on ${endpoint}: ${detail}`
    : `${label} (${status}): ${detail}`;
}

// Response Interceptor: Normalize API error messages
api.interceptors.response.use(
  (response) => response.data,
  (error) => {
    const status = error.response?.status;
    if (
      status === 401 &&
      typeof window !== "undefined" &&
      !window.location.pathname.startsWith("/login")
    ) {
      localStorage.removeItem("keepbirr_token");
      localStorage.removeItem("keepbirr_user");
      window.location.replace("/login");
    }

    const formattedError = new Error(formatApiError(error));
    formattedError.status = status;
    formattedError.code = error.code;
    return Promise.reject(formattedError);
  }
);

export default api;
