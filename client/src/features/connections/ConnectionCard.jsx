import {
  Briefcase,
  Check,
  GraduationCap,
  MapPin,
  MessageCircle,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import './ConnectionCard.css';

const categoryLabels = {
  alumni: 'Alumni',
  student: 'Student',
};

function getActions(type, person, onAction, disableUnsupportedBackendActions) {
  if (type === 'receivedRequests') {
    return (
      <>
        <button
          type="button"
          className="connection-card__button connection-card__button--primary"
          onClick={() => onAction('accept', person)}
          aria-label={`Accept connection request from ${person.name}`}
        >
          <Check aria-hidden="true" />
          Accept
        </button>
        <button
          type="button"
          className="connection-card__button"
          onClick={() => onAction('decline', person)}
          aria-label={`Decline connection request from ${person.name}`}
        >
          <X aria-hidden="true" />
          Decline
        </button>
      </>
    );
  }

  if (type === 'sentRequests') {
    return (
      <button
        type="button"
        className="connection-card__button"
        disabled={disableUnsupportedBackendActions}
        title={disableUnsupportedBackendActions
          ? 'Canceling sent requests is not supported by the current backend contract.'
          : undefined}
        onClick={() => onAction('cancel', person)}
        aria-label={disableUnsupportedBackendActions
          ? `Cancel connection request to ${person.name} (unavailable in backend contract)`
          : `Cancel connection request to ${person.name}`}
      >
        <X aria-hidden="true" />
        Cancel request
      </button>
    );
  }

  if (type === 'suggestions') {
    return (
      <>
        <button
          type="button"
          className="connection-card__button connection-card__button--primary"
          onClick={() => onAction('connect', person)}
          aria-label={disableUnsupportedBackendActions
            ? `Send connection request to ${person.name}`
            : `Add ${person.name} to sent preview requests`}
        >
          <Users aria-hidden="true" />
          Connect
        </button>
        <button
          type="button"
          className="connection-card__button"
          disabled={disableUnsupportedBackendActions}
          title={disableUnsupportedBackendActions
            ? 'Dismissing suggestions is not supported by the current backend contract.'
            : undefined}
          onClick={() => onAction('dismiss', person)}
          aria-label={disableUnsupportedBackendActions
            ? `Dismiss suggestion for ${person.name} (unavailable in backend contract)`
            : `Dismiss suggestion for ${person.name}`}
        >
          <X aria-hidden="true" />
          Dismiss
        </button>
      </>
    );
  }

  return (
    <>
      <Link
        className="connection-card__button connection-card__button--primary"
        to="/messages"
        aria-label={`Open Messages to contact ${person.name}`}
      >
        <MessageCircle aria-hidden="true" />
        Message
      </Link>
      <button
        type="button"
        className="connection-card__button connection-card__button--danger"
        onClick={event => onAction('remove', person, event.currentTarget)}
        aria-label={disableUnsupportedBackendActions
          ? `Remove ${person.name} from connections`
          : `Remove ${person.name} from preview connections`}
      >
        <X aria-hidden="true" />
        Remove
      </button>
    </>
  );
}

export default function ConnectionCard({
  person,
  type,
  onAction,
  onViewProfile,
  disableUnsupportedBackendActions = false,
}) {
  const headingId = `connection-card-${person.id}`;

  return (
    <article className="connection-card" aria-labelledby={headingId}>
      <header className="connection-card__header">
        <span className="connection-card__avatar" aria-hidden="true">
          {person.initials}
        </span>
        <div className="connection-card__identity">
          <h3 id={headingId}>{person.name}</h3>
          <p>{person.role}</p>
        </div>
        <span className="connection-card__category">
          {categoryLabels[person.memberCategory] || 'Community'}
        </span>
      </header>

      <dl className="connection-card__facts">
        <div>
          <dt><Briefcase aria-hidden="true" /> Organization</dt>
          <dd>{person.organization}</dd>
        </div>
        {person.location && (
          <div>
            <dt><MapPin aria-hidden="true" /> Location</dt>
            <dd>{person.location}</dd>
          </div>
        )}
        {person.cohort && (
          <div>
            <dt><GraduationCap aria-hidden="true" /> Cohort</dt>
            <dd>Class of {person.cohort}</dd>
          </div>
        )}
      </dl>

      <div className="connection-card__badges" aria-label="Connection details">
        {person.isMentor && <span>Mentor</span>}
        {person.isFaculty && <span>Faculty &amp; staff</span>}
        <span>
          <Users aria-hidden="true" />
          {person.mutualConnections} mutual
          {person.mutualConnections === 1 ? '' : 's'}
        </span>
      </div>

      {person.tags.length > 0 && (
        <ul className="connection-card__tags" aria-label={`${person.name}'s interests`}>
          {person.tags.slice(0, 3).map(tag => <li key={tag}>{tag}</li>)}
          {person.tags.length > 3 && (
            <li className="connection-card__more-tags">
              +{person.tags.length - 3} more
            </li>
          )}
        </ul>
      )}

      <footer className="connection-card__actions">
        <button
          type="button"
          className="connection-card__button"
          onClick={event => onViewProfile(person, event.currentTarget)}
          aria-label={`View profile details for ${person.name}`}
        >
          <UserRound aria-hidden="true" />
          View profile
        </button>
        {getActions(type, person, onAction, disableUnsupportedBackendActions)}
      </footer>
    </article>
  );
}
