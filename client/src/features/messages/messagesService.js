import { apiConfig as defaultApiConfig } from '../../api/config.js';
import {
  findConversationById,
  getMessageAttachmentInfo,
  normalizeMessagesPreviewData,
  validateMessageAttachment,
} from './messagesModel.js';
import { messagesPreviewData } from './messagesPreviewData.js';

export const MESSAGES_PREVIEW_STORAGE_KEY = 'alumnilink.messages.preview.v1';

function getDefaultStorage() {
  try {
    if (typeof window !== 'undefined' && window.localStorage) {
      return window.localStorage;
    }
  } catch {
    return null;
  }
  return null;
}

function readStoredState(storage) {
  if (!storage) return null;
  try {
    const raw = storage.getItem(MESSAGES_PREVIEW_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    return parsed && typeof parsed === 'object' && !Array.isArray(parsed) ? parsed : null;
  } catch {
    return null;
  }
}

function writeStoredState(storage, stateData) {
  if (!storage) return;
  try {
    storage.setItem(MESSAGES_PREVIEW_STORAGE_KEY, JSON.stringify(stateData));
  } catch {
    // Ignore storage quota or restricted-environment errors in preview mode.
  }
}

function removeStoredState(storage) {
  if (!storage) return;
  try {
    storage.removeItem(MESSAGES_PREVIEW_STORAGE_KEY);
  } catch {
    // Ignore restricted-environment storage errors.
  }
}

function throwIfAborted(signal) {
  if (signal?.aborted) {
    const error = new Error('Messages preview request was cancelled.');
    error.name = 'AbortError';
    throw error;
  }
}

function unknownConversationError(conversationId) {
  const error = new Error(
    `Unknown conversation ID: ${typeof conversationId === 'string' ? conversationId : 'invalid ID'}`,
  );
  error.name = 'NotFoundError';
  return error;
}

export function createMessagesPreviewService(
  initialData = messagesPreviewData,
  { storage = getDefaultStorage(), config = defaultApiConfig } = {},
) {
  let state = null;
  let nextMessageNumber = 1;
  const attachmentFiles = new Map();

  function ensureState() {
    if (state) return;
    const stored = readStoredState(storage);
    if (stored) {
      try {
        state = normalizeMessagesPreviewData(stored);
        return;
      } catch {
        removeStoredState(storage);
      }
    }
    state = normalizeMessagesPreviewData(initialData);
  }

  async function listConversations({ signal } = {}) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    ensureState();
    return structuredClone(state.conversations);
  }

  async function getConversationMessages(conversationId, { signal } = {}) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    ensureState();

    const conversation = findConversationById(state.conversations, conversationId);
    if (!conversation) {
      throw unknownConversationError(conversationId);
    }

    return structuredClone(state.messages
      .filter(message => message.conversationId === conversation.id)
      .slice()
      .sort((first, second) => (
        new Date(first.timestamp).getTime() - new Date(second.timestamp).getTime()
      )));
  }

  async function markConversationRead(conversationId, { signal } = {}) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    ensureState();

    const conversation = findConversationById(state.conversations, conversationId);
    if (!conversation) throw unknownConversationError(conversationId);
    conversation.unreadCount = 0;
    writeStoredState(storage, state);
    return structuredClone(conversation);
  }

  async function setConversationArchived(conversationId, archived, { signal } = {}) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    ensureState();

    const conversation = findConversationById(state.conversations, conversationId);
    if (!conversation) throw unknownConversationError(conversationId);
    conversation.archived = Boolean(archived);
    writeStoredState(storage, state);
    return structuredClone(conversation);
  }

  async function addPreviewMessage(conversationId, content, { signal } = {}) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    ensureState();

    const conversation = findConversationById(state.conversations, conversationId);
    if (!conversation) throw unknownConversationError(conversationId);

    const messageContent = typeof content === 'string'
      ? { text: content, attachments: [] }
      : content;
    const text = typeof messageContent?.text === 'string'
      ? messageContent.text.trim()
      : '';
    const inputAttachments = messageContent?.attachments === undefined
      ? []
      : messageContent.attachments;
    if (!Array.isArray(inputAttachments)) {
      throw new TypeError('Preview message attachments must be an array.');
    }
    if (!text && inputAttachments.length === 0) {
      throw new TypeError('A preview message requires text or at least one attachment.');
    }

    let id = `local-preview-message-${nextMessageNumber}`;
    while (state.messages.some(message => message.id === id)) {
      nextMessageNumber += 1;
      id = `local-preview-message-${nextMessageNumber}`;
    }
    nextMessageNumber += 1;

    const attachments = inputAttachments.map((attachment, index) => {
      const attachmentError = validateMessageAttachment(attachment);
      if (attachmentError) {
        throw new TypeError(`Invalid preview attachment: ${attachmentError}`);
      }

      const info = getMessageAttachmentInfo(attachment.name);
      return {
        id: `${id}-attachment-${index + 1}`,
        name: attachment.name,
        size: attachment.size,
        ...info,
      };
    });
    const timestamp = new Date().toISOString();
    const message = {
      id,
      conversationId: conversation.id,
      senderName: 'Alex Morgan',
      outgoing: true,
      text,
      timestamp,
      status: 'Local preview only',
      ...(attachments.length > 0 ? { attachments } : {}),
    };
    const nextState = structuredClone(state);
    nextState.messages.push(message);
    const updatedConversation = findConversationById(
      nextState.conversations,
      conversation.id,
    );
    updatedConversation.lastMessagePreview = text
      || (attachments.length === 1
        ? `Attachment: ${attachments[0].name}`
        : `${attachments.length} attachments`);
    updatedConversation.lastMessageTimestamp = timestamp;

    state = normalizeMessagesPreviewData(nextState);
    writeStoredState(storage, state);
    inputAttachments.forEach((attachment, index) => {
      if (attachment.file) {
        attachmentFiles.set(attachments[index].id, attachment.file);
      }
    });
    return structuredClone(message);
  }

  async function clearConversation(conversationId, { signal } = {}) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    if (config?.isConfigured) {
      const error = new Error(
        'Clearing conversations is not connected to a backend service yet.',
      );
      error.name = 'NotSupportedError';
      throw error;
    }
    ensureState();

    const conversation = findConversationById(state.conversations, conversationId);
    if (!conversation) throw unknownConversationError(conversationId);

    const nextState = structuredClone(state);
    const removedMessages = nextState.messages.filter(
      message => message.conversationId === conversation.id,
    );
    removedMessages.forEach(message => {
      (message.attachments || []).forEach(attachment => {
        attachmentFiles.delete(attachment.id);
      });
    });

    nextState.messages = nextState.messages.filter(
      message => message.conversationId !== conversation.id,
    );
    const updatedConversation = findConversationById(
      nextState.conversations,
      conversation.id,
    );
    updatedConversation.unreadCount = 0;
    updatedConversation.lastMessagePreview = 'Conversation cleared in local preview';
    updatedConversation.lastMessageTimestamp = new Date().toISOString();

    state = normalizeMessagesPreviewData(nextState);
    writeStoredState(storage, state);
    return structuredClone(
      findConversationById(state.conversations, conversation.id),
    );
  }

  async function deleteConversation(conversationId, { signal } = {}) {
    throwIfAborted(signal);
    await Promise.resolve();
    throwIfAborted(signal);
    if (config?.isConfigured) {
      const error = new Error(
        'Deleting conversations is not connected to a backend service yet.',
      );
      error.name = 'NotSupportedError';
      throw error;
    }
    ensureState();

    const conversation = findConversationById(state.conversations, conversationId);
    if (!conversation) throw unknownConversationError(conversationId);

    const nextState = structuredClone(state);
    const removedMessages = nextState.messages.filter(
      message => message.conversationId === conversation.id,
    );
    removedMessages.forEach(message => {
      (message.attachments || []).forEach(attachment => {
        attachmentFiles.delete(attachment.id);
      });
    });

    nextState.conversations = nextState.conversations.filter(
      item => item.id !== conversation.id,
    );
    nextState.messages = nextState.messages.filter(
      message => message.conversationId !== conversation.id,
    );

    state = normalizeMessagesPreviewData(nextState);
    writeStoredState(storage, state);
    return { deletedId: conversation.id };
  }

  function getAttachmentFile(attachmentId) {
    return attachmentFiles.get(attachmentId) || null;
  }

  function reset() {
    state = normalizeMessagesPreviewData(initialData);
    nextMessageNumber = 1;
    attachmentFiles.clear();
    removeStoredState(storage);
  }

  return Object.freeze({
    listConversations,
    getConversationMessages,
    markConversationRead,
    setConversationArchived,
    addPreviewMessage,
    clearConversation,
    deleteConversation,
    getAttachmentFile,
    reset,
  });
}

export const messagesPreviewService = createMessagesPreviewService();
