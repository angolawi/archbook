import type { Locale } from '@/lib/storage';

export type { Locale };

export interface ModuleTranslation {
  title: string;
  shortTitle: string;
  description: string;
}

export interface LessonMetaTranslation {
  title: string;
  subtitle: string;
  objectives: string[];
}

export interface GlossaryTermTranslation {
  term?: string;
  summary: string;
  details: string;
}

export interface DiagramStepTranslation {
  shortLabel?: string;
  title?: string;
  summary?: string[];
  callout?: { label: string; text: string };
  changes?: string[];
  metrics?: Record<string, { label?: string; value?: string }>;
  nodes?: Record<
    string,
    {
      label?: string;
      sublabel?: string;
      badge?: string;
      bottomPill?: string;
      meterDisplay?: string;
      cardLines?: string[];
    }
  >;
  edges?: Record<string, string>;
}

export interface DiagramTranslationOverlay {
  steps: Record<number, DiagramStepTranslation>;
  sandbox?: {
    hint?: string;
    controls?: Record<
      string,
      {
        label?: string;
        unit?: string;
        options?: Record<string, string>;
        targets?: Record<string, string>;
      }
    >;
    metricLabels?: Record<string, string>;
    textMap?: Record<string, string>;
  };
}

export interface PostDiagramTranslation {
  tradeoffs: Array<{
    approach: string;
    strengths: string;
    weaknesses: string;
    bestFor: string;
  }>;
  failureModes: Array<{
    name: string;
    symptom: string;
    mitigation: string;
  }>;
  codeExample: {
    title: string;
    summary: string;
  };
  quiz: Record<
    string,
    {
      question: string;
      options: string[];
      explanation: string;
    }
  >;
  interviewQuestions: Array<{
    prompt: string;
    strongAnswerHint: string;
  }>;
  furtherReadingNotes: string[];
  theory?: Array<{
    title: string;
    summary: string;
    keyPoints: string[];
    cebraspeTraps?: string[];
  }>;
}
