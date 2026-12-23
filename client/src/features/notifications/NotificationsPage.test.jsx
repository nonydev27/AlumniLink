// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { NotificationsContext } from '../../contexts/NotificationsContext.js';
import { NotificationsProvider } from '../../contexts/NotificationsProvider.jsx';
import { previewNotificationsService } from './notificationsService.js';
import { previewNotifications } from './previewNotifications.js';
import NotificationsPage from '../../pages/NotificationsPage.jsx';

function renderNotificationsPage() {
  const user = userEvent.setup();
  render(
    <NotificationsProvider>
      <NotificationsPage />
    </NotificationsProvider>,
  );
  return user;
}

beforeEach(() => {
  previewNotificationsService.reset();
});

afterEach(() => {
  cleanup();
  previewNotificationsService.reset();
});

describe('Notifications preview actions', () => {
  it.each([
    ['Accept', 'accepted'],
    ['Decline', 'declined'],
  ])('enables %s and visibly updates the request in preview', async (label, result) => {
    const user = renderNotificationsPage();
    const card = await screen.findByRole('article', {
      name: /Kwame Mensah.*sent you a connection request/,
    });
    const action = within(card).getByRole('button', {
      name: `${label} connection request (preview only)`,
    });

    expect(action).toBeEnabled();
    await user.click(action);

    expect(await within(card).findByRole('status'))
      .toHaveTextContent(`Connection request ${result} in preview only`);
    expect(within(card).getByRole('status'))
      .toHaveTextContent('No real account or connection data was changed');
    expect(within(card).queryByRole('button', {
      name: /(?:Accept|Decline) connection request/,
    })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Unread\s*3/ })).toBeVisible();
  });

  it('opens an accessible analytics preview without inventing metrics', async () => {
    const user = renderNotificationsPage();
    const trigger = await screen.findByRole('button', {
      name: 'See Analytics (preview only)',
    });

    expect(trigger).toBeEnabled();
    await user.click(trigger);

    const dialog = await screen.findByRole('dialog', { name: 'Profile analytics preview' });
    const closeButton = within(dialog).getByRole('button', {
      name: 'Close analytics preview',
    });

    expect(closeButton).toHaveFocus();
    expect(dialog).toHaveTextContent('are not connected yet');
    expect(dialog).toHaveTextContent('No profile views, reach, or engagement metrics are available');
    expect(dialog).not.toHaveTextContent(/\d+\s+(?:views|visits|impressions)/i);

    await user.keyboard('{Escape}');

    expect(dialog).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('clearly discloses local preview status, page-scoped reload behavior, and why preferences are disabled', async () => {
    const user = renderNotificationsPage();
    expect(await screen.findByText(/Local preview only · No live backend connected\./i))
      .toBeVisible();
    expect(screen.getByText(/Notification read states and preview actions on this page reset on reload\./i))
      .toBeVisible();
    expect(screen.getByText('Unavailable — requires backend preferences.')).toBeVisible();
    expect(screen.getByRole('button', { name: /adjust notification settings/i })).toBeDisabled();

    await user.click(screen.getByRole('button', { name: 'Mark All as Read' }));
    expect(screen.getByText('All notifications marked as read in local preview only.')).toBeInTheDocument();
  });

  it('disables connection request actions and updates wording when API is configured', async () => {
    const markAll = async () => previewNotifications.map(item => ({ ...item, unread: false }));
    render(
      <NotificationsContext.Provider
        value={{
          notifications: previewNotifications,
          status: 'ready',
          error: null,
          unreadCount: 4,
          isBackendConfigured: true,
          pendingNotificationIds: [],
          isMarkingAllRead: false,
          markNotificationRead: async id => ({
            ...previewNotifications.find(item => item.id === id),
            unread: false,
          }),
          respondToConnectionRequest: async () => {
            throw new Error('Should not be callable');
          },
          markAllNotificationsRead: markAll,
          retry: () => {},
        }}
      >
        <NotificationsPage />
      </NotificationsContext.Provider>,
    );

    expect(await screen.findByText(/API configured · Read states use the configured backend/i))
      .toBeVisible();
    const acceptDisabled = screen.getByRole('button', {
      name: 'Accept connection request (unavailable: no backend contract)',
    });
    const declineDisabled = screen.getByRole('button', {
      name: 'Decline connection request (unavailable: no backend contract)',
    });
    expect(acceptDisabled).toBeDisabled();
    expect(declineDisabled).toBeDisabled();
  });
});
