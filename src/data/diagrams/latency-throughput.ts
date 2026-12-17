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
  users: { gx: -2.8, gy: 2.8 },
  gateway: { gx: -0.7, gy: 0.6 },
  svcA: { gx: -1.3, gy: -3.2 },
  svcB: { gx: 1.7, gy: -2.0 },
  svcC: { gx: 4.7, gy: -0.8 },
  kafka: { gx: 1.6, gy: 2.3 },
  callout: { gx: -3.5, gy: -1.7 }
};

const USERS: DiagramNodeSpec = {
  id: 'users',
  kind: 'users',
  label: 'Users',
  pos: POS.users,
  status: 'healthy',
  bottomPill: 'API Callers'
};

function computeLatencySandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const util = Math.max(20, Math.min(98, Number(state.utilization ?? 70)));
  const fanout = Math.max(1, Math.min(20, Number(state.fanout ?? 8)));
  const hedged = Boolean(state.hedged ?? false);
  const asyncOffload = Boolean(state.asyncOffload ?? false);

  const effectiveUtil = asyncOffload ? Math.max(20, util - 24) : util;
  // M/M/1-inspired queuing multiplier: 1 / (1 - rho)
  const rho = Math.min(0.97, effectiveUtil / 100);
  const baseServiceMs = 18;
  const queueFactor = 1 / (1 - rho);
  const singleP50 = Math.round(baseServiceMs * (0.7 + rho * 0.8));
  const singleP95 = Math.round(baseServiceMs * Math.min(28, 1 + queueFactor * 0.9));

  // Tail amplification across N parallel downstream calls: P(slow) = 1 - (1 - 0.02)^N
  const slowProb = 1 - Math.pow(0.98, fanout);
  const fanoutPenalty = hedged ? 0.38 : 1.0;
  const p99Ms = Math.round(
    singleP95 * (1.25 + slowProb * 5.2 * fanoutPenalty) + (fanout > 1 ? fanout * 4 * fanoutPenalty : 0)
  );
  const p95Ms = Math.round(singleP95 * (1 + slowProb * 1.4 * fanoutPenalty));
  const queueDepth = effectiveUtil >= 85 ? Math.round((effectiveUtil - 78) * 3.8) : 0;

  const fmt = (ms: number) => (ms >= 1000 ? `${(ms / 1000).toFixed(1)} s` : `${ms} ms`);

  const gwStatus = effectiveUtil >= 92 ? 'overloaded' : effectiveUtil >= 78 ? 'warning' : 'healthy';

  const nodes: DiagramNodeSpec[] = [
    USERS,
    {
      id: 'gateway',
      kind: 'gateway',
      label: 'API\nGateway',
      pos: POS.gateway,
      tone: 'amber',
      status: gwStatus,
      meter: { value: effectiveUtil },
      badge:
        queueDepth > 0
          ? { text: `${queueDepth} queued`, tone: 'danger' }
          : hedged
            ? { text: 'hedged retries', tone: 'ok' }
            : undefined,
      bottomPill: `${fanout}× fan-out`
    },
    {
      id: 'svc-a',
      kind: 'server',
      label: 'Pricing',
      pos: POS.svcA,
      tone: 'blue',
      status: 'healthy',
      meter: { value: Math.min(95, Math.round(effectiveUtil * 0.85)) }
    },
    {
      id: 'svc-b',
      kind: 'server',
      label: 'Inventory',
      pos: POS.svcB,
      tone: 'violet',
      status: !hedged && fanout >= 10 ? 'warning' : 'healthy',
      meter: { value: Math.min(99, Math.round(effectiveUtil * (hedged ? 0.88 : 1.04))) },
      badge: !hedged && fanout >= 10 ? { text: '1% GC pause', tone: 'warn' } : undefined
    },
    {
      id: 'svc-c',
      kind: 'server',
      label: 'Promos',
      pos: POS.svcC,
      tone: 'green',
      status: 'healthy',
      meter: { value: Math.min(94, Math.round(effectiveUtil * 0.82)) }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'u-gw', from: 'users', to: 'gateway' },
    { id: 'gw-a', from: 'gateway', to: 'svc-a', via: [{ gx: -1.3, gy: -0.9 }] },
    { id: 'gw-b', from: 'gateway', to: 'svc-b' },
    { id: 'gw-c', from: 'gateway', to: 'svc-c', via: [{ gx: 2.0, gy: 0.7 }] }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'lt-in', edgeIds: ['u-gw'], kind: 'request', ratePerSec: Math.max(0.6, effectiveUtil / 60) },
    { id: 'lt-a', edgeIds: ['gw-a'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0 },
    { id: 'lt-b', edgeIds: ['gw-b'], kind: hedged ? 'health' : 'heavy', ratePerSec: 0.85, phaseOffset: 0.33 },
    { id: 'lt-c', edgeIds: ['gw-c'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.66 }
  ];

  if (asyncOffload) {
    nodes.push({
      id: 'kafka',
      kind: 'queue',
      label: 'Kafka\nAsync',
      pos: POS.kafka,
      tone: 'teal',
      status: 'healthy',
      badge: { text: 'offloaded work', tone: 'ok' }
    });
    edges.push({ id: 'gw-k', from: 'gateway', to: 'kafka', style: 'dashed' });
    flows.push({ id: 'lt-k', edgeIds: ['gw-k'], kind: 'event', ratePerSec: 0.8 });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'util', label: 'UTILIZATION', value: `${effectiveUtil}%`, tone: effectiveUtil >= 88 ? 'bad' : effectiveUtil >= 75 ? 'warn' : 'good' },
    { id: 'p50', label: 'P50 MEDIAN', value: fmt(singleP50), tone: 'good' },
    { id: 'p95', label: 'P95 LATENCY', value: fmt(p95Ms), tone: p95Ms >= 500 ? 'bad' : p95Ms >= 180 ? 'warn' : 'good' },
    { id: 'p99', label: 'P99 TAIL', value: fmt(p99Ms), tone: p99Ms >= 800 ? 'bad' : p99Ms >= 260 ? 'warn' : 'good' },
    { id: 'tail-hit', label: 'SLOW FAN-OUT', value: `${Math.round(slowProb * 100)}%`, tone: slowProb > 0.2 ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const LATENCY_THROUGHPUT_DIAGRAM: LessonDiagramSpec = {
  slug: 'latency-throughput',
  legend: ['request', 'heavy', 'event', 'fail'],
  sandbox: {
    hint: 'Push utilization past 85%, increase fan-out calls, then enable Hedged Requests or Async Kafka offload.',
    initialState: {
      utilization: 70,
      fanout: 8,
      hedged: false,
      asyncOffload: false
    },
    controls: [
      { id: 'utilization', kind: 'slider', label: 'Server Utilization', min: 25, max: 96, step: 3, unit: '%', defaultValue: 70 },
      { id: 'fanout', kind: 'slider', label: 'Parallel Fan-out', min: 1, max: 20, step: 1, unit: 'calls', defaultValue: 8 },
      { id: 'hedged', kind: 'toggle', label: 'Hedged Requests', defaultValue: false },
      { id: 'asyncOffload', kind: 'toggle', label: 'Offload to Kafka', defaultValue: false }
    ],
    computeScene: computeLatencySandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Baseline',
      badge: 'INSIGHT',
      title: 'Latency vs throughput: speed vs volume',
      summary: [
        'Latency is how long a single request takes (ms); throughput is how many requests the system finishes per second (QPS).',
        'Adding more servers raises throughput (more lanes on a highway), but does not make an already-uncongested single request finish faster.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key distinction',
        text: 'Improve latency by removing hops or caching; improve throughput by parallelizing across more workers.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'qps', label: 'THROUGHPUT', value: '1,200 / s', tone: 'good' },
        { id: 'p50', label: 'P50 LATENCY', value: '32 ms', tone: 'good' },
        { id: 'p99', label: 'P99 LATENCY', value: '68 ms', tone: 'good' },
        { id: 'util', label: 'UTILIZATION', value: '40%', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'server', label: 'Orders\nAPI', pos: POS.gateway, tone: 'blue', status: 'healthy', meter: { value: 40 } },
        { id: 'svc-b', kind: 'database', label: 'Postgres', pos: POS.svcB, tone: 'violet', status: 'healthy', meter: { value: 28 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b' }
      ],
      flows: [{ id: 'l1', edgeIds: ['u-gw', 'gw-b'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 2,
      shortLabel: 'Averages lie',
      badge: 'PROBLEM',
      title: 'Averages hide terrible tail latency',
      summary: [
        'Your dashboard reports a healthy 45 ms average latency, yet VIP customers with large shopping carts wait 1.4 seconds.',
        'Because 95% of requests are fast, a 5% slow tail barely moves the mean — always track p95 and p99 percentiles instead.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'The slowest 1% of requests often belong to your heaviest, highest-value users.'
      },
      changes: [
        { op: '+', text: '5% slow heavy-cart queries' },
        { op: '~', text: 'Mean looks calm (45 ms), p99 jumps to 1.4 s' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'qps', label: 'MEAN (AVG)', value: '45 ms', tone: 'neutral' },
        { id: 'p50', label: 'P50 MEDIAN', value: '30 ms', tone: 'good' },
        { id: 'p99', label: 'P99 TAIL', value: '1.4 s', tone: 'bad' },
        { id: 'util', label: 'UTILIZATION', value: '55%', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'server', label: 'Orders\nAPI', pos: POS.gateway, tone: 'blue', status: 'healthy', meter: { value: 55 } },
        { id: 'svc-b', kind: 'database', label: 'Postgres', pos: POS.svcB, tone: 'violet', status: 'warning', meter: { value: 62 }, badge: { text: 'p99 = 1.4 s', tone: 'danger' } },
        {
          id: 'pct-card',
          kind: 'callout-card',
          label: 'Latency Percentiles',
          pos: POS.callout,
          cardLines: [
            { text: 'p50 (median):   30 ms' },
            { text: 'p95 (1 in 20): 190 ms' },
            { text: 'p99 (1 in 100): 1.4 s', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b' }
      ],
      flows: [
        { id: 'l2-a', edgeIds: ['u-gw', 'gw-b'], kind: 'request', ratePerSec: 1.0 },
        { id: 'l2-h', edgeIds: ['u-gw', 'gw-b'], kind: 'heavy', ratePerSec: 0.35, phaseOffset: 0.5 }
      ]
    },
    {
      step: 3,
      shortLabel: 'Queue cliff',
      badge: 'PROBLEM',
      title: 'Above 80% utilization, queuing bends into a cliff',
      summary: [
        'Latency does not grow linearly with traffic: once CPU or thread pools cross ~80%, arriving requests start stacking in a wait queue.',
        'At 95% utilization, wait time dominates service time and p99 latency explodes exponentially.'
      ],
      callout: {
        kind: 'insight',
        label: 'Queuing theory rule',
        text: 'In M/M/1 queuing, wait time scales with 1 / (1 − ρ). Moving from 50% to 95% utilization multiplies queue wait by 10×.'
      },
      changes: [
        { op: '~', text: 'Utilization 55% → 95%' },
        { op: '~', text: 'Wait queue spikes (64 queued), p99 → 2.6 s' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'qps', label: 'THROUGHPUT', value: '2,800 / s', tone: 'warn' },
        { id: 'p50', label: 'P50 LATENCY', value: '240 ms', tone: 'warn' },
        { id: 'p99', label: 'P99 LATENCY', value: '2.6 s', tone: 'bad' },
        { id: 'util', label: 'UTILIZATION', value: '95%', tone: 'bad' }
      ],
      nodes: [
        USERS,
        {
          id: 'gateway',
          kind: 'server',
          label: 'Orders\nAPI',
          pos: POS.gateway,
          tone: 'blue',
          status: 'overloaded',
          meter: { value: 95 },
          badge: { text: '64 queued', tone: 'danger' }
        },
        { id: 'svc-b', kind: 'database', label: 'Postgres', pos: POS.svcB, tone: 'violet', status: 'warning', meter: { value: 84 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b' }
      ],
      flows: [
        { id: 'l3-1', edgeIds: ['u-gw', 'gw-b'], kind: 'request', ratePerSec: 1.6 },
        { id: 'l3-f', edgeIds: ['u-gw'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.9, phaseOffset: 0.4 }
      ]
    },
    {
      step: 4,
      shortLabel: 'Little’s Law',
      badge: 'TECHNIQUE',
      title: 'Size concurrency with Little’s Law (L = λ × W)',
      summary: [
        'Little’s Law connects concurrency (L), arrival rate (λ), and latency (W): at 2,000 req/s and 100 ms latency, 200 requests are in flight at once.',
        'If downstream latency suddenly triples to 300 ms, in-flight concurrency triples to 600 — instantly exhausting a 200-thread Tomcat pool!'
      ],
      callout: {
        kind: 'tip',
        label: 'JVM sizing insight',
        text: 'Slow downstream dependencies kill throughput by holding threads hostage — enforce strict timeouts and HikariCP bounds.'
      },
      changes: [
        { op: '+', text: 'Little’s Law concurrency calculation' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'qps', label: 'ARRIVAL (λ)', value: '2,000 / s', tone: 'neutral' },
        { id: 'p50', label: 'LATENCY (W)', value: '100 ms', tone: 'good' },
        { id: 'p99', label: 'IN-FLIGHT (L)', value: '200 reqs', tone: 'good' },
        { id: 'util', label: 'IF W → 300ms', value: '600 reqs!', tone: 'bad' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'server', label: 'Orders\nAPI', pos: POS.gateway, tone: 'blue', status: 'healthy', meter: { value: 65 }, bottomPill: '200 threads' },
        { id: 'svc-b', kind: 'database', label: 'Postgres', pos: POS.svcB, tone: 'violet', status: 'healthy', meter: { value: 52 } },
        {
          id: 'little-card',
          kind: 'callout-card',
          label: 'Little’s Law: L = λ × W',
          pos: POS.callout,
          cardLines: [
            { text: '2,000/s × 0.1s = 200 active', highlight: true },
            { text: '2,000/s × 0.3s = 600 active!' },
            { text: 'Pool size 200 → 400 queued' }
          ]
        }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b' }
      ],
      flows: [{ id: 'l4', edgeIds: ['u-gw', 'gw-b'], kind: 'request', ratePerSec: 1.1 }]
    },
    {
      step: 5,
      shortLabel: 'Fan-out tail',
      badge: 'PROBLEM',
      title: 'Microservice fan-out amplifies tail latency',
      summary: [
        'One page load calls 10 downstream microservices in parallel; the page cannot render until the slowest of the 10 responds.',
        'Even if each service is fast 99% of the time, the odds of hitting at least one slow call jump to 1 − 0.99¹⁰ ≈ 9.6%!'
      ],
      callout: {
        kind: 'warn',
        label: 'The Tail at Scale',
        text: 'At 50 fan-out calls, a 99% fast backend means ~40% of user page loads experience a slow tail response.'
      },
      changes: [
        { op: '+', text: 'Parallel fan-out across microservices' },
        { op: '~', text: '1% slow Inventory GC pause delays entire response' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'qps', label: 'FAN-OUT', value: '10 calls', tone: 'warn' },
        { id: 'p50', label: 'PER-SVC P99', value: '1% slow', tone: 'neutral' },
        { id: 'p99', label: 'OVERALL SLOW', value: '9.6%', tone: 'bad' },
        { id: 'util', label: 'PAGE P99', value: '980 ms', tone: 'bad' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'warning', bottomPill: 'waits for slowest' },
        { id: 'svc-a', kind: 'server', label: 'Pricing', pos: POS.svcA, tone: 'blue', status: 'healthy', badge: { text: '18 ms', tone: 'ok' } },
        { id: 'svc-b', kind: 'server', label: 'Inventory', pos: POS.svcB, tone: 'violet', status: 'overloaded', badge: { text: 'GC pause 940 ms', tone: 'danger' } },
        { id: 'svc-c', kind: 'server', label: 'Promos', pos: POS.svcC, tone: 'green', status: 'healthy', badge: { text: '21 ms', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-a', from: 'gateway', to: 'svc-a', via: [{ gx: -1.3, gy: -0.9 }] },
        { id: 'gw-b', from: 'gateway', to: 'svc-b' },
        { id: 'gw-c', from: 'gateway', to: 'svc-c', via: [{ gx: 2.0, gy: 0.7 }] }
      ],
      flows: [
        { id: 'l5-a', edgeIds: ['u-gw', 'gw-a'], kind: 'request', ratePerSec: 0.9 },
        { id: 'l5-b', edgeIds: ['u-gw', 'gw-b'], kind: 'heavy', ratePerSec: 0.55, phaseOffset: 0.2 },
        { id: 'l5-c', edgeIds: ['u-gw', 'gw-c'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.5 }
      ]
    },
    {
      step: 6,
      shortLabel: 'Hedged calls',
      badge: 'SOLUTION',
      title: 'Tame tail spikes with hedged requests',
      summary: [
        'For safe, idempotent reads, wait until the normal p95 duration (~40 ms); if the first replica has not answered, fire a backup request to a second replica and take whichever finishes first.',
        'Hedged requests add only ~5% extra load while slashing p99 tail latency by more than half.'
      ],
      callout: {
        kind: 'tip',
        label: 'Safety requirement',
        text: 'Only hedge idempotent reads — never hedge non-idempotent writes, and add a retry budget so overload doesn’t double traffic.'
      },
      changes: [
        { op: '+', text: 'Hedged read after p95 delay' },
        { op: '~', text: 'Page p99 latency 980 ms → 145 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'qps', label: 'EXTRA LOAD', value: '+5%', tone: 'good' },
        { id: 'p50', label: 'P50 LATENCY', value: '35 ms', tone: 'good' },
        { id: 'p99', label: 'PAGE P99', value: '145 ms', tone: 'good' },
        { id: 'util', label: 'MODE', value: 'hedged reads', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'healthy', bottomPill: 'first reply wins' },
        { id: 'svc-a', kind: 'server', label: 'Inv. #1', pos: POS.svcA, tone: 'blue', status: 'warning', badge: { text: 'GC pause', tone: 'warn' } },
        { id: 'svc-b', kind: 'server', label: 'Inv. #2', pos: POS.svcB, tone: 'green', status: 'healthy', badge: { text: 'won in 22 ms!', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-a', from: 'gateway', to: 'svc-a', via: [{ gx: -1.3, gy: -0.9 }], style: 'dashed', label: 'req #1 (slow)' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b', label: 'hedge @ 40 ms' }
      ],
      flows: [
        { id: 'l6-1', edgeIds: ['u-gw', 'gw-a'], kind: 'heavy', ratePerSec: 0.4 },
        { id: 'l6-2', edgeIds: ['u-gw', 'gw-b'], kind: 'request', ratePerSec: 1.0, phaseOffset: 0.3 }
      ]
    },
    {
      step: 7,
      shortLabel: 'Async path',
      badge: 'SOLUTION',
      title: 'Shrink the critical path with Kafka',
      summary: [
        'Every synchronous dependency adds its latency and failure risk to the user’s request.',
        'Publishing OrderPlaced to Kafka takes ~3 ms and moves emails, fraud scoring, and analytics off the user’s critical path.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'The fastest network call is the one you do not make while the user is waiting.'
      },
      changes: [
        { op: '+', text: 'Kafka topic for async side effects' },
        { op: '~', text: 'Critical path hops cut from 4 → 2' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'qps', label: 'SYNC HOPS', value: '2 hops', tone: 'good' },
        { id: 'p50', label: 'P50 LATENCY', value: '28 ms', tone: 'good' },
        { id: 'p99', label: 'P99 LATENCY', value: '95 ms', tone: 'good' },
        { id: 'util', label: 'ASYNC WORK', value: 'Kafka', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'server', label: 'Orders\nAPI', pos: POS.gateway, tone: 'blue', status: 'healthy', meter: { value: 44 } },
        { id: 'svc-b', kind: 'database', label: 'Orders DB', pos: POS.svcB, tone: 'violet', status: 'healthy', meter: { value: 30 } },
        { id: 'kafka', kind: 'queue', label: 'Kafka\nEvents', pos: POS.kafka, tone: 'teal', status: 'healthy', badge: { text: 'email + BI async', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b', label: '12 ms' },
        { id: 'gw-k', from: 'gateway', to: 'kafka', style: 'dashed', label: '3 ms emit' }
      ],
      flows: [
        { id: 'l7-1', edgeIds: ['u-gw', 'gw-b'], kind: 'request', ratePerSec: 1.0 },
        { id: 'l7-2', edgeIds: ['gw-k'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.4 }
      ]
    },
    {
      step: 8,
      shortLabel: 'Deadlines',
      badge: 'TECHNIQUE',
      title: 'Propagate end-to-end deadlines, not blind timeouts',
      summary: [
        'If the user gives up after 2 seconds, letting a downstream SQL query run for 30 seconds wastes CPU on a dead response.',
        'Propagate a remaining deadline header (like gRPC Deadline) so every hop cancels promptly when the budget expires.'
      ],
      callout: {
        kind: 'tip',
        label: 'Budgeting rule',
        text: 'Each hop subtracts elapsed time before calling the next hop — never exceed the caller’s remaining budget.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'qps', label: 'DEADLINE', value: '500 ms', tone: 'neutral' },
        { id: 'p50', label: 'WASTED WORK', value: '0%', tone: 'good' },
        { id: 'p99', label: 'STALE QUERIES', value: 'cancelled', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'healthy', badge: { text: 'budget: 500 ms', tone: 'ok' } },
        { id: 'svc-b', kind: 'server', label: 'Orders', pos: POS.svcB, tone: 'blue', status: 'healthy', badge: { text: 'rem: 410 ms', tone: 'ok' } },
        { id: 'svc-c', kind: 'database', label: 'Postgres', pos: POS.svcC, tone: 'violet', status: 'healthy', badge: { text: 'statement_timeout', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b', label: '410 ms left' },
        { id: 'b-c', from: 'svc-b', to: 'svc-c', label: '350 ms left' }
      ],
      flows: [{ id: 'l8', edgeIds: ['u-gw', 'gw-b', 'b-c'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 9,
      shortLabel: 'Measure p99',
      badge: 'INSIGHT',
      title: 'Instrument histograms (not averages) with Micrometer',
      summary: [
        'Never average pre-computed percentiles across pods — the average of p99s is mathematically meaningless.',
        'Emit Prometheus/OpenTelemetry histogram buckets from Spring Boot Micrometer so your monitoring backend aggregates global p95 and p99 accurately.'
      ],
      callout: {
        kind: 'warn',
        label: 'Common bug',
        text: 'Averaging 10 pods’ local p99 numbers hides a single degraded pod completely.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'qps', label: 'METRIC TYPE', value: 'histogram', tone: 'good' },
        { id: 'p50', label: 'AGGREGATION', value: 'global p99', tone: 'good' },
        { id: 'p99', label: 'BLIND SPOTS', value: 'none', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'server', label: 'Spring\nPods', pos: POS.gateway, tone: 'blue', status: 'healthy', bottomPill: 'Micrometer buckets' },
        { id: 'svc-b', kind: 'database', label: 'Prometheus', pos: POS.svcB, tone: 'violet', status: 'healthy', badge: { text: 'histogram_quantile()', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-b', from: 'gateway', to: 'svc-b', label: '/actuator/prometheus' }
      ],
      flows: [{ id: 'l9', edgeIds: ['u-gw', 'gw-b'], kind: 'request', ratePerSec: 0.85 }]
    },
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Play: push utilization & fan-out to see tail latency bend',
      summary: [
        'Drag Server Utilization past 85% and crank Parallel Fan-out to 16+ calls to watch p99 tail latency spike while p50 stays deceptively calm.',
        'Then toggle Hedged Requests and Offload to Kafka to watch p99 collapse back into budget.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'Track p95/p99 via histograms · keep utilization below ~75% headroom · hedge idempotent fan-out reads · push non-critical work onto Kafka.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'util', label: 'UTILIZATION', value: '70%', tone: 'good' },
        { id: 'p50', label: 'P50 MEDIAN', value: '23 ms', tone: 'good' },
        { id: 'p95', label: 'P95 LATENCY', value: '88 ms', tone: 'good' },
        { id: 'p99', label: 'P99 TAIL', value: '185 ms', tone: 'good' },
        { id: 'tail-hit', label: 'SLOW FAN-OUT', value: '15%', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'healthy', meter: { value: 70 }, bottomPill: '8× fan-out' },
        { id: 'svc-a', kind: 'server', label: 'Pricing', pos: POS.svcA, tone: 'blue', status: 'healthy', meter: { value: 60 } },
        { id: 'svc-b', kind: 'server', label: 'Inventory', pos: POS.svcB, tone: 'violet', status: 'healthy', meter: { value: 72 } },
        { id: 'svc-c', kind: 'server', label: 'Promos', pos: POS.svcC, tone: 'green', status: 'healthy', meter: { value: 57 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-a', from: 'gateway', to: 'svc-a', via: [{ gx: -1.3, gy: -0.9 }] },
        { id: 'gw-b', from: 'gateway', to: 'svc-b' },
        { id: 'gw-c', from: 'gateway', to: 'svc-c', via: [{ gx: 2.0, gy: 0.7 }] }
      ],
      flows: [
        { id: 'l10-a', edgeIds: ['u-gw', 'gw-a'], kind: 'request', ratePerSec: 0.85 },
        { id: 'l10-b', edgeIds: ['u-gw', 'gw-b'], kind: 'heavy', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 'l10-c', edgeIds: ['u-gw', 'gw-c'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    }
  ]
};
