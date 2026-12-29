import { WEB_APIS_LANGUAGES_TRANSLATORS_DIAGRAM } from '@/data/diagrams/web-apis-languages-translators';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    WEB_APIS_LANGUAGES_TRANSLATORS_DIAGRAM.steps.map((s) => [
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
