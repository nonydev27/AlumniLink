import { useEffect, useMemo, useRef, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { RotateCcw, Search, SlidersHorizontal } from 'lucide-react';
import {
  DEFAULT_PAGE_SIZE,
  OPPORTUNITY_ARRANGEMENTS,
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_EXPERIENCE_LEVELS,
  OPPORTUNITY_SCHEDULES,
  OPPORTUNITY_SECTORS,
  QUICK_FILTERS,
  filterOpportunities,
  paginateOpportunities,
  sortOpportunities,
} from '../features/opportunities/opportunitiesModel.js';
import { opportunitiesPreviewService } from '../features/opportunities/opportunitiesService.js';
import OpportunityCard from '../features/opportunities/OpportunityCard.jsx';
import OpportunityDialog from '../features/opportunities/OpportunityDialog.jsx';
import './OpportunitiesPage.css';

const EMPTY_FILTERS = Object.freeze({
  query: '',
  category: '',
  sector: '',
  schedule: '',
  arrangement: '',
  compensationType: '',
  minCompensation: '',
  maxCompensation: '',
  experienceLevel: '',
  endorsementStatus: '',
  quickFilter: 'all',
});

const TABS = [
  { id: 'all', label: 'All opportunities', countKey: 'all' },
  { id: 'saved', label: 'Saved', countKey: 'saved' },
  { id: 'applications', label: 'Applications', countKey: 'applications' },
];

const CATEGORY_LABELS = {
  job: 'Jobs',
  internship: 'Internships',
  scholarship: 'Scholarships',
  volunteering: 'Volunteering',
  fellowship: 'Fellowships',
  apprenticeship: 'Apprenticeships',
};

const SECTOR_LABELS = {
  technology: 'Technology',
  finance: 'Finance',
  education: 'Education',
  healthcare: 'Healthcare',
  environment: 'Environment',
  community: 'Community',
  business: 'Business',
};

const SCHEDULE_LABELS = {
  'full-time': 'Full-time',
  'part-time': 'Part-time',
  internship: 'Internship',
  'fixed-term': 'Fixed-term',
  volunteer: 'Volunteer',
  apprenticeship: 'Apprenticeship',
};

const ARRANGEMENT_LABELS = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
  flexible: 'Flexible',
};

const EXPERIENCE_LABELS = {
  'entry-level': 'Entry level',
  'early-career': 'Early career',
  student: 'Student',
  'open-to-all': 'Open to all',
};

const QUICK_FILTER_LABELS = {
  all: 'All opportunities',
  internships: 'Internships',
  scholarships: 'Scholarships',
  volunteering: 'Volunteering',
  remote: 'Remote',
  endorsed: 'Endorsed sample listings',
};

function getErrorMessage(error, fallback) {
  return typeof error?.message === 'string' && error.message.trim()
    ? error.message
    : fallback;
}

function getTabHeading(activeTab) {
  if (activeTab === 'saved') return 'Saved opportunities';
  if (activeTab === 'applications') return 'Application previews';
  return 'All opportunities';
}

