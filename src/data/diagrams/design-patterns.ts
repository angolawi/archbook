import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

const POS = {
  client: { gx: -3.1, gy: 2.8 },
  factory: { gx: -1.2, gy: 1.0 },
  decorator: { gx: 0.4, gy: -0.4 },
  stratA: { gx: -0.8, gy: -3.4 },
  stratB: { gx: 2.5, gy: -1.8 },
  observer: { gx: 2.8, gy: 2.0 },
  callout: { gx: -3.6, gy: -1.7 }
};

function computePatternsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const rail = String(state.rail ?? 'pix');
  const retryDec = Boolean(state.retryDecorator ?? true);
  const metricsDec = Boolean(state.metricsDecorator ?? true);
  const asyncEvents = Boolean(state.observerEvents ?? true);

  const decLayers = [retryDec ? 'Retry' : null, metricsDec ? 'Metrics' : null].filter(Boolean) as string[];
  const addedMs = (retryDec ? 2 : 0) + (metricsDec ? 1 : 0);
  const baseMs = rail === 'pix' ? 35 : rail === 'card' ? 120 : 65;
  const totalMs = baseMs + addedMs + (asyncEvents ? 3 : 85);

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'client',
      kind: 'client',
      label: 'Checkout',
      pos: POS.client,
      status: 'healthy',
      bottomPill: `rail: ${rail.toUpperCase()}`
    },
    {
      id: 'factory',
      kind: 'gateway',
      label: 'Rail\nFactory',
      pos: POS.factory,
      tone: 'amber',
      status: 'healthy',
      bottomPill: `picks ${rail}`
    },
    {
      id: 'decorator',
      kind: 'server',
      label: decLayers.length > 0 ? 'Decorator\nStack' : 'Direct\nCall',
      pos: POS.decorator,
      tone: decLayers.length > 0 ? 'teal' : 'stone',
      status: 'healthy',
      badge:
        decLayers.length > 0
          ? { text: decLayers.join(' + '), tone: 'ok' }
          : { text: 'no resilience wrap', tone: 'warn' }
    },
    {
      id: 'strat-a',
      kind: 'server',
      label: 'Pix\nStrategy',
      pos: POS.stratA,
      tone: 'green',
      status: rail === 'pix' ? 'healthy' : 'idle',
      badge: rail === 'pix' ? { text: 'active (35 ms)', tone: 'ok' } : undefined
    },
    {
      id: 'strat-b',
      kind: 'server',
      label: rail === 'boleto' ? 'Boleto\nStrategy' : 'Card\nStrategy',
      pos: POS.stratB,
      tone: 'blue',
      status: rail !== 'pix' ? 'healthy' : 'idle',
      badge: rail !== 'pix' ? { text: `active (${baseMs} ms)`, tone: 'ok' } : undefined
    },
    {
      id: 'observer',
      kind: 'queue',
      label: asyncEvents ? 'Domain\nEvents' : 'Sync\nHooks',
      pos: POS.observer,
      tone: asyncEvents ? 'violet' : 'rose',
      status: asyncEvents ? 'healthy' : 'warning',
      badge: asyncEvents ? { text: 'Observer + Kafka', tone: 'ok' } : { text: '+85 ms blocking', tone: 'warn' }
    }
  ];

  const activeStratId = rail === 'pix' ? 'strat-a' : 'strat-b';

  const edges: DiagramEdgeSpec[] = [
    { id: 'c-f', from: 'client', to: 'factory' },
    { id: 'f-d', from: 'factory', to: 'decorator' },
    { id: 'd-a', from: 'decorator', to: 'strat-a', via: [{ gx: -0.9, gy: -1.4 }], style: activeStratId === 'strat-a' ? 'solid' : 'dashed' },
    { id: 'd-b', from: 'decorator', to: 'strat-b', style: activeStratId === 'strat-b' ? 'solid' : 'dashed' },
    { id: 'd-o', from: 'decorator', to: 'observer', via: [{ gx: 1.8, gy: 0.9 }], style: asyncEvents ? 'dashed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'dp-1', edgeIds: ['c-f', 'f-d', activeStratId === 'strat-a' ? 'd-a' : 'd-b'], kind: 'request', ratePerSec: 1.0 },
    { id: 'dp-2', edgeIds: ['d-o'], kind: asyncEvents ? 'event' : 'heavy', ratePerSec: 0.85, phaseOffset: 0.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'lat', label: 'TOTAL P95', value: `${totalMs} ms`, tone: totalMs <= 140 ? 'good' : 'warn' },
    { id: 'dec', label: 'DECORATORS', value: `${decLayers.length} layers`, tone: decLayers.length > 0 ? 'good' : 'warn' },
    { id: 'obs', label: 'SIDE EFFECTS', value: asyncEvents ? 'decoupled' : 'sync coupled', tone: asyncEvents ? 'good' : 'bad' },
    { id: 'ext', label: 'EXTENSIBILITY', value: 'pluggable', tone: 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const DESIGN_PATTERNS_DIAGRAM: LessonDiagramSpec = {
  slug: 'design-patterns',
  legend: ['request', 'heavy', 'event', 'response'],
  sandbox: {
    hint: 'Swap payment Strategy, stack Resilience/Metrics Decorators, and toggle Observer events on Kafka.',
    initialState: {
      rail: 'pix',
      retryDecorator: true,
      metricsDecorator: true,
      observerEvents: true
    },
    controls: [
      {
        id: 'rail',
        kind: 'select',
        label: 'Strategy Rail',
        defaultValue: 'pix',
        options: [
          { value: 'pix', label: 'Pix (Instant 35 ms)' },
          { value: 'card', label: 'Credit Card (120 ms)' },
          { value: 'boleto', label: 'Boleto (65 ms)' }
        ]
      },
      { id: 'retryDecorator', kind: 'toggle', label: 'Retry Decorator', defaultValue: true },
      { id: 'metricsDecorator', kind: 'toggle', label: 'Metrics Decorator', defaultValue: true },
      { id: 'observerEvents', kind: 'toggle', label: 'Observer / Events', defaultValue: true }
    ],
    computeScene: computePatternsSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Tangled code',
      badge: 'PROBLEM',
      title: 'Business rules mixed with retries, logging & notifications',
      summary: [
        'One payment method mixes Pix signature logic, retry loops, Micrometer timers, fraud alerts, and receipt emails in nested try/catch blocks.',
        'You cannot reuse the retry policy for Boleto or test fee calculation without mocking five unrelated subsystems.'
      ],
      completedObjectives: [],
      metrics: [
        { id: 'lat', label: 'CONCERNS', value: '5 mixed', tone: 'bad' },
        { id: 'ext', label: 'REUSE', value: 'copy-paste', tone: 'bad' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Checkout', pos: POS.client, status: 'healthy' },
        { id: 'decorator', kind: 'server', label: 'Monolith\nMethod', pos: POS.decorator, tone: 'rose', status: 'overloaded', badge: { text: 'if/else + retry + email', tone: 'danger' } }
      ],
      edges: [{ id: 'c-d', from: 'client', to: 'decorator' }],
      flows: [{ id: 'p1', edgeIds: ['c-d'], kind: 'heavy', ratePerSec: 1.0 }]
    },
    {
      step: 2,
      shortLabel: 'Strategy',
      badge: 'SOLUTION',
      title: 'Strategy swaps algorithms without touching callers',
      summary: [
        'Extract each payment rail (PixStrategy, CardStrategy, BoletoStrategy) behind a common PaymentGateway interface.',
        'The checkout orchestrator invokes gateway.charge(cmd) blindly — each strategy encapsulates its own protocol, signing, and fee math.'
      ],
      changes: [
        { op: '+', text: 'Interchangeable PaymentGateway strategies' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'lat', label: 'PATTERN', value: 'Strategy', tone: 'good' },
        { id: 'ext', label: 'BRANCHING', value: 'eliminated', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Checkout', pos: POS.client, status: 'healthy' },
        { id: 'decorator', kind: 'gateway', label: 'Gateway\nInterface', pos: POS.decorator, tone: 'teal', status: 'healthy' },
        { id: 'strat-a', kind: 'server', label: 'Pix\nStrategy', pos: POS.stratA, tone: 'green', status: 'healthy' },
        { id: 'strat-b', kind: 'server', label: 'Card\nStrategy', pos: POS.stratB, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'c-d', from: 'client', to: 'decorator' },
        { id: 'd-a', from: 'decorator', to: 'strat-a', via: [{ gx: -0.9, gy: -1.4 }] },
        { id: 'd-b', from: 'decorator', to: 'strat-b' }
      ],
      flows: [
        { id: 'p2-a', edgeIds: ['c-d', 'd-a'], kind: 'request', ratePerSec: 0.8 },
        { id: 'p2-b', edgeIds: ['c-d', 'd-b'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.5 }
      ]
    },
    {
      step: 3,
      shortLabel: 'Factory',
      badge: 'TECHNIQUE',
      title: 'Factory centralizes selection & construction',
      summary: [
        'A PaymentGatewayFactory maps runtime metadata (country, currency, method) to the right Strategy bean.',
        'Callers never inspect environment configs or call new PixStrategy(...) — selection rules stay in one testable class.'
      ],
      changes: [{ op: '+', text: 'Factory resolves method + currency → Strategy' }],
      completedObjectives: [0],
      metrics: [
        { id: 'lat', label: 'PATTERN', value: 'Factory', tone: 'good' },
        { id: 'ext', label: 'CREATION', value: 'centralized', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Checkout', pos: POS.client, status: 'healthy', bottomPill: 'BRL + PIX' },
        { id: 'factory', kind: 'gateway', label: 'Rail\nFactory', pos: POS.factory, tone: 'amber', status: 'healthy', badge: { text: 'selects bean', tone: 'ok' } },
        { id: 'strat-a', kind: 'server', label: 'Pix\nStrategy', pos: POS.stratA, tone: 'green', status: 'healthy' },
        { id: 'strat-b', kind: 'server', label: 'Card\nStrategy', pos: POS.stratB, tone: 'blue', status: 'idle' }
      ],
      edges: [
        { id: 'c-f', from: 'client', to: 'factory' },
        { id: 'f-a', from: 'factory', to: 'strat-a', via: [{ gx: -0.9, gy: -1.4 }] },
        { id: 'f-b', from: 'factory', to: 'strat-b', style: 'dashed' }
      ],
      flows: [{ id: 'p3', edgeIds: ['c-f', 'f-a'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 4,
      shortLabel: 'Inheritance',
      badge: 'PROBLEM',
      title: 'Why subclassing cross-cutting features explodes',
      summary: [
        'Need Retrying + Timed + Audited Pix, Card, and Boleto gateways? Inheritance explodes into 2³ × 3 = 24 rigid subclasses like RetryingTimedPixGateway.',
        'We need to compose cross-cutting middleware dynamically without subclassing.'
      ],
      callout: {
        kind: 'warn',
        label: 'Composition over inheritance',
        text: 'Whenever features combine independently (logging × retries × caching × metrics), inheritance creates combinatorial bloat.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'lat', label: 'SUBCLASSES', value: '24 classes!', tone: 'bad' },
        { id: 'ext', label: 'MAINTAINABILITY', value: 'brittle', tone: 'bad' }
      ],
      nodes: [
        { id: 'decorator', kind: 'server', label: 'RetryingTimed\nPixGateway', pos: POS.decorator, tone: 'rose', status: 'warning', badge: { text: 'class explosion', tone: 'danger' } },
        {
          id: 'exp-card',
          kind: 'callout-card',
          label: 'Inheritance Explosion',
          pos: POS.callout,
          cardLines: [
            { text: 'RetryingPixGateway' },
            { text: 'TimedRetryingPixGateway' },
            { text: 'AuditedTimedRetryingCard…', highlight: true }
          ]
        }
      ],
      edges: [],
      flows: []
    },
    {
      step: 5,
      shortLabel: 'Decorator',
      badge: 'SOLUTION',
      title: 'Decorator stacks cross-cutting behavior cleanly',
      summary: [
        'A Decorator implements the exact same PaymentGateway interface and wraps another PaymentGateway inside it.',
        'Stack MetricsDecorator(RetryDecorator(PixStrategy)) to add telemetry and resilience to any rail with zero changes to PixStrategy.'
      ],
      changes: [
        { op: '+', text: 'Composable Metrics + Retry decorators' },
        { op: '~', text: '24 subclasses collapsed into 2 reusable wrappers' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'lat', label: 'PATTERN', value: 'Decorator', tone: 'good' },
        { id: 'dec', label: 'WRAPPERS', value: '2 reusable', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Checkout', pos: POS.client, status: 'healthy' },
        { id: 'factory', kind: 'gateway', label: 'Metrics\nDecorator', pos: POS.factory, tone: 'teal', status: 'healthy' },
        { id: 'decorator', kind: 'gateway', label: 'Retry\nDecorator', pos: POS.decorator, tone: 'amber', status: 'healthy' },
        { id: 'strat-a', kind: 'server', label: 'Pix\nStrategy', pos: POS.stratA, tone: 'green', status: 'healthy', badge: { text: 'pure rail logic', tone: 'ok' } }
      ],
      edges: [
        { id: 'c-f', from: 'client', to: 'factory' },
        { id: 'f-d', from: 'factory', to: 'decorator' },
        { id: 'd-a', from: 'decorator', to: 'strat-a', via: [{ gx: -0.9, gy: -1.4 }] }
      ],
      flows: [{ id: 'p5', edgeIds: ['c-f', 'f-d', 'd-a'], kind: 'request', ratePerSec: 1.0 }]
    },
    {
      step: 6,
      shortLabel: 'Adapter',
      badge: 'TECHNIQUE',
      title: 'Adapter translates messy partner SDKs into your domain',
      summary: [
        'Third-party APIs speak XML, snake_case, and vendor error codes. An Adapter wraps the vendor SDK and implements your clean PaymentGateway interface.',
        'If the partner changes v2 field names, only the Adapter changes — your domain stays untouched.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'lat', label: 'PATTERN', value: 'Adapter', tone: 'good' },
        { id: 'ext', label: 'VENDOR LEAK', value: '0%', tone: 'good' }
      ],
      nodes: [
        { id: 'decorator', kind: 'server', label: 'Domain\nCore', pos: POS.decorator, tone: 'blue', status: 'healthy' },
        { id: 'strat-a', kind: 'gateway', label: 'Bank API\nAdapter', pos: POS.stratA, tone: 'teal', status: 'healthy', badge: { text: 'translates ISO20022', tone: 'ok' } },
        { id: 'strat-b', kind: 'server', label: 'Legacy\nBank XML', pos: POS.stratB, tone: 'stone', status: 'healthy' }
      ],
      edges: [
        { id: 'd-a', from: 'decorator', to: 'strat-a', via: [{ gx: -0.9, gy: -1.4 }] },
        { id: 'a-b', from: 'strat-a', to: 'strat-b', label: 'XML/mTLS' }
      ],
      flows: [{ id: 'p6', edgeIds: ['d-a', 'a-b'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 7,
      shortLabel: 'Observer',
      badge: 'SOLUTION',
      title: 'Observer & Domain Events decouple post-payment work',
      summary: [
        'Instead of Checkout calling ReceiptMailer, LoyaltyService, and FraudAnalytics directly, it publishes one PaymentApproved event.',
        'Spring ApplicationEventPublisher (in-process) or Kafka (cross-service) fans out to subscribers without Checkout knowing who listens.'
      ],
      changes: [
        { op: '+', text: 'Observer / Domain Event fan-out' },
        { op: '~', text: 'Zero direct coupling to downstream listeners' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'lat', label: 'PATTERN', value: 'Observer', tone: 'good' },
        { id: 'obs', label: 'LISTENERS', value: 'decoupled', tone: 'good' }
      ],
      nodes: [
        { id: 'decorator', kind: 'server', label: 'Payments\nService', pos: POS.decorator, tone: 'blue', status: 'healthy' },
        { id: 'observer', kind: 'queue', label: 'Event\nPublisher', pos: POS.observer, tone: 'violet', status: 'healthy', bottomPill: 'PaymentApproved' },
        { id: 'strat-a', kind: 'server', label: 'Receipts', pos: POS.stratA, tone: 'green', status: 'healthy' },
        { id: 'strat-b', kind: 'server', label: 'Loyalty', pos: POS.stratB, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'd-o', from: 'decorator', to: 'observer', via: [{ gx: 1.8, gy: 0.9 }] },
        { id: 'o-a', from: 'observer', to: 'strat-a', via: [{ gx: 0.6, gy: -0.4 }], style: 'dashed' },
        { id: 'o-b', from: 'observer', to: 'strat-b', style: 'dashed' }
      ],
      flows: [
        { id: 'p7-1', edgeIds: ['d-o', 'o-a'], kind: 'event', ratePerSec: 0.8 },
        { id: 'p7-2', edgeIds: ['d-o', 'o-b'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.45 }
      ]
    },
    {
      step: 8,
      shortLabel: 'Chain',
      badge: 'TECHNIQUE',
      title: 'Chain of Responsibility powers HTTP filters & validators',
      summary: [
        'Spring Security filters and payment fraud pipelines link independent handlers: AuthCheck → RateLimit → FraudScore → Charge.',
        'Any step can short-circuit early with 401/403/429 without the remaining steps ever executing.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'lat', label: 'PATTERN', value: 'Chain', tone: 'good' },
        { id: 'ext', label: 'SHORT-CIRCUIT', value: 'fail fast', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Request', pos: POS.client, status: 'healthy' },
        { id: 'factory', kind: 'gateway', label: 'Auth\nFilter', pos: POS.factory, tone: 'amber', status: 'healthy' },
        { id: 'decorator', kind: 'gateway', label: 'Fraud\nCheck', pos: POS.decorator, tone: 'teal', status: 'healthy' },
        { id: 'strat-b', kind: 'server', label: 'Charge\nHandler', pos: POS.stratB, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'c-f', from: 'client', to: 'factory' },
        { id: 'f-d', from: 'factory', to: 'decorator' },
        { id: 'd-b', from: 'decorator', to: 'strat-b' }
      ],
      flows: [{ id: 'p8', edgeIds: ['c-f', 'f-d', 'd-b'], kind: 'request', ratePerSec: 1.0 }]
    },
    {
      step: 9,
      shortLabel: 'Java 21',
      badge: 'INSIGHT',
      title: 'Modern Java replaces clunky patterns with records & sealed types',
      summary: [
        'You rarely need verbose Visitor hierarchies or boilerplate Builders in Java 21: sealed interfaces + pattern matching switch give exhaustive compile-time checks.',
        'Use classic GoF patterns where runtime polymorphism and Spring composition genuinely shine — never for nostalgia.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'lat', label: 'JAVA 21', value: 'sealed + record', tone: 'good' },
        { id: 'ext', label: 'EXHAUSTIVE', value: 'compiler check', tone: 'good' }
      ],
      nodes: [
        { id: 'decorator', kind: 'server', label: 'Domain\nModel', pos: POS.decorator, tone: 'blue', status: 'healthy' },
        {
          id: 'j21',
          kind: 'callout-card',
          label: 'Modern Java Pattern Map',
          pos: POS.callout,
          cardLines: [
            { text: 'Strategy   → @Component beans', highlight: true },
            { text: 'Decorator  → Resilience4j / AOP' },
            { text: 'Visitor    → sealed switch' },
            { text: 'Observer   → @EventListener / Kafka' }
          ]
        }
      ],
      edges: [],
      flows: []
    },
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Play: compose Strategy, Decorators & Observer events',
      summary: [
        'Swap between Pix, Card, and Boleto strategies, toggle Retry and Metrics decorators, and switch Observer events between async Kafka and blocking sync hooks.',
        'Watch how clean composition keeps the core checkout flow unchanged while shifting latency and resilience characteristics.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'Strategy swaps algorithms · Factory selects them · Decorator stacks resilience/telemetry · Adapter isolates vendor SDKs · Observer decouples side effects.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'lat', label: 'TOTAL P95', value: '41 ms', tone: 'good' },
        { id: 'dec', label: 'DECORATORS', value: '2 layers', tone: 'good' },
        { id: 'obs', label: 'SIDE EFFECTS', value: 'decoupled', tone: 'good' },
        { id: 'ext', label: 'EXTENSIBILITY', value: 'pluggable', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Checkout', pos: POS.client, status: 'healthy', bottomPill: 'rail: PIX' },
        { id: 'factory', kind: 'gateway', label: 'Rail\nFactory', pos: POS.factory, tone: 'amber', status: 'healthy', bottomPill: 'picks pix' },
        { id: 'decorator', kind: 'server', label: 'Decorator\nStack', pos: POS.decorator, tone: 'teal', status: 'healthy', badge: { text: 'Retry + Metrics', tone: 'ok' } },
        { id: 'strat-a', kind: 'server', label: 'Pix\nStrategy', pos: POS.stratA, tone: 'green', status: 'healthy', badge: { text: 'active (35 ms)', tone: 'ok' } },
        { id: 'strat-b', kind: 'server', label: 'Card\nStrategy', pos: POS.stratB, tone: 'blue', status: 'idle' },
        { id: 'observer', kind: 'queue', label: 'Domain\nEvents', pos: POS.observer, tone: 'violet', status: 'healthy', badge: { text: 'Observer + Kafka', tone: 'ok' } }
      ],
      edges: [
        { id: 'c-f', from: 'client', to: 'factory' },
        { id: 'f-d', from: 'factory', to: 'decorator' },
        { id: 'd-a', from: 'decorator', to: 'strat-a', via: [{ gx: -0.9, gy: -1.4 }] },
        { id: 'd-b', from: 'decorator', to: 'strat-b', style: 'dashed' },
        { id: 'd-o', from: 'decorator', to: 'observer', via: [{ gx: 1.8, gy: 0.9 }], style: 'dashed' }
      ],
      flows: [
        { id: 'p10-1', edgeIds: ['c-f', 'f-d', 'd-a'], kind: 'request', ratePerSec: 1.0 },
        { id: 'p10-2', edgeIds: ['d-o'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.4 }
      ]
    }
  ]
};
