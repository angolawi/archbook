import { CEBRASPE_TCP_IP_HEADERS_QOS_DIAGRAM } from '@/data/diagrams/cebraspe-tcp-ip-headers-qos';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CEBRASPE_TCP_IP_HEADERS_QOS_DIAGRAM.steps.map((s) => [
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
