import { useEffect, useRef, useState } from 'react';
import { ArrowLeft, Briefcase, CheckCircle2, GraduationCap, Handshake, MapPin, Users, X } from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import {
  createMentorshipRequestPreview,
  formatMentorshipAvailability,
  MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH,
  validateMentorshipRequestMessage,
} from '../features/mentorship/mentorshipModel.js';
import { mentorshipPreviewService } from '../features/mentorship/mentorshipService.js';
import {
  BACKEND_MENTORSHIP_REQUEST_STATUSES,
  mentorshipRequestService,
} from '../features/mentorship/mentorshipRequestService.js';
import './MentorshipProfilePage.css';

const BACKEND_STATUS_LABELS = Object.freeze({
  [BACKEND_MENTORSHIP_REQUEST_STATUSES.PENDING]: 'Request Pending',
  [BACKEND_MENTORSHIP_REQUEST_STATUSES.ACCEPTED]: 'Request Accepted',
  [BACKEND_MENTORSHIP_REQUEST_STATUSES.REJECTED]: 'Request Declined',
  [BACKEND_MENTORSHIP_REQUEST_STATUSES.WITHDRAWN]: 'Request Withdrawn',
});

export default function MentorshipProfilePage({
  requestService = mentorshipRequestService,
} = {}) {
  const { mentorId } = useParams();
  const requestButtonRef = useRef(null);
  const requestDialogRef = useRef(null);
  const requestMessageRef = useRef(null);
  const requestPreviewCloseRef = useRef(null);
  const requestDialogWasOpenRef = useRef(false);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [resolution, setResolution] = useState(null);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);
  const [requestMessage, setRequestMessage] = useState('');
  const [requestValidationError, setRequestValidationError] = useState('');
  const [requestPreview, setRequestPreview] = useState(null);
  const [requestStatusResolution, setRequestStatusResolution] = useState(null);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    Promise.all([
      mentorshipPreviewService.getMentorById(mentorId, { signal: controller.signal }),
      requestService.getRequestStatus(mentorId, { signal: controller.signal }),
    ])
      .then(([mentor, statusRecord]) => {
        if (!isActive || controller.signal.aborted) return;

        setResolution({
          mentorId,
          loadAttempt,
          status: mentor ? 'ready' : 'not-found',
          mentor,
        });
        setRequestStatusResolution({
          mentorId,
          loadAttempt,
          record: statusRecord,
        });
      })
      .catch(error => {
        if (!isActive || controller.signal.aborted || error?.name === 'AbortError') return;

        setResolution({
          mentorId,
          loadAttempt,
          status: 'error',
          error,
        });
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [mentorId, loadAttempt, requestService]);

  useEffect(() => {
    const dialog = requestDialogRef.current;

    if (isRequestDialogOpen) {
      if (!dialog) return;
      if (!dialog.open) dialog.showModal();

      requestDialogWasOpenRef.current = true;
      if (requestPreview) {
        requestPreviewCloseRef.current?.focus();
      } else {
        requestMessageRef.current?.focus();
      }
      return;
    }

    if (requestDialogWasOpenRef.current) {
      if (dialog?.open) dialog.close();
      requestDialogWasOpenRef.current = false;
      requestButtonRef.current?.focus();
    }
  }, [isRequestDialogOpen, requestPreview]);

  const resolutionIsCurrent = resolution?.mentorId === mentorId
    && resolution?.loadAttempt === loadAttempt;
  const status = resolutionIsCurrent ? resolution.status : 'loading';
  const mentor = status === 'ready' ? resolution.mentor : null;
  const currentRequestStatus =
    requestStatusResolution?.mentorId === mentorId
    && requestStatusResolution?.loadAttempt === loadAttempt
      ? requestStatusResolution.record
      : null;
  const isBackendConfirmed = Boolean(currentRequestStatus?.isBackendConfirmed);
  const hasPreviewedRequest = Boolean(currentRequestStatus?.isLocalPreview);
  const backendStatusLabel = isBackendConfirmed
    ? BACKEND_STATUS_LABELS[currentRequestStatus.status] || 'Request Recorded'
    : '';
  const loadError = status === 'error' ? resolution.error : null;
  const errorMessage = typeof loadError?.message === 'string' && loadError.message.trim()
    ? loadError.message
    : 'The fictional mentor profile could not be loaded.';

  const openRequestDialog = () => {
    setRequestMessage('');
    setRequestValidationError('');
    setRequestPreview(null);
    setIsRequestDialogOpen(true);
  };

  const closeRequestDialog = () => {
    setIsRequestDialogOpen(false);
    setRequestMessage('');
    setRequestValidationError('');
    setRequestPreview(null);
  };

  const completeRequestPreview = async () => {
    if (mentor?.id) {
      const updatedRecord = await requestService.markRequestPreviewed(mentor.id);
      setRequestStatusResolution({
        mentorId,
        loadAttempt,
        record: updatedRecord,
      });
    }
    closeRequestDialog();
  };

  const handleRequestDialogCancel = event => {
    event.preventDefault();
    closeRequestDialog();
  };

  const handleRequestDialogKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeRequestDialog();
    }
  };

  const handleRequestSubmit = event => {
    event.preventDefault();
    const validationError = validateMentorshipRequestMessage(requestMessage);

    if (validationError) {
      setRequestValidationError(validationError);
      return;
    }

    setRequestValidationError('');
    setRequestPreview(createMentorshipRequestPreview(mentor.name, requestMessage));
  };

  const handleRequestMessageChange = event => {
    setRequestMessage(event.target.value);
    if (requestValidationError) setRequestValidationError('');
  };

  return (
    <main className="mentorship-profile-page">
      <Link className="mentorship-profile-page__back" to="/mentorship">
        <ArrowLeft aria-hidden="true" focusable="false" />
        Back to Mentorship
      </Link>

      <header className="mentorship-profile-page__header">
        <p className="mentorship-profile-page__eyebrow">Fictional mentor profile</p>
        <h1 id="mentorship-profile-title">{mentor?.name || 'Mentor profile'}</h1>
      </header>

      <aside className="mentorship-profile-page__notice" aria-label="Preview data notice">
        <strong>Fictional preview data only.</strong>
        <span>This is not a live mentor profile. Availability is illustrative, not real-time.</span>
      </aside>

      {status === 'loading' && (
        <p className="mentorship-profile-page__state" role="status" aria-live="polite">
          Loading fictional mentor profile…
        </p>
      )}

      {status === 'error' && (
        <section
          className="mentorship-profile-page__state mentorship-profile-page__state--error"
          role="alert"
          aria-labelledby="mentorship-profile-error-title"
        >
          <div>
            <h2 id="mentorship-profile-error-title">Mentor profile unavailable</h2>
            <p>{errorMessage}</p>
          </div>
          <button
            type="button"
            className="mentorship-profile-page__retry"
            onClick={() => setLoadAttempt(attempt => attempt + 1)}
          >
            Try again
          </button>
        </section>
      )}

      {status === 'not-found' && (
        <section
          className="mentorship-profile-page__state"
          role="status"
          aria-labelledby="mentorship-profile-not-found-title"
        >
          <h2 id="mentorship-profile-not-found-title">Mentor not found</h2>
          <p>This ID does not match a mentor in the fictional preview directory.</p>
          <Link className="mentorship-profile-page__return" to="/mentorship">
            Return to Mentorship
          </Link>
        </section>
      )}

      {status === 'ready' && mentor && (
        <article className="mentorship-profile-details" aria-labelledby="mentorship-profile-title">
          <header className="mentorship-profile-details__header">
            <div>
              <p className="mentorship-profile-details__role">{mentor.role}</p>
              <p className="mentorship-profile-details__organization">
                <Briefcase aria-hidden="true" focusable="false" />
                {mentor.organization}
              </p>
            </div>
            <span className="mentorship-profile-details__cohort">
              Class of {mentor.graduationYear}
            </span>
          </header>

          <p className="mentorship-profile-details__biography">{mentor.biography}</p>

          <dl className="mentorship-profile-details__facts">
            <div>
              <dt><GraduationCap aria-hidden="true" focusable="false" /> Education</dt>
              <dd>{mentor.education}</dd>
            </div>
            <div>
              <dt><Briefcase aria-hidden="true" focusable="false" /> Industry</dt>
              <dd>{mentor.industry}</dd>
            </div>
            <div>
              <dt><MapPin aria-hidden="true" focusable="false" /> Location</dt>
              <dd>{mentor.location}</dd>
            </div>
            <div>
              <dt><Briefcase aria-hidden="true" focusable="false" /> Years of experience</dt>
              <dd>{mentor.yearsExperience} years</dd>
            </div>
            <div>
              <dt><Users aria-hidden="true" focusable="false" /> Mentorship availability</dt>
              <dd>{formatMentorshipAvailability(mentor.mentorshipAvailability)}</dd>
            </div>
          </dl>

          <section
            className="mentorship-profile-details__expertise"
            aria-labelledby="mentorship-profile-expertise-title"
          >
            <h2 id="mentorship-profile-expertise-title">Areas of experience</h2>
            <ul>
              {mentor.expertise.map(area => <li key={area}>{area}</li>)}
            </ul>
          </section>

          <section
            className="mentorship-profile-request"
            aria-labelledby="mentorship-profile-request-title"
          >
            <div>
              <h2 id="mentorship-profile-request-title">Interested in mentorship?</h2>
              <p>
                {isBackendConfirmed
                  ? `Mentorship request status for ${mentor.name}: ${currentRequestStatus.status}.`
                  : hasPreviewedRequest
                    ? `Local request preview saved in this browser for ${mentor.name} only. Nothing was sent to a mentor or server.`
                    : `Preview a message for ${mentor.name}. Nothing will be sent from this page.`}
              </p>
            </div>
            <button
              ref={requestButtonRef}
              type="button"
              className={`mentorship-profile-request__button${
                isBackendConfirmed || hasPreviewedRequest
                  ? ' mentorship-profile-request__button--previewed'
                  : ''
              }`}
              disabled={isBackendConfirmed}
              onClick={openRequestDialog}
            >
              {isBackendConfirmed ? (
                <>
                  <CheckCircle2 aria-hidden="true" focusable="false" />
                  {backendStatusLabel}
                </>
              ) : hasPreviewedRequest ? (
                <>
                  <CheckCircle2 aria-hidden="true" focusable="false" />
                  Request Previewed
                </>
              ) : (
                <>
                  <Handshake aria-hidden="true" focusable="false" />
                  Request Mentorship
                </>
              )}
            </button>
          </section>

          <dialog
            ref={requestDialogRef}
            className="mentorship-request-dialog"
            aria-labelledby="mentorship-request-dialog-title"
            aria-describedby="mentorship-request-dialog-description"
            aria-modal="true"
            onCancel={handleRequestDialogCancel}
            onKeyDown={handleRequestDialogKeyDown}
          >
            <div className="mentorship-request-dialog__content">
              <header className="mentorship-request-dialog__header">
                <div className="mentorship-request-dialog__header-top">
                  <div>
                    <p className="mentorship-profile-page__eyebrow">Local preview</p>
                    <h2 id="mentorship-request-dialog-title">
                      {requestPreview ? 'Request preview' : 'Request mentorship'}
                    </h2>
                  </div>
                  <button
                    type="button"
                    className="mentorship-request-dialog__close"
                    aria-label="Close request preview"
                    onClick={closeRequestDialog}
                  >
                    <X aria-hidden="true" focusable="false" />
                  </button>
                </div>
                <p id="mentorship-request-dialog-description">
                  This preview does not send anything to a mentor.
                </p>
              </header>

              {requestPreview ? (
                <section
                  className="mentorship-request-preview"
                  aria-labelledby="mentorship-request-preview-title"
                >
                  <h3 id="mentorship-request-preview-title">Review your message</h3>
                  <p className="mentorship-request-preview__notice" role="status">
                    {requestPreview.notice}
                  </p>
                  <dl className="mentorship-request-preview__details">
                    <div>
                      <dt>Mentor</dt>
                      <dd>{requestPreview.mentorName}</dd>
                    </div>
                    <div>
                      <dt>Your message</dt>
                      <dd className="mentorship-request-preview__message">
                        {requestPreview.message}
                      </dd>
                    </div>
                  </dl>
                  <div className="mentorship-request-dialog__actions">
                    <button
                      type="button"
                      className="mentorship-request-dialog__secondary"
                      onClick={closeRequestDialog}
                    >
                      Cancel
                    </button>
                    <button
                      ref={requestPreviewCloseRef}
                      type="button"
                      className="mentorship-request-dialog__primary"
                      onClick={completeRequestPreview}
                    >
                      Complete preview
                    </button>
                  </div>
                </section>
              ) : (
                <form
                  className="mentorship-request-form"
                  noValidate
                  onSubmit={handleRequestSubmit}
                >
                  <p className="mentorship-request-form__mentor">
                    <span>Mentor</span>
                    <strong>{mentor.name}</strong>
                  </p>
                  <label htmlFor="mentorship-request-message">
                    Why would you like mentorship? <span>Required</span>
                  </label>
                  <textarea
                    ref={requestMessageRef}
                    id="mentorship-request-message"
                    name="message"
                    required
                    maxLength={MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH}
                    aria-required="true"
                    aria-invalid={Boolean(requestValidationError)}
                    aria-describedby={[
                      'mentorship-request-message-help',
                      'mentorship-request-message-count',
                      requestValidationError ? 'mentorship-request-message-error' : '',
                    ].filter(Boolean).join(' ')}
                    value={requestMessage}
                    onChange={handleRequestMessageChange}
                    placeholder="Share what you hope to learn or discuss."
                  />
                  <p id="mentorship-request-message-help" className="mentorship-request-form__help">
                    Your message is kept only in this page preview.
                  </p>
                  <p
                    id="mentorship-request-message-count"
                    className="mentorship-request-form__count"
                    aria-live="polite"
                    aria-atomic="true"
                  >
                    {requestMessage.length} / {MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH} characters
                  </p>
                  {requestValidationError && (
                    <p
                      id="mentorship-request-message-error"
                      className="mentorship-request-form__error"
                      role="alert"
                    >
                      {requestValidationError}
                    </p>
                  )}
                  <div className="mentorship-request-dialog__actions">
                    <button
                      type="button"
                      className="mentorship-request-dialog__secondary"
                      onClick={closeRequestDialog}
                    >
                      Cancel
                    </button>
                    <button type="submit" className="mentorship-request-dialog__primary">
                      Continue
                    </button>
                  </div>
                </form>
              )}
            </div>
          </dialog>
        </article>
      )}
    </main>
  );
}
