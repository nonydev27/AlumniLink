/**
 * @typedef {{
 *   id: string,
 *   displayName: string,
 *   role: string,
 *   institution: string,
 *   programme: string,
 *   graduationYear: number,
 *   location: string
 * }} DashboardProfile
 *
 * @typedef {{
 *   count: number,
 *   changeLabel: string
 * }} CountMetric
 *
 * @typedef {{
 *   id: string,
 *   name: string,
 *   role: string,
 *   alumni: string,
 *   location: string,
 *   matchPercent: number,
 *   interests: string[],
 *   reason: string,
 *   availability: string
 * }} MentorRecommendation
 *
 * @typedef {{
 *   id: string,
 *   title: string,
 *   company: string,
 *   type: string,
 *   location: string,
 *   deadline: string,
 *   sharedBy: string
 * }} DashboardOpportunity
 *
 * @typedef {{
 *   id: string,
 *   title: string,
 *   mentor: { name: string, role: string },
 *   startsAt: string,
 *   timeZone: string,
 *   durationMinutes: number,
 *   status: string
 * }} UpcomingMentorshipSession
 *
 * @typedef {{
 *   id: string,
 *   title: string,
 *   chapter: string,
 *   startsAt: string,
 *   timeZone: string,
 *   location: string,
 *   attendeeCount: number,
 *   userRsvp: boolean
 * }} DashboardEvent
 *
 * @typedef {{
 *   id: string,
 *   actor: string,
 *   description: string,
 *   occurredAt: string
 * }} DashboardActivity
 *
 * @typedef {{
 *   source: 'preview' | 'live',
 *   profile: DashboardProfile,
 *   summaryMetrics: {
 *     connections: CountMetric,
 *     profileViews: CountMetric,
 *     activeMentorships: { count: number, detail: string },
 *     opportunities: { count: number, detail: string }
 *   },
 *   profileCompletion: {
 *     percentage: number,
 *     completedSteps: number,
 *     totalSteps: number,
 *     nextStep: string
 *   },
 *   mentorRecommendations: MentorRecommendation[],
 *   opportunities: DashboardOpportunity[],
 *   upcomingMentorshipSession: UpcomingMentorshipSession | null,
 *   events: DashboardEvent[],
 *   recentActivity: DashboardActivity[]
 * }} DashboardData
 */

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidDate(value) {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return false;
  }

  const timestamp = Date.parse(`${value}T00:00:00Z`);
  return Number.isFinite(timestamp)
    && new Date(timestamp).toISOString().slice(0, 10) === value;
}

function isValidTimestamp(value) {
  if (typeof value !== 'string') return false;

  const match = value.match(/^(\d{4}-\d{2}-\d{2})T(?:[01]\d|2[0-3]):[0-5]\d:[0-5]\d(?:\.\d+)?(?:Z|([+-])(\d{2}):(\d{2}))$/);
  const offsetIsValid = !match
    || match[2] === undefined
    || (
      Number(match[3]) <= 14
      && Number(match[4]) <= 59
      && (Number(match[3]) < 14 || Number(match[4]) === 0)
    );

  return Boolean(match)
    && offsetIsValid
    && isValidDate(match[1])
    && Number.isFinite(Date.parse(value));
}

function isValidTimeZone(value) {
  if (!isNonEmptyString(value)) return false;

  try {
    new Intl.DateTimeFormat('en-US', { timeZone: value });
    return true;
  } catch (error) {
    if (error instanceof RangeError) return false;
    throw error;
  }
}

function validateRequiredString(value, path, errors) {
  if (!isNonEmptyString(value)) {
    errors.push(`${path} must be a non-empty string.`);
  }
}

function validateRequiredStrings(record, fields, path, errors) {
  fields.forEach(field => validateRequiredString(record[field], `${path}.${field}`, errors));
}

function validateRecordId(record, path, errors) {
  validateRequiredString(record.id, `${path}.id`, errors);
}

