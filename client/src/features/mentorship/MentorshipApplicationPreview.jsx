import { useEffect, useRef, useState } from 'react';
import { Handshake } from 'lucide-react';
import {
  createMentorshipApplicationPreview,
  EMPTY_MENTORSHIP_APPLICATION,
  MENTORSHIP_APPLICATION_FIELD_LIMITS,
  MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE,
  MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH,
  validateMentorshipApplication,
} from './mentorshipModel.js';
import './MentorshipApplicationPreview.css';

const textFieldDefinitions = {
  fullName: {
    label: 'Full name',
    help: 'Enter the name you would like displayed.',
    limit: MENTORSHIP_APPLICATION_FIELD_LIMITS.fullName,
  },
  professionalRole: {
    label: 'Current professional role',
    help: 'Enter your current role.',
    limit: MENTORSHIP_APPLICATION_FIELD_LIMITS.professionalRole,
  },
  organization: {
    label: 'Company or organisation',
    help: 'Optional.',
    limit: MENTORSHIP_APPLICATION_FIELD_LIMITS.organization,
    required: false,
  },
  areaOfExpertise: {
    label: 'Area of expertise',
    help: 'Name a professional area you can mentor in.',
    limit: MENTORSHIP_APPLICATION_FIELD_LIMITS.areaOfExpertise,
  },
};

const applicationFieldOrder = [
  'fullName',
  'professionalRole',
  'organization',
  'areaOfExpertise',
  'yearsExperience',
  'mentoringTopics',
  'motivation',
];

