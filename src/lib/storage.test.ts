import { describe, expect, it } from 'vitest';
import {
  computeNextSrsCard,
  createEmptyState,
  getDueSrsCards,
  parseImportStateJson
} from '@/lib/storage';

describe('spaced repetition (SM-2) and JSON backup', () => {
  it('schedules intervals cleanly for again, good, and easy ratings', () => {
    const t0 = new Date('2026-12-16T12:00:00.000Z');
    const missed = computeNextSrsCard(undefined, 'lb-q1', 'load-balancing', 'again', t0);
    expect(missed.intervalDays).toBe(0);
    expect(missed.repetitions).toBe(0);

    const good1 = computeNextSrsCard(missed, 'lb-q1', 'load-balancing', 'good', t0);
    expect(good1.intervalDays).toBe(1);
    expect(good1.repetitions).toBe(1);

    const good2 = computeNextSrsCard(good1, 'lb-q1', 'load-balancing', 'good', t0);
    expect(good2.intervalDays).toBe(3);

    const easy3 = computeNextSrsCard(good2, 'lb-q1', 'load-balancing', 'easy', t0);
    expect(easy3.intervalDays).toBeGreaterThanOrEqual(5);
  });

  it('filters due SRS cards accurately', () => {
    const t0 = new Date('2026-12-16T12:00:00.000Z');
    const state = createEmptyState();
    state.srsCards['due-q'] = computeNextSrsCard(undefined, 'due-q', 'load-balancing', 'again', t0);
    state.srsCards['future-q'] = computeNextSrsCard(undefined, 'future-q', 'load-balancing', 'good', t0);

    const due = getDueSrsCards(state, t0);
    expect(due.map((c) => c.questionId)).toEqual(['due-q']);
  });

  it('rejects invalid JSON or wrong backup version on import', () => {
    expect(parseImportStateJson('not json').ok).toBe(false);
    expect(parseImportStateJson(JSON.stringify({ version: 99 })).ok).toBe(false);

    const valid = parseImportStateJson(
      JSON.stringify({
        version: 1,
        completedLessons: ['load-balancing'],
        completedSteps: { 'load-balancing': [1, 2, 3] },
        preferences: { theme: 'dark', speed: 1.5, locale: 'pt-BR' }
      })
    );
    expect(valid.ok).toBe(true);
    if (valid.ok) {
      expect(valid.state.completedLessons).toEqual(['load-balancing']);
      expect(valid.state.preferences.theme).toBe('dark');
      expect(valid.state.preferences.speed).toBe(1.5);
      expect(valid.state.preferences.locale).toBe('pt-BR');
    }
  });

  it('defaults locale to en when missing or invalid in legacy backups', () => {
    const legacy = parseImportStateJson(
      JSON.stringify({
        version: 1,
        preferences: { theme: 'light', speed: 1 }
      })
    );
    expect(legacy.ok).toBe(true);
    if (legacy.ok) {
      expect(legacy.state.preferences.locale).toBe('en');
    }

    const badLocale = parseImportStateJson(
      JSON.stringify({
        version: 1,
        preferences: { locale: 'fr-FR' }
      })
    );
    expect(badLocale.ok).toBe(true);
    if (badLocale.ok) {
      expect(badLocale.state.preferences.locale).toBe('en');
    }
  });
});
