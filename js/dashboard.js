"use strict";

const dashboardDialog = document.querySelector("[data-dashboard-dialog]");
const dashboardDialogTitle = document.querySelector("#dashboard-dialog-title");
const dashboardDialogMessage = document.querySelector("#dashboard-dialog-message");
const dashboardFeedback = document.querySelector("[data-dashboard-feedback]");
const searchFeedback = document.querySelector("[data-search-feedback]");
const mobileMenuButton = document.querySelector("[data-menu-button]");
const mobileSidebar = document.querySelector("[data-sidebar]");
const mobileBackdrop = document.querySelector("[data-sidebar-backdrop]");

// Reschedule dialog elements
const rescheduleDialog = document.querySelector("[data-reschedule-dialog]");
const rescheduleForm = document.querySelector("[data-reschedule-form]");
const rescheduleDateInput = document.querySelector("[data-reschedule-date]");
const rescheduleTimeInput = document.querySelector("[data-reschedule-time]");
const rescheduleReasonInput = document.querySelector("[data-reschedule-reason]");
const sessionDatetimeText = document.querySelector("[data-session-datetime-text]");

function updateMobileSidebarInert() {
  if (!mobileSidebar) return;

  const drawerClosed = window.innerWidth < 768 && !document.body.classList.contains("menu-open");
  mobileSidebar.inert = drawerClosed;
}

updateMobileSidebarInert();

if (mobileMenuButton) {
  mobileMenuButton.addEventListener("click", () => {
    updateMobileSidebarInert();

    if (document.body.classList.contains("menu-open")) {
      const firstLink = mobileSidebar && mobileSidebar.querySelector("[data-nav-link]");
      if (firstLink) firstLink.focus();
    } else {
      mobileMenuButton.focus();
    }
  });
}

if (mobileSidebar) {
  mobileSidebar.querySelectorAll("[data-nav-link]").forEach((link) => {
    link.addEventListener("click", () => {
      updateMobileSidebarInert();
      if (window.innerWidth < 768 && mobileMenuButton) mobileMenuButton.focus();
    });
  });
}

if (mobileBackdrop && mobileMenuButton) {
  mobileBackdrop.addEventListener("click", () => {
    updateMobileSidebarInert();
    mobileMenuButton.focus();
  });
}

window.addEventListener("resize", updateMobileSidebarInert);

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") {
    if (rescheduleDialog && rescheduleDialog.open) {
      rescheduleDialog.close();
      return;
    }
    if (dashboardDialog && dashboardDialog.open) {
      dashboardDialog.close();
      return;
    }
    if (document.body.classList.contains("menu-open") && mobileMenuButton) {
      mobileMenuButton.click();
    }
  }
});

function showDashboardDialog(title, message) {
  if (!dashboardDialog || !dashboardDialogTitle || !dashboardDialogMessage) {
    return;
  }

  dashboardDialogTitle.textContent = title;
  dashboardDialogMessage.textContent = message;

  if (typeof dashboardDialog.showModal === "function") {
    dashboardDialog.showModal();
  }
}

document.querySelectorAll("[data-demo-action]").forEach((button) => {
  button.addEventListener("click", () => {
    showDashboardDialog(
      button.dataset.dialogTitle || "Preview action",
      button.dataset.dialogMessage || "This is a frontend-only preview. No backend action was performed."
    );
  });
});

document.querySelectorAll("[data-close-dashboard-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    if (dashboardDialog) dashboardDialog.close();
  });
});

if (dashboardDialog) {
  dashboardDialog.addEventListener("click", (event) => {
    if (event.target === dashboardDialog) dashboardDialog.close();
  });
}

// Reschedule Dialog Close Buttons & Backdrop click
document.querySelectorAll("[data-close-reschedule-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    if (rescheduleDialog) rescheduleDialog.close();
  });
});

if (rescheduleDialog) {
  rescheduleDialog.addEventListener("click", (event) => {
    if (event.target === rescheduleDialog) rescheduleDialog.close();
  });
}

document.querySelectorAll("[data-role-switch]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-role-switch]").forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });

    const roleContext = document.querySelector("[data-role-context]");
    if (roleContext) {
      const role = button.dataset.roleSwitch;
      roleContext.textContent = `${role} preview selected. Dashboard information remains illustrative sample content.`;
    }

    const roleBadgeLabel = document.querySelector("[data-role-badge-label]");
    if (roleBadgeLabel) {
      roleBadgeLabel.textContent = `${button.dataset.roleSwitch} (KNUST)`;
    }
  });
});

