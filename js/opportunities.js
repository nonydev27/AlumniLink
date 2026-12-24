(() => {
"use strict";

const sampleOpportunities = [
  {
    id: "role-1",
    title: "Frontend Engineer",
    company: "Zeepay Global Ghana",
    initials: "ZP",
    salary: 2200,
    salaryLabel: "$2,200",
    location: "Cantonments, Accra · Hybrid",
    schedule: "full-time",
    scheduleLabel: "Full-time",
    sector: "technology",
    arrangement: "hybrid",
    experience: "1–2 yrs exp",
    postedDays: 2,
    applicants: 42,
    deadlineDays: 9,
    endorsed: true,
    referral: "Alumni referral: Akosua Agyeman ’18",
    description: "Build accessible web features for a growing payments platform. The illustrative role focuses on frontend architecture, design systems and collaboration with product teams.",
    tags: ["Full-time", "Hybrid", "1–2 yrs exp"]
  },
  {
    id: "role-2",
    title: "Junior Machine Learning Engineer",
    company: "Google Research",
    initials: "GR",
    salary: 3800,
    salaryLabel: "$3,800",
    location: "Airport City, Accra · On-site",
    schedule: "graduate",
    scheduleLabel: "Graduate trainee",
    sector: "technology",
    arrangement: "onsite",
    experience: "Entry level",
    postedDays: 1,
    applicants: 19,
    deadlineDays: 18,
    endorsed: true,
    referral: "Alumni referral: Kofi Boateng ’20",
    description: "Support applied machine-learning research with data preparation, evaluation and reproducible experiments. The example is not a current Google vacancy.",
    tags: ["Graduate trainee", "On-site", "Entry level"]
  },
  {
    id: "role-3",
    title: "Cloud & DevOps Associate",
    company: "Paystack Finance",
    initials: "PS",
    salary: 2500,
    salaryLabel: "$2,500",
    location: "Accra / Lagos · Remote",
    schedule: "full-time",
    scheduleLabel: "Full-time",
    sector: "technology",
    arrangement: "remote",
    experience: "1–3 yrs exp",
    postedDays: 3,
    applicants: 24,
    deadlineDays: 16,
    endorsed: true,
    referral: "Alumni referral: Kwame Mensah ’19",
    description: "Help maintain cloud infrastructure and delivery pipelines for financial products. This sample role is remote-friendly and does not represent an active opening.",
    tags: ["Full-time", "Remote", "1–3 yrs exp"]
  },
  {
    id: "role-4",
    title: "Data Analyst",
    company: "Stanbic Bank Ghana",
    initials: "SB",
    salary: 3600,
    salaryLabel: "$3,600",
    location: "Stanbic Heights, Accra · Hybrid",
    schedule: "full-time",
    scheduleLabel: "Full-time",
    sector: "finance",
    arrangement: "hybrid",
    experience: "Entry level",
    postedDays: 3,
    applicants: 94,
    deadlineDays: 12,
    endorsed: true,
    referral: "Alumni hiring network · Finance",
    description: "Turn business questions into clear analysis and accessible reporting. The sample listing highlights data skills and cross-team communication.",
    tags: ["Full-time", "Hybrid", "Entry level"]
  },
  {
    id: "role-5",
    title: "UI/UX Product Designer",
    company: "mPharma Health",
    initials: "MP",
    salary: 2200,
    salaryLabel: "$2,200",
    location: "Accra · Hybrid",
    schedule: "full-time",
    scheduleLabel: "Full-time",
    sector: "technology",
    arrangement: "hybrid",
    experience: "2–4 yrs exp",
    postedDays: 4,
    applicants: 31,
    deadlineDays: 3,
    endorsed: true,
    referral: "Alumni referral: Ama Owusu ’17",
    description: "Improve digital health experiences through research, prototyping and close collaboration with engineering and clinical teams. Sample deadline only.",
    tags: ["Full-time", "Hybrid", "2–4 yrs exp"]
  },
  {
    id: "role-6",
    title: "Quantitative Research Intern",
    company: "Databank Group",
    initials: "DB",
    salary: 1800,
    salaryLabel: "$1,800",
    location: "Ridge, Accra · On-site",
    schedule: "internship",
    scheduleLabel: "Internship",
    sector: "finance",
    arrangement: "onsite",
    experience: "Student",
    postedDays: 5,
    applicants: 38,
    deadlineDays: 21,
    endorsed: true,
    referral: "Alumni referral: Rohan Mehta ’16",
    description: "Contribute to market research and quantitative analysis as part of a supervised internship. This example does not accept applications.",
    tags: ["Internship", "On-site", "Undergraduate"]
  },
  {
    id: "role-7",
    title: "Cloud Security Engineer",
    company: "Microsoft Africa Development Center",
    initials: "MS",
    salary: 4200,
    salaryLabel: "$4,200",
    location: "Nairobi / West Africa · Remote",
    schedule: "full-time",
    scheduleLabel: "Full-time",
    sector: "technology",
    arrangement: "remote",
    experience: "1–3 yrs exp",
    postedDays: 1,
    applicants: 16,
    deadlineDays: 27,
    endorsed: true,
    referral: "Alumni referral: Emmanuel Osei ’18",
    description: "Help strengthen cloud security controls and incident response practices across distributed services. This role is illustrative and not live.",
    tags: ["Full-time", "Remote", "1–3 yrs exp"]
  },
  {
    id: "role-8",
    title: "Graduate Engineering Associate",
    company: "KNUST Alumni Hiring Network",
    initials: "KN",
    salary: 3200,
    salaryLabel: "$3,200",
    location: "Kumasi · On-site",
    schedule: "graduate",
    scheduleLabel: "Graduate trainee",
    sector: "civil",
    arrangement: "onsite",
    experience: "Graduate",
    postedDays: 6,
    applicants: 27,
    deadlineDays: 14,
    endorsed: true,
    referral: "Alumni-endorsed sample listing",
    description: "A sample early-career placement supporting infrastructure and engineering delivery with experienced alumni.",
    tags: ["Graduate trainee", "On-site", "Graduate"]
  },
  {
    id: "role-9",
    title: "Software Engineer Intern",
    company: "Figma",
    initials: "FG",
    salary: 1900,
    salaryLabel: "$1,900",
    location: "Remote · Africa",
    schedule: "internship",
    scheduleLabel: "Internship",
    sector: "technology",
    arrangement: "remote",
    experience: "Student",
    postedDays: 2,
    applicants: 56,
    deadlineDays: 4,
    endorsed: false,
    referral: "Shared by the AlumniLink sample board",
    description: "Practice building and testing product features with a distributed engineering team. This sample role is not associated with a real hiring process.",
    tags: ["Internship", "Remote", "Student"]
  },
  {
    id: "role-10",
    title: "Health Data Research Fellow",
    company: "KNUST Health Research Centre",
    initials: "HR",
    salary: 2500,
    salaryLabel: "$2,500",
    location: "Kumasi · Hybrid",
    schedule: "scholarship",
    scheduleLabel: "Scholarship / research",
    sector: "biotech",
    arrangement: "hybrid",
    experience: "Research",
    postedDays: 7,
    applicants: 12,
    deadlineDays: 31,
    endorsed: false,
    referral: "Shared by the AlumniLink sample board",
    description: "Support a sample health-data research project with analysis, documentation and collaboration with researchers.",
    tags: ["Research", "Hybrid", "Graduate"]
  },
  {
    id: "role-11",
    title: "FinTech Project Consultant",
    company: "Accra Innovation Partners",
    initials: "AI",
    salary: 5200,
    salaryLabel: "$5,200",
    location: "Accra · Remote",
    schedule: "project",
    scheduleLabel: "Project / contract",
    sector: "finance",
    arrangement: "remote",
    experience: "3+ yrs exp",
    postedDays: 2,
    applicants: 8,
    deadlineDays: 8,
    endorsed: true,
    referral: "Alumni referral: Nana Ama Serwah ’17",
    description: "Advise a sample early-stage team on payments operations and financial technology delivery. Compensation and scope are illustrative.",
    tags: ["Contract", "Remote", "3+ yrs exp"]
  },
  {
    id: "role-12",
    title: "Data Engineer",
    company: "Google Ghana",
    initials: "GG",
    salary: 4500,
    salaryLabel: "$4,500",
    location: "Accra · Hybrid",
    schedule: "full-time",
    scheduleLabel: "Full-time",
    sector: "technology",
    arrangement: "hybrid",
    experience: "2–4 yrs exp",
    postedDays: 8,
    applicants: 62,
    deadlineDays: 19,
    endorsed: true,
    referral: "Alumni referral: Kofi Boateng ’20",
    description: "Develop reliable data workflows for product and research teams. This example is illustrative and does not represent a Google opening.",
    tags: ["Full-time", "Hybrid", "2–4 yrs exp"]
  }
];

const recommendationDetails = [
  {
    jobId: "role-1",
    match: "98% illustrative match",
    reason: "Suggested because your sample profile lists product engineering and interest in accessible software."
  },
  {
    jobId: "role-3",
    match: "95% illustrative match",
    reason: "Suggested because your sample profile mentions cloud systems and your preferences include remote work."
  },
  {
    jobId: "role-7",
    match: "91% illustrative match",
    reason: "Suggested because your sample coursework includes systems engineering and this role mentions cloud security."
  }
];

const sidebar = document.querySelector("[data-sidebar]");
const menuButton = document.querySelector("[data-menu-button]");
const backdrop = document.querySelector("[data-sidebar-backdrop]");
const globalSearch = document.querySelector("[data-global-search]");
const pageSearch = document.querySelector("[data-opportunity-search]");
const searchForm = document.querySelector("[data-opportunity-search-form]");
const filterForm = document.querySelector("[data-filter-form]");
const minimumSalary = document.querySelector("[data-minimum-salary]");
const maximumSalary = document.querySelector("[data-maximum-salary]");
const salaryError = document.querySelector("[data-salary-error]");
const resultsGrid = document.querySelector("[data-opportunity-grid]");
const resultsTemplate = document.querySelector("[data-opportunity-card-template]");
const recommendationGrid = document.querySelector("[data-recommendation-grid]");
const recommendationTemplate = document.querySelector("[data-recommendation-template]");
const detailsDialog = document.querySelector("[data-opportunity-dialog]");
const postDialog = document.querySelector("[data-post-dialog]");
const guidelinesDialog = document.querySelector("[data-guidelines-dialog]");
const previewDialog = document.querySelector("[data-preview-dialog]");
const statusMessage = document.querySelector("[data-opportunities-status]");

const state = {
  activeTab: "all",
  quickFilter: "all",
  query: "",
  sort: "recent",
  page: 1,
  pageSize: 6,
  filters: null,
  saved: new Set(["role-3", "role-5", "role-8"]),
  applied: new Set(["role-1"]),
  dismissedRecommendations: new Set(),
  recommendationEnabled: true,
  currentJobId: null
};

function setStatus(message) {
  if (statusMessage) statusMessage.textContent = message;
}

function getCheckedValues(name) {
  return Array.from(filterForm.querySelectorAll(`input[name="${name}"]:checked`), (input) => input.value);
}

function readFilters() {
  return {
    schedules: getCheckedValues("schedule"),
    sectors: getCheckedValues("sector"),
    arrangements: getCheckedValues("arrangement"),
    endorsedOnly: Boolean(filterForm.querySelector("[data-endorsed-only]").checked),
    minimum: Number(minimumSalary.value || 0),
    maximum: Number(maximumSalary.value || Number.MAX_SAFE_INTEGER)
  };
}



// ------------------------------------------------------------------ //
// Phase 2: Opportunities localStorage Persistence
// Key: alumnilink_opportunities_state
// Stores: { saved: string[], applied: string[], dismissedRecommendations: string[] }
// Note: Sets are serialised as arrays.
// ------------------------------------------------------------------ //
var OPP_KEY = "alumnilink_opportunities_state";

function persistOpportunitiesState() {
  try {
    var data = {
      saved: Array.from(state.saved),
      applied: Array.from(state.applied),
      dismissedRecommendations: Array.from(state.dismissedRecommendations)
    };
    localStorage.setItem(OPP_KEY, JSON.stringify(data));
  } catch (e) {}
}

function loadOpportunitiesState() {
  try {
    var raw = localStorage.getItem(OPP_KEY);
    if (!raw) return;
    var saved = JSON.parse(raw);
    if (saved && Array.isArray(saved.saved)) state.saved = new Set(saved.saved);
    if (saved && Array.isArray(saved.applied)) state.applied = new Set(saved.applied);
    if (saved && Array.isArray(saved.dismissedRecommendations)) {
      state.dismissedRecommendations = new Set(saved.dismissedRecommendations);
    }
  } catch (e) {}
}

state.filters = readFilters();
loadOpportunitiesState();

function setMobileSidebarInert() {
  if (!sidebar) return;
  const isMobile = window.innerWidth < 768;
  const isOpen = document.body.classList.contains("menu-open");
  sidebar.inert = isMobile && !isOpen;
}

function updateSidebarAfterToggle() {
  setMobileSidebarInert();
  if (!menuButton || window.innerWidth >= 768) return;
  if (document.body.classList.contains("menu-open")) {
    const firstLink = sidebar.querySelector("[data-nav-link]");
    if (firstLink) firstLink.focus();
  } else {
    menuButton.focus();
  }
}

if (sidebar) {
  setMobileSidebarInert();
}

if (menuButton && sidebar) {
  menuButton.addEventListener("click", updateSidebarAfterToggle);
  sidebar.querySelectorAll("[data-nav-link]").forEach((link) => {
    link.addEventListener("click", () => {
      setMobileSidebarInert();
      if (window.innerWidth < 768) menuButton.focus();
    });
  });
}

if (backdrop && menuButton) {
  backdrop.addEventListener("click", () => {
    setMobileSidebarInert();
    if (window.innerWidth < 768) menuButton.focus();
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key !== "Escape") return;
  if (document.body.classList.contains("menu-open") && menuButton) {
    menuButton.click();
    return;
  }
  const openDialogs = document.querySelectorAll("dialog[open]");
  const openDialog = openDialogs[openDialogs.length - 1];
  if (openDialog) {
    event.preventDefault();
    openDialog.close();
  }
});

window.addEventListener("resize", setMobileSidebarInert);

function matchesSearch(job, query) {
  if (!query) return true;
  const searchable = [
    job.title,
    job.company,
    job.location,
    job.scheduleLabel,
    job.sector,
    job.arrangement,
    job.experience,
    job.referral,
    job.description,
    ...job.tags
  ].join(" ").toLowerCase();
  return searchable.includes(query);
}

function matchesQuickFilter(job) {
  switch (state.quickFilter) {
    case "internship":
      return job.schedule === "internship";
    case "graduate":
      return job.schedule === "graduate";
    case "technology":
      return job.sector === "technology";
    case "finance":
      return job.sector === "finance";
    case "remote":
      return job.arrangement === "remote";
    case "closing":
      return job.deadlineDays <= 5;
    default:
      return true;
  }
}

function getFilteredOpportunities() {
  const filters = state.filters || readFilters();
  let matches = sampleOpportunities.filter((job) => {
    if (!matchesSearch(job, state.query) || !matchesQuickFilter(job)) return false;
    if (state.activeTab === "saved" && !state.saved.has(job.id)) return false;
    if (state.activeTab === "applications" && !state.applied.has(job.id)) return false;
    if (filters.schedules.length && !filters.schedules.includes(job.schedule)) return false;
    if (filters.sectors.length && !filters.sectors.includes(job.sector)) return false;
    if (filters.arrangements.length && !filters.arrangements.includes(job.arrangement)) return false;
    if (filters.endorsedOnly && !job.endorsed) return false;
    if (job.salary < filters.minimum || job.salary > filters.maximum) return false;
    return true;
  });

  if (state.sort === "salary-desc") {
    matches.sort((a, b) => b.salary - a.salary);
  } else if (state.sort === "salary-asc") {
    matches.sort((a, b) => a.salary - b.salary);
  } else if (state.sort === "title") {
    matches.sort((a, b) => a.title.localeCompare(b.title));
  } else {
    matches.sort((a, b) => a.postedDays - b.postedDays);
  }
  return matches;
}

function setFieldText(card, field, value) {
  const element = card.querySelector(`[data-field="${field}"]`);
  if (element) element.textContent = value;
}

function createReferralPromo() {
  const promo = document.createElement("article");
  promo.className = "referral-promo-card";
  promo.innerHTML = `
    <span class="status-badge status-badge--neutral">Alumni Direct Referral</span>
    <div>
      <h3>Fast-track your job interview</h3>
      <p>Request a sample referral match from alumni in the network. A referral cannot guarantee an interview or an offer.</p>
    </div>
    <button class="button button--secondary" type="button" data-request-general-referral>Request Referral Match</button>
  `;
  return promo;
}

function createOpportunityCard(job) {
  const fragment = resultsTemplate.content.cloneNode(true);
  const card = fragment.querySelector(".opportunity-card");
  card.dataset.jobId = job.id;
  setFieldText(card, "salary", job.salaryLabel);
  setFieldText(card, "initials", job.initials);
  setFieldText(card, "type", job.scheduleLabel);
  setFieldText(card, "title", job.title);
  setFieldText(card, "company", job.company);
  setFieldText(card, "location", job.location);
  setFieldText(card, "posted", `Posted ${job.postedDays} days ago · sample`);
  setFieldText(card, "applicants", `${job.applicants} sample applicants`);
  setFieldText(card, "referral", job.referral);
  setFieldText(card, "deadline", `Sample closing window: ${job.deadlineDays} days`);

  const tags = card.querySelector('[data-field="tags"]');
  job.tags.forEach((tag) => {
    const item = document.createElement("li");
    item.textContent = tag;
    tags.append(item);
  });

  if (job.endorsed) {
    const endorsement = document.createElement("span");
    endorsement.className = "status-badge status-badge--success";
    endorsement.textContent = "Alumni endorsed";
    card.querySelector(".opportunity-card__body").prepend(endorsement);
  }

  const saveButton = card.querySelector('[data-card-action="save"]');
  updateSaveButton(saveButton, job, "opportunity");
  const applyButton = card.querySelector('[data-card-action="apply"]');
  if (state.applied.has(job.id)) {
    applyButton.textContent = "Applied (preview)";
    applyButton.disabled = true;
    applyButton.setAttribute("aria-label", `Application recorded in preview for ${job.title}`);
  } else {
    applyButton.setAttribute("aria-label", `Apply to ${job.title} in preview only`);
  }
  card.querySelector('[data-card-action="details"]').setAttribute("aria-label", `View details for ${job.title}`);
  return fragment;
}

function updateSaveButton(button, job, source) {
  const saved = state.saved.has(job.id);
  button.setAttribute("aria-pressed", String(saved));
  button.setAttribute("aria-label", `${saved ? "Unsave" : "Save"} ${job.title} opportunity`);
  button.title = `${saved ? "Unsave" : "Save"} ${job.title}`;
  if (source === "recommendation") {
    button.classList.toggle("is-saved", saved);
  }
}

function renderPagination(total) {
  const pagination = document.querySelector("[data-pagination]");
  pagination.replaceChildren();
  pagination.hidden = total === 0;
  if (total === 0) return;

  const start = (state.page - 1) * state.pageSize + 1;
  const end = Math.min(state.page * state.pageSize, total);
  const summary = document.createElement("p");
  summary.className = "pagination-summary";
  summary.textContent = `Showing ${start}–${end} of ${total} illustrative sample opportunities`;

  const controls = document.createElement("div");
  controls.className = "pagination-controls";
  controls.setAttribute("aria-label", "Opportunity result pages");

  const pageCount = Math.ceil(total / state.pageSize);
  const addButton = (label, page, accessibleLabel, disabled, current) => {
    const button = document.createElement("button");
    button.className = "pagination-button";
    button.type = "button";
    button.textContent = label;
    button.setAttribute("aria-label", accessibleLabel);
    button.disabled = disabled;
    if (current) button.setAttribute("aria-current", "page");
    button.addEventListener("click", () => {
      state.page = page;
      renderResults();
      document.querySelector("[data-opportunity-results]").scrollIntoView({
        behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
        block: "start"
      });
    });
    controls.append(button);
  };

  addButton("‹ Previous", Math.max(1, state.page - 1), "Previous results page", state.page === 1, false);
  for (let page = 1; page <= pageCount; page += 1) {
    addButton(String(page), page, `Page ${page}`, false, state.page === page);
  }
  addButton("Next ›", Math.min(pageCount, state.page + 1), "Next results page", state.page === pageCount, false);
  pagination.append(summary, controls);
}

function renderResults() {
  const allMatches = getFilteredOpportunities();
  const pageCount = Math.max(1, Math.ceil(allMatches.length / state.pageSize));
  state.page = Math.min(state.page, pageCount);
  const pageJobs = allMatches.slice((state.page - 1) * state.pageSize, state.page * state.pageSize);
  resultsGrid.replaceChildren();

  pageJobs.forEach((job, index) => {
    if (state.activeTab === "all" && state.page === 1 && index === 1) {
      resultsGrid.append(createReferralPromo());
    }
    resultsGrid.append(createOpportunityCard(job));
  });

  const emptyState = document.querySelector("[data-empty-state]");
  emptyState.hidden = allMatches.length > 0;
  document.querySelector("[data-result-count]").textContent = `${allMatches.length} sample ${allMatches.length === 1 ? "position" : "positions"}`;
  renderPagination(allMatches.length);

  const tabPanel = document.querySelector("[data-opportunity-results]");
  const activeTab = document.querySelector(`[data-opportunity-tab="${state.activeTab}"]`);
  tabPanel.setAttribute("aria-labelledby", activeTab.id);
  const title = document.querySelector(".curated-heading h2");
  title.textContent = state.activeTab === "saved"
    ? "Saved Opportunities"
    : state.activeTab === "applications"
      ? "Your Applications"
      : "All Curated Opportunities";

  if (allMatches.length) {
    setStatus(`Showing ${pageJobs.length} of ${allMatches.length} illustrative opportunities on page ${state.page}.`);
  } else {
    setStatus("No illustrative opportunities match these choices.");
  }
}

function updateTabCounts() {
  document.querySelector('[data-tab-count="all"]').textContent = sampleOpportunities.length;
  document.querySelector('[data-tab-count="saved"]').textContent = state.saved.size;
  document.querySelector('[data-tab-count="applications"]').textContent = state.applied.size;
  document.querySelector("[data-saved-reminder-count]").textContent = state.saved.size;
  document.querySelector("[data-saved-reminder]").hidden = state.saved.size === 0;
}

function renderRecommendations() {
  recommendationGrid.replaceChildren();
  const recommendationCount = document.querySelector("[data-recommendation-count]");
  const visibleRecommendations = recommendationDetails.filter((item) => !state.dismissedRecommendations.has(item.jobId));
  visibleRecommendations.forEach((recommendation) => {
    const job = sampleOpportunities.find((item) => item.id === recommendation.jobId);
    if (!job) return;
    const fragment = recommendationTemplate.content.cloneNode(true);
    const card = fragment.querySelector(".recommendation-card");
    card.dataset.jobId = job.id;
    setFieldText(card, "match", recommendation.match);
    setFieldText(card, "initials", job.initials);
    setFieldText(card, "title", job.title);
    setFieldText(card, "company", job.company);
    setFieldText(card, "location", job.location);
    setFieldText(card, "reason", recommendation.reason);
    const saveButton = card.querySelector('[data-rec-action="save"]');
    updateSaveButton(saveButton, job, "recommendation");
    card.querySelector('[data-rec-action="details"]').setAttribute("aria-label", `View ${job.title} opportunity details`);
    card.querySelector('[data-rec-action="dismiss"]').setAttribute("aria-label", `Dismiss recommendation for ${job.title}`);
    recommendationGrid.append(fragment);
  });
  recommendationGrid.hidden = !state.recommendationEnabled || visibleRecommendations.length === 0;
  recommendationCount.textContent = `${visibleRecommendations.length} high-affinity sample ${visibleRecommendations.length === 1 ? "listing" : "listings"}`;
  document.querySelector("[data-recommendations-off-message]").hidden = state.recommendationEnabled;
  document.querySelector("[data-recommendation-feedback]").hidden = !state.recommendationEnabled;
  document.querySelector("[data-toggle-recommendations]").setAttribute("aria-pressed", String(state.recommendationEnabled));
  document.querySelector("[data-toggle-recommendations]").textContent = state.recommendationEnabled ? "Turn off AI suggestions" : "Turn on AI suggestions";
}

function setActiveTab(tabName, moveFocus) {
  state.activeTab = tabName;
  state.page = 1;
  document.querySelectorAll("[data-opportunity-tab]").forEach((button) => {
    const selected = button.dataset.opportunityTab === tabName;
    button.setAttribute("aria-selected", String(selected));
    button.tabIndex = selected ? 0 : -1;
    if (selected && moveFocus) button.focus();
  });
  renderResults();
}

function setQuickFilter(filterName) {
  state.quickFilter = filterName;
  state.page = 1;
  document.querySelectorAll("[data-quick-filter]").forEach((button) => {
    button.setAttribute("aria-pressed", String(button.dataset.quickFilter === filterName));
  });
  renderResults();
}

function isBackendConfigured() {
  if (window.AlumniLink && typeof window.AlumniLink.isBackendConfigured === "function") {
    return window.AlumniLink.isBackendConfigured();
  }
  return Boolean(window.AlumniLinkConfig && typeof window.AlumniLinkConfig.apiBaseUrl === "string" && window.AlumniLinkConfig.apiBaseUrl.trim());
}

const inFlightOpportunityActions = new Set();

async function toggleSaved(jobId) {
  const job = sampleOpportunities.find((item) => item.id === jobId);
  if (!job) return;
  const wasSaved = state.saved.has(jobId);
  const lockKey = "save:" + jobId;
  if (inFlightOpportunityActions.has(lockKey)) return;

  if (isBackendConfigured() && window.AlumniLink?.services?.opportunities) {
    inFlightOpportunityActions.add(lockKey);
    try {
      await window.AlumniLink.services.opportunities.toggleBookmark(jobId, !wasSaved);
      if (wasSaved) state.saved.delete(jobId);
      else state.saved.add(jobId);
      updateTabCounts();
      renderRecommendations();
      renderResults();
      setStatus(`${job.title} ${wasSaved ? "removed from" : "added to"} saved opportunities.`);
    } catch (err) {
      setStatus((err && err.message) || "Failed to update saved opportunity. Please check your connection.");
    } finally {
      inFlightOpportunityActions.delete(lockKey);
    }
    return;
  }

  if (wasSaved) state.saved.delete(jobId);
  else state.saved.add(jobId);
  persistOpportunitiesState();
  updateTabCounts();
  renderRecommendations();
  renderResults();
  setStatus(`${job.title} ${wasSaved ? "removed from" : "added to"} saved opportunities in this browser preview.`);
}

function showDialogPanel(panelName) {
  if (!detailsDialog) return;
  detailsDialog.querySelectorAll("[data-dialog-panel]").forEach((panel) => {
    panel.hidden = panel.dataset.dialogPanel !== panelName;
  });
  const heading = document.querySelector("[data-dialog-heading]");
  const panelHeadings = {
    details: state.currentJobId ? "Opportunity details" : "Referral match preview",
    apply: "Apply in preview",
    referral: "Request an alumni referral",
    success: "Preview action complete"
  };
  heading.textContent = panelHeadings[panelName] || "Opportunity details";
  if (panelName === "apply") {
    document.querySelector("[data-apply-summary]").textContent = `Mark your sample application for ${getCurrentJob().title} in this local preview.`;
    document.querySelector("[data-apply-form]").reset();
    document.querySelector('[data-dialog-panel="apply"] input[type="checkbox"]').checked = false;
  }
  if (panelName === "referral") {
    const job = getCurrentJob();
    document.querySelector("[data-referral-summary]").textContent = job
      ? `Tell the preview what kind of referral you want for ${job.title} at ${job.company}.`
      : "Tell the preview what kind of alumni referral you are looking for.";
    document.querySelector("[data-referral-form]").reset();
  }
  if (panelName === "success") {
    const closeButton = detailsDialog.querySelector('[data-dialog-panel="success"] [data-close-dialog]');
    if (closeButton) closeButton.focus();
  } else {
    const panel = detailsDialog.querySelector(`[data-dialog-panel="${panelName}"]`);
    const firstControl = panel.querySelector("input:not([type='checkbox']), button, textarea, select");
    if (firstControl) firstControl.focus();
  }
}

function getCurrentJob() {
  return sampleOpportunities.find((item) => item.id === state.currentJobId) || null;
}

function openOpportunityDialog(jobId, panelName) {
  state.currentJobId = jobId || null;
  const job = getCurrentJob();
  document.querySelector("[data-detail-company]").textContent = job ? `${job.company} · ${job.salaryLabel} per month` : "Alumni network · preview";
  document.querySelector("[data-detail-meta]").textContent = job
    ? `${job.location} · ${job.scheduleLabel} · ${job.endorsed ? "Alumni endorsed in this sample" : "No alumni endorsement shown"}`
    : "Request a general referral match";
  document.querySelector("[data-detail-description]").textContent = job
    ? job.description
    : "Share your interests and the type of role you are exploring. This preview will not contact an alumnus or share your information.";
  showDialogPanel(panelName || "details");
  if (!detailsDialog.open) detailsDialog.showModal();
}

function showSimplePreviewDialog(title, message) {
  document.querySelector("[data-preview-dialog] h2").textContent = title;
  document.querySelector("[data-preview-message]").textContent = message;
  previewDialog.showModal();
}

function updateTabCountsAndResults() {
  updateTabCounts();
  renderResults();
}

function clearOpportunityFilters() {
  filterForm.reset();
}

searchForm.addEventListener("submit", (event) => {
  event.preventDefault();
  state.query = pageSearch.value.trim().toLowerCase();
  globalSearch.value = pageSearch.value;
  state.page = 1;
  renderResults();
});

function synchronizeSearch(source, target) {
  state.query = source.value.trim().toLowerCase();
  target.value = source.value;
  state.page = 1;
  renderResults();
}

pageSearch.addEventListener("input", () => synchronizeSearch(pageSearch, globalSearch));
globalSearch.addEventListener("input", () => synchronizeSearch(globalSearch, pageSearch));

filterForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const minimum = Number(minimumSalary.value || 0);
  const maximum = Number(maximumSalary.value || Number.MAX_SAFE_INTEGER);
  if (minimum > maximum) {
    salaryError.textContent = "Minimum salary must not be greater than maximum salary.";
    salaryError.hidden = false;
    maximumSalary.setAttribute("aria-invalid", "true");
    maximumSalary.focus();
    return;
  }
  salaryError.hidden = true;
  minimumSalary.removeAttribute("aria-invalid");
  maximumSalary.removeAttribute("aria-invalid");
  state.filters = readFilters();
  state.page = 1;
  renderResults();
  setStatus("Opportunity filters were updated for this sample preview.");
});

