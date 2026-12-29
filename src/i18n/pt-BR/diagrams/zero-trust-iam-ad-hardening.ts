import { ZERO_TRUST_IAM_AD_HARDENING_DIAGRAM } from '@/data/diagrams/zero-trust-iam-ad-hardening';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    ZERO_TRUST_IAM_AD_HARDENING_DIAGRAM.steps.map((s) => [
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
