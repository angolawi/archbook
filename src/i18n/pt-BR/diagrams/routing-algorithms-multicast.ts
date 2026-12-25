import { ROUTING_ALGORITHMS_MULTICAST_DIAGRAM } from '@/data/diagrams/routing-algorithms-multicast';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    ROUTING_ALGORITHMS_MULTICAST_DIAGRAM.steps.map((s) => [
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
