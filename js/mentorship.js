"use strict";

// ------------------------------------------------------------------ //
// Phase 2: Mentorship localStorage Persistence
// Key: alumnilink_mentorship_state
// Stores: { requestedMentors: string[], requestedConnections: string[], dismissedSuggestions: string[] }
// ------------------------------------------------------------------ //
var MENTORSHIP_KEY = "alumnilink_mentorship_state";

var requestedMentors = new Set();
var requestedConnections = new Set();
var dismissedSuggestions = new Set();
var mentorApplication = null;

function getSuggestionId(card) {
  if (!card || !card.dataset) return "";
  return card.dataset.suggestionId || card.dataset.name || "";
}

function persistMentorshipState() {
  try {
    localStorage.setItem(MENTORSHIP_KEY, JSON.stringify({
      requestedMentors: Array.from(requestedMentors),
      requestedConnections: Array.from(requestedConnections),
      dismissedSuggestions: Array.from(dismissedSuggestions),
      mentorApplication: mentorApplication
    }));
  } catch (e) {}
}

function loadMentorshipState() {
  try {
    var raw = localStorage.getItem(MENTORSHIP_KEY);
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (saved && Array.isArray(saved.requestedMentors)) requestedMentors = new Set(saved.requestedMentors);
    if (saved && Array.isArray(saved.requestedConnections)) requestedConnections = new Set(saved.requestedConnections);
    if (saved && Array.isArray(saved.dismissedSuggestions)) dismissedSuggestions = new Set(saved.dismissedSuggestions);
    if (saved && saved.mentorApplication && typeof saved.mentorApplication === "object") {
      mentorApplication = saved.mentorApplication;
    }
  } catch (e) {}
}

// FIX: restoreMentorshipButtons is called after applyFilters() at the bottom of this file.
// Previously it was defined but never called — causing the persistence bug.
function restoreMentorshipButtons() {
  document.querySelectorAll("[data-mentor-card]").forEach(function(card) {
    var name = card.dataset.name;
    if (!name) return;
    var reqBtn = card.querySelector("[data-request-mentorship]");
    if (reqBtn && requestedMentors.has(name)) {
      reqBtn.setAttribute("aria-pressed", "true");
      reqBtn.textContent = "Requested ✓";
    }
  });
  document.querySelectorAll("[data-suggestion-card]").forEach(function(card) {
    var suggestionId = getSuggestionId(card);
    if (suggestionId && dismissedSuggestions.has(suggestionId)) {
      card.remove();
      return;
    }
    var name = card.dataset.name;
    if (!name) return;
    var connBtn = card.querySelector("[data-connect-suggestion]");
    if (connBtn && requestedConnections.has(name)) {
      connBtn.setAttribute("aria-pressed", "true");
      connBtn.textContent = "Requested ✓";
    }
  });
  if (suggestionEmpty && document.querySelectorAll("[data-suggestion-card]").length === 0) {
    suggestionEmpty.hidden = false;
  }
}

loadMentorshipState();
document.querySelectorAll("[data-suggestion-card]").forEach(function(card) {
  var suggestionId = getSuggestionId(card);
  if (suggestionId && dismissedSuggestions.has(suggestionId)) {
    card.remove();
  }
});

const mentorshipFeedback = document.querySelector("[data-mentorship-feedback]");
const filterForm = document.querySelector("[data-mentor-filter-form]");
const mentorSearch = document.querySelector("[data-mentor-search]");
const globalSearch = document.querySelector("[data-global-search]");
const mentorGrid = document.querySelector("[data-mentor-grid]");
const resultCount = document.querySelector("[data-result-count]");
const paginationSummary = document.querySelector("[data-pagination-summary]");
const appliedFilters = document.querySelector("[data-applied-filters]");
const mentorEmpty = document.querySelector("[data-mentor-empty]");
const domainButtons = Array.from(document.querySelectorAll("[data-domain]"));
const suggestionEmpty = document.querySelector("[data-suggestion-empty]");
const aiContent = Array.from(document.querySelectorAll("[data-ai-content]"));
const aiDisabledMessage = document.querySelector("[data-ai-disabled-message]");
const mentorshipDialog = document.querySelector("[data-mentorship-dialog]");
const mentorshipDialogTitle = document.querySelector("#mentorship-dialog-title");
const mentorshipDialogMessage = document.querySelector("[data-mentorship-dialog-message]");
const closeDialogButtons = document.querySelectorAll("[data-close-mentorship-dialog]");
const confirmRequestButton = document.querySelector("[data-confirm-mentorship]");
let mentorCards = Array.from(document.querySelectorAll("[data-mentor-card]"));
const mentorPagination = document.querySelector(".mentor-pagination");
const mobileMenuButton = document.querySelector("[data-menu-button]");
const mobileSidebar = document.querySelector("[data-sidebar]");
const mobileBackdrop = document.querySelector("[data-sidebar-backdrop]");
let selectedDomain = "all";
let dialogReturnFocus = null;
let pendingRequest = null;

function announce(message) {
  if (mentorshipFeedback) mentorshipFeedback.textContent = message;
}

function updateMobileSidebarInert() {
  if (!mobileSidebar) return;
  mobileSidebar.inert = window.innerWidth < 768 && !document.body.classList.contains("menu-open");
}

updateMobileSidebarInert();