function validateNonNegativeInteger(value, path, errors) {
  if (!Number.isInteger(value) || value < 0) {
    errors.push(`${path} must be a non-negative integer.`);
  }
}

function validateTimestamp(value, path, errors) {
  if (!isValidTimestamp(value)) {
    errors.push(`${path} must be a valid ISO timestamp with an explicit time zone.`);
  }
}

function validateTimeZone(value, path, errors) {
  if (!isValidTimeZone(value)) {
    errors.push(`${path} must be a valid time zone.`);
  }
}

function validateCollection(data, name, validator, records, errors) {
  if (!Array.isArray(data[name])) {
    errors.push(`${name} must be an array.`);
    return;
  }

  data[name].forEach((record, index) => {
    const path = `${name}[${index}]`;
    if (!isRecord(record)) {
      errors.push(`${path} must be an object.`);
      return;
    }

    records.push(record);
    validator(record, path, errors);
  });
}

function validateMentor(mentor, path, errors) {
  validateRecordId(mentor, path, errors);
  validateRequiredStrings(
    mentor,
    ['name', 'role', 'alumni', 'location', 'reason', 'availability'],
    path,
    errors,
  );

  if (!Number.isInteger(mentor.matchPercent)
    || mentor.matchPercent < 0
    || mentor.matchPercent > 100) {
    errors.push(`${path}.matchPercent must be an integer between 0 and 100.`);
  }

  if (!Array.isArray(mentor.interests)
    || mentor.interests.some(interest => !isNonEmptyString(interest))) {
    errors.push(`${path}.interests must be an array of non-empty strings.`);
  }
}

function validateOpportunity(opportunity, path, errors) {
  validateRecordId(opportunity, path, errors);
  validateRequiredStrings(
    opportunity,
    ['title', 'company', 'type', 'location', 'sharedBy'],
    path,
    errors,
  );

  if (!isValidDate(opportunity.deadline)) {
    errors.push(`${path}.deadline must be a valid date in YYYY-MM-DD format.`);
  }
}

function validateEvent(event, path, errors) {
  validateRecordId(event, path, errors);
  validateRequiredStrings(event, ['title', 'chapter', 'location'], path, errors);
  validateTimestamp(event.startsAt, `${path}.startsAt`, errors);
  validateTimeZone(event.timeZone, `${path}.timeZone`, errors);
  validateNonNegativeInteger(event.attendeeCount, `${path}.attendeeCount`, errors);

  if (typeof event.userRsvp !== 'boolean') {
    errors.push(`${path}.userRsvp must be a boolean.`);
  }
}

function validateActivity(activity, path, errors) {
  validateRecordId(activity, path, errors);
  validateRequiredStrings(activity, ['actor', 'description'], path, errors);
  validateTimestamp(activity.occurredAt, `${path}.occurredAt`, errors);
}

