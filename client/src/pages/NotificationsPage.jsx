import { useEffect, useId, useRef, useState } from 'react';
import {
  Bell,
  Briefcase,
  Calendar,
  CheckCheck,
  Clock,
  Eye,
  FileText,
  Filter,
  GraduationCap,
  Inbox,
  MoreVertical,
  Play,
  Reply,
  SlidersHorizontal,
  User,
  Users,
  X,
} from 'lucide-react';
import { useNotifications } from '../contexts/NotificationsContext';
import { isNotificationFromToday } from '../features/notifications/notificationModel.js';

const filters = [
  { id: 'all', label: 'All' },
  { id: 'unread', label: 'Unread' },
  { id: 'connections', label: 'Connections' },
  { id: 'mentorship', label: 'Mentorship' },
  { id: 'messages', label: 'Messages' },
  { id: 'opportunities', label: 'Opportunities' },
];

const actionIcons = {
  calendar: Calendar,
  reply: Reply,
  read_notes: FileText,
  send_message: Play,
};

function renderSegments(segments, isHeadline = false) {
  return segments.map((segment, index) => {
    if (isHeadline && segment.appearance === 'badge') {
      return (
        <span key={index} className="text-[11px] font-semibold text-slate-500">
          {segment.text}
        </span>
      );
    }

    if (segment.emphasis) {
      return (
        <strong
          key={index}
          className={isHeadline ? 'text-sm font-bold text-[#0B1B2B]' : 'text-[#0B1B2B] font-semibold'}
        >
          {segment.text}
        </strong>
      );
    }

    return (
      <span key={index} className={isHeadline ? 'text-sm text-slate-600 font-normal' : undefined}>
        {segment.text}
      </span>
    );
  });
}

function NotificationIcon({ iconType }) {
  const Icon = {
    briefcase: Briefcase,
    calendar: Calendar,
    eye: Eye,
  }[iconType] || Bell;

  const isBriefcase = iconType === 'briefcase';

  return (
    <div
      aria-hidden="true"
      className={`w-10 h-10 rounded-xl flex items-center justify-center ${
        isBriefcase
          ? 'bg-[#D7EEF9] text-[#1E7497]'
          : 'bg-slate-100 text-slate-600'
      }`}
    >
      <Icon className="w-5 h-5" />
    </div>
  );
}

