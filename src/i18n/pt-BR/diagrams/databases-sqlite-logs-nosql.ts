import { DATABASES_SQLITE_LOGS_NOSQL_DIAGRAM } from '@/data/diagrams/databases-sqlite-logs-nosql';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    DATABASES_SQLITE_LOGS_NOSQL_DIAGRAM.steps.map((s) => [
      s.step,
      {
        shortLabel: s.shortLabel,
        title: s.title,
        summary: s.summary,
        ...(s.changes ? { changes: s.changes.map((c) => c.text) } : {})
      }
    ])
  )
};
