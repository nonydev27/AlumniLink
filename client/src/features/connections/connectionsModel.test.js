import assert from 'node:assert/strict';
import {
  acceptConnectionRequest,
  cancelSentConnectionRequest,
  declineConnectionRequest,
  dismissConnectionSuggestion,
  filterConnections,
  getConnectionSummary,
  getConnectionTabCounts,
  normalizeConnectionRecord,
  normalizeConnectionsPreviewData,
  removeConnection,
  searchConnections,
  sendConnectionRequest,
  validateConnectionRecord,
  validateConnectionsPreviewData,
} from './connectionsModel.js';
import { connectionsPreviewData } from './connectionsPreviewData.js';

const originalData = JSON.stringify(connectionsPreviewData);
const normalized = normalizeConnectionsPreviewData(connectionsPreviewData);
const connections = normalized.connections;
const findNames = options => filterConnections(connections, options).map(item => item.name);

assert.deepEqual(validateConnectionsPreviewData(connectionsPreviewData), []);
assert.deepEqual(validateConnectionRecord(connectionsPreviewData.connections[0]), []);
assert.equal(connectionsPreviewData.connections[0].initials, 'KA');
assert.equal(connectionsPreviewData.connections[8].initials, 'LM');

const cloned = normalizeConnectionsPreviewData(connectionsPreviewData);
assert.notEqual(cloned, connectionsPreviewData);
assert.notEqual(cloned.connections, connectionsPreviewData.connections);
assert.notEqual(cloned.connections[0], connectionsPreviewData.connections[0]);
cloned.connections[0].tags.push('test-only');
assert.equal(connectionsPreviewData.connections[0].tags.includes('test-only'), false);

const minimalRecord = normalizeConnectionRecord({
  id: 'connection-minimal',
  name: '  Erin Boateng  ',
  role: 'Research Assistant',
  organization: 'Coastline Research',
  memberCategory: 'alumni',
});
assert.equal(minimalRecord.name, 'Erin Boateng');
assert.equal(minimalRecord.initials, 'EB');
assert.equal(minimalRecord.institution, '');
assert.equal(minimalRecord.location, '');
assert.equal(minimalRecord.cohort, null);
assert.equal(minimalRecord.isMentor, false);
assert.equal(minimalRecord.isFaculty, false);
assert.equal(minimalRecord.mutualConnections, 0);
assert.deepEqual(minimalRecord.tags, []);
assert.equal(minimalRecord.connectedAt, null);

[
  null,
  [],
  {},
].forEach(record => {
  assert.ok(validateConnectionRecord(record).length > 0);
  assert.throws(() => normalizeConnectionRecord(record), TypeError);
});

const invalidRecords = [
  [{ ...connections[0], id: ' ' }, 'id'],
  [{ ...connections[0], name: '' }, 'name'],
  [{ ...connections[0], memberCategory: 'staff' }, 'memberCategory'],
  [{ ...connections[0], cohort: 1800 }, 'cohort'],
  [{ ...connections[0], isMentor: 'yes' }, 'isMentor'],
  [{ ...connections[0], mutualConnections: -1 }, 'mutualConnections'],
  [{ ...connections[0], tags: ['valid', ' '] }, 'tags'],
  [{ ...connections[0], connectedAt: 'not-a-date' }, 'connectedAt'],
];
invalidRecords.forEach(([record, field]) => {
  assert.ok(
    validateConnectionRecord(record).some(error => error.includes(field)),
    `Expected validation error for ${field}.`,
  );
});

const missingList = structuredClone(connectionsPreviewData);
delete missingList.suggestions;
assert.ok(validateConnectionsPreviewData(missingList).some(error => error.includes('suggestions')));

const duplicateId = structuredClone(connectionsPreviewData);
duplicateId.receivedRequests[0].id = duplicateId.connections[0].id;
assert.ok(validateConnectionsPreviewData(duplicateId).some(error => error.includes('unique')));
assert.throws(() => normalizeConnectionsPreviewData(duplicateId), TypeError);
assert.throws(() => normalizeConnectionsPreviewData({ source: 'other' }), TypeError);

const searchCases = [
  ['kofi agyapong', 'Kofi Agyapong'],
  ['data platform engineer', 'Kofi Agyapong'],
  ['cedarwave technologies', 'Nana Ofori'],
  ['faculty of pharmacy', 'Selina Aboagye'],
  ['takoradi', 'Josephine Kwarteng'],
  ['sustainability', 'Josephine Kwarteng'],
  ['  KOFI AGYAPONG  ', 'Kofi Agyapong'],
];
searchCases.forEach(([query, expectedName]) => {
  assert.deepEqual(
    searchConnections(connections, query).map(item => item.name),
    [expectedName],
    `Unexpected results for "${query}".`,
  );
});
assert.deepEqual(searchConnections(connections, '   '), connections);
assert.deepEqual(searchConnections(connections, 'no such connection'), []);
assert.deepEqual(searchConnections(null, 'Kofi'), []);
assert.deepEqual(searchConnections(connections, null), connections);

