import { useEffect, useState } from 'react';
import {
  ArrowLeft,
  Bookmark,
  Briefcase,
  Handshake,
  MessageCircle,
  GraduationCap,
  MapPin,
  UserPlus,
  Users,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  formatExploreIndustry,
  formatExploreMentorshipAvailability,
} from '../features/explore/exploreModel.js';
import { explorePreviewService } from '../features/explore/exploreService.js';
import './ExploreProfilePage.css';

function getProfileActionFeedback(action, profileName) {
  switch (action) {
    case 'saved':
      return `${profileName} is saved in this page preview only. It will be cleared when you leave or reload.`;
    case 'unsaved':
      return `${profileName} was removed from this page preview's saved list. Nothing was stored in browser storage or sent to a server.`;
    case 'mentorship':
      return 'No mentorship request was sent. This preview requires backend integration before requests can be submitted.';
    case 'message':
      return 'No message was sent. Messaging requires backend integration.';
    case 'connect':
      return 'No connection request was sent. Connecting requires backend integration.';
    default:
      return '';
  }
}

export default function ExploreProfilePage() {
  const { profileId } = useParams();
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [resolution, setResolution] = useState(null);
  const [savedProfileIds, setSavedProfileIds] = useState(() => new Set());
  const [profileAction, setProfileAction] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    explorePreviewService
      .getExplorePreview({ signal: controller.signal })
      .then(data => {
        if (!isActive || controller.signal.aborted) return;

        const profile = data.profiles.find(record => record.id === profileId) || null;
        setResolution({
          profileId,
          loadAttempt,
          status: profile ? 'ready' : 'not-found',
          profile,
        });
      })
      .catch(error => {
        if (!isActive || controller.signal.aborted || error?.name === 'AbortError') return;

        setResolution({
          profileId,
          loadAttempt,
          status: 'error',
          error,
        });
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [profileId, loadAttempt]);

  const resolutionIsCurrent = resolution?.profileId === profileId
    && resolution?.loadAttempt === loadAttempt;
  const status = resolutionIsCurrent ? resolution.status : 'loading';
  const profile = status === 'ready' ? resolution.profile : null;
  const loadError = status === 'error' ? resolution.error : null;
  const errorMessage = typeof loadError?.message === 'string' && loadError.message.trim()
    ? loadError.message
    : 'The fictional profile preview could not be loaded.';
  const isSaved = profile ? savedProfileIds.has(profile.id) : false;
  const actionFeedback = profile && profileAction?.profileId === profile.id
    ? getProfileActionFeedback(profileAction.action, profile.name)
    : '';

  const toggleSavedProfile = () => {
    if (!profile) return;

    const shouldSave = !isSaved;
    setSavedProfileIds(currentSavedProfileIds => {
      const nextSavedProfileIds = new Set(currentSavedProfileIds);
      if (shouldSave) {
        nextSavedProfileIds.add(profile.id);
      } else {
        nextSavedProfileIds.delete(profile.id);
      }

      return nextSavedProfileIds;
    });
    setProfileAction({
      profileId: profile.id,
      action: shouldSave ? 'saved' : 'unsaved',
    });
  };

  const showBackendPreviewFeedback = action => {
    if (!profile) return;
    setProfileAction({ profileId: profile.id, action });
  };

  return (
    <main className="explore-profile-page">
      <Link className="explore-profile-page__back" to="/explore">
        <ArrowLeft aria-hidden="true" focusable="false" />
        Back to Explore Directory
      </Link>

      <header className="explore-profile-page__header">
        <p className="explore-profile-page__eyebrow">Fictional alumni profile</p>
        <h1 id="explore-profile-page-title">{profile?.name || 'Alumni profile'}</h1>
      </header>

      <aside className="explore-profile-page__notice" aria-label="Preview data notice">
        <strong>Fictional preview data only.</strong>
        <span>This is not a live alumni directory or a real person's profile.</span>
      </aside>

      {status === 'loading' && (
        <p className="explore-profile-page__state" role="status" aria-live="polite">
          Loading fictional profile...
        </p>
      )}

      {status === 'error' && (
        <section
          className="explore-profile-page__state explore-profile-page__state--error"
          role="alert"
          aria-labelledby="explore-profile-error-title"
        >
          <div>
            <h2 id="explore-profile-error-title">Profile preview unavailable</h2>
            <p>{errorMessage}</p>
          </div>
          <button
            type="button"
            className="explore-profile-page__retry"
            onClick={() => setLoadAttempt(attempt => attempt + 1)}
          >
            Try again
          </button>
        </section>
      )}

      {status === 'not-found' && (
        <section
          className="explore-profile-page__state"
          role="status"
          aria-labelledby="explore-profile-not-found-title"
        >
          <h2 id="explore-profile-not-found-title">Profile not found</h2>
          <p>This ID does not match a profile in the fictional preview directory.</p>
          <Link className="explore-profile-page__return" to="/explore">
            Return to Explore
          </Link>
        </section>
      )}

      {status === 'ready' && profile && (
        <article className="explore-profile-details" aria-labelledby="explore-profile-page-title">
          <header className="explore-profile-details__header">
            <div>
              <p className="explore-profile-details__role">{profile.role}</p>
              <p className="explore-profile-details__company">
                <Briefcase aria-hidden="true" focusable="false" />
                {profile.company}
              </p>
            </div>
            <span className="explore-profile-details__cohort">
              Class of {profile.cohort}
            </span>
          </header>

          <p className="explore-profile-details__description">{profile.profileDescription}</p>

          <dl className="explore-profile-details__facts">
            <div>
              <dt><MapPin aria-hidden="true" focusable="false" /> Location</dt>
              <dd>{profile.location}</dd>
            </div>
            <div>
              <dt><Briefcase aria-hidden="true" focusable="false" /> Industry</dt>
              <dd>{formatExploreIndustry(profile.industry)}</dd>
            </div>
            <div>
              <dt><GraduationCap aria-hidden="true" focusable="false" /> Graduation cohort</dt>
              <dd>{profile.cohort}</dd>
            </div>
            <div>
              <dt><Users aria-hidden="true" focusable="false" /> Mentorship availability</dt>
              <dd>{formatExploreMentorshipAvailability(profile.mentorshipAvailability)}</dd>
            </div>
          </dl>

          <section className="explore-profile-details__skills" aria-labelledby="explore-profile-skills">
            <h3 id="explore-profile-skills">Skills</h3>
            <ul>
              {profile.skills.map(skill => <li key={skill}>{skill}</li>)}
            </ul>
          </section>

          <section className="explore-profile-actions" aria-labelledby="explore-profile-actions-title">
            <h2 id="explore-profile-actions-title">Profile actions</h2>
            <div className="explore-profile-actions__groups">
              <section className="explore-profile-actions__group" aria-labelledby="explore-profile-local-actions-title">
                <h3 id="explore-profile-local-actions-title">Local preview only</h3>
                <p>
                  Saving is held in page memory only. It does not persist in browser storage or sync to a server.
                </p>
                <button
                  type="button"
                  className="explore-profile-actions__button explore-profile-actions__button--save"
                  aria-label={isSaved
                    ? `Remove ${profile.name} from preview saved profiles`
                    : `Save ${profile.name} in this preview`}
                  aria-pressed={isSaved}
                  onClick={toggleSavedProfile}
                >
                  <Bookmark aria-hidden="true" focusable="false" />
                  {isSaved ? 'Saved in preview' : 'Save in preview'}
                </button>
              </section>

              <section className="explore-profile-actions__group" aria-labelledby="explore-profile-backend-actions-title">
                <h3 id="explore-profile-backend-actions-title">Requires backend integration</h3>
                <p>These actions only show preview information. No message or request will be sent.</p>
                <div className="explore-profile-actions__buttons">
                  <button
                    type="button"
                    className="explore-profile-actions__button"
                    aria-label={`Request mentorship from ${profile.name} (preview only)`}
                    onClick={() => showBackendPreviewFeedback('mentorship')}
                  >
                    <Handshake aria-hidden="true" focusable="false" />
                    Request mentorship
                  </button>
                  <button
                    type="button"
                    className="explore-profile-actions__button"
                    aria-label={`Message ${profile.name} (preview only)`}
                    onClick={() => showBackendPreviewFeedback('message')}
                  >
                    <MessageCircle aria-hidden="true" focusable="false" />
                    Message alumni
                  </button>
                  <button
                    type="button"
                    className="explore-profile-actions__button"
                    aria-label={`Connect with ${profile.name} (preview only)`}
                    onClick={() => showBackendPreviewFeedback('connect')}
                  >
                    <UserPlus aria-hidden="true" focusable="false" />
                    Connect with alumni
                  </button>
                </div>
              </section>
            </div>
            {actionFeedback && (
              <p className="explore-profile-actions__feedback" role="status" aria-live="polite">
                {actionFeedback}
              </p>
            )}
          </section>
        </article>
      )}
    </main>
  );
}
