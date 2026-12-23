import { Suspense, lazy, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Code2, Download, Eye, FileText, Paperclip, Search, Send, Smile, X } from 'lucide-react';
import {
  EMOJI_CATEGORIES,
  readRecentEmojis,
  recordRecentEmoji,
  searchEmojis,
} from './emojiCatalog.js';
import {
  formatMessageAttachmentSize,
  getMessageAttachmentInfo,
  validateMessageAttachment,
} from './messagesModel.js';
import './MessageComposer.css';

const PdfVisualViewer = lazy(() => import('./renderers/PdfVisualViewer.jsx'));
const DocxVisualViewer = lazy(() => import('./renderers/DocxVisualViewer.jsx'));
const XlsxVisualViewer = lazy(() => import('./renderers/XlsxVisualViewer.jsx'));
const PptxVisualViewer = lazy(() => import('./renderers/PptxVisualViewer.jsx'));

const attachmentAccept = '.pdf,.doc,.docx,.xls,.xlsx,.ppt,.pptx,.txt,.png,.jpg,.jpeg,.webp';
const textPreviewLimit = 2000;
const fullTextViewerLimit = 50000;

const suggestedReplies = [
  'Thanks for sharing this. I will give it a try.',
  'That is helpful, thank you.',
  'Could you tell me a little more?',
];

function triggerAttachmentDownload(attachment) {
  if (!attachment?.file && !attachment?.previewUrl) return;
  const shouldRevoke = !attachment.previewUrl && Boolean(attachment.file);
  const url = attachment.previewUrl || URL.createObjectURL(attachment.file);
  const link = document.createElement('a');
  link.href = url;
  link.download = attachment.name || 'attachment';
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  if (shouldRevoke) {
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  }
}

