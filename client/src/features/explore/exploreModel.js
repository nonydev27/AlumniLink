/**
 * @typedef {{
 *   id: string,
 *   name: string,
 *   role: string,
 *   company: string,
 *   skills: string[],
 *   location: string,
 *   industry: string,
 *   cohort: number,
 *   mentorshipAvailability: 'open' | 'limited' | 'closed',
 *   profileDescription: string
 * }} ExploreProfile
 *
 * @typedef {{
 *   source: 'fictional-preview',
 *   profiles: ExploreProfile[]
 * }} ExplorePreviewData
 */

const industryLabels = Object.freeze({
  'tech-saas-ai': 'Tech, SaaS & AI',
  finance: 'Finance & FinTech',
  design: 'Design & Creative',
  healthcare: 'Healthcare & Biotech',
});

const mentorshipLabels = Object.freeze({
  open: 'Open for mentorship',
  limited: 'Limited availability',
  closed: 'Not currently mentoring',
});

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function validateProfile(profile, path, errors) {
  [
    'id',
    'name',
    'role',
    'company',
    'location',
    'industry',
    'profileDescription',
  ].forEach(field => {
    if (!isNonEmptyString(profile[field])) {
      errors.push(`${path}.${field} must be a non-empty string.`);
    }
  });

  if (!Array.isArray(profile.skills)
    || profile.skills.some(skill => !isNonEmptyString(skill))) {
    errors.push(`${path}.skills must be an array of non-empty strings.`);
  }

  if (!Number.isInteger(profile.cohort) || profile.cohort < 1900 || profile.cohort > 2100) {
    errors.push(`${path}.cohort must be a valid four-digit graduation year.`);
  }

  if (!['open', 'limited', 'closed'].includes(profile.mentorshipAvailability)) {
    errors.push(`${path}.mentorshipAvailability must be open, limited, or closed.`);
  }
}

export function validateExplorePreviewData(data) {
  const errors = [];

  if (!isRecord(data)) {
    return ['Explore preview data must be an object.'];
  }

  if (data.source !== 'fictional-preview') {
    errors.push('Explore preview data source must be fictional-preview.');
  }

  if (!Array.isArray(data.profiles)) {
    errors.push('Explore preview profiles must be an array.');
    return errors;
  }

  const ids = [];
  data.profiles.forEach((profile, index) => {
    const path = `profiles[${index}]`;
    if (!isRecord(profile)) {
      errors.push(`${path} must be an object.`);
      return;
    }

    validateProfile(profile, path, errors);
    if (isNonEmptyString(profile.id)) ids.push(profile.id);
  });

  if (new Set(ids).size !== ids.length) {
    errors.push('Explore profile IDs must be unique.');
  }

  return errors;
}

export function normalizeExplorePreviewData(data) {
  const errors = validateExplorePreviewData(data);
  if (errors.length > 0) {
    throw new TypeError(`Invalid Explore preview data: ${errors.join(' ')}`);
  }

  return structuredClone(data);
}

export function formatExploreIndustry(industry) {
  return industryLabels[industry] || industry;
}

export function formatExploreMentorshipAvailability(availability) {
  return mentorshipLabels[availability] || availability;
}

export function getExploreFilterOptions(profiles) {
  const records = Array.isArray(profiles) ? profiles.filter(isRecord) : [];
  const uniqueValues = field => [...new Set(records.map(profile => profile[field]))];

  return {
    industries: uniqueValues('industry').filter(value => typeof value === 'string'),
    cohorts: uniqueValues('cohort').filter(Number.isInteger),
    mentorshipAvailability: uniqueValues('mentorshipAvailability')
      .filter(value => typeof value === 'string'),
    locations: uniqueValues('location').filter(value => typeof value === 'string'),
  };
}

export function filterExploreProfiles(profiles, {
  query = '',
  industry = '',
  cohort = '',
  mentorshipAvailability = '',
  location = '',
  mentorsAvailableOnly = false,
  quickIndustries = [],
} = {}) {
  if (!Array.isArray(profiles)) return [];

  const normalizedQuery = typeof query === 'string' ? query.trim().toLowerCase() : '';
  const selectedQuickIndustries = new Set(
    Array.isArray(quickIndustries) ? quickIndustries : [],
  );

  return profiles.filter(profile => {
    if (!isRecord(profile)) return false;

    if (normalizedQuery) {
      const searchableValues = [
        profile.name,
        profile.role,
        profile.company,
        ...(Array.isArray(profile.skills) ? profile.skills : []),
        profile.location,
        profile.industry,
        formatExploreIndustry(profile.industry),
      ];
      const matchesQuery = searchableValues.some(value => (
        typeof value === 'string' && value.toLowerCase().includes(normalizedQuery)
      ));

      if (!matchesQuery) return false;
    }

    if (industry && profile.industry !== industry) return false;
    if (cohort && String(profile.cohort) !== String(cohort)) return false;
    if (mentorshipAvailability && profile.mentorshipAvailability !== mentorshipAvailability) {
      return false;
    }
    if (location && profile.location !== location) return false;
    if (mentorsAvailableOnly && profile.mentorshipAvailability !== 'open') return false;
    if (
      selectedQuickIndustries.size > 0
      && !selectedQuickIndustries.has(profile.industry)
    ) {
      return false;
    }

    return true;
  });
}
