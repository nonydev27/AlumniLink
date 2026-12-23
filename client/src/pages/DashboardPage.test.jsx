// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { act, cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import DashboardPage from './DashboardPage.jsx';
import { dashboardPreviewData } from '../features/dashboard/dashboardPreviewData.js';

vi.mock('../features/dashboard/dashboardService.js', () => ({
  dashboardPreviewService: {
    getDashboardPreview: vi.fn(),
  },
}));

import { dashboardPreviewService } from '../features/dashboard/dashboardService.js';

function renderDashboard() {
  return render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>,
  );
}

beforeEach(() => {
  vi.clearAllMocks();
  dashboardPreviewService.getDashboardPreview.mockResolvedValue(
    structuredClone(dashboardPreviewData),
  );
});

afterEach(cleanup);

describe('Dashboard page', () => {
  it('renders the preview hierarchy, existing metrics, and supported destinations', async () => {
    renderDashboard();

    expect(await screen.findByRole('heading', { name: 'Good morning, Alex' })).toBeVisible();
    expect(screen.getByText('Preview data only · no live server information')).toBeVisible();
    expect(screen.getByRole('heading', { name: 'At a glance' })).toBeVisible();
    expect(screen.getByRole('article', { name: 'My Connections' })).toHaveTextContent('18');
    expect(screen.getByRole('article', { name: 'Profile Views' })).toHaveTextContent('48');
    expect(screen.getByRole('article', { name: 'Mentorship' })).toHaveTextContent('1');
    expect(screen.getByRole('article', { name: 'Opportunities' })).toHaveTextContent('3');
    expect(screen.getByRole('progressbar', { name: 'Profile completion' }))
      .toHaveAttribute('value', '75');
    expect(screen.getByText(/Next step: Add a portfolio link/)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'People you should know' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Upcoming session' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Events & chapters' })).toBeVisible();

    expect(screen.getByRole('link', { name: /Browse mentorship/ }))
      .toHaveAttribute('href', '/mentorship');
    expect(screen.getByRole('link', { name: 'View directory' }))
      .toHaveAttribute('href', '/explore');
    const viewAllLinks = screen.getAllByRole('link', { name: 'View all', exact: true });
    const connectionsLink = viewAllLinks
      .find(link => link.getAttribute('href') === '/connections');
    const opportunitiesLink = viewAllLinks
      .find(link => link.getAttribute('href') === '/opportunities');
    expect(connectionsLink).toBeInTheDocument();
    expect(opportunitiesLink).toBeInTheDocument();
  });

  it('keeps recommendation reasons available through native disclosure controls', async () => {
    const user = userEvent.setup();
    renderDashboard();

    await screen.findByRole('heading', { name: 'People you should know' });
    await user.click(screen.getAllByText('Why this recommendation?')[0]);

    expect(screen.getByText(
      'Her product experience aligns with Alex’s interest in software products.',
    )).toBeVisible();
  });

  it('announces loading and retries after a preview load error', async () => {
    const user = userEvent.setup();
    dashboardPreviewService.getDashboardPreview
      .mockRejectedValueOnce(new Error('Preview temporarily unavailable'))
      .mockResolvedValueOnce(structuredClone(dashboardPreviewData));

    renderDashboard();

    expect(screen.getByRole('status')).toHaveTextContent('Loading Dashboard preview');
    expect(await screen.findByRole('alert'))
      .toHaveTextContent('Preview temporarily unavailable');

    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Good morning, Alex' })).toBeVisible();
    expect(dashboardPreviewService.getDashboardPreview).toHaveBeenCalledTimes(2);
  });

  it('replaces the loading state with the dashboard when data resolves', async () => {
    let resolvePreview;
    dashboardPreviewService.getDashboardPreview.mockReturnValueOnce(
      new Promise(resolve => {
        resolvePreview = resolve;
      }),
    );

    renderDashboard();
    expect(screen.getByRole('status')).toHaveTextContent('Loading Dashboard preview');
    expect(screen.getByRole('heading', { name: 'Dashboard' })).toBeVisible();
    expect(document.querySelector('.dashboard-page__role-pill')).not.toBeInTheDocument();

    await act(async () => {
      resolvePreview(structuredClone(dashboardPreviewData));
    });

    expect(await screen.findByRole('heading', { name: 'Good morning, Alex' })).toBeVisible();
  });

  it('links each Suggested Opportunity View Details button to its specific opportunity detail route', async () => {
    renderDashboard();

    await screen.findByRole('heading', { name: 'Suggested opportunities' });
    const detailLinks = screen.getAllByRole('link', { name: 'View Details' });
    expect(detailLinks).toHaveLength(3);
    expect(detailLinks[0]).toHaveAttribute('href', '/opportunities/opportunity-cloud-engineer');
    expect(detailLinks[1]).toHaveAttribute('href', '/opportunities/opportunity-product-analyst');
    expect(detailLinks[2]).toHaveAttribute('href', '/opportunities/opportunity-data-engineer');
  });
});
