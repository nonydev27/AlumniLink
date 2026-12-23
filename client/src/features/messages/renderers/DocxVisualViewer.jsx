import { useEffect, useRef, useState } from 'react';

export default function DocxVisualViewer({ file, fileName }) {
  const containerRef = useRef(null);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!file) return undefined;

    let cancelled = false;

    async function renderDocument() {
      setStatus('loading');
      setErrorMessage('');

      try {
        const docxPreview = await import('docx-preview');
        if (cancelled) return;

        const buffer = await file.arrayBuffer();
        if (cancelled) return;

        const container = containerRef.current;
        if (!container) return;
        container.innerHTML = '';

        await docxPreview.renderAsync(buffer, container, undefined, {
          className: 'messages-docx-page',
          inWrapper: true,
          ignoreWidth: false,
          ignoreHeight: false,
          ignoreFonts: false,
          breakPages: true,
          useBase64URL: true,
        });

        if (!cancelled) setStatus('ready');
      } catch (error) {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            typeof error?.message === 'string' && error.message.trim()
              ? `Could not render DOCX document: ${error.message}`
              : 'This DOCX file could not be rendered. Use Download to open the original file.',
          );
        }
      }
    }

    renderDocument();

    return () => {
      cancelled = true;
    };
  }, [file]);

  return (
    <div className="messages-attachment-modal__document">
      <p className="messages-attachment-modal__doc-note" role="status">
        {status === 'loading'
          ? `Rendering ${fileName}…`
          : 'Rendered locally from DOCX. Complex Word macros or proprietary fonts may fall back to system fonts.'}
      </p>

      {status === 'error' ? (
        <div className="messages-attachment__info-card" role="alert">
          <p>{errorMessage}</p>
        </div>
      ) : (
        <div
          ref={containerRef}
          className="messages-docx-viewer__canvas"
          aria-label={`Word document preview for ${fileName}`}
        />
      )}
    </div>
  );
}
