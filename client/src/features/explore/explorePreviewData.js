function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }

  return value;
}

export const explorePreviewData = freezeDeep({
  source: 'fictional-preview',
  profiles: [
    {
      id: 'explore-priya-sharma',
      name: 'Priya Sharma',
      role: 'Staff Software Engineer',
      company: 'Stripe',
      skills: ['Distributed Systems', 'Career Transitions', 'Tech Interviews'],
      location: 'San Francisco, CA',
      industry: 'tech-saas-ai',
      cohort: 2017,
      mentorshipAvailability: 'open',
      profileDescription: 'Fictional profile: mentors early-career engineers on interviews, system design, and career transitions.',
    },
    {
      id: 'explore-marcus-vance',
      name: 'Marcus Vance',
      role: 'VP, Global Tech Investment',
      company: 'Morgan Stanley',
      skills: ['Venture Capital', 'FinTech Strategy', 'Resume Critique'],
      location: 'New York, NY',
      industry: 'finance',
      cohort: 2014,
      mentorshipAvailability: 'open',
      profileDescription: 'Fictional profile: offers guidance for students exploring finance and investment careers.',
    },
    {
      id: 'explore-elena-rostova',
      name: 'Elena Rostova',
      role: 'Senior Product Designer',
      company: 'Airbnb',
      skills: ['Design Systems', 'Figma Tokens', 'Case Studies'],
      location: 'Berlin, Germany',
      industry: 'design',
      cohort: 2019,
      mentorshipAvailability: 'open',
      profileDescription: 'Fictional profile: helps aspiring designers improve case studies and understand design systems.',
    },
    {
      id: 'explore-kwame-mensah',
      name: 'Kwame Mensah',
      role: 'Principal Infrastructure Architect',
      company: 'Paystack / Stripe',
      skills: ['Cloud Architecture', 'Golang', 'Distributed Systems'],
      location: 'Accra, Ghana',
      industry: 'tech-saas-ai',
      cohort: 2016,
      mentorshipAvailability: 'open',
      profileDescription: 'Fictional profile: mentors students building distributed cloud applications.',
    },
    {
      id: 'explore-sofia-reyes',
      name: 'Dr. Sofia Reyes',
      role: 'Junior Doctor & Researcher',
      company: 'NHS Trust / Oxford Academic',
      skills: ['Clinical Research', 'UK Placements', 'Bioethics'],
      location: 'London, UK',
      industry: 'healthcare',
      cohort: 2020,
      mentorshipAvailability: 'open',
      profileDescription: 'Fictional profile: guides health-science graduates exploring clinical fellowships and research.',
    },
    {
      id: 'explore-amara-okafor',
      name: 'Amara Okafor',
      role: 'Product Lead (Discovery & Growth)',
      company: 'Spotify',
      skills: ['Agile Product', 'Growth Metrics', 'Media Tech'],
      location: 'Stockholm, Sweden',
      industry: 'tech-saas-ai',
      cohort: 2018,
      mentorshipAvailability: 'open',
      profileDescription: 'Fictional profile: coaches students interested in moving into product roles.',
    },
  ],
});
