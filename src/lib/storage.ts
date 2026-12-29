export const STORAGE_KEY = 'archbook:v1';
export const STORAGE_EVENT = 'archbook:storage-updated';

export type ThemePreference = 'light' | 'dark';
export type Locale = 'en' | 'pt-BR';
export type SrsRating = 'again' | 'good' | 'easy';

export interface LastVisited {
  slug: string;
  step: number;
  updatedAt: string;
}

export interface QuizAttempt {
  questionId: string;
  lessonSlug: string;
  correct: boolean;
  selectedIndex: number;
  attempts: number;
  lastAnsweredAt: string;
}

export interface SrsCard {
  questionId: string;
  lessonSlug: string;
  repetitions: number;
  ease: number;
  intervalDays: number;
  nextReviewAt: string;
  lastMissedAt?: string;
}

export type HighlightColor = 'yellow' | 'green' | 'blue' | 'pink';

export interface HighlightRect {
  x: number;
  y: number;
  w: number;
  h: number;
}

export interface PdfHighlight {
  id: string;
  lessonSlug: string;
  page: number;
  color: HighlightColor;
  text: string;
  note?: string;
  rects: HighlightRect[];
  createdAt: string;
}

export interface ArchbookState {
  version: 1;
  completedSteps: Record<string, number[]>;
  completedLessons: string[];
  lastVisited: LastVisited | null;
  quizResults: Record<string, QuizAttempt>;
  srsCards: Record<string, SrsCard>;
  notes: Record<string, string>;
  pdfHighlights: Record<string, PdfHighlight[]>;
  preferences: {
    theme: ThemePreference;
    speed: number;
    locale: Locale;
  };
}

export function createEmptyState(): ArchbookState {
  return {
    version: 1,
    completedSteps: {},
    completedLessons: [],
    lastVisited: null,
    quizResults: {},
    srsCards: {},
    notes: {},
    pdfHighlights: {},
    preferences: {
      theme: 'light',
      speed: 1,
      locale: 'en'
    }
  };
}

function isBrowser(): boolean {
  return typeof window !== 'undefined' && typeof window.localStorage !== 'undefined';
}

export function loadState(): ArchbookState {
  if (!isBrowser()) return createEmptyState();
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return createEmptyState();
    const parsed = JSON.parse(raw) as Partial<ArchbookState>;
    return normalizeState(parsed);
  } catch {
    return createEmptyState();
  }
}

export function normalizeState(input: unknown): ArchbookState {
  const base = createEmptyState();
  if (!input || typeof input !== 'object') return base;
  const obj = input as Partial<ArchbookState>;
  return {
    version: 1,
    completedSteps:
      obj.completedSteps && typeof obj.completedSteps === 'object' ? obj.completedSteps : {},
    completedLessons: Array.isArray(obj.completedLessons)
      ? Array.from(new Set(obj.completedLessons.filter((x): x is string => typeof x === 'string')))
      : [],
    lastVisited:
      obj.lastVisited &&
      typeof obj.lastVisited.slug === 'string' &&
      typeof obj.lastVisited.step === 'number'
        ? obj.lastVisited
        : null,
    quizResults: obj.quizResults && typeof obj.quizResults === 'object' ? obj.quizResults : {},
    srsCards: obj.srsCards && typeof obj.srsCards === 'object' ? obj.srsCards : {},
    notes: obj.notes && typeof obj.notes === 'object' ? obj.notes : {},
    pdfHighlights:
      obj.pdfHighlights && typeof obj.pdfHighlights === 'object' ? obj.pdfHighlights : {},
    preferences: {
      theme: obj.preferences?.theme === 'dark' ? 'dark' : 'light',
      speed:
        typeof obj.preferences?.speed === 'number' &&
        [0.5, 1, 1.5, 2].includes(obj.preferences.speed)
          ? obj.preferences.speed
          : 1,
      locale: obj.preferences?.locale === 'pt-BR' ? 'pt-BR' : 'en'
    }
  };
}

export function saveState(state: ArchbookState): void {
  if (!isBrowser()) return;
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    window.dispatchEvent(new CustomEvent(STORAGE_EVENT, { detail: state }));
  } catch {
    // Ignore quota errors gracefully
  }
}

export function updateState(updater: (prev: ArchbookState) => ArchbookState): ArchbookState {
  const next = updater(loadState());
  saveState(next);
  return next;
}

