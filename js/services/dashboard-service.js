/**
 * AlumniLink — Dashboard Service
 * Interface for fetching aggregated metrics, upcoming sessions, and activity streams.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_OVERVIEW: "/api/v1/dashboard/overview"
  };

  window.AlumniLink.services.dashboard = {
    endpoints: ENDPOINTS,

    getOverview: async function () {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.get(ENDPOINTS.GET_OVERVIEW);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        const baseOverview = window.AlumniLink.sampleData?.dashboardOverview || {
          connectionsCount: 128,
          profileViewsCount: 48,
          activeMentorshipsCount: 2,
          newOpportunitiesCount: 15,
          profileCompletionPercentage: 75
        };
        const persistedConnections = window.AlumniLink.storage
          ? window.AlumniLink.storage.get("alumnilink_connections_state", null)
          : null;
        if (persistedConnections && Array.isArray(persistedConnections.connections)) {
          return Object.assign({}, baseOverview, {
            connectionsCount: persistedConnections.connections.length
          });
        }
        return baseOverview;
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    }
  };
})();
