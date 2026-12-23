const CONNECTION_LISTS = Object.freeze([
  'connections',
  'receivedRequests',
  'sentRequests',
  'suggestions',
]);
const MEMBER_CATEGORIES = Object.freeze(['alumni', 'student']);
const RELATIONSHIP_STRENGTHS = Object.freeze(['strong', 'regular']);
const DEFAULT_RECENT_WINDOW_DAYS = 30;
const DAY_IN_MS = 24 * 60 * 60 * 1000;

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidCohort(value) {
  return Number.isInteger(value) && value >= 1900 && value <= 2100;
}

function isValidTimestamp(value) {
  return typeof value === 'string' && Number.isFinite(Date.parse(value));
}

function getInitials(name) {
  return name
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();
}

function getNormalizedCohort(value) {
  if (value === undefined || value === null || value === '') return null;
  if (typeof value === 'string' && /^\d{4}$/.test(value.trim())) {
    return Number(value);
  }
  return value;
}

function getNormalizedTimestamp(value) {
  return value === undefined || value === null || value === '' ? null : value;
}

function getRecordErrors(record, path) {
  const errors = [];
  if (!isRecord(record)) return [`${path} must be an object.`];

  ['id', 'name', 'role', 'organization'].forEach(field => {
    if (!isNonEmptyString(record[field])) {
      errors.push(`${path}.${field} must be a non-empty string.`);
    }
  });

  if (!MEMBER_CATEGORIES.includes(record.memberCategory)) {
    errors.push(`${path}.memberCategory must be alumni or student.`);
  }

  ['institution', 'location', 'profileDetails'].forEach(field => {
    if (record[field] !== undefined && typeof record[field] !== 'string') {
      errors.push(`${path}.${field} must be text when provided.`);
    }
  });

  if (record.initials !== undefined && !isNonEmptyString(record.initials)) {
    errors.push(`${path}.initials must be a non-empty string when provided.`);
  }

  if (
    record.cohort !== undefined
    && record.cohort !== null
    && record.cohort !== ''
    && !isValidCohort(getNormalizedCohort(record.cohort))
  ) {
    errors.push(`${path}.cohort must be a valid four-digit year when provided.`);
  }

  ['isMentor', 'isFaculty'].forEach(field => {
    if (record[field] !== undefined && typeof record[field] !== 'boolean') {
      errors.push(`${path}.${field} must be a boolean when provided.`);
    }
  });

  if (
    record.mutualConnections !== undefined
    && (!Number.isInteger(record.mutualConnections) || record.mutualConnections < 0)
  ) {
    errors.push(`${path}.mutualConnections must be a non-negative integer when provided.`);
  }

  if (
    record.relationshipStrength !== undefined
    && record.relationshipStrength !== null
    && !RELATIONSHIP_STRENGTHS.includes(record.relationshipStrength)
  ) {
    errors.push(`${path}.relationshipStrength must be strong or regular when provided.`);
  }

  if (
    record.tags !== undefined
    && (!Array.isArray(record.tags) || record.tags.some(tag => !isNonEmptyString(tag)))
  ) {
    errors.push(`${path}.tags must be an array of non-empty strings when provided.`);
  }

  if (
    record.connectedAt !== undefined
    && record.connectedAt !== null
    && !isValidTimestamp(record.connectedAt)
  ) {
    errors.push(`${path}.connectedAt must be a valid date string when provided.`);
  }

  return errors;
}

function normalizeProfile(record) {
  const normalized = {
    ...record,
    id: record.id.trim(),
    name: record.name.trim(),
    initials: typeof record.initials === 'string' ? record.initials.trim() : getInitials(record.name),
    role: record.role.trim(),
    organization: record.organization.trim(),
    institution: typeof record.institution === 'string' ? record.institution.trim() : '',
    location: typeof record.location === 'string' ? record.location.trim() : '',
    cohort: getNormalizedCohort(record.cohort),
    isMentor: record.isMentor === true,
    isFaculty: record.isFaculty === true,
    mutualConnections: Number.isInteger(record.mutualConnections) ? record.mutualConnections : 0,
    relationshipStrength: record.relationshipStrength || null,
    tags: Array.isArray(record.tags) ? record.tags.map(tag => tag.trim()) : [],
    profileDetails: typeof record.profileDetails === 'string' ? record.profileDetails.trim() : '',
    connectedAt: getNormalizedTimestamp(record.connectedAt),
  };

  return normalized;
}