document.querySelectorAll("[data-dismiss-mentor]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest(".mentor-card");
    const heading = card ? card.querySelector("h3") : null;
    const name = heading && heading.firstChild ? heading.firstChild.textContent.trim() : "This mentor";
    const remainingCards = Array.from(document.querySelectorAll(".mentor-card"))
      .filter((mentorCard) => mentorCard !== card && !mentorCard.hidden);

    if (card) card.remove();
    if (dashboardFeedback) {
      dashboardFeedback.textContent = `${name} was dismissed in this preview. This choice was not saved to an account.`;
    }

    const emptyMessage = document.querySelector("[data-no-mentors]");
    if (remainingCards.length > 0) {
      const nextDismissButton = remainingCards[0].querySelector("[data-dismiss-mentor]");
      if (nextDismissButton) nextDismissButton.focus();
    } else if (emptyMessage) {
      emptyMessage.hidden = false;
      emptyMessage.focus();
    }
  });
});

document.querySelectorAll("[data-ai-feedback]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-ai-feedback]").forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });

    if (dashboardFeedback) {
      dashboardFeedback.textContent = `Thank you. Your feedback is only shown in this preview and was not submitted.`;
    }
  });
});

document.querySelectorAll("[data-save-opportunity]").forEach((button) => {
  button.addEventListener("click", () => {
    const saved = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(saved));
    button.textContent = saved ? "Saved" : "Save";

    const opportunity = button.closest("[data-job-id]") || button.closest(".opportunity-card");
    const title = opportunity ? (opportunity.querySelector("h3") || {}).textContent || "Opportunity" : "Opportunity";
    button.setAttribute("aria-label", `${saved ? "Unsave" : "Save"} ${title}`);

    // Phase 2: sync save state to opportunities persistence key
    try {
      const jobCard = button.closest("[data-job-id]");
      if (jobCard && jobCard.dataset.jobId) {
        const jobId = jobCard.dataset.jobId;
        const raw = localStorage.getItem("alumnilink_opportunities_state");
        const state = raw ? JSON.parse(raw) : { saved: [], applied: [], dismissedRecommendations: [] };
        const savedArr = Array.isArray(state.saved) ? state.saved : [];
        const idx = savedArr.indexOf(jobId);
        if (saved && idx < 0) savedArr.push(jobId);
        if (!saved && idx >= 0) savedArr.splice(idx, 1);
        state.saved = savedArr;
        localStorage.setItem("alumnilink_opportunities_state", JSON.stringify(state));
      }
    } catch (e) {}

    if (dashboardFeedback) {
      dashboardFeedback.textContent = `${title.trim()} ${saved ? "saved to your browser" : "removed from saved"}.`;
    }
  });
});

const completionCard = document.querySelector(".completion-card");
const dismissCompletion = document.querySelector("[data-dismiss-completion]");

if (dismissCompletion) {
  dismissCompletion.addEventListener("click", () => {
    if (completionCard) completionCard.hidden = true;
    if (dashboardFeedback) dashboardFeedback.textContent = "The profile reminder was dismissed for this preview only.";
  });
}

// ------------------------------------------------------------------ //
// Topbar Search: In-page filter on input, Navigation to Explore on Enter
// ------------------------------------------------------------------ //
const dashboardSearch = document.querySelector("[data-dashboard-search]");
const searchableItems = Array.from(document.querySelectorAll("[data-searchable]"));

if (dashboardSearch) {
  dashboardSearch.addEventListener("input", () => {
    const query = dashboardSearch.value.trim().toLocaleLowerCase();
    let visibleMentors = 0;
    let visibleOpportunities = 0;

    searchableItems.forEach((item) => {
      if (!item.isConnected) return;

      const matches = !query || (item.dataset.searchText || item.textContent).toLocaleLowerCase().includes(query);
      item.hidden = !matches;

      if (matches && item.classList.contains("mentor-card")) visibleMentors += 1;
      if (matches && item.classList.contains("opportunity-card")) visibleOpportunities += 1;
    });

    const noMentors = document.querySelector("[data-no-mentors]");
    const noOpportunities = document.querySelector("[data-no-opportunities]");
    if (noMentors) noMentors.hidden = visibleMentors > 0;
    if (noOpportunities) noOpportunities.hidden = visibleOpportunities > 0;

    if (searchFeedback) {
      searchFeedback.textContent = query
        ? `Search results: ${visibleMentors} mentor suggestions and ${visibleOpportunities} opportunities.`
        : "";
    }
  });

  dashboardSearch.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      const query = dashboardSearch.value.trim();
      if (query) {
        window.location.href = `./explore.html?q=${encodeURIComponent(query)}`;
      } else {
        window.location.href = "./explore.html";
      }
    }
  });
}