export default function OpportunitiesPage({
  service = opportunitiesPreviewService,
}) {
  const [searchParams] = useSearchParams();
  const paramQuery = searchParams.get('q') || '';
  const [prevParamQuery, setPrevParamQuery] = useState(paramQuery);
  const [data, setData] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [filters, setFilters] = useState(() => ({
    ...EMPTY_FILTERS,
    query: paramQuery,
  }));
  const [sortBy, setSortBy] = useState('newest');
  const [activeTab, setActiveTab] = useState('all');
  const [page, setPage] = useState(1);

  if (paramQuery !== prevParamQuery) {
    setPrevParamQuery(paramQuery);
    setFilters(current => ({ ...current, query: paramQuery }));
    setPage(1);
  }
  const [selectedOpportunity, setSelectedOpportunity] = useState(null);
  const [actionError, setActionError] = useState('');
  const [statusMessage, setStatusMessage] = useState('');
  const [busyAction, setBusyAction] = useState('');
  const tabRefs = useRef({});
  const mountedRef = useRef(false);
  const actionControllerRef = useRef(null);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      actionControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    service
      .getOpportunitiesPreview({ signal: controller.signal })
      .then(result => {
        if (!active || controller.signal.aborted) return;
        setData(result);
        setLoadError(null);
      })
      .catch(error => {
        if (!active || controller.signal.aborted || error?.name === 'AbortError') return;
        setLoadError(error);
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [loadAttempt, service]);

  const retryLoading = () => {
    setData(null);
    setLoadError(null);
    setLoadAttempt(attempt => attempt + 1);
  };

  const updateFilter = (key, value) => {
    setFilters(current => ({ ...current, [key]: value }));
    setPage(1);
    setActionError('');
    setStatusMessage('');
  };

  const resetFilters = () => {
    setFilters({ ...EMPTY_FILTERS });
    setPage(1);
    setActionError('');
    setStatusMessage('Search and filters cleared.');
  };

  const selectTab = tabId => {
    setActiveTab(tabId);
    setPage(1);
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

  const runPreviewAction = async (key, action, successMessage) => {
    if (busyAction) return { success: false };
    const controller = new AbortController();
    actionControllerRef.current = controller;
    setBusyAction(key);
    setActionError('');
    setStatusMessage('');

    try {
      const result = await action(controller.signal);
      const snapshot = await service.getOpportunitiesPreview({ signal: controller.signal });
      if (!mountedRef.current || controller.signal.aborted) return { success: false };
      setData(snapshot);
      setStatusMessage(successMessage(result));
      return { success: true, result };
    } catch (error) {
      if (!controller.signal.aborted && error?.name !== 'AbortError' && mountedRef.current) {
        setActionError(getErrorMessage(error, 'The preview action could not be completed.'));
      }
      return { success: false };
    } finally {
      if (actionControllerRef.current === controller) actionControllerRef.current = null;
      if (mountedRef.current) setBusyAction('');
    }
  };

  const saveOpportunity = opportunity => {
    const isCurrentlySaved = Boolean(
      data?.savedOpportunities?.some(item => item.id === opportunity.id),
    );
    return runPreviewAction(
      `save:${opportunity.id}`,
      signal => service.toggleSaved(opportunity.id, {
        isBookmarked: !isCurrentlySaved,
        signal,
      }),
      result => (
        result?.previewOnly === false
          ? `${opportunity.title} ${result.saved ? 'saved' : 'removed from saved items'}.`
          : `${opportunity.title} ${result.saved ? 'saved' : 'removed from saved items'} in this preview (stored in this browser only).`
      ),
    );
  };

  const dismissRecommendation = recommendation => runPreviewAction(
    `dismiss:${recommendation.id}`,
    signal => service.dismissRecommendation(recommendation.id, { signal }),
    () => 'Recommendation dismissed in this preview only.',
  );

  const previewApplication = opportunityId => runPreviewAction(
    `application:${opportunityId}`,
    signal => service.previewApplication(opportunityId, { signal }),
    () => 'Application marked in the preview only. Nothing was sent.',
  );

  const previewReferral = (opportunityId, message) => runPreviewAction(
    `referral:${opportunityId}`,
    signal => service.previewReferral(opportunityId, message, { signal }),
    () => 'Referral note previewed only. No message was sent.',
  );

  const activeItems = useMemo(() => {
    if (activeTab === 'saved') return data?.savedOpportunities || [];
    if (activeTab === 'applications') {
      return data?.applicationPreviewSummary?.applications || [];
    }
    return data?.opportunities || [];
  }, [activeTab, data]);
  const filteredItems = useMemo(() => sortOpportunities(
    filterOpportunities(activeItems, filters),
    sortBy,
  ), [activeItems, filters, sortBy]);
  const pagination = useMemo(() => paginateOpportunities(filteredItems, {
    page,
    pageSize: DEFAULT_PAGE_SIZE,
  }), [filteredItems, page]);
  const tabCounts = data?.tabCounts || { all: 0, saved: 0, applications: 0 };
  const hasActiveFilters = Object.entries(filters).some(([key, value]) => (
    key === 'quickFilter'
      ? value !== 'all'
      : String(value).trim() !== ''
  ));
  const loadErrorMessage = getErrorMessage(
    loadError,
    'The fictional opportunities preview could not be loaded.',
  );
  const isLoading = data === null && loadError === null;
  const isReady = data !== null && loadError === null;
  const isBackendData = data?.previewOnly === false;
  const isDialogOpen = Boolean(selectedOpportunity);

  return (
    <main className="opportunities-page">
      <header className="opportunities-page__header">
        <div>
          <p className="opportunities-page__eyebrow">AlumniLink career network</p>
          <h1 className="opportunities-page__title">Explore Career Opportunities</h1>
          <p className="opportunities-page__description">
            Browse fictional jobs, internships, scholarships, fellowships, and ways to contribute.
          </p>
        </div>
        <div className="opportunities-page__post">
          <button
            type="button"
            disabled
            aria-describedby="opportunities-post-unavailable"
          >
            Post an Opportunity
          </button>
          <p id="opportunities-post-unavailable">
            {isBackendData
              ? 'Posting is not available in this frontend yet.'
              : 'Posting is not available in this fictional preview.'}
          </p>
        </div>
      </header>

      <aside
        className="opportunities-page__notice"
        aria-label={isBackendData ? 'Backend data notice' : 'Preview data notice'}
      >
        <strong>{isBackendData ? 'API configured.' : 'Fictional preview only.'}</strong>
        <span>
          {isBackendData
            ? (data?.notice || 'Listings come from the configured backend API. Application/referral previews and recommendation dismissals remain local previews only.')
            : (data?.notice
              ? `${data.notice} Saved bookmarks persist in this browser only; application/referral previews and dismissals are temporary, and nothing is sent to a backend.`
              : 'All opportunities and actions are illustrative. Saved bookmarks persist in this browser only; application/referral previews and dismissals are temporary, and nothing is sent to a backend.')}
        </span>
      </aside>

      {isLoading && (
        <p className="opportunities-page__state" role="status" aria-live="polite" aria-busy="true">
          Loading fictional opportunities…
        </p>
      )}

      {loadError && (
        <section
          className="opportunities-page__error"
          role="alert"
          aria-labelledby="opportunities-error-title"
        >
          <div>
            <h2 id="opportunities-error-title">Opportunities preview unavailable</h2>
            <p>{loadErrorMessage}</p>
          </div>
          <button type="button" onClick={retryLoading}>
            <RotateCcw aria-hidden="true" focusable="false" />
            Try again
          </button>
        </section>
      )}

      {isReady && (
        <>
          <section className="opportunities-summary" aria-label="Opportunity summary">
            <div>
              <span>{isBackendData ? 'Opportunities' : 'Sample opportunities'}</span>
              <strong>{tabCounts.all}</strong>
            </div>
            <div>
              <span>{isBackendData ? 'Saved' : 'Saved in preview'}</span>
              <strong>{tabCounts.saved}</strong>
            </div>
            <div>
              <span>Application previews</span>
              <strong>{tabCounts.applications}</strong>
            </div>
          </section>

          <section className="opportunities-category-chips" aria-label="Opportunity categories">
            <button
              type="button"
              aria-pressed={filters.category === ''}
              onClick={() => updateFilter('category', '')}
            >
              All categories
            </button>
            {OPPORTUNITY_CATEGORIES.map(category => (
              <button
                key={category}
                type="button"
                aria-pressed={filters.category === category}
                onClick={() => updateFilter('category', category)}
              >
                {CATEGORY_LABELS[category]}
              </button>
            ))}
          </section>

          <div className="opportunities-layout">
            <aside className="opportunities-sidebar" aria-label="Opportunity filters">
              <section className="opportunities-controls" aria-label="Search and filter opportunities">
                <div className="opportunities-controls__search-row">
                  <div className="opportunities-controls__search" role="search">
                    <Search aria-hidden="true" focusable="false" />
                    <label htmlFor="opportunities-search">
                      Search opportunities by title, organization, location, description, or tags
                    </label>
                    <input
                      id="opportunities-search"
                      type="search"
                      value={filters.query}
                      placeholder="Search opportunities"
                      onChange={event => updateFilter('query', event.target.value)}
                      onKeyDown={event => {
                        if (event.key === 'Escape') updateFilter('query', '');
                      }}
                    />
                  </div>
                  <button
                    type="button"
                    className="opportunities-controls__reset"
                    disabled={!hasActiveFilters}
                    onClick={resetFilters}
                  >
                    <RotateCcw aria-hidden="true" focusable="false" />
                    Reset filters
                  </button>
                </div>

                <div className="opportunities-controls__heading">
                  <div>
                    <SlidersHorizontal aria-hidden="true" focusable="false" />
                    <h2>Filters</h2>
                  </div>
                  <p>{data?.compensationNotice}</p>
                </div>

                <div className="opportunities-filters">
                  <label htmlFor="opportunities-category">
                    Category
                    <select
                      id="opportunities-category"
                      value={filters.category}
                      onChange={event => updateFilter('category', event.target.value)}
                    >
                      <option value="">All categories</option>
                      {OPPORTUNITY_CATEGORIES.map(value => (
                        <option key={value} value={value}>{CATEGORY_LABELS[value]}</option>
                      ))}
                    </select>
                  </label>
                  <label htmlFor="opportunities-sector">
                    Sector
                    <select
                      id="opportunities-sector"
                      value={filters.sector}
                      onChange={event => updateFilter('sector', event.target.value)}
                    >
                      <option value="">All sectors</option>
                      {OPPORTUNITY_SECTORS.map(value => (
                        <option key={value} value={value}>{SECTOR_LABELS[value]}</option>
                      ))}
                    </select>
                  </label>
                  <label htmlFor="opportunities-schedule">
                    Schedule
                    <select
                      id="opportunities-schedule"
                      value={filters.schedule}
                      onChange={event => updateFilter('schedule', event.target.value)}
                    >
                      <option value="">All schedules</option>
                      {OPPORTUNITY_SCHEDULES.map(value => (
                        <option key={value} value={value}>{SCHEDULE_LABELS[value]}</option>
                      ))}
                    </select>
                  </label>
                  <label htmlFor="opportunities-arrangement">
                    Arrangement
                    <select
                      id="opportunities-arrangement"
                      value={filters.arrangement}
                      onChange={event => updateFilter('arrangement', event.target.value)}
                    >
                      <option value="">All arrangements</option>
                      {OPPORTUNITY_ARRANGEMENTS.map(value => (
                        <option key={value} value={value}>{ARRANGEMENT_LABELS[value]}</option>
                      ))}
                    </select>
                  </label>
                  <label htmlFor="opportunities-compensation-type">
                    Compensation type
                    <select
                      id="opportunities-compensation-type"
                      value={filters.compensationType}
                      onChange={event => updateFilter('compensationType', event.target.value)}
                    >
                      <option value="">All compensation types</option>
                      <option value="salary">Salary</option>
                      <option value="stipend">Stipend</option>
                      <option value="grant">Grant</option>
                      <option value="unpaid">Unpaid</option>
                    </select>
                  </label>
                  <label htmlFor="opportunities-min-compensation">
                    Minimum amount (USD)
                    <input
                      id="opportunities-min-compensation"
                      type="number"
                      min="0"
                      step="100"
                      value={filters.minCompensation}
                      onChange={event => updateFilter('minCompensation', event.target.value)}
                    />
                  </label>
                  <label htmlFor="opportunities-max-compensation">
                    Maximum amount (USD)
                    <input
                      id="opportunities-max-compensation"
                      type="number"
                      min="0"
                      step="100"
                      value={filters.maxCompensation}
                      onChange={event => updateFilter('maxCompensation', event.target.value)}
                    />
                  </label>
                  <label htmlFor="opportunities-experience">
                    Experience level
                    <select
                      id="opportunities-experience"
                      value={filters.experienceLevel}
                      onChange={event => updateFilter('experienceLevel', event.target.value)}
                    >
                      <option value="">All experience levels</option>
                      {OPPORTUNITY_EXPERIENCE_LEVELS.map(value => (
                        <option key={value} value={value}>{EXPERIENCE_LABELS[value]}</option>
                      ))}
                    </select>
                  </label>
                  <label htmlFor="opportunities-endorsement">
                    Endorsement
                    <select
                      id="opportunities-endorsement"
                      value={filters.endorsementStatus}
                      onChange={event => updateFilter('endorsementStatus', event.target.value)}
                    >
                      <option value="">All endorsement statuses</option>
                      <option value="endorsed">Endorsed samples</option>
                      <option value="not-endorsed">No endorsement shown</option>
                    </select>
                  </label>
                </div>

                <section
                  className="opportunities-quick-filters"
                  aria-labelledby="quick-filters-title"
                >
                  <div>
                    <h2 id="quick-filters-title">Quick filters</h2>
                    <p>These controls combine with the filters above.</p>
                  </div>
                  <div
                    className="opportunities-quick-filters__chips"
                    role="group"
                    aria-label="Quick opportunity filters"
                  >
                    {QUICK_FILTERS.map(quickFilter => (
                      <button
                        key={quickFilter}
                        type="button"
                        className="opportunities-filter-chip"
                        aria-pressed={filters.quickFilter === quickFilter}
                        onClick={() => updateFilter('quickFilter', quickFilter)}
                      >
                        {QUICK_FILTER_LABELS[quickFilter]}
                      </button>
                    ))}
                  </div>
                </section>
              </section>
            </aside>

            <div className="opportunities-content">
              {data?.recommendations?.length > 0 && (
                <section
                  className="opportunities-recommendations"
                  aria-labelledby="recommendations-title"
                >
                  <header className="opportunities-section-heading">
                    <div>
                      <p className="opportunities-page__eyebrow">Illustrative suggestions</p>
                      <h2 id="recommendations-title">Recommended for you</h2>
                      <p>Sample recommendations only; these are not AI-generated or personalized.</p>
                    </div>
                  </header>
                  <div className="opportunities-recommendations__grid">
                    {data.recommendations.map(recommendation => (
                      <OpportunityCard
                        key={recommendation.id}
                        opportunity={recommendation.opportunity}
                        recommendation={recommendation}
                        saved={data.savedOpportunities.some(item => (
                          item.id === recommendation.opportunityId
                        ))}
                        busy={busyAction === `dismiss:${recommendation.id}`
                          || busyAction === `save:${recommendation.opportunityId}`}
                        onOpenDetails={opportunity => setSelectedOpportunity(opportunity)}
                        onToggleSave={saveOpportunity}
                        onDismissRecommendation={dismissRecommendation}
                      />
                    ))}
                  </div>
                </section>
              )}

              <section className="opportunities-results" aria-label="Opportunity results">
                <div
                  className="opportunities-tabs"
                  role="tablist"
                  aria-label="Opportunity collections"
                >
                  {TABS.map(tab => (
                    <button
                      key={tab.id}
                      ref={element => {
                        tabRefs.current[tab.id] = element;
                      }}
                      id={`opportunities-tab-${tab.id}`}
                      type="button"
                      role="tab"
                      aria-selected={activeTab === tab.id}
                      aria-controls="opportunities-results-panel"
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
                  id="opportunities-results-panel"
                  className="opportunities-results__panel"
                  role="tabpanel"
                  aria-labelledby={`opportunities-tab-${activeTab}`}
                  tabIndex={0}
                >
                  <header className="opportunities-results__heading">
                    <div>
                      <p className="opportunities-page__eyebrow">
                        {isBackendData ? 'Backend listings' : 'Fictional preview listings'}
                      </p>
                      <h2>{getTabHeading(activeTab)}</h2>
                    </div>
                    <div className="opportunities-results__tools">
                      <p aria-live="polite" aria-atomic="true">
                        Showing {pagination.totalItems === 0
                          ? 0
                          : (pagination.page - 1) * pagination.pageSize + 1}
                        {pagination.totalItems > 0
                          ? `–${Math.min(pagination.page * pagination.pageSize, pagination.totalItems)}`
                          : ''} of {pagination.totalItems}
                      </p>
                      <label htmlFor="opportunities-sort">
                        Sort by
                        <select
                          id="opportunities-sort"
                          value={sortBy}
                          onChange={event => {
                            setSortBy(event.target.value);
                            setPage(1);
                          }}
                        >
                          <option value="newest">Newest</option>
                          <option value="compensation-desc">Compensation: high to low</option>
                          <option value="compensation-asc">Compensation: low to high</option>
                          <option value="title">Title A–Z</option>
                        </select>
                      </label>
                    </div>
                  </header>

                  {actionError && !isDialogOpen && (
                    <p className="opportunities-results__error" role="alert">{actionError}</p>
                  )}
                  {statusMessage && !isDialogOpen && (
                    <p className="opportunities-results__status" role="status" aria-live="polite">
                      {statusMessage}
                    </p>
                  )}

                  {pagination.totalItems === 0 ? (
                    <div className="opportunities-empty" role="status">
                      <h3>
                        {activeItems.length === 0
                          ? activeTab === 'saved'
                            ? 'No saved opportunities yet'
                            : activeTab === 'applications'
                              ? 'No application previews yet'
                              : 'No opportunities available'
                          : 'No matching opportunities'}
                      </h3>
                      <p>
                        {activeItems.length === 0
                          ? 'Save a listing or mark an application in this preview to see it here.'
                          : 'Try another search or adjust your filters.'}
                      </p>
                      {hasActiveFilters && (
                        <button
                          type="button"
                          className="opportunities-controls__reset"
                          onClick={resetFilters}
                        >
                          Reset filters
                        </button>
                      )}
                    </div>
                  ) : (
                    <div
                      className="opportunities-results__grid"
                      aria-label={getTabHeading(activeTab)}
                    >
                      {pagination.items.map(opportunity => (
                        <OpportunityCard
                          key={opportunity.id}
                          opportunity={opportunity}
                          saved={data.savedOpportunities.some(item => item.id === opportunity.id)}
                          applicationPreviewed={data.applicationPreviewSummary.opportunityIds
                            .includes(opportunity.id)}
                          busy={busyAction === `save:${opportunity.id}`}
                          onOpenDetails={item => setSelectedOpportunity(item)}
                          onToggleSave={saveOpportunity}
                        />
                      ))}
                    </div>
                  )}

                  {pagination.totalPages > 1 && (
                    <nav className="opportunities-pagination" aria-label="Opportunity result pages">
                      <button
                        type="button"
                        aria-label="Previous page"
                        disabled={!pagination.hasPreviousPage}
                        onClick={() => setPage(current => Math.max(1, current - 1))}
                      >
                        Previous
                      </button>
                      <span aria-current="page">
                        Page {pagination.page} of {pagination.totalPages}
                      </span>
                      <button
                        type="button"
                        aria-label="Next page"
                        disabled={!pagination.hasNextPage}
                        onClick={() => setPage(current => Math.min(pagination.totalPages, current + 1))}
                      >
                        Next
                      </button>
                    </nav>
                  )}
                </div>
              </section>
            </div>
          </div>
        </>
      )}

      {selectedOpportunity && (
        <OpportunityDialog
          key={selectedOpportunity.id}
          opportunity={selectedOpportunity}
          applicationPreviewed={data.applicationPreviewSummary.opportunityIds
            .includes(selectedOpportunity.id)}
          busy={busyAction === `application:${selectedOpportunity.id}`
            || busyAction === `referral:${selectedOpportunity.id}`}
          error={actionError}
          onClose={() => {
            setSelectedOpportunity(null);
            setActionError('');
          }}
          onPreviewApplication={previewApplication}
          onPreviewReferral={previewReferral}
        />
      )}
    </main>
  );
}
