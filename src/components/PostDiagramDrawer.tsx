import { lazy, Suspense, useEffect, useState } from 'react';
import {
  AlertOctagon,
  BookOpen,
  Check,
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Code2,
  Copy,
  ExternalLink,
  FileText,
  HelpCircle,
  MessageSquare,
  StickyNote,
  XCircle
} from 'lucide-react';
import type { GrammarPdfConfig } from '@/components/PdfHighlightViewer';

const PdfHighlightViewer = lazy(() => import('@/components/PdfHighlightViewer'));
import { getUiStrings } from '@/i18n/ui';
import { GlossaryText } from '@/components/GlossaryText';
import { recordQuizResult, saveLessonNote, type Locale } from '@/lib/storage';
import { useArchbookState } from '@/lib/useArchbookState';

export interface PostDiagramData {
  slug: string;
  tradeoffs: Array<{
    approach: string;
    strengths: string;
    weaknesses: string;
    bestFor: string;
  }>;
  failureModes: Array<{
    name: string;
    symptom: string;
    mitigation: string;
  }>;
  codeExample: {
    title: string;
    language: string;
    summary: string;
    code: string;
  };
  quiz: Array<{
    id: string;
    question: string;
    options: string[];
    correctIndex: number;
    explanation: string;
    bank?: 'FGV' | 'CEBRASPE';
    format?: 'multiple-choice' | 'cebraspe-ce';
  }>;
  interviewQuestions: Array<{
    prompt: string;
    strongAnswerHint: string;
  }>;
  furtherReading: Array<{
    title: string;
    url: string;
    note: string;
  }>;
  theory?: Array<{
    title: string;
    summary: string;
    keyPoints: string[];
    cebraspeTraps?: string[];
  }>;
  prerequisites?: Array<{
    term: string;
    summary: string;
    lessonSlug?: string;
  }>;
  comparativeTables?: Array<{
    title: string;
    headers: string[];
    rows: string[][];
  }>;
  normativeRefs?: Array<{
    norm: string;
    item: string;
    summary: string;
    url?: string;
    verify?: boolean;
  }>;
  appliedScenario?: {
    title: string;
    context: string;
    architectureFlow: string[];
    examTakeaway: string;
  };
  discursivas?: Array<{
    bank: 'FGV' | 'CEBRASPE';
    exam: string;
    maxLines: number;
    prompt: string;
    rubric: Array<{
      criterion: string;
      points: string;
      expected: string;
    }>;
    modelAnswer: string;
  }>;
  grammarPdf?: GrammarPdfConfig;
}

interface AccordionProps {
  title: string;
  badge?: string;
  icon: React.ReactNode;
  defaultOpen?: boolean;
  children: React.ReactNode;
}

function CollapsibleSection({ title, badge, icon, defaultOpen = false, children }: AccordionProps) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div className="notebook-sheet overflow-hidden">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full cursor-pointer items-center justify-between gap-3 px-4 py-3 text-left transition-colors hover:bg-[var(--card)]"
      >
        <span className="flex min-w-0 items-center gap-2.5 text-[13px] font-bold text-[var(--ink)]">
          <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--line-strong)] bg-[var(--card-elevated)] text-[var(--ink-2)]">
            {icon}
          </span>
          <span className="truncate">{title}</span>
          {badge && (
            <span className="shrink-0 rounded-full border border-[var(--line-strong)] bg-[var(--card)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
              {badge}
            </span>
          )}
        </span>
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0 text-[var(--muted)]" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
        )}
      </button>

      {open && (
        <div className="border-t border-[var(--line)] bg-[var(--sheet)] px-4 py-4">
          {children}
        </div>
      )}
    </div>
  );
}

