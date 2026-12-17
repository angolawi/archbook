import { useEffect, useMemo, useRef, useState } from 'react';
import { BookOpen, Clock, CornerDownLeft, FileText, Search, X } from 'lucide-react';
import { LESSONS } from '@/data/curriculum';
import { GLOSSARY_TERMS } from '@/data/glossary';
import { localizeGlossary, localizeLessons, localizeModules } from '@/i18n/localize';
import { getUiStrings } from '@/i18n/ui';
import { useArchbookState } from '@/lib/useArchbookState';

interface SearchItem {
  id: string;
  kind: 'recent' | 'lesson' | 'glossary';
  title: string;
  subtitle: string;
  meta: string;
  href: string;
  keywords: string;
  comingSoon?: boolean;
}

export default function SearchDialog() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState('');
  const [selectedIndex, setSelectedIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const state = useArchbookState();
  const locale = state.preferences.locale;
  const ui = getUiStrings(locale);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setOpen((prev) => !prev);
      } else if (e.key === 'Escape') {
        setOpen(false);
      }
    };
    const onOpenCustom = () => setOpen(true);

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('archbook:open-search', onOpenCustom);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('archbook:open-search', onOpenCustom);
    };
  }, []);

  useEffect(() => {
    if (open) {
      setQuery('');
      setSelectedIndex(0);
      setTimeout(() => inputRef.current?.focus(), 20);
    }
  }, [open]);

  const allItems = useMemo<SearchItem[]>(() => {
    const items: SearchItem[] = [];
    const locModules = localizeModules(locale);
    const locLessons = localizeLessons(locale);
    const locGlossary = localizeGlossary(locale);

    const enLessonBySlug = new Map(LESSONS.map((l) => [l.slug, l]));
    const enGlossaryById = new Map(GLOSSARY_TERMS.map((g) => [g.id, g]));

    if (state.lastVisited) {
      const lesson = locLessons.find((l) => l.slug === state.lastVisited?.slug);
      const enLesson = enLessonBySlug.get(state.lastVisited.slug);
      if (lesson && lesson.status === 'published') {
        const mod = locModules.find((m) => m.id === lesson.moduleId);
        items.push({
          id: `recent:${lesson.slug}`,
          kind: 'recent',
          title: lesson.title,
          subtitle: ui.search.continueAt(state.lastVisited.step, lesson.stepCount),
          meta: mod ? `${mod.number} · ${mod.shortTitle}` : ui.search.continueBadge,
          href: `/lessons/${lesson.slug}/${state.lastVisited.step}`,
          keywords: `${lesson.title} ${enLesson?.title ?? ''} ${lesson.tags.join(' ')} recent continue continuar`
        });
      }
    }

    for (const lesson of locLessons) {
      const mod = locModules.find((m) => m.id === lesson.moduleId);
      const enLesson = enLessonBySlug.get(lesson.slug);
      items.push({
        id: `lesson:${lesson.slug}`,
        kind: 'lesson',
        title: lesson.title,
        subtitle: lesson.subtitle,
        meta:
          lesson.status === 'published'
            ? `${mod?.number ?? ''} · ${ui.lesson.stepsTag(lesson.stepCount)}`
            : `${mod?.number ?? ''} · ${ui.search.comingSoon}`,
        href: lesson.status === 'published' ? `/lessons/${lesson.slug}/1` : `/lessons/${lesson.slug}`,
        keywords: `${lesson.title} ${lesson.subtitle} ${enLesson?.title ?? ''} ${enLesson?.subtitle ?? ''} ${lesson.tags.join(' ')} ${mod?.title ?? ''}`,
        comingSoon: lesson.status !== 'published'
      });
    }

    for (const term of locGlossary) {
      const enTerm = enGlossaryById.get(term.id);
      const catLabel = ui.glossaryCategories[term.category] ?? term.category;
      items.push({
        id: `glossary:${term.id}`,
        kind: 'glossary',
        title: term.term,
        subtitle: term.summary,
        meta: `${ui.search.glossaryPrefix} · ${catLabel}`,
        href: `/glossary#${term.id}`,
        keywords: `${term.term} ${term.summary} ${term.details} ${enTerm?.term ?? ''} ${enTerm?.summary ?? ''} ${term.category} ${catLabel}`
      });
    }

    return items;
  }, [state.lastVisited, locale, ui]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) {
      const recent = allItems.filter((i) => i.kind === 'recent');
      const liveLessons = allItems.filter((i) => i.kind === 'lesson' && !i.comingSoon);
      const upcoming = allItems.filter((i) => i.kind === 'lesson' && i.comingSoon).slice(0, 6);
      const glossary = allItems.filter((i) => i.kind === 'glossary').slice(0, 4);
      return [...recent, ...liveLessons, ...upcoming, ...glossary];
    }
    const tokens = q.split(/\s+/);
    return allItems
      .filter((item) => {
        const hay = `${item.title} ${item.subtitle} ${item.keywords}`.toLowerCase();
        return tokens.every((t) => hay.includes(t));
      })
      .slice(0, 20);
  }, [allItems, query]);

  useEffect(() => {
    setSelectedIndex(0);
  }, [query]);

  const navigateTo = (item: SearchItem) => {
    setOpen(false);
    window.location.href = item.href;
  };

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center bg-black/50 px-3 pt-[8vh] backdrop-blur-[2px]"
      role="dialog"
      aria-modal="true"
      aria-label={ui.nav.searchPlaceholder}
      onClick={() => setOpen(false)}
    >
      <div
        className="w-full max-w-[660px] overflow-hidden rounded-[14px] border-[1.5px] border-[var(--ink)] bg-[var(--sheet)] shadow-[3px_4px_0_var(--ink)]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Search input bar */}
        <div className="flex items-center gap-2.5 border-b border-[var(--line)] px-4 py-3">
          <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'ArrowDown') {
                e.preventDefault();
                setSelectedIndex((i) => Math.min(filtered.length - 1, i + 1));
              } else if (e.key === 'ArrowUp') {
                e.preventDefault();
                setSelectedIndex((i) => Math.max(0, i - 1));
              } else if (e.key === 'Enter' && filtered[selectedIndex]) {
                e.preventDefault();
                navigateTo(filtered[selectedIndex]);
              }
            }}
            placeholder={ui.search.placeholder}
            aria-label={ui.search.placeholder}
            className="w-full bg-transparent text-[13px] text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
          />
          <button
            type="button"
            onClick={() => setOpen(false)}
            className="btn-secondary flex h-6 cursor-pointer items-center gap-1 rounded px-1.5 text-[10px] text-[var(--muted)]"
          >
            <span>esc</span>
            <X className="h-3 w-3" />
          </button>
        </div>

        {/* Results */}
        <div className="thin-scroll max-h-[60vh] overflow-y-auto p-2">
          {filtered.length === 0 ? (
            <div className="px-4 py-8 text-center text-[12px] text-[var(--muted)]">
              {ui.search.noResults(query)}
            </div>
          ) : (
            <ul role="listbox" className="space-y-1">
              {filtered.map((item, idx) => {
                const active = idx === selectedIndex;
                return (
                  <li key={item.id}>
                    <button
                      type="button"
                      role="option"
                      aria-selected={active}
                      onMouseEnter={() => setSelectedIndex(idx)}
                      onClick={() => navigateTo(item)}
                      className={[
                        'flex w-full cursor-pointer items-start justify-between gap-3 rounded-[10px] border px-3 py-2.5 text-left transition-colors',
                        active
                          ? 'border-[var(--accent-border)] bg-[var(--accent)]/60 text-[var(--ink)]'
                          : 'border-transparent hover:bg-[var(--card)]'
                      ].join(' ')}
                    >
                      <div className="flex min-w-0 items-start gap-2.5">
                        <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-lg border border-[var(--line-strong)] bg-[var(--card-elevated)]">
                          {item.kind === 'recent' ? (
                            <Clock className="h-3.5 w-3.5 text-[var(--tone-good)]" />
                          ) : item.kind === 'glossary' ? (
                            <BookOpen className="h-3.5 w-3.5 text-[var(--tone-violet)]" />
                          ) : (
                            <FileText className="h-3.5 w-3.5 text-[var(--ink-2)]" />
                          )}
                        </span>
                        <div className="min-w-0">
                          <div className="flex flex-wrap items-center gap-2">
                            <span className="text-[12.5px] font-semibold text-[var(--ink)]">
                              {item.title}
                            </span>
                            {item.kind === 'recent' && (
                              <span className="rounded bg-[var(--tone-good-bg)] px-1.5 py-0.5 text-[9.5px] font-semibold uppercase tracking-wider text-[var(--tone-good-ink)]">
                                {ui.search.continueBadge}
                              </span>
                            )}
                          </div>
                          <p className="mt-0.5 truncate text-[11.5px] text-[var(--muted)]">
                            {item.subtitle}
                          </p>
                        </div>
                      </div>
                      <div className="flex shrink-0 items-center gap-2 pt-0.5 text-[10.5px] text-[var(--muted)]">
                        <span className="hidden sm:inline">{item.meta}</span>
                        {active && <CornerDownLeft className="h-3.5 w-3.5 text-[var(--ink)]" />}
                      </div>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--line)] bg-[var(--card)] px-4 py-2 text-[10.5px] text-[var(--muted)]">
          <span>{ui.search.footerKeys}</span>
          <span>{ui.search.footerCounts(LESSONS.length, GLOSSARY_TERMS.length)}</span>
        </div>
      </div>
    </div>
  );
}