if (mobileMenuButton && mobileSidebar) {
  mobileMenuButton.addEventListener("click", () => {
    updateMobileSidebarInert();
    if (document.body.classList.contains("menu-open")) {
      const firstLink = mobileSidebar.querySelector("[data-nav-link]");
      if (firstLink) firstLink.focus();
    } else {
      mobileMenuButton.focus();
    }
  });

  mobileSidebar.querySelectorAll("[data-nav-link]").forEach((link) => {
    link.addEventListener("click", () => {
      updateMobileSidebarInert();
      if (window.innerWidth < 768) mobileMenuButton.focus();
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
  if (event.key === "Escape" && document.body.classList.contains("menu-open") && mobileMenuButton) {
    mobileMenuButton.click();
  }
});

// ------------------------------------------------------------------ //
// Dialog — polished, mode-aware
// ------------------------------------------------------------------ //
function openDialog(title, richContent, options) {
  if (!mentorshipDialog || !mentorshipDialogTitle || !mentorshipDialogMessage) return;

  const settings = options || {};
  dialogReturnFocus = settings.trigger || document.activeElement;
  pendingRequest = settings.onConfirm || null;
  mentorshipDialogTitle.textContent = title;

  // Support rich HTML node or plain string
  mentorshipDialogMessage.innerHTML = "";
  if (richContent && typeof richContent === "object" && richContent.nodeType) {
    mentorshipDialogMessage.appendChild(richContent);
  } else {
    mentorshipDialogMessage.textContent = richContent || "";
  }

  if (confirmRequestButton) {
    confirmRequestButton.hidden = !pendingRequest;
    confirmRequestButton.textContent = settings.confirmText || "Mark request in preview";
  }

  // Record dialog mode for CSS
  mentorshipDialog.dataset.dialogMode = settings.mode || "default";

  if (typeof mentorshipDialog.showModal === "function") mentorshipDialog.showModal();
}

function closeDialog() {
  if (mentorshipDialog && mentorshipDialog.open) mentorshipDialog.close();
}

closeDialogButtons.forEach((button) => {
  button.addEventListener("click", closeDialog);
});

if (confirmRequestButton) {
  confirmRequestButton.addEventListener("click", () => {
    if (window.AlumniLink && window.AlumniLink.utils) {
      window.AlumniLink.utils.setButtonLoading(confirmRequestButton, true, "Saving…");
    }
    try {
      if (pendingRequest) pendingRequest();
    } finally {
      if (window.AlumniLink && window.AlumniLink.utils) {
        window.AlumniLink.utils.setButtonLoading(confirmRequestButton, false);
      }
      closeDialog();
    }
  });
}

// ------------------------------------------------------------------ //
// Dynamic Mentor Card Rendering (Backend Integration Ready)
// ------------------------------------------------------------------ //
function renderMentorCard(mentor) {
  const article = document.createElement("article");
  article.className = "card directory-mentor-card";
  article.setAttribute("data-mentor-card", "");
  article.dataset.name = mentor.name || "";
  article.dataset.programme = Array.isArray(mentor.programmes) ? mentor.programmes.join(" ") : (mentor.programmes || "");
  article.dataset.expertise = Array.isArray(mentor.expertise) ? mentor.expertise.join(" ") : (mentor.expertise || "");
  article.dataset.gradYear = String(mentor.cohort || mentor.gradYear || "2020");
  article.dataset.experience = String(mentor.experience || "").replace(/[^0-9]/g, "") || "5";
  article.dataset.location = mentor.location || "accra";
  article.dataset.available = String(Boolean(mentor.isAvailableSoon ?? mentor.available));
  article.dataset.rating = String(mentor.rating || "5.00");
  article.dataset.search = `${mentor.name || ""} ${mentor.role || ""} ${(mentor.tags || []).join(" ")}`;

  const escape = window.AlumniLink && window.AlumniLink.utils
    ? window.AlumniLink.utils.escapeHtml
    : (s) => String(s || "");

  const tagsHtml = (mentor.tags || [])
    .map(t => `<span>${escape(t)}</span>`)
    .join("");

  article.innerHTML = `
    <div class="mentor-portrait mentor-portrait--${escape(mentor.avatarTheme || 'one')}" role="img" aria-label="Profile initials for ${escape(mentor.name)}">${escape(mentor.initials || "AL")}</div>
    <div class="directory-mentor-card__body">
      <div class="mentor-card__topline">
        <div>
          <h3>${escape(mentor.name)} <span class="verified-mark" role="img" aria-label="Verified alumni">✓</span></h3>
          <p class="mentor-role">${escape(mentor.role)}</p>
          <p class="mentor-meta">${escape(mentor.meta || "")}</p>
        </div>
        <span class="mentor-experience">${escape(mentor.experience || "")}</span>
      </div>
      <p class="mentor-rating" aria-label="Rating ${escape(mentor.rating)} out of 5 from ${escape(mentor.reviews || 20)} reviews"><span aria-hidden="true">★</span> ${escape(mentor.rating)} <span>(${escape(mentor.reviews || 20)} reviews)</span></p>
      <p class="availability-banner ${!mentor.isAvailableSoon ? 'availability-banner--later' : ''}"><span aria-hidden="true">●</span><strong>Availability:</strong> ${escape(mentor.availability || "Open for requests")}</p>
      <p class="mentor-bio">"${escape(mentor.bio || "")}"</p>
      <div class="tag-list" aria-label="Mentorship topics">${tagsHtml}</div>
      <div class="directory-mentor-card__actions">
        <button class="button button--secondary" type="button" data-view-profile>View Profile</button>
        <button class="button button--request" type="button" data-request-mentorship>Request</button>
      </div>
    </div>
  `;
  return article;
}

function renderMentorCards(items) {
  if (!mentorGrid) return;
  mentorGrid.innerHTML = "";
  if (!items || items.length === 0) {
    if (mentorEmpty) mentorEmpty.hidden = false;
    return;
  }
  if (mentorEmpty) mentorEmpty.hidden = true;
  items.forEach(item => {
    const card = renderMentorCard(item);
    mentorGrid.appendChild(card);
  });
  mentorCards = Array.from(document.querySelectorAll("[data-mentor-card]"));
  applyFilters();
}

if (window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.mentorship) {
  if (window.AlumniLinkConfig && window.AlumniLinkConfig.apiBaseUrl) {
    window.AlumniLink.services.mentorship.getMentors()
      .then(data => {
        if (data && data.available && Array.isArray(data.available) && data.available.length > 0) {
          renderMentorCards(data.available);
        }
      })
      .catch(err => console.warn("[AlumniLink Mentorship] Could not load mentors:", err));
  }
}

if (mentorshipDialog) {
  mentorshipDialog.addEventListener("click", (event) => {
    if (event.target === mentorshipDialog) closeDialog();
  });

  mentorshipDialog.addEventListener("close", () => {
    if (dialogReturnFocus && typeof dialogReturnFocus.focus === "function") dialogReturnFocus.focus();
    dialogReturnFocus = null;
    pendingRequest = null;
  });
}

document.querySelectorAll("[data-preview-action]").forEach((button) => {
  button.addEventListener("click", () => {
    openDialog(
      button.dataset.dialogTitle || "Preview action",
      button.dataset.dialogMessage || "This frontend preview is not connected to an account or service.",
      { trigger: button }
    );
  });
});

function selectedFilters() {
  return Array.from(document.querySelectorAll("[data-mentor-filter]"));
}

function getFilterLabel(select) {
  const option = select.options[select.selectedIndex];
  return option ? option.textContent.trim() : "";
}

function renderAppliedFilters() {
  if (!appliedFilters) return;

  appliedFilters.replaceChildren();
  selectedFilters().forEach((select) => {
    if (select.value === "all") return;

    const chip = document.createElement("button");
    chip.className = "applied-filter-chip";
    chip.type = "button";
    chip.dataset.removeFilter = select.dataset.mentorFilter;
    chip.setAttribute("aria-label", `Remove ${getFilterLabel(select)} filter`);

    const label = document.createElement("span");
    label.textContent = getFilterLabel(select);
    const close = document.createElement("span");
    close.setAttribute("aria-hidden", "true");
    close.textContent = "×";
    chip.append(label, close);
    appliedFilters.append(chip);
  });

  if (selectedDomain !== "all") {
    const selectedButton = domainButtons.find((button) => button.dataset.domain === selectedDomain);
    if (selectedButton) {
      const chip = document.createElement("button");
      chip.className = "applied-filter-chip";
      chip.type = "button";
      chip.dataset.removeDomain = "true";
      chip.setAttribute("aria-label", `Remove ${selectedButton.querySelector(".domain-card__name").textContent.trim()} domain filter`);

      const label = document.createElement("span");
      label.textContent = selectedButton.querySelector(".domain-card__name").textContent.trim();
      const close = document.createElement("span");
      close.setAttribute("aria-hidden", "true");
      close.textContent = "×";
      chip.append(label, close);
      appliedFilters.append(chip);
    }
  }

  const hasFilters = appliedFilters.childElementCount > 0;
  const label = document.querySelector(".applied-filters__label");
  if (label) label.hidden = !hasFilters;
  if (!hasFilters) {
    const empty = document.createElement("span");
    empty.className = "applied-filters__label";
    empty.textContent = "None";
    appliedFilters.append(empty);
  }
}

function matchesGraduation(card, value) {
  if (value === "all") return true;
  const year = Number(card.dataset.gradYear);
  if (value === "2020-plus") return year >= 2020;
  if (value === "2015-2019") return year >= 2015 && year <= 2019;
  if (value === "before-2015") return year < 2015;
  return true;
}

function matchesExperience(card, value) {
  if (value === "all") return true;
  const years = Number(card.dataset.experience);
  if (value === "0-3") return years <= 3;
  if (value === "4-7") return years >= 4 && years <= 7;
  if (value === "8-plus") return years >= 8;
  return true;
}

function mentorMatches(card, filters, query) {
  const searchText = `${card.dataset.search || ""} ${card.textContent}`.toLocaleLowerCase();
  if (query && !searchText.includes(query)) return false;
  if (filters.programme !== "all" && !card.dataset.programme.split(" ").includes(filters.programme)) return false;
  if (filters.expertise !== "all" && !card.dataset.expertise.split(" ").includes(filters.expertise)) return false;
  if (!matchesGraduation(card, filters.graduation)) return false;
  if (!matchesExperience(card, filters.experience)) return false;
  if (filters.location !== "all" && card.dataset.location !== filters.location) return false;
  if (filters.availability === "week" && card.dataset.available !== "true") return false;
  if (selectedDomain !== "all" && !card.dataset.expertise.split(" ").includes(selectedDomain)) return false;
  return true;
}

function sortMentors() {
  if (!mentorGrid) return;
  const sortBy = document.querySelector("[data-sort-mentors]");
  const mode = sortBy ? sortBy.value : "rating";
  const cards = Array.from(mentorGrid.querySelectorAll("[data-mentor-card]"));

  cards.sort((first, second) => {
    if (mode === "experience") return Number(second.dataset.experience) - Number(first.dataset.experience);
    if (mode === "name") return first.dataset.name.localeCompare(second.dataset.name);
    return Number(second.dataset.rating) - Number(first.dataset.rating);
  });

  cards.forEach((card) => mentorGrid.append(card));
}

function applyFilters() {
  if (!mentorGrid) return;

  const filters = {};
  selectedFilters().forEach((select) => {
    filters[select.dataset.mentorFilter] = select.value;
  });
  const query = mentorSearch ? mentorSearch.value.trim().toLocaleLowerCase() : "";
  let visible = 0;

  mentorCards.forEach((card) => {
    const matches = mentorMatches(card, filters, query);
    card.hidden = !matches;
    if (matches) visible += 1;
  });

  sortMentors();
  renderAppliedFilters();

  if (resultCount) resultCount.textContent = `Showing ${visible} illustrative mentor${visible === 1 ? "" : "s"}`;
  if (paginationSummary) paginationSummary.textContent = `Showing ${visible} illustrative mentor profile${visible === 1 ? "" : "s"}`;
  if (mentorEmpty) mentorEmpty.hidden = visible > 0;
  if (mentorPagination) mentorPagination.hidden = visible === 0;
}

if (filterForm) {
  filterForm.addEventListener("submit", (event) => {
    event.preventDefault();
    applyFilters();
    announce("Mentor preview results updated.");
  });

  filterForm.addEventListener("change", (event) => {
    if (!event.target.matches("[data-mentor-filter]")) return;
    applyFilters();
    announce(`${resultCount ? resultCount.textContent : "Mentor results"} updated for the selected filters.`);
  });
  filterForm.addEventListener("reset", () => {
    window.setTimeout(() => {
      selectedDomain = "all";
      domainButtons.forEach((button) => {
        const selected = button.dataset.domain === "all";
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      if (mentorSearch) mentorSearch.value = "";
      if (globalSearch) globalSearch.value = "";
      applyFilters();
      announce("All mentor filters were reset.");
    }, 0);
  });
}

if (mentorSearch) {
  mentorSearch.addEventListener("input", () => {
    if (globalSearch) globalSearch.value = mentorSearch.value;
    applyFilters();
  });
}

if (globalSearch) {
  globalSearch.addEventListener("input", () => {
    if (mentorSearch) mentorSearch.value = globalSearch.value;
    applyFilters();
  });
}

const appliedFilterContainer = document.querySelector("[data-applied-filters]");
if (appliedFilterContainer) {
  appliedFilterContainer.addEventListener("click", (event) => {
    const removeButton = event.target.closest("[data-remove-filter]");
    if (removeButton) {
      const select = document.querySelector(`[data-mentor-filter="${removeButton.dataset.removeFilter}"]`);
      if (select) select.value = "all";
      applyFilters();
      announce(`${removeButton.getAttribute("aria-label").replace("Remove ", "").replace(" filter", "")} filter removed.`);
      return;
    }

    if (event.target.closest("[data-remove-domain]")) {
      selectedDomain = "all";
      domainButtons.forEach((button) => {
        const selected = button.dataset.domain === "all";
        button.classList.toggle("is-selected", selected);
        button.setAttribute("aria-pressed", String(selected));
      });
      applyFilters();
      announce("Domain filter removed.");
    }
  });
}

domainButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const domain = button.dataset.domain;
    selectedDomain = domain === selectedDomain || domain === "all" ? "all" : domain;
    domainButtons.forEach((item) => {
      const selected = selectedDomain === "all"
        ? item.dataset.domain === "all"
        : item.dataset.domain === selectedDomain;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    applyFilters();
    announce(selectedDomain === "all" ? "Showing mentors across all domains." : `Showing sample mentors in ${button.querySelector(".domain-card__name").textContent.trim()}.`);
  });
});

const extraDomains = document.querySelector("[data-extra-domains]");
const toggleDomains = document.querySelector("[data-toggle-domains]");
if (extraDomains && toggleDomains) {
  toggleDomains.addEventListener("click", () => {
    const expanded = !extraDomains.hidden;
    extraDomains.hidden = expanded;
    toggleDomains.setAttribute("aria-expanded", String(!expanded));
    toggleDomains.firstChild.textContent = expanded ? "View all domains " : "Show fewer domains ";
  });
}

const viewAllMatches = document.querySelector("[data-view-all-matches]");
const availableHeading = document.querySelector("#available-title");
if (viewAllMatches && availableHeading) {
  viewAllMatches.addEventListener("click", () => {
    const behavior = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth";
    availableHeading.scrollIntoView({ behavior, block: "start" });
    availableHeading.focus({ preventScroll: true });
  });
}

document.querySelectorAll("[data-sort-mentors]").forEach((select) => {
  select.addEventListener("change", () => {
    sortMentors();
    announce(`Mentors sorted by ${select.options[select.selectedIndex].textContent.trim().toLocaleLowerCase()}.`);
  });
});

document.querySelectorAll("[data-view-mode]").forEach((button) => {
  button.addEventListener("click", () => {
    const listMode = button.dataset.viewMode === "list";
    if (mentorGrid) mentorGrid.classList.toggle("is-list", listMode);

    document.querySelectorAll("[data-view-mode]").forEach((item) => {
      const selected = item === button;
      item.classList.toggle("is-selected", selected);
      item.setAttribute("aria-pressed", String(selected));
    });
    announce(`${listMode ? "List" : "Grid"} view selected.`);
  });
});

// ------------------------------------------------------------------ //
// Mentor data lookup (by name) for profile display
// ------------------------------------------------------------------ //
function getMentorDataFromCard(card) {
  if (!card) return null;
  const nameEl = card.querySelector("h3");
  const roleEl = card.querySelector(".mentor-role");
  const metaEl = card.querySelector(".mentor-meta");
  const bioEl = card.querySelector(".mentor-bio");
  const ratingEl = card.querySelector(".mentor-rating");
  const availEl = card.querySelector(".availability-banner");
  const tagsEl = card.querySelector(".tag-list");
  const portraitEl = card.querySelector(".mentor-portrait");

  const tags = tagsEl ? Array.from(tagsEl.querySelectorAll("span")).map(s => s.textContent.trim()) : [];
  const name = card.dataset.name || (nameEl ? nameEl.textContent.replace(/✓/g, "").trim() : "");
  const initials = name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
  const portraitClass = portraitEl ? (Array.from(portraitEl.classList).find(c => c.startsWith("mentor-portrait--")) || "mentor-portrait--one") : "mentor-portrait--one";

  return {
    name,
    initials,
    portraitClass,
    role: roleEl ? roleEl.textContent.trim() : "",
    meta: metaEl ? metaEl.textContent.trim() : "",
    bio: bioEl ? bioEl.textContent.replace(/^["\u201C]|["\u201D]$/g, "").trim() : "",
    rating: ratingEl ? ratingEl.textContent.trim() : "",
    availability: availEl ? availEl.textContent.trim() : "",
    availabilityClass: availEl ? (availEl.classList.contains("availability-banner--later") ? "availability-banner--later" : "") : "",
    tags,
    experience: card.dataset.experience ? card.dataset.experience + " yrs exp" : "",
    location: card.dataset.location || "",
    gradYear: card.dataset.gradYear || "",
    programme: card.dataset.programme ? card.dataset.programme.replace(/-/g, " ") : "",
  };
}

// ------------------------------------------------------------------ //
// View Profile — polished mentor profile panel
// ------------------------------------------------------------------ //
function buildProfileContent(data, requestBtn) {
  const escape = window.AlumniLink && window.AlumniLink.utils
    ? window.AlumniLink.utils.escapeHtml
    : (s) => String(s || "");

  const root = document.createElement("div");
  root.className = "mentor-profile-panel";

  // Header: avatar + name + role
  const header = document.createElement("div");
  header.className = "mpp__header";
  header.innerHTML = `
    <div class="mentor-portrait ${escape(data.portraitClass)} mpp__avatar" role="img" aria-label="Profile initials for ${escape(data.name)}">${escape(data.initials)}</div>
    <div class="mpp__header-text">
      <h3 class="mpp__name">${escape(data.name)} <span class="verified-mark" role="img" aria-label="Verified alumni">✓</span></h3>
      ${data.role ? `<p class="mpp__role">${escape(data.role)}</p>` : ""}
      ${data.meta ? `<p class="mpp__meta">${escape(data.meta)}</p>` : ""}
    </div>
  `;
  root.appendChild(header);

  // Stats row
  const stats = document.createElement("div");
  stats.className = "mpp__stats";
  if (data.rating) {
    const ratingSpan = document.createElement("span");
    ratingSpan.className = "mpp__stat";
    ratingSpan.innerHTML = `<span aria-hidden="true" class="mpp__stat-icon mpp__stat-icon--star">★</span> ${escape(data.rating)}`;
    stats.appendChild(ratingSpan);
  }
  if (data.experience) {
    const expSpan = document.createElement("span");
    expSpan.className = "mpp__stat";
    expSpan.innerHTML = `<span aria-hidden="true" class="mpp__stat-icon">⏱</span> ${escape(data.experience)}`;
    stats.appendChild(expSpan);
  }
  if (data.location) {
    const locSpan = document.createElement("span");
    locSpan.className = "mpp__stat";
    locSpan.innerHTML = `<span aria-hidden="true" class="mpp__stat-icon">📍</span> ${escape(data.location.charAt(0).toUpperCase() + data.location.slice(1))}`;
    stats.appendChild(locSpan);
  }
  if (stats.childElementCount > 0) root.appendChild(stats);

  // Availability
  if (data.availability) {
    const avail = document.createElement("p");
    avail.className = `availability-banner ${data.availabilityClass} mpp__availability`;
    avail.innerHTML = `<span aria-hidden="true">●</span> ${escape(data.availability)}`;
    root.appendChild(avail);
  }

  // Bio
  if (data.bio) {
    const bioSection = document.createElement("div");
    bioSection.className = "mpp__section";
    bioSection.innerHTML = `<h4 class="mpp__section-title">About</h4><p class="mpp__bio">"${escape(data.bio)}"</p>`;
    root.appendChild(bioSection);
  }

  // Expertise tags
  if (data.tags && data.tags.length > 0) {
    const tagsSection = document.createElement("div");
    tagsSection.className = "mpp__section";
    const tagsHtml = data.tags.map(t => `<span>${escape(t)}</span>`).join("");
    tagsSection.innerHTML = `<h4 class="mpp__section-title">Areas of Mentorship</h4><div class="tag-list mpp__tags">${tagsHtml}</div>`;
    root.appendChild(tagsSection);
  }

  // Education / programme
  if (data.programme || data.gradYear) {
    const eduSection = document.createElement("div");
    eduSection.className = "mpp__section";
    const parts = [];
    if (data.programme) parts.push(data.programme.replace(/\b\w/g, l => l.toUpperCase()));
    if (data.gradYear) parts.push(`Class of ${escape(data.gradYear)}`);
    eduSection.innerHTML = `<h4 class="mpp__section-title">Education</h4><p class="mpp__detail">${parts.join(" · ")}</p>`;
    root.appendChild(eduSection);
  }

  // Preview notice
  const notice = document.createElement("p");
  notice.className = "mpp__notice";
  notice.innerHTML = `<strong>Preview only.</strong> This is illustrative sample data. This profile is not connected to a live account and no information has been verified beyond the alumni network badge.`;
  root.appendChild(notice);

  // Action button (request from profile)
  const actions = document.createElement("div");
  actions.className = "mpp__actions";
  actions.appendChild(requestBtn);
  root.appendChild(actions);

  return root;
}

// Delegate view-profile clicks using event delegation (works for dynamically rendered cards too)
document.addEventListener("click", (event) => {
  const viewBtn = event.target.closest("[data-view-profile]");
  if (!viewBtn) return;

  const card = viewBtn.closest("[data-mentor-card]");
  if (!card) return;

  const data = getMentorDataFromCard(card);
  if (!data) return;

  // Build a request button for the profile panel that shares the same persistence logic
  const reqBtn = document.createElement("button");
  const alreadyRequested = requestedMentors.has(data.name);
  reqBtn.type = "button";
  reqBtn.className = "button button--request mpp__request-btn";
  reqBtn.setAttribute("aria-pressed", String(alreadyRequested));
  reqBtn.textContent = alreadyRequested ? "Requested ✓" : `Request mentorship from ${data.name}`;

  reqBtn.addEventListener("click", () => {
    const isRequested = reqBtn.getAttribute("aria-pressed") === "true";
    if (isRequested) {
      // Toggle off
      requestedMentors.delete(data.name);
      persistMentorshipState();
      reqBtn.setAttribute("aria-pressed", "false");
      reqBtn.textContent = `Request mentorship from ${data.name}`;
      // Update the card button too
      const cardReqBtn = card.querySelector("[data-request-mentorship]");
      if (cardReqBtn) {
        cardReqBtn.setAttribute("aria-pressed", "false");
        cardReqBtn.textContent = "Request";
      }
      announce(`${data.name}: preview request removed.`);
      closeDialog();
    } else {
      // Open confirmation dialog
      closeDialog();
      openMentorshipRequestDialog(card, data.name, card.querySelector("[data-request-mentorship]"), reqBtn);
    }
  });

  const profileContent = buildProfileContent(data, reqBtn);

  openDialog(
    `${data.name} — Mentor Profile`,
    profileContent,
    { trigger: viewBtn, mode: "profile" }
  );
});

// ------------------------------------------------------------------ //
// Polished mentorship request dialog builder
// ------------------------------------------------------------------ //
function buildRequestDialogContent(data) {
  const escape = window.AlumniLink && window.AlumniLink.utils
    ? window.AlumniLink.utils.escapeHtml
    : (s) => String(s || "");

  const root = document.createElement("div");
  root.className = "mentor-request-panel";

  // Mentor summary
  const summary = document.createElement("div");
  summary.className = "mrp__mentor-summary";
  summary.innerHTML = `
    <div class="mentor-portrait ${escape(data.portraitClass)} mrp__avatar" role="img" aria-label="Profile initials for ${escape(data.name)}">${escape(data.initials)}</div>
    <div class="mrp__mentor-info">
      <strong class="mrp__mentor-name">${escape(data.name)}</strong>
      <span class="mrp__mentor-role">${escape(data.role)}</span>
      ${data.tags && data.tags.length > 0 ? `<span class="mrp__mentor-topics">${data.tags.slice(0, 3).map(t => `<span>${escape(t)}</span>`).join("")}</span>` : ""}
    </div>
  `;
  root.appendChild(summary);

  // Explanation
  const info = document.createElement("div");
  info.className = "mrp__info";
  info.innerHTML = `
    <p class="mrp__info-lead">You're about to send a mentorship request to <strong>${escape(data.name)}</strong>.</p>
    <div class="mrp__preview-notice">
      <span class="mrp__preview-badge" aria-hidden="true">⚠ Preview</span>
      <div>
        <p>This is a <strong>browser-only preview</strong>. Marking this request will update the button state locally in your browser session.</p>
        <p>No message is sent to ${escape(data.name)}, and no request is submitted to any server. Backend integration will enable real requests in a future release.</p>
      </div>
    </div>
  `;
  root.appendChild(info);

  return root;
}

function openMentorshipRequestDialog(card, name, cardReqBtn, profileReqBtn) {
  const data = getMentorDataFromCard(card);

  const richContent = buildRequestDialogContent(data || { name, initials: name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase(), portraitClass: "mentor-portrait--one", role: "", tags: [] });

  openDialog(
    `Request mentorship`,
    richContent,
    {
      trigger: cardReqBtn || document.activeElement,
      mode: "request",
      confirmText: "Mark request in preview",
      onConfirm: () => {
        markRequest(cardReqBtn, name, "mentorship", profileReqBtn);
      }
    }
  );
}

function showRequestConfirmation(name) {
  announce(`Request noted for ${name}. This is a preview only — nothing was sent.`);
}

function isBackendConfigured() {
  if (window.AlumniLink && typeof window.AlumniLink.isBackendConfigured === "function") {
    return window.AlumniLink.isBackendConfigured();
  }
  return Boolean(window.AlumniLinkConfig && typeof window.AlumniLinkConfig.apiBaseUrl === "string" && window.AlumniLinkConfig.apiBaseUrl.trim());
}

const inFlightMentorshipRequests = new Set();

async function markRequest(button, name, kind, profileReqBtn) {
  if (!button) return;
  var requested = button.getAttribute("aria-pressed") !== "true";

  if (requested && isBackendConfigured() && window.AlumniLink?.services?.mentorship) {
    const lockKey = kind + ":" + name;
    if (inFlightMentorshipRequests.has(lockKey)) return;
    const utils = window.AlumniLink && window.AlumniLink.utils;
    inFlightMentorshipRequests.add(lockKey);
    if (utils) utils.setButtonLoading(button, true, "Sending...");
    try {
      await window.AlumniLink.services.mentorship.submitMentorshipRequest({ mentorName: name, type: kind });
      button.setAttribute("aria-pressed", "true");
      button.textContent = "Requested ✓";
      if (kind === "mentorship") requestedMentors.add(name);
      else if (kind === "connection") requestedConnections.add(name);
      if (profileReqBtn) {
        profileReqBtn.setAttribute("aria-pressed", "true");
        profileReqBtn.textContent = "Requested ✓";
      }
      announce(`${name}: ${kind} request submitted.`);
    } catch (err) {
      announce((err && err.message) || `Failed to submit ${kind} request for ${name}. Please check your connection.`);
    } finally {
      inFlightMentorshipRequests.delete(lockKey);
      if (utils) utils.setButtonLoading(button, false);
      button.textContent = button.getAttribute("aria-pressed") === "true"
        ? "Requested ✓"
        : (kind === "connection" ? "Connect" : "Request");
    }
    return;
  }

  button.setAttribute("aria-pressed", String(requested));
  button.textContent = requested ? "Requested ✓" : (kind === "connection" ? "Connect" : "Request");
  // Phase 2: persist request state
  if (kind === "mentorship") {
    if (requested) requestedMentors.add(name); else requestedMentors.delete(name);
  } else if (kind === "connection") {
    if (requested) requestedConnections.add(name); else requestedConnections.delete(name);
  }
  if (profileReqBtn) {
    profileReqBtn.setAttribute("aria-pressed", String(requested));
    profileReqBtn.textContent = requested ? "Requested ✓" : `Request mentorship from ${name}`;
  }
  persistMentorshipState();
  announce(`${name}: ${requested ? "request noted in this preview only; nothing was sent or saved." : "preview request removed."}`);
}

// Delegate request-mentorship clicks using event delegation
document.addEventListener("click", (event) => {
  const reqBtn = event.target.closest("[data-request-mentorship]");
  // Skip if inside the mentorship-dialog already handled inline
  if (!reqBtn) return;

  const card = reqBtn.closest("[data-mentor-card]");
  if (!card) return;

  const name = card.dataset.name;
  const alreadyRequested = reqBtn.getAttribute("aria-pressed") === "true";

  if (alreadyRequested) {
    markRequest(reqBtn, name, "mentorship");
    return;
  }

  openMentorshipRequestDialog(card, name, reqBtn, null);
});

document.querySelectorAll("[data-connect-suggestion]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest("[data-suggestion-card]");
    if (!card) return;
    const alreadyRequested = button.getAttribute("aria-pressed") === "true";
    if (alreadyRequested) {
      markRequest(button, card.dataset.name, "connection");
      return;
    }

    openDialog(
      `Connect with ${card.dataset.name}?`,
      "This is an illustrative suggestion. A connection request will only be marked in this preview; nothing will be sent or saved.",
      {
        trigger: button,
        confirmText: "Mark connection in preview",
        onConfirm: () => markRequest(button, card.dataset.name, "connection")
      }
    );
  });
});

