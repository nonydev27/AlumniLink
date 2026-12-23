import {
  Bell,
  Briefcase,
  GraduationCap,
  House,
  LayoutDashboard,
  MessageSquare,
  Search,
  Settings,
  UserRound,
  Users,
  X,
} from 'lucide-react';
import { Link, NavLink } from 'react-router-dom';
import AlumniLinkLogo from '../AlumniLinkLogo';

function getNavigationClassName({ isActive }) {
  return `app-shell__nav-link${isActive ? ' app-shell__nav-link--active' : ''}`;
}

export default function Sidebar({
  firstLinkRef,
  isMobile,
  isOpen,
  onClose,
  onNavigate,
  unreadCount
}) {
  const handleNavigate = () => {
    if (isMobile) onNavigate();
  };

  return (
    <aside
      id="primary-navigation"
      className={`app-shell__sidebar${isOpen ? ' app-shell__sidebar--open' : ''}`}
      aria-label="Application navigation"
      aria-hidden={isMobile && !isOpen}
      inert={isMobile && !isOpen}
    >
      <div className="app-shell__sidebar-header">
        <Link
          to="/"
          className="app-shell__brand-link"
          aria-label="AlumniLink home"
          onClick={handleNavigate}
        >
          <AlumniLinkLogo
            className="app-shell__brand"
            iconClassName="app-shell__brand-mark"
            textClassName="app-shell__brand-name"
            subtitle="BEYOND GRADUATION"
          />
        </Link>
        <button
          type="button"
          className="app-shell__sidebar-close"
          aria-label="Close navigation"
          onClick={onClose}
        >
          <X aria-hidden="true" />
        </button>
      </div>

      <nav className="app-shell__sidebar-nav" aria-label="Application pages">
        <div className="app-shell__nav-group">
          <p className="app-shell__nav-group-label">Main Menu</p>
          <NavLink
            to="/"
            end
            className={getNavigationClassName}
            onClick={handleNavigate}
            ref={firstLinkRef}
          >
            <House aria-hidden="true" />
            <span>Home</span>
          </NavLink>
          <NavLink
            to="/dashboard"
            end
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <LayoutDashboard aria-hidden="true" />
            <span>Dashboard</span>
          </NavLink>
          <NavLink
            to="/explore"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <Search aria-hidden="true" />
            <span>Explore Directory</span>
          </NavLink>
          <NavLink
            to="/mentorship"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <GraduationCap aria-hidden="true" />
            <span>Mentorship</span>
          </NavLink>
          <NavLink
            to="/opportunities"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <Briefcase aria-hidden="true" />
            <span>Opportunities</span>
          </NavLink>
          <NavLink
            to="/connections"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <Users aria-hidden="true" />
            <span>My Connections</span>
          </NavLink>
          <NavLink
            to="/messages"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <MessageSquare aria-hidden="true" />
            <span>Messages</span>
          </NavLink>
          <NavLink
            to="/notifications"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <Bell aria-hidden="true" />
            <span>Notifications</span>
            <span
              className="app-shell__nav-badge"
              aria-label={`${unreadCount} unread notifications`}
            >
              {unreadCount}
            </span>
          </NavLink>
          <NavLink
            to="/profile"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <UserRound aria-hidden="true" />
            <span>My Profile</span>
          </NavLink>
          <NavLink
            to="/settings"
            className={getNavigationClassName}
            onClick={handleNavigate}
          >
            <Settings aria-hidden="true" />
            <span>Settings</span>
          </NavLink>
        </div>
      </nav>
    </aside>
  );
}
