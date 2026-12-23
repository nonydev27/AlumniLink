import assert from 'node:assert/strict';
import {
  createMentorshipRequestPreview,
  MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH,
  MENTORSHIP_REQUEST_PREVIEW_NOTICE,
  validateMentorshipRequestMessage,
} from './mentorshipModel.js';

const validMessage = 'I would value advice on starting a career in public health.';

assert.equal(validateMentorshipRequestMessage(validMessage), null);
assert.equal(validateMentorshipRequestMessage('x'.repeat(MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH)), null);
assert.match(validateMentorshipRequestMessage(''), /Enter a message/);
assert.match(validateMentorshipRequestMessage('   \n\t  '), /Enter a message/);
assert.match(
  validateMentorshipRequestMessage('x'.repeat(MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH + 1)),
  /500 characters or fewer/,
);
assert.match(validateMentorshipRequestMessage(null), /Enter a message/);

assert.deepEqual(
  createMentorshipRequestPreview('  Ama Serwaa  ', validMessage),
  {
    mentorName: 'Ama Serwaa',
    message: validMessage,
    notice: 'Preview only — your mentorship request has NOT been sent.',
  },
);
assert.equal(
  MENTORSHIP_REQUEST_PREVIEW_NOTICE,
  'Preview only — your mentorship request has NOT been sent.',
);
assert.throws(() => createMentorshipRequestPreview('', validMessage), TypeError);
assert.throws(() => createMentorshipRequestPreview('Ama Serwaa', '  '), TypeError);

console.log('Mentorship request validation checks passed (required, whitespace, limit, and preview content).');
