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
// Every simultaneous pair is spaced >= 2.2 grid units apart with safe badge/pill margins.
const POS = {
  // 3-node linear chain (Steps 1–2): Clients -> Checkout -> Payment Partner
  chainLeft: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  chainMid: { gx: 0, gy: 0 }, // (0, 0)
  chainRight: { gx: 3.2, gy: -3.2 }, // (+282, 0)

  // 4-node zig-zag chain (Steps 3, 4, 7, 8, 10): Clients -> Gateway -> Checkout -> Partner
  hop1: { gx: -4.1, gy: 2.5 }, // (-290, -37)
  hop2: { gx: -0.8, gy: 1.6 }, // (-106, +18)
  hop3: { gx: 0.8, gy: -1.6 }, // (+106, -18)
  hop4: { gx: 4.1, gy: -2.5 }, // (+290, +37)

  // 3-cohort fan-in (Steps 5–6): Cohorts A/B/C -> Timer/Jitter -> Partner
  cohortA: { gx: -5.0, gy: 0.0 }, // (-220, -115)
  cohortB: { gx: -3.7, gy: 3.7 }, // (-326, 0)
  cohortC: { gx: 0.0, gy: 5.0 }, // (-220, +115)
  fanMid: { gx: 0.3, gy: -0.3 }, // (+26, 0)
  fanRight: { gx: 3.4, gy: -3.4 }, // (+299, 0)

  // 2x2 decision checklist cards (Step 9)
  cardTL: { gx: -4.2, gy: 0.1 }, // (-189, -94)
  cardTR: { gx: 0.1, gy: -4.2 }, // (+189, -94)
  cardBL: { gx: -0.1, gy: 4.2 }, // (-189, +94)
  cardBR: { gx: 4.2, gy: -0.1 } // (+189, +94)
};

