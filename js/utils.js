/**
 * AlumniLink — Shared Frontend Utilities
 * Reusable helper functions for DOM manipulation, accessibility, formatting and state.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};

  window.AlumniLink.utils = {
    /**
     * Safely escapes HTML special characters to prevent XSS when rendering strings.
     * @param {string} str - Raw input text
     * @returns {string} Escaped HTML string
     */
    escapeHtml: function (str) {
      if (str === null || str === undefined) return "";
      return String(str)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
    },

    /**
     * Formats an ISO date string into human-readable date.
     * @param {string|Date} dateVal - Date representation
     * @returns {string} Formatted date (e.g. "Nov 22, 2026")
     */
    formatDate: function (dateVal) {
      if (!dateVal) return "";
      const d = new Date(dateVal);
      if (isNaN(d.getTime())) return String(dateVal);
      return d.toLocaleDateString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric"
      });
    },

    /**
     * Formats a number with thousands separators.
     * @param {number} num
     * @returns {string}
     */
    formatNumber: function (num) {
      if (typeof num !== "number") return String(num || 0);
      return num.toLocaleString("en-US");
    },

    /**
     * Formats an amount as currency string.
     * @param {number} amount
     * @param {string} symbol
     * @returns {string}
     */
    formatCurrency: function (amount, symbol = "$") {
      if (typeof amount !== "number") return `${symbol}${amount || 0}`;
      return `${symbol}${amount.toLocaleString("en-US")}`;
    },

    /**
     * Debounces a function call by delay milliseconds.
     * Useful for search inputs to prevent excessive invocations.
     * @param {Function} func
     * @param {number} delayMs
     * @returns {Function}
     */
    debounce: function (func, delayMs = 250) {
      let timeoutId = null;
      return function (...args) {
        if (timeoutId) clearTimeout(timeoutId);
        timeoutId = setTimeout(() => {
          func.apply(this, args);
        }, delayMs);
      };
    },

    /**
     * Announces a message to screen readers via an accessible live region.
     * @param {HTMLElement|string} target - Element or CSS selector with role="status" / aria-live
     * @param {string} message - Message to announce
     */
    announceFeedback: function (target, message) {
      const el = typeof target === "string" ? document.querySelector(target) : target;
      if (!el) return;
      el.textContent = message;
      // Clear after delay if requested or leave visible depending on UI needs
    },

    /**
     * Sets loading state on an action button to prevent duplicate submissions.
     * @param {HTMLButtonElement} buttonEl
     * @param {boolean} isLoading
     * @param {string} loadingText
     */
    setButtonLoading: function (buttonEl, isLoading, loadingText = "Processing...") {
      if (!buttonEl) return;
      if (isLoading) {
        buttonEl.dataset.originalText = buttonEl.textContent;
        buttonEl.setAttribute("aria-busy", "true");
        buttonEl.disabled = true;
        buttonEl.textContent = loadingText;
      } else {
        buttonEl.removeAttribute("aria-busy");
        buttonEl.disabled = false;
        if (buttonEl.dataset.originalText) {
          buttonEl.textContent = buttonEl.dataset.originalText;
          delete buttonEl.dataset.originalText;
        }
      }
    },

    /**
     * Safely creates an element with attributes and text content.
     * @param {string} tag
     * @param {Object} attrs
     * @param {string|Array<Node>} children
     * @returns {HTMLElement}
     */
    createElement: function (tag, attrs = {}, children = null) {
      const el = document.createElement(tag);
      for (const [key, val] of Object.entries(attrs)) {
        if (key === "className") {
          el.className = val;
        } else if (key === "dataset") {
          for (const [dKey, dVal] of Object.entries(val)) {
            el.dataset[dKey] = dVal;
          }
        } else if (key.startsWith("on") && typeof val === "function") {
          el.addEventListener(key.slice(2).toLowerCase(), val);
        } else if (val !== null && val !== undefined && val !== false) {
          el.setAttribute(key, val === true ? "" : String(val));
        }
      }
      if (typeof children === "string") {
        el.textContent = children;
      } else if (Array.isArray(children)) {
        children.forEach(child => {
          if (child) el.appendChild(child);
        });
      }
      return el;
    }
  };


  // ------------------------------------------------------------------ //
  // Phase 2: Unified localStorage Persistence Utility
  // All AlumniLink pages use this shared helper for local state storage.
  // localStorage key convention: alumnilink_<feature>_<noun>
  // Note: This stores only serialisable state (no binary data, no credentials).
  // ------------------------------------------------------------------ //
  window.AlumniLink.storage = {
    /**
     * Safely reads and parses a JSON value from localStorage.
     * Returns defaultVal if the key is absent or the JSON is invalid.
     */
    get: function (key, defaultVal) {
      try {
        var val = localStorage.getItem(key);
        return val !== null ? JSON.parse(val) : defaultVal;
      } catch (e) {
        return defaultVal;
      }
    },

    /**
     * Safely serialises a value to JSON and writes it to localStorage.
     */
    set: function (key, value) {
      try {
        localStorage.setItem(key, JSON.stringify(value));
      } catch (e) {
        // localStorage unavailable or quota exceeded – degrade silently
      }
    },

    /**
     * Atomically reads, transforms and writes a localStorage value.
     * @param {string} key - localStorage key
     * @param {Function} updaterFn - receives current value, returns updated value
     * @param {*} defaultVal - fallback if key absent or invalid
     */
    update: function (key, updaterFn, defaultVal) {
      var current = this.get(key, defaultVal);
      var updated = updaterFn(current);
      this.set(key, updated);
      return updated;
    },

    /**
     * Removes a key from localStorage.
     */
    remove: function (key) {
      try {
        localStorage.removeItem(key);
      } catch (e) {}
    }
  };

})();
