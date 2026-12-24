/**
 * AlumniLink — Messages Service
 * Interface for fetching conversation lists, retrieving message histories, and sending messages.
 * Integrates with localStorage ("alumnilink_messages_data") in demo mode and REST endpoints when apiBaseUrl is configured.
 */
(function () {
  "use strict";

  window.AlumniLink = window.AlumniLink || {};
  window.AlumniLink.services = window.AlumniLink.services || {};

  const STORAGE_KEY = "alumnilink_messages_data";

  const ENDPOINTS = {
    GET_CONVERSATIONS: "/api/v1/conversations",
    GET_MESSAGES: (id) => `/api/v1/conversations/${encodeURIComponent(id)}/messages`,
    SEND_MESSAGE: (id) => `/api/v1/conversations/${encodeURIComponent(id)}/messages`
  };

  /**
   * Helper: Retrieve conversations from localStorage, falling back to sampleData
   */
  function getLocalConversations() {
    try {
      const stored = localStorage.getItem(STORAGE_KEY);
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("[MessagesService] Failed to read from localStorage:", err);
    }

    const baseline = window.AlumniLink.sampleData?.conversations || [];
    const clone = JSON.parse(JSON.stringify(baseline));
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(clone));
    } catch (err) {
      console.warn("[MessagesService] Failed to initialize localStorage:", err);
    }
    return clone;
  }

  /**
   * Helper: Save conversations array to localStorage
   */
  function saveLocalConversations(convs) {
    if (!Array.isArray(convs)) return;
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(convs));
    } catch (err) {
      console.warn("[MessagesService] Failed to save to localStorage:", err);
    }
  }

  window.AlumniLink.services.messages = {
    STORAGE_KEY: STORAGE_KEY,
    endpoints: ENDPOINTS,

    getConversations: async function () {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.get(ENDPOINTS.GET_CONVERSATIONS);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        return getLocalConversations();
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    getMessages: async function (conversationId) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        return await client.get(ENDPOINTS.GET_MESSAGES(conversationId));
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        const convs = getLocalConversations();
        const found = convs.find((c) => c.id === conversationId);
        return found ? found.messages : [];
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    },

    saveConversations: function (convs) {
      saveLocalConversations(convs);
    },

    sendMessage: async function (conversationId, messageData) {
      const client = window.AlumniLink.apiClient;
      if (window.AlumniLinkConfig?.apiBaseUrl) {
        // Backend ready: pass FormData or JSON directly
        return await client.post(ENDPOINTS.SEND_MESSAGE(conversationId), messageData);
      }
      if (window.AlumniLinkConfig?.isDemoMode) {
        let text = "";
        let attachment = null;

        if (typeof FormData !== "undefined" && messageData instanceof FormData) {
          text = messageData.get("text") || "";
          const file = messageData.get("file");
          if (file && typeof file === "object" && file.name) {
            attachment = {
              name: file.name,
              size: file.size ? `${(file.size / (1024 * 1024)).toFixed(1)} MB` : "Sample size",
              type: file.type || "Document",
              isImage: file.type ? file.type.startsWith("image/") : false
            };
          }
        } else if (messageData && typeof messageData === "object") {
          text = messageData.text || "";
          attachment = messageData.attachment || null;
        }

        const newMsg = {
          id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
          sender: "Alex Morgan",
          time: new Date().toLocaleTimeString([], { hour: "numeric", minute: "2-digit" }),
          dateTime: new Date().toISOString(),
          text: text,
          outgoing: true,
          status: "Sent (Local Preview)",
          attachment: attachment
        };

        const convs = getLocalConversations();
        const conv = convs.find((c) => c.id === conversationId);
        if (conv) {
          conv.messages = conv.messages || [];
          conv.messages.push(newMsg);
          conv.preview = text || (attachment ? `[Attachment] ${attachment.name}` : "");
          conv.lastTime = "Just now";
          conv.unread = 0;
          saveLocalConversations(convs);
        }

        return { success: true, isPreview: true, message: newMsg, conversation: conv };
      }
      throw new client.ApiError("Backend API base URL not configured.", 0, "CONFIG_ERROR");
    }
  };
})();
