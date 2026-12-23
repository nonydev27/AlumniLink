import assert from 'node:assert/strict';
import {
  createMessagesPreviewService,
  MESSAGES_PREVIEW_STORAGE_KEY,
  messagesPreviewService,
} from './messagesService.js';
import { messagesPreviewData } from './messagesPreviewData.js';

const firstList = await messagesPreviewService.listConversations();
assert.equal(firstList.length, messagesPreviewData.conversations.length);
assert.notEqual(firstList, messagesPreviewData.conversations);
assert.notEqual(firstList[0], messagesPreviewData.conversations[0]);
assert.notEqual(firstList[0].contact, messagesPreviewData.conversations[0].contact);

firstList[0].contact.name = 'Mutated Preview Name';
const secondList = await messagesPreviewService.listConversations();
assert.equal(secondList[0].contact.name, 'Nia Adusei');

const niaMessages = await messagesPreviewService.getConversationMessages(
  'conversation-nia-adusei',
);
assert.equal(niaMessages.length, 3);
assert.notEqual(niaMessages, messagesPreviewData.messages);
niaMessages[0].text = 'Mutated preview message';
const nextNiaMessages = await messagesPreviewService.getConversationMessages(
  'conversation-nia-adusei',
);
assert.notEqual(
  nextNiaMessages[0].text,
  'Mutated preview message',
);

const readConversation = await messagesPreviewService.markConversationRead(
  'conversation-tariq-owusu',
);
assert.equal(readConversation.unreadCount, 0);
const afterRead = await messagesPreviewService.listConversations();
assert.equal(
  afterRead.find(conversation => conversation.id === 'conversation-tariq-owusu')
    .unreadCount,
  0,
);

const archivedConversation = await messagesPreviewService.setConversationArchived(
  'conversation-nia-adusei',
  true,
);
assert.equal(archivedConversation.archived, true);
const afterArchive = await messagesPreviewService.listConversations();
assert.equal(
  afterArchive.find(conversation => conversation.id === 'conversation-nia-adusei')
    .archived,
  true,
);
const restoredConversation = await messagesPreviewService.setConversationArchived(
  'conversation-nia-adusei',
  false,
);
assert.equal(restoredConversation.archived, false);

messagesPreviewService.reset();
const resetConversations = await messagesPreviewService.listConversations();
assert.equal(
  resetConversations.find(conversation => conversation.id === 'conversation-tariq-owusu')
    .unreadCount,
  1,
);
assert.equal(
  resetConversations.find(conversation => conversation.id === 'conversation-nia-adusei')
    .archived,
  false,
);

