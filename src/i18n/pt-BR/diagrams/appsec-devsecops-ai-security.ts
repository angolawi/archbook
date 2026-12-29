import { APPSEC_DEVSECOPS_AI_SECURITY_DIAGRAM } from '@/data/diagrams/appsec-devsecops-ai-security';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    APPSEC_DEVSECOPS_AI_SECURITY_DIAGRAM.steps.map((s) => [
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
