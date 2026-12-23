import { Bell, House, LayoutDashboard } from 'lucide-react';
import { NavLink } from 'react-router-dom';

function getNavigationClassName({ isActive }) {
  return `app-shell__mobile-link${isActive ? ' app-shell__mobile-link--active' : ''}`;
}

export default function MobileNavigation({ isOpen, unreadCount }) {
  return (
    <nav
      className="app-shell__mobile-navigation"
      aria-label="Mobile application navigation"
      inert={isOpen}
    >
      <NavLink to="/" end className={getNavigationClassName}>
        <House aria-hidden="true" />
        <span>Home</span>
      </NavLink>
      <NavLink to="/dashboard" end className={getNavigationClassName}>
        <LayoutDashboard aria-hidden="true" />
        <span>Dashboard</span>
      </NavLink>
      <NavLink to="/notifications" className={getNavigationClassName}>
        <Bell aria-hidden="true" />
        <span>Notifications</span>
        <span
          className="app-shell__mobile-badge"
          aria-label={`${unreadCount} unread notifications`}
        >
          {unreadCount}
        </span>
      </NavLink>
    </nav>
  );
}
