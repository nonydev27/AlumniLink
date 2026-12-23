// @vitest-environment jsdom
import '@testing-library/jest-dom/vitest';
import { afterEach, describe, expect, it } from 'vitest';
import { cleanup, render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import Topbar from './Topbar.jsx';
import ProfileDropdown from './ProfileDropdown.jsx';
import { searchGlobalPreview } from './globalSearchModel.js';

afterEach(() => {
  cleanup();
});

describe('globalSearchModel', () => {
  it('returns empty groups for blank queries', () => {
    expect(searchGlobalPreview('   ')).toEqual({
      query: '',
      totalCount: 0,
      groups: [],
    });
  });

  it('finds matching alumni, skills, and opportunities from preview data', () => {
    const alumniRes = searchGlobalPreview('Priya');
    expect(alumniRes.groups.some(g => g.key === 'alumni' && g.items.some(i => i.to === '/explore/explore-priya-sharma'))).toBe(true);

    const skillRes = searchGlobalPreview('Distributed Systems');
    expect(skillRes.groups.some(g => g.key === 'skills')).toBe(true);

    const oppRes = searchGlobalPreview('Platform Engineer');
    expect(oppRes.groups.some(g => g.key === 'opportunities' && g.items.some(i => i.to.startsWith('/opportunities?q=')))).toBe(true);
  });

  it('supports exact, partial, and case-insensitive skill matches', () => {
    const exactRes = searchGlobalPreview('Distributed Systems');
    const exactSkills = exactRes.groups.find(g => g.key === 'skills')?.items ?? [];
    expect(exactSkills.some(item => item.title === 'Distributed Systems')).toBe(true);

    const partialRes = searchGlobalPreview('Distribut');
    const partialSkills = partialRes.groups.find(g => g.key === 'skills')?.items ?? [];
    expect(partialSkills.some(item => item.title === 'Distributed Systems')).toBe(true);

    const caseRes = searchGlobalPreview('fIgMa ToKeNs');
    const caseSkills = caseRes.groups.find(g => g.key === 'skills')?.items ?? [];
    expect(caseSkills.some(item => item.title === 'Figma Tokens')).toBe(true);
  });

  it('collects skills from Explore, Mentorship, and Connections preview datasets', () => {
    // Explore skills
    const exploreSkill = searchGlobalPreview('Bioethics').groups.find(g => g.key === 'skills')?.items ?? [];
    expect(exploreSkill.some(item => item.title === 'Bioethics')).toBe(true);

    // Mentorship expertise
    const mentorExpertise = searchGlobalPreview('Portfolio development').groups.find(g => g.key === 'skills')?.items ?? [];
    expect(mentorExpertise.some(item => item.title === 'Portfolio development')).toBe(true);

    // Connections tags
    const connectionTag = searchGlobalPreview('Embedded Systems').groups.find(g => g.key === 'skills')?.items ?? [];
    expect(connectionTag.some(item => item.title === 'Embedded Systems')).toBe(true);
  });

  it('returns empty results when searching for skills absent from preview datasets', () => {
    expect(searchGlobalPreview('React')).toEqual({
      query: 'React',
      totalCount: 0,
      groups: [],
    });
    expect(searchGlobalPreview('JavaScript')).toEqual({
      query: 'JavaScript',
      totalCount: 0,
      groups: [],
    });
  });
});

describe('Topbar global search', () => {
  it('shows grouped results, supports clear, Escape, and navigates on click', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Routes>
          <Route
            path="*"
            element={
              <Topbar
                isMobileNavOpen={false}
                menuButtonRef={{ current: null }}
                onMenuClick={() => {}}
                pageTitle="Dashboard"
                unreadCount={2}
              />
            }
          />
        </Routes>
      </MemoryRouter>
    );

    const input = screen.getByRole('combobox', { name: /search alumni, members, skills or opportunities/i });
    await user.type(input, 'Priya');
    expect(screen.getByRole('listbox')).toBeInTheDocument();
    expect(screen.getByText('Priya Sharma')).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('listbox')).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear search/i }));
    expect(input).toHaveValue('');

    await user.type(input, 'zzzznomatch');
    expect(screen.getByText(/no matching alumni, skills, or opportunities found/i)).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /clear search/i }));
    await user.type(input, 'React');
    expect(screen.getByText(/no matching alumni, skills, or opportunities found/i)).toBeInTheDocument();
  });

  it('distinguishes local preview from API configured without claiming a live connection', () => {
    const { rerender } = render(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Topbar
          isMobileNavOpen={false}
          menuButtonRef={{ current: null }}
          onMenuClick={() => {}}
          pageTitle="Dashboard"
          unreadCount={0}
          isBackendConfigured={false}
        />
      </MemoryRouter>
    );

    const previewBadge = screen.getByRole('status', { name: 'Local preview; no backend connected' });
    expect(previewBadge).toHaveTextContent('Local preview');

    rerender(
      <MemoryRouter initialEntries={['/dashboard']}>
        <Topbar
          isMobileNavOpen={false}
          menuButtonRef={{ current: null }}
          onMenuClick={() => {}}
          pageTitle="Dashboard"
          unreadCount={0}
          isBackendConfigured
        />
      </MemoryRouter>
    );

    const configuredBadge = screen.getByRole('status', {
      name: 'Backend API configured; live connection is not verified',
    });
    expect(configuredBadge).toHaveTextContent('API configured');
    expect(configuredBadge).not.toHaveTextContent(/connected/i);
  });
});

describe('ProfileDropdown', () => {
  it('opens menu with profile links, shows honest sign-out notice, and closes on Escape', async () => {
    const user = userEvent.setup();
    render(
      <MemoryRouter>
        <ProfileDropdown />
      </MemoryRouter>
    );

    const trigger = screen.getByRole('button', { name: /open profile menu/i });
    await user.click(trigger);

    expect(screen.getByRole('menu', { name: /profile menu/i })).toBeInTheDocument();
    expect(screen.getByRole('menuitem', { name: /my profile/i })).toHaveAttribute('href', '/profile');
    expect(screen.getByRole('menuitem', { name: /settings/i })).toHaveAttribute('href', '/settings');
    expect(screen.getByRole('menuitem', { name: /dashboard/i })).toHaveAttribute('href', '/dashboard');

    await user.click(screen.getByRole('menuitem', { name: /sign out/i }));
    expect(screen.getByText(/sign out is unavailable in local preview mode/i)).toBeInTheDocument();

    await user.keyboard('{Escape}');
    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });
});
