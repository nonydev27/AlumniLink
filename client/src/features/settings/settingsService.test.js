import { describe, expect, it, vi } from 'vitest';
import {
  createSettingsService,
  SETTINGS_ENDPOINTS,
  SETTINGS_PREVIEW_STORAGE_KEY,
} from './settingsService.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
}

describe('settingsService', () => {
  it('persists local preview updates in storage and restores across service instances', async () => {
    const storage = createMemoryStorage();
    const service = createSettingsService(
      { appearance: 'light', notifications: { mentorshipInApp: true } },
      { config: { baseUrl: '', isConfigured: false }, storage },
    );

    const updated = await service.updateSettings({
      appearance: 'dim',
      notifications: { mentorshipInApp: false },
    });
    expect(updated).toEqual({
      settings: { appearance: 'dim', notifications: { mentorshipInApp: false } },
      previewOnly: true,
    });

    const reloadedService = createSettingsService(
      { appearance: 'light', notifications: { mentorshipInApp: true } },
      { config: { baseUrl: '', isConfigured: false }, storage },
    );
    const loaded = await reloadedService.getSettings();
    expect(loaded.settings.appearance).toBe('dim');
    expect(loaded.settings.notifications.mentorshipInApp).toBe(false);
    expect(loaded.previewOnly).toBe(true);
  });

  it('handles corrupt localStorage safely without throwing', async () => {
    const storage = createMemoryStorage({
      [SETTINGS_PREVIEW_STORAGE_KEY]: '{invalid-json',
    });
    const service = createSettingsService(
      { appearance: 'light' },
      { config: { baseUrl: '', isConfigured: false }, storage },
    );
    const loaded = await service.getSettings();
    expect(loaded.settings).toEqual({ appearance: 'light' });
  });

  it('calls GET and PUT /api/v1/settings when backend is configured and propagates errors', async () => {
    const request = vi.fn(async (path, options) => {
      if (options.method === 'GET') return { appearance: 'dim' };
      return { appearance: options.body.appearance };
    });
    const service = createSettingsService(null, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: { request },
    });

    const loaded = await service.getSettings();
    expect(loaded).toEqual({ settings: { appearance: 'dim' }, previewOnly: false });
    expect(request).toHaveBeenCalledWith(SETTINGS_ENDPOINTS.GET, { method: 'GET', signal: undefined });

    const saved = await service.updateSettings({ appearance: 'light' });
    expect(saved).toEqual({ settings: { appearance: 'light' }, previewOnly: false });
    expect(request).toHaveBeenCalledWith(SETTINGS_ENDPOINTS.UPDATE, {
      method: 'PUT',
      body: { appearance: 'light' },
      signal: undefined,
    });

    const failingService = createSettingsService(null, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: { request: vi.fn().mockRejectedValue(new Error('Settings save failed 500')) },
    });
    await expect(failingService.updateSettings({ appearance: 'dim' })).rejects.toThrow('Settings save failed 500');
  });
});
