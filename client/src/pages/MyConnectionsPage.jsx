import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Check,
  Clock3,
  RotateCcw,
  Search,
  Users,
  UserRoundPlus,
  UserRoundCheck,
  UserRoundX,
  X,
} from 'lucide-react';
import ConnectionCard from '../features/connections/ConnectionCard.jsx';
import ConnectionProfileDialog from '../features/connections/ConnectionProfileDialog.jsx';
import {
  filterConnections,
  getConnectionSummary,
  getConnectionTabCounts,
} from '../features/connections/connectionsModel.js';
import { connectionsPreviewService } from '../features/connections/connectionsService.js';
import './MyConnectionsPage.css';

const TABS = [
  { id: 'connections', countKey: 'all', label: 'All Connections' },
  { id: 'receivedRequests', countKey: 'received', label: 'Received Requests' },
  { id: 'sentRequests', countKey: 'sent', label: 'Sent Requests' },
  { id: 'suggestions', countKey: 'suggested', label: 'Suggestions' },
];

const EMPTY_FILTERS = {
  query: '',
  memberCategory: '',
  isMentor: false,
  isFaculty: false,
  cohort: '',
  location: '',
  recentOnly: false,
};

const TAB_HEADINGS = {
  connections: 'Your connections',
  receivedRequests: 'Received requests',
  sentRequests: 'Sent requests',
  suggestions: 'People you may know',
};

const QUICK_SEARCHES = [
  { label: 'Software Engineering', key: 'query', value: 'Software Engineering' },
  { label: 'Data Science', key: 'query', value: 'Data Science' },
  { label: 'Accra', key: 'query', value: 'Accra' },
  { label: 'FinTech', key: 'query', value: 'FinTech' },
  { label: 'Students', key: 'memberCategory', value: 'student' },
  { label: 'Mentors', key: 'isMentor', value: true },
];

const connectionDateFormatter = new Intl.DateTimeFormat(undefined, {
  month: 'short',
  day: 'numeric',
});

function getErrorMessage(error, fallback) {
  return typeof error?.message === 'string' && error.message.trim()
    ? error.message
    : fallback;
}

function formatConnectionDate(date) {
  const timestamp = Date.parse(date);
  return Number.isFinite(timestamp) ? connectionDateFormatter.format(timestamp) : '';
}

function getUniqueOptions(records, field) {
  return [...new Set(records
    .map(record => record[field])
    .filter(value => typeof value === 'string' && value.trim()))]
    .sort((first, second) => first.localeCompare(second));
}

