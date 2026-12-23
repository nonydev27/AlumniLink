// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import MentorshipProfilePage from './MentorshipProfilePage.jsx';
import { MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY } from '../features/mentorship/mentorshipRequestService.js';

beforeEach(() => {
  window.localStorage.clear();
  if (!HTMLDialogElement.prototype.showModal) {
    HTMLDialogElement.prototype.showModal = function showModal() {
      this.open = true;
      this.setAttribute('open', '');
    };
  }
  if (!HTMLDialogElement.prototype.close) {
    HTMLDialogElement.prototype.close = function close() {
      this.open = false;
      this.removeAttribute('open');
    };
  }
});

afterEach(cleanup);

function renderMentorProfile(mentorId = 'mentor-nia-adusei', props = {}) {
  return {
    user: userEvent.setup(),
    ...render(
      <MemoryRouter initialEntries={[`/mentorship/${mentorId}`]}>
        <Routes>
          <Route
            path="/mentorship/:mentorId"
            element={<MentorshipProfilePage {...props} />}
          />
        </Routes>
      </MemoryRouter>,
    ),
  };
}

describe('MentorshipProfilePage request flow', () => {
  it('closes the preview with Cancel, X button, and Escape without saving or marking Request Previewed', async () => {
    const { user } = renderMentorProfile();

    const trigger = await screen.findByRole('button', { name: /request mentorship/i });

    // 1. Open -> submit valid message -> close with X button
    await user.click(trigger);
    await user.type(
      screen.getByRole('textbox', { name: /why would you like mentorship/i }),
      'I would love guidance on distributed systems interviews.',
    );
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText(/your mentorship request has NOT been sent\./)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Close request preview' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /request mentorship/i })).toBeVisible();
    expect(window.localStorage.getItem(MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY)).toBeNull();

    // 2. Open -> submit valid message -> close with Cancel button
    await user.click(screen.getByRole('button', { name: /request mentorship/i }));
    await user.type(
      screen.getByRole('textbox', { name: /why would you like mentorship/i }),
      'I would love guidance on distributed systems interviews.',
    );
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /request mentorship/i })).toBeVisible();
    expect(window.localStorage.getItem(MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY)).toBeNull();

    // 3. Open -> submit valid message -> close with Escape
    await user.click(screen.getByRole('button', { name: /request mentorship/i }));
    await user.type(
      screen.getByRole('textbox', { name: /why would you like mentorship/i }),
      'I would love guidance on distributed systems interviews.',
    );
    await user.click(screen.getByRole('button', { name: 'Continue' }));
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /request mentorship/i })).toBeVisible();
    expect(window.localStorage.getItem(MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY)).toBeNull();
  }, 15000);

  it('persists Request Previewed per mentor across navigation/remounts', async () => {
    const firstRender = renderMentorProfile('mentor-nia-adusei');

    const trigger = await screen.findByRole('button', { name: /request mentorship/i });
    await firstRender.user.click(trigger);
    await firstRender.user.type(
      screen.getByRole('textbox', { name: /why would you like mentorship/i }),
      'I would appreciate feedback on my systems engineering portfolio.',
    );
    await firstRender.user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(screen.getByText(/your mentorship request has NOT been sent\./)).toBeVisible();
    await firstRender.user.click(screen.getByRole('button', { name: 'Complete preview' }));

    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
    const previewedButton = screen.getByRole('button', { name: /request previewed/i });
    expect(previewedButton).toBeVisible();
    expect(previewedButton).toHaveClass('mentorship-profile-request__button--previewed');
    expect(screen.getByText(/local request preview saved in this browser/i)).toBeVisible();

    // Unmount and re-mount (simulates navigation/browser refresh)
    firstRender.unmount();
    renderMentorProfile('mentor-nia-adusei');
    expect(await screen.findByRole('button', { name: /request previewed/i })).toBeVisible();

    // Another mentor still has independent unpreviewed status
    cleanup();
    renderMentorProfile('mentor-ama-serwaa');
    expect(await screen.findByRole('button', { name: /request mentorship/i })).toBeVisible();
  });

  it('renders backend-confirmed status distinctly when returned by the request service', async () => {
    const fakeBackendService = {
      getRequestStatus: vi.fn().mockResolvedValue({
        mentorId: 'mentor-nia-adusei',
        status: 'pending',
        source: 'backend',
        isLocalPreview: false,
        isBackendConfirmed: true,
        updatedAt: '2026-12-02T10:00:00Z',
        notice: '',
      }),
      markRequestPreviewed: vi.fn(),
    };

    renderMentorProfile('mentor-nia-adusei', { requestService: fakeBackendService });

    const pendingButton = await screen.findByRole('button', { name: 'Request Pending' });
    expect(pendingButton).toBeDisabled();
    expect(screen.getByText(/mentorship request status for Nia Adusei: pending/i)).toBeVisible();
  });
});