document.querySelectorAll("[data-dismiss-suggestion]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest("[data-suggestion-card]");
    if (!card) return;
    const name = card.dataset.name;
    const suggestionId = getSuggestionId(card);
    if (suggestionId) {
      dismissedSuggestions.add(suggestionId);
      persistMentorshipState();
    }
    const remaining = Array.from(document.querySelectorAll("[data-suggestion-card]"))
      .filter((item) => item !== card && !item.hidden);
    card.remove();

    if (remaining.length === 0 && suggestionEmpty) {
      suggestionEmpty.hidden = false;
      suggestionEmpty.focus();
    } else if (remaining.length > 0) {
      const nextDismiss = remaining[0].querySelector("[data-dismiss-suggestion]");
      if (nextDismiss) nextDismiss.focus();
    }
    announce(`${name} was dismissed and saved locally in this browser preview.`);
  });
});

const toggleAiSuggestions = document.querySelector("[data-toggle-ai-suggestions]");
if (toggleAiSuggestions && aiContent.length && aiDisabledMessage) {
  toggleAiSuggestions.addEventListener("click", () => {
    const enabled = toggleAiSuggestions.getAttribute("aria-pressed") !== "true";
    toggleAiSuggestions.setAttribute("aria-pressed", String(enabled));
    toggleAiSuggestions.setAttribute("aria-label", `AI suggestions are ${enabled ? "on" : "off"}`);
    toggleAiSuggestions.textContent = enabled ? "Turn off AI suggestions" : "Turn on AI suggestions";
    aiContent.forEach((element) => {
      element.hidden = !enabled;
    });
    aiDisabledMessage.hidden = enabled;
    announce(`AI suggestions turned ${enabled ? "on" : "off"} in this preview.`);
  });
}

