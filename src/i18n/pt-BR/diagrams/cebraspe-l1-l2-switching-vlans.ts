import { CEBRASPE_L1_L2_SWITCHING_VLANS_DIAGRAM } from '@/data/diagrams/cebraspe-l1-l2-switching-vlans';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CEBRASPE_L1_L2_SWITCHING_VLANS_DIAGRAM.steps.map((s) => [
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
