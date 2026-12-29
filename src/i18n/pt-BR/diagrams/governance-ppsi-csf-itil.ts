import { GOVERNANCE_PPSI_CSF_ITIL_DIAGRAM } from '@/data/diagrams/governance-ppsi-csf-itil';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    GOVERNANCE_PPSI_CSF_ITIL_DIAGRAM.steps.map((s) => [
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
