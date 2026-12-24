/**
 * AlumniLink — Settings Service
 * Interface for retrieving and updating user settings, notification preferences, and privacy controls.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_SETTINGS: "/api/v1/settings",
    UPDATE_SETTINGS: "/api/v1/settings",
    CHANGE_PASSWORD: "/api/v1/settings/password"
  };

  window.AlumniLink.services.settings = {
    endpoints: ENDPOINTS,

    getSettings: async function () {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.get(ENDPOINTS.GET_SETTINGS);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return window.AlumniLink.sampleData?.settings || {};
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    updateSettings: async function (settingsData) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.put(ENDPOINTS.UPDATE_SETTINGS, settingsData);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true, data: settingsData };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    changePassword: async function (passwordData) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl && client) {
        return await client.post(ENDPOINTS.CHANGE_PASSWORD, {
          currentPassword: passwordData.currentPassword,
          newPassword: passwordData.newPassword
        });
      }
      const msg = "Backend API base URL is not configured. Password changes require an active authentication backend.";
      if (client && client.ApiError) {
        throw new client.ApiError(msg, 0, "CONFIG_ERROR");
      }
      throw new Error(msg);
    }
  };
})();
