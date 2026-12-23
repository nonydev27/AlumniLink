// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import ExplorePage from './ExplorePage.jsx';
import { explorePreviewData } from '../features/explore/explorePreviewData.js';

vi.mock('../features/explore/exploreService.js', () => ({
  explorePreviewService: {
    getExplorePreview: vi.fn(),
  },
}));

import { explorePreviewService } from '../features/explore/exploreService.js';

afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  explorePreviewService.getExplorePreview.mockResolvedValue(
    structuredClone(explorePreviewData),
  );
});

function renderExplorePage() {
  return {
    user: userEvent.setup(),
    ...render(
      <MemoryRouter>
        <ExplorePage />
      </MemoryRouter>,
    ),
  };
}

describe('Explore page preview experience', () => {
  it('shows the directory hierarchy, preview disclosure, and supplied profiles', async () => {
    renderExplorePage();

    expect(await screen.findByRole('heading', { name: 'Explore Directory' })).toBeVisible();
    expect(screen.getByText('6 fictional profiles')).toBeVisible();
    expect(screen.getByText(/no live directory or verified records are connected/i)).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Alumni profiles' })).toBeVisible();
    expect(screen.getByText('Showing 6 of 6 preview profiles')).toBeVisible();
    expect(screen.getAllByRole('article')).toHaveLength(6);
    expect(screen.getByRole('link', { name: 'View profile for Priya Sharma' }))
      .toHaveAttribute('href', '/explore/explore-priya-sharma');
    expect(screen.queryByText(/verified alumni/i)).not.toBeInTheDocument();
  });

  it('filters while typing and clears the query with Escape', async () => {
    const { user } = renderExplorePage();
    const search = screen.getByRole('searchbox', {
      name: 'Search alumni by name, role, company, skills, location, or industry',
    });

    await screen.findByRole('heading', { name: 'Alumni profiles' });
    await user.type(search, 'Morgan');

    expect(screen.getByRole('heading', { name: 'Marcus Vance' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Priya Sharma' })).not.toBeInTheDocument();
    expect(screen.getByText('Showing 1 of 6 preview profiles')).toBeVisible();

    await user.keyboard('{Escape}');
    expect(search).toHaveValue('');
    expect(screen.getAllByRole('article')).toHaveLength(6);
  });

  it('shows removable selected filter chips and updates results', async () => {
    const { user } = renderExplorePage();
    await screen.findByRole('heading', { name: 'Alumni profiles' });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Industry' }), 'finance');
    expect(screen.getByRole('heading', { name: 'Marcus Vance' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Remove filter Finance & FinTech' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Remove filter Finance & FinTech' }));
    expect(screen.getAllByRole('article')).toHaveLength(6);

    const quickFilter = screen.getByRole('button', { name: 'Tech, SaaS & AI' });
    await user.click(quickFilter);
    expect(quickFilter).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('button', { name: 'Remove filter Tech, SaaS & AI' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Remove filter Tech, SaaS & AI' }));
    expect(quickFilter).toHaveAttribute('aria-pressed', 'false');
    expect(within(screen.getByRole('group', { name: 'Quick filters' }))
      .getByRole('button', { name: 'Mentors available' })).toBeVisible();
  });

  it('switches between grid and list layouts', async () => {
    const { user } = renderExplorePage();
    await screen.findByRole('heading', { name: 'Alumni profiles' });

    const grid = document.querySelector('.explore-profile-grid');
    const gridView = screen.getByRole('button', { name: 'Grid view' });
    const listView = screen.getByRole('button', { name: 'List view' });

    expect(gridView).toHaveAttribute('aria-pressed', 'true');
    await user.click(listView);
    expect(listView).toHaveAttribute('aria-pressed', 'true');
    expect(grid).toHaveClass('explore-profile-grid--list');
    await user.click(gridView);
    expect(gridView).toHaveAttribute('aria-pressed', 'true');
    expect(grid).not.toHaveClass('explore-profile-grid--list');
  });
});
