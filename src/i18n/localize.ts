import {
  LESSONS,
  MODULES,
  type LessonMeta,
  type ModuleMeta
} from '@/data/curriculum';
import { GLOSSARY_TERMS, type GlossaryTerm } from '@/data/glossary';
import type { LessonDiagramSpec, LessonStepSpec } from '@/engine/types';
import type { PostDiagramData } from '@/components/PostDiagramDrawer';
import type { Locale } from '@/lib/storage';
import { PT_BR_LESSONS, PT_BR_MODULES } from '@/i18n/pt-BR/curriculum';
import { PT_BR_GLOSSARY } from '@/i18n/pt-BR/glossary';
import { PT_BR_DIAGRAMS } from '@/i18n/pt-BR/diagrams';
import { PT_BR_POST_DIAGRAM } from '@/i18n/pt-BR/post-diagram';

export function localizeModules(locale: Locale): ModuleMeta[] {
  if (locale === 'en') return MODULES;
  return MODULES.map((m) => {
    const tr = PT_BR_MODULES[m.id];
    return tr ? { ...m, ...tr } : m;
  });
}

export function localizeLesson(lesson: LessonMeta, locale: Locale): LessonMeta {
  if (locale === 'en') return lesson;
  const tr = PT_BR_LESSONS[lesson.slug];
  return tr ? { ...lesson, ...tr } : lesson;
}

export function localizeLessons(locale: Locale): LessonMeta[] {
  if (locale === 'en') return LESSONS;
  return LESSONS.map((l) => localizeLesson(l, locale));
}

export function localizeGlossary(locale: Locale): GlossaryTerm[] {
  if (locale === 'en') return GLOSSARY_TERMS;
  return GLOSSARY_TERMS.map((g) => {
    const tr = PT_BR_GLOSSARY[g.id];
    return tr
      ? {
          ...g,
          term: tr.term ?? g.term,
          summary: tr.summary,
          details: tr.details
        }
      : g;
  });
}

function applyTextMap(text: string | undefined, map: Record<string, string> | undefined): string | undefined {
  if (!text || !map) return text;
  if (map[text]) return map[text];
  let out = text;
  for (const [enKey, ptVal] of Object.entries(map)) {
    if (out.includes(enKey)) {
      out = out.replaceAll(enKey, ptVal);
    }
  }
  return out;
}

