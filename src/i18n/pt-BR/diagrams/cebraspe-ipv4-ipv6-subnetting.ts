import { CEBRASPE_IPV4_IPV6_SUBNETTING_DIAGRAM } from '@/data/diagrams/cebraspe-ipv4-ipv6-subnetting';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CEBRASPE_IPV4_IPV6_SUBNETTING_DIAGRAM.steps.map((s) => [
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
