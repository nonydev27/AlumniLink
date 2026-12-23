import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  LayoutGrid,
  List,
  RotateCcw,
  Search,
  SlidersHorizontal,
  Users,
  X,
} from 'lucide-react';
import {
  filterExploreProfiles,
  formatExploreIndustry,
  formatExploreMentorshipAvailability,
  getExploreFilterOptions,
} from '../features/explore/exploreModel.js';
import { explorePreviewService } from '../features/explore/exploreService.js';
import AlumniProfileCard from '../features/explore/AlumniProfileCard.jsx';
import './ExplorePage.css';

const emptyFilters = {
  industry: '',
  cohort: '',
  mentorshipAvailability: '',
  location: '',
};

const filterLabels = {
  industry: 'Industry',
  cohort: 'Graduation cohort',
  mentorshipAvailability: 'Mentorship availability',
  location: 'Location',
};

export default function ExplorePage() {
  const [searchParams] = useSearchParams();
  const paramQuery = searchParams.get('q') || '';
  const [prevParamQuery, setPrevParamQuery] = useState(paramQuery);
  const [profiles, setProfiles] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [status, setStatus] = useState('loading');
  const [searchQuery, setSearchQuery] = useState(paramQuery);
  const [selectedFilters, setSelectedFilters] = useState(emptyFilters);
  const [mentorsAvailableOnly, setMentorsAvailableOnly] = useState(false);
  const [quickIndustries, setQuickIndustries] = useState([]);
  const [viewMode, setViewMode] = useState('grid');

  if (paramQuery !== prevParamQuery) {
    setPrevParamQuery(paramQuery);
    setSearchQuery(paramQuery);
  }

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    explorePreviewService
      .getExplorePreview({ signal: controller.signal })
      .then(data => {
        if (!isActive || controller.signal.aborted) return;

        setProfiles(data.profiles);
        setStatus('ready');
      })
      .catch(error => {
        if (!isActive || controller.signal.aborted || error?.name === 'AbortError') return;

        setLoadError(error);
        setStatus('error');
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [loadAttempt]);

  const retryLoading = () => {
    setLoadError(null);
    setStatus('loading');
    setLoadAttempt(attempt => attempt + 1);
  };

  const resetFilters = () => {
    setSearchQuery('');
    setSelectedFilters(emptyFilters);
    setMentorsAvailableOnly(false);
    setQuickIndustries([]);
  };

  const toggleQuickIndustry = industry => {
    setQuickIndustries(current => (
      current.includes(industry)
        ? current.filter(selectedIndustry => selectedIndustry !== industry)
        : [...current, industry]
    ));
  };

  const clearSearchOnEscape = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      setSearchQuery('');
    }
  };

  const filterOptions = getExploreFilterOptions(profiles);
  const visibleProfiles = filterExploreProfiles(profiles, {
    query: searchQuery,
    ...selectedFilters,
    mentorsAvailableOnly,
    quickIndustries,
  });
  const hasActiveFilters = Boolean(
    searchQuery.trim()
    || Object.values(selectedFilters).some(Boolean)
    || mentorsAvailableOnly
    || quickIndustries.length,
  );
  const errorMessage = typeof loadError?.message === 'string' && loadError.message.trim()
    ? loadError.message
    : 'The fictional preview directory could not be loaded.';

  const filterDefinitions = [
    {
      key: 'industry',
      allLabel: 'All industries',
      options: filterOptions.industries.map(value => ({
        value,
        label: formatExploreIndustry(value),
      })),
    },
    {
      key: 'cohort',
      allLabel: 'All cohorts',
      options: filterOptions.cohorts.map(value => ({
        value: String(value),
        label: `Class of ${value}`,
      })),
    },
    {
      key: 'mentorshipAvailability',
      allLabel: 'All availability',
      options: filterOptions.mentorshipAvailability.map(value => ({
        value,
        label: formatExploreMentorshipAvailability(value),
      })),
    },
    {
      key: 'location',
      allLabel: 'All locations',
      options: filterOptions.locations.map(value => ({ value, label: value })),
    },
  ];

  const activeFilterChips = [
    ...(searchQuery.trim()
      ? [{ key: 'query', label: `Search: ${searchQuery.trim()}` }]
      : []),
    ...Object.entries(selectedFilters)
      .filter(([, value]) => value)
      .map(([key, value]) => ({
        key: `filter:${key}`,
        label: filterDefinitions
          .find(filter => filter.key === key)
          ?.options.find(option => option.value === value)?.label || value,
      })),
    ...(mentorsAvailableOnly
      ? [{ key: 'mentors', label: 'Mentors available' }]
      : []),
    ...quickIndustries.map(industry => ({
      key: `industry:${industry}`,
      label: formatExploreIndustry(industry),
    })),
  ];

  const removeActiveFilter = key => {
    if (key === 'query') {
      setSearchQuery('');
    } else if (key === 'mentors') {
      setMentorsAvailableOnly(false);
    } else if (key.startsWith('filter:')) {
      const filterKey = key.slice('filter:'.length);
      setSelectedFilters(current => ({ ...current, [filterKey]: '' }));
    } else if (key.startsWith('industry:')) {
      const industry = key.slice('industry:'.length);
      setQuickIndustries(current => current.filter(value => value !== industry));
    }
  };

  return (
    <main className="explore-page">
      <header className="explore-page__header">
        <div className="explore-page__intro">
          <p className="explore-page__eyebrow">Alumni directory preview</p>
          <h1 className="explore-page__title">Explore Directory</h1>
          <p className="explore-page__directory-count">
            <Users aria-hidden="true" focusable="false" />
            {status === 'ready' ? profiles.length : '—'} fictional profiles
          </p>
          <p className="explore-page__description">
            Discover sample alumni by industry, role, graduation cohort, and mentorship interests.
          </p>
        </div>
      </header>

      <aside className="explore-preview-notice" aria-label="Preview data notice">
        <strong>Fictional preview data only.</strong>
        <span>
          Profiles are illustrative; no live directory or verified records are connected.
        </span>
      </aside>

      <section className="explore-search-panel" aria-label="Search and filters">
        <div className="explore-search-row">
          <div className="explore-search" role="search" aria-label="Search preview alumni">
            <Search aria-hidden="true" focusable="false" />
            <input
              id="explore-search-input"
              type="search"
              aria-label="Search alumni by name, role, company, skills, location, or industry"
              placeholder="Search alumni, skills, companies, or locations..."
              value={searchQuery}
              onChange={event => setSearchQuery(event.target.value)}
              onKeyDown={clearSearchOnEscape}
            />
            {searchQuery && (
              <button
                type="button"
                className="explore-search__clear"
                aria-label="Clear search"
                onClick={() => setSearchQuery('')}
              >
                <X aria-hidden="true" focusable="false" />
              </button>
            )}
          </div>
          <span className="explore-search-row__hint">Type to search · Esc to clear</span>
        </div>

        <div className="explore-filters">
          <div className="explore-filters__heading">
            <div className="explore-filters__title">
              <SlidersHorizontal aria-hidden="true" focusable="false" />
              <h2>Filters</h2>
              <span className="explore-filters__count" aria-label={`${activeFilterChips.length} active filters`}>
                {activeFilterChips.length}
              </span>
            </div>
            <button
              type="button"
              className="explore-filter-reset"
              onClick={resetFilters}
              disabled={!hasActiveFilters}
            >
              <RotateCcw aria-hidden="true" focusable="false" />
              Reset all
            </button>
          </div>
          <div className="explore-filters__grid">
            {filterDefinitions.map(filter => (
              <label className="explore-filter" htmlFor={`explore-${filter.key}`} key={filter.key}>
                <span>{filterLabels[filter.key]}</span>
                <select
                  id={`explore-${filter.key}`}
                  value={selectedFilters[filter.key]}
                  onChange={event => {
                    setSelectedFilters(current => ({
                      ...current,
                      [filter.key]: event.target.value,
                    }));
                  }}
                >
                  <option value="">{filter.allLabel}</option>
                  {filter.options.map(option => (
                    <option value={option.value} key={option.value}>{option.label}</option>
                  ))}
                </select>
              </label>
            ))}
          </div>
        </div>

        <section className="explore-quick-filters" aria-labelledby="explore-quick-filters-title">
          <div className="explore-quick-filters__heading">
            <h2 id="explore-quick-filters-title">Quick filters</h2>
          </div>
          <div className="explore-quick-filters__chips" role="group" aria-label="Quick filters">
            <button
              type="button"
              className="explore-filter-chip"
              aria-pressed={mentorsAvailableOnly}
              onClick={() => setMentorsAvailableOnly(current => !current)}
            >
              Mentors available
            </button>
            {filterOptions.industries.map(industry => (
              <button
                type="button"
                className="explore-filter-chip"
                aria-pressed={quickIndustries.includes(industry)}
                key={industry}
                onClick={() => toggleQuickIndustry(industry)}
              >
                {formatExploreIndustry(industry)}
              </button>
            ))}
          </div>
          {activeFilterChips.length > 0 && (
            <div
              className="explore-active-filters"
              role="group"
              aria-label="Selected filters"
            >
              <span className="explore-active-filters__label">Selected</span>
              <div className="explore-active-filters__chips">
                {activeFilterChips.map(filter => (
                  <button
                    type="button"
                    className="explore-active-filter"
                    key={filter.key}
                    aria-label={`Remove filter ${filter.label}`}
                    onClick={() => removeActiveFilter(filter.key)}
                  >
                    {filter.label}
                    <X aria-hidden="true" focusable="false" />
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      </section>

      {status === 'loading' && (
        <p className="explore-page__state" role="status" aria-live="polite">
          Loading fictional alumni profiles...
        </p>
      )}

      {status === 'error' && (
        <section
          className="explore-page__error"
          role="alert"
          aria-labelledby="explore-error-title"
        >
          <div>
            <h2 id="explore-error-title">Explore preview unavailable</h2>
            <p>{errorMessage}</p>
          </div>
          <button type="button" className="explore-page__retry" onClick={retryLoading}>
            Try again
          </button>
        </section>
      )}

      {status === 'ready' && (
        <section className="explore-results" aria-labelledby="explore-results-title">
          <div className="explore-results__heading">
            <div>
              <h2 id="explore-results-title">Alumni profiles</h2>
              <p className="explore-results__summary" aria-live="polite" aria-atomic="true">
                Showing {visibleProfiles.length} of {profiles.length} preview profiles
              </p>
            </div>
            <div className="explore-results__actions">
              <div className="explore-view-toggle" role="group" aria-label="Profile layout">
                <button
                  type="button"
                  aria-label="Grid view"
                  aria-pressed={viewMode === 'grid'}
                  onClick={() => setViewMode('grid')}
                >
                  <LayoutGrid aria-hidden="true" focusable="false" />
                  <span>Grid</span>
                </button>
                <button
                  type="button"
                  aria-label="List view"
                  aria-pressed={viewMode === 'list'}
                  onClick={() => setViewMode('list')}
                >
                  <List aria-hidden="true" focusable="false" />
                  <span>List</span>
                </button>
              </div>
            </div>
          </div>

          {visibleProfiles.length === 0 ? (
            <div className="explore-empty-state" role="status">
              <Search aria-hidden="true" focusable="false" />
              <h3>{profiles.length === 0 ? 'No preview profiles available' : 'No matching alumni'}</h3>
              <p>
                {profiles.length === 0
                  ? 'There are no fictional alumni profiles to display right now.'
                  : 'Try a different search or adjust your filters to see matching profiles.'}
              </p>
              {profiles.length > 0 && hasActiveFilters && (
                <button type="button" className="explore-empty-state__reset" onClick={resetFilters}>
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <div
              className={`explore-profile-grid${viewMode === 'list' ? ' explore-profile-grid--list' : ''}`}
              aria-label="Fictional alumni profiles"
            >
              {visibleProfiles.map(profile => (
                <AlumniProfileCard key={profile.id} profile={profile} />
              ))}
            </div>
          )}
        </section>
      )}
    </main>
  );
}
