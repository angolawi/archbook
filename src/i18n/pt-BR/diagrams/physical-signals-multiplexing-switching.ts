import { PHYSICAL_SIGNALS_MULTIPLEXING_SWITCHING_DIAGRAM } from '@/data/diagrams/physical-signals-multiplexing-switching';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    PHYSICAL_SIGNALS_MULTIPLEXING_SWITCHING_DIAGRAM.steps.map((s) => [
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
