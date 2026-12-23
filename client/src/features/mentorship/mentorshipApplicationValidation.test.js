import assert from 'node:assert/strict';
import {
  createMentorshipApplicationPreview,
  EMPTY_MENTORSHIP_APPLICATION,
  MENTORSHIP_APPLICATION_FIELD_LIMITS,
  MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE,
  MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH,
  MENTORSHIP_APPLICATION_PREVIEW_NOTICE,
  validateMentorshipApplication,
} from './mentorshipModel.js';

const validApplication = {
  ...EMPTY_MENTORSHIP_APPLICATION,
  fullName: 'Alex Mensah',
  professionalRole: 'Senior Product Designer',
  organization: 'Northstar Studio',
  areaOfExpertise: 'Product design',
  yearsExperience: '5.5',
  mentoringTopics: 'Portfolio reviews and design systems',
  motivation: 'I want to share what I learned while building a design career.',
};

assert.deepEqual(validateMentorshipApplication(validApplication), {});
assert.deepEqual(validateMentorshipApplication({
  ...validApplication,
  yearsExperience: '0',
}), {});
assert.deepEqual(validateMentorshipApplication({
  ...validApplication,
  yearsExperience: String(MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE),
}), {});

const missingRequiredFields = { ...EMPTY_MENTORSHIP_APPLICATION };
const missingErrors = validateMentorshipApplication(missingRequiredFields);
[
  'fullName',
  'professionalRole',
  'areaOfExpertise',
  'yearsExperience',
  'mentoringTopics',
  'motivation',
].forEach(field => assert.ok(missingErrors[field], `${field} should be required.`));
assert.equal(missingErrors.organization, undefined, 'Organization should remain optional.');

const whitespaceRequiredFields = {
  ...validApplication,
  fullName: ' \t ',
  professionalRole: '\n',
  areaOfExpertise: '   ',
  mentoringTopics: '\t ',
  motivation: ' \n ',
};
const whitespaceErrors = validateMentorshipApplication(whitespaceRequiredFields);
['fullName', 'professionalRole', 'areaOfExpertise', 'mentoringTopics', 'motivation']
  .forEach(field => assert.ok(whitespaceErrors[field], `${field} should reject whitespace only.`));

[
  '',
  '   ',
  '-0.1',
  '-1',
  '81',
  'not a number',
  'Infinity',
].forEach(yearsExperience => {
  assert.ok(
    validateMentorshipApplication({ ...validApplication, yearsExperience }).yearsExperience,
    `Expected invalid experience value: ${yearsExperience}`,
  );
});
assert.ok(validateMentorshipApplication({
  ...validApplication,
  yearsExperience: Number.NaN,
}).yearsExperience);

[
  'fullName',
  'professionalRole',
  'organization',
  'areaOfExpertise',
  'mentoringTopics',
].forEach(field => {
  const limit = MENTORSHIP_APPLICATION_FIELD_LIMITS[field];
  assert.equal(
    validateMentorshipApplication({ ...validApplication, [field]: 'x'.repeat(limit) })[field],
    undefined,
    `${field} should accept its limit.`,
  );
  assert.ok(
    validateMentorshipApplication({ ...validApplication, [field]: 'x'.repeat(limit + 1) })[field],
    `${field} should reject text beyond its limit.`,
  );
});

const motivationLimit = MENTORSHIP_APPLICATION_FIELD_LIMITS.motivation;
assert.equal(
  validateMentorshipApplication({
    ...validApplication,
    motivation: 'x'.repeat(MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH),
  }).motivation,
  undefined,
  'Motivation should accept its minimum length.',
);
assert.ok(validateMentorshipApplication({
  ...validApplication,
  motivation: 'x'.repeat(MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH - 1),
}).motivation);
assert.equal(
  validateMentorshipApplication({
    ...validApplication,
    motivation: 'x'.repeat(motivationLimit),
  }).motivation,
  undefined,
  'Motivation should accept its maximum length.',
);
assert.ok(validateMentorshipApplication({
  ...validApplication,
  motivation: 'x'.repeat(motivationLimit + 1),
}).motivation);

const preview = createMentorshipApplicationPreview(validApplication);
assert.deepEqual(preview, {
  ...validApplication,
  notice: MENTORSHIP_APPLICATION_PREVIEW_NOTICE,
});
assert.throws(
  () => createMentorshipApplicationPreview({ ...validApplication, fullName: ' ' }),
  TypeError,
);

console.log(
  'Mentorship application validation checks passed (required fields, experience, limits, motivation, and preview).',
);
