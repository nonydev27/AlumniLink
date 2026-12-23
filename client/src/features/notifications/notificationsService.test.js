import { beforeEach, describe, expect, it, vi } from 'vitest';
import { createPreviewNotificationsService } from './notificationsService.js';
import { previewNotifications } from './previewNotifications.js';

describe('connection request preview actions', () => {
  let service;

  beforeEach(() => {
    service = createPreviewNotificationsService();
  });

  it.each([
    ['accept', 'accepted'],
    ['decline', 'declined'],
  ])('records %s in preview without leaving the request unread', async (action, status) => {
    const updated = await service.respondToConnectionRequest('1', action);
    const notifications = await service.listNotifications();
    const request = notifications.find(notification => notification.id === '1');

    expect(updated).toMatchObject({
      id: '1',
      category: 'connections',
      unread: false,
      previewActionStatus: status,
    });
    expect(request).toMatchObject({
      unread: false,
      previewActionStatus: status,
    });
    expect((await service.listNotifications({ unreadOnly: true })).length).toBe(3);
  });

  it('rejects repeated or opposing responses for a processed request', async () => {
    await service.respondToConnectionRequest('1', 'accept');

    await expect(service.respondToConnectionRequest('1', 'accept'))
      .rejects.toMatchObject({ type: 'conflict', code: 'CONNECTION_REQUEST_ALREADY_PROCESSED' });
    await expect(service.respondToConnectionRequest('1', 'decline'))
      .rejects.toMatchObject({ type: 'conflict', code: 'CONNECTION_REQUEST_ALREADY_PROCESSED' });
  });

  it('rejects invalid actions, IDs, and notifications without connection actions', async () => {
    await expect(service.respondToConnectionRequest('1', 'connect'))
      .rejects.toMatchObject({ type: 'request-validation', code: 'CONNECTION_REQUEST_ACTION_INVALID' });
    await expect(service.respondToConnectionRequest('missing', 'accept'))
      .rejects.toMatchObject({ type: 'not-found', code: 'CONNECTION_REQUEST_NOTIFICATION_NOT_FOUND' });
    await expect(service.respondToConnectionRequest('2', 'accept'))
      .rejects.toMatchObject({ type: 'request-validation', code: 'CONNECTION_REQUEST_ACTION_UNAVAILABLE' });
  });
});

describe('notifications backend contract alignment', () => {
  it('routes list, mark-read, and mark-all-read through apiClient when backend is configured', async () => {
    const request = vi.fn(async path => {
      if (path === '/api/v1/notifications') return structuredClone(previewNotifications.slice(0, 2));
      if (path === '/api/v1/notifications/1/read') return { ...previewNotifications[0], unread: false };
      return structuredClone(previewNotifications.slice(0, 2).map(n => ({ ...n, unread: false })));
    });
    const service = createPreviewNotificationsService(previewNotifications, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: { request },
    });

    const items = await service.listNotifications();
    expect(items).toHaveLength(2);
    await service.markNotificationRead('1');
    await service.markAllNotificationsRead();

    expect(request).toHaveBeenNthCalledWith(1, '/api/v1/notifications', {
      method: 'GET',
      signal: undefined,
    });
    expect(request).toHaveBeenNthCalledWith(2, '/api/v1/notifications/1/read', {
      method: 'PUT',
      body: {},
      signal: undefined,
    });
    expect(request).toHaveBeenNthCalledWith(3, '/api/v1/notifications/mark-all-read', {
      method: 'PUT',
      body: {},
      signal: undefined,
    });

    await expect(service.respondToConnectionRequest('1', 'accept'))
      .rejects.toMatchObject({ type: 'configuration', code: 'NOTIFICATIONS_CONNECTION_CONTRACT_UNAVAILABLE' });
  });

  it('propagates backend errors honestly without silent local fallback', async () => {
    const service = createPreviewNotificationsService(previewNotifications, {
      config: { baseUrl: 'https://api.example.test', isConfigured: true },
      client: {
        request: vi.fn().mockRejectedValue(new Error('Notifications API 503')),
      },
    });

    await expect(service.markNotificationRead('1')).rejects.toThrow('Notifications API 503');
  });
});
