import assert from 'node:assert/strict';
import {
  createOpportunitiesPreviewService,
  OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY,
  opportunitiesPreviewService,
} from './opportunitiesService.js';
import { opportunitiesPreviewData } from './opportunitiesPreviewData.js';

const originalData = JSON.stringify(opportunitiesPreviewData);
const service = createOpportunitiesPreviewService();

const firstList = await service.listOpportunities();
assert.equal(firstList.items.length, 16);
assert.equal(firstList.count, 16);
assert.equal(firstList.tabCounts.all, 16);
assert.equal(firstList.tabCounts.saved, 3);
assert.equal(firstList.tabCounts.applications, 1);
assert.equal(firstList.source, 'fictional-preview');
assert.equal(firstList.previewOnly, true);
assert.match(firstList.compensationNotice, /monthly and fixed amounts are not converted/);
assert.notEqual(firstList.items, opportunitiesPreviewData.opportunities);
assert.notEqual(firstList.items[0], opportunitiesPreviewData.opportunities[0]);

const recommendations = await service.listRecommendations();
assert.equal(recommendations.count, 3);
assert.equal(recommendations.items[0].isSample, true);
assert.equal(
  recommendations.items[0].opportunity.id,
  recommendations.items[0].opportunityId,
);

const saved = await service.listSavedOpportunities();
assert.equal(saved.count, 3);
assert.deepEqual(saved.items.map(item => item.id), opportunitiesPreviewData.initialState.savedIds);

const applicationSummary = await service.getApplicationPreviewSummary();
assert.equal(applicationSummary.count, 1);
assert.deepEqual(applicationSummary.opportunityIds, ['opp-cloudberry-software-intern']);
assert.equal(applicationSummary.previewOnly, true);

const overview = await service.getOpportunitiesPreview();
assert.equal(overview.opportunities.length, 16);
assert.equal(overview.recommendations.length, 3);
assert.equal(overview.applicationPreviewSummary.count, 1);
assert.equal(overview.referralPreviewSummary.count, 0);
assert.equal(overview.savedOpportunities.length, 3);

const unsaved = await service.toggleSaved('opp-blue-canopy-platform-engineer');
assert.equal(unsaved.saved, false);
assert.equal(unsaved.savedCount, 2);
const savedAgain = await service.toggleSaved('opp-copperleaf-finance-analyst');
assert.equal(savedAgain.saved, true);
assert.equal(savedAgain.savedCount, 3);
assert.equal((await service.listSavedOpportunities()).count, 3);

const dismissed = await service.dismissRecommendation('recommendation-platform-engineer');
assert.equal(dismissed.dismissed, true);
assert.equal((await service.listRecommendations()).count, 2);

const application = await service.previewApplication('opp-blue-canopy-platform-engineer');
assert.equal(application.applicationCount, 2);
assert.equal(application.previewOnly, true);
const duplicateApplication = await service.previewApplication('opp-blue-canopy-platform-engineer');
assert.equal(duplicateApplication.applicationCount, 2);
assert.equal((await service.getApplicationPreviewSummary()).count, 2);

const referral = await service.previewReferral(
  'opp-blue-canopy-platform-engineer',
  '  I would like to learn about the role.  ',
);
assert.deepEqual(referral.referralPreview, {
  opportunityId: 'opp-blue-canopy-platform-engineer',
  message: 'I would like to learn about the role.',
});
assert.equal(referral.referralPreviewCount, 1);
const generalReferral = await service.previewReferral(null, 'A general networking question.');
assert.equal(generalReferral.referralPreview.opportunityId, null);
assert.equal(generalReferral.referralPreviewCount, 2);

