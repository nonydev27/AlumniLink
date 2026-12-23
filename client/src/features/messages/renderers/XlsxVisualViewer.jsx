import { useEffect, useState } from 'react';

const MAX_ROWS = 300;
const MAX_COLS = 40;

function argbToCssColor(argb) {
  if (typeof argb !== 'string') return '';
  const clean = argb.trim().replace(/^#/, '');
  if (clean.length === 8) {
    const alpha = Number.parseInt(clean.slice(0, 2), 16) / 255;
    if (alpha === 0) return 'transparent';
    const r = Number.parseInt(clean.slice(2, 4), 16);
    const g = Number.parseInt(clean.slice(4, 6), 16);
    const b = Number.parseInt(clean.slice(6, 8), 16);
    return alpha < 1 ? `rgba(${r}, ${g}, ${b}, ${alpha.toFixed(2)})` : `#${clean.slice(2)}`;
  }
  if (clean.length === 6) return `#${clean}`;
  return '';
}

function borderSideCss(side) {
  if (!side?.style) return '';
  const width = side.style === 'thick' ? '2px' : side.style === 'medium' ? '1.5px' : '1px';
  const style = side.style === 'dashed' ? 'dashed' : side.style === 'dotted' ? 'dotted' : 'solid';
  const color = argbToCssColor(side.color?.argb) || '#cbd5e1';
  return `${width} ${style} ${color}`;
}

function parseMergeRanges(worksheet) {
  const mergeMap = new Map();
  const coveredCells = new Set();
  const merges = worksheet.model?.merges || [];

  for (const range of merges) {
    const match = /^([A-Z]+)(\d+):([A-Z]+)(\d+)$/i.exec(range);
    if (!match) continue;

    const colToNum = letters => {
      let n = 0;
      for (let i = 0; i < letters.length; i += 1) {
        n = n * 26 + (letters.charCodeAt(i) - 64);
      }
      return n;
    };

    const startCol = colToNum(match[1].toUpperCase());
    const startRow = Number.parseInt(match[2], 10);
    const endCol = colToNum(match[3].toUpperCase());
    const endRow = Number.parseInt(match[4], 10);

    mergeMap.set(`${startRow}:${startCol}`, {
      rowSpan: endRow - startRow + 1,
      colSpan: endCol - startCol + 1,
    });

    for (let r = startRow; r <= endRow; r += 1) {
      for (let c = startCol; c <= endCol; c += 1) {
        if (r !== startRow || c !== startCol) {
          coveredCells.add(`${r}:${c}`);
        }
      }
    }
  }

  return { mergeMap, coveredCells };
}

function formatCellDisplay(cell) {
  if (cell.value === null || cell.value === undefined) return '';
  if (typeof cell.value === 'object' && 'result' in cell.value) {
    const res = cell.value.result;
    return res === null || res === undefined ? '' : String(res);
  }
  if (typeof cell.text === 'string') return cell.text;
  return String(cell.value);
}

function buildCellStyle(cell) {
  const style = {};
  const font = cell.font;
  if (font) {
    if (font.bold) style.fontWeight = 700;
    if (font.italic) style.fontStyle = 'italic';
    if (font.underline) style.textDecoration = 'underline';
    if (font.size) style.fontSize = `${Math.max(10, Math.min(font.size, 24))}px`;
    const color = argbToCssColor(font.color?.argb);
    if (color) style.color = color;
  }

  const fill = cell.fill;
  if (fill?.type === 'pattern' && fill.pattern !== 'none') {
    const bg = argbToCssColor(fill.fgColor?.argb);
    if (bg && bg !== 'transparent') style.backgroundColor = bg;
  }

  const alignment = cell.alignment;
  if (alignment) {
    if (alignment.horizontal) style.textAlign = alignment.horizontal;
    if (alignment.vertical) {
      style.verticalAlign = alignment.vertical === 'center' ? 'middle' : alignment.vertical;
    }
    if (alignment.wrapText) style.whiteSpace = 'pre-wrap';
  }

  const border = cell.border;
  if (border) {
    const top = borderSideCss(border.top);
    const right = borderSideCss(border.right);
    const bottom = borderSideCss(border.bottom);
    const left = borderSideCss(border.left);
    if (top) style.borderTop = top;
    if (right) style.borderRight = right;
    if (bottom) style.borderBottom = bottom;
    if (left) style.borderLeft = left;
  }

  return style;
}

function extractWorkbookModel(workbook) {
  const sheets = [];

  for (const worksheet of workbook.worksheets) {
    const totalRowCount = worksheet.rowCount || 0;
    const totalColCount = worksheet.columnCount || 0;
    const renderRows = Math.min(Math.max(totalRowCount, 1), MAX_ROWS);
    const renderCols = Math.min(Math.max(totalColCount, 1), MAX_COLS);
    const truncated = totalRowCount > MAX_ROWS || totalColCount > MAX_COLS;
    const { mergeMap, coveredCells } = parseMergeRanges(worksheet);

    const colWidths = [];
    for (let c = 1; c <= renderCols; c += 1) {
      const col = worksheet.getColumn(c);
      colWidths.push(col?.width ? Math.round(Math.max(56, Math.min(col.width * 8, 360))) : 96);
    }

    const rows = [];
    for (let r = 1; r <= renderRows; r += 1) {
      const rowObj = worksheet.getRow(r);
      const height = rowObj?.height ? Math.round(Math.max(24, rowObj.height * 1.33)) : undefined;
      const cells = [];

      for (let c = 1; c <= renderCols; c += 1) {
        const key = `${r}:${c}`;
        if (coveredCells.has(key)) continue;

        const cell = rowObj.getCell(c);
        const merge = mergeMap.get(key);
        cells.push({
          key,
          value: formatCellDisplay(cell),
          style: buildCellStyle(cell),
          rowSpan: merge?.rowSpan || 1,
          colSpan: merge?.colSpan || 1,
        });
      }
      rows.push({ rowNumber: r, height, cells });
    }

    sheets.push({
      name: worksheet.name,
      colWidths,
      rows,
      truncated,
      totalRowCount,
      totalColCount,
    });
  }

  return sheets;
}

export default function XlsxVisualViewer({ file, fileName }) {
  const [sheets, setSheets] = useState([]);
  const [activeSheetIndex, setActiveSheetIndex] = useState(0);
  const [status, setStatus] = useState('loading');
  const [errorMessage, setErrorMessage] = useState('');

  useEffect(() => {
    if (!file) return undefined;

    let cancelled = false;

    async function loadWorkbook() {
      setStatus('loading');
      setErrorMessage('');

      try {
        const excelModule = await import('exceljs');
        if (cancelled) return;

        const ExcelJS = excelModule.default || excelModule;
        const workbook = new ExcelJS.Workbook();
        const buffer = await file.arrayBuffer();
        if (cancelled) return;

        await workbook.xlsx.load(buffer);
        if (cancelled) return;

        const extracted = extractWorkbookModel(workbook);
        if (extracted.length === 0) {
          throw new Error('No readable worksheets were found in this workbook.');
        }

        setSheets(extracted);
        setActiveSheetIndex(0);
        setStatus('ready');
      } catch (error) {
        if (!cancelled) {
          setStatus('error');
          setErrorMessage(
            typeof error?.message === 'string' && error.message.trim()
              ? `Could not render XLSX workbook: ${error.message}`
              : 'This XLSX file could not be rendered. Use Download to open the original file.',
          );
        }
      }
    }

    loadWorkbook();

    return () => {
      cancelled = true;
    };
  }, [file]);

  const currentSheet = sheets[Math.min(activeSheetIndex, Math.max(sheets.length - 1, 0))] || null;

  return (
    <div className="messages-attachment-modal__document">
      <p className="messages-attachment-modal__doc-note" role="status">
        {status === 'loading'
          ? `Rendering ${fileName}…`
          : 'Rendered locally with ExcelJS (styles, colors, borders, merges, and cached formula results). Charts and macros are not rendered.'}
      </p>

      {status === 'error' && (
        <div className="messages-attachment__info-card" role="alert">
          <p>{errorMessage}</p>
        </div>
      )}

      {status === 'ready' && currentSheet && (
        <>
          <div
            className="messages-attachment-modal__sheet-tabs"
            role="tablist"
            aria-label="Worksheets"
          >
            {sheets.map((sheet, index) => (
              <button
                key={sheet.name}
                type="button"
                role="tab"
                aria-selected={index === activeSheetIndex}
                className={index === activeSheetIndex ? 'is-active' : ''}
                onClick={() => setActiveSheetIndex(index)}
              >
                {sheet.name}
              </button>
            ))}
          </div>

          <div className="messages-attachment-modal__table-wrap">
            <table className="messages-attachment-modal__table">
              <colgroup>
                {currentSheet.colWidths.map((width, idx) => (
                  <col key={idx} style={{ width: `${width}px`, minWidth: `${width}px` }} />
                ))}
              </colgroup>
              <tbody>
                {currentSheet.rows.map(row => (
                  <tr
                    key={row.rowNumber}
                    style={row.height ? { height: `${row.height}px` } : undefined}
                  >
                    {row.cells.map(cell => (
                      <td
                        key={cell.key}
                        style={cell.style}
                        rowSpan={cell.rowSpan > 1 ? cell.rowSpan : undefined}
                        colSpan={cell.colSpan > 1 ? cell.colSpan : undefined}
                      >
                        {cell.value}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {currentSheet.truncated && (
            <p className="messages-attachment-modal__doc-note">
              Preview limited to {MAX_ROWS} rows and {MAX_COLS} columns (workbook has {currentSheet.totalRowCount} rows × {currentSheet.totalColCount} columns). Download for the full file.
            </p>
          )}
        </>
      )}
    </div>
  );
}
