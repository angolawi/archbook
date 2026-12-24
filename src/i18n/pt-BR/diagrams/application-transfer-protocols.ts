import { APPLICATION_TRANSFER_PROTOCOLS_DIAGRAM } from '@/data/diagrams/application-transfer-protocols';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    APPLICATION_TRANSFER_PROTOCOLS_DIAGRAM.steps.map((s) => [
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
