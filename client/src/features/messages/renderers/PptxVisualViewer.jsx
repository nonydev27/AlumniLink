import { useEffect, useRef, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { normalizePptxSlides } from './pptxSlideNormalization.js';

export default function PptxVisualViewer({ file, fileName }) {
  const stageRef = useRef(null);
  const previewerRef = useRef(null);
  const [slideCount, setSlideCount] = useState(0);
  const [currentIndex, setCurrentIndex] = useState(0);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!file) return undefined;

    let cancelled = false;
    let instance = null;

    async function renderPresentation() {
      setStatus('loading');
      setErrorMessage('');

      try {
        const pptxPreview = await import('pptx-preview');
        if (cancelled) return;

        const container = stageRef.current;
        if (!container) return;
        container.innerHTML = '';

        const stageWidth = Math.max(Math.min(container.clientWidth || 760, 820), 280);
        const stageHeight = Math.round((stageWidth * 9) / 16);

        instance = pptxPreview.init(container, {
          width: stageWidth,
          height: stageHeight,
          mode: 'slide',
        });
        previewerRef.current = instance;

        const buffer = await file.arrayBuffer();
        if (cancelled) return;

        if (typeof instance.load === 'function') {
          await instance.load(buffer);
          if (cancelled) return;
          normalizePptxSlides(instance.pptx);
        } else {
          await instance.preview(buffer);
          if (cancelled) return;
        }

        const total = Number(instance.slideCount) || 0;
        if (total === 0) {
          throw new Error('No slides were found in this PPTX presentation.');
        }

        setSlideCount(total);
        setCurrentIndex(0);
        instance.renderSingleSlide(0);
        setStatus('ready');
      } catch (error) {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            typeof error?.message === 'string' && error.message.trim()
              ? `Could not render PPTX slides: ${error.message}`
              : 'This PPTX presentation could not be rendered. Use Download to open the original file.',
          );
        }
      }
    }

    renderPresentation();

    return () => {
      cancelled = true;
      previewerRef.current = null;
      try {
        instance?.destroy?.();
      } catch {
        // Ignore cleanup errors on unmounted nodes.
      }
    };
  }, [file]);

  const goToSlide = nextIndex => {
    const clamped = Math.max(0, Math.min(nextIndex, slideCount - 1));
    setCurrentIndex(clamped);
    previewerRef.current?.renderSingleSlide?.(clamped);
  };

  return (
    <div className="messages-attachment-modal__document">
      <p className="messages-attachment-modal__doc-note" role="status">
        {status === 'loading'
          ? `Rendering ${fileName}…`
          : 'Rendered locally with pptx-preview. Complex animations or embedded SmartArt may differ from desktop PowerPoint.'}
      </p>

      {status === 'error' ? (
        <div className="messages-attachment__info-card" role="alert">
          <p>{errorMessage}</p>
        </div>
      ) : (
        <>
          {slideCount > 0 && (
            <div className="messages-attachment-modal__slide-controls">
              <button
                type="button"
                disabled={currentIndex <= 0}
                onClick={() => goToSlide(currentIndex - 1)}
              >
                <ChevronLeft aria-hidden="true" />
                Previous
              </button>
              <span className="messages-attachment-modal__slide-counter">
                Slide {currentIndex + 1} of {slideCount}
              </span>
              <button
                type="button"
                disabled={currentIndex >= slideCount - 1}
                onClick={() => goToSlide(currentIndex + 1)}
              >
                Next
                <ChevronRight aria-hidden="true" />
              </button>
            </div>
          )}

          <div
            ref={stageRef}
            className="messages-pptx-viewer__stage"
            aria-label={`Presentation slides for ${fileName}`}
          />
        </>
      )}
    </div>
  );
}
