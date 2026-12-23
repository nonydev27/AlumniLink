/**
 * @typedef {{
 *   id: string,
 *   contact: {
 *     name: string,
 *     initials: string,
 *     role: string,
 *     organization: string,
 *     alumni: string,
 *     location: string
 *   },
 *   conversationType: 'direct',
 *   isMentor: boolean,
 *   contactType: 'mentor' | 'alumni',
 *   activeNow: boolean,
 *   lastMessagePreview: string,
 *   lastMessageTimestamp: string,
 *   unreadCount: number,
 *   archived: boolean
 * }} MessageConversation
 *
 * @typedef {{
 *   id: string,
 *   conversationId: string,
 *   senderName: string,
 *   outgoing: boolean,
 *   text: string,
 *   timestamp: string,
 *   status?: string,
 *   attachments?: MessageAttachment[]
 * }} MessageRecord
 *
 * @typedef {{
 *   id: string,
 *   name: string,
 *   size: number,
 *   extension: string,
 *   mimeType: string,
 *   previewKind: 'image' | 'pdf' | 'text' | 'unsupported'
 * }} MessageAttachment
 *
 * @typedef {{
 *   source: 'fictional-preview',
 *   conversations: MessageConversation[],
 *   messages: MessageRecord[]
 * }} MessagesPreviewData
 */

export const MAX_MESSAGE_ATTACHMENT_SIZE = 10 * 1024 * 1024;

const attachmentTypes = Object.freeze({
  pdf: { mimeType: 'application/pdf', previewKind: 'pdf' },
  doc: { mimeType: 'application/msword', previewKind: 'unsupported' },
  docx: {
    mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    previewKind: 'unsupported',
  },
  xls: { mimeType: 'application/vnd.ms-excel', previewKind: 'unsupported' },
  xlsx: {
    mimeType: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    previewKind: 'unsupported',
  },
  ppt: { mimeType: 'application/vnd.ms-powerpoint', previewKind: 'unsupported' },
  pptx: {
    mimeType: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    previewKind: 'unsupported',
  },
  txt: { mimeType: 'text/plain', previewKind: 'text' },
  png: { mimeType: 'image/png', previewKind: 'image' },
  jpg: { mimeType: 'image/jpeg', previewKind: 'image' },
  jpeg: { mimeType: 'image/jpeg', previewKind: 'image' },
  webp: { mimeType: 'image/webp', previewKind: 'image' },
});

function isRecord(value) {
  return value !== null && typeof value === 'object' && !Array.isArray(value);
}

function isNonEmptyString(value) {
  return typeof value === 'string' && value.trim().length > 0;
}

function isValidTimestamp(value) {
  if (!isNonEmptyString(value)) return false;
  return Number.isFinite(new Date(value).getTime());
}

export function getMessageAttachmentInfo(fileName) {
  if (!isNonEmptyString(fileName)) return null;

  const extensionMatch = /\.([a-z0-9]+)$/i.exec(fileName.trim());
  if (!extensionMatch) return null;

  const extension = extensionMatch[1].toLowerCase();
  const type = attachmentTypes[extension];
  return type ? { extension, ...type } : null;
}

export function validateMessageAttachment(file) {
  if (!isRecord(file) || !isNonEmptyString(file.name)) {
    return 'Choose a file with a valid filename.';
  }
  if (!getMessageAttachmentInfo(file.name)) {
    return 'Unsupported file type. Choose PDF, DOC, DOCX, XLS, XLSX, PPT, PPTX, TXT, PNG, JPG, JPEG, or WEBP.';
  }
  if (!Number.isInteger(file.size) || file.size < 0) {
    return 'The file size is invalid.';
  }
  if (file.size > MAX_MESSAGE_ATTACHMENT_SIZE) {
    return 'Each file must be 10 MB or smaller.';
  }
  return '';
}