document.querySelectorAll("[data-report-suggestion]").forEach((button) => {
  button.addEventListener("click", () => {
    const card = button.closest("[data-suggestion-card]");
    if (!card) return;
    openDialog(
      `Report ${card.dataset.name}'s suggestion?`,
      "A report can only be marked in this preview. It will not be sent to a service or saved.",
      {
        trigger: card.querySelector("[data-dismiss-suggestion]") || button,
        confirmText: "Mark as reported in preview",
        onConfirm: () => {
          button.disabled = true;
          button.textContent = "Reported (preview)";
          announce(`${card.dataset.name}'s suggestion was marked as reported in this preview only.`);
        }
      }
    );
  });
});

document.querySelectorAll("[data-ai-feedback]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-ai-feedback]").forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    announce(`Thank you. Your feedback is only shown in this preview and was not submitted.`);
  });
});

applyFilters();

// ------------------------------------------------------------------ //
// FIX: Restore persisted button states AFTER the DOM is fully rendered.
// This was the root cause of the persistence bug — restoreMentorshipButtons()
// was defined but never called, so button state was never restored on page load.
// ------------------------------------------------------------------ //
restoreMentorshipButtons();

// URL search query and action param support (Phase 1)
try {
  const urlParams = new URLSearchParams(window.location.search);
  const qParam = urlParams.get('q');
  const actionParam = urlParams.get('action');
  if (qParam && mentorSearch) {
    mentorSearch.value = qParam;
    if (globalSearch) globalSearch.value = qParam;
    applyFilters();
  }
  if (actionParam === 'request') {
    setTimeout(function() {
      const firstReqBtn = document.querySelector('[data-request-mentorship]');
      if (firstReqBtn) {
        firstReqBtn.focus();
        firstReqBtn.scrollIntoView({ behavior: 'smooth', block: 'center' });
      }
    }, 200);
  }
} catch (e) {}

