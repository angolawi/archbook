import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronLeft,
  ChevronRight,
  Download,
  FileUp,
  Highlighter,
  MessageSquarePlus,
  Trash2,
  ZoomIn,
  ZoomOut
} from 'lucide-react';
import * as pdfjsLib from 'pdfjs-dist';
import 'pdfjs-dist/web/pdf_viewer.css';
import {
  addPdfHighlight,
  removePdfHighlight,
  updatePdfHighlightNote,
  type HighlightColor,
  type HighlightRect,
  type PdfHighlight
} from '@/lib/storage';
import { useArchbookState } from '@/lib/useArchbookState';

pdfjsLib.GlobalWorkerOptions.workerSrc = '/pdf.worker.min.mjs';

export interface GrammarPdfConfig {
  title: string;
  file: string;
  chaptersLabel: string;
  pageRangeLabel: string;
  defaultPage?: number;
}

interface PdfHighlightViewerProps {
  lessonSlug: string;
  config: GrammarPdfConfig;
}

interface PendingSelection {
  text: string;
  rects: HighlightRect[];
  anchorX: number;
  anchorY: number;
}

const COLOR_STYLES: Record<
  HighlightColor,
  { label: string; bg: string; swatch: string; border: string }
> = {
  yellow: {
    label: 'Amarelo',
    bg: 'rgba(250, 204, 21, 0.38)',
    swatch: '#facc15',
    border: '#eab308'
  },
  green: {
    label: 'Verde',
    bg: 'rgba(74, 222, 128, 0.34)',
    swatch: '#4ade80',
    border: '#22c55e'
  },
  blue: {
    label: 'Azul',
    bg: 'rgba(96, 165, 250, 0.34)',
    swatch: '#60a5fa',
    border: '#3b82f6'
  },
  pink: {
    label: 'Rosa',
    bg: 'rgba(244, 114, 182, 0.34)',
    swatch: '#f472b6',
    border: '#ec4899'
  }
};

const IDB_NAME = 'archbook-local-pdfs';
const IDB_STORE = 'pdfs';

function openPdfDb(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const req = indexedDB.open(IDB_NAME, 1);
    req.onupgradeneeded = () => {
      if (!req.result.objectStoreNames.contains(IDB_STORE)) {
        req.result.createObjectStore(IDB_STORE);
      }
    };
    req.onsuccess = () => resolve(req.result);
    req.onerror = () => reject(req.error);
  });
}

async function readCachedPdf(key: string): Promise<ArrayBuffer | null> {
  if (typeof indexedDB === 'undefined') return null;
  try {
    const db = await openPdfDb();
    return await new Promise((resolve, reject) => {
      const tx = db.transaction(IDB_STORE, 'readonly');
      const req = tx.objectStore(IDB_STORE).get(key);
      req.onsuccess = () => resolve((req.result as ArrayBuffer | undefined) ?? null);
      req.onerror = () => reject(req.error);
    });
  } catch {
    return null;
  }
}

async function writeCachedPdf(key: string, data: ArrayBuffer): Promise<void> {
  if (typeof indexedDB === 'undefined') return;
  const db = await openPdfDb();
  await new Promise<void>((resolve, reject) => {
    const tx = db.transaction(IDB_STORE, 'readwrite');
    tx.objectStore(IDB_STORE).put(data, key);
    tx.oncomplete = () => resolve();
    tx.onerror = () => reject(tx.error);
  });
}

