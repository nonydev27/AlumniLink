import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  Briefcase,
  Building2,
  CalendarDays,
  Code2,
  ExternalLink,
  GraduationCap,
  MapPin,
  Pencil,
  Share2,
  Sparkles,
  Target,
  UserRound,
} from 'lucide-react';
import { profileService as defaultProfileService } from '../features/profile/profileService.js';
import './ProfilePage.css';

const profilePreview = {
  name: 'Alex Morgan',
  headline: 'Computer Science Student · KNUST',
  location: 'Kumasi, Ghana',
  institution: 'Kwame Nkrumah University of Science and Technology',
  cohort: 'Class of 2027',
  about: 'I am a computer science student interested in building reliable software and accessible digital tools. I enjoy learning through collaborative projects, exploring cloud technologies, and contributing to products that solve practical problems in my community.',
  education: {
    degree: 'Bachelor of Science, Computer Science',
    dates: '2023 — 2027 · Expected graduation 2027',
    details: 'Coursework: Software Engineering, Data Structures, Computer Networks, Database Systems',
  },
  experience: {
    title: 'Student Research Assistant',
    organization: 'KNUST Computing Lab · Sample experience',
    dates: '2025 — Present',
    description: 'Supporting a fictional student research project exploring dependable services for low-bandwidth environments.',
  },
  skills: [
    'JavaScript',
    'React',
    'Python',
    'SQL',
    'Cloud fundamentals',
    'Technical writing',
  ],
  projects: [
    {
      name: 'Campus Connect',
      type: 'Student project · Preview',
      description: 'A sample concept for helping students discover campus events and coordinate study groups.',
      skills: ['React', 'Accessibility'],
    },
    {
      name: 'Low-bandwidth Service Notes',
      type: 'Research project · Preview',
      description: 'A fictional research summary on designing resilient interfaces for inconsistent network access.',
      skills: ['Research', 'Distributed systems'],
    },
  ],
  preferences: {
    roles: ['Graduate Software Engineer', 'Frontend Developer', 'Cloud Associate'],
    industries: ['Software', 'Education technology', 'Cloud platforms'],
    topics: ['Career preparation', 'System design', 'Portfolio feedback'],
  },
};

function splitList(value) {
  return value
    .split(',')
    .map(item => item.trim())
    .filter(Boolean);
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map(part => part[0] ?? '')
    .join('')
    .toUpperCase();
}

function ProfileSectionHeading({ icon: Icon, title, id }) {
  return (
    <div className="profile-page__section-heading">
      <span className="profile-page__section-icon" aria-hidden="true">
        <Icon />
      </span>
      <h2 id={id}>{title}</h2>
    </div>
  );
}

