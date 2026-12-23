// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import MentorshipPage from './MentorshipPage.jsx';
import { mentorshipPreviewData } from '../features/mentorship/mentorshipPreviewData.js';

vi.mock('../features/mentorship/mentorshipService.js', () => ({
  mentorshipPreviewService: {
    listMentors: vi.fn(),
  },
}));

import { mentorshipPreviewService } from '../features/mentorship/mentorshipService.js';

afterEach(cleanup);

beforeEach(() => {
  vi.clearAllMocks();
  mentorshipPreviewService.listMentors.mockResolvedValue(
    structuredClone(mentorshipPreviewData.mentors),
  );
});

function renderMentorshipPage() {
  return {
    user: userEvent.setup(),
    ...render(
      <MemoryRouter>
        <MentorshipPage />
      </MemoryRouter>,
    ),
  };
}

describe('Mentorship page preview experience', () => {
  it('renders the redesigned directory using only preview-backed counts and profiles', async () => {
    renderMentorshipPage();

    expect(await screen.findByRole('heading', {
      name: /Find a mentor\.\s*Shape your future\./,
    })).toBeVisible();
    expect(screen.getByText(/Fictional preview data only/)).toBeVisible();
    expect(screen.getByRole('region', { name: 'Fictional directory counts' }))
      .toHaveTextContent('4');
    expect(screen.getByRole('heading', { name: 'Explore mentors by expertise' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'Featured mentors' })).toBeVisible();
    expect(screen.getByRole('heading', { name: 'How mentorship works here' })).toBeVisible();
    expect(screen.getAllByRole('article')).toHaveLength(10);
    expect(screen.getByRole('link', {
      name: "View Nia Adusei's fictional mentor profile",
    })).toHaveAttribute('href', '/mentorship/mentor-nia-adusei');
    expect(screen.queryByText(/match|next available slot|rating/i)).not.toBeInTheDocument();
  });

  it('searches profiles and clears the query with Escape', async () => {
    const { user } = renderMentorshipPage();
    const search = screen.getByRole('searchbox', {
      name: 'Search mentors by name, role, company, expertise, industry, or location',
    });

    await screen.findByRole('heading', { name: 'Featured mentors' });
    await user.type(search, 'Tariq');

    expect(screen.getByRole('heading', { name: 'Tariq Owusu' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Nia Adusei' })).not.toBeInTheDocument();
    expect(screen.getByText('1 of 4 preview mentors')).toBeVisible();

    await user.keyboard('{Escape}');
    expect(search).toHaveValue('');
    expect(screen.getAllByRole('article')).toHaveLength(10);
  });

  it('uses industry cards and dropdown filters to narrow and reset the directory', async () => {
    const { user } = renderMentorshipPage();
    await screen.findByRole('heading', { name: 'Featured mentors' });

    const healthData = screen.getByRole('button', { name: /Health data/ });
    await user.click(healthData);
    expect(healthData).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('heading', { name: 'Ama Serwaa' })).toBeVisible();
    expect(screen.queryByRole('heading', { name: 'Nia Adusei' })).not.toBeInTheDocument();

    await user.selectOptions(
      screen.getByRole('combobox', { name: 'Industry' }),
      'Public health',
    );
    expect(screen.getByText('1 of 4 preview mentors')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(screen.getAllByRole('article')).toHaveLength(10);
    expect(healthData).toHaveAttribute('aria-pressed', 'false');
  });

  it('preserves the grid and list display controls', async () => {
    const { user } = renderMentorshipPage();
    await screen.findByRole('heading', { name: 'Featured mentors' });

    const profileGrid = document.querySelector('.mentorship-profile-grid');
    const gridView = screen.getByRole('button', { name: 'Grid view' });
    const listView = screen.getByRole('button', { name: 'List view' });

    expect(listView).toHaveAttribute('aria-pressed', 'true');
    await user.click(gridView);
    expect(gridView).toHaveAttribute('aria-pressed', 'true');
    expect(profileGrid).not.toHaveClass('mentorship-profile-grid--list');
    await user.click(listView);
    expect(listView).toHaveAttribute('aria-pressed', 'true');
    expect(profileGrid).toHaveClass('mentorship-profile-grid--list');
    expect(within(screen.getByRole('region', { name: 'Fictional directory counts' }))
      .getByText('4')).toBeVisible();
  });
});
