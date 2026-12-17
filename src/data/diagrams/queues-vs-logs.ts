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
// Every simultaneous pair is spaced >= 2.2 grid units apart with generous badge/pill margins.
const POS = {
  // 3-column pipeline (Producer -> Broker -> 1..3 Consumers)
  left: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  center: { gx: 0, gy: 0 }, // (0, 0)

  // 2 right-side workers / consumers
  rightTop: { gx: 0.9, gy: -4.9 }, // (+255.2, -92)
  rightBot: { gx: 4.9, gy: -0.9 }, // (+255.2, +92)

  // 3 right-side consumers (staggered vertically with zero badge/pill overlap)
  consTop: { gx: -0.1, gy: -5.6 }, // (+242, -131.1)
  consMid: { gx: 3.1, gy: -3.1 }, // (+272.8, 0)
  consBot: { gx: 5.6, gy: 0.1 }, // (+242, +131.1)

  // Step 5: 4-column Pub/Sub fan-out (Checkout -> Exchange -> 3 Queues -> 3 Consumers)
  fanLeft: { gx: -3.5, gy: 3.5 }, // (-308, 0)
  fanEx: { gx: -1.4, gy: 1.4 }, // (-123.2, 0)
  fanQTop: { gx: -1.85, gy: -3.85 }, // (+88, -131.1)
  fanQMid: { gx: 1.0, gy: -1.0 }, // (+88, 0)
  fanQBot: { gx: 3.85, gy: 1.85 }, // (+88, +131.1)
  fanCTop: { gx: 0.4, gy: -6.1 }, // (+286, -131.1)
  fanCMid: { gx: 3.25, gy: -3.25 }, // (+286, 0)
  fanCBot: { gx: 6.1, gy: -0.4 }, // (+286, +131.1)

  // Step 6: Append-only log with floating disk-log callout card above
  s6Left: { gx: -2.0, gy: 4.0 }, // (-264, +46)
  s6Mid: { gx: 1.0, gy: 1.0 }, // (0, +46)
  s6Right: { gx: 4.0, gy: -2.0 }, // (+264, +46)
  s6Card: { gx: -2.5, gy: -2.5 }, // (0, -115)

  // Step 8: Side-by-side comparison icons + callout cards
  iconLeft: { gx: -4.7, gy: -0.3 }, // (-193.6, -115)
  iconRight: { gx: -0.3, gy: -4.7 }, // (+193.6, -115)
  cardLeft: { gx: -0.9, gy: 3.5 }, // (-193.6, +59.8)
  cardRight: { gx: 3.5, gy: -0.9 } // (+193.6, +59.8)
};

