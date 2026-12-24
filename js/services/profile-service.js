/**
 * AlumniLink — Profile Service
 * Interface for fetching and updating authenticated user profile details.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_PROFILE: "/api/v1/profile",
    UPDATE_PROFILE: "/api/v1/profile",
    UPLOAD_AVATAR: "/api/v1/profile/avatar"
  };

  window.AlumniLink.services.profile = {
    endpoints: ENDPOINTS,

    /**
     * Retrieves the profile information for the authenticated user.
     * @returns {Promise<Object>}
     */
    getProfile: async function () {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.get(ENDPOINTS.GET_PROFILE);
      }
      // Demo fallback when no backend is configured
      if (window.AlumniLinkConfig?.isDemoMode) {
        return window.AlumniLink.userContext.getCurrentUser();
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    /**
     * Updates profile fields.
     * @param {Object} profileData
     * @returns {Promise<Object>}
     */
    updateProfile: async function (profileData) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.put(ENDPOINTS.UPDATE_PROFILE, profileData);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        // In demo mode: locally update user context so preview persists during the session
        const currentUser = window.AlumniLink.userContext.getCurrentUser();
        const updated = Object.assign({}, currentUser, profileData);
        window.AlumniLink.userContext.setCurrentUser(updated);
        return { success: true, data: updated, isPreview: true };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    /**
     * Uploads an avatar image.
     * @param {File} file
     * @returns {Promise<Object>}
     */
    uploadAvatar: async function (file) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        const formData = new FormData();
        formData.append("avatar", file);
        return await client.post(ENDPOINTS.UPLOAD_AVATAR, formData);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true, message: "Avatar upload preview only." };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    }
  };
})();
