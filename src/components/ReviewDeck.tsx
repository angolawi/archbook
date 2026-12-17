import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, RefreshCw, Sparkles, XCircle } from 'lucide-react';
import { localizeReviewQuestion } from '@/i18n/localize';
import { getUiStrings } from '@/i18n/ui';
import { getDueSrsCards, reviewSrsCard, type SrsRating } from '@/lib/storage';
import { useArchbookState } from '@/lib/useArchbookState';

export interface ReviewQuestionItem {
  id: string;
  lessonSlug: string;
  lessonTitle: string;
  question: string;
  options: string[];
  correctIndex: number;
  explanation: string;
}

export default function ReviewDeck({ questions }: { questions: ReviewQuestionItem[] }) {
  const state = useArchbookState();
  const locale = state.preferences.locale;
  const ui = getUiStrings(locale);

  const [selectedOption, setSelectedOption] = useState<number | null>(null);
  const [sessionReviewed, setSessionReviewed] = useState(0);

  const qById = useMemo(
    () => new Map(questions.map((q) => [q.id, localizeReviewQuestion(q, locale)])),
    [questions, locale]
  );
  const dueCards = useMemo(() => getDueSrsCards(state), [state]);
  const allSrsCount = Object.keys(state.srsCards).length;

  const currentCard = dueCards[0];
  const currentQuestion = currentCard ? qById.get(currentCard.questionId) : undefined;

  const handleRate = (rating: SrsRating) => {
    if (!currentCard) return;
    reviewSrsCard(currentCard.questionId, rating);
    setSelectedOption(null);
    setSessionReviewed((c) => c + 1);
  };

  const goodDays = currentCard
    ? currentCard.repetitions === 0
      ? 1
      : currentCard.repetitions === 1
        ? 3
        : Math.max(4, Math.round(currentCard.intervalDays * currentCard.ease))
    : 1;
  const easyDays = currentCard
    ? currentCard.repetitions === 0
      ? 3
      : Math.max(5, Math.round(currentCard.intervalDays * currentCard.ease * 1.25))
    : 3;

  return (
    <div className="mx-auto max-w-[820px] px-3 py-6 sm:px-5 sm:py-8">
      <header className="notebook-sheet p-5">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
              <RefreshCw className="h-3.5 w-3.5" />
              <span>{ui.review.eyebrow}</span>
            </div>
            <h1 className="mt-1 text-[24px] font-bold tracking-tight text-[var(--ink)]">
              {ui.review.headline}
            </h1>
          </div>
          <div className="flex gap-2">
            <div className="notebook-card px-3 py-1.5 text-center">
              <div className="text-[9.5px] font-bold uppercase text-[var(--muted)]">
                {ui.review.dueNow}
              </div>
              <div className="text-[16px] font-bold text-[var(--ink)]">{dueCards.length}</div>
            </div>
            <div className="notebook-card px-3 py-1.5 text-center">
              <div className="text-[9.5px] font-bold uppercase text-[var(--muted)]">
                {ui.review.tracked}
              </div>
              <div className="text-[16px] font-bold text-[var(--ink)]">{allSrsCount}</div>
            </div>
          </div>
        </div>
      </header>

      <div className="mt-4">
        {currentCard && currentQuestion ? (
          <section className="notebook-sheet p-5">
            <div className="flex items-center justify-between text-[11px] text-[var(--muted)]">
              <a
                href={`/lessons/${currentQuestion.lessonSlug}/1`}
                className="font-bold text-[var(--tone-blue-ink)] hover:underline"
              >
                {ui.review.fromLesson} {currentQuestion.lessonTitle}
              </a>
              <span>{ui.review.repMeta(currentCard.repetitions, currentCard.intervalDays)}</span>
            </div>

            <h2 className="mt-3 text-[15px] font-bold leading-snug text-[var(--ink)]">
              {currentQuestion.question}
            </h2>

            <div className="mt-3.5 space-y-2">
              {currentQuestion.options.map((opt, idx) => {
                const answered = selectedOption !== null;
                const isRight = answered && idx === currentQuestion.correctIndex;
                const isWrong = answered && selectedOption === idx && idx !== currentQuestion.correctIndex;

                return (
                  <button
                    key={idx}
                    type="button"
                    disabled={answered}
                    onClick={() => setSelectedOption(idx)}
                    className={[
                      'flex w-full cursor-pointer items-start gap-2.5 rounded-[10px] border px-3.5 py-2.5 text-left text-[12.5px] transition-colors disabled:cursor-default',
                      isRight
                        ? 'border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] font-semibold text-[var(--tone-good-ink)]'
                        : isWrong
                          ? 'border-[var(--tone-bad-border)] bg-[var(--tone-bad-bg)] text-[var(--tone-bad-ink)]'
                          : 'border-[var(--line-strong)] bg-[var(--card-elevated)] text-[var(--ink-2)] hover:border-[var(--ink)]'
                    ].join(' ')}
                  >
                    <span className="mt-0.5 shrink-0">
                      {isRight ? (
                        <CheckCircle2 className="h-4 w-4 text-[var(--tone-good)]" />
                      ) : isWrong ? (
                        <XCircle className="h-4 w-4 text-[var(--tone-bad)]" />
                      ) : (
                        <span className="inline-grid h-4 w-4 place-items-center rounded-full border border-[var(--line-strong)] text-[10px]">
                          {String.fromCharCode(65 + idx)}
                        </span>
                      )}
                    </span>
                    <span>{opt}</span>
                  </button>
                );
              })}
            </div>

            {selectedOption !== null && (
              <div className="mt-4 space-y-3 border-t border-[var(--line)] pt-3.5">
                <div className="notebook-card p-3 text-[12px] leading-relaxed text-[var(--ink-2)]">
                  <strong className="text-[var(--ink)]">{ui.review.explanation} </strong>
                  {currentQuestion.explanation}
                </div>

                <div>
                  <div className="mb-2 text-[10.5px] font-bold uppercase tracking-wider text-[var(--muted)]">
                    {ui.review.recallPrompt}
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      type="button"
                      onClick={() => handleRate('again')}
                      className="cursor-pointer rounded-[9px] border border-[var(--tone-bad-border)] bg-[var(--tone-bad-bg)] px-3 py-2 text-[12px] font-bold text-[var(--tone-bad-ink)]"
                    >
                      {ui.review.again}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate('good')}
                      className="btn-pop cursor-pointer rounded-[9px] px-3 py-2 text-[12px] font-bold"
                    >
                      {ui.review.good(goodDays)}
                    </button>
                    <button
                      type="button"
                      onClick={() => handleRate('easy')}
                      className="cursor-pointer rounded-[9px] border border-[var(--tone-blue-border)] bg-[var(--tone-blue-bg)] px-3 py-2 text-[12px] font-bold text-[var(--tone-blue-ink)]"
                    >
                      {ui.review.easy(easyDays)}
                    </button>
                  </div>
                </div>
              </div>
            )}
          </section>
        ) : (
          <section className="notebook-sheet p-7 text-center">
            <div className="mx-auto grid h-11 w-11 place-items-center rounded-full border border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] text-[var(--tone-good-ink)]">
              <Sparkles className="h-5 w-5" />
            </div>
            <h2 className="mt-3 text-[16px] font-bold text-[var(--ink)]">
              {sessionReviewed > 0 ? ui.review.sessionDone : ui.review.noneDue}
            </h2>
            <p className="mx-auto mt-1.5 max-w-[460px] text-[12.5px] text-[var(--muted)]">
              {allSrsCount > 0 ? ui.review.hasTrackedDesc(allSrsCount) : ui.review.emptyDesc}
            </p>
            <div className="mt-4 flex justify-center gap-2.5">
              <a
                href="/lessons/load-balancing/1"
                className="btn-pop inline-flex h-9 items-center gap-1.5 rounded-[9px] px-4 text-[12px] font-bold"
              >
                <span>{ui.review.openFirstLesson}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
              <a
                href="/"
                className="btn-secondary inline-flex h-9 items-center rounded-[9px] px-3.5 text-[12px] font-semibold"
              >
                {ui.review.backHome}
              </a>
            </div>
          </section>
        )}
      </div>
    </div>
  );
}
