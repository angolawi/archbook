import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, CheckSquare, Clock } from 'lucide-react';
import SidebarTree from '@/components/SidebarTree';
import { getAdjacentLessons, type LessonMeta } from '@/data/curriculum';
import { localizeLesson, localizeModules } from '@/i18n/localize';
import { getUiStrings } from '@/i18n/ui';
import { useArchbookState } from '@/lib/useArchbookState';

export default function ComingSoonWorkbench({ lesson: rawLesson }: { lesson: LessonMeta }) {
  const [drawerOpen, setDrawerOpen] = useState(false);
  const state = useArchbookState();
  const locale = state.preferences.locale;
  const ui = getUiStrings(locale);

  const lesson = useMemo(() => localizeLesson(rawLesson, locale), [rawLesson, locale]);
  const mod = useMemo(
    () => localizeModules(locale).find((m) => m.id === rawLesson.moduleId),
    [locale, rawLesson.moduleId]
  );
  const { prev, next } = useMemo(() => {
    const adj = getAdjacentLessons(rawLesson.slug);
    return {
      prev: adj.prev ? localizeLesson(adj.prev, locale) : undefined,
      next: adj.next ? localizeLesson(adj.next, locale) : undefined
    };
  }, [rawLesson.slug, locale]);

  useEffect(() => {
    const onToggle = () => setDrawerOpen((o) => !o);
    window.addEventListener('archbook:toggle-drawer', onToggle);
    return () => window.removeEventListener('archbook:toggle-drawer', onToggle);
  }, []);

  return (
    <div className="flex min-h-0 flex-1">
      <SidebarTree
        currentSlug={lesson.slug}
        mobileOpen={drawerOpen}
        onCloseMobile={() => setDrawerOpen(false)}
      />

      <div className="thin-scroll min-w-0 flex-1 overflow-y-auto px-4 py-8">
        <div className="mx-auto max-w-[740px]">
          <section className="notebook-sheet p-6 sm:p-8">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-[11px] font-semibold text-[var(--muted)]">
                {mod ? `${mod.number}. ${mod.title}` : ui.sidebar.title} / {ui.lesson.lessonOf(lesson.order)}
              </span>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-[var(--tone-warn-border)] bg-[var(--tone-warn-bg)] px-2.5 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-[var(--tone-warn-ink)]">
                <Clock className="h-3 w-3" />
                {ui.lesson.comingSoonBadge}
              </span>
            </div>

            <h1 className="mt-2.5 text-[26px] font-bold tracking-tight text-[var(--ink)]">
              {lesson.title}
            </h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-[var(--ink-2)]">
              {lesson.subtitle}
            </p>

            <div className="notebook-card mt-5 p-4">
              <div className="text-[10.5px] font-bold uppercase tracking-wider text-[var(--muted)]">
                {ui.lesson.plannedSyllabus(lesson.stepCount, ui.difficulties[lesson.difficulty])}
              </div>
              <ul className="mt-2.5 space-y-2 text-[12.5px] text-[var(--ink-2)]">
                {lesson.objectives.map((obj, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <CheckSquare className="mt-0.5 h-4 w-4 shrink-0 text-[var(--muted)]" />
                    <span>{obj}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="mt-6 flex flex-wrap items-center gap-2.5">
              <a
                href="/lessons/load-balancing/1"
                className="btn-pop inline-flex h-10 items-center gap-2 rounded-[10px] px-4 text-[12.5px] font-bold"
              >
                <span>{ui.lesson.studyLiveCta}</span>
                <ArrowRight className="h-4 w-4" />
              </a>
              <a
                href="/"
                className="btn-secondary inline-flex h-10 items-center gap-1.5 rounded-[10px] px-3.5 text-[12px] font-semibold"
              >
                <ArrowLeft className="h-4 w-4" />
                <span>{ui.lesson.allModules}</span>
              </a>
            </div>
          </section>

          <nav className="mt-5 flex flex-wrap items-center justify-between gap-2 text-[12px]">
            {prev ? (
              <a
                href={prev.status === 'published' ? `/lessons/${prev.slug}/1` : `/lessons/${prev.slug}`}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                <span>{prev.title}</span>
              </a>
            ) : (
              <span />
            )}
            {next && (
              <a
                href={next.status === 'published' ? `/lessons/${next.slug}/1` : `/lessons/${next.slug}`}
                className="btn-secondary inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 font-semibold"
              >
                <span>{next.title}</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </a>
            )}
          </nav>
        </div>
      </div>
    </div>
  );
}