filterForm.addEventListener("reset", () => {
  window.setTimeout(() => {
    state.filters = readFilters();
    state.query = "";
    pageSearch.value = "";
    globalSearch.value = "";
    state.quickFilter = "all";
    state.page = 1;
    salaryError.hidden = true;
    minimumSalary.removeAttribute("aria-invalid");
    maximumSalary.removeAttribute("aria-invalid");
    document.querySelectorAll("[data-quick-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.quickFilter === "all"));
    });
    renderResults();
    setStatus("Search and opportunity filters were reset.");
  }, 0);
});

document.querySelector("[data-empty-reset]").addEventListener("click", clearOpportunityFilters);

document.querySelectorAll("[data-quick-filter]").forEach((button) => {
  button.addEventListener("click", () => setQuickFilter(button.dataset.quickFilter));
});

document.querySelectorAll("[data-opportunity-tab]").forEach((button) => {
  button.addEventListener("click", () => setActiveTab(button.dataset.opportunityTab, false));
  button.addEventListener("keydown", (event) => {
    const tabs = Array.from(document.querySelectorAll("[data-opportunity-tab]"));
    const index = tabs.indexOf(button);
    let nextIndex = index;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % tabs.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + tabs.length) % tabs.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = tabs.length - 1;
    else return;
    event.preventDefault();
    setActiveTab(tabs[nextIndex].dataset.opportunityTab, true);
  });
});

