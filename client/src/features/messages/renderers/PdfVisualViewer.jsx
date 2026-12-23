import { useEffect, useRef, useState } from 'react';
import { ZoomIn, ZoomOut } from 'lucide-react';

const MIN_ZOOM = 0.75;
const MAX_ZOOM = 2.0;
const ZOOM_STEP = 0.25;

export default function PdfVisualViewer({ file, previewUrl, fileName }) {
  const pagesContainerRef = useRef(null);
  const [zoom, setZoom] = useState(1);
  const [pageCount, setPageCount] = useState(0);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!file) return undefined;

    let cancelled = false;
    let loadingTask = null;
    let pdfDocument = null;

    async function renderPdfPages() {
      setStatus('loading');
      setErrorMessage('');

      try {
        const [pdfjsLib, workerModule] = await Promise.all([
          import('pdfjs-dist'),
          import('pdfjs-dist/build/pdf.worker.min.mjs?url'),
        ]);
        if (cancelled) return;

        pdfjsLib.GlobalWorkerOptions.workerSrc = workerModule.default;
        const buffer = await file.arrayBuffer();
        if (cancelled) return;

        loadingTask = pdfjsLib.getDocument({ data: new Uint8Array(buffer) });
        pdfDocument = await loadingTask.promise;
        if (cancelled) return;

        setPageCount(pdfDocument.numPages);
        const container = pagesContainerRef.current;
        if (!container) return;
        container.innerHTML = '';

        const deviceScale = Math.min(window.devicePixelRatio || 1, 2);
        const maxContainerWidth = Math.max((container.clientWidth || 720) - 32, 260);

        for (let pageNum = 1; pageNum <= pdfDocument.numPages; pageNum += 1) {
          const page = await pdfDocument.getPage(pageNum);
          if (cancelled) return;

          const baseViewport = page.getViewport({ scale: 1 });
          const fitScale = Math.min(maxContainerWidth / baseViewport.width, 1.5);
          const effectiveScale = fitScale * zoom;
          const viewport = page.getViewport({ scale: effectiveScale });

          const pageWrapper = document.createElement('div');
          pageWrapper.className = 'messages-pdf-viewer__page';

          const pageLabel = document.createElement('span');
          pageLabel.className = 'messages-pdf-viewer__page-label';
          pageLabel.textContent = `Page ${pageNum} of ${pdfDocument.numPages}`;

          const canvas = document.createElement('canvas');
          canvas.width = Math.max(1, Math.floor(viewport.width * deviceScale));
          canvas.height = Math.max(1, Math.floor(viewport.height * deviceScale));
          canvas.style.width = `${Math.floor(viewport.width)}px`;
          canvas.style.height = `${Math.floor(viewport.height)}px`;
          canvas.setAttribute('aria-label', `${fileName} — Page ${pageNum}`);

          const context = canvas.getContext('2d');
          if (context) {
            context.setTransform(deviceScale, 0, 0, deviceScale, 0, 0);
            await page.render({ canvasContext: context, viewport }).promise;
          }

          pageWrapper.appendChild(pageLabel);
          pageWrapper.appendChild(canvas);
          container.appendChild(pageWrapper);
        }

        if (!cancelled) setStatus('ready');
      } catch (error) {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            typeof error?.message === 'string' && error.message.trim()
              ? `Could not render PDF pages: ${error.message}`
              : 'This PDF file could not be rendered in the browser.',
          );
        }
      }
    }

    renderPdfPages();

    return () => {
      cancelled = true;
      loadingTask?.destroy?.();
      pdfDocument?.destroy?.();
    };
  }, [file, fileName, zoom]);

  return (
    <div className="messages-attachment-modal__document">
      <div className="messages-pdf-viewer__toolbar">
        <span className="messages-pdf-viewer__meta" role="status">
          {status === 'loading'
            ? 'Rendering PDF pages…'
            : status === 'ready'
              ? `${pageCount} page${pageCount === 1 ? '' : 's'}`
              : 'PDF preview unavailable'}
        </span>
        <div className="messages-pdf-viewer__controls">
          <button
            type="button"
            aria-label="Zoom out PDF"
            disabled={zoom <= MIN_ZOOM || status === 'error'}
            onClick={() => setZoom(z => Math.max(MIN_ZOOM, +(z - ZOOM_STEP).toFixed(2)))}
          >
            <ZoomOut aria-hidden="true" />
          </button>
          <button
            type="button"
            aria-label="Reset PDF zoom"
            disabled={status === 'error'}
            onClick={() => setZoom(1)}
          >
            {Math.round(zoom * 100)}%
          </button>
          <button
            type="button"
            aria-label="Zoom in PDF"
            disabled={zoom >= MAX_ZOOM || status === 'error'}
            onClick={() => setZoom(z => Math.min(MAX_ZOOM, +(z + ZOOM_STEP).toFixed(2)))}
          >
            <ZoomIn aria-hidden="true" />
          </button>
          {previewUrl && (
            <a
              className="messages-attachment__open"
              href={previewUrl}
              target="_blank"
              rel="noreferrer"
            >
              Open in new tab
            </a>
          )}
        </div>
      </div>

      {status === 'error' ? (
        <div className="messages-attachment__info-card" role="alert">
          <p>{errorMessage}</p>
        </div>
      ) : (
        <div
          ref={pagesContainerRef}
          className="messages-pdf-viewer__pages"
          aria-label={`PDF pages for ${fileName}`}
        />
      )}
    </div>
  );
}
