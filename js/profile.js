"use strict";

document.addEventListener("DOMContentLoaded", () => {
  // ----------------------------------------------------
  // DOM Elements
  // ----------------------------------------------------
  const feedback = document.querySelector("[data-profile-feedback]");

  // Profile Header & Details Elements
  const profileNameEl = document.querySelector("[data-profile-name]");
  const profileHeadlineEl = document.querySelector("[data-profile-headline]");
  const profileLocationEl = document.querySelector("[data-profile-location]");
  const profileBioEl = document.querySelector("[data-profile-bio]");
  const profileRolesEl = document.querySelector("[data-profile-roles]");
  const profilePortfolioEl = document.querySelector("[data-profile-portfolio]");

  // Completion Elements
  const completionHeading = document.querySelector("[data-completion-heading]");
  const completionPercent = document.querySelector("[data-completion-percent]");
  const completionBar = document.querySelector("[data-completion-bar]");
  const completionFill = document.querySelector("[data-completion-fill]");
  const completeProfileBtn = document.querySelector("[data-complete-profile-btn]");

  // Dialog & Form
  const dialog = document.querySelector("[data-profile-dialog]");
  const form = document.querySelector("[data-profile-form]");
  const editProfileTriggers = document.querySelectorAll(
    "[data-edit-profile-trigger], [data-edit-about-btn], [data-edit-goals-btn], [data-complete-profile-btn]"
  );
  const dialogCloseButtons = document.querySelectorAll("[data-dialog-close]");

  // Form Inputs
  const formName = document.querySelector("#form-name");
  const formHeadline = document.querySelector("#form-headline");
  const formLocation = document.querySelector("#form-location");
  const formBio = document.querySelector("#form-bio");
  const formRoles = document.querySelector("#form-roles");
  const formPortfolio = document.querySelector("#form-portfolio");

  // Skills
  const skillsContainer = document.querySelector("[data-skills-container]");
  const skillAddForm = document.querySelector("[data-skill-add-form]");
  const newSkillInput = document.querySelector("[data-new-skill-input]");
  const skillsCountEl = document.querySelector("[data-skills-count]");

  // AI Feedback Panel
  const aiFeedbackPanel = document.querySelector("[data-ai-feedback-panel]");
  const addSuggestedSkillsBtn = document.querySelector("[data-add-suggested-skills]");
  const explainSuggestionBtn = document.querySelector("[data-explain-suggestion]");
  const dismissSuggestionBtn = document.querySelector("[data-dismiss-suggestion]");

  // Privacy Controls
  const privacyToggles = document.querySelectorAll("[data-privacy-toggle]");

  // Share Profile
  const shareBtn = document.querySelector("[data-share-profile-trigger]");

  // Topbar Profile Search
  const profileSearchInput = document.querySelector("[data-profile-search]");


  // ------------------------------------------------------------------ //
  // Phase 2: Profile localStorage Persistence
  // Key: alumnilink_profile_state
  // Stores: { name, headline, location, bio, roles, portfolio, skills[] }
  // ------------------------------------------------------------------ //
  var PROFILE_KEY = "alumnilink_profile_state";
  var idCounter = 0;
  function makeUniqueId(prefix) {
    idCounter += 1;
    return prefix + "-" + Date.now() + "-" + idCounter;
  }

  var profileGoals = [
    {
      id: "goal-default-1",
      title: "Prepare for Graduate Software Engineering Interviews",
      targetDate: "2026-12-15",
      completed: false,
      milestones: [
        { id: "ms-default-1", title: "Complete 2 system design mock sessions with alumni mentor", completed: true },
        { id: "ms-default-2", title: "Publish capstone distributed systems summary", completed: false }
      ]
    }
  ];

  function persistProfileState() {
    try {
      var skills = skillsContainer
        ? Array.from(skillsContainer.querySelectorAll(".skill-chip")).map(function(chip) {
            return chip.dataset.skill || chip.textContent.replace("×", "").trim();
          })
        : [];
      var portfolioHref = profilePortfolioEl ? (profilePortfolioEl.getAttribute("href") || "") : "";
      var data = {
        name: profileNameEl ? profileNameEl.textContent.trim() : "",
        headline: profileHeadlineEl ? profileHeadlineEl.textContent.trim() : "",
        location: profileLocationEl ? profileLocationEl.textContent.trim() : "",
        bio: profileBioEl ? profileBioEl.textContent.trim() : "",
        roles: profileRolesEl ? profileRolesEl.textContent.trim() : "",
        portfolio: portfolioHref,
        skills: skills,
        goals: profileGoals
      };
      localStorage.setItem(PROFILE_KEY, JSON.stringify(data));
    } catch (e) {}
  }

  function loadProfileState() {
    try {
      var raw = localStorage.getItem(PROFILE_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved) return;
      if (saved.name && profileNameEl) profileNameEl.textContent = saved.name;
      if (saved.headline && profileHeadlineEl) profileHeadlineEl.textContent = saved.headline;
      if (saved.location && profileLocationEl) profileLocationEl.textContent = saved.location;
      if (saved.bio && profileBioEl) profileBioEl.textContent = saved.bio;
      if (saved.roles && profileRolesEl) profileRolesEl.textContent = saved.roles;
      if (saved.portfolio && profilePortfolioEl) {
        profilePortfolioEl.setAttribute("href", saved.portfolio);
        var linkSpan = profilePortfolioEl.querySelector("span");
        if (linkSpan) linkSpan.textContent = saved.portfolio.replace(/^https?:\/\//, "");
      }
      if (Array.isArray(saved.goals)) {
        profileGoals = saved.goals;
      }
      if (saved.skills && Array.isArray(saved.skills) && skillsContainer) {
        // Only restore if no skills currently visible (avoid doubling up HTML defaults)
        var existingChips = skillsContainer.querySelectorAll(".skill-chip");
        if (existingChips.length === 0 && saved.skills.length > 0) {
          saved.skills.forEach(function(skillName) {
            if (skillName) skillsContainer.appendChild(createSkillChip(skillName));
          });
        }
      }
    } catch (e) {}
  }


  // ----------------------------------------------------
  // Feedback Helper
  // ----------------------------------------------------
  function showFeedback(message) {
    if (feedback) {
      feedback.textContent = message;
    }
  }

  // ----------------------------------------------------
  // Profile Completion Update
  // ----------------------------------------------------
  function updateCompletion() {
    const hasPortfolio =
      profilePortfolioEl &&
      profilePortfolioEl.getAttribute("href") &&
      profilePortfolioEl.getAttribute("href") !== "#";

    const percent = hasPortfolio ? 100 : 75;

    if (completionPercent) {
      completionPercent.textContent = `${percent}%`;
    }
    if (completionHeading) {
      completionHeading.textContent =
        percent === 100
          ? "Your profile is 100% complete!"
          : "Your profile is 75% complete";
    }
    if (completionBar) {
      completionBar.setAttribute("aria-valuenow", String(percent));
    }
    if (completionFill) {
      completionFill.style.width = `${percent}%`;
    }
    if (completeProfileBtn) {
      completeProfileBtn.textContent =
        percent === 100 ? "Profile Complete ✓" : "Add Missing Links →";
    }
  }

  // ----------------------------------------------------
  // Edit Profile Dialog Controls
  // ----------------------------------------------------
  function openEditDialog() {
    if (formName && profileNameEl) formName.value = profileNameEl.textContent.trim();
    if (formHeadline && profileHeadlineEl) formHeadline.value = profileHeadlineEl.textContent.trim();
    if (formLocation && profileLocationEl) formLocation.value = profileLocationEl.textContent.trim();
    if (formBio && profileBioEl) formBio.value = profileBioEl.textContent.trim();
    if (formRoles && profileRolesEl) formRoles.value = profileRolesEl.textContent.trim();

    if (dialog && typeof dialog.showModal === "function") {
      dialog.showModal();
      if (formName) formName.focus();
    }
  }

  function closeEditDialog() {
    if (dialog && dialog.open) {
      dialog.close();
    }
  }

  editProfileTriggers.forEach((btn) => {
    btn.addEventListener("click", () => {
      openEditDialog();
    });
  });

  dialogCloseButtons.forEach((btn) => {
    btn.addEventListener("click", () => {
      closeEditDialog();
    });
  });

  if (dialog) {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) {
        closeEditDialog();
      }
    });
  }

  function isBackendConfigured() {
    if (window.AlumniLink && typeof window.AlumniLink.isBackendConfigured === "function") {
      return window.AlumniLink.isBackendConfigured();
    }
    return Boolean(window.AlumniLinkConfig && typeof window.AlumniLinkConfig.apiBaseUrl === "string" && window.AlumniLinkConfig.apiBaseUrl.trim());
  }

  let isSavingProfile = false;
  if (form) {
    form.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSavingProfile) return;

      const nextPayload = {
        fullName: formName ? formName.value.trim() : "",
        headline: formHeadline ? formHeadline.value.trim() : "",
        location: formLocation ? formLocation.value.trim() : "",
        bio: formBio ? formBio.value.trim() : "",
        roles: formRoles ? formRoles.value.trim() : "",
        portfolio: formPortfolio ? formPortfolio.value.trim() : ""
      };

      if (isBackendConfigured() && window.AlumniLink?.services?.profile) {
        const submitBtn = form.querySelector('button[type="submit"]');
        const utils = window.AlumniLink && window.AlumniLink.utils;
        isSavingProfile = true;
        if (utils && submitBtn) utils.setButtonLoading(submitBtn, true, "Saving...");
        try {
          await window.AlumniLink.services.profile.updateProfile(nextPayload);
          if (profileNameEl && formName) profileNameEl.textContent = nextPayload.fullName;
          if (profileHeadlineEl && formHeadline) profileHeadlineEl.textContent = nextPayload.headline;
          if (profileLocationEl && formLocation) profileLocationEl.textContent = nextPayload.location;
          if (profileBioEl && formBio) profileBioEl.textContent = nextPayload.bio;
          if (profileRolesEl && formRoles) profileRolesEl.textContent = nextPayload.roles;
          if (profilePortfolioEl && nextPayload.portfolio) {
            profilePortfolioEl.setAttribute("href", nextPayload.portfolio);
            const linkSpan = profilePortfolioEl.querySelector("span");
            if (linkSpan) linkSpan.textContent = nextPayload.portfolio.replace(/^https?:\/\//, "");
          }
          updateCompletion();
          closeEditDialog();
          showFeedback("Profile details updated.");
        } catch (err) {
          showFeedback((err && err.message) || "Failed to update profile. Please check your connection.");
        } finally {
          isSavingProfile = false;
          if (utils && submitBtn) utils.setButtonLoading(submitBtn, false);
        }
        return;
      }

      if (profileNameEl && formName) {
        profileNameEl.textContent = nextPayload.fullName;
      }
      if (profileHeadlineEl && formHeadline) {
        profileHeadlineEl.textContent = nextPayload.headline;
      }
      if (profileLocationEl && formLocation) {
        profileLocationEl.textContent = nextPayload.location;
      }
      if (profileBioEl && formBio) {
        profileBioEl.textContent = nextPayload.bio;
      }
      if (profileRolesEl && formRoles) {
        profileRolesEl.textContent = nextPayload.roles;
      }
      if (profilePortfolioEl && nextPayload.portfolio) {
        profilePortfolioEl.setAttribute("href", nextPayload.portfolio);
        const linkSpan = profilePortfolioEl.querySelector("span");
        if (linkSpan) {
          linkSpan.textContent = nextPayload.portfolio.replace(/^https?:\/\//, "");
        }
      }

      updateCompletion();
      persistProfileState();
      closeEditDialog();
      showFeedback("Profile details updated successfully in this local preview. Changes are saved in your browser.");
    });
  }

  // ----------------------------------------------------
  // Skills Management (Add & Remove)
  // ----------------------------------------------------
  function updateSkillsCount() {
    if (skillsContainer && skillsCountEl) {
      const count = skillsContainer.querySelectorAll(".skill-chip").length;
      skillsCountEl.textContent = `${count} Skill${count === 1 ? "" : "s"}`;
    }
  }

  function createSkillChip(skillName) {
    const chip = document.createElement("span");
    chip.className = "skill-chip";
    chip.dataset.skill = skillName;

    const label = document.createElement("span");
    label.textContent = skillName;

    const removeBtn = document.createElement("button");
    removeBtn.type = "button";
    removeBtn.className = "skill-remove-btn";
    removeBtn.setAttribute("aria-label", `Remove ${skillName}`);
    removeBtn.dataset.removeSkill = "";
    removeBtn.textContent = "×";

    chip.appendChild(label);
    chip.appendChild(removeBtn);
    return chip;
  }

  function addSkill(skillName) {
    const cleanName = skillName.trim();
    if (!cleanName || !skillsContainer) return false;

    // Check for duplicate
    const existing = Array.from(
      skillsContainer.querySelectorAll(".skill-chip")
    ).some(
      (chip) => chip.dataset.skill.toLowerCase() === cleanName.toLowerCase()
    );

    if (existing) {
      showFeedback(`"${cleanName}" is already listed in your skills.`);
      return false;
    }

    const chip = createSkillChip(cleanName);
    skillsContainer.appendChild(chip);
    updateSkillsCount();
    persistProfileState();
    showFeedback(`Added "${cleanName}" to your skills. Skill saved in your browser.`);
    return true;
  }

  if (skillAddForm && newSkillInput) {
    skillAddForm.addEventListener("submit", (event) => {
      event.preventDefault();
      const val = newSkillInput.value.trim();
      if (val) {
        if (addSkill(val)) {
          newSkillInput.value = "";
          newSkillInput.focus();
        }
      }
    });
  }

  if (skillsContainer) {
    skillsContainer.addEventListener("click", (event) => {
      const removeBtn = event.target.closest("[data-remove-skill]");
      if (removeBtn) {
        const chip = removeBtn.closest(".skill-chip");
        if (chip) {
          const name = chip.dataset.skill || chip.textContent.replace("×", "").trim();
          chip.remove();
          updateSkillsCount();
          persistProfileState();
          showFeedback(`Removed "${name}" from your skills. Change saved in your browser.`);
        }
      }
    });
  }

  // ----------------------------------------------------
  // AI-Style Suggestions
  // ----------------------------------------------------
  if (addSuggestedSkillsBtn) {
    addSuggestedSkillsBtn.addEventListener("click", () => {
      addSkill("Go");
      addSkill("Microservices");
      addSuggestedSkillsBtn.disabled = true;
      addSuggestedSkillsBtn.textContent = "Skills Added ✓";
      showFeedback(
        "Suggested skills ('Go' & 'Microservices') added to your profile (local preview)."
      );
    });
  }

  if (explainSuggestionBtn) {
    explainSuggestionBtn.addEventListener("click", () => {
      showFeedback(
        "Why this suggestion: Senior alumni mentors in Cloud Architecture frequently look for students with Go and Microservices experience."
      );
    });
  }

  if (dismissSuggestionBtn && aiFeedbackPanel) {
    dismissSuggestionBtn.addEventListener("click", () => {
      aiFeedbackPanel.hidden = true;
      showFeedback("Profile suggestion dismissed for this session.");
    });
  }

  // ----------------------------------------------------
  // Privacy Settings Toggles
  // ----------------------------------------------------
  privacyToggles.forEach((checkbox) => {
    checkbox.addEventListener("change", () => {
      const labelStrong = checkbox.closest(".privacy-option")?.querySelector("strong");
      const name = labelStrong ? labelStrong.textContent.trim() : "Setting";
      const status = checkbox.checked ? "enabled" : "disabled";
      showFeedback(`Privacy setting "${name}" ${status} in this local preview.`);
    });
  });

  // ----------------------------------------------------
  // Share Profile Action
  // ----------------------------------------------------
  if (shareBtn) {
    shareBtn.addEventListener("click", () => {
      showFeedback(
        "Public profile link (https://alumnilink.knust.edu.gh/alex-morgan) copied to clipboard in this local preview."
      );
    });
  }

  // ----------------------------------------------------
  // Profile Search Filtering
  // ----------------------------------------------------
  if (profileSearchInput) {
    profileSearchInput.addEventListener("input", () => {
      const query = profileSearchInput.value.trim().toLowerCase();
      const sections = document.querySelectorAll(".profile-section, .ai-feedback-card, .profile-completion");

      let matchCount = 0;
      sections.forEach((sec) => {
        const text = sec.textContent.toLowerCase();
        const matches = !query || text.includes(query);
        sec.style.opacity = matches ? "1" : "0.35";
        if (matches && query) matchCount++;
      });

      if (query) {
        showFeedback(`Highlighting ${matchCount} profile section${matchCount === 1 ? "" : "s"} matching "${query}".`);
      } else {
        sections.forEach((sec) => (sec.style.opacity = "1"));
      }
    });
  }


  // ----------------------------------------------------
  // Phase 3 Task 2: Career Goals & Milestones
  // ----------------------------------------------------
  const goalsListEl = document.querySelector("[data-goals-list]");
  const goalsEmptyEl = document.querySelector("[data-goals-empty]");
  const goalsSummaryEl = document.querySelector("[data-goals-summary]");
  const addGoalBtn = document.querySelector("[data-add-goal-btn]");

  const goalDialog = document.querySelector("[data-goal-dialog]");
  const goalDialogTitle = document.querySelector("[data-goal-dialog-title]");
  const goalForm = document.querySelector("[data-goal-form]");
  const goalFormError = document.querySelector("[data-goal-form-error]");

  const milestoneDialog = document.querySelector("[data-milestone-dialog]");
  const milestoneDialogTitle = document.querySelector("[data-milestone-dialog-title]");
  const milestoneForm = document.querySelector("[data-milestone-form]");
  const milestoneFormError = document.querySelector("[data-milestone-form-error]");

  let editingGoalId = null;
  let milestoneTargetGoalId = null;
  let editingMilestoneId = null;

  function computeGoalProgress(goal) {
    const ms = Array.isArray(goal.milestones) ? goal.milestones : [];
    if (ms.length === 0) return goal.completed ? 100 : 0;
    const doneCount = ms.filter((m) => m.completed).length;
    return Math.round((doneCount / ms.length) * 100);
  }

  function renderGoals() {
    if (!goalsListEl) return;
    goalsListEl.replaceChildren();

    if (goalsEmptyEl) goalsEmptyEl.hidden = profileGoals.length > 0;
    const completedGoals = profileGoals.filter((g) => g.completed || computeGoalProgress(g) === 100).length;
    if (goalsSummaryEl) {
      goalsSummaryEl.textContent = profileGoals.length
        ? `${completedGoals} of ${profileGoals.length} goal${profileGoals.length === 1 ? "" : "s"} completed (saved locally in this browser)`
        : "No goals saved in this browser preview.";
    }

    profileGoals.forEach((goal) => {
      const progress = computeGoalProgress(goal);
      const isDone = goal.completed || (goal.milestones && goal.milestones.length > 0 && progress === 100);

      const card = document.createElement("article");
      card.className = "goal-tracker-card" + (isDone ? " goal-tracker-card--completed" : "");
      card.dataset.goalId = goal.id;

      const top = document.createElement("div");
      top.className = "goal-tracker-card__top";

      const info = document.createElement("div");
      const titleRow = document.createElement("div");
      titleRow.className = "goal-tracker-card__title-row";
      const h4 = document.createElement("h4");
      h4.className = "goal-tracker-card__title";
      h4.textContent = goal.title;
      const badge = document.createElement("span");
      badge.className = "goal-status-badge" + (isDone ? " goal-status-badge--done" : "");
      badge.textContent = isDone ? "Completed" : "In Progress";
      titleRow.append(h4, badge);
      info.append(titleRow);

      if (goal.targetDate) {
        const meta = document.createElement("p");
        meta.className = "goal-tracker-card__meta";
        meta.textContent = "Target date: " + goal.targetDate;
        info.append(meta);
      }

      const actions = document.createElement("div");
      actions.className = "goal-tracker-card__actions";

      const toggleBtn = document.createElement("button");
      toggleBtn.type = "button";
      toggleBtn.className = "goal-mini-btn";
      toggleBtn.dataset.goalAction = "toggle-complete";
      toggleBtn.dataset.goalId = goal.id;
      toggleBtn.textContent = isDone ? "Reopen" : "Mark Complete";

      const editBtn = document.createElement("button");
      editBtn.type = "button";
      editBtn.className = "goal-mini-btn";
      editBtn.dataset.goalAction = "edit";
      editBtn.dataset.goalId = goal.id;
      editBtn.textContent = "Edit";

      const delBtn = document.createElement("button");
      delBtn.type = "button";
      delBtn.className = "goal-mini-btn goal-mini-btn--danger";
      delBtn.dataset.goalAction = "delete";
      delBtn.dataset.goalId = goal.id;
      delBtn.textContent = "Delete";

      actions.append(toggleBtn, editBtn, delBtn);
      top.append(info, actions);

      const progWrap = document.createElement("div");
      progWrap.className = "goal-progress";
      const progLabel = document.createElement("div");
      progLabel.className = "goal-progress__label";
      const msListData = Array.isArray(goal.milestones) ? goal.milestones : [];
      const doneMs = msListData.filter((m) => m.completed).length;
      const progText = document.createElement("span");
      progText.textContent = msListData.length
        ? `${doneMs} of ${msListData.length} milestone${msListData.length === 1 ? "" : "s"} completed`
        : (isDone ? "Goal completed" : "No milestones yet");
      const progPct = document.createElement("strong");
      progPct.textContent = progress + "%";
      progLabel.append(progText, progPct);

      const progBar = document.createElement("div");
      progBar.className = "goal-progress__bar";
      progBar.setAttribute("role", "progressbar");
      progBar.setAttribute("aria-valuemin", "0");
      progBar.setAttribute("aria-valuemax", "100");
      progBar.setAttribute("aria-valuenow", String(progress));
      const progFill = document.createElement("div");
      progFill.className = "goal-progress__fill";
      progFill.style.width = progress + "%";
      progBar.append(progFill);
      progWrap.append(progLabel, progBar);

      const msSection = document.createElement("div");
      msSection.className = "milestone-section";
      const msHeader = document.createElement("div");
      msHeader.className = "milestone-section__header";
      const msHeading = document.createElement("span");
      msHeading.className = "milestone-section__title";
      msHeading.textContent = "Milestones";
      const addMsBtn = document.createElement("button");
      addMsBtn.type = "button";
      addMsBtn.className = "goal-mini-btn";
      addMsBtn.dataset.goalAction = "add-milestone";
      addMsBtn.dataset.goalId = goal.id;
      addMsBtn.textContent = "+ Add Milestone";
      msHeader.append(msHeading, addMsBtn);
      msSection.append(msHeader);

      if (msListData.length > 0) {
        const ul = document.createElement("ul");
        ul.className = "milestone-list";
        msListData.forEach((ms) => {
          const li = document.createElement("li");
          li.className = "milestone-item";

          const label = document.createElement("label");
          label.className = "milestone-item__label" + (ms.completed ? " milestone-item__label--done" : "");
          const cb = document.createElement("input");
          cb.type = "checkbox";
          cb.checked = Boolean(ms.completed);
          cb.dataset.milestoneAction = "toggle";
          cb.dataset.goalId = goal.id;
          cb.dataset.milestoneId = ms.id;
          const span = document.createElement("span");
          span.textContent = ms.title;
          label.append(cb, span);

          const msActions = document.createElement("div");
          msActions.className = "milestone-item__actions";
          const msEdit = document.createElement("button");
          msEdit.type = "button";
          msEdit.className = "goal-mini-btn";
          msEdit.dataset.milestoneAction = "edit";
          msEdit.dataset.goalId = goal.id;
          msEdit.dataset.milestoneId = ms.id;
          msEdit.textContent = "Edit";

          const msDel = document.createElement("button");
          msDel.type = "button";
          msDel.className = "goal-mini-btn goal-mini-btn--danger";
          msDel.dataset.milestoneAction = "delete";
          msDel.dataset.goalId = goal.id;
          msDel.dataset.milestoneId = ms.id;
          msDel.textContent = "Delete";

          msActions.append(msEdit, msDel);
          li.append(label, msActions);
          ul.append(li);
        });
        msSection.append(ul);
      }

      card.append(top, progWrap, msSection);
      goalsListEl.append(card);
    });
  }

  function openGoalDialog(goalId) {
    if (!goalDialog || !goalForm) return;
    editingGoalId = goalId || null;
    if (goalFormError) { goalFormError.hidden = true; goalFormError.textContent = ""; }
    goalForm.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    if (editingGoalId) {
      const g = profileGoals.find((item) => item.id === editingGoalId);
      if (!g) return;
      if (goalDialogTitle) goalDialogTitle.textContent = "Edit Goal";
      goalForm.elements.title.value = g.title;
      goalForm.elements.targetDate.value = g.targetDate || "";
    } else {
      if (goalDialogTitle) goalDialogTitle.textContent = "Add Goal";
      goalForm.reset();
    }
    if (typeof goalDialog.showModal === "function") {
      goalDialog.showModal();
      goalForm.elements.title.focus();
    }
  }

  function openMilestoneDialog(goalId, milestoneId) {
    if (!milestoneDialog || !milestoneForm) return;
    milestoneTargetGoalId = goalId;
    editingMilestoneId = milestoneId || null;
    if (milestoneFormError) { milestoneFormError.hidden = true; milestoneFormError.textContent = ""; }
    milestoneForm.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    if (editingMilestoneId) {
      const g = profileGoals.find((item) => item.id === goalId);
      const m = g && Array.isArray(g.milestones) ? g.milestones.find((item) => item.id === editingMilestoneId) : null;
      if (!m) return;
      if (milestoneDialogTitle) milestoneDialogTitle.textContent = "Edit Milestone";
      milestoneForm.elements.title.value = m.title;
    } else {
      if (milestoneDialogTitle) milestoneDialogTitle.textContent = "Add Milestone";
      milestoneForm.reset();
    }
    if (typeof milestoneDialog.showModal === "function") {
      milestoneDialog.showModal();
      milestoneForm.elements.title.focus();
    }
  }

  if (addGoalBtn) {
    addGoalBtn.addEventListener("click", () => openGoalDialog(null));
  }

  document.querySelectorAll("[data-goal-dialog-close]").forEach((btn) => {
    btn.addEventListener("click", () => { if (goalDialog && goalDialog.open) goalDialog.close(); });
  });

  document.querySelectorAll("[data-milestone-dialog-close]").forEach((btn) => {
    btn.addEventListener("click", () => { if (milestoneDialog && milestoneDialog.open) milestoneDialog.close(); });
  });

  if (goalForm) {
    goalForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (goalFormError) { goalFormError.hidden = true; goalFormError.textContent = ""; }
      const titleEl = goalForm.elements.title;
      const dateEl = goalForm.elements.targetDate;
      titleEl.removeAttribute("aria-invalid");
      dateEl.removeAttribute("aria-invalid");

      const title = titleEl.value.trim();
      const targetDate = dateEl.value.trim();
      if (title.length < 2) {
        titleEl.setAttribute("aria-invalid", "true");
        if (goalFormError) {
          goalFormError.textContent = "Please enter a goal title of at least 2 characters.";
          goalFormError.hidden = false;
        }
        titleEl.focus();
        return;
      }
      if (targetDate && !/^\d{4}-\d{2}-\d{2}$/.test(targetDate)) {
        dateEl.setAttribute("aria-invalid", "true");
        if (goalFormError) {
          goalFormError.textContent = "Please enter a valid target date.";
          goalFormError.hidden = false;
        }
        dateEl.focus();
        return;
      }

      if (editingGoalId) {
        const g = profileGoals.find((item) => item.id === editingGoalId);
        if (g) {
          g.title = title;
          g.targetDate = targetDate;
          showFeedback(`Goal "${title}" updated locally in this browser.`);
        }
      } else {
        profileGoals.push({
          id: makeUniqueId("goal"),
          title,
          targetDate,
          completed: false,
          milestones: []
        });
        showFeedback(`Goal "${title}" added locally in this browser.`);
      }
      persistProfileState();
      renderGoals();
      if (goalDialog && goalDialog.open) goalDialog.close();
    });
  }

  if (milestoneForm) {
    milestoneForm.addEventListener("submit", (event) => {
      event.preventDefault();
      if (milestoneFormError) { milestoneFormError.hidden = true; milestoneFormError.textContent = ""; }
      const titleEl = milestoneForm.elements.title;
      titleEl.removeAttribute("aria-invalid");
      const title = titleEl.value.trim();
      if (title.length < 2) {
        titleEl.setAttribute("aria-invalid", "true");
        if (milestoneFormError) {
          milestoneFormError.textContent = "Please enter a milestone title of at least 2 characters.";
          milestoneFormError.hidden = false;
        }
        titleEl.focus();
        return;
      }

      const g = profileGoals.find((item) => item.id === milestoneTargetGoalId);
      if (!g) return;
      if (!Array.isArray(g.milestones)) g.milestones = [];

      if (editingMilestoneId) {
        const m = g.milestones.find((item) => item.id === editingMilestoneId);
        if (m) {
          m.title = title;
          showFeedback(`Milestone "${title}" updated locally in this browser.`);
        }
      } else {
        g.milestones.push({
          id: makeUniqueId("ms"),
          title,
          completed: false
        });
        g.completed = false;
        showFeedback(`Milestone "${title}" added locally in this browser.`);
      }
      persistProfileState();
      renderGoals();
      if (milestoneDialog && milestoneDialog.open) milestoneDialog.close();
    });
  }

  if (goalsListEl) {
    goalsListEl.addEventListener("click", (event) => {
      const goalBtn = event.target.closest("[data-goal-action]");
      if (goalBtn) {
        const action = goalBtn.dataset.goalAction;
        const goalId = goalBtn.dataset.goalId;
        const idx = profileGoals.findIndex((item) => item.id === goalId);
        if (idx < 0) return;
        const goal = profileGoals[idx];

        if (action === "toggle-complete") {
          const currentlyDone = goal.completed || (goal.milestones && goal.milestones.length > 0 && computeGoalProgress(goal) === 100);
          const nextDone = !currentlyDone;
          goal.completed = nextDone;
          if (Array.isArray(goal.milestones)) {
            goal.milestones.forEach((m) => { m.completed = nextDone; });
          }
          persistProfileState();
          renderGoals();
          showFeedback(`Goal "${goal.title}" marked as ${nextDone ? "completed" : "in progress"} locally.`);
        } else if (action === "edit") {
          openGoalDialog(goalId);
        } else if (action === "delete") {
          profileGoals.splice(idx, 1);
          persistProfileState();
          renderGoals();
          showFeedback(`Goal "${goal.title}" deleted locally in this browser.`);
        } else if (action === "add-milestone") {
          openMilestoneDialog(goalId, null);
        }
        return;
      }

      const msBtn = event.target.closest("button[data-milestone-action]");
      if (msBtn) {
        const action = msBtn.dataset.milestoneAction;
        const goalId = msBtn.dataset.goalId;
        const msId = msBtn.dataset.milestoneId;
        const goal = profileGoals.find((item) => item.id === goalId);
        if (!goal || !Array.isArray(goal.milestones)) return;
        const mIdx = goal.milestones.findIndex((item) => item.id === msId);
        if (mIdx < 0) return;

        if (action === "edit") {
          openMilestoneDialog(goalId, msId);
        } else if (action === "delete") {
          const removed = goal.milestones.splice(mIdx, 1)[0];
          goal.completed = goal.milestones.length > 0 && goal.milestones.every((m) => m.completed);
          persistProfileState();
          renderGoals();
          showFeedback(`Milestone "${removed.title}" deleted locally in this browser.`);
        }
      }
    });

    goalsListEl.addEventListener("change", (event) => {
      const cb = event.target.closest('input[type="checkbox"][data-milestone-action="toggle"]');
      if (!cb) return;
      const goal = profileGoals.find((item) => item.id === cb.dataset.goalId);
      if (!goal || !Array.isArray(goal.milestones)) return;
      const ms = goal.milestones.find((item) => item.id === cb.dataset.milestoneId);
      if (!ms) return;
      ms.completed = cb.checked;
      goal.completed = goal.milestones.length > 0 && goal.milestones.every((m) => m.completed);
      persistProfileState();
      renderGoals();
      showFeedback(`Milestone "${ms.title}" marked as ${ms.completed ? "completed" : "incomplete"} locally.`);
    });
  }

  // Initialize count and completion
  loadProfileState();
  renderGoals();
  updateSkillsCount();
  updateCompletion();

  // Service initialization — load and save profile when configured
  if (window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.profile) {
    if (window.AlumniLinkConfig && window.AlumniLinkConfig.apiBaseUrl) {
      // Load profile on page load
      window.AlumniLink.services.profile.getProfile()
        .then(data => {
          if (data) {
            // Update profile UI elements with backend data
            if (data.fullName && profileNameEl) {
              profileNameEl.textContent = data.fullName;
            }
            if (data.headline && profileHeadlineEl) {
              profileHeadlineEl.textContent = data.headline;
            }
            if (data.location && profileLocationEl) {
              profileLocationEl.textContent = data.location;
            }
            if (data.bio && profileBioEl) {
              profileBioEl.textContent = data.bio;
            }
            if (data.roles && profileRolesEl) {
              profileRolesEl.textContent = data.roles;
            }
            updateCompletion();
          }
        })
        .catch(err => {
          console.warn("[AlumniLink Profile] Could not load profile:", err);
        });
    }
  }

  updateSkillsCount();
  updateCompletion();
});
