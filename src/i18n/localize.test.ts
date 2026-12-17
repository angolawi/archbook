import { describe, expect, it } from 'vitest';
import { LESSONS, MODULES } from '@/data/curriculum';
import { GLOSSARY_TERMS } from '@/data/glossary';
import { DIAGRAM_REGISTRY } from '@/data/diagrams';
import {
  localizeDiagram,
  localizeGlossary,
  localizeLesson,
  localizeLessons,
  localizeModules,
  localizePostDiagram,
  localizeReviewQuestion
} from '@/i18n/localize';
import { PT_BR_LESSONS, PT_BR_MODULES } from '@/i18n/pt-BR/curriculum';
import { PT_BR_GLOSSARY } from '@/i18n/pt-BR/glossary';
import { PT_BR_DIAGRAMS } from '@/i18n/pt-BR/diagrams';
import { PT_BR_POST_DIAGRAM } from '@/i18n/pt-BR/post-diagram';
import { getUiStrings } from '@/i18n/ui';

describe('i18n pt-BR localization coverage and safety', () => {
  it('provides pt-BR translations for every module and every lesson in the curriculum', () => {
    for (const mod of MODULES) {
      const tr = PT_BR_MODULES[mod.id];
      expect(tr, `Missing PT_BR_MODULES entry for ${mod.id}`).toBeDefined();
      expect(tr.title.length).toBeGreaterThan(0);
      expect(tr.shortTitle.length).toBeGreaterThan(0);
      expect(tr.description.length).toBeGreaterThan(0);
    }

    for (const lesson of LESSONS) {
      const tr = PT_BR_LESSONS[lesson.slug];
      expect(tr, `Missing PT_BR_LESSONS entry for ${lesson.slug}`).toBeDefined();
      expect(tr.title.length).toBeGreaterThan(0);
      expect(tr.subtitle.length).toBeGreaterThan(0);
      expect(tr.objectives.length).toBe(lesson.objectives.length);
    }

    expect(localizeModules('en')).toBe(MODULES);
    expect(localizeLessons('en')).toBe(LESSONS);
    expect(localizeModules('pt-BR').length).toBe(MODULES.length);
    expect(localizeLessons('pt-BR').length).toBe(LESSONS.length);
  });

  it('provides pt-BR translations for every glossary term', () => {
    for (const term of GLOSSARY_TERMS) {
      const tr = PT_BR_GLOSSARY[term.id];
      expect(tr, `Missing PT_BR_GLOSSARY entry for ${term.id}`).toBeDefined();
      expect(tr.summary.length).toBeGreaterThan(0);
      expect(tr.details.length).toBeGreaterThan(0);
    }

    expect(localizeGlossary('en')).toBe(GLOSSARY_TERMS);
    expect(localizeGlossary('pt-BR').length).toBe(GLOSSARY_TERMS.length);
  });

  it('covers every published diagram, every step, and keeps sandbox computeScene runnable', () => {
    const published = LESSONS.filter((l) => l.status === 'published');
    for (const lesson of published) {
      const rawDiagram = DIAGRAM_REGISTRY[lesson.slug];
      expect(rawDiagram, `Missing diagram for ${lesson.slug}`).toBeDefined();

      const overlay = PT_BR_DIAGRAMS[lesson.slug];
      expect(overlay, `Missing PT_BR_DIAGRAMS overlay for ${lesson.slug}`).toBeDefined();

      const loc = localizeDiagram(rawDiagram, 'pt-BR');
      expect(loc.steps.length).toBe(rawDiagram.steps.length);

      for (const step of rawDiagram.steps) {
        const sTr = overlay.steps[step.step];
        expect(sTr, `Missing pt-BR step ${step.step} for ${lesson.slug}`).toBeDefined();
        expect(sTr.title?.length).toBeGreaterThan(0);
        expect(sTr.shortLabel?.length).toBeGreaterThan(0);
        expect(sTr.summary?.length).toBe(step.summary.length);
        if (step.changes) {
          expect(sTr.changes?.length).toBe(step.changes.length);
        }
      }

      if (loc.sandbox) {
        const sandboxStep = loc.steps.find((s) => s.sandboxEnabled) ?? loc.steps[loc.steps.length - 1];
        const scene = loc.sandbox.computeScene(sandboxStep, loc.sandbox.initialState);
        expect(scene.nodes.length).toBeGreaterThan(0);
        expect(scene.metrics.length).toBeGreaterThan(0);
      }

      // English returns original reference untouched
      expect(localizeDiagram(rawDiagram, 'en')).toBe(rawDiagram);
    }
  });

  it('covers post-diagram overlays and review question localization for all published lessons', () => {
    const published = LESSONS.filter((l) => l.status === 'published');
    for (const lesson of published) {
      const post = PT_BR_POST_DIAGRAM[lesson.slug];
      expect(post, `Missing PT_BR_POST_DIAGRAM for ${lesson.slug}`).toBeDefined();
      expect(post.tradeoffs.length).toBeGreaterThan(0);
      expect(post.failureModes.length).toBeGreaterThan(0);
      expect(post.codeExample.title.length).toBeGreaterThan(0);
      expect(post.codeExample.summary.length).toBeGreaterThan(0);
      expect(Object.keys(post.quiz).length).toBeGreaterThanOrEqual(3);
      expect(post.interviewQuestions.length).toBeGreaterThan(0);
      expect(post.furtherReadingNotes.length).toBeGreaterThan(0);

      const firstQuizId = Object.keys(post.quiz)[0];
      const sampleReview = localizeReviewQuestion(
        {
          id: firstQuizId,
          lessonSlug: lesson.slug,
          lessonTitle: lesson.title,
          question: 'EN question',
          options: ['A', 'B', 'C', 'D'],
          explanation: 'EN explanation'
        },
        'pt-BR'
      );
      expect(sampleReview.lessonTitle).toBe(localizeLesson(lesson, 'pt-BR').title);
      expect(sampleReview.question).toBe(post.quiz[firstQuizId].question);
    }

    const samplePost = localizePostDiagram(
      {
        slug: 'load-balancing',
        tradeoffs: [],
        failureModes: [],
        codeExample: { title: 'EN', language: 'java', summary: 'EN', code: 'class A {}' },
        quiz: [],
        interviewQuestions: [],
        furtherReading: [{ title: 'Ref', url: 'https://example.com', note: 'EN note' }]
      },
      'pt-BR'
    );
    expect(samplePost.codeExample.code).toBe('class A {}');
    expect(samplePost.furtherReading[0].note).toBe(
      PT_BR_POST_DIAGRAM['load-balancing'].furtherReadingNotes[0]
    );
  });

  it('returns valid UI dictionaries for en and pt-BR', () => {
    const en = getUiStrings('en');
    const pt = getUiStrings('pt-BR');
    expect(en.nav.home).toBe('Home');
    expect(pt.nav.home).toBe('Início');
    expect(pt.badges.PLAYGROUND).toBe('SANDBOX');
  });
});
