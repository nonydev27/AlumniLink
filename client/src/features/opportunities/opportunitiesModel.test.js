import assert from 'node:assert/strict';
import {
  createOpportunityPreviewState,
  dismissOpportunityRecommendation,
  filterOpportunities,
  getOpportunitySummary,
  getOpportunityTabCounts,
  normalizeOpportunityRecord,
  normalizeOpportunitiesPreviewData,
  paginateOpportunities,
  recordApplicationPreview,
  recordReferralPreview,
  sortOpportunities,
  toggleSavedOpportunity,
  validateOpportunityRecord,
  validateOpportunitiesPreviewData,
} from './opportunitiesModel.js';
import { opportunitiesPreviewData } from './opportunitiesPreviewData.js';

const opportunities = opportunitiesPreviewData.opportunities;
const originalData = JSON.stringify(opportunitiesPreviewData);
const normalizedData = normalizeOpportunitiesPreviewData(opportunitiesPreviewData);
const records = normalizedData.opportunities;
const findIds = filters => filterOpportunities(records, filters).map(item => item.id);

assert.deepEqual(validateOpportunitiesPreviewData(opportunitiesPreviewData), []);
assert.deepEqual(validateOpportunityRecord(opportunities[0]), []);
assert.equal(records.length, 16);
assert.notEqual(normalizedData, opportunitiesPreviewData);
assert.notEqual(normalizedData.opportunities[0], opportunitiesPreviewData.opportunities[0]);
assert.equal(records[0].title, opportunities[0].title);
assert.deepEqual(
  [...new Set(records.map(record => record.category))].sort(),
  ['apprenticeship', 'fellowship', 'internship', 'job', 'scholarship', 'volunteering'],
);
assert.deepEqual(
  records.reduce((counts, record) => ({
    ...counts,
    [record.category]: (counts[record.category] || 0) + 1,
  }), {}),
  {
    job: 4,
    internship: 3,
    scholarship: 3,
    volunteering: 3,
    fellowship: 2,
    apprenticeship: 1,
  },
);
assert.ok(opportunitiesPreviewData.recommendations.every(item => item.isSample));

const normalizedRecord = normalizeOpportunityRecord({
  ...opportunities[0],
  id: '  sample-id  ',
  title: '  Sample title ',
  organization: '  Fictional group ',
  location: '  Remote ',
  description: '  Sample description ',
  tags: ['  one ', ' two'],
  compensation: { ...opportunities[0].compensation, currency: ' usd ' },
  endorsementNote: '  Sample note ',
});
assert.equal(normalizedRecord.id, 'sample-id');
assert.equal(normalizedRecord.title, 'Sample title');
assert.deepEqual(normalizedRecord.tags, ['one', 'two']);
assert.equal(normalizedRecord.compensation.currency, 'USD');
assert.equal(normalizedRecord.endorsementNote, 'Sample note');

[
  null,
  [],
  {},
].forEach(record => {
  assert.ok(validateOpportunityRecord(record).length > 0);
  assert.throws(() => normalizeOpportunityRecord(record), TypeError);
});

[
  [{ ...opportunities[0], id: ' ' }, 'id'],
  [{ ...opportunities[0], title: '' }, 'title'],
  [{ ...opportunities[0], category: 'unknown' }, 'category'],
  [{ ...opportunities[0], sector: 'unknown' }, 'sector'],
  [{ ...opportunities[0], arrangement: 'unknown' }, 'arrangement'],
  [{ ...opportunities[0], schedule: 'unknown' }, 'schedule'],
  [{ ...opportunities[0], compensation: { ...opportunities[0].compensation, minimum: -1 } }, 'minimum'],
  [{ ...opportunities[0], compensation: { ...opportunities[0].compensation, minimum: 5000 } }, 'must not exceed'],
  [{ ...opportunities[0], tags: ['valid', ' '] }, 'tags'],
  [{ ...opportunities[0], postedAt: 'not-a-date' }, 'postedAt'],
  [{ ...opportunities[0], deadline: 'not-a-date' }, 'deadline'],
  [{ ...opportunities[0], endorsed: 'yes' }, 'endorsed'],
].forEach(([record, field]) => {
  assert.ok(
    validateOpportunityRecord(record).some(error => error.includes(field)),
    `Expected validation error for ${field}.`,
  );
});
assert.equal(validateOpportunityRecord({
  ...opportunities[0],
  deadline: null,
}).length, 0);

