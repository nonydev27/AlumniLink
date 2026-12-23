import assert from 'node:assert/strict';
import {
  createConnectionsPreviewService,
  connectionsPreviewService,
} from './connectionsService.js';
import { connectionsPreviewData } from './connectionsPreviewData.js';

const originalData = JSON.stringify(connectionsPreviewData);
const service = createConnectionsPreviewService();

const firstList = await service.listConnections();
assert.equal(firstList.connections.length, connectionsPreviewData.connections.length);
assert.equal(firstList.receivedRequests.length, 3);
assert.equal(firstList.sentRequests.length, 2);
assert.equal(firstList.suggestions.length, 8);
assert.notEqual(firstList, connectionsPreviewData);
assert.notEqual(firstList.connections, connectionsPreviewData.connections);
firstList.connections[0].name = 'Mutated copy';
firstList.connections[0].tags.push('Mutated tag');
const secondList = await service.listConnections();
assert.equal(secondList.connections[0].name, 'Kofi Agyapong');
assert.equal(secondList.connections[0].tags.includes('Mutated tag'), false);

const accepted = await service.acceptRequest('request-esi-gyamfi');
assert.equal(accepted.receivedRequests.length, 2);
assert.equal(accepted.connections[0].id, 'request-esi-gyamfi');
assert.equal((await service.listConnections()).connections.length, 19);

const declined = await service.declineRequest('request-kwesi-nyarko');
assert.equal(declined.receivedRequests.length, 1);

const connected = await service.connectToSuggestion('suggestion-robert-mensah');
assert.equal(connected.suggestions.length, 7);
assert.equal(connected.sentRequests[0].id, 'suggestion-robert-mensah');

const dismissed = await service.dismissSuggestion('suggestion-amina-sarpong');
assert.equal(dismissed.suggestions.length, 6);

const cancelled = await service.cancelSentRequest('request-david-asante');
assert.equal(cancelled.sentRequests.length, 2);

const removed = await service.removeConnection('connection-nana-ofori');
assert.equal(removed.connections.some(person => person.id === 'connection-nana-ofori'), false);
assert.equal((await service.listConnections()).connections.length, 18);

await assert.rejects(
  service.acceptRequest('unknown-request'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.declineRequest(''),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.cancelSentRequest('connection-kofi-agyapong'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.connectToSuggestion('missing-suggestion'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.dismissSuggestion(null),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.removeConnection('missing-connection'),
  error => error.name === 'NotFoundError',
);

service.reset();
const resetData = await service.listConnections();
assert.equal(resetData.connections.length, 18);
assert.equal(resetData.receivedRequests.length, 3);
assert.equal(resetData.sentRequests.length, 2);
assert.equal(resetData.suggestions.length, 8);
assert.equal(
  resetData.connections.find(person => person.id === 'connection-nana-ofori').name,
  'Nana Ofori',
);

const invalidDataService = createConnectionsPreviewService({
  source: 'not-fictional',
  connections: [],
  receivedRequests: [],
  sentRequests: [],
  suggestions: [],
});
await assert.rejects(invalidDataService.listConnections(), TypeError);
await assert.rejects(
  invalidDataService.removeConnection('connection-kofi-agyapong'),
  TypeError,
);

const missingDataService = createConnectionsPreviewService({
  source: 'fictional-preview',
  connections: [],
});
await assert.rejects(missingDataService.listConnections(), TypeError);

const abortedBeforeCall = new AbortController();
abortedBeforeCall.abort();
await assert.rejects(
  service.listConnections({ signal: abortedBeforeCall.signal }),
  error => error.name === 'AbortError',
);
await assert.rejects(
  service.acceptRequest('request-esi-gyamfi', { signal: abortedBeforeCall.signal }),
  error => error.name === 'AbortError',
);

const abortedDuringCall = new AbortController();
const pendingList = service.listConnections({ signal: abortedDuringCall.signal });
abortedDuringCall.abort();
await assert.rejects(pendingList, error => error.name === 'AbortError');

const globalInitial = await connectionsPreviewService.listConnections();
await connectionsPreviewService.dismissSuggestion('suggestion-robert-mensah');
assert.equal(
  (await connectionsPreviewService.listConnections()).suggestions.length,
  globalInitial.suggestions.length - 1,
);
connectionsPreviewService.reset();
assert.equal(
  (await connectionsPreviewService.listConnections()).suggestions.length,
  globalInitial.suggestions.length,
);

assert.equal(JSON.stringify(connectionsPreviewData), originalData);

// Backend-configured contract alignment checks
const backendCalls = [];
const mockBackendSnapshot = structuredClone(connectionsPreviewData);
const configuredClient = {
  async request(path, options = {}) {
    backendCalls.push({ path, method: options.method, body: options.body });
    if (path === '/api/v1/connections') return mockBackendSnapshot;
    return { ok: true };
  },
};
const configuredService = createConnectionsPreviewService(connectionsPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: configuredClient,
});

await configuredService.listConnections();
await configuredService.connectToSuggestion('suggestion-robert-mensah');
await configuredService.acceptRequest('request-esi-gyamfi');
await configuredService.declineRequest('request-kwesi-nyarko');
await configuredService.removeConnection('connection-nana-ofori');

assert.deepEqual(
  backendCalls.map(c => `${c.method} ${c.path}`),
  [
    'GET /api/v1/connections',
    'POST /api/v1/connections/request',
    'GET /api/v1/connections',
    'PUT /api/v1/connections/request-esi-gyamfi/accept',
    'GET /api/v1/connections',
    'PUT /api/v1/connections/request-kwesi-nyarko/reject',
    'GET /api/v1/connections',
    'DELETE /api/v1/connections/connection-nana-ofori',
    'GET /api/v1/connections',
  ],
);
assert.deepEqual(backendCalls[1].body, { targetUserId: 'suggestion-robert-mensah' });

// Cancel sent request must NOT map to removeConnection (DELETE)
await assert.rejects(
  configuredService.cancelSentRequest('request-david-asante'),
  error => error.code === 'CONNECTIONS_CANCEL_CONTRACT_UNAVAILABLE',
);
assert.equal(backendCalls.filter(c => c.method === 'DELETE').length, 1);

// Failed backend write must propagate honestly without silent local fallback
const failingService = createConnectionsPreviewService(connectionsPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: {
    async request() {
      throw new Error('Server error 500');
    },
  },
});
await assert.rejects(failingService.acceptRequest('request-esi-gyamfi'), /Server error 500/);

console.log(
  'Connections preview and backend-contract service checks passed.',
);