export function localizeDiagram(diagram: LessonDiagramSpec, locale: Locale): LessonDiagramSpec {
  if (locale === 'en') return diagram;
  const overlay = PT_BR_DIAGRAMS[diagram.slug];
  if (!overlay) return diagram;

  const localizedSteps: LessonStepSpec[] = diagram.steps.map((step) => {
    const sTr = overlay.steps[step.step];
    if (!sTr) return step;

    return {
      ...step,
      shortLabel: sTr.shortLabel ?? step.shortLabel,
      title: sTr.title ?? step.title,
      summary: sTr.summary ?? step.summary,
      callout: step.callout && sTr.callout ? { ...step.callout, ...sTr.callout } : step.callout,
      changes:
        step.changes && sTr.changes
          ? step.changes.map((c, idx) => ({ ...c, text: sTr.changes?.[idx] ?? c.text }))
          : step.changes,
      metrics: step.metrics.map((m) => {
        const mTr = sTr.metrics?.[m.id];
        return mTr ? { ...m, label: mTr.label ?? m.label, value: mTr.value ?? m.value } : m;
      }),
      nodes: step.nodes.map((n) => {
        const nTr = sTr.nodes?.[n.id];
        if (!nTr) return n;
        return {
          ...n,
          label: nTr.label ?? n.label,
          sublabel: nTr.sublabel ?? n.sublabel,
          badge: n.badge && nTr.badge ? { ...n.badge, text: nTr.badge } : n.badge,
          bottomPill: nTr.bottomPill ?? n.bottomPill,
          meter:
            n.meter && nTr.meterDisplay
              ? { ...n.meter, display: nTr.meterDisplay }
              : n.meter,
          cardLines:
            n.cardLines && nTr.cardLines
              ? n.cardLines.map((line, i) => ({
                  ...line,
                  text: nTr.cardLines?.[i] ?? line.text
                }))
              : n.cardLines
        };
      }),
      edges: step.edges.map((e) => {
        const eLabel = sTr.edges?.[e.id];
        return eLabel ? { ...e, label: eLabel } : e;
      })
    };
  });

  if (!diagram.sandbox || !overlay.sandbox) {
    return { ...diagram, steps: localizedSteps };
  }

  const sbOverlay = overlay.sandbox;
  const origSandbox = diagram.sandbox;

  const localizedControls = origSandbox.controls.map((ctrl) => {
    const cTr = sbOverlay.controls?.[ctrl.id];
    if (!cTr) return ctrl;
    if (ctrl.kind === 'slider') {
      return { ...ctrl, label: cTr.label ?? ctrl.label, unit: cTr.unit ?? ctrl.unit };
    }
    if (ctrl.kind === 'select') {
      return {
        ...ctrl,
        label: cTr.label ?? ctrl.label,
        options: ctrl.options.map((opt) => ({
          ...opt,
          label: cTr.options?.[opt.value] ?? opt.label
        }))
      };
    }
    if (ctrl.kind === 'node-kill') {
      return {
        ...ctrl,
        label: cTr.label ?? ctrl.label,
        targets: ctrl.targets.map((t) => ({
          ...t,
          label: cTr.targets?.[t.id] ?? t.label
        }))
      };
    }
    return { ...ctrl, label: cTr.label ?? ctrl.label };
  });

  return {
    ...diagram,
    steps: localizedSteps,
    sandbox: {
      ...origSandbox,
      hint: sbOverlay.hint ?? origSandbox.hint,
      controls: localizedControls,
      computeScene: (baseStep, state) => {
        const raw = origSandbox.computeScene(baseStep, state);
        const tMap = sbOverlay.textMap;
        return {
          ...raw,
          metrics: raw.metrics.map((m) => ({
            ...m,
            label: sbOverlay.metricLabels?.[m.id] ?? m.label,
            value: applyTextMap(m.value, tMap) ?? m.value
          })),
          nodes: raw.nodes.map((n) => ({
            ...n,
            label: applyTextMap(n.label, tMap) ?? n.label,
            badge: n.badge
              ? { ...n.badge, text: applyTextMap(n.badge.text, tMap) ?? n.badge.text }
              : undefined,
            bottomPill: applyTextMap(n.bottomPill, tMap),
            meter: n.meter
              ? { ...n.meter, display: applyTextMap(n.meter.display, tMap) }
              : undefined,
            cardLines: n.cardLines
              ? n.cardLines.map((line) => ({
                  ...line,
                  text: applyTextMap(line.text, tMap) ?? line.text
                }))
              : undefined
          })),
          edges: raw.edges.map((e) =>
            e.label ? { ...e, label: applyTextMap(e.label, tMap) } : e
          )
        };
      }
    }
  };
}

export function localizePostDiagram(data: PostDiagramData, locale: Locale): PostDiagramData {
  if (locale === 'en') return data;
  const tr = PT_BR_POST_DIAGRAM[data.slug];
  if (!tr) return data;

  return {
    ...data,
    tradeoffs: tr.tradeoffs.length > 0 ? tr.tradeoffs : data.tradeoffs,
    failureModes: tr.failureModes.length > 0 ? tr.failureModes : data.failureModes,
    codeExample: {
      ...data.codeExample,
      title: tr.codeExample.title || data.codeExample.title,
      summary: tr.codeExample.summary || data.codeExample.summary
    },
    quiz: data.quiz.map((q) => {
      const qTr = tr.quiz[q.id];
      return qTr
        ? {
            ...q,
            question: qTr.question,
            options: qTr.options,
            explanation: qTr.explanation
          }
        : q;
    }),
    interviewQuestions:
      tr.interviewQuestions.length > 0 ? tr.interviewQuestions : data.interviewQuestions,
    furtherReading: data.furtherReading.map((ref, idx) => ({
      ...ref,
      note: tr.furtherReadingNotes[idx] ?? ref.note
    })),
    theory: tr.theory && tr.theory.length > 0 ? tr.theory : data.theory
  };
}

export function localizeReviewQuestion<
  T extends {
    id: string;
    lessonSlug: string;
    lessonTitle: string;
    question: string;
    options: string[];
    explanation: string;
  }
>(item: T, locale: Locale): T {
  if (locale === 'en') return item;
  const lessonTr = PT_BR_LESSONS[item.lessonSlug];
  const postTr = PT_BR_POST_DIAGRAM[item.lessonSlug];
  const qTr = postTr?.quiz[item.id];
  return {
    ...item,
    lessonTitle: lessonTr?.title ?? item.lessonTitle,
    question: qTr?.question ?? item.question,
    options: qTr?.options ?? item.options,
    explanation: qTr?.explanation ?? item.explanation
  };
}
