import { useEffect, useId, useRef } from 'react';
import { Briefcase, GraduationCap, MapPin, Users, X } from 'lucide-react';

export default function ConnectionProfileDialog({
  person,
  mode = 'profile',
  error = '',
  isBusy = false,
  onClose,
  onConfirm,
}) {
  const dialogRef = useRef(null);
  const titleId = useId();
  const descriptionId = useId();
  const isConfirmation = mode === 'remove-confirmation';

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!person || !dialog) return undefined;
    if (!dialog.open) dialog.showModal();

    return () => {
      if (dialog.open) dialog.close();
    };
  }, [person]);

  if (!person) return null;

  return (
    <dialog
      ref={dialogRef}
      className="connections-dialog"
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      onCancel={onClose}
      onKeyDown={event => {
        if (event.key === 'Escape') {
          event.preventDefault();
          onClose?.();
        }
      }}
      onClose={onClose}
    >
      <header className="connections-dialog__header">
        <div>
          <p className="connections-dialog__eyebrow">
            {isConfirmation ? 'Local preview action' : 'Fictional profile'}
          </p>
          <h2 id={titleId}>
            {isConfirmation ? `Remove ${person.name}?` : person.name}
          </h2>
        </div>
        <button
          type="button"
          className="connections-dialog__close"
          aria-label="Close dialog"
          onClick={() => dialogRef.current?.close()}
        >
          <X aria-hidden="true" />
        </button>
      </header>

      {isConfirmation ? (
        <div className="connections-dialog__body">
          <p id={descriptionId}>
            This only removes {person.name} from this in-memory preview. No real account or
            connection will be changed, and this action is not saved after reload.
          </p>
          {error && <p className="connections-dialog__error" role="alert">{error}</p>}
        </div>
      ) : (
        <div className="connections-dialog__body">
          <p id={descriptionId} className="connections-dialog__role">{person.role}</p>
          {person.profileDetails && <p>{person.profileDetails}</p>}
          <dl className="connections-dialog__facts">
            <div>
              <dt><Briefcase aria-hidden="true" /> Organization</dt>
              <dd>{person.organization}</dd>
            </div>
            <div>
              <dt><GraduationCap aria-hidden="true" /> Institution / cohort</dt>
              <dd>
                {[person.institution, person.cohort ? `Class of ${person.cohort}` : '']
                  .filter(Boolean)
                  .join(' · ') || 'Not provided'}
              </dd>
            </div>
            <div>
              <dt><MapPin aria-hidden="true" /> Location</dt>
              <dd>{person.location || 'Not provided'}</dd>
            </div>
            <div>
              <dt><Users aria-hidden="true" /> Mutual connections</dt>
              <dd>{person.mutualConnections}</dd>
            </div>
          </dl>
          {(person.isMentor || person.isFaculty) && (
            <p className="connections-dialog__labels">
              {[
                person.isMentor ? 'Mentor' : '',
                person.isFaculty ? 'Faculty & staff' : '',
              ].filter(Boolean).join(' · ')}
            </p>
          )}
          {person.tags.length > 0 && (
            <div className="connections-dialog__interests">
              <h3>Interests and expertise</h3>
              <ul>
                {person.tags.map(tag => <li key={tag}>{tag}</li>)}
              </ul>
            </div>
          )}
        </div>
      )}

      <footer className="connections-dialog__footer">
        {isConfirmation ? (
          <>
            <button
              type="button"
              className="connections-dialog__button"
              disabled={isBusy}
              onClick={() => dialogRef.current?.close()}
            >
              Keep connection
            </button>
            <button
              type="button"
              className="connections-dialog__button connections-dialog__button--danger"
              disabled={isBusy}
              onClick={async () => {
                const succeeded = await onConfirm?.();
                if (succeeded !== false) dialogRef.current?.close();
              }}
            >
              {isBusy ? 'Removing…' : 'Remove in preview'}
            </button>
          </>
        ) : (
          <button
            type="button"
            className="connections-dialog__button connections-dialog__button--primary"
            onClick={() => dialogRef.current?.close()}
          >
            Close
          </button>
        )}
      </footer>
    </dialog>
  );
}
