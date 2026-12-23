import { ApiError } from '../../api/ApiError.js';
import { apiClient as defaultApiClient } from '../../api/client.js';
import { apiConfig as defaultApiConfig } from '../../api/config.js';
import { findMentorById, normalizeMentorshipPreviewData } from './mentorshipModel.js';
import { mentorshipPreviewData } from './mentorshipPreviewData.js';

export const MENTORSHIP_ENDPOINTS = Object.freeze({
  LIST_MENTORS: '/api/v1/mentors',
  SUBMIT_REQUEST: '/api/v1/mentorship/request',
  APPLY_MENTOR: '/api/v1/mentorship/apply',
});

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('Mentorship preview request was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

export function createMentorshipPreviewService(
  initialData = mentorshipPreviewData,
  { config = defaultApiConfig, client = defaultApiClient } = {},
) {
  const isBackendConfigured = () => Boolean(config?.isConfigured);

  async function listMentors({ signal } = {}) {
    throwIfAborted(signal);
    if (isBackendConfigured()) {
      return client.request(MENTORSHIP_ENDPOINTS.LIST_MENTORS, { method: 'GET', signal });
    }
    await Promise.resolve();
    throwIfAborted(signal);

    return normalizeMentorshipPreviewData(initialData).mentors;
  }

  async function getMentorById(mentorId, { signal } = {}) {
    const mentors = await listMentors({ signal });
    return findMentorById(mentors, mentorId);
  }

  async function applyAsMentor(applicationData, { signal } = {}) {
    throwIfAborted(signal);
    if (!isBackendConfigured()) {
      throw new ApiError({
        type: 'configuration',
        code: 'MENTORSHIP_BACKEND_NOT_CONFIGURED',
        message: 'Real mentor application submission requires a configured backend.',
      });
    }

    return client.request(MENTORSHIP_ENDPOINTS.APPLY_MENTOR, {
      method: 'POST',
      body: applicationData,
      signal,
    });
  }

  return Object.freeze({ listMentors, getMentorById, applyAsMentor });
}

export const mentorshipPreviewService = createMentorshipPreviewService();