await assert.rejects(
  service.toggleSaved('missing-opportunity'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.toggleSaved(''),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.toggleSaved(null),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.dismissRecommendation('missing-recommendation'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.previewApplication('missing-opportunity'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.previewReferral('missing-opportunity', 'Request a referral.'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  service.previewReferral('opp-blue-canopy-platform-engineer', '  '),
  TypeError,
);
await assert.rejects(
  service.previewReferral(null, 42),
  TypeError,
);

const stateAfterInvalidActions = await service.getOpportunitiesPreview();
assert.equal(stateAfterInvalidActions.tabCounts.saved, 3);
assert.equal(stateAfterInvalidActions.applicationPreviewSummary.count, 2);
assert.equal(stateAfterInvalidActions.referralPreviewSummary.count, 2);
assert.equal(stateAfterInvalidActions.recommendations.length, 2);

firstList.items[0].title = 'Mutated result';
firstList.items[0].tags.push('Mutated result');
recommendations.items[0].opportunity.tags.push('Mutated recommendation');
saved.items[1].compensation.minimum = 0;
const freshList = await service.listOpportunities();
assert.notEqual(freshList.items[0].title, 'Mutated result');
assert.equal(freshList.items[0].tags.includes('Mutated result'), false);
assert.equal(
  freshList.items.find(item => item.id === 'opp-blue-canopy-platform-engineer')
    .tags.includes('Mutated recommendation'),
  false,
);
assert.notEqual(
  (await service.listSavedOpportunities()).items.find(item => (
    item.id === saved.items[1].id
  )).compensation.minimum,
  0,
);
assert.equal(JSON.stringify(opportunitiesPreviewData), originalData);

const mutableInput = structuredClone(opportunitiesPreviewData);
const isolatedService = createOpportunitiesPreviewService(mutableInput);
const isolatedFirstResult = await isolatedService.listOpportunities();
mutableInput.opportunities[0].title = 'Changed fixture after load';
assert.notEqual(
  (await isolatedService.listOpportunities()).items[0].title,
  'Changed fixture after load',
);
isolatedFirstResult.items[0].title = 'Changed returned copy';
assert.notEqual(
  (await isolatedService.listOpportunities()).items[0].title,
  'Changed returned copy',
);

const brokenInput = structuredClone(opportunitiesPreviewData);
brokenInput.opportunities[0].title = '';
const retryService = createOpportunitiesPreviewService(brokenInput);
await assert.rejects(retryService.listOpportunities(), TypeError);
brokenInput.opportunities[0].title = opportunitiesPreviewData.opportunities[0].title;
assert.equal((await retryService.listOpportunities()).count, 16);

const abortedBeforeCall = new AbortController();
abortedBeforeCall.abort();
await assert.rejects(
  service.listOpportunities({ signal: abortedBeforeCall.signal }),
  error => error.name === 'AbortError',
);
const abortedDuringCall = new AbortController();
const pendingRequest = service.listRecommendations({ signal: abortedDuringCall.signal });
abortedDuringCall.abort();
await assert.rejects(pendingRequest, error => error.name === 'AbortError');
assert.equal((await service.listOpportunities()).count, 16);

service.reset();
assert.equal((await service.getApplicationPreviewSummary()).count, 1);
assert.equal((await service.listRecommendations()).count, 3);

const globalInitial = await opportunitiesPreviewService.listSavedOpportunities();
await opportunitiesPreviewService.toggleSaved('opp-blue-canopy-platform-engineer');
assert.equal(
  (await opportunitiesPreviewService.listSavedOpportunities()).count,
  globalInitial.count - 1,
);
opportunitiesPreviewService.reset();
assert.equal(
  (await opportunitiesPreviewService.listSavedOpportunities()).count,
  globalInitial.count,
);

assert.equal(JSON.stringify(opportunitiesPreviewData), originalData);

// Backend-configured contract alignment checks
const backendCalls = [];
const configuredService = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: {
    async request(path, options = {}) {
      backendCalls.push({ path, method: options.method, body: options.body });
      if (options.method === 'GET') {
        return { opportunities: opportunitiesPreviewData.opportunities.slice(0, 2) };
      }
      return { ok: true };
    },
  },
});

const backendSnapshot = await configuredService.getOpportunitiesPreview();
assert.equal(backendSnapshot.opportunities.length, 2);
assert.equal(backendSnapshot.previewOnly, false);

const backendBookmarkResult = await configuredService.toggleSaved(
  'opp-blue-canopy-platform-engineer',
  { isBookmarked: true },
);
assert.equal(backendBookmarkResult.saved, true);
assert.equal(backendBookmarkResult.previewOnly, false);
await configuredService.submitApplication('opp-blue-canopy-platform-engineer', { note: 'Interested' });

// Previewing an application must NEVER trigger a POST request
const postCountBeforePreview = backendCalls.filter(c => c.method === 'POST').length;
await configuredService.previewApplication('opp-blue-canopy-platform-engineer');
assert.equal(backendCalls.filter(c => c.method === 'POST').length, postCountBeforePreview);

assert.deepEqual(
  backendCalls.map(c => `${c.method} ${c.path}`),
  [
    'GET /api/v1/opportunities',
    'POST /api/v1/opportunities/opp-blue-canopy-platform-engineer/bookmark',
    'POST /api/v1/opportunities/opp-blue-canopy-platform-engineer/apply',
  ],
);
assert.deepEqual(backendCalls[1].body, { isBookmarked: true });
assert.deepEqual(backendCalls[2].body, { note: 'Interested' });

// Unconfigured submitApplication must reject honestly
await assert.rejects(
  service.submitApplication('opp-blue-canopy-platform-engineer', { note: 'Interested' }),
  error => error.code === 'OPPORTUNITIES_BACKEND_NOT_CONFIGURED',
);

// Failed backend write must propagate honestly
const failingOppService = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: {
    async request() {
      throw new Error('Bookmark failed 500');
    },
  },
});
await assert.rejects(
  failingOppService.toggleSaved('opp-blue-canopy-platform-engineer', { isBookmarked: true }),
  /Bookmark failed 500/,
);

