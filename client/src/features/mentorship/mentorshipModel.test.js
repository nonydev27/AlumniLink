import assert from 'node:assert/strict';
import {
  EMPTY_MENTORSHIP_FILTERS,
  filterMentors,
  findMentorById,
  formatMentorshipAvailability,
  getMentorshipFilterOptions,
  normalizeMentorshipPreviewData,
  validateMentorshipPreviewData,
} from './mentorshipModel.js';
import { mentorshipPreviewData } from './mentorshipPreviewData.js';

const mentors = mentorshipPreviewData.mentors;
const findNames = options => filterMentors(mentors, options).map(mentor => mentor.name);
const originalData = JSON.stringify(mentorshipPreviewData);

assert.deepEqual(validateMentorshipPreviewData(mentorshipPreviewData), []);
assert.equal(findMentorById(mentors, 'mentor-nia-adusei'), mentors[0]);
assert.equal(findMentorById(mentors, ' mentor-nia-adusei '), mentors[0]);
[
  '',
  '   ',
  'unknown-mentor',
  null,
  undefined,
  42,
].forEach(mentorId => {
  assert.equal(findMentorById(mentors, mentorId), null);
});
assert.equal(findMentorById(null, 'mentor-nia-adusei'), null);

const normalized = normalizeMentorshipPreviewData(mentorshipPreviewData);
assert.notEqual(normalized, mentorshipPreviewData);
assert.notEqual(normalized.mentors, mentorshipPreviewData.mentors);
assert.notEqual(normalized.mentors[0].expertise, mentorshipPreviewData.mentors[0].expertise);
normalized.mentors[0].expertise.push('Test-only value');
assert.equal(mentorshipPreviewData.mentors[0].expertise.includes('Test-only value'), false);

const duplicateIds = structuredClone(mentorshipPreviewData);
duplicateIds.mentors[1].id = duplicateIds.mentors[0].id;
assert.ok(validateMentorshipPreviewData(duplicateIds).some(error => error.includes('IDs must be unique')));
assert.throws(() => normalizeMentorshipPreviewData(duplicateIds), TypeError);

const invalidAvailability = structuredClone(mentorshipPreviewData);
invalidAvailability.mentors[0].mentorshipAvailability = 'available-now';
assert.ok(validateMentorshipPreviewData(invalidAvailability)
  .some(error => error.includes('mentorshipAvailability')));

const missingMentorName = structuredClone(mentorshipPreviewData);
delete missingMentorName.mentors[0].name;
assert.ok(validateMentorshipPreviewData(missingMentorName)
  .some(error => error.includes('mentors[0].name')));
assert.throws(() => normalizeMentorshipPreviewData(missingMentorName), TypeError);

assert.ok(validateMentorshipPreviewData({ source: 'fictional-preview' })
  .some(error => error.includes('mentors must be an array')));

assert.equal(
  formatMentorshipAvailability('open'),
  'Open to mentorship (preview)',
);
assert.equal(formatMentorshipAvailability('unknown'), 'unknown');

[
  { query: '  nIA aduSEi ', expected: ['Nia Adusei'] },
  { query: 'platform engineer', expected: ['Nia Adusei'] },
  { query: 'COPPER FERN', expected: ['Tariq Owusu'] },
  { query: 'distributed systems', expected: ['Nia Adusei'] },
  { query: 'PUBLIC HEALTH', expected: ['Ama Serwaa'] },
  { query: 'cape coast', expected: ['Ama Serwaa'] },
  { query: '   ', expected: mentors.map(mentor => mentor.name) },
  { query: 'no matching mentor', expected: [] },
].forEach(({ query, expected }) => {
  assert.deepEqual(findNames({ query }), expected, `Unexpected search results for "${query}".`);
});

const filterOptions = getMentorshipFilterOptions(mentors);
assert.deepEqual(filterOptions.industries, [
  'Technology',
  'Design',
  'Public health',
  'Social enterprise',
]);
assert.deepEqual(filterOptions.expertise, [
  'Cloud infrastructure',
  'Distributed systems',
  'Design systems',
  'Portfolio development',
  'Health data',
  'Research methods',
  'Operations planning',
  'Career transitions',
]);
assert.deepEqual(filterOptions.graduationYears, [2012, 2015, 2018, 2021]);
assert.deepEqual(filterOptions.locations, [
  'Accra, Ghana',
  'Kumasi, Ghana',
  'Cape Coast, Ghana',
  'Remote',
]);
assert.deepEqual(filterOptions.mentorshipAvailability, ['open', 'limited', 'closed']);

assert.deepEqual(findNames({ industry: 'Technology' }), ['Nia Adusei']);
assert.deepEqual(findNames({ expertise: 'Portfolio development' }), ['Tariq Owusu']);
assert.deepEqual(findNames({ graduationYear: '2012' }), ['Ama Serwaa']);
assert.deepEqual(findNames({ location: 'Remote' }), ['Kojo Baffour']);
assert.deepEqual(findNames({ mentorshipAvailability: 'limited' }), ['Tariq Owusu']);

const combinedFilters = {
  query: 'research',
  industry: 'Public health',
  expertise: 'Health data',
  graduationYear: '2012',
  location: 'Cape Coast, Ghana',
  mentorshipAvailability: 'open',
};
assert.deepEqual(findNames(combinedFilters), ['Ama Serwaa']);
assert.deepEqual(findNames({ industry: 'Technology', expertise: 'Research methods' }), []);

assert.deepEqual(
  filterMentors(mentors, EMPTY_MENTORSHIP_FILTERS).map(mentor => mentor.name),
  mentors.map(mentor => mentor.name),
  'Resetting search and filters should restore all preview mentors.',
);
assert.deepEqual(filterMentors(mentors, { query: 'missing', location: 'Accra, Ghana' }), []);
assert.deepEqual(filterMentors(null), []);
assert.equal(JSON.stringify(mentorshipPreviewData), originalData, 'Filtering must not mutate preview data.');

console.log(
  'Mentorship model checks passed (lookup, validation, 8 search, 5 dropdown, combined, reset, and empty-result cases).',
);
