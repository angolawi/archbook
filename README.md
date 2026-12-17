# Archbook — Interactive Software Architecture Fieldbook

Interactive static website for studying software engineering and system architecture through animated 2.5D isometric diagrams, hands-on sandbox controls, Java/Spring Boot examples, and spaced-repetition quizzes.

## Stack

- **Astro 5** (static output, Vercel-ready) + **TypeScript** (strict)
- **React 19** interactive islands (`LessonWorkbench`, `DiagramStage`, `SearchDialog`, `ReviewDeck`)
- **MDX** (Astro Content Collections) for post-diagram trade-offs, failure modes, Java code, quizzes, and verified reading links
- **Tailwind CSS v4** + custom warm notebook (light) and obsidian blueprint (dark) CSS tokens
- **SVG + Motion** (`motion/react`) + 60fps `requestAnimationFrame` packet simulation
- **localStorage** (`archbook:v1`) with JSON export/import and SM-2 spaced repetition — zero backend, zero login

## Commands

```bash
npm install        # Install dependencies
npm run dev        # Start local dev server (http://localhost:4321)
npm run check      # Astro type check + tsc --noEmit
npm test           # Run unit tests (Vitest)
npm run build      # Build static site into dist/
npm run preview    # Preview built static site locally
```

## How to Add a New Lesson

Adding a new lesson requires **zero new animation code**. Every lesson uses the single reusable diagram engine in `src/engine/`.

### 1. Register the lesson in `src/data/curriculum.ts`
Add or update the lesson entry in `LESSONS` and set `status: 'published'` along with its `stepCount` and `objectives`.

### 2. Author the declarative diagram file in `src/data/diagrams/<slug>.ts`
Export a `LessonDiagramSpec` describing:
- `legend`: packet types shown at the bottom of the stage (`request`, `heavy`, `response`, `health`, `fail`, `cache-hit`, `cache-miss`, `event`, `compensate`).
- `steps`: 8–12 step objects, each defining:
  - `badge`: `'PROBLEM' | 'SOLUTION' | 'TECHNIQUE' | 'TRADE-OFF' | 'INSIGHT' | 'PLAYGROUND' | 'RECAP'`
  - `title` and `summary` (keep to at most 3 short sentences)
  - optional `callout` (`warn` / `tip` / `insight`) and `changes` (`+`, `-`, `~`)
  - `metrics`: HUD status cards (changed values are highlighted automatically when stepping)
  - `nodes`: isometric components (`users`, `client`, `server`, `load-balancer`, `database`, `cache`, `queue`, `orchestrator`, `gateway`, `callout-card`) positioned on isometric grid coordinates `{ gx, gy }`
  - `edges`: connections between node IDs (with optional `via` bend coordinates and `solid | dashed | severed` styles)
  - `flows`: continuous packet streams along chains of `edgeIds`
- optional `sandbox`: interactive sliders, toggles, steppers, or node-kill controls plus a pure `computeScene(baseStep, state)` function.

Then register your diagram in `src/data/diagrams/index.ts`:

```ts
import { CACHING_DIAGRAM } from '@/data/diagrams/caching';

export const DIAGRAM_REGISTRY = {
  'load-balancing': LOAD_BALANCING_DIAGRAM,
  caching: CACHING_DIAGRAM
};
```

### 3. Author the post-diagram MDX file in `src/content/lessons/<slug>.mdx`
Create `src/content/lessons/<slug>.mdx` matching the Zod schema in `src/content.config.ts`:
- `tradeoffs` and `failureModes`
- `codeExample` (Java / Spring Boot / Redis / Kafka / Camunda Zeebe)
- `quiz` (3–5 questions with explanations; missed answers feed `/review` automatically)
- `interviewQuestions` and `furtherReading` (only verified, live links)

Astro automatically pre-renders `/lessons/<slug>` and `/lessons/<slug>/1` … `/lessons/<slug>/N` on `npm run build`.

### 4. Add Portuguese (`pt-BR`) translations (Bilingual Standard)
Archbook ships with an instant `EN / PT-BR` toggle (default `en`, persisted in `localStorage`). Every new lesson should include both languages from day one:
- Add its `pt-BR` title, subtitle, and objectives in `src/i18n/pt-BR/curriculum.ts` (and any new glossary terms in `src/i18n/pt-BR/glossary.ts`).
- Add its diagram text overlay in `src/i18n/pt-BR/diagrams/<slug>.ts` and register it in `src/i18n/pt-BR/diagrams/index.ts`.
- Add its post-diagram overlay (trade-offs, failure modes, code title/summary, quiz questions keyed by exact ID, interview hints, reading notes) in `src/i18n/pt-BR/post-diagram/<slug>.ts` and register it in `src/i18n/pt-BR/post-diagram/index.ts`.
- Run `npm test` — `src/i18n/localize.test.ts` verifies 100% coverage across every published lesson, step, and quiz ID.

## Deploying to Vercel

Connect the repository to Vercel with default Astro settings:
- **Build Command**: `npm run build`
- **Output Directory**: `dist`