export default function ProfilePage({ service = defaultProfileService } = {}) {
  const isBackendConfigured = Boolean(service?.isBackendConfigured?.());
  const [profile, setProfile] = useState(profilePreview);
  const [draft, setDraft] = useState(null);
  const [feedback, setFeedback] = useState('');
  const [isSaving, setIsSaving] = useState(false);
  const dialogRef = useRef(null);
  const editButtonRef = useRef(null);
  const isMountedRef = useRef(true);
  const saveControllerRef = useRef(null);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
      saveControllerRef.current?.abort();
    };
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    service
      .getProfile({ signal: controller.signal })
      .then(result => {
        if (!active || controller.signal.aborted || !result?.profile) return;
        setProfile(current => ({ ...current, ...result.profile }));
      })
      .catch(error => {
        if (!active || controller.signal.aborted || error?.name === 'AbortError') return;
        setFeedback(
          typeof error?.message === 'string' && error.message.trim()
            ? error.message
            : 'Unable to load profile.',
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [service]);

  const openEditDialog = () => {
    setDraft({
      name: profile.name,
      headline: profile.headline,
      location: profile.location,
      institution: profile.institution,
      about: profile.about,
      degree: profile.education.degree,
      experienceTitle: profile.experience.title,
      experienceOrganization: profile.experience.organization,
      experienceDescription: profile.experience.description,
      projectName: profile.projects[0].name,
      projectDescription: profile.projects[0].description,
      skills: profile.skills.join(', '),
      roles: profile.preferences.roles.join(', '),
      industries: profile.preferences.industries.join(', '),
      topics: profile.preferences.topics.join(', '),
    });
    setFeedback('');

    if (!dialogRef.current?.open) {
      dialogRef.current?.showModal();
    }
  };

  const updateDraft = event => {
    const { name, value } = event.target;
    setDraft(current => ({ ...current, [name]: value }));
  };

  const closeEditDialog = () => {
    if (dialogRef.current?.open) {
      dialogRef.current.close();
    }
  };

  const handleDialogKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeEditDialog();
    }
  };

  const saveProfile = async event => {
    event.preventDefault();
    if (isSaving) return;

    const controller = new AbortController();
    saveControllerRef.current = controller;
    setIsSaving(true);
    const nextProfile = {
      ...profile,
      name: draft.name.trim(),
      headline: draft.headline.trim(),
      location: draft.location.trim(),
      institution: draft.institution.trim(),
      about: draft.about.trim(),
      education: { ...profile.education, degree: draft.degree.trim() },
      experience: {
        ...profile.experience,
        title: draft.experienceTitle.trim(),
        organization: draft.experienceOrganization.trim(),
        description: draft.experienceDescription.trim(),
      },
      skills: splitList(draft.skills),
      projects: profile.projects.map((project, index) => (
        index === 0
          ? {
            ...project,
            name: draft.projectName.trim(),
            description: draft.projectDescription.trim(),
          }
          : project
      )),
      preferences: {
        roles: splitList(draft.roles),
        industries: splitList(draft.industries),
        topics: splitList(draft.topics),
      },
    };

    try {
      const result = await service.updateProfile(nextProfile, { signal: controller.signal });
      if (!isMountedRef.current || controller.signal.aborted) return;

      setProfile(result?.profile ? { ...nextProfile, ...result.profile } : nextProfile);
      dialogRef.current?.close();
      setFeedback(
        result?.previewOnly === false
          ? 'Profile updated.'
          : 'Profile preview updated in this browser. Changes are not saved to a real account or backend.',
      );
    } catch (error) {
      if (!isMountedRef.current || controller.signal.aborted || error?.name === 'AbortError') return;
      dialogRef.current?.close();
      setFeedback(
        typeof error?.message === 'string' && error.message.trim()
          ? error.message
          : 'Unable to save profile changes.',
      );
    } finally {
      if (saveControllerRef.current === controller) {
        saveControllerRef.current = null;
      }
      if (isMountedRef.current) {
        setIsSaving(false);
      }
    }
  };

  return (
    <main className="profile-page">
      <header className="profile-page__page-heading">
        <div>
          <p className="profile-page__eyebrow">Personal portfolio</p>
          <h1>My Profile</h1>
          <p className="profile-page__intro">
            A snapshot of your academic journey, work and goals.
          </p>
        </div>
      </header>

      <aside
        className="profile-page__preview-notice"
        aria-label={isBackendConfigured ? 'Backend profile notice' : 'Fictional preview notice'}
      >
        <span className="profile-page__notice-icon" aria-hidden="true"><Sparkles /></span>
        <p>
          {isBackendConfigured ? (
            <>
              <strong>API configured.</strong> Profile edits are sent to the configured backend.
              Verification, analytics, endorsements, sharing, and privacy controls are not available yet.
            </>
          ) : (
            <>
              <strong>Fictional sample data.</strong> This portfolio is a local preview.
              Edits are saved in this browser only and are not sent to a real account or backend.
            </>
          )}
        </p>
      </aside>

      {feedback && (
        <p className="profile-page__feedback" role="status" aria-live="polite">
          {feedback}
        </p>
      )}

      <article className="profile-page__hero" aria-labelledby="profile-name">
        <div className="profile-page__cover" aria-hidden="true">
          <div className="profile-page__cover-mark"><GraduationCap /></div>
        </div>
        <div className="profile-page__hero-body">
          <div className="profile-page__avatar" aria-hidden="true">
            {getInitials(profile.name)}
          </div>
          <div className="profile-page__identity">
            <p className="profile-page__identity-label">Student portfolio preview</p>
            <h2 id="profile-name">{profile.name}</h2>
            <p className="profile-page__headline">{profile.headline}</p>
            <div className="profile-page__meta">
              <span><MapPin aria-hidden="true" />{profile.location}</span>
              <span><Building2 aria-hidden="true" />{profile.institution}</span>
              <span><GraduationCap aria-hidden="true" />{profile.cohort}</span>
            </div>
          </div>
          <div className="profile-page__hero-actions">
            <button
              ref={editButtonRef}
              className="profile-page__button profile-page__button--primary"
              type="button"
              onClick={openEditDialog}
            >
              <Pencil aria-hidden="true" />
              Edit Profile
            </button>
            <button
              className="profile-page__button profile-page__button--secondary"
              type="button"
              disabled
              aria-describedby="profile-share-note"
            >
              <Share2 aria-hidden="true" />
              Share Profile
            </button>
            <span id="profile-share-note" className="profile-page__action-note">
              {isBackendConfigured
                ? 'Sharing is not available in this frontend yet.'
                : 'Sharing is unavailable in this preview.'}
            </span>
          </div>
        </div>
      </article>

      <div className="profile-page__columns">
        <div className="profile-page__main-column">
          <section className="profile-page__card" aria-labelledby="profile-about-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={UserRound}
                title="About"
                id="profile-about-heading"
              />
            </div>
            <p className="profile-page__body-copy">{profile.about}</p>
          </section>

          <section className="profile-page__card" aria-labelledby="profile-education-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={GraduationCap}
                title="Education"
                id="profile-education-heading"
              />
              <span className="profile-page__sample-tag">Sample entry</span>
            </div>
            <div className="profile-page__timeline-item">
              <span className="profile-page__timeline-icon" aria-hidden="true">
                <GraduationCap />
              </span>
              <div>
                <h3>{profile.institution}</h3>
                <p className="profile-page__timeline-subtitle">{profile.education.degree}</p>
                <p className="profile-page__timeline-meta">
                  <CalendarDays aria-hidden="true" />
                  {profile.education.dates}
                </p>
                <p className="profile-page__body-copy">{profile.education.details}</p>
              </div>
            </div>
          </section>

          <section className="profile-page__card" aria-labelledby="profile-experience-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={Briefcase}
                title="Experience"
                id="profile-experience-heading"
              />
              <span className="profile-page__sample-tag">Sample entry</span>
            </div>
            <div className="profile-page__timeline-item">
              <span className="profile-page__timeline-icon" aria-hidden="true">
                <Briefcase />
              </span>
              <div>
                <h3>{profile.experience.title}</h3>
                <p className="profile-page__timeline-subtitle">{profile.experience.organization}</p>
                <p className="profile-page__timeline-meta">
                  <CalendarDays aria-hidden="true" />
                  {profile.experience.dates}
                </p>
                <p className="profile-page__body-copy">{profile.experience.description}</p>
              </div>
            </div>
          </section>

          <section className="profile-page__card" aria-labelledby="profile-projects-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={Code2}
                title="Projects & Publications"
                id="profile-projects-heading"
              />
            </div>
            <div className="profile-page__project-list">
              {profile.projects.map(project => (
                <article className="profile-page__project" key={project.name}>
                  <div className="profile-page__project-icon" aria-hidden="true">
                    <BookOpen />
                  </div>
                  <div className="profile-page__project-content">
                    <div className="profile-page__project-heading">
                      <h3>{project.name}</h3>
                      <span className="profile-page__sample-tag">{project.type}</span>
                    </div>
                    <p className="profile-page__body-copy">{project.description}</p>
                    <ul className="profile-page__tag-list" aria-label={`${project.name} topics`}>
                      {project.skills.map(skill => <li key={skill}>{skill}</li>)}
                    </ul>
                  </div>
                </article>
              ))}
            </div>
          </section>

          <section className="profile-page__card" aria-labelledby="profile-career-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={Target}
                title="Career Preferences"
                id="profile-career-heading"
              />
            </div>
            <div className="profile-page__preference-grid">
              <div>
                <h3>Desired roles</h3>
                <ul className="profile-page__plain-list">
                  {profile.preferences.roles.map(role => <li key={role}>{role}</li>)}
                </ul>
              </div>
              <div>
                <h3>Target industries</h3>
                <ul className="profile-page__plain-list">
                  {profile.preferences.industries.map(industry => <li key={industry}>{industry}</li>)}
                </ul>
              </div>
              <div>
                <h3>Mentorship topics</h3>
                <ul className="profile-page__plain-list">
                  {profile.preferences.topics.map(topic => <li key={topic}>{topic}</li>)}
                </ul>
              </div>
            </div>
          </section>
        </div>

        <aside className="profile-page__side-column" aria-label="Profile information">
          <section className="profile-page__card" aria-labelledby="profile-skills-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={Sparkles}
                title="Skills & Interests"
                id="profile-skills-heading"
              />
            </div>
            <p className="profile-page__side-copy">
              Example skills shown for this fictional portfolio preview.
            </p>
            <ul className="profile-page__skill-list">
              {profile.skills.map(skill => <li key={skill}>{skill}</li>)}
            </ul>
          </section>

          <section className="profile-page__card" aria-labelledby="profile-snapshot-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={Building2}
                title="Profile Snapshot"
                id="profile-snapshot-heading"
              />
            </div>
            <dl className="profile-page__snapshot-list">
              <div>
                <dt>Institution</dt>
                <dd>{profile.institution}</dd>
              </div>
              <div>
                <dt>Study area</dt>
                <dd>Computer Science</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{profile.location}</dd>
              </div>
            </dl>
          </section>

          <section className="profile-page__card profile-page__limitations" aria-labelledby="profile-limitations-heading">
            <div className="profile-page__card-heading">
              <ProfileSectionHeading
                icon={ExternalLink}
                title="Preview limitations"
                id="profile-limitations-heading"
              />
            </div>
            <p className="profile-page__side-copy">
              This demo does not connect to a real account or profile service.
            </p>
            <ul className="profile-page__limitations-list">
              <li>Verification is not available.</li>
              <li>Analytics and endorsements are not shown.</li>
              <li>Sharing and privacy controls are unavailable.</li>
            </ul>
          </section>
        </aside>
      </div>

      <dialog
        className="profile-page__dialog"
        ref={dialogRef}
        aria-labelledby="profile-edit-heading"
        aria-describedby="profile-edit-description"
        onCancel={event => {
          event.preventDefault();
          closeEditDialog();
        }}
        onClose={() => {
          setDraft(null);
          editButtonRef.current?.focus();
        }}
        onKeyDown={handleDialogKeyDown}
      >
        {draft && (
          <form className="profile-page__edit-form" onSubmit={saveProfile}>
            <div className="profile-page__dialog-heading">
              <div>
                <p className="profile-page__eyebrow">Local preview</p>
                <h2 id="profile-edit-heading">Edit Profile</h2>
              </div>
              <button
                className="profile-page__dialog-close"
                type="button"
                aria-label="Close edit profile dialog"
                onClick={closeEditDialog}
              >
                ×
              </button>
            </div>
            <p id="profile-edit-description" className="profile-page__dialog-description">
              {isBackendConfigured
                ? 'Changes will be submitted to the configured backend profile service.'
                : 'Changes are saved in this browser preview only and are not sent to a real account or server.'}
            </p>

            <div className="profile-page__form-grid">
              <label>
                Full name
                <input name="name" value={draft.name} onChange={updateDraft} required maxLength={60} autoFocus />
              </label>
              <label>
                Professional identity
                <input name="headline" value={draft.headline} onChange={updateDraft} required maxLength={100} />
              </label>
              <label>
                Location
                <input name="location" value={draft.location} onChange={updateDraft} required maxLength={80} />
              </label>
              <label>
                Institution
                <input name="institution" value={draft.institution} onChange={updateDraft} required maxLength={120} />
              </label>
              <label className="profile-page__form-field--wide">
                About
                <textarea name="about" value={draft.about} onChange={updateDraft} rows="4" required maxLength={500} />
              </label>
              <label>
                Education
                <input name="degree" value={draft.degree} onChange={updateDraft} required maxLength={120} />
              </label>
              <label>
                Experience title
                <input name="experienceTitle" value={draft.experienceTitle} onChange={updateDraft} required maxLength={100} />
              </label>
              <label>
                Experience organization
                <input name="experienceOrganization" value={draft.experienceOrganization} onChange={updateDraft} required maxLength={120} />
              </label>
              <label className="profile-page__form-field--wide">
                Experience description
                <textarea name="experienceDescription" value={draft.experienceDescription} onChange={updateDraft} rows="3" required maxLength={400} />
              </label>
              <label>
                Featured project
                <input name="projectName" value={draft.projectName} onChange={updateDraft} required maxLength={100} />
              </label>
              <label className="profile-page__form-field--wide">
                Project description
                <textarea name="projectDescription" value={draft.projectDescription} onChange={updateDraft} rows="3" required maxLength={400} />
              </label>
              <label className="profile-page__form-field--wide">
                Skills (comma-separated)
                <textarea name="skills" value={draft.skills} onChange={updateDraft} rows="2" maxLength={400} />
              </label>
              <label className="profile-page__form-field--wide">
                Desired roles (comma-separated)
                <textarea name="roles" value={draft.roles} onChange={updateDraft} rows="2" maxLength={300} />
              </label>
              <label>
                Target industries (comma-separated)
                <textarea name="industries" value={draft.industries} onChange={updateDraft} rows="2" maxLength={300} />
              </label>
              <label>
                Mentorship topics (comma-separated)
                <textarea name="topics" value={draft.topics} onChange={updateDraft} rows="2" maxLength={300} />
              </label>
            </div>

            <div className="profile-page__dialog-actions">
              <button
                className="profile-page__button profile-page__button--secondary"
                type="button"
                disabled={isSaving}
                onClick={closeEditDialog}
              >
                Cancel
              </button>
              <button
                className="profile-page__button profile-page__button--primary"
                type="submit"
                disabled={isSaving}
                aria-busy={isSaving}
              >
                {isSaving ? 'Saving…' : 'Save preview changes'}
              </button>
            </div>
          </form>
        )}
      </dialog>
    </main>
  );
}
