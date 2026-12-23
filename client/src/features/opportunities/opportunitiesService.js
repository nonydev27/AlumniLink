import { ApiError } from '../../api/ApiError.js';
import { apiClient as defaultApiClient } from '../../api/client.js';
import { apiConfig as defaultApiConfig } from '../../api/config.js';
import {
  createOpportunityPreviewState,
  dismissOpportunityRecommendation,
  getOpportunitySummary,
  getOpportunityTabCounts,
  normalizeOpportunitiesPreviewData,
  recordApplicationPreview,
  recordReferralPreview,
  toggleSavedOpportunity,
} from './opportunitiesModel.js';
import { opportunitiesPreviewData } from './opportunitiesPreviewData.js';

export const OPPORTUNITIES_ENDPOINTS = Object.freeze({
  LIST: '/api/v1/opportunities',
  TOGGLE_BOOKMARK: id => `/api/v1/opportunities/${encodeURIComponent(id)}/bookmark`,
  APPLY: id => `/api/v1/opportunities/${encodeURIComponent(id)}/apply`,
});

export const OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY = 'alumnilink.opportunities.savedPreview.v1';

const PREVIEW_NOTICE = 'Preview only: saved bookmarks persist in this browser. Application/referral previews and dismissals are temporary, and nothing is sent to a backend.';
const COMPENSATION_NOTICE = 'Compensation ranges are compared as entered; monthly and fixed amounts are not converted.';

function getDefaultStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readStoredSavedIds(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return null;
    return parsed
      .filter(item => typeof item === 'string' && item.trim().length > 0)
      .map(item => item.trim());
  } catch {
    return null;
  }
}

function writeStoredSavedIds(storage, savedIds) {
  if (!storage) return;
  try {
    storage.setItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY, JSON.stringify(savedIds));
  } catch {
    // Ignore storage quota or restricted-environment errors in preview mode.
  }
}

