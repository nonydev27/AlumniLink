/**
 * AlumniLink — Notifications Service
 * Interface for fetching notifications, reading unread counts, and marking notifications as read.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const ENDPOINTS = {
    GET_NOTIFICATIONS: "/api/v1/notifications",
    MARK_READ: (id) => `/api/v1/notifications/${encodeURIComponent(id)}/read`,
    MARK_ALL_READ: "/api/v1/notifications/mark-all-read"
  };

  window.AlumniLink.services.notifications = {
    endpoints: ENDPOINTS,

    getNotifications: async function () {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.get(ENDPOINTS.GET_NOTIFICATIONS);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return window.AlumniLink.sampleData?.notifications || [];
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    markAsRead: async function (notificationId) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.put(ENDPOINTS.MARK_READ(notificationId), {});
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    markAllAsRead: async function () {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.put(ENDPOINTS.MARK_ALL_READ, {});
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return { success: true, isPreview: true };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    }
  };
})();
