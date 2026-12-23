import { ApiError } from '../../api/ApiError.js';
import { apiClient as defaultApiClient } from '../../api/client.js';
import { apiConfig as defaultApiConfig } from '../../api/config.js';

export const MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY = 'alumnilink.mentorship.requestPreviews.v1';

export const LOCAL_MENTORSHIP_REQUEST_STATUS = Object.freeze({
  NONE: 'none',
  PREVIEWED: 'previewed',
});

export const BACKEND_MENTORSHIP_REQUEST_STATUSES = Object.freeze({
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  REJECTED: 'rejected',
  WITHDRAWN: 'withdrawn',
});

const VALID_BACKEND_STATUSES = new Set(Object.values(BACKEND_MENTORSHIP_REQUEST_STATUSES));

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('Mentorship request status operation was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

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

function normalizeMentorId(mentorId) {
  return typeof mentorId === 'string' ? mentorId.trim() : '';
}

function readPreviewMap(storage) {
  if (!storage) return {};
  try {
    const raw = storage.getItem(MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY);
    if (!raw) return {};
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : {};
  } catch {
    return {};
  }
}

function writePreviewMap(storage, map) {
  if (!storage) return;
  try {
    storage.setItem(MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY, JSON.stringify(map));
  } catch {
    // Ignore storage quota or restricted-environment errors in preview mode.
  }
}

function createEmptyStatus(mentorId) {
  return Object.freeze({
    mentorId,
    status: LOCAL_MENTORSHIP_REQUEST_STATUS.NONE,
    source: 'none',
    isLocalPreview: false,
    isBackendConfirmed: false,
    updatedAt: null,
    notice: '',
  });
}

function createLocalPreviewStatus(mentorId, updatedAt) {
  return Object.freeze({
    mentorId,
    status: LOCAL_MENTORSHIP_REQUEST_STATUS.PREVIEWED,
    source: 'local-preview',
    isLocalPreview: true,
    isBackendConfirmed: false,
    updatedAt: updatedAt || null,
    notice: 'Local preview only — saved in this browser for preview purposes. Nothing was sent to a mentor or server.',
  });
}

function normalizeBackendStatus(mentorId, backendRecord) {
  if (!backendRecord || typeof backendRecord !== 'object') return null;

  const rawStatus = typeof backendRecord.status === 'string'
    ? backendRecord.status.trim().toLowerCase()
    : '';

  if (!VALID_BACKEND_STATUSES.has(rawStatus)) return null;

  return Object.freeze({
    mentorId,
    status: rawStatus,
    source: 'backend',
    isLocalPreview: false,
    isBackendConfirmed: true,
    updatedAt: typeof backendRecord.updatedAt === 'string' ? backendRecord.updatedAt : null,
    notice: typeof backendRecord.notice === 'string' ? backendRecord.notice : '',
  });
}

/**
 * Creates a mentorship request repository/service separating persistence from UI components.
 * - In local preview mode (or when no backend contract is configured), stores "previewed"
 *   status per mentor ID in localStorage and keeps it distinct from real backend statuses.
 * - When backend integration is configured with a confirmed backendAdapter, backend statuses
 *   (pending, accepted, rejected, withdrawn) take precedence over local preview entries.
 */
export function createMentorshipRequestService({
  config = defaultApiConfig,
  apiClient = defaultApiClient,
  storage = getDefaultStorage(),
  backendAdapter = null,
} = {}) {
  const isBackendReady = () => Boolean(config?.isConfigured && backendAdapter);

  async function getRequestStatus(mentorId, { signal } = {}) {
    throwIfAborted(signal);
    const id = normalizeMentorId(mentorId);
    if (!id) return createEmptyStatus('');

    if (isBackendReady() && typeof backendAdapter.getRequestStatus === 'function') {
      const backendRecord = await backendAdapter.getRequestStatus(id, { apiClient, signal });
      throwIfAborted(signal);
      const normalized = normalizeBackendStatus(id, backendRecord);
      if (normalized) return normalized;
    }

    await Promise.resolve();
    throwIfAborted(signal);

    const previewMap = readPreviewMap(storage);
    const entry = previewMap[id];
    if (entry && entry.status === LOCAL_MENTORSHIP_REQUEST_STATUS.PREVIEWED) {
      return createLocalPreviewStatus(id, entry.updatedAt);
    }

    return createEmptyStatus(id);
  }

  async function markRequestPreviewed(mentorId, { signal } = {}) {
    throwIfAborted(signal);
    const id = normalizeMentorId(mentorId);
    if (!id) {
      throw new TypeError('A valid mentor ID is required to record a request preview.');
    }

    await Promise.resolve();
    throwIfAborted(signal);

    const updatedAt = new Date().toISOString();
    const previewMap = readPreviewMap(storage);
    previewMap[id] = {
      status: LOCAL_MENTORSHIP_REQUEST_STATUS.PREVIEWED,
      updatedAt,
    };
    writePreviewMap(storage, previewMap);

    return createLocalPreviewStatus(id, updatedAt);
  }

  async function submitRequest(mentorId, payload, { signal } = {}) {
    throwIfAborted(signal);
    const id = normalizeMentorId(mentorId);
    if (!id) {
      throw new TypeError('A valid mentor ID is required to submit a mentorship request.');
    }

    if (!config?.isConfigured) {
      throw new ApiError({
        type: 'configuration',
        code: 'MENTORSHIP_BACKEND_NOT_CONFIGURED',
        message: 'Real mentorship request submission is not available until the backend API contract is configured.',
      });
    }

    const backendRecord = backendAdapter && typeof backendAdapter.submitRequest === 'function'
      ? await backendAdapter.submitRequest(id, payload, { apiClient, signal })
      : await apiClient.request('/api/v1/mentorship/request', {
        method: 'POST',
        body: { mentorId: id, ...(payload && typeof payload === 'object' ? payload : {}) },
        signal,
      });
    throwIfAborted(signal);
    const normalized = normalizeBackendStatus(id, backendRecord);
    if (!normalized) {
      return Object.freeze({
        mentorId: id,
        status: BACKEND_MENTORSHIP_REQUEST_STATUSES.PENDING,
        source: 'backend',
        isLocalPreview: false,
        isBackendConfirmed: true,
        updatedAt: new Date().toISOString(),
        notice: '',
      });
    }

    return normalized;
  }

  return Object.freeze({
    getRequestStatus,
    markRequestPreviewed,
    submitRequest,
  });
}

export const mentorshipRequestService = createMentorshipRequestService();