export function formatMessageAttachmentSize(size) {
  if (!Number.isFinite(size) || size < 0) return 'Unknown size';
  if (size < 1024) return `${size} B`;
  if (size < 1024 * 1024) return `${(size / 1024).toFixed(1)} KB`;
  return `${(size / (1024 * 1024)).toFixed(1)} MB`;
}

function validateConversation(conversation, path, errors) {
  [
    'id',
  ].forEach(field => {
    if (!isNonEmptyString(conversation[field])) {
      errors.push(`${path}.${field} must be a non-empty string.`);
    }
  });

  if (!isRecord(conversation.contact)) {
    errors.push(`${path}.contact must be an object.`);
  } else {
    [
      'name',
      'initials',
      'role',
      'organization',
      'alumni',
      'location',
    ].forEach(field => {
      if (!isNonEmptyString(conversation.contact[field])) {
        errors.push(`${path}.contact.${field} must be a non-empty string.`);
      }
    });
  }

  if (conversation.conversationType !== 'direct') {
    errors.push(`${path}.conversationType must be direct.`);
  }

  if (typeof conversation.isMentor !== 'boolean') {
    errors.push(`${path}.isMentor must be a boolean.`);
  }

  if (!['mentor', 'alumni'].includes(conversation.contactType)) {
    errors.push(`${path}.contactType must be mentor or alumni.`);
  }

  if (typeof conversation.activeNow !== 'boolean') {
    errors.push(`${path}.activeNow must be a boolean.`);
  }

  if (!isNonEmptyString(conversation.lastMessagePreview)) {
    errors.push(`${path}.lastMessagePreview must be a non-empty string.`);
  }

  if (!isValidTimestamp(conversation.lastMessageTimestamp)) {
    errors.push(`${path}.lastMessageTimestamp must be a valid timestamp.`);
  }

  if (!Number.isInteger(conversation.unreadCount) || conversation.unreadCount < 0) {
    errors.push(`${path}.unreadCount must be a non-negative integer.`);
  }

  if (typeof conversation.archived !== 'boolean') {
    errors.push(`${path}.archived must be a boolean.`);
  }
}

function validateMessage(message, path, conversationIds, attachmentIds, errors) {
  [
    'id',
    'conversationId',
    'senderName',
  ].forEach(field => {
    if (!isNonEmptyString(message[field])) {
      errors.push(`${path}.${field} must be a non-empty string.`);
    }
  });

  if (typeof message.text !== 'string') {
    errors.push(`${path}.text must be a string.`);
  }

  if (!isValidTimestamp(message.timestamp)) {
    errors.push(`${path}.timestamp must be a valid timestamp.`);
  }

  if (typeof message.outgoing !== 'boolean') {
    errors.push(`${path}.outgoing must be a boolean.`);
  }

  if (
    isNonEmptyString(message.conversationId)
    && !conversationIds.has(message.conversationId)
  ) {
    errors.push(`${path}.conversationId must reference a valid conversation.`);
  }

  if (message.status !== undefined && !isNonEmptyString(message.status)) {
    errors.push(`${path}.status must be a non-empty string when provided.`);
  }

  const attachments = message.attachments === undefined ? [] : message.attachments;
  if (!Array.isArray(attachments)) {
    errors.push(`${path}.attachments must be an array when provided.`);
    return;
  }

  attachments.forEach((attachment, index) => {
    const attachmentPath = `${path}.attachments[${index}]`;
    if (!isRecord(attachment)) {
      errors.push(`${attachmentPath} must be an object.`);
      return;
    }

    ['id', 'name', 'extension', 'mimeType', 'previewKind'].forEach(field => {
      if (!isNonEmptyString(attachment[field])) {
        errors.push(`${attachmentPath}.${field} must be a non-empty string.`);
      }
    });

    const attachmentError = validateMessageAttachment(attachment);
    if (attachmentError) errors.push(`${attachmentPath}: ${attachmentError}`);
    const info = getMessageAttachmentInfo(attachment.name);
    if (info && attachment.extension !== info.extension) {
      errors.push(`${attachmentPath}.extension does not match its filename.`);
    }
    if (info && attachment.mimeType !== info.mimeType) {
      errors.push(`${attachmentPath}.mimeType does not match its filename.`);
    }
    if (info && attachment.previewKind !== info.previewKind) {
      errors.push(`${attachmentPath}.previewKind does not match its filename.`);
    }

    if (isNonEmptyString(attachment.id)) {
      if (attachmentIds.has(attachment.id)) {
        errors.push('Attachment IDs must be unique.');
      }
      attachmentIds.add(attachment.id);
    }
  });

  if (
    typeof message.text === 'string'
    && !message.text.trim()
    && attachments.length === 0
  ) {
    errors.push(`${path} must contain text or at least one attachment.`);
  }
}