assert.deepEqual(findNames({ memberCategory: 'student' }), [
  'Akua Nyame',
  'Isaac Asiedu',
  'Yaw Antwi',
  'Michael Adu',
  'Patrick Agyekum',
  'Abigail Tandoh',
]);
assert.deepEqual(findNames({ isMentor: true }).map(name => name), [
  'Kofi Agyapong',
  'Sena Owusu',
  'Yaa Konadu',
  'Dr. Lydia Manu',
  'Mariam Sulemana',
  'Dr. Kwaku Ahenkan',
]);
assert.deepEqual(findNames({ isFaculty: true }), ['Kwabena Baah', 'Dr. Lydia Manu', 'Selina Aboagye', 'Dr. Kwaku Ahenkan']);
assert.deepEqual(findNames({ cohort: 2020 }), ['Nana Ofori', 'Mariam Sulemana']);
assert.deepEqual(findNames({ cohort: '2019' }), ['Kofi Agyapong']);
assert.deepEqual(findNames({ location: 'kumasi' }), [
  'Sena Owusu',
  'Yaa Konadu',
  'Kwabena Baah',
  'Akua Nyame',
  'Isaac Asiedu',
  'Dr. Lydia Manu',
  'Yaw Antwi',
  'Selina Aboagye',
  'Michael Adu',
  'Patrick Agyekum',
  'Dr. Kwaku Ahenkan',
  'Abigail Tandoh',
  'Daniel Osei',
]);

assert.deepEqual(findNames({
  query: 'student',
  memberCategory: 'student',
  cohort: 2026,
  location: 'kumasi',
  isMentor: false,
}), ['Akua Nyame', 'Yaw Antwi', 'Abigail Tandoh']);
assert.deepEqual(findNames({ memberCategory: 'alumni', isMentor: true, isFaculty: true }), [
  'Dr. Lydia Manu',
  'Dr. Kwaku Ahenkan',
]);
assert.deepEqual(findNames({ query: 'no match', memberCategory: 'alumni' }), []);
assert.deepEqual(filterConnections(null), []);
assert.deepEqual(filterConnections(connections, { memberCategory: 'unknown' }), []);
assert.deepEqual(filterConnections(connections, { cohort: '20x6' }), []);
assert.deepEqual(filterConnections(connections, { isMentor: 'yes' }), connections);
assert.deepEqual(filterConnections(connections, { location: 42 }), connections);
assert.deepEqual(filterConnections(connections, { recentOnly: 'yes' }), connections);
assert.doesNotThrow(() => filterConnections(connections, null));

assert.deepEqual(
  filterConnections(connections, {
    recentOnly: true,
    asOf: '2026-11-30T00:00:00.000Z',
  }).map(item => item.name),
  [
    'Kofi Agyapong',
    'Nana Ofori',
    'Kwabena Baah',
    'Michael Adu',
    'Abigail Tandoh',
    'Daniel Osei',
  ],
);
assert.deepEqual(filterConnections(connections, {
  recentOnly: true,
  asOf: 'invalid-date',
}), []);
assert.deepEqual(filterConnections(connections, {
  recentOnly: true,
  asOf: '2026-11-30T00:00:00.000Z',
  recentWithinDays: -1,
}), []);

assert.deepEqual(getConnectionTabCounts(normalized), {
  all: 18,
  received: 3,
  sent: 2,
  suggested: 8,
});
assert.deepEqual(getConnectionTabCounts(null), {
  all: 0,
  received: 0,
  sent: 0,
  suggested: 0,
});
assert.deepEqual(getConnectionSummary(null, null), {
  connections: 0,
  incomingRequests: 0,
  sentRequests: 0,
  suggestions: 0,
  recentConnections: 0,
});
assert.deepEqual(getConnectionSummary(normalized, {
  asOf: '2026-11-30T00:00:00.000Z',
}), {
  connections: 18,
  incomingRequests: 3,
  sentRequests: 2,
  suggestions: 8,
  recentConnections: 6,
});
assert.equal(getConnectionSummary(normalized).recentConnections, 0);

const accepted = acceptConnectionRequest(normalized, 'request-esi-gyamfi');
assert.equal(accepted.receivedRequests.length, normalized.receivedRequests.length - 1);
assert.equal(accepted.connections[0].id, 'request-esi-gyamfi');
assert.equal(accepted.connections[0].connectedAt, null);
assert.equal(normalized.receivedRequests.length, 3);
assert.equal(acceptConnectionRequest(normalized, 'missing-id').connections.length, 18);

const declined = declineConnectionRequest(normalized, 'request-kwesi-nyarko');
assert.equal(declined.receivedRequests.length, 2);
assert.equal(normalized.receivedRequests.length, 3);

const sentCancelled = cancelSentConnectionRequest(normalized, 'request-david-asante');
assert.equal(sentCancelled.sentRequests.length, 1);
assert.equal(normalized.sentRequests.length, 2);

const sent = sendConnectionRequest(normalized, 'suggestion-robert-mensah');
assert.equal(sent.suggestions.length, 7);
assert.equal(sent.sentRequests[0].id, 'suggestion-robert-mensah');
assert.equal(normalized.suggestions.length, 8);

const dismissed = dismissConnectionSuggestion(normalized, 'suggestion-amina-sarpong');
assert.equal(dismissed.suggestions.length, 7);
assert.equal(normalized.suggestions.length, 8);

const removed = removeConnection(normalized, 'connection-nana-ofori');
assert.equal(removed.connections.length, 17);
assert.equal(normalized.connections.length, 18);

assert.equal(JSON.stringify(connectionsPreviewData), originalData);

console.log(
  'Connections model checks passed (fixture validation, normalization, 7 search cases, filters, recency, counts, summaries, and 6 relationship transitions).',
);
