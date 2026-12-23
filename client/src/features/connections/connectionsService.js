import { ApiError } from '../../api/ApiError.js';
import { apiClient as defaultApiClient } from '../../api/client.js';
import { apiConfig as defaultApiConfig } from '../../api/config.js';
import {
  acceptConnectionRequest,
  cancelSentConnectionRequest,
  declineConnectionRequest,
  dismissConnectionSuggestion,
  normalizeConnectionsPreviewData,
  removeConnection,
  sendConnectionRequest,
} from './connectionsModel.js';
import { connectionsPreviewData } from './connectionsPreviewData.js';

export const CONNECTIONS_ENDPOINTS = Object.freeze({
  LIST: '/api/v1/connections',
  SEND_REQUEST: '/api/v1/connections/request',
  ACCEPT_REQUEST: id => `/api/v1/connections/${encodeURIComponent(id)}/accept`,
  REJECT_REQUEST: id => `/api/v1/connections/${encodeURIComponent(id)}/reject`,
  REMOVE_CONNECTION: id => `/api/v1/connections/${encodeURIComponent(id)}`,
});

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('Connections preview request was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

function notFoundError(id, action) {
  const identifier = typeof id === 'string' && id.trim() ? id.trim() : 'invalid ID';
  const error = new Error(`Cannot ${action} connection record: ${identifier}.`);
  error.name = 'NotFoundError';
  return error;
}

export function createConnectionsPreviewService(
  initialData = connectionsPreviewData,
  { config = defaultApiConfig, client = defaultApiClient } = {},
) {
  let state = null;
  const isBackendConfigured = () => Boolean(config?.isConfigured);

  function ensureState() {
    if (!state) state = normalizeConnectionsPreviewData(initialData);
  }

  async function runPreviewRequest(signal, update) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    ensureState();

    const nextState = update(state);
    state = normalizeConnectionsPreviewData(nextState);
    return structuredClone(state);
  }

  async function listConnections({ signal } = {}) {
    throwIfAborted(signal);
    if (isBackendConfigured()) {
      return client.request(CONNECTIONS_ENDPOINTS.LIST, { method: 'GET', signal });
    }
    await Promise.resolve();
    throwIfAborted(signal);
    ensureState();
    return structuredClone(state);
  }

  async function runBackendMutation(path, options, signal) {
    const result = await client.request(path, { ...options, signal });
    if (result && Array.isArray(result.connections)) {
      return result;
    }
    return listConnections({ signal });
  }

  function createAction(method, listName, actionName, backendHandler) {
    return (id, { signal } = {}) => {
      if (isBackendConfigured()) {
        throwIfAborted(signal);
        return backendHandler(id, signal);
      }
      return runPreviewRequest(signal, currentState => {
        const exists = currentState[listName].some(record => record.id === id);
        if (!exists) throw notFoundError(id, actionName);
        return method(currentState, id);
      });
    };
  }

  const acceptRequest = createAction(
    acceptConnectionRequest,
    'receivedRequests',
    'accept',
    (id, signal) => runBackendMutation(
      CONNECTIONS_ENDPOINTS.ACCEPT_REQUEST(id),
      { method: 'PUT', body: {} },
      signal,
    ),
  );
  const declineRequest = createAction(
    declineConnectionRequest,
    'receivedRequests',
    'decline',
    (id, signal) => runBackendMutation(
      CONNECTIONS_ENDPOINTS.REJECT_REQUEST(id),
      { method: 'PUT', body: {} },
      signal,
    ),
  );
  const cancelSentRequest = createAction(
    cancelSentConnectionRequest,
    'sentRequests',
    'cancel',
    () => Promise.reject(new ApiError({
      type: 'configuration',
      code: 'CONNECTIONS_CANCEL_CONTRACT_UNAVAILABLE',
      message: 'Canceling a sent connection request is not supported by the backend reference contract.',
    })),
  );
  const connectToSuggestion = createAction(
    sendConnectionRequest,
    'suggestions',
    'send a preview request to',
    (id, signal) => runBackendMutation(
      CONNECTIONS_ENDPOINTS.SEND_REQUEST,
      { method: 'POST', body: { targetUserId: id } },
      signal,
    ),
  );
  const dismissSuggestion = createAction(
    dismissConnectionSuggestion,
    'suggestions',
    'dismiss',
    () => Promise.reject(new ApiError({
      type: 'configuration',
      code: 'CONNECTIONS_DISMISS_CONTRACT_UNAVAILABLE',
      message: 'Dismissing a connection suggestion is not supported by the backend reference contract.',
    })),
  );
  const removeExistingConnection = createAction(
    removeConnection,
    'connections',
    'remove',
    (id, signal) => runBackendMutation(
      CONNECTIONS_ENDPOINTS.REMOVE_CONNECTION(id),
      { method: 'DELETE' },
      signal,
    ),
  );

  function reset() {
    state = normalizeConnectionsPreviewData(initialData);
  }

  return Object.freeze({
    isBackendConfigured,
    listConnections,
    acceptRequest,
    declineRequest,
    cancelSentRequest,
    connectToSuggestion,
    dismissSuggestion,
    removeConnection: removeExistingConnection,
    reset,
  });
}

export const connectionsPreviewService = createConnectionsPreviewService();
