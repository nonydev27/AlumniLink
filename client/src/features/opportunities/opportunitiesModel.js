const OPPORTUNITY_CATEGORIES = Object.freeze([
  'job',
  'internship',
  'scholarship',
  'volunteering',
  'fellowship',
  'apprenticeship',
]);
const OPPORTUNITY_SECTORS = Object.freeze([
  'technology',
  'finance',
  'education',
  'healthcare',
  'environment',
  'community',
  'business',
]);
const OPPORTUNITY_ARRANGEMENTS = Object.freeze([
  'remote',
  'hybrid',
  'onsite',
  'flexible',
]);
const OPPORTUNITY_SCHEDULES = Object.freeze([
  'full-time',
  'part-time',
  'internship',
  'fixed-term',
  'volunteer',
  'apprenticeship',
]);
const OPPORTUNITY_EXPERIENCE_LEVELS = Object.freeze([
  'entry-level',
  'early-career',
  'student',
  'open-to-all',
]);
const COMPENSATION_TYPES = Object.freeze(['salary', 'stipend', 'grant', 'unpaid']);
const COMPENSATION_PERIODS = Object.freeze(['hour', 'month', 'year', 'fixed']);
const QUICK_FILTERS = Object.freeze([
  'all',
  'internships',
  'scholarships',
  'volunteering',
  'remote',
  'endorsed',
]);
const DEFAULT_PAGE_SIZE = 6;
const MAX_PAGE_SIZE = 100;
const INITIAL_STATE_KEYS = Object.freeze([
  'savedIds',
  'applicationIds',
  'dismissedRecommendationIds',
]);

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidDate(value) {
  return typeof value === 'string' && value.trim() !== '' && Number.isFinite(Date.parse(value));
}

function validateCompensation(compensation, path, errors) {
  if (!isRecord(compensation)) {
    errors.push(`${path} must be an object.`);
    return;
  }

  if (!COMPENSATION_TYPES.includes(compensation.type)) {
    errors.push(`${path}.type must be salary, stipend, grant, or unpaid.`);
  }
  ['minimum', 'maximum'].forEach(field => {
    if (!Number.isFinite(compensation[field]) || compensation[field] < 0) {
      errors.push(`${path}.${field} must be a non-negative number.`);
    }
  });
  if (
    Number.isFinite(compensation.minimum)
    && Number.isFinite(compensation.maximum)
    && compensation.minimum > compensation.maximum
  ) {
    errors.push(`${path}.minimum must not exceed ${path}.maximum.`);
  }
  if (!isNonEmptyString(compensation.currency)) {
    errors.push(`${path}.currency must be a non-empty string.`);
  }
  if (!COMPENSATION_PERIODS.includes(compensation.period)) {
    errors.push(`${path}.period must be hour, month, year, or fixed.`);
  }
  if (
    compensation.type === 'unpaid'
    && (compensation.minimum !== 0 || compensation.maximum !== 0)
  ) {
    errors.push(`${path} must use a zero range for unpaid opportunities.`);
  }
}

