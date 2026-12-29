import { CTI_PURPLE_INCIDENT_RESPONSE_DIAGRAM } from '@/data/diagrams/cti-purple-incident-response';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CTI_PURPLE_INCIDENT_RESPONSE_DIAGRAM.steps.map((s) => [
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
