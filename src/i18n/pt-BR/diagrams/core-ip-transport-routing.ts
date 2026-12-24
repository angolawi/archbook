import { CORE_IP_TRANSPORT_ROUTING_DIAGRAM } from '@/data/diagrams/core-ip-transport-routing';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CORE_IP_TRANSPORT_ROUTING_DIAGRAM.steps.map((s) => [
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
