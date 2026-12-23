// @vitest-environment jsdom

import '@testing-library/jest-dom/vitest';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import ExcelJS from 'exceljs';
import MessagesPage from '../../pages/MessagesPage.jsx';
import { MESSAGES_PREVIEW_STORAGE_KEY, messagesPreviewService } from './messagesService.js';
import { normalizePptxSlides } from './renderers/pptxSlideNormalization.js';
import { parseMessageSegments } from './messageSegments.js';

vi.mock('pdfjs-dist', () => ({
  GlobalWorkerOptions: { workerSrc: '' },
  getDocument: vi.fn(({ data }) => {
    const text = new TextDecoder().decode(data);
    if (text.includes('corrupt')) {
      return {
        promise: Promise.reject(new Error('Invalid PDF structure')),
        destroy: vi.fn(),
      };
    }
    return {
      promise: Promise.resolve({
        numPages: 2,
        getPage: vi.fn(async () => ({
          getViewport: ({ scale }) => ({ width: 400 * scale, height: 600 * scale }),
          render: () => ({ promise: Promise.resolve() }),
        })),
        destroy: vi.fn(),
      }),
      destroy: vi.fn(),
    };
  }),
}));

vi.mock('pdfjs-dist/build/pdf.worker.min.mjs?url', () => ({
  default: 'blob:mock-pdf-worker',
}));

vi.mock('docx-preview', () => ({
  renderAsync: vi.fn(async (buffer, container) => {
    const text = new TextDecoder().decode(new Uint8Array(buffer));
    if (text.includes('corrupt')) {
      throw new Error('Corrupt DOCX archive');
    }
    const section = document.createElement('section');
    section.className = 'messages-docx-page';
    section.textContent = 'Rendered DOCX Page 1';
    container.appendChild(section);
  }),
}));

vi.mock('pptx-preview', () => ({
  init: vi.fn(container => {
    const instance = {
      pptx: { slides: [{}, {}] },
      slideCount: 2,
      renderSingleSlide: vi.fn(index => {
        container.innerHTML = `<div class="mock-pptx-slide">Visual Slide ${index + 1}</div>`;
      }),
      load: vi.fn(async buffer => {
        const text = new TextDecoder().decode(new Uint8Array(buffer));
        if (text.includes('corrupt')) {
          throw new Error('Corrupt PPTX archive');
        }
        return instance.pptx;
      }),
      preview: vi.fn(async buffer => {
        const text = new TextDecoder().decode(new Uint8Array(buffer));
        if (text.includes('corrupt')) {
          throw new Error('Corrupt PPTX archive');
        }
      }),
      destroy: vi.fn(),
    };
    return instance;
  }),
}));

let originalCreateObjectURL;
let originalRevokeObjectURL;

function installMatchMedia() {
  Object.defineProperty(window, 'matchMedia', {
    configurable: true,
    value: vi.fn(query => ({
      matches: query === '(max-width: 899px)',
      media: query,
      onchange: null,
      addListener: vi.fn(),
      removeListener: vi.fn(),
      addEventListener: vi.fn(),
      removeEventListener: vi.fn(),
      dispatchEvent: vi.fn(),
    })),
  });
}

function selectFile(file) {
  const input = document.querySelector(
    '.messages-thread:not([hidden]) input[type="file"]',
  );
  fireEvent.change(input, { target: { files: [file] } });
  return input;
}

async function openConversation(user, name = 'Nia Adusei') {
  await user.click(await screen.findByRole('button', { name: new RegExp(name) }));
  return screen.findByRole('textbox', {
    name: 'Write a local preview message',
  });
}

beforeEach(() => {
  messagesPreviewService.reset();
  installMatchMedia();
  originalCreateObjectURL = URL.createObjectURL;
  originalRevokeObjectURL = URL.revokeObjectURL;
  Object.defineProperty(URL, 'createObjectURL', {
    configurable: true,
    value: vi.fn(() => 'blob:messages-test-preview'),
  });
  Object.defineProperty(URL, 'revokeObjectURL', {
    configurable: true,
    value: vi.fn(),
  });
});

