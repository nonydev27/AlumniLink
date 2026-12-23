function freezeDeep(value) {
  if (value && typeof value === 'object' && !Object.isFrozen(value)) {
    Object.values(value).forEach(freezeDeep);
    Object.freeze(value);
  }

  return value;
}

export const mentorshipPreviewData = freezeDeep({
  source: 'fictional-preview',
  mentors: [
    {
      id: 'mentor-nia-adusei',
      name: 'Nia Adusei',
      role: 'Platform Engineer',
      organization: 'Blue Kestrel Systems',
      education: 'BSc Computing, Ashanti Institute of Technology',
      graduationYear: 2015,
      industry: 'Technology',
      expertise: ['Cloud infrastructure', 'Distributed systems'],
      location: 'Accra, Ghana',
      yearsExperience: 11,
      mentorshipAvailability: 'open',
      biography: 'Fictional preview profile focused on early-career cloud engineering and technical interviews.',
    },
    {
      id: 'mentor-tariq-owusu',
      name: 'Tariq Owusu',
      role: 'Product Designer',
      organization: 'Copper Fern Studio',
      education: 'BA Design, Lakeside Polytechnic',
      graduationYear: 2021,
      industry: 'Design',
      expertise: ['Design systems', 'Portfolio development'],
      location: 'Kumasi, Ghana',
      yearsExperience: 5,
      mentorshipAvailability: 'limited',
      biography: 'Fictional preview profile sharing perspectives on design systems and building a first portfolio.',
    },
    {
      id: 'mentor-ama-serwaa',
      name: 'Ama Serwaa',
      role: 'Public Health Analyst',
      organization: 'Riverstone Health Collaborative',
      education: 'MPH, Central Coast University',
      graduationYear: 2012,
      industry: 'Public health',
      expertise: ['Health data', 'Research methods'],
      location: 'Cape Coast, Ghana',
      yearsExperience: 14,
      mentorshipAvailability: 'open',
      biography: 'Fictional preview profile with interests in public-health research and interpreting health data.',
    },
    {
      id: 'mentor-kojo-baffour',
      name: 'Kojo Baffour',
      role: 'Operations Strategist',
      organization: 'Meridian Fieldworks',
      education: 'BBA, Green Valley College',
      graduationYear: 2018,
      industry: 'Social enterprise',
      expertise: ['Operations planning', 'Career transitions'],
      location: 'Remote',
      yearsExperience: 8,
      mentorshipAvailability: 'closed',
      biography: 'Fictional preview profile describing experience in operations planning and mission-led organizations.',
    },
  ],
});
