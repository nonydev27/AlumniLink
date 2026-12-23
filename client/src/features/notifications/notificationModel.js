export const NOTIFICATION_CATEGORIES = Object.freeze([
  'connections',
  'mentorship',
  'messages',
  'opportunities',
  'profile',
]);

export const NOTIFICATION_ACTION_TYPES = Object.freeze([
  'accept',
  'decline',
  'calendar',
  'view_details',
  'reply',
  'view_position',
  'see_analytics',
  'read_notes',
  'send_message',
  'register_now',
]);

/**
 * @typedef {'connections' | 'mentorship' | 'messages' | 'opportunities' | 'profile'} NotificationCategory
 * @typedef {{ text: string, emphasis?: boolean, appearance?: 'badge' }} NotificationContentSegment
 * @typedef {{ type: string, label: string }} NotificationActionDescriptor
 * @typedef {{
 *   id: string,
 *   category: NotificationCategory,
 *   unread: boolean,
 *   createdAt: string,
 *   displayTime: string,
 *   content: { headline: NotificationContentSegment[], body: NotificationContentSegment[] },
 *   actor?: { name?: string, badge?: string, subtitle?: string, avatarUrl?: string, kind?: string },
 *   visual?: { iconType?: string, priority?: boolean, urgentText?: string, tag?: string },
 *   actions: NotificationActionDescriptor[],
 *   previewActionStatus?: 'accepted' | 'declined'
 * }} NotificationViewModel
 */

export function createNotificationId(value) {
  if (typeof value !== 'string' && typeof value !== 'number') {
    throw new TypeError('Notification IDs must be strings or numbers.');
  }

  const id = String(value).trim();
  if (!id) {
    throw new TypeError('Notification IDs cannot be empty.');
  }

  return id;
}

export function isNotificationFromToday(createdAt, referenceDate = new Date()) {
  const notificationDate = new Date(createdAt);
  if (!Number.isFinite(notificationDate.getTime())) {
    return false;
  }

  return notificationDate.getFullYear() === referenceDate.getFullYear()
    && notificationDate.getMonth() === referenceDate.getMonth()
    && notificationDate.getDate() === referenceDate.getDate();
}

export function getUnreadNotificationCount(notifications) {
  return notifications.filter(notification => notification.unread).length;
}
