/**
 * AlumniLink — Connections Service
 * Interface for fetching connection networks, sending requests, and managing relationships.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_CONNECTIONS: "/api/v1/connections",
    SEND_REQUEST: "/api/v1/connections/request",
    ACCEPT_REQUEST: (id) => `/api/v1/connections/${encodeURIComponent(id)}/accept`,
    REJECT_REQUEST: (id) => `/api/v1/connections/${encodeURIComponent(id)}/reject`,
    REMOVE_CONNECTION: (id) => `/api/v1/connections/${encodeURIComponent(id)}`
  };

  window.AlumniLink.services.connections = {
    endpoints: ENDPOINTS,

    getConnections: async function (params = {}) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${ENDPOINTS.GET_CONNECTIONS}?${query}` : ENDPOINTS.GET_CONNECTIONS;
        return await client.get(url);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        // Return structured dataset compatible with connections.js
        return {
          connections: window.AlumniLink.sampleData?.connections || [],
          incomingRequests: window.AlumniLink.sampleData?.incomingRequests || [],
          sentRequests: window.AlumniLink.sampleData?.sentRequests || [],
          suggestions: window.AlumniLink.sampleData?.suggestions || []
        };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    sendRequest: async function (targetUserId) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.post(ENDPOINTS.SEND_REQUEST, { targetUserId });
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true, status: "pending_outgoing" };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    acceptRequest: async function (requestId) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.put(ENDPOINTS.ACCEPT_REQUEST(requestId), {});
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    rejectRequest: async function (requestId) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.put(ENDPOINTS.REJECT_REQUEST(requestId), {});
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    removeConnection: async function (connectionId) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.delete(ENDPOINTS.REMOVE_CONNECTION(connectionId));
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    }
  };
})();