// ------------------------------------------------------------------ //
// Phase 3 Task 1: Become a Mentor Application Modal & API Integration
// ------------------------------------------------------------------ //
const mentorApplyDialog = document.querySelector("[data-mentor-apply-dialog]");
const mentorApplyForm = document.querySelector("[data-mentor-apply-form]");
const mentorApplyError = document.querySelector("[data-mentor-apply-error]");
const mentorApplyStatus = document.querySelector("[data-mentor-apply-status]");
const openMentorApplyBtn = document.querySelector("[data-open-mentor-apply]");
const submitMentorApplyBtn = document.querySelector("[data-submit-mentor-apply]");
let mentorApplyTrigger = null;

function syncMentorApplyButton() {
  if (!openMentorApplyBtn) return;
  if (mentorApplication && mentorApplication.submitted) {
    openMentorApplyBtn.textContent = "Application Submitted";
    openMentorApplyBtn.disabled = true;
  }
}

function clearMentorApplyFeedback() {
  if (mentorApplyError) {
    mentorApplyError.hidden = true;
    mentorApplyError.textContent = "";
  }
  if (mentorApplyStatus) {
    mentorApplyStatus.hidden = true;
    mentorApplyStatus.textContent = "";
  }
  if (mentorApplyForm) {
    mentorApplyForm.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
  }
}

