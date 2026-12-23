import { apiClient as defaultApiClient } from '../../api/client.js';
import { apiConfig as defaultApiConfig } from '../../api/config.js';

export const SETTINGS_ENDPOINTS = Object.freeze({
  GET: '/api/v1/settings',
  UPDATE: '/api/v1/settings',
});

export const SETTINGS_PREVIEW_STORAGE_KEY = 'alumnilink.settings.preview.v1';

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

function readStoredSettings(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(SETTINGS_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredSettings(storage, settingsData) {
  if (!storage) return;
  try {
    storage.setItem(SETTINGS_PREVIEW_STORAGE_KEY, JSON.stringify(settingsData));
  } catch {
    // Ignore storage quota or restricted-environment errors in preview mode.
  }
}

export function createSettingsService(
  initialSettings = null,
  {
    config = defaultApiConfig,
    client = defaultApiClient,
    storage = getDefaultStorage(),
  } = {},
) {
  let previewSettings = initialSettings ? structuredClone(initialSettings) : null;
  const isBackendConfigured = () => Boolean(config?.isConfigured);

  async function getSettings({ signal } = {}) {
    if (isBackendConfigured()) {
      const settings = await client.request(SETTINGS_ENDPOINTS.GET, { method: 'GET', signal });
      return { settings, previewOnly: false };
    }

    await Promise.resolve();
    const stored = readStoredSettings(storage);
    if (stored) {
      previewSettings = stored;
    }

    return {
      settings: previewSettings ? structuredClone(previewSettings) : null,
      previewOnly: true,
    };
  }

  async function updateSettings(settingsData, { signal } = {}) {
    if (isBackendConfigured()) {
      const updated = await client.request(SETTINGS_ENDPOINTS.UPDATE, {
        method: 'PUT',
        body: settingsData,
        signal,
      });
      return {
        settings: updated && typeof updated === 'object' ? updated : structuredClone(settingsData),
        previewOnly: false,
      };
    }

    await Promise.resolve();
    previewSettings = structuredClone(settingsData);
    writeStoredSettings(storage, previewSettings);
    return {
      settings: structuredClone(previewSettings),
      previewOnly: true,
    };
  }

  return Object.freeze({
    isBackendConfigured,
    getSettings,
    updateSettings,
  });
}

export const settingsService = createSettingsService();