afterEach(() => {
  cleanup();
  messagesPreviewService.reset();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();

  if (originalCreateObjectURL === undefined) {
    delete URL.createObjectURL;
  } else {
    Object.defineProperty(URL, 'createObjectURL', {
      configurable: true,
      value: originalCreateObjectURL,
    });
  }
  if (originalRevokeObjectURL === undefined) {
    delete URL.revokeObjectURL;
  } else {
    Object.defineProperty(URL, 'revokeObjectURL', {
      configurable: true,
      value: originalRevokeObjectURL,
    });
  }
  delete window.matchMedia;
});

describe('Messages responsive component behavior', () => {
  it('selects a conversation and returns focus to its row on Back', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);

    expect(await screen.findByRole('heading', { name: 'Direct Messages' })).toBeVisible();
    expect(screen.getByRole('button', {
      name: 'New conversation unavailable in this preview',
    })).toBeDisabled();

    const conversation = await screen.findByRole('button', {
      name: /Tariq Owusu/,
    });
    conversation.focus();
    await user.keyboard('{Enter}');

    expect(await screen.findByRole('heading', { name: 'Tariq Owusu' })).toBeVisible();
    const backButton = screen.getByRole('button', { name: 'Back to conversations' });
    expect(backButton).toHaveFocus();

    await user.keyboard('{Enter}');
    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Tariq Owusu/ })).toHaveFocus();
    });
    expect(screen.getByRole('heading', { name: 'Direct Messages' })).toBeVisible();
  });

  it('scrolls newly added preview messages to the latest history position', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);

    const composer = await openConversation(user);
    const history = screen.getByRole('log', { name: 'Messages with Nia Adusei' });
    Object.defineProperties(history, {
      clientHeight: { configurable: true, value: 100 },
      scrollHeight: { configurable: true, value: 500 },
    });

    await user.type(composer, 'Latest preview message');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Latest preview message')).toBeVisible();
    expect(screen.getByText('Added to this local preview only. The message was not delivered.')).toBeVisible();
    await waitFor(() => expect(history.scrollTop).toBe(500));
  });

  it('preserves an unsent draft and staged attachment when returning to the thread', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);

    await user.click(await screen.findByRole('button', { name: /Tariq Owusu/ }));
    const composer = await screen.findByRole('textbox', {
      name: 'Write a local preview message',
    });
    await user.type(composer, 'Still a draft');
    selectFile(new File(['draft attachment'], 'draft.txt', { type: 'text/plain' }));

    await user.click(screen.getByRole('button', { name: 'Back to conversations' }));
    expect(composer.value).toBe('Still a draft');
    expect(screen.getByText('draft.txt')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: /Tariq Owusu/ }));
    expect(screen.getByRole('textbox', {
      name: 'Write a local preview message',
    }).value).toBe('Still a draft');
    expect(screen.getByText('draft.txt')).toBeInTheDocument();
  });

  it('keeps drafts and staged attachments isolated when switching conversations', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);

    await user.click(await screen.findByRole('button', { name: /Tariq Owusu/ }));
    const composer = await screen.findByRole('textbox', {
      name: 'Write a local preview message',
    });
    await user.type(composer, 'Tariq draft');
    selectFile(new File(['draft attachment'], 'tariq-draft.txt', { type: 'text/plain' }));

    await user.click(screen.getByRole('button', { name: 'Back to conversations' }));
    await user.click(screen.getByRole('button', { name: /Nia Adusei/ }));
    expect(await screen.findByRole('heading', { name: 'Nia Adusei' })).toBeVisible();
    expect(screen.getByRole('textbox', {
      name: 'Write a local preview message',
    })).toHaveValue('');
    expect(screen.getByText('tariq-draft.txt')).not.toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Back to conversations' }));
    await user.click(screen.getByRole('button', { name: /Tariq Owusu/ }));
    expect(await screen.findByRole('textbox', {
      name: 'Write a local preview message',
    })).toHaveValue('Tariq draft');
    expect(screen.getByText('tariq-draft.txt')).toBeInTheDocument();
  });
});