export function validateOpportunityRecord(opportunity, path = 'opportunity') {
  const errors = [];
  if (!isRecord(opportunity)) return [`${path} must be an object.`];

  [
    'id',
    'title',
    'organization',
    'location',
    'description',
    'experienceLevel',
  ].forEach(field => {
    if (!isNonEmptyString(opportunity[field])) {
      errors.push(`${path}.${field} must be a non-empty string.`);
    }
  });

  [
    ['category', OPPORTUNITY_CATEGORIES],
    ['sector', OPPORTUNITY_SECTORS],
    ['arrangement', OPPORTUNITY_ARRANGEMENTS],
    ['schedule', OPPORTUNITY_SCHEDULES],
    ['experienceLevel', OPPORTUNITY_EXPERIENCE_LEVELS],
  ].forEach(([field, allowedValues]) => {
    if (!allowedValues.includes(opportunity[field])) {
      errors.push(`${path}.${field} has an unsupported value.`);
    }
  });

  validateCompensation(opportunity.compensation, `${path}.compensation`, errors);

  if (!Array.isArray(opportunity.tags)
    || opportunity.tags.some(tag => !isNonEmptyString(tag))) {
    errors.push(`${path}.tags must be an array of non-empty strings.`);
  }
  if (!isValidDate(opportunity.postedAt)) {
    errors.push(`${path}.postedAt must be a valid date string.`);
  }
  if (opportunity.deadline !== null && !isValidDate(opportunity.deadline)) {
    errors.push(`${path}.deadline must be null or a valid date string.`);
  }
  if (typeof opportunity.endorsed !== 'boolean') {
    errors.push(`${path}.endorsed must be a boolean.`);
  }
  if (
    opportunity.endorsementNote !== undefined
    && typeof opportunity.endorsementNote !== 'string'
  ) {
    errors.push(`${path}.endorsementNote must be text when provided.`);
  }

  return errors;
}

function validateRecommendation(recommendation, path, opportunityIds, errors) {
  if (!isRecord(recommendation)) {
    errors.push(`${path} must be an object.`);
    return;
  }
  ['id', 'opportunityId', 'matchLabel', 'reason'].forEach(field => {
    if (!isNonEmptyString(recommendation[field])) {
      errors.push(`${path}.${field} must be a non-empty string.`);
    }
  });
  if (recommendation.isSample !== true) {
    errors.push(`${path}.isSample must be true for preview recommendations.`);
  }
  if (
    isNonEmptyString(recommendation.opportunityId)
    && !opportunityIds.has(recommendation.opportunityId.trim())
  ) {
    errors.push(`${path}.opportunityId must reference a listed opportunity.`);
  }
}

function getUniqueStringIds(value, field, errors, path) {
  if (!Array.isArray(value) || value.some(id => !isNonEmptyString(id))) {
    errors.push(`${path}.${field} must be an array of non-empty IDs.`);
    return [];
  }
  const ids = value.map(id => id.trim());
  if (new Set(ids).size !== ids.length) {
    errors.push(`${path}.${field} must not contain duplicate IDs.`);
  }
  return ids;
}

export function validateOpportunitiesPreviewData(data) {
  if (!isRecord(data)) return ['Opportunities preview data must be an object.'];

  const errors = [];
  if (data.source !== 'fictional-preview') {
    errors.push('Opportunities preview data source must be fictional-preview.');
  }
  if (!isNonEmptyString(data.notice)) {
    errors.push('Opportunities preview data notice must be a non-empty string.');
  }
  if (!Array.isArray(data.opportunities)) {
    errors.push('Opportunities preview opportunities must be an array.');
    return errors;
  }

  const opportunityIds = new Set();
  data.opportunities.forEach((opportunity, index) => {
    const path = `opportunities[${index}]`;
    errors.push(...validateOpportunityRecord(opportunity, path));
    if (isRecord(opportunity) && isNonEmptyString(opportunity.id)) {
      const id = opportunity.id.trim();
      if (opportunityIds.has(id)) errors.push(`${path}.id must be unique.`);
      opportunityIds.add(id);
    }
  });

  if (!Array.isArray(data.recommendations)) {
    errors.push('Opportunities preview recommendations must be an array.');
  } else {
    const recommendationIds = new Set();
    data.recommendations.forEach((recommendation, index) => {
      const path = `recommendations[${index}]`;
      validateRecommendation(recommendation, path, opportunityIds, errors);
      if (isRecord(recommendation) && isNonEmptyString(recommendation.id)) {
        const id = recommendation.id.trim();
        if (recommendationIds.has(id)) errors.push(`${path}.id must be unique.`);
        recommendationIds.add(id);
      }
    });
  }

  if (data.initialState !== undefined) {
    if (!isRecord(data.initialState)) {
      errors.push('initialState must be an object when provided.');
    } else {
      INITIAL_STATE_KEYS.forEach(field => {
        if (field === 'dismissedRecommendationIds') {
          const ids = getUniqueStringIds(data.initialState[field] ?? [], field, errors, 'initialState');
          const recommendationIds = new Set(
            Array.isArray(data.recommendations)
              ? data.recommendations.filter(isRecord).map(item => item.id)
              : [],
          );
          if (ids.some(id => !recommendationIds.has(id))) {
            errors.push('initialState.dismissedRecommendationIds must reference recommendations.');
          }
          return;
        }

        const ids = getUniqueStringIds(data.initialState[field] ?? [], field, errors, 'initialState');
        if (ids.some(id => !opportunityIds.has(id))) {
          errors.push(`initialState.${field} must reference listed opportunities.`);
        }
      });
      if (
        data.initialState.referralPreviews !== undefined
        && (!Array.isArray(data.initialState.referralPreviews)
          || data.initialState.referralPreviews.some(referral => (
            !isRecord(referral)
            || !isNonEmptyString(referral.message)
            || (
              referral.opportunityId !== null
              && !opportunityIds.has(referral.opportunityId)
            )
          )))
      ) {
        errors.push('initialState.referralPreviews must contain valid preview records.');
      }
    }
  }

  return errors;
}

