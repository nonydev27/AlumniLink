import { BrowserRouter, Routes, Route, Navigate, Outlet } from 'react-router-dom';
import LoginPage from './pages/LoginPage';
import RegisterPage from './pages/RegisterPage';
import OnboardingPage from './pages/OnboardingPage';
import DashboardPage from './pages/DashboardPage';
import NotificationsPage from './pages/NotificationsPage';
import ExplorePage from './pages/ExplorePage';
import ExploreProfilePage from './pages/ExploreProfilePage';
import MentorshipPage from './pages/MentorshipPage';
import MentorshipProfilePage from './pages/MentorshipProfilePage';
import MessagesPage from './pages/MessagesPage';
import MyConnectionsPage from './pages/MyConnectionsPage';
import OpportunitiesPage from './pages/OpportunitiesPage';
import OpportunityDetailPage from './pages/OpportunityDetailPage';
import LandingPage from './pages/LandingPage';
import ProfilePage from './pages/ProfilePage';
import SettingsPage from './pages/SettingsPage';
import AppShell from './layouts/AppShell';
import { NotificationsProvider } from './contexts/NotificationsProvider';
import ForgotPasswordPage from './pages/ForgotPasswordPage';

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<LandingPage />} />
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/onboarding" element={<OnboardingPage />} />
        <Route
          element={
            <NotificationsProvider>
              <Outlet />
            </NotificationsProvider>
          }
        >
          <Route element={<AppShell pageTitle="Dashboard" />}>
            <Route path="dashboard" element={<DashboardPage />} />
          </Route>
          <Route element={<AppShell pageTitle="Explore Directory" />}>
            <Route path="explore" element={<ExplorePage />} />
            <Route path="explore/:profileId" element={<ExploreProfilePage />} />
          </Route>
          <Route element={<AppShell pageTitle="Mentorship" />}>
            <Route path="mentorship" element={<MentorshipPage />} />
            <Route path="mentorship/:mentorId" element={<MentorshipProfilePage />} />
          </Route>
          <Route element={<AppShell pageTitle="My Connections" />}>
            <Route path="connections" element={<MyConnectionsPage />} />
          </Route>
          <Route element={<AppShell pageTitle="Opportunities" />}>
            <Route path="opportunities" element={<OpportunitiesPage />} />
            <Route path="opportunities/:opportunityId" element={<OpportunityDetailPage />} />
          </Route>
          <Route element={<AppShell pageTitle="Messages" />}>
            <Route path="messages" element={<MessagesPage />} />
          </Route>
          <Route element={<AppShell pageTitle="Notifications" />}>
            <Route path="notifications" element={<NotificationsPage />} />
          </Route>
          <Route element={<AppShell pageTitle="My Profile" />}>
            <Route path="profile" element={<ProfilePage />} />
          </Route>
          <Route element={<AppShell pageTitle="Settings" />}>
            <Route path="settings" element={<SettingsPage />} />
          </Route>
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