export function validateDashboardData(data) {
  const errors = [];

  if (!isRecord(data)) {
    return ['Dashboard data must be an object.'];
  }

  if (data.source !== 'preview' && data.source !== 'live') {
    errors.push('Dashboard data source must be preview or live.');
  }

  const records = [];
  if (!isRecord(data.profile)) {
    errors.push('Dashboard data must include a profile object.');
  } else {
    records.push(data.profile);
    validateRecordId(data.profile, 'profile', errors);
    validateRequiredStrings(
      data.profile,
      ['displayName', 'role', 'institution', 'programme', 'location'],
      'profile',
      errors,
    );
    if (!Number.isInteger(data.profile.graduationYear) || data.profile.graduationYear < 1) {
      errors.push('profile.graduationYear must be a positive integer.');
    }
  }

  if (!isRecord(data.summaryMetrics)) {
    errors.push('Dashboard data must include summary metrics.');
  } else {
    const metricDefinitions = [
      { name: 'connections', detailField: 'changeLabel' },
      { name: 'profileViews', detailField: 'changeLabel' },
      { name: 'activeMentorships', detailField: 'detail' },
      { name: 'opportunities', detailField: 'detail' },
    ];
    metricDefinitions.forEach(({ name, detailField }) => {
      const metric = data.summaryMetrics[name];
      const path = `summaryMetrics.${name}`;
      if (!isRecord(metric)) {
        errors.push(`${path} must be an object.`);
        return;
      }

      validateNonNegativeInteger(metric.count, `${path}.count`, errors);
      validateRequiredString(metric[detailField], `${path}.${detailField}`, errors);
    });
  }

  if (!isRecord(data.profileCompletion)) {
    errors.push('profileCompletion must be an object.');
  } else {
    const { completedSteps, percentage, totalSteps, nextStep } = data.profileCompletion;
    const validStepCounts = Number.isInteger(completedSteps)
      && completedSteps >= 0
      && Number.isInteger(totalSteps)
      && totalSteps > 0
      && completedSteps <= totalSteps;

    if (!Number.isInteger(percentage) || percentage < 0 || percentage > 100) {
      errors.push('profileCompletion.percentage must be an integer between 0 and 100.');
    }
    if (!Number.isInteger(completedSteps) || completedSteps < 0) {
      errors.push('profileCompletion.completedSteps must be a non-negative integer.');
    }
    if (!Number.isInteger(totalSteps) || totalSteps <= 0) {
      errors.push('profileCompletion.totalSteps must be a positive integer.');
    }
    if (Number.isInteger(completedSteps) && Number.isInteger(totalSteps)
      && totalSteps > 0 && completedSteps > totalSteps) {
      errors.push('profileCompletion.completedSteps cannot exceed totalSteps.');
    }
    if (validStepCounts && Number.isInteger(percentage)
      && percentage !== Math.round((completedSteps / totalSteps) * 100)) {
      errors.push('profileCompletion.percentage must match its completed and total steps.');
    }
    validateRequiredString(nextStep, 'profileCompletion.nextStep', errors);
  }

  validateCollection(data, 'mentorRecommendations', validateMentor, records, errors);
  validateCollection(data, 'opportunities', validateOpportunity, records, errors);
  validateCollection(data, 'events', validateEvent, records, errors);
  validateCollection(data, 'recentActivity', validateActivity, records, errors);

  if (data.upcomingMentorshipSession === null) {
    // A missing session is a valid empty state.
  } else if (!isRecord(data.upcomingMentorshipSession)) {
    errors.push('upcomingMentorshipSession must be an object or null.');
  } else {
    const session = data.upcomingMentorshipSession;
    records.push(session);
    validateRecordId(session, 'upcomingMentorshipSession', errors);
    validateRequiredStrings(session, ['title', 'status'], 'upcomingMentorshipSession', errors);
    validateTimestamp(
      session.startsAt,
      'upcomingMentorshipSession.startsAt',
      errors,
    );
    validateTimeZone(
      session.timeZone,
      'upcomingMentorshipSession.timeZone',
      errors,
    );
    validateNonNegativeInteger(
      session.durationMinutes,
      'upcomingMentorshipSession.durationMinutes',
      errors,
    );
    if (session.durationMinutes === 0) {
      errors.push('upcomingMentorshipSession.durationMinutes must be greater than zero.');
    }

    if (!isRecord(session.mentor)) {
      errors.push('upcomingMentorshipSession.mentor must be an object.');
    } else {
      validateRequiredStrings(
        session.mentor,
        ['name', 'role'],
        'upcomingMentorshipSession.mentor',
        errors,
      );
    }
  }

  const ids = records
    .map(record => record.id)
    .filter(isNonEmptyString);
  if (new Set(ids).size !== ids.length) {
    errors.push('Dashboard record IDs must be unique.');
  }

  return errors;
}

export function normalizeDashboardData(data) {
  const errors = validateDashboardData(data);
  if (errors.length > 0) {
    throw new TypeError(`Invalid Dashboard data: ${errors.join(' ')}`);
  }

  return structuredClone(data);
}
