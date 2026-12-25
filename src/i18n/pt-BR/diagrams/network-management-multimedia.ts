import { NETWORK_MANAGEMENT_MULTIMEDIA_DIAGRAM } from '@/data/diagrams/network-management-multimedia';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    NETWORK_MANAGEMENT_MULTIMEDIA_DIAGRAM.steps.map((s) => [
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
