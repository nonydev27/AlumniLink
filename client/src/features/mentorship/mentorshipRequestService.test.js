// @vitest-environment jsdom

import { describe, expect, it, vi } from 'vitest';
import { ApiError } from '../../api/ApiError.js';
import {
  BACKEND_MENTORSHIP_REQUEST_STATUSES,
  createMentorshipRequestService,
  LOCAL_MENTORSHIP_REQUEST_STATUS,
  MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY,
} from './mentorshipRequestService.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
}

describe('mentorshipRequestService', () => {
  it('returns none when no preview or backend record exists', async () => {
    const storage = createMemoryStorage();
    const service = createMentorshipRequestService({
      config: { baseUrl: '', isConfigured: false },
      storage,
    });

    const status = await service.getRequestStatus('mentor-nia-adusei');
    expect(status).toEqual({
      mentorId: 'mentor-nia-adusei',
      status: LOCAL_MENTORSHIP_REQUEST_STATUS.NONE,
      source: 'none',
      isLocalPreview: false,
      isBackendConfirmed: false,
      updatedAt: null,
      notice: '',
    });
  });

  it('persists local preview status per mentor ID across service instances', async () => {
    const storage = createMemoryStorage();
    const firstService = createMentorshipRequestService({
      config: { baseUrl: '', isConfigured: false },
      storage,
    });

    const recorded = await firstService.markRequestPreviewed('mentor-nia-adusei');
    expect(recorded.status).toBe(LOCAL_MENTORSHIP_REQUEST_STATUS.PREVIEWED);
    expect(recorded.source).toBe('local-preview');
    expect(recorded.isLocalPreview).toBe(true);
    expect(recorded.isBackendConfirmed).toBe(false);

    // Simulate reload with a fresh service instance reading the same storage
    const reloadedService = createMentorshipRequestService({
      config: { baseUrl: '', isConfigured: false },
      storage,
    });

    const restoredNia = await reloadedService.getRequestStatus('mentor-nia-adusei');
    const restoredOther = await reloadedService.getRequestStatus('mentor-ama-serwaa');
    expect(restoredNia.status).toBe('previewed');
    expect(restoredNia.isLocalPreview).toBe(true);
    expect(restoredOther.status).toBe('none');
    expect(restoredOther.isLocalPreview).toBe(false);
  });

  it('handles corrupt localStorage data safely without throwing', async () => {
    const storage = createMemoryStorage({
      [MENTORSHIP_REQUEST_PREVIEW_STORAGE_KEY]: '{not-valid-json',
    });
    const service = createMentorshipRequestService({
      config: { baseUrl: '', isConfigured: false },
      storage,
    });

    const status = await service.getRequestStatus('mentor-nia-adusei');
    expect(status.status).toBe('none');
  });

  it('rejects real submission honestly when backend integration is not configured', async () => {
    const service = createMentorshipRequestService({
      config: { baseUrl: '', isConfigured: false },
      storage: createMemoryStorage(),
    });

    await expect(
      service.submitRequest('mentor-nia-adusei', { message: 'Hello' }),
    ).rejects.toMatchObject({
      name: 'ApiError',
      type: 'configuration',
      code: 'MENTORSHIP_BACKEND_NOT_CONFIGURED',
    });
    await expect(
      service.submitRequest('mentor-nia-adusei', { message: 'Hello' }),
    ).rejects.toBeInstanceOf(ApiError);
  });

  it('gives backend statuses precedence over local preview data when backend is configured', async () => {
    const storage = createMemoryStorage();
    const fakeApiClient = { request: vi.fn() };
    const backendAdapter = {
      getRequestStatus: vi.fn().mockResolvedValue({
        status: BACKEND_MENTORSHIP_REQUEST_STATUSES.PENDING,
        updatedAt: '2026-12-02T10:00:00Z',
      }),
      submitRequest: vi.fn().mockResolvedValue({
        status: BACKEND_MENTORSHIP_REQUEST_STATUSES.ACCEPTED,
        updatedAt: '2026-12-02T10:05:00Z',
      }),
    };

    const service = createMentorshipRequestService({
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      apiClient: fakeApiClient,
      storage,
      backendAdapter,
    });

    // Even if a local preview exists in storage, backend takes precedence
    await service.markRequestPreviewed('mentor-nia-adusei');
    const status = await service.getRequestStatus('mentor-nia-adusei');
    expect(status.status).toBe('pending');
    expect(status.source).toBe('backend');
    expect(status.isBackendConfirmed).toBe(true);
    expect(status.isLocalPreview).toBe(false);
    expect(backendAdapter.getRequestStatus).toHaveBeenCalledWith(
      'mentor-nia-adusei',
      expect.objectContaining({ apiClient: fakeApiClient }),
    );

    const submitted = await service.submitRequest('mentor-nia-adusei', { message: 'Hello' });
    expect(submitted.status).toBe('accepted');
    expect(submitted.isBackendConfirmed).toBe(true);
    expect(backendAdapter.submitRequest).toHaveBeenCalledWith(
      'mentor-nia-adusei',
      { message: 'Hello' },
      expect.objectContaining({ apiClient: fakeApiClient }),
    );
  });

  it('calls POST /api/v1/mentorship/request on explicit submitRequest when configured, and never on markRequestPreviewed', async () => {
    const request = vi.fn().mockResolvedValue({ status: 'pending' });
    const service = createMentorshipRequestService({
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      apiClient: { request },
      storage: createMemoryStorage(),
    });

    await service.markRequestPreviewed('mentor-nia-adusei');
    expect(request).not.toHaveBeenCalled();

    const submitted = await service.submitRequest('mentor-nia-adusei', { message: 'Guidance request' });
    expect(submitted.status).toBe('pending');
    expect(submitted.isBackendConfirmed).toBe(true);
    expect(request).toHaveBeenCalledWith('/api/v1/mentorship/request', {
      method: 'POST',
      body: { mentorId: 'mentor-nia-adusei', message: 'Guidance request' },
      signal: undefined,
    });
  });
});
