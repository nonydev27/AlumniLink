import {
  ArrowRight,
  Activity,
  Briefcase,
  Calendar,
  CheckCheck,
  Clock,
  GraduationCap,
  MapPin,
  Users,
} from 'lucide-react';
import { Link } from 'react-router-dom';

function DashboardSection({
  id,
  title,
  Icon,
  className = '',
  description,
  actionTo,
  actionLabel = 'View all',
  children,
}) {
  return (
    <section
      className={`dashboard-section ${className}`.trim()}
      aria-labelledby={id}
    >
      <header className="dashboard-section__heading">
        <div className="dashboard-section__title">
          <span className="dashboard-section__icon">
            <Icon aria-hidden="true" focusable="false" />
          </span>
          <div>
            <h2 id={id}>{title}</h2>
            {description && <p>{description}</p>}
          </div>
        </div>
        {actionTo && (
          <Link className="dashboard-section__action" to={actionTo}>
            {actionLabel}
            <ArrowRight aria-hidden="true" />
          </Link>
        )}
      </header>
      {children}
    </section>
  );
}

function formatDate(value) {
  const date = new Date(`${value}T12:00:00Z`);
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeZone: 'UTC',
  }).format(date);
}

function formatDateTime(value, timeZone) {
  const date = new Date(value);
  return new Intl.DateTimeFormat(undefined, {
    day: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
    month: 'short',
    timeZone,
    timeZoneName: 'short',
    year: 'numeric',
  }).format(date);
}