export function validateMessagesPreviewData(data) {
  const errors = [];

  if (!isRecord(data)) {
    return ['Messages preview data must be an object.'];
  }

  if (data.source !== 'fictional-preview') {
    errors.push('Messages preview data source must be fictional-preview.');
  }

  if (!Array.isArray(data.conversations)) {
    errors.push('Messages preview conversations must be an array.');
  }

  if (!Array.isArray(data.messages)) {
    errors.push('Messages preview messages must be an array.');
  }

  if (!Array.isArray(data.conversations) || !Array.isArray(data.messages)) {
    return errors;
  }

  const conversationIds = new Set();
  data.conversations.forEach((conversation, index) => {
    const path = `conversations[${index}]`;
    if (!isRecord(conversation)) {
      errors.push(`${path} must be an object.`);
      return;
    }

    validateConversation(conversation, path, errors);
    if (isNonEmptyString(conversation.id)) {
      conversationIds.add(conversation.id);
    }
  });

  if (
    conversationIds.size
    !== data.conversations.filter(conversation => (
      isRecord(conversation) && isNonEmptyString(conversation.id)
    )).length
  ) {
    errors.push('Conversation IDs must be unique.');
  }

  const messageIds = new Set();
  const attachmentIds = new Set();
  data.messages.forEach((message, index) => {
    const path = `messages[${index}]`;
    if (!isRecord(message)) {
      errors.push(`${path} must be an object.`);
      return;
    }

    validateMessage(message, path, conversationIds, attachmentIds, errors);
    if (isNonEmptyString(message.id)) {
      messageIds.add(message.id);
    }
  });

  if (
    messageIds.size
    !== data.messages.filter(message => (
      isRecord(message) && isNonEmptyString(message.id)
    )).length
  ) {
    errors.push('Message IDs must be unique.');
  }

  return errors;
}

export function normalizeMessagesPreviewData(data) {
  const errors = validateMessagesPreviewData(data);
  if (errors.length > 0) {
    throw new TypeError(`Invalid Messages preview data: ${errors.join(' ')}`);
  }

  return structuredClone(data);
}

export function findConversationById(conversations, conversationId) {
  if (!Array.isArray(conversations) || !isNonEmptyString(conversationId)) {
    return null;
  }

  const normalizedId = conversationId.trim();
  return conversations.find(conversation => (
    isRecord(conversation) && conversation.id === normalizedId
  )) || null;
}

export function getMessagesForConversation(messages, conversationId) {
  if (!Array.isArray(messages) || !isNonEmptyString(conversationId)) {
    return [];
  }

  const normalizedId = conversationId.trim();
  return messages
    .filter(message => isRecord(message) && message.conversationId === normalizedId)
    .slice()
    .sort((first, second) => {
      const firstTime = new Date(first.timestamp).getTime();
      const secondTime = new Date(second.timestamp).getTime();
      return firstTime - secondTime;
    });
}

export function searchMessages(messages, query = '') {
  if (!Array.isArray(messages)) return [];

  const normalizedQuery = typeof query === 'string'
    ? query.trim().toLowerCase()
    : '';
  const records = messages.filter(isRecord);
  if (!normalizedQuery) return records;

  return records.filter(message => (
    typeof message.text === 'string'
    && message.text.toLowerCase().includes(normalizedQuery)
  ));
}