// Local preview bookmark persistence across service reinitialization
const oppStorageMap = new Map();
const oppMockStorage = {
  getItem: key => (oppStorageMap.has(key) ? oppStorageMap.get(key) : null),
  setItem: (key, value) => oppStorageMap.set(key, String(value)),
  removeItem: key => oppStorageMap.delete(key),
};

const targetOpportunityId = opportunitiesPreviewData.opportunities.find(
  item => !opportunitiesPreviewData.initialState.savedIds.includes(item.id),
).id;

const persistedOppWriter = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  storage: oppMockStorage,
});
const savedResult = await persistedOppWriter.toggleSaved(targetOpportunityId);
assert.equal(savedResult.saved, true);

const persistedOppReader = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  storage: oppMockStorage,
});
const restoredSnapshot = await persistedOppReader.getOpportunitiesPreview();
assert.equal(
  restoredSnapshot.savedOpportunities.some(item => item.id === targetOpportunityId),
  true,
);

const unsavedResult = await persistedOppReader.toggleSaved(targetOpportunityId);
assert.equal(unsavedResult.saved, false);

const afterUnsaveReader = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  storage: oppMockStorage,
});
const afterUnsaveSnapshot = await afterUnsaveReader.getOpportunitiesPreview();
assert.equal(
  afterUnsaveSnapshot.savedOpportunities.some(item => item.id === targetOpportunityId),
  false,
);

// Corrupted localStorage falls back safely to initial preview savedIds
oppMockStorage.setItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY, '{corrupt');
const corruptOppService = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  storage: oppMockStorage,
});
const corruptSnapshot = await corruptOppService.getOpportunitiesPreview();
assert.equal(
  corruptSnapshot.savedOpportunities.length,
  opportunitiesPreviewData.initialState.savedIds.length,
);

// Backend failure must not write to localStorage
oppStorageMap.clear();
const backendFailWithStorage = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: {
    async request() {
      throw new Error('Backend bookmark error');
    },
  },
  storage: oppMockStorage,
});
await assert.rejects(
  backendFailWithStorage.toggleSaved('opp-silverline-backend-engineer', { isBookmarked: true }),
  /Backend bookmark error/,
);
assert.equal(oppStorageMap.has(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY), false);

// Unsaving all opportunities persists empty array and does not revert to defaults
oppStorageMap.clear();
const unsaveAllWriter = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  storage: oppMockStorage,
});
for (const savedId of opportunitiesPreviewData.initialState.savedIds) {
  await unsaveAllWriter.toggleSaved(savedId);
}
assert.deepEqual(
  JSON.parse(oppMockStorage.getItem(OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY)),
  [],
);
const unsaveAllReader = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  storage: oppMockStorage,
});
const emptySavedSnapshot = await unsaveAllReader.getOpportunitiesPreview();
assert.equal(emptySavedSnapshot.savedOpportunities.length, 0);
assert.equal(emptySavedSnapshot.tabCounts.saved, 0);

// Stored IDs are trimmed, deduplicated, and filtered to known opportunity IDs
oppMockStorage.setItem(
  OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY,
  JSON.stringify([
    `  ${targetOpportunityId}  `,
    targetOpportunityId,
    'unknown-opportunity-id',
    '',
    42,
  ]),
);
const sanitizedReader = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  storage: oppMockStorage,
});
const sanitizedSnapshot = await sanitizedReader.getOpportunitiesPreview();
assert.deepEqual(
  sanitizedSnapshot.savedOpportunities.map(item => item.id),
  [targetOpportunityId],
);

// Backend mode ignores pre-existing localStorage preview bookmarks and propagates GET failures
oppMockStorage.setItem(
  OPPORTUNITIES_SAVED_PREVIEW_STORAGE_KEY,
  JSON.stringify([opportunitiesPreviewData.opportunities[0].id]),
);
const backendIgnoringStorage = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: {
    async request() {
      return {
        opportunities: [{ ...opportunitiesPreviewData.opportunities[0], saved: false }],
      };
    },
  },
  storage: oppMockStorage,
});
const backendIgnoredSnapshot = await backendIgnoringStorage.getOpportunitiesPreview();
assert.equal(backendIgnoredSnapshot.previewOnly, false);
assert.equal(backendIgnoredSnapshot.savedOpportunities.length, 0);
assert.equal(backendIgnoredSnapshot.tabCounts.saved, 0);

const backendListFailureService = createOpportunitiesPreviewService(opportunitiesPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: {
    async request() {
      throw new Error('Opportunities GET 503');
    },
  },
  storage: oppMockStorage,
});
await assert.rejects(
  backendListFailureService.getOpportunitiesPreview(),
  /Opportunities GET 503/,
);

console.log(
  'Opportunities preview and backend-contract service checks passed.',
);
