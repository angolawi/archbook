import { defineCollection, z } from 'astro:content';
import { glob } from 'astro/loaders';

const lessons = defineCollection({
  loader: glob({ pattern: '**/*.mdx', base: './src/content/lessons' }),
  schema: z.object({
    slug: z.string(),
    title: z.string(),
    subtitle: z.string(),
    moduleId: z.string(),
    tradeoffs: z.array(
      z.object({
        approach: z.string(),
        strengths: z.string(),
        weaknesses: z.string(),
        bestFor: z.string()
      })
    ),
    failureModes: z.array(
      z.object({
        name: z.string(),
        symptom: z.string(),
        mitigation: z.string()
      })
    ),
    codeExample: z.object({
      title: z.string(),
      language: z.string(),
      summary: z.string(),
      code: z.string()
    }),
    quiz: z.array(
      z.object({
        id: z.string(),
        question: z.string(),
        options: z.array(z.string()).min(2).max(5),
        correctIndex: z.number().int().min(0),
        explanation: z.string(),
        bank: z.enum(['FGV', 'CEBRASPE']).optional(),
        format: z.enum(['multiple-choice', 'cebraspe-ce']).optional()
      })
    ),
    interviewQuestions: z.array(
      z.object({
        prompt: z.string(),
        strongAnswerHint: z.string()
      })
    ),
    furtherReading: z.array(
      z.object({
        title: z.string(),
        url: z.string().url(),
        note: z.string()
      })
    ),
    theory: z
      .array(
        z.object({
          title: z.string(),
          summary: z.string(),
          keyPoints: z.array(z.string()),
          cebraspeTraps: z.array(z.string()).optional()
        })
      )
      .optional(),
    prerequisites: z
      .array(
        z.object({
          term: z.string(),
          summary: z.string(),
          lessonSlug: z.string().optional()
        })
      )
      .optional(),
    comparativeTables: z
      .array(
        z.object({
          title: z.string(),
          headers: z.array(z.string()),
          rows: z.array(z.array(z.string()))
        })
      )
      .optional(),
    normativeRefs: z
      .array(
        z.object({
          norm: z.string(),
          item: z.string(),
          summary: z.string(),
          url: z.string().optional(),
          verify: z.boolean().optional()
        })
      )
      .optional(),
    appliedScenario: z
      .object({
        title: z.string(),
        context: z.string(),
        architectureFlow: z.array(z.string()),
        examTakeaway: z.string()
      })
      .optional(),
    discursivas: z
      .array(
        z.object({
          bank: z.enum(['FGV', 'CEBRASPE']),
          exam: z.string(),
          maxLines: z.number().int(),
          prompt: z.string(),
          rubric: z.array(
            z.object({
              criterion: z.string(),
              points: z.string(),
              expected: z.string()
            })
          ),
          modelAnswer: z.string()
        })
      )
      .optional(),
    grammarPdf: z
      .object({
        title: z.string(),
        file: z.string(),
        chaptersLabel: z.string(),
        pageRangeLabel: z.string(),
        defaultPage: z.number().int().optional()
      })
      .optional()
  })
});

export const collections = { lessons };