function normalizeText(value) {
  return typeof value === 'string' ? value.trim() : value;
}

export function normalizeOpportunityRecord(opportunity) {
  const errors = validateOpportunityRecord(opportunity);
  if (errors.length > 0) {
    throw new TypeError(`Invalid opportunity record: ${errors.join(' ')}`);
  }

  const normalized = structuredClone(opportunity);
  [
    'id',
    'title',
    'organization',
    'location',
    'description',
    'category',
    'sector',
    'arrangement',
    'schedule',
    'experienceLevel',
    'postedAt',
  ].forEach(field => {
    normalized[field] = normalizeText(normalized[field]);
  });
  normalized.tags = normalized.tags.map(tag => tag.trim());
  normalized.compensation.currency = normalized.compensation.currency.trim().toUpperCase();
  normalized.compensation.type = normalized.compensation.type.trim();
  normalized.compensation.period = normalized.compensation.period.trim();
  normalized.endorsementNote = typeof normalized.endorsementNote === 'string'
    ? normalized.endorsementNote.trim()
    : '';
  return normalized;
}

export function normalizeOpportunitiesPreviewData(data) {
  const errors = validateOpportunitiesPreviewData(data);
  if (errors.length > 0) {
    throw new TypeError(`Invalid Opportunities preview data: ${errors.join(' ')}`);
  }

  return {
    source: 'fictional-preview',
    notice: data.notice.trim(),
    opportunities: data.opportunities.map(normalizeOpportunityRecord),
    recommendations: structuredClone(data.recommendations).map(recommendation => ({
      ...recommendation,
      id: recommendation.id.trim(),
      opportunityId: recommendation.opportunityId.trim(),
      matchLabel: recommendation.matchLabel.trim(),
      reason: recommendation.reason.trim(),
      isSample: true,
    })),
    initialState: createOpportunityPreviewState(data.initialState),
  };
}

function normalizedQuery(query) {
  return typeof query === 'string'
    ? query.trim().toLocaleLowerCase().split(/\s+/).filter(Boolean)
    : [];
}

function searchableText(opportunity) {
  const compensation = isRecord(opportunity.compensation) ? opportunity.compensation : {};
  return [
    opportunity.title,
    opportunity.organization,
    opportunity.location,
    opportunity.description,
    opportunity.category,
    opportunity.sector,
    opportunity.arrangement,
    opportunity.schedule,
    opportunity.experienceLevel,
    compensation.type,
    compensation.minimum,
    compensation.maximum,
    compensation.currency,
    compensation.period,
    ...(Array.isArray(opportunity.tags) ? opportunity.tags : []),
    opportunity.endorsementNote,
  ]
    .filter(value => typeof value === 'string' || typeof value === 'number')
    .map(String)
    .join(' ')
    .toLocaleLowerCase();
}

