import { useEffect, useRef, useState } from 'react';
import {
  AtSign,
  Bell,
  BookOpen,
  Building2,
  ChevronRight,
  CircleHelp,
  Eye,
  GraduationCap,
  LockKeyhole,
  Mail,
  Palette,
  Shield,
  Trash2,
  UserRound,
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { settingsService as defaultSettingsService } from '../features/settings/settingsService.js';
import './SettingsPage.css';

const settingsSections = [
  { id: 'account', label: 'Account', icon: UserRound },
  { id: 'personal-info', label: 'Personal info', icon: Building2 },
  { id: 'privacy', label: 'Privacy', icon: Eye },
  { id: 'security', label: 'Security', icon: Shield },
  { id: 'notifications', label: 'Notifications', icon: Bell },
  { id: 'appearance', label: 'Appearance', icon: Palette },
  { id: 'help', label: 'Help', icon: CircleHelp },
];

const initialSettings = {
  appearance: 'light',
  notifications: {
    connectionsInApp: true,
    connectionsEmail: false,
    mentorshipInApp: true,
    mentorshipEmail: false,
    messagesInApp: true,
    messagesEmail: false,
    opportunitiesInApp: true,
    opportunitiesEmail: false,
  },
};

const notificationCategories = [
  { id: 'connections', label: 'Connection requests and updates' },
  { id: 'mentorship', label: 'Mentorship updates' },
  { id: 'messages', label: 'Direct messages' },
  { id: 'opportunities', label: 'Career opportunities' },
];

function cloneSettings(settings) {
  return {
    ...settings,
    notifications: { ...settings.notifications },
  };
}

function normalizeSettings(settings) {
  if (!settings || typeof settings !== 'object') {
    return cloneSettings(initialSettings);
  }
  return {
    ...cloneSettings(initialSettings),
    ...settings,
    notifications: {
      ...initialSettings.notifications,
      ...(settings.notifications || {}),
    },
  };
}

function areSettingsEqual(left, right) {
  if (!left || !right) return false;
  if (left.appearance !== right.appearance) return false;
  return Object.keys(initialSettings.notifications).every(
    key => Boolean(left.notifications?.[key]) === Boolean(right.notifications?.[key]),
  );
}

function UnavailableAction({ label, explanation }) {
  return (
    <div className="settings-page__unavailable-action">
      <button type="button" disabled>{label}</button>
      <p>{explanation}</p>
    </div>
  );
}

function AccountSection() {
  return (
    <>
      <div className="settings-page__account-grid">
        <article className="settings-page__account-card">
          <div className="settings-page__account-card-heading">
            <Mail aria-hidden="true" />
            <h3>Institutional email</h3>
          </div>
          <p className="settings-page__unavailable-value">No account email is connected.</p>
          <UnavailableAction
            label="Change email"
            explanation="Email changes require an authenticated account and institution email verification."
          />
        </article>

        <article className="settings-page__account-card">
          <div className="settings-page__account-card-heading">
            <AtSign aria-hidden="true" />
            <h3>Profile handle</h3>
          </div>
          <p className="settings-page__unavailable-value">No account handle is connected.</p>
          <UnavailableAction
            label="Edit handle"
            explanation="A handle can only be updated by a connected profile service."
          />
        </article>

        <article className="settings-page__account-card">
          <div className="settings-page__account-card-heading">
            <GraduationCap aria-hidden="true" />
            <h3>Student status</h3>
          </div>
          <p className="settings-page__unavailable-value">Student status is not available in this preview.</p>
          <UnavailableAction
            label="Request status change"
            explanation="Status changes require institution verification and a backend workflow."
          />
        </article>

        <article className="settings-page__account-card">
          <div className="settings-page__account-card-heading">
            <Shield aria-hidden="true" />
            <h3>Verification</h3>
          </div>
          <p className="settings-page__unavailable-value">No verification information is connected.</p>
          <p className="settings-page__helper">
            Verification claims are not shown in this fictional preview.
          </p>
        </article>
      </div>

      <section className="settings-page__danger-card" aria-labelledby="settings-deactivate-heading">
        <span className="settings-page__danger-icon" aria-hidden="true">
          <Trash2 />
        </span>
        <div>
          <h3 id="settings-deactivate-heading">Deactivate profile</h3>
          <p>
            Hiding a profile or deleting account data requires a secure account service.
            No deactivation or deletion is available here.
          </p>
        </div>
        <button type="button" disabled>Unavailable</button>
      </section>
    </>
  );
}

function PersonalInfoSection() {
  return (
    <section className="settings-page__notice-card">
      <div className="settings-page__notice-icon" aria-hidden="true">
        <UserRound />
      </div>
      <div>
        <h3>Personal information is not connected</h3>
        <p>
          This preview has no account profile data to edit here. You can view the separate
          fictional portfolio preview, but its edits are local to that page and are not
          shared with Settings.
        </p>
        <Link className="settings-page__text-link" to="/profile">
          Open Profile preview <ChevronRight aria-hidden="true" />
        </Link>
      </div>
    </section>
  );
}

function PrivacySection() {
  return (
    <div className="settings-page__unavailable-list">
      <UnavailableAction
        label="Directory visibility"
        explanation="Changing visibility requires a connected profile and directory service. No privacy change will be applied."
      />
      <UnavailableAction
        label="Mentorship requests"
        explanation="Request permissions cannot be changed without an account service."
      />
      <UnavailableAction
        label="Public profile details"
        explanation="Public-field controls are unavailable because no profile privacy settings are connected."
      />
    </div>
  );
}

function SecuritySection() {
  return (
    <>
      <div className="settings-page__security-note">
        <LockKeyhole aria-hidden="true" />
        <p>
          Security controls are unavailable in this preview. No password, recovery,
          or authentication changes can be made here.
        </p>
      </div>
      <div className="settings-page__account-grid">
        <article className="settings-page__account-card">
          <div className="settings-page__account-card-heading">
            <LockKeyhole aria-hidden="true" />
            <h3>Password</h3>
          </div>
          <p className="settings-page__unavailable-value">Password management is unavailable.</p>
          <UnavailableAction
            label="Change password"
            explanation="Password changes require an authenticated security service."
          />
        </article>

        <article className="settings-page__account-card">
          <div className="settings-page__account-card-heading">
            <Shield aria-hidden="true" />
            <h3>Two-factor authentication</h3>
          </div>
          <p className="settings-page__unavailable-value">Authentication status is not connected.</p>
          <UnavailableAction
            label="Manage two-factor authentication"
            explanation="No 2FA status or setup workflow is available in this app preview."
          />
        </article>

        <article className="settings-page__account-card">
          <div className="settings-page__account-card-heading">
            <LockKeyhole aria-hidden="true" />
            <h3>Active sessions</h3>
          </div>
          <p className="settings-page__unavailable-value">Session information is unavailable.</p>
          <p className="settings-page__helper">
            No sessions are being monitored or managed by this page.
          </p>
        </article>
      </div>
    </>
  );
}

function NotificationsSection({ draft, onNotificationChange }) {
  return (
    <>
      <p className="settings-page__section-copy">
        These checkboxes are local preview preferences only. They do not filter app
        notifications, send email, or change delivery settings.
      </p>
      <div className="settings-page__notification-list">
        {notificationCategories.map(category => (
          <fieldset className="settings-page__notification-card" key={category.id}>
            <legend>{category.label}</legend>
            <div className="settings-page__notification-options">
              <label>
                <span>In-app preview preference</span>
                <input
                  type="checkbox"
                  aria-label={`${category.label} in-app preview preference`}
                  checked={draft.notifications[`${category.id}InApp`]}
                  onChange={event => onNotificationChange(
                    `${category.id}InApp`,
                    event.target.checked,
                  )}
                />
              </label>
              <label>
                <span>Email preview preference</span>
                <input
                  type="checkbox"
                  aria-label={`${category.label} email preview preference`}
                  checked={draft.notifications[`${category.id}Email`]}
                  onChange={event => onNotificationChange(
                    `${category.id}Email`,
                    event.target.checked,
                  )}
                />
              </label>
            </div>
          </fieldset>
        ))}
      </div>
    </>
  );
}

function AppearanceSection({ appearance, onAppearanceChange }) {
  return (
    <fieldset className="settings-page__appearance-options">
      <legend>Settings page appearance preview</legend>
      <p className="settings-page__section-copy">
        Preview a different surface style on this Settings page only. The rest of the app
        will not change.
      </p>
      <label className="settings-page__appearance-option">
        <input
          type="radio"
          name="settings-appearance"
          value="light"
          checked={appearance === 'light'}
          onChange={() => onAppearanceChange('light')}
        />
        <span className="settings-page__appearance-swatch settings-page__appearance-swatch--light" aria-hidden="true" />
        <span>
          <strong>Light</strong>
          <small>Default preview appearance</small>
        </span>
      </label>
      <label className="settings-page__appearance-option">
        <input
          type="radio"
          name="settings-appearance"
          value="dim"
          checked={appearance === 'dim'}
          onChange={() => onAppearanceChange('dim')}
        />
        <span className="settings-page__appearance-swatch settings-page__appearance-swatch--dim" aria-hidden="true" />
        <span>
          <strong>Dim</strong>
          <small>Local Settings page preview only</small>
        </span>
      </label>
    </fieldset>
  );
}

function HelpSection() {
  return (
    <div className="settings-page__help-list">
      <details>
        <summary>Are these account settings connected to a real account?</summary>
        <p>
          No. This page is a frontend preview and has no account or settings backend.
        </p>
      </details>
      <details>
        <summary>Do notification preferences change delivery?</summary>
        <p>
          No. The controls only update temporary values on this page. No notification or
          email is sent, and other pages are unaffected.
        </p>
      </details>
      <details>
        <summary>Will saved preview changes remain after I leave?</summary>
        <p>
          Yes, in this browser only. Save Changes stores preview preferences in local
          browser storage, not on a real account or backend. Clearing browser data resets them.
        </p>
      </details>
      <div className="settings-page__support-note">
        <BookOpen aria-hidden="true" />
        <p>Support contact details are not configured in this preview.</p>
      </div>
    </div>
  );
}

export default function SettingsPage({ service = defaultSettingsService } = {}) {
  const isBackendConfigured = Boolean(service?.isBackendConfigured?.());
  const [activeSection, setActiveSection] = useState('account');
  const [savedSettings, setSavedSettings] = useState(() => cloneSettings(initialSettings));
  const [draft, setDraft] = useState(() => cloneSettings(initialSettings));
  const [feedback, setFeedback] = useState('');
  const [isSaving, setIsSaving] = useState(false);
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
      .getSettings({ signal: controller.signal })
      .then(result => {
        if (!active || controller.signal.aborted || !result?.settings) return;
        const merged = normalizeSettings(result.settings);
        setSavedSettings(merged);
        setDraft(cloneSettings(merged));
      })
      .catch(error => {
        if (!active || controller.signal.aborted || error?.name === 'AbortError') return;
        setFeedback(
          typeof error?.message === 'string' && error.message.trim()
            ? error.message
            : 'Unable to load settings.',
        );
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [service]);
  const activeSectionInfo = settingsSections.find(section => section.id === activeSection);
  const hasUnsavedChanges = !areSettingsEqual(draft, savedSettings);
  const activeAppearanceClass = draft.appearance === 'dim'
    ? ' settings-page--dim'
    : '';

  const handleNotificationChange = (key, value) => {
    setDraft(current => ({
      ...current,
      notifications: { ...current.notifications, [key]: value },
    }));
    setFeedback('');
  };

  const handleAppearanceChange = appearance => {
    setDraft(current => ({ ...current, appearance }));
    setFeedback('Appearance preview applies only to this Settings page. Save or discard your choice.');
  };

  const saveChanges = async () => {
    if (isSaving) return;

    const controller = new AbortController();
    saveControllerRef.current = controller;
    const nextSettings = cloneSettings(draft);
    setIsSaving(true);
    setFeedback('');

    try {
      const result = await service.updateSettings(nextSettings, { signal: controller.signal });
      if (!isMountedRef.current || controller.signal.aborted) return;

      const saved = result?.settings ? normalizeSettings(result.settings) : nextSettings;
      setSavedSettings(saved);
      setDraft(cloneSettings(saved));
      setFeedback(
        result?.previewOnly === false
          ? 'Settings saved.'
          : 'Preview settings saved in this browser only. They are not sent to an account or backend and do not change real delivery.',
      );
    } catch (error) {
      if (!isMountedRef.current || controller.signal.aborted || error?.name === 'AbortError') return;
      setFeedback(
        typeof error?.message === 'string' && error.message.trim()
          ? error.message
          : 'Unable to save settings.',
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

  const discardChanges = () => {
    setDraft(cloneSettings(savedSettings));
    setFeedback('Unsaved changes discarded. The last saved preview settings have been restored.');
  };

  const renderActiveSection = () => {
    switch (activeSection) {
      case 'personal-info':
        return <PersonalInfoSection />;
      case 'privacy':
        return <PrivacySection />;
      case 'security':
        return <SecuritySection />;
      case 'notifications':
        return (
          <NotificationsSection
            draft={draft}
            onNotificationChange={handleNotificationChange}
          />
        );
      case 'appearance':
        return (
          <AppearanceSection
            appearance={draft.appearance}
            onAppearanceChange={handleAppearanceChange}
          />
        );
      case 'help':
        return <HelpSection />;
      case 'account':
      default:
        return <AccountSection />;
    }
  };

  return (
    <main className={`settings-page${activeAppearanceClass}`}>
      <header className="settings-page__page-heading">
        <div>
          <p className="settings-page__eyebrow">Account preferences</p>
          <div className="settings-page__title-row">
            <h1>Settings</h1>
            <span className="settings-page__preview-badge">
              {isBackendConfigured ? 'API configured' : 'Local preview'}
            </span>
          </div>
          <p className="settings-page__intro">
            {isBackendConfigured
              ? 'Manage preferences via the configured backend. Account, privacy, and security workflows are not available here yet.'
              : 'Manage local preview preferences. Account, security, and delivery services are not connected.'}
          </p>
        </div>
      </header>

      <aside className="settings-page__preview-notice" aria-label="Settings preview notice">
        <span className="settings-page__preview-notice-icon" aria-hidden="true">i</span>
        <p>
          {isBackendConfigured ? (
            <>
              <strong>API configured.</strong> Save Changes sends notification and appearance
              preferences to the configured backend. Account, privacy, and security controls remain disabled.
            </>
          ) : (
            <>
              <strong>Local preview settings.</strong> Save Changes stores your preferences in
              this browser only. Nothing updates a real account, backend, or message delivery.
            </>
          )}
        </p>
      </aside>

      {feedback && (
        <p className="settings-page__feedback" role="status" aria-live="polite">
          {feedback}
        </p>
      )}

      <div className="settings-page__layout">
        <aside className="settings-page__rail" aria-label="Settings navigation and account status">
          <nav className="settings-page__section-nav" aria-label="Settings sections">
            {settingsSections.map(({ id, label, icon: Icon }) => (
              <button
                className={`settings-page__section-button${activeSection === id ? ' settings-page__section-button--active' : ''}`}
                type="button"
                key={id}
                aria-current={activeSection === id ? 'page' : undefined}
                aria-controls="settings-content"
                onClick={() => setActiveSection(id)}
              >
                <Icon aria-hidden="true" />
                <span>{label}</span>
                {id === 'security' && (
                  <span className="settings-page__nav-status">Unavailable</span>
                )}
                {activeSection === id && <ChevronRight aria-hidden="true" />}
              </button>
            ))}
          </nav>

          <section className="settings-page__rail-card" aria-labelledby="settings-account-data">
            <div className="settings-page__rail-card-heading">
              <UserRound aria-hidden="true" />
              <div>
                <h2 id="settings-account-data">Account data</h2>
                <span>Not connected</span>
              </div>
            </div>
            <p>No identity, verification, or membership records are available in this preview.</p>
          </section>

          <section className="settings-page__rail-card" aria-labelledby="settings-services-heading">
            <div className="settings-page__rail-card-heading">
              <Building2 aria-hidden="true" />
              <div>
                <h2 id="settings-services-heading">Account services</h2>
                <span>Unavailable</span>
              </div>
            </div>
            <ul className="settings-page__service-list">
              <li><span>Institution verification</span><strong>Not connected</strong></li>
              <li><span>Storage usage</span><strong>Unavailable</strong></li>
              <li><span>Mentorship management</span><strong>Unavailable</strong></li>
            </ul>
          </section>
        </aside>

        <section
          className="settings-page__content-card"
          id="settings-content"
          aria-labelledby="settings-section-heading"
          aria-live="polite"
        >
          <header className="settings-page__content-heading">
            <div>
              <p className="settings-page__eyebrow">Settings section</p>
              <h2 id="settings-section-heading">{activeSectionInfo.label}</h2>
            </div>
            <span className="settings-page__content-status">
              {activeSection === 'notifications' || activeSection === 'appearance'
                ? (isBackendConfigured ? 'API configured' : 'Local preview controls')
                : 'Account service unavailable'}
            </span>
          </header>

          <div className="settings-page__content-body">
            {renderActiveSection()}
          </div>

          <footer className="settings-page__actions">
            <button
              className="settings-page__button settings-page__button--secondary"
              type="button"
              disabled={!hasUnsavedChanges || isSaving}
              onClick={discardChanges}
            >
              Discard Changes
            </button>
            <button
              className="settings-page__button settings-page__button--primary"
              type="button"
              disabled={!hasUnsavedChanges || isSaving}
              aria-busy={isSaving}
              onClick={saveChanges}
            >
              {isSaving ? 'Saving…' : 'Save Changes'}
            </button>
          </footer>
        </section>
      </div>
    </main>
  );
}
