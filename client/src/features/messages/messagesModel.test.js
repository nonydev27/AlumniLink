import assert from 'node:assert/strict';
import {
  filterConversationResults,
  filterConversationsByTab,
  findConversationById,
  formatMessageAttachmentSize,
  getConversationTabCounts,
  getMessageAttachmentInfo,
  getMessagesForConversation,
  groupMessagesByDate,
  MAX_MESSAGE_ATTACHMENT_SIZE,
  normalizeMessagesPreviewData,
  searchConversations,
  searchMessages,
  validateMessageAttachment,
  validateMessagesPreviewData,
} from './messagesModel.js';
import { messagesPreviewData } from './messagesPreviewData.js';

assert.deepEqual(validateMessagesPreviewData(messagesPreviewData), []);

const duplicateConversationId = structuredClone(messagesPreviewData);
duplicateConversationId.conversations[1].id =
  duplicateConversationId.conversations[0].id;
assert.ok(
  validateMessagesPreviewData(duplicateConversationId)
    .some(error => error.includes('Conversation IDs must be unique')),
);

const invalidTimestamp = structuredClone(messagesPreviewData);
invalidTimestamp.conversations[0].lastMessageTimestamp = 'not-a-date';
assert.ok(
  validateMessagesPreviewData(invalidTimestamp)
    .some(error => error.includes('lastMessageTimestamp')),
);

const invalidMessageDirection = structuredClone(messagesPreviewData);
invalidMessageDirection.messages[0].outgoing = 'no';
assert.ok(
  validateMessagesPreviewData(invalidMessageDirection)
    .some(error => error.includes('outgoing')),
);

const unknownAssociation = structuredClone(messagesPreviewData);
unknownAssociation.messages[0].conversationId = 'conversation-missing';
assert.ok(
  validateMessagesPreviewData(unknownAssociation)
    .some(error => error.includes('conversationId')),
);

const duplicateMessageId = structuredClone(messagesPreviewData);
duplicateMessageId.messages[1].id = duplicateMessageId.messages[0].id;
assert.ok(
  validateMessagesPreviewData(duplicateMessageId)
    .some(error => error.includes('Message IDs must be unique')),
);

const missingConversationField = structuredClone(messagesPreviewData);
delete missingConversationField.conversations[0].contact.role;
assert.throws(
  () => normalizeMessagesPreviewData(missingConversationField),
  TypeError,
);

assert.ok(
  validateMessagesPreviewData({ source: 'fictional-preview' })
    .some(error => error.includes('conversations')),
);
assert.deepEqual(validateMessagesPreviewData(null), [
  'Messages preview data must be an object.',
]);

assert.equal(
  findConversationById(
    messagesPreviewData.conversations,
    'conversation-nia-adusei',
  ),
  messagesPreviewData.conversations[0],
);
assert.equal(
  findConversationById(messagesPreviewData.conversations, 'unknown'),
  null,
);
assert.equal(findConversationById(null, 'conversation-nia-adusei'), null);

const niaMessages = getMessagesForConversation(
  messagesPreviewData.messages,
  'conversation-nia-adusei',
);
assert.equal(niaMessages.length, 3);
assert.equal(niaMessages[0].id, 'message-nia-1');
assert.deepEqual(
  getMessagesForConversation(messagesPreviewData.messages, 'unknown'),
  [],
);
assert.equal(messagesPreviewData.messages[0].outgoing, false);
assert.equal(messagesPreviewData.messages[1].outgoing, true);