function matchesSearch(opportunity, query) {
  return query.every(token => searchableText(opportunity).includes(token));
}

function parseOptionalAmount(value) {
  if (value === undefined || value === null || value === '') return { valid: true, value: null };
  const amount = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount < 0) {
    return { valid: false, value: null };
  }
  return { valid: true, value: amount };
}

function isAllowedFilter(value, allowedValues) {
  return value === '' || value === null || value === undefined || allowedValues.includes(value);
}

function matchesQuickFilter(opportunity, quickFilter) {
  switch (quickFilter) {
    case '':
    case 'all':
      return true;
    case 'internships':
      return opportunity.category === 'internship';
    case 'scholarships':
      return opportunity.category === 'scholarship';
    case 'volunteering':
      return opportunity.category === 'volunteering';
    case 'remote':
      return opportunity.arrangement === 'remote';
    case 'endorsed':
      return opportunity.endorsed === true;
    default:
      return false;
  }
}

export function filterOpportunities(opportunities, filters = {}) {
  if (!Array.isArray(opportunities)) return [];
  const options = isRecord(filters) ? filters : {};
  const {
    query = '',
    category = '',
    sector = '',
    schedule = '',
    arrangement = '',
    compensationType = '',
    experienceLevel = '',
    endorsementStatus = '',
    quickFilter = '',
  } = options;
  const minimum = parseOptionalAmount(options.minCompensation);
  const maximum = parseOptionalAmount(options.maxCompensation);

  if (
    !isAllowedFilter(category, OPPORTUNITY_CATEGORIES)
    || !isAllowedFilter(sector, OPPORTUNITY_SECTORS)
    || !isAllowedFilter(schedule, OPPORTUNITY_SCHEDULES)
    || !isAllowedFilter(arrangement, OPPORTUNITY_ARRANGEMENTS)
    || !isAllowedFilter(compensationType, COMPENSATION_TYPES)
    || !isAllowedFilter(experienceLevel, OPPORTUNITY_EXPERIENCE_LEVELS)
    || !['', 'endorsed', 'not-endorsed'].includes(endorsementStatus)
    || (quickFilter !== '' && !QUICK_FILTERS.includes(quickFilter))
    || !minimum.valid
    || !maximum.valid
    || (
      minimum.value !== null
      && maximum.value !== null
      && minimum.value > maximum.value
    )
  ) {
    return [];
  }

  const queryTokens = normalizedQuery(query);
  return opportunities.filter(opportunity => {
    if (!isRecord(opportunity)) return false;
    if (queryTokens.length && !matchesSearch(opportunity, queryTokens)) return false;
    if (category && opportunity.category !== category) return false;
    if (sector && opportunity.sector !== sector) return false;
    if (schedule && opportunity.schedule !== schedule) return false;
    if (arrangement && opportunity.arrangement !== arrangement) return false;
    if (compensationType && opportunity.compensation?.type !== compensationType) return false;
    if (experienceLevel && opportunity.experienceLevel !== experienceLevel) return false;
    if (endorsementStatus === 'endorsed' && opportunity.endorsed !== true) return false;
    if (endorsementStatus === 'not-endorsed' && opportunity.endorsed !== false) return false;
    if (!matchesQuickFilter(opportunity, quickFilter)) return false;

    const compensation = isRecord(opportunity.compensation) ? opportunity.compensation : null;
    if ((minimum.value !== null || maximum.value !== null) && !compensation) return false;
    if (minimum.value !== null && compensation.maximum < minimum.value) return false;
    if (maximum.value !== null && compensation.minimum > maximum.value) return false;
    return true;
  });
}

