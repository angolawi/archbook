import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Coordinates project into DiagramStage viewBox="-415 -220 830 440"
// via isoToScreen: x = (gx - gy) * 44, y = (gx + gy) * 23.
// Every simultaneous pair is spaced > 2.2 grid units apart with generous badge/pill margins.
const POS = {
  // Step 1: Direct cascade without Circuit Breaker
  s1Users: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  s1Checkout: { gx: -0.4, gy: 0.4 }, // (-35.2, 0)
  s1Fraud: { gx: 1.8, gy: -4.4 }, // (+272.8, -59.8)
  s1Catalog: { gx: 4.4, gy: -1.2 }, // (+246.4, +73.6)

  // Steps 2–7 & Step 10 (Sandbox): Checkout -> Circuit Breaker -> Fraud / Fallback
  users: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  checkout: { gx: -0.9, gy: 0.9 }, // (-79.2, 0)
  breaker: { gx: 1.0, gy: -1.0 }, // (+88, 0)
  fraud: { gx: 1.8, gy: -4.4 }, // (+272.8, -59.8)
  fallback: { gx: 4.6, gy: -1.0 }, // (+246.4, +82.8)
  windowCardTop: { gx: -2.6, gy: -2.6 }, // (0, -119.6)
  windowCardBot: { gx: 2.0, gy: 2.2 }, // (-8.8, +96.6)

  // Step 8: 4xx ignored vs slow 200 OK brownout counted
  s8BadInput: { gx: -4.4, gy: 0.4 }, // (-211.2, -92)
  s8SlowReq: { gx: -0.4, gy: 4.4 }, // (-211.2, +92)
  s8Breaker: { gx: 0, gy: 0 }, // (0, 0)
  s8Ignore: { gx: 0.4, gy: -4.4 }, // (+211.2, -92)
  s8SlowCount: { gx: 4.4, gy: -0.4 }, // (+211.2, +92)

  // Step 9: Sliding windows (top cards) + Resilience4j decorator order (bottom chain)
  s9CardCount: { gx: -4.3, gy: 0.0 }, // (-189.2, -98.9)
  s9CardTime: { gx: 0.0, gy: -4.3 }, // (+189.2, -98.9)
  s9Bulkhead: { gx: -1.1, gy: 4.5 }, // (-246.4, +78.2)
  s9Cb: { gx: 0.7, gy: 2.7 }, // (-88, +78.2)
  s9TimeLimiter: { gx: 2.7, gy: 0.7 }, // (+88, +78.2)
  s9Retry: { gx: 4.5, gy: -1.1 } // (+246.4, +78.2)
};