const duplicateIdData = structuredClone(opportunitiesPreviewData);
duplicateIdData.opportunities[1].id = duplicateIdData.opportunities[0].id;
assert.ok(validateOpportunitiesPreviewData(duplicateIdData).some(error => error.includes('unique')));
assert.throws(() => normalizeOpportunitiesPreviewData(duplicateIdData), TypeError);
const invalidRecommendation = structuredClone(opportunitiesPreviewData);
invalidRecommendation.recommendations[0].opportunityId = 'missing-id';
assert.ok(validateOpportunitiesPreviewData(invalidRecommendation).some(error => error.includes('reference')));
assert.throws(() => normalizeOpportunitiesPreviewData({ source: 'other' }), TypeError);
assert.equal(JSON.stringify(opportunitiesPreviewData), originalData);

assert.deepEqual(findIds({}), records.map(item => item.id), 'No filters should show every opportunity.');
assert.deepEqual(findIds(null), records.map(item => item.id));
assert.deepEqual(filterOpportunities(null), []);
assert.deepEqual(findIds({ query: '  PLATFORM   ENGINEER ' }), ['opp-blue-canopy-platform-engineer']);
assert.deepEqual(findIds({ query: 'copperleaf' }), ['opp-copperleaf-finance-analyst']);
assert.deepEqual(findIds({ query: '4200' }), ['opp-blue-canopy-platform-engineer']);
assert.deepEqual(findIds({ query: 'remote west africa' }), [
  'opp-lighthouse-design-intern',
  'opp-sunroom-health-scholarship',
]);
assert.deepEqual(findIds({ query: 'not a real opportunity' }), []);
assert.deepEqual(findIds({ query: 42 }), records.map(item => item.id));

assert.deepEqual(findIds({ category: 'scholarship' }), [
  'opp-riverstone-research-scholarship',
  'opp-kite-string-education-grant',
  'opp-sunroom-health-scholarship',
]);
assert.deepEqual(findIds({ sector: 'environment' }), [
  'opp-openpath-climate-fellow',
  'opp-tideglass-restoration-fellow',
]);
assert.deepEqual(findIds({ schedule: 'internship' }), [
  'opp-lighthouse-design-intern',
  'opp-wellbridge-health-intern',
  'opp-cloudberry-software-intern',
]);
assert.deepEqual(findIds({ arrangement: 'onsite' }), [
  'opp-copperleaf-finance-analyst',
  'opp-riverstone-research-scholarship',
  'opp-wellbridge-health-intern',
  'opp-brightsteps-reading-volunteer',
]);
assert.deepEqual(findIds({ minCompensation: 3000 }), [
  'opp-blue-canopy-platform-engineer',
  'opp-copperleaf-finance-analyst',
  'opp-commonthread-social-enterprise',
]);
assert.deepEqual(findIds({ minCompensation: 1000, maxCompensation: 2000 }), [
  'opp-lighthouse-design-intern',
  'opp-riverstone-research-scholarship',
  'opp-openpath-climate-fellow',
  'opp-meridian-community-coordinator',
  'opp-kite-string-education-grant',
  'opp-horizon-apprentice',
  'opp-tideglass-restoration-fellow',
  'opp-sunroom-health-scholarship',
  'opp-cloudberry-software-intern',
]);
assert.deepEqual(findIds({ compensationType: 'unpaid' }), [
  'opp-neighborcode-volunteer',
  'opp-civicworks-accessibility-volunteer',
  'opp-brightsteps-reading-volunteer',
]);
assert.deepEqual(findIds({ experienceLevel: 'student' }), [
  'opp-lighthouse-design-intern',
  'opp-riverstone-research-scholarship',
  'opp-wellbridge-health-intern',
  'opp-kite-string-education-grant',
  'opp-sunroom-health-scholarship',
  'opp-cloudberry-software-intern',
]);
assert.deepEqual(findIds({ endorsementStatus: 'endorsed' }), [
  'opp-blue-canopy-platform-engineer',
  'opp-lighthouse-design-intern',
  'opp-openpath-climate-fellow',
  'opp-horizon-apprentice',
  'opp-commonthread-social-enterprise',
]);
assert.deepEqual(findIds({ endorsementStatus: 'not-endorsed' }), records
  .filter(item => !item.endorsed)
  .map(item => item.id));

