import { CRYPTO_CLASSIC_PKI_SIGNAL_DIAGRAM } from '@/data/diagrams/crypto-classic-pki-signal';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CRYPTO_CLASSIC_PKI_SIGNAL_DIAGRAM.steps.map((s) => [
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
