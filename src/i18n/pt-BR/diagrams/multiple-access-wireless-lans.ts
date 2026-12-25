import { MULTIPLE_ACCESS_WIRELESS_LANS_DIAGRAM } from '@/data/diagrams/multiple-access-wireless-lans';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    MULTIPLE_ACCESS_WIRELESS_LANS_DIAGRAM.steps.map((s) => [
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
