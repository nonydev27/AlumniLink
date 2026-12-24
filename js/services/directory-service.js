/**
 * AlumniLink — Directory Service
 * Interface for querying the alumni explore directory with search, industry, cohort, and chapter filters.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_DIRECTORY: "/api/v1/directory"
  };

  window.AlumniLink.services.directory = {
    endpoints: ENDPOINTS,

    getDirectory: async function (params = {}) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        const query = new URLSearchParams(params).toString();
        const url = query ? `${ENDPOINTS.GET_DIRECTORY}?${query}` : ENDPOINTS.GET_DIRECTORY;
        return await client.get(url);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return window.AlumniLink.sampleData?.exploreAlumni || [];
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    }
  };
})();