function AttachmentViewerModal({
  attachment,
  previewUrl,
  fullText,
  onClose,
}) {
  const closeButtonRef = useRef(null);
  const titleId = useId();
  const isDocx = attachment.extension === 'docx';
  const isXlsx = attachment.extension === 'xlsx';
  const isPptx = attachment.extension === 'pptx';

  useEffect(() => {
    const previousFocus = document.activeElement;
    closeButtonRef.current?.focus();

    const handleKeyDown = event => {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [onClose]);

  return (
    <div
      className="messages-attachment-modal-backdrop"
      onMouseDown={event => {
        if (event.target === event.currentTarget) onClose();
      }}
    >
      <section
        className="messages-attachment-modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
      >
        <header className="messages-attachment-modal__header">
          <div className="messages-attachment-modal__title">
            <h3 id={titleId}>{attachment.name}</h3>
            <span>{formatMessageAttachmentSize(attachment.size)} · Local preview only</span>
          </div>
          <div className="messages-attachment-modal__actions">
            {(attachment.file || previewUrl) && (
              <button
                type="button"
                className="messages-attachment-modal__download"
                aria-label={`Download ${attachment.name}`}
                onClick={() => triggerAttachmentDownload(attachment)}
              >
                <Download aria-hidden="true" />
                Download
              </button>
            )}
            <button
              ref={closeButtonRef}
              type="button"
              className="messages-attachment-modal__close"
              aria-label="Close attachment viewer"
              onClick={onClose}
            >
              <X aria-hidden="true" />
            </button>
          </div>
        </header>

        <div className="messages-attachment-modal__body">
          {attachment.previewKind === 'image' && previewUrl && (
            <img
              src={previewUrl}
              alt={`Full size preview of ${attachment.name}`}
            />
          )}
          {attachment.previewKind === 'pdf' && attachment.file && (
            <Suspense fallback={<p className="messages-attachment-modal__doc-note" role="status">Loading PDF viewer…</p>}>
              <PdfVisualViewer
                file={attachment.file}
                previewUrl={previewUrl}
                fileName={attachment.name}
              />
            </Suspense>
          )}
          {attachment.previewKind === 'text' && (
            <div className="messages-attachment-modal__document">
              <pre>{fullText || 'This text file is empty.'}</pre>
            </div>
          )}
          {isDocx && attachment.file && (
            <Suspense fallback={<p className="messages-attachment-modal__doc-note" role="status">Loading Word document viewer…</p>}>
              <DocxVisualViewer file={attachment.file} fileName={attachment.name} />
            </Suspense>
          )}
          {isXlsx && attachment.file && (
            <Suspense fallback={<p className="messages-attachment-modal__doc-note" role="status">Loading Excel spreadsheet viewer…</p>}>
              <XlsxVisualViewer file={attachment.file} fileName={attachment.name} />
            </Suspense>
          )}
          {isPptx && attachment.file && (
            <Suspense fallback={<p className="messages-attachment-modal__doc-note" role="status">Loading PowerPoint slide viewer…</p>}>
              <PptxVisualViewer file={attachment.file} fileName={attachment.name} />
            </Suspense>
          )}
        </div>
      </section>
    </div>
  );
}

export function MessageAttachmentPreview({
  attachment,
  onRemove,
  removeButtonRef,
  isSubmitting = false,
  isHistory = false,
}) {
  const [textPreview, setTextPreview] = useState(null);
  const [fullText, setFullText] = useState('');
  const [textPreviewTruncated, setTextPreviewTruncated] = useState(false);
  const [previewError, setPreviewError] = useState('');
  const [isViewerOpen, setIsViewerOpen] = useState(false);
  const isDocx = attachment.extension === 'docx';
  const isXlsx = attachment.extension === 'xlsx';
  const isPptx = attachment.extension === 'pptx';
  const isLegacyBinary = ['doc', 'xls', 'ppt'].includes(attachment.extension);

  useEffect(() => {
    if (attachment.previewKind !== 'text' || !attachment.file) return undefined;

    let active = true;
    attachment.file.text()
      .then(text => {
        if (active) {
          setFullText(text.slice(0, fullTextViewerLimit));
          setTextPreview(text.slice(0, textPreviewLimit));
          setTextPreviewTruncated(text.length > textPreviewLimit);
        }
      })
      .catch(() => {
        if (active) setPreviewError('Text preview could not be opened.');
      });

    return () => {
      active = false;
    };
  }, [attachment.file, attachment.previewKind]);

  const hasPreview = Boolean(attachment.file);
  const previewUrl = attachment.previewUrl || '';
  const canDownload = Boolean(attachment.file || previewUrl);

  return (
    <article className={`messages-attachment${isHistory ? ' messages-attachment--history' : ''}`}>
      <div className="messages-attachment__header">
        <div className="messages-attachment__file">
          <strong>{attachment.name}</strong>
          <span>{formatMessageAttachmentSize(attachment.size)}</span>
        </div>
        <div className="messages-attachment__actions">
          {canDownload && (
            <button
              type="button"
              className="messages-attachment__download"
              aria-label={`Download ${attachment.name}`}
              title="Download original file"
              disabled={isSubmitting}
              onClick={() => triggerAttachmentDownload(attachment)}
            >
              <Download aria-hidden="true" />
            </button>
          )}
          {onRemove && (
            <button
              type="button"
              className="messages-attachment__remove"
              ref={removeButtonRef}
              aria-label={`Remove ${attachment.name}`}
              title="Remove attachment"
              disabled={isSubmitting}
              onClick={() => onRemove(attachment.id)}
            >
              <X aria-hidden="true" />
            </button>
          )}
        </div>
      </div>

      <div className="messages-attachment__preview">
        {attachment.previewKind === 'image' && hasPreview && previewUrl ? (
          <button
            type="button"
            className="messages-attachment__image-trigger"
            aria-label={`View full size image ${attachment.name}`}
            onClick={() => setIsViewerOpen(true)}
          >
            <img src={previewUrl} alt={`Preview of ${attachment.name}`} />
          </button>
        ) : null}
        {attachment.previewKind === 'pdf' && hasPreview && previewUrl ? (
          <div className="messages-attachment__pdf-card">
            <FileText aria-hidden="true" />
            <span>PDF document preview</span>
            <button
              type="button"
              className="messages-attachment__open-viewer"
              onClick={() => setIsViewerOpen(true)}
            >
              <Eye aria-hidden="true" />
              View PDF
            </button>
            <a
              className="messages-attachment__open"
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open in new tab
            </a>
          </div>
        ) : null}
        {attachment.previewKind === 'text' && hasPreview && !previewError && (
          <div className="messages-attachment__text-wrap">
            <pre>
              {textPreview === null
                ? 'Loading text preview…'
                : textPreview || 'This text file is empty.'}
              {textPreviewTruncated && (
                <span>{'\n'}Preview limited to the first 2,000 characters.</span>
              )}
            </pre>
            <button
              type="button"
              className="messages-attachment__open-viewer"
              onClick={() => setIsViewerOpen(true)}
            >
              <Eye aria-hidden="true" />
              View text
            </button>
          </div>
        )}
        {isDocx && hasPreview && (
          <div className="messages-attachment__pdf-card">
            <FileText aria-hidden="true" />
            <span>Word document (.DOCX)</span>
            <button
              type="button"
              className="messages-attachment__open-viewer"
              onClick={() => setIsViewerOpen(true)}
            >
              <Eye aria-hidden="true" />
              View document
            </button>
          </div>
        )}
        {isXlsx && hasPreview && (
          <div className="messages-attachment__pdf-card">
            <FileText aria-hidden="true" />
            <span>Excel workbook (.XLSX)</span>
            <button
              type="button"
              className="messages-attachment__open-viewer"
              onClick={() => setIsViewerOpen(true)}
            >
              <Eye aria-hidden="true" />
              View spreadsheet
            </button>
          </div>
        )}
        {isPptx && hasPreview && (
          <div className="messages-attachment__pdf-card">
            <FileText aria-hidden="true" />
            <span>PowerPoint presentation (.PPTX)</span>
            <button
              type="button"
              className="messages-attachment__open-viewer"
              onClick={() => setIsViewerOpen(true)}
            >
              <Eye aria-hidden="true" />
              View slides
            </button>
          </div>
        )}
        {attachment.previewKind === 'unsupported' && ((!isDocx && !isXlsx && !isPptx) || !hasPreview) && (
          <div className="messages-attachment__info-card">
            <dl>
              <div>
                <dt>File</dt>
                <dd>{attachment.name}</dd>
              </div>
              <div>
                <dt>Format</dt>
                <dd>.{(attachment.extension || 'file').toUpperCase()}</dd>
              </div>
              <div>
                <dt>Size</dt>
                <dd>{formatMessageAttachmentSize(attachment.size)}</dd>
              </div>
            </dl>
            <p>
              {isLegacyBinary
                ? `Legacy .${attachment.extension} binary files cannot be previewed directly in the browser. Use Download to open the original file.`
                : 'This file format cannot be previewed in the browser. Use Download to open the original file.'}
            </p>
          </div>
        )}
        {previewError && <p role="status">{previewError}</p>}
        {!hasPreview && attachment.previewKind !== 'unsupported' && (
          <p>File preview is unavailable in this page session.</p>
        )}
        {hasPreview && ['image', 'pdf'].includes(attachment.previewKind) && !previewUrl && (
          <p>Preview could not be created in this browser.</p>
        )}
      </div>

      {isViewerOpen && (
        <AttachmentViewerModal
          attachment={attachment}
          previewUrl={previewUrl}
          fullText={fullText}
          onClose={() => setIsViewerOpen(false)}
        />
      )}
    </article>
  );
}

export default function MessageComposer({ conversationName, onSend }) {
  const idPrefix = `messages-composer-${useId().replace(/:/g, '')}`;
  const draftId = `${idPrefix}-draft`;
  const noteId = `${idPrefix}-note`;
  const attachmentHelpId = `${idPrefix}-attachment-help`;
  const emojiPickerId = `${idPrefix}-emoji-picker`;
  const [draft, setDraft] = useState('');
  const [attachments, setAttachments] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [status, setStatus] = useState('');
  const [isEmojiPickerOpen, setIsEmojiPickerOpen] = useState(false);
  const [activeEmojiCategory, setActiveEmojiCategory] = useState('smileys');
  const [emojiSearchQuery, setEmojiSearchQuery] = useState('');
  const [recentEmojis, setRecentEmojis] = useState(() => readRecentEmojis());
  const textareaRef = useRef(null);
  const fileInputRef = useRef(null);
  const attachButtonRef = useRef(null);
  const emojiToggleRef = useRef(null);
  const emojiPickerRef = useRef(null);
  const cursorSelectionRef = useRef({ start: 0, end: 0 });
  const ownedPreviewUrls = useRef(new Set());
  const removeButtonRefs = useRef(new Map());
  const pendingRemovalFocus = useRef('');
  const pendingCursorPosition = useRef(null);
  const nextAttachmentId = useRef(0);
  const currentEmojiCategory = EMOJI_CATEGORIES.find(
    category => category.id === activeEmojiCategory,
  ) || EMOJI_CATEGORIES[1];
  const trimmedEmojiSearch = emojiSearchQuery.trim();
  const displayedEmojis = trimmedEmojiSearch
    ? searchEmojis(trimmedEmojiSearch)
    : activeEmojiCategory === 'recent'
      ? recentEmojis
      : currentEmojiCategory.emojis;
  const canSubmit = (draft.trim().length > 0 || attachments.length > 0)
    && !isSubmitting;

  useEffect(() => () => {
    ownedPreviewUrls.current.forEach(url => URL.revokeObjectURL(url));
    ownedPreviewUrls.current.clear();
  }, []);

  useEffect(() => {
    if (!isEmojiPickerOpen || trimmedEmojiSearch) return;

    emojiPickerRef.current
      ?.querySelector('[data-emoji-option="true"]')
      ?.focus();
  }, [activeEmojiCategory, isEmojiPickerOpen, trimmedEmojiSearch]);

  useLayoutEffect(() => {
    if (!isEmojiPickerOpen) return;

    const updatePosition = () => {
      const toggle = emojiToggleRef.current;
      const picker = emojiPickerRef.current;
      if (!toggle || !picker) return;

      const rect = toggle.getBoundingClientRect();
      if (rect.width === 0 && rect.height === 0) return;

      const margin = 12;
      const gap = 8;
      const viewportWidth = window.innerWidth;
      const viewportHeight = window.innerHeight;
      const pickerWidth = Math.min(344, Math.max(240, viewportWidth - margin * 2));
      const left = Math.max(margin, Math.min(rect.left, viewportWidth - pickerWidth - margin));
      const spaceAbove = rect.top - margin - gap;
      const spaceBelow = viewportHeight - rect.bottom - margin - gap;
      const openBelow = spaceAbove < 260 && spaceBelow > spaceAbove;
      const availableHeight = openBelow ? spaceBelow : spaceAbove;
      const maxHeight = Math.max(220, Math.min(368, availableHeight));

      picker.style.position = 'fixed';
      picker.style.left = `${Math.round(left)}px`;
      picker.style.width = `${Math.round(pickerWidth)}px`;
      picker.style.maxHeight = `${Math.round(maxHeight)}px`;
      if (openBelow) {
        picker.style.top = `${Math.round(rect.bottom + gap)}px`;
        picker.style.bottom = 'auto';
      } else {
        picker.style.bottom = `${Math.round(viewportHeight - rect.top + gap)}px`;
        picker.style.top = 'auto';
      }
    };

    const handlePointerDown = event => {
      if (
        emojiPickerRef.current?.contains(event.target)
        || emojiToggleRef.current?.contains(event.target)
      ) {
        return;
      }
      setIsEmojiPickerOpen(false);
    };

    updatePosition();
    window.addEventListener('resize', updatePosition);
    window.addEventListener('scroll', updatePosition, true);
    document.addEventListener('mousedown', handlePointerDown);

    return () => {
      window.removeEventListener('resize', updatePosition);
      window.removeEventListener('scroll', updatePosition, true);
      document.removeEventListener('mousedown', handlePointerDown);
    };
  }, [isEmojiPickerOpen]);

  useLayoutEffect(() => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    if (!draft) {
      textarea.style.height = '';
      textarea.style.overflowY = 'hidden';
      return;
    }

    textarea.style.height = 'auto';
    const maxHeight = Number.parseFloat(window.getComputedStyle(textarea).maxHeight);
    const nextHeight = Number.isFinite(maxHeight) && maxHeight > 0
      ? Math.min(textarea.scrollHeight, maxHeight)
      : textarea.scrollHeight;

    textarea.style.height = `${nextHeight}px`;
    textarea.style.overflowY =
      Number.isFinite(maxHeight) && maxHeight > 0 && textarea.scrollHeight > maxHeight
        ? 'auto'
        : 'hidden';
  }, [draft]);

  useLayoutEffect(() => {
    const position = pendingCursorPosition.current;
    if (position === null) return;

    textareaRef.current?.focus();
    textareaRef.current?.setSelectionRange(position, position);
    cursorSelectionRef.current = { start: position, end: position };
    pendingCursorPosition.current = null;
  }, [draft]);

  useEffect(() => {
    if (!pendingRemovalFocus.current) return;

    if (pendingRemovalFocus.current === 'attach') {
      attachButtonRef.current?.focus();
    } else {
      removeButtonRefs.current.get(pendingRemovalFocus.current)?.focus();
    }
    pendingRemovalFocus.current = '';
  }, [attachments]);

  const submitDraft = async event => {
    event?.preventDefault();
    const text = draft.trim();
    if ((!text && attachments.length === 0) || isSubmitting) return;

    setError('');
    setStatus('');
    setIsSubmitting(true);
    try {
      await onSend({ text, attachments });
      setDraft('');
      attachments.forEach(attachment => {
        if (attachment.previewUrl) {
          URL.revokeObjectURL(attachment.previewUrl);
          ownedPreviewUrls.current.delete(attachment.previewUrl);
        }
      });
      setAttachments([]);
      setStatus('Added to this local preview only. The message was not delivered.');
    } catch (sendError) {
      setError(
        typeof sendError?.message === 'string' && sendError.message.trim()
          ? sendError.message
          : 'The local preview message could not be added.',
      );
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleKeyDown = event => {
    if (event.key !== 'Enter' || event.shiftKey || event.nativeEvent?.isComposing) {
      return;
    }
    event.preventDefault();
    if (canSubmit) submitDraft();
  };

  const rememberCursorPosition = () => {
    const textarea = textareaRef.current;
    if (!textarea) return;

    cursorSelectionRef.current = {
      start: textarea.selectionStart,
      end: textarea.selectionEnd,
    };
  };

  const insertEmoji = emoji => {
    const start = Math.min(cursorSelectionRef.current.start, draft.length);
    const end = Math.min(
      Math.max(cursorSelectionRef.current.end, start),
      draft.length,
    );
    const nextDraft = `${draft.slice(0, start)}${emoji}${draft.slice(end)}`;
    setDraft(nextDraft);
    setRecentEmojis(recordRecentEmoji(emoji));
    setError('');
    setStatus('');
    setEmojiSearchQuery('');
    setIsEmojiPickerOpen(false);
    pendingCursorPosition.current = start + emoji.length;
  };

  const closeEmojiPicker = () => {
    setEmojiSearchQuery('');
    setIsEmojiPickerOpen(false);
    emojiToggleRef.current?.focus();
  };

  const handleEmojiPickerKeyDown = event => {
    if (event.key === 'Escape') {
      event.preventDefault();
      closeEmojiPicker();
    }
  };

  const insertCodeBlock = () => {
    const textarea = textareaRef.current;
    const start = textarea?.selectionStart ?? draft.length;
    const end = textarea?.selectionEnd ?? draft.length;
    const hasSelection = start !== end;
    const content = hasSelection ? draft.slice(start, end) : draft;
    const insertionStart = hasSelection ? start : 0;
    const insertionEnd = hasSelection ? end : draft.length;
    const block = `\`\`\`\n${content}\n\`\`\``;
    setDraft(`${draft.slice(0, insertionStart)}${block}${draft.slice(insertionEnd)}`);
    requestAnimationFrame(() => {
      textareaRef.current?.focus();
      const cursor = insertionStart + block.length - (content ? 0 : 4);
      textareaRef.current?.setSelectionRange(cursor, cursor);
    });
  };

  const removeAttachment = attachmentId => {
    const index = attachments.findIndex(item => item.id === attachmentId);
    const attachment = attachments[index];
    if (!attachment) return;

    pendingRemovalFocus.current = (
      attachments[index + 1]?.id
      || attachments[index - 1]?.id
      || 'attach'
    );
    if (attachment?.previewUrl) {
      URL.revokeObjectURL(attachment.previewUrl);
      ownedPreviewUrls.current.delete(attachment.previewUrl);
    }
    setAttachments(current => current.filter(item => item.id !== attachmentId));
    setStatus(`${attachment.name} removed from the local preview draft.`);
  };

  const handleFilesSelected = event => {
    const files = Array.from(event.currentTarget.files || []);
    const accepted = [];
    const rejected = [];

    files.forEach(file => {
      const validationError = validateMessageAttachment(file);
      if (validationError) {
        rejected.push(`${file.name || 'Selected file'}: ${validationError}`);
        return;
      }

      const info = getMessageAttachmentInfo(file.name);
      let previewUrl = '';
      if (['image', 'pdf'].includes(info.previewKind)) {
        try {
          previewUrl = URL.createObjectURL(file);
          ownedPreviewUrls.current.add(previewUrl);
        } catch {
          rejected.push(`${file.name}: A local preview could not be created.`);
          return;
        }
      }

      nextAttachmentId.current += 1;
      accepted.push({
        id: `composer-attachment-${nextAttachmentId.current}`,
        file,
        name: file.name,
        size: file.size,
        ...info,
        previewUrl,
      });
    });

    if (accepted.length > 0) {
      setAttachments(current => [...current, ...accepted]);
      setStatus(
        `${accepted.length} attachment${accepted.length === 1 ? '' : 's'} selected for the local preview draft.`,
      );
    } else {
      setStatus('');
    }
    setError(rejected.join(' '));
    event.currentTarget.value = '';
  };

  return (
    <form
      className="messages-composer"
      onSubmit={submitDraft}
      aria-label={`Local preview message composer for ${conversationName}`}
    >
      <div className="messages-composer__suggestions" role="group" aria-label="Suggested replies">
        <span>Suggestions</span>
        {suggestedReplies.map(reply => (
          <button
            type="button"
            key={reply}
            onClick={() => {
              setDraft(reply);
              setError('');
              setStatus('');
              textareaRef.current?.focus();
            }}
          >
            {reply}
          </button>
        ))}
      </div>

      <label htmlFor={draftId}>
        Write a local preview message
      </label>
      <textarea
        ref={textareaRef}
        id={draftId}
        value={draft}
        onChange={event => {
          setDraft(event.target.value);
          cursorSelectionRef.current = {
            start: event.target.selectionStart,
            end: event.target.selectionEnd,
          };
          setError('');
          setStatus('');
        }}
        onClick={rememberCursorPosition}
        onKeyUp={rememberCursorPosition}
        onSelect={rememberCursorPosition}
        onKeyDown={handleKeyDown}
        placeholder="Write a message…"
        rows={1}
        aria-describedby={noteId}
      />

      <p className="messages-composer__note" id={noteId}>
        Preview only — nothing is sent to or delivered to real people. Enter adds locally; Shift+Enter adds a line.
      </p>

      {attachments.length > 0 && (
        <div
          className="messages-composer__attachments"
          role="group"
          aria-label="Selected attachments"
        >
          {attachments.map(attachment => (
            <MessageAttachmentPreview
              key={attachment.id}
              attachment={attachment}
              onRemove={removeAttachment}
              removeButtonRef={element => {
                if (element) {
                  removeButtonRefs.current.set(attachment.id, element);
                } else {
                  removeButtonRefs.current.delete(attachment.id);
                }
              }}
              isSubmitting={isSubmitting}
            />
          ))}
        </div>
      )}

      {error && (
        <p
          className="messages-composer__feedback messages-composer__feedback--error"
          role="alert"
        >
          {error}
        </p>
      )}

      <div className="messages-composer__footer">
        <div className="messages-composer__tools">
          <input
            ref={fileInputRef}
            className="messages-composer__file-input"
            type="file"
            accept={attachmentAccept}
            multiple
            hidden
            aria-label="Choose attachments"
            aria-describedby={attachmentHelpId}
            disabled={isSubmitting}
            onChange={handleFilesSelected}
          />
          <button
            type="button"
            className="messages-composer__attach-button"
            ref={attachButtonRef}
            aria-label="Attach files"
            title="Attach files"
            aria-describedby={attachmentHelpId}
            disabled={isSubmitting}
            onClick={() => fileInputRef.current?.click()}
          >
            <Paperclip aria-hidden="true" />
            <span>Attach files</span>
          </button>
          <button
            type="button"
            ref={emojiToggleRef}
            aria-label="Insert smile emoji"
            title="Insert smile emoji"
            aria-haspopup="dialog"
            aria-expanded={isEmojiPickerOpen}
            aria-controls={emojiPickerId}
            onClick={() => {
              rememberCursorPosition();
              setIsEmojiPickerOpen(open => !open);
            }}
          >
            <Smile aria-hidden="true" />
          </button>
          {isEmojiPickerOpen && (
            <section
              ref={emojiPickerRef}
              id={emojiPickerId}
              className="messages-emoji-picker"
              role="dialog"
              aria-label="Emoji picker"
              onKeyDown={handleEmojiPickerKeyDown}
            >
              <header className="messages-emoji-picker__header">
                <div className="messages-emoji-picker__search">
                  <Search aria-hidden="true" />
                  <input
                    type="search"
                    value={emojiSearchQuery}
                    onChange={event => setEmojiSearchQuery(event.target.value)}
                    placeholder="Search emoji"
                    aria-label="Search emojis"
                  />
                </div>
                <button
                  type="button"
                  className="messages-emoji-picker__close"
                  aria-label="Close emoji picker"
                  onClick={closeEmojiPicker}
                >
                  <X aria-hidden="true" />
                </button>
              </header>

              <div className="messages-emoji-picker__body">
                <p className="messages-emoji-picker__section-title">
                  {trimmedEmojiSearch ? 'Search results' : currentEmojiCategory.label}
                </p>
                {displayedEmojis.length > 0 ? (
                  <div
                    className="messages-emoji-picker__grid"
                    role="group"
                    aria-label={
                      trimmedEmojiSearch
                        ? 'Search results emojis'
                        : `${currentEmojiCategory.label} emojis`
                    }
                  >
                    {displayedEmojis.map(([emoji, name], index) => (
                      <button
                        type="button"
                        key={`${emoji}-${index}`}
                        data-emoji-option="true"
                        aria-label={`Insert ${name} emoji`}
                        title={name}
                        onClick={() => insertEmoji(emoji)}
                      >
                        {emoji}
                      </button>
                    ))}
                  </div>
                ) : (
                  <p className="messages-emoji-picker__empty">
                    {trimmedEmojiSearch
                      ? `No emojis found for "${trimmedEmojiSearch}".`
                      : 'No recently used emojis yet.'}
                  </p>
                )}
              </div>

              <nav
                className="messages-emoji-picker__categories"
                aria-label="Emoji categories"
              >
                {EMOJI_CATEGORIES.map(category => (
                  <button
                    type="button"
                    key={category.id}
                    aria-label={category.label}
                    title={category.label}
                    aria-pressed={!trimmedEmojiSearch && activeEmojiCategory === category.id}
                    onClick={() => {
                      setEmojiSearchQuery('');
                      setActiveEmojiCategory(category.id);
                    }}
                  >
                    <span aria-hidden="true">{category.icon}</span>
                  </button>
                ))}
              </nav>
            </section>
          )}
          <button
            type="button"
            aria-label="Insert code block"
            title="Insert code block"
            onClick={insertCodeBlock}
          >
            <Code2 aria-hidden="true" />
          </button>
        </div>
        <button
          className="messages-composer__send"
          type="submit"
          disabled={!canSubmit}
        >
          <Send aria-hidden="true" />
          Send
        </button>
      </div>

      <p id={attachmentHelpId} className="messages-composer__attachment-help">
        PDF, DOC, DOCX, TXT, PNG, JPG, JPEG, or WEBP. Maximum 10 MB per file.
      </p>

      {status && (
        <p className="messages-composer__feedback" role="status" aria-live="polite">
          {status}
        </p>
      )}
    </form>
  );
}
