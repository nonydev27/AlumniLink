"use strict";

/* ==========================================================
   explore.js — Explore Directory page interactions
   AlumniLink · Vanilla JS · Local frontend preview only
   ========================================================== */

// ------------------------------------------------------------------ //
// Element references
// ------------------------------------------------------------------ //
const directorySearch   = document.querySelector("[data-directory-search]");
const topbarSearch      = document.querySelector("[data-topbar-search]");
const searchSubmitBtn   = document.querySelector("[data-search-submit]");
let alumniCards         = Array.from(document.querySelectorAll("[data-alumni-card]"));
const exploreGrid       = document.querySelector("[data-explore-grid]");
const emptyState        = document.querySelector("[data-explore-empty]");
const resultsInfoEls    = document.querySelectorAll("[data-results-info], [data-matched-count]");
const matchedCountEls   = document.querySelectorAll("[data-matched-count]");
const filterSelects     = document.querySelectorAll("[data-filter]");
const quickFilterBtns   = document.querySelectorAll("[data-quick-filter]");
const resetBtns         = document.querySelectorAll("[data-reset-filters]");
const filterCountEl     = document.querySelector("[data-filter-count]");
const viewBtns          = document.querySelectorAll("[data-view]");
const saveSearchBtn     = document.querySelector("[data-action='save-search']");
const toggleFiltersBtn  = document.querySelector("[data-toggle-filters]");
const filterPanel       = document.getElementById("explore-filters-panel");
const pageButtons       = document.querySelectorAll("[data-page]");

// Dialog
const exploreDialog     = document.getElementById("explore-action-dialog");
const dialogTitle       = document.querySelector("[data-dialog-title]");
const dialogBody        = document.querySelector("[data-dialog-body]");
const dialogConfirm     = document.querySelector("[data-dialog-confirm]");
const dialogCloseEls    = document.querySelectorAll("[data-close-explore-dialog]");

// Toast
let toastEl = null;

// ------------------------------------------------------------------ //
// State
// ------------------------------------------------------------------ //
let state = {
  searchQuery:    "",
  industry:       document.getElementById("filter-industry")  ? document.getElementById("filter-industry").value  : "",
  cohort:         document.getElementById("filter-cohort")    ? document.getElementById("filter-cohort").value    : "",
  mentorship:     document.getElementById("filter-mentorship")? document.getElementById("filter-mentorship").value: "",
  chapter:        document.getElementById("filter-chapter")   ? document.getElementById("filter-chapter").value   : "",
  activeQuick:    new Set(
    Array.from(quickFilterBtns)
      .filter(b => b.getAttribute("aria-pressed") === "true")
      .map(b => b.dataset.quickFilter)
  ),
};

// ------------------------------------------------------------------ //
// Toast helper
// ------------------------------------------------------------------ //
function showToast(message) {
  if (!toastEl) {
    toastEl = document.createElement("div");
    toastEl.className = "explore-toast";
    toastEl.setAttribute("role", "status");
    toastEl.setAttribute("aria-live", "polite");
    document.body.appendChild(toastEl);
  }
  toastEl.textContent = message;
  toastEl.classList.add("visible");
  clearTimeout(toastEl._timer);
  toastEl._timer = setTimeout(() => toastEl.classList.remove("visible"), 2800);
}

// ------------------------------------------------------------------ //
// Dialog helpers
// ------------------------------------------------------------------ //
function openActionDialog(title, bodyText, confirmLabel) {
  if (!exploreDialog) return;
  if (dialogTitle)   dialogTitle.textContent   = title;
  if (dialogBody)    dialogBody.textContent     = bodyText;
  if (dialogConfirm) dialogConfirm.textContent  = confirmLabel || "Confirm (Preview)";
  exploreDialog.showModal();
}

dialogCloseEls.forEach(btn => {
  btn.addEventListener("click", () => {
    if (exploreDialog) exploreDialog.close();
  });
});

if (exploreDialog) {
  exploreDialog.addEventListener("click", e => {
    if (e.target === exploreDialog) exploreDialog.close();
  });
}

if (dialogConfirm) {
  dialogConfirm.addEventListener("click", () => {
    if (exploreDialog) exploreDialog.close();
    showToast("Action saved — preview only. No request was sent to a server.");
  });
}