export function validateConnectionRecord(record, path = 'connection') {
  return getRecordErrors(record, path);
}

export function normalizeConnectionRecord(record) {
  const errors = getRecordErrors(record, 'connection');
  if (errors.length > 0) {
    throw new TypeError(`Invalid connection record: ${errors.join(' ')}`);
  }

  return normalizeProfile(structuredClone(record));
}

export function validateConnectionsPreviewData(data) {
  if (!isRecord(data)) return ['Connections preview data must be an object.'];

  const errors = [];
  if (data.source !== 'fictional-preview') {
    errors.push('Connections preview data source must be fictional-preview.');
  }

  const records = [];
  CONNECTION_LISTS.forEach(listName => {
    if (!Array.isArray(data[listName])) {
      errors.push(`Connections preview ${listName} must be an array.`);
      return;
    }

    data[listName].forEach((record, index) => {
      const path = `${listName}[${index}]`;
      errors.push(...getRecordErrors(record, path));
      if (isRecord(record) && isNonEmptyString(record.id)) records.push(record.id.trim());
    });
  });

  if (new Set(records).size !== records.length) {
    errors.push('Connection record IDs must be unique across all relationship lists.');
  }

  return errors;
}

export function normalizeConnectionsPreviewData(data) {
  const errors = validateConnectionsPreviewData(data);
  if (errors.length > 0) {
    throw new TypeError(`Invalid Connections preview data: ${errors.join(' ')}`);
  }

  return {
    source: 'fictional-preview',
    ...Object.fromEntries(CONNECTION_LISTS.map(listName => [
      listName,
      data[listName].map(normalizeConnectionRecord),
    ])),
  };
}

function normalizeSearchQuery(query) {
  return typeof query === 'string' ? query.trim().toLocaleLowerCase() : '';
}

function matchesSearch(record, query) {
  const normalizedQuery = normalizeSearchQuery(query);
  if (!normalizedQuery) return true;
  if (!isRecord(record)) return false;

  const searchableValues = [
    record.name,
    record.role,
    record.organization,
    record.institution,
    record.location,
    record.memberCategory,
    record.cohort,
    ...(Array.isArray(record.tags) ? record.tags : []),
    record.profileDetails,
  ];

  return searchableValues.some(value => (
    (typeof value === 'string' || typeof value === 'number')
    && String(value).toLocaleLowerCase().includes(normalizedQuery)
  ));
}

export function searchConnections(connections, query) {
  if (!Array.isArray(connections)) return [];
  return connections.filter(record => matchesSearch(record, query));
}

function normalizeFilterCohort(cohort) {
  if (typeof cohort === 'string' && /^\d{4}$/.test(cohort.trim())) {
    return Number(cohort);
  }
  return cohort;
}

function isRecentConnection(connection, asOf, recentWithinDays) {
  if (!isRecord(connection) || !isValidTimestamp(connection.connectedAt)) return false;
  const asOfTime = asOf instanceof Date
    ? asOf.getTime()
    : typeof asOf === 'string'
      ? Date.parse(asOf)
      : Number.NaN;
  const connectedTime = Date.parse(connection.connectedAt);
  if (
    !Number.isFinite(asOfTime)
    || !Number.isInteger(recentWithinDays)
    || recentWithinDays < 1
    || connectedTime > asOfTime
  ) {
    return false;
  }

  return asOfTime - connectedTime <= recentWithinDays * DAY_IN_MS;
}

