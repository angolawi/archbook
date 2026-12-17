import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  CheckSquare,
  Lightbulb,
  Sparkles,
  Square
} from 'lucide-react';
import { getUiStrings } from '@/i18n/ui';
import type { Locale } from '@/lib/storage';
import type { LessonStepSpec, StepBadge } from '@/engine/types';
import type { LessonMeta } from '@/data/curriculum';

interface StepGuideProps {
  locale?: Locale;
  step: LessonStepSpec;
  totalSteps: number;
  nextStepLabel?: string;
  nextLesson?: LessonMeta;
  objectives: string[];
  onBack: () => void;
  onNext: () => void;
}

const BADGE_STYLE: Record<StepBadge, string> = {
  PROBLEM: 'border-[var(--tone-bad-border)] bg-[var(--tone-bad-bg)] text-[var(--tone-bad-ink)]',
  SOLUTION: 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)]',
  TECHNIQUE: 'border-[var(--tone-blue-border)] bg-[var(--tone-blue-bg)] text-[var(--tone-blue-ink)]',
  'TRADE-OFF': 'border-[var(--tone-warn-border)] bg-[var(--tone-warn-bg)] text-[var(--tone-warn-ink)]',
  INSIGHT: 'border-[var(--tone-violet-border)] bg-[var(--tone-violet-bg)] text-[var(--tone-violet-ink)]',
  PLAYGROUND: 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)]',
  RECAP: 'border-[var(--tone-violet-border)] bg-[var(--tone-violet-bg)] text-[var(--tone-violet-ink)]'
};