export default function MentorshipApplicationPreview() {
  const triggerRef = useRef(null);
  const dialogRef = useRef(null);
  const fullNameRef = useRef(null);
  const backToEditRef = useRef(null);
  const fieldRefs = useRef({});
  const dialogWasOpenRef = useRef(false);
  const [isOpen, setIsOpen] = useState(false);
  const [application, setApplication] = useState(() => ({ ...EMPTY_MENTORSHIP_APPLICATION }));
  const [fieldErrors, setFieldErrors] = useState({});
  const [applicationPreview, setApplicationPreview] = useState(null);

  useEffect(() => {
    const dialog = dialogRef.current;

    if (isOpen) {
      if (!dialog) return;
      if (!dialog.open) dialog.showModal();

      dialogWasOpenRef.current = true;
      if (applicationPreview) {
        backToEditRef.current?.focus();
      } else {
        fullNameRef.current?.focus();
      }
      return;
    }

    if (dialogWasOpenRef.current) {
      if (dialog?.open) dialog.close();
      dialogWasOpenRef.current = false;
      triggerRef.current?.focus();
    }
  }, [isOpen, applicationPreview]);

  const openApplication = () => {
    setApplication({ ...EMPTY_MENTORSHIP_APPLICATION });
    setFieldErrors({});
    setApplicationPreview(null);
    setIsOpen(true);
  };

  const closeApplication = () => {
    setIsOpen(false);
    setApplication({ ...EMPTY_MENTORSHIP_APPLICATION });
    setFieldErrors({});
    setApplicationPreview(null);
  };

  const handleDialogCancel = event => {
    event.preventDefault();
    closeApplication();
  };

  const handleDialogKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeApplication();
    }
  };

  const handleFieldChange = event => {
    const { name, value } = event.target;
    const updatedApplication = { ...application, [name]: value };
    setApplication(updatedApplication);

    if (fieldErrors[name]) {
      const currentErrors = validateMentorshipApplication(updatedApplication);
      setFieldErrors(errors => {
        if (currentErrors[name]) {
          return { ...errors, [name]: currentErrors[name] };
        }

        const remainingErrors = { ...errors };
        delete remainingErrors[name];
        return remainingErrors;
      });
    }
  };

  const handleSubmit = event => {
    event.preventDefault();
    const errors = validateMentorshipApplication(application);
    setFieldErrors(errors);

    const firstInvalidField = applicationFieldOrder.find(field => errors[field]);
    if (firstInvalidField) {
      fieldRefs.current[firstInvalidField]?.focus();
      return;
    }

    setApplicationPreview(createMentorshipApplicationPreview(application));
  };

  const renderTextField = field => {
    const definition = textFieldDefinitions[field];
    const fieldId = `mentor-application-${field}`;
    const errorId = `${fieldId}-error`;
    const helpId = `${fieldId}-help`;
    const countId = `${fieldId}-count`;
    const error = fieldErrors[field];
    const required = definition.required !== false;
    const describedBy = [
      helpId,
      countId,
      error ? errorId : '',
    ].filter(Boolean).join(' ');

    return (
      <div className="mentorship-application-field" key={field}>
        <label htmlFor={fieldId}>
          {definition.label}
          <span className={required ? 'mentorship-application-field__required' : ''}>
            {required ? 'Required' : 'Optional'}
          </span>
        </label>
        <input
          ref={element => {
            fieldRefs.current[field] = element;
            if (field === 'fullName') fullNameRef.current = element;
          }}
          id={fieldId}
          name={field}
          type="text"
          required={required}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          maxLength={definition.limit}
          value={application[field]}
          onChange={handleFieldChange}
        />
        <div className="mentorship-application-field__meta">
          <span id={helpId}>{definition.help}</span>
          <span id={countId}>{application[field].length} / {definition.limit}</span>
        </div>
        {error && (
          <p id={errorId} className="mentorship-application-field__error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  };

  const renderTextarea = (field, label, help, required, limit, rows) => {
    const fieldId = `mentor-application-${field}`;
    const errorId = `${fieldId}-error`;
    const helpId = `${fieldId}-help`;
    const countId = `${fieldId}-count`;
    const error = fieldErrors[field];
    const describedBy = [
      helpId,
      countId,
      error ? errorId : '',
    ].filter(Boolean).join(' ');

    return (
      <div className={`mentorship-application-field mentorship-application-field--wide mentorship-application-field--${field}`}>
        <label htmlFor={fieldId}>
          {label}
          <span className="mentorship-application-field__required">Required</span>
        </label>
        <textarea
          ref={element => {
            fieldRefs.current[field] = element;
          }}
          id={fieldId}
          name={field}
          required={required}
          aria-required={required}
          aria-invalid={Boolean(error)}
          aria-describedby={describedBy}
          maxLength={limit}
          rows={rows}
          value={application[field]}
          onChange={handleFieldChange}
        />
        <div className="mentorship-application-field__meta">
          <span id={helpId}>{help}</span>
          <span
            id={countId}
            aria-live={field === 'motivation' ? 'polite' : undefined}
            aria-atomic={field === 'motivation' ? 'true' : undefined}
          >
            {application[field].length} / {limit}
          </span>
        </div>
        {error && (
          <p id={errorId} className="mentorship-application-field__error" role="alert">
            {error}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="mentorship-application-preview">
      <button
        ref={triggerRef}
        type="button"
        className="mentorship-application-preview__trigger"
        aria-haspopup="dialog"
        aria-expanded={isOpen}
        aria-controls="mentorship-application-dialog"
        onClick={openApplication}
      >
        <Handshake aria-hidden="true" focusable="false" />
        Apply to Become a Mentor
      </button>

      <dialog
        ref={dialogRef}
        id="mentorship-application-dialog"
        className="mentorship-application-dialog"
        aria-labelledby="mentorship-application-dialog-title"
        aria-describedby="mentorship-application-dialog-description"
        aria-modal="true"
        onCancel={handleDialogCancel}
        onKeyDown={handleDialogKeyDown}
      >
        <div className="mentorship-application-dialog__content">
          <header className="mentorship-application-dialog__header">
            <p className="mentorship-page__eyebrow">Fictional preview</p>
            <h2 id="mentorship-application-dialog-title">
              {applicationPreview ? 'Review your application' : 'Apply to become a mentor'}
            </h2>
            <p id="mentorship-application-dialog-description">
              This is a local preview only. Nothing will be submitted or stored.
            </p>
          </header>

          {applicationPreview ? (
            <section
              className="mentorship-application-review"
              aria-labelledby="mentorship-application-review-title"
            >
              <h3 id="mentorship-application-review-title">Application details</h3>
              <p className="mentorship-application-review__notice" role="status">
                {applicationPreview.notice}
              </p>
              <dl className="mentorship-application-review__details">
                <div>
                  <dt>Full name</dt>
                  <dd>{applicationPreview.fullName}</dd>
                </div>
                <div>
                  <dt>Current professional role</dt>
                  <dd>{applicationPreview.professionalRole}</dd>
                </div>
                <div>
                  <dt>Company or organisation</dt>
                  <dd>{applicationPreview.organization.trim() || 'Not provided'}</dd>
                </div>
                <div>
                  <dt>Area of expertise</dt>
                  <dd>{applicationPreview.areaOfExpertise}</dd>
                </div>
                <div>
                  <dt>Years of professional experience</dt>
                  <dd>{applicationPreview.yearsExperience} years</dd>
                </div>
                <div>
                  <dt>Mentoring topics or skills</dt>
                  <dd className="mentorship-application-review__text">
                    {applicationPreview.mentoringTopics}
                  </dd>
                </div>
                <div>
                  <dt>Motivation statement</dt>
                  <dd className="mentorship-application-review__text">
                    {applicationPreview.motivation}
                  </dd>
                </div>
              </dl>
              <div className="mentorship-application-dialog__actions">
                <button
                  ref={backToEditRef}
                  type="button"
                  className="mentorship-application-dialog__secondary"
                  onClick={() => setApplicationPreview(null)}
                >
                  Back to edit
                </button>
                <button
                  type="button"
                  className="mentorship-application-dialog__primary"
                  onClick={closeApplication}
                >
                  Close preview
                </button>
              </div>
            </section>
          ) : (
            <form
              className="mentorship-application-form"
              noValidate
              onSubmit={handleSubmit}
            >
              <div className="mentorship-application-form__grid">
                {renderTextField('fullName')}
                {renderTextField('professionalRole')}
                {renderTextField('organization')}
                {renderTextField('areaOfExpertise')}

                <div className="mentorship-application-field">
                  <label htmlFor="mentor-application-yearsExperience">
                    Years of professional experience
                    <span className="mentorship-application-field__required">Required</span>
                  </label>
                  <input
                    ref={element => {
                      fieldRefs.current.yearsExperience = element;
                    }}
                    id="mentor-application-yearsExperience"
                    name="yearsExperience"
                    type="number"
                    min="0"
                    max={MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE}
                    step="any"
                    required
                    aria-required="true"
                    aria-invalid={Boolean(fieldErrors.yearsExperience)}
                    aria-describedby={[
                      'mentor-application-yearsExperience-help',
                      fieldErrors.yearsExperience ? 'mentor-application-yearsExperience-error' : '',
                    ].filter(Boolean).join(' ')}
                    value={application.yearsExperience}
                    onChange={handleFieldChange}
                  />
                  <div className="mentorship-application-field__meta">
                    <span id="mentor-application-yearsExperience-help">
                      Enter a number from 0 to {MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE}.
                    </span>
                  </div>
                  {fieldErrors.yearsExperience && (
                    <p
                      id="mentor-application-yearsExperience-error"
                      className="mentorship-application-field__error"
                      role="alert"
                    >
                      {fieldErrors.yearsExperience}
                    </p>
                  )}
                </div>

                {renderTextarea(
                  'mentoringTopics',
                  'Mentoring topics or skills you can support',
                  'Describe the topics you can help others with.',
                  true,
                  MENTORSHIP_APPLICATION_FIELD_LIMITS.mentoringTopics,
                  4,
                )}
                {renderTextarea(
                  'motivation',
                  'Why do you want to become a mentor?',
                  `Use ${MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH}–${MENTORSHIP_APPLICATION_FIELD_LIMITS.motivation} characters; at least ${MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH} must be non-space.`,
                  true,
                  MENTORSHIP_APPLICATION_FIELD_LIMITS.motivation,
                  5,
                )}
              </div>
              <div className="mentorship-application-dialog__actions">
                <button
                  type="button"
                  className="mentorship-application-dialog__secondary"
                  onClick={closeApplication}
                >
                  Cancel
                </button>
                <button type="submit" className="mentorship-application-dialog__primary">
                  Continue to preview
                </button>
              </div>
            </form>
          )}
        </div>
      </dialog>
    </div>
  );
}
