import { useEffect, useState } from 'react';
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
  HelpCircle,
  MessageSquare,
  StickyNote,
  XCircle
} from 'lucide-react';
import { getUiStrings } from '@/i18n/ui';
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

      {/* 0. Optional Comprehensive Theory & Exam Traps */}
      {data.theory && data.theory.length > 0 && (
        <CollapsibleSection
          title="Teoria Completa & Pontos de Prova (CEBRASPE)"
          badge={`${data.theory.length} blocos`}
          icon={<BookOpen className="h-3.5 w-3.5" />}
          defaultOpen={true}
        >
          <div className="space-y-3">
            {data.theory.map((block, idx) => (
              <div key={idx} className="notebook-card p-3.5 text-[12.5px]">
                <h3 className="font-bold text-[var(--ink)]">{block.title}</h3>
                <p className="mt-1 text-[var(--ink-2)]">{block.summary}</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-[12px] text-[var(--ink-2)]">
                  {block.keyPoints.map((kp, kIdx) => (
                    <li key={kIdx}>{kp}</li>
                  ))}
                </ul>
                {block.cebraspeTraps && block.cebraspeTraps.length > 0 && (
                  <div className="mt-2.5 rounded-lg border border-[var(--line-strong)] bg-[var(--card-elevated)] p-2.5 text-[11.5px]">
                    <div className="font-bold uppercase tracking-wider text-[var(--tone-bad-ink)]">
                      Pegadinhas Clássicas CEBRASPE
                    </div>
                    <ul className="mt-1 list-disc space-y-1 pl-4 text-[var(--ink-2)]">
                      {block.cebraspeTraps.map((trap, tIdx) => (
                        <li key={tIdx}>{trap}</li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>
            ))}
          </div>
        </CollapsibleSection>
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
      <CollapsibleSection
        title={ui.post.quizTitle}
        badge={ui.post.quizMastered(correctCount, data.quiz.length)}
        icon={<HelpCircle className="h-3.5 w-3.5" />}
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
                <div className="text-[12.5px] font-bold text-[var(--ink)]">
                  {qIdx + 1}. {q.question}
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
