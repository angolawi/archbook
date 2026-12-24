import { CEBRASPE_SDN_MPLS_FORENSICS_DIAGRAM } from '@/data/diagrams/cebraspe-sdn-mpls-forensics';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CEBRASPE_SDN_MPLS_FORENSICS_DIAGRAM.steps.map((s) => [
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
