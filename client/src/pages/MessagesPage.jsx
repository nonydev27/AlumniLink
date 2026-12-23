import { useEffect, useRef, useState } from 'react';
import { messagesPreviewService } from '../features/messages/messagesService.js';
import ConversationList from '../features/messages/ConversationList.jsx';
import MessageHistory from '../features/messages/MessageHistory.jsx';
import './MessagesPage.css';

function createAttachmentPreviewUrl(file, previewKind, ownedUrls) {
  if (!file || !['image', 'pdf'].includes(previewKind)) return '';
  try {
    const url = URL.createObjectURL(file);
    ownedUrls.current.add(url);
    return url;
  } catch {
    return '';
  }
}

function releaseAttachmentPreviewUrls(ownedUrls) {
  ownedUrls.current.forEach(url => URL.revokeObjectURL(url));
  ownedUrls.current.clear();
}

export default function MessagesPage() {
  const [conversations, setConversations] = useState([]);
  const [messages, setMessages] = useState([]);
  const [selectedConversationId, setSelectedConversationId] = useState('');
  const [loadError, setLoadError] = useState(null);
  const [loadAttempt, setLoadAttempt] = useState(0);
  const [status, setStatus] = useState('loading');
  const attachmentPreviewUrls = useRef(new Set());

  useEffect(() => () => {
    releaseAttachmentPreviewUrls(attachmentPreviewUrls);
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    let isActive = true;

    messagesPreviewService
      .listConversations({ signal: controller.signal })
      .then(async items => {
        if (!isActive || controller.signal.aborted) return;

        const histories = await Promise.all(
          items.map(conversation =>
            messagesPreviewService.getConversationMessages(
              conversation.id,
              { signal: controller.signal },
            ),
          ),
        );
        if (!isActive || controller.signal.aborted) return;

        releaseAttachmentPreviewUrls(attachmentPreviewUrls);
        const loadedMessages = histories.flat().map(message => ({
          ...message,
          attachments: (message.attachments || []).map(attachment => {
            const file = messagesPreviewService.getAttachmentFile(attachment.id);
            return {
              ...attachment,
              file,
              previewUrl: createAttachmentPreviewUrl(
                file,
                attachment.previewKind,
                attachmentPreviewUrls,
              ),
            };
          }),
        }));

        setConversations(items);
        setMessages(loadedMessages);
        setSelectedConversationId(current => (
          current || items.find(conversation => !conversation.archived)?.id || items[0]?.id || ''
        ));
        setStatus('ready');
      })
      .catch(error => {
        if (
          !isActive
          || controller.signal.aborted
          || error?.name === 'AbortError'
        ) {
          return;
        }

        setLoadError(error);
        setStatus('error');
      });

    return () => {
      isActive = false;
      controller.abort();
    };
  }, [loadAttempt]);

  const retryLoading = () => {
    setLoadError(null);
    setStatus('loading');
    setLoadAttempt(attempt => attempt + 1);
  };

  const updateConversation = (conversationId, updates) => {
    setConversations(current => current.map(conversation =>
      conversation.id === conversationId
        ? { ...conversation, ...updates }
        : conversation,
    ));
  };

  const markConversationRead = async conversationId => {
    try {
      const updated = await messagesPreviewService.markConversationRead(
        conversationId,
      );
      updateConversation(conversationId, { unreadCount: updated.unreadCount });
    } catch (error) {
      setLoadError(error);
      setStatus('error');
    }
  };

  const setConversationArchived = async (conversationId, archived) => {
    try {
      const updated = await messagesPreviewService.setConversationArchived(
        conversationId,
        archived,
      );
      updateConversation(conversationId, { archived: updated.archived });
    } catch (error) {
      setLoadError(error);
      setStatus('error');
    }
  };

  const clearConversation = async conversationId => {
    const updated = await messagesPreviewService.clearConversation(conversationId);
    setMessages(current => current.filter(
      message => message.conversationId !== conversationId,
    ));
    updateConversation(conversationId, {
      unreadCount: updated.unreadCount,
      lastMessagePreview: updated.lastMessagePreview,
      lastMessageTimestamp: updated.lastMessageTimestamp,
    });
    return updated;
  };

  const deleteConversation = async conversationId => {
    await messagesPreviewService.deleteConversation(conversationId);
    const remaining = conversations.filter(
      conversation => conversation.id !== conversationId,
    );
    setMessages(current => current.filter(
      message => message.conversationId !== conversationId,
    ));
    setConversations(remaining);
    if (selectedConversationId === conversationId) {
      const nextSelected = remaining.find(conversation => !conversation.archived)?.id
        || remaining[0]?.id
        || '';
      setSelectedConversationId(nextSelected);
    }
  };

  const addPreviewMessage = async (conversationId, { text, attachments }) => {
    const message = await messagesPreviewService.addPreviewMessage(
      conversationId,
      {
        text,
        attachments: attachments.map(attachment => ({
          name: attachment.name,
          size: attachment.size,
          file: attachment.file,
        })),
      },
    );

    const displayedMessage = {
      ...message,
      attachments: (message.attachments || []).map((attachment, index) => {
        const file = attachments[index]?.file
          || messagesPreviewService.getAttachmentFile(attachment.id);
        return {
          ...attachment,
          file,
          previewUrl: createAttachmentPreviewUrl(
            file,
            attachment.previewKind,
            attachmentPreviewUrls,
          ),
        };
      }),
    };
    setMessages(current => [...current, displayedMessage]);
    updateConversation(conversationId, {
      lastMessagePreview: message.text || (
        message.attachments.length === 1
          ? `Attachment: ${message.attachments[0].name}`
          : `${message.attachments.length} attachments`
      ),
      lastMessageTimestamp: message.timestamp,
    });
    return displayedMessage;
  };

  const renderSelectedConversation = (
    conversation,
    { isNarrow, isVisible, onReturnToList },
  ) => (
    <MessageHistory
      key={conversation.id}
      conversation={conversation}
      messages={messages.filter(message => message.conversationId === conversation.id)}
      isNarrow={isNarrow}
      isVisible={isVisible}
      onReturnToList={onReturnToList}
      onSendMessage={addPreviewMessage}
      onClearConversation={clearConversation}
      onDeleteConversation={deleteConversation}
    />
  );

  const errorMessage = typeof loadError?.message === 'string'
    && loadError.message.trim()
    ? loadError.message
    : 'The fictional Messages preview could not be loaded.';

  return (
    <main className="messages-page">
      <h1 className="messages-page__sr-only">Messages</h1>

      {status === 'loading' && (
        <p
          className="messages-page__state"
          role="status"
          aria-live="polite"
          aria-busy="true"
        >
          Loading Messages preview…
        </p>
      )}

      {status === 'error' && (
        <section
          className="messages-page__error"
          role="alert"
          aria-labelledby="messages-error-title"
        >
          <div>
            <h2 id="messages-error-title">Messages preview unavailable</h2>
            <p>{errorMessage}</p>
          </div>
          <button
            type="button"
            className="messages-page__retry"
            onClick={retryLoading}
          >
            Try again
          </button>
        </section>
      )}

      {status === 'ready' && conversations.length === 0 && (
        <p className="messages-page__state" role="status">
          No fictional conversations are included in this preview.
        </p>
      )}

      {status === 'ready' && conversations.length > 0 && (
        <ConversationList
          conversations={conversations}
          messages={messages}
          onMarkRead={markConversationRead}
          onSetArchived={setConversationArchived}
          selectedConversationId={selectedConversationId}
          onSelectConversation={setSelectedConversationId}
          renderSelectedConversation={renderSelectedConversation}
        />
      )}
    </main>
  );
}