function NotificationAvatar({ actor }) {
  const BadgeIcon = {
    student: GraduationCap,
    mentor: User,
    connection: Users,
  }[actor?.kind];

  if (!actor?.avatarUrl) {
    return <NotificationIcon iconType="bell" />;
  }

  return (
    <div className="relative">
      <img
        src={actor.avatarUrl}
        alt=""
        className="w-10 h-10 rounded-full object-cover shadow-2xs"
      />
      {BadgeIcon && (
        <span
          aria-hidden="true"
          className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full bg-[#0B1B2B] text-white flex items-center justify-center border border-white text-[9px]"
        >
          <BadgeIcon className="w-2.5 h-2.5" />
        </span>
      )}
    </div>
  );
}

function NotificationActions({
  notification,
  isBackendConfigured,
  onMarkRead,
  onConnectionRequestAction,
  onOpenAnalytics,
  isReadPending,
  isConnectionActionPending,
  isMarkingAllRead,
}) {
  const notificationTitle = notification.content.headline
    .map(segment => segment.text)
    .join(' ');

  return (
    <div className="w-full sm:w-auto flex items-center gap-2 self-stretch sm:self-center flex-shrink-0 flex-wrap justify-end">
      {notification.actions.map(action => {
        const Icon = actionIcons[action.type];
        const isConnectionRequestAction = ['accept', 'decline'].includes(action.type);
        const isAnalyticsAction = action.type === 'see_analytics';
        const isConnectionUnavailableInBackend = isBackendConfigured && isConnectionRequestAction;
        const isAvailablePreviewAction = (isConnectionRequestAction && !isBackendConfigured)
          || isAnalyticsAction;
        const isActionPending = isConnectionRequestAction
          && (isConnectionActionPending || isMarkingAllRead);
        if (isConnectionRequestAction && notification.previewActionStatus) return null;

        const isPrimary = ['accept', 'view_details', 'view_position'].includes(action.type);
        const isTextAction = action.type === 'see_analytics';
        const className = isPrimary
          ? 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-[#0B1B2B] text-white text-xs font-bold shadow-2xs'
          : isTextAction
            ? 'inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-bold text-[#0B1B2B] hover:bg-slate-50'
            : 'inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700';
        const isDisabled = !isAvailablePreviewAction || isActionPending;
        const ariaLabel = isConnectionUnavailableInBackend
          ? `${action.label} connection request (unavailable: no backend contract)`
          : isConnectionRequestAction
            ? `${action.label} connection request (preview only)`
            : isAnalyticsAction
              ? 'See Analytics (preview only)'
              : `${action.label} (unavailable in preview)`;
        const title = isConnectionUnavailableInBackend
          ? 'Unavailable: no backend contract for notification connection actions'
          : isAvailablePreviewAction
            ? 'Preview only'
            : 'Unavailable in preview';
        const onClick = isConnectionRequestAction && !isBackendConfigured
          ? () => onConnectionRequestAction(notification.id, action.type)
          : isAnalyticsAction
            ? () => onOpenAnalytics(notification)
            : undefined;

        return (
          <button
            key={action.type}
            type="button"
            onClick={onClick}
            disabled={isDisabled}
            title={title}
            aria-label={ariaLabel}
            className={`${className} transition ${isDisabled ? 'cursor-not-allowed opacity-60' : 'cursor-pointer'}`}
          >
            {Icon && (
              <Icon
                aria-hidden="true"
                className={action.type === 'send_message'
                  ? 'w-3 h-3 fill-slate-700 text-slate-700'
                  : 'w-3.5 h-3.5 text-slate-500'}
              />
            )}
            <span>{action.label}</span>
            {isAvailablePreviewAction && (
              <span className={`rounded px-1 py-0.5 text-[9px] font-semibold uppercase tracking-wide ${
                isPrimary
                  ? 'bg-white/15 text-white'
                  : 'bg-[#EDF6FA] text-[#1E5C75]'
              }`}
              >
                Preview
              </span>
            )}
          </button>
        );
      })}

      {notification.unread && (
        <button
          type="button"
          onClick={() => onMarkRead(notification.id)}
          disabled={isReadPending || isMarkingAllRead}
          aria-label={`Mark ${notificationTitle} as read`}
          className="px-3 py-1.5 rounded-lg bg-white border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 transition disabled:cursor-not-allowed disabled:opacity-60"
        >
          {isReadPending ? 'Marking as Read…' : 'Mark as Read'}
        </button>
      )}

      <button
        type="button"
        disabled
        aria-label="More notification actions unavailable in preview"
        className="p-1 text-slate-400 transition cursor-not-allowed"
      >
        <MoreVertical aria-hidden="true" className="w-4 h-4" />
      </button>
    </div>
  );
}

function NotificationCard({
  notification,
  isBackendConfigured,
  isEarlier,
  isReadPending,
  isConnectionActionPending,
  isMarkingAllRead,
  onMarkRead,
  onConnectionRequestAction,
  onOpenAnalytics,
}) {
  const { actor, content, visual } = notification;
  const title = content.headline.map(segment => segment.text).join(' ');

  return (
    <article
      aria-label={`${notification.unread ? 'Unread notification' : 'Notification'}: ${title}`}
      className={`p-5 rounded-2xl border transition-all duration-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 ${
        notification.unread
          ? 'bg-[#EDF6FA] border-[#D6E8F2]'
          : 'bg-white border-slate-200/70 shadow-2xs'
      } ${isEarlier ? 'hover:border-slate-300' : ''}`}
    >
      <div className="flex items-start gap-3.5 min-w-0 flex-1">
        <div className="relative flex-shrink-0 mt-0.5">
          {visual?.iconType
            ? <NotificationIcon iconType={visual.iconType} />
            : <NotificationAvatar actor={actor} />}
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-1.5 flex-wrap">
            {renderSegments(content.headline, true)}
            {visual?.tag && (
              <span className="bg-slate-100 text-slate-600 text-[10px] font-semibold px-2 py-0.5 rounded">
                {visual.tag}
              </span>
            )}
            {visual?.priority && (
              <span className="bg-[#D3EEF9] text-[#1E7497] text-[10px] font-extrabold px-2 py-0.5 rounded">
                Priority
              </span>
            )}
            {notification.unread && (
              <span className="inline-flex items-center gap-1 ml-0.5">
                <span aria-hidden="true" className="w-2 h-2 rounded-full bg-[#FF7E86] inline-block" />
                <span className="sr-only">Unread</span>
              </span>
            )}
          </div>

          {content.body.length > 0 && (
            <p className="text-sm text-slate-600 mt-0.5 leading-relaxed">
              {renderSegments(content.body)}
            </p>
          )}

          <div className="flex items-center gap-2 mt-1 text-xs text-slate-400 flex-wrap">
            <span className="flex items-center gap-1">
              <Clock aria-hidden="true" className="w-3 h-3 text-slate-400" />
              {notification.displayTime}
            </span>
            {actor?.subtitle && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-slate-500 font-medium">{actor.subtitle}</span>
              </>
            )}
            {visual?.urgentText && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-[#FF7E86] font-bold">{visual.urgentText}</span>
              </>
            )}
          </div>
          {notification.previewActionStatus && (
            <p
              className="mt-2 text-xs font-semibold text-emerald-800"
              role="status"
              aria-live="polite"
            >
              Connection request {notification.previewActionStatus} in preview only. No real
              account or connection data was changed.
            </p>
          )}
        </div>
      </div>

      <NotificationActions
        notification={notification}
        isBackendConfigured={isBackendConfigured}
        onMarkRead={onMarkRead}
        onConnectionRequestAction={onConnectionRequestAction}
        onOpenAnalytics={onOpenAnalytics}
        isReadPending={isReadPending}
        isConnectionActionPending={isConnectionActionPending}
        isMarkingAllRead={isMarkingAllRead}
      />
    </article>
  );
}

function NotificationError({ error, onRetry }) {
  if (!error) return null;

  return (
    <div role="alert" className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-xs text-red-800">
      <span>{error.message}</span>
      <button
        type="button"
        onClick={onRetry}
        className="self-start sm:self-auto font-bold underline underline-offset-2"
      >
        Retry
      </button>
    </div>
  );
}

function AnalyticsPreviewDialog({
  notification,
  dialogRef,
  closeButtonRef,
  onClose,
}) {
  const titleId = useId();
  const descriptionId = useId();
  const notificationTitle = notification.content.headline
    .map(segment => segment.text)
    .join(' ');

  const handleKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose();
      return;
    }

    if (event.key !== 'Tab') return;
    const focusableElements = dialogRef.current?.querySelectorAll(
      'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href]',
    );
    if (!focusableElements?.length) return;

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  return (
    <div
      className="fixed inset-0 z-[70] flex items-center justify-center bg-slate-950/50 p-4"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        ref={dialogRef}
        className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-5 shadow-xl"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <header className="flex items-start justify-between gap-4">
          <div>
            <p className="text-[11px] font-bold uppercase tracking-wide text-[#1E7497]">
              Preview only
            </p>
            <h2 id={titleId} className="mt-1 text-lg font-bold text-[#0B1B2B]">
              Profile analytics preview
            </h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            aria-label="Close analytics preview"
            className="rounded-lg p-2 text-slate-500 transition hover:bg-slate-100 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#1E7497]"
            onClick={onClose}
          >
            <X aria-hidden="true" className="h-4 w-4" />
          </button>
        </header>
        <p id={descriptionId} className="mt-4 text-sm leading-relaxed text-slate-600">
          Analytics for “{notificationTitle}” are not connected yet. No profile views,
          reach, or engagement metrics are available in this preview.
        </p>
        <p className="mt-3 rounded-xl bg-[#EDF6FA] px-3 py-2 text-xs text-[#1E5C75]">
          No real analytics data was loaded or changed.
        </p>
      </section>
    </div>
  );
}