// ------------------------------------------------------------------ //
// Join Call Action (Backend dependent - Video conferencing)
// ------------------------------------------------------------------ //
const joinCallBtn = document.querySelector('[data-action="join-call"]');
if (joinCallBtn) {
  joinCallBtn.addEventListener("click", () => {
    showDashboardDialog(
      "Live Video Call (Backend Required)",
      "Live video conferencing requires server-side WebRTC media signalling, authentication, and integration with Google Meet or an embedded video server. In this local frontend version, the room link is not live."
    );
  });
}

// ------------------------------------------------------------------ //
// Calendar Export: Downloadable .ics file generation
// ------------------------------------------------------------------ //
function pad(num) {
  return String(num).padStart(2, "0");
}

function formatIcsDateTime(date) {
  return (
    date.getUTCFullYear() +
    pad(date.getUTCMonth() + 1) +
    pad(date.getUTCDate()) +
    "T" +
    pad(date.getUTCHours()) +
    pad(date.getUTCMinutes()) +
    pad(date.getUTCSeconds()) +
    "Z"
  );
}

function generateSessionIcs() {
  let sessionState = null;
  try {
    const saved = localStorage.getItem("alumnilink_dashboard_session");
    if (saved) sessionState = JSON.parse(saved);
  } catch (e) {}

  let startDate;
  if (sessionState && sessionState.date && sessionState.time) {
    startDate = new Date(`${sessionState.date}T${sessionState.time}:00`);
    if (isNaN(startDate.getTime())) {
      startDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
      startDate.setHours(15, 30, 0, 0);
    }
  } else {
    startDate = new Date(Date.now() + 24 * 60 * 60 * 1000);
    startDate.setHours(15, 30, 0, 0);
  }

  const endDate = new Date(startDate.getTime() + 45 * 60 * 1000); // 45 mins
  const now = new Date();

  const icsContent = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//AlumniLink//Mentorship Session Calendar//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:mentorship-session-${Date.now()}@alumnilink.org`,
    `DTSTAMP:${formatIcsDateTime(now)}`,
    `DTSTART:${formatIcsDateTime(startDate)}`,
    `DTEND:${formatIcsDateTime(endDate)}`,
    "SUMMARY:Mentorship: Mock Interview & Portfolio Review with Amara Okafor",
    "DESCRIPTION:Mentorship session with Amara Okafor (Product Lead at Spotify).\\nFocus: Mock Interview and UX Portfolio Review.\\nPlatform: AlumniLink Virtual Room.",
    "LOCATION:Google Meet / AlumniLink Virtual Room",
    "STATUS:CONFIRMED",
    "END:VEVENT",
    "END:VCALENDAR"
  ].join("\r\n");

  const blob = new Blob([icsContent], { type: "text/calendar;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = "mentorship-session-amara-okafor.ics";
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);

  if (dashboardFeedback) {
    dashboardFeedback.textContent = "Calendar event (.ics) downloaded. You can import it into Google Calendar, Outlook, or Apple Calendar.";
  }
}

const addToCalendarBtn = document.querySelector('[data-action="add-to-calendar"]');
if (addToCalendarBtn) {
  addToCalendarBtn.addEventListener("click", () => {
    generateSessionIcs();
  });
}

// ------------------------------------------------------------------ //
// Reschedule Mentorship Session: Modal & Local State
// ------------------------------------------------------------------ //
function loadSessionState() {
  try {
    const saved = localStorage.getItem("alumnilink_dashboard_session");
    if (saved) {
      const parsed = JSON.parse(saved);
      if (parsed && parsed.label && sessionDatetimeText) {
        sessionDatetimeText.textContent = parsed.label;
      }
    }
  } catch (e) {}
}