function validateMentorApplication(form) {
  const fullNameEl = form.elements.fullName;
  const roleOrgEl = form.elements.roleOrg;
  const cohortEl = form.elements.cohort;
  const domainEl = form.elements.domain;
  const availabilityEl = form.elements.availability;
  const bioEl = form.elements.bio;

  const fullName = fullNameEl.value.trim();
  const roleOrg = roleOrgEl.value.trim();
  const cohortNum = Number(cohortEl.value);
  const domain = domainEl.value.trim();
  const availability = availabilityEl.value.trim();
  const bio = bioEl.value.trim();

  const errors = [];
  let firstInvalid = null;
  function fail(el, msg) {
    el.setAttribute("aria-invalid", "true");
    if (!firstInvalid) firstInvalid = el;
    errors.push(msg);
  }

  if (fullName.length < 2) fail(fullNameEl, "Please enter your full name (at least 2 characters).");
  if (roleOrg.length < 3) fail(roleOrgEl, "Please enter your current role and organisation.");
  if (!Number.isInteger(cohortNum) || cohortNum < 1950 || cohortNum > 2030) {
    fail(cohortEl, "Please enter a valid graduation year between 1950 and 2030.");
  }
  if (!domain) fail(domainEl, "Please select a primary mentorship domain.");
  if (availability.length < 3) fail(availabilityEl, "Please specify your monthly availability.");
  if (bio.length < 20) fail(bioEl, "Please provide a mentorship bio of at least 20 characters.");

  return {
    valid: errors.length === 0,
    errors,
    firstInvalid,
    payload: { fullName, roleOrg, cohort: cohortNum, domain, availability, bio }
  };
}

