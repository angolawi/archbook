import { useMemo } from 'react';
import { localizeGlossary } from '@/i18n/localize';
import type { Locale } from '@/lib/storage';

interface GlossaryTextProps {
  text: string;
  locale?: Locale;
}

interface AliasEntry {
  alias: string;
  id: string;
  term: string;
  summary: string;
}

function escapeRegExp(str: string): string {
  return str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function GlossaryText({ text, locale = 'pt-BR' }: GlossaryTextProps) {
  const { regex, byAlias } = useMemo(() => {
    const entries = localizeGlossary(locale);
    const map = new Map<string, AliasEntry>();
    for (const entry of entries) {
      if (!entry.aliases || entry.aliases.length === 0) continue;
      for (const alias of entry.aliases) {
        if (!map.has(alias)) {
          map.set(alias, {
            alias,
            id: entry.id,
            term: entry.term,
            summary: entry.summary
          });
        }
      }
    }
    const sorted = Array.from(map.keys()).sort((a, b) => b.length - a.length);
    if (sorted.length === 0) {
      return { regex: null, byAlias: map };
    }
    const pattern = `(?<![\\p{L}\\p{N}_])(${sorted.map(escapeRegExp).join('|')})(?![\\p{L}\\p{N}_])`;
    return { regex: new RegExp(pattern, 'gu'), byAlias: map };
  }, [locale]);

  if (!regex || !text) {
    return <>{text}</>;
  }

  const parts: React.ReactNode[] = [];
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  regex.lastIndex = 0;

  while ((match = regex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }
    const matchedText = match[0];
    const entry = byAlias.get(matchedText);
    if (entry) {
      parts.push(
        <span
          key={`${match.index}-${matchedText}`}
          tabIndex={0}
          title={`${entry.term}: ${entry.summary}`}
          className="group relative inline-block cursor-help border-b border-dotted border-[var(--ink-2)] font-medium text-[var(--ink)] focus:outline-none"
        >
          {matchedText}
          <span
            role="tooltip"
            className="pointer-events-none invisible absolute bottom-full left-1/2 z-40 mb-1.5 w-64 -translate-x-1/2 rounded-lg border border-[var(--line-strong)] bg-[var(--card-elevated)] p-2.5 text-left text-[11px] font-normal leading-snug text-[var(--ink-2)] opacity-0 shadow-lg transition-opacity group-hover:pointer-events-auto group-hover:visible group-hover:opacity-100 group-focus:pointer-events-auto group-focus:visible group-focus:opacity-100"
          >
            <span className="block font-bold text-[var(--ink)]">{entry.term}</span>
            <span className="mt-0.5 block">{entry.summary}</span>
            <a
              href={`/glossary#${entry.id}`}
              className="mt-1 inline-block text-[10.5px] font-semibold text-[var(--tone-good-ink)] underline"
            >
              Ver no glossário →
            </a>
          </span>
        </span>
      );
    } else {
      parts.push(matchedText);
    }
    lastIndex = match.index + matchedText.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return <>{parts}</>;
}