export function markStepVisited(slug: string, step: number, totalSteps: number): ArchbookState {
  return updateState((prev) => {
    const existing = new Set(prev.completedSteps[slug] ?? []);
    existing.add(step);
    const sorted = Array.from(existing).sort((a, b) => a - b);
    const completedLessons = new Set(prev.completedLessons);
    if (step >= totalSteps || sorted.length >= totalSteps) {
      completedLessons.add(slug);
    }
    return {
      ...prev,
      completedSteps: {
        ...prev.completedSteps,
        [slug]: sorted
      },
      completedLessons: Array.from(completedLessons),
      lastVisited: {
        slug,
        step,
        updatedAt: new Date().toISOString()
      }
    };
  });
}

export function computeNextSrsCard(
  existing: SrsCard | undefined,
  questionId: string,
  lessonSlug: string,
  rating: SrsRating,
  now = new Date()
): SrsCard {
  const ease0 = existing?.ease ?? 2.5;
  const reps0 = existing?.repetitions ?? 0;
  const interval0 = existing?.intervalDays ?? 0;

  let repetitions = reps0;
  let ease = ease0;
  let intervalDays = interval0;

  if (rating === 'again') {
    repetitions = 0;
    ease = Math.max(1.3, Number((ease0 - 0.2).toFixed(2)));
    intervalDays = 0;
  } else if (rating === 'good') {
    repetitions = reps0 + 1;
    if (repetitions === 1) intervalDays = 1;
    else if (repetitions === 2) intervalDays = 3;
    else intervalDays = Math.max(4, Math.round(interval0 * ease0));
  } else {
    // easy
    repetitions = reps0 + 1;
    ease = Math.min(3.0, Number((ease0 + 0.15).toFixed(2)));
    if (repetitions === 1) intervalDays = 3;
    else intervalDays = Math.max(5, Math.round(interval0 * ease * 1.25));
  }

  const nextDate = new Date(now.getTime() + intervalDays * 24 * 60 * 60 * 1000);

  return {
    questionId,
    lessonSlug,
    repetitions,
    ease,
    intervalDays,
    nextReviewAt: nextDate.toISOString(),
    lastMissedAt: rating === 'again' ? now.toISOString() : existing?.lastMissedAt
  };
}

export function recordQuizResult(
  lessonSlug: string,
  questionId: string,
  selectedIndex: number,
  correct: boolean,
  now = new Date()
): ArchbookState {
  return updateState((prev) => {
    const prevAttempt = prev.quizResults[questionId];
    const nextAttempt: QuizAttempt = {
      questionId,
      lessonSlug,
      correct,
      selectedIndex,
      attempts: (prevAttempt?.attempts ?? 0) + 1,
      lastAnsweredAt: now.toISOString()
    };

    const nextSrs = { ...prev.srsCards };
    if (!correct) {
      // Missed question enters spaced-repetition review immediately
      nextSrs[questionId] = computeNextSrsCard(
        prev.srsCards[questionId],
        questionId,
        lessonSlug,
        'again',
        now
      );
    } else if (prev.srsCards[questionId]) {
      // If previously missed and now answered right, advance interval
      nextSrs[questionId] = computeNextSrsCard(
        prev.srsCards[questionId],
        questionId,
        lessonSlug,
        'good',
        now
      );
    }

    return {
      ...prev,
      quizResults: {
        ...prev.quizResults,
        [questionId]: nextAttempt
      },
      srsCards: nextSrs
    };
  });
}

export function reviewSrsCard(
  questionId: string,
  rating: SrsRating,
  now = new Date()
): ArchbookState {
  return updateState((prev) => {
    const existing = prev.srsCards[questionId];
    if (!existing) return prev;
    return {
      ...prev,
      srsCards: {
        ...prev.srsCards,
        [questionId]: computeNextSrsCard(existing, questionId, existing.lessonSlug, rating, now)
      }
    };
  });
}

export function getDueSrsCards(state: ArchbookState, now = new Date()): SrsCard[] {
  const cutoff = now.getTime();
  return Object.values(state.srsCards)
    .filter((card) => new Date(card.nextReviewAt).getTime() <= cutoff)
    .sort((a, b) => new Date(a.nextReviewAt).getTime() - new Date(b.nextReviewAt).getTime());
}

export function saveLessonNote(slug: string, text: string): ArchbookState {
  return updateState((prev) => ({
    ...prev,
    notes: {
      ...prev.notes,
      [slug]: text
    }
  }));
}

export function setThemePreference(theme: ThemePreference): ArchbookState {
  if (typeof document !== 'undefined') {
    document.documentElement.dataset.theme = theme;
  }
  return updateState((prev) => ({
    ...prev,
    preferences: {
      ...prev.preferences,
      theme
    }
  }));
}

