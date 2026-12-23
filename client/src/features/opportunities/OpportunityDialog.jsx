import { useEffect, useId, useRef, useState } from 'react';
import { CalendarDays, MapPin, X } from 'lucide-react';

function formatCompensation(compensation) {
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

function formatDate(value) {
  if (!value) return 'No closing deadline';
  return new Intl.DateTimeFormat(undefined, {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(new Date(value));
}

export default function OpportunityDialog({
  opportunity,
  applicationPreviewed = false,
  busy = false,
  error = '',
  onClose,
  onPreviewApplication,
  onPreviewReferral,
}) {
  const dialogRef = useRef(null);
  const closeButtonRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const [referralMessage, setReferralMessage] = useState('');
  const [dialogStatus, setDialogStatus] = useState('');

  useEffect(() => {
    const returnFocusTarget = document.activeElement;
    closeButtonRef.current?.focus();

    return () => {
      if (returnFocusTarget?.isConnected) returnFocusTarget.focus();
    };
  }, []);

  const handleKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      onClose?.();
      return;
    }

    if (event.key !== 'Tab') return;
    const focusableElements = dialogRef.current?.querySelectorAll(
      'button:not(:disabled), input:not(:disabled), textarea:not(:disabled), select:not(:disabled), a[href]',
    );
    if (!focusableElements?.length) return;

    const first = focusableElements[0];
    const last = focusableElements[focusableElements.length - 1];
    if (event.shiftKey && document.activeElement === first) {
      event.preventDefault();
      last.focus();
    } else if (!event.shiftKey && document.activeElement === last) {
      event.preventDefault();
      first.focus();
    }
  };

  const handleApplicationPreview = async () => {
    setDialogStatus('');
    const result = await onPreviewApplication?.(opportunity.id);
    if (result?.success) {
      setDialogStatus(
        `Application for ${opportunity.title} is marked in this preview only. Nothing was sent.`,
      );
    }
  };

  const handleReferralPreview = async event => {
    event.preventDefault();
    setDialogStatus('');
    const result = await onPreviewReferral?.(opportunity.id, referralMessage);
    if (result?.success) {
      setDialogStatus('Referral note previewed. No message was sent to an alumnus.');
      setReferralMessage('');
    }
  };

  return (
    <div
      className="opportunity-dialog-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose?.();
      }}
    >
      <section
        ref={dialogRef}
        className="opportunity-dialog"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        aria-describedby={descriptionId}
        tabIndex={-1}
        onKeyDown={handleKeyDown}
      >
        <header className="opportunity-dialog__header">
          <div>
            <p className="opportunity-dialog__eyebrow">Fictional opportunity preview</p>
            <h2 id={titleId}>{opportunity.title}</h2>
          </div>
          <button
            ref={closeButtonRef}
            type="button"
            className="opportunity-dialog__close"
            aria-label="Close opportunity details"
            onClick={onClose}
          >
            <X aria-hidden="true" focusable="false" />
          </button>
        </header>

        <div className="opportunity-dialog__body">
          <p id={descriptionId} className="opportunity-dialog__organization">
            {opportunity.organization}
          </p>
          <p className="opportunity-dialog__description">{opportunity.description}</p>
          <dl className="opportunity-dialog__facts">
            <div>
              <dt><MapPin aria-hidden="true" focusable="false" /> Location</dt>
              <dd>{opportunity.location}</dd>
            </div>
            <div>
              <dt>Compensation</dt>
              <dd>{formatCompensation(opportunity.compensation)}</dd>
            </div>
            <div>
              <dt><CalendarDays aria-hidden="true" focusable="false" /> Closing date</dt>
              <dd>{formatDate(opportunity.deadline)}</dd>
            </div>
            <div>
              <dt>Experience level</dt>
              <dd>{opportunity.experienceLevel}</dd>
            </div>
          </dl>
          <p className="opportunity-dialog__notice">
            Preview only. This is fictional sample content; applying or requesting a referral
            will not contact an employer or alumnus.
          </p>

          {error && <p className="opportunity-dialog__error" role="alert">{error}</p>}
          {dialogStatus && (
            <p className="opportunity-dialog__status" role="status" aria-live="polite">
              {dialogStatus}
            </p>
          )}

          <div className="opportunity-dialog__application">
            <h3>Application preview</h3>
            <p>
              {applicationPreviewed
                ? 'This opportunity is already marked in your application preview.'
                : 'Mark this opportunity in the Applications preview. No application is submitted.'}
            </p>
            <button
              type="button"
              className="opportunity-dialog__button opportunity-dialog__button--primary"
              aria-label={`Preview application for ${opportunity.title}`}
              disabled={busy || applicationPreviewed}
              onClick={handleApplicationPreview}
            >
              {applicationPreviewed ? 'Already marked in preview' : 'Mark application in preview'}
            </button>
          </div>

          <form className="opportunity-dialog__referral" onSubmit={handleReferralPreview}>
            <h3>Referral preview</h3>
            <label htmlFor={`referral-note-${opportunity.id}`}>
              Note for a fictional referral preview
            </label>
            <textarea
              id={`referral-note-${opportunity.id}`}
              value={referralMessage}
              maxLength={500}
              rows={3}
              onChange={event => setReferralMessage(event.target.value)}
              placeholder="What would you like to ask about this opportunity?"
            />
            <button
              type="submit"
              className="opportunity-dialog__button"
              disabled={busy || !referralMessage.trim()}
            >
              Preview referral note
            </button>
          </form>
        </div>
      </section>
    </div>
  );
}
