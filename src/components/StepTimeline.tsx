import { getUiStrings } from '@/i18n/ui';
import type { Locale } from '@/lib/storage';
import type { LessonStepSpec } from '@/engine/types';

interface StepTimelineProps {
  locale?: Locale;
  steps: LessonStepSpec[];
  currentStep: number;
  visitedSteps: number[];
  onSelectStep: (stepNumber: number) => void;
}

export default function StepTimeline({
  locale = 'en',
  steps,
  currentStep,
  visitedSteps,
  onSelectStep
}: StepTimelineProps) {
  const ui = getUiStrings(locale);
  const visitedSet = new Set(visitedSteps);
  const activeStepObj = steps.find((s) => s.step === currentStep);
  const progressPct = steps.length > 1 ? ((currentStep - 1) / (steps.length - 1)) * 100 : 100;

  return (
    <nav
      aria-label="Lesson step timeline"
      className="notebook-card px-3 py-2.5"
    >
      <div className="flex items-center justify-between text-[10.5px]">
        <span className="font-bold uppercase tracking-[0.08em] text-[var(--ink)]">
          {ui.lesson.inThisLesson}
        </span>
        <span className="text-[var(--muted)]">
          {ui.lesson.stepOf(currentStep, steps.length)}
        </span>
      </div>

      <div className="relative mt-2.5">
        {/* Background rail */}
        <div
          aria-hidden="true"
          className="absolute top-[13px] right-3 left-3 h-[2px] bg-[var(--line)]"
        />
        {/* Active progress rail */}
        <div
          aria-hidden="true"
          className="absolute top-[13px] left-3 h-[2px] bg-[var(--tone-good)] transition-all duration-300"
          style={{ width: `calc((100% - 24px) * ${progressPct / 100})` }}
        />

        <ol className="relative z-10 flex items-start justify-between gap-1">
          {steps.map((s) => {
            const isCurrent = s.step === currentStep;
            const isDone = s.step < currentStep || visitedSet.has(s.step);

            return (
              <li key={s.step} className="flex min-w-0 flex-1 flex-col items-center">
                <button
                  type="button"
                  onClick={() => onSelectStep(s.step)}
                  aria-current={isCurrent ? 'step' : undefined}
                  aria-label={`Step ${s.step}: ${s.title}`}
                  title={`Step ${s.step}: ${s.title}`}
                  className={[
                    'grid h-[26px] w-[26px] cursor-pointer place-items-center rounded-full border text-[11px] font-bold transition-all',
                    isCurrent
                      ? 'btn-pop scale-105'
                      : isDone
                        ? 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)] hover:border-[var(--ink)]'
                        : 'border-[var(--line-strong)] bg-[var(--sheet)] text-[var(--muted)] hover:border-[var(--ink)] hover:text-[var(--ink)]'
                  ].join(' ')}
                >
                  {s.step}
                </button>
                <span
                  className={[
                    'mt-1 hidden w-full px-0.5 text-center text-[9.5px] leading-[1.18] sm:block',
                    isCurrent ? 'font-bold text-[var(--ink)]' : 'text-[var(--muted)]'
                  ].join(' ')}
                >
                  {s.shortLabel}
                </span>
              </li>
            );
          })}
        </ol>
      </div>

      {/* Compact active step label on narrow mobile screens */}
      {activeStepObj && (
        <div className="mt-1.5 text-center text-[11px] font-bold text-[var(--ink)] sm:hidden">
          {activeStepObj.shortLabel}
        </div>
      )}
    </nav>
  );
}
