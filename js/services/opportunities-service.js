/**
 * AlumniLink — Opportunities Service
 * Interface for querying job & internship opportunities, bookmarking, and applications.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_OPPORTUNITIES: "/api/v1/opportunities",
    TOGGLE_BOOKMARK: (id) => `/api/v1/opportunities/${encodeURIComponent(id)}/bookmark`,
    APPLY: (id) => `/api/v1/opportunities/${encodeURIComponent(id)}/apply`
  };

  window.AlumniLink.services.opportunities = {
    endpoints: ENDPOINTS,

    getOpportunities: async function (params = {}) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${ENDPOINTS.GET_OPPORTUNITIES}?${query}` : ENDPOINTS.GET_OPPORTUNITIES;
        return await client.get(url);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return window.AlumniLink.sampleData?.sampleOpportunities || [];
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    toggleBookmark: async function (opportunityId, isBookmarked) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.post(ENDPOINTS.TOGGLE_BOOKMARK(opportunityId), { isBookmarked });
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true, isBookmarked };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    apply: async function (opportunityId, applicationData = {}) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.post(ENDPOINTS.APPLY(opportunityId), applicationData);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true, status: "submitted" };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    }
  };
})();