await assert.rejects(
  messagesPreviewService.getConversationMessages('conversation-unknown'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  messagesPreviewService.getConversationMessages(''),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  messagesPreviewService.getConversationMessages(null),
  error => error.name === 'NotFoundError',
);

const abortedBeforeCall = new AbortController();
abortedBeforeCall.abort();
await assert.rejects(
  messagesPreviewService.listConversations({ signal: abortedBeforeCall.signal }),
  error => error.name === 'AbortError',
);
await assert.rejects(
  messagesPreviewService.getConversationMessages(
    'conversation-nia-adusei',
    { signal: abortedBeforeCall.signal },
  ),
  error => error.name === 'AbortError',
);

const abortedDuringCall = new AbortController();
const pendingRequest = messagesPreviewService.listConversations({
  signal: abortedDuringCall.signal,
});
abortedDuringCall.abort();
await assert.rejects(pendingRequest, error => error.name === 'AbortError');

const invalidService = createMessagesPreviewService({
  source: 'invalid',
  conversations: [],
  messages: [],
});
await assert.rejects(invalidService.listConversations(), TypeError);
await assert.rejects(
  invalidService.getConversationMessages('conversation-nia-adusei'),
  TypeError,
);

const missingDataService = createMessagesPreviewService({
  source: 'fictional-preview',
  conversations: [],
});
await assert.rejects(missingDataService.listConversations(), TypeError);

const sendingService = createMessagesPreviewService();
const previewMessage = await sendingService.addPreviewMessage(
  'conversation-nia-adusei',
  '  A local-only follow-up.  ',
);
assert.equal(previewMessage.text, 'A local-only follow-up.');
assert.equal(previewMessage.conversationId, 'conversation-nia-adusei');
assert.equal(previewMessage.outgoing, true);
assert.equal(previewMessage.status, 'Local preview only');
const updatedConversation = (await sendingService.listConversations())
  .find(conversation => conversation.id === 'conversation-nia-adusei');
assert.equal(updatedConversation.lastMessagePreview, previewMessage.text);
assert.equal(updatedConversation.lastMessageTimestamp, previewMessage.timestamp);
assert.equal(
  messagesPreviewData.conversations[0].lastMessagePreview,
  'Start with the simplest workflow and test it first.',
);
const sentMessages = await sendingService.getConversationMessages(
  'conversation-nia-adusei',
);
assert.equal(sentMessages.at(-1).id, previewMessage.id);
assert.notEqual(sentMessages.at(-1), previewMessage);
await assert.rejects(
  sendingService.addPreviewMessage('conversation-unknown', 'Not added'),
  error => error.name === 'NotFoundError',
);
await assert.rejects(
  sendingService.addPreviewMessage('conversation-nia-adusei', '   '),
  TypeError,
);
await assert.rejects(
  sendingService.addPreviewMessage('conversation-nia-adusei', {
    text: '',
    attachments: [{ name: 'unsupported.gif', size: 10 }],
  }),
  TypeError,
);
const attachmentService = createMessagesPreviewService();
const imageFile = { name: 'diagram.png', size: 2048 };
const attachmentOnlyMessage = await attachmentService.addPreviewMessage(
  'conversation-nia-adusei',
  {
    text: '',
    attachments: [{ ...imageFile, file: imageFile }],
  },
);
assert.equal(attachmentOnlyMessage.text, '');
assert.equal(attachmentOnlyMessage.attachments.length, 1);
assert.equal(attachmentOnlyMessage.attachments[0].previewKind, 'image');
assert.equal(
  attachmentService.getAttachmentFile(attachmentOnlyMessage.attachments[0].id),
  imageFile,
);
assert.equal(
  (await attachmentService.listConversations())
    .find(conversation => conversation.id === 'conversation-nia-adusei')
    .lastMessagePreview,
  'Attachment: diagram.png',
);
const textAndAttachmentMessage = await attachmentService.addPreviewMessage(
  'conversation-tariq-owusu',
  {
    text: 'Here are my notes.',
    attachments: [{
      name: 'notes.txt',
      size: 20,
      file: { name: 'notes.txt', size: 20 },
    }],
  },
);
assert.equal(textAndAttachmentMessage.text, 'Here are my notes.');
assert.equal(textAndAttachmentMessage.attachments[0].previewKind, 'text');
const niaAttachmentHistory = await attachmentService.getConversationMessages(
  'conversation-nia-adusei',
);
assert.equal(niaAttachmentHistory.length, 4);
assert.equal(niaAttachmentHistory.at(-1).id, attachmentOnlyMessage.id);
assert.equal(
  niaAttachmentHistory.at(-1).attachments[0].id,
  attachmentOnlyMessage.attachments[0].id,
);
const tariqAttachmentHistory = await attachmentService.getConversationMessages(
  'conversation-tariq-owusu',
);
assert.equal(tariqAttachmentHistory.length, 3);
assert.equal(tariqAttachmentHistory.at(-1).id, textAndAttachmentMessage.id);
attachmentService.reset();
assert.equal(
  attachmentService.getAttachmentFile(attachmentOnlyMessage.attachments[0].id),
  null,
);
const emptyHistoryData = structuredClone(messagesPreviewData);
emptyHistoryData.messages = emptyHistoryData.messages.filter(
  message => message.conversationId !== 'conversation-kojo-baffour',
);
const emptyHistoryService = createMessagesPreviewService(emptyHistoryData);
assert.deepEqual(
  await emptyHistoryService.getConversationMessages('conversation-kojo-baffour'),
  [],
);
const abortedSend = new AbortController();
abortedSend.abort();
await assert.rejects(
  sendingService.addPreviewMessage(
    'conversation-nia-adusei',
    'Cancelled locally',
    { signal: abortedSend.signal },
  ),
  error => error.name === 'AbortError',
);

const storageMap = new Map();
const mockStorage = {
  getItem: key => (storageMap.has(key) ? storageMap.get(key) : null),
  setItem: (key, value) => storageMap.set(key, String(value)),
  removeItem: key => storageMap.delete(key),
};

const persistedWriter = createMessagesPreviewService(messagesPreviewData, {
  storage: mockStorage,
});
const persistedMessage = await persistedWriter.addPreviewMessage(
  'conversation-tariq-owusu',
  'Persisted across refresh',
);
await persistedWriter.markConversationRead('conversation-tariq-owusu');

const persistedReader = createMessagesPreviewService(messagesPreviewData, {
  storage: mockStorage,
});
const restoredConversations = await persistedReader.listConversations();
const restoredTariq = restoredConversations.find(
  conversation => conversation.id === 'conversation-tariq-owusu',
);
assert.equal(restoredTariq.unreadCount, 0);
assert.equal(restoredTariq.lastMessagePreview, 'Persisted across refresh');
assert.equal(restoredTariq.lastMessageTimestamp, persistedMessage.timestamp);
const restoredTariqMessages = await persistedReader.getConversationMessages(
  'conversation-tariq-owusu',
);
assert.equal(restoredTariqMessages.at(-1).text, 'Persisted across refresh');

const followUpMessage = await persistedReader.addPreviewMessage(
  'conversation-tariq-owusu',
  'Second message after reload',
);
assert.notEqual(followUpMessage.id, persistedMessage.id);

mockStorage.setItem(MESSAGES_PREVIEW_STORAGE_KEY, '{corrupt json');
const corruptJsonService = createMessagesPreviewService(messagesPreviewData, {
  storage: mockStorage,
});
const fallbackFromCorruptJson = await corruptJsonService.listConversations();
assert.equal(fallbackFromCorruptJson.length, messagesPreviewData.conversations.length);

mockStorage.setItem(
  MESSAGES_PREVIEW_STORAGE_KEY,
  JSON.stringify({ source: 'invalid', conversations: [], messages: [] }),
);
const invalidSchemaService = createMessagesPreviewService(messagesPreviewData, {
  storage: mockStorage,
});
const fallbackFromInvalidSchema = await invalidSchemaService.listConversations();
assert.equal(fallbackFromInvalidSchema.length, messagesPreviewData.conversations.length);

// Clear conversation: preserves conversation & archived status, clears messages, resets unread, persists
const clearWriter = createMessagesPreviewService(messagesPreviewData, {
  storage: mockStorage,
});
await clearWriter.setConversationArchived('conversation-ama-serwaa', true);
const clearedAma = await clearWriter.clearConversation('conversation-ama-serwaa');
assert.equal(clearedAma.unreadCount, 0);
assert.equal(clearedAma.archived, true);
assert.equal(clearedAma.lastMessagePreview, 'Conversation cleared in local preview');
assert.deepEqual(
  await clearWriter.getConversationMessages('conversation-ama-serwaa'),
  [],
);

const clearReader = createMessagesPreviewService(messagesPreviewData, {
  storage: mockStorage,
});
const restoredClearedAma = (await clearReader.listConversations()).find(
  conversation => conversation.id === 'conversation-ama-serwaa',
);
assert.equal(restoredClearedAma.archived, true);
assert.equal(restoredClearedAma.unreadCount, 0);
assert.equal(restoredClearedAma.lastMessagePreview, 'Conversation cleared in local preview');
assert.deepEqual(
  await clearReader.getConversationMessages('conversation-ama-serwaa'),
  [],
);

// Delete conversation: removes conversation and its messages, persists across reload
const deleteResult = await clearReader.deleteConversation('conversation-tariq-owusu');
assert.equal(deleteResult.deletedId, 'conversation-tariq-owusu');
const afterDeleteReader = createMessagesPreviewService(messagesPreviewData, {
  storage: mockStorage,
});
const afterDeleteConversations = await afterDeleteReader.listConversations();
assert.equal(
  afterDeleteConversations.some(conversation => conversation.id === 'conversation-tariq-owusu'),
  false,
);
await assert.rejects(
  afterDeleteReader.getConversationMessages('conversation-tariq-owusu'),
  error => error.name === 'NotFoundError',
);

// Backend-configured safeguard: never silently performs local clear/delete
const configuredBackendService = createMessagesPreviewService(messagesPreviewData, {
  storage: null,
  config: { isConfigured: true },
});
await assert.rejects(
  configuredBackendService.clearConversation('conversation-nia-adusei'),
  error => error.name === 'NotSupportedError',
);
await assert.rejects(
  configuredBackendService.deleteConversation('conversation-nia-adusei'),
  error => error.name === 'NotSupportedError',
);

console.log(
  'Messages preview service checks passed (cloning, lookup, local preview message addition, clear/delete, persistence, malformed data, and cancellation).',
);