loadSessionState();

const rescheduleBtn = document.querySelector('[data-action="reschedule-session"]');
if (rescheduleBtn) {
  rescheduleBtn.addEventListener("click", () => {
    if (!rescheduleDialog) return;

    // Set minimum date to tomorrow
    const tomorrow = new Date(Date.now() + 24 * 60 * 60 * 1000);
    const tomorrowStr = tomorrow.toISOString().split("T")[0];
    if (rescheduleDateInput) {
      rescheduleDateInput.min = tomorrowStr;
      if (!rescheduleDateInput.value) {
        rescheduleDateInput.value = tomorrowStr;
      }
    }

    if (typeof rescheduleDialog.showModal === "function") {
      rescheduleDialog.showModal();
    }
  });
}

if (rescheduleForm) {
  rescheduleForm.addEventListener("submit", (event) => {
    event.preventDefault();
    const dateVal = rescheduleDateInput ? rescheduleDateInput.value : "";
    const timeVal = rescheduleTimeInput ? rescheduleTimeInput.value : "";
    const reasonVal = rescheduleReasonInput ? rescheduleReasonInput.value.trim() : "";

    if (!dateVal || !timeVal) {
      alert("Please choose a valid date and time slot.");
      return;
    }

    const selectedDate = new Date(`${dateVal}T${timeVal}:00`);
    const dateFormatted = selectedDate.toLocaleDateString("en-GB", {
      weekday: "short",
      day: "numeric",
      month: "short"
    });
    const label = `${dateFormatted}, ${timeVal} BST`;

    if (sessionDatetimeText) {
      sessionDatetimeText.textContent = label;
    }

    try {
      localStorage.setItem(
        "alumnilink_dashboard_session",
        JSON.stringify({
          date: dateVal,
          time: timeVal,
          label: label,
          reason: reasonVal,
          updatedAt: new Date().toISOString()
        })
      );
    } catch (e) {}

    if (rescheduleDialog) rescheduleDialog.close();

    if (dashboardFeedback) {
      dashboardFeedback.textContent = `Session rescheduled to ${label} (saved in your browser). Amara Okafor has been updated in this preview.`;
    }
  });
}

// ------------------------------------------------------------------ //
// Event RSVP Toggling with Local State
// ------------------------------------------------------------------ //
const rsvpBtn = document.querySelector('[data-action="event-rsvp"]');
const eventAttendeesEl = document.querySelector("[data-event-attendees]");

function loadRsvpState() {
  try {
    const isRsvpd = localStorage.getItem("alumnilink_event_mixer_rsvp") === "true";
    if (rsvpBtn) {
      rsvpBtn.setAttribute("aria-pressed", String(isRsvpd));
      rsvpBtn.textContent = isRsvpd ? "Attending ✓" : "RSVP";
    }
    if (eventAttendeesEl) {
      eventAttendeesEl.textContent = isRsvpd ? "♧ 65 alumni attending (including you)" : "♧ 64 alumni attending";
    }
  } catch (e) {}
}

loadRsvpState();

if (rsvpBtn) {
  rsvpBtn.addEventListener("click", () => {
    const current = rsvpBtn.getAttribute("aria-pressed") === "true";
    const next = !current;

    rsvpBtn.setAttribute("aria-pressed", String(next));
    rsvpBtn.textContent = next ? "Attending ✓" : "RSVP";

    if (eventAttendeesEl) {
      eventAttendeesEl.textContent = next ? "♧ 65 alumni attending (including you)" : "♧ 64 alumni attending";
    }

    try {
      localStorage.setItem("alumnilink_event_mixer_rsvp", String(next));
    } catch (e) {}

    if (dashboardFeedback) {
      dashboardFeedback.textContent = next
        ? "You have RSVP'd to the London Chapter Mixer (saved locally). We look forward to seeing you!"
        : "Your RSVP for the London Chapter Mixer has been cancelled.";
    }
  });
}