// ------------------------------------------------------------------ //
// Card action buttons
// ------------------------------------------------------------------ //
const ACTION_CONFIG = {
  "request-mentorship": (name) => ({
    title:   `Request Mentorship — ${name}`,
    body:    `This will send a mentorship request to ${name}. In this local preview, the request is illustrated only. No message will be delivered.`,
    confirm: "Send Request (Preview)",
  }),
  "coffee-chat": (name) => ({
    title:   `Book a Coffee Chat — ${name}`,
    body:    `You are booking a 30-minute coffee chat with ${name}. In this local preview, no booking confirmation will be sent.`,
    confirm: "Book Chat (Preview)",
  }),
  "book-review": (name) => ({
    title:   `Book Portfolio Review — ${name}`,
    body:    `You are requesting a portfolio review session with ${name}. This action is for illustration; no request is sent to a server.`,
    confirm: "Book Review (Preview)",
  }),
  "send-note": (name) => ({
    title:   `Send Note — ${name}`,
    body:    `You are sending a brief introductory note to ${name}. In this preview only the dialog is shown; no message is delivered.`,
    confirm: "Send Note (Preview)",
  }),
  "message": (name) => ({
    title:   `Message ${name}`,
    body:    `Opening a message thread with ${name}. For full messaging, visit the Messages page. No message is sent in this preview.`,
    confirm: "Open Messages (Preview)",
  }),
  "view-profile": (name) => ({
    title:   `View Profile — ${name}`,
    body:    `A dedicated profile page for ${name} would open here. This is an illustrative preview — no real profile page exists for this sample alumni.`,
    confirm: "OK",
  }),
  "connect": (name) => ({
    title:   `Connect with ${name}`,
    body:    `Sending a connection request to ${name}. In this local preview, the action is recorded only on this page and nothing is sent to a server.`,
    confirm: "Connect (Preview)",
  }),
  "save-search": () => ({
    title:   "Save Search & Alert",
    body:    "This search would be saved and you would receive email alerts when new alumni match your current filters. This is a frontend preview — no alert is set up.",
    confirm: "Save Alert (Preview)",
  }),
  "request-lookup": () => ({
    title:   "Request Directory Lookup",
    body:    "Submit a request to the institutional directory team to verify a specific graduate or department peer. No request is sent in this preview.",
    confirm: "Submit Request (Preview)",
  }),
  "contact-coordinator": () => ({
    title:   "Contact Chapter Coordinator",
    body:    "This would open a contact form to reach your campus chapter alumni coordinator. This is a frontend preview — no message will be sent.",
    confirm: "Send Message (Preview)",
  }),
};

document.addEventListener("click", e => {
  const btn = e.target.closest("[data-action]");
  if (!btn) return;

  const action = btn.dataset.action;
  const name   = btn.dataset.alumni || "";
  const config = ACTION_CONFIG[action];

  if (!config) return;
  const { title, body, confirm } = config(name);
  openActionDialog(title, body, confirm);
});

// ------------------------------------------------------------------ //
// Filtering logic
// ------------------------------------------------------------------ //
function normalise(str) {
  return (str || "").toLowerCase().trim();
}

function cardMatchesQuickFilters(card) {
  if (state.activeQuick.size === 0) return true;

  const industry   = normalise(card.dataset.industry   || "");
  const mentorship = normalise(card.dataset.mentorship  || "");
  const cohort     = parseInt(card.dataset.cohort || "0", 10);

  for (const qf of state.activeQuick) {
    if (qf === "tech-engineering"  && !industry.includes("tech")) return false;
    if (qf === "open-mentorship"   && mentorship !== "open")      return false;
    if (qf === "class-2015-2020"   && !(cohort >= 2015 && cohort <= 2020)) return false;
    if (qf === "class-2021-2024"   && !(cohort >= 2021 && cohort <= 2024)) return false;
    if (qf === "hiring-now")       { /* data attribute not set for all; allow through */ }
    if (qf === "sf-ny") {
      const loc = normalise(card.dataset.location || "");
      if (!loc.includes("san francisco") && !loc.includes("new york")) return false;
    }
  }
  return true;
}

