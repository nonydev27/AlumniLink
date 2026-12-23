import { useEffect, useRef, useState } from 'react';
import { LayoutDashboard, LogOut, Settings, User } from 'lucide-react';
import { Link } from 'react-router-dom';

const profileImageUrl = 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=150&q=80';

export default function ProfileDropdown() {
  const [isOpen, setIsOpen] = useState(false);
  const [showSignOutNotice, setShowSignOutNotice] = useState(false);
  const containerRef = useRef(null);
  const triggerRef = useRef(null);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return undefined;

    const handlePointerDown = event => {
      if (!containerRef.current?.contains(event.target)) {
        setIsOpen(false);
      }
    };

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        setIsOpen(false);
        triggerRef.current?.focus();
        return;
      }

      const items = Array.from(menuRef.current?.querySelectorAll('[role="menuitem"]') || []);
      if (items.length === 0) return;

      const currentIndex = items.indexOf(document.activeElement);
      if (event.key === 'ArrowDown') {
        event.preventDefault();
        items[(currentIndex + 1) % items.length]?.focus();
      } else if (event.key === 'ArrowUp') {
        event.preventDefault();
        items[(currentIndex <= 0 ? items.length - 1 : currentIndex - 1)]?.focus();
      } else if (event.key === 'Home') {
        event.preventDefault();
        items[0]?.focus();
      } else if (event.key === 'End') {
        event.preventDefault();
        items[items.length - 1]?.focus();
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);

    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [isOpen]);

  const handleBlur = event => {
    if (!event.currentTarget.contains(event.relatedTarget)) {
      setIsOpen(false);
    }
  };

  const closeMenu = () => {
    setIsOpen(false);
  };

  return (
    <div
      className="app-shell__profile-dropdown"
      ref={containerRef}
      onBlur={handleBlur}
    >
      <button
        ref={triggerRef}
        type="button"
        className="app-shell__profile-trigger"
        aria-label="Open profile menu"
        aria-haspopup="menu"
        aria-expanded={isOpen}
        aria-controls="profile-menu"
        onClick={() => {
          setIsOpen(open => {
            if (open) setShowSignOutNotice(false);
            return !open;
          });
        }}
      >
        <img src={profileImageUrl} alt="" />
      </button>

      {isOpen && (
        <div
          id="profile-menu"
          className="app-shell__profile-panel"
          role="menu"
          aria-label="Profile menu"
          ref={menuRef}
        >
          <div className="app-shell__profile-header">
            <strong>Alex Morgan</strong>
            <span>Final Year CS · KNUST (Preview)</span>
          </div>

          <div className="app-shell__profile-items">
            <Link
              to="/profile"
              role="menuitem"
              className="app-shell__profile-item"
              onClick={closeMenu}
            >
              <User aria-hidden="true" />
              <span>My Profile</span>
            </Link>

            <Link
              to="/settings"
              role="menuitem"
              className="app-shell__profile-item"
              onClick={closeMenu}
            >
              <Settings aria-hidden="true" />
              <span>Settings</span>
            </Link>

            <Link
              to="/dashboard"
              role="menuitem"
              className="app-shell__profile-item"
              onClick={closeMenu}
            >
              <LayoutDashboard aria-hidden="true" />
              <span>Dashboard</span>
            </Link>
          </div>

          <div className="app-shell__profile-divider" role="separator" />

          <button
            type="button"
            role="menuitem"
            aria-disabled="true"
            className="app-shell__profile-item app-shell__profile-item--muted"
            onClick={() => setShowSignOutNotice(true)}
          >
            <LogOut aria-hidden="true" />
            <span>Sign Out (Unavailable)</span>
          </button>

          {showSignOutNotice && (
            <p className="app-shell__profile-notice" role="status">
              Sign Out is unavailable in local preview mode because no authenticated backend session is connected.
            </p>
          )}
        </div>
      )}
    </div>
  );
}
