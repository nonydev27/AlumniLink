/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   role: string,
 *   organization: string,
 *   education: string,
 *   graduationYear: number,
 *   industry: string,
 *   expertise: string[],
 *   location: string,
 *   yearsExperience: number,
 *   mentorshipAvailability: 'open' | 'limited' | 'closed',
 *   biography: string
 * }} MentorshipProfile
 *
 * @typedef {{
 *   source: 'fictional-preview',
 *   mentors: MentorshipProfile[]
 * }} MentorshipPreviewData
 */

const mentorshipAvailabilityLabels = Object.freeze({
  open: 'Open to mentorship (preview)',
  limited: 'Limited availability (preview)',
  closed: 'Not currently mentoring (preview)',
});

export const EMPTY_MENTORSHIP_FILTERS = Object.freeze({
  query: '',
  industry: '',
  expertise: '',
  graduationYear: '',
  location: '',
  mentorshipAvailability: '',
});

export const MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH = 500;
export const MENTORSHIP_REQUEST_PREVIEW_NOTICE =
  'Preview only — your mentorship request has NOT been sent.';
export const EMPTY_MENTORSHIP_APPLICATION = Object.freeze({
  fullName: '',
  professionalRole: '',
  organization: '',
  areaOfExpertise: '',
  yearsExperience: '',
  mentoringTopics: '',
  motivation: '',
});
export const MENTORSHIP_APPLICATION_FIELD_LIMITS = Object.freeze({
  fullName: 100,
  professionalRole: 120,
  organization: 120,
  areaOfExpertise: 120,
  mentoringTopics: 500,
  motivation: 500,
});
export const MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH = 30;
export const MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE = 80;
export const MENTORSHIP_APPLICATION_PREVIEW_NOTICE =
  'Preview only — your mentor application has NOT been submitted.';

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateMentor(mentor, path, errors) {
  [
    'id',
    'name',
    'role',
    'organization',
    'education',
    'industry',
    'location',
    'biography',
  ].forEach(field => {
    if (!isNonEmptyString(mentor[field])) {
      errors.push(`${path}.${field} must be a non-empty string.`);
    }
  });

  if (!Number.isInteger(mentor.graduationYear)
    || mentor.graduationYear < 1900
    || mentor.graduationYear > 2100) {
    errors.push(`${path}.graduationYear must be a valid four-digit year.`);
  }

  if (!Array.isArray(mentor.expertise)
    || mentor.expertise.length === 0
    || mentor.expertise.some(item => !isNonEmptyString(item))) {
    errors.push(`${path}.expertise must be a non-empty array of non-empty strings.`);
  }

  if (!Number.isInteger(mentor.yearsExperience)
    || mentor.yearsExperience < 0
    || mentor.yearsExperience > 80) {
    errors.push(`${path}.yearsExperience must be an integer between 0 and 80.`);
  }

  if (!['open', 'limited', 'closed'].includes(mentor.mentorshipAvailability)) {
    errors.push(`${path}.mentorshipAvailability must be open, limited, or closed.`);
  }
}

export function validateMentorshipPreviewData(data) {
  const errors = [];

  if (!isRecord(data)) {
    return ['Mentorship preview data must be an object.'];
  }

  if (data.source !== 'fictional-preview') {
    errors.push('Mentorship preview data source must be fictional-preview.');
  }

  if (!Array.isArray(data.mentors)) {
    errors.push('Mentorship preview mentors must be an array.');
    return errors;
  }

  const ids = [];
  data.mentors.forEach((mentor, index) => {
    const path = `mentors[${index}]`;
    if (!isRecord(mentor)) {
      errors.push(`${path} must be an object.`);
      return;
    }

    validateMentor(mentor, path, errors);
    if (isNonEmptyString(mentor.id)) ids.push(mentor.id);
  });

  if (new Set(ids).size !== ids.length) {
    errors.push('Mentorship profile IDs must be unique.');
  }

  return errors;
}

export function normalizeMentorshipPreviewData(data) {
  const errors = validateMentorshipPreviewData(data);
  if (errors.length > 0) {
    throw new TypeError(`Invalid Mentorship preview data: ${errors.join(' ')}`);
  }

  return structuredClone(data);
}

export function findMentorById(mentors, mentorId) {
  if (!Array.isArray(mentors) || !isNonEmptyString(mentorId)) return null;

  const normalizedId = mentorId.trim();
  return mentors.find(mentor => isRecord(mentor) && mentor.id === normalizedId) || null;
}

export function validateMentorshipRequestMessage(message) {
  if (typeof message !== 'string' || message.trim().length === 0) {
    return 'Enter a message explaining why you would like mentorship.';
  }

  if (message.length > MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH) {
    return `Keep your message to ${MENTORSHIP_REQUEST_MESSAGE_MAX_LENGTH} characters or fewer.`;
  }

  return null;
}

export function createMentorshipRequestPreview(mentorName, message) {
  if (!isNonEmptyString(mentorName)) {
    throw new TypeError('A mentor name is required for the preview.');
  }

  const validationError = validateMentorshipRequestMessage(message);
  if (validationError) {
    throw new TypeError(validationError);
  }

  return {
    mentorName: mentorName.trim(),
    message,
    notice: MENTORSHIP_REQUEST_PREVIEW_NOTICE,
  };
}

