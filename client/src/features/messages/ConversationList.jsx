import { useEffect, useRef, useState } from 'react';
import {
  Archive,
  ArchiveRestore,
  CheckCheck,
  RotateCcw,
  Search,
  SlidersHorizontal,
  SquarePen,
  X,
} from 'lucide-react';
import {
  filterConversationResults,
  filterConversationsByTab,
  getConversationTabCounts,
  MESSAGE_TABS,
} from './messagesModel.js';
import './ConversationList.css';

const tabLabels = {
  all: 'All',
  unread: 'Unread',
  mentors: 'Mentors',
  archived: 'Archived',
};

function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  if (!Number.isFinite(date.getTime())) return '';

  return new Intl.DateTimeFormat('en', {
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export default function ConversationList({
  conversations,
  messages = [],
  onMarkRead,
  onSetArchived,
  selectedConversationId,
  onSelectConversation,
  renderSelectedConversation,
}) {
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [contactType, setContactType] = useState('all');
  const [activeNow, setActiveNow] = useState(false);
  const [filterPanelOpen, setFilterPanelOpen] = useState(false);
  const [localSelectedId, setLocalSelectedId] = useState(() => {
    const firstActive = conversations.find(conversation => !conversation.archived);
    return firstActive?.id || conversations[0]?.id || '';
  });
  const selectedId = selectedConversationId ?? localSelectedId;
  const [mobileView, setMobileView] = useState('list');
  const [isNarrow, setIsNarrow] = useState(() =>
    typeof window !== 'undefined'
      && window.matchMedia('(max-width: 899px)').matches,
  );
  const [pendingActionFocus, setPendingActionFocus] = useState(null);
  const tabRefs = useRef({});
  const conversationItemRefs = useRef({});
  const searchInputRef = useRef(null);
  const workspaceRef = useRef(null);
  const [pendingMobileFocus, setPendingMobileFocus] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    const media = window.matchMedia('(max-width: 899px)');
    const update = () => setIsNarrow(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);

  const filters = {
    query: searchQuery,
    contactType,
    activeNow,
  };
  const filteredConversations = filterConversationResults(
    conversations,
    filters,
    messages,
  );
  const counts = getConversationTabCounts(conversations, filters, messages);
  const visibleConversations = filterConversationsByTab(
    filteredConversations,
    activeTab,
  );
  const markRead = conversationId => {
    setPendingActionFocus({ type: 'conversation', id: conversationId });
    onMarkRead(conversationId);
  };
  const setArchived = (conversationId, archived) => {
    const nextConversation = visibleConversations.find(
      conversation => conversation.id !== conversationId,
    );
    setPendingActionFocus(nextConversation
      ? { type: 'conversation', id: nextConversation.id }
      : { type: 'tab', tab: activeTab });
    onSetArchived(conversationId, archived);
  };
  const selectedConversation = conversations.find(conversation =>
    conversation.id === selectedId,
  ) || null;

  const selectConversation = conversationId => {
    const targetConversation = conversations.find(
      conversation => conversation.id === conversationId,
    );
    if (selectedConversationId === undefined) {
      setLocalSelectedId(conversationId);
    }
    onSelectConversation?.(conversationId);
    if (targetConversation?.unreadCount > 0) {
      onMarkRead?.(conversationId);
    }
    if (isNarrow) {
      setPendingMobileFocus('detail');
      setMobileView('chat');
    }
  };

  const returnToList = () => {
    if (isNarrow) setPendingMobileFocus('list');
    setMobileView('list');
  };

  const handleWorkspaceFocus = event => {
    const target = event.target;
    const isExpectedTarget = (
      pendingMobileFocus === 'detail'
      && target.matches('.messages-thread__back, .messages-selected-placeholder__back')
    ) || (
      pendingMobileFocus === 'list'
      && target.matches('.messages-conversation-item, #messages-conversation-search')
    );
    const isExpectedActionTarget = (
      pendingActionFocus?.type === 'conversation'
      && target === conversationItemRefs.current[pendingActionFocus.id]
    ) || (
      pendingActionFocus?.type === 'tab'
      && target === tabRefs.current[pendingActionFocus.tab]
    );
    if (isExpectedTarget) setPendingMobileFocus('');
    if (isExpectedActionTarget) setPendingActionFocus(null);
  };

  useEffect(() => {
    if (!isNarrow || !pendingMobileFocus) return;

    if (pendingMobileFocus === 'detail' && mobileView === 'chat') {
      workspaceRef.current
        ?.querySelector(
          '.messages-thread:not([hidden]) .messages-thread__back, '
          + '.messages-selected-placeholder:not([hidden]) .messages-selected-placeholder__back',
        )
        ?.focus();
    } else if (pendingMobileFocus === 'list' && mobileView === 'list') {
      (
        conversationItemRefs.current[selectedId]
        || searchInputRef.current
      )?.focus();
    } else {
      return;
    }
  }, [isNarrow, mobileView, pendingMobileFocus, selectedId]);

  useEffect(() => {
    if (!pendingActionFocus) return;

    if (pendingActionFocus.type === 'conversation') {
      conversationItemRefs.current[pendingActionFocus.id]?.focus();
    } else {
      tabRefs.current[pendingActionFocus.tab]?.focus();
    }
  }, [pendingActionFocus]);

  const handleTabKeyDown = (event, tab) => {
    if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;

    event.preventDefault();
    const index = MESSAGE_TABS.indexOf(tab);
    let nextIndex = index;
    if (event.key === 'ArrowLeft') {
      nextIndex = (index - 1 + MESSAGE_TABS.length) % MESSAGE_TABS.length;
    }
    if (event.key === 'ArrowRight') {
      nextIndex = (index + 1) % MESSAGE_TABS.length;
    }
    if (event.key === 'Home') nextIndex = 0;
    if (event.key === 'End') nextIndex = MESSAGE_TABS.length - 1;
    const nextTab = MESSAGE_TABS[nextIndex];
    setActiveTab(nextTab);
    tabRefs.current[nextTab]?.focus();
  };

  const showList = !isNarrow || mobileView === 'list';
  const showDetail = !isNarrow || mobileView === 'chat';
  const activeFilterCount = (
    (contactType !== 'all' ? 1 : 0)
    + (activeNow ? 1 : 0)
  );

  const clearSearch = () => setSearchQuery('');
  const clearAllFilters = () => {
    setSearchQuery('');
    setContactType('all');
    setActiveNow(false);
  };
  const handleSearchKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      clearSearch();
    }
  };

  return (
    <section
      ref={workspaceRef}
      onFocus={handleWorkspaceFocus}
      className="messages-conversation-workspace"
      aria-label="Fictional Messages workspace"
      data-mobile-view={mobileView}
    >
      {showList && (
        <section
          className="messages-conversation-panel"
          aria-labelledby="messages-conversation-title"
        >
          <header className="messages-conversation-panel__header">
            <div className="messages-conversation-panel__title-row">
              <h2 id="messages-conversation-title">Direct Messages</h2>
              <span
                className="messages-conversation-panel__count-badge"
                aria-label={`${counts.all} conversations`}
              >
                {counts.all}
              </span>
              <span
                className="messages-conversation-panel__unread-badge"
                aria-label={`${counts.unread} unread messages in the preview`}
              >
                {counts.unread} unread
              </span>
              <button
                type="button"
                className="messages-conversation-panel__new"
                aria-label="New conversation unavailable in this preview"
                title="Starting new conversations is not available in this preview."
                disabled
              >
                <SquarePen aria-hidden="true" />
              </button>
            </div>
            <p className="messages-conversation-panel__eyebrow">
              Fictional inbox · local preview only, not delivered
            </p>
          </header>

          <div className="messages-conversation-controls">
            <div className="messages-conversation-search" role="search">
              <Search aria-hidden="true" />
              <label className="messages-conversation-search__label" htmlFor="messages-conversation-search">
                Search conversations
              </label>
              <input
                ref={searchInputRef}
                id="messages-conversation-search"
                type="search"
                value={searchQuery}
                onChange={event => setSearchQuery(event.target.value)}
                onKeyDown={handleSearchKeyDown}
                placeholder="Search name, role, company, education, or messages"
              />
              {searchQuery && (
                <button
                  type="button"
                  aria-label="Clear conversation search"
                  onClick={clearSearch}
                >
                  <X aria-hidden="true" />
                </button>
              )}
              <button
                type="button"
                className="messages-conversation-filter-toggle"
                aria-label={`Conversation filters${activeFilterCount ? `, ${activeFilterCount} active` : ''}`}
                aria-expanded={filterPanelOpen}
                aria-controls="messages-conversation-filter-panel"
                onClick={() => setFilterPanelOpen(open => !open)}
              >
                <SlidersHorizontal aria-hidden="true" />
                {activeFilterCount > 0 && (
                  <span aria-hidden="true">{activeFilterCount}</span>
                )}
              </button>
            </div>

            <div
              id="messages-conversation-filter-panel"
              className="messages-conversation-filter-panel"
              hidden={!filterPanelOpen}
            >
                <label htmlFor="messages-contact-type">
                  Contact type
                  <select
                    id="messages-contact-type"
                    value={contactType}
                    onChange={event => setContactType(event.target.value)}
                  >
                    <option value="all">All contacts</option>
                    <option value="mentor">Mentors</option>
                    <option value="alumni">Alumni</option>
                  </select>
                </label>
                <label className="messages-conversation-active-filter" htmlFor="messages-active-now">
                  <input
                    id="messages-active-now"
                    type="checkbox"
                    checked={activeNow}
                    onChange={event => setActiveNow(event.target.checked)}
                  />
                  Active now
                </label>
                <button type="button" onClick={clearAllFilters}>
                  <RotateCcw aria-hidden="true" />
                  Clear search and filters
                </button>
            </div>

            {(searchQuery || activeFilterCount > 0) && (
              <p className="messages-conversation-active-summary" aria-live="polite">
                {[
                  searchQuery ? `Search: “${searchQuery.trim()}”` : '',
                  contactType !== 'all'
                    ? `Contact: ${contactType === 'mentor' ? 'Mentors' : 'Alumni'}`
                    : '',
                  activeNow ? 'Active now' : '',
                ].filter(Boolean).join(' · ')}
              </p>
            )}
          </div>

          <div
            className="messages-conversation-tabs"
            role="tablist"
            aria-label="Filter conversations"
          >
            {MESSAGE_TABS.map(tab => (
              <button
                key={tab}
                ref={element => {
                  tabRefs.current[tab] = element;
                }}
                type="button"
                role="tab"
                id={`messages-tab-${tab}`}
                aria-controls="messages-conversation-list"
                aria-selected={activeTab === tab}
                tabIndex={activeTab === tab ? 0 : -1}
                onClick={() => setActiveTab(tab)}
                onKeyDown={event => handleTabKeyDown(event, tab)}
              >
                {tabLabels[tab]}
                <span aria-label={`${counts[tab]} ${tabLabels[tab].toLowerCase()}`}>
                  {counts[tab]}
                </span>
              </button>
            ))}
          </div>

          <div
            id="messages-conversation-list"
            className="messages-conversation-list"
            role="tabpanel"
            aria-labelledby={`messages-tab-${activeTab}`}
            tabIndex={0}
          >
            {visibleConversations.length > 0 ? (
              <ul aria-label={`${tabLabels[activeTab]} conversations`}>
                {visibleConversations.map(conversation => {
                  const isSelected = conversation.id === selectedId;
                  const hasUnread = conversation.unreadCount > 0;

                  return (
                    <li key={conversation.id}>
                      <button
                        ref={element => {
                          if (element) {
                            conversationItemRefs.current[conversation.id] = element;
                          } else {
                            delete conversationItemRefs.current[conversation.id];
                          }
                        }}
                        type="button"
                        className={`messages-conversation-item${isSelected ? ' messages-conversation-item--selected' : ''}${hasUnread ? ' messages-conversation-item--unread' : ''}`}
                        aria-pressed={isSelected}
                        aria-label={`${conversation.contact.name}, ${conversation.contact.role} at ${conversation.contact.organization}. ${conversation.lastMessagePreview}. ${hasUnread ? `${conversation.unreadCount} unread` : 'No unread messages'}${conversation.archived ? '. Archived conversation' : ''}`}
                        onClick={() => selectConversation(conversation.id)}
                      >
                        <span className="messages-conversation-item__avatar" aria-hidden="true">
                          {conversation.contact.initials}
                        </span>
                        <span className="messages-conversation-item__body">
                          <span className="messages-conversation-item__name-row">
                            <strong>{conversation.contact.name}</strong>
                            <time
                              dateTime={conversation.lastMessageTimestamp}
                            >
                              {formatTimestamp(conversation.lastMessageTimestamp)}
                            </time>
                          </span>
                          <span className="messages-conversation-item__role">
                            {conversation.contact.role} · {conversation.contact.organization}
                          </span>
                          <span className="messages-conversation-item__preview">
                            {conversation.lastMessagePreview}
                          </span>
                        </span>
                        {hasUnread && (
                          <span
                            className="messages-conversation-item__unread"
                            aria-hidden="true"
                          >
                            {conversation.unreadCount}
                          </span>
                        )}
                      </button>

                      {isSelected && (
                        <div className="messages-conversation-item__actions">
                          {hasUnread && (
                            <button
                              type="button"
                              onClick={() => markRead(conversation.id)}
                            >
                              <CheckCheck aria-hidden="true" />
                              Mark as read
                              <span className="messages-conversation-item__action-note">
                                Preview only
                              </span>
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setArchived(conversation.id, !conversation.archived)}
                          >
                            {conversation.archived ? (
                              <ArchiveRestore aria-hidden="true" />
                            ) : (
                              <Archive aria-hidden="true" />
                            )}
                            {conversation.archived ? 'Restore in preview' : 'Archive in preview'}
                          </button>
                        </div>
                      )}
                    </li>
                  );
                })}
              </ul>
            ) : (
              <div className="messages-conversation-empty" role="status">
                <h3>
                  {searchQuery || activeFilterCount > 0
                    ? 'No matching conversations'
                    : `No ${tabLabels[activeTab].toLowerCase()} conversations`}
                </h3>
                <p>
                  {searchQuery || activeFilterCount > 0
                    ? 'Try different search text or clear the contact and presence filters.'
                    : activeTab === 'unread'
                    ? 'There are no unread conversations in this fictional preview.'
                    : `There are no conversations in the ${tabLabels[activeTab].toLowerCase()} view.`}
                </p>
                {(activeTab !== 'all' || searchQuery || activeFilterCount > 0) && (
                  <button
                    type="button"
                    onClick={() => {
                      setActiveTab('all');
                      clearAllFilters();
                    }}
                  >
                    <RotateCcw aria-hidden="true" />
                    Return to All and clear filters
                  </button>
                )}
              </div>
            )}
          </div>
        </section>
      )}

      {renderSelectedConversation && conversations.length > 0
        ? conversations.map(conversation => renderSelectedConversation(conversation, {
          isNarrow,
          isVisible: showDetail && conversation.id === selectedId,
          onReturnToList: returnToList,
        }))
        : (
          <section
            className="messages-selected-placeholder"
            aria-labelledby="messages-selected-title"
            hidden={!showDetail}
          >
            {isNarrow && (
              <button
                type="button"
                className="messages-selected-placeholder__back"
                onClick={returnToList}
              >
                Back to conversations
              </button>
            )}
            {selectedConversation ? (
              <>
                <div
                  className="messages-selected-placeholder__avatar"
                  aria-hidden="true"
                >
                  {selectedConversation.contact.initials}
                </div>
                <p className="messages-selected-placeholder__eyebrow">
                  Selected fictional conversation
                </p>
                <h2 id="messages-selected-title">
                  {selectedConversation.contact.name}
                </h2>
                <p>
                  {selectedConversation.contact.role} ·{' '}
                  {selectedConversation.contact.organization}
                </p>
                <div className="messages-selected-placeholder__preview">
                  <strong>Conversation history is coming in the next stage.</strong>
                  <span>
                    Selection and preview-only archive/read state are available now.
                    No message was read or changed on a server.
                  </span>
                </div>
              </>
            ) : (
              <>
                <h2 id="messages-selected-title">Select a conversation</h2>
                <p>Choose a fictional conversation from the list.</p>
              </>
            )}
          </section>
        )}
    </section>
  );
}
