import { useMemo, useState } from 'react';
import { ArrowRight, BookOpen, Search } from 'lucide-react';
import { GLOSSARY_TERMS, type GlossaryTerm } from '@/data/glossary';
import { localizeGlossary, localizeLessons } from '@/i18n/localize';
import { getUiStrings } from '@/i18n/ui';
import { useArchbookState } from '@/lib/useArchbookState';

const CATEGORIES: Array<'All' | GlossaryTerm['category']> = [
  'All',
  'Foundations & Traffic',
  'Code Design',
  'Data & Storage',
  'Databases & Analytics',
  'Distributed Systems',
  'Messaging & Events',
  'Resilience',
  'Security',
  'DevOps, DevSecOps & MLOps',
  'Networking & Protocols'
];

export default function GlossaryView() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | GlossaryTerm['category']>('All');
  const state = useArchbookState();
  const locale = state.preferences.locale;
  const ui = getUiStrings(locale);

  const terms = useMemo(() => localizeGlossary(locale), [locale]);
  const lessonsBySlug = useMemo(
    () => new Map(localizeLessons(locale).map((l) => [l.slug, l])),
    [locale]
  );
  const enById = useMemo(() => new Map(GLOSSARY_TERMS.map((g) => [g.id, g])), []);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return [...terms]
      .sort((a, b) => a.term.localeCompare(b.term))
      .filter((item) => {
        if (category !== 'All' && item.category !== category) return false;
        if (!q) return true;
        const en = enById.get(item.id);
        const catLabel = ui.glossaryCategories[item.category] ?? item.category;
        return `${item.term} ${item.summary} ${item.details} ${en?.term ?? ''} ${en?.summary ?? ''} ${item.category} ${catLabel}`
          .toLowerCase()
          .includes(q);
      });
  }, [query, category, terms, enById, ui]);

  return (
    <div className="mx-auto max-w-[1040px] px-3 py-6 sm:px-5 sm:py-8">
      <header className="notebook-sheet p-5">
        <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-wider text-[var(--muted)]">
          <BookOpen className="h-3.5 w-3.5" />
          <span>{ui.glossary.eyebrow}</span>
        </div>
        <h1 className="mt-1 text-[24px] font-bold tracking-tight text-[var(--ink)]">
          {ui.glossary.headline}
        </h1>
        <p className="mt-1 mb-4 text-[12.5px] text-[var(--muted)]">
          {ui.glossary.subtitle}
        </p>

        {/* Search + Category Pills */}
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-2 rounded-[10px] border border-[var(--line-strong)] bg-[var(--card-elevated)] px-3 py-2">
            <Search className="h-4 w-4 shrink-0 text-[var(--muted)]" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={ui.glossary.filterPlaceholder}
              aria-label={ui.glossary.filterPlaceholder}
              className="w-full bg-transparent text-[12.5px] text-[var(--ink)] outline-none placeholder:text-[var(--muted)]"
            />
          </div>

          <div className="flex flex-wrap gap-1.5" role="group" aria-label={ui.glossary.eyebrow}>
            {CATEGORIES.map((cat) => {
              const active = category === cat;
              const label =
                cat === 'All' ? ui.glossary.allCategory : (ui.glossaryCategories[cat] ?? cat);
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setCategory(cat)}
                  className={[
                    'cursor-pointer rounded-full border px-2.5 py-1 text-[11px] font-semibold transition-colors',
                    active
                      ? 'btn-pop'
                      : 'border-[var(--line-strong)] bg-[var(--card)] text-[var(--ink-2)] hover:border-[var(--ink)]'
                  ].join(' ')}
                >
                  {label}
                </button>
              );
            })}
          </div>
        </div>
      </header>

      <div className="mt-4 grid gap-3 sm:grid-cols-2">
        {filtered.length === 0 ? (
          <div className="notebook-sheet col-span-full p-8 text-center text-[12.5px] text-[var(--muted)]">
            {ui.glossary.noMatch(query)}
          </div>
        ) : (
          filtered.map((item) => {
            const lesson = item.lessonSlug ? lessonsBySlug.get(item.lessonSlug) : undefined;
            const href = lesson
              ? lesson.status === 'published'
                ? `/lessons/${lesson.slug}/1`
                : `/lessons/${lesson.slug}`
              : undefined;

            return (
              <article
                key={item.id}
                id={item.id}
                className="notebook-sheet flex flex-col justify-between p-4 scroll-mt-20"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="m-0 text-[14.5px] font-bold text-[var(--ink)]">{item.term}</h2>
                    <span className="shrink-0 rounded-full border border-[var(--line-strong)] bg-[var(--card)] px-2 py-0.5 text-[9.5px] font-semibold text-[var(--muted)]">
                      {ui.glossaryCategories[item.category] ?? item.category}
                    </span>
                  </div>
                  <p className="mt-1.5 text-[12px] font-semibold text-[var(--ink-2)]">
                    {item.summary}
                  </p>
                  <p className="mt-1.5 mb-0 text-[11.5px] leading-relaxed text-[var(--muted)]">
                    {item.details}
                  </p>
                </div>

                {lesson && href && (
                  <div className="mt-3 border-t border-[var(--line-soft)] pt-2.5">
                    <a
                      href={href}
                      className="inline-flex items-center gap-1.5 text-[11.5px] font-bold text-[var(--tone-blue-ink)] hover:underline"
                    >
                      <span>
                        {ui.glossary.lessonPrefix} {lesson.title}
                        {lesson.status !== 'published' ? ui.glossary.comingSoonSuffix : ''}
                      </span>
                      <ArrowRight className="h-3.5 w-3.5" />
                    </a>
                  </div>
                )}
              </article>
            );
          })
        )}
      </div>
    </div>
  );
}