export default function NotificationsPage() {
  const [activeTab, setActiveTab] = useState('all');
  const [feedback, setFeedback] = useState('');
  const [analyticsNotification, setAnalyticsNotification] = useState(null);
  const analyticsDialogRef = useRef(null);
  const analyticsCloseButtonRef = useRef(null);
  const analyticsReturnFocusRef = useRef(null);
  const {
    notifications,
    status,
    error,
    unreadCount,
    isBackendConfigured = false,
    pendingNotificationIds,
    isMarkingAllRead,
    markNotificationRead,
    respondToConnectionRequest,
    markAllNotificationsRead,
    retry,
  } = useNotifications();

  useEffect(() => {
    if (analyticsNotification) {
      analyticsCloseButtonRef.current?.focus();
      return;
    }

    if (analyticsReturnFocusRef.current?.isConnected) {
      analyticsReturnFocusRef.current.focus();
    }
    analyticsReturnFocusRef.current = null;
  }, [analyticsNotification]);

  const filteredNotifications = notifications.filter(notification => {
    if (activeTab === 'all') return true;
    if (activeTab === 'unread') return notification.unread;
    return notification.category === activeTab;
  });
  const todayList = filteredNotifications.filter(notification => (
    isNotificationFromToday(notification.createdAt)
  ));
  const earlierList = filteredNotifications.filter(notification => (
    !isNotificationFromToday(notification.createdAt)
  ));
  const categoryCount = category => notifications.filter(
    notification => notification.category === category,
  ).length;
  const todayUnreadCount = todayList.filter(notification => notification.unread).length;
  const earlierUnreadCount = earlierList.filter(notification => notification.unread).length;

  const handleMarkRead = async notificationId => {
    setFeedback('');
    try {
      await markNotificationRead(notificationId);
      setFeedback(
        isBackendConfigured
          ? 'Notification marked as read.'
          : 'Notification marked as read in local preview only.',
      );
    } catch {
      setFeedback('');
    }
  };

  const handleConnectionRequestAction = async (notificationId, action) => {
    setFeedback('');
    try {
      await respondToConnectionRequest(notificationId, action);
      setFeedback(
        `Connection request ${action === 'accept' ? 'accepted' : 'declined'} in preview only.`,
      );
    } catch {
      setFeedback('');
    }
  };

  const handleOpenAnalytics = notification => {
    analyticsReturnFocusRef.current = document.activeElement;
    setAnalyticsNotification(notification);
  };

  const handleMarkAllRead = async () => {
    setFeedback('');
    try {
      await markAllNotificationsRead();
      setFeedback(
        isBackendConfigured
          ? 'All notifications marked as read.'
          : 'All notifications marked as read in local preview only.',
      );
    } catch {
      setFeedback('');
    }
  };

  return (
    <>
      <main className="p-6 sm:p-10 max-w-5xl mx-auto w-full space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-black text-[#0B1B2B] tracking-tight">
            Notifications
          </h1>
          <p className="text-slate-500 text-sm mt-1">
            Stay updated on your connections, mentorship activities and institutional opportunities.
          </p>
          <p className="text-xs font-medium text-[#1E5C75] mt-1.5" role="note">
            {isBackendConfigured
              ? 'API configured · Read states use the configured backend. Connection actions and preferences are unavailable here.'
              : 'Local preview only · No live backend connected. Notification read states and preview actions on this page reset on reload.'}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={handleMarkAllRead}
            disabled={status !== 'ready' || unreadCount === 0 || isMarkingAllRead}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-[#0B1B2B] hover:bg-slate-100 bg-white border border-slate-200/80 px-3.5 py-1.5 rounded-xl shadow-2xs transition cursor-pointer disabled:cursor-not-allowed disabled:opacity-60"
          >
            <CheckCheck aria-hidden="true" className="w-3.5 h-3.5 text-[#0B1B2B]" />
            {isMarkingAllRead ? 'Marking as Read…' : 'Mark All as Read'}
          </button>

          <button
            type="button"
            disabled
            aria-label="Notification preferences unavailable in preview"
            className="p-2 bg-white border border-slate-200/80 rounded-xl text-slate-600 shadow-2xs transition cursor-not-allowed"
          >
            <SlidersHorizontal aria-hidden="true" className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {status === 'loading' && notifications.length === 0 ? (
        <div role="status" aria-live="polite" className="rounded-2xl border border-slate-200/70 bg-white p-6 text-sm text-slate-600">
          Loading notifications…
        </div>
      ) : status === 'error' && notifications.length === 0 ? (
        <NotificationError error={error} onRetry={retry} />
      ) : (
        <>
          <NotificationError error={error} onRetry={retry} />

          {status === 'loading' && (
            <p role="status" aria-live="polite" className="text-xs text-slate-500">
              Updating notifications…
            </p>
          )}

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 sm:gap-4">
            <div className="bg-white px-3 sm:px-4 py-3.5 rounded-2xl border border-slate-200/70 shadow-2xs flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-slate-50 text-slate-600 flex items-center justify-center flex-shrink-0">
                  <Bell aria-hidden="true" className="w-4 h-4" />
                </div>
                <span className="min-w-0 text-[11px] leading-tight font-semibold text-[#0B1B2B] sm:text-xs">Total Alerts</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-600">
                {notifications.length}
              </span>
            </div>

            <div className="bg-white px-3 sm:px-4 py-3.5 rounded-2xl border border-slate-200/70 shadow-2xs flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#FFF0F2] text-[#FF7E86] flex items-center justify-center flex-shrink-0">
                  <Inbox aria-hidden="true" className="w-4 h-4" />
                </div>
                <span className="min-w-0 text-[11px] leading-tight font-semibold text-[#0B1B2B] sm:text-xs">Unread</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#FF7E86] text-white">
                {unreadCount}
              </span>
            </div>

            <div className="bg-white px-3 sm:px-4 py-3.5 rounded-2xl border border-slate-200/70 shadow-2xs flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#EDF6FA] text-[#1E7497] flex items-center justify-center flex-shrink-0">
                  <GraduationCap aria-hidden="true" className="w-4 h-4" />
                </div>
                <span className="min-w-0 text-[11px] leading-tight font-semibold text-[#0B1B2B] sm:text-xs">Mentorship</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#EDF6FA] text-[#1E7497]">
                {categoryCount('mentorship')}
              </span>
            </div>

            <div className="bg-white px-3 sm:px-4 py-3.5 rounded-2xl border border-slate-200/70 shadow-2xs flex items-center justify-between">
              <div className="flex min-w-0 items-center gap-2 sm:gap-3">
                <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-[#EDF6FA] text-[#1E7497] flex items-center justify-center flex-shrink-0">
                  <Users aria-hidden="true" className="w-4 h-4" />
                </div>
                <span className="min-w-0 text-[11px] leading-tight font-semibold text-[#0B1B2B] sm:text-xs">Connections</span>
              </div>
              <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-[#EDF6FA] text-[#1E7497]">
                {categoryCount('connections')}
              </span>
            </div>
          </div>

          <div className="flex items-center justify-between pt-1 pb-1 flex-wrap gap-3">
            <div className="flex items-center gap-2 overflow-x-auto py-1">
              {filters.map(filter => {
                const count = filter.id === 'all'
                  ? notifications.length
                  : filter.id === 'unread'
                    ? unreadCount
                    : categoryCount(filter.id);
                const isActive = activeTab === filter.id;

                return (
                  <button
                    key={filter.id}
                    type="button"
                    onClick={() => setActiveTab(filter.id)}
                    aria-pressed={isActive}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold transition flex items-center gap-1.5 cursor-pointer ${
                      isActive
                        ? 'bg-[#0B1B2B] text-white shadow-2xs'
                        : 'bg-white text-slate-700 hover:bg-slate-50 border border-slate-200/80'
                    }`}
                  >
                    {filter.label}
                    <span className={filter.id === 'unread'
                      ? 'bg-[#FF7E86] text-white text-[10px] px-1.5 py-0.5 rounded-full font-bold'
                      : isActive
                        ? 'opacity-70 text-[11px]'
                        : 'text-slate-400 text-[11px]'}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
              <Filter aria-hidden="true" className="w-3.5 h-3.5 text-slate-400" />
              <span>Filter alerts in view...</span>
            </div>
          </div>

          <div className="space-y-6 pt-2" aria-busy={status === 'loading' || isMarkingAllRead}>
            {filteredNotifications.length === 0 ? (
              <div className="rounded-2xl border border-slate-200/70 bg-white p-8 text-center">
                <p className="text-sm font-semibold text-[#0B1B2B]">
                  {notifications.length === 0 ? 'No notifications yet.' : 'No notifications match this filter.'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {notifications.length === 0
                    ? 'New updates will appear here.'
                    : 'Choose another category or view all notifications.'}
                </p>
              </div>
            ) : (
              <>
                {todayList.length > 0 && (
                  <section className="space-y-3" aria-label="Today">
                    <div className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-400 uppercase">
                      <span className="flex items-center gap-1.5">
                        TODAY <span aria-hidden="true" className="w-1.5 h-1.5 rounded-full bg-[#FF7E86]" />
                      </span>
                      <span className="font-semibold text-slate-400 normal-case text-[11px]">
                        {todayUnreadCount} unread {todayUnreadCount === 1 ? 'item' : 'items'}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {todayList.map(notification => (
                        <NotificationCard
                          key={notification.id}
                          notification={notification}
                          isBackendConfigured={isBackendConfigured}
                          isEarlier={false}
                          isReadPending={pendingNotificationIds.includes(notification.id)}
                          isConnectionActionPending={pendingNotificationIds.includes(notification.id)}
                          isMarkingAllRead={isMarkingAllRead}
                          onMarkRead={handleMarkRead}
                          onConnectionRequestAction={handleConnectionRequestAction}
                          onOpenAnalytics={handleOpenAnalytics}
                        />
                      ))}
                    </div>
                  </section>
                )}

                {earlierList.length > 0 && (
                  <section className="space-y-3 pt-3" aria-label="Earlier">
                    <div className="flex items-center justify-between text-xs font-bold tracking-wider text-slate-400 uppercase">
                      <span>EARLIER</span>
                      <span className="font-semibold text-slate-400 normal-case text-[11px]">
                        {earlierUnreadCount === 0
                          ? 'Read'
                          : `${earlierUnreadCount} unread ${earlierUnreadCount === 1 ? 'item' : 'items'}`}
                      </span>
                    </div>

                    <div className="space-y-2.5">
                      {earlierList.map(notification => (
                        <NotificationCard
                          key={notification.id}
                          notification={notification}
                          isBackendConfigured={isBackendConfigured}
                          isEarlier
                          isReadPending={pendingNotificationIds.includes(notification.id)}
                          isConnectionActionPending={pendingNotificationIds.includes(notification.id)}
                          isMarkingAllRead={isMarkingAllRead}
                          onMarkRead={handleMarkRead}
                          onConnectionRequestAction={handleConnectionRequestAction}
                          onOpenAnalytics={handleOpenAnalytics}
                        />
                      ))}
                    </div>
                  </section>
                )}
              </>
            )}
          </div>

          <p role="status" aria-live="polite" className="sr-only">
            {feedback}
          </p>

          <div className="bg-white rounded-2xl p-5 border border-slate-200/70 shadow-2xs flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mt-8">
            <div className="flex items-center gap-3.5">
              <div className="w-10 h-10 rounded-xl bg-[#EDF6FA] text-[#1E7497] flex items-center justify-center flex-shrink-0">
                <SlidersHorizontal aria-hidden="true" className="w-5 h-5" />
              </div>
              <div>
                <p className="text-xs font-bold text-[#0B1B2B]">
                  Manage Notification Preferences
                </p>
                <p className="text-[11px] text-slate-500 mt-0.5">
                  Choose when and how you receive alerts for Connection requests, Mentorship updates, Direct messages, and Career opportunities.
                </p>
              </div>
            </div>

            <div className="flex flex-col sm:items-end gap-1 flex-shrink-0">
              <button
                type="button"
                disabled
                aria-label="Adjust notification settings unavailable in preview"
                className="px-4 py-2 rounded-xl bg-[#0B1B2B] text-white text-xs font-bold transition flex items-center gap-1.5 flex-shrink-0 shadow-2xs cursor-not-allowed opacity-60"
              >
                Adjust Settings →
              </button>
              <span className="text-[11px] text-slate-500">
                Unavailable — requires backend preferences.
              </span>
            </div>
          </div>
        </>
      )}
      </main>
      {analyticsNotification && (
        <AnalyticsPreviewDialog
          notification={analyticsNotification}
          dialogRef={analyticsDialogRef}
          closeButtonRef={analyticsCloseButtonRef}
          onClose={() => setAnalyticsNotification(null)}
        />
      )}
    </>
  );
}
