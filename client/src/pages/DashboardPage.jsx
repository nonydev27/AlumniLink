import { useEffect, useState } from 'react';
import { ArrowRight, Briefcase, Eye, GraduationCap, Users } from 'lucide-react';
import { Link } from 'react-router-dom';
import { dashboardPreviewService } from '../features/dashboard/dashboardService.js';
import {
  EventsAndChaptersSection,
  MentorRecommendationsSection,
  OpportunityRecommendationsSection,
  ProfileCompletionSection,
  RecentActivitySection,
  UpcomingMentorshipSessionSection,
} from '../features/dashboard/DashboardSections.jsx';
import './DashboardPage.css';

const summaryCardDefinitions = [
  {
    key: 'connections',
    title: 'My Connections',
    Icon: Users,
    detailField: 'changeLabel',
    to: '/connections',
    actionLabel: 'View all',
  },
  { key: 'profileViews', title: 'Profile Views', Icon: Eye, detailField: 'changeLabel' },
  {
    key: 'activeMentorships',
    title: 'Mentorship',
    Icon: GraduationCap,
    detailField: 'detail',
    to: '/mentorship',
    actionLabel: 'Explore',
  },
  {
    key: 'opportunities',
    title: 'Opportunities',
    Icon: Briefcase,
    detailField: 'detail',
    to: '/opportunities',
    actionLabel: 'Explore',
  },
];

export default function DashboardPage() {
  const [dashboardData, setDashboardData] = useState(null);
  const [loadError, setLoadError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [status, setStatus] = useState('loading');

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    dashboardPreviewService
      .getDashboardPreview({ signal: controller.signal })
      .then(data => {
        if (!isActive || controller.signal.aborted) return;

        setDashboardData(data);
        setStatus('ready');
      })
      .catch(error => {
        if (!isActive || controller.signal.aborted || error?.name === 'AbortError') return;

        setLoadError(error);
        setStatus('error');
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [loadAttempt]);

  const retryLoading = () => {
    setLoadError(null);
    setStatus('loading');
    setLoadAttempt(attempt => attempt + 1);
  };

  const profile = dashboardData?.profile;
  const roleLabel = profile?.role === 'student'
    ? 'Student'
    : profile?.role === 'alumni'
      ? 'Alumni'
      : profile?.role;
  const firstName = profile?.displayName?.split(' ')[0] || '';
  const errorMessage = typeof loadError?.message === 'string' && loadError.message.trim()
    ? loadError.message
    : 'The preview data could not be loaded.';

  return (
    <main className="dashboard-page">
      <header className="dashboard-page__header">
        <div className="dashboard-page__greeting">
          <p className="dashboard-page__eyebrow">Your alumni community</p>
          <h1 className="dashboard-page__title">
            {firstName ? `Good morning, ${firstName}` : 'Dashboard'}
          </h1>
          {profile && (
            <p className="dashboard-page__profile-context">
              {profile.programme} · {profile.institution} · Class of {profile.graduationYear}
            </p>
          )}
        </div>
        <div className="dashboard-page__header-actions">
          {roleLabel && (
            <span className="dashboard-page__role-pill">
              {roleLabel} view <span aria-hidden="true">·</span> Preview
            </span>
          )}
          <Link className="dashboard-page__action dashboard-page__action--primary" to="/mentorship">
            <GraduationCap aria-hidden="true" />
            Browse mentorship
            <ArrowRight aria-hidden="true" />
          </Link>
          <Link className="dashboard-page__action dashboard-page__action--secondary" to="/explore">
            View directory
          </Link>
          <p className="dashboard-page__preview-label">
            Preview data only · no live server information
          </p>
        </div>
      </header>

      {status === 'loading' && (
        <p className="dashboard-page__state" role="status" aria-live="polite">
          Loading Dashboard preview...
        </p>
      )}

      {status === 'error' && (
        <section className="dashboard-page__error" role="alert" aria-labelledby="dashboard-error-title">
          <div>
            <h2 id="dashboard-error-title">Dashboard preview unavailable</h2>
            <p>{errorMessage}</p>
          </div>
          <button type="button" className="dashboard-page__retry" onClick={retryLoading}>
            Try again
          </button>
        </section>
      )}

      {status === 'ready' && dashboardData && (
        <>
          <section className="dashboard-summary" aria-labelledby="dashboard-summary-title">
            <div className="dashboard-summary__heading">
              <div>
                <p className="dashboard-page__eyebrow">Your snapshot</p>
                <h2 id="dashboard-summary-title">At a glance</h2>
              </div>
              <p>Illustrative preview metrics</p>
            </div>

            <div className="dashboard-summary__grid">
              {summaryCardDefinitions.map(({ key, title, Icon, detailField, to, actionLabel }) => {
                const metric = dashboardData.summaryMetrics[key];
                const headingId = `dashboard-metric-${key}`;

                return (
                  <article
                    className={`dashboard-metric dashboard-metric--${key}`}
                    key={key}
                    aria-labelledby={headingId}
                  >
                    <div className="dashboard-metric__top">
                      <h3 id={headingId}>{title}</h3>
                      <span className="dashboard-metric__icon">
                        <Icon aria-hidden="true" focusable="false" />
                      </span>
                    </div>
                    <div className="dashboard-metric__stat-row">
                      <p className="dashboard-metric__value">
                        <data value={metric.count}>{metric.count}</data>
                      </p>
                      <p className="dashboard-metric__detail">{metric[detailField]}</p>
                    </div>
                    {to && (
                      <Link className="dashboard-metric__action" to={to}>
                        {actionLabel}
                        <ArrowRight aria-hidden="true" />
                      </Link>
                    )}
                  </article>
                );
              })}
            </div>
          </section>

          <ProfileCompletionSection profileCompletion={dashboardData.profileCompletion} />

          <div className="dashboard-content-grid">
            <div className="dashboard-content-grid__main">
              <MentorRecommendationsSection
                recommendations={dashboardData.mentorRecommendations}
              />
              <OpportunityRecommendationsSection
                opportunities={dashboardData.opportunities}
              />
            </div>

            <aside
              className="dashboard-content-grid__aside"
              aria-label="Upcoming sessions and community activity"
            >
              <UpcomingMentorshipSessionSection
                session={dashboardData.upcomingMentorshipSession}
              />
              <EventsAndChaptersSection events={dashboardData.events} />
              <RecentActivitySection activities={dashboardData.recentActivity} />
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