export function validateMentorshipApplication(application) {
  const values = isRecord(application) ? application : {};
  const errors = {};

  const validateTextField = (field, label, limit, required = true, minimumLength = 0) => {
    const value = values[field];

    if (typeof value !== 'string') {
      if (required || (value !== undefined && value !== null)) {
        errors[field] = `${label} must be text.`;
      }
      return;
    }

    if (required && value.trim().length === 0) {
      errors[field] = `${label} is required.`;
    } else if (value.length > limit) {
      errors[field] = `${label} must be ${limit} characters or fewer.`;
    } else if (minimumLength > 0 && value.trim().length < minimumLength) {
      errors[field] = `${label} must be at least ${minimumLength} non-space characters.`;
    }
  };

  validateTextField(
    'fullName',
    'Full name',
    MENTORSHIP_APPLICATION_FIELD_LIMITS.fullName,
  );
  validateTextField(
    'professionalRole',
    'Current professional role',
    MENTORSHIP_APPLICATION_FIELD_LIMITS.professionalRole,
  );
  validateTextField(
    'organization',
    'Company or organisation',
    MENTORSHIP_APPLICATION_FIELD_LIMITS.organization,
    false,
  );
  validateTextField(
    'areaOfExpertise',
    'Area of expertise',
    MENTORSHIP_APPLICATION_FIELD_LIMITS.areaOfExpertise,
  );
  validateTextField(
    'mentoringTopics',
    'Mentoring topics or skills',
    MENTORSHIP_APPLICATION_FIELD_LIMITS.mentoringTopics,
  );
  validateTextField(
    'motivation',
    'Motivation statement',
    MENTORSHIP_APPLICATION_FIELD_LIMITS.motivation,
    true,
    MENTORSHIP_APPLICATION_MIN_MOTIVATION_LENGTH,
  );

  const experienceInput = values.yearsExperience;
  const experienceText = typeof experienceInput === 'number'
    ? String(experienceInput)
    : typeof experienceInput === 'string'
      ? experienceInput.trim()
      : '';
  const experiencePattern = /^[+-]?(?:\d+(?:\.\d*)?|\.\d+)(?:e[+-]?\d+)?$/i;
  const experience = Number(experienceText);

  if (!experiencePattern.test(experienceText)
    || !Number.isFinite(experience)
    || experience < 0
    || experience > MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE) {
    errors.yearsExperience =
      `Enter a number from 0 to ${MENTORSHIP_APPLICATION_MAX_YEARS_EXPERIENCE}.`;
  }

  return errors;
}

export function createMentorshipApplicationPreview(application) {
  const errors = validateMentorshipApplication(application);
  if (Object.keys(errors).length > 0) {
    throw new TypeError('Cannot preview an invalid mentor application.');
  }

  return {
    fullName: application.fullName,
    professionalRole: application.professionalRole,
    organization: typeof application.organization === 'string' ? application.organization : '',
    areaOfExpertise: application.areaOfExpertise,
    yearsExperience: typeof application.yearsExperience === 'number'
      ? String(application.yearsExperience)
      : application.yearsExperience.trim(),
    mentoringTopics: application.mentoringTopics,
    motivation: application.motivation,
    notice: MENTORSHIP_APPLICATION_PREVIEW_NOTICE,
  };
}

export function formatMentorshipAvailability(availability) {
  return mentorshipAvailabilityLabels[availability] || availability;
}

export function getMentorshipFilterOptions(mentors) {
  const records = Array.isArray(mentors) ? mentors.filter(isRecord) : [];
  const uniqueValues = field => [...new Set(records.map(mentor => mentor[field]))];
  const expertise = records.flatMap(mentor => (
    Array.isArray(mentor.expertise) ? mentor.expertise : []
  ));

  return {
    industries: uniqueValues('industry').filter(isNonEmptyString),
    expertise: [...new Set(expertise.filter(isNonEmptyString))],
    graduationYears: uniqueValues('graduationYear')
      .filter(Number.isInteger)
      .sort((first, second) => first - second),
    locations: uniqueValues('location').filter(isNonEmptyString),
    mentorshipAvailability: uniqueValues('mentorshipAvailability')
      .filter(value => ['open', 'limited', 'closed'].includes(value)),
  };
}

export function filterMentors(mentors, {
  query = '',
  industry = '',
  expertise = '',
  graduationYear = '',
  location = '',
  mentorshipAvailability = '',
} = {}) {
  if (!Array.isArray(mentors)) return [];

  const normalizedQuery = typeof query === 'string' ? query.trim().toLowerCase() : '';

  return mentors.filter(mentor => {
    if (!isRecord(mentor)) return false;

    if (normalizedQuery) {
      const searchableValues = [
        mentor.name,
        mentor.role,
        mentor.organization,
        ...(Array.isArray(mentor.expertise) ? mentor.expertise : []),
        mentor.industry,
        mentor.location,
      ];
      const matchesQuery = searchableValues.some(value => (
        typeof value === 'string' && value.toLowerCase().includes(normalizedQuery)
      ));

      if (!matchesQuery) return false;
    }

    if (industry && mentor.industry !== industry) return false;
    if (expertise && (!Array.isArray(mentor.expertise) || !mentor.expertise.includes(expertise))) {
      return false;
    }
    if (graduationYear && String(mentor.graduationYear) !== String(graduationYear)) {
      return false;
    }
    if (location && mentor.location !== location) return false;
    if (mentorshipAvailability && mentor.mentorshipAvailability !== mentorshipAvailability) {
      return false;
    }

    return true;
  });
}