function compensationSortValue(opportunity) {
  const compensation = isRecord(opportunity.compensation) ? opportunity.compensation : {};
  return Number.isFinite(compensation.maximum) ? compensation.maximum : 0;
}

function postedAtSortValue(opportunity) {
  const timestamp = Date.parse(opportunity.postedAt);
  return Number.isFinite(timestamp) ? timestamp : 0;
}

export function sortOpportunities(opportunities, sortBy = 'newest') {
  if (!Array.isArray(opportunities)) return [];
  const supportedSorts = ['newest', 'compensation-desc', 'compensation-asc', 'title'];
  const selectedSort = supportedSorts.includes(sortBy) ? sortBy : 'newest';

  return opportunities
    .map((opportunity, index) => ({ opportunity, index }))
    .sort((first, second) => {
      const a = first.opportunity;
      const b = second.opportunity;
      if (!isRecord(a) || !isRecord(b)) {
        return isRecord(a) ? -1 : isRecord(b) ? 1 : first.index - second.index;
      }
      const comparison = selectedSort === 'compensation-desc'
        ? compensationSortValue(b) - compensationSortValue(a)
        : selectedSort === 'compensation-asc'
          ? compensationSortValue(a) - compensationSortValue(b)
          : selectedSort === 'title'
            ? String(a.title || '').localeCompare(String(b.title || ''))
            : postedAtSortValue(b) - postedAtSortValue(a);
      return comparison || first.index - second.index;
    })
    .map(item => item.opportunity);
}

function normalizePositiveInteger(value, fallback, maximum = Number.MAX_SAFE_INTEGER) {
  const number = typeof value === 'string' && value.trim() !== '' ? Number(value) : value;
  if (!Number.isFinite(number) || number < 1) return fallback;
  return Math.min(Math.floor(number), maximum);
}

export function paginateOpportunities(opportunities, options = {}) {
  const records = Array.isArray(opportunities) ? opportunities : [];
  const paginationOptions = isRecord(options) ? options : {};
  const {
    page = 1,
    pageSize = DEFAULT_PAGE_SIZE,
  } = paginationOptions;
  const normalizedPageSize = normalizePositiveInteger(pageSize, DEFAULT_PAGE_SIZE, MAX_PAGE_SIZE);
  const totalItems = records.length;
  const totalPages = Math.ceil(totalItems / normalizedPageSize);
  const requestedPage = normalizePositiveInteger(page, 1);
  const currentPage = totalPages === 0 ? 1 : Math.min(requestedPage, totalPages);
  const start = (currentPage - 1) * normalizedPageSize;

  return {
    items: records.slice(start, start + normalizedPageSize),
    page: currentPage,
    pageSize: normalizedPageSize,
    totalItems,
    totalPages,
    hasPreviousPage: currentPage > 1 && totalPages > 0,
    hasNextPage: currentPage < totalPages,
  };
}

function normalizeStringIds(value) {
  if (!Array.isArray(value)) return [];
  return [...new Set(value.filter(isNonEmptyString).map(id => id.trim()))];
}

function normalizeReferralPreviews(value) {
  if (!Array.isArray(value)) return [];
  return value
    .filter(referral => (
      isRecord(referral)
      && isNonEmptyString(referral.message)
      && (
        referral.opportunityId === null
        || isNonEmptyString(referral.opportunityId)
      )
    ))
    .map(referral => ({
      opportunityId: isNonEmptyString(referral.opportunityId)
        ? referral.opportunityId.trim()
        : null,
      message: referral.message.trim(),
    }));
}

export function createOpportunityPreviewState(initialState = {}) {
  const state = isRecord(initialState) ? initialState : {};
  return {
    savedIds: normalizeStringIds(state.savedIds),
    applicationIds: normalizeStringIds(state.applicationIds),
    dismissedRecommendationIds: normalizeStringIds(state.dismissedRecommendationIds),
    referralPreviews: normalizeReferralPreviews(state.referralPreviews),
  };
}

