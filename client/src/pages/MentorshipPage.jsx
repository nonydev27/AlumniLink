import { useEffect, useState } from 'react';
import {
  ArrowRight,
  Briefcase,
  Code2,
  GraduationCap,
  Handshake,
  HeartPulse,
  Layers3,
  LayoutGrid,
  List,
  MapPin,
  Palette,
  RotateCcw,
  Search,
  Sparkles,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  EMPTY_MENTORSHIP_FILTERS,
  filterMentors,
  formatMentorshipAvailability,
  getMentorshipFilterOptions,
} from '../features/mentorship/mentorshipModel.js';
import { mentorshipPreviewService } from '../features/mentorship/mentorshipService.js';
import MentorshipApplicationPreview from '../features/mentorship/MentorshipApplicationPreview.jsx';
import './MentorshipPage.css';

const filterLabels = {
  industry: 'Industry',
  expertise: 'Expertise',
  graduationYear: 'Graduation year',
  location: 'Location',
  mentorshipAvailability: 'Mentorship availability',
};

const expertiseIcons = {
  'Cloud infrastructure': Code2,
  'Distributed systems': Layers3,
  'Design systems': Palette,
  'Portfolio development': Briefcase,
  'Health data': HeartPulse,
  'Research methods': Search,
  'Operations planning': Handshake,
  'Career transitions': GraduationCap,
};

const mentorshipSteps = [
  {
    number: '01',
    title: 'Explore a profile',
    description: 'Search and filter the fictional directory to find an experience that interests you.',
    Icon: Search,
  },
  {
    number: '02',
    title: 'Draft a request',
    description: 'Open a profile to write and review a local mentorship request preview.',
    Icon: Handshake,
  },
  {
    number: '03',
    title: 'Keep it in preview',
    description: 'Messages are not sent to a mentor or backend. Completing a preview only marks the request as previewed in this browser.',
    Icon: Layers3,
  },
];

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();
}

function getAvailabilityLabel(availability) {
  if (availability === 'open') return 'Open in preview';
  if (availability === 'limited') return 'Limited in preview';
  return 'Not currently mentoring';
}

