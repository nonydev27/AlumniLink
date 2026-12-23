import { ArrowUpRight, Briefcase, MapPin } from 'lucide-react';
import { Link } from 'react-router-dom';
import {
  formatExploreIndustry,
  formatExploreMentorshipAvailability,
} from './exploreModel.js';

function getInitials(name) {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map(part => part[0])
    .join('')
    .toUpperCase();
}

export default function AlumniProfileCard({ profile }) {
  return (
    <article className="explore-profile-card" aria-labelledby={`profile-${profile.id}`}>
      <header className="explore-profile-card__header">
        <div className="explore-profile-card__badges">
          <span className="explore-profile-card__preview-badge">Fictional preview</span>
          <span className="explore-profile-card__cohort">Class of {profile.cohort}</span>
        </div>
        <div className="explore-profile-card__person">
          <span className="explore-profile-card__avatar" aria-hidden="true">
            {getInitials(profile.name)}
          </span>
          <div className="explore-profile-card__identity">
            <h3 id={`profile-${profile.id}`}>{profile.name}</h3>
            <p>{profile.role}</p>
            <p className="explore-profile-card__company">
              <Briefcase aria-hidden="true" focusable="false" />
              {profile.company}
            </p>
          </div>
        </div>
      </header>

      <p className="explore-profile-card__description">{profile.profileDescription}</p>

      <div className="explore-profile-card__metadata">
        <p className="explore-profile-card__location">
          <MapPin aria-hidden="true" focusable="false" />
          {profile.location}
        </p>
        <span className="explore-profile-card__industry">{formatExploreIndustry(profile.industry)}</span>
        <span
          className={`explore-profile-card__availability explore-profile-card__availability--${profile.mentorshipAvailability}`}
        >
          {formatExploreMentorshipAvailability(profile.mentorshipAvailability)}
        </span>
      </div>

      <div className="explore-profile-card__skills">
        <h4>Skills</h4>
        <ul aria-label={`${profile.name}'s skills`}>
          {profile.skills.map(skill => <li key={skill}>{skill}</li>)}
        </ul>
      </div>

      <footer className="explore-profile-card__footer">
        <Link
          className="explore-profile-card__view"
          to={`/explore/${encodeURIComponent(profile.id)}`}
          aria-label={`View profile for ${profile.name}`}
        >
          View profile
          <ArrowUpRight aria-hidden="true" focusable="false" />
        </Link>
      </footer>
    </article>
  );
}
