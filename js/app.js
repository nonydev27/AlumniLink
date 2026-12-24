"use strict";

const body = document.body;
const menuButton = document.querySelector("[data-menu-button]");
const sidebar = document.querySelector("[data-sidebar]");
const backdrops = document.querySelectorAll("[data-sidebar-backdrop], [data-sidebar-close]");
const menuLabel = menuButton ? menuButton.querySelector("[data-menu-label]") : null;

function setMenu(open) {
  body.classList.toggle("menu-open", open);

  if (menuButton) {
    menuButton.setAttribute("aria-expanded", String(open));
  }

  if (menuLabel) {
    menuLabel.textContent = open ? "Close navigation" : "Open navigation";
  }

  if (sidebar) {
    const mobileView = window.innerWidth < 768;
    sidebar.setAttribute("aria-hidden", String(mobileView ? !open : false));
  }
}

if (menuButton) {
  menuButton.addEventListener("click", () => {
    setMenu(!body.classList.contains("menu-open"));
  });
}

backdrops.forEach((backdrop) => {
  backdrop.addEventListener("click", () => setMenu(false));
});

document.querySelectorAll("[data-nav-link]").forEach((link) => {
  link.addEventListener("click", (event) => {
    if (link.getAttribute("href") === "#") {
      event.preventDefault();
    }
    if (window.innerWidth < 768) {
      setMenu(false);
    }
  });
});

window.addEventListener("resize", () => {
  setMenu(window.innerWidth >= 768 ? false : body.classList.contains("menu-open"));
});

document.querySelectorAll("[data-tab-list]").forEach((tabList) => {
  const tabs = Array.from(tabList.querySelectorAll('[role="tab"]'));

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => {
      tabs.forEach((item) => {
        item.setAttribute("aria-selected", "false");
        item.setAttribute("tabindex", "-1");

        const controlledPanel = document.getElementById(item.getAttribute("aria-controls"));
        if (controlledPanel) controlledPanel.hidden = true;
      });

      tab.setAttribute("aria-selected", "true");
      tab.setAttribute("tabindex", "0");

      const controlledPanel = document.getElementById(tab.getAttribute("aria-controls"));
      if (controlledPanel) controlledPanel.hidden = false;
    });

    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) {
        return;
      }

      event.preventDefault();
      let nextIndex = index;

      if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;

      tabs[nextIndex].focus();
      tabs[nextIndex].click();
    });

    if (index === 0) {
      tab.setAttribute("tabindex", "0");
    } else {
      tab.setAttribute("tabindex", "-1");
    }
  });
});

document.querySelectorAll("[data-filter-chip]").forEach((chip) => {
  chip.addEventListener("click", () => {
    const pressed = chip.getAttribute("aria-pressed") === "true";
    chip.setAttribute("aria-pressed", String(!pressed));
  });
});

const dialog = document.querySelector("[data-foundation-dialog]");
const dialogOpenButtons = document.querySelectorAll("[data-open-dialog]");
const dialogCloseButtons = document.querySelectorAll("[data-close-dialog]");

dialogOpenButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (dialog && typeof dialog.showModal === "function") {
      dialog.showModal();
    }
  });
});

dialogCloseButtons.forEach((button) => {
  button.addEventListener("click", () => {
    if (dialog) dialog.close();
  });
});

if (dialog) {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
}

/* ==========================================================================
   User Profile Dropdown & Sign-Out Controller (Task 2)
   ========================================================================== */

function initProfileDropdown() {
  const container = document.querySelector("[data-profile-dropdown]");
  if (!container) return;

  const toggle = container.querySelector("[data-profile-dropdown-toggle]");
  const menu = container.querySelector("[data-profile-dropdown-menu]");
  const items = Array.from(menu ? menu.querySelectorAll("[data-dropdown-item]") : []);
  const signOutBtn = container.querySelector("[data-sign-out-button]");

  if (!toggle || !menu) return;

  function setDropdownOpen(open) {
    menu.hidden = !open;
    toggle.setAttribute("aria-expanded", String(open));
    if (open && items.length > 0) {
      items[0].focus();
    }
  }

  toggle.addEventListener("click", (event) => {
    event.stopPropagation();
    const isOpen = toggle.getAttribute("aria-expanded") === "true";
    setDropdownOpen(!isOpen);
  });

  // Close when clicking outside
  document.addEventListener("click", (event) => {
    if (!container.contains(event.target)) {
      setDropdownOpen(false);
    }
  });

  // Keyboard navigation inside dropdown menu
  menu.addEventListener("keydown", (event) => {
    if (menu.hidden) return;

    if (event.key === "Escape") {
      event.preventDefault();
      setDropdownOpen(false);
      toggle.focus();
      return;
    }

    if (["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) {
      event.preventDefault();
      const currentIndex = items.indexOf(document.activeElement);
      let nextIndex = currentIndex;

      if (event.key === "ArrowDown") {
        nextIndex = (currentIndex + 1) % items.length;
      } else if (event.key === "ArrowUp") {
        nextIndex = (currentIndex - 1 + items.length) % items.length;
      } else if (event.key === "Home") {
        nextIndex = 0;
      } else if (event.key === "End") {
        nextIndex = items.length - 1;
      }

      if (items[nextIndex]) {
        items[nextIndex].focus();
      }
    }
  });

  // Sign out action
  if (signOutBtn) {
    signOutBtn.addEventListener("click", () => {
      // 1. Clear active user context
      if (window.AlumniLink?.userContext?.clearCurrentUser) {
        window.AlumniLink.userContext.clearCurrentUser();
      }
      try {
        localStorage.setItem("alumnilink_signed_out", "true");
        sessionStorage.clear();
      } catch (e) {}

      // 2. Dispatch backend logout endpoint if configured
      if (window.AlumniLinkConfig?.apiBaseUrl && window.AlumniLink?.apiClient) {
        window.AlumniLink.apiClient.post("/api/v1/auth/logout", {}).catch(() => {});
      }

      // 3. Navigate to root index
      const isPagesDir = window.location.pathname.includes("/pages/");
      window.location.href = isPagesDir ? "../index.html" : "./index.html";
    });
  }
}

function isBackendConfiguredSafe() {
  if (window.AlumniLink && typeof window.AlumniLink.isBackendConfigured === "function") {
    return window.AlumniLink.isBackendConfigured();
  }
  const cfg = window.AlumniLinkConfig;
  return Boolean(cfg && typeof cfg.apiBaseUrl === "string" && cfg.apiBaseUrl.trim().length > 0);
}

function syncOfflineIndicator() {
  const actions = document.querySelector(".topbar__actions");
  if (!actions) return;
  const configured = isBackendConfiguredSafe();
  let badge = actions.querySelector("[data-offline-indicator]");
  if (configured) {
    if (badge) badge.hidden = true;
    return;
  }
  if (!badge) {
    badge = document.createElement("span");
    badge.className = "offline-preview-badge";
    badge.dataset.offlineIndicator = "true";
    badge.setAttribute("role", "status");
    badge.setAttribute("aria-label", "Offline preview: backend not connected");
    const dot = document.createElement("span");
    dot.className = "offline-preview-badge__dot";
    dot.setAttribute("aria-hidden", "true");
    badge.append(dot, document.createTextNode("Offline Preview · Backend not connected"));
    actions.prepend(badge);
  }
  badge.hidden = false;
}

window.AlumniLink = window.AlumniLink || {};
window.AlumniLink.syncOfflineIndicator = syncOfflineIndicator;

function initShell() {
  initProfileDropdown();
  syncOfflineIndicator();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initShell);
} else {
  initShell();
}

setMenu(false);
