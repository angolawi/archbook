import { useMemo, useRef, useState } from 'react';
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Clock,
  Download,
  Folder,
  PlayCircle,
  RefreshCw,
  Upload
} from 'lucide-react';
import { localizeLessons, localizeModules } from '@/i18n/localize';
import { getUiStrings } from '@/i18n/ui';
import {
  exportStateJson,
  getDueSrsCards,
  importStateJson
} from '@/lib/storage';
import { useArchbookState } from '@/lib/useArchbookState';

export default function HomeDashboard() {
  const state = useArchbookState();
  const locale = state.preferences.locale;
  const ui = getUiStrings(locale);

  const modules = useMemo(() => localizeModules(locale), [locale]);
  const lessons = useMemo(() => localizeLessons(locale), [locale]);

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [transferMsg, setTransferMsg] = useState<{ ok: boolean; text: string } | null>(null);

  const completedSet = new Set(state.completedLessons);
  const dueCards = getDueSrsCards(state);
  const publishedLessons = lessons.filter((l) => l.status === 'published');
  const lastLesson = state.lastVisited
    ? lessons.find((l) => l.slug === state.lastVisited?.slug)
    : undefined;
  const continueHref =
    lastLesson && lastLesson.status === 'published' && state.lastVisited
      ? `/lessons/${lastLesson.slug}/${state.lastVisited.step}`
      : '/lessons/load-balancing/1';

  const handleExport = () => {
    const json = exportStateJson(state);
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    const date = new Date().toISOString().slice(0, 10);
    a.href = url;
    a.download = `archbook-backup-${date}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setTransferMsg({ ok: true, text: ui.home.exportedMsg(date) });
  };

  const handleImportFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = importStateJson(text, 'merge');
      if (res.ok) {
        setTransferMsg({ ok: true, text: ui.home.importedMsg });
      } else {
        setTransferMsg({ ok: false, text: res.error });
      }
    } catch {
      setTransferMsg({ ok: false, text: ui.home.readErrMsg });
    } finally {
      e.target.value = '';
    }
  };

  return (
    <div className="mx-auto max-w-[1160px] px-3 py-6 sm:px-5 sm:py-8">
      {/* Hero + Continue Where You Left Off */}
      <section className="notebook-sheet p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-[640px]">
            <div className="inline-flex items-center gap-2 rounded-full border border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-[0.07em] text-[var(--tone-good-ink)]">
              <span>{ui.home.eyebrow}</span>
            </div>
            <h1 className="mt-3 text-[26px] font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-[32px]">
              {ui.home.headline}
            </h1>
            <p className="mt-2.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
              {ui.home.subhead}
            </p>

            <div className="mt-4 flex flex-wrap items-center gap-2.5">
              <a
                href={continueHref}
                className="btn-pop inline-flex h-10 items-center gap-2 rounded-[10px] px-4 text-[12.5px] font-bold"
              >
                <PlayCircle className="h-4 w-4" />
                <span>
                  {lastLesson && lastLesson.status === 'published' && state.lastVisited
                    ? ui.home.continueBtn(lastLesson.title, state.lastVisited.step)
                    : ui.home.startBtn}
                </span>
                <ArrowRight className="h-4 w-4" />
              </a>

              <a
                href="/glossary"
                className="btn-secondary inline-flex h-10 items-center gap-2 rounded-[10px] px-3.5 text-[12px] font-semibold"
              >
                <BookOpen className="h-4 w-4" />
                <span>{ui.nav.glossary}</span>
              </a>

              <a
                href="/review"
                className="btn-secondary inline-flex h-10 items-center gap-2 rounded-[10px] px-3.5 text-[12px] font-semibold"
              >
                <RefreshCw className="h-4 w-4" />
                <span>{ui.nav.review}</span>
                {dueCards.length > 0 && (
                  <span className="rounded-full bg-[var(--tone-bad-bg)] px-1.5 py-0.5 text-[10px] font-bold text-[var(--tone-bad-ink)]">
                    {ui.home.dueBadge(dueCards.length)}
                  </span>
                )}
              </a>
            </div>
          </div>

          {/* Right compact stats & JSON backup card */}
          <div className="notebook-card flex shrink-0 flex-col gap-3 p-4 lg:w-[300px]">
            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] p-2.5">
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  {ui.home.completedLabel}
                </div>
                <div className="mt-0.5 text-[18px] font-bold text-[var(--ink)]">
                  {state.completedLessons.length}
                  <span className="text-[12px] font-normal text-[var(--muted)]">
                    {ui.home.liveCount(publishedLessons.length)}
                  </span>
                </div>
              </div>
              <div className="rounded-lg border border-[var(--line)] bg-[var(--sheet)] p-2.5">
                <div className="text-[9.5px] font-bold uppercase tracking-wider text-[var(--muted)]">
                  {ui.home.reviewDueLabel}
                </div>
                <div className="mt-0.5 text-[18px] font-bold text-[var(--ink)]">
                  {dueCards.length}
                  <span className="text-[12px] font-normal text-[var(--muted)]">
                    {ui.home.cardsUnit}
                  </span>
                </div>
              </div>
            </div>

            <div className="border-t border-[var(--line)] pt-2.5">
              <div className="text-[10px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {ui.home.backupTitle}
              </div>
              <div className="mt-2 flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleExport}
                  className="btn-secondary flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{ui.home.exportBtn}</span>
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="btn-secondary flex flex-1 cursor-pointer items-center justify-center gap-1.5 rounded-lg px-2.5 py-1.5 text-[11px] font-semibold"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{ui.home.importBtn}</span>
                </button>
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="application/json"
                  onChange={handleImportFile}
                  className="hidden"
                />
              </div>
              {transferMsg && (
                <p
                  className={[
                    'mt-2 mb-0 text-[11px]',
                    transferMsg.ok ? 'text-[var(--tone-good-ink)]' : 'text-[var(--tone-bad-ink)]'
                  ].join(' ')}
                >
                  {transferMsg.text}
                </p>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Learning Path Modules */}
      <section aria-label={ui.home.pathHeading(modules.length, lessons.length)} className="mt-7">
        <div className="mb-3.5 flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="text-[15px] font-bold tracking-tight text-[var(--ink)]">
            {ui.home.pathHeading(modules.length, lessons.length)}
          </h2>
          <span className="text-[11.5px] text-[var(--muted)]">
            {ui.home.pathSummary(publishedLessons.length)}
          </span>
        </div>

        <div className="grid gap-4 md:grid-cols-2">
          {modules.map((mod) => {
            const modLessons = lessons
              .filter((l) => l.moduleId === mod.id)
              .sort((a, b) => a.order - b.order);
            const doneCount = modLessons.filter((l) => completedSet.has(l.slug)).length;

            return (
              <article key={mod.id} className="notebook-sheet flex flex-col p-4">
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <Folder
                      className="h-4 w-4 shrink-0"
                      style={{ color: mod.color, fill: mod.color, fillOpacity: 0.22 }}
                    />
                    <h3 className="m-0 text-[14px] font-bold text-[var(--ink)]">
                      {mod.number}. {mod.title}
                    </h3>
                  </div>
                  <span className="shrink-0 rounded-full border border-[var(--line-strong)] bg-[var(--card)] px-2 py-0.5 text-[10.5px] font-semibold text-[var(--muted)]">
                    {doneCount} / {modLessons.length}
                  </span>
                </div>
                <p className="mt-1.5 mb-3 text-[11.5px] text-[var(--muted)]">{mod.description}</p>

                <ul className="space-y-1.5">
                  {modLessons.map((lesson) => {
                    const isPublished = lesson.status === 'published';
                    const isDone = completedSet.has(lesson.slug);
                    const visited = state.completedSteps[lesson.slug]?.length ?? 0;
                    const href = isPublished
                      ? `/lessons/${lesson.slug}/1`
                      : `/lessons/${lesson.slug}`;

                    return (
                      <li key={lesson.slug}>
                        <a
                          href={href}
                          className={[
                            'flex items-center justify-between gap-2 rounded-[9px] border px-3 py-2 text-[12px] transition-all',
                            isPublished
                              ? 'border-[var(--line-strong)] bg-[var(--card-elevated)] font-semibold text-[var(--ink)] hover:border-[var(--ink)] hover:bg-[var(--accent)]/40'
                              : 'border-[var(--line-soft)] bg-[var(--card)]/55 text-[var(--muted)] hover:border-[var(--line-strong)]'
                          ].join(' ')}
                        >
                          <span className="flex min-w-0 items-center gap-2">
                            {isDone ? (
                              <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--tone-good)]" />
                            ) : isPublished ? (
                              <PlayCircle className="h-3.5 w-3.5 shrink-0 text-[var(--tone-good)]" />
                            ) : (
                              <Clock className="h-3.5 w-3.5 shrink-0 opacity-65" />
                            )}
                            <span className="truncate">{lesson.title}</span>
                          </span>

                          {isPublished ? (
                            <span className="shrink-0 rounded-full border border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] px-2 py-0.5 text-[10px] font-bold text-[var(--tone-good-ink)]">
                              {visited > 0
                                ? ui.home.stepsVisited(visited, lesson.stepCount)
                                : ui.home.stepsCount(lesson.stepCount)}
                            </span>
                          ) : (
                            <span className="shrink-0 rounded border border-[var(--line)] px-1.5 py-0.5 text-[9.5px] uppercase tracking-wider text-[var(--muted)]">
                              {ui.home.comingSoon}
                            </span>
                          )}
                        </a>
                      </li>
                    );
                  })}
                </ul>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
