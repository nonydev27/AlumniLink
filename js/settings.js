
/* =========================================
   ALUMNILINK - SETTINGS PAGE
   Local preview interactions only.
   No data is sent to a server or saved.
   ========================================= */

document.addEventListener("DOMContentLoaded", () => {
  const settingsContent = document.querySelector(".settings-content");

  if (!settingsContent) {
    return;
  }

  const menuItems = Array.from(
    document.querySelectorAll("[data-settings-tab]")
  );

  const panels = Array.from(
    document.querySelectorAll("[data-settings-panel]")
  );

  const searchInput = document.querySelector("[data-settings-search]");
  const emptyState = document.querySelector("[data-settings-empty]");
  const liveMessage = document.querySelector("[data-settings-live]");

  const dialog = document.querySelector("[data-settings-dialog]");
  const dialogTitle = dialog?.querySelector("[data-dialog-title]");
  const dialogMessage = dialog?.querySelector("[data-dialog-message]");
  const dialogCancel = dialog?.querySelector("[data-dialog-cancel]");
  const dialogConfirm = dialog?.querySelector("[data-dialog-confirm]");

  const saveButton = document.querySelector("[data-settings-save]");
  const discardButton = document.querySelector("[data-settings-discard]");

  let activeTab = "account";
  let pendingAction = null;

  /*
   * Keep the original control values so the user
   * can discard temporary changes.
   */

  const originalCheckboxValues = new Map();

  document.querySelectorAll("[data-preview-toggle]").forEach((control) => {
    originalCheckboxValues.set(control, control.checked);
  });

  const originalRadioValues = new Map();

  document.querySelectorAll(
    'input[name="display-density"], input[name="display-contrast"]'
  ).forEach((control) => {
    if (control.checked) {
      originalRadioValues.set(control.name, control.value);
    }
  });

  /*
   * LIVE ANNOUNCEMENTS
   */

  function announce(message) {
    if (!liveMessage) return;

    liveMessage.textContent = message;
  }

  /*
   * SWITCH BETWEEN SETTINGS SECTIONS
   */

  function showPanel(tabName) {
    const targetPanel = panels.find(
      (panel) => panel.dataset.settingsPanel === tabName
    );

    if (!targetPanel) return;

    activeTab = tabName;

    panels.forEach((panel) => {
      const isActive = panel === targetPanel;

      panel.hidden = !isActive;
      panel.classList.toggle("is-visible", isActive);
    });

    menuItems.forEach((item) => {
      const isActive = item.dataset.settingsTab === tabName;

      item.classList.toggle("is-active", isActive);

      if (isActive) {
        item.setAttribute("aria-current", "page");
      } else {
        item.removeAttribute("aria-current");
      }
    });

    if (searchInput) {
      searchInput.value = "";
    }

    clearSearch();

    announce(
      `${targetPanel.querySelector("h2")?.textContent || "Settings"} section opened.`
    );
  }

  menuItems.forEach((item) => {
    item.addEventListener("click", () => {
      showPanel(item.dataset.settingsTab);
    });
  });

  /*
   * SEARCH SETTINGS
   */

  function clearSearch() {
    panels.forEach((panel) => {
      panel.querySelectorAll("[data-searchable]").forEach((item) => {
        item.hidden = false;
      });
    });

    if (emptyState) {
      emptyState.hidden = true;
    }
  }

  function searchSettings(searchTerm) {
    const query = searchTerm.trim().toLowerCase();

    if (!query) {
      clearSearch();
      return;
    }

    let matches = 0;

    panels.forEach((panel) => {
      panel.querySelectorAll("[data-searchable]").forEach((item) => {
        const text = item.textContent.toLowerCase();
        const isMatch = text.includes(query);

        item.hidden = !isMatch;

        if (isMatch) {
          matches++;
        }
      });
    });

    if (emptyState) {
      emptyState.hidden = matches > 0;
    }

    announce(
      matches > 0
        ? `${matches} matching settings found.`
        : "No matching settings found."
    );
  }

  searchInput?.addEventListener("input", (event) => {
    searchSettings(event.target.value);
  });

  /*
   * PREVIEW DIALOG
   */

  const actionMessages = {
    email: {
      title: "Institutional email",
      message:
        "Your institutional email is managed through KNUST Google Workspace. Changes must be handled through your institution."
    },

    handle: {
      title: "Edit handle",
      message:
        "Handle editing is displayed as a preview only. No account information will be changed."
    },

    alumni: {
      title: "Request alumni status",
      message:
        "This preview does not submit an alumni status request. Your student status remains unchanged."
    },

    deactivate: {
      title: "Deactivate profile",
      message:
        "This is only a preview. Your profile, account and mentorship history will not be hidden, deactivated or deleted."
    }
  };

  function openPreviewDialog(action) {
    const content = actionMessages[action];

    if (!content || !dialog) {
      announce("This action is unavailable in preview mode.");
      return;
    }

    pendingAction = action;

    if (dialogTitle) {
      dialogTitle.textContent = content.title;
    }

    if (dialogMessage) {
      dialogMessage.textContent = content.message;
    }

    if (dialogConfirm) {
      dialogConfirm.textContent =
        action === "deactivate" ? "Close preview" : "Got it";
    }

    if (typeof dialog.showModal === "function") {
      dialog.showModal();
    } else {
      announce(content.message);
    }
  }

  document.querySelectorAll("[data-preview-action]").forEach((button) => {
    button.addEventListener("click", () => {
      openPreviewDialog(button.dataset.previewAction);
    });
  });

  function closeDialog() {
    if (dialog?.open) {
      dialog.close();
    }

    pendingAction = null;
  }

  dialogCancel?.addEventListener("click", closeDialog);

  dialogConfirm?.addEventListener("click", () => {
    const action = pendingAction;

    closeDialog();

    if (action === "deactivate") {
      announce(
        "Preview closed. Your account and profile have not been changed."
      );
    } else {
      announce("Preview acknowledged. No account changes were made.");
    }
  });

  dialog?.addEventListener("click", (event) => {
    if (event.target === dialog) {
      closeDialog();
    }
  });

  /*
   * SAVE BUTTON
   *
   * This is a preview, so nothing is sent
   * to a server or permanently saved.
   */

  function isBackendConfigured() {
    if (window.AlumniLink && typeof window.AlumniLink.isBackendConfigured === "function") {
      return window.AlumniLink.isBackendConfigured();
    }
    return Boolean(window.AlumniLinkConfig && typeof window.AlumniLinkConfig.apiBaseUrl === "string" && window.AlumniLinkConfig.apiBaseUrl.trim());
  }

  let isSavingSettings = false;
  saveButton?.addEventListener("click", async () => {
    if (isSavingSettings) return;

    if (isBackendConfigured() && window.AlumniLink?.services?.settings) {
      const toggles = {};
      document.querySelectorAll("[data-preview-toggle]").forEach(function (control) {
        const key = getSettingKey(control);
        if (key) toggles[key] = control.checked;
      });
      let density = "comfortable";
      let contrast = "normal";
      document.querySelectorAll('input[name="display-density"]').forEach(function (r) {
        if (r.checked) density = r.value;
      });
      document.querySelectorAll('input[name="display-contrast"]').forEach(function (r) {
        if (r.checked) contrast = r.value;
      });

      isSavingSettings = true;
      const utils = window.AlumniLink && window.AlumniLink.utils;
      if (utils) utils.setButtonLoading(saveButton, true, "Saving...");
      try {
        await window.AlumniLink.services.settings.updateSettings({ toggles, density, contrast });
        announce("Settings saved.");
      } catch (err) {
        announce((err && err.message) || "Failed to save settings. Please check your connection.");
      } finally {
        isSavingSettings = false;
        if (utils) utils.setButtonLoading(saveButton, false);
      }
      return;
    }

    persistSettingsState();
    announce(
      "Settings saved to your browser. Changes apply to this device only and are not sent to any server."
    );
  });

  /*
   * DISCARD TEMPORARY CHANGES
   */

  discardButton?.addEventListener("click", () => {
    originalCheckboxValues.forEach((originalValue, control) => {
      control.checked = originalValue;
    });

    originalRadioValues.forEach((originalValue, groupName) => {
      document.querySelectorAll(
        `input[name="${groupName}"]`
      ).forEach((control) => {
        control.checked = control.value === originalValue;
      });
    });

    settingsContent.classList.remove(
      "settings-density-compact",
      "settings-high-contrast"
    );

    announce("Temporary settings have been reset to their original values.");
  });

  /*
   * APPEARANCE SETTINGS
   *
   * These changes affect only this Settings page.
   */

  document.querySelectorAll(
    'input[name="display-density"]'
  ).forEach((control) => {
    control.addEventListener("change", () => {
      settingsContent.classList.toggle(
        "settings-density-compact",
        control.value === "compact" && control.checked
      );

      persistSettingsState();
      announce(
        control.value === "compact"
          ? "Compact display density enabled for this page."
          : "Comfortable display density enabled for this page."
      );
    });
  });

  document.querySelectorAll(
    'input[name="display-contrast"]'
  ).forEach((control) => {
    control.addEventListener("change", () => {
      settingsContent.classList.toggle(
        "settings-high-contrast",
        control.value === "high" && control.checked
      );

      persistSettingsState();
      announce(
        control.value === "high"
          ? "High contrast enabled for this page."
          : "Normal contrast enabled for this page."
      );
    });
  });

  /*
   * PRIVACY AND NOTIFICATION SWITCHES
   */

  document.querySelectorAll("[data-preview-toggle]").forEach((control) => {
    control.addEventListener("change", () => {
      const settingName =
        control.closest(".settings-toggle-row")?.querySelector("strong")
          ?.textContent ||
        control.closest(".settings-two-factor-card")?.querySelector("h3")
          ?.textContent ||
        "Setting";

      persistSettingsState();
      announce(
        `${settingName}: ${control.checked ? "enabled" : "disabled"}. Change saved in your browser.`
      );
    });
  });


  // ------------------------------------------------------------------ //
  // Phase 2: Settings localStorage Persistence
  // Key: alumnilink_settings_state
  // Stores: { toggles: {}, density: string, contrast: string }
  // ------------------------------------------------------------------ //
  var SETTINGS_KEY = "alumnilink_settings_state";

  function getSettingKey(control) {
    var rowLabel = control.closest(".settings-toggle-row") &&
      control.closest(".settings-toggle-row").querySelector("strong");
    if (rowLabel) return rowLabel.textContent.trim();
    var cardLabel = control.closest(".settings-two-factor-card") &&
      control.closest(".settings-two-factor-card").querySelector("h3");
    if (cardLabel) return cardLabel.textContent.trim();
    return control.id || control.name || "";
  }

  function persistSettingsState() {
    try {
      var toggles = {};
      document.querySelectorAll("[data-preview-toggle]").forEach(function(control) {
        var key = getSettingKey(control);
        if (key) toggles[key] = control.checked;
      });
      var density = "comfortable";
      var contrast = "normal";
      document.querySelectorAll('input[name="display-density"]').forEach(function(r) {
        if (r.checked) density = r.value;
      });
      document.querySelectorAll('input[name="display-contrast"]').forEach(function(r) {
        if (r.checked) contrast = r.value;
      });
      localStorage.setItem(SETTINGS_KEY, JSON.stringify({ toggles: toggles, density: density, contrast: contrast }));
    } catch (e) {}
  }

  function loadSettingsState() {
    try {
      var raw = localStorage.getItem(SETTINGS_KEY);
      if (!raw) return;
      var saved = JSON.parse(raw);
      if (!saved) return;
      if (saved.toggles && typeof saved.toggles === "object") {
        document.querySelectorAll("[data-preview-toggle]").forEach(function(control) {
          var key = getSettingKey(control);
          if (key && Object.prototype.hasOwnProperty.call(saved.toggles, key)) {
            control.checked = Boolean(saved.toggles[key]);
            originalCheckboxValues.set(control, control.checked);
          }
        });
      }
      if (saved.density) {
        document.querySelectorAll('input[name="display-density"]').forEach(function(r) {
          r.checked = r.value === saved.density;
        });
        if (settingsContent) settingsContent.classList.toggle("settings-density-compact", saved.density === "compact");
      }
      if (saved.contrast) {
        document.querySelectorAll('input[name="display-contrast"]').forEach(function(r) {
          r.checked = r.value === saved.contrast;
        });
        if (settingsContent) settingsContent.classList.toggle("settings-high-contrast", saved.contrast === "high");
      }
    } catch (e) {}
  }


  /*
   * CHANGE PASSWORD FORM (SECURITY TAB)
   * Note: Passwords are never logged or stored in localStorage/sessionStorage.
   */
  const passwordForm = document.querySelector("[data-password-form]");
  const passwordError = document.querySelector("[data-password-error]");
  const passwordStatus = document.querySelector("[data-password-status]");
  const passwordSubmitBtn = document.querySelector("[data-password-submit]");
  let isSubmittingPassword = false;

  document.querySelectorAll("[data-toggle-password]").forEach((btn) => {
    btn.addEventListener("click", () => {
      const targetId = btn.dataset.togglePassword;
      const input = targetId ? document.getElementById(targetId) : null;
      if (!input) return;
      const show = input.type === "password";
      input.type = show ? "text" : "password";
      btn.setAttribute("aria-pressed", String(show));
      btn.textContent = show ? "Hide" : "Show";
      btn.setAttribute("aria-label", (show ? "Hide " : "Show ") + targetId.replace("-", " "));
    });
  });

  function clearPasswordFeedback() {
    if (passwordError) { passwordError.hidden = true; passwordError.textContent = ""; }
    if (passwordStatus) { passwordStatus.hidden = true; passwordStatus.textContent = ""; }
    if (passwordForm) {
      passwordForm.querySelectorAll("[aria-invalid]").forEach((el) => el.removeAttribute("aria-invalid"));
    }
  }

  function validatePasswordForm(form) {
    const currentEl = form.elements.currentPassword;
    const newEl = form.elements.newPassword;
    const confirmEl = form.elements.confirmPassword;

    const currentPassword = currentEl.value;
    const newPassword = newEl.value;
    const confirmPassword = confirmEl.value;

    const errors = [];
    let firstInvalid = null;
    function fail(el, msg) {
      el.setAttribute("aria-invalid", "true");
      if (!firstInvalid) firstInvalid = el;
      errors.push(msg);
    }

    if (!currentPassword) {
      fail(currentEl, "Please enter your current password.");
    }
    if (!newPassword) {
      fail(newEl, "Please enter a new password.");
    } else if (
      newPassword.length < 8 ||
      !/[A-Z]/.test(newPassword) ||
      !/[a-z]/.test(newPassword) ||
      !/[0-9]/.test(newPassword)
    ) {
      fail(newEl, "New password must be at least 8 characters and include uppercase, lowercase, and a number.");
    } else if (currentPassword && newPassword === currentPassword) {
      fail(newEl, "New password must be different from your current password.");
    }

    if (!confirmPassword) {
      fail(confirmEl, "Please confirm your new password.");
    } else if (newPassword && confirmPassword !== newPassword) {
      fail(confirmEl, "Password confirmation does not match the new password.");
    }

    return {
      valid: errors.length === 0,
      errors,
      firstInvalid,
      currentPassword,
      newPassword
    };
  }

  if (passwordForm) {
    passwordForm.addEventListener("submit", async (event) => {
      event.preventDefault();
      if (isSubmittingPassword) return;
      clearPasswordFeedback();

      const check = validatePasswordForm(passwordForm);
      if (!check.valid) {
        if (passwordError) {
          passwordError.textContent = check.errors[0];
          passwordError.hidden = false;
        }
        if (check.firstInvalid) check.firstInvalid.focus();
        announce(check.errors[0]);
        return;
      }

      const service = window.AlumniLink && window.AlumniLink.services && window.AlumniLink.services.settings;
      if (!service || typeof service.changePassword !== "function") {
        if (passwordError) {
          passwordError.textContent = "Settings service is unavailable. Password was not changed.";
          passwordError.hidden = false;
        }
        return;
      }

      isSubmittingPassword = true;
      const utils = window.AlumniLink && window.AlumniLink.utils;
      if (utils && passwordSubmitBtn) utils.setButtonLoading(passwordSubmitBtn, true, "Updating...");

      try {
        const res = await service.changePassword({
          currentPassword: check.currentPassword,
          newPassword: check.newPassword
        });
        passwordForm.reset();
        if (passwordStatus) {
          passwordStatus.textContent = (res && res.message) || "Your password has been updated.";
          passwordStatus.hidden = false;
        }
        announce("Your password has been updated.");
      } catch (err) {
        const msg = (err && err.message) || "Unable to update password. Please verify your current password and try again.";
        if (passwordError) {
          passwordError.textContent = msg;
          passwordError.hidden = false;
        }
        announce(msg);
      } finally {
        isSubmittingPassword = false;
        if (utils && passwordSubmitBtn) utils.setButtonLoading(passwordSubmitBtn, false);
      }
    });
  }

  /*
   * INITIAL PAGE STATE
   */

  loadSettingsState();
  showPanel("account");

});
