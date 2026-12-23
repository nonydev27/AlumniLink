import assert from 'node:assert/strict';
import { createMentorshipPreviewService, mentorshipPreviewService } from './mentorshipService.js';
import { mentorshipPreviewData } from './mentorshipPreviewData.js';

const firstResult = await mentorshipPreviewService.listMentors();
assert.equal(firstResult.length, mentorshipPreviewData.mentors.length);
assert.notEqual(firstResult, mentorshipPreviewData.mentors);
assert.notEqual(firstResult[0], mentorshipPreviewData.mentors[0]);
assert.notEqual(firstResult[0].expertise, mentorshipPreviewData.mentors[0].expertise);

firstResult[0].expertise.push('Test-only value');
const secondResult = await mentorshipPreviewService.listMentors();
assert.equal(secondResult[0].expertise.includes('Test-only value'), false);

const mentor = await mentorshipPreviewService.getMentorById('mentor-nia-adusei');
assert.equal(mentor.name, 'Nia Adusei');
assert.notEqual(mentor, mentorshipPreviewData.mentors[0]);
assert.notEqual(mentor.expertise, mentorshipPreviewData.mentors[0].expertise);
assert.equal(await mentorshipPreviewService.getMentorById('unknown-mentor'), null);
assert.equal(await mentorshipPreviewService.getMentorById(''), null);
assert.equal(await mentorshipPreviewService.getMentorById(null), null);

const abortedBeforeCall = new AbortController();
abortedBeforeCall.abort();
await assert.rejects(
  mentorshipPreviewService.listMentors({ signal: abortedBeforeCall.signal }),
  error => error.name === 'AbortError',
);
await assert.rejects(
  mentorshipPreviewService.getMentorById('mentor-nia-adusei', { signal: abortedBeforeCall.signal }),
  error => error.name === 'AbortError',
);

const abortedDuringCall = new AbortController();
const pendingRequest = mentorshipPreviewService.listMentors({ signal: abortedDuringCall.signal });
abortedDuringCall.abort();
await assert.rejects(pendingRequest, error => error.name === 'AbortError');

const invalidService = createMentorshipPreviewService({ source: 'invalid', mentors: [] });
await assert.rejects(invalidService.listMentors(), TypeError);
await assert.rejects(invalidService.getMentorById('mentor-nia-adusei'), TypeError);

const missingDataService = createMentorshipPreviewService({ source: 'fictional-preview' });
await assert.rejects(missingDataService.getMentorById('unknown-mentor'), TypeError);

// Backend-configured contract checks
const calls = [];
const configuredMentorship = createMentorshipPreviewService(mentorshipPreviewData, {
  config: { baseUrl: 'https://api.example.test', isConfigured: true },
  client: {
    async request(path, options = {}) {
      calls.push({ path, method: options.method, body: options.body });
      if (options.method === 'GET') return mentorshipPreviewData.mentors.slice(0, 1);
      return { submitted: true };
    },
  },
});
const remoteMentors = await configuredMentorship.listMentors();
assert.equal(remoteMentors.length, 1);
await configuredMentorship.applyAsMentor({ fullName: 'Alex Morgan' });
assert.deepEqual(
  calls.map(c => `${c.method} ${c.path}`),
  ['GET /api/v1/mentors', 'POST /api/v1/mentorship/apply'],
);
assert.deepEqual(calls[1].body, { fullName: 'Alex Morgan' });

// Unconfigured applyAsMentor must reject honestly
await assert.rejects(
  mentorshipPreviewService.applyAsMentor({ fullName: 'Alex Morgan' }),
  error => error.code === 'MENTORSHIP_BACKEND_NOT_CONFIGURED',
);

console.log('Mentorship preview and backend-contract service checks passed.');
