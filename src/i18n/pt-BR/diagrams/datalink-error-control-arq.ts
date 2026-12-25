import { DATALINK_ERROR_CONTROL_ARQ_DIAGRAM } from '@/data/diagrams/datalink-error-control-arq';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    DATALINK_ERROR_CONTROL_ARQ_DIAGRAM.steps.map((s) => [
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