assert.deepEqual(findIds({
  category: 'internship',
  sector: 'technology',
  arrangement: 'remote',
  experienceLevel: 'student',
  minCompensation: 800,
  maxCompensation: 1200,
  endorsementStatus: 'not-endorsed',
}), ['opp-cloudberry-software-intern']);
assert.deepEqual(findIds({ category: 'not-a-category' }), []);
assert.deepEqual(findIds({ quickFilter: 'internships' }), findIds({ category: 'internship' }));
assert.deepEqual(findIds({ quickFilter: 'scholarships' }), findIds({ category: 'scholarship' }));
assert.deepEqual(findIds({ quickFilter: 'volunteering' }), findIds({ category: 'volunteering' }));
assert.deepEqual(findIds({ quickFilter: 'remote' }), records
  .filter(item => item.arrangement === 'remote')
  .map(item => item.id));
assert.deepEqual(findIds({ quickFilter: 'endorsed' }), findIds({ endorsementStatus: 'endorsed' }));
assert.deepEqual(findIds({ quickFilter: 'invalid' }), []);
assert.deepEqual(findIds({ minCompensation: -5 }), []);
assert.deepEqual(findIds({ minCompensation: 2000, maxCompensation: 1000 }), []);
assert.deepEqual(findIds({ query: 'no matches', sector: 'technology' }), []);

assert.deepEqual(
  sortOpportunities(records, 'newest').slice(0, 3).map(item => item.id),
  [
    'opp-cloudberry-software-intern',
    'opp-lighthouse-design-intern',
    'opp-blue-canopy-platform-engineer',
  ],
);
assert.equal(sortOpportunities(records, 'compensation-desc')[0].id, 'opp-blue-canopy-platform-engineer');
assert.equal(sortOpportunities(records, 'compensation-asc')[0].id, 'opp-neighborcode-volunteer');
assert.deepEqual(
  sortOpportunities(records, 'title').slice(0, 3).map(item => item.title),
  ['Applied Research Scholarship', 'Climate Data Fellow', 'Coastal Restoration Fellow'],
);
assert.deepEqual(
  sortOpportunities(records, 'invalid').map(item => item.id),
  sortOpportunities(records, 'newest').map(item => item.id),
);
assert.deepEqual(sortOpportunities(null), []);
assert.deepEqual(records.map(item => item.id), opportunities.map(item => item.id));