if (openMentorApplyBtn && mentorApplyDialog) {
  syncMentorApplyButton();
  openMentorApplyBtn.addEventListener("click", () => {
    mentorApplyTrigger = openMentorApplyBtn;
    clearMentorApplyFeedback();
    if (typeof mentorApplyDialog.showModal === "function") {
      mentorApplyDialog.showModal();
      const firstInput = mentorApplyForm && mentorApplyForm.elements.fullName;
      if (firstInput) firstInput.focus();
    }
  });
}

document.querySelectorAll("[data-close-mentor-apply]").forEach((btn) => {
  btn.addEventListener("click", () => {
    if (mentorApplyDialog && mentorApplyDialog.open) mentorApplyDialog.close();
  });
});

if (mentorApplyDialog) {
  mentorApplyDialog.addEventListener("click", (event) => {
    if (event.target === mentorApplyDialog) mentorApplyDialog.close();
  });
  mentorApplyDialog.addEventListener("close", () => {
    if (mentorApplyTrigger && typeof mentorApplyTrigger.focus === "function") mentorApplyTrigger.focus();
    mentorApplyTrigger = null;
  });
}

if (mentorApplyForm) {
  mentorApplyForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    clearMentorApplyFeedback();

    const check = validateMentorApplication(mentorApplyForm);
    if (!check.valid) {
      if (mentorApplyError) {
        mentorApplyError.textContent = check.errors[0];
        mentorApplyError.hidden = false;
      }
      if (check.firstInvalid) check.firstInvalid.focus();
      announce(check.errors[0]);
      return;
    }

    const service = window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.mentorship;
    if (!service || typeof service.applyAsMentor !== "function") {
      if (mentorApplyError) {
        mentorApplyError.textContent = "Mentorship service is unavailable. Application was not submitted.";
        mentorApplyError.hidden = false;
      }
      return;
    }

    const utils = window.AlumniLink && window.AlumniLink.utils;
    if (utils && submitMentorApplyBtn) utils.setButtonLoading(submitMentorApplyBtn, true, "Submitting...");
    try {
      const response = await service.applyAsMentor(check.payload);
      mentorApplication = {
        submitted: true,
        submittedAt: new Date().toISOString(),
        domain: check.payload.domain,
        status: (response && response.status) || "submitted"
      };
      persistMentorshipState();
      syncMentorApplyButton();
      if (mentorApplyStatus) {
        mentorApplyStatus.textContent = (response && response.message) || "Your mentor application has been submitted.";
        mentorApplyStatus.hidden = false;
      }
      announce("Your mentor application has been submitted.");
    } catch (err) {
      const msg = (err && err.message) || "Failed to submit mentor application. Please try again when the backend is available.";
      if (mentorApplyError) {
        mentorApplyError.textContent = msg;
        mentorApplyError.hidden = false;
      }
      announce(msg);
    } finally {
      if (utils && submitMentorApplyBtn) utils.setButtonLoading(submitMentorApplyBtn, false);
    }
  });
}
