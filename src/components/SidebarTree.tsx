import { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  ChevronDown,
  ChevronRight,
  Clock,
  FileText,
  Folder,
  FolderOpen,
  X
} from 'lucide-react';
import { LESSONS, MODULES } from '@/data/curriculum';
import { localizeLessons, localizeModules } from '@/i18n/localize';
import { getUiStrings } from '@/i18n/ui';
import { useArchbookState } from '@/lib/useArchbookState';
import LanguageToggle from '@/components/LanguageToggle';

interface SidebarTreeProps {
  currentSlug?: string;
  mobileOpen?: boolean;
  onCloseMobile?: () => void;
}

export default function SidebarTree({
  currentSlug,
  mobileOpen = false,
  onCloseMobile
}: SidebarTreeProps) {
  const state = useArchbookState();
  const locale = state.preferences.locale;
  const ui = getUiStrings(locale);

  const modules = useMemo(() => localizeModules(locale), [locale]);
  const lessons = useMemo(() => localizeLessons(locale), [locale]);
  const activeLesson = LESSONS.find((l) => l.slug === currentSlug);

  const [openModules, setOpenModules] = useState<Record<string, boolean>>(() => {
    const initial: Record<string, boolean> = {};
    for (const mod of MODULES) {
      initial[mod.id] = activeLesson ? mod.id === activeLesson.moduleId : mod.id === 'foundations';
    }
    return initial;
  });

  useEffect(() => {
    if (activeLesson) {
      setOpenModules((prev) => ({ ...prev, [activeLesson.moduleId]: true }));
    }
  }, [activeLesson?.moduleId]);

  useEffect(() => {
    if (!mobileOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseMobile?.();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [mobileOpen, onCloseMobile]);

  const toggleModule = (id: string) => {
    setOpenModules((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const completedSet = new Set(state.completedLessons);
  const publishedCount = lessons.filter((l) => l.status === 'published').length;
  const completedCount = state.completedLessons.length;

  const treeContent = (
    <div className="flex h-full flex-col">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-[var(--line)] px-3.5 py-2.5">
        <div className="flex items-center gap-2 text-[12px] font-bold tracking-tight text-[var(--ink)]">
          <FolderOpen className="h-3.5 w-3.5" />
          <span>{ui.sidebar.title}</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="text-[11px] text-[var(--muted)]">
            {ui.sidebar.lessonsCount(lessons.length)}
          </span>
          {onCloseMobile && (
            <button
              type="button"
              onClick={onCloseMobile}
              aria-label={ui.nav.closeMenu}
              className="btn-secondary grid h-7 w-7 cursor-pointer place-items-center rounded-md lg:hidden"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Mobile quick nav links inside drawer */}
      {onCloseMobile && (
        <div className="space-y-2 border-b border-[var(--line)] p-2.5 lg:hidden">
          <div className="grid grid-cols-2 gap-1.5">
            <a
              href="/"
              onClick={onCloseMobile}
              className="btn-secondary rounded-lg px-2.5 py-1.5 text-center text-[11.5px] font-medium"
            >
              {ui.nav.home}
            </a>
            <a
              href="/lessons/load-balancing/1"
              onClick={onCloseMobile}
              className="btn-pop rounded-lg px-2.5 py-1.5 text-center text-[11.5px] font-semibold"
            >
              {ui.nav.learn}
            </a>
            <a
              href="/glossary"
              onClick={onCloseMobile}
              className="btn-secondary rounded-lg px-2.5 py-1.5 text-center text-[11.5px] font-medium"
            >
              {ui.nav.glossary}
            </a>
            <a
              href="/review"
              onClick={onCloseMobile}
              className="btn-secondary rounded-lg px-2.5 py-1.5 text-center text-[11.5px] font-medium"
            >
              {ui.nav.review}
            </a>
          </div>
          <div className="flex items-center justify-between rounded-lg border border-[var(--line)] bg-[var(--card)] px-2.5 py-1.5">
            <span className="text-[11px] font-semibold text-[var(--muted)]">
              {locale === 'en' ? 'Language' : 'Idioma'}
            </span>
            <LanguageToggle compact />
          </div>
        </div>
      )}

      {/* Module list */}
      <nav
        aria-label={ui.sidebar.title}
        className="thin-scroll flex-1 overflow-y-auto px-2 py-2.5"
      >
        <ul className="space-y-1">
          {modules.map((mod) => {
            const modLessons = lessons
              .filter((l) => l.moduleId === mod.id)
              .sort((a, b) => a.order - b.order);
            const isOpen = !!openModules[mod.id];
            const modDone = modLessons.filter((l) => completedSet.has(l.slug)).length;

            return (
              <li key={mod.id}>
                <button
                  type="button"
                  onClick={() => toggleModule(mod.id)}
                  aria-expanded={isOpen}
                  className="flex w-full cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-left text-[12px] font-semibold text-[var(--ink)] transition-colors hover:bg-[var(--card)]"
                >
                  <span className="flex min-w-0 items-center gap-1.5">
                    {isOpen ? (
                      <ChevronDown className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                    ) : (
                      <ChevronRight className="h-3.5 w-3.5 shrink-0 text-[var(--muted)]" />
                    )}
                    <Folder
                      className="h-3.5 w-3.5 shrink-0"
                      style={{ color: mod.color, fill: mod.color, fillOpacity: 0.2 }}
                    />
                    <span className="truncate">
                      {mod.number}. {mod.shortTitle}
                    </span>
                  </span>
                  <span className="ml-2 shrink-0 text-[10.5px] font-normal text-[var(--muted)]">
                    {modDone}/{modLessons.length}
                  </span>
                </button>

                {isOpen && (
                  <ul className="mt-0.5 ml-3.5 space-y-0.5 border-l border-[var(--line)] pl-2">
                    {modLessons.map((lesson) => {
                      const isCurrent = lesson.slug === currentSlug;
                      const isDone = completedSet.has(lesson.slug);
                      const isPublished = lesson.status === 'published';
                      const href = isPublished
                        ? `/lessons/${lesson.slug}/1`
                        : `/lessons/${lesson.slug}`;

                      return (
                        <li key={lesson.slug}>
                          <a
                            href={href}
                            onClick={onCloseMobile}
                            aria-current={isCurrent ? 'page' : undefined}
                            className={[
                              'group flex items-center justify-between gap-1.5 rounded-lg px-2 py-1.5 text-[11.5px] transition-all',
                              isCurrent
                                ? 'btn-pop font-semibold'
                                : isPublished
                                  ? 'text-[var(--ink-2)] hover:bg-[var(--card)] hover:text-[var(--ink)]'
                                  : 'text-[var(--muted)] hover:bg-[var(--card)]/70'
                            ].join(' ')}
                          >
                            <span className="flex min-w-0 items-center gap-1.5">
                              {isDone ? (
                                <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-[var(--tone-good)]" />
                              ) : isPublished ? (
                                <FileText className="h-3.5 w-3.5 shrink-0 opacity-75" />
                              ) : (
                                <Clock className="h-3.5 w-3.5 shrink-0 opacity-60" />
                              )}
                              <span className="truncate">{lesson.title}</span>
                            </span>
                            {!isPublished && !isCurrent && (
                              <span className="shrink-0 rounded border border-[var(--line)] px-1 py-0.5 text-[9px] uppercase tracking-wider text-[var(--muted)]">
                                {ui.sidebar.soon}
                              </span>
                            )}
                          </a>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </li>
            );
          })}
        </ul>
      </nav>

      {/* Progress Footer */}
      <div className="border-t border-[var(--line)] p-2.5">
        <a
          href="/"
          onClick={onCloseMobile}
          className="notebook-card flex items-center justify-between px-3 py-2 text-[11px] transition-colors hover:border-[var(--ink)]"
        >
          <span className="font-semibold uppercase tracking-wider text-[var(--muted)]">
            {ui.sidebar.progress}
          </span>
          <span className="font-bold text-[var(--ink)]">
            {ui.sidebar.liveSuffix(completedCount, publishedCount)}
          </span>
        </a>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop rail */}
      <aside className="hidden h-full w-[248px] shrink-0 border-r border-[var(--line)] bg-[var(--paper)] lg:block">
        {treeContent}
      </aside>

      {/* Mobile slide-over drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label={ui.sidebar.title}
        >
          <div
            className="fixed inset-0 bg-black/45 backdrop-blur-[1px]"
            onClick={onCloseMobile}
          />
          <aside className="fixed inset-y-0 left-0 z-10 w-[min(320px,88vw)] border-r-[1.5px] border-[var(--ink)] bg-[var(--paper)] shadow-2xl">
            {treeContent}
          </aside>
        </div>
      )}
    </>
  );
}
