// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import {
  act,
  cleanup,
  render,
  screen,
  waitFor,
  within,
} from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import {
  Link,
  MemoryRouter,
  Route,
  Routes,
} from 'react-router-dom';
import OpportunitiesPage from '../../pages/OpportunitiesPage.jsx';
import {
  createOpportunitiesPreviewService,
  OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY,
} from './opportunitiesService.js';
import { opportunitiesPreviewData } from './opportunitiesPreviewData.js';

beforeEach(() => {
  window.localStorage.removeItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY);
});

afterEach(() => {
  cleanup();
  window.localStorage.removeItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY);
});

function renderPage(service = createOpportunitiesPreviewService()) {
  return {
    service,
    user: userEvent.setup(),
    ...render(
      <MemoryRouter>
        <OpportunitiesPage service={service} />
      </MemoryRouter>,
    ),
  };
}

async function openOpportunityDetails(user, title) {
  const detailsButtons = await screen.findAllByRole('button', {
    name: `View details for ${title}`,
  });
  await user.click(detailsButtons[detailsButtons.length - 1]);
  return screen.findByRole('dialog', { name: title });
}

describe('Opportunities page preview experience', () => {
  it('shows loading, all opportunities by default, and clear compensation periods', async () => {
    let resolveLoad;
    const baseService = createOpportunitiesPreviewService();
    const service = {
      ...baseService,
      getOpportunitiesPreview: vi.fn(() => new Promise(resolve => {
        resolveLoad = resolve;
      })),
    };
    renderPage(service);

    expect(screen.getByRole('status')).toHaveTextContent('Loading fictional opportunities');
    await act(async () => {
      resolveLoad(await baseService.getOpportunitiesPreview());
    });

    expect(await screen.findByRole('heading', { name: 'Explore Career Opportunities' })).toBeVisible();
    expect(screen.getByRole('tab', { name: /All opportunities/ })).toHaveTextContent('16');
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('3');
    expect(screen.getByRole('tab', { name: /Applications/ })).toHaveTextContent('1');
    expect(screen.getByText(/monthly and fixed amounts are not converted/i)).toBeVisible();
    expect(screen.getByText(/Stipend · USD 850–1,100 per month/)).toBeVisible();
  });

  it('filters by category and sector, searches results, and clears filters', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await user.selectOptions(screen.getByRole('combobox', { name: 'Category' }), 'scholarship');
    const results = within(screen.getByRole('tabpanel'));
    expect(results.getByRole('heading', { name: 'Applied Research Scholarship' })).toBeVisible();
    expect(results.getByRole('heading', { name: 'Open Learning Materials Grant' })).toBeVisible();
    expect(results.queryByRole('heading', { name: 'Platform Engineer' })).not.toBeInTheDocument();

    await user.selectOptions(screen.getByRole('combobox', { name: 'Sector' }), 'healthcare');
    expect(results.getByRole('heading', { name: 'Applied Research Scholarship' })).toBeVisible();
    expect(results.getByRole('heading', { name: 'Public Health Methods Scholarship' })).toBeVisible();
    expect(results.queryByRole('heading', { name: 'Open Learning Materials Grant' }))
      .not.toBeInTheDocument();

    await user.type(screen.getByRole('searchbox', {
      name: /Search opportunities by title/,
    }), 'sunroom');
    expect(results.getByRole('heading', { name: 'Public Health Methods Scholarship' })).toBeVisible();
    expect(results.queryByRole('heading', { name: 'Applied Research Scholarship' }))
      .not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Reset filters' }));
    expect(results.getByRole('heading', { name: 'Platform Engineer' })).toBeVisible();
  });

  it('switches tabs with accurate saved and application counts', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await user.click(screen.getByRole('tab', { name: /Saved/ }));
    expect(screen.getByRole('heading', { name: 'Saved opportunities' })).toBeVisible();
    const savedPanel = within(screen.getByRole('tabpanel'));
    expect(savedPanel.getByRole('heading', { name: 'Platform Engineer' })).toBeVisible();
    expect(savedPanel.getByRole('heading', { name: 'Product Design Intern' })).toBeVisible();
    expect(screen.getByText('Showing 1–3 of 3')).toBeVisible();

    await user.click(screen.getByRole('tab', { name: /Applications/ }));
    expect(screen.getByRole('heading', { name: 'Application previews' })).toBeVisible();
    expect(within(screen.getByRole('tabpanel'))
      .getByRole('heading', { name: 'Software Quality Intern' })).toBeVisible();
    expect(screen.getByText('Showing 1–1 of 1')).toBeVisible();
  });

  it('supports quick filters, sorting, and bounded pagination controls', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await user.click(within(screen.getByRole('group', {
      name: 'Quick opportunity filters',
    })).getByRole('button', { name: 'Internships' }));
    const results = within(screen.getByRole('tabpanel'));
    expect(results.getByRole('heading', { name: 'Product Design Intern' })).toBeVisible();
    expect(results.getByRole('heading', { name: 'Software Quality Intern' })).toBeVisible();
    expect(screen.getByText('Showing 1–3 of 3')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'All opportunities' }));
    await user.selectOptions(screen.getByRole('combobox', { name: 'Sort by' }), 'title');
    expect(results.getByRole('heading', { name: 'Applied Research Scholarship' })).toBeVisible();
    expect(screen.getByText('Page 1 of 3')).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Next page' }));
    expect(screen.getByText('Page 2 of 3')).toBeVisible();
    expect(results.getByRole('heading', { name: 'Junior Finance Analyst' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Previous page' })).toBeEnabled();
  });

  it('saves and unsaves a listing with updated tab counts and status feedback', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await user.click(screen.getByRole('button', { name: 'Unsave Platform Engineer' }));
    expect(await screen.findByRole('button', { name: 'Save Platform Engineer' })).toBeVisible();
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('2');
    expect(screen.getByRole('status')).toHaveTextContent('removed from saved items in this preview');

    await user.click(screen.getByRole('button', { name: 'Save Platform Engineer' }));
    expect(await screen.findByRole('button', { name: 'Unsave Platform Engineer' })).toBeVisible();
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('3');
  });

  it('dismisses an illustrative recommendation and announces the preview action', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await user.click(screen.getByRole('button', {
      name: 'Dismiss recommendation for Platform Engineer',
    }));

    await waitFor(() => {
      expect(screen.queryByRole('button', {
        name: 'Dismiss recommendation for Platform Engineer',
      })).not.toBeInTheDocument();
    });
    expect(screen.getByRole('status')).toHaveTextContent('Recommendation dismissed in this preview only');
  });

  it('opens the details dialog, traps keyboard focus, closes with Escape, and restores focus', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    const detailsButtons = screen.getAllByRole('button', {
      name: 'View details for Platform Engineer',
    });
    const trigger = detailsButtons[detailsButtons.length - 1];
    await user.click(trigger);
    const dialog = await screen.findByRole('dialog', { name: 'Platform Engineer' });
    const closeButton = screen.getByRole('button', { name: 'Close opportunity details' });
    expect(closeButton).toHaveFocus();

    await user.keyboard('{Shift>}{Tab}{/Shift}');
    expect(screen.getByRole('textbox', {
      name: 'Note for a fictional referral preview',
    })).toHaveFocus();
    await user.keyboard('{Tab}');
    expect(closeButton).toHaveFocus();

    await user.keyboard('{Escape}');
    expect(dialog).not.toBeInTheDocument();
    expect(trigger).toHaveFocus();
  });

  it('records application and referral previews from the details dialog', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });
    await openOpportunityDetails(user, 'Platform Engineer');

    await user.click(screen.getByRole('button', {
      name: 'Preview application for Platform Engineer',
    }));
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Application for Platform Engineer is marked in this preview only',
    );

    await user.type(screen.getByRole('textbox', {
      name: 'Note for a fictional referral preview',
    }), 'Could you share more about the role?');
    await user.click(screen.getByRole('button', { name: 'Preview referral note' }));
    expect(await screen.findByRole('status')).toHaveTextContent(
      'Referral note previewed. No message was sent to an alumnus.',
    );

    await user.click(screen.getByRole('button', { name: 'Close opportunity details' }));
    await user.click(screen.getByRole('tab', { name: /Applications/ }));
    expect(screen.getByRole('tab', { name: /Applications/ })).toHaveTextContent('2');
    expect(within(screen.getByRole('tabpanel'))
      .getByRole('heading', { name: 'Platform Engineer' })).toBeVisible();
  });

  it('shows load errors and retries after a failed request', async () => {
    const baseService = createOpportunitiesPreviewService();
    const service = {
      ...baseService,
      getOpportunitiesPreview: vi.fn()
        .mockRejectedValueOnce(new Error('Preview fixture unavailable.'))
        .mockImplementation(() => baseService.getOpportunitiesPreview()),
    };
    const { user } = renderPage(service);

    expect(await screen.findByRole('alert')).toHaveTextContent('Preview fixture unavailable.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(await screen.findByRole('heading', { name: 'Explore Career Opportunities' })).toBeVisible();
    expect(service.getOpportunitiesPreview).toHaveBeenCalledTimes(2);
  });

  it('keeps controls accessible and does not expose unsupported posting actions', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    expect(screen.getByRole('searchbox', { name: /Search opportunities/ })).toBeVisible();
    expect(screen.getByRole('combobox', { name: 'Arrangement' })).toBeVisible();
    expect(screen.getByRole('combobox', { name: 'Experience level' })).toBeVisible();
    expect(screen.getByRole('combobox', { name: 'Endorsement' })).toBeVisible();
    expect(screen.getByRole('button', { name: 'Post an Opportunity' })).toBeDisabled();
    expect(screen.getByText('Posting is not available in this fictional preview.')).toBeVisible();

    const firstTab = screen.getByRole('tab', { name: /All opportunities/ });
    firstTab.focus();
    await user.keyboard('{End}');
    expect(screen.getByRole('tab', { name: /Applications/ })).toHaveFocus();
    expect(screen.getByRole('tab', { name: /Applications/ })).toHaveAttribute('aria-selected', 'true');
  });

  it('shows live preview counts and keeps category chips synchronized with filters', async () => {
    const { user } = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    expect(screen.getByRole('region', { name: 'Opportunity summary' })).toHaveTextContent(
      'Sample opportunities16Saved in preview3Application previews1',
    );

    const internshipsChip = within(screen.getByRole('region', {
      name: 'Opportunity categories',
    })).getByRole('button', { name: 'Internships' });
    await user.click(internshipsChip);

    expect(internshipsChip).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('combobox', { name: 'Category' })).toHaveValue('internship');
    expect(within(screen.getByRole('tabpanel'))
      .getByRole('heading', { name: 'Product Design Intern' })).toBeVisible();
  });

  it('persists saved and unsaved bookmark state across remounts in local preview mode', async () => {
    const firstRender = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await firstRender.user.click(
      screen.getByRole('button', { name: 'Unsave Platform Engineer' }),
    );
    await screen.findByRole('button', { name: 'Save Platform Engineer' });

    firstRender.unmount();

    const secondRender = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    const saveAfterReload = screen.getByRole('button', { name: 'Save Platform Engineer' });
    expect(saveAfterReload).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('2');

    await secondRender.user.click(saveAfterReload);
    await screen.findByRole('button', { name: 'Unsave Platform Engineer' });

    secondRender.unmount();

    renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });
    expect(
      screen.getByRole('button', { name: 'Unsave Platform Engineer' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('3');
  });

  it('persists saving a newly bookmarked opportunity across a simulated refresh', async () => {
    const firstRender = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await firstRender.user.click(
      screen.getByRole('button', { name: 'Save Software Quality Intern' }),
    );
    expect(
      await screen.findByRole('button', { name: 'Unsave Software Quality Intern' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('4');

    const storedIds = JSON.parse(
      window.localStorage.getItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY),
    );
    expect(storedIds).toContain('opp-cloudberry-software-intern');

    firstRender.unmount();

    const refreshedRender = renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });
    expect(
      screen.getByRole('button', { name: 'Unsave Software Quality Intern' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('4');

    await refreshedRender.user.click(screen.getByRole('tab', { name: /Saved/ }));
    expect(
      within(screen.getByRole('tabpanel')).getByRole('heading', { name: 'Software Quality Intern' }),
    ).toBeVisible();
  });

  it('keeps saved bookmark state consistent when navigating away and returning', async () => {
    const service = createOpportunitiesPreviewService();
    const user = userEvent.setup();
    render(
      <MemoryRouter initialEntries={['/opportunities']}>
        <nav aria-label="Test navigation">
          <Link to="/dashboard">Dashboard</Link>
          <Link to="/opportunities">Opportunities</Link>
        </nav>
        <Routes>
          <Route path="/opportunities" element={<OpportunitiesPage service={service} />} />
          <Route path="/dashboard" element={<h1>Dashboard stub</h1>} />
        </Routes>
      </MemoryRouter>,
    );

    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });
    await user.click(screen.getByRole('button', { name: 'Save Software Quality Intern' }));
    await screen.findByRole('button', { name: 'Unsave Software Quality Intern' });

    await user.click(screen.getByRole('link', { name: 'Dashboard' }));
    expect(await screen.findByRole('heading', { name: 'Dashboard stub' })).toBeVisible();

    await user.click(screen.getByRole('link', { name: 'Opportunities' }));
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });
    expect(
      screen.getByRole('button', { name: 'Unsave Software Quality Intern' }),
    ).toHaveAttribute('aria-pressed', 'true');
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('4');
  });

  it('does not fall back to localStorage when a backend bookmark request fails', async () => {
    const backendService = createOpportunitiesPreviewService(opportunitiesPreviewData, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: {
        async request(_path, options = {}) {
          if (options.method === 'GET') {
            return {
              opportunities: [
                { ...opportunitiesPreviewData.opportunities[1], saved: false },
              ],
            };
          }
          throw new Error('Server rejected bookmark update');
        },
      },
    });
    const { user } = renderPage(backendService);
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    await user.click(screen.getByRole('button', { name: 'Save Junior Finance Analyst' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('Server rejected bookmark update');
    expect(
      screen.getByRole('button', { name: 'Save Junior Finance Analyst' }),
    ).toHaveAttribute('aria-pressed', 'false');
    expect(screen.getByRole('tab', { name: /Saved/ })).toHaveTextContent('0');
    expect(window.localStorage.getItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY)).toBeNull();
  });

  it('accurately discloses localStorage persistence for bookmarks in preview mode', async () => {
    renderPage();
    await screen.findByRole('heading', { name: 'Explore Career Opportunities' });

    const notice = screen.getByRole('complementary', { name: 'Preview data notice' });
    expect(notice).toHaveTextContent(/Saved bookmarks persist in this browser only/i);
    expect(notice).toHaveTextContent(/nothing is sent to a backend/i);
  });

  it('switches status wording honestly when backend listings are returned', async () => {
    const backendService = createOpportunitiesPreviewService(opportunitiesPreviewData, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: {
        async request() {
          return {
            opportunities: [
              { ...opportunitiesPreviewData.opportunities[0], saved: true },
            ],
          };
        },
      },
    });
    renderPage(backendService);

    expect(await screen.findByRole('complementary', { name: 'Backend data notice' }))
      .toHaveTextContent('API configured.');
    expect(screen.getByRole('region', { name: 'Opportunity summary' })).toHaveTextContent(
      'Opportunities1Saved1Application previews0',
    );
    expect(screen.getByText('Backend listings')).toBeVisible();
    expect(screen.getByText('Posting is not available in this frontend yet.')).toBeVisible();
    expect(screen.getByRole('button', { name: 'Post an Opportunity' })).toBeDisabled();
  });
});
