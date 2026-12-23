import assert from 'node:assert/strict';
import {
  filterExploreProfiles,
  getExploreFilterOptions,
} from './exploreModel.js';
import { explorePreviewData } from './explorePreviewData.js';

const profiles = explorePreviewData.profiles;
const findNames = options => filterExploreProfiles(profiles, options).map(profile => profile.name);
const originalData = JSON.stringify(explorePreviewData);

const searchCases = [
  { query: '  pRIyA sHarMa ', expected: ['Priya Sharma'] },
  { query: 'software engineer', expected: ['Priya Sharma'] },
  { query: 'morgan stanley', expected: ['Marcus Vance'] },
  { query: 'gOlAnG', expected: ['Kwame Mensah'] },
  { query: 'berlin', expected: ['Elena Rostova'] },
  { query: 'fintech', expected: ['Marcus Vance'] },
  { query: '   ', expected: profiles.map(profile => profile.name) },
  { query: 'no matching alumni', expected: [] },
];

searchCases.forEach(({ query, expected }) => {
  assert.deepEqual(findNames({ query }), expected, `Unexpected search results for "${query}".`);
});

const filterOptions = getExploreFilterOptions(profiles);
assert.deepEqual(filterOptions.industries, [
  'tech-saas-ai',
  'finance',
  'design',
  'healthcare',
]);
assert.deepEqual(filterOptions.cohorts, [2017, 2014, 2019, 2016, 2020, 2018]);
assert.deepEqual(filterOptions.mentorshipAvailability, ['open']);
assert.deepEqual(filterOptions.locations, [
  'San Francisco, CA',
  'New York, NY',
  'Berlin, Germany',
  'Accra, Ghana',
  'London, UK',
  'Stockholm, Sweden',
]);

assert.deepEqual(findNames({ industry: 'finance' }), ['Marcus Vance']);
assert.deepEqual(findNames({ cohort: 2019 }), ['Elena Rostova']);
assert.deepEqual(findNames({ mentorshipAvailability: 'open' }), profiles.map(profile => profile.name));
assert.deepEqual(findNames({ location: 'Accra, Ghana' }), ['Kwame Mensah']);

assert.deepEqual(findNames({
  query: 'engineer',
  industry: 'tech-saas-ai',
  cohort: 2017,
  mentorshipAvailability: 'open',
  location: 'San Francisco, CA',
  mentorsAvailableOnly: true,
  quickIndustries: ['tech-saas-ai'],
}), ['Priya Sharma']);
assert.deepEqual(findNames({
  quickIndustries: ['finance', 'design'],
}), ['Marcus Vance', 'Elena Rostova']);
[
  { industry: 'tech-saas-ai', expected: ['Priya Sharma', 'Kwame Mensah', 'Amara Okafor'] },
  { industry: 'finance', expected: ['Marcus Vance'] },
  { industry: 'design', expected: ['Elena Rostova'] },
  { industry: 'healthcare', expected: ['Dr. Sofia Reyes'] },
].forEach(({ industry, expected }) => {
  assert.deepEqual(findNames({ quickIndustries: [industry] }), expected);
});
assert.deepEqual(findNames({
  industry: 'finance',
  quickIndustries: ['design'],
}), []);
assert.deepEqual(findNames({ query: 'no matching alumni', industry: 'finance' }), []);

const variedMentorshipProfiles = structuredClone(profiles);
variedMentorshipProfiles[0].mentorshipAvailability = 'limited';
variedMentorshipProfiles[1].mentorshipAvailability = 'closed';
assert.deepEqual(
  filterExploreProfiles(variedMentorshipProfiles, { mentorsAvailableOnly: true })
    .map(profile => profile.name),
  profiles.slice(2).map(profile => profile.name),
);
assert.equal(JSON.stringify(explorePreviewData), originalData, 'Filtering must not mutate preview data.');
assert.deepEqual(filterExploreProfiles(null), []);

console.log(
  'Explore filtering checks passed (8 search, 4 dropdown, 6 quick-filter, 3 combined-filter, and 2 edge cases).',
);