function makeClients(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'clients',
    kind: 'users',
    label: 'Clients',
    pos: POS.hop1,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeGateway(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'gateway',
    kind: 'gateway',
    label: 'API\nGateway',
    pos: POS.hop2,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function makeCheckout(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'checkout',
    kind: 'server',
    label: 'Checkout\nAPI',
    pos: POS.hop3,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makePartner(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'partner',
    kind: 'server',
    label: 'Payment\nPartner',
    pos: POS.hop4,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function computeRetriesSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const backoff = String(state.backoff ?? 'full-jitter');
  const retryHops = String(state.retryHops ?? 'edge-only');
  const retryBudget = Boolean(state.retryBudget ?? true);
  const brownout = Boolean(state.brownout ?? true);

  const allLayers = retryHops === 'all-layers';

  if (!brownout) {
    const nodes: DiagramNodeSpec[] = [
      makeClients({
        status: 'healthy',
        badge: { text: '0% errors', tone: 'ok' },
        bottomPill: '1x traffic'
      }),
      makeGateway({
        tone: 'teal',
        status: 'healthy',
        badge: { text: allLayers ? '3x armed' : 'single hop', tone: 'ok' },
        bottomPill: retryBudget ? '10% budget' : 'no budget'
      }),
      makeCheckout({
        tone: 'blue',
        status: 'healthy',
        badge: { text: allLayers ? '3x armed' : 'pass-through', tone: 'ok' },
        bottomPill: backoff === 'full-jitter' ? 'full jitter' : backoff === 'exponential' ? 'exp backoff' : '0ms retry'
      }),
      makePartner({
        tone: 'green',
        status: 'healthy',
        meter: { value: 34, display: '34% CPU' },
        badge: { text: '200 OK', tone: 'ok' },
        bottomPill: 'healthy'
      })
    ];

    const edges: DiagramEdgeSpec[] = [
      { id: 'c-gw', from: 'clients', to: 'gateway', bidirectional: true },
      { id: 'gw-co', from: 'gateway', to: 'checkout', bidirectional: true },
      { id: 'co-pt', from: 'checkout', to: 'partner', bidirectional: true }
    ];

    const flows: PacketFlowSpec[] = [
      { id: 'sb-req', edgeIds: ['c-gw', 'gw-co', 'co-pt'], kind: 'request', ratePerSec: 0.9 },
      { id: 'sb-res', edgeIds: ['co-pt', 'gw-co', 'c-gw'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.5 }
    ];

    const metrics: MetricCardSpec[] = [
      { id: 'traffic-amp', label: 'TRAFFIC AMP', value: '1.0× (Healthy)', tone: 'good' },
      { id: 'partner-cpu', label: 'PARTNER CPU', value: '34%', tone: 'good' },
      { id: 'recovery', label: 'RECOVERY TIME', value: '0 s (Healthy)', tone: 'good' },
      { id: 'checkout-p95', label: 'CHECKOUT P95', value: '45 ms', tone: 'good' }
    ];

    return { nodes, edges, flows, metrics };
  }

  // Brownout active (30% downstream errors)
  let ampVal: string;
  let ampTone: MetricCardSpec['tone'];
  let cpuVal: string;
  let cpuNum: number;
  let cpuTone: MetricCardSpec['tone'];
  let recVal: string;
  let recTone: MetricCardSpec['tone'];
  let p95Val: string;
  let p95Tone: MetricCardSpec['tone'];

  if (allLayers && !retryBudget) {
    if (backoff === 'immediate') {
      ampVal = '27× STORM!';
      ampTone = 'bad';
      cpuVal = '100% Meltdown';
      cpuNum = 100;
      cpuTone = 'bad';
      recVal = 'Never (Outage)';
      recTone = 'bad';
      p95Val = '18.4 s (504)';
      p95Tone = 'bad';
    } else if (backoff === 'exponential') {
      ampVal = '27× Spikes!';
      ampTone = 'bad';
      cpuVal = '99% Spiking';
      cpuNum = 99;
      cpuTone = 'bad';
      recVal = 'Never (Herd)';
      recTone = 'bad';
      p95Val = '14.2 s (504)';
      p95Tone = 'bad';
    } else {
      ampVal = '27× Overload';
      ampTone = 'bad';
      cpuVal = '98% Saturated';
      cpuNum = 98;
      cpuTone = 'bad';
      recVal = '~90 s (Slow)';
      recTone = 'bad';
      p95Val = '9.6 s (504)';
      p95Tone = 'bad';
    }
  } else if (allLayers && retryBudget) {
    if (backoff === 'immediate') {
      ampVal = '1.3× Capped';
      ampTone = 'warn';
      cpuVal = '84% Pressured';
      cpuNum = 84;
      cpuTone = 'warn';
      recVal = '~18 s (Choppy)';
      recTone = 'warn';
      p95Val = '1.4 s';
      p95Tone = 'warn';
    } else if (backoff === 'exponential') {
      ampVal = '1.3× Capped';
      ampTone = 'warn';
      cpuVal = '78% Waves';
      cpuNum = 78;
      cpuTone = 'warn';
      recVal = '~12 s (Waves)';
      recTone = 'warn';
      p95Val = '980 ms';
      p95Tone = 'warn';
    } else {
      ampVal = '1.3× Capped';
      ampTone = 'warn';
      cpuVal = '64% Steady';
      cpuNum = 64;
      cpuTone = 'warn';
      recVal = '~6 s';
      recTone = 'good';
      p95Val = '540 ms';
      p95Tone = 'warn';
    }
  } else if (!allLayers && !retryBudget) {
    if (backoff === 'immediate') {
      ampVal = '3.0× Hammer';
      ampTone = 'bad';
      cpuVal = '96% Overloaded';
      cpuNum = 96;
      cpuTone = 'bad';
      recVal = '~45 s (Stalls)';
      recTone = 'bad';
      p95Val = '3.8 s';
      p95Tone = 'bad';
    } else if (backoff === 'exponential') {
      ampVal = '3.0× Herd';
      ampTone = 'bad';
      cpuVal = '91% Herd Spike';
      cpuNum = 91;
      cpuTone = 'bad';
      recVal = '~24 s (Spikes)';
      recTone = 'warn';
      p95Val = '2.1 s';
      p95Tone = 'bad';
    } else {
      ampVal = '2.4× Smooth';
      ampTone = 'warn';
      cpuVal = '68% Elevated';
      cpuNum = 68;
      cpuTone = 'warn';
      recVal = '~7 s';
      recTone = 'good';
      p95Val = '410 ms';
      p95Tone = 'warn';
    }
  } else {
    // Single layer + retry budget
    if (backoff === 'immediate') {
      ampVal = '1.1× Budget';
      ampTone = 'good';
      cpuVal = '72% Bursty';
      cpuNum = 72;
      cpuTone = 'warn';
      recVal = '~10 s';
      recTone = 'warn';
      p95Val = '620 ms';
      p95Tone = 'warn';
    } else if (backoff === 'exponential') {
      ampVal = '1.1× Budget';
      ampTone = 'good';
      cpuVal = '62% Ripples';
      cpuNum = 62;
      cpuTone = 'warn';
      recVal = '~6 s';
      recTone = 'good';
      p95Val = '380 ms';
      p95Tone = 'warn';
    } else {
      ampVal = '1.1× Budget';
      ampTone = 'good';
      cpuVal = '48% Healthy';
      cpuNum = 48;
      cpuTone = 'good';
      recVal = '~3 s (Fast)';
      recTone = 'good';
      p95Val = '190 ms';
      p95Tone = 'good';
    }
  }

  const severe = cpuNum >= 90;
  const elevated = cpuNum >= 60 && cpuNum < 90;

  const gwBadge = allLayers
    ? retryBudget
      ? { text: 'budget capped', tone: 'warn' as const }
      : { text: '3x retries!', tone: 'danger' as const }
    : { text: 'no retries ✓', tone: 'ok' as const };

  const coBadge = allLayers
    ? retryBudget
      ? { text: '1.3x capped', tone: 'warn' as const }
      : { text: '9x -> 27x!', tone: 'danger' as const }
    : retryBudget
      ? { text: '10% budget ✓', tone: 'ok' as const }
      : { text: '3x retries', tone: 'warn' as const };

  const backoffPill =
    backoff === 'full-jitter'
      ? 'full jitter'
      : backoff === 'exponential'
        ? 'sync spikes'
        : '0ms immediate';

  const nodes: DiagramNodeSpec[] = [
    makeClients({
      tone: severe ? 'rose' : elevated ? 'amber' : 'blue',
      status: severe ? 'overloaded' : elevated ? 'warning' : 'healthy',
      badge: {
        text: severe ? '504 timeouts!' : elevated ? 'slow replies' : 'fast recovery',
        tone: severe ? 'danger' : elevated ? 'warn' : 'ok'
      },
      bottomPill: allLayers && !retryBudget ? '3x client' : '1x traffic'
    }),
    makeGateway({
      tone: allLayers && !retryBudget ? 'rose' : allLayers ? 'amber' : 'teal',
      status: allLayers && !retryBudget ? 'overloaded' : allLayers ? 'warning' : 'healthy',
      badge: gwBadge,
      bottomPill: retryBudget ? '10% budget' : 'no cap'
    }),
    makeCheckout({
      tone: severe ? 'rose' : elevated ? 'amber' : 'green',
      status: severe ? 'overloaded' : elevated ? 'warning' : 'healthy',
      badge: coBadge,
      bottomPill: backoffPill
    }),
    makePartner({
      tone: severe ? 'rose' : elevated ? 'amber' : 'green',
      status: severe ? 'overloaded' : elevated ? 'warning' : 'healthy',
      meter: { value: cpuNum, display: `${cpuNum}% CPU` },
      badge: {
        text: severe ? '503 storm!' : elevated ? '30% brownout' : 'recovering ✓',
        tone: severe ? 'danger' : elevated ? 'warn' : 'ok'
      },
      bottomPill: severe ? 'pinned 100%' : elevated ? 'degraded' : 'headroom ok'
    })
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'c-gw', from: 'clients', to: 'gateway', bidirectional: !severe },
    { id: 'gw-co', from: 'gateway', to: 'checkout', style: severe ? 'dashed' : 'solid' },
    {
      id: 'co-pt',
      from: 'checkout',
      to: 'partner',
      style: severe ? 'dashed' : 'solid',
      label: allLayers && !retryBudget ? '27x flood!' : retryBudget ? 'capped <=10%' : '3x retries'
    }
  ];

  const flows: PacketFlowSpec[] = [];
  if (severe) {
    flows.push(
      { id: 'sb-f1', edgeIds: ['c-gw', 'gw-co', 'co-pt'], kind: 'heavy', ratePerSec: allLayers ? 2.2 : 1.5 },
      {
        id: 'sb-f2',
        edgeIds: ['gw-co', 'co-pt'],
        kind: 'fail',
        ratePerSec: allLayers ? 1.8 : 1.1,
        failAtProgress: 0.9,
        phaseOffset: backoff === 'exponential' ? 0.0 : 0.25
      },
      {
        id: 'sb-f3',
        edgeIds: ['co-pt'],
        kind: 'fail',
        ratePerSec: allLayers ? 2.0 : 1.2,
        failAtProgress: 0.88,
        phaseOffset: backoff === 'exponential' ? 0.02 : 0.55
      }
    );
  } else if (elevated) {
    flows.push(
      { id: 'sb-ok', edgeIds: ['c-gw', 'gw-co', 'co-pt'], kind: 'request', ratePerSec: 1.0 },
      {
        id: 'sb-ret',
        edgeIds: ['co-pt'],
        kind: 'compensate',
        ratePerSec: retryBudget ? 0.45 : 0.85,
        phaseOffset: backoff === 'exponential' ? 0.0 : 0.37
      },
      {
        id: 'sb-err',
        edgeIds: ['co-pt'],
        kind: 'fail',
        ratePerSec: 0.45,
        failAtProgress: 0.86,
        phaseOffset: 0.62
      }
    );
  } else {
    flows.push(
      { id: 'sb-ok', edgeIds: ['c-gw', 'gw-co', 'co-pt'], kind: 'request', ratePerSec: 0.95 },
      { id: 'sb-ret', edgeIds: ['co-pt'], kind: 'health', ratePerSec: 0.3, phaseOffset: 0.35 },
      { id: 'sb-res', edgeIds: ['co-pt', 'gw-co', 'c-gw'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.65 }
    );
  }

  const metrics: MetricCardSpec[] = [
    { id: 'traffic-amp', label: 'TRAFFIC AMP', value: ampVal, tone: ampTone },
    { id: 'partner-cpu', label: 'PARTNER CPU', value: cpuVal, tone: cpuTone },
    { id: 'recovery', label: 'RECOVERY TIME', value: recVal, tone: recTone },
    { id: 'checkout-p95', label: 'CHECKOUT P95', value: p95Val, tone: p95Tone }
  ];

  return { nodes, edges, flows, metrics };
}

export const RETRIES_JITTER_DIAGRAM: LessonDiagramSpec = {
  slug: 'retries-jitter',
  legend: ['request', 'heavy', 'response', 'health', 'compensate', 'fail'],
  sandbox: {
    hint: 'Inject a 30% brownout and compare immediate retries, exponential backoff, full jitter, multi-layer amplification, and retry budgets.',
    initialState: {
      backoff: 'full-jitter',
      retryHops: 'edge-only',
      retryBudget: true,
      brownout: true
    },
    controls: [
      {
        id: 'backoff',
        kind: 'select',
        label: 'Backoff Strategy',
        options: [
          { value: 'immediate', label: 'Immediate (0 ms)' },
          { value: 'exponential', label: 'Exponential (No Jitter)' },
          { value: 'full-jitter', label: 'Exp + Full Jitter' }
        ],
        defaultValue: 'full-jitter'
      },
      {
        id: 'retryHops',
        kind: 'select',
        label: 'Retry Layers',
        options: [
          { value: 'all-layers', label: 'All 3 Layers (27×)' },
          { value: 'edge-only', label: 'Single Layer (3×)' }
        ],
        defaultValue: 'edge-only'
      },
      {
        id: 'retryBudget',
        kind: 'toggle',
        label: 'Retry Budget (10%)',
        defaultValue: true
      },
      {
        id: 'brownout',
        kind: 'toggle',
        label: '30% Brownout',
        defaultValue: true
      }
    ],
    computeScene: computeRetriesSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: No timeout
    {
      step: 1,
      shortLabel: 'No timeout',
      badge: 'PROBLEM',
      title: 'Missing HTTP timeouts freeze your entire service thread pool',
      summary: [
        'Checkout API calls Payment Partner using a default HTTP client with an infinite socket read timeout. When the partner stalls on a locked DB query, every request hangs indefinitely.',
        'Within seconds, all 200 Tomcat worker threads are pinned waiting on dead sockets — Checkout freezes completely, even for healthy endpoints!'
      ],
      callout: {
        kind: 'warn',
        label: 'Silent killer',
        text: 'Default timeouts in many HTTP libraries are infinite or 60+ seconds. One slow partner can exhaust your entire JVM thread pool before a single error is logged.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'traffic-amp', label: 'READ TIMEOUT', value: 'Infinite (∞)', tone: 'bad' },
        { id: 'partner-cpu', label: 'TOMCAT POOL', value: '200 / 200 busy', tone: 'bad' },
        { id: 'recovery', label: 'CHECKOUT STATE', value: 'Frozen (504)', tone: 'bad' },
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '> 60 s hung', tone: 'bad' }
      ],
      nodes: [
        makeClients({
          pos: POS.chainLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'hung spinners!', tone: 'danger' },
          bottomPill: '504 Gateway'
        }),
        makeCheckout({
          pos: POS.chainMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 100, display: '200/200 threads' },
          badge: { text: 'pool exhausted!', tone: 'danger' },
          bottomPill: 'readTimeout = ∞'
        }),
        makePartner({
          pos: POS.chainRight,
          tone: 'amber',
          status: 'down',
          badge: { text: 'DB lock hang!', tone: 'danger' },
          bottomPill: 'never replies'
        })
      ],
      edges: [
        { id: 'c-co', from: 'clients', to: 'checkout' },
        { id: 'co-pt', from: 'checkout', to: 'partner', style: 'dashed', label: 'hanging sockets (∞)' }
      ],
      flows: [
        { id: 's1-in', edgeIds: ['c-co'], kind: 'heavy', ratePerSec: 1.2 },
        { id: 's1-hang', edgeIds: ['co-pt'], kind: 'fail', ratePerSec: 0.45, failAtProgress: 0.92 }
      ]
    },

    // STEP 2 — SOLUTION: Split timeouts
    {
      step: 2,
      shortLabel: 'Split timeouts',
      badge: 'SOLUTION',
      title: 'Enforce explicit connect (500 ms) and read (2 s) timeouts',
      summary: [
        'Configure both a tight connect timeout (500 ms for TCP/TLS handshake) and a bounded read timeout (2 s for response bytes) on Spring RestClient or WebClient.',
        'Stalled sockets now abort fast and return threads to the pool cleanly, keeping Checkout responsive for healthy traffic while failing affected payments predictably.'
      ],
      callout: {
        kind: 'tip',
        label: 'Always set both',
        text: 'A connect timeout catches unreachable hosts in milliseconds; a read timeout caps slow responses after the TCP socket is already open.'
      },
      changes: [
        { op: '+', text: 'Connect timeout set to 500 ms on HTTP client' },
        { op: '+', text: 'Socket read timeout capped at 2 s' },
        { op: '~', text: 'Tomcat threads pinned: 200/200 → 24/200 healthy' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'traffic-amp', label: 'TIMEOUTS', value: '500ms / 2s', tone: 'good' },
        { id: 'partner-cpu', label: 'TOMCAT POOL', value: '24 / 200 busy', tone: 'good' },
        { id: 'recovery', label: 'CHECKOUT STATE', value: 'Responsive ✓', tone: 'good' },
        { id: 'checkout-p95', label: 'FAIL-FAST CAP', value: '≤ 2.0 s', tone: 'good' }
      ],
      nodes: [
        makeClients({
          pos: POS.chainLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'fast feedback', tone: 'ok' },
          bottomPill: 'no hangs ✓'
        }),
        makeCheckout({
          pos: POS.chainMid,
          tone: 'green',
          status: 'healthy',
          meter: { value: 12, display: '24/200 threads' },
          badge: { text: 'conn 500ms · read 2s', tone: 'ok' },
          bottomPill: 'threads freed'
        }),
        makePartner({
          pos: POS.chainRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'slow query', tone: 'warn' },
          bottomPill: 'aborted @ 2s'
        })
      ],
      edges: [
        { id: 'c-co', from: 'clients', to: 'checkout', bidirectional: true },
        { id: 'co-pt', from: 'checkout', to: 'partner', style: 'dashed', label: '500ms conn · 2s read' }
      ],
      flows: [
        { id: 's2-ok', edgeIds: ['c-co'], kind: 'response', ratePerSec: 0.95 },
        { id: 's2-cut', edgeIds: ['co-pt'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.78, phaseOffset: 0.3 }
      ]
    },

    // STEP 3 — PROBLEM: Retry storm
    {
      step: 3,
      shortLabel: 'Retry storm',
      badge: 'PROBLEM',
      title: 'Multi-layer immediate retries amplify traffic by 3 × 3 × 3 = 27×',
      summary: [
        'Every layer adds "helpful" retries: Clients retry 3×, API Gateway retries 3×, and Checkout retries 3× immediately with zero delay.',
        'When Payment Partner has a brief 20% brownout, retries multiply across hops into a 27× traffic flood — turning a tiny blip into a full cascading outage!'
      ],
      callout: {
        kind: 'warn',
        label: 'Multiplicative math',
        text: 'Retries compound across call depth: N layers with R attempts each generate up to R^N downstream calls (3^3 = 27×) right when the target is weakest.'
      },
      changes: [
        { op: '+', text: 'Naive 3× immediate retries enabled on all 3 hops' },
        { op: '-', text: 'Payment Partner drowned under 27× amplification' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'traffic-amp', label: 'TRAFFIC AMP', value: '27× STORM!', tone: 'bad' },
        { id: 'partner-cpu', label: 'PARTNER CPU', value: '100% Meltdown', tone: 'bad' },
        { id: 'recovery', label: 'RECOVERY TIME', value: 'Never (Outage)', tone: 'bad' },
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '18.4 s (504)', tone: 'bad' }
      ],
      nodes: [
        makeClients({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '3× retries!', tone: 'danger' },
          bottomPill: '1x → 3x'
        }),
        makeGateway({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '3× retries!', tone: 'danger' },
          bottomPill: '3x → 9x'
        }),
        makeCheckout({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '3× retries!', tone: 'danger' },
          bottomPill: '9x → 27x!'
        }),
        makePartner({
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 100, display: '100% CPU' },
          badge: { text: '27× flood!', tone: 'danger' },
          bottomPill: 'self-DDoS'
        })
      ],
      edges: [
        { id: 'c-gw', from: 'clients', to: 'gateway', label: '3×' },
        { id: 'gw-co', from: 'gateway', to: 'checkout', label: '9×' },
        { id: 'co-pt', from: 'checkout', to: 'partner', style: 'dashed', label: '27× flood!' }
      ],
      flows: [
        { id: 's3-1', edgeIds: ['c-gw', 'gw-co', 'co-pt'], kind: 'heavy', ratePerSec: 2.0 },
        { id: 's3-2', edgeIds: ['gw-co', 'co-pt'], kind: 'fail', ratePerSec: 1.8, failAtProgress: 0.9, phaseOffset: 0.2 },
        { id: 's3-3', edgeIds: ['co-pt'], kind: 'fail', ratePerSec: 2.2, failAtProgress: 0.88, phaseOffset: 0.5 }
      ]
    },

    // STEP 4 — SOLUTION: Exponential backoff + single-layer + transient/idempotent only
    {
      step: 4,
      shortLabel: 'Exp backoff',
      badge: 'SOLUTION',
      title: 'Retry at one layer with exponential backoff on safe errors only',
      summary: [
        'Disable retries at intermediate layers and retry only at Checkout using exponential backoff (100 ms → 200 ms → 400 ms), giving the partner breathing room to recover.',
        'Retry strictly transient failures (503, 429, socket timeout) on idempotent calls — never 400/404 validation errors or non-idempotent POSTs without an Idempotency-Key.'
      ],
      callout: {
        kind: 'insight',
        label: 'Idempotency prerequisite',
        text: 'A timed-out payment POST may have already committed on the server. Always attach an Idempotency-Key header before retrying any mutating request.'
      },
      changes: [
        { op: '-', text: 'Disabled retries at Clients and API Gateway (1 layer only)' },
        { op: '+', text: 'Exponential backoff: 100 ms → 200 ms → 400 ms' },
        { op: '+', text: 'Allowlist: 503 / 429 / Timeout + Idempotency-Key' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'traffic-amp', label: 'TRAFFIC AMP', value: '≤ 3× (1 layer)', tone: 'good' },
        { id: 'partner-cpu', label: 'PARTNER CPU', value: '62% Easing', tone: 'warn' },
        { id: 'recovery', label: 'BACKOFF', value: '100→200→400ms', tone: 'good' },
        { id: 'checkout-p95', label: 'NON-RETRYABLE', value: '400/404 fast', tone: 'good' }
      ],
      nodes: [
        makeClients({
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1× call', tone: 'ok' },
          bottomPill: 'no retry loop'
        }),
        makeGateway({
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'pass-through', tone: 'ok' },
          bottomPill: 'no retries ✓'
        }),
        makeCheckout({
          tone: 'green',
          status: 'healthy',
          badge: { text: '100→200→400ms', tone: 'ok' },
          bottomPill: 'Idempotency-Key'
        }),
        makePartner({
          tone: 'violet',
          status: 'warning',
          meter: { value: 62, display: '62% CPU' },
          badge: { text: '503 only retried', tone: 'warn' },
          bottomPill: '400 fails fast'
        })
      ],
      edges: [
        { id: 'c-gw', from: 'clients', to: 'gateway', bidirectional: true },
        { id: 'gw-co', from: 'gateway', to: 'checkout', bidirectional: true },
        { id: 'co-pt', from: 'checkout', to: 'partner', label: 'exp backoff (1 hop)' }
      ],
      flows: [
        { id: 's4-req', edgeIds: ['c-gw', 'gw-co', 'co-pt'], kind: 'request', ratePerSec: 0.9 },
        { id: 's4-ret', edgeIds: ['co-pt'], kind: 'compensate', ratePerSec: 0.5, phaseOffset: 0.4 },
        { id: 's4-res', edgeIds: ['co-pt', 'gw-co', 'c-gw'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.7 }
      ]
    },

    // STEP 5 — PROBLEM: Thundering herd
    {
      step: 5,
      shortLabel: 'Thundering herd',
      badge: 'PROBLEM',
      title: 'Deterministic backoff synchronizes 5,000 retries into hammer waves',
      summary: [
        'Suppose Payment Partner hiccups for 1 second. All 5,000 active clients fail together at t = 0 and schedule the exact same deterministic delays: 100 ms, 300 ms, and 700 ms.',
        'Instead of smoothing load, fixed exponential backoff marches every client in lockstep — synchronized retry spikes keep knocking the partner back down!'
      ],
      callout: {
        kind: 'warn',
        label: 'Lockstep resonance',
        text: 'Watch the packets arrive in tight synchronized bursts: when everyone sleeps for the exact same duration, you just delay the stampede by 100 ms.'
      },
      changes: [
        { op: '~', text: '5,000 clients fail simultaneously at t = 0 ms' },
        { op: '-', text: 'Synchronized waves slam partner at 100, 300, 700 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'traffic-amp', label: 'RETRY PATTERN', value: 'Sync Spikes!', tone: 'bad' },
        { id: 'partner-cpu', label: 'PARTNER CPU', value: '96% Hammered', tone: 'bad' },
        { id: 'recovery', label: 'RECOVERY TIME', value: '~24 s (Spikes)', tone: 'bad' },
        { id: 'checkout-p95', label: 'WAVE TIMING', value: 't=100,300,700', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'cohort-a',
          kind: 'client',
          label: 'Cohort A',
          pos: POS.cohortA,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'retry @ 100ms', tone: 'danger' }
        },
        {
          id: 'cohort-b',
          kind: 'client',
          label: 'Cohort B',
          pos: POS.cohortB,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'retry @ 100ms', tone: 'danger' }
        },
        {
          id: 'cohort-c',
          kind: 'client',
          label: 'Cohort C',
          pos: POS.cohortC,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'retry @ 100ms', tone: 'danger' }
        },
        {
          id: 'sync-timer',
          kind: 'gateway',
          label: 'Sync\nTimer',
          pos: POS.fanMid,
          tone: 'amber',
          status: 'overloaded',
          badge: { text: 'no jitter!', tone: 'danger' },
          bottomPill: '5,000 in lockstep'
        },
        makePartner({
          pos: POS.fanRight,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 96, display: '96% CPU' },
          badge: { text: 'herd spike!', tone: 'danger' },
          bottomPill: 're-crashes!'
        })
      ],
      edges: [
        { id: 'a-sync', from: 'cohort-a', to: 'sync-timer' },
        { id: 'b-sync', from: 'cohort-b', to: 'sync-timer' },
        { id: 'c-sync', from: 'cohort-c', to: 'sync-timer' },
        { id: 'sync-pt', from: 'sync-timer', to: 'partner', style: 'dashed', label: 'synchronized wave!' }
      ],
      flows: [
        // Exact same phaseOffset = 0.0 visually demonstrates lockstep thundering herd!
        { id: 's5-a', edgeIds: ['a-sync', 'sync-pt'], kind: 'heavy', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 's5-b', edgeIds: ['b-sync', 'sync-pt'], kind: 'heavy', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 's5-c', edgeIds: ['c-sync', 'sync-pt'], kind: 'heavy', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 's5-fail', edgeIds: ['sync-pt'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.9, phaseOffset: 0.0 }
      ]
    },

    // STEP 6 — SOLUTION: Full jitter
    {
      step: 6,
      shortLabel: 'Full jitter',
      badge: 'SOLUTION',
      title: 'Full Jitter breaks synchronization into a smooth, recoverable trickle',
      summary: [
        'Instead of sleeping a fixed duration, pick a random wait uniformly from [0, min(cap, base × 2^attempt)] — AWS’s proven Full Jitter formula.',
        'The 5,000 retries spread evenly across the backoff window, eliminating resonance spikes so Payment Partner recovers in seconds!'
      ],
      callout: {
        kind: 'tip',
        label: 'AWS Architecture Blog result',
        text: 'In AWS simulations, Full Jitter achieves both the lowest total work and fastest client completion compared to plain backoff or equal jitter.'
      },
      changes: [
        { op: '+', text: 'Full Jitter: sleep = random(0, min(cap, base × 2^n))' },
        { op: '~', text: 'Partner CPU spikes: 96% hammered → 48% smooth' },
        { op: '~', text: 'Recovery time: ~24 s → ~3 s' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'traffic-amp', label: 'RETRY PATTERN', value: 'Smooth Trickle', tone: 'good' },
        { id: 'partner-cpu', label: 'PARTNER CPU', value: '48% Steady', tone: 'good' },
        { id: 'recovery', label: 'RECOVERY TIME', value: '~3 s (Fast)', tone: 'good' },
        { id: 'checkout-p95', label: 'JITTER FORMULA', value: 'rand(0, exp)', tone: 'good' }
      ],
      nodes: [
        {
          id: 'cohort-a',
          kind: 'client',
          label: 'Cohort A',
          pos: POS.cohortA,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'rand 38ms', tone: 'ok' }
        },
        {
          id: 'cohort-b',
          kind: 'client',
          label: 'Cohort B',
          pos: POS.cohortB,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'rand 174ms', tone: 'ok' }
        },
        {
          id: 'cohort-c',
          kind: 'client',
          label: 'Cohort C',
          pos: POS.cohortC,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'rand 312ms', tone: 'ok' }
        },
        {
          id: 'jitter-gate',
          kind: 'gateway',
          label: 'Full\nJitter',
          pos: POS.fanMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'rand(0, cap)', tone: 'ok' },
          bottomPill: 'desynchronized ✓'
        },
        makePartner({
          pos: POS.fanRight,
          tone: 'green',
          status: 'healthy',
          meter: { value: 48, display: '48% CPU' },
          badge: { text: 'recovered ✓', tone: 'ok' },
          bottomPill: 'flat load curve'
        })
      ],
      edges: [
        { id: 'a-jit', from: 'cohort-a', to: 'jitter-gate' },
        { id: 'b-jit', from: 'cohort-b', to: 'jitter-gate' },
        { id: 'c-jit', from: 'cohort-c', to: 'jitter-gate' },
        { id: 'jit-pt', from: 'jitter-gate', to: 'partner', bidirectional: true, label: 'even trickle ✓' }
      ],
      flows: [
        // Evenly staggered phaseOffsets visually demonstrate smooth desynchronized flow!
        { id: 's6-a', edgeIds: ['a-jit', 'jit-pt'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 's6-b', edgeIds: ['b-jit', 'jit-pt'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 's6-c', edgeIds: ['c-jit', 'jit-pt'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.67 },
        { id: 's6-ok', edgeIds: ['jit-pt'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 7 — TECHNIQUE: Retry budget
    {
      step: 7,
      shortLabel: 'Retry budget',
      badge: 'TECHNIQUE',
      title: 'Cap total retries at ≤ 10% with a per-service Retry Budget',
      summary: [
        'Even single-layer jittered retries still triple load (3×) when a partner goes completely hard-down. A Retry Budget uses a token bucket: every successful call deposits 1 token, while a retry costs 10 tokens.',
        'Once retries hit 10% of normal traffic, extra retries are skipped automatically — stopping your fleet from DDoSing a recovering dependency.'
      ],
      callout: {
        kind: 'insight',
        label: 'Google SRE Book rule',
        text: 'Per-request retry counts cannot see fleet-wide failure. A shared 10% retry budget caps total extra load at 1.1× even during a 100% downstream outage.'
      },
      changes: [
        { op: '+', text: 'Per-client Retry Budget token bucket (≤ 10% overhead)' },
        { op: '~', text: 'Hard-down traffic amplification: 3.0× → 1.1× max' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'traffic-amp', label: 'TRAFFIC AMP', value: '1.1× Budget', tone: 'good' },
        { id: 'partner-cpu', label: 'BUDGET CAP', value: '≤ 10% retries', tone: 'good' },
        { id: 'recovery', label: 'EXCESS RETRIES', value: 'Shed cleanly', tone: 'good' },
        { id: 'checkout-p95', label: 'PARTNER LOAD', value: 'Protected ✓', tone: 'good' }
      ],
      nodes: [
        makeClients({
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1,000 req/s', tone: 'neutral' },
          bottomPill: 'steady ingress'
        }),
        makeCheckout({
          pos: POS.hop2,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'tries budget', tone: 'ok' },
          bottomPill: '1x + probe'
        }),
        {
          id: 'budget',
          kind: 'gateway',
          label: 'Retry\nBudget',
          pos: POS.hop3,
          tone: 'teal',
          status: 'warning',
          meter: { value: 90, display: '≤ 10% cap' },
          badge: { text: 'max +100/s', tone: 'warn' },
          bottomPill: 'sheds 90% retries'
        },
        makePartner({
          tone: 'stone',
          status: 'draining',
          badge: { text: 'hard down!', tone: 'danger' },
          bottomPill: '1.1x max load'
        })
      ],
      edges: [
        { id: 'c-co', from: 'clients', to: 'checkout' },
        { id: 'co-bg', from: 'checkout', to: 'budget' },
        { id: 'bg-pt', from: 'budget', to: 'partner', style: 'dashed', label: 'capped ≤ 1.1×' }
      ],
      flows: [
        { id: 's7-in', edgeIds: ['c-co', 'co-bg'], kind: 'request', ratePerSec: 1.0 },
        { id: 's7-probe', edgeIds: ['bg-pt'], kind: 'health', ratePerSec: 0.35, phaseOffset: 0.2 },
        { id: 's7-shed', edgeIds: ['co-bg'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.85, phaseOffset: 0.55 }
      ]
    },

    // STEP 8 — TECHNIQUE: Deadline propagation
    {
      step: 8,
      shortLabel: 'Deadline prop',
      badge: 'TECHNIQUE',
      title: 'Propagate end-to-end deadlines so hops never do zombie work',
      summary: [
        'Attach an absolute deadline (X-Request-Deadline or gRPC grpc-timeout) at the edge — say 500 ms total. Each hop subtracts elapsed time before calling downstream.',
        'If only 40 ms remains when Checkout is ready to call Payment Partner (which needs ~120 ms), Checkout cancels immediately instead of executing work the caller already abandoned!'
      ],
      callout: {
        kind: 'tip',
        label: 'No zombie requests',
        text: 'Without deadline propagation, downstream services finish expensive DB writes and retries long after the mobile client already showed a timeout screen.'
      },
      changes: [
        { op: '+', text: 'Edge stamps 500 ms end-to-end deadline header' },
        { op: '+', text: 'Checkout checks remaining budget (40 ms) → cancels early' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'traffic-amp', label: 'E2E BUDGET', value: '500 ms total', tone: 'neutral' },
        { id: 'partner-cpu', label: 'AT CHECKOUT', value: '40 ms left!', tone: 'warn' },
        { id: 'recovery', label: 'ZOMBIE WORK', value: '0% wasted ✓', tone: 'good' },
        { id: 'checkout-p95', label: 'DECISION', value: 'Cancel early', tone: 'good' }
      ],
      nodes: [
        {
          id: 'mobile',
          kind: 'client',
          label: 'Mobile\nClient',
          pos: POS.hop1,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '500 ms SLO', tone: 'ok' },
          bottomPill: 't = 0 ms'
        },
        makeGateway({
          tone: 'teal',
          status: 'healthy',
          badge: { text: '460 ms left', tone: 'ok' },
          bottomPill: 'X-Deadline'
        }),
        makeCheckout({
          tone: 'amber',
          status: 'warning',
          badge: { text: '40 ms left!', tone: 'warn' },
          bottomPill: 'abort early ✓'
        }),
        makePartner({
          tone: 'green',
          status: 'idle',
          badge: { text: '0 wasted work', tone: 'ok' },
          bottomPill: 'never called'
        })
      ],
      edges: [
        { id: 'm-gw', from: 'mobile', to: 'gateway', label: '500 ms' },
        { id: 'gw-co', from: 'gateway', to: 'checkout', label: '460 ms left' },
        { id: 'co-pt', from: 'checkout', to: 'partner', style: 'dashed', label: '40ms < min → skip' }
      ],
      flows: [
        { id: 's8-go', edgeIds: ['m-gw', 'gw-co'], kind: 'request', ratePerSec: 0.9 },
        { id: 's8-stop', edgeIds: ['co-pt'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.32, phaseOffset: 0.45 }
      ]
    },

    // STEP 9 — INSIGHT: Retry checklist
    {
      step: 9,
      shortLabel: 'Retry checklist',
      badge: 'INSIGHT',
      title: 'Production retry rules: what to retry, how to wait, when to stop',
      summary: [
        'Safe retries combine four guardrails: retry only idempotent operations on transient errors, bound attempts to 2–3 with Full Jitter, retry at one layer only, and honor Retry-After.',
        'Pair retries with explicit connect/read timeouts, a 10% retry budget, and propagated deadlines so failures degrade gracefully instead of cascading.'
      ],
      callout: {
        kind: 'insight',
        label: 'Honor Retry-After',
        text: 'When a downstream returns HTTP 429 or 503 with a Retry-After header, obey that server-supplied wait window instead of guessing a shorter backoff.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'traffic-amp', label: 'MAX ATTEMPTS', value: '2–3 (1 hop)', tone: 'good' },
        { id: 'partner-cpu', label: 'WAIT FORMULA', value: 'Full Jitter', tone: 'good' },
        { id: 'recovery', label: 'FLEET CAP', value: '≤ 10% budget', tone: 'good' },
        { id: 'checkout-p95', label: 'MUTATIONS', value: 'Idemp. Key', tone: 'good' }
      ],
      nodes: [
        {
          id: 'card-safe',
          kind: 'callout-card',
          label: 'Safe to Retry',
          pos: POS.cardTL,
          cardLines: [
            { text: 'Transient: 503, 429, conn/read TO', highlight: true },
            { text: 'GET/PUT/DELETE or Idempotency-Key' },
            { text: 'Bound strictly to 2–3 attempts' }
          ]
        },
        {
          id: 'card-never',
          kind: 'callout-card',
          label: 'Never Retry Blindly',
          pos: POS.cardTR,
          cardLines: [
            { text: '400, 401, 403, 404, 422 bugs', highlight: true },
            { text: 'Non-idempotent POST w/o key' },
            { text: 'Calls past remaining deadline' }
          ]
        },
        {
          id: 'card-wait',
          kind: 'callout-card',
          label: 'Backoff & Jitter',
          pos: POS.cardBL,
          cardLines: [
            { text: 'random(0, min(cap, base × 2^n))', highlight: true },
            { text: 'Respect server Retry-After header' },
            { text: 'Breaks thundering-herd spikes' }
          ]
        },
        {
          id: 'card-blast',
          kind: 'callout-card',
          label: 'Blast-Radius Caps',
          pos: POS.cardBR,
          cardLines: [
            { text: 'Retry at ONE layer only (no 3^N)', highlight: true },
            { text: 'Enforce ≤ 10% Retry Budget cap' },
            { text: 'Propagate end-to-end deadlines' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 10 — PLAYGROUND: Sandbox
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: trigger a brownout and stop a 27× retry storm live',
      summary: [
        'Switch Retry Layers to All 3 Layers (27×), disable Retry Budget, and pick Immediate (0 ms) to watch a 30% brownout melt Payment Partner at 100% CPU.',
        'Then enable Single Layer (3×), Exp + Full Jitter, and Retry Budget (10%) to cut amplification to 1.1× and recover in ~3 seconds.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Set connect + read timeouts · retry only transient/idempotent calls at 1 layer · randomize with Full Jitter · enforce a 10% Retry Budget and end-to-end deadlines.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'traffic-amp', label: 'TRAFFIC AMP', value: '1.1× Budget', tone: 'good' },
        { id: 'partner-cpu', label: 'PARTNER CPU', value: '48% Healthy', tone: 'good' },
        { id: 'recovery', label: 'RECOVERY TIME', value: '~3 s (Fast)', tone: 'good' },
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '190 ms', tone: 'good' }
      ],
      nodes: [
        makeClients({
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'fast recovery', tone: 'ok' },
          bottomPill: '1x traffic'
        }),
        makeGateway({
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'no retries ✓', tone: 'ok' },
          bottomPill: '10% budget'
        }),
        makeCheckout({
          tone: 'green',
          status: 'healthy',
          badge: { text: '10% budget ✓', tone: 'ok' },
          bottomPill: 'full jitter'
        }),
        makePartner({
          tone: 'green',
          status: 'healthy',
          meter: { value: 48, display: '48% CPU' },
          badge: { text: 'recovering ✓', tone: 'ok' },
          bottomPill: 'headroom ok'
        })
      ],
      edges: [
        { id: 'c-gw', from: 'clients', to: 'gateway', bidirectional: true },
        { id: 'gw-co', from: 'gateway', to: 'checkout' },
        { id: 'co-pt', from: 'checkout', to: 'partner', label: 'capped <=10%' }
      ],
      flows: [
        { id: 'sb-ok', edgeIds: ['c-gw', 'gw-co', 'co-pt'], kind: 'request', ratePerSec: 0.95 },
        { id: 'sb-ret', edgeIds: ['co-pt'], kind: 'health', ratePerSec: 0.3, phaseOffset: 0.35 },
        { id: 'sb-res', edgeIds: ['co-pt', 'gw-co', 'c-gw'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.65 }
      ]
    }
  ]
};