document.querySelector("[data-open-saved-tab]").addEventListener("click", () => {
  setActiveTab("saved", true);
  document.querySelector("[data-opportunity-results]").scrollIntoView({
    behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    block: "start"
  });
});

document.querySelector("[data-sort-opportunities]").addEventListener("change", (event) => {
  state.sort = event.target.value;
  state.page = 1;
  renderResults();
});

resultsGrid.addEventListener("click", (event) => {
  const referralButton = event.target.closest("[data-request-general-referral]");
  if (referralButton) {
    openOpportunityDialog(null, "referral");
    return;
  }
  const actionButton = event.target.closest("[data-card-action]");
  if (!actionButton) return;
  const card = actionButton.closest("[data-job-id]");
  if (!card) return;
  const jobId = card.dataset.jobId;
  if (actionButton.dataset.cardAction === "save") {
    toggleSaved(jobId);
  } else if (actionButton.dataset.cardAction === "details") {
    openOpportunityDialog(jobId, "details");
  } else if (actionButton.dataset.cardAction === "apply") {
    openOpportunityDialog(jobId, "apply");
  }
});

recommendationGrid.addEventListener("click", (event) => {
  const button = event.target.closest("[data-rec-action]");
  if (!button) return;
  const card = button.closest("[data-job-id]");
  if (!card) return;
  const jobId = card.dataset.jobId;
  if (button.dataset.recAction === "save") {
    toggleSaved(jobId);
  } else if (button.dataset.recAction === "details") {
    openOpportunityDialog(jobId, "details");
  } else if (button.dataset.recAction === "dismiss") {
    const job = sampleOpportunities.find((item) => item.id === jobId);
    state.dismissedRecommendations.add(jobId);
    persistOpportunitiesState();
    card.remove();
    const remaining = recommendationGrid.querySelectorAll(".recommendation-card").length;
    document.querySelector("[data-recommendation-count]").textContent = `${remaining} high-affinity sample ${remaining === 1 ? "listing" : "listings"}`;
    if (!remaining) recommendationGrid.hidden = true;
    setStatus(`Recommendation for ${job.title} was dismissed in this preview.`);
  }
});