export function groupMessagesByDate(messages) {
  if (!Array.isArray(messages)) return [];

  const sortedMessages = messages
    .filter(message => (
      isRecord(message) && isValidTimestamp(message.timestamp)
    ))
    .slice()
    .sort((first, second) => (
      new Date(first.timestamp).getTime() - new Date(second.timestamp).getTime()
    ));
  const groups = new Map();

  sortedMessages.forEach(message => {
    const date = new Date(message.timestamp);
    const dateKey = [
      date.getFullYear(),
      String(date.getMonth() + 1).padStart(2, '0'),
      String(date.getDate()).padStart(2, '0'),
    ].join('-');
    if (!groups.has(dateKey)) {
      groups.set(dateKey, {
        dateKey,
        label: new Intl.DateTimeFormat('en', {
          weekday: 'long',
          month: 'long',
          day: 'numeric',
          year: 'numeric',
        }).format(date),
        messages: [],
      });
    }
    groups.get(dateKey).messages.push(message);
  });

  return Array.from(groups.values());
}

export const MESSAGE_TABS = Object.freeze([
  'all',
  'unread',
  'mentors',
  'archived',
]);

export function getConversationTabCounts(
  conversations,
  filters = {},
  messages = [],
) {
  const records = Array.isArray(conversations)
    ? conversations.filter(isRecord)
    : [];
  const filtered = filterConversationResults(records, filters, messages);
  const active = filtered.filter(conversation => !conversation.archived);

  return {
    all: active.length,
    unread: active.reduce(
      (total, conversation) => total + (
        Number.isInteger(conversation.unreadCount)
          ? conversation.unreadCount
          : 0
      ),
      0,
    ),
    mentors: active.filter(conversation => conversation.isMentor).length,
    archived: filtered.filter(conversation => conversation.archived).length,
  };
}

export function filterConversationsByTab(conversations, tab) {
  if (!Array.isArray(conversations) || !MESSAGE_TABS.includes(tab)) return [];

  return conversations.filter(conversation => {
    if (!isRecord(conversation)) return false;
    if (tab === 'archived') return conversation.archived;
    if (tab === 'unread') {
      return !conversation.archived
        && Number.isInteger(conversation.unreadCount)
        && conversation.unreadCount > 0;
    }
    if (tab === 'mentors') {
      return !conversation.archived && conversation.isMentor;
    }
    return !conversation.archived;
  });
}

export function searchConversations(conversations, query = '', messages = []) {
  if (!Array.isArray(conversations)) return [];

  const normalizedQuery = typeof query === 'string'
    ? query.trim().toLowerCase()
    : '';
  if (!normalizedQuery) return conversations.filter(isRecord);

  return conversations.filter(conversation => {
    if (!isRecord(conversation) || !isRecord(conversation.contact)) return false;

    const contact = conversation.contact;
    const searchableValues = [
      contact.name,
      contact.role,
      contact.organization,
      contact.alumni,
      conversation.lastMessagePreview,
    ];

    if (Array.isArray(messages)) {
      messages.forEach(message => {
        if (
          isRecord(message)
          && message.conversationId === conversation.id
          && typeof message.text === 'string'
        ) {
          searchableValues.push(message.text);
        }
      });
    }

    return searchableValues.some(value =>
      typeof value === 'string'
      && value.toLowerCase().includes(normalizedQuery),
    );
  });
}

export function filterConversationResults(
  conversations,
  {
    query = '',
    contactType = 'all',
    activeNow = false,
  } = {},
  messages = [],
) {
  if (!Array.isArray(conversations)) return [];

  return searchConversations(conversations, query, messages).filter(conversation => {
    if (!isRecord(conversation)) return false;
    if (contactType !== 'all' && conversation.contactType !== contactType) {
      return false;
    }
    if (activeNow && conversation.activeNow !== true) return false;
    return true;
  });
}
