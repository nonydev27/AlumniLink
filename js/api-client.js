/**
 * AlumniLink — Centralized API Communication Client
 * Provides normalized HTTP operations, configurable base URLs, adaptable auth credentials,
 * and robust network/HTTP error handling.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};

  // Global configuration hook with sensible defaults for local development
  window.AlumniLinkConfig = Object.assign(
    {
      apiBaseUrl: "", // Empty default allows relative proxy or explicit developer configuration
      authScheme: "cookie", // "cookie" (credentials: 'include') or "bearer" (Authorization header)
      tokenGetter: null, // Optional function: () => token
      timeoutMs: 15000,
      isDemoMode: true, // Explicit flag: when true, services can fall back to local demo data
      onUnauthorized: function () {
        console.warn("[AlumniLink ApiClient] Received 401 Unauthorized response.");
        // Developer can hook page redirect or modal login trigger here
      }
    },
    window.AlumniLinkConfig || {}
  );

  /**
   * Returns true only when a non-empty API base URL is configured.
   * Does not imply the backend is reachable or connected.
   * @returns {boolean}
   */
  window.AlumniLink.isBackendConfigured = function () {
    const cfg = window.AlumniLinkConfig;
    return Boolean(cfg && typeof cfg.apiBaseUrl === "string" && cfg.apiBaseUrl.trim().length > 0);
  };

  class ApiError extends Error {
    constructor(message, status = 0, code = "UNKNOWN_ERROR", details = null) {
      super(message);
      this.name = "ApiError";
      this.status = status;
      this.code = code;
      this.details = details;
    }
  }

  /**
   * Core request dispatcher.
   * @param {string} endpoint - API path (e.g. "/api/v1/profile")
   * @param {Object} options - Fetch options
   * @returns {Promise<any>} Parsed response data
   */
  async function request(endpoint, options = {}) {
    const config = window.AlumniLinkConfig;
    const url = endpoint.startsWith("http://") || endpoint.startsWith("https://")
      ? endpoint
      : `${config.apiBaseUrl}${endpoint}`;

    const headers = new Headers(options.headers || {});
    if (!headers.has("Accept")) {
      headers.set("Accept", "application/json");
    }

    if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    // Adaptable Authentication Configuration
    const fetchOptions = {
      method: options.method || "GET",
      headers: headers,
      body: options.body
    };

    if (config.authScheme === "cookie") {
      fetchOptions.credentials = "include";
    } else if (config.authScheme === "bearer") {
      const token = typeof config.tokenGetter === "function" ? config.tokenGetter() : null;
      if (token) {
        headers.set("Authorization", `Bearer ${token}`);
      }
    }

    // Abort controller for network timeouts
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), config.timeoutMs || 15000);
    fetchOptions.signal = controller.signal;

    try {
      const response = await fetch(url, fetchOptions);
      clearTimeout(timeoutId);

      // Handle HTTP 401 Unauthorized
      if (response.status === 401) {
        if (typeof config.onUnauthorized === "function") {
          config.onUnauthorized();
        }
        throw new ApiError("Authentication session expired or invalid.", 401, "UNAUTHORIZED");
      }

      // Check HTTP error status
      if (!response.ok) {
        let errData = null;
        try {
          errData = await response.json();
        } catch (_) {
          errData = null;
        }

        const msg = (errData && (errData.message || errData.error)) ||
          `Request failed with HTTP status ${response.status} (${response.statusText})`;
        const code = (errData && errData.code) || `HTTP_${response.status}`;

        throw new ApiError(msg, response.status, code, errData);
      }

      // Handle HTTP 204 No Content
      if (response.status === 204) {
        return null;
      }

      const contentType = response.headers.get("content-type");
      if (contentType && contentType.includes("application/json")) {
        return await response.json();
      }

      return await response.text();
    } catch (err) {
      clearTimeout(timeoutId);

      if (err.name === "AbortError") {
        throw new ApiError("Request timed out. The backend server did not respond in time.", 0, "TIMEOUT");
      }

      if (err instanceof ApiError) {
        throw err;
      }

      // Network failures, CORS issues, offline state
      throw new ApiError(
        "Network connection failure. The backend server is unreachable.",
        0,
        "NETWORK_ERROR",
        err
      );
    }
  }

  window.AlumniLink.apiClient = {
    ApiError: ApiError,
    request: request,

    get: function (endpoint, options = {}) {
      return request(endpoint, { ...options, method: "GET" });
    },

    post: function (endpoint, body, options = {}) {
      const serializedBody = body instanceof FormData ? body : JSON.stringify(body);
      return request(endpoint, { ...options, method: "POST", body: serializedBody });
    },

    put: function (endpoint, body, options = {}) {
      const serializedBody = body instanceof FormData ? body : JSON.stringify(body);
      return request(endpoint, { ...options, method: "PUT", body: serializedBody });
    },

    patch: function (endpoint, body, options = {}) {
      const serializedBody = body instanceof FormData ? body : JSON.stringify(body);
      return request(endpoint, { ...options, method: "PATCH", body: serializedBody });
    },

    delete: function (endpoint, options = {}) {
      return request(endpoint, { ...options, method: "DELETE" });
    }
  };
})();
