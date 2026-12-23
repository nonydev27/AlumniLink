import { apiClient as defaultApiClient } from '../../api/client.js';
import { apiConfig as defaultApiConfig } from '../../api/config.js';

export const PROFILE_ENDPOINTS = Object.freeze({
  GET: '/api/v1/profile',
  UPDATE: '/api/v1/profile',
});

export const PROFILE_PREVIEW_STORAGE_KEY = 'alumnilink.profile.preview.v1';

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

function readStoredProfile(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(PROFILE_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredProfile(storage, profileData) {
  if (!storage) return;
  try {
    storage.setItem(PROFILE_PREVIEW_STORAGE_KEY, JSON.stringify(profileData));
  } catch {
    // Ignore storage quota or restricted-environment errors in preview mode.
  }
}

export function createProfileService(
  initialProfile = null,
  {
    config = defaultApiConfig,
    client = defaultApiClient,
    storage = getDefaultStorage(),
  } = {},
) {
  let previewProfile = initialProfile ? structuredClone(initialProfile) : null;
  const isBackendConfigured = () => Boolean(config?.isConfigured);

  async function getProfile({ signal } = {}) {
    if (isBackendConfigured()) {
      const profile = await client.request(PROFILE_ENDPOINTS.GET, { method: 'GET', signal });
      return { profile, previewOnly: false };
    }

    await Promise.resolve();
    const stored = readStoredProfile(storage);
    if (stored) {
      previewProfile = stored;
    }

    return {
      profile: previewProfile ? structuredClone(previewProfile) : null,
      previewOnly: true,
    };
  }

  async function updateProfile(profileData, { signal } = {}) {
    if (isBackendConfigured()) {
      const updated = await client.request(PROFILE_ENDPOINTS.UPDATE, {
        method: 'PUT',
        body: profileData,
        signal,
      });
      return {
        profile: updated && typeof updated === 'object' ? updated : structuredClone(profileData),
        previewOnly: false,
      };
    }

    await Promise.resolve();
    previewProfile = structuredClone(profileData);
    writeStoredProfile(storage, previewProfile);
    return {
      profile: structuredClone(previewProfile),
      previewOnly: true,
    };
  }

  return Object.freeze({
    isBackendConfigured,
    getProfile,
    updateProfile,
  });
}

export const profileService = createProfileService();