describe('Messages attachment composer', () => {
  it('opens the file picker by keyboard, announces selection, removes files, and restores focus', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);
    await openConversation(user);

    const input = document.querySelector('input[type="file"]');
    const clickSpy = vi.spyOn(input, 'click');
    const attachButton = screen.getByRole('button', { name: 'Attach files' });
    attachButton.focus();
    await user.keyboard('{Enter}');
    expect(clickSpy).toHaveBeenCalledOnce();

    selectFile(new File(['image bytes'], 'preview.png', { type: 'image/png' }));
    expect(screen.getByRole('status')).toHaveTextContent(
      '1 attachment selected for the local preview draft.',
    );
    expect(screen.getByAltText('Preview of preview.png')).toBeInTheDocument();

    const removeButton = screen.getByRole('button', { name: 'Remove preview.png' });
    removeButton.focus();
    await user.keyboard('{Enter}');
    expect(screen.getByRole('status')).toHaveTextContent(
      'preview.png removed from the local preview draft.',
    );
    expect(attachButton).toHaveFocus();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:messages-test-preview');
  });

  it('announces unsupported and oversized files without adding them', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);
    await openConversation(user);

    selectFile(new File(['unsupported'], 'animation.gif', { type: 'image/gif' }));
    expect(screen.getByRole('alert')).toHaveTextContent(
      'animation.gif: Unsupported file type.',
    );
    expect(screen.queryByText('animation.gif')).not.toBeInTheDocument();

    const oversizedFile = new File(
      [new Uint8Array(10 * 1024 * 1024 + 1)],
      'oversized.pdf',
      { type: 'application/pdf' },
    );
    selectFile(oversizedFile);
    expect(screen.getByRole('alert')).toHaveTextContent(
      'oversized.pdf: Each file must be 10 MB or smaller.',
    );
    expect(screen.queryByText('oversized.pdf')).not.toBeInTheDocument();
  });

  it('revokes a staged image preview URL when the composer unmounts', async () => {
    const user = userEvent.setup();
    const { unmount } = render(<MessagesPage />);
    await openConversation(user);
    selectFile(new File(['image bytes'], 'unmount.png', { type: 'image/png' }));
    expect(URL.createObjectURL).toHaveBeenCalledOnce();

    unmount();
    expect(URL.revokeObjectURL).toHaveBeenCalledWith('blob:messages-test-preview');
  });
});