document.querySelector("[data-toggle-recommendations]").addEventListener("click", (event) => {
  state.recommendationEnabled = !state.recommendationEnabled;
  renderRecommendations();
  setStatus(`AI suggestions turned ${state.recommendationEnabled ? "on" : "off"} in this preview.`);
  event.currentTarget.focus();
});

document.querySelectorAll("[data-ai-feedback]").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll("[data-ai-feedback]").forEach((item) => {
      item.setAttribute("aria-pressed", String(item === button));
    });
    setStatus(`Your ${button.dataset.aiFeedback === "yes" ? "helpful" : "not helpful"} feedback was recorded in this browser preview only.`);
  });
});

document.querySelector("[data-report-recommendation]").addEventListener("click", (event) => {
  event.currentTarget.textContent = "Reported in preview";
  event.currentTarget.setAttribute("aria-pressed", "true");
  setStatus("This suggestion was marked for review in the preview; no report was sent.");
});

function resetDialogForOpportunity(jobId, panelName) {
  if (detailsDialog.open) detailsDialog.close();
  openOpportunityDialog(jobId, panelName);
}

detailsDialog.querySelectorAll("[data-show-dialog-panel]").forEach((button) => {
  button.addEventListener("click", () => showDialogPanel(button.dataset.showDialogPanel));
});

