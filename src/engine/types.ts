export type NodeKind =
  | 'users'
  | 'client'
  | 'server'
  | 'load-balancer'
  | 'database'
  | 'cache'
  | 'queue'
  | 'orchestrator'
  | 'gateway'
  | 'callout-card';

export type NodeStatus = 'healthy' | 'warning' | 'overloaded' | 'down' | 'draining' | 'idle';

export type NodeTone = 'blue' | 'amber' | 'green' | 'violet' | 'rose' | 'stone' | 'teal';

export type PacketKind =
  | 'request'
  | 'heavy'
  | 'response'
  | 'health'
  | 'fail'
  | 'cache-hit'
  | 'cache-miss'
  | 'event'
  | 'compensate';

export type StepBadge =
  | 'PROBLEM'
  | 'SOLUTION'
  | 'TECHNIQUE'
  | 'TRADE-OFF'
  | 'INSIGHT'
  | 'PLAYGROUND'
  | 'RECAP';

export type MetricTone = 'neutral' | 'good' | 'warn' | 'bad';

export interface IsoCoord {
  gx: number;
  gy: number;
  gz?: number;
}

export interface NodeMeter {
  label?: string;
  value: number; // 0..100
  display?: string;
}

export interface NodeBadge {
  text: string;
  tone?: 'neutral' | 'warn' | 'danger' | 'ok';
  position?: 'top' | 'bottom';
}

export interface DiagramNodeSpec {
  id: string;
  kind: NodeKind;
  label: string;
  sublabel?: string;
  pos: IsoCoord;
  tone?: NodeTone;
  status?: NodeStatus;
  meter?: NodeMeter;
  badge?: NodeBadge;
  bottomPill?: string;
  cardLines?: Array<{ text: string; highlight?: boolean }>;
  interactiveKill?: boolean; // Clicking node toggles alive/dead in sandbox
}

export interface DiagramEdgeSpec {
  id: string;
  from: string;
  to: string;
  via?: IsoCoord[];
  style?: 'solid' | 'dashed' | 'severed';
  bidirectional?: boolean;
  label?: string;
}

export interface PacketFlowSpec {
  id: string;
  edgeIds: string[];
  kind: PacketKind;
  ratePerSec: number; // packets per second at 1x speed
  phaseOffset?: number; // 0..1
  failAtProgress?: number; // 0.1..0.98 — spawns red X burst
}

export interface MetricCardSpec {
  id: string;
  label: string;
  value: string;
  tone?: MetricTone;
  changed?: boolean;
}

export interface LessonStepSpec {
  step: number;
  shortLabel: string;
  badge: StepBadge;
  title: string;
  summary: string[]; // Max 3 sentences total
  callout?: {
    kind: 'warn' | 'tip' | 'insight';
    label: string;
    text: string;
  };
  changes?: Array<{ op: '+' | '-' | '~'; text: string }>;
  completedObjectives?: number[]; // Indices of lesson objectives mastered up to this step
  metrics: MetricCardSpec[];
  nodes: DiagramNodeSpec[];
  edges: DiagramEdgeSpec[];
  flows: PacketFlowSpec[];
  sandboxEnabled?: boolean;
}

export type SandboxControl =
  | {
      id: string;
      kind: 'slider';
      label: string;
      min: number;
      max: number;
      step: number;
      unit: string;
      defaultValue: number;
    }
  | {
      id: string;
      kind: 'select';
      label: string;
      options: Array<{ value: string; label: string }>;
      defaultValue: string;
    }
  | {
      id: string;
      kind: 'toggle';
      label: string;
      defaultValue: boolean;
    }
  | {
      id: string;
      kind: 'stepper';
      label: string;
      min: number;
      max: number;
      defaultValue: number;
    }
  | {
      id: string;
      kind: 'node-kill';
      label: string;
      targets: Array<{ id: string; label: string }>;
    };

export type SandboxState = Record<string, number | string | boolean | string[]>;

export interface SandboxDefinition {
  hint: string;
  controls: SandboxControl[];
  initialState: SandboxState;
  computeScene: (
    baseStep: LessonStepSpec,
    state: SandboxState
  ) => Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'>;
}

export interface LessonDiagramSpec {
  slug: string;
  legend: PacketKind[];
  steps: LessonStepSpec[];
  sandbox?: SandboxDefinition;
}

export function deriveChangedMetrics(
  prevMetrics: MetricCardSpec[] | undefined,
  currentMetrics: MetricCardSpec[]
): MetricCardSpec[] {
  if (!prevMetrics) return currentMetrics;
  const prevById = new Map(prevMetrics.map((m) => [m.id, m.value]));
  return currentMetrics.map((m) => {
    if (typeof m.changed === 'boolean') return m;
    const prevVal = prevById.get(m.id);
    return {
      ...m,
      changed: prevVal !== undefined && prevVal !== m.value
    };
  });
}
