"use strict";

document.addEventListener("DOMContentLoaded", () => {
  const notifications = Array.from(
    document.querySelectorAll("[data-notification]")
  );

  // ------------------------------------------------------------------ //
  // Phase 2: Notifications localStorage Persistence
  // Key: alumnilink_notifications_state
  // Stores: { readIds: string[] } — IDs of notifications the user marked as read
  // ------------------------------------------------------------------ //
  var NOTIFICATIONS_KEY = "alumnilink_notifications_state";

  function getNotificationId(notification) {
    if (!notification) return "";
    return notification.dataset.notificationId || notification.id || "";
  }

  function stableNotificationFallbackId(item) {
    const key = [item.category, item.title, item.time].map(function(v) { return String(v || ""); }).join("|");
    let hash = 0;
    for (let i = 0; i < key.length; i += 1) {
      hash = ((hash << 5) - hash + key.charCodeAt(i)) | 0;
    }
    return "notif-" + Math.abs(hash).toString(36);
  }

  function persistNotificationsState() {
    try {
      var merged = new Set();
      var raw = localStorage.getItem(NOTIFICATIONS_KEY);
      if (raw) {
        var existing = JSON.parse(raw);
        if (existing && Array.isArray(existing.readIds)) {
          existing.readIds.forEach(function(id) { if (id) merged.add(String(id)); });
        }
      }
      notifications.forEach(function(n) {
        if (n.dataset.unread === "false") {
          var id = getNotificationId(n);
          if (id) merged.add(id);
        }
      });
      localStorage.setItem(NOTIFICATIONS_KEY, JSON.stringify({ readIds: Array.from(merged) }));
    } catch (e) {}
  }

  function loadNotificationsState() {
    try {
      var raw = localStorage.getItem(NOTIFICATIONS_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved || !Array.isArray(saved.readIds)) return;
      var readSet = new Set(saved.readIds);
      notifications.forEach(function(notification) {
        var id = getNotificationId(notification);
        if (id && readSet.has(id)) {
          notification.dataset.unread = "false";
          notification.classList.remove("unread");
        }
      });
    } catch (e) {}
  }

  const filterButtons = Array.from(
    document.querySelectorAll("[data-notification-filter]")
  );
  const searchInput = document.querySelector("[data-global-search]");
  const markAllReadButton = document.querySelector("[data-mark-all-read]");

  const totalCount = document.querySelector("[data-total-count]");
  const unreadCount = document.querySelector("[data-unread-count]");
  const todayContainer = document.querySelector("[data-today-notifications]");
  const earlierContainer = document.querySelector("[data-earlier-notifications]");
  const emptyMessage = document.querySelector("[data-notification-empty]");
  const feedback = document.querySelector("[data-notification-feedback]");

  const sidebarBadge = document.querySelector(
    '.nav-link[href="./notifications.html"] .nav-link__badge'
  );
  const topbarBadgeButton = document.querySelector(".notification-button");

  let activeFilter = "all";

  function getUnreadCount() {
    return notifications.filter(
      (notification) => notification.dataset.unread === "true"
    ).length;
  }

  function updateCounts() {
    const unread = getUnreadCount();

    if (totalCount) {
      totalCount.textContent = String(notifications.length);
    }

    if (unreadCount) {
      unreadCount.textContent = String(unread);
    }

    if (sidebarBadge) {
      sidebarBadge.textContent = String(unread);
      sidebarBadge.setAttribute("aria-label", `${unread} unread notifications`);
      sidebarBadge.hidden = unread === 0;
    }

    if (topbarBadgeButton) {
      topbarBadgeButton.setAttribute(
        "aria-label",
        unread > 0 ? `Notifications, ${unread} unread` : "Notifications"
      );
    }

    if (markAllReadButton) {
      markAllReadButton.disabled = unread === 0;
      markAllReadButton.textContent =
        unread === 0 ? "All Caught Up" : "Mark All as Read";
    }
  }

  function showFeedback(message) {
    if (feedback) {
      feedback.textContent = message;
    }
  }

  const NOTIFICATION_ICONS = {
    connections: "👥",
    messages: "✉",
    mentorship: "★",
    opportunities: "💼"
  };

  function createNotificationElement(item) {
    const article = document.createElement("article");
    article.className = `notification-card${item.unread ? " unread" : ""}`;
    article.setAttribute("data-notification", "");
    article.setAttribute("data-notification-id", item && item.id ? String(item.id) : stableNotificationFallbackId(item || {}));
    article.setAttribute("data-category", item.category);
    article.setAttribute("data-unread", String(item.unread));

    const icon = document.createElement("div");
    icon.className = "notification-card__icon";
    icon.setAttribute("aria-hidden", "true");
    icon.textContent = NOTIFICATION_ICONS[item.category] || "●";

    const content = document.createElement("div");
    content.className = "notification-card__content";

    const title = document.createElement("h3");
    title.textContent = item.title;

    const body = document.createElement("p");
    body.textContent = item.body;

    const time = document.createElement("p");
    time.className = "notification-card__time";
    time.textContent = item.time;

    const actions = document.createElement("div");
    actions.className = "notification-card__actions";

    const acceptBtn = document.createElement("button");
    acceptBtn.type = "button";
    acceptBtn.setAttribute("data-notification-action", "accept");
    acceptBtn.textContent = "Accept Request";

    const declineBtn = document.createElement("button");
    declineBtn.type = "button";
    declineBtn.setAttribute("data-notification-action", "decline");
    declineBtn.textContent = "Decline";

    actions.append(acceptBtn, declineBtn);
    content.append(title, body, time, actions);
    article.append(icon, content);

    return article;
  }

  function renderNotificationsFromService(data) {
    const todayContainer = document.querySelector("[data-today-notifications]");
    const earlierContainer = document.querySelector("[data-earlier-notifications]");

    if (!todayContainer || !earlierContainer) return;

    todayContainer.replaceChildren();
    earlierContainer.replaceChildren();

    const now = new Date();
    const todayItems = [];
    const earlierItems = [];

    data.forEach((item) => {
      const el = createNotificationElement(item);
      // Simple heuristic: items with "ago" or "hour" go to today, "days ago" go to earlier
      if (item.time && (item.time.includes("day") || item.time.includes("Yesterday"))) {
        earlierItems.push(el);
      } else {
        todayItems.push(el);
      }
    });

    todayItems.forEach(el => todayContainer.appendChild(el));
    earlierItems.forEach(el => earlierContainer.appendChild(el));

    // Re-capture notification elements after DOM update and restore saved read IDs
    notifications.length = 0;
    notifications.push(
      ...Array.from(document.querySelectorAll("[data-notification]"))
    );
    loadNotificationsState();
    updateCounts();
  }

  function applyFilter(filter) {
    if (filter) {
      activeFilter = filter;
    }

    const rawSearch = searchInput ? searchInput.value.trim() : "";
    const searchTerm = rawSearch.toLowerCase();

    let visibleCount = 0;

    notifications.forEach((notification) => {
      const category = notification.dataset.category;
      const isUnread = notification.dataset.unread === "true";

      let matchesCategory = false;
      if (activeFilter === "all") {
        matchesCategory = true;
      } else if (activeFilter === "unread") {
        matchesCategory = isUnread;
      } else {
        matchesCategory = category === activeFilter;
      }

      const notificationText = notification.textContent.toLowerCase();
      const matchesSearch = !searchTerm || notificationText.includes(searchTerm);

      const shouldShow = matchesCategory && matchesSearch;
      notification.hidden = !shouldShow;

      if (shouldShow) {
        visibleCount++;
      }
    });

    if (todayContainer) {
      const todayVisible = Array.from(
        todayContainer.querySelectorAll("[data-notification]")
      ).some((notification) => !notification.hidden);

      if (todayContainer.parentElement) {
        todayContainer.parentElement.hidden = !todayVisible;
      }
    }

    if (earlierContainer) {
      const earlierVisible = Array.from(
        earlierContainer.querySelectorAll("[data-notification]")
      ).some((notification) => !notification.hidden);

      if (earlierContainer.parentElement) {
        earlierContainer.parentElement.hidden = !earlierVisible;
      }
    }

    if (emptyMessage) {
      emptyMessage.hidden = visibleCount !== 0;
      if (visibleCount === 0) {
        if (rawSearch && activeFilter !== "all") {
          emptyMessage.textContent = `No notifications found matching "${rawSearch}" in "${activeFilter}".`;
        } else if (rawSearch) {
          emptyMessage.textContent = `No notifications found matching "${rawSearch}".`;
        } else if (activeFilter === "unread") {
          emptyMessage.textContent = "You have caught up with all unread notifications.";
        } else {
          emptyMessage.textContent = "No notifications found in this category.";
        }
      }
    }

    filterButtons.forEach((button) => {
      const selected = button.dataset.notificationFilter === activeFilter;
      button.classList.toggle("active", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function isBackendConfigured() {
    if (window.AlumniLink && typeof window.AlumniLink.isBackendConfigured === "function") {
      return window.AlumniLink.isBackendConfigured();
    }
    return Boolean(window.AlumniLinkConfig && typeof window.AlumniLinkConfig.apiBaseUrl === "string" && window.AlumniLinkConfig.apiBaseUrl.trim());
  }

  function markAsRead(notification) {
    const id = notification.dataset.notificationId || notification.id;

    if (isBackendConfigured() && window.AlumniLink?.services?.notifications) {
      window.AlumniLink.services.notifications.markAsRead(id)
        .then(() => {
          if (notification.dataset.unread === "true") {
            notification.dataset.unread = "false";
            notification.classList.remove("unread");
            updateCounts();
          }
        })
        .catch(err => {
          console.warn("[AlumniLink Notifications] Could not mark as read:", err);
          showFeedback((err && err.message) || "Failed to mark notification as read. No server connection.");
        });
      return;
    }

    if (notification.dataset.unread === "true") {
      notification.dataset.unread = "false";
      notification.classList.remove("unread");
      updateCounts();
      persistNotificationsState();
    }
  }

  filterButtons.forEach((button) => {
    button.addEventListener("click", () => {
      applyFilter(button.dataset.notificationFilter);
    });
  });

  if (searchInput) {
    searchInput.addEventListener("input", () => {
      applyFilter(activeFilter);
    });
  }

  let isMarkingAllRead = false;
  if (markAllReadButton) {
    markAllReadButton.addEventListener("click", async () => {
      if (isMarkingAllRead) return;

      if (isBackendConfigured() && window.AlumniLink?.services?.notifications) {
        isMarkingAllRead = true;
        const utils = window.AlumniLink && window.AlumniLink.utils;
        if (utils) utils.setButtonLoading(markAllReadButton, true, "Updating...");
        try {
          await window.AlumniLink.services.notifications.markAllAsRead();
          notifications.forEach((notification) => {
            notification.dataset.unread = "false";
            notification.classList.remove("unread");
          });
          updateCounts();
          applyFilter(activeFilter);
          showFeedback("All notifications have been marked as read.");
        } catch (err) {
          showFeedback((err && err.message) || "Failed to mark all notifications as read. No server connection.");
        } finally {
          isMarkingAllRead = false;
          if (utils) utils.setButtonLoading(markAllReadButton, false);
        }
        return;
      }

      notifications.forEach((notification) => {
        markAsRead(notification);
      });
      applyFilter(activeFilter);
      showFeedback("All notifications have been marked as read in this browser preview.");
    });
  }

  notifications.forEach((notification) => {
    const actionButtons = notification.querySelectorAll(
      "[data-notification-action]"
    );

    actionButtons.forEach((button) => {
      button.addEventListener("click", () => {
        const action = button.dataset.notificationAction;

        if (action === "accept") {
          showFeedback("Connection request accepted in this local preview only.");
        } else if (action === "decline") {
          showFeedback("Connection request declined in this local preview only.");
        } else {
          showFeedback(
            "This action is a local preview. No external service was contacted."
          );
        }

        markAsRead(notification);
        applyFilter(activeFilter);
      });
    });
  });

  loadNotificationsState();
  updateCounts();
  applyFilter("all");
});