detailsDialog.querySelector("[data-apply-form]").addEventListener("submit", async (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const job = getCurrentJob();
  if (!job) return;
  const lockKey = "apply:" + job.id;
  if (inFlightOpportunityActions.has(lockKey)) return;

  if (isBackendConfigured() && window.AlumniLink?.services?.opportunities) {
    const submitBtn = form.querySelector('button[type="submit"]');
    const utils = window.AlumniLink && window.AlumniLink.utils;
    inFlightOpportunityActions.add(lockKey);
    if (utils && submitBtn) utils.setButtonLoading(submitBtn, true, "Submitting...");
    try {
      await window.AlumniLink.services.opportunities.apply(job.id, { jobId: job.id });
      state.applied.add(job.id);
      updateTabCountsAndResults();
      document.querySelector("[data-dialog-result]").textContent = `Application for ${job.title} was submitted.`;
      showDialogPanel("success");
      setStatus(`Application for ${job.title} was submitted.`);
    } catch (err) {
      setStatus((err && err.message) || "Failed to submit application. Please check your connection.");
    } finally {
      inFlightOpportunityActions.delete(lockKey);
      if (utils && submitBtn) utils.setButtonLoading(submitBtn, false);
    }
    return;
  }

  state.applied.add(job.id);
  persistOpportunitiesState();
  updateTabCountsAndResults();
  document.querySelector("[data-dialog-result]").textContent = `Application for ${job.title} is marked only in this browser preview. Nothing was sent.`;
  showDialogPanel("success");
  setStatus(`Application state for ${job.title} was updated in this preview only.`);
});

