import { CLOUD_CONTAINERS_OPENSHIFT_DIAGRAM } from '@/data/diagrams/cloud-containers-openshift';
import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: Object.fromEntries(
    CLOUD_CONTAINERS_OPENSHIFT_DIAGRAM.steps.map((s) => [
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