function cardMatchesDropdowns(card) {
  if (state.industry && state.industry !== "" && card.dataset.industry !== state.industry) return false;
  if (state.mentorship && state.mentorship !== "" && card.dataset.mentorship !== state.mentorship) return false;

  if (state.cohort && state.cohort !== "") {
    const year = parseInt(card.dataset.cohort || "0", 10);
    if (state.cohort === "young-alumni"  && !(year >= 2018 && year <= 2024)) return false;
    if (state.cohort === "2015-2017"     && !(year >= 2015 && year <= 2017)) return false;
    if (state.cohort === "2010-2014"     && !(year >= 2010 && year <= 2014)) return false;
    if (state.cohort === "2000-2009"     && !(year >= 2000 && year <= 2009)) return false;
    if (state.cohort === "pre-2000"      && year >= 2000)                    return false;
  }

  if (state.chapter && state.chapter !== "") {
    if (card.dataset.chapter !== state.chapter) return false;
  }

  return true;
}

function cardMatchesSearch(card) {
  if (!state.searchQuery) return true;
  const haystack = [
    card.dataset.name,
    card.dataset.role,
    card.dataset.company,
    card.dataset.skills,
    card.dataset.location,
    card.dataset.industry,
  ].map(normalise).join(" ");

  return haystack.includes(state.searchQuery);
}

function applyFilters() {
  let visible = 0;

  alumniCards.forEach(card => {
    const show =
      cardMatchesSearch(card) &&
      cardMatchesDropdowns(card) &&
      cardMatchesQuickFilters(card);

    card.hidden = !show;
    if (show) visible++;
  });

  // Update counts
  matchedCountEls.forEach(el => {
    el.textContent = visible.toLocaleString();
  });

  // Empty state
  if (emptyState) emptyState.hidden = visible > 0;
  if (exploreGrid) exploreGrid.setAttribute("aria-label", `Alumni directory, ${visible} result${visible !== 1 ? "s" : ""}`);

  // Active filter count badge
  updateFilterCountBadge();
}

function updateFilterCountBadge() {
  if (!filterCountEl) return;
  let count = 0;
  if (state.industry)   count++;
  if (state.cohort)     count++;
  if (state.mentorship) count++;
  if (state.chapter)    count++;
  count += state.activeQuick.size;
  filterCountEl.textContent = count;
  filterCountEl.setAttribute("aria-label", `${count} filter${count !== 1 ? "s" : ""} active`);
}

// ------------------------------------------------------------------ //
// Search input
// ------------------------------------------------------------------ //
const debouncedSearch = window.AlumniLink && window.AlumniLink.utils
  ? window.AlumniLink.utils.debounce((val) => {
      state.searchQuery = normalise(val);
      applyFilters();
    }, 250)
  : (val) => {
      state.searchQuery = normalise(val);
      applyFilters();
    };

function handleSearchInput(value) {
  debouncedSearch(value);
}