detailsDialog.querySelector("[data-referral-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  const job = getCurrentJob();
  const goal = event.currentTarget.elements.referralGoal.value.trim();
  document.querySelector("[data-dialog-result]").textContent = `Your sample referral request${job ? ` for ${job.title}` : ""} was previewed${goal ? ` for “${goal}”` : ""}. Nothing was sent to an alumnus.`;
  showDialogPanel("success");
  setStatus("Referral request completed in the browser preview only; no alumnus was contacted.");
});

document.querySelector("[data-post-form]").addEventListener("submit", (event) => {
  event.preventDefault();
  const form = event.currentTarget;
  const title = form.elements.jobTitle.value.trim();
  const company = form.elements.company.value.trim();
  const location = form.elements.location.value.trim();
  const feedback = document.querySelector("[data-post-feedback]");
  feedback.textContent = `Draft preview ready: ${title} at ${company}, ${location}. It has not been posted or saved.`;
  feedback.hidden = false;
  setStatus("Opportunity form validated; no listing was published.");
});

document.querySelectorAll("[data-open-post-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    const form = document.querySelector("[data-post-form]");
    form.reset();
    document.querySelector("[data-post-feedback]").hidden = true;
    postDialog.showModal();
  });
});

document.querySelector("[data-open-guidelines]").addEventListener("click", () => guidelinesDialog.showModal());

