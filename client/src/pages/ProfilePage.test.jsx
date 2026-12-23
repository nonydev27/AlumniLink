// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ProfilePage from './ProfilePage.jsx';

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
  };
}

if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

beforeEach(() => {
  window.localStorage.clear();
});

afterEach(cleanup);

function renderProfilePage() {
  return render(
    <MemoryRouter>
      <ProfilePage />
    </MemoryRouter>,
  );
}

describe('Profile page', () => {
  it('renders the portfolio sections and clearly identifies fictional preview data', () => {
    renderProfilePage();

    expect(screen.getByRole('heading', { name: 'My Profile', level: 1 })).toBeVisible();
    expect(screen.getByText(/Fictional sample data/)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Alex Morgan' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'About' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Education' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Experience' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Skills & Interests' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Projects & Publications' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Career Preferences' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Preview limitations' })).toBeVisible();
  });

  it('applies profile edits to the local page state and explains that they are temporary', async () => {
    const user = userEvent.setup();
    renderProfilePage();

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    const dialog = screen.getByRole('dialog', { name: 'Edit Profile' });
    expect(dialog).toBeVisible();

    await user.clear(screen.getByRole('textbox', { name: 'Full name' }));
    await user.type(screen.getByRole('textbox', { name: 'Full name' }), 'Alex Rivera');
    await user.clear(screen.getByRole('textbox', { name: 'Location' }));
    await user.type(screen.getByRole('textbox', { name: 'Location' }), 'Accra, Ghana');
    await user.click(screen.getByRole('button', { name: 'Save preview changes' }));

    expect(screen.getByRole('heading', { name: 'Alex Rivera' })).toBeVisible();
    expect(within(screen.getByRole('article', { name: 'Alex Rivera' }))
      .getByText('Accra, Ghana')).toBeVisible();
    expect(screen.getByText('AR')).toBeVisible();
    expect(screen.getByRole('status')).toHaveTextContent(/in this browser/i);
    expect(screen.getByRole('status')).toHaveTextContent(/not saved to a real account or backend/i);
    expect(dialog).not.toBeVisible();
  });

  it('closes the edit dialog with Escape and returns focus to its trigger', async () => {
    const user = userEvent.setup();
    renderProfilePage();
    const editButton = screen.getByRole('button', { name: 'Edit Profile' });

    await user.click(editButton);
    const dialog = screen.getByRole('dialog', { name: 'Edit Profile' });
    expect(dialog).toBeVisible();
    await user.click(screen.getByRole('textbox', { name: 'Full name' }));
    await user.keyboard('{Escape}');

    expect(dialog).not.toBeVisible();
    expect(editButton).toHaveFocus();
  });

  it('does not present unsupported sharing, verification, analytics, endorsements, or privacy controls as working', () => {
    renderProfilePage();

    expect(screen.getByRole('button', { name: 'Share Profile' })).toBeDisabled();
    expect(screen.getByText(/Sharing is unavailable in this preview/)).toBeVisible();
    expect(screen.getByText(/Verification is not available/)).toBeVisible();
    expect(screen.getByText(/Analytics and endorsements are not shown/)).toBeVisible();
    expect(screen.getByText(/Sharing and privacy controls are unavailable/)).toBeVisible();
    expect(screen.queryByText(/Verified Student/)).not.toBeInTheDocument();
  });

  it('persists bio and profile edits in localStorage and restores them on reload', async () => {
    const user = userEvent.setup();
    const firstRender = renderProfilePage();

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    const bioInput = screen.getByRole('textbox', { name: 'About' });
    await user.clear(bioInput);
    await user.type(bioInput, 'Updated bio persisted in local browser preview.');
    await user.click(screen.getByRole('button', { name: 'Save preview changes' }));

    expect(screen.getByText('Updated bio persisted in local browser preview.')).toBeVisible();

    // Unmount and re-mount to simulate browser refresh
    firstRender.unmount();
    renderProfilePage();
    expect(await screen.findByText('Updated bio persisted in local browser preview.')).toBeVisible();
  });

  it('clears saving state after a failed backend save and reports the error honestly', async () => {
    const user = userEvent.setup();
    const mockService = {
      isBackendConfigured: () => true,
      getProfile: vi.fn().mockResolvedValue({ profile: null, previewOnly: false }),
      updateProfile: vi.fn().mockRejectedValue(new Error('Profile update failed 500')),
    };

    render(
      <MemoryRouter>
        <ProfilePage service={mockService} />
      </MemoryRouter>,
    );

    await user.click(screen.getByRole('button', { name: 'Edit Profile' }));
    await user.click(screen.getByRole('button', { name: 'Save preview changes' }));

    expect(await screen.findByRole('status')).toHaveTextContent('Profile update failed 500');
  });

  it('shows accurate browser persistence wording in preview and API-configured wording when configured', async () => {
    const first = renderProfilePage();
    expect(screen.getByRole('complementary', { name: 'Fictional preview notice' }))
      .toHaveTextContent(/saved in this browser only/i);
    expect(screen.getByRole('complementary', { name: 'Fictional preview notice' }))
      .not.toHaveTextContent(/lost when you leave or reload/i);
    first.unmount();

    const backendService = {
      isBackendConfigured: () => true,
      getProfile: vi.fn().mockResolvedValue({ profile: null, previewOnly: false }),
      updateProfile: vi.fn(),
    };
    render(
      <MemoryRouter>
        <ProfilePage service={backendService} />
      </MemoryRouter>,
    );

    const notice = screen.getByRole('complementary', { name: 'Backend profile notice' });
    expect(notice).toHaveTextContent('API configured.');
    expect(screen.getByText('Sharing is not available in this frontend yet.')).toBeVisible();
  });
});
