import { useEffect, useMemo, useRef, useState } from 'react';
import { Bell, ChevronRight, Menu, Search, X } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { apiConfig } from '../../api/config.js';
import ProfileDropdown from './ProfileDropdown';
import { searchGlobalPreview } from './globalSearchModel';

export default function Topbar({
  isMobileNavOpen,
  menuButtonRef,
  onMenuClick,
  pageTitle,
  unreadCount,
  isBackendConfigured = apiConfig.isConfigured,
}) {
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const searchContainerRef = useRef(null);
  const searchInputRef = useRef(null);

  const searchResults = useMemo(
    () => searchGlobalPreview(searchQuery),
    [searchQuery]
  );

  const flatItems = useMemo(
    () => searchResults.groups.flatMap(group => group.items),
    [searchResults]
  );

  const hasQuery = searchQuery.trim().length > 0;
  const showDropdown = isSearchOpen && hasQuery;

  const notificationLabel = unreadCount === 1
    ? 'Notifications, 1 unread'
    : `Notifications, ${unreadCount} unread`;

  useEffect(() => {
    if (!showDropdown) return undefined;

    const handlePointerDown = event => {
      if (!searchContainerRef.current?.contains(event.target)) {
        setIsSearchOpen(false);
        setActiveIndex(-1);
      }
    };

    document.addEventListener('pointerdown', handlePointerDown);
    return () => document.removeEventListener('pointerdown', handlePointerDown);
  }, [showDropdown]);

  const selectResult = item => {
    setIsSearchOpen(false);
    setActiveIndex(-1);
    navigate(item.to);
  };

  const clearSearch = () => {
    setSearchQuery('');
    setIsSearchOpen(false);
    setActiveIndex(-1);
    searchInputRef.current?.focus();
  };

  const handleSearchKeyDown = event => {
    if (event.key === 'Escape') {
      if (showDropdown) {
        event.preventDefault();
        setIsSearchOpen(false);
        setActiveIndex(-1);
      } else if (searchQuery) {
        event.preventDefault();
        setSearchQuery('');
      }
      return;
    }

    if (!showDropdown || flatItems.length === 0) return;

    if (event.key === 'ArrowDown') {
      event.preventDefault();
      setActiveIndex(current => (current + 1) % flatItems.length);
    } else if (event.key === 'ArrowUp') {
      event.preventDefault();
      setActiveIndex(current => (current <= 0 ? flatItems.length - 1 : current - 1));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      const targetItem = activeIndex >= 0 ? flatItems[activeIndex] : flatItems[0];
      if (targetItem) selectResult(targetItem);
    }
  };

  const activeItem = activeIndex >= 0 ? flatItems[activeIndex] : null;

  return (
    <header className="app-shell__topbar">
      <div className="app-shell__topbar-leading">
        <button
          ref={menuButtonRef}
          className="app-shell__menu-button"
          type="button"
          aria-label={isMobileNavOpen ? 'Close navigation' : 'Open navigation'}
          aria-controls="primary-navigation"
          aria-expanded={isMobileNavOpen}
          onClick={onMenuClick}
        >
          {isMobileNavOpen ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>

        <div className="app-shell__breadcrumb" aria-label="Current page">
          {pageTitle === 'Dashboard' ? (
            <span aria-current="page">Dashboard</span>
          ) : (
            <>
              <Link to="/dashboard">Dashboard</Link>
              <ChevronRight aria-hidden="true" />
              <span aria-current="page">{pageTitle}</span>
            </>
          )}
        </div>

        <div className="app-shell__search-wrapper" ref={searchContainerRef}>
          <label className="app-shell__search">
            <Search aria-hidden="true" />
            <input
              ref={searchInputRef}
              type="search"
              role="combobox"
              aria-label="Search alumni, members, skills or opportunities"
              aria-expanded={showDropdown}
              aria-controls="global-search-results"
              aria-activedescendant={activeItem ? `global-search-option-${activeItem.id}` : undefined}
              placeholder="Search alumni, members, skills or opportunities..."
              value={searchQuery}
              onChange={event => {
                setSearchQuery(event.target.value);
                setIsSearchOpen(true);
                setActiveIndex(-1);
              }}
              onFocus={() => {
                if (hasQuery) setIsSearchOpen(true);
              }}
              onKeyDown={handleSearchKeyDown}
            />
            {searchQuery && (
              <button
                type="button"
                className="app-shell__search-clear"
                aria-label="Clear search"
                onClick={clearSearch}
              >
                <X aria-hidden="true" />
              </button>
            )}
          </label>

          {showDropdown && (
            <div
              id="global-search-results"
              className="app-shell__search-dropdown"
              role="listbox"
              aria-label="Search results"
            >
              {searchResults.groups.length > 0 ? (
                <>
                  {searchResults.groups.map(group => (
                    <div key={group.key} className="app-shell__search-group">
                      <div className="app-shell__search-group-label">{group.label}</div>
                      {group.items.map(item => {
                        const isSelected = activeItem?.id === item.id;
                        return (
                          <button
                            key={item.id}
                            id={`global-search-option-${item.id}`}
                            type="button"
                            role="option"
                            aria-selected={isSelected}
                            className={`app-shell__search-item${isSelected ? ' app-shell__search-item--active' : ''}`}
                            onClick={() => selectResult(item)}
                          >
                            <span className="app-shell__search-item-title">{item.title}</span>
                            <span className="app-shell__search-item-subtitle">{item.subtitle}</span>
                          </button>
                        );
                      })}
                    </div>
                  ))}
                  <p className="app-shell__search-footer">
                    Showing matches from local preview data.
                  </p>
                </>
              ) : (
                <div className="app-shell__search-empty">
                  <p>No matching alumni, skills, or opportunities found for &ldquo;{searchResults.query}&rdquo;.</p>
                  <span>Searches local preview data only; live directory records require a backend.</span>
                </div>
              )}
            </div>
          )}
        </div>
      </div>

      <div className="app-shell__topbar-actions">
        <span
          className="app-shell__preview-status"
          role="status"
          aria-label={isBackendConfigured
            ? 'Backend API configured; live connection is not verified'
            : 'Local preview; no backend connected'}
        >
          <span aria-hidden="true" />
          {isBackendConfigured ? 'API configured' : 'Local preview'}
        </span>

        <Link
          to="/notifications"
          className="app-shell__notification-link"
          aria-label={notificationLabel}
        >
          <Bell aria-hidden="true" />
          {unreadCount > 0 && <span aria-hidden="true" />}
        </Link>

        <ProfileDropdown />
      </div>
    </header>
  );
}