function makeCheckout(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'checkout',
    kind: 'server',
    label: 'Checkout\nAPI',
    pos: POS.left,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function computeQueueVsLogSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const broker = String(state.broker ?? 'work-queue');
  const consumers = Math.max(1, Math.min(3, Number(state.consumers ?? 2)));
  const replayBugfix = Boolean(state.replayBugfix ?? false);
  const trafficSpike = Boolean(state.trafficSpike ?? false);

  const isLog = broker === 'append-log';
  const nodes: DiagramNodeSpec[] = [];
  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  // Producer node
  nodes.push(
    makeCheckout({
      tone: trafficSpike ? 'amber' : 'green',
      status: 'healthy',
      badge: {
        text: trafficSpike
          ? '5× spike buffered'
          : isLog
            ? 'append · 6 ms'
            : '202 · 12 ms',
        tone: trafficSpike ? 'warn' : 'ok'
      },
      bottomPill: trafficSpike ? '5k orders/s' : '1k orders/s'
    })
  );

  // Broker node
  if (isLog) {
    nodes.push({
      id: 'broker-node',
      kind: 'queue',
      label: 'Append\nLog',
      pos: POS.center,
      tone: 'violet',
      status: 'healthy',
      badge: {
        text: replayBugfix
          ? 'offset 0 → 420'
          : trafficSpike
            ? 'offset #0 → #2400'
            : 'offset 0 → 420',
        tone: trafficSpike && !replayBugfix ? 'warn' : 'ok'
      },
      bottomPill: '7-day retention'
    });
  } else {
    const broken = replayBugfix || consumers > 1;
    nodes.push({
      id: 'broker-node',
      kind: 'queue',
      label: 'Work\nQueue',
      pos: POS.center,
      tone: broken ? 'rose' : 'amber',
      status: broken ? 'warning' : 'healthy',
      badge: {
        text: replayBugfix
          ? 'ACK → deleted!'
          : trafficSpike
            ? '18,500 queued'
            : 'ACK → deleted',
        tone: replayBugfix ? 'danger' : trafficSpike ? 'warn' : 'neutral'
      },
      bottomPill: consumers > 1 ? 'competing pop' : 'point-to-point'
    });
  }

  edges.push({ id: 'co-broker', from: 'checkout', to: 'broker-node' });
  flows.push({
    id: 'sb-in',
    edgeIds: ['co-broker'],
    kind: trafficSpike ? 'heavy' : 'request',
    ratePerSec: trafficSpike ? 1.7 : 0.95
  });

  // Consumer positions depending on count (1, 2, or 3)
  const positions =
    consumers === 1
      ? [POS.consMid]
      : consumers === 2
        ? [POS.rightTop, POS.rightBot]
        : [POS.consTop, POS.consMid, POS.consBot];

  const serviceDefs = [
    { id: 'billing', label: 'Billing\nSvc' },
    { id: 'fraud', label: 'Fraud\nSvc' },
    { id: 'analytics', label: 'Analytics\nSvc' }
  ];

  // Which consumer is targeted by the replay-after-bugfix toggle?
  // Always the last active consumer (Analytics when 3, Fraud when 2, Billing when 1)
  const replayTargetIdx = consumers - 1;

  for (let i = 0; i < consumers; i++) {
    const def = serviceDefs[i];
    const pos = positions[i];
    const isReplayTarget = replayBugfix && i === replayTargetIdx;
    const edgeId = `broker-${def.id}`;

    if (isLog) {
      const normalOffsets = trafficSpike
        ? ['offset #2390', 'offset #2340', 'offset #2210']
        : ['offset #420', 'offset #418', 'offset #410'];
      const normalLags = trafficSpike
        ? ['lag: 10', 'lag: 60', 'lag: 190']
        : ['lag: 0', 'lag: 2', 'lag: 10'];
      const tones: Array<'green' | 'teal' | 'blue'> = ['green', 'teal', 'blue'];

      nodes.push({
        id: def.id,
        kind: 'server',
        label: def.label,
        pos,
        tone: isReplayTarget ? 'amber' : tones[i],
        status: 'healthy',
        badge: {
          text: isReplayTarget ? 'Replaying from #0' : normalOffsets[i],
          tone: 'ok'
        },
        bottomPill: isReplayTarget ? 'bugfix rebuild' : normalLags[i]
      });

      edges.push({
        id: edgeId,
        from: 'broker-node',
        to: def.id,
        style: isReplayTarget ? 'dashed' : 'solid'
      });

      flows.push({
        id: `sb-out-${def.id}`,
        edgeIds: [edgeId],
        kind: isReplayTarget ? 'response' : 'event',
        ratePerSec: isReplayTarget ? 1.45 : trafficSpike ? 1.15 : 0.85,
        phaseOffset: i * 0.28
      });
    } else {
      // Work queue: only consumer 0 gets steady pops when competing; others miss events; replay is impossible
      const starved = i > 0;
      const failNode = isReplayTarget || starved;

      nodes.push({
        id: def.id,
        kind: 'server',
        label: def.label,
        pos,
        tone: failNode ? 'rose' : 'green',
        status: failNode ? 'overloaded' : 'healthy',
        badge: {
          text: isReplayTarget
            ? 'Replay impossible!'
            : starved
              ? 'misses events!'
              : trafficSpike
                ? 'pulls @ max pace'
                : 'ACK → deleted',
          tone: failNode ? 'danger' : 'ok'
        },
        bottomPill: isReplayTarget
          ? 'history deleted'
          : starved
            ? 'needs fan-out'
            : consumers > 1
              ? 'steals events'
              : 'steady pull'
      });

      edges.push({
        id: edgeId,
        from: 'broker-node',
        to: def.id,
        style: failNode ? 'severed' : 'solid'
      });

      flows.push({
        id: `sb-out-${def.id}`,
        edgeIds: [edgeId],
        kind: failNode ? 'fail' : 'event',
        ratePerSec: failNode ? 0.65 : trafficSpike ? 1.1 : 0.85,
        failAtProgress: failNode ? 0.55 : undefined,
        phaseOffset: i * 0.25
      });
    }
  }

  const metrics: MetricCardSpec[] = [
    {
      id: 'checkout-p95',
      label: 'CHECKOUT P95',
      value: isLog
        ? trafficSpike
          ? '9 ms (5× burst)'
          : '6 ms (append)'
        : trafficSpike
          ? '18 ms (5× burst)'
          : '12 ms (202)',
      tone: 'good'
    },
    {
      id: 'replay-cap',
      label: 'REPLAY',
      value: isLog
        ? replayBugfix
          ? 'Active (#0→head)'
          : 'Ready (7d log)'
        : replayBugfix
          ? 'Impossible!'
          : 'None (popped)',
      tone: isLog ? 'good' : 'bad'
    },
    {
      id: 'consumer-coupling',
      label: 'CONSUMERS',
      value: isLog
        ? `${consumers} independent`
        : consumers === 1
          ? '1 worker pool'
          : `${consumers} fighting!`,
      tone: isLog || consumers === 1 ? 'good' : 'bad'
    },
    {
      id: 'broker-depth',
      label: 'BROKER BUFFER',
      value: isLog
        ? trafficSpike
          ? '2,400 recs (1×)'
          : '420 recs (1×)'
        : trafficSpike
          ? '18,500 queued'
          : '320 queued',
      tone: trafficSpike ? 'warn' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const QUEUES_VS_LOGS_DIAGRAM: LessonDiagramSpec = {
  slug: 'queues-vs-logs',
  legend: ['request', 'heavy', 'response', 'event', 'fail'],
  sandbox: {
    hint: 'Switch between Work Queue and Append-Only Log, scale downstream services from 1 to 3, trigger a replay after a bugfix, and inject a 5× Black Friday spike.',
    initialState: {
      broker: 'work-queue',
      consumers: 2,
      replayBugfix: false,
      trafficSpike: false
    },
    controls: [
      {
        id: 'broker',
        kind: 'select',
        label: 'Broker Model',
        options: [
          { value: 'work-queue', label: 'Work Queue (SQS/RMQ)' },
          { value: 'append-log', label: 'Append-Only Log (Kafka)' }
        ],
        defaultValue: 'work-queue'
      },
      {
        id: 'consumers',
        kind: 'stepper',
        label: 'Downstream Services',
        min: 1,
        max: 3,
        defaultValue: 2
      },
      {
        id: 'replayBugfix',
        kind: 'toggle',
        label: 'Replay After Bugfix',
        defaultValue: false
      },
      {
        id: 'trafficSpike',
        kind: 'toggle',
        label: '5× Black Friday Spike',
        defaultValue: false
      }
    ],
    computeScene: computeQueueVsLogSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Sync spike
    {
      step: 1,
      shortLabel: 'Sync spike',
      badge: 'PROBLEM',
      title: 'Synchronous HTTP coupling collapses under a Black Friday spike',
      summary: [
        'Checkout API calls the PDF Invoice Generator synchronously over HTTP on every order. During a Black Friday spike, PDF workers pin at 100% CPU.',
        'Slow invoice generation stalls Checkout worker threads, exploding checkout p95 to 4.8 s and flooding shoppers with 504 timeouts!'
      ],
      callout: {
        kind: 'warn',
        label: 'Temporal coupling',
        text: 'When Service A blocks on Service B over HTTP, your user-facing checkout is only as fast and available as your slowest background task.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '4.8 s (504)', tone: 'bad' },
        { id: 'replay-cap', label: 'COUPLING', value: 'Tight (Sync)', tone: 'bad' },
        { id: 'consumer-coupling', label: 'WORKER CPU', value: '99% maxed', tone: 'bad' },
        { id: 'broker-depth', label: 'BUFFER', value: 'None', tone: 'bad' }
      ],
      nodes: [
        makeCheckout({
          tone: 'amber',
          status: 'overloaded',
          badge: { text: 'p95: 4.8 s · 504!', tone: 'danger' },
          bottomPill: 'threads blocked'
        }),
        {
          id: 'pdf-1',
          kind: 'server',
          label: 'PDF\nWorker 1',
          pos: POS.rightTop,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 100, display: '100%' },
          badge: { text: 'CPU saturated', tone: 'danger' },
          bottomPill: 'sync HTTP'
        },
        {
          id: 'pdf-2',
          kind: 'server',
          label: 'PDF\nWorker 2',
          pos: POS.rightBot,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 98, display: '98%' },
          badge: { text: '504 timeout', tone: 'danger' },
          bottomPill: 'sync HTTP'
        }
      ],
      edges: [
        { id: 'co-p1', from: 'checkout', to: 'pdf-1', bidirectional: true, label: 'sync HTTP' },
        { id: 'co-p2', from: 'checkout', to: 'pdf-2', bidirectional: true, style: 'dashed' }
      ],
      flows: [
        { id: 's1-p1', edgeIds: ['co-p1'], kind: 'heavy', ratePerSec: 0.7 },
        { id: 's1-p2', edgeIds: ['co-p2'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.78, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — SOLUTION: Work queue
    {
      step: 2,
      shortLabel: 'Work queue',
      badge: 'SOLUTION',
      title: 'A work queue absorbs spikes and returns 202 Accepted in 12 ms',
      summary: [
        'Insert a Work Queue (RabbitMQ or Amazon SQS) between Checkout and the PDF fleet. Checkout enqueues a job in 12 ms and returns 202 Accepted immediately.',
        'Competing workers pull tasks at their own sustainable pace, smoothing the 5× spike into steady CPU utilization (load leveling).'
      ],
      callout: {
        kind: 'tip',
        label: 'Load leveling',
        text: 'Decoupling producer ingress from worker throughput lets you provision workers for average load instead of peak Black Friday bursts.'
      },
      changes: [
        { op: '+', text: 'Work Queue (RabbitMQ / SQS) buffering invoice jobs' },
        { op: '~', text: 'Checkout p95 latency: 4.8 s (504) → 12 ms (202 Accepted)' },
        { op: '~', text: 'PDF Worker CPU stabilized at ~71% steady pull' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '12 ms (202)', tone: 'good' },
        { id: 'replay-cap', label: 'COUPLING', value: 'Async buffer', tone: 'good' },
        { id: 'consumer-coupling', label: 'WORKER CPU', value: '71% steady', tone: 'good' },
        { id: 'broker-depth', label: 'QUEUE DEPTH', value: '4,200 jobs', tone: 'warn' }
      ],
      nodes: [
        makeCheckout({
          tone: 'green',
          status: 'healthy',
          badge: { text: '202 · 12 ms', tone: 'ok' },
          bottomPill: '5× burst safe'
        }),
        {
          id: 'work-queue',
          kind: 'queue',
          label: 'Work\nQueue',
          pos: POS.center,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '4,200 queued', tone: 'warn' },
          bottomPill: 'RabbitMQ / SQS'
        },
        {
          id: 'pdf-1',
          kind: 'server',
          label: 'PDF\nWorker 1',
          pos: POS.rightTop,
          tone: 'blue',
          status: 'healthy',
          meter: { value: 72, display: '72%' },
          badge: { text: 'pulls @ pace', tone: 'ok' },
          bottomPill: 'competing'
        },
        {
          id: 'pdf-2',
          kind: 'server',
          label: 'PDF\nWorker 2',
          pos: POS.rightBot,
          tone: 'blue',
          status: 'healthy',
          meter: { value: 70, display: '70%' },
          badge: { text: 'pulls @ pace', tone: 'ok' },
          bottomPill: 'competing'
        }
      ],
      edges: [
        { id: 'co-q', from: 'checkout', to: 'work-queue', label: 'enqueue' },
        { id: 'q-p1', from: 'work-queue', to: 'pdf-1' },
        { id: 'q-p2', from: 'work-queue', to: 'pdf-2' }
      ],
      flows: [
        { id: 's2-in', edgeIds: ['co-q'], kind: 'request', ratePerSec: 1.45 },
        { id: 's2-p1', edgeIds: ['q-p1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.2 },
        { id: 's2-p2', edgeIds: ['q-p2'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.6 }
      ]
    },

    // STEP 3 — TECHNIQUE: ACK & timeout
    {
      step: 3,
      shortLabel: 'ACK & timeout',
      badge: 'TECHNIQUE',
      title: 'Manual ACK and visibility timeout prevent lost tasks on crash',
      summary: [
        'Each worker hides a claimed job behind a visibility timeout and sends an explicit ACK only after the PDF is persisted.',
        'When Worker 2 crashes mid-job (#42), no ACK arrives — once the timeout expires, the broker automatically redelivers #42 to Worker 1 with zero lost tasks.'
      ],
      callout: {
        kind: 'insight',
        label: 'Idempotency required',
        text: 'Redelivery guarantees at-least-once execution: if a slow worker finishes after the visibility timeout, job #42 can run twice unless your handler is idempotent.'
      },
      changes: [
        { op: '+', text: 'Manual ACK after PDF generation completes' },
        { op: '+', text: '30 s visibility timeout redelivers un-ACKed #42 to Worker 1' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '12 ms', tone: 'good' },
        { id: 'replay-cap', label: 'DELIVERY', value: 'At-least-once', tone: 'good' },
        { id: 'consumer-coupling', label: 'LOST JOBS', value: '0 (redelivered)', tone: 'good' },
        { id: 'broker-depth', label: 'VIS. TIMEOUT', value: '30 s', tone: 'warn' }
      ],
      nodes: [
        makeCheckout({
          tone: 'blue',
          status: 'healthy',
          badge: { text: '202 Accepted', tone: 'ok' },
          bottomPill: 'keeps enqueuing'
        }),
        {
          id: 'work-queue',
          kind: 'queue',
          label: 'Work\nQueue',
          pos: POS.center,
          tone: 'amber',
          status: 'warning',
          badge: { text: '30s vis. timeout', tone: 'warn' },
          bottomPill: 'redelivers #42'
        },
        {
          id: 'pdf-1',
          kind: 'server',
          label: 'PDF\nWorker 1',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          meter: { value: 78, display: '78%' },
          badge: { text: 'runs #42 → ACK ✓', tone: 'ok' },
          bottomPill: 'safe takeover'
        },
        {
          id: 'pdf-2',
          kind: 'server',
          label: 'PDF\nWorker 2',
          pos: POS.rightBot,
          tone: 'stone',
          status: 'down',
          badge: { text: 'crashed mid-#42', tone: 'danger' },
          bottomPill: 'no ACK sent'
        }
      ],
      edges: [
        { id: 'co-q', from: 'checkout', to: 'work-queue' },
        { id: 'q-p1', from: 'work-queue', to: 'pdf-1', bidirectional: true, label: 'redeliver + ACK' },
        { id: 'q-p2', from: 'work-queue', to: 'pdf-2', style: 'severed' }
      ],
      flows: [
        { id: 's3-in', edgeIds: ['co-q'], kind: 'request', ratePerSec: 1.0 },
        { id: 's3-p1', edgeIds: ['q-p1'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.2 },
        { id: 's3-p2', edgeIds: ['q-p2'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.65, phaseOffset: 0.5 }
      ]
    },

    // STEP 4 — PROBLEM: Pop deletes
    {
      step: 4,
      shortLabel: 'Pop deletes',
      badge: 'PROBLEM',
      title: 'Once Billing ACKs a queue message, it is deleted forever',
      summary: [
        'Now Fraud and Analytics teams also need every OrderPlaced event. Pointing all three services at the same work queue breaks fan-out.',
        'In a point-to-point queue, a message is delivered to exactly one consumer — once Billing ACKs and pops #42, it vanishes for everyone else.'
      ],
      callout: {
        kind: 'warn',
        label: 'Destructive reads',
        text: 'Queues treat messages as transient tasks to be claimed once and erased — not as durable domain facts shared across independent teams.'
      },
      changes: [
        { op: '+', text: 'Fraud & Analytics teams subscribe to OrderPlaced' },
        { op: '-', text: 'Billing ACK pops #42 — Fraud & Analytics miss 66% of events' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '12 ms', tone: 'good' },
        { id: 'replay-cap', label: 'RETENTION', value: '0 s (deleted)', tone: 'bad' },
        { id: 'consumer-coupling', label: 'FAN-OUT', value: 'Broken (1 gets)', tone: 'bad' },
        { id: 'broker-depth', label: 'MISSED EVENTS', value: '66% lost', tone: 'bad' }
      ],
      nodes: [
        makeCheckout({
          badge: { text: 'OrderPlaced #42', tone: 'neutral' },
          bottomPill: '1 producer'
        }),
        {
          id: 'work-queue',
          kind: 'queue',
          label: 'Work\nQueue',
          pos: POS.center,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'ACK → deleted!', tone: 'danger' },
          bottomPill: 'pop destroys msg'
        },
        {
          id: 'billing',
          kind: 'server',
          label: 'Billing\nSvc',
          pos: POS.consTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'popped #42 ✓', tone: 'ok' },
          bottomPill: 'got event'
        },
        {
          id: 'fraud',
          kind: 'server',
          label: 'Fraud\nSvc',
          pos: POS.consMid,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'missed #42!', tone: 'danger' },
          bottomPill: 'starved'
        },
        {
          id: 'analytics',
          kind: 'server',
          label: 'Analytics\nSvc',
          pos: POS.consBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'missed #42!', tone: 'danger' },
          bottomPill: 'starved'
        }
      ],
      edges: [
        { id: 'co-q', from: 'checkout', to: 'work-queue' },
        { id: 'q-bill', from: 'work-queue', to: 'billing', label: 'popped' },
        { id: 'q-fraud', from: 'work-queue', to: 'fraud', style: 'severed' },
        { id: 'q-ana', from: 'work-queue', to: 'analytics', style: 'severed' }
      ],
      flows: [
        { id: 's4-in', edgeIds: ['co-q', 'q-bill'], kind: 'event', ratePerSec: 0.9 },
        { id: 's4-f', edgeIds: ['q-fraud'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.5, phaseOffset: 0.3 },
        { id: 's4-a', edgeIds: ['q-ana'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.5, phaseOffset: 0.6 }
      ]
    },

    // STEP 5 — TRADE-OFF: Topic fan-out
    {
      step: 5,
      shortLabel: 'Topic fan-out',
      badge: 'TRADE-OFF',
      title: 'Pub/Sub fan-out copies to N queues — but still cannot replay history',
      summary: [
        'Adding a Pub/Sub topic (SNS → SQS or RabbitMQ fanout exchange) duplicates each OrderPlaced into N dedicated queues so every live service gets a copy.',
        'Yet each queue still deletes messages on ACK — when a bugfix needs yesterday’s events or a new service launches next month, the history is already gone!'
      ],
      callout: {
        kind: 'warn',
        label: 'No time travel',
        text: 'SNS → SQS fan-out is great for independent live consumers, but it only delivers events published AFTER a queue was subscribed.'
      },
      changes: [
        { op: '+', text: 'Fanout Topic / Exchange duplicating events into 3 queues' },
        { op: '~', text: 'Live multi-consumer fan-out fixed (Billing, Fraud, Analytics)' },
        { op: '-', text: 'Historical replay after bugfix remains impossible' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '14 ms', tone: 'good' },
        { id: 'replay-cap', label: 'REPLAY', value: 'Impossible', tone: 'bad' },
        { id: 'consumer-coupling', label: 'FAN-OUT', value: '3 queues (OK)', tone: 'good' },
        { id: 'broker-depth', label: 'STORAGE', value: 'N× copies', tone: 'warn' }
      ],
      nodes: [
        makeCheckout({
          pos: POS.fanLeft,
          bottomPill: '1 publish'
        }),
        {
          id: 'exchange',
          kind: 'load-balancer',
          label: 'Fanout\nTopic',
          pos: POS.fanEx,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'SNS / Exchange', tone: 'warn' },
          bottomPill: 'copies × 3'
        },
        {
          id: 'q-bill',
          kind: 'queue',
          label: 'Billing\nQueue',
          pos: POS.fanQTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'ACK → gone', tone: 'neutral' }
        },
        {
          id: 'q-fraud',
          kind: 'queue',
          label: 'Fraud\nQueue',
          pos: POS.fanQMid,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'ACK → gone', tone: 'neutral' }
        },
        {
          id: 'q-ana',
          kind: 'queue',
          label: 'Analytics\nQueue',
          pos: POS.fanQBot,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'empty! no replay', tone: 'danger' }
        },
        {
          id: 'billing',
          kind: 'server',
          label: 'Billing\nSvc',
          pos: POS.fanCTop,
          tone: 'green',
          status: 'healthy',
          bottomPill: 'live copy'
        },
        {
          id: 'fraud',
          kind: 'server',
          label: 'Fraud\nSvc',
          pos: POS.fanCMid,
          tone: 'green',
          status: 'healthy',
          bottomPill: 'live copy'
        },
        {
          id: 'analytics',
          kind: 'server',
          label: 'Analytics\n(Bugfix)',
          pos: POS.fanCBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'no history!', tone: 'danger' },
          bottomPill: 'cannot replay'
        }
      ],
      edges: [
        { id: 'co-ex', from: 'checkout', to: 'exchange' },
        { id: 'ex-qb', from: 'exchange', to: 'q-bill' },
        { id: 'ex-qf', from: 'exchange', to: 'q-fraud' },
        { id: 'ex-qa', from: 'exchange', to: 'q-ana' },
        { id: 'qb-b', from: 'q-bill', to: 'billing' },
        { id: 'qf-f', from: 'q-fraud', to: 'fraud' },
        { id: 'qa-a', from: 'q-ana', to: 'analytics', style: 'dashed' }
      ],
      flows: [
        { id: 's5-b', edgeIds: ['co-ex', 'ex-qb', 'qb-b'], kind: 'event', ratePerSec: 0.75 },
        { id: 's5-f', edgeIds: ['co-ex', 'ex-qf', 'qf-f'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 's5-a', edgeIds: ['qa-a'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.55, phaseOffset: 0.66 }
      ]
    },

    // STEP 6 — SOLUTION: Append log
    {
      step: 6,
      shortLabel: 'Append log',
      badge: 'SOLUTION',
      title: 'An append-only log retains immutable records by offset',
      summary: [
        'Switch to an Append-Only Log (Apache Kafka or RabbitMQ Streams): producers append immutable records sequentially (offset 0, 1, 2...).',
        'Reading a record never deletes it — events stay on disk for days or weeks (by retention policy) regardless of how many services read them.'
      ],
      callout: {
        kind: 'insight',
        label: 'Non-destructive reads',
        text: 'Sequential disk appends plus OS page-cache reads let Kafka sustain millions of events/sec while retaining full history at low cost.'
      },
      changes: [
        { op: '+', text: 'Append-Only Log (Kafka / RabbitMQ Streams) with 7-day retention' },
        { op: '+', text: 'Monotonic offsets (#0, #1, ..., #420) stored once on disk' },
        { op: '~', text: 'Reads no longer erase messages upon consumption' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '6 ms (append)', tone: 'good' },
        { id: 'replay-cap', label: 'RETENTION', value: '7 days (log)', tone: 'good' },
        { id: 'consumer-coupling', label: 'READ DELETES', value: 'Never', tone: 'good' },
        { id: 'broker-depth', label: 'LOG HEAD', value: 'offset #420', tone: 'good' }
      ],
      nodes: [
        makeCheckout({
          pos: POS.s6Left,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'append O(1) · 6 ms', tone: 'ok' },
          bottomPill: 'writes once'
        }),
        {
          id: 'event-log',
          kind: 'queue',
          label: 'Event Log\n(Kafka)',
          pos: POS.s6Mid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'offsets #0 → #420', tone: 'ok' },
          bottomPill: '7-day retention'
        },
        {
          id: 'billing',
          kind: 'server',
          label: 'Billing\nSvc',
          pos: POS.s6Right,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'reads #420', tone: 'ok' },
          bottomPill: '#420 stays in log'
        },
        {
          id: 'log-card',
          kind: 'callout-card',
          label: 'Immutable Disk Log',
          pos: POS.s6Card,
          cardLines: [
            { text: '#418  OrderPlaced  ($89)' },
            { text: '#419  OrderPlaced ($120)' },
            { text: '#420  OrderPlaced  ($45)', highlight: true },
            { text: 'Reads never delete records!' }
          ]
        }
      ],
      edges: [
        { id: 'co-log', from: 'checkout', to: 'event-log', label: 'append #420' },
        { id: 'log-bill', from: 'event-log', to: 'billing', label: 'read (stays!)' }
      ],
      flows: [
        { id: 's6-in', edgeIds: ['co-log'], kind: 'request', ratePerSec: 1.0 },
        { id: 's6-out', edgeIds: ['log-bill'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.35 }
      ]
    },

    // STEP 7 — TECHNIQUE: Own offsets
    {
      step: 7,
      shortLabel: 'Own offsets',
      badge: 'TECHNIQUE',
      title: 'Each consumer group tracks its own offset — enabling full replay',
      summary: [
        'Billing (offset 420), Fraud (offset 418), and a brand-new Analytics service starting from offset 0 all read the exact same log at independent speeds.',
        'One consumer falling behind or replaying last week’s history after a bugfix has zero impact on the producer or sibling consumers.'
      ],
      callout: {
        kind: 'tip',
        label: 'Time-travel debugging',
        text: 'Need to rebuild a corrupted read model or bootstrap a new ML pipeline? Reset that consumer group’s offset to 0 — no producer changes needed.'
      },
      changes: [
        { op: '+', text: 'Independent offsets per consumer group (Billing #420, Fraud #418)' },
        { op: '+', text: 'Analytics starts at offset #0 for full historical replay' },
        { op: '~', text: 'Storage cut from N copies to 1 shared immutable log' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '6 ms', tone: 'good' },
        { id: 'replay-cap', label: 'REPLAY', value: 'Full (offset 0)', tone: 'good' },
        { id: 'consumer-coupling', label: 'COUPLING', value: 'Zero (3 offsets)', tone: 'good' },
        { id: 'broker-depth', label: 'STORAGE', value: '1× shared log', tone: 'good' }
      ],
      nodes: [
        makeCheckout({
          badge: { text: 'appends #421', tone: 'ok' },
          bottomPill: 'single write'
        }),
        {
          id: 'event-log',
          kind: 'queue',
          label: 'Event Log\n(Kafka)',
          pos: POS.center,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'offsets #0 → #420', tone: 'ok' },
          bottomPill: '1 shared log'
        },
        {
          id: 'billing',
          kind: 'server',
          label: 'Billing\nGroup',
          pos: POS.consTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'offset #420 (live)', tone: 'ok' },
          bottomPill: 'lag: 0'
        },
        {
          id: 'fraud',
          kind: 'server',
          label: 'Fraud\nGroup',
          pos: POS.consMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'offset #418', tone: 'ok' },
          bottomPill: 'lag: 2'
        },
        {
          id: 'analytics',
          kind: 'server',
          label: 'Analytics\n(New!)',
          pos: POS.consBot,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'offset #0 → #420', tone: 'warn' },
          bottomPill: 'replaying history'
        }
      ],
      edges: [
        { id: 'co-log', from: 'checkout', to: 'event-log' },
        { id: 'log-bill', from: 'event-log', to: 'billing' },
        { id: 'log-fraud', from: 'event-log', to: 'fraud' },
        { id: 'log-ana', from: 'event-log', to: 'analytics', style: 'dashed' }
      ],
      flows: [
        { id: 's7-in', edgeIds: ['co-log'], kind: 'request', ratePerSec: 1.0 },
        { id: 's7-b', edgeIds: ['log-bill'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.1 },
        { id: 's7-f', edgeIds: ['log-fraud'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.4 },
        { id: 's7-a', edgeIds: ['log-ana'], kind: 'response', ratePerSec: 1.4, phaseOffset: 0.7 }
      ]
    },

    // STEP 8 — INSIGHT: Queue vs Log
    {
      step: 8,
      shortLabel: 'Queue vs Log',
      badge: 'INSIGHT',
      title: 'Match the broker to your access pattern — neither replaces the other',
      summary: [
        'Work Queues (RabbitMQ, SQS) shine for background jobs needing per-message ACK/NACK, priority/delay queues, complex routing, and scaling to thousands of competing workers.',
        'Append-Only Logs (Kafka, RabbitMQ Streams) shine for multi-consumer fan-out, historical replay, per-key ordering, and high-throughput event streaming.'
      ],
      callout: {
        kind: 'insight',
        label: 'Commands vs Facts',
        text: 'Use a Work Queue for commands ("GenerateInvoicePDF") executed once; use an Append-Only Log for immutable facts ("OrderPlaced") consumed by many.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'checkout-p95', label: 'WORK QUEUES', value: 'SQS · RabbitMQ', tone: 'good' },
        { id: 'replay-cap', label: 'EVENT LOGS', value: 'Kafka · Streams', tone: 'good' },
        { id: 'consumer-coupling', label: 'ACK MODEL', value: 'Per-msg vs Offset', tone: 'neutral' },
        { id: 'broker-depth', label: 'HEURISTIC', value: 'Commands vs Facts', tone: 'good' }
      ],
      nodes: [
        {
          id: 'icon-queue',
          kind: 'queue',
          label: 'Work\nQueue',
          pos: POS.iconLeft,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'RabbitMQ · SQS', tone: 'warn' }
        },
        {
          id: 'card-queue',
          kind: 'callout-card',
          label: 'Work Queue — Best For',
          pos: POS.cardLeft,
          cardLines: [
            { text: 'Per-message ACK / NACK & DLQ', highlight: true },
            { text: 'Competing task workers (1000s)' },
            { text: 'Priority & delayed job queues' },
            { text: 'Complex topic/header routing' },
            { text: 'Trade-off: pop deletes, no replay' }
          ]
        },
        {
          id: 'icon-log',
          kind: 'queue',
          label: 'Append\nLog',
          pos: POS.iconRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Kafka · RMQ Streams', tone: 'ok' }
        },
        {
          id: 'card-log',
          kind: 'callout-card',
          label: 'Append-Only Log — Best For',
          pos: POS.cardRight,
          cardLines: [
            { text: 'Multi-consumer fan-out + replay', highlight: true },
            { text: 'Strict ordering per partition key' },
            { text: 'Independent consumer offsets' },
            { text: 'High-throughput event streaming' },
            { text: 'Trade-off: no per-msg NACK/prio' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 9 — PLAYGROUND: Sandbox
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: test Work Queue vs Append-Only Log under load and replay',
      summary: [
        'Start on Work Queue with 2 services to see competing pops starve Fraud — then flip to Append-Only Log to watch independent offsets restore fan-out.',
        'Toggle Replay After Bugfix and 5× Black Friday Spike to compare buffer absorption and historical recovery side by side.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Async buffers isolate traffic spikes · Work Queues excel at per-message ACK/retry jobs · Append-Only Logs unlock multi-consumer fan-out and time-travel replay.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'checkout-p95', label: 'CHECKOUT P95', value: '12 ms (202)', tone: 'good' },
        { id: 'replay-cap', label: 'REPLAY', value: 'None (popped)', tone: 'bad' },
        { id: 'consumer-coupling', label: 'CONSUMERS', value: '2 fighting!', tone: 'bad' },
        { id: 'broker-depth', label: 'BROKER BUFFER', value: '320 queued', tone: 'good' }
      ],
      nodes: [
        makeCheckout({
          tone: 'green',
          status: 'healthy',
          badge: { text: '202 · 12 ms', tone: 'ok' },
          bottomPill: '1k orders/s'
        }),
        {
          id: 'broker-node',
          kind: 'queue',
          label: 'Work\nQueue',
          pos: POS.center,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'ACK → deleted', tone: 'neutral' },
          bottomPill: 'competing pop'
        },
        {
          id: 'billing',
          kind: 'server',
          label: 'Billing\nSvc',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'ACK → deleted', tone: 'ok' },
          bottomPill: 'steals events'
        },
        {
          id: 'fraud',
          kind: 'server',
          label: 'Fraud\nSvc',
          pos: POS.rightBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'misses events!', tone: 'danger' },
          bottomPill: 'needs fan-out'
        }
      ],
      edges: [
        { id: 'co-broker', from: 'checkout', to: 'broker-node' },
        { id: 'broker-billing', from: 'broker-node', to: 'billing' },
        { id: 'broker-fraud', from: 'broker-node', to: 'fraud', style: 'severed' }
      ],
      flows: [
        { id: 'sb-in', edgeIds: ['co-broker'], kind: 'request', ratePerSec: 0.95 },
        { id: 'sb-out-billing', edgeIds: ['broker-billing'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0 },
        {
          id: 'sb-out-fraud',
          edgeIds: ['broker-fraud'],
          kind: 'fail',
          ratePerSec: 0.65,
          failAtProgress: 0.55,
          phaseOffset: 0.25
        }
      ]
    }
  ]
};
