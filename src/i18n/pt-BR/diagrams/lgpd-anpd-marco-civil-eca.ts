import { LGPD_ANPD_MARCO_CIVIL_ECA_DIAGRAM } from '@/data/diagrams/lgpd-anpd-marco-civil-eca';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    LGPD_ANPD_MARCO_CIVIL_ECA_DIAGRAM.steps.map((s) => [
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