export default function MyConnectionsPage({
  service = connectionsPreviewService,
} = {}) {
  const isBackendMode = Boolean(service?.isBackendConfigured?.());
  const [data, setData] = useState(null);
  const [status, setStatus] = useState('loading');
  const [loadError, setLoadError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [activeTab, setActiveTab] = useState('connections');
  const [filters, setFilters] = useState(EMPTY_FILTERS);
  const [actionError, setActionError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [dialogState, setDialogState] = useState(null);
  const [isRemoving, setIsRemoving] = useState(false);
  const tabRefs = useRef({});
  const dialogReturnFocusRef = useRef(null);
  const resultsHeadingRef = useRef(null);
  const focusResultsAfterUpdate = useRef(false);
  const focusResultsAfterDialogClose = useRef(false);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    service
      .listConnections({ signal: controller.signal })
      .then(items => {
        if (!active || controller.signal.aborted) return;
        setData(items);
        setStatus('ready');
      })
      .catch(error => {
        if (!active || controller.signal.aborted || error?.name === 'AbortError') return;
        setLoadError(error);
        setStatus('error');
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [loadAttempt, service]);

  useEffect(() => {
    if (!focusResultsAfterUpdate.current) return;
    focusResultsAfterUpdate.current = false;
    resultsHeadingRef.current?.focus();
  }, [data]);

  const retryLoading = () => {
    setLoadError(null);
    setStatus('loading');
    setLoadAttempt(attempt => attempt + 1);
  };

  const allRecords = useMemo(() => (
    data
      ? [
        ...data.connections,
        ...data.receivedRequests,
        ...data.sentRequests,
        ...data.suggestions,
      ]
      : []
  ), [data]);
  const tabCounts = getConnectionTabCounts(data);
  const summary = getConnectionSummary(data, { asOf: new Date() });
  const activeItems = data?.[activeTab] || [];
  const visibleItems = filterConnections(activeItems, {
    ...filters,
    isMentor: filters.isMentor ? true : undefined,
    isFaculty: filters.isFaculty ? true : undefined,
    asOf: new Date(),
  });
  const locations = getUniqueOptions(allRecords, 'location');
  const cohorts = [...new Set(allRecords
    .map(record => record.cohort)
    .filter(Number.isInteger))]
    .sort((first, second) => first - second);
  const recentConnections = useMemo(() => (
    (data?.connections || [])
      .filter(person => person.connectedAt)
      .sort((first, second) => Date.parse(second.connectedAt) - Date.parse(first.connectedAt))
      .slice(0, 4)
  ), [data]);
  const overviewItems = [
    { id: 'all', label: 'All connections', count: summary.connections, filters: {} },
    {
      id: 'recent',
      label: 'Recent additions',
      count: summary.recentConnections,
      filters: { recentOnly: true },
    },
    {
      id: 'mentors',
      label: 'Mentors',
      count: filterConnections(data?.connections || [], { isMentor: true }).length,
      filters: { isMentor: true },
    },
    {
      id: 'faculty',
      label: 'Faculty & staff',
      count: filterConnections(data?.connections || [], { isFaculty: true }).length,
      filters: { isFaculty: true },
    },
  ];
  const hasOtherOverviewFilters = Boolean(
    filters.query.trim()
    || filters.memberCategory
    || filters.cohort
    || filters.location,
  );
  const activeOverviewId = activeTab !== 'connections' || hasOtherOverviewFilters
    ? null
    : filters.isMentor && !filters.isFaculty && !filters.recentOnly
      ? 'mentors'
      : filters.isFaculty && !filters.isMentor && !filters.recentOnly
        ? 'faculty'
        : filters.recentOnly && !filters.isMentor && !filters.isFaculty
          ? 'recent'
          : !filters.isMentor && !filters.isFaculty && !filters.recentOnly
            ? 'all'
            : null;
  const hasActiveFilters = Boolean(
    filters.query.trim()
    || filters.memberCategory
    || filters.isMentor
    || filters.isFaculty
    || filters.cohort
    || filters.location
    || filters.recentOnly,
  );

  const updateFilter = (key, value) => {
    setFilters(current => ({ ...current, [key]: value }));
    setActionError('');
    setStatusMessage('');
  };

  const clearFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
    setActionError('');
    setStatusMessage('Search and filters cleared.');
  };

  const selectOverview = item => {
    setActiveTab('connections');
    setFilters({ ...EMPTY_FILTERS, ...item.filters });
    setActionError('');
    setStatusMessage('');
  };

  const toggleQuickSearch = item => {
    const currentValue = filters[item.key];
    const nextValue = currentValue === item.value
      ? item.key === 'isMentor' ? false : ''
      : item.value;
    updateFilter(item.key, nextValue);
  };

  const selectTab = tabId => {
    setActiveTab(tabId);
    setFilters(current => ({ ...current, recentOnly: false }));
    setActionError('');
    setStatusMessage('');
  };

  const handleTabKeyDown = (event, currentTab) => {
    const currentIndex = TABS.findIndex(tab => tab.id === currentTab);
    let nextIndex;
    if (event.key === 'ArrowRight') nextIndex = (currentIndex + 1) % TABS.length;
    else if (event.key === 'ArrowLeft') nextIndex = (currentIndex - 1 + TABS.length) % TABS.length;
    else if (event.key === 'Home') nextIndex = 0;
    else if (event.key === 'End') nextIndex = TABS.length - 1;
    else return;

    event.preventDefault();
    const nextTab = TABS[nextIndex];
    selectTab(nextTab.id);
    tabRefs.current[nextTab.id]?.focus();
  };

  const runAction = async (action, person, { focusAfterDialogClose = false } = {}) => {
    const actionMethods = {
      accept: service.acceptRequest,
      decline: service.declineRequest,
      cancel: service.cancelSentRequest,
      connect: service.connectToSuggestion,
      dismiss: service.dismissSuggestion,
      remove: service.removeConnection,
    };
    const messages = isBackendMode
      ? {
        accept: `${person.name}'s connection request was accepted.`,
        decline: `${person.name}'s connection request was declined.`,
        cancel: `The pending request to ${person.name} was cancelled.`,
        connect: `A connection request was sent to ${person.name}.`,
        dismiss: `${person.name} was dismissed from suggestions.`,
        remove: `${person.name} was removed from your connections.`,
      }
      : {
        accept: `${person.name}'s request was accepted in this local preview only. Nothing was sent.`,
        decline: `${person.name}'s request was declined in this local preview only. Nothing was sent.`,
        cancel: `The pending preview request to ${person.name} was cancelled. Nothing was sent.`,
        connect: `A preview request for ${person.name} is now listed as sent. Nothing was sent to a real person.`,
        dismiss: `${person.name} was dismissed from preview suggestions.`,
        remove: `${person.name} was removed from this in-memory preview only. No real connection changed.`,
      };
    const method = actionMethods[action];
    if (!method || !person?.id) {
      setActionError(isBackendMode
        ? 'That connection action is unavailable.'
        : 'That preview action is unavailable.');
      return false;
    }

    setActionError('');
    setStatusMessage('');
    if (action === 'remove') setIsRemoving(true);

    try {
      const updatedData = await method(person.id);
      setData(updatedData);
      setStatusMessage(messages[action]);
      if (focusAfterDialogClose) {
        focusResultsAfterDialogClose.current = true;
      } else {
        focusResultsAfterUpdate.current = true;
      }
      return true;
    } catch (error) {
      setActionError(getErrorMessage(
        error,
        isBackendMode
          ? 'The connection action could not be completed.'
          : 'The preview action could not be completed.',
      ));
      return false;
    } finally {
      if (action === 'remove') setIsRemoving(false);
    }
  };

  const handleCardAction = (action, person, trigger) => {
    if (action === 'remove') {
      setActionError('');
      dialogReturnFocusRef.current = trigger;
      setDialogState({ person, mode: 'remove-confirmation' });
      return;
    }
    runAction(action, person);
  };

  const handleDialogClose = () => {
    setDialogState(null);
    const returnFocusTarget = dialogReturnFocusRef.current;
    dialogReturnFocusRef.current = null;
    if (focusResultsAfterDialogClose.current) {
      focusResultsAfterDialogClose.current = false;
      window.requestAnimationFrame(() => resultsHeadingRef.current?.focus());
    } else {
      window.requestAnimationFrame(() => {
        if (returnFocusTarget?.isConnected) returnFocusTarget.focus();
      });
    }
  };

  const handleRemoveConfirm = () => runAction(
    'remove',
    dialogState?.person,
    { focusAfterDialogClose: true },
  );

  const loadErrorMessage = getErrorMessage(
    loadError,
    isBackendMode
      ? 'Connections could not be loaded from the configured backend.'
      : 'The fictional connections preview could not be loaded.',
  );

  return (
    <main className="my-connections-page">
      <header className="my-connections-page__header">
        <div className="my-connections-page__heading">
          <p className="my-connections-page__eyebrow">AlumniLink community</p>
          <h1 className="my-connections-page__title">My Network</h1>
          <p className="my-connections-page__description">
            Keep track of your professional community and connection requests.
          </p>
        </div>
        <div className="my-connections-page__network-count" aria-label={`${summary.connections} connections`}>
          <Users aria-hidden="true" />
          <strong>{summary.connections}</strong>
          <span>connections</span>
        </div>
      </header>

      <aside
        className="my-connections-page__notice"
        aria-label={isBackendMode ? 'Backend connection notice' : 'Preview data notice'}
      >
        <strong>{isBackendMode ? 'API configured.' : 'Fictional preview only.'}</strong>
        <span>
          {isBackendMode
            ? 'Connection actions target the configured backend API. Canceling sent requests and dismissing suggestions are unavailable under the current backend contract.'
            : 'All profiles and actions are illustrative. No real requests are sent, and preview changes are held in memory only and are cleared when you reload the app.'}
        </span>
      </aside>

      <section className="connections-summary" aria-label="Connection summary">
        <article className="connections-summary__card">
          <span className="connections-summary__icon"><Users aria-hidden="true" /></span>
          <div>
            <p>Connections</p>
            <strong>{summary.connections}</strong>
          </div>
        </article>
        <article className="connections-summary__card">
          <span className="connections-summary__icon connections-summary__icon--incoming">
            <UserRoundPlus aria-hidden="true" />
          </span>
          <div>
            <p>Incoming requests</p>
            <strong>{summary.incomingRequests}</strong>
          </div>
        </article>
        <article className="connections-summary__card">
          <span className="connections-summary__icon connections-summary__icon--sent">
            <UserRoundCheck aria-hidden="true" />
          </span>
          <div>
            <p>Sent requests</p>
            <strong>{summary.sentRequests}</strong>
          </div>
        </article>
        <article className="connections-summary__card">
          <span className="connections-summary__icon connections-summary__icon--recent">
            <UserRoundX aria-hidden="true" />
          </span>
          <div>
            <p>Recent connections</p>
            <strong>{summary.recentConnections}</strong>
          </div>
        </article>
      </section>

      {status === 'loading' && (
        <p className="my-connections-page__state" role="status" aria-live="polite" aria-busy="true">
          {isBackendMode ? 'Loading connections…' : 'Loading fictional connections…'}
        </p>
      )}

      {status === 'error' && (
        <section
          className="my-connections-page__error"
          role="alert"
          aria-labelledby="connections-error-title"
        >
          <div>
            <h2 id="connections-error-title">
              {isBackendMode ? 'Connections unavailable' : 'Connections preview unavailable'}
            </h2>
            <p>{loadErrorMessage}</p>
          </div>
          <button type="button" onClick={retryLoading}>
            <RotateCcw aria-hidden="true" />
            Try again
          </button>
        </section>
      )}

      {status === 'ready' && (
        <div className="connections-workspace">
          <aside className="connections-overview" aria-labelledby="connections-overview-title">
            <div className="connections-panel__heading">
              <div>
                <p className="my-connections-page__eyebrow">Your community</p>
                <h2 id="connections-overview-title">Network overview</h2>
              </div>
              <Users aria-hidden="true" />
            </div>
            <nav className="connections-overview__list" aria-label="Network overview filters">
              {overviewItems.map(item => (
                <button
                  key={item.id}
                  type="button"
                  aria-pressed={activeOverviewId === item.id}
                  onClick={() => selectOverview(item)}
                >
                  <span>{item.label}</span>
                  <strong>{item.count}</strong>
                </button>
              ))}
            </nav>
          </aside>

          <div className="connections-workspace__main">
          <section className="connections-controls" aria-label="Search and filter connections">
            <div className="connections-controls__intro">
              <p className="my-connections-page__eyebrow">Find your people</p>
              <h2>Search your network</h2>
              <p>Discover connections by name, career, location, or shared interests.</p>
            </div>
            <div className="connections-controls__search-row">
              <div className="connections-controls__search" role="search">
                <Search aria-hidden="true" />
                <label htmlFor="connections-search">
                  Search connections by name, role, organization, institution, location, tags, or profile details
                </label>
                <input
                  id="connections-search"
                  type="search"
                  value={filters.query}
                  placeholder="Search your network"
                  onChange={event => updateFilter('query', event.target.value)}
                  onKeyDown={event => {
                    if (event.key === 'Escape') updateFilter('query', '');
                  }}
                />
                {filters.query && (
                  <button
                    type="button"
                    aria-label="Clear connection search"
                    onClick={() => updateFilter('query', '')}
                  >
                    <X aria-hidden="true" />
                  </button>
                )}
              </div>
              <button
                type="button"
                className="connections-controls__clear"
                onClick={clearFilters}
                disabled={!hasActiveFilters}
              >
                <RotateCcw aria-hidden="true" />
                Clear filters
              </button>
            </div>

            <div className="connections-quick-search" aria-label="Quick searches">
              <span>Quick searches</span>
              <div>
                {QUICK_SEARCHES.map(item => (
                  <button
                    key={item.label}
                    type="button"
                    aria-pressed={filters[item.key] === item.value}
                    onClick={() => toggleQuickSearch(item)}
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="connections-filters">
              <label htmlFor="connections-member-category">
                Member category
                <select
                  id="connections-member-category"
                  value={filters.memberCategory}
                  onChange={event => updateFilter('memberCategory', event.target.value)}
                >
                  <option value="">All categories</option>
                  <option value="alumni">Alumni</option>
                  <option value="student">Students</option>
                </select>
              </label>
              <label htmlFor="connections-cohort">
                Cohort
                <select
                  id="connections-cohort"
                  value={filters.cohort}
                  onChange={event => updateFilter('cohort', event.target.value)}
                >
                  <option value="">All cohorts</option>
                  {cohorts.map(cohort => (
                    <option key={cohort} value={cohort}>Class of {cohort}</option>
                  ))}
                </select>
              </label>
              <label htmlFor="connections-location">
                Location
                <select
                  id="connections-location"
                  value={filters.location}
                  onChange={event => updateFilter('location', event.target.value)}
                >
                  <option value="">All locations</option>
                  {locations.map(location => (
                    <option key={location} value={location}>{location}</option>
                  ))}
                </select>
              </label>
              <fieldset className="connections-filters__toggles">
                <legend>Profile filters</legend>
                <label>
                  <input
                    type="checkbox"
                    checked={filters.isMentor}
                    onChange={event => updateFilter('isMentor', event.target.checked)}
                  />
                  Mentor
                </label>
                <label>
                  <input
                    type="checkbox"
                    checked={filters.isFaculty}
                    onChange={event => updateFilter('isFaculty', event.target.checked)}
                  />
                  Faculty &amp; staff
                </label>
                <label title="Recent connection dates are available for the All Connections list only.">
                  <input
                    type="checkbox"
                    checked={filters.recentOnly}
                    disabled={activeTab !== 'connections'}
                    onChange={event => updateFilter('recentOnly', event.target.checked)}
                  />
                  Recent (30 days)
                </label>
              </fieldset>
            </div>
          </section>

          <section className="connections-results" aria-label="Connection lists">
            <div className="connections-tabs" role="tablist" aria-label="Connection lists">
              {TABS.map(tab => (
                <button
                  key={tab.id}
                  ref={element => {
                    tabRefs.current[tab.id] = element;
                  }}
                  id={`connections-tab-${tab.id}`}
                  type="button"
                  role="tab"
                  aria-selected={activeTab === tab.id}
                  aria-controls="connections-results-panel"
                  tabIndex={activeTab === tab.id ? 0 : -1}
                  onClick={() => selectTab(tab.id)}
                  onKeyDown={event => handleTabKeyDown(event, tab.id)}
                >
                  {tab.label}
                  <span>{tabCounts[tab.countKey]}</span>
                </button>
              ))}
            </div>

            <div
              id="connections-results-panel"
              className="connections-results__panel"
              role="tabpanel"
              aria-labelledby={`connections-tab-${activeTab}`}
              tabIndex={0}
            >
              <div className="connections-results__heading">
                <div>
                  <p className="my-connections-page__eyebrow">
                    {isBackendMode ? 'Connected network' : 'Fictional network preview'}
                  </p>
                  <h2 ref={resultsHeadingRef} tabIndex={-1}>{TAB_HEADINGS[activeTab]}</h2>
                </div>
                <p className="connections-results__count" aria-live="polite" aria-atomic="true">
                  Showing {visibleItems.length} of {activeItems.length}
                </p>
              </div>

              {actionError && (
                <p className="connections-results__error" role="alert">{actionError}</p>
              )}
              {statusMessage && (
                <p className="connections-results__status" role="status" aria-live="polite">
                  {statusMessage}
                </p>
              )}

              {visibleItems.length > 0 ? (
                <div className="connections-card-grid" aria-label={TAB_HEADINGS[activeTab]}>
                  {visibleItems.map(person => (
                    <ConnectionCard
                      key={person.id}
                      person={person}
                      type={activeTab}
                      disableUnsupportedBackendActions={isBackendMode}
                      onAction={handleCardAction}
                      onViewProfile={(profile, trigger) => {
                        dialogReturnFocusRef.current = trigger;
                        setDialogState({ person: profile, mode: 'profile' });
                      }}
                    />
                  ))}
                </div>
              ) : (
                <div className="connections-empty" role="status">
                  <Users aria-hidden="true" />
                  <h3>
                    {activeItems.length === 0
                      ? `No ${TABS.find(tab => tab.id === activeTab)?.label.toLowerCase()}`
                      : 'No matching people'}
                  </h3>
                  <p>
                    {activeItems.length === 0
                      ? 'There are no records in this fictional preview list.'
                      : 'Try another search or clear the selected filters.'}
                  </p>
                  {hasActiveFilters && (
                    <button type="button" onClick={clearFilters}>
                      Clear search and filters
                    </button>
                  )}
                </div>
              )}
            </div>
          </section>

          </div>

          <aside className="connections-side" aria-label="Network requests and recent activity">
            <section className="connections-side__section" aria-labelledby="connections-requests-title">
              <div className="connections-panel__heading">
                <div>
                  <p className="my-connections-page__eyebrow">Keep in touch</p>
                  <h2 id="connections-requests-title">Network requests</h2>
                </div>
                <span className="connections-side__count">{data.receivedRequests.length}</span>
              </div>
              {data.receivedRequests.length > 0 ? (
                <>
                  <div className="connections-request-list">
                    {data.receivedRequests.slice(0, 3).map(person => (
                      <article className="connections-request" key={person.id}>
                        <button
                          type="button"
                          className="connections-request__profile"
                          aria-label={`View profile details for ${person.name}`}
                          onClick={event => {
                            dialogReturnFocusRef.current = event.currentTarget;
                            setDialogState({ person, mode: 'profile' });
                          }}
                        >
                          <span className="connections-request__avatar" aria-hidden="true">
                            {person.initials}
                          </span>
                          <span>
                            <strong>{person.name}</strong>
                            <small>{person.role}</small>
                            <small>{person.mutualConnections} mutual connections</small>
                          </span>
                        </button>
                        <div className="connections-request__actions">
                          <button
                            type="button"
                            className="connections-request__accept"
                            aria-label={`Accept connection request from ${person.name}`}
                            onClick={() => runAction('accept', person)}
                          >
                            <Check aria-hidden="true" />
                            Accept
                          </button>
                          <button
                            type="button"
                            aria-label={`Decline connection request from ${person.name}`}
                            onClick={() => runAction('decline', person)}
                          >
                            <X aria-hidden="true" />
                            Decline
                          </button>
                        </div>
                      </article>
                    ))}
                  </div>
                  <button
                    type="button"
                    className="connections-side__see-all"
                    onClick={() => selectTab('receivedRequests')}
                  >
                    See all requests
                  </button>
                </>
              ) : (
                <p className="connections-side__empty">No pending preview requests.</p>
              )}
            </section>

            <section className="connections-side__section" aria-labelledby="connections-recent-title">
              <div className="connections-panel__heading">
                <div>
                  <p className="my-connections-page__eyebrow">Stay up to date</p>
                  <h2 id="connections-recent-title">Recent additions</h2>
                </div>
                <Clock3 aria-hidden="true" />
              </div>
              {recentConnections.length > 0 ? (
                <ul className="connections-recent-list">
                  {recentConnections.map(person => (
                    <li key={person.id}>
                      <span className="connections-recent-list__avatar" aria-hidden="true">
                        {person.initials}
                      </span>
                      <span className="connections-recent-list__details">
                        <strong>{person.name}</strong>
                        <small>{person.role}</small>
                      </span>
                      <time dateTime={person.connectedAt}>{formatConnectionDate(person.connectedAt)}</time>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="connections-side__empty">No dated connections in this preview.</p>
              )}
            </section>
          </aside>
        </div>
      )}

      <ConnectionProfileDialog
        person={dialogState?.person || null}
        mode={dialogState?.mode}
        error={actionError}
        isBusy={isRemoving}
        onClose={handleDialogClose}
        onConfirm={handleRemoveConfirm}
      />
    </main>
  );
}
