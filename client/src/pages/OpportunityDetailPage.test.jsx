// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import OpportunityDetailPage from './OpportunityDetailPage.jsx';

function renderDetailRoute(initialEntry) {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <Routes>
        <Route path="/opportunities/:opportunityId" element={<OpportunityDetailPage />} />
      </Routes>
    </MemoryRouter>,
  );
}

afterEach(cleanup);

describe('OpportunityDetailPage', () => {
  it.each([
    {
      id: 'opportunity-cloud-engineer',
      title: 'Junior Cloud Platform Engineer',
      company: 'Paystack',
      sharedBy: 'Kwame Mensah',
    },
    {
      id: 'opportunity-product-analyst',
      title: 'Graduate Product Analyst',
      company: 'Flutterwave',
      sharedBy: 'Amara Okafor',
    },
    {
      id: 'opportunity-data-engineer',
      title: 'Associate Data Engineer',
      company: 'AWS',
      sharedBy: 'KNUST Alumni Careers',
    },
  ])(
    'renders preview details for Dashboard opportunity "$id" and provides return links',
    async ({ id, title, company, sharedBy }) => {
      renderDetailRoute(`/opportunities/${id}`);

      expect(await screen.findByRole('heading', { name: title })).toBeVisible();
      expect(screen.getByText(company)).toBeVisible();
      expect(screen.getByText(sharedBy)).toBeVisible();
      expect(screen.getByRole('link', { name: 'Back to Opportunities' }))
        .toHaveAttribute('href', '/opportunities');
      expect(screen.getByRole('link', { name: 'Back to Dashboard' }))
        .toHaveAttribute('href', '/dashboard');
      expect(screen.getByRole('link', { name: 'Explore all opportunities' }))
        .toHaveAttribute('href', '/opportunities');
      expect(screen.getByRole('link', { name: 'Return to Dashboard' }))
        .toHaveAttribute('href', '/dashboard');
    },
  );

  it('renders full catalog opportunity details when navigated with an opportunities catalog ID', async () => {
    renderDetailRoute('/opportunities/opp-blue-canopy-platform-engineer');

    expect(await screen.findByRole('heading', { name: 'Platform Engineer' })).toBeVisible();
    expect(screen.getByText('Blue Canopy Works')).toBeVisible();
    expect(screen.getByText(/improvement|deployment tooling/i)).toBeVisible();
    expect(screen.getByText('cloud infrastructure')).toBeVisible();
  });

  it('renders a clear not-found state with return links for an unknown ID', async () => {
    renderDetailRoute('/opportunities/unknown-opportunity-id');

    expect(await screen.findByRole('heading', { name: 'Opportunity not found' })).toBeVisible();
    expect(screen.getByRole('link', { name: 'Browse all opportunities' }))
      .toHaveAttribute('href', '/opportunities');
    expect(screen.getByRole('link', { name: 'Return to Dashboard' }))
      .toHaveAttribute('href', '/dashboard');
  });
});