export default function PdfHighlightViewer({ lessonSlug, config }: PdfHighlightViewerProps) {
  const appState = useArchbookState();
  const highlights = useMemo(
    () =>
      [...(appState.pdfHighlights?.[lessonSlug] ?? [])].sort(
        (a, b) => a.page - b.page || a.createdAt.localeCompare(b.createdAt)
      ),
    [appState.pdfHighlights, lessonSlug]
  );

  const [pdfDoc, setPdfDoc] = useState<pdfjsLib.PDFDocumentProxy | null>(null);
  const [numPages, setNumPages] = useState(0);
  const [pageNum, setPageNum] = useState(config.defaultPage ?? 1);
  const [scale, setScale] = useState(1.15);
  const [loading, setLoading] = useState(true);
  const [needsLocalFile, setNeedsLocalFile] = useState(false);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [activeColor, setActiveColor] = useState<HighlightColor>('yellow');
  const [pendingSel, setPendingSel] = useState<PendingSelection | null>(null);
  const [noteDraft, setNoteDraft] = useState('');
  const [showNoteInput, setShowNoteInput] = useState(false);
  const [showSidebar, setShowSidebar] = useState(true);
  const [editingNoteId, setEditingNoteId] = useState<string | null>(null);
  const [editingNoteText, setEditingNoteText] = useState('');

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const textLayerRef = useRef<HTMLDivElement | null>(null);
  const pageContainerRef = useRef<HTMLDivElement | null>(null);
  const renderTaskRef = useRef<pdfjsLib.RenderTask | null>(null);

  const loadFromBuffer = useCallback(async (buf: ArrayBuffer) => {
    setLoading(true);
    setLoadError(null);
    setNeedsLocalFile(false);
    const task = pdfjsLib.getDocument({ data: buf });
    const doc = await task.promise;
    setPdfDoc(doc);
    setNumPages(doc.numPages);
    setPageNum((prev) => Math.max(1, Math.min(doc.numPages, prev)));
    setLoading(false);
  }, []);

  useEffect(() => {
    let cancelled = false;
    async function init() {
      setLoading(true);
      setLoadError(null);
      setNeedsLocalFile(false);
      try {
        const res = await fetch(config.file);
        const contentType = res.headers.get('content-type') ?? '';
        if (res.ok && !contentType.includes('text/html')) {
          const buf = await res.arrayBuffer();
          if (!cancelled) await loadFromBuffer(buf);
          return;
        }
      } catch {
        // Fallback to IndexedDB below
      }

      const cached = await readCachedPdf(config.file);
      if (cached && !cancelled) {
        await loadFromBuffer(cached);
        return;
      }

      if (!cancelled) {
        setNeedsLocalFile(true);
        setLoading(false);
      }
    }
    init().catch((err) => {
      if (!cancelled) {
        setLoadError(err instanceof Error ? err.message : 'Erro ao carregar PDF.');
        setLoading(false);
      }
    });
    return () => {
      cancelled = true;
    };
  }, [config.file, loadFromBuffer]);

  useEffect(() => {
    if (!pdfDoc || !canvasRef.current || !textLayerRef.current || !pageContainerRef.current) return;
    let cancelled = false;

    async function renderPage() {
      if (!pdfDoc || !canvasRef.current || !textLayerRef.current || !pageContainerRef.current) return;
      if (renderTaskRef.current) {
        try {
          renderTaskRef.current.cancel();
        } catch {
          // ignore
        }
      }
      const page = await pdfDoc.getPage(pageNum);
      if (cancelled) return;

      const viewport = page.getViewport({ scale });
      const dpr = window.devicePixelRatio || 1;
      const canvas = canvasRef.current;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      canvas.width = Math.floor(viewport.width * dpr);
      canvas.height = Math.floor(viewport.height * dpr);
      canvas.style.width = `${viewport.width}px`;
      canvas.style.height = `${viewport.height}px`;
      pageContainerRef.current.style.width = `${viewport.width}px`;
      pageContainerRef.current.style.height = `${viewport.height}px`;

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const task = page.render({ canvasContext: ctx, viewport, canvas });
      renderTaskRef.current = task;
      try {
        await task.promise;
      } catch {
        return;
      }
      if (cancelled) return;

      const textLayerEl = textLayerRef.current;
      textLayerEl.innerHTML = '';
      textLayerEl.style.width = `${viewport.width}px`;
      textLayerEl.style.height = `${viewport.height}px`;
      textLayerEl.style.setProperty('--scale-factor', String(scale));

      const textContent = await page.getTextContent();
      if (cancelled) return;
      const textLayer = new pdfjsLib.TextLayer({
        textContentSource: textContent,
        container: textLayerEl,
        viewport
      });
      await textLayer.render();
    }

    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfDoc, pageNum, scale]);

  const handleLocalFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const buf = await file.arrayBuffer();
    await writeCachedPdf(config.file, buf.slice(0));
    await loadFromBuffer(buf);
  };

  const handleTextMouseUp = () => {
    const sel = window.getSelection();
    if (!sel || sel.isCollapsed || !pageContainerRef.current || !textLayerRef.current) {
      return;
    }
    const text = sel.toString().trim();
    if (!text) return;

    const range = sel.getRangeAt(0);
    if (!textLayerRef.current.contains(range.commonAncestorContainer)) return;

    const pageBox = pageContainerRef.current.getBoundingClientRect();
    if (pageBox.width <= 0 || pageBox.height <= 0) return;

    const rawRects = Array.from(range.getClientRects()).filter(
      (r) => r.width > 1 && r.height > 1
    );
    if (rawRects.length === 0) return;

    const rects: HighlightRect[] = rawRects.map((r) => ({
      x: Math.max(0, (r.left - pageBox.left) / pageBox.width),
      y: Math.max(0, (r.top - pageBox.top) / pageBox.height),
      w: Math.min(1, r.width / pageBox.width),
      h: Math.min(1, r.height / pageBox.height)
    }));

    const first = rawRects[0];
    setPendingSel({
      text,
      rects,
      anchorX: Math.max(8, first.left - pageBox.left),
      anchorY: Math.max(8, first.top - pageBox.top - 44)
    });
    setNoteDraft('');
    setShowNoteInput(false);
  };

  const commitHighlight = (color: HighlightColor) => {
    if (!pendingSel) return;
    addPdfHighlight(lessonSlug, {
      page: pageNum,
      color,
      text: pendingSel.text,
      note: noteDraft.trim() || undefined,
      rects: pendingSel.rects
    });
    window.getSelection()?.removeAllRanges();
    setPendingSel(null);
    setNoteDraft('');
    setShowNoteInput(false);
  };

  const exportHighlightsMarkdown = () => {
    if (highlights.length === 0) return;
    const lines = [
      `# Destaques — ${config.title}`,
      `Capítulos: ${config.chaptersLabel} (${config.pageRangeLabel})`,
      ''
    ];
    for (const h of highlights) {
      lines.push(`- **Página ${h.page}** (${COLOR_STYLES[h.color].label}): "${h.text}"`);
      if (h.note) lines.push(`  - *Nota:* ${h.note}`);
    }
    const blob = new Blob([lines.join('\n')], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${lessonSlug}-highlights.md`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const pageHighlights = highlights.filter((h) => h.page === pageNum);

  return (
    <div className="rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 overflow-hidden">
      {/* Header / Toolbar */}
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-2.5 border-b border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-800/70">
        <div className="min-w-0">
          <div className="text-xs font-semibold text-slate-900 dark:text-slate-100 truncate">
            {config.title}
          </div>
          <div className="text-[11px] text-slate-500 dark:text-slate-400">
            {config.chaptersLabel} • {config.pageRangeLabel}
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {/* Page navigation */}
          <div className="flex items-center gap-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-xs">
            <button
              type="button"
              onClick={() => setPageNum((p) => Math.max(1, p - 1))}
              disabled={pageNum <= 1 || !pdfDoc}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
              aria-label="Página anterior"
            >
              <ChevronLeft className="w-3.5 h-3.5" />
            </button>
            <span className="px-1 tabular-nums text-slate-700 dark:text-slate-200">
              {numPages > 0 ? `${pageNum} / ${numPages}` : '—'}
            </span>
            <button
              type="button"
              onClick={() => setPageNum((p) => Math.min(numPages, p + 1))}
              disabled={pageNum >= numPages || !pdfDoc}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800 disabled:opacity-40"
              aria-label="Próxima página"
            >
              <ChevronRight className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Zoom */}
          <div className="flex items-center gap-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-1.5 py-0.5 text-xs">
            <button
              type="button"
              onClick={() => setScale((s) => Math.max(0.75, +(s - 0.15).toFixed(2)))}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Diminuir zoom"
            >
              <ZoomOut className="w-3.5 h-3.5" />
            </button>
            <span className="px-1 tabular-nums text-slate-700 dark:text-slate-200">
              {Math.round(scale * 100)}%
            </span>
            <button
              type="button"
              onClick={() => setScale((s) => Math.min(2, +(s + 0.15).toFixed(2)))}
              className="p-1 rounded hover:bg-slate-100 dark:hover:bg-slate-800"
              aria-label="Aumentar zoom"
            >
              <ZoomIn className="w-3.5 h-3.5" />
            </button>
          </div>

          {/* Active highlight color */}
          <div className="flex items-center gap-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 px-2 py-1">
            <Highlighter className="w-3.5 h-3.5 text-slate-500 mr-0.5" />
            {(Object.keys(COLOR_STYLES) as HighlightColor[]).map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setActiveColor(c)}
                title={COLOR_STYLES[c].label}
                className={`w-3.5 h-3.5 rounded-full border transition-transform ${
                  activeColor === c ? 'scale-125 ring-2 ring-slate-400' : 'opacity-75'
                }`}
                style={{
                  backgroundColor: COLOR_STYLES[c].swatch,
                  borderColor: COLOR_STYLES[c].border
                }}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={() => setShowSidebar((v) => !v)}
            className="px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
          >
            Destaques ({highlights.length})
          </button>

          {highlights.length > 0 && (
            <button
              type="button"
              onClick={exportHighlightsMarkdown}
              className="inline-flex items-center gap-1 px-2 py-1 rounded border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 text-xs text-slate-700 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800"
              title="Exportar destaques em Markdown"
            >
              <Download className="w-3.5 h-3.5" />
              .md
            </button>
          )}
        </div>
      </div>

      {/* Main Viewer + Highlights Sidebar */}
      <div className="flex flex-col lg:flex-row">
        <div className="flex-1 overflow-auto bg-slate-100 dark:bg-slate-950 p-3 min-h-[460px] max-h-[68vh] flex justify-center items-start">
          {loading && (
            <div className="text-xs text-slate-500 py-16">Carregando capítulo da gramática...</div>
          )}

          {!loading && loadError && (
            <div className="text-xs text-red-600 dark:text-red-400 py-12">{loadError}</div>
          )}

          {!loading && needsLocalFile && (
            <div className="max-w-md text-center py-12 px-4 space-y-3">
              <p className="text-xs text-slate-600 dark:text-slate-300 leading-relaxed">
                O recorte em PDF desta unidade não está hospedado no servidor público por direitos
                autorais. Selecione o arquivo PDF local (recorte ou obra completa) para abrir neste
                navegador com seus marca-textos salvos.
              </p>
              <label className="inline-flex items-center gap-2 px-3 py-2 rounded-md bg-indigo-600 text-white text-xs font-medium cursor-pointer hover:bg-indigo-700">
                <FileUp className="w-4 h-4" />
                Carregar PDF local
                <input
                  type="file"
                  accept="application/pdf"
                  className="hidden"
                  onChange={handleLocalFileUpload}
                />
              </label>
            </div>
          )}

          {!loading && !needsLocalFile && !loadError && pdfDoc && (
            <div
              ref={pageContainerRef}
              onMouseUp={handleTextMouseUp}
              className="relative bg-white shadow-md select-text"
            >
              <canvas ref={canvasRef} className="block" />

              {/* Saved highlight overlays */}
              <div className="pointer-events-none absolute inset-0 z-10">
                {pageHighlights.map((hl) =>
                  hl.rects.map((r, idx) => (
                    <div
                      key={`${hl.id}-${idx}`}
                      style={{
                        left: `${r.x * 100}%`,
                        top: `${r.y * 100}%`,
                        width: `${r.w * 100}%`,
                        height: `${r.h * 100}%`,
                        backgroundColor: COLOR_STYLES[hl.color].bg
                      }}
                      className="absolute rounded-[2px] mix-blend-multiply"
                    />
                  ))
                )}
              </div>

              {/* OCR TextLayer */}
              <div ref={textLayerRef} className="textLayer z-20" />

              {/* Floating Highlight Action Bar */}
              {pendingSel && (
                <div
                  style={{ left: pendingSel.anchorX, top: pendingSel.anchorY }}
                  className="absolute z-30 flex flex-col gap-1.5 rounded-lg border border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-2 shadow-lg"
                >
                  <div className="flex items-center gap-1.5">
                    {(Object.keys(COLOR_STYLES) as HighlightColor[]).map((c) => (
                      <button
                        key={c}
                        type="button"
                        onClick={() => commitHighlight(c)}
                        title={`Grifar em ${COLOR_STYLES[c].label}`}
                        className="w-5 h-5 rounded-full border hover:scale-110 transition-transform"
                        style={{
                          backgroundColor: COLOR_STYLES[c].swatch,
                          borderColor: COLOR_STYLES[c].border
                        }}
                      />
                    ))}
                    <button
                      type="button"
                      onClick={() => setShowNoteInput((v) => !v)}
                      className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-200 hover:bg-slate-200"
                    >
                      <MessageSquarePlus className="w-3 h-3" />
                      Nota
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        commitHighlight(activeColor);
                      }}
                      className="px-2 py-0.5 rounded text-[11px] font-semibold bg-indigo-600 text-white hover:bg-indigo-700"
                    >
                      Salvar
                    </button>
                  </div>
                  {showNoteInput && (
                    <input
                      type="text"
                      value={noteDraft}
                      onChange={(e) => setNoteDraft(e.target.value)}
                      placeholder="Anotação rápida sobre o trecho..."
                      className="w-60 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-2 py-1 text-xs"
                    />
                  )}
                </div>
              )}
            </div>
          )}
        </div>

        {/* Highlights Sidebar */}
        {showSidebar && (
          <aside className="w-full lg:w-72 border-t lg:border-t-0 lg:border-l border-slate-200 dark:border-slate-700 bg-white dark:bg-slate-900 p-3 max-h-[68vh] overflow-y-auto space-y-2">
            <div className="text-xs font-semibold text-slate-800 dark:text-slate-200">
              Trechos grifados ({highlights.length})
            </div>
            {highlights.length === 0 ? (
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                Selecione qualquer texto na página do PDF para destacar e salvar notas.
              </p>
            ) : (
              highlights.map((hl: PdfHighlight) => (
                <div
                  key={hl.id}
                  className="rounded border border-slate-200 dark:border-slate-700 p-2 text-xs space-y-1 bg-slate-50/60 dark:bg-slate-800/40"
                >
                  <div className="flex items-center justify-between gap-1">
                    <button
                      type="button"
                      onClick={() => setPageNum(hl.page)}
                      className="inline-flex items-center gap-1.5 font-semibold text-[11px] text-indigo-600 dark:text-indigo-400 hover:underline"
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full inline-block"
                        style={{ backgroundColor: COLOR_STYLES[hl.color].swatch }}
                      />
                      Página {hl.page}
                    </button>
                    <button
                      type="button"
                      onClick={() => removePdfHighlight(lessonSlug, hl.id)}
                      className="p-1 text-slate-400 hover:text-red-500"
                      aria-label="Remover destaque"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                  <p className="text-[11px] text-slate-700 dark:text-slate-300 line-clamp-3 italic">
                    “{hl.text}”
                  </p>
                  {editingNoteId === hl.id ? (
                    <div className="flex gap-1 pt-1">
                      <input
                        type="text"
                        value={editingNoteText}
                        onChange={(e) => setEditingNoteText(e.target.value)}
                        className="flex-1 rounded border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-950 px-1.5 py-0.5 text-[11px]"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          updatePdfHighlightNote(lessonSlug, hl.id, editingNoteText);
                          setEditingNoteId(null);
                        }}
                        className="px-2 py-0.5 rounded bg-indigo-600 text-white text-[11px]"
                      >
                        OK
                      </button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => {
                        setEditingNoteId(hl.id);
                        setEditingNoteText(hl.note ?? '');
                      }}
                      className="text-[11px] text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 block text-left"
                    >
                      {hl.note ? `Nota: ${hl.note}` : '+ Adicionar nota'}
                    </button>
                  )}
                </div>
              ))
            )}
          </aside>
        )}
      </div>
    </div>
  );
}
