// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MyConnectionsPage from './MyConnectionsPage.jsx';
import { connectionsPreviewService } from '../features/connections/connectionsService.js';
import { connectionsPreviewData } from '../features/connections/connectionsPreviewData.js';

if (!HTMLDialogElement.prototype.showModal) {
  HTMLDialogElement.prototype.showModal = function showModal() {
    this.setAttribute('open', '');
    this.querySelector('button')?.focus();
  };
}

if (!HTMLDialogElement.prototype.close) {
  HTMLDialogElement.prototype.close = function close() {
    this.removeAttribute('open');
    this.dispatchEvent(new Event('close'));
  };
}

afterEach(() => {
  vi.useRealTimers();
  cleanup();
});

beforeEach(() => {
  vi.useFakeTimers({
    now: new Date('2026-11-28T12:00:00.000Z'),
    shouldAdvanceTime: true,
  });
  connectionsPreviewService.reset();
});

function renderMyConnectionsPage() {
  return {
    user: userEvent.setup(),
    ...render(
      <MemoryRouter>
        <MyConnectionsPage />
      </MemoryRouter>,
    ),
  };
}

describe('My Connections preview page', () => {
  it('shows data-backed network overview, summary counts, requests, and recent additions', async () => {
    renderMyConnectionsPage();

    expect(await screen.findByRole('heading', { name: 'My Network' })).toBeVisible();
    expect(screen.getByText(/fictional preview only/i)).toBeVisible();

    const summary = screen.getByRole('region', { name: 'Connection summary' });
    expect(within(summary).getByText('18')).toBeVisible();
    expect(within(summary).getByText('3')).toBeVisible();
    expect(within(summary).getByText('2')).toBeVisible();
    expect(within(summary).getByText('6')).toBeVisible();

    expect(screen.getByRole('heading', { name: 'Network overview' })).toBeVisible();
    expect(screen.getByRole('button', { name: /All connections\s*18/ })).toHaveAttribute(
      'aria-pressed',
      'true',
    );
    expect(screen.getByRole('heading', { name: 'Network requests' })).toBeVisible();
    expect(screen.getByRole('button', {
      name: 'Accept connection request from Dr. Esi Gyamfi',
    })).toBeEnabled();
    expect(screen.getByRole('heading', { name: 'Recent additions' })).toBeVisible();
  });

  it('filters from the overview and supports keyboard navigation between tabs', async () => {
    const { user } = renderMyConnectionsPage();
    await screen.findByRole('heading', { name: 'My Network' });

    const mentors = screen.getByRole('button', { name: /Mentors\s*6/ });
    await user.click(mentors);

    expect(mentors).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Kofi Agyapong' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Nana Ofori' })).not.toBeInTheDocument();

    const allTab = screen.getByRole('tab', { name: /All Connections\s*18/ });
    const receivedTab = screen.getByRole('tab', { name: /Received Requests\s*3/ });
    allTab.focus();
    await user.keyboard('{ArrowRight}');

    expect(receivedTab).toHaveAttribute('aria-selected', 'true');
    expect(receivedTab).toHaveFocus();
    expect(screen.getByRole('heading', { name: 'Received requests' })).toBeVisible();
  });

  it('accepts and declines requests in memory, updating counts and preventing repeat actions', async () => {
    const { user } = renderMyConnectionsPage();
    await screen.findByRole('heading', { name: 'Network requests' });

    await user.click(screen.getByRole('button', {
      name: 'Accept connection request from Dr. Esi Gyamfi',
    }));

    expect(await screen.findByText(/Dr\. Esi Gyamfi's request was accepted in this local preview only/))
      .toBeVisible();
    expect(screen.queryByRole('button', {
      name: 'Accept connection request from Dr. Esi Gyamfi',
    })).not.toBeInTheDocument();

    let summary = screen.getByRole('region', { name: 'Connection summary' });
    expect(within(summary).getByText('19')).toBeVisible();
    expect(
      within(summary).getByText('Incoming requests').closest('article'),
    ).toHaveTextContent('2');

    await user.click(screen.getByRole('button', {
      name: 'Decline connection request from Kwesi Nyarko',
    }));

    expect(await screen.findByText(/Kwesi Nyarko's request was declined in this local preview only/))
      .toBeVisible();
    expect(screen.queryByRole('button', {
      name: 'Decline connection request from Kwesi Nyarko',
    })).not.toBeInTheDocument();

    summary = screen.getByRole('region', { name: 'Connection summary' });
    expect(within(summary).getByText('1')).toBeVisible();
  });

  it('opens a request profile dialog and closes it with Escape', async () => {
    const { user } = renderMyConnectionsPage();
    await screen.findByRole('heading', { name: 'Network requests' });

    await user.click(screen.getByRole('button', {
      name: 'View profile details for Dr. Esi Gyamfi',
    }));
    const dialog = await screen.findByRole('dialog', { name: 'Dr. Esi Gyamfi' });
    expect(within(dialog).getByText('Health Informatics Director')).toBeVisible();

    await user.keyboard('{Escape}');
    expect(await screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('disables contract-unavailable actions and updates status wording when API is configured', async () => {
    const user = userEvent.setup();
    const backendService = {
      isBackendConfigured: () => true,
      listConnections: vi.fn().mockResolvedValue(structuredClone(connectionsPreviewData)),
      acceptRequest: vi.fn(),
      declineRequest: vi.fn(),
      cancelSentRequest: vi.fn(),
      connectToSuggestion: vi.fn(),
      dismissSuggestion: vi.fn(),
      removeConnection: vi.fn(),
    };

    render(
      <MemoryRouter>
        <MyConnectionsPage service={backendService} />
      </MemoryRouter>,
    );

    expect(await screen.findByText('API configured.')).toBeVisible();
    expect(screen.getByText(/Canceling sent requests and dismissing suggestions are unavailable/i))
      .toBeVisible();

    await user.click(screen.getByRole('tab', { name: /Sent Requests/ }));
    const cancelButtons = screen.getAllByRole('button', { name: /unavailable in backend contract/i });
    expect(cancelButtons.length).toBeGreaterThan(0);
    cancelButtons.forEach(button => expect(button).toBeDisabled());

    await user.click(screen.getByRole('tab', { name: /Suggestions/ }));
    const dismissButtons = screen.getAllByRole('button', { name: /unavailable in backend contract/i });
    expect(dismissButtons.length).toBeGreaterThan(0);
    dismissButtons.forEach(button => expect(button).toBeDisabled());
  });
});