function withOpportunityState(state, update) {
  const current = createOpportunityPreviewState(state);
  return createOpportunityPreviewState(update(current));
}

export function toggleSavedOpportunity(state, opportunityId) {
  if (!isNonEmptyString(opportunityId)) return createOpportunityPreviewState(state);
  const id = opportunityId.trim();
  return withOpportunityState(state, current => ({
    ...current,
    savedIds: current.savedIds.includes(id)
      ? current.savedIds.filter(savedId => savedId !== id)
      : [...current.savedIds, id],
  }));
}

export function dismissOpportunityRecommendation(state, recommendationId) {
  if (!isNonEmptyString(recommendationId)) return createOpportunityPreviewState(state);
  const id = recommendationId.trim();
  return withOpportunityState(state, current => ({
    ...current,
    dismissedRecommendationIds: current.dismissedRecommendationIds.includes(id)
      ? current.dismissedRecommendationIds
      : [...current.dismissedRecommendationIds, id],
  }));
}

export function recordApplicationPreview(state, opportunityId) {
  if (!isNonEmptyString(opportunityId)) return createOpportunityPreviewState(state);
  const id = opportunityId.trim();
  return withOpportunityState(state, current => ({
    ...current,
    applicationIds: current.applicationIds.includes(id)
      ? current.applicationIds
      : [...current.applicationIds, id],
  }));
}

export function recordReferralPreview(state, opportunityId, message) {
  if (
    (opportunityId !== null && !isNonEmptyString(opportunityId))
    || !isNonEmptyString(message)
  ) {
    return createOpportunityPreviewState(state);
  }
  return withOpportunityState(state, current => ({
    ...current,
    referralPreviews: [
      ...current.referralPreviews,
      {
        opportunityId: isNonEmptyString(opportunityId) ? opportunityId.trim() : null,
        message: message.trim(),
      },
    ],
  }));
}

function getOpportunityRecords(opportunities) {
  return Array.isArray(opportunities) ? opportunities.filter(isRecord) : [];
}

function countKnownIds(ids, opportunities) {
  const knownIds = new Set(opportunities.map(opportunity => opportunity.id));
  return normalizeStringIds(ids).filter(id => knownIds.has(id)).length;
}

export function getOpportunityTabCounts(opportunities, state) {
  const records = getOpportunityRecords(opportunities);
  const previewState = createOpportunityPreviewState(state);
  return {
    all: records.length,
    saved: countKnownIds(previewState.savedIds, records),
    applications: countKnownIds(previewState.applicationIds, records),
  };
}

export function getOpportunitySummary(opportunities, state) {
  const records = getOpportunityRecords(opportunities);
  const previewState = createOpportunityPreviewState(state);
  const savedIds = new Set(previewState.savedIds);
  const applicationIds = new Set(previewState.applicationIds);
  const savedOpportunities = records.filter(opportunity => savedIds.has(opportunity.id));
  const applicationOpportunities = records.filter(opportunity => applicationIds.has(opportunity.id));

  return {
    totalOpportunities: records.length,
    savedCount: savedOpportunities.length,
    applicationCount: applicationOpportunities.length,
    dismissedRecommendationCount: previewState.dismissedRecommendationIds.length,
    referralPreviewCount: previewState.referralPreviews.length,
    savedOpportunities,
    applicationOpportunities,
  };
}

export {
  COMPENSATION_PERIODS,
  COMPENSATION_TYPES,
  DEFAULT_PAGE_SIZE,
  MAX_PAGE_SIZE,
  OPPORTUNITY_ARRANGEMENTS,
  OPPORTUNITY_CATEGORIES,
  OPPORTUNITY_EXPERIENCE_LEVELS,
  OPPORTUNITY_SCHEDULES,
  OPPORTUNITY_SECTORS,
  QUICK_FILTERS,
};