const niaMessagesReversed = niaMessages.slice().reverse();
const niaDateGroups = groupMessagesByDate(niaMessagesReversed);
assert.equal(niaDateGroups.length, 1);
assert.deepEqual(
  niaDateGroups[0].messages.map(message => message.id),
  ['message-nia-1', 'message-nia-2', 'message-nia-3'],
);
assert.equal(niaDateGroups[0].dateKey, '2026-11-28');
assert.equal(groupMessagesByDate([]).length, 0);
const multiDateGroups = groupMessagesByDate([
  { ...niaMessages[0], timestamp: '2026-11-28T12:00:00Z' },
  { ...niaMessages[1], timestamp: '2026-11-27T12:00:00Z' },
  { ...niaMessages[2], timestamp: '2026-11-28T13:00:00Z' },
]);
assert.deepEqual(
  multiDateGroups.map(group => group.dateKey),
  ['2026-11-27', '2026-11-28'],
);
assert.deepEqual(
  multiDateGroups.map(group => group.messages.length),
  [1, 2],
);
assert.deepEqual(searchMessages(niaMessages, '  WORKFLOW  ').map(message => message.id), [
  'message-nia-3',
]);
assert.equal(searchMessages(niaMessages, 'no match').length, 0);
assert.equal(searchMessages(niaMessages, '  ').length, niaMessages.length);

[
  'guide.pdf',
  'resume.doc',
  'resume.docx',
  'budget.xls',
  'budget.xlsx',
  'slides.ppt',
  'slides.pptx',
  'notes.txt',
  'photo.png',
  'photo.jpg',
  'photo.jpeg',
  'photo.webp',
].forEach(name => {
  assert.equal(validateMessageAttachment({ name, size: 1024 }), '');
});
assert.equal(getMessageAttachmentInfo('PHOTO.JPEG').previewKind, 'image');
assert.equal(getMessageAttachmentInfo('guide.pdf').previewKind, 'pdf');
assert.equal(getMessageAttachmentInfo('notes.txt').previewKind, 'text');
assert.equal(getMessageAttachmentInfo('resume.docx').previewKind, 'unsupported');
assert.match(validateMessageAttachment({ name: 'image.gif', size: 12 }), /Unsupported file type/);
assert.match(validateMessageAttachment({ name: 'notes.txt', size: -1 }), /size is invalid/);
assert.equal(
  validateMessageAttachment({ name: 'notes.txt', size: MAX_MESSAGE_ATTACHMENT_SIZE }),
  '',
);
assert.match(
  validateMessageAttachment({
    name: 'large.pdf',
    size: MAX_MESSAGE_ATTACHMENT_SIZE + 1,
  }),
  /10 MB or smaller/,
);
assert.equal(formatMessageAttachmentSize(1536), '1.5 KB');

const attachmentOnlyData = structuredClone(messagesPreviewData);
attachmentOnlyData.messages[0].text = '';
attachmentOnlyData.messages[0].attachments = [{
  id: 'attachment-model-test',
  name: 'preview.pdf',
  size: 1024,
  extension: 'pdf',
  mimeType: 'application/pdf',
  previewKind: 'pdf',
}];
assert.deepEqual(validateMessagesPreviewData(attachmentOnlyData), []);

const emptyMessageData = structuredClone(messagesPreviewData);
emptyMessageData.messages[0].text = '  ';
assert.ok(
  validateMessagesPreviewData(emptyMessageData)
    .some(error => error.includes('must contain text or at least one attachment')),
);

const normalized = normalizeMessagesPreviewData(messagesPreviewData);
assert.notEqual(normalized, messagesPreviewData);
assert.notEqual(normalized.conversations, messagesPreviewData.conversations);
assert.notEqual(normalized.messages, messagesPreviewData.messages);
normalized.conversations[0].contact.name = 'Changed Preview Name';
assert.equal(
  messagesPreviewData.conversations[0].contact.name,
  'Nia Adusei',
);