document.querySelectorAll("[data-preview-action]").forEach((button) => {
  button.addEventListener("click", () => {
    showSimplePreviewDialog(button.dataset.dialogTitle, button.dataset.dialogMessage);
  });
});

document.querySelectorAll("[data-close-dialog]").forEach((button) => {
  button.addEventListener("click", () => {
    const dialog = button.closest("dialog");
    if (dialog && dialog.open) dialog.close();
  });
});

document.querySelectorAll("dialog").forEach((dialog) => {
  dialog.addEventListener("click", (event) => {
    if (event.target === dialog) dialog.close();
  });
});

detailsDialog.addEventListener("close", () => {
  state.currentJobId = null;
});

postDialog.addEventListener("close", () => {
  document.querySelector("[data-post-form]").reset();
  document.querySelector("[data-post-feedback]").hidden = true;
});

document.querySelector("[data-open-post-dialog]").addEventListener("keydown", (event) => {
  if (event.key === "Escape" && postDialog.open) postDialog.close();
});

function updateTabCountsAndRender() {
  updateTabCounts();
  renderRecommendations();
  renderResults();
}

updateTabCountsAndRender();

  // Service initialization — load opportunities from backend when configured
  if (window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.opportunities) {
    if (window.AlumniLinkConfig && window.AlumniLinkConfig.apiBaseUrl) {
      window.AlumniLink.services.opportunities.getOpportunities()
        .then(data => {
          if (Array.isArray(data)) {
            sampleOpportunities.length = 0;
            sampleOpportunities.push(...data);
            updateTabCountsAndRender();
          }
        })
        .catch(err => {
          console.warn("[AlumniLink Opportunities] Could not load opportunities:", err);
        });
    }
  }

updateTabCountsAndRender();
}) ();
