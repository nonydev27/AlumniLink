import { Bookmark, BriefcaseBusiness, CalendarDays, MapPin, ShieldCheck } from 'lucide-react';
import { useId } from 'react';
import './OpportunityCard.css';

const CATEGORY_LABELS = {
  job: 'Job',
  internship: 'Internship',
  scholarship: 'Scholarship',
  volunteering: 'Volunteering',
  fellowship: 'Fellowship',
  apprenticeship: 'Apprenticeship',
};

const ARRANGEMENT_LABELS = {
  remote: 'Remote',
  hybrid: 'Hybrid',
  onsite: 'On-site',
  flexible: 'Flexible',
};

const COMPENSATION_LABELS = {
  salary: 'Salary',
  stipend: 'Stipend',
  grant: 'Grant',
  unpaid: 'Unpaid',
};

function formatAmount(amount) {
  return new Intl.NumberFormat(undefined, { maximumFractionDigits: 0 }).format(amount);
}

function formatCompensation(compensation) {
  if (compensation.type === 'unpaid') return 'Unpaid';

  const amountRange = compensation.minimum === compensation.maximum
    ? formatAmount(compensation.minimum)
    : `${formatAmount(compensation.minimum)}–${formatAmount(compensation.maximum)}`;
  const period = compensation.period === 'fixed'
    ? 'fixed amount'
    : `per ${compensation.period}`;

  return `${COMPENSATION_LABELS[compensation.type]} · ${compensation.currency} ${amountRange} ${period}`;
}

function formatDate(value) {
  if (!value) return 'No closing deadline';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  }).format(new Date(value));
}

export default function OpportunityCard({
  opportunity,
  saved = false,
  applicationPreviewed = false,
  recommendation = null,
  busy = false,
  onOpenDetails,
  onToggleSave,
  onDismissRecommendation,
}) {
  const titleId = useId();
  const cardKind = recommendation ? 'recommendation' : 'listing';

  return (
    <article
      className={`opportunity-card${recommendation ? ' opportunity-card--recommended' : ''}`}
      aria-labelledby={titleId}
    >
      {recommendation && (
        <div className="opportunity-card__recommendation">
          <span>{recommendation.matchLabel}</span>
          <span>Illustrative recommendation</span>
        </div>
      )}

      <header className="opportunity-card__header">
        <div className="opportunity-card__identity">
          <span className="opportunity-card__category">
            {CATEGORY_LABELS[opportunity.category] || opportunity.category}
          </span>
          <h3 id={titleId}>{opportunity.title}</h3>
          <p className="opportunity-card__organization">
            <BriefcaseBusiness aria-hidden="true" focusable="false" />
            {opportunity.organization}
          </p>
        </div>
        <button
          type="button"
          className="opportunity-card__save"
          aria-label={`${saved ? 'Unsave' : 'Save'} ${opportunity.title}${recommendation ? ' recommendation' : ''}`}
          aria-pressed={saved}
          disabled={busy}
          onClick={() => onToggleSave?.(opportunity)}
        >
          <Bookmark aria-hidden="true" focusable="false" />
          <span>{saved ? 'Saved' : 'Save'}</span>
        </button>
      </header>

      <p className="opportunity-card__description">{opportunity.description}</p>

      {recommendation && (
        <p className="opportunity-card__reason">{recommendation.reason}</p>
      )}

      <dl className="opportunity-card__facts">
        <div>
          <dt><MapPin aria-hidden="true" focusable="false" /> Location</dt>
          <dd>{opportunity.location}</dd>
        </div>
        <div>
          <dt>Schedule &amp; arrangement</dt>
          <dd>
            {opportunity.schedule}
            {' · '}
            {ARRANGEMENT_LABELS[opportunity.arrangement] || opportunity.arrangement}
          </dd>
        </div>
        <div>
          <dt>Compensation</dt>
          <dd>{formatCompensation(opportunity.compensation)}</dd>
        </div>
        <div>
          <dt>Experience</dt>
          <dd>{opportunity.experienceLevel}</dd>
        </div>
        <div>
          <dt><CalendarDays aria-hidden="true" focusable="false" /> Closing date</dt>
          <dd>{formatDate(opportunity.deadline)}</dd>
        </div>
      </dl>

      {opportunity.endorsed && (
        <p className="opportunity-card__endorsement">
          <ShieldCheck aria-hidden="true" focusable="false" />
          Illustratively endorsed
        </p>
      )}

      {applicationPreviewed && (
        <p className="opportunity-card__application-status">
          Application marked in preview
        </p>
      )}

      {opportunity.tags.length > 0 && (
        <ul className="opportunity-card__tags" aria-label={`${opportunity.title} tags`}>
          {opportunity.tags.map(tag => <li key={tag}>{tag}</li>)}
        </ul>
      )}

      <footer className="opportunity-card__actions">
        <button
          type="button"
          className="opportunity-card__button opportunity-card__button--primary"
          aria-label={`View details for ${opportunity.title}`}
          onClick={event => onOpenDetails?.(opportunity, event.currentTarget)}
        >
          View details
        </button>
        {recommendation && (
          <button
            type="button"
            className="opportunity-card__text-button"
            aria-label={`Dismiss recommendation for ${opportunity.title}`}
            disabled={busy}
            onClick={() => onDismissRecommendation?.(recommendation)}
          >
            Dismiss
          </button>
        )}
        {!recommendation && applicationPreviewed && (
          <span className="opportunity-card__preview-label">
            Preview only · no application sent
          </span>
        )}
      </footer>
      <span className="visually-hidden">{cardKind}</span>
    </article>
  );
}