const firstPage = paginateOpportunities(records, { page: 1, pageSize: 5 });
assert.deepEqual(firstPage.items.map(item => item.id), records.slice(0, 5).map(item => item.id));
assert.equal(firstPage.totalPages, 4);
assert.equal(firstPage.hasPreviousPage, false);
assert.equal(firstPage.hasNextPage, true);
const lastPage = paginateOpportunities(records, { page: 99, pageSize: 5 });
assert.equal(lastPage.page, 4);
assert.equal(lastPage.items.length, 1);
assert.equal(lastPage.hasNextPage, false);
assert.equal(paginateOpportunities(records, { page: 0, pageSize: 0 }).page, 1);
assert.equal(paginateOpportunities(records, { page: 1, pageSize: 1000 }).pageSize, 100);
assert.deepEqual(paginateOpportunities([], { page: 8 }), {
  items: [],
  page: 1,
  pageSize: 6,
  totalItems: 0,
  totalPages: 0,
  hasPreviousPage: false,
  hasNextPage: false,
});
assert.deepEqual(paginateOpportunities(null).items, []);
assert.equal(paginateOpportunities(records, null).pageSize, 6);

let state = createOpportunityPreviewState(opportunitiesPreviewData.initialState);
assert.deepEqual(getOpportunityTabCounts(records, state), {
  all: 16,
  saved: 3,
  applications: 1,
});
const initialSummary = getOpportunitySummary(records, state);
assert.equal(initialSummary.totalOpportunities, 16);
assert.equal(initialSummary.savedCount, 3);
assert.equal(initialSummary.applicationCount, 1);
assert.equal(initialSummary.savedOpportunities[0].id, 'opp-blue-canopy-platform-engineer');
assert.equal(getOpportunityTabCounts(null, null).all, 0);

const originalState = structuredClone(state);
state = toggleSavedOpportunity(state, 'opp-copperleaf-finance-analyst');
assert.ok(state.savedIds.includes('opp-copperleaf-finance-analyst'));
state = toggleSavedOpportunity(state, 'opp-copperleaf-finance-analyst');
assert.ok(!state.savedIds.includes('opp-copperleaf-finance-analyst'));
state = toggleSavedOpportunity(state, '');
assert.deepEqual(state.savedIds, originalState.savedIds);
state = dismissOpportunityRecommendation(state, 'recommendation-platform-engineer');
state = dismissOpportunityRecommendation(state, 'recommendation-platform-engineer');
assert.deepEqual(state.dismissedRecommendationIds, ['recommendation-platform-engineer']);
state = recordApplicationPreview(state, 'opp-blue-canopy-platform-engineer');
state = recordApplicationPreview(state, 'opp-blue-canopy-platform-engineer');
assert.equal(state.applicationIds.filter(id => id === 'opp-blue-canopy-platform-engineer').length, 1);
state = recordReferralPreview(state, 'opp-blue-canopy-platform-engineer', '  Discuss role fit  ');
state = recordReferralPreview(state, null, 'General networking question');
assert.deepEqual(state.referralPreviews, [
  {
    opportunityId: 'opp-blue-canopy-platform-engineer',
    message: 'Discuss role fit',
  },
  {
    opportunityId: null,
    message: 'General networking question',
  },
]);
assert.equal(recordApplicationPreview(state, null).applicationIds.length, state.applicationIds.length);
assert.equal(recordReferralPreview(state, null, ' ').referralPreviews.length, 2);
assert.equal(originalState.savedIds.includes('opp-copperleaf-finance-analyst'), false);

const invalidState = createOpportunityPreviewState({
  savedIds: ['one', 'one', null, ' two '],
  applicationIds: 'not-an-array',
  dismissedRecommendationIds: [],
  referralPreviews: [{ opportunityId: null, message: ' Sample ' }, null],
});
assert.deepEqual(invalidState.savedIds, ['one', 'two']);
assert.deepEqual(invalidState.applicationIds, []);
assert.deepEqual(invalidState.referralPreviews, [{ opportunityId: null, message: 'Sample' }]);
assert.equal(getOpportunityTabCounts(records, {
  savedIds: ['unknown-id'],
  applicationIds: ['unknown-id'],
}).saved, 0);
assert.equal(JSON.stringify(opportunitiesPreviewData), originalData);

console.log(
  'Opportunities model checks passed (16-record fixture, validation/normalization, search, filters, sorting, pagination, summaries, preview transitions, and immutability).',
);