describe('Messages emoji picker', () => {
  it('inserts an emoji by keyboard at the saved cursor position', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);
    const composer = await openConversation(user);
    await user.type(composer, 'Hello world');
    composer.setSelectionRange(5, 5);
    fireEvent.select(composer);

    const toggle = screen.getByRole('button', { name: 'Insert smile emoji' });
    await user.click(toggle);
    expect(screen.getByRole('dialog', { name: 'Emoji picker' })).toBeVisible();

    const emoji = screen.getByRole('button', {
      name: 'Insert slightly smiling face emoji',
    });
    expect(emoji).toHaveFocus();
    await user.keyboard('{Enter}');

    expect(composer).toHaveValue('Hello🙂 world');
    await waitFor(() => expect(composer).toHaveFocus());
    expect(composer.selectionStart).toBe('Hello🙂'.length);
    expect(screen.queryByRole('dialog', { name: 'Emoji picker' })).not.toBeInTheDocument();
  });

  it('switches emoji categories, supports mouse selection, and closes accessibly', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);
    const composer = await openConversation(user);
    await user.type(composer, 'Good luck');
    composer.setSelectionRange(4, 4);
    fireEvent.select(composer);

    const toggle = screen.getByRole('button', { name: 'Insert smile emoji' });
    await user.click(toggle);

    for (const label of [
      'Recently used',
      'Smileys & Emotion',
      'People & Body',
      'Animals & Nature',
      'Food & Drink',
      'Activities',
      'Travel & Places',
      'Objects',
      'Symbols',
      'Flags',
    ]) {
      expect(screen.getByRole('button', { name: label, exact: true })).toBeInTheDocument();
    }

    const objects = screen.getByRole('button', { name: 'Objects', exact: true });
    await user.click(objects);
    expect(objects).toHaveAttribute('aria-pressed', 'true');
    await user.click(screen.getByRole('button', { name: 'Insert graduation cap emoji' }));
    expect(composer).toHaveValue('Good🎓 luck');

    await user.click(toggle);
    expect(screen.getByRole('dialog', { name: 'Emoji picker' })).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'Emoji picker' })).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();

    await user.click(toggle);
    await user.click(screen.getByRole('button', { name: 'Close emoji picker' }));
    expect(screen.queryByRole('dialog', { name: 'Emoji picker' })).not.toBeInTheDocument();
    expect(toggle).toHaveFocus();
  });

  it('searches emojis by keyword and tracks recently used emojis', async () => {
    window.localStorage.removeItem('alumnilink.messages.recentEmojis.v1');
    const user = userEvent.setup();
    render(<MessagesPage />);
    const composer = await openConversation(user);

    const toggle = screen.getByRole('button', { name: 'Insert smile emoji' });
    await user.click(toggle);

    const searchInput = screen.getByRole('searchbox', { name: 'Search emojis' });
    await user.type(searchInput, 'rocket');
    const rocketButton = screen.getByRole('button', { name: 'Insert rocket emoji' });
    await user.click(rocketButton);

    expect(composer).toHaveValue('🚀');

    await user.click(toggle);
    await user.click(screen.getByRole('button', { name: 'Recently used', exact: true }));
    expect(screen.getByRole('button', { name: 'Insert rocket emoji' })).toBeInTheDocument();
  });

  it('starts compact, expands up to maxHeight with scrollable overflow, and collapses on Send', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);

    const composer = await openConversation(user);
    expect(composer).toHaveAttribute('rows', '1');
    expect(composer.style.height).toBe('');

    composer.style.maxHeight = '136px';
    let mockScrollHeight = 84;
    Object.defineProperty(composer, 'scrollHeight', {
      configurable: true,
      get: () => mockScrollHeight,
    });

    await user.type(composer, 'Line 1{Shift>}{Enter}{/Shift}Line 2');
    expect(composer.style.height).toBe('84px');
    expect(composer.style.overflowY).toBe('hidden');

    mockScrollHeight = 220;
    await user.type(composer, '{Shift>}{Enter}{/Shift}Line 3');
    expect(composer.style.height).toBe('136px');
    expect(composer.style.overflowY).toBe('auto');

    await user.click(screen.getByRole('button', { name: 'Send' }));
    expect(await screen.findByText(/Line 1/)).toBeVisible();
    expect(composer).toHaveValue('');
    expect(composer.style.height).toBe('');
    expect(composer.style.overflowY).toBe('hidden');
  });

  it('opens image lightbox and PDF viewer, closes on Escape/X, and downloads original staged and history attachments', async () => {
    const user = userEvent.setup();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});
    render(<MessagesPage />);

    await openConversation(user);
    const pngFile = new File(['png-bytes'], 'photo.png', { type: 'image/png' });
    const pdfFile = new File(['pdf-bytes'], 'resume.pdf', { type: 'application/pdf' });
    const docxFile = new File(['docx-bytes'], 'notes.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });

    selectFile(pngFile);
    selectFile(pdfFile);
    selectFile(docxFile);

    // 1. Open image lightbox and close with Escape
    await user.click(await screen.findByRole('button', { name: 'View full size image photo.png' }));
    expect(screen.getByRole('dialog', { name: 'photo.png' })).toBeVisible();
    expect(screen.getByAltText('Full size preview of photo.png')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'photo.png' })).not.toBeInTheDocument();

    // 2. Open multi-page PDF viewer (PDF.js), test zoom controls, and close with Close button
    await user.click(screen.getByRole('button', { name: /view pdf/i }));
    expect(screen.getByRole('dialog', { name: 'resume.pdf' })).toBeVisible();
    expect(await screen.findByText('2 pages')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Zoom in PDF' }));
    expect(screen.getByRole('button', { name: 'Reset PDF zoom' })).toHaveTextContent('125%');
    await user.click(screen.getByRole('button', { name: 'Close attachment viewer' }));
    expect(screen.queryByRole('dialog', { name: 'resume.pdf' })).not.toBeInTheDocument();

    // 3. Download staged DOCX (via Download button on card) and staged image
    await user.click(screen.getByRole('button', { name: 'Download notes.docx' }));
    await user.click(screen.getByRole('button', { name: 'Download photo.png' }));
    expect(clickSpy).toHaveBeenCalledTimes(2);

    // 4. Send attachments and download from conversation history
    await user.click(screen.getByRole('button', { name: 'Send' }));
    const historyDownloadPdf = await screen.findByRole('button', { name: 'Download resume.pdf' });
    await user.click(historyDownloadPdf);
    expect(clickSpy).toHaveBeenCalledTimes(3);

    clickSpy.mockRestore();
  });

  it('renders DOCX pages visually, opens TXT full-text modal, and shows honest file info for DOC', async () => {
    const user = userEvent.setup();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    render(<MessagesPage />);
    await openConversation(user);

    const docxFile = new File(['valid-docx-bytes'], 'portfolio-brief.docx', {
      type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    });
    const docFile = new File(['legacy-doc-bytes'], 'legacy-cv.doc', {
      type: 'application/msword',
    });
    const txtFile = new File(['Line 1 of notes\nLine 2 of notes'], 'meeting-notes.txt', {
      type: 'text/plain',
    });

    selectFile(docxFile);
    selectFile(docFile);
    selectFile(txtFile);

    // 1. DOCX visual page preview via docx-preview
    await user.click(await screen.findByRole('button', { name: /view document/i }));
    expect(screen.getByRole('dialog', { name: 'portfolio-brief.docx' })).toBeVisible();
    expect(await screen.findByText('Rendered DOCX Page 1')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'portfolio-brief.docx' })).not.toBeInTheDocument();

    // 2. TXT full-text modal preview
    await user.click(screen.getByRole('button', { name: /view text/i }));
    expect(screen.getByRole('dialog', { name: 'meeting-notes.txt' })).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Close attachment viewer' }));

    // 3. Legacy DOC honest file-information card + Download
    expect(screen.getByText('.DOC')).toBeVisible();
    expect(screen.getByText(/Legacy \.doc binary files cannot be previewed/i)).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Download legacy-cv.doc' }));
    expect(clickSpy).toHaveBeenCalledTimes(1);

    // 4. Send to history and verify DOCX visual preview works from history
    await user.click(screen.getByRole('button', { name: 'Send' }));
    const historyViewDoc = await screen.findByRole('button', { name: /view document/i });
    await user.click(historyViewDoc);
    expect(await screen.findByText('Rendered DOCX Page 1')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Close attachment viewer' }));

    clickSpy.mockRestore();
  });

  it('renders XLSX workbooks with ExcelJS formatting/sheets, PPTX slides, legacy XLS/PPT info, and corrupt errors', async () => {
    const user = userEvent.setup();
    const clickSpy = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {});

    const workbook = new ExcelJS.Workbook();
    const summarySheet = workbook.addWorksheet('Summary');
    summarySheet.getCell('A1').value = 'Metric';
    summarySheet.getCell('A1').font = { bold: true, color: { argb: 'FFFFFFFF' } };
    summarySheet.getCell('A1').fill = {
      type: 'pattern',
      pattern: 'solid',
      fgColor: { argb: 'FF002040' },
    };
    summarySheet.getCell('B1').value = 'Count';
    summarySheet.getCell('A2').value = 'Active Mentors';
    summarySheet.getCell('B2').value = { formula: 'SUM(40,2)', result: 42 };
    const cohortsSheet = workbook.addWorksheet('Cohorts');
    cohortsSheet.getCell('A1').value = 'Cohort';
    cohortsSheet.getCell('A2').value = 2026;

    const xlsxBuffer = await workbook.xlsx.writeBuffer();
    const xlsxFile = new File([xlsxBuffer], 'alumni-metrics.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });
    const pptxFile = new File(['valid-pptx-bytes'], 'mentorship-deck.pptx', {
      type: 'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    });
    const xlsFile = new File(['legacy-xls-bytes'], 'legacy-budget.xls', {
      type: 'application/vnd.ms-excel',
    });
    const pptFile = new File(['legacy-ppt-bytes'], 'legacy-talk.ppt', {
      type: 'application/vnd.ms-powerpoint',
    });
    const corruptXlsx = new File(['not-a-zip'], 'corrupt.xlsx', {
      type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
    });

    render(<MessagesPage />);
    await openConversation(user);

    selectFile(xlsxFile);
    selectFile(pptxFile);
    selectFile(xlsFile);
    selectFile(pptFile);
    selectFile(corruptXlsx);

    // 1. XLSX viewer with ExcelJS styles, formula result, worksheet switching & Escape close
    const sheetButtons = await screen.findAllByRole('button', { name: /view spreadsheet/i });
    await user.click(sheetButtons[0]);
    expect(screen.getByRole('dialog', { name: 'alumni-metrics.xlsx' })).toBeVisible();
    const metricCell = await screen.findByText('Metric', {}, { timeout: 3000 });
    expect(metricCell).toHaveStyle({ fontWeight: '700' });
    expect(screen.getByText('42')).toBeVisible();
    await user.click(screen.getByRole('tab', { name: 'Cohorts' }));
    expect(screen.getByText('2026')).toBeVisible();
    await user.keyboard('{Escape}');
    expect(screen.queryByRole('dialog', { name: 'alumni-metrics.xlsx' })).not.toBeInTheDocument();

    // 2. Corrupt XLSX error handling
    await user.click(sheetButtons[1]);
    expect(await screen.findByRole('alert')).toHaveTextContent(/Could not render XLSX workbook/i);
    await user.click(screen.getByRole('button', { name: 'Close attachment viewer' }));

    // 3. PPTX visual slide viewer + Next/Previous + close button
    await user.click(screen.getByRole('button', { name: /view slides/i }));
    expect(screen.getByRole('dialog', { name: 'mentorship-deck.pptx' })).toBeVisible();
    expect(await screen.findByText('Slide 1 of 2')).toBeVisible();
    expect(screen.getByText('Visual Slide 1')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Next' }));
    expect(screen.getByText('Slide 2 of 2')).toBeVisible();
    expect(screen.getByText('Visual Slide 2')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Previous' }));
    expect(screen.getByText('Slide 1 of 2')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Close attachment viewer' }));

    // 4. Legacy XLS and PPT honest file-info cards + Download
    expect(screen.getByText('.XLS')).toBeVisible();
    expect(screen.getByText('.PPT')).toBeVisible();
    await user.click(screen.getByRole('button', { name: 'Download legacy-budget.xls' }));
    await user.click(screen.getByRole('button', { name: 'Download legacy-talk.ppt' }));
    expect(clickSpy).toHaveBeenCalledTimes(2);

    // 5. Send to conversation history and verify XLSX preview & download work from history
    await user.click(screen.getByRole('button', { name: 'Send' }));
    const historyViewSheets = await screen.findAllByRole('button', { name: /view spreadsheet/i });
    await user.click(historyViewSheets[0]);
    const historyDialog = screen.getByRole('dialog', { name: 'alumni-metrics.xlsx' });
    expect(historyDialog).toBeVisible();
    expect(await within(historyDialog).findByText('42')).toBeVisible();
    await user.click(within(historyDialog).getByRole('button', { name: 'Download alumni-metrics.xlsx' }));
    expect(clickSpy).toHaveBeenCalledTimes(3);
    await user.click(screen.getByRole('button', { name: 'Close attachment viewer' }));

    clickSpy.mockRestore();
  });

  it('normalizes missing PPTX slideLayout, slideMaster, and background without overwriting existing ones', () => {
    const existingBg = { type: 'solidFill', color: '#002040' };
    const pptx = {
      slides: [
        { background: { type: 'none' } },
        {
          background: existingBg,
          slideLayout: { background: { type: 'solidFill', color: '#ffffff' } },
          slideMaster: { background: { type: 'solidFill', color: '#eeeeee' } },
        },
      ],
    };

    normalizePptxSlides(pptx);

    expect(pptx.slides[0].slideLayout.background).toEqual({ type: 'none' });
    expect(pptx.slides[0].slideMaster.background).toEqual({ type: 'none' });
    expect(pptx.slides[0].slideLayout.slideMaster).toBe(pptx.slides[0].slideMaster);
    expect(pptx.slides[1].background).toBe(existingBg);
    expect(pptx.slides[1].slideLayout.background).toEqual({ type: 'solidFill', color: '#ffffff' });
    expect(pptx.slides[1].slideMaster.background).toEqual({ type: 'solidFill', color: '#eeeeee' });
  });

  it('renders fenced code blocks from the code button with preserved indentation and language labels', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);
    const composer = await openConversation(user);

    const snippet = '  const greet = (name) => {\n    return `Hi ${name}`;\n  };';
    fireEvent.change(composer, { target: { value: snippet } });
    composer.setSelectionRange(0, snippet.length);
    await user.click(screen.getByRole('button', { name: 'Insert code block' }));
    expect(composer.value).toBe(`\`\`\`\n${snippet}\n\`\`\``);

    await user.click(screen.getByRole('button', { name: 'Send' }));

    const history = screen.getByRole('log', { name: /Messages with/ });
    const codeElement = history.querySelector('.messages-thread__code-block pre code');
    expect(codeElement).not.toBeNull();
    expect(codeElement.textContent).toBe(snippet);
    expect(within(history).queryByText(/```/)).not.toBeInTheDocument();

    const javaMessage = 'Try this:\n```java\npublic class Demo {\n  int x = 1;\n}\n```\nHope it helps!';
    fireEvent.change(composer, { target: { value: javaMessage } });
    await user.click(screen.getByRole('button', { name: 'Send' }));

    const blocks = history.querySelectorAll('.messages-thread__code-block');
    const javaBlock = blocks[blocks.length - 1];
    expect(javaBlock).toHaveAttribute('data-language', 'java');
    expect(within(javaBlock).getByText('java')).toBeInTheDocument();
    expect(javaBlock.querySelector('pre code').textContent).toBe('public class Demo {\n  int x = 1;\n}');
    expect(within(history).getByText('Try this:')).toBeInTheDocument();
    expect(within(history).getByText('Hope it helps!')).toBeInTheDocument();
  });

  it('keeps ordinary text unchanged and configures horizontal overflow on long code blocks', async () => {
    expect(parseMessageSegments('Plain message without code')).toEqual([
      { type: 'text', content: 'Plain message without code' },
    ]);

    const pySegments = parseMessageSegments('```python\ndef fn():\n    return 42\n```');
    expect(pySegments).toEqual([
      { type: 'code', language: 'python', content: 'def fn():\n    return 42' },
    ]);

    const user = userEvent.setup();
    render(<MessagesPage />);
    const composer = await openConversation(user);
    const longLine = `const veryLongIdentifier = "${'x'.repeat(120)}";`;
    fireEvent.change(composer, { target: { value: `\`\`\`javascript\n${longLine}\n\`\`\`` } });
    await user.click(screen.getByRole('button', { name: 'Send' }));

    const history = screen.getByRole('log', { name: /Messages with/ });
    const codeBlock = history.querySelector('.messages-thread__code-block');
    const pre = codeBlock.querySelector('pre');
    expect(codeBlock).toHaveAttribute('data-language', 'javascript');
    expect(pre.textContent).toBe(longLine);
  });

  it('marks an unread conversation as read when opened from the Unread filter and keeps filters synchronized', async () => {
    const user = userEvent.setup();
    render(<MessagesPage />);

    // Viewing the list or switching to Unread does not mark conversations as read.
    expect(await screen.findByLabelText('3 unread messages in the preview')).toHaveTextContent('3 unread');
    await user.click(screen.getByRole('tab', { name: /Unread/i }));
    expect(screen.getByRole('button', { name: /Tariq Owusu.*1 unread/i })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ama Serwaa.*2 unread/i })).toBeInTheDocument();

    // Opening Tariq Owusu from Unread opens the thread and marks it as read.
    await user.click(screen.getByRole('button', { name: /Tariq Owusu.*1 unread/i }));
    expect(await screen.findByRole('log', { name: 'Messages with Tariq Owusu' })).toBeVisible();

    // Return to list in narrow view and verify Unread count, Unread tab, and All tab synchronization.
    await user.click(screen.getByRole('button', { name: 'Back to conversations' }));
    await waitFor(() => {
      expect(screen.getByLabelText('2 unread messages in the preview')).toHaveTextContent('2 unread');
    });
    expect(screen.queryByRole('button', { name: /Tariq Owusu/i })).not.toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Ama Serwaa.*2 unread/i })).toBeInTheDocument();

    // Remains visible in All as read, and does not revert when switching back to Unread.
    await user.click(screen.getByRole('tab', { name: /All/i }));
    expect(screen.getByRole('button', { name: /Tariq Owusu.*No unread messages/i })).toBeInTheDocument();

    await user.click(screen.getByRole('tab', { name: /Unread/i }));
    expect(screen.queryByRole('button', { name: /Tariq Owusu/i })).not.toBeInTheDocument();
    expect(screen.getByLabelText('2 unread messages in the preview')).toHaveTextContent('2 unread');
  });

  it('persists sent preview messages to localStorage and restores them when Messages remounts', async () => {
    const user = userEvent.setup();
    const firstRender = render(<MessagesPage />);
    const composer = await openConversation(user);

    await user.type(composer, 'Saved across reload');
    await user.click(screen.getByRole('button', { name: 'Send' }));

    expect(await screen.findByText('Saved across reload')).toBeVisible();
    const storedRaw = window.localStorage.getItem(MESSAGES_PREVIEW_STORAGE_KEY);
    expect(storedRaw).toContain('Saved across reload');

    firstRender.unmount();

    render(<MessagesPage />);
    await openConversation(user);
    expect(await screen.findByText('Saved across reload')).toBeVisible();
  });

  it('clears a conversation after confirmation, resets preview, and persists across remount', async () => {
    const user = userEvent.setup();
    const firstRender = render(<MessagesPage />);
    await openConversation(user, 'Tariq Owusu');

    await user.click(screen.getByRole('button', { name: 'Conversation actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Clear conversation' }));
    expect(
      screen.getByRole('dialog', { name: 'Clear conversation in local preview?' }),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Cancel' }));
    expect(
      screen.queryByRole('dialog', { name: 'Clear conversation in local preview?' }),
    ).not.toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Conversation actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Clear conversation' }));
    await user.click(screen.getByRole('button', { name: 'Clear conversation' }));

    expect(
      await screen.findByText('No messages in this fictional conversation yet'),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Back to conversations' }));
    expect(
      screen.getByRole('button', { name: /Tariq Owusu.*Conversation cleared in local preview/i }),
    ).toBeInTheDocument();
    expect(screen.getByLabelText('2 unread messages in the preview')).toHaveTextContent('2 unread');

    firstRender.unmount();

    render(<MessagesPage />);
    expect(
      await screen.findByRole('button', { name: /Tariq Owusu.*Conversation cleared in local preview/i }),
    ).toBeInTheDocument();
  });

  it('deletes a conversation after confirmation, updates unread count and selection, and persists', async () => {
    const user = userEvent.setup();
    const firstRender = render(<MessagesPage />);
    await openConversation(user, 'Ama Serwaa');

    await user.click(screen.getByRole('button', { name: 'Conversation actions' }));
    await user.click(screen.getByRole('menuitem', { name: 'Delete conversation' }));
    expect(
      screen.getByRole('dialog', { name: 'Delete conversation from local preview?' }),
    ).toBeVisible();

    await user.click(screen.getByRole('button', { name: 'Delete conversation' }));

    await waitFor(() => {
      expect(screen.queryByRole('button', { name: /Ama Serwaa/i })).not.toBeInTheDocument();
    });
    expect(screen.getByLabelText('1 unread messages in the preview')).toHaveTextContent('1 unread');

    firstRender.unmount();

    render(<MessagesPage />);
    expect(
      await screen.findByRole('button', { name: /Nia Adusei/i }),
    ).toBeInTheDocument();
    expect(screen.queryByRole('button', { name: /Ama Serwaa/i })).not.toBeInTheDocument();
  });
});