assert.deepEqual(getConversationTabCounts(messagesPreviewData.conversations), {
  all: 3,
  unread: 3,
  mentors: 2,
  archived: 1,
});
assert.deepEqual(
  filterConversationsByTab(messagesPreviewData.conversations, 'all')
    .map(conversation => conversation.id),
  [
    'conversation-nia-adusei',
    'conversation-tariq-owusu',
    'conversation-ama-serwaa',
  ],
);
assert.deepEqual(
  filterConversationsByTab(messagesPreviewData.conversations, 'unread')
    .map(conversation => conversation.id),
  [
    'conversation-tariq-owusu',
    'conversation-ama-serwaa',
  ],
);
assert.deepEqual(
  filterConversationsByTab(messagesPreviewData.conversations, 'mentors')
    .map(conversation => conversation.id),
  [
    'conversation-nia-adusei',
    'conversation-ama-serwaa',
  ],
);
assert.deepEqual(
  filterConversationsByTab(messagesPreviewData.conversations, 'archived')
    .map(conversation => conversation.id),
  ['conversation-kojo-baffour'],
);
assert.deepEqual(filterConversationsByTab(messagesPreviewData.conversations, 'unknown'), []);

const readConversationState = structuredClone(messagesPreviewData.conversations);
readConversationState[1].unreadCount = 0;
assert.equal(getConversationTabCounts(readConversationState).unread, 2);

const archivedState = structuredClone(messagesPreviewData.conversations);
archivedState[0].archived = true;
assert.equal(getConversationTabCounts(archivedState).all, 2);
assert.equal(getConversationTabCounts(archivedState).archived, 2);

[
  ['  nIa adUSei  ', ['conversation-nia-adusei']],
  ['platform engineer', ['conversation-nia-adusei']],
  ['blue kestrel', ['conversation-nia-adusei']],
  ['fictional alumni profile', [
    'conversation-nia-adusei',
    'conversation-tariq-owusu',
    'conversation-ama-serwaa',
    'conversation-kojo-baffour',
  ]],
  ['simplest workflow', ['conversation-nia-adusei']],
  ['event schedule', ['conversation-nia-adusei']],
].forEach(([query, expected]) => {
  assert.deepEqual(
    searchConversations(
      messagesPreviewData.conversations,
      query,
      messagesPreviewData.messages,
    ).map(conversation => conversation.id),
    expected,
    `Unexpected search result for "${query}".`,
  );
});

assert.deepEqual(
  searchConversations(
    messagesPreviewData.conversations,
    '  ',
    messagesPreviewData.messages,
  ).map(conversation => conversation.id),
  messagesPreviewData.conversations.map(conversation => conversation.id),
);

assert.deepEqual(
  filterConversationResults(
    messagesPreviewData.conversations,
    { contactType: 'mentor' },
    messagesPreviewData.messages,
  ).map(conversation => conversation.id),
  [
    'conversation-nia-adusei',
    'conversation-ama-serwaa',
    'conversation-kojo-baffour',
  ],
);
assert.deepEqual(
  filterConversationResults(
    messagesPreviewData.conversations,
    { contactType: 'alumni' },
    messagesPreviewData.messages,
  ).map(conversation => conversation.id),
  ['conversation-tariq-owusu'],
);
assert.deepEqual(
  filterConversationResults(
    messagesPreviewData.conversations,
    { activeNow: true },
    messagesPreviewData.messages,
  ).map(conversation => conversation.id),
  ['conversation-nia-adusei', 'conversation-tariq-owusu'],
);
assert.deepEqual(
  filterConversationResults(
    messagesPreviewData.conversations,
    { query: 'research', contactType: 'mentor', activeNow: false },
    messagesPreviewData.messages,
  ).map(conversation => conversation.id),
  ['conversation-ama-serwaa'],
);
assert.deepEqual(
  filterConversationResults(
    messagesPreviewData.conversations,
    { query: 'no matching preview text', contactType: 'alumni', activeNow: true },
    messagesPreviewData.messages,
  ),
  [],
);

assert.deepEqual(
  getConversationTabCounts(
    messagesPreviewData.conversations,
    { contactType: 'mentor' },
    messagesPreviewData.messages,
  ),
  { all: 2, unread: 2, mentors: 2, archived: 1 },
);

console.log(
  'Messages model checks passed (conversation/message validation, associations, lookup, ordering, and cloning).',
);
