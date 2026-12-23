import { useEffect, useId, useLayoutEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, MoreVertical, RotateCcw, Search, Trash2, X } from 'lucide-react';
import { groupMessagesByDate, searchMessages } from './messagesModel.js';
import { parseMessageSegments } from './messageSegments.js';
import MessageComposer, { MessageAttachmentPreview } from './MessageComposer.jsx';
import './MessageHistory.css';

function formatTime(timestamp) {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return '';

  return new Intl.DateTimeFormat('en', {
    hour: 'numeric',
    minute: '2-digit',
  }).format(date);
}

export default function MessageHistory({
  conversation,
  messages,
  isNarrow,
  isVisible = true,
  onReturnToList,
  onSendMessage,
  onClearConversation,
  onDeleteConversation,
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [isActionsMenuOpen, setIsActionsMenuOpen] = useState(false);
  const [pendingAction, setPendingAction] = useState(null);
  const [actionError, setActionError] = useState('');
  const [isConfirmingAction, setIsConfirmingAction] = useState(false);
  const historyRef = useRef(null);
  const actionsContainerRef = useRef(null);
  const actionsButtonRef = useRef(null);
  const shouldStickToLatest = useRef(true);
  const confirmDialogTitleId = useId();
  const confirmDialogDescId = useId();
  const filteredMessages = useMemo(
    () => searchMessages(messages, searchQuery),
    [messages, searchQuery],
  );
  const messageGroups = useMemo(
    () => groupMessagesByDate(filteredMessages),
    [filteredMessages],
  );
  const searchId = `messages-thread-search-${conversation.id}`;

  useEffect(() => {
    if (!isActionsMenuOpen) return undefined;

    const handlePointerDown = event => {
      if (actionsContainerRef.current?.contains(event.target)) return;
      setIsActionsMenuOpen(false);
    };
    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        setIsActionsMenuOpen(false);
        actionsButtonRef.current?.focus();
      }
    };

    document.addEventListener('mousedown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('mousedown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isActionsMenuOpen]);

  const openConfirmDialog = action => {
    setIsActionsMenuOpen(false);
    setActionError('');
    setPendingAction(action);
  };

  const closeConfirmDialog = () => {
    if (isConfirmingAction) return;
    setPendingAction(null);
    setActionError('');
    actionsButtonRef.current?.focus();
  };

  const confirmPendingAction = async () => {
    if (!pendingAction || isConfirmingAction) return;
    setIsConfirmingAction(true);
    setActionError('');
    try {
      if (pendingAction === 'clear') {
        await onClearConversation?.(conversation.id);
      } else if (pendingAction === 'delete') {
        await onDeleteConversation?.(conversation.id);
        if (isNarrow) {
          onReturnToList?.();
        }
      }
      setPendingAction(null);
    } catch (error) {
      setActionError(
        typeof error?.message === 'string' && error.message.trim()
          ? error.message
          : 'Unable to complete this preview action.',
      );
    } finally {
      setIsConfirmingAction(false);
    }
  };

  useLayoutEffect(() => {
    const history = historyRef.current;
    if (!history || !shouldStickToLatest.current) return undefined;

    history.scrollTop = history.scrollHeight;
    const frame = window.requestAnimationFrame(() => {
      if (shouldStickToLatest.current) {
        history.scrollTop = history.scrollHeight;
      }
    });

    return () => window.cancelAnimationFrame(frame);
  }, [isVisible, messageGroups]);

  useEffect(() => {
    const history = historyRef.current;
    const composer = history?.nextElementSibling;
    if (!history) return undefined;

    const scrollToLatest = () => {
      if (shouldStickToLatest.current) {
        history.scrollTop = history.scrollHeight;
      }
    };
    const mutationObserver = typeof MutationObserver === 'undefined'
      ? null
      : new MutationObserver(scrollToLatest);
    mutationObserver?.observe(history, { childList: true, subtree: true });

    const resizeObserver = !composer || typeof ResizeObserver === 'undefined'
      ? null
      : new ResizeObserver(scrollToLatest);
    resizeObserver?.observe(composer);

    return () => {
      mutationObserver?.disconnect();
      resizeObserver?.disconnect();
    };
  }, []);

  const handleHistoryScroll = event => {
    const history = event.currentTarget;
    shouldStickToLatest.current = (
      history.scrollHeight - history.scrollTop - history.clientHeight <= 48
    );
  };

  const handleSendMessage = async text => {
    const message = await onSendMessage(conversation.id, text);
    shouldStickToLatest.current = true;
    const history = historyRef.current;
    if (history) {
      history.scrollTop = history.scrollHeight;
      window.setTimeout(() => {
        history.scrollTop = history.scrollHeight;
      }, 0);
    }
    return message;
  };

  const clearSearch = () => setSearchQuery('');
  const handleSearchKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      clearSearch();
    }
  };

  return (
    <section
      className="messages-thread"
      aria-label={`Fictional message history with ${conversation.contact.name}`}
      hidden={!isVisible}
    >
      <header className="messages-thread__header">
        <div className="messages-thread__contact">
          {isNarrow && (
            <button
              type="button"
              className="messages-thread__back"
              aria-label="Back to conversations"
              onClick={onReturnToList}
            >
              <ArrowLeft aria-hidden="true" />
              <span className="messages-thread__back-label">Back</span>
            </button>
          )}
          <span className="messages-thread__avatar" aria-hidden="true">
            {conversation.contact.initials}
          </span>
          <div className="messages-thread__contact-copy">
            <div className="messages-thread__contact-name">
              <h2>{conversation.contact.name}</h2>
              <span>
                {conversation.isMentor ? 'Fictional mentor' : 'Fictional alumni'}
              </span>
            </div>
            <p>
              {conversation.contact.role} · {conversation.contact.organization}
            </p>
            <p className="messages-thread__contact-detail">
              {conversation.contact.location} · Fictional {conversation.contactType} preview
            </p>
            <p
              className="messages-thread__presence"
              aria-label={conversation.activeNow
                ? 'Fictional activity sample; not live presence'
                : 'No live presence information in this preview'}
            >
              <span
                className={`messages-thread__presence-dot${conversation.activeNow
                  ? ' messages-thread__presence-dot--active'
                  : ''}`}
                aria-hidden="true"
              />
              {conversation.activeNow
                ? 'Sample activity · not live presence'
                : 'Live presence is not available'}
            </p>
          </div>
          {(onClearConversation || onDeleteConversation) && (
            <div className="messages-thread__actions" ref={actionsContainerRef}>
              <button
                ref={actionsButtonRef}
                type="button"
                className="messages-thread__actions-trigger"
                aria-label="Conversation actions"
                title="Conversation actions"
                aria-haspopup="menu"
                aria-expanded={isActionsMenuOpen}
                onClick={() => setIsActionsMenuOpen(open => !open)}
              >
                <MoreVertical aria-hidden="true" />
              </button>
              {isActionsMenuOpen && (
                <div
                  className="messages-thread__actions-menu"
                  role="menu"
                  aria-label="Conversation actions"
                >
                  {onClearConversation && (
                    <button
                      type="button"
                      role="menuitem"
                      onClick={() => openConfirmDialog('clear')}
                    >
                      <RotateCcw aria-hidden="true" />
                      Clear conversation
                    </button>
                  )}
                  {onDeleteConversation && (
                    <button
                      type="button"
                      role="menuitem"
                      className="messages-thread__action-danger"
                      onClick={() => openConfirmDialog('delete')}
                    >
                      <Trash2 aria-hidden="true" />
                      Delete conversation
                    </button>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
        <p className="messages-thread__notice">
          Local preview only — messages are not delivered to real people.
        </p>
      </header>

      <div className="messages-thread__search" role="search">
        <Search aria-hidden="true" />
        <label htmlFor={searchId}>Search this conversation</label>
        <input
          id={searchId}
          type="search"
          value={searchQuery}
          onChange={event => setSearchQuery(event.target.value)}
          onKeyDown={handleSearchKeyDown}
          placeholder="Search message text"
        />
        {searchQuery && (
          <button
            type="button"
            aria-label="Clear conversation message search"
            onClick={clearSearch}
          >
            <X aria-hidden="true" />
          </button>
        )}
      </div>

      <div
        ref={historyRef}
        className="messages-thread__history"
        role="log"
        aria-label={`Messages with ${conversation.contact.name}`}
        aria-live="polite"
        aria-relevant="additions text"
        onScroll={handleHistoryScroll}
      >
        {messageGroups.length > 0 ? (
          messageGroups.map(group => (
            <section
              className="messages-thread__date-group"
              key={group.dateKey}
              aria-label={group.label}
            >
              <h3 className="messages-thread__date-label">
                <span>{group.label}</span>
              </h3>
              <ol>
                {group.messages.map(message => {
                  const time = formatTime(message.timestamp);
                  const sender = message.outgoing
                    ? `${message.senderName} (fictional preview)`
                    : conversation.contact.name;

                  return (
                    <li
                      className={`messages-thread__message${message.outgoing ? ' messages-thread__message--outgoing' : ''}`}
                      key={message.id}
                    >
                      <article
                        className="messages-thread__bubble"
                        aria-label={`Message from ${sender}${time ? ` at ${time}` : ''}`}
                      >
                        <div className="messages-thread__message-meta">
                          <strong>{sender}</strong>
                          {time && (
                            <time dateTime={message.timestamp}>
                              {time}
                            </time>
                          )}
                        </div>
                        {message.attachments?.length > 0 && (
                          <div className="messages-thread__attachments">
                            {message.attachments.map(attachment => (
                              <MessageAttachmentPreview
                                key={attachment.id}
                                attachment={attachment}
                                isHistory
                              />
                            ))}
                          </div>
                        )}
                        {message.text && parseMessageSegments(message.text).map((segment, index) => (
                          segment.type === 'code' ? (
                            <div
                              key={`code-${index}`}
                              className="messages-thread__code-block"
                              data-language={segment.language || undefined}
                            >
                              {segment.language && (
                                <span className="messages-thread__code-lang">
                                  {segment.language}
                                </span>
                              )}
                              <pre>
                                <code>{segment.content}</code>
                              </pre>
                            </div>
                          ) : (
                            <p key={`text-${index}`}>{segment.content}</p>
                          )
                        ))}
                        {message.outgoing && message.status && (
                          <span className="messages-thread__message-status">
                            {message.status === 'Local preview only'
                              ? 'Local preview · not delivered'
                              : `Fictional preview status: ${message.status}`}
                          </span>
                        )}
                      </article>
                    </li>
                  );
                })}
              </ol>
            </section>
          ))
        ) : (
          <div className="messages-thread__empty" role="status">
            <h3>
              {messages.length === 0
                ? 'No messages in this fictional conversation yet'
                : 'No preview messages match your search'}
            </h3>
            <p>
              {messages.length === 0
                ? 'Use the composer below to add a local preview message.'
                : 'Try another phrase or clear your conversation search.'}
            </p>
            {searchQuery && (
              <button type="button" onClick={clearSearch}>
                Clear message search
              </button>
            )}
          </div>
        )}
      </div>

      <MessageComposer
        conversationName={conversation.contact.name}
        onSend={handleSendMessage}
      />

      {pendingAction && (
        <div
          className="messages-thread__confirm-backdrop"
          onClick={closeConfirmDialog}
          onKeyDown={event => {
            if (event.key === 'Escape') {
              event.preventDefault();
              closeConfirmDialog();
            }
          }}
        >
          <div
            className="messages-thread__confirm-dialog"
            role="dialog"
            aria-modal="true"
            aria-labelledby={confirmDialogTitleId}
            aria-describedby={confirmDialogDescId}
            onClick={event => event.stopPropagation()}
          >
            <h3 id={confirmDialogTitleId}>
              {pendingAction === 'delete'
                ? 'Delete conversation from local preview?'
                : 'Clear conversation in local preview?'}
            </h3>
            <p id={confirmDialogDescId}>
              {pendingAction === 'delete'
                ? `This removes ${conversation.contact.name} and its local preview messages from your preview list. This is local preview only and does not affect any remote server.`
                : `This removes all local preview messages with ${conversation.contact.name} and resets its preview text while keeping the conversation in your list. This is local preview only and does not affect any remote server.`}
            </p>
            {actionError && (
              <p className="messages-thread__confirm-error" role="alert">
                {actionError}
              </p>
            )}
            <div className="messages-thread__confirm-actions">
              <button
                type="button"
                className="messages-thread__confirm-cancel"
                disabled={isConfirmingAction}
                onClick={closeConfirmDialog}
              >
                Cancel
              </button>
              <button
                type="button"
                className="messages-thread__confirm-danger"
                disabled={isConfirmingAction}
                onClick={confirmPendingAction}
              >
                {isConfirmingAction
                  ? 'Applying…'
                  : pendingAction === 'delete'
                    ? 'Delete conversation'
                    : 'Clear conversation'}
              </button>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