function makeUsers(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'users',
    kind: 'users',
    label: 'Users\nCheckout',
    pos: POS.users,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeCheckout(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'checkout',
    kind: 'server',
    label: 'Checkout\nAPI',
    pos: POS.checkout,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeBreaker(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'breaker',
    kind: 'gateway',
    label: 'Circuit\nBreaker',
    pos: POS.breaker,
    tone: 'teal',
    status: 'healthy',
    ...overrides
  };
}

function makeFraud(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'fraud',
    kind: 'server',
    label: 'Fraud\nPartner',
    pos: POS.fraud,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function makeFallback(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'fallback',
    kind: 'cache',
    label: 'Fallback\nRules',
    pos: POS.fallback,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function computeCircuitBreakerSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const partnerHealth = String(state.partnerHealth ?? 'hard-503');
  const breakerEnabled = Boolean(state.breakerEnabled ?? true);
  const slowCallDetection = Boolean(state.slowCallDetection ?? true);
  const fallbackEnabled = Boolean(state.fallbackEnabled ?? true);
  const cooldownElapsed = Boolean(state.cooldownElapsed ?? false);

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];
  let metrics: MetricCardSpec[];

  // Regime 1: Circuit Breaker BYPASSED
  if (!breakerEnabled) {
    if (partnerHealth === 'healthy') {
      nodes = [
        makeUsers({
          tone: 'green',
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: '28 ms p95'
        }),
        makeCheckout({
          tone: 'blue',
          status: 'healthy',
          meter: { value: 22, display: '22%' },
          badge: { text: '44/200 threads', tone: 'ok' },
          bottomPill: 'healthy pool'
        }),
        makeBreaker({
          tone: 'stone',
          status: 'idle',
          badge: { text: 'BYPASSED', tone: 'neutral' },
          bottomPill: 'no protection'
        }),
        makeFraud({
          tone: 'green',
          status: 'healthy',
          badge: { text: '20 ms · 200', tone: 'ok' },
          bottomPill: 'healthy'
        })
      ];

      edges = [
        { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', style: 'dashed' },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', bidirectional: true }
      ];

      flows = [
        { id: 'sb-ok', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'request', ratePerSec: 1.0 }
      ];

      metrics = [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'BYPASSED', tone: 'neutral' },
        { id: 'p95', label: 'CHECKOUT P95', value: '28 ms', tone: 'good' },
        { id: 'threads', label: 'THREAD POOL', value: '22% (44/200)', tone: 'good' },
        { id: 'ux', label: 'USER OUTCOME', value: '200 OK', tone: 'good' }
      ];
      return { nodes, edges, flows, metrics };
    }

    if (partnerHealth === 'slow-brownout') {
      nodes = [
        makeUsers({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '504 Timeout!', tone: 'danger' },
          bottomPill: 'checkout stalls'
        }),
        makeCheckout({
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 98, display: '98%' },
          badge: { text: '196/200 stuck!', tone: 'danger' },
          bottomPill: 'threads starved'
        }),
        makeBreaker({
          tone: 'stone',
          status: 'idle',
          badge: { text: 'BYPASSED', tone: 'danger' },
          bottomPill: 'disabled'
        }),
        makeFraud({
          tone: 'amber',
          status: 'overloaded',
          badge: { text: '2.5 s · 200 OK', tone: 'danger' },
          bottomPill: 'slow brownout'
        })
      ];

      edges = [
        { id: 'u-chk', from: 'users', to: 'checkout' },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', style: 'dashed' },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', label: '2.5 s hang' }
      ];

      flows = [
        { id: 'sb-hang', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'heavy', ratePerSec: 0.45 },
        { id: 'sb-drop', edgeIds: ['u-chk'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.85, phaseOffset: 0.4 }
      ];

      metrics = [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'BYPASSED', tone: 'bad' },
        { id: 'p95', label: 'CHECKOUT P95', value: '2.5 s', tone: 'bad' },
        { id: 'threads', label: 'THREAD POOL', value: '98% (196/200)', tone: 'bad' },
        { id: 'ux', label: 'USER OUTCOME', value: '504 Thread Exhaustion!', tone: 'bad' }
      ];
      return { nodes, edges, flows, metrics };
    }

    // BYPASSED + hard-503
    nodes = [
      makeUsers({
        tone: fallbackEnabled ? 'amber' : 'rose',
        status: fallbackEnabled ? 'warning' : 'overloaded',
        badge: { text: fallbackEnabled ? '1.8 s Degraded' : '504 / 503 Storm', tone: 'danger' },
        bottomPill: fallbackEnabled ? 'waited on dead API' : 'full outage'
      }),
      makeCheckout({
        tone: 'rose',
        status: 'overloaded',
        meter: { value: 94, display: '94%' },
        badge: { text: '188/200 stuck!', tone: 'danger' },
        bottomPill: 'pile-up'
      }),
      makeBreaker({
        tone: 'stone',
        status: 'idle',
        badge: { text: 'BYPASSED', tone: 'danger' },
        bottomPill: 'disabled'
      }),
      makeFraud({
        tone: 'rose',
        status: 'down',
        badge: { text: '80% HTTP 503', tone: 'danger' },
        bottomPill: 'hammered!'
      })
    ];

    edges = [
      { id: 'u-chk', from: 'users', to: 'checkout' },
      { id: 'chk-cb', from: 'checkout', to: 'breaker', style: 'dashed' },
      { id: 'cb-fraud', from: 'breaker', to: 'fraud', label: '80% 503' }
    ];

    flows = [
      { id: 'sb-fail', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.92 }
    ];

    if (fallbackEnabled) {
      nodes.push(
        makeFallback({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'late fallback', tone: 'warn' },
          bottomPill: 'after timeout'
        })
      );
      edges.push({ id: 'cb-fb', from: 'breaker', to: 'fallback', style: 'dashed' });
      flows.push({ id: 'sb-fb-late', edgeIds: ['cb-fb'], kind: 'cache-hit', ratePerSec: 0.45, phaseOffset: 0.5 });
    }

    metrics = [
      { id: 'cb-state', label: 'BREAKER STATE', value: 'BYPASSED', tone: 'bad' },
      { id: 'p95', label: 'CHECKOUT P95', value: '1.8 s', tone: 'bad' },
      { id: 'threads', label: 'THREAD POOL', value: '94% (188/200)', tone: 'bad' },
      {
        id: 'ux',
        label: 'USER OUTCOME',
        value: fallbackEnabled ? '200 Degraded' : '504 Thread Exhaustion!',
        tone: fallbackEnabled ? 'warn' : 'bad'
      }
    ];
    return { nodes, edges, flows, metrics };
  }

  // Regime 2: Breaker ENABLED + Partner HEALTHY
  if (partnerHealth === 'healthy') {
    const healed = cooldownElapsed;
    nodes = [
      makeUsers({
        tone: 'green',
        badge: { text: '200 OK', tone: 'ok' },
        bottomPill: '28 ms p95'
      }),
      makeCheckout({
        tone: 'blue',
        status: 'healthy',
        meter: { value: 22, display: '22%' },
        badge: { text: '44/200 threads', tone: 'ok' },
        bottomPill: 'healthy pool'
      }),
      makeBreaker({
        tone: 'green',
        status: 'healthy',
        badge: { text: healed ? 'CLOSED (Healed ✓)' : 'CLOSED · 0% err', tone: 'ok' },
        bottomPill: healed ? '5/5 probes ok' : 'window healthy'
      }),
      makeFraud({
        tone: 'green',
        status: 'healthy',
        badge: { text: '20 ms · 200', tone: 'ok' },
        bottomPill: 'healthy'
      })
    ];

    edges = [
      { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
      { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
      { id: 'cb-fraud', from: 'breaker', to: 'fraud', bidirectional: true }
    ];

    flows = [
      { id: 'sb-ok', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'response', ratePerSec: 1.05 }
    ];

    metrics = [
      { id: 'cb-state', label: 'BREAKER STATE', value: 'CLOSED', tone: 'good' },
      { id: 'p95', label: 'CHECKOUT P95', value: '28 ms', tone: 'good' },
      { id: 'threads', label: 'THREAD POOL', value: '22% (44/200)', tone: 'good' },
      { id: 'ux', label: 'USER OUTCOME', value: '200 OK', tone: 'good' }
    ];
    return { nodes, edges, flows, metrics };
  }

  // Regime 3: Breaker ENABLED + Slow Brownout + Slow Call Detection OFF (Blind!)
  if (partnerHealth === 'slow-brownout' && !slowCallDetection) {
    nodes = [
      makeUsers({
        tone: 'rose',
        status: 'overloaded',
        badge: { text: '504 Timeout!', tone: 'danger' },
        bottomPill: '2.5 s stalls'
      }),
      makeCheckout({
        tone: 'rose',
        status: 'overloaded',
        meter: { value: 98, display: '98%' },
        badge: { text: '196/200 stuck!', tone: 'danger' },
        bottomPill: 'threads starved'
      }),
      makeBreaker({
        tone: 'amber',
        status: 'warning',
        badge: { text: 'CLOSED (Blind!)', tone: 'danger' },
        bottomPill: '0% 5xx · misses 2.5s'
      }),
      makeFraud({
        tone: 'amber',
        status: 'overloaded',
        badge: { text: '2.5 s · 200 OK', tone: 'danger' },
        bottomPill: 'slow brownout'
      })
    ];

    edges = [
      { id: 'u-chk', from: 'users', to: 'checkout' },
      { id: 'chk-cb', from: 'checkout', to: 'breaker' },
      { id: 'cb-fraud', from: 'breaker', to: 'fraud', label: 'slow 200 OK' }
    ];

    flows = [
      { id: 'sb-slow', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'heavy', ratePerSec: 0.45 },
      { id: 'sb-drop', edgeIds: ['u-chk'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.85, phaseOffset: 0.35 }
    ];

    metrics = [
      { id: 'cb-state', label: 'BREAKER STATE', value: 'CLOSED', tone: 'bad' },
      { id: 'p95', label: 'CHECKOUT P95', value: '2.5 s', tone: 'bad' },
      { id: 'threads', label: 'THREAD POOL', value: '98% (196/200)', tone: 'bad' },
      { id: 'ux', label: 'USER OUTCOME', value: '504 Thread Exhaustion!', tone: 'bad' }
    ];
    return { nodes, edges, flows, metrics };
  }

  // Regime 4: Breaker ENABLED + Fault Detected (hard-503 OR slow-brownout with slowCallDetection)
  const isBrownout = partnerHealth === 'slow-brownout';
  const partnerBadge = isBrownout ? '2.5 s · slow' : '80% HTTP 503';
  const partnerPill = cooldownElapsed ? 'probes failing!' : 'recovering (0 load)';

  if (cooldownElapsed) {
    // HALF-OPEN (Probing)
    nodes = [
      makeUsers({
        tone: fallbackEnabled ? 'teal' : 'amber',
        status: fallbackEnabled ? 'healthy' : 'warning',
        badge: { text: fallbackEnabled ? '200 Degraded' : '503 Fast Fail', tone: fallbackEnabled ? 'ok' : 'warn' },
        bottomPill: fallbackEnabled ? '18 ms p95' : '8 ms fast fail'
      }),
      makeCheckout({
        tone: 'blue',
        status: 'healthy',
        meter: { value: 24, display: '24%' },
        badge: { text: '48/200 threads', tone: 'ok' },
        bottomPill: 'protected ✓'
      }),
      makeBreaker({
        tone: 'amber',
        status: 'warning',
        badge: { text: 'HALF-OPEN', tone: 'warn' },
        bottomPill: '5 probes → re-trips'
      }),
      makeFraud({
        tone: 'rose',
        status: isBrownout ? 'overloaded' : 'down',
        badge: { text: partnerBadge, tone: 'danger' },
        bottomPill: partnerPill
      })
    ];

    edges = [
      { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
      { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
      { id: 'cb-fraud', from: 'breaker', to: 'fraud', style: 'dashed', label: '5 probes' }
    ];

    flows = [
      { id: 'sb-probe', edgeIds: ['cb-fraud'], kind: isBrownout ? 'heavy' : 'fail', ratePerSec: 0.45, failAtProgress: isBrownout ? undefined : 0.88 }
    ];

    if (fallbackEnabled) {
      nodes.push(
        makeFallback({
          tone: 'teal',
          status: 'healthy',
          badge: { text: '200 Degraded', tone: 'ok' },
          bottomPill: 'shields 99% traffic'
        })
      );
      edges.push({ id: 'cb-fb', from: 'breaker', to: 'fallback', bidirectional: true });
      flows.push({ id: 'sb-fb', edgeIds: ['u-chk', 'chk-cb', 'cb-fb'], kind: 'cache-hit', ratePerSec: 1.0, phaseOffset: 0.2 });
    } else {
      flows.push({ id: 'sb-ff', edgeIds: ['u-chk', 'chk-cb'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.9, phaseOffset: 0.25 });
    }

    metrics = [
      { id: 'cb-state', label: 'BREAKER STATE', value: 'HALF-OPEN (Probing)', tone: 'warn' },
      { id: 'p95', label: 'CHECKOUT P95', value: fallbackEnabled ? '18 ms' : '8 ms', tone: 'good' },
      { id: 'threads', label: 'THREAD POOL', value: '24% (48/200)', tone: 'good' },
      {
        id: 'ux',
        label: 'USER OUTCOME',
        value: fallbackEnabled ? '200 Degraded' : '503 Fast Fail',
        tone: fallbackEnabled ? 'good' : 'warn'
      }
    ];
    return { nodes, edges, flows, metrics };
  }

  // OPEN (Fail-Fast)
  nodes = [
    makeUsers({
      tone: fallbackEnabled ? 'teal' : 'amber',
      status: fallbackEnabled ? 'healthy' : 'warning',
      badge: { text: fallbackEnabled ? '200 Degraded' : '503 Fast Fail', tone: fallbackEnabled ? 'ok' : 'warn' },
      bottomPill: fallbackEnabled ? '12 ms p95' : '< 1 ms fast fail'
    }),
    makeCheckout({
      tone: 'green',
      status: 'healthy',
      meter: { value: fallbackEnabled ? 18 : 16, display: fallbackEnabled ? '18%' : '16%' },
      badge: { text: fallbackEnabled ? '36/200 threads' : '32/200 threads', tone: 'ok' },
      bottomPill: 'threads free ✓'
    }),
    makeBreaker({
      tone: 'rose',
      status: 'draining',
      badge: { text: 'OPEN · Fail-Fast', tone: 'danger' },
      bottomPill: isBrownout ? 'tripped: slow calls' : 'tripped: 80% 503'
    }),
    makeFraud({
      tone: 'stone',
      status: 'down',
      badge: { text: partnerBadge, tone: 'danger' },
      bottomPill: partnerPill
    })
  ];

  edges = [
    { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
    { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
    { id: 'cb-fraud', from: 'breaker', to: 'fraud', style: 'severed' }
  ];

  flows = [];
  if (fallbackEnabled) {
    nodes.push(
      makeFallback({
        tone: 'teal',
        status: 'healthy',
        badge: { text: '200 Degraded', tone: 'ok' },
        bottomPill: 'cached + rules'
      })
    );
    edges.push({ id: 'cb-fb', from: 'breaker', to: 'fallback', bidirectional: true });
    flows.push({ id: 'sb-fb', edgeIds: ['u-chk', 'chk-cb', 'cb-fb'], kind: 'cache-hit', ratePerSec: 1.05 });
  } else {
    flows.push({ id: 'sb-ff', edgeIds: ['u-chk', 'chk-cb'], kind: 'fail', ratePerSec: 0.95, failAtProgress: 0.92 });
  }

  metrics = [
    { id: 'cb-state', label: 'BREAKER STATE', value: 'OPEN (Fail-Fast)', tone: 'warn' },
    { id: 'p95', label: 'CHECKOUT P95', value: fallbackEnabled ? '12 ms' : '< 1 ms', tone: 'good' },
    {
      id: 'threads',
      label: 'THREAD POOL',
      value: fallbackEnabled ? '18% (36/200)' : '16% (32/200)',
      tone: 'good'
    },
    {
      id: 'ux',
      label: 'USER OUTCOME',
      value: fallbackEnabled ? '200 Degraded' : '503 Fast Fail',
      tone: fallbackEnabled ? 'good' : 'warn'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const CIRCUIT_BREAKER_DIAGRAM: LessonDiagramSpec = {
  slug: 'circuit-breaker',
  legend: ['request', 'heavy', 'response', 'cache-hit', 'health', 'fail'],
  sandbox: {
    hint: 'Degrade the Fraud Partner, toggle the Circuit Breaker, Slow-Call Detection, Fallback, and 30 s Cooldown to explore every state transition.',
    initialState: {
      partnerHealth: 'hard-503',
      breakerEnabled: true,
      slowCallDetection: true,
      fallbackEnabled: true,
      cooldownElapsed: false
    },
    controls: [
      {
        id: 'partnerHealth',
        kind: 'select',
        label: 'Partner Health',
        options: [
          { value: 'healthy', label: 'Healthy (20 ms)' },
          { value: 'slow-brownout', label: 'Slow Brownout (2.5 s 200 OK)' },
          { value: 'hard-503', label: 'Hard Outage (80% 503)' }
        ],
        defaultValue: 'hard-503'
      },
      {
        id: 'breakerEnabled',
        kind: 'toggle',
        label: 'Circuit Breaker',
        defaultValue: true
      },
      {
        id: 'slowCallDetection',
        kind: 'toggle',
        label: 'Slow-Call Detection',
        defaultValue: true
      },
      {
        id: 'fallbackEnabled',
        kind: 'toggle',
        label: 'Graceful Fallback',
        defaultValue: true
      },
      {
        id: 'cooldownElapsed',
        kind: 'toggle',
        label: '30 s Cooldown Elapsed',
        defaultValue: false
      }
    ],
    computeScene: computeCircuitBreakerSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Slow cascade
    {
      step: 1,
      shortLabel: 'Slow cascade',
      badge: 'PROBLEM',
      title: 'One slow dependency starves every thread and cascades across Checkout',
      summary: [
        'Our Fraud-Check Partner degrades from 20 ms to 3 s timeouts. Every incoming checkout thread blocks for 3 full seconds waiting on a dead partner.',
        'Within seconds, Checkout exhausts its 200-thread pool — its own p95 spikes to 3 s, and even unrelated healthy endpoints like Catalog begin timing out.'
      ],
      callout: {
        kind: 'warn',
        label: 'Cascading failure',
        text: 'A slow dependency is deadlier than an instant crash: hanging sockets pin caller threads until the entire upstream service collapses.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'None', tone: 'bad' },
        { id: 'p95', label: 'CHECKOUT P95', value: '3.0 s', tone: 'bad' },
        { id: 'threads', label: 'THREAD POOL', value: '99% (198/200)', tone: 'bad' },
        { id: 'ux', label: 'USER OUTCOME', value: '504 Cascade!', tone: 'bad' }
      ],
      nodes: [
        makeUsers({
          pos: POS.s1Users,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '504 Timeouts!', tone: 'danger' },
          bottomPill: 'checkout + catalog'
        }),
        makeCheckout({
          pos: POS.s1Checkout,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 99, display: '99%' },
          badge: { text: '198/200 blocked', tone: 'danger' },
          bottomPill: 'pool exhausted'
        }),
        makeFraud({
          pos: POS.s1Fraud,
          tone: 'rose',
          status: 'down',
          badge: { text: '3 s timeout!', tone: 'danger' },
          bottomPill: 'degraded partner'
        }),
        {
          id: 'catalog',
          kind: 'server',
          label: 'Catalog\nAPI',
          pos: POS.s1Catalog,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'healthy · starved', tone: 'warn' },
          bottomPill: '0 free threads'
        }
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout' },
        { id: 'chk-fraud', from: 'checkout', to: 'fraud', label: '3 s timeout!' },
        { id: 'chk-cat', from: 'checkout', to: 'catalog', style: 'dashed', label: 'no threads!' }
      ],
      flows: [
        { id: 's1-hang', edgeIds: ['u-chk', 'chk-fraud'], kind: 'heavy', ratePerSec: 0.45 },
        { id: 's1-drop', edgeIds: ['u-chk'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.86, phaseOffset: 0.35 },
        { id: 's1-starve', edgeIds: ['chk-cat'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.45, phaseOffset: 0.6 }
      ]
    },

    // STEP 2 — SOLUTION: Closed state
    {
      step: 2,
      shortLabel: 'Closed state',
      badge: 'SOLUTION',
      title: 'Wrap the partner client in a Circuit Breaker (CLOSED state)',
      summary: [
        'Place a Circuit Breaker proxy right in front of the Fraud-Check HTTP client. In normal CLOSED state, traffic flows straight through with near-zero overhead.',
        'Behind the scenes, an in-memory ring-buffer sliding window records every call outcome and duration so degradation is detected immediately.'
      ],
      callout: {
        kind: 'insight',
        label: 'Electrical analogy',
        text: 'Like a household circuit breaker, CLOSED means the switch is shut and current flows normally — it only flips OPEN when fault current spikes.'
      },
      changes: [
        { op: '+', text: 'Circuit Breaker proxy wrapping Fraud-Check client' },
        { op: '+', text: 'Ring-buffer sliding window tracking errors & slow calls' },
        { op: '~', text: 'Healthy baseline: CLOSED · 28 ms p95 · 2% failure rate' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'CLOSED', tone: 'good' },
        { id: 'p95', label: 'CHECKOUT P95', value: '28 ms', tone: 'good' },
        { id: 'threads', label: 'THREAD POOL', value: '22% (44/200)', tone: 'good' },
        { id: 'ux', label: 'USER OUTCOME', value: '200 OK', tone: 'good' }
      ],
      nodes: [
        makeUsers({
          tone: 'green',
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: '28 ms p95'
        }),
        makeCheckout({
          meter: { value: 22, display: '22%' },
          badge: { text: '44/200 threads', tone: 'ok' },
          bottomPill: 'healthy pool'
        }),
        makeBreaker({
          tone: 'green',
          badge: { text: 'CLOSED · 2% err', tone: 'ok' },
          bottomPill: 'ring buffer: 20'
        }),
        makeFraud({
          tone: 'green',
          badge: { text: '20 ms · 200', tone: 'ok' },
          bottomPill: 'healthy'
        }),
        {
          id: 'window-card',
          kind: 'callout-card',
          label: 'Sliding Window (N = 20)',
          pos: POS.windowCardTop,
          cardLines: [
            { text: 'State: CLOSED (traffic flows)', highlight: true },
            { text: 'Recent 20 calls: 19 OK · 1 fail' },
            { text: 'Failure rate: 5%  (< 50% limit)' }
          ]
        }
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', bidirectional: true }
      ],
      flows: [
        { id: 's2-ok', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'request', ratePerSec: 1.0 }
      ]
    },

    // STEP 3 — PROBLEM: Trip threshold
    {
      step: 3,
      shortLabel: 'Trip threshold',
      badge: 'PROBLEM',
      title: 'Failure rate crosses 50% across 20 calls — the breaker trips OPEN!',
      summary: [
        'Fraud-Check begins failing with 503s and 3 s timeouts. Once at least minimumNumberOfCalls = 20 have completed, the sliding window evaluates the failure rate.',
        'At 12 failed/slow calls out of 20 (60% >= 50% threshold), the state machine immediately transitions from CLOSED to OPEN.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why minimumNumberOfCalls matters',
        text: 'Requiring at least 20 calls before evaluating prevents a single unlucky timeout at 3 AM (1/1 = 100%) from tripping the breaker unnecessarily.'
      },
      changes: [
        { op: '~', text: 'Sliding window: 12 / 20 calls failed or slow (60% >= 50%)' },
        { op: '~', text: 'State transition: CLOSED → OPEN (cooldown timer = 30 s)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'TRIPPING → OPEN', tone: 'bad' },
        { id: 'p95', label: 'WINDOW FAULTS', value: '60% (12/20)', tone: 'bad' },
        { id: 'threads', label: 'THREAD POOL', value: '64% (128/200)', tone: 'warn' },
        { id: 'ux', label: 'THRESHOLD', value: '50% crossed!', tone: 'bad' }
      ],
      nodes: [
        makeUsers({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'errors rising', tone: 'warn' },
          bottomPill: 'before trip'
        }),
        makeCheckout({
          tone: 'amber',
          status: 'warning',
          meter: { value: 64, display: '64%' },
          badge: { text: '128/200 threads', tone: 'warn' },
          bottomPill: 'pressure rising'
        }),
        makeBreaker({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '60% >= 50% TRIP!', tone: 'danger' },
          bottomPill: 'CLOSED → OPEN'
        }),
        makeFraud({
          tone: 'rose',
          status: 'down',
          badge: { text: '503 / 3 s hang', tone: 'danger' },
          bottomPill: 'failing hard'
        }),
        {
          id: 'window-card',
          kind: 'callout-card',
          label: 'Trip Threshold Reached',
          pos: POS.windowCardTop,
          cardLines: [
            { text: 'minimumNumberOfCalls: 20 met' },
            { text: 'Failed + slow: 12 / 20 = 60%', highlight: true },
            { text: '60% >= 50% → Flip OPEN (30 s)' }
          ]
        }
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout' },
        { id: 'chk-cb', from: 'checkout', to: 'breaker' },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', label: '60% faults' }
      ],
      flows: [
        { id: 's3-fail', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88 },
        { id: 's3-slow', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'heavy', ratePerSec: 0.4, phaseOffset: 0.5 }
      ]
    },

    // STEP 4 — SOLUTION: Fail fast OPEN
    {
      step: 4,
      shortLabel: 'Fail fast OPEN',
      badge: 'SOLUTION',
      title: 'OPEN state short-circuits in < 1 ms — zero network calls to the dead partner',
      summary: [
        'For waitDurationInOpenState = 30 s, every call to Fraud-Check is rejected in-process in under 1 ms without opening a single TCP socket.',
        'Checkout threads are released instantaneously (pool drops from 99% to 16%), keeping healthy endpoints green while giving Fraud-Check 30 s of zero-load breathing room to recover.'
      ],
      callout: {
        kind: 'insight',
        label: 'Two wins at once',
        text: 'Failing fast protects BOTH sides: Checkout stays responsive without thread starvation, and the struggling Fraud Partner stops getting crushed by queued traffic.'
      },
      changes: [
        { op: '-', text: 'Outbound calls to Fraud-Check severed for 30 s' },
        { op: '~', text: 'Checkout latency: 3.0 s hang → < 1 ms fast-fail' },
        { op: '~', text: 'Thread pool pressure: 99% → 16% (healthy endpoints safe)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'OPEN (30 s)', tone: 'warn' },
        { id: 'p95', label: 'CHECKOUT P95', value: '< 1 ms', tone: 'good' },
        { id: 'threads', label: 'THREAD POOL', value: '16% (32/200)', tone: 'good' },
        { id: 'ux', label: 'USER OUTCOME', value: '503 Fast Fail', tone: 'warn' }
      ],
      nodes: [
        makeUsers({
          tone: 'amber',
          status: 'warning',
          badge: { text: '503 Fast Fail', tone: 'warn' },
          bottomPill: '< 1 ms reply'
        }),
        makeCheckout({
          tone: 'green',
          status: 'healthy',
          meter: { value: 16, display: '16%' },
          badge: { text: '32/200 threads', tone: 'ok' },
          bottomPill: 'threads free ✓'
        }),
        makeBreaker({
          tone: 'rose',
          status: 'draining',
          badge: { text: 'OPEN · < 1 ms', tone: 'danger' },
          bottomPill: '30 s cooldown'
        }),
        makeFraud({
          tone: 'stone',
          status: 'down',
          badge: { text: '0 req/s load', tone: 'neutral' },
          bottomPill: 'recovering'
        })
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', style: 'severed' }
      ],
      flows: [
        { id: 's4-ff', edgeIds: ['u-chk', 'chk-cb'], kind: 'fail', ratePerSec: 1.0, failAtProgress: 0.92 }
      ]
    },

    // STEP 5 — TECHNIQUE: Safe fallback
    {
      step: 5,
      shortLabel: 'Safe fallback',
      badge: 'TECHNIQUE',
      title: 'Pair OPEN short-circuits with a domain-safe Fallback',
      summary: [
        'Instead of bubbling raw CallNotPermittedException 503s to shoppers, catch the fast-fail and invoke a local Fallback path.',
        'For low-value orders, serve cached risk scores or local velocity rules (200 Degraded) and enqueue async review — keeping revenue flowing while high-risk transfers fail closed.'
      ],
      callout: {
        kind: 'tip',
        label: 'Domain-specific degradation',
        text: 'Never use one generic fallback: cached recommendations or rule-based checks work for low-risk orders, whereas high-value wire transfers must still fail closed.'
      },
      changes: [
        { op: '+', text: 'Fallback Rules + cached risk score path wired to OPEN state' },
        { op: '~', text: 'User outcome: 503 Fast Fail → 200 Degraded (12 ms)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'OPEN + Fallback', tone: 'warn' },
        { id: 'p95', label: 'CHECKOUT P95', value: '12 ms', tone: 'good' },
        { id: 'threads', label: 'THREAD POOL', value: '18% (36/200)', tone: 'good' },
        { id: 'ux', label: 'USER OUTCOME', value: '200 Degraded', tone: 'good' }
      ],
      nodes: [
        makeUsers({
          tone: 'teal',
          status: 'healthy',
          badge: { text: '200 Degraded', tone: 'ok' },
          bottomPill: '12 ms p95'
        }),
        makeCheckout({
          tone: 'green',
          status: 'healthy',
          meter: { value: 18, display: '18%' },
          badge: { text: '36/200 threads', tone: 'ok' },
          bottomPill: 'threads free ✓'
        }),
        makeBreaker({
          tone: 'rose',
          status: 'draining',
          badge: { text: 'OPEN · routes FB', tone: 'warn' },
          bottomPill: 'no partner call'
        }),
        makeFraud({
          tone: 'stone',
          status: 'down',
          badge: { text: '0 req/s load', tone: 'neutral' },
          bottomPill: 'shielded'
        }),
        makeFallback({
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'local rules ✓', tone: 'ok' },
          bottomPill: 'cache + async Q'
        })
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', style: 'severed' },
        { id: 'cb-fb', from: 'breaker', to: 'fallback', bidirectional: true, label: 'fallback' }
      ],
      flows: [
        { id: 's5-fb', edgeIds: ['u-chk', 'chk-cb', 'cb-fb'], kind: 'cache-hit', ratePerSec: 1.05 }
      ]
    },

    // STEP 6 — TECHNIQUE: Half-Open probe
    {
      step: 6,
      shortLabel: 'Half-Open probe',
      badge: 'TECHNIQUE',
      title: 'After 30 s cooldown, HALF-OPEN sends 5 bounded probe calls',
      summary: [
        'When waitDurationInOpenState expires, the breaker does NOT flood the recovering partner with 100% traffic at once — that would cause an instant second crash.',
        'Instead, it transitions to HALF-OPEN and lets exactly permittedNumberOfCallsInHalfOpenState = 5 real probe calls through while all other requests continue using the fast fallback.'
      ],
      callout: {
        kind: 'insight',
        label: 'No thundering recovery',
        text: 'Bounded probing tests live health with real traffic without letting a sudden surge overwhelm a cold-starting partner.'
      },
      changes: [
        { op: '~', text: '30 s cooldown elapsed: OPEN → HALF-OPEN' },
        { op: '+', text: '5 real probe calls admitted; bulk traffic stays on Fallback' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'HALF-OPEN', tone: 'warn' },
        { id: 'p95', label: 'PROBE BATCH', value: '5 calls max', tone: 'neutral' },
        { id: 'threads', label: 'THREAD POOL', value: '24% (48/200)', tone: 'good' },
        { id: 'ux', label: 'BULK TRAFFIC', value: 'Shielded (FB)', tone: 'good' }
      ],
      nodes: [
        makeUsers({
          tone: 'teal',
          status: 'healthy',
          badge: { text: '200 OK / FB', tone: 'ok' },
          bottomPill: '18 ms p95'
        }),
        makeCheckout({
          tone: 'blue',
          status: 'healthy',
          meter: { value: 24, display: '24%' },
          badge: { text: '48/200 threads', tone: 'ok' },
          bottomPill: 'steady pool'
        }),
        makeBreaker({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'HALF-OPEN', tone: 'warn' },
          bottomPill: 'admits 5 probes'
        }),
        makeFraud({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'probing 5 req', tone: 'warn' },
          bottomPill: 'testing health'
        }),
        makeFallback({
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'bulk traffic', tone: 'ok' },
          bottomPill: 'still shielding'
        })
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', style: 'dashed', label: '5 probes' },
        { id: 'cb-fb', from: 'breaker', to: 'fallback', bidirectional: true }
      ],
      flows: [
        { id: 's6-probe', edgeIds: ['cb-fraud'], kind: 'health', ratePerSec: 0.5 },
        { id: 's6-bulk', edgeIds: ['u-chk', 'chk-cb', 'cb-fb'], kind: 'cache-hit', ratePerSec: 0.95, phaseOffset: 0.3 }
      ]
    },

    // STEP 7 — SOLUTION: Heal or re-trip
    {
      step: 7,
      shortLabel: 'Heal or re-trip',
      badge: 'SOLUTION',
      title: 'All 5 probes pass → CLOSED! Any probe storm → straight back to OPEN',
      summary: [
        'If the 5 HALF-OPEN probes meet the failure and slow-call thresholds, the breaker closes (CLOSED), resets its sliding window, and full traffic seamlessly resumes.',
        'If probes still fail or run slow, the breaker trips straight back to OPEN for another 30 s cooldown cycle — self-healing automatically without manual restarts.'
      ],
      callout: {
        kind: 'tip',
        label: 'Alert on state transitions',
        text: 'Emit metrics and alerts on breaker state transitions (CLOSED → OPEN) — a flapping breaker alternating OPEN/HALF-OPEN signals a chronic partner bottleneck.'
      },
      changes: [
        { op: '~', text: '5/5 probes succeeded (20 ms) → HALF-OPEN → CLOSED' },
        { op: '~', text: 'Full live fraud scoring restored · Fallback idle' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'CLOSED (Healed)', tone: 'good' },
        { id: 'p95', label: 'CHECKOUT P95', value: '28 ms', tone: 'good' },
        { id: 'threads', label: 'THREAD POOL', value: '22% (44/200)', tone: 'good' },
        { id: 'ux', label: 'USER OUTCOME', value: '200 OK (Full)', tone: 'good' }
      ],
      nodes: [
        makeUsers({
          tone: 'green',
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: '28 ms p95'
        }),
        makeCheckout({
          tone: 'blue',
          meter: { value: 22, display: '22%' },
          badge: { text: '44/200 threads', tone: 'ok' },
          bottomPill: 'normal load'
        }),
        makeBreaker({
          tone: 'green',
          badge: { text: 'CLOSED ✓', tone: 'ok' },
          bottomPill: '5/5 probes ok'
        }),
        makeFraud({
          tone: 'green',
          badge: { text: '20 ms · 200', tone: 'ok' },
          bottomPill: 'fully recovered'
        }),
        {
          id: 'fsm-card',
          kind: 'callout-card',
          label: 'State Machine Outcomes',
          pos: POS.windowCardBot,
          cardLines: [
            { text: '5/5 probes pass → CLOSED ✓', highlight: true },
            { text: 'Probes fail/slow → OPEN (30 s)' },
            { text: 'Self-healing loop, zero manual deploy' }
          ]
        }
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', bidirectional: true }
      ],
      flows: [
        { id: 's7-ok', edgeIds: ['u-chk', 'chk-cb', 'cb-fraud'], kind: 'response', ratePerSec: 1.05 }
      ]
    },

    // STEP 8 — TRADE-OFF: Slow vs 4xx
    {
      step: 8,
      shortLabel: 'Slow vs 4xx',
      badge: 'TRADE-OFF',
      title: 'Ignore client 4xx errors, but ALWAYS trip on slow 200 OK brownouts',
      summary: [
        'A classic production mistake is counting HTTP 400/404 business errors as failures — one buggy client sending bad card payloads can trip the breaker and cause a self-inflicted outage for everyone!',
        'Conversely, a brownout returning HTTP 200 after 2.5 s kills threads faster than 503s — configure slowCallDurationThreshold (1.5 s) and slowCallRateThreshold (50%) so latency spikes trip OPEN.'
      ],
      callout: {
        kind: 'warn',
        label: 'Most common Resilience4j bug',
        text: 'Always list domain/4xx exceptions under ignoreExceptions, and set slowCallDurationThreshold below your upstream timeout so slow 200s still trip the breaker.'
      },
      changes: [
        { op: '+', text: 'ignoreExceptions: 400 / 404 business errors do not trip' },
        { op: '+', text: 'slowCallDurationThreshold = 1.5 s counts slow 200 OKs' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'cb-state', label: '4XX INPUT', value: 'Ignored (0%)', tone: 'good' },
        { id: 'p95', label: 'SLOW > 1.5 S', value: 'Counted as Fault', tone: 'warn' },
        { id: 'threads', label: '5XX / TIMEOUT', value: 'Counted as Fault', tone: 'warn' },
        { id: 'ux', label: 'BROWNOUT RISK', value: 'Protected ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'bad-input',
          kind: 'client',
          label: 'Bad Input\n400 / 404',
          pos: POS.s8BadInput,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'user typo', tone: 'neutral' },
          bottomPill: 'client error'
        },
        {
          id: 'slow-req',
          kind: 'client',
          label: 'Brownout\n2.5 s 200',
          pos: POS.s8SlowReq,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'HTTP 200 slow', tone: 'warn' },
          bottomPill: 'pins threads!'
        },
        {
          id: 'breaker',
          kind: 'gateway',
          label: 'Circuit\nBreaker',
          pos: POS.s8Breaker,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'error classifier', tone: 'ok' },
          bottomPill: 'record vs ignore'
        },
        {
          id: 'ignore-out',
          kind: 'server',
          label: '4xx Rule\nIgnored',
          pos: POS.s8Ignore,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'stays CLOSED ✓', tone: 'ok' },
          bottomPill: 'ignoreExceptions'
        },
        {
          id: 'slow-out',
          kind: 'server',
          label: 'Slow 200\n> 1.5 s',
          pos: POS.s8SlowCount,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'trips OPEN!', tone: 'danger' },
          bottomPill: 'slowCallRate'
        }
      ],
      edges: [
        { id: 'e-bad-cb', from: 'bad-input', to: 'breaker', style: 'dashed', label: '400 / 404' },
        { id: 'e-slow-cb', from: 'slow-req', to: 'breaker', label: '2.5 s slow' },
        { id: 'e-cb-ign', from: 'breaker', to: 'ignore-out', style: 'dashed', label: '0% penalty' },
        { id: 'e-cb-slw', from: 'breaker', to: 'slow-out', label: 'counts fault' }
      ],
      flows: [
        { id: 's8-4xx', edgeIds: ['e-bad-cb', 'e-cb-ign'], kind: 'request', ratePerSec: 0.75 },
        { id: 's8-slow', edgeIds: ['e-slow-cb', 'e-cb-slw'], kind: 'heavy', ratePerSec: 0.7, phaseOffset: 0.35 }
      ]
    },

    // STEP 9 — INSIGHT: Window & order
    {
      step: 9,
      shortLabel: 'Window & order',
      badge: 'INSIGHT',
      title: 'TIME_BASED windows and Resilience4j decorator ordering',
      summary: [
        'Use TIME_BASED sliding windows (e.g. last 60 s) for variable traffic so old failures expire automatically — COUNT_BASED windows hold stale faults indefinitely during quiet hours.',
        'Order decorators deliberately: Bulkhead → CircuitBreaker → TimeLimiter → Retry ensures an OPEN breaker fails fast before retrying, while TimeLimiter feeds timeouts into the breaker.'
      ],
      callout: {
        kind: 'insight',
        label: 'Watch Retry + Breaker order',
        text: 'If Retry sits OUTSIDE CircuitBreaker (Resilience4j default), you MUST add CallNotPermittedException to retry ignoreExceptions so retries never hammer an OPEN breaker.'
      },
      changes: [
        { op: '+', text: 'TIME_BASED 60 s window replaces stale COUNT_BASED ring' },
        { op: '+', text: 'Layered resilience stack: Bulkhead → Breaker → Timeout → Retry' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'cb-state', label: 'WINDOW TYPE', value: 'TIME_BASED 60s', tone: 'good' },
        { id: 'p95', label: 'OUTER LAYER', value: 'Bulkhead + CB', tone: 'good' },
        { id: 'threads', label: 'INNER LAYER', value: 'Timeout + Retry', tone: 'good' },
        { id: 'ux', label: 'RETRY OPEN?', value: 'Never!', tone: 'good' }
      ],
      nodes: [
        {
          id: 'card-count',
          kind: 'callout-card',
          label: 'COUNT_BASED Window',
          pos: POS.s9CardCount,
          cardLines: [
            { text: 'Last N calls (e.g. N = 20)' },
            { text: 'Low QPS keeps old errors forever' },
            { text: 'Best only for steady high traffic' }
          ]
        },
        {
          id: 'card-time',
          kind: 'callout-card',
          label: 'TIME_BASED Window',
          pos: POS.s9CardTime,
          cardLines: [
            { text: 'Last T seconds (e.g. 60 s)', highlight: true },
            { text: 'Old blips expire cleanly overnight' },
            { text: 'Safer default for variable QPS ✓' }
          ]
        },
        {
          id: 'dec-bulkhead',
          kind: 'gateway',
          label: 'Bulkhead\nSlots',
          pos: POS.s9Bulkhead,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1. Cap slots', tone: 'ok' },
          bottomPill: 'isolate pool'
        },
        {
          id: 'dec-cb',
          kind: 'orchestrator',
          label: 'Circuit\nBreaker',
          pos: POS.s9Cb,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '2. Fail fast', tone: 'ok' },
          bottomPill: 'trips OPEN'
        },
        {
          id: 'dec-tl',
          kind: 'gateway',
          label: 'Time\nLimiter',
          pos: POS.s9TimeLimiter,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '3. Timeout', tone: 'warn' },
          bottomPill: '1.5 s bound'
        },
        {
          id: 'dec-retry',
          kind: 'server',
          label: 'Retry +\nJitter',
          pos: POS.s9Retry,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '4. Bounded', tone: 'ok' },
          bottomPill: 'max 2 tries'
        }
      ],
      edges: [
        { id: 'd-1-2', from: 'dec-bulkhead', to: 'dec-cb' },
        { id: 'd-2-3', from: 'dec-cb', to: 'dec-tl' },
        { id: 'd-3-4', from: 'dec-tl', to: 'dec-retry' }
      ],
      flows: [
        { id: 's9-stack', edgeIds: ['d-1-2', 'd-2-3', 'd-3-4'], kind: 'request', ratePerSec: 0.9 }
      ]
    },

    // STEP 10 — PLAYGROUND: Sandbox
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: test the Circuit Breaker state machine live',
      summary: [
        'Switch Partner Health between Healthy, Slow Brownout (2.5 s 200 OK), and Hard Outage (80% 503) — then disable Slow-Call Detection to see how brownouts sneak past naive breakers!',
        'Toggle Fallback and 30 s Cooldown Elapsed to trace OPEN fast-fails, HALF-OPEN probing, and recovery back to CLOSED.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Trip on both 5xx and slow 200s · ignore 4xx client input · set minimumNumberOfCalls to avoid 3 AM false trips · pair OPEN with domain-safe fallbacks.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'cb-state', label: 'BREAKER STATE', value: 'OPEN (Fail-Fast)', tone: 'warn' },
        { id: 'p95', label: 'CHECKOUT P95', value: '12 ms', tone: 'good' },
        { id: 'threads', label: 'THREAD POOL', value: '18% (36/200)', tone: 'good' },
        { id: 'ux', label: 'USER OUTCOME', value: '200 Degraded', tone: 'good' }
      ],
      nodes: [
        makeUsers({
          tone: 'teal',
          status: 'healthy',
          badge: { text: '200 Degraded', tone: 'ok' },
          bottomPill: '12 ms p95'
        }),
        makeCheckout({
          tone: 'green',
          status: 'healthy',
          meter: { value: 18, display: '18%' },
          badge: { text: '36/200 threads', tone: 'ok' },
          bottomPill: 'threads free ✓'
        }),
        makeBreaker({
          tone: 'rose',
          status: 'draining',
          badge: { text: 'OPEN · Fail-Fast', tone: 'danger' },
          bottomPill: 'tripped: 80% 503'
        }),
        makeFraud({
          tone: 'stone',
          status: 'down',
          badge: { text: '80% HTTP 503', tone: 'danger' },
          bottomPill: 'recovering (0 load)'
        }),
        makeFallback({
          tone: 'teal',
          status: 'healthy',
          badge: { text: '200 Degraded', tone: 'ok' },
          bottomPill: 'cached + rules'
        })
      ],
      edges: [
        { id: 'u-chk', from: 'users', to: 'checkout', bidirectional: true },
        { id: 'chk-cb', from: 'checkout', to: 'breaker', bidirectional: true },
        { id: 'cb-fraud', from: 'breaker', to: 'fraud', style: 'severed' },
        { id: 'cb-fb', from: 'breaker', to: 'fallback', bidirectional: true }
      ],
      flows: [
        { id: 'sb-fb', edgeIds: ['u-chk', 'chk-cb', 'cb-fb'], kind: 'cache-hit', ratePerSec: 1.05 }
      ]
    }
  ]
};
