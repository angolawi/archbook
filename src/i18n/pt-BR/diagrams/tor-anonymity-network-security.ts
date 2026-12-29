import { TOR_ANONYMITY_NETWORK_SECURITY_DIAGRAM } from '@/data/diagrams/tor-anonymity-network-security';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    TOR_ANONYMITY_NETWORK_SECURITY_DIAGRAM.steps.map((s) => [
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
