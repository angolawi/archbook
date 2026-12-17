import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, BarChart3, Clock, ListOrdered } from 'lucide-react';
import SidebarTree from '@/components/SidebarTree';
import StepGuide from '@/components/StepGuide';
import StepTimeline from '@/components/StepTimeline';
import PostDiagramDrawer, { type PostDiagramData } from '@/components/PostDiagramDrawer';
import DiagramStage from '@/engine/DiagramStage';
import { deriveChangedMetrics, type SandboxState } from '@/engine/types';
import { getAdjacentLessons, getLessonBySlug } from '@/data/curriculum';
import { getDiagramForLesson } from '@/data/diagrams';
import {
  localizeDiagram,
  localizeLesson,
  localizeModules,
  localizePostDiagram
} from '@/i18n/localize';
import { getUiStrings } from '@/i18n/ui';
import { markStepVisited, setSpeedPreference } from '@/lib/storage';
import { useArchbookState } from '@/lib/useArchbookState';

const SPEED_OPTIONS = [0.5, 1, 1.5, 2] as const;

interface LessonWorkbenchProps {
  slug: string;
  initialStep: number;
  postDiagram: PostDiagramData;
}

export default function LessonWorkbench({
  slug,
  initialStep,
  postDiagram
}: LessonWorkbenchProps) {
  const rawLesson = getLessonBySlug(slug)!;
  const rawDiagram = getDiagramForLesson(slug)!;
  const appState = useArchbookState();
  const locale = appState.preferences.locale;
  const ui = getUiStrings(locale);

  const lesson = useMemo(() => localizeLesson(rawLesson, locale), [rawLesson, locale]);
  const diagram = useMemo(() => localizeDiagram(rawDiagram, locale), [rawDiagram, locale]);
  const localizedPost = useMemo(
    () => localizePostDiagram(postDiagram, locale),
    [postDiagram, locale]
  );
  const mod = useMemo(
    () => localizeModules(locale).find((m) => m.id === rawLesson.moduleId),
    [locale, rawLesson.moduleId]
  );
  const { prev: prevLesson, next: nextLesson } = useMemo(() => {
    const adj = getAdjacentLessons(slug);
    return {
      prev: adj.prev ? localizeLesson(adj.prev, locale) : undefined,
      next: adj.next ? localizeLesson(adj.next, locale) : undefined
    };
  }, [slug, locale]);

  const totalSteps = diagram.steps.length;
  const clampStep = (n: number) => Math.max(1, Math.min(totalSteps, n));

  const [currentStep, setCurrentStep] = useState<number>(() => clampStep(initialStep));
  const [prevStepIndex, setPrevStepIndex] = useState<number | null>(null);
  const [paused, setPaused] = useState(false);
  const [speed, setSpeed] = useState<number>(1);
  const [replayNonce, setReplayNonce] = useState(0);
  const [reducedMotion, setReducedMotion] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);

  const [sandboxActive, setSandboxActive] = useState<boolean>(
    Boolean(diagram.steps[clampStep(initialStep) - 1]?.sandboxEnabled)
  );
  const [sandboxState, setSandboxState] = useState<SandboxState>(
    () => ({ ...(diagram.sandbox?.initialState ?? {}) })
  );

  const prevMetricsRef = useRef(diagram.steps[clampStep(initialStep) - 1]?.metrics);

  // Sync preferred speed & reduced-motion media query
  useEffect(() => {
    setSpeed(appState.preferences.speed || 1);
  }, [appState.preferences.speed]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(mq.matches);
    const handler = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    mq.addEventListener('change', handler);
    return () => mq.removeEventListener('change', handler);
  }, []);

  // Listen for mobile topbar menu trigger
  useEffect(() => {
    const onToggle = () => setDrawerOpen((o) => !o);
    window.addEventListener('archbook:toggle-drawer', onToggle);
    return () => window.removeEventListener('archbook:toggle-drawer', onToggle);
  }, []);

  // Persist visited step
  useEffect(() => {
    markStepVisited(slug, currentStep, totalSteps);
  }, [slug, currentStep, totalSteps]);

  const goToStep = useCallback(
    (target: number, pushUrl = true) => {
      const clamped = clampStep(target);
      setCurrentStep((prev) => {
        if (prev !== clamped) {
          setPrevStepIndex(prev);
        }
        return clamped;
      });
      const stepSpec = diagram.steps[clamped - 1];
      setSandboxActive(Boolean(stepSpec?.sandboxEnabled));
      if (pushUrl && typeof window !== 'undefined') {
        const nextUrl = `/lessons/${slug}/${clamped}`;
        if (window.location.pathname !== nextUrl) {
          window.history.pushState({ step: clamped }, '', nextUrl);
        }
      }
    },
    [diagram.steps, slug, totalSteps]
  );

  // Browser back/forward button sync
  useEffect(() => {
    const onPopState = () => {
      const match = window.location.pathname.match(/\/lessons\/[^/]+\/(\d+)/);
      if (match) {
        goToStep(Number(match[1]), false);
      }
    };
    window.addEventListener('popstate', onPopState);
    return () => window.removeEventListener('popstate', onPopState);
  }, [goToStep]);

  // Keyboard shortcuts: ArrowLeft / ArrowRight / Space
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName?.toLowerCase();
      if (tag === 'input' || tag === 'textarea' || tag === 'select' || target?.isContentEditable) {
        return;
      }
      if (e.metaKey || e.ctrlKey || e.altKey) return;

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        goToStep(currentStep + 1);
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        goToStep(currentStep - 1);
      } else if (e.key === ' ') {
        e.preventDefault();
        setPaused((p) => !p);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [currentStep, goToStep]);

  const stepSpec = diagram.steps[currentStep - 1] ?? diagram.steps[0];
  const prevStepSpec = prevStepIndex ? diagram.steps[prevStepIndex - 1] : undefined;
  const nextStepSpec = currentStep < totalSteps ? diagram.steps[currentStep] : undefined;

  const computedScene = useMemo(() => {
    if (sandboxActive && diagram.sandbox) {
      return diagram.sandbox.computeScene(stepSpec, sandboxState);
    }
    return {
      nodes: stepSpec.nodes,
      edges: stepSpec.edges,
      flows: stepSpec.flows,
      metrics: stepSpec.metrics
    };
  }, [diagram.sandbox, sandboxActive, sandboxState, stepSpec]);

  const metricsWithChanges = useMemo(() => {
    const baseline = sandboxActive ? prevMetricsRef.current : prevStepSpec?.metrics;
    const derived = deriveChangedMetrics(baseline, computedScene.metrics);
    prevMetricsRef.current = computedScene.metrics;
    return derived;
  }, [computedScene.metrics, prevStepSpec?.metrics, sandboxActive]);

  const handleSandboxChange = (key: string, value: number | string | boolean | string[]) => {
    setSandboxState((prev) => ({ ...prev, [key]: value }));
  };

  const handleToggleNodeKill = (nodeId: string) => {
    if (!diagram.sandbox) return;
    setSandboxActive(true);
    setSandboxState((prev) => {
      if (nodeId === 'cache' && 'cacheEnabled' in prev) {
        return { ...prev, cacheEnabled: !prev.cacheEnabled };
      }
      const current = Array.isArray(prev.killedNodes) ? (prev.killedNodes as string[]) : [];
      const exists = current.includes(nodeId);
      const next = exists ? current.filter((id) => id !== nodeId) : [...current, nodeId];
      return { ...prev, killedNodes: next };
    });
  };

  const handleCycleSpeed = () => {
    const idx = SPEED_OPTIONS.indexOf(speed as (typeof SPEED_OPTIONS)[number]);
    const nextSpeed = SPEED_OPTIONS[(idx + 1) % SPEED_OPTIONS.length];
    setSpeed(nextSpeed);
    setSpeedPreference(nextSpeed);
  };

  const visitedSteps = appState.completedSteps[slug] ?? [currentStep];

  return (
    <div className="flex min-h-0 flex-1">
      {/* Pane 1: Chapter Tree (Desktop left rail + Mobile slide-over drawer) */}
      <SidebarTree
        currentSlug={slug}
        mobileOpen={drawerOpen}
        onCloseMobile={() => setDrawerOpen(false)}
      />

      {/* Main Content Area (Scrollable cleanly for post-diagram accordions while keeping top workbench tight) */}
      <div className="thin-scroll min-w-0 flex-1 overflow-y-auto px-2.5 py-3 pb-20 sm:px-4 lg:pb-6">
        <div className="mx-auto max-w-[1380px]">
          {/* Compact Lesson Header */}
          <header className="mb-3 flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
            <div className="min-w-0">
              <div className="text-[11px] font-semibold text-[var(--muted)]">
                {mod ? `${mod.number}. ${mod.title}` : ui.sidebar.title} / {ui.lesson.lessonOf(lesson.order)}
              </div>
              <h1 className="mt-0.5 text-[22px] font-bold leading-tight tracking-tight text-[var(--ink)] sm:text-[26px]">
                {lesson.title}
              </h1>
              <p className="mt-0.5 mb-0 text-[12px] text-[var(--muted)]">{lesson.subtitle}</p>
            </div>

            <div className="flex shrink-0 flex-wrap items-center gap-1.5 text-[11px] font-semibold">
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--tone-warn-border)] bg-[var(--tone-warn-bg)] px-2.5 py-0.5 text-[var(--tone-warn-ink)]">
                <Clock className="h-3 w-3" />
                {lesson.duration}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--tone-good-border)] bg-[var(--tone-good-bg)] px-2.5 py-0.5 text-[var(--tone-good-ink)]">
                <BarChart3 className="h-3 w-3" />
                {ui.difficulties[lesson.difficulty]}
              </span>
              <span className="inline-flex items-center gap-1 rounded-full border border-[var(--tone-violet-border)] bg-[var(--tone-violet-bg)] px-2.5 py-0.5 text-[var(--tone-violet-ink)]">
                <ListOrdered className="h-3 w-3" />
                {ui.lesson.stepsTag(totalSteps)}
              </span>
            </div>
          </header>

          {/*
            Responsive Two-Column Interactive Workspace:
            - Desktop (lg+): [Short Step Guide 320px] | [Large Isometric Diagram + Timeline 1fr]
              (Combined with SidebarTree on the left = 3 panes!)
            - Mobile (<lg): Step Guide sits ABOVE the Diagram naturally in DOM order!
          */}
          <div className="grid grid-cols-1 gap-3 lg:grid-cols-[324px_minmax(0,1fr)] lg:items-start">
            {/* Pane 2: Short Step Guide (above diagram on mobile, middle pane on desktop) */}
            <div className="min-w-0">
              <StepGuide
                step={stepSpec}
                totalSteps={totalSteps}
                nextStepLabel={nextStepSpec?.shortLabel}
                nextLesson={nextLesson}
                objectives={lesson.objectives}
                locale={locale}
                onBack={() => goToStep(currentStep - 1)}
                onNext={() => goToStep(currentStep + 1)}
              />
            </div>

            {/* Pane 3: Large Isometric Diagram + Step Timeline */}
            <div className="notebook-sheet flex min-w-0 flex-col gap-2.5 p-2.5 sm:p-3">
              <DiagramStage
                nodes={computedScene.nodes}
                edges={computedScene.edges}
                flows={computedScene.flows}
                metrics={metricsWithChanges}
                legend={diagram.legend}
                paused={paused}
                speed={speed}
                replayNonce={replayNonce}
                reducedMotion={reducedMotion}
                locale={locale}
                sandbox={diagram.sandbox}
                sandboxActive={sandboxActive}
                sandboxState={sandboxState}
                onToggleSandbox={() => setSandboxActive((s) => !s)}
                onSandboxChange={handleSandboxChange}
                onSandboxReset={() =>
                  setSandboxState({ ...(diagram.sandbox?.initialState ?? {}) })
                }
                onToggleNodeKill={handleToggleNodeKill}
                onTogglePause={() => setPaused((p) => !p)}
                onReplay={() => {
                  setPaused(false);
                  setReplayNonce((n) => n + 1);
                }}
                onCycleSpeed={handleCycleSpeed}
              />

              <StepTimeline
                steps={diagram.steps}
                currentStep={currentStep}
                visitedSteps={visitedSteps}
                locale={locale}
                onSelectStep={(n) => goToStep(n)}
              />
            </div>
          </div>

          {/* After the Diagram (Collapsed by default) */}
          <PostDiagramDrawer data={localizedPost} locale={locale} />

          {/* Previous / Next Lesson Footer */}
          <nav
            aria-label={ui.lesson.nextLessonHeading}
            className="mt-6 flex flex-col gap-2 border-t border-[var(--line)] pt-4 sm:flex-row sm:items-center sm:justify-between"
          >
            {prevLesson ? (
              <a
                href={
                  prevLesson.status === 'published'
                    ? `/lessons/${prevLesson.slug}/1`
                    : `/lessons/${prevLesson.slug}`
                }
                className="notebook-card flex items-center gap-2.5 px-3.5 py-2.5 transition-colors hover:border-[var(--ink)]"
              >
                <ArrowLeft className="h-4 w-4 shrink-0 text-[var(--muted)]" />
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    {ui.lesson.prevLesson}
                  </div>
                  <div className="truncate text-[12px] font-bold text-[var(--ink)]">
                    {prevLesson.title}
                  </div>
                </div>
              </a>
            ) : (
              <span />
            )}

            {nextLesson && (
              <a
                href={
                  nextLesson.status === 'published'
                    ? `/lessons/${nextLesson.slug}/1`
                    : `/lessons/${nextLesson.slug}`
                }
                className="notebook-card flex items-center justify-end gap-2.5 px-3.5 py-2.5 text-right transition-colors hover:border-[var(--ink)]"
              >
                <div className="min-w-0">
                  <div className="text-[10px] uppercase tracking-wider text-[var(--muted)]">
                    {ui.lesson.nextLessonHeading}{' '}
                    {nextLesson.status !== 'published' ? ui.lesson.comingSoonTag : ''}
                  </div>
                  <div className="truncate text-[12px] font-bold text-[var(--ink)]">
                    {nextLesson.title}
                  </div>
                </div>
                <ArrowRight className="h-4 w-4 shrink-0 text-[var(--muted)]" />
              </a>
            )}
          </nav>
        </div>
      </div>

      {/* Mobile Sticky Bottom Step Bar */}
      <div className="fixed inset-x-0 bottom-0 z-20 flex items-center gap-2 border-t border-[var(--line-strong)] bg-[var(--paper)]/95 px-3 py-2 backdrop-blur-xs lg:hidden">
        <button
          type="button"
          onClick={() => goToStep(currentStep - 1)}
          disabled={currentStep <= 1}
          className="btn-secondary flex h-9 cursor-pointer items-center gap-1 rounded-[9px] px-3 text-[12px] font-semibold"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          <span>{ui.lesson.back}</span>
        </button>

        <button
          type="button"
          onClick={() => goToStep(currentStep + 1)}
          disabled={currentStep >= totalSteps}
          className="btn-pop flex h-9 flex-1 cursor-pointer items-center justify-between gap-2 rounded-[9px] px-3.5 text-[12px] font-bold"
        >
          <span className="truncate">
            {nextStepSpec ? ui.lesson.nextWithLabel(nextStepSpec.shortLabel) : ui.lesson.lessonComplete}
          </span>
          <ArrowRight className="h-3.5 w-3.5 shrink-0" />
        </button>
      </div>
    </div>
  );
}
