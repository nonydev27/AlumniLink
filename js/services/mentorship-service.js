/**
 * AlumniLink — Mentorship Service
 * Interface for fetching mentor listings, filtering by domain, and submitting mentorship requests.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_MENTORS: "/api/v1/mentors",
    SUBMIT_REQUEST: "/api/v1/mentorship/request",
    APPLY_MENTOR: "/api/v1/mentorship/apply"
  };

  window.AlumniLink.services.mentorship = {
    endpoints: ENDPOINTS,

    getMentors: async function (params = {}) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${ENDPOINTS.GET_MENTORS}?${query}` : ENDPOINTS.GET_MENTORS;
        return await client.get(url);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return {
          recommended: window.AlumniLink.sampleData?.recommendedMentors || [],
          available: window.AlumniLink.sampleData?.availableMentors || []
        };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    submitMentorshipRequest: async function (requestData) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.post(ENDPOINTS.SUBMIT_REQUEST, requestData);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true, status: "pending" };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    applyAsMentor: async function (applicationData) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.post(ENDPOINTS.APPLY_MENTOR, applicationData);
      }
      throw new client.ApiError(
        "Backend API base URL is not configured. Mentor applications cannot be submitted without an active backend.",
        0,
        "CONFIG_ERROR"
      );
    }
  };
})();
