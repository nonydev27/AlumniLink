import { ApiError } from '../../api/ApiError.js';
import { apiClient as defaultApiClient } from '../../api/client.js';
import { apiConfig as defaultApiConfig } from '../../api/config.js';
import { createNotificationId } from './notificationModel.js';
import { previewNotifications } from './previewNotifications.js';

export const NOTIFICATIONS_ENDPOINTS = Object.freeze({
  LIST: '/api/v1/notifications',
  MARK_READ: id => `/api/v1/notifications/${encodeURIComponent(id)}/read`,
  MARK_ALL_READ: '/api/v1/notifications/mark-all-read',
});

function cloneNotification(notification) {
  return {
    ...notification,
    content: {
      headline: notification.content.headline.map(segment => ({ ...segment })),
      body: notification.content.body.map(segment => ({ ...segment })),
    },
    ...(notification.actor ? { actor: { ...notification.actor } } : {}),
    visual: { ...notification.visual },
    actions: notification.actions.map(action => ({ ...action })),
  };
}

function cloneNotifications(notifications) {
  return notifications.map(cloneNotification);
}

function normalizeId(value) {
  try {
    return createNotificationId(value);
  } catch {
    throw new ApiError({
      type: 'request-validation',
      message: 'A valid notification ID is required.',
      code: 'NOTIFICATION_ID_INVALID',
    });
  }
}

function normalizeConnectionRequestAction(value) {
  if (value !== 'accept' && value !== 'decline') {
    throw new ApiError({
      type: 'request-validation',
      message: 'A connection request action must be accept or decline.',
      code: 'CONNECTION_REQUEST_ACTION_INVALID',
    });
  }

  return value;
}

function throwIfCancelled(signal) {
  if (signal?.aborted) {
    throw new ApiError({
      type: 'cancelled',
      message: 'The notification request was cancelled.',
      code: 'REQUEST_CANCELLED',
    });
  }
}

export function createPreviewNotificationsService(
  initialItems = previewNotifications,
  { config = defaultApiConfig, client = defaultApiClient } = {},
) {
  const initialState = cloneNotifications(initialItems);
  let state = cloneNotifications(initialState);
  const isBackendConfigured = () => Boolean(config?.isConfigured);

  async function listNotifications(
    { category, unreadOnly = false } = {},
    { signal } = {},
  ) {
    throwIfCancelled(signal);

    const sourceItems = isBackendConfigured()
      ? await client.request(NOTIFICATIONS_ENDPOINTS.LIST, { method: 'GET', signal })
      : state;
    const items = Array.isArray(sourceItems)
      ? sourceItems
      : Array.isArray(sourceItems?.items)
        ? sourceItems.items
        : Array.isArray(sourceItems?.notifications)
          ? sourceItems.notifications
          : [];

    const filtered = items.filter(notification => (
      (!category || notification.category === category)
      && (!unreadOnly || notification.unread)
    ));

    return isBackendConfigured() ? filtered : cloneNotifications(filtered);
  }

  async function markNotificationRead(notificationId, { signal } = {}) {
    throwIfCancelled(signal);

    const id = normalizeId(notificationId);
    if (isBackendConfigured()) {
      return client.request(NOTIFICATIONS_ENDPOINTS.MARK_READ(id), {
        method: 'PUT',
        body: {},
        signal,
      });
    }

    const index = state.findIndex(notification => notification.id === id);

    if (index === -1) {
      throw new ApiError({
        type: 'not-found',
        message: 'Notification was not found.',
        code: 'NOTIFICATION_NOT_FOUND',
      });
    }

    state[index] = { ...state[index], unread: false };
    return cloneNotification(state[index]);
  }

  async function respondToConnectionRequest(notificationId, action, { signal } = {}) {
    throwIfCancelled(signal);

    const id = normalizeId(notificationId);
    const normalizedAction = normalizeConnectionRequestAction(action);
    if (isBackendConfigured()) {
      throw new ApiError({
        type: 'configuration',
        code: 'NOTIFICATIONS_CONNECTION_CONTRACT_UNAVAILABLE',
        message: 'Responding to connection requests from notifications is not yet supported by a backend contract.',
      });
    }
    const index = state.findIndex(notification => notification.id === id);

    if (index === -1) {
      throw new ApiError({
        type: 'not-found',
        message: 'Connection request notification was not found.',
        code: 'CONNECTION_REQUEST_NOTIFICATION_NOT_FOUND',
      });
    }

    const notification = state[index];
    if (notification.previewActionStatus) {
      throw new ApiError({
        type: 'conflict',
        message: 'This connection request was already processed in the preview.',
        code: 'CONNECTION_REQUEST_ALREADY_PROCESSED',
      });
    }

    if (
      notification.category !== 'connections'
      || !notification.actions.some(item => item.type === normalizedAction)
    ) {
      throw new ApiError({
        type: 'request-validation',
        message: 'This notification does not have that connection request action.',
        code: 'CONNECTION_REQUEST_ACTION_UNAVAILABLE',
      });
    }

    const updatedNotification = {
      ...notification,
      unread: false,
      previewActionStatus: normalizedAction === 'accept' ? 'accepted' : 'declined',
    };
    state[index] = updatedNotification;
    return cloneNotification(updatedNotification);
  }

  async function markAllNotificationsRead({ signal } = {}) {
    throwIfCancelled(signal);

    if (isBackendConfigured()) {
      return client.request(NOTIFICATIONS_ENDPOINTS.MARK_ALL_READ, {
        method: 'PUT',
        body: {},
        signal,
      });
    }

    state = state.map(notification => ({ ...notification, unread: false }));
    return cloneNotifications(state);
  }

  function reset() {
    state = cloneNotifications(initialState);
  }

  return Object.freeze({
    isBackendConfigured,
    listNotifications,
    markNotificationRead,
    respondToConnectionRequest,
    markAllNotificationsRead,
    reset,
  });
}

export const previewNotificationsService = createPreviewNotificationsService();
