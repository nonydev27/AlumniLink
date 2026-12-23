import { dashboardPreviewData } from './dashboardPreviewData.js';
import { normalizeDashboardData, validateDashboardData } from './dashboardModel.js';

const invalidCases = [
  {
    label: 'missing mentor interests',
    expectedMessage: 'interests',
    mutate: data => {
      delete data.mentorRecommendations[0].interests;
    },
  },
  {
    label: 'invalid opportunity deadline',
    expectedMessage: 'deadline',
    mutate: data => {
      data.opportunities[0].deadline = '2026-02-31';
    },
  },
  {
    label: 'invalid event time zone',
    expectedMessage: 'timeZone',
    mutate: data => {
      data.events[0].timeZone = 'Not/A_Timezone';
    },
  },
  {
    label: 'invalid session object',
    expectedMessage: 'upcomingMentorshipSession',
    mutate: data => {
      data.upcomingMentorshipSession = 'invalid';
    },
  },
  {
    label: 'inconsistent profile completion',
    expectedMessage: 'match its completed and total steps',
    mutate: data => {
      data.profileCompletion.totalSteps = 5;
    },
  },
  {
    label: 'invalid event timestamp',
    expectedMessage: 'startsAt',
    mutate: data => {
      data.events[0].startsAt = '2026-02-31T18:00:00Z';
    },
  },
  {
    label: 'missing event collection',
    expectedMessage: 'events must be an array',
    mutate: data => {
      delete data.events;
    },
  },
  {
    label: 'invalid nested session mentor',
    expectedMessage: 'upcomingMentorshipSession.mentor.role',
    mutate: data => {
      delete data.upcomingMentorshipSession.mentor.role;
    },
  },
  {
    label: 'missing activity description',
    expectedMessage: 'description',
    mutate: data => {
      delete data.recentActivity[0].description;
    },
  },
  {
    label: 'invalid RSVP type',
    expectedMessage: 'userRsvp',
    mutate: data => {
      data.events[0].userRsvp = 'false';
    },
  },
];

const timestampCases = [
  { value: '2026-12-03T16:30:00+23:59', isValid: false },
  { value: '2026-12-03T16:30:00+14:01', isValid: false },
  { value: '2026-12-03T16:30:00+14:00', isValid: true },
  { value: '2026-12-03T16:30:00Z', isValid: true },
  { value: '2026-02-31T16:30:00Z', isValid: false },
];

const previewErrors = validateDashboardData(dashboardPreviewData);
if (previewErrors.length > 0) {
  throw new Error(`The preview fixture is invalid: ${previewErrors.join(' ')}`);
}

invalidCases.forEach(({ label, expectedMessage, mutate }) => {
  const invalidData = structuredClone(dashboardPreviewData);
  mutate(invalidData);

  const errors = validateDashboardData(invalidData);
  if (!errors.some(error => error.includes(expectedMessage))) {
    throw new Error(`${label} was not rejected with an actionable validation error.`);
  }

  let normalizationRejected = false;
  try {
    normalizeDashboardData(invalidData);
  } catch (error) {
    if (!(error instanceof TypeError)) throw error;
    normalizationRejected = true;
  }

  if (!normalizationRejected) {
    throw new Error(`${label} reached normalization without being rejected.`);
  }
});

timestampCases.forEach(({ value, isValid }) => {
  const data = structuredClone(dashboardPreviewData);
  data.events[0].startsAt = value;

  const errors = validateDashboardData(data);
  const timestampWasAccepted = !errors.some(error => error.includes('events[0].startsAt'));
  if (timestampWasAccepted !== isValid) {
    throw new Error(`Timestamp validation returned the wrong result for ${value}.`);
  }
});

console.log(
  `Dashboard model validation checks passed (${invalidCases.length} malformed cases and ${timestampCases.length} timestamp cases).`,
);
