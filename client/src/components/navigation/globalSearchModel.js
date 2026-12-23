import { connectionsPreviewData } from '../../features/connections/connectionsPreviewData.js';
import { explorePreviewData } from '../../features/explore/explorePreviewData.js';
import { mentorshipPreviewData } from '../../features/mentorship/mentorshipPreviewData.js';
import { opportunitiesPreviewData } from '../../features/opportunities/opportunitiesPreviewData.js';

const MAX_ITEMS_PER_GROUP = 5;

function includesTerm(value, term) {
  return typeof value === 'string' && value.toLowerCase().includes(term);
}

function arrayIncludesTerm(list, term) {
  return Array.isArray(list) && list.some(item => includesTerm(item, term));
}

function collectAllSkills() {
  const seen = new Set();
  const skills = [];

  const addSkill = skill => {
    if (typeof skill !== 'string') return;
    const clean = skill.trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    skills.push(clean);
  };

  explorePreviewData.profiles.forEach(profile => {
    (profile.skills || []).forEach(addSkill);
  });
  mentorshipPreviewData.mentors.forEach(mentor => {
    (mentor.expertise || []).forEach(addSkill);
  });
  connectionsPreviewData.connections.forEach(conn => {
    (conn.tags || []).forEach(addSkill);
  });

  return skills;
}

const ALL_PREVIEW_SKILLS = collectAllSkills();

export function searchGlobalPreview(rawQuery) {
  const query = typeof rawQuery === 'string' ? rawQuery.trim() : '';
  if (!query) {
    return {
      query: '',
      totalCount: 0,
      groups: [],
    };
  }

  const term = query.toLowerCase();
  const alumniItems = [];
  const seenPeople = new Set();

  explorePreviewData.profiles.forEach(profile => {
    const matches =
      includesTerm(profile.name, term) ||
      includesTerm(profile.role, term) ||
      includesTerm(profile.company, term) ||
      includesTerm(profile.location, term) ||
      arrayIncludesTerm(profile.skills, term);

    if (matches && !seenPeople.has(profile.name.toLowerCase())) {
      seenPeople.add(profile.name.toLowerCase());
      alumniItems.push({
        id: profile.id,
        category: 'alumni',
        title: profile.name,
        subtitle: `${profile.role} · ${profile.company}`,
        to: `/explore/${profile.id}`,
      });
    }
  });

  mentorshipPreviewData.mentors.forEach(mentor => {
    const matches =
      includesTerm(mentor.name, term) ||
      includesTerm(mentor.role, term) ||
      includesTerm(mentor.organization, term) ||
      includesTerm(mentor.location, term) ||
      arrayIncludesTerm(mentor.expertise, term);

    if (matches && !seenPeople.has(mentor.name.toLowerCase())) {
      seenPeople.add(mentor.name.toLowerCase());
      alumniItems.push({
        id: mentor.id,
        category: 'alumni',
        title: mentor.name,
        subtitle: `${mentor.role} · ${mentor.organization} (Mentor)`,
        to: `/mentorship/${mentor.id}`,
      });
    }
  });

  connectionsPreviewData.connections.forEach(conn => {
    const matches =
      includesTerm(conn.name, term) ||
      includesTerm(conn.role, term) ||
      includesTerm(conn.organization, term) ||
      includesTerm(conn.location, term) ||
      arrayIncludesTerm(conn.tags, term);

    if (matches && !seenPeople.has(conn.name.toLowerCase())) {
      seenPeople.add(conn.name.toLowerCase());
      alumniItems.push({
        id: conn.id,
        category: 'alumni',
        title: conn.name,
        subtitle: `${conn.role} · ${conn.organization} (Connection)`,
        to: '/connections',
      });
    }
  });

  const skillItems = ALL_PREVIEW_SKILLS
    .filter(skill => includesTerm(skill, term))
    .slice(0, MAX_ITEMS_PER_GROUP)
    .map(skill => ({
      id: `skill-${skill.toLowerCase().replace(/[^a-z0-9]+/g, '-')}`,
      category: 'skills',
      title: skill,
      subtitle: 'Filter matching profiles in Explore',
      to: `/explore?q=${encodeURIComponent(skill)}`,
    }));

  const opportunityItems = opportunitiesPreviewData.opportunities
    .filter(opp => (
      includesTerm(opp.title, term) ||
      includesTerm(opp.organization, term) ||
      includesTerm(opp.location, term) ||
      includesTerm(opp.sector, term) ||
      includesTerm(opp.category, term) ||
      arrayIncludesTerm(opp.tags, term)
    ))
    .slice(0, MAX_ITEMS_PER_GROUP)
    .map(opp => ({
      id: opp.id,
      category: 'opportunities',
      title: opp.title,
      subtitle: `${opp.organization} · ${opp.location}`,
      to: `/opportunities?q=${encodeURIComponent(opp.title)}`,
    }));

  const groups = [];
  if (alumniItems.length > 0) {
    groups.push({
      key: 'alumni',
      label: 'Alumni & Members',
      items: alumniItems.slice(0, MAX_ITEMS_PER_GROUP),
    });
  }
  if (skillItems.length > 0) {
    groups.push({
      key: 'skills',
      label: 'Skills',
      items: skillItems,
    });
  }
  if (opportunityItems.length > 0) {
    groups.push({
      key: 'opportunities',
      label: 'Opportunities',
      items: opportunityItems,
    });
  }

  const totalCount = groups.reduce((sum, group) => sum + group.items.length, 0);
  return {
    query,
    totalCount,
    groups,
  };
}