function formatActivityTime(value) {
  return new Intl.DateTimeFormat(undefined, {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(value));
}

export function ProfileCompletionSection({ profileCompletion }) {
  return (
    <section
      className="dashboard-profile-completion"
      aria-labelledby="dashboard-profile-completion-title"
    >
      <span className="dashboard-profile-completion__icon" aria-hidden="true">
        <CheckCheck focusable="false" />
      </span>
      <div className="dashboard-profile-completion__content">
        <div className="dashboard-profile-completion__heading">
          <div className="dashboard-profile-completion__title-group">
            <h2 id="dashboard-profile-completion-title">
              Your profile is {profileCompletion.percentage}% complete
            </h2>
            <span className="dashboard-profile-completion__steps">
              Step {profileCompletion.completedSteps} of {profileCompletion.totalSteps}
            </span>
          </div>
          <p>
            Next step: {profileCompletion.nextStep
              || 'No outstanding profile items are listed in this preview.'}
          </p>
        </div>
        <progress
          max="100"
          value={profileCompletion.percentage}
          aria-label="Profile completion"
        >
          {profileCompletion.percentage}%
        </progress>
      </div>
      <div className="dashboard-profile-completion__actions">
        <span className="dashboard-profile-completion__preview">Preview</span>
        <Link className="dashboard-profile-completion__cta" to="/profile">
          Complete Profile
          <ArrowRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

export function MentorRecommendationsSection({ recommendations }) {
  return (
    <DashboardSection
      id="dashboard-mentors-title"
      title="People you should know"
      Icon={GraduationCap}
      description="Illustrative mentor recommendations based on this preview profile."
      actionTo="/mentorship"
    >
      {recommendations.length === 0 ? (
        <p className="dashboard-empty-state">No mentor recommendations are included in this preview.</p>
      ) : (
        <div className="dashboard-mentor-grid">
          {recommendations.map(mentor => (
            <article className="dashboard-mentor" key={mentor.id}>
              <div className="dashboard-mentor__top">
                <span className="dashboard-mentor__avatar" aria-hidden="true">
                  {mentor.name.split(/\s+/).slice(0, 2).map(name => name[0]).join('')}
                </span>
                <span className="dashboard-mentor__match">
                  {mentor.matchPercent}% preview match
                </span>
              </div>
              <h3>{mentor.name}</h3>
              <p className="dashboard-mentor__role">{mentor.role}</p>
              <p className="dashboard-mentor__meta">{mentor.alumni}</p>
              <p className="dashboard-mentor__meta dashboard-mentor__meta--location">
                <MapPin aria-hidden="true" focusable="false" />
                {mentor.location}
              </p>
              <ul className="dashboard-tag-list" aria-label={`${mentor.name}'s interest areas`}>
                {mentor.interests.map(interest => (
                  <li key={interest}>{interest}</li>
                ))}
              </ul>
              <p className="dashboard-mentor__availability">{mentor.availability}</p>
              <details className="dashboard-mentor__reason">
                <summary>Why this recommendation?</summary>
                <p>{mentor.reason}</p>
              </details>
            </article>
          ))}
        </div>
      )}
    </DashboardSection>
  );
}

export function OpportunityRecommendationsSection({ opportunities }) {
  return (
    <DashboardSection
      id="dashboard-opportunities-title"
      title="Suggested opportunities"
      Icon={Briefcase}
      description="Preview roles shared by your community."
      actionTo="/opportunities"
    >
      {opportunities.length === 0 ? (
        <p className="dashboard-empty-state">No opportunities are included in this preview.</p>
      ) : (
        <div className="dashboard-opportunity-list">
          {opportunities.map(opportunity => (
            <article className="dashboard-opportunity" key={opportunity.id}>
              <div className="dashboard-opportunity__mark" aria-hidden="true">
                <Briefcase focusable="false" />
              </div>
              <div className="dashboard-opportunity__content">
                <div className="dashboard-opportunity__header">
                  <div>
                    <h3>{opportunity.title}</h3>
                    <p className="dashboard-opportunity__company">{opportunity.company}</p>
                  </div>
                  <Link
                    className="dashboard-opportunity__cta"
                    to={`/opportunities/${encodeURIComponent(opportunity.id)}`}
                  >
                    View Details
                  </Link>
                </div>
                <ul className="dashboard-opportunity__details">
                  <li>{opportunity.type}</li>
                  <li>{opportunity.location}</li>
                  <li>
                    Deadline:{' '}
                    <time dateTime={opportunity.deadline}>
                      {formatDate(opportunity.deadline)}
                    </time>
                  </li>
                </ul>
                <p className="dashboard-opportunity__source">Shared by {opportunity.sharedBy}</p>
              </div>
            </article>
          ))}
        </div>
      )}
    </DashboardSection>
  );
}

export function UpcomingMentorshipSessionSection({ session }) {
  return (
    <DashboardSection
      id="dashboard-session-title"
      title="Upcoming session"
      Icon={Calendar}
      description="Your next scheduled preview session."
    >
      {!session ? (
        <p className="dashboard-empty-state">
          No upcoming mentorship session is included in this preview.
        </p>
      ) : (
        <article className="dashboard-session">
          <span className="dashboard-session__status">{session.status}</span>
          <h3>{session.title}</h3>
          <p className="dashboard-session__mentor">
            {session.mentor.name} · {session.mentor.role}
          </p>
          <p className="dashboard-section__meta">
            <Clock aria-hidden="true" focusable="false" />
            <time dateTime={session.startsAt}>
              {formatDateTime(session.startsAt, session.timeZone)}
            </time>
          </p>
          <p className="dashboard-section__meta">
            <Clock aria-hidden="true" focusable="false" />
            {session.durationMinutes} minutes
          </p>
          <Link className="dashboard-session__cta" to="/mentorship">
            Open Mentorship
            <ArrowRight aria-hidden="true" />
          </Link>
        </article>
      )}
    </DashboardSection>
  );
}

export function EventsAndChaptersSection({ events }) {
  return (
    <DashboardSection
      id="dashboard-events-title"
      title="Events & chapters"
      Icon={Users}
      description="What's happening in your alumni community."
    >
      {events.length === 0 ? (
        <p className="dashboard-empty-state">No events are included in this preview.</p>
      ) : (
        <ul className="dashboard-event-list">
          {events.map(event => (
            <li className="dashboard-event" key={event.id}>
              <h3>{event.title}</h3>
              <p className="dashboard-event__chapter">{event.chapter}</p>
              <p className="dashboard-section__meta">
                <Calendar aria-hidden="true" focusable="false" />
                <time dateTime={event.startsAt}>
                  {formatDateTime(event.startsAt, event.timeZone)}
                </time>
              </p>
              <p className="dashboard-section__meta">
                <MapPin aria-hidden="true" focusable="false" />
                {event.location}
              </p>
              <p className="dashboard-event__attendance">
                {event.attendeeCount} attending · Preview RSVP:{' '}
                {event.userRsvp ? 'Attending' : 'Not RSVP’d'}
              </p>
            </li>
          ))}
        </ul>
      )}
    </DashboardSection>
  );
}

export function RecentActivitySection({ activities }) {
  return (
    <DashboardSection
      id="dashboard-activity-title"
      title="Recent activity"
      Icon={Activity}
    >
      {activities.length === 0 ? (
        <p className="dashboard-empty-state">No recent activity is included in this preview.</p>
      ) : (
        <ol className="dashboard-activity-list">
          {activities.map(item => (
            <li className="dashboard-activity" key={item.id}>
              <span className="dashboard-activity__icon" aria-hidden="true">
                <Activity focusable="false" />
              </span>
              <div>
                <p><strong>{item.actor}</strong> {item.description}</p>
                <time dateTime={item.occurredAt}>{formatActivityTime(item.occurredAt)}</time>
              </div>
            </li>
          ))}
        </ol>
      )}
    </DashboardSection>
  );
}
