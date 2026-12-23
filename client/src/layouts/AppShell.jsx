import { useEffect, useRef, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import MobileNavigation from '../components/navigation/MobileNavigation';
import Sidebar from '../components/navigation/Sidebar';
import Topbar from '../components/navigation/Topbar';
import { useNotifications } from '../contexts/NotificationsContext';
import './AppShell.css';

export default function AppShell({ pageTitle }) {
  const [isMobile, setIsMobile] = useState(false);
  const [isMobileNavOpen, setIsMobileNavOpen] = useState(false);
  const menuButtonRef = useRef(null);
  const firstSidebarLinkRef = useRef(null);
  const wasOpenRef = useRef(false);
  const { pathname } = useLocation();
  const { unreadCount } = useNotifications();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'auto' });
  }, [pathname]);

  useEffect(() => {
    const updateViewport = () => {
      const mobile = window.matchMedia('(max-width: 767px)').matches;
      setIsMobile(mobile);

      if (!mobile) {
        setIsMobileNavOpen(false);
      }
    };

    updateViewport();
    window.addEventListener('resize', updateViewport);

    return () => window.removeEventListener('resize', updateViewport);
  }, []);

  useEffect(() => {
    if (!isMobileNavOpen || !isMobile) return undefined;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        setIsMobileNavOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    firstSidebarLinkRef.current?.focus();

    return () => {
      document.body.style.overflow = previousOverflow;
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isMobile, isMobileNavOpen]);

  useEffect(() => {
    if (!isMobileNavOpen && wasOpenRef.current && isMobile) {
      menuButtonRef.current?.focus();
    }

    wasOpenRef.current = isMobileNavOpen;
  }, [isMobile, isMobileNavOpen]);

  const closeMobileNavigation = () => setIsMobileNavOpen(false);

  return (
    <div className="app-shell">
      <Sidebar
        firstLinkRef={firstSidebarLinkRef}
        isMobile={isMobile}
        isOpen={isMobileNavOpen}
        onClose={closeMobileNavigation}
        onNavigate={closeMobileNavigation}
        unreadCount={unreadCount}
      />

      <button
        type="button"
        className={`app-shell__backdrop${isMobileNavOpen ? ' app-shell__backdrop--visible' : ''}`}
        aria-label="Close navigation"
        tabIndex={isMobileNavOpen ? 0 : -1}
        aria-hidden={!isMobileNavOpen}
        onClick={closeMobileNavigation}
      />

      <div className="app-shell__content" inert={isMobileNavOpen}>
        <Topbar
          isMobileNavOpen={isMobileNavOpen}
          menuButtonRef={menuButtonRef}
          onMenuClick={() => setIsMobileNavOpen(open => !open)}
          pageTitle={pageTitle}
          unreadCount={unreadCount}
        />
        <div className="app-shell__main">
          <Outlet />
        </div>
      </div>

      <MobileNavigation isOpen={isMobileNavOpen} unreadCount={unreadCount} />
    </div>
  );
}
