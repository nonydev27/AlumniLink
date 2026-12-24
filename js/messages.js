(function () {
  "use strict";

  const defaultConversations = [
    {
      id: "kwame",
      name: "Kwame Mensah",
      initials: "KM",
      avatarStyle: "navy",
      role: "Senior Full-Stack Engineer",
      organization: "Paystack",
      alumni: "KNUST Computer Science, 2019",
      contactType: "mentor",
      isMentor: true,
      verified: true,
      online: true,
      location: "Accra",
      unread: 0,
      archived: false,
      lastTime: "10:42 AM",
      preview: "Sounds like a solid plan, Alex. Let's schedule a time.",
      suggestedReplies: [
        "Thursday at 4:30 PM works perfectly!",
        "Could we do Friday morning instead?",
        "Thanks, I'll send a calendar invite."
      ],
      messages: [
        {
          sender: "Kwame Mensah",
          time: "10:30 AM",
          dateTime: "2026-11-19T10:30:00",
          text: "That's very relevant work, Alex. What part of the project are you focusing on right now?",
          outgoing: false
        },
        {
          sender: "Alex Morgan",
          time: "10:35 AM",
          dateTime: "2026-11-19T10:35:00",
          text: "I'm building a small service to help student groups coordinate their events. I'm comparing a few approaches to keeping the data in sync.",
          outgoing: true,
          status: "Read · 10:38 AM",
          attachment: {
            name: "project-outline.pdf",
            size: "1.2 MB",
            type: "Sample document"
          }
        },
        {
          sender: "Kwame Mensah",
          time: "10:42 AM",
          dateTime: "2026-11-19T10:42:00",
          text: "Sounds like a solid plan, Alex. Start with the simplest workflow, then test it with a couple of students before adding complexity."
        }
      ]
    },
    {
      id: "akosua",
      name: "Akosua Agyeman",
      initials: "AA",
      avatarStyle: "coral",
      role: "Product Manager",
      organization: "Flutterwave",
      alumni: "University of Ghana, 2020",
      contactType: "alumni",
      isMentor: false,
      verified: true,
      online: true,
      location: "Accra",
      unread: 1,
      archived: false,
      lastTime: "9:48 AM",
      preview: "I can send over the event brief this afternoon.",
      suggestedReplies: [
        "That would be helpful, thank you!",
        "Great, I'll take a look this afternoon.",
        "Would tomorrow morning work?"
      ],
      messages: [
        {
          sender: "Akosua Agyeman",
          time: "9:48 AM",
          dateTime: "2026-11-19T09:48:00",
          text: "I can send over the event brief this afternoon. Let me know if there's a particular section you'd like me to include."
        },
        {
          sender: "Alex Morgan",
          time: "9:35 AM",
          dateTime: "2026-11-19T09:35:00",
          text: "Thanks for offering to share the product event brief.",
          outgoing: true,
          status: "Delivered"
        }
      ]
    },
    {
      id: "nana",
      name: "Nana Ama Serwah",
      initials: "NS",
      avatarStyle: "blue",
      role: "Corporate Counsel",
      organization: "Nyarko & Co.",
      alumni: "University of Ghana Law, 2017",
      contactType: "mentor",
      isMentor: true,
      verified: true,
      online: false,
      location: "Kumasi",
      unread: 2,
      archived: false,
      lastTime: "Yesterday",
      preview: "The internship applications usually open in January...",
      suggestedReplies: [
        "Thank you for the timeline!",
        "Could you share what to prepare?",
        "I'll make a note to check in then."
      ],
      messages: [
        {
          sender: "Nana Ama Serwah",
          time: "Yesterday · 4:10 PM",
          dateTime: "2026-11-18T16:10:00",
          text: "The internship applications usually open in January. Keep an eye on the careers page and have your CV ready."
        },
        {
          sender: "Alex Morgan",
          time: "Yesterday · 3:52 PM",
          dateTime: "2026-11-18T15:52:00",
          text: "Do you have any advice on when to start preparing an application?",
          outgoing: true,
          status: "Read"
        }
      ]
    },
    {
      id: "kofi",
      name: "Kofi Boateng",
      initials: "KB",
      avatarStyle: "navy",
      role: "Machine Learning Researcher",
      organization: "MEST Africa",
      alumni: "KNUST Computer Science, 2021",
      contactType: "mentor",
      isMentor: true,
      verified: true,
      online: true,
      location: "Accra",
      unread: 0,
      archived: false,
      lastTime: "Yesterday",
      preview: "Here's the reading list I mentioned.",
      suggestedReplies: [
        "Thanks, I'll start with the first paper.",
        "This is a great starting point.",
        "Could we discuss this next week?"
      ],
      messages: [
        {
          sender: "Kofi Boateng",
          time: "Yesterday · 2:16 PM",
          dateTime: "2026-11-18T14:16:00",
          text: "Here's the reading list I mentioned. Start with the first paper and don't worry about understanding every detail on the first pass."
        },
        {
          sender: "Alex Morgan",
          time: "Yesterday · 2:02 PM",
          dateTime: "2026-11-18T14:02:00",
          text: "I appreciate the recommendation. I'll read through it this week.",
          outgoing: true,
          status: "Read"
        }
      ]
    },
    {
      id: "dela",
      name: "Dela Mensimah",
      initials: "DM",
      avatarStyle: "coral",
      role: "UX Research Lead",
      organization: "Hubtel",
      alumni: "University of Ghana, 2018",
      contactType: "mentor",
      isMentor: true,
      verified: true,
      online: false,
      location: "Accra",
      unread: 0,
      archived: false,
      lastTime: "Tue",
      preview: "A good interview starts with listening.",
      suggestedReplies: [
        "I'll keep that in mind, thank you.",
        "What questions do you usually start with?",
        "That makes sense."
      ],
      messages: [
        {
          sender: "Dela Mensimah",
          time: "Tuesday · 11:24 AM",
          dateTime: "2026-11-17T11:24:00",
          text: "A good interview starts with listening. Keep your questions open-ended and give people room to describe their experience."
        }
      ]
    },
    {
      id: "yaw",
      name: "Yaw Boadu",
      initials: "YB",
      avatarStyle: "blue",
      role: "Final Year Computer Science",
      organization: "KNUST",
      alumni: "Student connection",
      contactType: "student",
      isMentor: false,
      verified: false,
      online: true,
      location: "Kumasi",
      unread: 0,
      archived: false,
      lastTime: "Mon",
      preview: "Are you joining the alumni tech meetup?",
      suggestedReplies: [
        "Yes, I plan to be there.",
        "I'm not sure yet, when is it?",
        "Thanks for the reminder!"
      ],
      messages: [
        {
          sender: "Yaw Boadu",
          time: "Monday · 5:06 PM",
          dateTime: "2026-11-16T17:06:00",
          text: "Are you joining the alumni tech meetup next month?"
        }
      ]
    },
    {
      id: "abigail",
      name: "Abigail Osei",
      initials: "AO",
      avatarStyle: "coral",
      role: "Graduate Software Developer",
      organization: "Ecobank",
      alumni: "University of Ghana, 2023",
      contactType: "alumni",
      isMentor: false,
      verified: true,
      online: false,
      location: "Accra",
      unread: 0,
      archived: false,
      lastTime: "Sun",
      preview: "I found the portfolio checklist useful.",
      suggestedReplies: [
        "Glad it helped!",
        "Which section did you find most useful?",
        "I'll share another resource soon."
      ],
      messages: [
        {
          sender: "Abigail Osei",
          time: "Sunday · 8:42 AM",
          dateTime: "2026-11-15T08:42:00",
          text: "I found the portfolio checklist useful. Thanks for sharing it with the group."
        }
      ]
    },
    {
      id: "samira",
      name: "Samira Tetteh",
      initials: "ST",
      avatarStyle: "navy",
      role: "Data Analyst",
      organization: "Ghana Commercial Bank",
      alumni: "Ashesi University, 2022",
      contactType: "alumni",
      isMentor: false,
      verified: true,
      online: false,
      location: "Accra",
      unread: 0,
      archived: false,
      lastTime: "Nov 12",
      preview: "Happy to compare notes on the project.",
      suggestedReplies: [
        "That would be great, thank you.",
        "I'll send a few times that work.",
        "Let's do that next week."
      ],
      messages: [
        {
          sender: "Samira Tetteh",
          time: "Nov 12 · 3:18 PM",
          dateTime: "2026-11-12T15:18:00",
          text: "Happy to compare notes on the project when you have time."
        }
      ]
    },
    {
      id: "sofia",
      name: "Dr. Sofia Reyes",
      initials: "SR",
      avatarStyle: "blue",
      role: "Research Fellow",
      organization: "African Leadership Centre",
      alumni: "University of Ghana, 2016",
      contactType: "mentor",
      isMentor: true,
      verified: true,
      online: false,
      location: "Nairobi",
      unread: 0,
      archived: true,
      lastTime: "Oct 28",
      preview: "Thank you for the thoughtful discussion.",
      suggestedReplies: ["Thank you as well."],
      messages: [
        {
          sender: "Alex Morgan",
          time: "Oct 28 · 1:15 PM",
          dateTime: "2026-10-28T13:15:00",
          text: "Thank you for the thoughtful discussion.",
          outgoing: true,
          status: "Read"
        }
      ]
    },
    {
      id: "theo",
      name: "Theo Mensah",
      initials: "TM",
      avatarStyle: "coral",
      role: "Community Coordinator",
      organization: "AlumniLink sample group",
      alumni: "KNUST, 2020",
      contactType: "alumni",
      isMentor: false,
      verified: false,
      online: false,
      location: "Takoradi",
      unread: 0,
      archived: true,
      lastTime: "Oct 20",
      preview: "I have added the event details to the group.",
      suggestedReplies: ["Thanks for the update."],
      messages: [
        {
          sender: "Theo Mensah",
          time: "Oct 20 · 9:20 AM",
          dateTime: "2026-10-20T09:20:00",
          text: "I have added the event details to the group."
        }
      ]
    }
  ];

  const service = window.AlumniLink?.services?.messages;

  function loadSavedConversations() {
    try {
      const stored = localStorage.getItem("alumnilink_messages_data");
      if (stored) {
        const parsed = JSON.parse(stored);
        if (Array.isArray(parsed) && parsed.length > 0) {
          return parsed;
        }
      }
    } catch (err) {
      console.warn("[messages.js] Error reading saved conversations:", err);
    }
    const initial = window.AlumniLink?.sampleData?.conversations || defaultConversations;
    const clone = JSON.parse(JSON.stringify(initial));
    try {
      localStorage.setItem("alumnilink_messages_data", JSON.stringify(clone));
    } catch (e) {}
    return clone;
  }

  let conversations = loadSavedConversations();

  function persistState() {
    if (service && typeof service.saveConversations === "function") {
      service.saveConversations(conversations);
    } else {
      try {
        localStorage.setItem("alumnilink_messages_data", JSON.stringify(conversations));
      } catch (err) {
        console.warn("[messages.js] Error saving state:", err);
      }
    }
  }

  const state = {
    activeTab: "all",
    selectedId: "kwame",
    search: "",
    contactType: "all",
    onlineOnly: false,
    threadSearch: "",
    mobileView: "list",
    coachingOpen: false
  };

  const workspace = document.querySelector("[data-messages-workspace]");
  const conversationPanel = document.querySelector("[data-conversation-panel]");
  const chatPanel = document.querySelector("[data-chat-panel]");
  const conversationList = document.querySelector("[data-conversation-list]");
  const emptyState = document.querySelector("[data-conversation-empty]");
  const messageLog = document.querySelector("[data-message-log]");
  const chatThread = document.querySelector(".chat-thread");
  const threadSearchEmpty = document.querySelector("[data-thread-search-empty]");
  const messageDraft = document.querySelector("[data-message-draft]");
  const messageStatus = document.querySelector("[data-message-status]");
  const previewDialog = document.querySelector("[data-preview-dialog]");
  const newMessageDialog = document.querySelector("[data-new-message-dialog]");
  const messageTabs = Array.from(document.querySelectorAll("[data-conversation-tabs] [role='tab']"));
  const filterPanel = document.querySelector("[data-filter-panel]");
  const filterToggle = document.querySelector("[data-filter-toggle]");
  const contactFilter = document.querySelector("[data-contact-filter]");
  const onlineFilter = document.querySelector("[data-online-filter]");
  const conversationSearch = document.querySelector("[data-conversation-search]");
  const globalSearch = document.querySelector("[data-global-search]");
  const threadSearchInput = document.querySelector("[data-thread-search]");
  const backButton = document.querySelector("[data-back-to-conversations]");
  const menuButton = document.querySelector("[data-menu-button]");
  const sidebar = document.querySelector("[data-sidebar]");
  const sidebarBackdrop = document.querySelector("[data-sidebar-backdrop]");
  const fileInput = document.querySelector("[data-composer-file-input]");
  const attachmentBar = document.querySelector("[data-composer-attachment-bar]");
  const attachmentNameEl = document.querySelector("[data-attachment-name]");
  const attachmentMetaEl = document.querySelector("[data-attachment-meta]");
  const attachmentThumbEl = document.querySelector("[data-attachment-thumb]");
  const attachmentThumbImg = document.querySelector("[data-attachment-thumb-img]");
  const attachmentRemoveBtn = document.querySelector("[data-composer-attachment-remove]");
  const attachmentViewerDialog = document.querySelector("[data-attachment-viewer-dialog]");
  const imageLightboxDialog = document.querySelector("[data-image-lightbox-dialog]");

  let pendingAttachment = null;
  const sessionAttachmentBlobs = new Map();
  const sessionTextFiles = new Map();

  function createSamplePdfBlob(title) {
    const cleanTitle = (title || "AlumniLink Document").replace(/[^a-zA-Z0-9 -]/g, "");
    const pdf = "%PDF-1.4\n" +
      "1 0 obj << /Type /Catalog /Pages 2 0 R >> endobj\n" +
      "2 0 obj << /Type /Pages /Kids [3 0 R] /Count 1 >> endobj\n" +
      "3 0 obj << /Type /Page /Parent 2 0 R /MediaBox [0 0 612 792] /Contents 4 0 R /Resources << /Font << /F1 5 0 R >> >> >> endobj\n" +
      "4 0 obj << /Length 80 >> stream\n" +
      "BT /F1 18 Tf 50 720 Td (AlumniLink Document: " + cleanTitle + ") Tj ET\n" +
      "endstream endobj\n" +
      "5 0 obj << /Type /Font /Subtype /Type1 /BaseFont /Helvetica >> endobj\n" +
      "xref\n0 6\n0000000000 65535 f \n0000000010 00000 n \n0000000060 00000 n \n0000000117 00000 n \n0000000240 00000 n \n0000000371 00000 n \n" +
      "trailer << /Root 1 0 R /Size 6 >>\nstartxref\n450\n%%EOF";
    return new Blob([pdf], { type: "application/pdf" });
  }

  let lastDialogTrigger = null;
  let wasNarrow = window.matchMedia("(max-width: 899px)").matches;

  function getConversation(id) {
    return conversations.find((conversation) => conversation.id === id);
  }

  function getActiveConversation() {
    return getConversation(state.selectedId) || conversations[0];
  }

  function unreadTotal() {
    return conversations.reduce((total, conversation) => total + conversation.unread, 0);
  }

  function setStatus(message) {
    messageStatus.textContent = message;
  }

  function createElement(tagName, className, text) {
    const element = document.createElement(tagName);
    if (className) element.className = className;
    if (text !== undefined) element.textContent = text;
    return element;
  }

  function createIcon(pathData) {
    const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
    const path = document.createElementNS("http://www.w3.org/2000/svg", "path");
    svg.setAttribute("viewBox", "0 0 24 24");
    svg.setAttribute("aria-hidden", "true");
    path.setAttribute("d", pathData);
    svg.appendChild(path);
    return svg;
  }

  function getTabConversations() {
    if (state.activeTab === "archived") {
      return conversations.filter((conversation) => conversation.archived);
    }

    if (state.activeTab === "unread") {
      return conversations.filter((conversation) => conversation.unread > 0);
    }

    return conversations.filter((conversation) => !conversation.archived);
  }

  function matchesFilters(conversation) {
    if (state.activeTab === "unread" && conversation.unread === 0) return false;
    if (state.activeTab === "mentors" && !conversation.isMentor) return false;
    if (state.contactType !== "all" && conversation.contactType !== state.contactType) return false;
    if (state.onlineOnly && !conversation.online) return false;

    const query = state.search.trim().toLocaleLowerCase();
    if (!query) return true;

    const messageText = conversation.messages.map((message) => message.text).join(" ");
    const searchable = [
      conversation.name,
      conversation.role,
      conversation.organization,
      conversation.alumni,
      conversation.preview,
      messageText
    ].join(" ").toLocaleLowerCase();

    return searchable.includes(query);
  }

  function updateCounts() {
    const active = conversations.filter((conversation) => !conversation.archived);
    const mentors = active.filter((conversation) => conversation.isMentor);
    const archived = conversations.filter((conversation) => conversation.archived);
    const badge = document.querySelector(".sidebar__nav .nav-link[aria-current='page'] .nav-link__badge");
    const markAllReadButton = document.querySelector("[data-mark-all-read]");
    const unread = unreadTotal();

    document.querySelector("[data-active-conversation-count]").textContent = String(active.length);
    document.querySelector("[data-count-all]").textContent = String(active.length);
    document.querySelector("[data-count-unread]").textContent = String(unread);
    document.querySelector("[data-count-mentors]").textContent = String(mentors.length);
    document.querySelector("[data-count-archived]").textContent = String(archived.length);

    markAllReadButton.setAttribute("aria-disabled", String(unread === 0));

    if (badge) {
      badge.textContent = String(unread);
      badge.setAttribute("aria-label", `${unread} unread messages`);
      badge.hidden = unread === 0;
    }
  }

  function createConversationItem(conversation) {
    const item = document.createElement("li");
    const button = createElement("button", "conversation-item");
    const avatar = createElement("span", `conversation-avatar conversation-avatar--${conversation.avatarStyle}`, conversation.initials);
    const body = createElement("span", "conversation-item__body");
    const nameRow = createElement("span", "conversation-item__name-row");
    const name = createElement("span", "conversation-item__name", conversation.name);
    const time = createElement("span", "conversation-item__time", conversation.lastTime);
    const role = createElement("span", "conversation-item__role", `${conversation.role} · ${conversation.organization}`);
    const metaRow = createElement("span", "conversation-item__meta-row");
    const preview = createElement("span", "conversation-item__preview", conversation.preview);
    const end = createElement("span", "conversation-item__end");

    button.type = "button";
    button.dataset.conversationId = conversation.id;
    button.dataset.conversationButton = "";
    button.setAttribute("aria-pressed", String(conversation.id === state.selectedId));
    button.setAttribute("aria-label", `${conversation.name}, ${conversation.role} at ${conversation.organization}. ${conversation.preview}. ${conversation.unread ? `${conversation.unread} unread messages` : "No unread messages"}${conversation.archived ? ". Archived conversation" : ""}`);
    avatar.setAttribute("aria-hidden", "true");
    nameRow.append(name, time);
    metaRow.appendChild(preview);

    if (conversation.unread > 0) {
      const unread = createElement("span", "unread-count", String(conversation.unread));
      unread.setAttribute("aria-hidden", "true");
      end.appendChild(unread);
    }

    body.append(nameRow, role, metaRow);
    button.append(avatar, body, end);
    item.appendChild(button);
    return item;
  }

  function renderConversationList() {
    updateCounts();

    const matchingConversations = getTabConversations().filter(matchesFilters);
    const listItems = matchingConversations.map(createConversationItem);
    conversationList.replaceChildren(...listItems);
    emptyState.hidden = matchingConversations.length > 0;

    const emptyTitle = emptyState.querySelector("h2");
    const emptyDescription = emptyState.querySelector("p");
    const emptyAction = emptyState.querySelector("[data-clear-search]");
    if (state.activeTab === "unread" && unreadTotal() === 0) {
      emptyTitle.textContent = "You're all caught up";
      emptyDescription.textContent = "There are no unread conversations.";
      emptyAction.textContent = "View all conversations";
    } else {
      emptyTitle.textContent = "No conversations found";
      emptyDescription.textContent = "Try a different search or clear the conversation filters.";
      emptyAction.textContent = "Clear search and filters";
    }

    const selectedTab = document.querySelector(`[data-tab="${state.activeTab}"]`);
    messageTabs.forEach((tab) => {
      const selected = tab === selectedTab;
      tab.setAttribute("aria-selected", String(selected));
      tab.tabIndex = selected ? 0 : -1;
    });

    document.querySelector("[data-conversation-list-panel]").setAttribute(
      "aria-labelledby",
      selectedTab ? selectedTab.id : "conversation-tab-all"
    );
  }

  function createAttachment(attachment) {
    const isImage = attachment.isImage || /\.(png|jpe?g|webp|gif)$/i.test(attachment.name);
    const isPdf = attachment.isPdf || /\.pdf$/i.test(attachment.name);
    const isText = attachment.isText || /\.txt$/i.test(attachment.name);
    const isWord = attachment.isWord || /\.docx?$/i.test(attachment.name);

    const blobEntry = sessionAttachmentBlobs.get(attachment.name);
    const activeUrl = (blobEntry && blobEntry.url) || attachment.localUrl || "";

    // Image preview: actual visible image inside message bubble
    if (isImage) {
      const container = createElement("div", "message-image-container");
      const button = createElement("button", "message-image-attachment");
      button.type = "button";
      button.dataset.attachmentPreview = attachment.name;
      button.dataset.attachmentIsImage = "true";
      button.dataset.attachmentSrc = activeUrl;
      button.dataset.attachmentSize = attachment.size || "";
      button.setAttribute("aria-label", `View full image ${attachment.name}`);

      if (activeUrl) {
        const img = document.createElement("img");
        img.src = activeUrl;
        img.alt = attachment.name;
        button.appendChild(img);
      }

      const footer = createElement("div", "message-image-attachment__footer");
      const name = createElement("span", "", attachment.name);
      const size = createElement("span", "", attachment.size || (activeUrl ? "Image" : "Image (session ended)"));
      footer.append(name, size);

      button.appendChild(footer);
      container.appendChild(button);
      return container;
    }

    // Standard card for documents, PDFs, TXT, and Word files
    const card = createElement("div", "sample-attachment");
    const icon = createElement("span", "sample-attachment__icon");
    const text = createElement("span", "sample-attachment__text");
    const fileName = createElement("strong", "", attachment.name);
    const detail = createElement("span", "", `${attachment.type || "Document"} · ${attachment.size || ""}`);

    let buttonText = "View";
    let iconPath = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z";
    let format = "doc";

    if (isPdf) {
      buttonText = "Preview PDF";
      iconPath = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M14 2v6h6";
      format = "pdf";
    } else if (isText) {
      buttonText = "Read File";
      iconPath = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M8 13h8 M8 17h6";
      format = "text";
    } else if (isWord) {
      buttonText = "View Details";
      iconPath = "M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z M8 10h8 M8 14h8 M8 18h5";
      format = "word";
    }

    const button = createElement("button", "", buttonText);
    icon.appendChild(createIcon(iconPath));
    button.type = "button";
    button.dataset.attachmentPreview = attachment.name;
    button.dataset.attachmentType = attachment.type || (format === "pdf" ? "PDF Document" : format === "text" ? "Text File" : "Word Document");
    button.dataset.attachmentSize = attachment.size || "";
    button.dataset.attachmentFormat = format;
    if (activeUrl) button.dataset.attachmentSrc = activeUrl;
    button.setAttribute("aria-label", `${buttonText} for ${attachment.name}`);

    text.append(fileName, detail);
    card.append(icon, text, button);
    return card;
  }

  function createMessage(message, conversation) {
    const article = createElement("article", `message${message.outgoing ? " message--outgoing" : ""}`);
    const body = createElement("div", "message__body");
    const meta = createElement("p", "message__meta");
    const sender = createElement("span", "message__sender", message.outgoing ? "You" : message.sender || conversation.name);
    const time = document.createElement("time");
    const bubble = createElement("p", "message__bubble", message.text);

    time.textContent = message.time;
    if (message.dateTime) time.dateTime = message.dateTime;
    meta.append(sender, time);
    body.append(meta, bubble);

    if (message.attachment) {
      body.appendChild(createAttachment(message.attachment));
    }

    if (message.outgoing && message.status) {
      const status = createElement("p", "message__status");
      status.appendChild(createIcon("m5 12 4 4L19 6"));
      status.appendChild(createElement("span", "", message.status));
      body.appendChild(status);
    }

    if (!message.outgoing) {
      const avatar = createElement("span", "message__avatar", conversation.initials);
      avatar.setAttribute("aria-hidden", "true");
      article.append(avatar, body);
    } else {
      article.appendChild(body);
    }

    article.setAttribute("aria-label", `${message.outgoing ? "You" : message.sender || conversation.name}, ${message.time}: ${message.text}`);
    return article;
  }

  function getDayLabel(dateTime) {
    if (!dateTime) return "Today";

    const messageDate = new Date(dateTime);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const messageDay = new Date(messageDate.getFullYear(), messageDate.getMonth(), messageDate.getDate());
    const daysAgo = Math.round((today - messageDay) / 86400000);

    if (daysAgo === 0) return "Today";
    if (daysAgo === 1) return "Yesterday";
    return new Intl.DateTimeFormat("en", {
      month: "short",
      day: "numeric",
      year: "numeric"
    }).format(messageDate);
  }

  function renderMessages() {
    const conversation = getActiveConversation();
    const query = state.threadSearch.trim().toLocaleLowerCase();
    const matchingMessages = conversation.messages.slice().sort((first, second) => {
      if (!first.dateTime) return -1;
      if (!second.dateTime) return 1;
      return new Date(first.dateTime) - new Date(second.dateTime);
    }).filter((message) => {
      if (!query) return true;
      const attachmentName = message.attachment ? message.attachment.name : "";
      return `${message.text} ${attachmentName}`.toLocaleLowerCase().includes(query);
    });

    messageLog.replaceChildren();
    if (matchingMessages.length > 0) {
      let currentDay = "";
      matchingMessages.forEach((message) => {
        const dayLabel = getDayLabel(message.dateTime);
        if (dayLabel !== currentDay) {
          messageLog.appendChild(createElement("p", "message-day", `${dayLabel} · sample conversation`));
          currentDay = dayLabel;
        }
        messageLog.appendChild(createMessage(message, conversation));
      });
    }

    threadSearchEmpty.hidden = !query || matchingMessages.length > 0;
    if (query) {
      document.querySelector("[data-thread-search-count]").textContent =
        `${matchingMessages.length} ${matchingMessages.length === 1 ? "match" : "matches"}`;
    } else {
      document.querySelector("[data-thread-search-count]").textContent = "";
    }

    const hasThreadSearch = Boolean(document.querySelector("[data-thread-search-panel]") && !document.querySelector("[data-thread-search-panel]").hidden);
    messageLog.hidden = hasThreadSearch && matchingMessages.length === 0;
    chatThread.scrollTop = chatThread.scrollHeight;
  }

  function renderReplies() {
    const list = document.querySelector("[data-reply-list]");
    const conversation = getActiveConversation();
    const buttons = conversation.suggestedReplies.map((reply) => {
      const button = createElement("button", "", reply);
      button.type = "button";
      button.dataset.suggestedReply = reply;
      button.setAttribute("aria-label", `Add suggested reply to draft: ${reply}`);
      return button;
    });

    list.replaceChildren(...buttons);
    document.querySelector("[data-suggested-replies]").hidden = buttons.length === 0;
  }

  function renderChat() {
    const conversation = getActiveConversation();
    const activeName = document.querySelector("[data-active-name]");
    const verifiedLabel = document.querySelector("[data-verified-label]");
    const contactBadge = document.querySelector("[data-active-badge]");
    const presenceText = document.querySelector("[data-active-presence]");
    const infoName = document.querySelector("[data-info-name]");
    const infoDetails = document.querySelector("[data-info-details]");
    const archiveAction = document.querySelector("[data-conversation-action='archive']");

    activeName.textContent = conversation.name;
    document.querySelector("[data-active-avatar]").textContent = conversation.initials;
    document.querySelector("[data-active-role]").textContent = `${conversation.role} · ${conversation.organization}`;
    contactBadge.textContent = conversation.isMentor ? "Alumni mentor" : conversation.contactType === "student" ? "Student connection" : "Alumni connection";
    verifiedLabel.hidden = !conversation.verified;
    presenceText.textContent = `${conversation.online ? "Active now" : "Not currently active"} · ${conversation.location}`;
    infoName.textContent = conversation.name;
    infoDetails.textContent = `${conversation.role} · ${conversation.organization} · ${conversation.alumni}`;
    archiveAction.textContent = conversation.archived ? "Restore conversation" : "Archive conversation";
    document.querySelector("[data-composer-label]").textContent = `Write a message to ${conversation.name}`;
    messageDraft.setAttribute("aria-label", `Write a message to ${conversation.name}`);
    messageDraft.placeholder = `Write a message to ${conversation.name}...`;
    chatPanel.setAttribute("aria-label", `Conversation with ${conversation.name}`);
    renderMessages();
    renderReplies();
  }

  function syncMobilePanels() {
    const isNarrow = window.matchMedia("(max-width: 899px)").matches;

    if (!isNarrow) {
      state.mobileView = "both";
      workspace.dataset.mobileView = "both";
      conversationPanel.hidden = false;
      chatPanel.hidden = false;
      conversationPanel.inert = false;
      chatPanel.inert = false;
    } else {
      if (!wasNarrow) state.mobileView = "list";
      workspace.dataset.mobileView = state.mobileView;
      conversationPanel.hidden = state.mobileView === "chat";
      chatPanel.hidden = state.mobileView !== "chat";
      conversationPanel.inert = conversationPanel.hidden;
      chatPanel.inert = chatPanel.hidden;
    }

    wasNarrow = isNarrow;
  }

  function closeUtilityPanels() {
    filterPanel.hidden = true;
    filterToggle.setAttribute("aria-expanded", "false");
    document.querySelector("[data-thread-search-panel]").hidden = true;
    document.querySelector("[data-thread-search-toggle]").setAttribute("aria-expanded", "false");
    document.querySelector("[data-contact-info]").hidden = true;
    document.querySelector("[data-contact-info-toggle]").setAttribute("aria-expanded", "false");
    document.querySelector("[data-more-actions]").hidden = true;
    document.querySelector("[data-more-toggle]").setAttribute("aria-expanded", "false");
    document.querySelector("[data-emoji-picker]").hidden = true;
    document.querySelector("[data-emoji-toggle]").setAttribute("aria-expanded", "false");
  }

  function selectConversation(id, moveToChat) {
    const conversation = getConversation(id);
    if (!conversation) return;

    state.selectedId = id;
    if (conversation.unread > 0) { conversation.unread = 0; persistState(); }
    state.threadSearch = "";
    threadSearchInput.value = "";
    closeUtilityPanels();
    renderConversationList();
    renderChat();

    if (moveToChat && window.matchMedia("(max-width: 899px)").matches) {
      state.mobileView = "chat";
      syncMobilePanels();
      backButton.focus();
    } else if (window.matchMedia("(max-width: 899px)").matches) {
      state.mobileView = "chat";
      syncMobilePanels();
    }

    setStatus(`${conversation.name} conversation opened. Sample messages are shown locally.`);
  }

  function setTab(tabName, focusTab) {
    state.activeTab = tabName;
    renderConversationList();
    if (focusTab) {
      const tab = document.querySelector(`[data-tab="${tabName}"]`);
      if (tab) tab.focus();
    }
  }

  function setSearch(value, source) {
    state.search = value;
    if (source !== "local") conversationSearch.value = value;
    if (source !== "global") globalSearch.value = value;
    renderConversationList();
  }

  function clearSearchAndFilters() {
    state.search = "";
    state.contactType = "all";
    state.onlineOnly = false;
    state.activeTab = "all";
    globalSearch.value = "";
    conversationSearch.value = "";
    contactFilter.value = "all";
    onlineFilter.checked = false;
    renderConversationList();
  }

  function showPreview(title, message, trigger) {
    if (!previewDialog) return;
    lastDialogTrigger = trigger || document.activeElement;
    document.querySelector("[data-dialog-title]").textContent = title;
    document.querySelector("[data-dialog-message]").textContent = message;
    if (typeof previewDialog.showModal === "function") {
      previewDialog.showModal();
      previewDialog.querySelector("[data-dialog-close]").focus();
    }
  }

  function openNewMessageDialog(trigger) {
    const select = document.querySelector("[data-new-message-contact]");
    const available = conversations.filter((conversation) => !conversation.archived);
    const options = available.map((conversation) => {
      const option = document.createElement("option");
      option.value = conversation.id;
      option.textContent = `${conversation.name} · ${conversation.role}`;
      return option;
    });

    select.replaceChildren(...options);
    lastDialogTrigger = trigger || document.activeElement;
    if (typeof newMessageDialog.showModal === "function") {
      newMessageDialog.showModal();
      select.focus();
    }
  }

  function closeDialog(dialog) {
    if (dialog && dialog.open) dialog.close();
  }

  function insertAtCursor(text) {
    const start = messageDraft.selectionStart;
    const end = messageDraft.selectionEnd;
    const value = messageDraft.value;
    messageDraft.value = `${value.slice(0, start)}${text}${value.slice(end)}`;
    messageDraft.focus();
    messageDraft.selectionStart = messageDraft.selectionEnd = start + text.length;
  }


  function handleFileSelection(file) {
    if (!file) return;

    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (file.size > MAX_SIZE) {
      setStatus(`File "${file.name}" exceeds the 10MB limit (${(file.size / (1024 * 1024)).toFixed(1)} MB). Please choose a smaller file.`);
      if (fileInput) fileInput.value = "";
      return;
    }

    const ext = file.name.slice(file.name.lastIndexOf(".")).toLowerCase();
    const allowedExts = [".pdf", ".doc", ".docx", ".txt", ".png", ".jpg", ".jpeg", ".webp"];
    if (!allowedExts.includes(ext)) {
      setStatus(`Unsupported format "${ext}". Allowed formats: PDF, DOC, DOCX, TXT, PNG, JPG, JPEG, WEBP.`);
      if (fileInput) fileInput.value = "";
      return;
    }

    if (pendingAttachment && pendingAttachment.objectUrl) {
      URL.revokeObjectURL(pendingAttachment.objectUrl);
    }

    const isImage = file.type.startsWith("image/") || [".png", ".jpg", ".jpeg", ".webp"].includes(ext);
    const isPdf = file.type === "application/pdf" || ext === ".pdf";
    const isText = file.type === "text/plain" || ext === ".txt";
    const isWord = [".doc", ".docx"].includes(ext);

    let objectUrl = null;
    if (isImage || isPdf) {
      objectUrl = URL.createObjectURL(file);
      sessionAttachmentBlobs.set(file.name, { url: objectUrl, file: file });
    }

    const sizeFormatted = file.size < 1024 * 1024
      ? `${Math.round(file.size / 1024)} KB`
      : `${(file.size / (1024 * 1024)).toFixed(1)} MB`;

    let typeLabel = "Document";
    if (isImage) typeLabel = "Image";
    else if (isPdf) typeLabel = "PDF Document";
    else if (isText) typeLabel = "Text File";
    else if (isWord) typeLabel = "Word Document";

    pendingAttachment = {
      file: file,
      name: file.name,
      size: sizeFormatted,
      type: typeLabel,
      isImage: isImage,
      isPdf: isPdf,
      isText: isText,
      isWord: isWord,
      objectUrl: objectUrl,
      textContent: ""
    };

    // If text file, read text content for live in-page preview
    if (isText) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const text = e.target.result;
        pendingAttachment.textContent = text;
        sessionTextFiles.set(file.name, text);
      };
      reader.readAsText(file);
    }

    if (attachmentBar) {
      attachmentBar.hidden = false;
      if (attachmentNameEl) attachmentNameEl.textContent = pendingAttachment.name;
      if (attachmentMetaEl) attachmentMetaEl.textContent = `${pendingAttachment.type} · ${pendingAttachment.size}`;
      if (attachmentThumbEl && attachmentThumbImg) {
        if (isImage && objectUrl) {
          attachmentThumbEl.hidden = false;
          attachmentThumbImg.src = objectUrl;
        } else {
          attachmentThumbEl.hidden = true;
          attachmentThumbImg.src = "";
        }
      }
    }
    setStatus(`Attached "${pendingAttachment.name}" (${pendingAttachment.size}). Ready to send.`);
  }

  function clearPendingAttachment() {
    if (pendingAttachment && pendingAttachment.objectUrl) {
      URL.revokeObjectURL(pendingAttachment.objectUrl);
    }
    pendingAttachment = null;
    if (fileInput) fileInput.value = "";
    if (attachmentBar) {
      attachmentBar.hidden = true;
      if (attachmentNameEl) attachmentNameEl.textContent = "";
      if (attachmentMetaEl) attachmentMetaEl.textContent = "";
      if (attachmentThumbEl) attachmentThumbEl.hidden = true;
      if (attachmentThumbImg) attachmentThumbImg.src = "";
    }
  }

  function openAttachmentViewer(name, type, size, trigger, format, activeSrc) {
    if (!attachmentViewerDialog) return;
    lastDialogTrigger = trigger || document.activeElement;

    const nameEl = document.querySelector("[data-attachment-viewer-name]");
    const metaEl = document.querySelector("[data-attachment-viewer-meta]");
    const noticeEl = document.querySelector("[data-attachment-viewer-notice]");
    const pdfContainer = document.querySelector("[data-pdf-container]");
    const pdfFrame = document.querySelector("[data-pdf-frame]");
    const textContainer = document.querySelector("[data-text-container]");
    const textCode = document.querySelector("[data-text-preview-code]");
    const unsupportedNotice = document.querySelector("[data-unsupported-notice]");
    const openExternalBtn = document.querySelector("[data-attachment-viewer-open-external]");

    if (nameEl) nameEl.textContent = name;
    if (metaEl) metaEl.textContent = `${type} · ${size}`;

    // Hide all preview containers first
    if (pdfContainer) pdfContainer.hidden = true;
    if (textContainer) textContainer.hidden = true;
    if (unsupportedNotice) unsupportedNotice.hidden = true;
    if (openExternalBtn) openExternalBtn.hidden = true;

    const isPdf = format === "pdf" || /\.pdf$/i.test(name);
    const isText = format === "text" || /\.txt$/i.test(name);
    const isWord = format === "word" || /\.docx?$/i.test(name);

    if (isPdf) {
      let pdfUrl = activeSrc || (sessionAttachmentBlobs.get(name) && sessionAttachmentBlobs.get(name).url);
      if (!pdfUrl && (name === "project-outline.pdf" || name.endsWith(".pdf"))) {
        // Generate valid PDF Blob on the fly for demonstration
        const sampleBlob = createSamplePdfBlob(name);
        pdfUrl = URL.createObjectURL(sampleBlob);
        sessionAttachmentBlobs.set(name, { url: pdfUrl, file: null });
      }

      if (pdfUrl && pdfContainer && pdfFrame) {
        pdfFrame.src = pdfUrl;
        pdfContainer.hidden = false;
        if (openExternalBtn) {
          openExternalBtn.href = pdfUrl;
          openExternalBtn.hidden = false;
        }
        if (noticeEl) noticeEl.textContent = "Interactive embedded PDF preview. You can view or download the file.";
      } else {
        if (noticeEl) noticeEl.textContent = "PDF was available during upload. To preview again in this session, re-attach the file.";
      }
    } else if (isText) {
      let text = sessionTextFiles.get(name);
      if (!text) {
        text = "AlumniLink Text File: " + name + "\n" +
          "Timestamp: " + new Date().toISOString() + "\n\n" +
          "This is a readable in-page text preview rendered directly in the AlumniLink interface without requiring external software.";
      }
      if (textContainer && textCode) {
        textCode.textContent = text;
        textContainer.hidden = false;
        if (noticeEl) noticeEl.textContent = "Readable in-page plain text preview.";
      }
    } else if (isWord) {
      if (unsupportedNotice) unsupportedNotice.hidden = false;
      if (noticeEl) noticeEl.textContent = "In-browser document preview is unavailable for Word formats. Download to view locally.";
    } else {
      if (noticeEl) noticeEl.textContent = "Attachment metadata preview. Download available below.";
    }

    if (typeof attachmentViewerDialog.showModal === "function") {
      attachmentViewerDialog.showModal();
      const closeBtn = attachmentViewerDialog.querySelector("[data-attachment-viewer-close]");
      if (closeBtn) closeBtn.focus();
    }
  }

  function openImageLightbox(src, name, size, trigger) {
    if (!imageLightboxDialog) return;
    lastDialogTrigger = trigger || document.activeElement;
    const img = imageLightboxDialog.querySelector("[data-lightbox-image]");
    const meta = imageLightboxDialog.querySelector("[data-lightbox-meta]");
    const title = imageLightboxDialog.querySelector("[data-lightbox-title]");
    if (img) img.src = src;
    if (title) title.textContent = name;
    if (meta) meta.textContent = `${name} · ${size}`;
    if (typeof imageLightboxDialog.showModal === "function") {
      imageLightboxDialog.showModal();
      const closeBtn = imageLightboxDialog.querySelector("[data-lightbox-close]");
      if (closeBtn) closeBtn.focus();
    }
  }

  function sendMessage(text) {
    const cleanText = text.trim();
    if (!cleanText && !pendingAttachment) {
      setStatus("Write a message or attach a file before sending.");
      messageDraft.focus();
      return false;
    }

    const conversation = getActiveConversation();
    let attachmentPayload = null;

    if (pendingAttachment) {
      attachmentPayload = {
        name: pendingAttachment.name,
        size: pendingAttachment.size,
        type: pendingAttachment.type,
        isImage: pendingAttachment.isImage,
        localUrl: pendingAttachment.objectUrl || null
      };
    }

    // Backend readiness: prepare FormData if backend configured
    if (window.AlumniLinkConfig?.apiBaseUrl && service) {
      const formData = new FormData();
      formData.append("text", cleanText);
      if (pendingAttachment && pendingAttachment.file) {
        formData.append("file", pendingAttachment.file);
      }
      service.sendMessage(conversation.id, formData).catch((err) => {
        console.warn("[messages.js] Backend dispatch error:", err);
      });
    } else if (service) {
      service.sendMessage(conversation.id, {
        text: cleanText,
        attachment: attachmentPayload ? {
          name: attachmentPayload.name,
          size: attachmentPayload.size,
          type: attachmentPayload.type,
          isImage: attachmentPayload.isImage
        } : null
      });
    }

    const newMsg = {
      id: `msg_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      sender: "Alex Morgan",
      time: "Just now",
      dateTime: new Date().toISOString(),
      text: cleanText,
      outgoing: true,
      status: "Sent (Local Preview)",
      attachment: attachmentPayload
    };

    conversation.messages.push(newMsg);
    conversation.preview = cleanText || (attachmentPayload ? `[Attachment] ${attachmentPayload.name}` : "");
    conversation.lastTime = "Just now";
    conversation.unread = 0;
    messageDraft.value = "";

    // Save state to localStorage
    persistState();

    // Reset draft attachment UI (retain objectUrl for in-session message display)
    pendingAttachment = null;
    if (fileInput) fileInput.value = "";
    if (attachmentBar) {
      attachmentBar.hidden = true;
      if (attachmentNameEl) attachmentNameEl.textContent = "";
      if (attachmentMetaEl) attachmentMetaEl.textContent = "";
      if (attachmentThumbEl) attachmentThumbEl.hidden = true;
      if (attachmentThumbImg) attachmentThumbImg.src = "";
    }

    renderConversationList();
    renderChat();
    messageDraft.focus();
    setStatus(`Message sent to ${conversation.name}.`);
    return true;
  }

  function updateSidebarInert() {
    if (!sidebar) return;
    const mobile = window.innerWidth < 768;
    sidebar.inert = mobile && !document.body.classList.contains("menu-open");
  }

  conversationList.addEventListener("click", (event) => {
    const button = event.target.closest("[data-conversation-button]");
    if (button) selectConversation(button.dataset.conversationId, true);
  });

  conversationList.addEventListener("keydown", (event) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const buttons = Array.from(conversationList.querySelectorAll("[data-conversation-button]"));
    if (buttons.length === 0) return;

    const currentIndex = buttons.indexOf(document.activeElement);
    let nextIndex = currentIndex;
    if (event.key === "ArrowDown") nextIndex = Math.min(buttons.length - 1, currentIndex + 1);
    if (event.key === "ArrowUp") nextIndex = Math.max(0, currentIndex - 1);
    if (event.key === "Home") nextIndex = 0;
    if (event.key === "End") nextIndex = buttons.length - 1;
    event.preventDefault();
    buttons[nextIndex < 0 ? 0 : nextIndex].focus();
  });

  messageTabs.forEach((tab) => {
    tab.addEventListener("click", () => setTab(tab.dataset.tab, false));
    tab.addEventListener("keydown", (event) => {
      if (!["ArrowLeft", "ArrowRight", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      const index = messageTabs.indexOf(tab);
      let nextIndex = index;
      if (event.key === "ArrowLeft") nextIndex = (index - 1 + messageTabs.length) % messageTabs.length;
      if (event.key === "ArrowRight") nextIndex = (index + 1) % messageTabs.length;
      if (event.key === "Home") nextIndex = 0;
      if (event.key === "End") nextIndex = messageTabs.length - 1;
      setTab(messageTabs[nextIndex].dataset.tab, true);
    });
  });

  conversationSearch.addEventListener("input", () => setSearch(conversationSearch.value, "local"));
  globalSearch.addEventListener("input", () => setSearch(globalSearch.value, "global"));
  document.querySelector("[data-clear-search]").addEventListener("click", clearSearchAndFilters);

  filterToggle.addEventListener("click", () => {
    const open = filterPanel.hidden;
    filterPanel.hidden = !open;
    filterToggle.setAttribute("aria-expanded", String(open));
    if (open) contactFilter.focus();
  });

  contactFilter.addEventListener("change", () => {
    state.contactType = contactFilter.value;
    renderConversationList();
  });

  onlineFilter.addEventListener("change", () => {
    state.onlineOnly = onlineFilter.checked;
    renderConversationList();
  });

  document.querySelector("[data-filter-reset]").addEventListener("click", (event) => {
    event.preventDefault();
    state.contactType = "all";
    state.onlineOnly = false;
    contactFilter.value = "all";
    onlineFilter.checked = false;
    renderConversationList();
    setStatus("Conversation filters cleared.");
  });

  document.querySelector("[data-mark-all-read]").addEventListener("click", (event) => {
    if (event.currentTarget.getAttribute("aria-disabled") === "true") {
      setStatus("There are no unread conversations to mark as read.");
      return;
    }

    conversations.forEach((conversation) => {
      conversation.unread = 0;
    });
    persistState();
    renderConversationList();
    renderChat();
    setStatus("All conversations marked as read.");
  });

  document.querySelector("[data-message-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    sendMessage(messageDraft.value);
  });

  messageDraft.addEventListener("keydown", (event) => {
    if (event.key !== "Enter" || event.shiftKey || event.isComposing || event.keyCode === 229) return;
    event.preventDefault();
    sendMessage(messageDraft.value);
  });

  document.querySelector("[data-reply-list]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-suggested-reply]");
    if (!button) return;
    messageDraft.value = button.dataset.suggestedReply;
    messageDraft.focus();
    setStatus("Suggested reply added to the draft. Review and edit it before sending.");
  });

  document.querySelector("[data-thread-search-toggle]").addEventListener("click", (event) => {
    const panel = document.querySelector("[data-thread-search-panel]");
    const open = panel.hidden;
    panel.hidden = !open;
    event.currentTarget.setAttribute("aria-expanded", String(open));
    if (open) threadSearchInput.focus();
    else {
      state.threadSearch = "";
      threadSearchInput.value = "";
      renderMessages();
    }
  });

  document.querySelector("[data-thread-search-close]").addEventListener("click", () => {
    const panel = document.querySelector("[data-thread-search-panel]");
    panel.hidden = true;
    document.querySelector("[data-thread-search-toggle]").setAttribute("aria-expanded", "false");
    state.threadSearch = "";
    threadSearchInput.value = "";
    renderMessages();
    document.querySelector("[data-thread-search-toggle]").focus();
  });

  threadSearchInput.addEventListener("input", () => {
    state.threadSearch = threadSearchInput.value;
    renderMessages();
  });

  document.querySelector("[data-contact-info-toggle]").addEventListener("click", (event) => {
    const panel = document.querySelector("[data-contact-info]");
    panel.hidden = !panel.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) document.querySelector("[data-contact-info-close]").focus();
  });

  document.querySelector("[data-contact-info-close]").addEventListener("click", () => {
    document.querySelector("[data-contact-info]").hidden = true;
    const toggle = document.querySelector("[data-contact-info-toggle]");
    toggle.setAttribute("aria-expanded", "false");
    toggle.focus();
  });

  document.querySelector("[data-more-toggle]").addEventListener("click", (event) => {
    const panel = document.querySelector("[data-more-actions]");
    panel.hidden = !panel.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!panel.hidden));
    if (!panel.hidden) panel.querySelector("button").focus();
  });

  document.querySelector("[data-more-actions]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-conversation-action]");
    if (!button) return;
    const conversation = getActiveConversation();

    if (button.dataset.conversationAction === "unread") {
      conversation.unread = Math.max(1, conversation.unread);
      persistState();
      renderConversationList();
      setStatus(`${conversation.name} marked as unread in this preview.`);
    } else if (button.dataset.conversationAction === "archive") {
      conversation.archived = !conversation.archived;
      persistState();
      state.activeTab = conversation.archived ? "archived" : "all";
      renderConversationList();
      renderChat();
      setStatus(`${conversation.name} ${conversation.archived ? "archived" : "restored"} in this preview.`);
    } else if (button.dataset.conversationAction === "report") {
      showPreview("Report conversation preview", "Reporting is not connected in this frontend preview. No report was submitted.", button);
    }

    document.querySelector("[data-more-actions]").hidden = true;
    document.querySelector("[data-more-toggle]").setAttribute("aria-expanded", "false");
  });

  document.querySelector("[data-message-log]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-attachment-preview]");
    if (!button) return;

    const name = button.dataset.attachmentPreview || "attachment";
    const isImage = button.dataset.attachmentIsImage === "true" || /\.(png|jpe?g|webp|gif)$/i.test(name);
    const blobEntry = sessionAttachmentBlobs.get(name);
    const src = button.dataset.attachmentSrc || (blobEntry && blobEntry.url) || "";
    const type = button.dataset.attachmentType || (isImage ? "Image" : "Document");
    const size = button.dataset.attachmentSize || "";
    const format = button.dataset.attachmentFormat || (isImage ? "image" : /\.pdf$/i.test(name) ? "pdf" : /\.txt$/i.test(name) ? "text" : /\.docx?$/i.test(name) ? "word" : "doc");

    if (isImage) {
      if (src) {
        openImageLightbox(src, name, size, button);
      } else {
        openAttachmentViewer(name, "Image (session ended)", size, button, "image", "");
      }
    } else {
      openAttachmentViewer(name, type, size, button, format, src);
    }
  });

  document.querySelector("[data-back-to-conversations]").addEventListener("click", () => {
    state.mobileView = "list";
    syncMobilePanels();
    const selected = conversationList.querySelector(`[data-conversation-id="${state.selectedId}"]`);
    if (selected) selected.focus();
    else conversationSearch.focus();
  });

  document.querySelector("[data-coaching-toggle]").addEventListener("click", (event) => {
    state.coachingOpen = !state.coachingOpen;
    document.querySelector("[data-coaching-panel]").hidden = !state.coachingOpen;
    event.currentTarget.setAttribute("aria-expanded", String(state.coachingOpen));
    setStatus(state.coachingOpen
      ? "Illustrative message coaching opened. No AI service is connected."
      : "Illustrative message coaching closed.");
  });

  document.querySelector("[data-dismiss-coaching]").addEventListener("click", () => {
    state.coachingOpen = false;
    document.querySelector("[data-coaching-panel]").hidden = true;
    document.querySelector("[data-coaching-toggle]").setAttribute("aria-expanded", "false");
    document.querySelector("[data-coaching-toggle]").focus();
    setStatus("Illustrative message coaching tip dismissed.");
  });

  document.querySelector("[data-use-coaching-tip]").addEventListener("click", () => {
    const firstName = getActiveConversation().name.split(" ")[0];
    messageDraft.value = `Hi ${firstName}, I'm reaching out about [topic]. Would you be open to sharing your perspective?`;
    messageDraft.focus();
    setStatus("Sample opening added to the draft. Edit it to match your message before sending.");
  });

  document.querySelector("[data-emoji-toggle]").addEventListener("click", (event) => {
    const picker = document.querySelector("[data-emoji-picker]");
    picker.hidden = !picker.hidden;
    event.currentTarget.setAttribute("aria-expanded", String(!picker.hidden));
    if (!picker.hidden) picker.querySelector("button").focus();
  });

  document.querySelector("[data-emoji-picker]").addEventListener("click", (event) => {
    const button = event.target.closest("[data-emoji]");
    if (!button) return;
    insertAtCursor(button.dataset.emoji);
    document.querySelector("[data-emoji-picker]").hidden = true;
    document.querySelector("[data-emoji-toggle]").setAttribute("aria-expanded", "false");
    document.querySelector("[data-emoji-toggle]").focus();
  });

  document.querySelectorAll("[data-composer-action]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.dataset.composerAction === "code") {
        insertAtCursor("```\n\n```");
        setStatus("Empty code block added to the draft.");
      } else if (button.dataset.composerAction === "attachment") {
        if (fileInput) fileInput.click();
      }
    });
  });

  if (fileInput) {
    fileInput.addEventListener("change", (event) => {
      if (event.target.files && event.target.files[0]) {
        handleFileSelection(event.target.files[0]);
      }
    });
  }

  if (attachmentRemoveBtn) {
    attachmentRemoveBtn.addEventListener("click", () => {
      clearPendingAttachment();
      setStatus("Attachment removed.");
    });
  }

  document.querySelectorAll("[data-attachment-viewer-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeDialog(attachmentViewerDialog));
  });

  document.querySelectorAll("[data-lightbox-close]").forEach((btn) => {
    btn.addEventListener("click", () => closeDialog(imageLightboxDialog));
  });

  const downloadBtn = document.querySelector("[data-attachment-viewer-download]");
  if (downloadBtn) {
    downloadBtn.addEventListener("click", () => {
      const nameEl = document.querySelector("[data-attachment-viewer-name]");
      const fileName = nameEl ? nameEl.textContent : "document.txt";
      let dlUrl = "";
      let shouldRevoke = false;

      const blobEntry = sessionAttachmentBlobs.get(fileName);
      if (blobEntry && blobEntry.url) {
        dlUrl = blobEntry.url;
      } else if (fileName.endsWith(".txt") && sessionTextFiles.has(fileName)) {
        const textBlob = new Blob([sessionTextFiles.get(fileName)], { type: "text/plain" });
        dlUrl = URL.createObjectURL(textBlob);
        shouldRevoke = true;
      } else if (fileName.endsWith(".pdf")) {
        const samplePdf = createSamplePdfBlob(fileName);
        dlUrl = URL.createObjectURL(samplePdf);
        shouldRevoke = true;
      } else {
        const fallbackBlob = new Blob([`AlumniLink sample attachment content for: ${fileName}\nTimestamp: ${new Date().toISOString()}`], { type: "text/plain" });
        dlUrl = URL.createObjectURL(fallbackBlob);
        shouldRevoke = true;
      }

      const a = document.createElement("a");
      a.href = dlUrl;
      a.download = fileName;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      if (shouldRevoke) URL.revokeObjectURL(dlUrl);

      setStatus(`Download initiated for "${fileName}".`);
      closeDialog(attachmentViewerDialog);
    });
  }

  document.querySelectorAll("[data-header-action]").forEach((button) => {
    button.addEventListener("click", () => {
      const callType = button.dataset.headerAction === "voice" ? "voice" : "video";
      showPreview(
        `${callType === "voice" ? "Voice" : "Video"} call preview`,
        "Calling is not connected in this frontend preview. No call was placed.",
        button
      );
    });
  });

  document.querySelectorAll("[data-preview-action]").forEach((button) => {
    button.addEventListener("click", () => {
      showPreview(button.dataset.previewTitle, button.dataset.previewMessage, button);
    });
  });

  document.querySelector("[data-new-message]").addEventListener("click", (event) => {
    openNewMessageDialog(event.currentTarget);
  });

  document.querySelectorAll("[data-new-message-close]").forEach((button) => {
    button.addEventListener("click", () => closeDialog(newMessageDialog));
  });

  document.querySelector("[data-new-message-form]").addEventListener("submit", (event) => {
    event.preventDefault();
    const id = document.querySelector("[data-new-message-contact]").value;
    closeDialog(newMessageDialog);
    selectConversation(id, true);
    window.setTimeout(() => messageDraft.focus(), 0);
  });

  document.querySelector("[data-dialog-close]").addEventListener("click", () => closeDialog(previewDialog));

  [previewDialog, newMessageDialog, attachmentViewerDialog, imageLightboxDialog].filter(Boolean).forEach((dialog) => {
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) closeDialog(dialog);
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      closeDialog(dialog);
    });
    dialog.addEventListener("close", () => {
      if (lastDialogTrigger && document.contains(lastDialogTrigger)) lastDialogTrigger.focus();
    });
  });

  if (menuButton) {
    menuButton.addEventListener("click", () => {
      window.setTimeout(() => {
        updateSidebarInert();
        if (document.body.classList.contains("menu-open")) {
          const firstLink = sidebar.querySelector("a");
          if (firstLink) firstLink.focus();
        } else {
          menuButton.focus();
        }
      }, 0);
    });
  }

  if (sidebarBackdrop) {
    sidebarBackdrop.addEventListener("click", () => {
      window.setTimeout(() => {
        updateSidebarInert();
        if (menuButton) menuButton.focus();
      }, 0);
    });
  }

  if (sidebar) {
    sidebar.addEventListener("click", (event) => {
      if (event.target.closest("a") && window.innerWidth < 768) {
        window.setTimeout(updateSidebarInert, 0);
      }
    });
  }

  document.addEventListener("keydown", (event) => {
    if (event.key === "Escape") {
      const openDialog = document.querySelector("dialog[open]");
      if (openDialog) {
        event.preventDefault();
        closeDialog(openDialog);
        return;
      }

      if (!filterPanel.hidden) {
        filterPanel.hidden = true;
        filterToggle.setAttribute("aria-expanded", "false");
        filterToggle.focus();
      }
      if (document.body.classList.contains("menu-open") && menuButton) menuButton.click();
      if (!document.querySelector("[data-more-actions]").hidden) {
        document.querySelector("[data-more-actions]").hidden = true;
        document.querySelector("[data-more-toggle]").setAttribute("aria-expanded", "false");
        document.querySelector("[data-more-toggle]").focus();
      }
    }
  });

  window.addEventListener("resize", () => {
    syncMobilePanels();
    updateSidebarInert();
  });

  renderConversationList();
  renderChat();
  syncMobilePanels();
  updateSidebarInert();
})();