// ------------------------------------------------------------------ //
// Dynamic Card Rendering (Backend Integration Ready)
// ------------------------------------------------------------------ //
function renderAlumniCard(item) {
  const article = document.createElement("article");
  article.className = "explore-card card";
  article.setAttribute("data-alumni-card", "");
  article.dataset.name = item.name || "";
  article.dataset.role = item.role || "";
  article.dataset.company = item.company || "";
  article.dataset.cohort = String(item.cohort || "");
  article.dataset.industry = item.industry || "";
  article.dataset.skills = Array.isArray(item.skills) ? item.skills.join(",") : (item.skills || "");
  article.dataset.location = item.location || "";
  article.dataset.mentorship = item.mentorship || "open";
  article.dataset.chapter = item.chapter || "";

  const escape = window.AlumniLink && window.AlumniLink.utils
    ? window.AlumniLink.utils.escapeHtml
    : (s) => String(s || "");

  const skillsHtml = (Array.isArray(item.skills) ? item.skills : (item.skills || "").split(","))
    .filter(Boolean)
    .map(s => `<span class="explore-skill-tag">${escape(s.trim())}</span>`)
    .join("");

  article.innerHTML = `
    <div class="explore-card__header">
      <div class="explore-card__badges">
        ${item.isVerified ? `<span class="explore-verified-badge"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 12l2 2 4-4m6 2a9 9 0 1 1-18 0 9 9 0 0 1 18 0z"></path></svg>VERIFIED ALUM</span>` : ""}
        ${item.roleLabel ? `<span class="explore-role-label explore-role-label--${escape(item.roleLabelType || 'hiring')}">${escape(item.roleLabel)}</span>` : ""}
      </div>
      <span class="explore-cohort-label">Class of '${String(item.cohort || "").slice(-2)}</span>
    </div>
    <div class="explore-card__profile">
      <span class="explore-avatar explore-avatar--${escape(item.avatarTheme || 'blue')}" aria-hidden="true">${escape(item.initials || "AL")}</span>
      <div class="explore-card__identity">
        <h3 class="explore-card__name">${escape(item.name)}</h3>
        <p class="explore-card__title">${escape(item.role)}</p>
        <p class="explore-card__company">${escape(item.company)}</p>
      </div>
      <span class="explore-online-dot ${item.onlineStatus === 'away' ? 'explore-online-dot--yellow' : ''}" aria-label="${escape(item.onlineStatus || 'Online')}" title="${escape(item.onlineStatus || 'Online')}"></span>
    </div>
    <blockquote class="explore-card__quote">"${escape(item.quote || "")}"</blockquote>
    <p class="explore-card__location">
      <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21c-4-4.5-6-8-6-11a6 6 0 1 1 12 0c0 3-2 6.5-6 11z"></path><circle cx="12" cy="10" r="2"></circle></svg>
      ${escape(item.location)}
    </p>
    <div class="explore-card__skills" aria-label="Skills">
      ${skillsHtml}
    </div>
    <div class="explore-card__actions">
      <button class="button button--coral explore-primary-btn" type="button" data-action="request-mentorship" data-alumni="${escape(item.name)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 21s-7-4.2-7-10a4 4 0 0 1 7-2.7A4 4 0 0 1 19 11c0 5.8-7 10-7 10Z"></path></svg>
        Request Mentorship
      </button>
      <button class="icon-button explore-icon-action" type="button" aria-label="Message ${escape(item.name)}" data-action="message" data-alumni="${escape(item.name)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21 15a3 3 0 0 1-3 3H8l-5 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3Z"></path></svg>
      </button>
      <button class="icon-button explore-icon-action" type="button" aria-label="View ${escape(item.name)} profile" data-action="view-profile" data-alumni="${escape(item.name)}">
        <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M18 13v6a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h6"></path><polyline points="15,3 21,3 21,9"></polyline><line x1="10" y1="14" x2="21" y2="3"></line></svg>
      </button>
    </div>
  `;
  return article;
}

function renderAlumniCards(items) {
  if (!exploreGrid) return;
  exploreGrid.innerHTML = "";
  if (!items || items.length === 0) {
    if (emptyState) emptyState.hidden = false;
    matchedCountEls.forEach(el => el.textContent = "0");
    return;
  }
  if (emptyState) emptyState.hidden = true;
  items.forEach(item => {
    const card = renderAlumniCard(item);
    exploreGrid.appendChild(card);
  });
  alumniCards = Array.from(document.querySelectorAll("[data-alumni-card]"));
  applyFilters();
}

// Service initialization hook
if (window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.directory) {
  // If API configured, load dynamic records from service
  if (window.AlumniLinkConfig && window.AlumniLinkConfig.apiBaseUrl) {
    window.AlumniLink.services.directory.getDirectory()
      .then(data => {
        if (Array.isArray(data) && data.length > 0) {
          renderAlumniCards(data);
        }
      })
      .catch(err => {
        console.warn("[AlumniLink Explore] Could not load directory:", err);
      });
  }
}

if (directorySearch) {
  directorySearch.addEventListener("input", () => handleSearchInput(directorySearch.value));
  directorySearch.addEventListener("keydown", e => {
    if (e.key === "Escape") {
      directorySearch.value = "";
      handleSearchInput("");
    }
  });
}

if (topbarSearch) {
  topbarSearch.addEventListener("input", () => {
    // Mirror to main search if topbar is used
    if (directorySearch) {
      directorySearch.value = topbarSearch.value;
    }
    handleSearchInput(topbarSearch.value);
  });
}

if (searchSubmitBtn) {
  searchSubmitBtn.addEventListener("click", () => {
    if (directorySearch) handleSearchInput(directorySearch.value);
  });
}

// ------------------------------------------------------------------ //
// Dropdown filters
// ------------------------------------------------------------------ //
filterSelects.forEach(select => {
  select.addEventListener("change", () => {
    const filter = select.dataset.filter;
    if (filter === "industry")    state.industry   = select.value;
    if (filter === "cohort")      state.cohort     = select.value;
    if (filter === "mentorship")  state.mentorship = select.value;
    if (filter === "chapter")     state.chapter    = select.value;
    applyFilters();
  });
});

// ------------------------------------------------------------------ //
// Quick filter chips
// ------------------------------------------------------------------ //
quickFilterBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    const qf      = btn.dataset.quickFilter;
    const pressed = btn.getAttribute("aria-pressed") === "true";
    if (pressed) {
      btn.setAttribute("aria-pressed", "false");
      btn.classList.remove("active");
      state.activeQuick.delete(qf);
    } else {
      btn.setAttribute("aria-pressed", "true");
      btn.classList.add("active");
      state.activeQuick.add(qf);
    }
    applyFilters();
  });
});

// ------------------------------------------------------------------ //
// Reset all filters
// ------------------------------------------------------------------ //
function resetAllFilters() {
  // Clear search
  state.searchQuery = "";
  if (directorySearch) directorySearch.value = "";
  if (topbarSearch)    topbarSearch.value    = "";

  // Clear selects
  filterSelects.forEach(select => {
    select.selectedIndex = 0;
  });
  state.industry   = "";
  state.cohort     = "";
  state.mentorship = "";
  state.chapter    = "";

  // Clear quick chips
  quickFilterBtns.forEach(btn => {
    btn.setAttribute("aria-pressed", "false");
    btn.classList.remove("active");
  });
  state.activeQuick.clear();

  applyFilters();
  showToast("All filters cleared");
}

resetBtns.forEach(btn => btn.addEventListener("click", resetAllFilters));

// ------------------------------------------------------------------ //
// View toggle (grid / list)
// ------------------------------------------------------------------ //
viewBtns.forEach(btn => {
  btn.addEventListener("click", () => {
    viewBtns.forEach(b => {
      b.setAttribute("aria-pressed", "false");
      b.classList.remove("active");
    });
    btn.setAttribute("aria-pressed", "true");
    btn.classList.add("active");

    if (exploreGrid) {
      exploreGrid.setAttribute("data-view", btn.dataset.view);
    }
  });
});

// ------------------------------------------------------------------ //
// Pagination (illustrative — resets to show all sample cards)
// ------------------------------------------------------------------ //
pageButtons.forEach(btn => {
  btn.addEventListener("click", () => {
    const page = btn.dataset.page;
    if (page === "prev" || page === "next") {
      openActionDialog(
        "Pagination",
        `Navigating to ${page === "next" ? "the next" : "the previous"} page of results. In this local preview, only the first 6 sample alumni profiles are shown. Full pagination requires backend integration.`,
        "OK"
      );
      return;
    }

    // Highlight selected page button
    pageButtons.forEach(b => {
      b.classList.remove("explore-page-btn--active");
      b.removeAttribute("aria-current");
    });
    btn.classList.add("explore-page-btn--active");
    btn.setAttribute("aria-current", "page");

    if (page !== "1") {
      openActionDialog(
        `Page ${page}`,
        `You selected page ${page}. In this local preview, only the first 6 sample profiles are displayed. Navigating between pages requires backend integration.`,
        "OK"
      );
    }
  });
});

// ------------------------------------------------------------------ //
// Save search / alert (topbar action)
// ------------------------------------------------------------------ //
if (saveSearchBtn) {
  saveSearchBtn.addEventListener("click", () => {
    openActionDialog(
      "Save Search & Alert",
      ACTION_CONFIG["save-search"]().body,
      "Save Alert (Preview)"
    );
  });
}

// ------------------------------------------------------------------ //
// Keyboard shortcut: Escape to clear search while focused
// ------------------------------------------------------------------ //
document.addEventListener("keydown", e => {
  if (e.key === "/" && document.activeElement.tagName !== "INPUT" && document.activeElement.tagName !== "TEXTAREA") {
    e.preventDefault();
    if (directorySearch) directorySearch.focus();
  }
});

// ------------------------------------------------------------------ //
// Initialise
// ------------------------------------------------------------------ //
applyFilters();


// URL search query param support (Phase 1)
try {
  const urlParams = new URLSearchParams(window.location.search);
  const qParam = urlParams.get('q');
  if (qParam && directorySearch) {
    directorySearch.value = qParam;
    if (topbarSearch) topbarSearch.value = qParam;
    handleSearchInput(qParam);
  }
} catch (e) {}
