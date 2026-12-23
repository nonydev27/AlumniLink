// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import SettingsPage from './SettingsPage.jsx';

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(cleanup);

function renderSettingsPage() {
  return render(
    <MemoryRouter>
      <SettingsPage />
    </MemoryRouter>,
  );
}

describe('Settings page preview', () => {
  it('lets users select each of the seven settings sections', async () => {
    const user = userEvent.setup();
    renderSettingsPage();

    const sections = [
      'Account',
      'Personal info',
      'Privacy',
      'Security',
      'Notifications',
      'Appearance',
      'Help',
    ];
    const navigation = screen.getByRole('navigation', { name: 'Settings sections' });

    for (const section of sections) {
      const button = within(navigation).getByRole('button', { name: new RegExp(section) });
      await user.click(button);
      expect(button).toHaveAttribute('aria-current', 'page');
      expect(screen.getByRole('heading', { name: section, level: 2 })).toBeVisible();
    }
  });

  it('updates notification preview preferences and supports Save and Discard', async () => {
    const user = userEvent.setup();
    renderSettingsPage();
    await user.click(screen.getByRole('button', { name: /Notifications/ }));

    const connectionPreference = screen.getByRole('checkbox', {
      name: 'Connection requests and updates in-app preview preference',
    });
    expect(connectionPreference).toBeChecked();
    await user.click(connectionPreference);
    expect(connectionPreference).not.toBeChecked();

    await user.click(screen.getByRole('button', { name: 'Save Changes' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Preview settings saved in this browser only/);
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();

    await user.click(connectionPreference);
    expect(connectionPreference).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Discard Changes' }));
    expect(connectionPreference).not.toBeChecked();
    expect(screen.getByRole('status')).toHaveTextContent(/last saved preview settings have been restored/);
  });

  it('discards unsaved notification changes back to the original preview values', async () => {
    const user = userEvent.setup();
    renderSettingsPage();
    await user.click(screen.getByRole('button', { name: /Notifications/ }));

    const emailPreference = screen.getByRole('checkbox', {
      name: 'Direct messages email preview preference',
    });
    expect(emailPreference).not.toBeChecked();
    await user.click(emailPreference);
    expect(emailPreference).toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Discard Changes' }));
    expect(emailPreference).not.toBeChecked();
  });

  it('previews appearance changes on the Settings page only and can discard them', async () => {
    const user = userEvent.setup();
    const { container } = renderSettingsPage();
    const settingsPage = container.querySelector('.settings-page');

    await user.click(screen.getByRole('button', { name: 'Appearance' }));
    await user.click(screen.getByRole('radio', { name: /Dim/ }));

    expect(settingsPage).toHaveClass('settings-page--dim');
    expect(document.body).not.toHaveClass('settings-page--dim');

    await user.click(screen.getByRole('button', { name: 'Discard Changes' }));
    expect(settingsPage).not.toHaveClass('settings-page--dim');
  });

  it('keeps unsupported account, privacy, and security actions disabled and labeled', async () => {
    const user = userEvent.setup();
    renderSettingsPage();

    expect(screen.getByRole('button', { name: 'Change email' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Edit handle' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Request status change' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Unavailable' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /^Security/ }));
    expect(screen.getByRole('button', { name: 'Change password' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Manage two-factor authentication' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Privacy' }));
    expect(screen.getByRole('button', { name: 'Directory visibility' })).toBeDisabled();
    expect(screen.getByText(/No privacy change will be applied/)).toBeVisible();
  });

  it('provides named navigation, sections, and preview disclosures', () => {
    renderSettingsPage();

    expect(screen.getByRole('navigation', { name: 'Settings sections' })).toBeVisible();
    expect(screen.getByRole('region', { name: 'Account' })).toBeVisible();
    expect(screen.getByRole('complementary', { name: 'Settings preview notice' }))
      .toHaveTextContent(/stores your preferences in this browser only/i);
    expect(screen.getByRole('complementary', { name: 'Settings preview notice' }))
      .not.toHaveTextContent(/lost when you leave or reload/i);
    expect(screen.getByRole('button', { name: 'Save Changes' })).toBeDisabled();
  });

  it('persists disabled Mentorship Updates notification preference across reload', async () => {
    const user = userEvent.setup();
    const firstRender = renderSettingsPage();

    await user.click(screen.getByRole('button', { name: /Notifications/ }));
    const mentorshipPref = screen.getByRole('checkbox', {
      name: 'Mentorship updates in-app preview preference',
    });
    expect(mentorshipPref).toBeChecked();

    await user.click(mentorshipPref);
    expect(mentorshipPref).not.toBeChecked();
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));
    expect(screen.getByRole('status')).toHaveTextContent(/Preview settings saved/);

    // Simulate browser refresh
    firstRender.unmount();
    renderSettingsPage();
    await user.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(
      await screen.findByRole('checkbox', {
        name: 'Mentorship updates in-app preview preference',
      }),
    ).not.toBeChecked();
  });

  it('clears saving state after a successful save', async () => {
    const user = userEvent.setup();
    let resolveSave;
    const mockService = {
      isBackendConfigured: () => true,
      getSettings: vi.fn().mockResolvedValue({ settings: null, previewOnly: false }),
      updateSettings: vi.fn().mockImplementationOnce(
        () => new Promise(resolve => {
          resolveSave = resolve;
        }),
      ),
    };

    render(
      <MemoryRouter>
        <SettingsPage service={mockService} />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /Notifications/ }));
    await user.click(
      screen.getByRole('checkbox', {
        name: 'Mentorship updates in-app preview preference',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Saving…' })).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      resolveSave({
        settings: {
          appearance: 'light',
          notifications: {
            connectionsInApp: true,
            connectionsEmail: false,
            mentorshipInApp: false,
            mentorshipEmail: false,
            messagesInApp: true,
            messagesEmail: false,
            opportunitiesInApp: true,
            opportunitiesEmail: false,
          },
        },
        previewOnly: false,
      });
    });

    const afterSuccessButton = screen.getByRole('button', { name: 'Save Changes' });
    expect(afterSuccessButton).toHaveAttribute('aria-busy', 'false');
    expect(afterSuccessButton).toBeDisabled();
    expect(screen.getByRole('status')).toHaveTextContent('Settings saved.');
  });

  it('clears saving state after a failed save and keeps Save Changes enabled', async () => {
    const user = userEvent.setup();
    let rejectSave;
    const mockService = {
      isBackendConfigured: () => true,
      getSettings: vi.fn().mockResolvedValue({ settings: null, previewOnly: false }),
      updateSettings: vi.fn().mockImplementationOnce(
        () => new Promise((_, reject) => {
          rejectSave = reject;
        }),
      ),
    };

    render(
      <MemoryRouter>
        <SettingsPage service={mockService} />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: /Notifications/ }));
    await user.click(
      screen.getByRole('checkbox', {
        name: 'Mentorship updates in-app preview preference',
      }),
    );
    await user.click(screen.getByRole('button', { name: 'Save Changes' }));

    expect(screen.getByRole('button', { name: 'Saving…' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Saving…' })).toHaveAttribute('aria-busy', 'true');

    await act(async () => {
      rejectSave(new Error('Network timeout'));
    });

    const afterFailureButton = screen.getByRole('button', { name: 'Save Changes' });
    expect(afterFailureButton).toHaveAttribute('aria-busy', 'false');
    expect(afterFailureButton).toBeEnabled();
    expect(screen.getByRole('status')).toHaveTextContent('Network timeout');
  });

  it('enables Save Changes when a notification preference changes and disables it after saving', async () => {
    const user = userEvent.setup();
    const mockService = {
      isBackendConfigured: () => false,
      getSettings: vi.fn().mockResolvedValue({
        settings: {
          notifications: {
            opportunitiesEmail: false,
            mentorshipInApp: true,
          },
          appearance: 'light',
        },
        previewOnly: true,
      }),
      updateSettings: vi.fn().mockImplementation(async nextSettings => ({
        settings: nextSettings,
        previewOnly: true,
      })),
    };

    render(
      <MemoryRouter>
        <SettingsPage service={mockService} />
      </MemoryRouter>,
    );

    const saveButton = screen.getByRole('button', { name: 'Save Changes' });
    expect(saveButton).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Notifications/ }));
    await user.click(
      screen.getByRole('checkbox', {
        name: 'Mentorship updates in-app preview preference',
      }),
    );

    expect(saveButton).toBeEnabled();

    await user.click(saveButton);
    expect(saveButton).toBeDisabled();

    await user.click(
      screen.getByRole('checkbox', {
        name: 'Mentorship updates email preview preference',
      }),
    );
    expect(saveButton).toBeEnabled();
  });

  it('shows API configured status without enabling unavailable account, privacy, or security controls', async () => {
    const user = userEvent.setup();
    const backendService = {
      isBackendConfigured: () => true,
      getSettings: vi.fn().mockResolvedValue({ settings: null, previewOnly: false }),
      updateSettings: vi.fn(),
    };

    render(
      <MemoryRouter>
        <SettingsPage service={backendService} />
      </MemoryRouter>,
    );

    expect(screen.getByText('API configured')).toBeVisible();
    expect(screen.getByRole('complementary', { name: 'Settings preview notice' }))
      .toHaveTextContent(/sends notification and appearance preferences to the configured backend/i);
    expect(screen.getByRole('button', { name: 'Change email' })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: /Notifications/ }));
    expect(screen.getByText('API configured', { selector: '.settings-page__content-status' }))
      .toBeVisible();
  });
});
