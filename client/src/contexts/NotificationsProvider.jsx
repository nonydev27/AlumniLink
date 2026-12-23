import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { NotificationsContext } from './NotificationsContext';
import { getUnreadNotificationCount } from '../features/notifications/notificationModel.js';
import { previewNotificationsService } from '../features/notifications/notificationsService.js';

function toErrorInfo(error, fallbackMessage) {
  return {
    type: typeof error?.type === 'string' ? error.type : 'unknown',
    code: typeof error?.code === 'string' ? error.code : 'NOTIFICATIONS_ERROR',
    message: typeof error?.message === 'string' ? error.message : fallbackMessage,
  };
}

export function NotificationsProvider({ children }) {
  const [notifications, setNotifications] = useState([]);
  const [status, setStatus] = useState('loading');
  const [error, setError] = useState(null);
  const [pendingNotificationIds, setPendingNotificationIds] = useState([]);
  const [isMarkingAllRead, setIsMarkingAllRead] = useState(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const isMountedRef = useRef(false);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    let isActive = true;
    const controller = new AbortController();

    previewNotificationsService
      .listNotifications({}, { signal: controller.signal })
      .then(items => {
        if (!isActive || controller.signal.aborted) return;

        setNotifications(items);
        setStatus('ready');
      })
      .catch(loadError => {
        if (!isActive || controller.signal.aborted || loadError?.type === 'cancelled') {
          return;
        }

        setError(toErrorInfo(loadError, 'Could not load notifications.'));
        setStatus('error');
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [loadAttempt]);

  const retry = useCallback(() => {
    setStatus('loading');
    setError(null);
    setLoadAttempt(attempt => attempt + 1);
  }, []);

  const markNotificationRead = useCallback(async notificationId => {
    setError(null);
    setPendingNotificationIds(ids => (
      ids.includes(notificationId) ? ids : [...ids, notificationId]
    ));

    try {
      const updatedNotification = await previewNotificationsService.markNotificationRead(notificationId);

      if (isMountedRef.current) {
        setNotifications(current => current.map(notification => (
          notification.id === updatedNotification.id ? updatedNotification : notification
        )));
      }

      return updatedNotification;
    } catch (mutationError) {
      if (isMountedRef.current && mutationError?.type !== 'cancelled') {
        setError(toErrorInfo(mutationError, 'Could not mark notification as read.'));
      }
      throw mutationError;
    } finally {
      if (isMountedRef.current) {
        setPendingNotificationIds(ids => ids.filter(id => id !== notificationId));
      }
    }
  }, []);

  const respondToConnectionRequest = useCallback(async (notificationId, action) => {
    setError(null);
    setPendingNotificationIds(ids => (
      ids.includes(notificationId) ? ids : [...ids, notificationId]
    ));

    try {
      const updatedNotification = await previewNotificationsService
        .respondToConnectionRequest(notificationId, action);

      if (isMountedRef.current) {
        setNotifications(current => current.map(notification => (
          notification.id === updatedNotification.id ? updatedNotification : notification
        )));
      }

      return updatedNotification;
    } catch (mutationError) {
      if (isMountedRef.current && mutationError?.type !== 'cancelled') {
        setError(toErrorInfo(mutationError, 'Could not process the connection request preview.'));
      }
      throw mutationError;
    } finally {
      if (isMountedRef.current) {
        setPendingNotificationIds(ids => ids.filter(id => id !== notificationId));
      }
    }
  }, []);

  const markAllNotificationsRead = useCallback(async () => {
    setError(null);
    setIsMarkingAllRead(true);

    try {
      const updatedNotifications = await previewNotificationsService.markAllNotificationsRead();

      if (isMountedRef.current) {
        setNotifications(updatedNotifications);
      }

      return updatedNotifications;
    } catch (mutationError) {
      if (isMountedRef.current && mutationError?.type !== 'cancelled') {
        setError(toErrorInfo(mutationError, 'Could not mark all notifications as read.'));
      }
      throw mutationError;
    } finally {
      if (isMountedRef.current) {
        setIsMarkingAllRead(false);
      }
    }
  }, []);

  const unreadCount = getUnreadNotificationCount(notifications);
  const isBackendConfigured = Boolean(previewNotificationsService.isBackendConfigured?.());
  const value = useMemo(() => ({
    notifications,
    status,
    error,
    unreadCount,
    isBackendConfigured,
    pendingNotificationIds,
    isMarkingAllRead,
    markNotificationRead,
    respondToConnectionRequest,
    markAllNotificationsRead,
    retry,
  }), [
    notifications,
    status,
    error,
    unreadCount,
    isBackendConfigured,
    pendingNotificationIds,
    isMarkingAllRead,
    markNotificationRead,
    respondToConnectionRequest,
    markAllNotificationsRead,
    retry,
  ]);

  return (
    <NotificationsContext.Provider value={value}>
      {children}
    </NotificationsContext.Provider>
  );
}