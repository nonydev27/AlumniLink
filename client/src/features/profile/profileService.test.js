import { describe, expect, it, vi } from 'vitest';
import {
  createProfileService,
  PROFILE_ENDPOINTS,
  PROFILE_PREVIEW_STORAGE_KEY,
} from './profileService.js';

function createMemoryStorage(initial = {}) {
  const store = new Map(Object.entries(initial));
  return {
    getItem: key => (store.has(key) ? store.get(key) : null),
    setItem: (key, value) => {
      store.set(key, String(value));
    },
  };
}

describe('profileService', () => {
  it('persists local preview updates in storage and restores across new service instances', async () => {
    const storage = createMemoryStorage();
    const service = createProfileService(
      { name: 'Alex Morgan', location: 'Kumasi, Ghana', about: 'Original bio' },
      { config: { baseUrl: '', isConfigured: false }, storage },
    );

    const updated = await service.updateProfile({
      name: 'Alex Rivera',
      location: 'Accra, Ghana',
      about: 'Updated bio',
    });
    expect(updated).toEqual({
      profile: { name: 'Alex Rivera', location: 'Accra, Ghana', about: 'Updated bio' },
      previewOnly: true,
    });

    // Simulate browser reload with a fresh service instance reading the same storage
    const reloadedService = createProfileService(
      { name: 'Alex Morgan', location: 'Kumasi, Ghana', about: 'Original bio' },
      { config: { baseUrl: '', isConfigured: false }, storage },
    );
    const loaded = await reloadedService.getProfile();
    expect(loaded.profile.name).toBe('Alex Rivera');
    expect(loaded.profile.about).toBe('Updated bio');
    expect(loaded.previewOnly).toBe(true);
  });

  it('handles corrupt localStorage safely without throwing', async () => {
    const storage = createMemoryStorage({
      [PROFILE_PREVIEW_STORAGE_KEY]: '{broken-json',
    });
    const service = createProfileService(
      { name: 'Alex Morgan' },
      { config: { baseUrl: '', isConfigured: false }, storage },
    );
    const loaded = await service.getProfile();
    expect(loaded.profile).toEqual({ name: 'Alex Morgan' });
  });

  it('calls GET and PUT /api/v1/profile when backend is configured and propagates errors', async () => {
    const request = vi.fn(async (path, options) => {
      if (options.method === 'GET') return { name: 'Server User' };
      return { name: options.body.name };
    });
    const service = createProfileService(null, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: { request },
    });

    const loaded = await service.getProfile();
    expect(loaded).toEqual({ profile: { name: 'Server User' }, previewOnly: false });
    expect(request).toHaveBeenCalledWith(PROFILE_ENDPOINTS.GET, { method: 'GET', signal: undefined });

    const saved = await service.updateProfile({ name: 'Updated User' });
    expect(saved).toEqual({ profile: { name: 'Updated User' }, previewOnly: false });
    expect(request).toHaveBeenCalledWith(PROFILE_ENDPOINTS.UPDATE, {
      method: 'PUT',
      body: { name: 'Updated User' },
      signal: undefined,
    });

    const failingService = createProfileService(null, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: { request: vi.fn().mockRejectedValue(new Error('Profile save failed 500')) },
    });
    await expect(failingService.updateProfile({ name: 'Fail' })).rejects.toThrow('Profile save failed 500');
  });
});
