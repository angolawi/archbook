import { SECURITY_ARCHITECTURE_BCM_DR_DIAGRAM } from '@/data/diagrams/security-architecture-bcm-dr';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    SECURITY_ARCHITECTURE_BCM_DR_DIAGRAM.steps.map((s) => [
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
