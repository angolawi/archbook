import { NETWORK_EMAIL_SECURITY_PROTOCOLS_DIAGRAM } from '@/data/diagrams/network-email-security-protocols';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    NETWORK_EMAIL_SECURITY_PROTOCOLS_DIAGRAM.steps.map((s) => [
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