export function setSpeedPreference(speed: number): ArchbookState {
  return updateState((prev) => ({
    ...prev,
    preferences: {
      ...prev.preferences,
      speed
    }
  }));
}

export function setLocalePreference(locale: Locale): ArchbookState {
  if (typeof document !== 'undefined') {
    document.documentElement.lang = locale;
    document.documentElement.dataset.locale = locale;
  }
  return updateState((prev) => ({
    ...prev,
    preferences: {
      ...prev.preferences,
      locale
    }
  }));
}

export function exportStateJson(state: ArchbookState = loadState()): string {
  return JSON.stringify(state, null, 2);
}

export function parseImportStateJson(raw: string): { ok: true; state: ArchbookState } | { ok: false; error: string } {
  try {
    const parsed = JSON.parse(raw) as unknown;
    if (!parsed || typeof parsed !== 'object') {
      return { ok: false, error: 'File must contain a valid Archbook JSON object.' };
    }
    const candidate = parsed as Partial<ArchbookState>;
    if (candidate.version !== 1) {
      return { ok: false, error: 'Unsupported or missing Archbook backup version (expected version: 1).' };
    }
    return { ok: true, state: normalizeState(candidate) };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : 'Invalid JSON syntax.' };
  }
}

export function importStateJson(
  raw: string,
  mode: 'merge' | 'replace' = 'merge'
): { ok: true; state: ArchbookState } | { ok: false; error: string } {
  const parsed = parseImportStateJson(raw);
  if (!parsed.ok) return parsed;
  if (mode === 'replace') {
    saveState(parsed.state);
    return parsed;
  }
  const current = loadState();
  const mergedSteps: Record<string, number[]> = { ...current.completedSteps };
  for (const [slug, steps] of Object.entries(parsed.state.completedSteps)) {
    mergedSteps[slug] = Array.from(new Set([...(mergedSteps[slug] ?? []), ...steps])).sort(
      (a, b) => a - b
    );
  }
  const mergedHighlights: Record<string, PdfHighlight[]> = { ...current.pdfHighlights };
  for (const [slug, list] of Object.entries(parsed.state.pdfHighlights)) {
    const byId = new Map<string, PdfHighlight>();
    for (const item of mergedHighlights[slug] ?? []) byId.set(item.id, item);
    for (const item of list ?? []) byId.set(item.id, item);
    mergedHighlights[slug] = Array.from(byId.values());
  }
  const merged: ArchbookState = {
    version: 1,
    completedSteps: mergedSteps,
    completedLessons: Array.from(
      new Set([...current.completedLessons, ...parsed.state.completedLessons])
    ),
    lastVisited: parsed.state.lastVisited ?? current.lastVisited,
    quizResults: { ...current.quizResults, ...parsed.state.quizResults },
    srsCards: { ...current.srsCards, ...parsed.state.srsCards },
    notes: { ...current.notes, ...parsed.state.notes },
    pdfHighlights: mergedHighlights,
    preferences: parsed.state.preferences
  };
  saveState(merged);
  return { ok: true, state: merged };
}

export function addPdfHighlight(
  slug: string,
  highlight: Omit<PdfHighlight, 'id' | 'lessonSlug' | 'createdAt'>
): ArchbookState {
  const entry: PdfHighlight = {
    ...highlight,
    id:
      typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function'
        ? crypto.randomUUID()
        : `hl-${Date.now()}-${Math.random().toString(36).slice(2, 8)}`,
    lessonSlug: slug,
    createdAt: new Date().toISOString()
  };
  return updateState((prev) => ({
    ...prev,
    pdfHighlights: {
      ...prev.pdfHighlights,
      [slug]: [...(prev.pdfHighlights[slug] ?? []), entry]
    }
  }));
}

export function updatePdfHighlightNote(slug: string, id: string, note: string): ArchbookState {
  return updateState((prev) => ({
    ...prev,
    pdfHighlights: {
      ...prev.pdfHighlights,
      [slug]: (prev.pdfHighlights[slug] ?? []).map((item) =>
        item.id === id ? { ...item, note: note.trim() || undefined } : item
      )
    }
  }));
}

export function removePdfHighlight(slug: string, id: string): ArchbookState {
  return updateState((prev) => ({
    ...prev,
    pdfHighlights: {
      ...prev.pdfHighlights,
      [slug]: (prev.pdfHighlights[slug] ?? []).filter((item) => item.id !== id)
    }
  }));
}