export default function PostDiagramDrawer({
  data,
  locale = 'en'
}: {
  data: PostDiagramData;
  locale?: Locale;
}) {
  const state = useArchbookState();
  const ui = getUiStrings(locale);
  const [copied, setCopied] = useState(false);
  const [noteText, setNoteText] = useState('');
  const [noteSaved, setNoteSaved] = useState(false);
  const [revealedHints, setRevealedHints] = useState<Record<number, boolean>>({});
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});

  useEffect(() => {
    setNoteText(state.notes[data.slug] ?? '');
  }, [data.slug, state.notes[data.slug]]);

  useEffect(() => {
    const initial: Record<string, number> = {};
    for (const q of data.quiz) {
      const attempt = state.quizResults[q.id];
      if (attempt) initial[q.id] = attempt.selectedIndex;
    }
    setSelectedAnswers(initial);
  }, [data.quiz, state.quizResults]);

  const correctCount = data.quiz.filter((q) => state.quizResults[q.id]?.correct).length;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(data.codeExample.code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Ignore clipboard permission errors
    }
  };

  const handleAnswer = (questionId: string, optionIdx: number, correctIdx: number) => {
    setSelectedAnswers((prev) => ({ ...prev, [questionId]: optionIdx }));
    recordQuizResult(data.slug, questionId, optionIdx, optionIdx === correctIdx);
  };

  const handleNoteChange = (value: string) => {
    setNoteText(value);
    saveLessonNote(data.slug, value);
    setNoteSaved(true);
    setTimeout(() => setNoteSaved(false), 1200);
  };

  return (
    <section
      aria-label={ui.lesson.afterDiagramHeading}
      className="mt-4 space-y-2.5"
    >
      <div className="flex items-center justify-between px-1">
        <h2 className="text-[11px] font-bold uppercase tracking-[0.09em] text-[var(--muted)]">
          {ui.lesson.afterDiagramHeading}
        </h2>
        <span className="text-[10.5px] text-[var(--muted)]">{ui.lesson.collapsedHint}</span>
      </div>

      {/* 0. Always-Visible & Navigable Theory, Tables, Normative Base & Applied Scenario */}
      {data.theory && data.theory.length > 0 && (
        <section className="notebook-sheet p-4 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--line)] pb-3">
            <div className="flex items-center gap-2.5 text-[13px] font-bold text-[var(--ink)]">
              <span className="grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--line-strong)] bg-[var(--card-elevated)] text-[var(--ink-2)]">
                <BookOpen className="h-3.5 w-3.5" />
              </span>
              <span>Teoria Avançada &amp; Referência de Prova (FGV / CEBRASPE)</span>
            </div>
            <span className="rounded-full border border-[var(--line-strong)] bg-[var(--card)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
              {data.theory.length} seções
            </span>
          </div>

          {data.prerequisites && data.prerequisites.length > 0 && (
            <div className="rounded-xl border border-[var(--line-strong)] bg-[var(--card-elevated)] p-3.5 text-[12px]">
              <div className="mb-2 flex items-center gap-2 font-bold text-[var(--ink)]">
                <span>Antes de começar — Pré-requisitos</span>
              </div>
              <ul className="space-y-1.5 text-[var(--ink-2)]">
                {data.prerequisites.map((pre, pIdx) => (
                  <li key={pIdx} className="flex flex-wrap items-baseline gap-1.5">
                    <span className="font-bold text-[var(--ink)]">{pre.term}:</span>
                    <span>{pre.summary}</span>
                    {pre.lessonSlug && (
                      <a
                        href={`/lessons/${pre.lessonSlug}`}
                        className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-[var(--tone-good-ink)] underline hover:opacity-80"
                      >
                        Revisar aula →
                      </a>
                    )}
                  </li>
                ))}
              </ul>
            </div>
          )}

          <nav aria-label="Índice da teoria" className="flex flex-wrap gap-1.5">
            {data.theory.map((block, idx) => (
              <a
                key={idx}
                href={`#teoria-${idx}`}
                className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                {block.title}
              </a>
            ))}
            {data.comparativeTables && data.comparativeTables.length > 0 && (
              <a
                href="#tabelas-comparativas"
                className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                Tabelas Comparativas
              </a>
            )}
            {data.normativeRefs && data.normativeRefs.length > 0 && (
              <a
                href="#base-normativa"
                className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                Base Normativa
              </a>
            )}
            {data.appliedScenario && (
              <a
                href="#cenario-aplicado"
                className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                Cenário Aplicado
              </a>
            )}
            <a
              href="#questoes-ineditas"
              className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
            >
              Questões ({data.quiz.length})
            </a>
            {data.discursivas && data.discursivas.length > 0 && (
              <a
                href="#discursiva"
                className="rounded-md border border-[var(--line)] bg-[var(--card)] px-2 py-1 text-[11px] font-medium text-[var(--ink-2)] transition-colors hover:border-[var(--ink)] hover:text-[var(--ink)]"
              >
                Discursiva &amp; Espelho
              </a>
            )}
          </nav>

          <div className="space-y-3">
            {data.theory.map((block, idx) => (
              <div key={idx} id={`teoria-${idx}`} className="notebook-card scroll-mt-4 p-3.5 text-[12.5px]">
                <h3 className="font-bold text-[var(--ink)]">{block.title}</h3>
                <p className="mt-1 leading-relaxed text-[var(--ink-2)]">
                  <GlossaryText text={block.summary} locale={locale} />
                </p>
                <ul className="mt-2 list-disc space-y-1.5 pl-5 text-[12px] leading-relaxed text-[var(--ink-2)]">
                  {block.keyPoints.map((kp, kIdx) => (
                    <li key={kIdx}>
                      <GlossaryText text={kp} locale={locale} />
                    </li>
                  ))}
                </ul>
                {block.cebraspeTraps && block.cebraspeTraps.length > 0 && (
                  <div className="mt-3 rounded-lg border border-[var(--line-strong)] bg-[var(--card-elevated)] p-2.5 text-[11.5px]">
                    <div className="font-bold uppercase tracking-wider text-[var(--tone-bad-ink)]">
                      Exceções &amp; Pegadinhas de Banca (FGV / CEBRASPE)
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--ink-2)]">
                      {block.cebraspeTraps.map((trap, tIdx) => (
                        <li key={tIdx}>
                          <GlossaryText text={trap} locale={locale} />
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>

          {data.comparativeTables && data.comparativeTables.length > 0 && (
            <div id="tabelas-comparativas" className="scroll-mt-4 space-y-3">
              {data.comparativeTables.map((tbl, tIdx) => (
                <div key={tIdx} className="notebook-card p-3.5">
                  <h3 className="mb-2 text-[12.5px] font-bold text-[var(--ink)]">{tbl.title}</h3>
                  <div className="overflow-x-auto">
                    <table className="w-full border-collapse text-left text-[11.5px]">
                      <thead>
                        <tr className="border-b border-[var(--line-strong)] text-[10.5px] uppercase tracking-wider text-[var(--muted)]">
                          {tbl.headers.map((h, hIdx) => (
                            <th key={hIdx} className="py-2 pr-3 font-bold">
                              {h}
                            </th>
                          ))}
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[var(--line)]">
                        {tbl.rows.map((row, rIdx) => (
                          <tr key={rIdx}>
                            {row.map((cell, cIdx) => (
                              <td
                                key={cIdx}
                                className={`py-2 pr-3 align-top ${cIdx === 0 ? 'font-semibold text-[var(--ink)]' : 'text-[var(--ink-2)]'}`}
                              >
                                <GlossaryText text={cell} locale={locale} />
                              </td>
                            ))}
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              ))}
            </div>
          )}

          {data.normativeRefs && data.normativeRefs.length > 0 && (
            <div id="base-normativa" className="notebook-card scroll-mt-4 p-3.5">
              <h3 className="mb-2 text-[12.5px] font-bold text-[var(--ink)]">Base Normativa &amp; Fontes Primárias</h3>
              <div className="space-y-2">
                {data.normativeRefs.map((ref, rIdx) => (
                  <div key={rIdx} className="flex flex-col gap-0.5 border-b border-[var(--line)] pb-2 last:border-b-0 last:pb-0 text-[12px]">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-bold text-[var(--ink)]">{ref.norm}</span>
                      <span className="rounded bg-[var(--card-elevated)] px-1.5 py-0.5 text-[10.5px] font-mono text-[var(--ink-2)]">
                        {ref.item}
                      </span>
                      {ref.verify && (
                        <span className="rounded bg-[var(--tone-warn-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--tone-warn-ink)]">
                          [VERIFICAR]
                        </span>
                      )}
                      {ref.url && (
                        <a
                          href={ref.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-[var(--ink-2)] underline hover:text-[var(--ink)]"
                        >
                          Fonte oficial <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                    </div>
                    <p className="m-0 text-[11.5px] text-[var(--ink-2)]">{ref.summary}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {data.appliedScenario && (
            <div id="cenario-aplicado" className="notebook-card scroll-mt-4 p-3.5 text-[12px]">
              <h3 className="text-[12.5px] font-bold text-[var(--ink)]">{data.appliedScenario.title}</h3>
              <p className="mt-1 leading-relaxed text-[var(--ink-2)]">
                <GlossaryText text={data.appliedScenario.context} locale={locale} />
              </p>
              <ol className="mt-2 list-decimal space-y-1 pl-5 text-[var(--ink-2)]">
                {data.appliedScenario.architectureFlow.map((step, sIdx) => (
                  <li key={sIdx}>
                    <GlossaryText text={step} locale={locale} />
                  </li>
                ))}
              </ol>
              <div className="mt-2.5 rounded-lg border border-[var(--line-strong)] bg-[var(--card-elevated)] p-2.5 text-[11.5px] text-[var(--ink)]">
                <strong>Ponto-chave de prova:</strong> <GlossaryText text={data.appliedScenario.examTakeaway} locale={locale} />
              </div>
            </div>
          )}
        </section>
      )}

      {/* 1. Trade-offs & Production Failure Modes */}
      <CollapsibleSection
        title={ui.post.tradeoffsTitle}
        badge={ui.post.tradeoffsBadge(data.tradeoffs.length, data.failureModes.length)}
        icon={<AlertOctagon className="h-3.5 w-3.5" />}
      >
        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-left text-[12px]">
            <thead>
              <tr className="border-b border-[var(--line-strong)] text-[10.5px] uppercase tracking-wider text-[var(--muted)]">
                <th className="py-2 pr-3 font-bold">{ui.post.approach}</th>
                <th className="py-2 pr-3 font-bold">{ui.post.strengths}</th>
                <th className="py-2 pr-3 font-bold">{ui.post.weaknesses}</th>
                <th className="py-2 font-bold">{ui.post.bestFor}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--line-soft)]">
              {data.tradeoffs.map((row, idx) => (
                <tr key={idx} className="align-top">
                  <td className="py-2.5 pr-3 font-bold text-[var(--ink)]">{row.approach}</td>
                  <td className="py-2.5 pr-3 text-[var(--ink-2)]">{row.strengths}</td>
                  <td className="py-2.5 pr-3 text-[var(--ink-2)]">{row.weaknesses}</td>
                  <td className="py-2.5 text-[var(--ink-2)]">{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <h3 className="mt-5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
          {ui.post.failureModesHeading}
        </h3>
        <div className="mt-2 grid gap-2.5 md:grid-cols-2">
          {data.failureModes.map((fm, idx) => (
            <div key={idx} className="notebook-card p-3 text-[12px]">
              <div className="font-bold text-[var(--tone-bad-ink)]">{fm.name}</div>
              <p className="mt-1 text-[var(--ink-2)]">
                <strong className="text-[var(--ink)]">{ui.post.symptom}</strong> {fm.symptom}
              </p>
              <p className="mt-1 text-[var(--ink-2)]">
                <strong className="text-[var(--tone-good-ink)]">{ui.post.mitigation}</strong> {fm.mitigation}
              </p>
            </div>
          ))}
        </div>
      </CollapsibleSection>

      {/* 2. Java / Spring Boot Code Example */}
      <CollapsibleSection
        title={data.codeExample.title}
        badge={data.codeExample.language.toUpperCase()}
        icon={<Code2 className="h-3.5 w-3.5" />}
      >
        <div className="flex flex-wrap items-center justify-between gap-2">
          <p className="m-0 text-[12px] text-[var(--ink-2)]">{data.codeExample.summary}</p>
          <button
            type="button"
            onClick={handleCopyCode}
            className="btn-secondary flex cursor-pointer items-center gap-1.5 rounded-lg px-2.5 py-1 text-[11px] font-semibold"
          >
            {copied ? <Check className="h-3.5 w-3.5 text-[var(--tone-good)]" /> : <Copy className="h-3.5 w-3.5" />}
            <span>{copied ? ui.post.copied : ui.post.copyCode}</span>
          </button>
        </div>

        <pre className="thin-scroll mt-3 overflow-x-auto rounded-[10px] border border-[var(--line-strong)] bg-[var(--paper-subtle)] p-3.5 text-[11.5px] leading-relaxed text-[var(--ink)]">
          <code>{data.codeExample.code}</code>
        </pre>
      </CollapsibleSection>

      {/* 3. Quiz with Spaced Repetition Tracking */}
      <div id="questoes-ineditas" className="scroll-mt-4">
      <CollapsibleSection
        title={ui.post.quizTitle}
        badge={ui.post.quizMastered(correctCount, data.quiz.length)}
        icon={<HelpCircle className="h-3.5 w-3.5" />}
        defaultOpen={data.quiz.length >= 10}
      >
        <p className="m-0 mb-3 text-[11.5px] text-[var(--muted)]">
          {ui.post.quizSrsNoteBefore}
          <a href="/review" className="underline hover:text-[var(--ink)]">
            {ui.post.quizSrsLink}
          </a>
          {ui.post.quizSrsNoteAfter}
        </p>

        <div className="space-y-4">
          {data.quiz.map((q, qIdx) => {
            const chosen = selectedAnswers[q.id];
            const answered = chosen !== undefined;
            const isCorrect = answered && chosen === q.correctIndex;

            return (
              <div key={q.id} className="notebook-card p-3.5">
                <div className="flex flex-wrap items-center gap-2 text-[12.5px] font-bold text-[var(--ink)]">
                  {q.bank && (
                    <span className="rounded border border-[var(--line-strong)] bg-[var(--card-elevated)] px-1.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-[var(--ink-2)]">
                      {q.bank} {q.format === 'cebraspe-ce' ? '· C/E (Inédita)' : '· 5 Alt. (Inédita)'}
                    </span>
                  )}
                  <span>{qIdx + 1}. {q.question}</span>
                </div>
                <div className="mt-2.5 space-y-1.5">
                  {q.options.map((opt, optIdx) => {
                    const selected = chosen === optIdx;
                    const revealRight = answered && optIdx === q.correctIndex;
                    const revealWrong = answered && selected && optIdx !== q.correctIndex;

                    return (
                      <button
                        key={optIdx}
                        type="button"
                        onClick={() => handleAnswer(q.id, optIdx, q.correctIndex)}
                        className={[
                          'flex w-full cursor-pointer items-start gap-2.5 rounded-lg border px-3 py-2 text-left text-[12px] transition-colors',
                          revealRight
                            ? 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)] font-semibold'
                            : revealWrong
                              ? 'border-[var(--tone-bad-border)] bg-[var(--tone-bad-bg)] text-[var(--tone-bad-ink)]'
                              : 'border-[var(--line)] bg-[var(--sheet)] text-[var(--ink-2)] hover:border-[var(--ink)]'
                        ].join(' ')}
                      >
                        <span className="mt-0.5 shrink-0">
                          {revealRight ? (
                            <CheckCircle2 className="h-4 w-4 text-[var(--tone-good)]" />
                          ) : revealWrong ? (
                            <XCircle className="h-4 w-4 text-[var(--tone-bad)]" />
                          ) : (
                            <span className="inline-grid h-4 w-4 place-items-center rounded-full border border-[var(--line-strong)] text-[10px]">
                              {String.fromCharCode(65 + optIdx)}
                            </span>
                          )}
                        </span>
                        <span>{opt}</span>
                      </button>
                    );
                  })}
                </div>

                {answered && (
                  <div
                    className={[
                      'mt-2.5 rounded-lg border p-2.5 text-[11.5px] leading-relaxed',
                      isCorrect
                        ? 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--ink)]'
                        : 'border-[var(--tone-warn-border)] bg-[var(--tone-warn-bg)] text-[var(--ink)]'
                    ].join(' ')}
                  >
                    <strong className="uppercase tracking-wider text-[10px]">
                      {isCorrect ? ui.post.quizCorrectPrefix : ui.post.quizWrongPrefix}
                    </strong>
                    {q.explanation}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      </CollapsibleSection>
      </div>

      {/* 3.5 Discursiva com Espelho de Correção */}
      {data.discursivas && data.discursivas.length > 0 && (
        <section id="discursiva" className="notebook-sheet scroll-mt-4 p-4 space-y-3">
          <div className="flex items-center justify-between border-b border-[var(--line)] pb-2.5">
            <div className="flex items-center gap-2 text-[13px] font-bold text-[var(--ink)]">
              <MessageSquare className="h-4 w-4 text-[var(--ink-2)]" />
              <span>Prova Discursiva &amp; Espelho de Correção</span>
            </div>
            <span className="rounded-full border border-[var(--line-strong)] bg-[var(--card)] px-2 py-0.5 text-[10px] font-semibold text-[var(--muted)]">
              {data.discursivas.length} questão(ões)
            </span>
          </div>
          {data.discursivas.map((disc, dIdx) => (
            <div key={dIdx} className="notebook-card space-y-3 p-3.5 text-[12px]">
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded border border-[var(--line-strong)] bg-[var(--card-elevated)] px-2 py-0.5 text-[10px] font-bold uppercase">
                  {disc.bank} · {disc.exam}
                </span>
                <span className="rounded bg-[var(--card)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--muted)]">
                  Limite: até {disc.maxLines} linhas
                </span>
              </div>
              <p className="leading-relaxed text-[var(--ink)] font-medium">{disc.prompt}</p>
              <div>
                <h4 className="mb-1.5 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  Espelho de Correção (Critérios)
                </h4>
                <div className="space-y-1.5">
                  {disc.rubric.map((r, rIdx) => (
                    <div key={rIdx} className="rounded border border-[var(--line)] bg-[var(--sheet)] p-2 text-[11.5px]">
                      <div className="flex items-center justify-between font-bold text-[var(--ink)]">
                        <span>{r.criterion}</span>
                        <span className="text-[var(--tone-good-ink)]">{r.points}</span>
                      </div>
                      <p className="mt-0.5 text-[var(--ink-2)]">{r.expected}</p>
                    </div>
                  ))}
                </div>
              </div>
              <div>
                <h4 className="mb-1 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  Padrão de Resposta Esperado
                </h4>
                <p className="whitespace-pre-line rounded-lg border border-[var(--line-strong)] bg-[var(--paper-subtle)] p-3 leading-relaxed text-[var(--ink-2)]">
                  {disc.modelAnswer}
                </p>
              </div>
            </div>
          ))}
        </section>
      )}

      {/* 4. Interview Questions & Verified Further Reading */}
      <CollapsibleSection
        title={ui.post.interviewTitle}
        badge={ui.post.interviewBadge(data.interviewQuestions.length, data.furtherReading.length)}
        icon={<MessageSquare className="h-3.5 w-3.5" />}
      >
        <div className="space-y-2.5">
          {data.interviewQuestions.map((iq, idx) => {
            const shown = !!revealedHints[idx];
            return (
              <div key={idx} className="notebook-card p-3">
                <div className="text-[12.5px] font-bold text-[var(--ink)]">{iq.prompt}</div>
                <button
                  type="button"
                  onClick={() => setRevealedHints((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                  className="mt-2 cursor-pointer text-[11px] font-semibold text-[var(--tone-blue-ink)] underline"
                >
                  {shown ? ui.post.hideAnswer : ui.post.showAnswer}
                </button>
                {shown && (
                  <p className="mt-1.5 mb-0 text-[12px] text-[var(--ink-2)]">
                    {iq.strongAnswerHint}
                  </p>
                )}
              </div>
            );
          })}
        </div>

        <h3 className="mt-5 flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{ui.post.furtherReading}</span>
        </h3>
        <ul className="mt-2 space-y-2">
          {data.furtherReading.map((ref, idx) => (
            <li key={idx} className="notebook-card p-3">
              <a
                href={ref.url}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-[12.5px] font-bold text-[var(--tone-blue-ink)] hover:underline"
              >
                <span>{ref.title}</span>
                <ExternalLink className="h-3.5 w-3.5 shrink-0" />
              </a>
              <p className="mt-1 mb-0 text-[11.5px] text-[var(--ink-2)]">{ref.note}</p>
            </li>
          ))}
        </ul>
      </CollapsibleSection>

      {/* 4.5. Grammar PDF Viewer with Highlighting (Celso Cunha & Lindley Cintra) */}
      {data.grammarPdf && (
        <CollapsibleSection
          title="Gramática de Referência (PDF com Marca-Texto)"
          badge={data.grammarPdf.chaptersLabel}
          icon={<FileText className="h-3.5 w-3.5" />}
        >
          <Suspense
            fallback={
              <div className="p-4 text-xs text-[var(--muted)]">
                Carregando leitor interativo de PDF...
              </div>
            }
          >
            <PdfHighlightViewer lessonSlug={data.slug} config={data.grammarPdf} />
          </Suspense>
        </CollapsibleSection>
      )}

      {/* 5. Personal Study Notes (localStorage) */}
      <CollapsibleSection
        title={ui.post.notesTitle}
        badge={noteText.trim() ? ui.post.notesSaved : ui.post.notesEmpty}
        icon={<StickyNote className="h-3.5 w-3.5" />}
      >
        <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
          <span>{ui.post.notesHint}</span>
          {noteSaved && <span className="font-semibold text-[var(--tone-good-ink)]">{ui.post.notesSavedBadge}</span>}
        </div>
        <textarea
          value={noteText}
          onChange={(e) => handleNoteChange(e.target.value)}
          rows={4}
          placeholder={ui.post.notesPlaceholder}
          aria-label={ui.post.notesTitle}
          className="mt-2 w-full rounded-[10px] border border-[var(--line-strong)] bg-[var(--card-elevated)] p-3 text-[12px] text-[var(--ink)] outline-none placeholder:text-[var(--muted)] focus:border-[var(--ink)]"
        />
      </CollapsibleSection>
    </section>
  );
}
