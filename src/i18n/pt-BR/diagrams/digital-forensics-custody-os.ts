import { DIGITAL_FORENSICS_CUSTODY_OS_DIAGRAM } from '@/data/diagrams/digital-forensics-custody-os';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    DIGITAL_FORENSICS_CUSTODY_OS_DIAGRAM.steps.map((s) => [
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