function removeStoredSavedIds(storage) {
  if (!storage) return;
  try {
    storage.removeItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY);
  } catch {
    // Ignore restricted-environment storage errors.
  }
}

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('Opportunities preview request was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

function invalidIdError(action, id) {
  const identifier = typeof id === 'string' && id.trim() ? id.trim() : 'invalid ID';
  const error = new Error(`Cannot ${action} opportunity preview for ${identifier}.`);
  error.name = 'NotFoundError';
  return error;
}

function getApplicationSummary(opportunities, state) {
  const summary = getOpportunitySummary(opportunities, state);
  return {
    count: summary.applicationCount,
    opportunityIds: summary.applicationOpportunities.map(opportunity => opportunity.id),
    applications: summary.applicationOpportunities,
    previewOnly: true,
    notice: PREVIEW_NOTICE,
    compensationNotice: COMPENSATION_NOTICE,
  };
}

export function createOpportunitiesPreviewService(
  initialData = opportunitiesPreviewData,
  { config = defaultApiConfig, client = defaultApiClient, storage = getDefaultStorage() } = {},
) {
  let data = null;
  let previewState = null;
  const isBackendConfigured = () => Boolean(config?.isConfigured);

  function ensureInitialized() {
    if (data) return;
    const normalized = normalizeOpportunitiesPreviewData(initialData);
    data = normalized;
    const storedSavedIds = isBackendConfigured() ? null : readStoredSavedIds(storage);
    const knownIds = new Set(normalized.opportunities.map(opportunity => opportunity.id));
    previewState = createOpportunityPreviewState(
      storedSavedIds
        ? {
          ...normalized.initialState,
          savedIds: storedSavedIds.filter(id => knownIds.has(id)),
        }
        : normalized.initialState,
    );
  }

  async function runPreviewRequest(signal, operation) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    ensureInitialized();
    return structuredClone(operation());
  }

  function findOpportunity(id, action) {
    const normalizedId = typeof id === 'string' ? id.trim() : '';
    const opportunity = data.opportunities.find(item => item.id === normalizedId);
    if (!opportunity) throw invalidIdError(action, id);
    return opportunity;
  }

  async function listOpportunities({ signal } = {}) {
    throwIfAborted(signal);
    if (isBackendConfigured()) {
      return client.request(OPPORTUNITIES_ENDPOINTS.LIST, { method: 'GET', signal });
    }
    return runPreviewRequest(signal, () => ({
      source: data.source,
      notice: data.notice,
      items: data.opportunities,
      count: data.opportunities.length,
      tabCounts: getOpportunityTabCounts(data.opportunities, previewState),
      previewOnly: true,
      previewNotice: PREVIEW_NOTICE,
      compensationNotice: COMPENSATION_NOTICE,
    }));
  }

  async function listRecommendations({ signal } = {}) {
    return runPreviewRequest(signal, () => {
      const dismissedIds = new Set(previewState.dismissedRecommendationIds);
      const items = data.recommendations
        .filter(recommendation => !dismissedIds.has(recommendation.id))
        .map(recommendation => ({
          ...recommendation,
          opportunity: data.opportunities.find(item => (
            item.id === recommendation.opportunityId
          )),
        }));

      return {
        items,
        count: items.length,
        previewOnly: true,
        notice: PREVIEW_NOTICE,
        compensationNotice: COMPENSATION_NOTICE,
      };
    });
  }

  async function listSavedOpportunities({ signal } = {}) {
    return runPreviewRequest(signal, () => {
      const summary = getOpportunitySummary(data.opportunities, previewState);
      return {
        items: summary.savedOpportunities,
        count: summary.savedCount,
        previewOnly: true,
        notice: PREVIEW_NOTICE,
        compensationNotice: COMPENSATION_NOTICE,
      };
    });
  }

  async function getApplicationPreviewSummary({ signal } = {}) {
    return runPreviewRequest(signal, () => (
      getApplicationSummary(data.opportunities, previewState)
    ));
  }

  async function getOpportunitiesPreview({ signal } = {}) {
    throwIfAborted(signal);
    if (isBackendConfigured()) {
      const response = await client.request(OPPORTUNITIES_ENDPOINTS.LIST, { method: 'GET', signal });
      const items = Array.isArray(response)
        ? response
        : Array.isArray(response?.opportunities)
          ? response.opportunities
          : Array.isArray(response?.items)
            ? response.items
            : [];
      const savedOpportunities = Array.isArray(response?.savedOpportunities)
        ? response.savedOpportunities
        : items.filter(item => item?.saved);
      const applications = Array.isArray(response?.applicationPreviewSummary?.applications)
        ? response.applicationPreviewSummary.applications
        : [];
      return {
        source: response?.source || 'backend',
        notice: response?.notice || '',
        opportunities: items,
        recommendations: Array.isArray(response?.recommendations) ? response.recommendations : [],
        savedOpportunities,
        applicationPreviewSummary: response?.applicationPreviewSummary || {
          count: applications.length,
          opportunityIds: applications.map(item => item.id),
          applications,
        },
        referralPreviewSummary: response?.referralPreviewSummary || { count: 0, referrals: [] },
        tabCounts: response?.tabCounts || {
          all: items.length,
          saved: savedOpportunities.length,
          applications: applications.length,
        },
        previewOnly: false,
        previewNotice: '',
        compensationNotice: COMPENSATION_NOTICE,
      };
    }

    return runPreviewRequest(signal, () => {
      const summary = getOpportunitySummary(data.opportunities, previewState);
      const dismissedIds = new Set(previewState.dismissedRecommendationIds);
      const recommendations = data.recommendations
        .filter(recommendation => !dismissedIds.has(recommendation.id))
        .map(recommendation => ({
          ...recommendation,
          opportunity: data.opportunities.find(item => (
            item.id === recommendation.opportunityId
          )),
        }));

      return {
        source: data.source,
        notice: data.notice,
        opportunities: data.opportunities,
        recommendations,
        savedOpportunities: summary.savedOpportunities,
        applicationPreviewSummary: getApplicationSummary(data.opportunities, previewState),
        referralPreviewSummary: {
          count: summary.referralPreviewCount,
          referrals: previewState.referralPreviews,
        },
        tabCounts: getOpportunityTabCounts(data.opportunities, previewState),
        previewOnly: true,
        previewNotice: PREVIEW_NOTICE,
        compensationNotice: COMPENSATION_NOTICE,
      };
    });
  }

  async function toggleSaved(id, { isBookmarked, signal } = {}) {
    throwIfAborted(signal);
    if (isBackendConfigured()) {
      const nextBookmarked = typeof isBookmarked === 'boolean' ? isBookmarked : true;
      const response = await client.request(OPPORTUNITIES_ENDPOINTS.TOGGLE_BOOKMARK(id), {
        method: 'POST',
        body: { isBookmarked: nextBookmarked },
        signal,
      });
      const resolvedSaved = typeof response?.isBookmarked === 'boolean'
        ? response.isBookmarked
        : typeof response?.saved === 'boolean'
          ? response.saved
          : nextBookmarked;
      return {
        ...(response && typeof response === 'object' ? response : {}),
        saved: resolvedSaved,
        previewOnly: false,
      };
    }

    return runPreviewRequest(signal, () => {
      const opportunity = findOpportunity(id, 'save');
      const normalizedId = opportunity.id;
      const wasSaved = previewState.savedIds.includes(normalizedId);
      previewState = toggleSavedOpportunity(previewState, normalizedId);
      writeStoredSavedIds(storage, previewState.savedIds);
      const summary = getOpportunitySummary(data.opportunities, previewState);

      return {
        opportunity,
        saved: !wasSaved,
        savedCount: summary.savedCount,
        tabCounts: getOpportunityTabCounts(data.opportunities, previewState),
        previewOnly: true,
        notice: PREVIEW_NOTICE,
        compensationNotice: COMPENSATION_NOTICE,
      };
    });
  }

  async function dismissRecommendation(id, { signal } = {}) {
    return runPreviewRequest(signal, () => {
      const recommendation = data.recommendations.find(item => item.id === id);
      if (!recommendation) throw invalidIdError('dismiss recommendation', id);

      previewState = dismissOpportunityRecommendation(previewState, recommendation.id);
      return {
        recommendationId: recommendation.id,
        dismissed: true,
        previewOnly: true,
        notice: PREVIEW_NOTICE,
        compensationNotice: COMPENSATION_NOTICE,
      };
    });
  }

  async function previewApplication(id, { signal } = {}) {
    return runPreviewRequest(signal, () => {
      const opportunity = findOpportunity(id, 'preview application');
      previewState = recordApplicationPreview(previewState, opportunity.id);
      const summary = getApplicationSummary(data.opportunities, previewState);

      return {
        opportunity,
        applicationCount: summary.count,
        previewOnly: true,
        notice: PREVIEW_NOTICE,
        compensationNotice: COMPENSATION_NOTICE,
      };
    });
  }

  async function previewReferral(opportunityId, message, { signal } = {}) {
    return runPreviewRequest(signal, () => {
      if (opportunityId !== null) findOpportunity(opportunityId, 'preview referral');
      if (typeof message !== 'string' || !message.trim()) {
        throw new TypeError('Referral preview message must be a non-empty string.');
      }

      const normalizedId = opportunityId === null
        ? null
        : opportunityId.trim();
      const normalizedMessage = message.trim();
      const previousCount = previewState.referralPreviews.length;
      previewState = recordReferralPreview(
        previewState,
        normalizedId,
        normalizedMessage,
      );
      if (previewState.referralPreviews.length === previousCount) {
        throw new TypeError('Referral preview could not be recorded.');
      }

      return {
        referralPreview: previewState.referralPreviews.at(-1),
        referralPreviewCount: previewState.referralPreviews.length,
        previewOnly: true,
        notice: PREVIEW_NOTICE,
        compensationNotice: COMPENSATION_NOTICE,
      };
    });
  }

  async function submitApplication(id, applicationData = {}, { signal } = {}) {
    throwIfAborted(signal);
    if (!isBackendConfigured()) {
      throw new ApiError({
        type: 'configuration',
        code: 'OPPORTUNITIES_BACKEND_NOT_CONFIGURED',
        message: 'Real opportunity application submission requires a configured backend.',
      });
    }

    return client.request(OPPORTUNITIES_ENDPOINTS.APPLY(id), {
      method: 'POST',
      body: applicationData,
      signal,
    });
  }

  function reset() {
    data = null;
    previewState = null;
    removeStoredSavedIds(storage);
  }

  return Object.freeze({
    listOpportunities,
    listRecommendations,
    listSavedOpportunities,
    getApplicationPreviewSummary,
    getOpportunitiesPreview,
    toggleSaved,
    dismissRecommendation,
    previewApplication,
    submitApplication,
    previewReferral,
    reset,
  });
}

export const opportunitiesPreviewService = createOpportunitiesPreviewService();