export function filterConnections(connections, filters = {}) {
  const options = isRecord(filters) ? filters : {};
  const {
    query = '',
    memberCategory = '',
    isMentor,
    isFaculty,
    cohort = '',
    location = '',
    recentOnly = false,
    asOf,
    recentWithinDays = DEFAULT_RECENT_WINDOW_DAYS,
  } = options;

  if (!Array.isArray(connections)) return [];

  const normalizedQuery = normalizeSearchQuery(query);
  const normalizedCohort = normalizeFilterCohort(cohort);
  const hasCohortFilter = cohort !== '' && cohort !== null && cohort !== undefined;
  const hasLocationFilter = typeof location === 'string' && location.trim().length > 0;
  const normalizedLocation = hasLocationFilter ? location.trim().toLocaleLowerCase() : '';

  if (memberCategory && !MEMBER_CATEGORIES.includes(memberCategory)) return [];
  if (hasCohortFilter && !isValidCohort(normalizedCohort)) return [];

  return connections.filter(record => {
    if (!isRecord(record)) return false;
    if (normalizedQuery && !matchesSearch(record, normalizedQuery)) return false;
    if (memberCategory && record.memberCategory !== memberCategory) return false;
    if (typeof isMentor === 'boolean' && record.isMentor !== isMentor) return false;
    if (typeof isFaculty === 'boolean' && record.isFaculty !== isFaculty) return false;
    if (hasCohortFilter && record.cohort !== normalizedCohort) return false;
    if (
      normalizedLocation
      && (typeof record.location !== 'string'
        || !record.location.toLocaleLowerCase().includes(normalizedLocation))
    ) {
      return false;
    }
    if (recentOnly === true && !isRecentConnection(record, asOf, recentWithinDays)) return false;
    return true;
  });
}

function getArray(data, key) {
  return isRecord(data) && Array.isArray(data[key]) ? data[key] : [];
}

export function getConnectionTabCounts(data) {
  return {
    all: getArray(data, 'connections').length,
    received: getArray(data, 'receivedRequests').length,
    sent: getArray(data, 'sentRequests').length,
    suggested: getArray(data, 'suggestions').length,
  };
}

export function getConnectionSummary(data, options = {}) {
  const { asOf, recentWithinDays = DEFAULT_RECENT_WINDOW_DAYS } = (
    isRecord(options) ? options : {}
  );
  const connections = getArray(data, 'connections');
  return {
    connections: connections.length,
    incomingRequests: getArray(data, 'receivedRequests').length,
    sentRequests: getArray(data, 'sentRequests').length,
    suggestions: getArray(data, 'suggestions').length,
    recentConnections: connections.filter(connection => (
      isRecentConnection(connection, asOf, recentWithinDays)
    )).length,
  };
}

function getNormalizedData(data) {
  return normalizeConnectionsPreviewData(data);
}

function removeRecordFromList(data, listName, id) {
  const normalized = getNormalizedData(data);
  if (!isNonEmptyString(id)) return normalized;
  return {
    ...normalized,
    [listName]: normalized[listName].filter(record => record.id !== id.trim()),
  };
}

export function acceptConnectionRequest(data, id) {
  const normalized = getNormalizedData(data);
  if (!isNonEmptyString(id)) return normalized;
  const index = normalized.receivedRequests.findIndex(record => record.id === id.trim());
  if (index < 0) return normalized;

  const [accepted] = normalized.receivedRequests.splice(index, 1);
  normalized.connections.unshift({
    ...accepted,
    connectedAt: null,
  });
  return normalized;
}

export function declineConnectionRequest(data, id) {
  return removeRecordFromList(data, 'receivedRequests', id);
}

export function cancelSentConnectionRequest(data, id) {
  return removeRecordFromList(data, 'sentRequests', id);
}

export function sendConnectionRequest(data, id) {
  const normalized = getNormalizedData(data);
  if (!isNonEmptyString(id)) return normalized;
  const index = normalized.suggestions.findIndex(record => record.id === id.trim());
  if (index < 0) return normalized;

  const [requested] = normalized.suggestions.splice(index, 1);
  normalized.sentRequests.unshift(requested);
  return normalized;
}

export function dismissConnectionSuggestion(data, id) {
  return removeRecordFromList(data, 'suggestions', id);
}

export function removeConnection(data, id) {
  return removeRecordFromList(data, 'connections', id);
}