export default function StepGuide({
  locale = 'en',
  step,
  totalSteps,
  nextStepLabel,
  nextLesson,
  objectives,
  onBack,
  onNext
}: StepGuideProps) {
  const ui = getUiStrings(locale);
  const isFirst = step.step <= 1;
  const isLast = step.step >= totalSteps;
  const doneSet = new Set(step.completedObjectives ?? []);

  return (
    <div className="flex flex-col gap-3">
      {/* Main Step Card */}
      <section
        aria-label={`Step ${step.step} of ${totalSteps}: ${step.title}`}
        className="notebook-sheet flex flex-col justify-between p-4"
      >
        <div>
          {/* Eyebrow + Category Pill */}
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-bold tracking-[0.06em] text-[var(--muted)]">
              {ui.lesson.stepCounter(step.step, totalSteps)}
            </span>
            <span
              className={[
                'rounded-full border px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-[0.06em]',
                BADGE_STYLE[step.badge]
              ].join(' ')}
            >
              {ui.badges[step.badge]}
            </span>
          </div>

          {/* Title */}
          <h2 className="mt-2.5 text-[16px] font-bold leading-snug tracking-tight text-[var(--ink)]">
            {step.title}
          </h2>

          {/* Concise Body (at most 3 sentences) */}
          <div className="mt-2.5 space-y-2 text-[12.5px] leading-relaxed text-[var(--ink-2)]">
            {step.summary.map((sentence, idx) => (
              <p key={idx} className="m-0">
                {sentence}
              </p>
            ))}
          </div>

          {/* Semantic Callout */}
          {step.callout && (
            <div
              className={[
                'mt-3.5 flex items-start gap-2.5 rounded-[10px] border p-2.5 text-[11.5px] leading-relaxed',
                step.callout.kind === 'warn'
                  ? 'border-[var(--tone-bad-border)] bg-[var(--tone-bad-bg)] text-[var(--tone-bad-ink)]'
                  : step.callout.kind === 'tip'
                    ? 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)]'
                    : 'border-[var(--tone-violet-border)] bg-[var(--tone-violet-bg)] text-[var(--tone-violet-ink)]'
              ].join(' ')}
            >
              <span className="mt-0.5 grid h-6 w-6 shrink-0 place-items-center rounded-md border border-current/30 bg-[var(--sheet)]/60">
                {step.callout.kind === 'warn' ? (
                  <AlertTriangle className="h-3.5 w-3.5" />
                ) : step.callout.kind === 'tip' ? (
                  <Lightbulb className="h-3.5 w-3.5" />
                ) : (
                  <Sparkles className="h-3.5 w-3.5" />
                )}
              </span>
              <div className="min-w-0">
                <div className="text-[10px] font-bold uppercase tracking-[0.07em] opacity-85">
                  {step.callout.label}
                </div>
                <p className="m-0 mt-0.5 text-[var(--ink)]">{step.callout.text}</p>
              </div>
            </div>
          )}

          {/* Compact What Changed Diff List */}
          {step.changes && step.changes.length > 0 && (
            <div className="mt-3.5 border-t border-[var(--line-soft)] pt-2.5">
              <div className="text-[10px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
                {ui.lesson.whatChanged}
              </div>
              <ul className="mt-1.5 space-y-1 text-[11.5px] text-[var(--ink-2)]">
                {step.changes.map((ch, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <span
                      className={[
                        'mt-0.5 inline-grid h-4 w-4 shrink-0 place-items-center rounded text-[10.5px] font-bold',
                        ch.op === '+'
                          ? 'bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)]'
                          : ch.op === '-'
                            ? 'bg-[var(--tone-bad-bg)] text-[var(--tone-bad-ink)]'
                            : 'bg-[var(--tone-warn-bg)] text-[var(--tone-warn-ink)]'
                      ].join(' ')}
                    >
                      {ch.op}
                    </span>
                    <span>{ch.text}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Back / Next Step Controls (Desktop inline; Mobile uses fixed bottom bar) */}
        <div className="mt-4 hidden items-center gap-2 border-t border-[var(--line-soft)] pt-3 lg:flex">
          <button
            type="button"
            onClick={onBack}
            disabled={isFirst}
            className="btn-secondary flex h-9 cursor-pointer items-center gap-1.5 rounded-[9px] px-3 text-[12px] font-semibold"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            <span>{ui.lesson.back}</span>
          </button>

          {!isLast ? (
            <button
              type="button"
              onClick={onNext}
              className="btn-pop flex h-9 flex-1 cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3.5 text-[12px] font-bold"
            >
              <span className="truncate">
                {nextStepLabel ? ui.lesson.nextWithLabel(nextStepLabel) : ui.lesson.next}
              </span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </button>
          ) : nextLesson ? (
            <a
              href={
                nextLesson.status === 'published'
                  ? `/lessons/${nextLesson.slug}/1`
                  : `/lessons/${nextLesson.slug}`
              }
              className="btn-pop flex h-9 min-w-0 flex-1 items-center justify-between gap-2 rounded-[9px] px-3 text-[12px] font-bold"
            >
              <span className="truncate">{ui.lesson.nextLesson(nextLesson.title)}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </a>
          ) : (
            <a
              href="/"
              className="btn-pop flex h-9 flex-1 items-center justify-between gap-2 rounded-[9px] px-3.5 text-[12px] font-bold"
            >
              <span>{ui.lesson.backToPath}</span>
              <ArrowRight className="h-3.5 w-3.5 shrink-0" />
            </a>
          )}
        </div>
        <div className="mt-1.5 hidden text-center text-[10px] text-[var(--muted)] lg:block">
          {ui.lesson.keyboardHint}
        </div>
      </section>

      {/* Auto-checking Learning Objectives Card (hidden on tiny mobile above fold to keep diagram close, shown cleanly on desktop) */}
      {objectives.length > 0 && (
        <section
          aria-label={ui.lesson.youllLearn}
          className="notebook-sheet hidden p-3.5 lg:block"
        >
          <div className="text-[10.5px] font-bold uppercase tracking-[0.08em] text-[var(--muted)]">
            {ui.lesson.youllLearn}
          </div>
          <ul className="mt-2 space-y-1.5 text-[11.5px] text-[var(--ink-2)]">
            {objectives.map((obj, idx) => {
              const checked = doneSet.has(idx);
              return (
                <li key={idx} className="flex items-start gap-2">
                  {checked ? (
                    <CheckSquare className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--tone-good)]" />
                  ) : (
                    <Square className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--muted)] opacity-60" />
                  )}
                  <span className={checked ? 'text-[var(--ink)]' : 'text-[var(--muted)]'}>
                    {obj}
                  </span>
                </li>
              );
            })}
          </ul>
        </section>
      )}
    </div>
  );
}
