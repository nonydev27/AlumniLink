function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }

  return value;
}

export const dashboardPreviewData = freezeDeep({
  source: 'preview',
  profile: {
    id: 'profile-alex-morgan',
    displayName: 'Alex Morgan',
    role: 'student',
    institution: 'Kwame Nkrumah University of Science and Technology',
    programme: 'Computer Science',
    graduationYear: 2026,
    location: 'Kumasi, Ghana',
  },
  summaryMetrics: {
    connections: { count: 18, changeLabel: '+3 this month' },
    profileViews: { count: 48, changeLabel: '+24% this week' },
    activeMentorships: { count: 1, detail: '1 upcoming session' },
    opportunities: { count: 3, detail: '3 preview opportunities' },
  },
  profileCompletion: {
    percentage: 75,
    completedSteps: 3,
    totalSteps: 4,
    nextStep: 'Add a portfolio link',
  },
  mentorRecommendations: [
    {
      id: 'mentor-amara-okafor',
      name: 'Amara Okafor',
      role: 'Product Lead at Flutterwave',
      alumni: 'KNUST Computer Science, 2018',
      location: 'Accra, Ghana',
      matchPercent: 96,
      interests: ['Product strategy', 'UX design'],
      reason: 'Her product experience aligns with Alex’s interest in software products.',
      availability: 'Open to career conversations',
    },
    {
      id: 'mentor-kwame-mensah',
      name: 'Kwame Mensah',
      role: 'Senior Software Engineer at Paystack',
      alumni: 'KNUST Computer Science, 2019',
      location: 'Accra, Ghana',
      matchPercent: 92,
      interests: ['Cloud engineering', 'Distributed systems'],
      reason: 'His engineering background overlaps with Alex’s computer science studies.',
      availability: 'Available this month',
    },
    {
      id: 'mentor-nana-serwah',
      name: 'Nana Ama Serwah',
      role: 'Technology Policy Counsel',
      alumni: 'University of Ghana, 2017',
      location: 'Accra, Ghana',
      matchPercent: 87,
      interests: ['Technology policy', 'Responsible AI'],
      reason: 'Her work offers a complementary perspective on technology careers.',
      availability: 'Open to mentorship',
    },
  ],
  opportunities: [
    {
      id: 'opportunity-cloud-engineer',
      title: 'Junior Cloud Platform Engineer',
      company: 'Paystack',
      type: 'Graduate role',
      location: 'Accra, Ghana',
      deadline: '2026-12-18',
      sharedBy: 'Kwame Mensah',
    },
    {
      id: 'opportunity-product-analyst',
      title: 'Graduate Product Analyst',
      company: 'Flutterwave',
      type: 'Graduate role',
      location: 'Accra, Ghana',
      deadline: '2026-12-22',
      sharedBy: 'Amara Okafor',
    },
    {
      id: 'opportunity-data-engineer',
      title: 'Associate Data Engineer',
      company: 'AWS',
      type: 'Graduate role',
      location: 'Remote, Africa',
      deadline: '2027-01-09',
      sharedBy: 'KNUST Alumni Careers',
    },
  ],
  upcomingMentorshipSession: {
    id: 'session-alex-amara-20261203',
    title: 'Product Portfolio Conversation',
    mentor: {
      name: 'Amara Okafor',
      role: 'Product Lead at Flutterwave',
    },
    startsAt: '2026-12-03T16:30:00Z',
    timeZone: 'Africa/Accra',
    durationMinutes: 45,
    status: 'confirmed',
  },
  events: [
    {
      id: 'event-knust-product-mixer-20261212',
      title: 'KNUST Alumni Product and Engineering Mixer',
      chapter: 'Kumasi Alumni Chapter',
      startsAt: '2026-12-12T18:00:00Z',
      timeZone: 'Africa/Accra',
      location: 'Kumasi, Ghana',
      attendeeCount: 64,
      userRsvp: false,
    },
  ],
  recentActivity: [
    {
      id: 'activity-profile-view-20261126',
      actor: 'Kwame Mensah',
      description: 'viewed Alex’s profile',
      occurredAt: '2026-11-26T16:10:00Z',
    },
    {
      id: 'activity-connection-20261125',
      actor: 'Amara Okafor',
      description: 'accepted Alex’s connection request',
      occurredAt: '2026-11-25T13:40:00Z',
    },
    {
      id: 'activity-opportunity-20261124',
      actor: 'Kwame Mensah',
      description: 'shared a cloud engineering opportunity',
      occurredAt: '2026-11-24T10:15:00Z',
    },
  ],
});
