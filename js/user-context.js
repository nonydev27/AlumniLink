/**
 * AlumniLink — Centralized User Context Manager
 * Manages the authenticated user's session state and selectively hydrates
 * ONLY the authenticated shell controls (sidebar footer and topbar profile/role).
 * CRITICAL SAFETY REQUIREMENT:
 * Never globally query or overwrite `.avatar` elements across the page, as doing so
 * would corrupt avatars of mentors, conversation recipients, alumni cards, and notifications!
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};

  // Explicit demo persona for local development and offline inspection
  const DEMO_USER_PERSONA = {
    id: "usr_alex_morgan",
    fullName: "Alex Morgan",
    initials: "AM",
    email: "alex.morgan@knust.edu.gh",
    phone: "+233 24 123 4567",
    studentId: "#48291",
    institution: "KNUST",
    programme: "Computer Science",
    cohort: 2025,
    role: "student",
    roleBadge: "Student View (KNUST)",
    headline: "Final Year CS · KNUST",
    location: "Kumasi, Ghana",
    avatarUrl: null, // null defaults to CSS initials avatar
    unreadMessages: 3,
    unreadNotifications: 5
  };

  let currentUserState = null;

  window.AlumniLink.userContext = {
    /**
     * Retrieves currently loaded user or demo user if in explicit demo mode.
     * @returns {Object|null}
     */
    getCurrentUser: function () {
      if (currentUserState) {
        return currentUserState;
      }
      try {
        if (localStorage.getItem("alumnilink_signed_out") === "true") {
          return null;
        }
      } catch (e) {}
      // ONLY return demo user if explicit demo mode is enabled
      if (window.AlumniLinkConfig && window.AlumniLinkConfig.isDemoMode) {
        return DEMO_USER_PERSONA;
      }
      return null;
    },

    /**
     * Sets the active authenticated user and triggers targeted shell hydration.
     * @param {Object} user
     */
    setCurrentUser: function (user) {
      currentUserState = user;
      try {
        localStorage.removeItem("alumnilink_signed_out");
      } catch (e) {}
      this.hydrateShell(user);
    },

    /**
     * Clears the current user (e.g. on logout).
     */
    clearCurrentUser: function () {
      currentUserState = null;
      try {
        localStorage.setItem("alumnilink_signed_out", "true");
      } catch (e) {}
    },

    /**
     * Resets demo session sign-out state (useful for local re-login).
     */
    signInDemoUser: function () {
      try {
        localStorage.removeItem("alumnilink_signed_out");
      } catch (e) {}
      currentUserState = DEMO_USER_PERSONA;
      this.hydrateShell(DEMO_USER_PERSONA);
      return DEMO_USER_PERSONA;
    },

    /**
     * Selectively hydrates authenticated application shell elements.
     * Strictly targets shell containers:
     * - `.sidebar .user-control`
     * - `.topbar__actions .topbar__profile`
     * - `.topbar__actions .role-badge`
     * - `.sidebar__nav .nav-link__badge`
     *
     * NEVER modifies `.alumni-card`, `.mentor-card`, `.conversation-item`, or `.notification-card`!
     * @param {Object} [user]
     */
    hydrateShell: function (user) {
      const u = user || this.getCurrentUser();
      if (!u) return;

      const initials = u.initials || (u.fullName ? u.fullName.split(" ").map(n => n[0]).join("").toUpperCase().slice(0, 2) : "AM");

      // 1. Sidebar User Footer Control
      const sidebarFooterControl = document.querySelector(".sidebar .user-control");
      if (sidebarFooterControl) {
        const nameEl = sidebarFooterControl.querySelector(".user-control__name");
        if (nameEl) nameEl.textContent = u.fullName;

        const metaEl = sidebarFooterControl.querySelector(".user-control__meta");
        if (metaEl) metaEl.textContent = u.headline || `${u.programme} · ${u.institution}`;

        const avatarEl = sidebarFooterControl.querySelector(".avatar");
        if (avatarEl) avatarEl.textContent = initials;

        sidebarFooterControl.setAttribute("aria-label", `${u.fullName} profile page`);
      }

      // 2. Topbar Profile Button / Link
      const topbarProfile = document.querySelector(".topbar .topbar__profile");
      if (topbarProfile) {
        const avatarEl = topbarProfile.querySelector(".avatar");
        if (avatarEl) avatarEl.textContent = initials;
        topbarProfile.setAttribute("aria-label", `Open ${u.fullName} profile`);
      }

      // 2b. Profile Dropdown Menu Header
      const dropdownName = document.querySelector(".profile-dropdown-name");
      if (dropdownName) dropdownName.textContent = u.fullName;
      const dropdownMeta = document.querySelector(".profile-dropdown-meta");
      if (dropdownMeta) dropdownMeta.textContent = u.email || `${u.programme} · ${u.institution}`;

      // 3. Topbar Role Badge
      const roleBadge = document.querySelector(".topbar .role-badge");
      if (roleBadge && u.roleBadge) {
        roleBadge.innerHTML = `<span class="role-badge__dot" aria-hidden="true">●</span>${window.AlumniLink.utils.escapeHtml(u.roleBadge)}`;
      }

      // 4. Sidebar & Mobile Unread Message Badge
      if (typeof u.unreadMessages === "number") {
        document.querySelectorAll('.sidebar__nav .nav-link[href*="messages.html"] .nav-link__badge').forEach(badge => {
          badge.textContent = String(u.unreadMessages);
          badge.hidden = u.unreadMessages === 0;
          badge.setAttribute("aria-label", `${u.unreadMessages} unread messages`);
        });
      }

      // 5. Sidebar & Mobile Unread Notification Badge
      if (typeof u.unreadNotifications === "number") {
        document.querySelectorAll('.sidebar__nav .nav-link[href*="notifications.html"] .nav-link__badge').forEach(badge => {
          badge.textContent = String(u.unreadNotifications);
          badge.hidden = u.unreadNotifications === 0;
          badge.setAttribute("aria-label", `${u.unreadNotifications} unread notifications`);
        });

        const notifTopButton = document.querySelector(".topbar .notification-button");
        if (notifTopButton) {
          notifTopButton.setAttribute(
            "aria-label",
            u.unreadNotifications > 0 ? `Notifications, ${u.unreadNotifications} unread` : "Notifications"
          );
        }
      }
    }
  };

  // Automatically hydrate shell on DOM load
  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", () => window.AlumniLink.userContext.hydrateShell());
  } else {
    window.AlumniLink.userContext.hydrateShell();
  }
})();
