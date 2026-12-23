import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Briefcase,
  Building2,
  CalendarDays,
  CheckCircle2,
  MapPin,
  Share2,
  Tag,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { dashboardPreviewService } from '../features/dashboard/dashboardService.js';
import { opportunitiesPreviewService } from '../features/opportunities/opportunitiesService.js';
import './OpportunityDetailPage.css';

function formatDate(value) {
  if (!value) return 'No closing deadline';
  const parsed = /^\d{4}-\d{2}-\d{2}$/.test(value)
    ? new Date(`${value}T00:00:00`)
    : new Date(value);
  if (Number.isNaN(parsed.getTime())) return value;

  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(parsed);
}

function formatCompensation(compensation) {
  if (!compensation) return null;
  if (compensation.type === 'unpaid') return 'Unpaid';
  const minimum = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 })
    .format(compensation.minimum);
  const maximum = new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 })
    .format(compensation.maximum);
  const amount = minimum === maximum ? minimum : `${minimum}–${maximum}`;
  const period = compensation.period === 'fixed'
    ? 'fixed amount'
    : `per ${compensation.period}`;

  return `${compensation.currency} ${amount} ${period} (${compensation.type})`;
}

export default function OpportunityDetailPage() {
  const { opportunityId } = useParams();
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [resolution, setResolution] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    Promise.all([
      opportunitiesPreviewService.getOpportunitiesPreview({ signal: controller.signal }),
      dashboardPreviewService.getDashboardPreview({ signal: controller.signal }),
    ])
      .then(([opportunitiesData, dashboardData]) => {
        if (!isActive || controller.signal.aborted) return;

        const catalogMatch = opportunitiesData.opportunities.find(
          item => item.id === opportunityId,
        );
        const dashboardMatch = !catalogMatch
          ? dashboardData.opportunities.find(item => item.id === opportunityId)
          : null;

        if (catalogMatch) {
          setResolution({
            opportunityId,
            loadAttempt,
            status: 'ready',
            source: 'catalog',
            opportunity: catalogMatch,
          });
          return;
        }

        if (dashboardMatch) {
          setResolution({
            opportunityId,
            loadAttempt,
            status: 'ready',
            source: 'dashboard',
            opportunity: dashboardMatch,
          });
          return;
        }

        setResolution({
          opportunityId,
          loadAttempt,
          status: 'not-found',
          opportunity: null,
        });
      })
      .catch(error => {
        if (!isActive || controller.signal.aborted || error?.name === 'AbortError') return;

        setResolution({
          opportunityId,
          loadAttempt,
          status: 'error',
          error,
        });
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [opportunityId, loadAttempt]);

  const resolutionIsCurrent = resolution?.opportunityId === opportunityId
    && resolution?.loadAttempt === loadAttempt;

  const isLoading = !resolutionIsCurrent;
  const opportunity = resolutionIsCurrent ? resolution.opportunity : null;
  const source = resolutionIsCurrent ? resolution.source : null;

  const organization = opportunity?.organization || opportunity?.company || '';
  const compensationText = formatCompensation(opportunity?.compensation);

  return (
    <div className="opportunity-detail-page">
      <nav className="opportunity-detail-page__nav" aria-label="Opportunity navigation">
        <Link className="opportunity-detail-page__back" to="/opportunities">
          <ArrowLeft aria-hidden="true" focusable="false" />
          Back to Opportunities
        </Link>
        <Link className="opportunity-detail-page__back" to="/dashboard">
          <ArrowLeft aria-hidden="true" focusable="false" />
          Back to Dashboard
        </Link>
      </nav>

      {isLoading && (
        <section className="opportunity-detail-page__state" role="status" aria-live="polite">
          <h1>Loading opportunity preview…</h1>
          <p>Retrieving preview details for this opportunity.</p>
        </section>
      )}

      {resolutionIsCurrent && resolution.status === 'error' && (
        <section className="opportunity-detail-page__state" role="alert">
          <h1>Unable to load opportunity preview</h1>
          <p>
            {resolution.error?.message || 'An unexpected error occurred while loading preview data.'}
          </p>
          <button
            type="button"
            className="opportunity-detail-page__retry"
            onClick={() => setLoadAttempt(attempt => attempt + 1)}
          >
            Try again
          </button>
        </section>
      )}

      {resolutionIsCurrent && resolution.status === 'not-found' && (
        <section className="opportunity-detail-page__state">
          <h1>Opportunity not found</h1>
          <p>
            No preview opportunity matched the identifier <code>{opportunityId}</code>.
          </p>
          <div className="opportunity-detail-page__state-actions">
            <Link className="opportunity-detail-page__primary-link" to="/opportunities">
              Browse all opportunities
            </Link>
            <Link className="opportunity-detail-page__secondary-link" to="/dashboard">
              Return to Dashboard
            </Link>
          </div>
        </section>
      )}

      {resolutionIsCurrent && resolution.status === 'ready' && opportunity && (
        <>
          <header className="opportunity-detail-page__header">
            <p className="opportunity-detail-page__eyebrow">Fictional opportunity preview</p>
            <h1>{opportunity.title}</h1>
            {organization && (
              <p className="opportunity-detail-page__organization">
                <Building2 aria-hidden="true" focusable="false" />
                {organization}
              </p>
            )}
          </header>

          <p className="opportunity-detail-page__notice">
            <strong>Preview only:</strong>{' '}
            {source === 'dashboard'
              ? 'This is a suggested opportunity from your Dashboard preview. Additional listing details and applications require backend integration.'
              : 'All opportunities, organizations, and endorsements are fictional sample content. Nothing is submitted to a server.'}
          </p>

          <article className="opportunity-detail-card">
            {opportunity.description && (
              <section className="opportunity-detail-card__section">
                <h2>Overview</h2>
                <p className="opportunity-detail-card__description">{opportunity.description}</p>
              </section>
            )}

            <section className="opportunity-detail-card__section">
              <h2>Opportunity details</h2>
              <dl className="opportunity-detail-card__facts">
                {opportunity.type && (
                  <div>
                    <dt>
                      <Briefcase aria-hidden="true" focusable="false" /> Role type
                    </dt>
                    <dd>{opportunity.type}</dd>
                  </div>
                )}
                {opportunity.category && (
                  <div>
                    <dt>
                      <Briefcase aria-hidden="true" focusable="false" /> Category
                    </dt>
                    <dd>{opportunity.category}</dd>
                  </div>
                )}
                {opportunity.location && (
                  <div>
                    <dt>
                      <MapPin aria-hidden="true" focusable="false" /> Location
                    </dt>
                    <dd>{opportunity.location}</dd>
                  </div>
                )}
                {opportunity.arrangement && (
                  <div>
                    <dt>Work arrangement</dt>
                    <dd>{opportunity.arrangement}</dd>
                  </div>
                )}
                {opportunity.schedule && (
                  <div>
                    <dt>Schedule</dt>
                    <dd>{opportunity.schedule}</dd>
                  </div>
                )}
                {compensationText && (
                  <div>
                    <dt>Compensation</dt>
                    <dd>{compensationText}</dd>
                  </div>
                )}
                {opportunity.experienceLevel && (
                  <div>
                    <dt>Experience level</dt>
                    <dd>{opportunity.experienceLevel}</dd>
                  </div>
                )}
                {opportunity.deadline && (
                  <div>
                    <dt>
                      <CalendarDays aria-hidden="true" focusable="false" /> Closing date
                    </dt>
                    <dd>
                      <time dateTime={opportunity.deadline}>
                        {formatDate(opportunity.deadline)}
                      </time>
                    </dd>
                  </div>
                )}
                {opportunity.sharedBy && (
                  <div>
                    <dt>
                      <Share2 aria-hidden="true" focusable="false" /> Shared by
                    </dt>
                    <dd>{opportunity.sharedBy}</dd>
                  </div>
                )}
              </dl>
            </section>

            {Array.isArray(opportunity.tags) && opportunity.tags.length > 0 && (
              <section className="opportunity-detail-card__section">
                <h2>
                  <Tag aria-hidden="true" focusable="false" /> Skills & tags
                </h2>
                <ul className="opportunity-detail-card__tags">
                  {opportunity.tags.map(tag => (
                    <li key={tag}>{tag}</li>
                  ))}
                </ul>
              </section>
            )}

            {opportunity.endorsed && (
              <p className="opportunity-detail-card__endorsement">
                <CheckCircle2 aria-hidden="true" focusable="false" />
                <span>
                  {opportunity.endorsementNote || 'Endorsed sample opportunity listing.'}
                </span>
              </p>
            )}

            <footer className="opportunity-detail-card__footer">
              <Link className="opportunity-detail-page__primary-link" to="/opportunities">
                Explore all opportunities
              </Link>
              <Link className="opportunity-detail-page__secondary-link" to="/dashboard">
                Return to Dashboard
              </Link>
            </footer>
          </article>
        </>
      )}
    </div>
  );
}