export default function MentorshipPage() {
  const [mentors, setMentors] = useState([]);
  const [loadError, setLoadError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [status, setStatus] = useState('loading');
  const [filters, setFilters] = useState(() => ({ ...EMPTY_MENTORSHIP_FILTERS }));
  const [viewMode, setViewMode] = useState('list');

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    mentorshipPreviewService
      .listMentors({ signal: controller.signal })
      .then(items => {
        if (!isActive || controller.signal.aborted) return;

        setMentors(items);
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

  const updateFilter = (key, value) => {
    setFilters(current => ({ ...current, [key]: value }));
  };

  const resetFilters = () => {
    setFilters({ ...EMPTY_MENTORSHIP_FILTERS });
  };

  const clearSearchOnEscape = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      updateFilter('query', '');
    }
  };

  const filterOptions = getMentorshipFilterOptions(mentors);
  const visibleMentors = filterMentors(mentors, filters);
  const hasActiveFilters = Object.values(filters).some(value => Boolean(value.trim()));
  const openMentorCount = mentors.filter(
    mentor => mentor.mentorshipAvailability === 'open',
  ).length;
  const expertiseCount = new Set(mentors.flatMap(mentor => mentor.expertise)).size;
  const featuredMentor = mentors[0];
  const errorMessage = typeof loadError?.message === 'string' && loadError.message.trim()
    ? loadError.message
    : 'The fictional mentor preview could not be loaded.';

  const filterDefinitions = [
    {
      key: 'industry',
      allLabel: 'All industries',
      options: filterOptions.industries.map(value => ({ value, label: value })),
    },
    {
      key: 'expertise',
      allLabel: 'All expertise',
      options: filterOptions.expertise.map(value => ({ value, label: value })),
    },
    {
      key: 'graduationYear',
      allLabel: 'All graduation years',
      options: filterOptions.graduationYears.map(value => ({
        value: String(value),
        label: `Class of ${value}`,
      })),
    },
    {
      key: 'location',
      allLabel: 'All locations',
      options: filterOptions.locations.map(value => ({ value, label: value })),
    },
    {
      key: 'mentorshipAvailability',
      allLabel: 'All availability',
      options: filterOptions.mentorshipAvailability.map(value => ({
        value,
        label: formatMentorshipAvailability(value),
      })),
    },
  ];

  return (
    <main className="mentorship-page">
      <section className="mentorship-hero" aria-labelledby="mentorship-page-title">
        <div className="mentorship-hero__content">
          <p className="mentorship-page__eyebrow">Fictional mentorship directory</p>
          <h1 className="mentorship-page__title" id="mentorship-page-title">
            Find a mentor.
            <br />
            Shape your future.
          </h1>
          <p className="mentorship-hero__description">
            Explore fictional alumni profiles and preview how a mentorship connection could begin.
          </p>

          <div className="mentorship-search" role="search" aria-label="Search fictional mentors">
            <Search aria-hidden="true" focusable="false" />
            <input
              id="mentorship-search"
              type="search"
              aria-label="Search mentors by name, role, company, expertise, industry, or location"
              placeholder="Search mentors, roles, expertise..."
              value={filters.query}
              onChange={event => updateFilter('query', event.target.value)}
              onKeyDown={clearSearchOnEscape}
            />
            {filters.query && (
              <button
                type="button"
                className="mentorship-search__clear"
                aria-label="Clear mentor search"
                onClick={() => updateFilter('query', '')}
              >
                <X aria-hidden="true" focusable="false" />
              </button>
            )}
          </div>

          {filterOptions.expertise.length > 0 && (
            <div className="mentorship-quick-filters" role="group" aria-label="Popular expertise">
              <span>Popular:</span>
              {filterOptions.expertise.slice(0, 4).map(expertise => (
                <button
                  type="button"
                  key={expertise}
                  aria-pressed={filters.expertise === expertise}
                  onClick={() => updateFilter(
                    'expertise',
                    filters.expertise === expertise ? '' : expertise,
                  )}
                >
                  {expertise}
                </button>
              ))}
            </div>
          )}

          <a className="mentorship-hero__browse" href="#mentorship-directory">
            Browse fictional profiles
            <ArrowRight aria-hidden="true" focusable="false" />
          </a>
        </div>

        <div className="mentorship-hero__visual" aria-label="Fictional mentor preview">
          <div className="mentorship-hero__orbit mentorship-hero__orbit--outer" />
          <div className="mentorship-hero__orbit mentorship-hero__orbit--inner" />
          <div className="mentorship-hero-card">
            <div className="mentorship-hero-card__topline">
              <span><Sparkles aria-hidden="true" focusable="false" /> Preview profile</span>
              <span className="mentorship-hero-card__badge">Fictional</span>
            </div>
            {featuredMentor ? (
              <>
                <div className="mentorship-hero-card__identity">
                  <span className="mentorship-avatar mentorship-avatar--hero" aria-hidden="true">
                    {getInitials(featuredMentor.name)}
                  </span>
                  <div>
                    <strong>{featuredMentor.name}</strong>
                    <span>{featuredMentor.role}</span>
                    <span>{featuredMentor.organization}</span>
                  </div>
                </div>
                <div className="mentorship-hero-card__details">
                  <span><MapPin aria-hidden="true" focusable="false" /> {featuredMentor.location}</span>
                  <span>{getAvailabilityLabel(featuredMentor.mentorshipAvailability)}</span>
                </div>
              </>
            ) : (
              <div className="mentorship-hero-card__empty">
                <Handshake aria-hidden="true" focusable="false" />
                <span>Mentorship profile preview</span>
              </div>
            )}
          </div>
          <span className="mentorship-hero__floating-label">Explore • Learn • Grow</span>
        </div>
      </section>

      <aside className="mentorship-preview-notice" aria-label="Preview data notice">
        <Sparkles aria-hidden="true" focusable="false" />
        <p>
          <strong>Fictional preview data only.</strong>
          <span>
            Profiles and availability are illustrative. Requests are local previews and are not sent
            to a person or backend.
          </span>
        </p>
      </aside>

      {status === 'ready' && mentors.length > 0 && (
        <section className="mentorship-stats" aria-label="Fictional directory counts">
          <article className="mentorship-stat">
            <span className="mentorship-stat__icon mentorship-stat__icon--blue">
              <Users aria-hidden="true" focusable="false" />
            </span>
            <div>
              <p>Fictional mentors</p>
              <strong>{mentors.length}</strong>
            </div>
          </article>
          <article className="mentorship-stat">
            <span className="mentorship-stat__icon mentorship-stat__icon--mint">
              <Handshake aria-hidden="true" focusable="false" />
            </span>
            <div>
              <p>Open in preview</p>
              <strong>{openMentorCount}</strong>
            </div>
          </article>
          <article className="mentorship-stat">
            <span className="mentorship-stat__icon mentorship-stat__icon--coral">
              <Sparkles aria-hidden="true" focusable="false" />
            </span>
            <div>
              <p>Expertise areas</p>
              <strong>{expertiseCount}</strong>
            </div>
          </article>
        </section>
      )}

      {status === 'loading' && (
        <p className="mentorship-page__state" role="status" aria-live="polite" aria-busy="true">
          Loading mentorship preview…
        </p>
      )}

      {status === 'error' && (
        <section
          className="mentorship-page__error"
          role="alert"
          aria-labelledby="mentorship-error-title"
        >
          <div>
            <h2 id="mentorship-error-title">Mentorship preview unavailable</h2>
            <p>{errorMessage}</p>
          </div>
          <button type="button" className="mentorship-page__retry" onClick={retryLoading}>
            Try again
          </button>
        </section>
      )}

      {status === 'ready' && mentors.length === 0 && (
        <p className="mentorship-page__state" role="status">
          No fictional mentor profiles are included in this preview.
        </p>
      )}

      {status === 'ready' && mentors.length > 0 && (
        <>
          <section className="mentorship-fields" aria-labelledby="mentorship-fields-title">
            <div className="mentorship-section-heading">
              <div>
                <p className="mentorship-page__eyebrow">Discover the directory</p>
                <h2 id="mentorship-fields-title">Explore mentors by expertise</h2>
                <p>Choose an expertise area to filter the fictional profiles.</p>
              </div>
            </div>
            <div className="mentorship-fields__grid">
              {filterOptions.expertise.map((expertise, index) => {
                const ExpertiseIcon = expertiseIcons[expertise] || Sparkles;
                const count = mentors.filter(mentor => mentor.expertise.includes(expertise)).length;

                return (
                  <button
                    type="button"
                    className={`mentorship-field-card mentorship-field-card--${index % 4}`}
                    key={expertise}
                    aria-pressed={filters.expertise === expertise}
                    onClick={() => updateFilter(
                      'expertise',
                      filters.expertise === expertise ? '' : expertise,
                    )}
                  >
                    <span className="mentorship-field-card__icon">
                      <ExpertiseIcon aria-hidden="true" focusable="false" />
                    </span>
                    <span className="mentorship-field-card__count">
                      {count} fictional {count === 1 ? 'mentor' : 'mentors'}
                    </span>
                    <strong>{expertise}</strong>
                    <span className="mentorship-field-card__action">
                      {filters.expertise === expertise ? 'Showing profiles' : 'View profiles'}
                      <ArrowRight aria-hidden="true" focusable="false" />
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          <section className="mentorship-directory" id="mentorship-directory">
            <div className="mentorship-directory__heading">
              <div>
                <p className="mentorship-page__eyebrow">Fictional directory preview</p>
                <h2>Featured mentors</h2>
                <p>Illustrative profiles only; availability is not live.</p>
              </div>
              <div className="mentorship-directory__summary">
                <p className="mentorship-results__count" aria-live="polite" aria-atomic="true">
                  <Users aria-hidden="true" focusable="false" />
                  {visibleMentors.length} of {mentors.length} preview mentors
                </p>
                <div className="mentorship-view-toggle" role="group" aria-label="Mentor display mode">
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

            <section className="mentorship-filter-panel" aria-label="Directory filters">
              <div className="mentorship-filter-panel__heading">
                <div>
                  <h3>Refine your search</h3>
                  <p>Filters apply only to the fictional preview directory.</p>
                </div>
                <button
                  type="button"
                  className="mentorship-filter-reset"
                  onClick={resetFilters}
                  disabled={!hasActiveFilters}
                >
                  <RotateCcw aria-hidden="true" focusable="false" />
                  Reset filters
                </button>
              </div>
              <div className="mentorship-filters__grid">
                {filterDefinitions.map(filter => (
                  <label
                    className="mentorship-filter"
                    htmlFor={`mentorship-${filter.key}`}
                    key={filter.key}
                  >
                    <span>{filterLabels[filter.key]}</span>
                    <select
                      id={`mentorship-${filter.key}`}
                      value={filters[filter.key]}
                      onChange={event => updateFilter(filter.key, event.target.value)}
                    >
                      <option value="">{filter.allLabel}</option>
                      {filter.options.map(option => (
                        <option value={option.value} key={option.value}>
                          {option.label}
                        </option>
                      ))}
                    </select>
                  </label>
                ))}
              </div>
            </section>

            {visibleMentors.length === 0 ? (
              <div className="mentorship-empty-state" role="status">
                <Search aria-hidden="true" focusable="false" />
                <h3>No matching mentors</h3>
                <p>Try a different search or adjust your filters to see matching preview profiles.</p>
                {hasActiveFilters && (
                  <button
                    type="button"
                    className="mentorship-empty-state__reset"
                    onClick={resetFilters}
                  >
                    Reset filters
                  </button>
                )}
              </div>
            ) : (
              <div
                className={`mentorship-profile-grid${viewMode === 'list' ? ' mentorship-profile-grid--list' : ''}`}
                aria-label="Fictional mentor profiles"
              >
                {visibleMentors.map(mentor => (
                  <article className="mentorship-card" key={mentor.id}>
                    <div className="mentorship-card__main">
                      <div className="mentorship-card__identity">
                        <span className="mentorship-avatar" aria-hidden="true">
                          {getInitials(mentor.name)}
                        </span>
                        <div>
                          <p className="mentorship-card__eyebrow">Fictional mentor</p>
                          <h3>{mentor.name}</h3>
                          <p className="mentorship-card__role">
                            {mentor.role} · {mentor.organization}
                          </p>
                        </div>
                      </div>
                      <p className="mentorship-card__biography">{mentor.biography}</p>
                      <div className="mentorship-card__expertise">
                        <h4>Areas of experience</h4>
                        <ul>
                          {mentor.expertise.map(area => <li key={area}>{area}</li>)}
                        </ul>
                      </div>
                    </div>

                    <aside className="mentorship-card__aside">
                      <span className={`mentorship-card__availability mentorship-card__availability--${mentor.mentorshipAvailability}`}>
                        {getAvailabilityLabel(mentor.mentorshipAvailability)}
                      </span>
                      <dl className="mentorship-card__details">
                        <div>
                          <dt><GraduationCap aria-hidden="true" focusable="false" /> Education</dt>
                          <dd>{mentor.education} · Class of {mentor.graduationYear}</dd>
                        </div>
                        <div>
                          <dt><MapPin aria-hidden="true" focusable="false" /> Location</dt>
                          <dd>{mentor.location}</dd>
                        </div>
                        <div>
                          <dt><Briefcase aria-hidden="true" focusable="false" /> Experience</dt>
                          <dd>{mentor.yearsExperience} years</dd>
                        </div>
                      </dl>
                      <Link
                        className="mentorship-card__profile-link"
                        to={`/mentorship/${mentor.id}`}
                        aria-label={`View ${mentor.name}'s fictional mentor profile`}
                      >
                        View profile
                        <ArrowRight aria-hidden="true" focusable="false" />
                      </Link>
                    </aside>
                  </article>
                ))}
              </div>
            )}
          </section>
        </>
      )}

      <section className="mentorship-how" aria-labelledby="mentorship-how-title">
        <div className="mentorship-section-heading mentorship-section-heading--center">
          <p className="mentorship-page__eyebrow">A guided preview</p>
          <h2 id="mentorship-how-title">How mentorship works here</h2>
          <p>Explore the flow without contacting or booking a real mentor.</p>
        </div>
        <div className="mentorship-how__grid">
          {mentorshipSteps.map(({ number, title, description, Icon }) => (
            <article className="mentorship-step" key={number}>
              <div className="mentorship-step__top">
                <span className="mentorship-step__icon">
                  <Icon aria-hidden="true" focusable="false" />
                </span>
                <span>{number}</span>
              </div>
              <h3>{title}</h3>
              <p>{description}</p>
            </article>
          ))}
        </div>
      </section>

      <section className="mentorship-cta" aria-labelledby="mentorship-cta-title">
        <div>
          <p className="mentorship-page__eyebrow">Share your experience</p>
          <h2 id="mentorship-cta-title">Your experience can help someone take the next step.</h2>
          <p>Preview a mentor application locally. It will not be submitted or saved.</p>
        </div>
        <MentorshipApplicationPreview />
      </section>
    </main>
  );
}