// ------------------------------------------------------------------ //
// Phase 2: Cross-page State Consistency
// Reads persisted state from other pages and syncs the dashboard UI.
// ------------------------------------------------------------------ //
function syncDashboardFromPersistedState() {
  // Connections count
  try {
    var connRaw = localStorage.getItem("alumnilink_connections_state");
    if (connRaw) {
      var connState = JSON.parse(connRaw);
      if (connState && Array.isArray(connState.connections)) {
        var connsVal = document.querySelector("[data-stat-connections-value]");
        if (connsVal) connsVal.textContent = String(connState.connections.length);
      }
    }
  } catch (e) {}

  // Opportunities: restore save-button states for dashboard opportunity cards
  try {
    var oppRaw = localStorage.getItem("alumnilink_opportunities_state");
    if (oppRaw) {
      var oppState = JSON.parse(oppRaw);
      if (oppState && Array.isArray(oppState.saved)) {
        var savedSet = new Set(oppState.saved);
        document.querySelectorAll("[data-save-opportunity]").forEach(function(button) {
          var card = button.closest("[data-job-id]");
          if (!card) return;
          var jobId = card.dataset.jobId;
          if (!jobId) return;
          var isSaved = savedSet.has(jobId);
          button.setAttribute("aria-pressed", String(isSaved));
          button.textContent = isSaved ? "Saved" : "Save";
          var title = card.querySelector("h3");
          if (title) {
            button.setAttribute("aria-label", (isSaved ? "Unsave " : "Save ") + title.textContent.trim());
          }
        });
      }
    }
  } catch (e) {}

  // Notifications: sync unread badge from persisted notification state
  try {
    var notifRaw = localStorage.getItem("alumnilink_notifications_state");
    var sidebarBadge = document.querySelector('.nav-link[href="./notifications.html"] .nav-link__badge');
    if (notifRaw && sidebarBadge) {
      var notifState = JSON.parse(notifRaw);
      // We can't know total count from dashboard, but we can clear badge if readIds covers all
      // Conservative: only hide badge if explicitly set to 0 unread via dashboard
      // For now, leave badge management to the notifications page
    }
  } catch (e) {}
}

syncDashboardFromPersistedState();

// When dashboard save-opportunity buttons are clicked, also persist to opportunities state
document.querySelectorAll("[data-save-opportunity]").forEach(function(button) {
  button.addEventListener("change", function() {}, false); // no-op — handled below via patched click
});

// ------------------------------------------------------------------ //
// Dynamic dashboard stats integration ready
// ------------------------------------------------------------------ //
function renderDashboardStats(stats) {
  if (!stats) return;
  const connsVal = document.querySelector("[data-stat-connections-value]");
  const connsChange = document.querySelector("[data-stat-connections-change]");
  const viewsVal = document.querySelector("[data-stat-views-value]");
  const viewsChange = document.querySelector("[data-stat-views-change]");
  const mentorVal = document.querySelector("[data-stat-mentorship-value]");
  const mentorDetail = document.querySelector("[data-stat-mentorship-detail]");
  const oppVal = document.querySelector("[data-stat-opportunities-value]");
  const oppDetail = document.querySelector("[data-stat-opportunities-detail]");

  if (connsVal && typeof stats.connectionsCount === "number") connsVal.textContent = stats.connectionsCount;
  if (connsChange && stats.connectionsGrowth) connsChange.textContent = stats.connectionsGrowth;
  if (viewsVal && typeof stats.profileViewsCount === "number") viewsVal.textContent = stats.profileViewsCount;
  if (viewsChange && stats.profileViewsGrowth) viewsChange.textContent = stats.profileViewsGrowth;
  if (mentorVal && typeof stats.activeMentorshipsCount === "number") mentorVal.textContent = stats.activeMentorshipsCount;
  if (mentorDetail && stats.activeMentorshipsLabel) mentorDetail.textContent = stats.activeMentorshipsLabel;
  if (oppVal && typeof stats.newOpportunitiesCount === "number") oppVal.textContent = stats.newOpportunitiesCount;
  if (oppDetail && stats.opportunitiesDetail) oppDetail.textContent = stats.opportunitiesDetail;
}

if (window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.dashboard) {
  window.AlumniLink.services.dashboard.getOverview()
    .then(data => {
      renderDashboardStats(data);
      // In demo/local mode (no backend API configured), re-apply persisted browser-local state
      // so asynchronous sample data never overwrites user-updated local state.
      if (!(window.AlumniLinkConfig && window.AlumniLinkConfig.apiBaseUrl)) {
        syncDashboardFromPersistedState();
      }
    })
    .catch(err => console.warn("[AlumniLink Dashboard] Could not load dashboard stats:", err));
}
