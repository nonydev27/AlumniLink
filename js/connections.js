(function () {
  "use strict";

  let connections = [
    { id: "kwame-mensah", name: "Kwame Mensah", initials: "KM", role: "Senior Full-Stack Engineer", organization: "Paystack", institution: "KNUST · Computer Science '19", location: "Accra", category: "alumni", mentor: true, faculty: false, cohort: 2019, recent: true, mutuals: 12, strength: "Strong", theme: "navy", tags: ["Software Engineering", "FinTech", "Mentorship"] },
    { id: "akosua-agyeman", name: "Akosua Agyeman", initials: "AA", role: "Lead Product Manager", organization: "Flutterwave", institution: "KNUST · Information Technology '20", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2020, recent: true, mutuals: 8, strength: "Strong", theme: "coral", tags: ["Product", "FinTech", "Leadership"] },
    { id: "kofi-boateng", name: "Kofi Boateng", initials: "KB", role: "Data Scientist", organization: "MEST Africa", institution: "KNUST · Computer Science '21", location: "Accra", category: "alumni", mentor: true, faculty: false, cohort: 2021, recent: false, mutuals: 19, strength: "Regular", theme: "blue", tags: ["Data Science", "Machine Learning", "Research"] },
    { id: "nana-serwah", name: "Nana Ama Serwah", initials: "NS", role: "Corporate Counsel", organization: "Nyarko & Co.", institution: "KNUST · Law '17", location: "Kumasi", category: "alumni", mentor: true, faculty: false, cohort: 2017, recent: false, mutuals: 5, strength: "Strong", theme: "mint", tags: ["Law", "Mentorship", "Policy"] },
    { id: "abena-poku", name: "Abena Poku", initials: "AP", role: "Technology Lead", organization: "KNUST Innovation Hub", institution: "KNUST · Electrical Engineering '18", location: "Kumasi", category: "alumni", mentor: false, faculty: false, cohort: 2018, recent: true, mutuals: 24, strength: "Strong", theme: "mint", tags: ["Engineering", "Technology", "Research"] },
    { id: "emmanuel-osei", name: "Emmanuel Osei", initials: "EO", role: "Hardware Engineer", organization: "Nestlé Ghana", institution: "KNUST · Computer Engineering '22", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2022, recent: true, mutuals: 11, strength: "Regular", theme: "navy", tags: ["Engineering", "Hardware", "Technology"] },
    { id: "ama-serwaa", name: "Ama Serwaa", initials: "AS", role: "Final Year Computer Science Student", organization: "KNUST", institution: "College of Science · Class of 2024", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2024, recent: false, mutuals: 6, strength: "Strong", theme: "coral", tags: ["Software Engineering", "Class of 2024", "Student"] },
    { id: "daniel-owusu", name: "Daniel Owusu", initials: "DO", role: "Mechanical Engineering Student", organization: "KNUST", institution: "College of Engineering · Class of 2024", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2024, recent: true, mutuals: 3, strength: "Regular", theme: "blue", tags: ["Engineering", "Class of 2024", "Student"] },
    { id: "lydia-asare", name: "Dr. Lydia Asare", initials: "LA", role: "Senior Lecturer, Computing", organization: "KNUST", institution: "Faculty of Electrical & Computer Engineering", location: "Kumasi", category: "alumni", mentor: true, faculty: true, cohort: 2008, recent: false, mutuals: 14, strength: "Strong", theme: "navy", tags: ["Faculty", "Data Science", "Mentorship"] },
    { id: "esi-boadu", name: "Esi Boadu", initials: "EB", role: "Investment Analyst", organization: "Ghana Venture Capital Trust Fund", institution: "KNUST · Economics '16", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2016, recent: false, mutuals: 9, strength: "Regular", theme: "mint", tags: ["Finance", "FinTech", "Investment"] },
    { id: "yaw-frimpong", name: "Yaw Frimpong", initials: "YF", role: "Final Year Data Science Student", organization: "KNUST", institution: "College of Science · Class of 2024", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2024, recent: false, mutuals: 7, strength: "Strong", theme: "coral", tags: ["Data Science", "Class of 2024", "Student"] },
    { id: "selina-tetteh", name: "Selina Tetteh", initials: "ST", role: "Research Fellow", organization: "KNUST Research Office", institution: "Faculty of Pharmacy", location: "Kumasi", category: "alumni", mentor: false, faculty: true, cohort: 2015, recent: false, mutuals: 4, strength: "Regular", theme: "blue", tags: ["Faculty", "Research", "Healthcare"] },
    { id: "kojo-addo", name: "Kojo Addo", initials: "KA", role: "Software Engineering Student", organization: "KNUST", institution: "College of Science · Class of 2025", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2025, recent: true, mutuals: 10, strength: "Strong", theme: "navy", tags: ["Software Engineering", "Student", "Technology"] },
    { id: "mariam-issah", name: "Mariam Issah", initials: "MI", role: "Product Designer", organization: "Hubtel", institution: "KNUST · Design '20", location: "Accra", category: "alumni", mentor: true, faculty: false, cohort: 2020, recent: false, mutuals: 13, strength: "Strong", theme: "coral", tags: ["Product Design", "UX", "Mentorship"] },
    { id: "josephine-nartey", name: "Josephine Nartey", initials: "JN", role: "Environmental Consultant", organization: "Green Ghana", institution: "KNUST · Environmental Science '18", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2018, recent: false, mutuals: 2, strength: "Regular", theme: "mint", tags: ["Environment", "Consulting", "Sustainability"] },
    { id: "patrick-mensimah", name: "Patrick Mensimah", initials: "PM", role: "Civil Engineering Student", organization: "KNUST", institution: "College of Engineering · Class of 2024", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2024, recent: false, mutuals: 5, strength: "Regular", theme: "blue", tags: ["Engineering", "Class of 2024", "Student"] },
    { id: "kwaku-ahenkorah", name: "Dr. Kwaku Ahenkorah", initials: "KA", role: "Lecturer, Business School", organization: "KNUST School of Business", institution: "Faculty & Staff", location: "Kumasi", category: "alumni", mentor: true, faculty: true, cohort: 2006, recent: false, mutuals: 17, strength: "Strong", theme: "navy", tags: ["Faculty", "Business", "Mentorship"] },
    { id: "abigail-nyarko", name: "Abigail Nyarko", initials: "AN", role: "Final Year Finance Student", organization: "KNUST", institution: "KNUST School of Business · Class of 2024", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2024, recent: false, mutuals: 8, strength: "Regular", theme: "coral", tags: ["Finance", "Class of 2024", "Student"] }
  ];

  let incomingRequests = [
    { id: "esi-baffour", name: "Dr. Esi Baffour", initials: "EB", role: "Health Informatics Director", organization: "Korle Bu Teaching Hospital", institution: "KNUST · Health Informatics", location: "Accra", category: "alumni", mentor: true, faculty: false, cohort: 2012, recent: false, mutuals: 6, strength: "Strong", theme: "mint", tags: ["Health Informatics", "Mentorship"] },
    { id: "kwesi-asante", name: "Kwesi Asante", initials: "KA", role: "Project Manager", organization: "Ghana Infrastructure Co.", institution: "KNUST · Project Management", location: "Kumasi", category: "alumni", mentor: false, faculty: false, cohort: 2014, recent: false, mutuals: 16, strength: "Strong", theme: "blue", tags: ["Project Management", "Engineering"] },
    { id: "adwoa-mensah", name: "Adwoa Mensah", initials: "AM", role: "Product Designer", organization: "MinoHealth AI Labs", institution: "KNUST · Computer Science", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2021, recent: false, mutuals: 4, strength: "Regular", theme: "coral", tags: ["Product Design", "Technology"] }
  ];

  let sentRequests = [
    { id: "david-boakye", name: "David Boakye", initials: "DB", role: "Cloud Engineer", organization: "MTN Ghana", institution: "KNUST · Computer Engineering", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2020, recent: false, mutuals: 3, strength: "Regular", theme: "navy", tags: ["Cloud", "Software Engineering"], sentOn: "Sent 2 days ago" },
    { id: "selorm-addai", name: "Selorm Addai", initials: "SA", role: "Data Analyst", organization: "Ghana Statistical Service", institution: "KNUST · Statistics", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2019, recent: false, mutuals: 5, strength: "Regular", theme: "mint", tags: ["Data Science", "Analytics"], sentOn: "Sent 4 days ago" }
  ];

  let suggestions = [
    { id: "robert-osei", name: "Robert Osei", initials: "RO", role: "Analytics Consultant", organization: "Deloitte Ghana", institution: "KNUST · Statistics '18", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2018, recent: false, mutuals: 7, strength: "Strong", theme: "blue", tags: ["Data Science", "Analytics", "Consulting"] },
    { id: "amina-yeboah", name: "Amina Yeboah", initials: "AY", role: "Product Designer", organization: "mPharma", institution: "KNUST · Computer Science '20", location: "Kumasi", category: "alumni", mentor: true, faculty: false, cohort: 2020, recent: false, mutuals: 11, strength: "Strong", theme: "coral", tags: ["Product Design", "Software Engineering", "Mentorship"] },
    { id: "nana-kyere", name: "Nana Kyere", initials: "NK", role: "Software Engineer", organization: "Hubtel", institution: "KNUST · Computer Science '21", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2021, recent: false, mutuals: 9, strength: "Strong", theme: "mint", tags: ["Software Engineering", "FinTech"] },
    { id: "efua-danso", name: "Efua Danso", initials: "ED", role: "FinTech Operations Lead", organization: "Zeepay", institution: "KNUST · Business '17", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2017, recent: false, mutuals: 4, strength: "Regular", theme: "navy", tags: ["FinTech", "Business"] },
    { id: "isaac-gyimah", name: "Isaac Gyimah", initials: "IG", role: "Machine Learning Engineer", organization: "Ghana Tech Lab", institution: "KNUST · Computer Science '19", location: "Kumasi", category: "alumni", mentor: true, faculty: false, cohort: 2019, recent: false, mutuals: 10, strength: "Strong", theme: "blue", tags: ["Data Science", "Software Engineering", "Mentorship"] },
    { id: "bernice-adu", name: "Bernice Adu", initials: "BA", role: "Final Year Economics Student", organization: "KNUST", institution: "KNUST School of Business · Class of 2024", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2024, recent: false, mutuals: 5, strength: "Regular", theme: "coral", tags: ["Finance", "Class of 2024", "Student"] },
    { id: "michael-twum", name: "Michael Twum", initials: "MT", role: "Cybersecurity Analyst", organization: "Ghana National Cyber Security Centre", institution: "KNUST · Computer Engineering '18", location: "Accra", category: "alumni", mentor: false, faculty: false, cohort: 2018, recent: false, mutuals: 8, strength: "Strong", theme: "navy", tags: ["Cybersecurity", "Software Engineering"] },
    { id: "akua-amoah", name: "Akua Amoah", initials: "AA", role: "Civil Engineering Student", organization: "KNUST", institution: "College of Engineering · Class of 2025", location: "Kumasi", category: "student", mentor: false, faculty: false, cohort: 2025, recent: false, mutuals: 2, strength: "Regular", theme: "mint", tags: ["Engineering", "Student"] }
  ];

  let dismissedSuggestions = new Set();

  if (window.AlumniLink && window.AlumniLink.sampleData) {
    window.AlumniLink.sampleData.connections = connections;
    window.AlumniLink.sampleData.incomingRequests = incomingRequests;
    window.AlumniLink.sampleData.sentRequests = sentRequests;
    window.AlumniLink.sampleData.suggestions = suggestions;
  }


  // ------------------------------------------------------------------ //
  // Phase 2: Connections localStorage Persistence
  // Key: alumnilink_connections_state
  // Stores: { connections, incomingRequests, sentRequests, suggestions }
  // ------------------------------------------------------------------ //
  var CONNECTIONS_KEY = "alumnilink_connections_state";

  function persistConnectionsState() {
    try {
      var storage = window.AlumniLink && window.AlumniLink.storage;
      if (storage) {
        storage.set(CONNECTIONS_KEY, {
          connections: connections,
          incomingRequests: incomingRequests,
          sentRequests: sentRequests,
          suggestions: suggestions,
          dismissedSuggestions: Array.from(dismissedSuggestions)
        });
      } else {
        localStorage.setItem(CONNECTIONS_KEY, JSON.stringify({
          connections: connections,
          incomingRequests: incomingRequests,
          sentRequests: sentRequests,
          suggestions: suggestions,
          dismissedSuggestions: Array.from(dismissedSuggestions)
        }));
      }
    } catch (e) {}
  }

  function loadConnectionsState() {
    try {
      var storage = window.AlumniLink && window.AlumniLink.storage;
      var saved = storage ? storage.get(CONNECTIONS_KEY, null) : JSON.parse(localStorage.getItem(CONNECTIONS_KEY) || "null");
      if (!saved || typeof saved !== "object") return;
      if (Array.isArray(saved.dismissedSuggestions)) dismissedSuggestions = new Set(saved.dismissedSuggestions);
      if (Array.isArray(saved.connections)) connections = saved.connections;
      if (Array.isArray(saved.incomingRequests)) incomingRequests = saved.incomingRequests;
      if (Array.isArray(saved.sentRequests)) sentRequests = saved.sentRequests;
      if (Array.isArray(saved.suggestions)) suggestions = saved.suggestions;
      suggestions = suggestions.filter((person) => !dismissedSuggestions.has(person.id));
      if (window.AlumniLink && window.AlumniLink.sampleData) {
        window.AlumniLink.sampleData.connections = connections;
        window.AlumniLink.sampleData.incomingRequests = incomingRequests;
        window.AlumniLink.sampleData.sentRequests = sentRequests;
        window.AlumniLink.sampleData.suggestions = suggestions;
      }
    } catch (e) {}
  }

  const state = {
    activeTab: "all",
    memberFilter: "all",
    overviewFilter: "all",
    searchText: "",
    quickSearch: "",
    quickMentor: false,
    page: 1,
    pageSize: 6
  };

  const elements = {
    content: document.querySelector(".connections-content"),
    searchForm: document.querySelector("[data-network-search-form]"),
    searchInput: document.querySelector("[data-network-search]"),
    globalSearch: document.querySelector("[data-global-search]"),
    tabList: document.querySelector("[data-connection-tablist]"),
    results: document.querySelector("[data-connection-card-grid]"),
    resultsPanel: document.querySelector("[data-connection-results]"),
    resultsHeading: document.querySelector("#connection-results-heading"),
    resultSummary: document.querySelector("[data-result-summary]"),
    emptyState: document.querySelector("[data-connections-empty]"),
    emptyTitle: document.querySelector("[data-empty-title]"),
    emptyMessage: document.querySelector("[data-empty-message]"),
    pagination: document.querySelector("[data-connection-pagination]"),
    incomingList: document.querySelector("[data-incoming-list]"),
    suggestionList: document.querySelector("[data-suggestion-list]"),
    sentList: document.querySelector("[data-sent-list]"),
    incomingEmpty: document.querySelector("[data-incoming-empty]"),
    suggestionEmpty: document.querySelector("[data-suggestion-empty]"),
    sentEmpty: document.querySelector("[data-sent-empty]"),
    feedback: document.querySelector("[data-connections-feedback]"),
    dialog: document.querySelector("[data-connections-dialog]"),
    dialogTitle: document.querySelector("#connections-dialog-title"),
    dialogMessage: document.querySelector("[data-dialog-message]"),
    dialogDetails: document.querySelector("[data-profile-preview-details]"),
    dialogConfirm: document.querySelector("[data-dialog-confirm]"),
    menuButton: document.querySelector("[data-menu-button]"),
    sidebar: document.querySelector("[data-sidebar]"),
    sidebarBackdrop: document.querySelector("[data-sidebar-backdrop]")
  };

  let pendingAction = null;
  let dialogTrigger = null;

  function announce(message) {
    if (elements.feedback) elements.feedback.textContent = message;
  }

  function updateCounts() {
    const categoryCounts = {
      all: connections.length,
      student: connections.filter((person) => person.category === "student").length,
      alumni: connections.filter((person) => person.category === "alumni").length,
      mentors: connections.filter((person) => person.mentor).length,
      recent: connections.filter((person) => person.recent).length,
      cohort: connections.filter((person) => person.cohort === 2024).length,
      faculty: connections.filter((person) => person.faculty).length
    };

    document.querySelectorAll("[data-active-count]").forEach((item) => {
      item.textContent = String(connections.length);
    });
    document.querySelectorAll("[data-incoming-count]").forEach((item) => {
      item.textContent = String(incomingRequests.length);
    });
    document.querySelectorAll("[data-sent-count]").forEach((item) => {
      item.textContent = String(sentRequests.length);
    });
    document.querySelectorAll("[data-recent-count]").forEach((item) => {
      item.textContent = String(categoryCounts.recent);
    });

    Object.keys(categoryCounts).forEach((key) => {
      document.querySelectorAll(`[data-overview-count="${key}"]`).forEach((item) => {
        item.textContent = String(categoryCounts[key]);
      });
    });
    renderTabs();
    renderMemberFilterCounts();
  }

  function getVisibleSuggestions() {
    return suggestions.filter((person) => !dismissedSuggestions.has(person.id));
  }

  function getCurrentItems() {
    if (state.activeTab === "received") return incomingRequests;
    if (state.activeTab === "sent") return sentRequests;
    if (state.activeTab === "suggested") return getVisibleSuggestions();
    return connections;
  }

  function matchesFilters(person) {
    const text = [
      person.name,
      person.role,
      person.organization,
      person.institution,
      person.location,
      person.category,
      person.tags.join(" ")
    ].join(" ").toLocaleLowerCase();

    if (state.searchText && !text.includes(state.searchText)) return false;
    if (state.quickSearch) {
      if (state.quickSearch === "class of 2024") {
        if (person.cohort !== 2024) return false;
      } else if (!text.includes(state.quickSearch)) {
        return false;
      }
    }
    if (state.quickMentor && !person.mentor) return false;
    if (state.memberFilter === "student" && person.category !== "student") return false;
    if (state.memberFilter === "alumni" && person.category !== "alumni") return false;
    if (state.memberFilter === "mentors" && !person.mentor) return false;
    if (state.overviewFilter === "recent" && !person.recent) return false;
    if (state.overviewFilter === "mentors" && !person.mentor) return false;
    if (state.overviewFilter === "cohort" && person.cohort !== 2024) return false;
    if (state.overviewFilter === "faculty" && !person.faculty) return false;
    return true;
  }

  function makeIcon(path) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const pathElement = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    pathElement.setAttribute("d", path);
    svg.append(pathElement);
    return svg;
  }

  function makeButton(text, className, action, id, ariaLabel) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = className;
    button.textContent = text;
    button.dataset.action = action;
    button.dataset.personId = id;
    if (ariaLabel) button.setAttribute("aria-label", ariaLabel);
    return button;
  }

  function makeAvatar(person, className) {
    const avatar = document.createElement("span");
    avatar.className = `${className} ${person.theme ? `${className}--${person.theme}` : ""}`.trim();
    avatar.textContent = person.initials;
    avatar.setAttribute("aria-hidden", "true");
    return avatar;
  }

  function makeStatusBadge(text, modifier) {
    const badge = document.createElement("span");
    badge.className = `status-badge status-badge--${modifier}`;
    badge.textContent = text;
    return badge;
  }

  function makeConnectionCard(person) {
    const card = document.createElement("article");
    card.className = "card connection-card";

    const menu = document.createElement("div");
    menu.className = "connection-card__menu";
    const menuMark = document.createElement("span");
    menuMark.textContent = "⋮";
    menuMark.setAttribute("aria-hidden", "true");
    menu.append(menuMark);

    const identity = document.createElement("div");
    identity.className = "connection-card__identity";
    identity.append(makeAvatar(person, "connection-avatar"));

    const name = document.createElement("h3");
    name.textContent = person.name;
    const role = document.createElement("p");
    role.className = "connection-card__role";
    role.textContent = person.role;
    const institution = document.createElement("p");
    institution.className = "connection-card__institution";
    institution.textContent = `${person.organization} · ${person.location}`;
    identity.append(name, role, institution);

    const metadata = document.createElement("div");
    metadata.className = "connection-card__metadata";
    metadata.append(
      makeStatusBadge(`${person.mutuals} Mutuals`, "neutral"),
      makeStatusBadge(person.strength, person.strength === "Strong" ? "success" : "neutral")
    );

    const actions = document.createElement("div");
    actions.className = "connection-card__actions";

    if (state.activeTab === "received") {
      actions.append(
        makeButton("Decline", "button button--secondary", "decline", person.id, `Decline connection request from ${person.name}`),
        makeButton("Accept", "button button--primary", "accept", person.id, `Accept connection request from ${person.name}`),
        makeButton("View Profile", "button button--secondary connection-card__single-action", "profile", person.id, `Preview ${person.name}'s profile`)
      );
    } else if (state.activeTab === "sent") {
      actions.append(
        makeButton("Cancel request", "button button--secondary", "cancel", person.id, `Cancel connection request to ${person.name}`),
        makeButton("View Profile", "button button--secondary", "profile", person.id, `Preview ${person.name}'s profile`)
      );
    } else if (state.activeTab === "suggested") {
      actions.append(
        makeButton("Connect", "button button--primary", "connect", person.id, `Send a sample connection request to ${person.name}`),
        makeButton("Not for me", "button button--secondary", "dismiss-suggestion", person.id, `Dismiss suggestion for ${person.name}`),
        makeButton("View Profile", "button button--secondary", "profile", person.id, `Preview ${person.name}'s profile`)
      );
    } else {
      const message = document.createElement("a");
      message.className = "button button--primary";
      message.href = "./messages.html";
      message.setAttribute("aria-label", `Open Messages to contact ${person.name}`);
      message.append(makeIcon("M21 15a3 3 0 0 1-3 3H8l-5 3V6a3 3 0 0 1 3-3h12a3 3 0 0 1 3 3Z"));
      message.append(document.createTextNode("Message"));
      actions.append(
        message,
        makeButton("View Profile", "button button--secondary", "profile", person.id, `Preview ${person.name}'s profile`)
      );
    }

    card.append(menu, identity, metadata, actions);
    return card;
  }

  function updateResultHeading() {
    const headings = {
      all: "Connections",
      received: "Received Requests",
      sent: "Sent Requests",
      suggested: "Suggested Connections"
    };
    const tab = document.querySelector(`[data-connection-tab="${state.activeTab}"]`);
    const panel = elements.resultsPanel;
    if (elements.resultsHeading) elements.resultsHeading.textContent = headings[state.activeTab];
    if (tab && panel) panel.setAttribute("aria-labelledby", tab.id);
  }

  function renderPagination(total, start, end) {
    const pagination = elements.pagination;
    if (!pagination) return;
    pagination.replaceChildren();

    const pageCount = Math.ceil(total / state.pageSize);
    pagination.hidden = pageCount <= 1;
    if (pageCount <= 1) return;

    const summary = document.createElement("p");
    summary.className = "pagination-summary";
    summary.textContent = `Showing ${start + 1}–${end} of ${total} illustrative ${state.activeTab === "all" ? "connections" : "people"}`;

    const controls = document.createElement("div");
    controls.className = "pagination-controls";

    const previous = document.createElement("button");
    previous.type = "button";
    previous.className = "pagination-button";
    previous.textContent = "‹ Prev";
    previous.disabled = state.page === 1;
    previous.dataset.page = String(state.page - 1);
    previous.setAttribute("aria-label", "Previous page");
    controls.append(previous);

    for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
      const pageButton = document.createElement("button");
      pageButton.type = "button";
      pageButton.className = "pagination-button";
      pageButton.textContent = String(pageNumber);
      pageButton.dataset.page = String(pageNumber);
      pageButton.setAttribute("aria-label", `Page ${pageNumber}`);
      if (pageNumber === state.page) pageButton.setAttribute("aria-current", "page");
      controls.append(pageButton);
    }

    const next = document.createElement("button");
    next.type = "button";
    next.className = "pagination-button";
    next.textContent = "Next ›";
    next.disabled = state.page === pageCount;
    next.dataset.page = String(state.page + 1);
    next.setAttribute("aria-label", "Next page");
    controls.append(next);
    pagination.append(summary, controls);
  }

  function renderResults() {
    if (!elements.results) return;
    const matching = getCurrentItems().filter(matchesFilters);
    const pageCount = Math.max(1, Math.ceil(matching.length / state.pageSize));
    state.page = Math.min(state.page, pageCount);
    const start = (state.page - 1) * state.pageSize;
    const visibleItems = matching.slice(start, start + state.pageSize);
    elements.results.replaceChildren(...visibleItems.map(makeConnectionCard));
    elements.emptyState.hidden = matching.length > 0;
    if (elements.resultSummary) {
      elements.resultSummary.textContent = matching.length
        ? `Showing ${start + 1}–${Math.min(start + state.pageSize, matching.length)} of ${matching.length} illustrative ${state.activeTab === "all" ? "connections" : "people"}`
        : "0 illustrative results";
    }
    if (elements.emptyTitle) {
      elements.emptyTitle.textContent = state.searchText || state.quickSearch || state.memberFilter !== "all" || state.overviewFilter !== "all"
        ? "No matching people found"
        : `No ${state.activeTab === "all" ? "connections" : state.activeTab + " requests"} to show`;
    }
    if (elements.emptyMessage) {
      elements.emptyMessage.textContent = "Try another search or clear your filters to see more people.";
    }
    renderPagination(matching.length, start, Math.min(start + state.pageSize, matching.length));
    updateResultHeading();
  }

  function renderTabs() {
    const counts = {
      all: connections.length,
      received: incomingRequests.length,
      sent: sentRequests.length,
      suggested: getVisibleSuggestions().length
    };
    document.querySelectorAll("[data-tab-count]").forEach((element) => {
      element.textContent = String(counts[element.dataset.tabCount] || 0);
    });
    document.querySelectorAll("[data-connection-tab]").forEach((tab) => {
      const selected = tab.dataset.connectionTab === state.activeTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });
  }

  function renderMemberFilterCounts() {
    const items = getCurrentItems();
    const counts = {
      all: items.length,
      student: items.filter((person) => person.category === "student").length,
      alumni: items.filter((person) => person.category === "alumni").length,
      mentors: items.filter((person) => person.mentor).length
    };
    document.querySelectorAll("[data-member-count]").forEach((element) => {
      element.textContent = String(counts[element.dataset.memberCount] || 0);
    });
    document.querySelectorAll("[data-member-filter]").forEach((button) => {
      button.setAttribute("aria-pressed", String(button.dataset.memberFilter === state.memberFilter));
    });
  }

  function renderOverviewFilters() {
    document.querySelectorAll("[data-overview-filter]").forEach((button) => {
      const selected = button.dataset.overviewFilter === state.overviewFilter;
      button.classList.toggle("is-selected", selected);
      button.setAttribute("aria-pressed", String(selected));
    });
  }

  function renderRailRequests() {
    if (!elements.incomingList) return;
    elements.incomingList.replaceChildren();
    incomingRequests.slice(0, 3).forEach((person) => {
      const item = document.createElement("li");
      item.className = "rail-request";
      const identity = document.createElement("div");
      identity.className = "rail-request__person";
      identity.append(makeAvatar(person, "avatar"));
      const details = document.createElement("div");
      details.className = "rail-request__identity";
      const name = document.createElement("strong");
      name.textContent = person.name;
      const role = document.createElement("span");
      role.textContent = person.role;
      details.append(name, role);
      identity.append(details);
      const mutuals = document.createElement("p");
      mutuals.className = "rail-request__mutuals";
      mutuals.textContent = `${person.mutuals} mutual connections`;
      const actions = document.createElement("div");
      actions.className = "rail-request__actions";
      actions.append(
        makeButton("Decline", "button button--secondary", "decline", person.id, `Decline connection request from ${person.name}`),
        makeButton("Accept", "button button--accept", "accept", person.id, `Accept connection request from ${person.name}`)
      );
      item.append(identity, mutuals, actions);
      elements.incomingList.append(item);
    });
    elements.incomingEmpty.hidden = incomingRequests.length > 0;

    const visibleSuggestions = getVisibleSuggestions();
    elements.suggestionList.replaceChildren();
    visibleSuggestions.slice(0, 2).forEach((person) => {
      const item = document.createElement("li");
      item.className = "rail-suggestion";
      item.append(makeAvatar(person, "avatar"));
      const body = document.createElement("div");
      body.className = "rail-suggestion__body";
      const name = document.createElement("strong");
      name.textContent = person.name;
      const role = document.createElement("span");
      role.textContent = person.role;
      const connect = makeButton("Connect", "button button--secondary", "connect", person.id, `Send a sample connection request to ${person.name}`);
      const dismiss = makeButton("Not for me", "button button--ghost", "dismiss-suggestion", person.id, `Dismiss suggestion for ${person.name}`);
      body.append(name, role, connect, dismiss);
      item.append(body);
      elements.suggestionList.append(item);
    });
    elements.suggestionEmpty.hidden = visibleSuggestions.length > 0;

    elements.sentList.replaceChildren();
    sentRequests.slice(0, 3).forEach((person) => {
      const item = document.createElement("li");
      item.className = "sent-request";
      const identity = document.createElement("div");
      identity.className = "sent-request__identity";
      const name = document.createElement("strong");
      name.textContent = person.name;
      const sentOn = document.createElement("span");
      sentOn.textContent = person.sentOn || "Sent moments ago · local preview";
      identity.append(name, sentOn);
      item.append(identity, makeButton("Cancel", "button button--secondary", "cancel", person.id, `Cancel connection request to ${person.name}`));
      elements.sentList.append(item);
    });
    elements.sentEmpty.hidden = sentRequests.length > 0;
  }

  function renderAll() {
    updateCounts();
    renderOverviewFilters();
    renderResults();
    renderRailRequests();
  }

  function setTab(tab, focusTab) {
    if (!["all", "received", "sent", "suggested"].includes(tab)) return;
    state.activeTab = tab;
    state.page = 1;
    renderAll();
    if (focusTab) {
      const selected = document.querySelector(`[data-connection-tab="${tab}"]`);
      if (selected) selected.focus();
    }
  }

  function clearFilters() {
    state.activeTab = "all";
    state.memberFilter = "all";
    state.overviewFilter = "all";
    state.searchText = "";
    state.quickSearch = "";
    state.quickMentor = false;
    state.page = 1;
    if (elements.searchInput) elements.searchInput.value = "";
    if (elements.globalSearch) elements.globalSearch.value = "";
    document.querySelectorAll("[data-quick-search]").forEach((button) => button.setAttribute("aria-pressed", "false"));
    renderAll();
    announce("Search and connection filters cleared.");
  }

  function findPerson(id) {
    return connections.concat(incomingRequests, sentRequests, suggestions).find((person) => person.id === id);
  }

  function focusResultsHeading() {
    if (elements.resultsHeading) elements.resultsHeading.focus();
  }

  function updateAfterAction(message) {
    state.page = 1;
    renderAll();
    announce(message);
    focusResultsHeading();
  }

  function isBackendConfigured() {
    if (window.AlumniLink && typeof window.AlumniLink.isBackendConfigured === "function") {
      return window.AlumniLink.isBackendConfigured();
    }
    return Boolean(window.AlumniLinkConfig && typeof window.AlumniLinkConfig.apiBaseUrl === "string" && window.AlumniLinkConfig.apiBaseUrl.trim());
  }

  const inFlightConnectionActions = new Set();

  async function acceptRequest(id) {
    const index = incomingRequests.findIndex((person) => person.id === id);
    if (index < 0) return;
    const lockKey = "accept:" + id;
    if (inFlightConnectionActions.has(lockKey)) return;

    if (isBackendConfigured() && window.AlumniLink?.services?.connections) {
      inFlightConnectionActions.add(lockKey);
      try {
        await window.AlumniLink.services.connections.acceptRequest(id);
        const curIdx = incomingRequests.findIndex((person) => person.id === id);
        if (curIdx >= 0) {
          const person = incomingRequests.splice(curIdx, 1)[0];
          if (!connections.some((connection) => connection.id === person.id)) {
            connections.unshift({ ...person, recent: true });
          }
          updateAfterAction(`${person.name}'s connection request was accepted.`);
        }
      } catch (err) {
        announce((err && err.message) || "Failed to accept connection request. Please check your connection.");
      } finally {
        inFlightConnectionActions.delete(lockKey);
      }
      return;
    }

    const person = incomingRequests.splice(index, 1)[0];
    if (!connections.some((connection) => connection.id === person.id)) {
      connections.unshift({ ...person, recent: true });
    }
    persistConnectionsState();
    updateAfterAction(`${person.name}'s request was accepted in this local preview. No notification was sent.`);
  }

  async function declineRequest(id) {
    const index = incomingRequests.findIndex((person) => person.id === id);
    if (index < 0) return;
    const lockKey = "decline:" + id;
    if (inFlightConnectionActions.has(lockKey)) return;

    if (isBackendConfigured() && window.AlumniLink?.services?.connections) {
      inFlightConnectionActions.add(lockKey);
      try {
        await window.AlumniLink.services.connections.rejectRequest(id);
        const curIdx = incomingRequests.findIndex((person) => person.id === id);
        if (curIdx >= 0) {
          const person = incomingRequests.splice(curIdx, 1)[0];
          updateAfterAction(`${person.name}'s connection request was declined.`);
        }
      } catch (err) {
        announce((err && err.message) || "Failed to decline connection request. Please check your connection.");
      } finally {
        inFlightConnectionActions.delete(lockKey);
      }
      return;
    }

    const person = incomingRequests.splice(index, 1)[0];
    persistConnectionsState();
    updateAfterAction(`${person.name}'s request was declined in this local preview. Nothing was sent or saved.`);
  }

  async function sendConnectionRequest(id) {
    const index = suggestions.findIndex((person) => person.id === id);
    if (index < 0) {
      if (sentRequests.some((person) => person.id === id)) {
        announce("A request to this person is already pending in the local preview.");
      }
      return;
    }
    const candidate = suggestions[index];
    if (sentRequests.some((request) => request.id === candidate.id)) {
      announce(`A request to ${candidate.name} is already pending in the local preview.`);
      return;
    }
    const lockKey = "send:" + id;
    if (inFlightConnectionActions.has(lockKey)) return;

    if (isBackendConfigured() && window.AlumniLink?.services?.connections) {
      inFlightConnectionActions.add(lockKey);
      try {
        await window.AlumniLink.services.connections.sendRequest(id);
        const curIdx = suggestions.findIndex((person) => person.id === id);
        if (curIdx >= 0) {
          const person = suggestions.splice(curIdx, 1)[0];
          sentRequests.unshift({ ...person, sentOn: "Sent just now" });
          updateAfterAction(`Connection request sent to ${person.name}.`);
        }
      } catch (err) {
        announce((err && err.message) || "Failed to send connection request. Please check your connection.");
      } finally {
        inFlightConnectionActions.delete(lockKey);
      }
      return;
    }

    const person = suggestions.splice(index, 1)[0];
    sentRequests.unshift({ ...person, sentOn: "Sent just now · local preview" });
    persistConnectionsState();
    updateAfterAction(`A sample connection request to ${person.name} is now shown as pending. Nothing was sent to a real person.`);
  }

  function cancelConnectionRequest(id) {
    const index = sentRequests.findIndex((person) => person.id === id);
    if (index < 0) return;
    const person = sentRequests.splice(index, 1)[0];
    persistConnectionsState();
    updateAfterAction(`The pending request to ${person.name} was removed from this local preview.`);
  }

  function openDialog(title, message, options) {
    if (!elements.dialog || !elements.dialogTitle || !elements.dialogMessage) return;
    const settings = options || {};
    dialogTrigger = settings.trigger || document.activeElement;
    pendingAction = settings.action || null;
    elements.dialogTitle.textContent = title;
    elements.dialogMessage.textContent = message;
    elements.dialogDetails.hidden = !settings.details;
    elements.dialogDetails.replaceChildren();
    elements.dialogConfirm.hidden = !settings.confirmText;
    if (settings.confirmText) elements.dialogConfirm.textContent = settings.confirmText;

    if (settings.details) {
      settings.details.forEach(([label, value]) => {
        const term = document.createElement("dt");
        term.textContent = label;
        const description = document.createElement("dd");
        description.textContent = value;
        elements.dialogDetails.append(term, description);
      });
    }

    if (typeof elements.dialog.showModal === "function") {
      elements.dialog.showModal();
      const closeButton = elements.dialog.querySelector("[data-dialog-close]");
      if (closeButton) closeButton.focus();
    }
  }

  function showProfile(id, trigger) {
    const person = findPerson(id);
    if (!person) return;
    openDialog(
      `${person.name} · Profile preview`,
      "This fictional profile is sample content. No live profile information is being retrieved.",
      {
        trigger,
        details: [
          ["Role", person.role],
          ["Organisation", person.organization],
          ["Institution", person.institution],
          ["Location", person.location],
          ["Mutual connections", String(person.mutuals)]
        ]
      }
    );
  }

  function confirmDecline(id, trigger) {
    const person = findPerson(id);
    if (!person) return;
    openDialog(
      `Decline ${person.name}'s request?`,
      "This only removes the request from the local preview. No response will be sent to a real person.",
      { trigger, action: { type: "decline", id }, confirmText: "Decline request" }
    );
  }

  function confirmCancel(id, trigger) {
    const person = findPerson(id);
    if (!person) return;
    openDialog(
      `Cancel the request to ${person.name}?`,
      "This removes the pending request from the local preview. No server or real account will be updated.",
      { trigger, action: { type: "cancel", id }, confirmText: "Cancel request" }
    );
  }

  function dismissSuggestion(id) {
    const index = suggestions.findIndex((person) => person.id === id);
    if (index < 0) return;
    const person = suggestions[index];
    dismissedSuggestions.add(id);
    suggestions.splice(index, 1);
    persistConnectionsState();
    updateAfterAction(person.name + " was dismissed from suggestions in this local preview.");
  }

  function handleAction(button) {
    const id = button.dataset.personId;
    const action = button.dataset.action;
    if (action === "accept") acceptRequest(id);
    if (action === "decline") confirmDecline(id, button);
    if (action === "connect") sendConnectionRequest(id);
    if (action === "cancel") confirmCancel(id, button);
    if (action === "profile") showProfile(id, button);
    if (action === "dismiss-suggestion") dismissSuggestion(id);
  }

  function updateSearch(value, source) {
    state.searchText = value.trim().toLocaleLowerCase();
    state.page = 1;
    if (source !== "central" && elements.searchInput) elements.searchInput.value = value;
    if (source !== "global" && elements.globalSearch) elements.globalSearch.value = value;
    renderResults();
  }

  if (elements.searchForm) {
    elements.searchForm.addEventListener("submit", (event) => {
      event.preventDefault();
      updateSearch(elements.searchInput.value, "central");
      announce("Connection search updated.");
    });
  }

  if (elements.searchInput) {
    elements.searchInput.addEventListener("input", () => updateSearch(elements.searchInput.value, "central"));
  }

  if (elements.globalSearch) {
    elements.globalSearch.addEventListener("input", () => updateSearch(elements.globalSearch.value, "global"));
  }

  if (elements.content) {
    elements.content.addEventListener("click", (event) => {
      const tab = event.target.closest("[data-connection-tab]");
      if (tab) {
        setTab(tab.dataset.connectionTab, false);
        return;
      }

      const openTab = event.target.closest("[data-open-tab]");
      if (openTab) {
        setTab(openTab.dataset.openTab, false);
        if (elements.resultsPanel) elements.resultsPanel.scrollIntoView({ block: "start" });
        const selected = document.querySelector(`[data-connection-tab="${openTab.dataset.openTab}"]`);
        if (selected) selected.focus();
        return;
      }

      const filter = event.target.closest("[data-member-filter]");
      if (filter) {
        state.memberFilter = filter.dataset.memberFilter;
        state.page = 1;
        renderMemberFilterCounts();
        renderResults();
        announce(`${filter.textContent.trim()} member filter selected.`);
        return;
      }

      const overview = event.target.closest("[data-overview-filter]");
      if (overview) {
        state.overviewFilter = overview.dataset.overviewFilter;
        state.activeTab = "all";
        state.page = 1;
        renderAll();
        announce(`${overview.querySelector("span:nth-child(2)").textContent.trim()} connections selected.`);
        return;
      }

      const quickSearch = event.target.closest("[data-quick-search]");
      if (quickSearch) {
        const isSelected = quickSearch.getAttribute("aria-pressed") === "true";
        document.querySelectorAll("[data-quick-search]").forEach((button) => button.setAttribute("aria-pressed", "false"));
        state.quickSearch = isSelected ? "" : quickSearch.dataset.quickSearch.toLocaleLowerCase();
        state.quickMentor = !isSelected && quickSearch.dataset.quickMentor === "true";
        quickSearch.setAttribute("aria-pressed", String(!isSelected));
        state.page = 1;
        renderResults();
        announce(isSelected ? "Quick search filter removed." : `Quick search filter ${quickSearch.textContent.trim()} applied.`);
        return;
      }

      const clearButton = event.target.closest("[data-clear-filters]");
      if (clearButton) {
        clearFilters();
        return;
      }

      const pageButton = event.target.closest("[data-page]");
      if (pageButton) {
        const nextPage = Number(pageButton.dataset.page);
        if (Number.isInteger(nextPage) && nextPage > 0) {
          state.page = nextPage;
          renderResults();
          const currentPageButton = elements.pagination.querySelector('[aria-current="page"]');
          if (currentPageButton) currentPageButton.focus();
          announce(`Showing connection results page ${nextPage}.`);
        }
        return;
      }

      const actionButton = event.target.closest("[data-action]");
      if (actionButton) {
        handleAction(actionButton);
        return;
      }

      const localPreview = event.target.closest("[data-local-preview]");
      if (localPreview) {
        openDialog(
          localPreview.dataset.previewTitle || "Preview action",
          localPreview.dataset.previewMessage || "This action is only a local preview; nothing was sent or saved.",
          { trigger: localPreview }
        );
      }
    });
  }

  if (elements.tabList) {
    elements.tabList.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      const tabs = Array.from(elements.tabList.querySelectorAll("[data-connection-tab]"));
      const currentIndex = tabs.indexOf(document.activeElement);
      if (currentIndex < 0) return;
      event.preventDefault();
      let nextIndex = currentIndex;
      if (event.key === "ArrowRight") nextIndex = (currentIndex + 1) % tabs.length;
      if (event.key === "ArrowLeft") nextIndex = (currentIndex - 1 + tabs.length) % tabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = tabs.length - 1;
      setTab(tabs[nextIndex].dataset.connectionTab, true);
    });
  }

  document.addEventListener("click", (event) => {
    const preview = event.target.closest("[data-preview-action]");
    if (preview) {
      openDialog(
        preview.dataset.previewTitle || "Preview action",
        preview.dataset.previewMessage || "This frontend preview is not connected to an account or service.",
        { trigger: preview }
      );
    }

    const closeButton = event.target.closest("[data-dialog-close]");
    if (closeButton && elements.dialog && elements.dialog.open) {
      elements.dialog.close();
    }
  });

  if (elements.dialogConfirm) {
    elements.dialogConfirm.addEventListener("click", () => {
      const action = pendingAction;
      pendingAction = null;
      if (elements.dialog && elements.dialog.open) elements.dialog.close();
      if (!action) return;
      if (action.type === "decline") declineRequest(action.id);
      if (action.type === "cancel") cancelConnectionRequest(action.id);
    });
  }

  if (elements.dialog) {
    elements.dialog.addEventListener("close", () => {
      pendingAction = null;
      const returnTarget = dialogTrigger;
      dialogTrigger = null;
      if (returnTarget && returnTarget.isConnected) {
        returnTarget.focus();
      } else {
        focusResultsHeading();
      }
    });
    elements.dialog.addEventListener("click", (event) => {
      if (event.target === elements.dialog) elements.dialog.close();
    });
  }

  function updateSidebarInert() {
    if (!elements.sidebar) return;
    elements.sidebar.inert = window.innerWidth < 768 && !document.body.classList.contains("menu-open");
  }

  updateSidebarInert();

  if (elements.menuButton) {
    elements.menuButton.addEventListener("click", () => {
      updateSidebarInert();
      if (document.body.classList.contains("menu-open")) {
        const firstLink = elements.sidebar && elements.sidebar.querySelector("[data-nav-link]");
        if (firstLink) firstLink.focus();
      } else {
        elements.menuButton.focus();
      }
    });
  }

  if (elements.sidebar) {
    elements.sidebar.querySelectorAll("[data-nav-link]").forEach((link) => {
      link.addEventListener("click", () => {
        updateSidebarInert();
        if (window.innerWidth < 768 && elements.menuButton) elements.menuButton.focus();
      });
    });
  }

  if (elements.sidebarBackdrop && elements.menuButton) {
    elements.sidebarBackdrop.addEventListener("click", () => {
      updateSidebarInert();
      elements.menuButton.focus();
    });
  }

  window.addEventListener("resize", updateSidebarInert);
  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape" && document.body.classList.contains("menu-open") && elements.menuButton) {
      elements.menuButton.click();
    }
  });

  loadConnectionsState();
  renderAll();

  // Backend service integration hook

  if (window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.connections) {
    if (window.AlumniLinkConfig && window.AlumniLinkConfig.apiBaseUrl) {
      window.AlumniLink.services.connections.getConnections()
        .then(data => {
          if (data && Array.isArray(data.connections)) {
            connections = data.connections;
            if (Array.isArray(data.incomingRequests)) incomingRequests = data.incomingRequests;
            if (Array.isArray(data.sentRequests)) sentRequests = data.sentRequests;
            if (Array.isArray(data.suggestions)) {
              suggestions = data.suggestions.filter((person) => !dismissedSuggestions.has(person.id));
            }
            if (window.AlumniLink && window.AlumniLink.sampleData) {
              window.AlumniLink.sampleData.connections = connections;
              window.AlumniLink.sampleData.incomingRequests = incomingRequests;
              window.AlumniLink.sampleData.sentRequests = sentRequests;
              window.AlumniLink.sampleData.suggestions = suggestions;
            }
            renderAll();
          }
        })
        .catch(err => console.warn("[AlumniLink Connections] Could not load connections:", err));
    }
  }
})();
