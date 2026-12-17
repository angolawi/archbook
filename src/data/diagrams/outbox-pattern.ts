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
// Every simultaneous pair is spaced > 3.5 grid units apart with generous badge/pill margins.
const POS = {
  // Dual-write topology (Steps 1-2 & Sandbox dual-write mode)
  orderDual: { gx: -3.1, gy: 3.1 }, // (-272.8, 0)
  pgDual: { gx: -2.4, gy: -1.4 }, // (-44.0, -87.4)
  kafkaDual: { gx: 1.4, gy: 2.4 }, // (-44.0, +87.4)
  consumerDual: { gx: 3.1, gy: -3.1 }, // (+272.8, 0)

  // Step 3: Local ACID transaction (Order Service -> Postgres + Outbox + ACID Card)
  orderStep3: { gx: -3.2, gy: 3.2 }, // (-281.6, 0)
  pgStep3: { gx: -0.7, gy: 0.7 }, // (-61.6, 0)
  txCard: { gx: 2.2, gy: -2.2 }, // (+193.6, 0)

  // Outbox Pipeline W-Arch (Steps 4-6, 8 & Sandbox outbox modes)
  orderPipe: { gx: -2.25, gy: 4.25 }, // (-286.0, +46.0)
  pgPipe: { gx: -3.55, gy: -0.25 }, // (-145.2, -87.4)
  relayPipe: { gx: 1.6, gy: 1.6 }, // (0.0, +73.6)
  kafkaPipe: { gx: -0.25, gy: -3.55 }, // (+145.2, -87.4)
  consumerPipe: { gx: 4.25, gy: -2.25 }, // (+286.0, +46.0)

  // Step 7: EventRouter SMT unwrap view
  pgSmt: { gx: -4.2, gy: 1.4 }, // (-246.4, -64.4)
  debeziumSmt: { gx: 2.0, gy: 2.0 }, // (0.0, +92.0)
  kafkaSmt: { gx: 1.4, gy: -4.2 }, // (+246.4, -64.4)
  smtCard: { gx: -2.5, gy: -2.5 }, // (0.0, -115.0)

  // Step 9: Idempotent downstream consumer + processed_events DB
  kafkaSub: { gx: -3.3, gy: 3.3 }, // (-290.4, 0)
  consumerSub: { gx: -0.6, gy: 0.6 }, // (-52.8, 0)
  consumerDb: { gx: 0.5, gy: -4.2 }, // (+206.8, -85.1)
  dedupCard: { gx: 4.2, gy: -0.5 } // (+206.8, +85.1)
};

function computeOutboxSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const publishMode = String(state.publishMode ?? 'outbox-cdc');
  const injectFault = String(state.injectFault ?? 'none');
  const idempotentConsumer = Boolean(state.idempotentConsumer ?? true);

  // Mode 1: Naive Dual Write
  if (publishMode === 'dual-write') {
    const isCrash = injectFault === 'pod-crash-after-db';
    const isKafkaDown = injectFault === 'kafka-outage';
    const lost = isCrash || isKafkaDown;

    const nodes: DiagramNodeSpec[] = [
      {
        id: 'order-svc',
        kind: 'server',
        label: 'Order\nService',
        pos: POS.orderDual,
        tone: isCrash ? 'rose' : 'blue',
        status: isCrash ? 'down' : isKafkaDown ? 'warning' : 'healthy',
        badge: isCrash
          ? { text: 'crashed post-DB!', tone: 'danger' }
          : isKafkaDown
            ? { text: 'Kafka timeout!', tone: 'danger' }
            : { text: '2 separate calls', tone: 'warn' },
        bottomPill: isCrash ? 'pod killed' : 'dual write'
      },
      {
        id: 'postgres',
        kind: 'database',
        label: 'Postgres\nOrders',
        pos: POS.pgDual,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'order = PAID ✓', tone: 'ok' },
        bottomPill: 'committed'
      },
      {
        id: 'kafka',
        kind: 'queue',
        label: 'Kafka\norders',
        pos: POS.kafkaDual,
        tone: isKafkaDown ? 'rose' : 'stone',
        status: isKafkaDown ? 'down' : isCrash ? 'idle' : 'healthy',
        badge: isKafkaDown
          ? { text: 'broker down', tone: 'danger' }
          : isCrash
            ? { text: 'never received!', tone: 'danger' }
            : { text: 'order.paid', tone: 'ok' },
        bottomPill: lost ? '0 events' : 'delivered'
      },
      {
        id: 'consumer',
        kind: 'server',
        label: 'Billing &\nShipping',
        pos: POS.consumerDual,
        tone: lost ? 'rose' : 'green',
        status: lost ? 'warning' : 'healthy',
        badge: lost
          ? { text: 'blind to order!', tone: 'danger' }
          : { text: 'processed ✓', tone: 'ok' },
        bottomPill: lost ? 'never shipped!' : 'in sync'
      }
    ];

    const edges: DiagramEdgeSpec[] = [
      { id: 'order-pg', from: 'order-svc', to: 'postgres', label: '1. COMMIT' },
      {
        id: 'order-kafka',
        from: 'order-svc',
        to: 'kafka',
        style: lost ? 'severed' : 'solid',
        label: lost ? '2. send FAILED' : '2. send()'
      },
      {
        id: 'kafka-cons',
        from: 'kafka',
        to: 'consumer',
        style: lost ? 'dashed' : 'solid'
      }
    ];

    const flows: PacketFlowSpec[] = lost
      ? [
          { id: 'sb-dw-db', edgeIds: ['order-pg'], kind: 'request', ratePerSec: 0.75 },
          {
            id: 'sb-dw-fail',
            edgeIds: ['order-kafka'],
            kind: 'fail',
            ratePerSec: 0.7,
            failAtProgress: isCrash ? 0.25 : 0.78,
            phaseOffset: 0.35
          }
        ]
      : [
          { id: 'sb-dw-db', edgeIds: ['order-pg'], kind: 'request', ratePerSec: 0.85 },
          {
            id: 'sb-dw-ev',
            edgeIds: ['order-kafka', 'kafka-cons'],
            kind: 'event',
            ratePerSec: 0.85,
            phaseOffset: 0.35
          }
        ];

    const metrics: MetricCardSpec[] = [
      { id: 'atomicity', label: 'ATOMICITY', value: 'Broken!', tone: 'bad' },
      {
        id: 'pub-lat',
        label: 'PUBLISH LATENCY',
        value: isCrash ? 'Never sent' : isKafkaDown ? 'Timeout!' : '~8 ms',
        tone: lost ? 'bad' : 'good'
      },
      { id: 'db-overhead', label: 'DB OVERHEAD', value: 'None (1 write)', tone: 'good' },
      {
        id: 'downstream',
        label: 'DOWNSTREAM STATE',
        value: lost ? 'Lost Event!' : 'Consistent ✓',
        tone: lost ? 'bad' : 'good'
      }
    ];

    return { nodes, edges, flows, metrics };
  }

  // Modes 2 & 3: Outbox + Polling Relay vs Outbox + Debezium CDC
  const isCdc = publishMode === 'outbox-cdc';
  const isCrash = injectFault === 'pod-crash-after-db';
  const isKafkaDown = injectFault === 'kafka-outage';
  const isReplay = injectFault === 'relay-restart';
  const duplicateBug = isReplay && !idempotentConsumer;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'order-svc',
      kind: 'server',
      label: 'Order\nService',
      pos: POS.orderPipe,
      tone: isCrash ? 'rose' : 'blue',
      status: isCrash ? 'down' : 'healthy',
      badge: isCrash
        ? { text: 'crashed post-TX', tone: 'warn' }
        : { text: '1 local ACID TX', tone: 'ok' },
      bottomPill: isCrash ? 'TX already saved' : 'no Kafka call'
    },
    {
      id: 'postgres',
      kind: 'database',
      label: 'Postgres\n+ Outbox',
      pos: POS.pgPipe,
      tone: 'violet',
      status: !isCdc && !isKafkaDown ? 'warning' : 'healthy',
      badge: isKafkaDown
        ? { text: isCdc ? 'WAL retained' : 'rows queued', tone: 'warn' }
        : { text: 'orders + outbox ✓', tone: 'ok' },
      bottomPill: isCdc ? 'pgoutput WAL' : 'SKIP LOCKED'
    },
    {
      id: 'relay',
      kind: isCdc ? 'orchestrator' : 'server',
      label: isCdc ? 'Debezium\nCDC' : 'Outbox\nRelay',
      pos: POS.relayPipe,
      tone: isReplay ? 'amber' : isCdc ? 'teal' : 'amber',
      status: isReplay || isKafkaDown ? 'warning' : 'healthy',
      badge: isReplay
        ? { text: 'restarted · replays', tone: 'warn' }
        : isKafkaDown
          ? { text: 'paused · retrying', tone: 'warn' }
          : isCdc
            ? { text: '< 20 ms WAL tail', tone: 'ok' }
            : { text: 'polls 500 ms', tone: 'warn' },
      bottomPill: isCdc ? 'EventRouter SMT' : 'UPDATE published'
    },
    {
      id: 'kafka',
      kind: 'queue',
      label: 'Kafka\norders',
      pos: POS.kafkaPipe,
      tone: isKafkaDown ? 'rose' : 'stone',
      status: isKafkaDown ? 'down' : 'healthy',
      badge: isKafkaDown
        ? { text: 'broker down', tone: 'danger' }
        : isReplay
          ? { text: '2× order.paid', tone: 'warn' }
          : { text: 'order.paid ✓', tone: 'ok' },
      bottomPill: isKafkaDown ? 'relay buffers' : 'key = order_id'
    },
    {
      id: 'consumer',
      kind: 'server',
      label: 'Billing &\nShipping',
      pos: POS.consumerPipe,
      tone: duplicateBug ? 'rose' : isKafkaDown ? 'amber' : 'green',
      status: duplicateBug ? 'overloaded' : isKafkaDown ? 'idle' : 'healthy',
      badge: duplicateBug
        ? { text: 'double charged!', tone: 'danger' }
        : isReplay
          ? { text: 'dup ignored ✓', tone: 'ok' }
          : isKafkaDown
            ? { text: 'waiting safely', tone: 'warn' }
            : { text: 'processed ✓', tone: 'ok' },
      bottomPill: idempotentConsumer ? 'processed_events' : 'no dedup table!'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    {
      id: 'order-pg',
      from: 'order-svc',
      to: 'postgres',
      style: isCrash ? 'dashed' : 'solid'
    },
    {
      id: 'pg-relay',
      from: 'postgres',
      to: 'relay',
      style: isCdc ? 'solid' : 'dashed',
      label: isCdc ? 'WAL stream' : 'poll 500 ms'
    },
    {
      id: 'relay-kafka',
      from: 'relay',
      to: 'kafka',
      style: isKafkaDown ? 'severed' : 'solid'
    },
    {
      id: 'kafka-cons',
      from: 'kafka',
      to: 'consumer',
      style: isKafkaDown ? 'dashed' : 'solid'
    }
  ];

  const flows: PacketFlowSpec[] = [];
  if (!isCrash) {
    flows.push({
      id: 'sb-ob-write',
      edgeIds: ['order-pg'],
      kind: 'request',
      ratePerSec: 0.9
    });
  }
  if (isKafkaDown) {
    flows.push(
      {
        id: 'sb-ob-read',
        edgeIds: ['pg-relay'],
        kind: isCdc ? 'event' : 'heavy',
        ratePerSec: 0.45,
        phaseOffset: 0.2
      },
      {
        id: 'sb-ob-kfail',
        edgeIds: ['relay-kafka'],
        kind: 'fail',
        ratePerSec: 0.65,
        failAtProgress: 0.72,
        phaseOffset: 0.5
      }
    );
  } else if (isReplay) {
    flows.push(
      {
        id: 'sb-ob-ev1',
        edgeIds: ['pg-relay', 'relay-kafka', 'kafka-cons'],
        kind: 'event',
        ratePerSec: isCdc ? 1.0 : 0.65
      },
      {
        id: 'sb-ob-dup',
        edgeIds: ['relay-kafka', 'kafka-cons'],
        kind: duplicateBug ? 'fail' : 'compensate',
        ratePerSec: 0.85,
        phaseOffset: 0.45
      }
    );
  } else {
    flows.push({
      id: 'sb-ob-pipe',
      edgeIds: ['pg-relay', 'relay-kafka', 'kafka-cons'],
      kind: isCdc ? 'event' : 'heavy',
      ratePerSec: isCdc ? 1.05 : 0.55,
      phaseOffset: 0.25
    });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'atomicity', label: 'ATOMICITY', value: 'Atomic ✓', tone: 'good' },
    {
      id: 'pub-lat',
      label: 'PUBLISH LATENCY',
      value: isKafkaDown
        ? isCdc
          ? 'WAL buffered'
          : 'Buffered (30s)'
        : isReplay
          ? isCdc
            ? '~45 ms (replay)'
            : '~600 ms (retry)'
          : isCdc
            ? '< 20 ms'
            : '250–500 ms',
      tone: isCdc && !isKafkaDown && !isReplay ? 'good' : 'warn'
    },
    {
      id: 'db-overhead',
      label: 'DB OVERHEAD',
      value: isCdc ? 'Low (WAL tail)' : 'High (poll+VACUUM)',
      tone: isCdc ? 'good' : 'bad'
    },
    {
      id: 'downstream',
      label: 'DOWNSTREAM STATE',
      value: duplicateBug
        ? 'Duplicate!'
        : isKafkaDown
          ? 'Delayed · Safe'
          : 'Consistent ✓',
      tone: duplicateBug ? 'bad' : isKafkaDown ? 'warn' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const OUTBOX_PATTERN_DIAGRAM: LessonDiagramSpec = {
  slug: 'outbox-pattern',
  legend: ['request', 'heavy', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Compare Dual Write, Outbox Polling, and Debezium CDC under pod crashes, Kafka outages, and relay restarts — then toggle Consumer Idempotency.',
    initialState: {
      publishMode: 'outbox-cdc',
      injectFault: 'none',
      idempotentConsumer: true
    },
    controls: [
      {
        id: 'publishMode',
        kind: 'select',
        label: 'Publish Strategy',
        options: [
          { value: 'dual-write', label: 'Naive Dual Write' },
          { value: 'outbox-polling', label: 'Outbox + Polling' },
          { value: 'outbox-cdc', label: 'Outbox + Debezium CDC' }
        ],
        defaultValue: 'outbox-cdc'
      },
      {
        id: 'injectFault',
        kind: 'select',
        label: 'Inject Fault',
        options: [
          { value: 'none', label: 'Healthy (No Fault)' },
          { value: 'pod-crash-after-db', label: 'Pod Crash After DB Commit' },
          { value: 'kafka-outage', label: 'Kafka Outage (30s)' },
          { value: 'relay-restart', label: 'Relay / CDC Restart Mid-ACK' }
        ],
        defaultValue: 'none'
      },
      {
        id: 'idempotentConsumer',
        kind: 'toggle',
        label: 'Idempotent Consumer',
        defaultValue: true
      }
    ],
    computeScene: computeOutboxSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Dual write #1
    {
      step: 1,
      shortLabel: 'Dual write #1',
      badge: 'PROBLEM',
      title: 'Commit Postgres then publish Kafka — and lose the event on crash',
      summary: [
        'Order Service commits INSERT INTO orders in Postgres, then calls kafkaTemplate.send("order.paid").',
        'If Kafka times out — or the JVM pod is OOM-killed right after the DB commit — the order is PAID in Postgres while Billing and Shipping never hear about it!'
      ],
      callout: {
        kind: 'warn',
        label: 'Dual-write bug',
        text: 'Postgres and Kafka cannot share a local ACID transaction: any crash or network blip between the two calls leaves your system permanently out of sync.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'atomicity', label: 'ATOMICITY', value: 'Broken!', tone: 'bad' },
        { id: 'pub-lat', label: 'DB STATE', value: 'PAID ✓', tone: 'good' },
        { id: 'db-overhead', label: 'KAFKA EVENT', value: 'Lost!', tone: 'bad' },
        { id: 'downstream', label: 'BILLING / SHIP', value: 'Never notified', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderDual,
          tone: 'rose',
          status: 'down',
          badge: { text: 'crash / timeout!', tone: 'danger' },
          bottomPill: 'after DB commit'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\nOrders',
          pos: POS.pgDual,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'order #81 PAID', tone: 'ok' },
          bottomPill: 'committed'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaDual,
          tone: 'stone',
          status: 'idle',
          badge: { text: '0 events!', tone: 'danger' },
          bottomPill: 'send failed'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing &\nShipping',
          pos: POS.consumerDual,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'blind to #81', tone: 'danger' },
          bottomPill: 'stuck order'
        }
      ],
      edges: [
        { id: 'order-pg', from: 'order-svc', to: 'postgres', label: '1. COMMIT ✓' },
        { id: 'order-kafka', from: 'order-svc', to: 'kafka', style: 'severed', label: '2. send FAILED' },
        { id: 'kafka-cons', from: 'kafka', to: 'consumer', style: 'dashed' }
      ],
      flows: [
        { id: 's1-db', edgeIds: ['order-pg'], kind: 'request', ratePerSec: 0.8 },
        { id: 's1-fail', edgeIds: ['order-kafka'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.55, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — PROBLEM: Dual write #2
    {
      step: 2,
      shortLabel: 'Dual write #2',
      badge: 'PROBLEM',
      title: 'Swap the order — publish first, commit second — and emit ghost events',
      summary: [
        'What if we call kafkaTemplate.send() first, then commit Postgres? Once Kafka accepts the message, it cannot be rolled back.',
        'If Postgres fails a unique constraint or deadlock on commit, Billing and Shipping process a ghost order that does not exist in the database!'
      ],
      callout: {
        kind: 'warn',
        label: 'No safe ordering',
        text: 'Swapping call order only trades missing events for ghost events — two separate network writes can never be atomic without a single source of truth.'
      },
      changes: [
        { op: '~', text: 'Execution swapped: 1. Kafka send() → 2. Postgres COMMIT' },
        { op: '-', text: 'Postgres rolls back on constraint error after Kafka ACK' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'atomicity', label: 'ATOMICITY', value: 'Broken!', tone: 'bad' },
        { id: 'pub-lat', label: 'DB STATE', value: 'Rolled back', tone: 'bad' },
        { id: 'db-overhead', label: 'KAFKA EVENT', value: 'Ghost event!', tone: 'bad' },
        { id: 'downstream', label: 'BILLING / SHIP', value: 'Ships phantom!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderDual,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'DB rollback!', tone: 'danger' },
          bottomPill: 'cannot unsend'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\nOrders',
          pos: POS.pgDual,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'ROLLBACK ✗', tone: 'danger' },
          bottomPill: 'order #81 gone'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaDual,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'ghost order.paid', tone: 'warn' },
          bottomPill: 'already ACKed'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing &\nShipping',
          pos: POS.consumerDual,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'ships ghost #81!', tone: 'danger' },
          bottomPill: 'corrupt state'
        }
      ],
      edges: [
        { id: 'order-kafka', from: 'order-svc', to: 'kafka', label: '1. send() ✓' },
        { id: 'order-pg', from: 'order-svc', to: 'postgres', style: 'severed', label: '2. ROLLBACK' },
        { id: 'kafka-cons', from: 'kafka', to: 'consumer' }
      ],
      flows: [
        { id: 's2-ev', edgeIds: ['order-kafka', 'kafka-cons'], kind: 'compensate', ratePerSec: 0.85 },
        { id: 's2-db', edgeIds: ['order-pg'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.75, phaseOffset: 0.4 }
      ]
    },

    // STEP 3 — SOLUTION: Outbox table
    {
      step: 3,
      shortLabel: 'Outbox table',
      badge: 'SOLUTION',
      title: 'Write orders and outbox_events in one local Postgres ACID transaction',
      summary: [
        'Stop calling Kafka from the request path. Add an outbox_events table inside the exact same Postgres database as orders.',
        'Order Service inserts both rows inside one @Transactional block — either both commit together or both roll back together. Atomicity is 100% guaranteed!'
      ],
      callout: {
        kind: 'insight',
        label: 'Core insight',
        text: 'The database becomes the single commit point: you never have an order without an outbox event, and never an outbox event without an order.'
      },
      changes: [
        { op: '+', text: 'outbox_events table added to the Order Postgres DB' },
        { op: '-', text: 'Direct kafkaTemplate.send() removed from Order Service' },
        { op: '~', text: 'orders + outbox_events committed in 1 local ACID TX' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'atomicity', label: 'ATOMICITY', value: 'Atomic ✓', tone: 'good' },
        { id: 'pub-lat', label: 'COMMIT SCOPE', value: '1 local TX', tone: 'good' },
        { id: 'db-overhead', label: 'KAFKA CALLS', value: '0 in request', tone: 'good' },
        { id: 'downstream', label: 'NEXT STEP', value: 'Relay outbox', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderStep3,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '@Transactional', tone: 'ok' },
          bottomPill: 'single DB commit'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.pgStep3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'both rows atomic ✓', tone: 'ok' },
          bottomPill: 'orders + outbox'
        },
        {
          id: 'tx-card',
          kind: 'callout-card',
          label: 'Single Local ACID Transaction',
          pos: POS.txCard,
          cardLines: [
            { text: 'BEGIN;' },
            { text: 'INSERT INTO orders (id=81, PAID);' },
            { text: 'INSERT INTO outbox_events (order.paid);' },
            { text: 'COMMIT; -- All or nothing!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'order-pg', from: 'order-svc', to: 'postgres', bidirectional: true, label: '1 ACID TX' }
      ],
      flows: [
        { id: 's3-tx', edgeIds: ['order-pg'], kind: 'request', ratePerSec: 0.9 }
      ]
    },

    // STEP 4 — TECHNIQUE: Polling relay
    {
      step: 4,
      shortLabel: 'Polling relay',
      badge: 'TECHNIQUE',
      title: 'Relay unpublished rows to Kafka with a Polling Publisher',
      summary: [
        'A lightweight background Outbox Relay polls Postgres every 500 ms using SELECT ... WHERE published_at IS NULL FOR UPDATE SKIP LOCKED.',
        'It publishes each row to Kafka, waits for the broker ACK, and marks published_at = NOW() — simple to operate with zero extra infrastructure!'
      ],
      callout: {
        kind: 'tip',
        label: 'Why SKIP LOCKED?',
        text: 'FOR UPDATE SKIP LOCKED lets multiple relay pods grab disjoint batches without blocking each other — though strict per-aggregate ordering still needs careful partitioning.'
      },
      changes: [
        { op: '+', text: 'Background Outbox Relay polling Postgres every 500 ms' },
        { op: '+', text: 'Marks published_at = NOW() only after Kafka broker ACK' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'atomicity', label: 'ATOMICITY', value: 'Atomic ✓', tone: 'good' },
        { id: 'pub-lat', label: 'PUBLISH LATENCY', value: '250–500 ms', tone: 'warn' },
        { id: 'db-overhead', label: 'EXTRA INFRA', value: 'None (SQL job)', tone: 'good' },
        { id: 'downstream', label: 'DOWNSTREAM', value: 'Consistent ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderPipe,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1 ACID TX', tone: 'ok' },
          bottomPill: 'fast checkout'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.pgPipe,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'orders + outbox', tone: 'ok' },
          bottomPill: 'SKIP LOCKED'
        },
        {
          id: 'relay',
          kind: 'server',
          label: 'Outbox\nRelay',
          pos: POS.relayPipe,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'polls 500 ms', tone: 'ok' },
          bottomPill: 'SET published_at'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaPipe,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'order.paid ✓', tone: 'ok' },
          bottomPill: 'broker ACK'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing &\nShipping',
          pos: POS.consumerPipe,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'notified ✓', tone: 'ok' },
          bottomPill: 'reliable flow'
        }
      ],
      edges: [
        { id: 'order-pg', from: 'order-svc', to: 'postgres' },
        { id: 'pg-relay', from: 'postgres', to: 'relay', style: 'dashed', label: 'poll 500 ms' },
        { id: 'relay-kafka', from: 'relay', to: 'kafka', label: 'publish' },
        { id: 'kafka-cons', from: 'kafka', to: 'consumer' }
      ],
      flows: [
        { id: 's4-w', edgeIds: ['order-pg'], kind: 'request', ratePerSec: 0.85 },
        { id: 's4-p', edgeIds: ['pg-relay', 'relay-kafka', 'kafka-cons'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.3 }
      ]
    },

    // STEP 5 — TRADE-OFF: Polling limits
    {
      step: 5,
      shortLabel: 'Polling limits',
      badge: 'TRADE-OFF',
      title: 'At 5k tx/s, polling adds latency, IOPS, and Postgres VACUUM bloat',
      summary: [
        'Under heavy write volume, every event costs an extra SELECT, a row lock, and an UPDATE published_at (or DELETE) against your primary database.',
        'That burns primary IOPS, leaves millions of dead MVCC tuples for autovacuum, and still imposes a 200–500 ms polling delay.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Shortening the poll interval to 10 ms cuts latency only by hammering Postgres with 100 empty queries/sec per pod — worsening lock contention and CPU.'
      },
      changes: [
        { op: '~', text: 'Write load scaled to 5,000 tx/s on primary Postgres' },
        { op: '-', text: 'Extra SELECT + UPDATE IOPS triggers MVCC dead-tuple bloat' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'atomicity', label: 'THROUGHPUT', value: '5k tx/s', tone: 'warn' },
        { id: 'pub-lat', label: 'PUBLISH LATENCY', value: '200–500 ms', tone: 'bad' },
        { id: 'db-overhead', label: 'DB OVERHEAD', value: 'High (VACUUM)', tone: 'bad' },
        { id: 'downstream', label: 'DEAD TUPLES', value: 'Bloating!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderPipe,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '5k tx/s', tone: 'warn' },
          bottomPill: 'heavy writes'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.pgPipe,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 88, display: '88% IOPS' },
          badge: { text: 'VACUUM bloat!', tone: 'danger' },
          bottomPill: 'SELECT + UPDATE'
        },
        {
          id: 'relay',
          kind: 'server',
          label: 'Outbox\nRelay',
          pos: POS.relayPipe,
          tone: 'amber',
          status: 'warning',
          badge: { text: '200–500 ms lag', tone: 'warn' },
          bottomPill: 'polling loops'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaPipe,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'bursty batches', tone: 'warn' },
          bottomPill: 'delayed'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing &\nShipping',
          pos: POS.consumerPipe,
          tone: 'amber',
          status: 'warning',
          badge: { text: '500 ms stale', tone: 'warn' },
          bottomPill: 'poll delay'
        }
      ],
      edges: [
        { id: 'order-pg', from: 'order-svc', to: 'postgres' },
        { id: 'pg-relay', from: 'postgres', to: 'relay', style: 'dashed', label: 'heavy poll' },
        { id: 'relay-kafka', from: 'relay', to: 'kafka' },
        { id: 'kafka-cons', from: 'kafka', to: 'consumer' }
      ],
      flows: [
        { id: 's5-w', edgeIds: ['order-pg'], kind: 'heavy', ratePerSec: 1.2 },
        { id: 's5-p', edgeIds: ['pg-relay', 'relay-kafka', 'kafka-cons'], kind: 'heavy', ratePerSec: 0.7, phaseOffset: 0.2 }
      ]
    },

    // STEP 6 — SOLUTION: Debezium CDC
    {
      step: 6,
      shortLabel: 'Debezium CDC',
      badge: 'SOLUTION',
      title: 'Tail Postgres WAL with Debezium CDC — sub-20 ms and near-zero DB load',
      summary: [
        'Replace SQL polling with Log-Based Change Data Capture (Debezium) reading Postgres’s Write-Ahead Log via a pgoutput logical replication slot.',
        'Every committed outbox INSERT streams straight to Kafka in under 20 ms with zero SELECT/UPDATE polling queries — you can even DELETE the outbox row inside the same TX!'
      ],
      callout: {
        kind: 'insight',
        label: 'Why WAL tailing is free',
        text: 'Postgres already writes every commit sequentially to the WAL for crash recovery — Debezium merely reads that sequential log stream asynchronously.'
      },
      changes: [
        { op: '-', text: 'Polling SQL relay job retired (zero SELECT/UPDATE loops)' },
        { op: '+', text: 'Debezium CDC attached to pgoutput logical replication slot' },
        { op: '~', text: 'Publish latency: 200–500 ms → < 20 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'atomicity', label: 'ATOMICITY', value: 'Atomic ✓', tone: 'good' },
        { id: 'pub-lat', label: 'PUBLISH LATENCY', value: '< 20 ms', tone: 'good' },
        { id: 'db-overhead', label: 'DB OVERHEAD', value: 'Low (WAL tail)', tone: 'good' },
        { id: 'downstream', label: 'DOWNSTREAM', value: 'Real-time ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderPipe,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '5k tx/s smooth', tone: 'ok' },
          bottomPill: '1 ACID TX'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.pgPipe,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 32, display: '32% IOPS' },
          badge: { text: 'WAL pgoutput ✓', tone: 'ok' },
          bottomPill: 'zero poll load'
        },
        {
          id: 'relay',
          kind: 'orchestrator',
          label: 'Debezium\nCDC',
          pos: POS.relayPipe,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '< 20 ms stream', tone: 'ok' },
          bottomPill: 'replication slot'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaPipe,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'continuous ✓', tone: 'ok' },
          bottomPill: 'ordered stream'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing &\nShipping',
          pos: POS.consumerPipe,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'sub-20 ms ✓', tone: 'ok' },
          bottomPill: 'live events'
        }
      ],
      edges: [
        { id: 'order-pg', from: 'order-svc', to: 'postgres' },
        { id: 'pg-relay', from: 'postgres', to: 'relay' },
        { id: 'relay-kafka', from: 'relay', to: 'kafka' },
        { id: 'kafka-cons', from: 'kafka', to: 'consumer' }
      ],
      flows: [
        { id: 's6-w', edgeIds: ['order-pg'], kind: 'request', ratePerSec: 1.05 },
        { id: 's6-ev', edgeIds: ['pg-relay', 'relay-kafka', 'kafka-cons'], kind: 'event', ratePerSec: 1.1, phaseOffset: 0.25 }
      ]
    },

    // STEP 7 — TECHNIQUE: Outbox SMT
    {
      step: 7,
      shortLabel: 'Outbox SMT',
      badge: 'TECHNIQUE',
      title: 'Debezium EventRouter SMT unwraps outbox rows into clean domain events',
      summary: [
        'Raw CDC events expose internal database envelopes (before, after, op). Debezium’s Outbox EventRouter SMT transforms each outbox row cleanly in flight.',
        'It routes by aggregatetype to outbox.event.Order, sets Kafka key = aggregateid (preserving per-order ordering!), and copies event_id into Kafka headers.'
      ],
      callout: {
        kind: 'tip',
        label: 'Schema contract',
        text: 'Keep downstream consumers decoupled from Postgres table schemas: EventRouter emits only your clean JSON/Avro payload, never raw Debezium CDC wrappers.'
      },
      changes: [
        { op: '+', text: 'EventRouter SMT configured on Debezium Connect worker' },
        { op: '~', text: 'Kafka key set to aggregateid → strict per-order ordering' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'atomicity', label: 'TOPIC ROUTE', value: 'orders.events', tone: 'good' },
        { id: 'pub-lat', label: 'KAFKA KEY', value: 'aggregateid', tone: 'good' },
        { id: 'db-overhead', label: 'HEADER', value: 'id (event_id)', tone: 'good' },
        { id: 'downstream', label: 'PAYLOAD', value: 'Clean domain', tone: 'good' }
      ],
      nodes: [
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.pgSmt,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'outbox_events', tone: 'ok' },
          bottomPill: 'raw WAL row'
        },
        {
          id: 'relay',
          kind: 'orchestrator',
          label: 'Debezium\n+ SMT',
          pos: POS.debeziumSmt,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'EventRouter SMT', tone: 'ok' },
          bottomPill: 'unwraps envelope'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaSmt,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'key = ord-81 ✓', tone: 'ok' },
          bottomPill: 'header: event_id'
        },
        {
          id: 'smt-card',
          kind: 'callout-card',
          label: 'EventRouter SMT Mapping',
          pos: POS.smtCard,
          cardLines: [
            { text: 'aggregatetype -> topic: orders.events' },
            { text: 'aggregateid   -> Kafka key (ordering!)', highlight: true },
            { text: 'id            -> header: event_id' },
            { text: 'payload       -> clean JSON value' }
          ]
        }
      ],
      edges: [
        { id: 'pg-relay', from: 'postgres', to: 'relay', label: 'WAL envelope' },
        { id: 'relay-kafka', from: 'relay', to: 'kafka', label: 'clean domain event' }
      ],
      flows: [
        { id: 's7-ev', edgeIds: ['pg-relay', 'relay-kafka'], kind: 'event', ratePerSec: 0.95 }
      ]
    },

    // STEP 8 — PROBLEM: At-least-once
    {
      step: 8,
      shortLabel: 'At-least-once',
      badge: 'PROBLEM',
      title: 'Outbox guarantees at-least-once — crashes can still emit duplicates!',
      summary: [
        'Suppose Debezium (or a polling relay) publishes order.paid and receives Kafka’s ACK, then crashes milliseconds before checkpointing its WAL LSN offset (or published_at).',
        'On restart it replays from the last saved offset, publishing the exact same event_id a second time. Without protection, Billing charges the customer twice!'
      ],
      callout: {
        kind: 'warn',
        label: 'Classic interview trap',
        text: 'Never claim the Transactional Outbox gives "exactly-once" delivery by itself — outbox guarantees AT-LEAST-ONCE publishing, so consumers MUST be idempotent.'
      },
      changes: [
        { op: '-', text: 'Relay / Debezium restarts after Kafka ACK before offset flush' },
        { op: '~', text: 'Same event_id delivered twice → duplicate charge risk!' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'atomicity', label: 'DELIVERY', value: 'At-least-once', tone: 'warn' },
        { id: 'pub-lat', label: 'LSN OFFSET', value: 'Uncommitted!', tone: 'bad' },
        { id: 'db-overhead', label: 'KAFKA MSG', value: '2× evt-991', tone: 'warn' },
        { id: 'downstream', label: 'BILLING STATE', value: 'Duplicate!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderPipe,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1 order saved', tone: 'ok' },
          bottomPill: 'all good'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.pgPipe,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'LSN not saved', tone: 'warn' },
          bottomPill: '1 row evt-991'
        },
        {
          id: 'relay',
          kind: 'orchestrator',
          label: 'Debezium\nCDC',
          pos: POS.relayPipe,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'restarted · replays', tone: 'danger' },
          bottomPill: 're-reads LSN'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaPipe,
          tone: 'amber',
          status: 'warning',
          badge: { text: '2× evt-991!', tone: 'warn' },
          bottomPill: 'duplicate msg'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing &\nShipping',
          pos: POS.consumerPipe,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'double charged!', tone: 'danger' },
          bottomPill: 'not idempotent'
        }
      ],
      edges: [
        { id: 'order-pg', from: 'order-svc', to: 'postgres' },
        { id: 'pg-relay', from: 'postgres', to: 'relay', label: 'replay LSN' },
        { id: 'relay-kafka', from: 'relay', to: 'kafka', label: '2× evt-991' },
        { id: 'kafka-cons', from: 'kafka', to: 'consumer' }
      ],
      flows: [
        { id: 's8-ev1', edgeIds: ['pg-relay', 'relay-kafka', 'kafka-cons'], kind: 'event', ratePerSec: 0.9 },
        { id: 's8-dup', edgeIds: ['relay-kafka', 'kafka-cons'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.45 }
      ]
    },

    // STEP 9 — SOLUTION: Idempotent sub
    {
      step: 9,
      shortLabel: 'Idempotent sub',
      badge: 'SOLUTION',
      title: 'Pair Outbox with an Idempotent Consumer (Inbox / processed_events)',
      summary: [
        'Downstream Billing records event_id in a local processed_events table (UNIQUE PK) inside the exact same DB transaction that creates the invoice.',
        'When the duplicate evt-991 arrives, INSERT ... ON CONFLICT DO NOTHING detects it atomically and skips re-charging — achieving effectively-once processing end to end!'
      ],
      callout: {
        kind: 'insight',
        label: 'Effectively-once formula',
        text: 'Transactional Outbox (at-least-once publishing) + Idempotent Consumer (atomic deduplication) = zero lost events and zero duplicate side effects.'
      },
      changes: [
        { op: '+', text: 'processed_events(event_id PK) table added to Billing DB' },
        { op: '+', text: 'Invoice + dedup key written in 1 local consumer transaction' },
        { op: '~', text: 'Duplicate evt-991 safely ignored → Consistent ✓' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'atomicity', label: 'END-TO-END', value: 'Effectively-once', tone: 'good' },
        { id: 'pub-lat', label: '1ST EVT-991', value: 'Processed ✓', tone: 'good' },
        { id: 'db-overhead', label: '2ND EVT-991', value: 'Ignored ✓', tone: 'good' },
        { id: 'downstream', label: 'BILLING STATE', value: 'Consistent ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaSub,
          tone: 'stone',
          status: 'healthy',
          badge: { text: '2× evt-991', tone: 'warn' },
          bottomPill: 'at-least-once'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing\nConsumer',
          pos: POS.consumerSub,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'dedup in TX ✓', tone: 'ok' },
          bottomPill: '1st ok · 2nd skip'
        },
        {
          id: 'consumer-db',
          kind: 'database',
          label: 'Billing\nDB',
          pos: POS.consumerDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'evt-991 PK ✓', tone: 'ok' },
          bottomPill: 'invoices + dedup'
        },
        {
          id: 'dedup-card',
          kind: 'callout-card',
          label: 'Consumer Local ACID TX',
          pos: POS.dedupCard,
          cardLines: [
            { text: 'INSERT INTO processed_events(id)' },
            { text: '  ON CONFLICT DO NOTHING;' },
            { text: 'If rows == 0 -> skip duplicate!', highlight: true },
            { text: 'Else INSERT invoice & COMMIT;' }
          ]
        }
      ],
      edges: [
        { id: 'kafka-cons', from: 'kafka', to: 'consumer', label: 'evt-991 (×2)' },
        { id: 'cons-db', from: 'consumer', to: 'consumer-db', bidirectional: true, label: '1 ACID TX' }
      ],
      flows: [
        { id: 's9-ev', edgeIds: ['kafka-cons', 'cons-db'], kind: 'event', ratePerSec: 0.9 },
        { id: 's9-dup', edgeIds: ['kafka-cons'], kind: 'compensate', ratePerSec: 0.75, phaseOffset: 0.45 }
      ]
    },

    // STEP 10 — PLAYGROUND: Interactive Dual-Write vs Outbox Lab
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: break Dual Write, then compare Polling vs Debezium CDC live',
      summary: [
        'Inject a Pod Crash After DB Commit or a Kafka Outage to see Naive Dual Write lose orders while both Outbox modes preserve atomicity.',
        'Trigger a Relay Restart Mid-ACK and toggle Idempotent Consumer off vs on to watch duplicate charges appear — and disappear.'
      ],
      callout: {
        kind: 'tip',
        label: 'Recap checklist',
        text: 'Write state + outbox in 1 local ACID TX · start with SKIP LOCKED polling or scale with Debezium WAL CDC · unwrap via EventRouter SMT · always deduplicate in consumers.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'atomicity', label: 'ATOMICITY', value: 'Atomic ✓', tone: 'good' },
        { id: 'pub-lat', label: 'PUBLISH LATENCY', value: '< 20 ms', tone: 'good' },
        { id: 'db-overhead', label: 'DB OVERHEAD', value: 'Low (WAL tail)', tone: 'good' },
        { id: 'downstream', label: 'DOWNSTREAM STATE', value: 'Consistent ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.orderPipe,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1 local ACID TX', tone: 'ok' },
          bottomPill: 'no Kafka call'
        },
        {
          id: 'postgres',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.pgPipe,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'orders + outbox ✓', tone: 'ok' },
          bottomPill: 'pgoutput WAL'
        },
        {
          id: 'relay',
          kind: 'orchestrator',
          label: 'Debezium\nCDC',
          pos: POS.relayPipe,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '< 20 ms WAL tail', tone: 'ok' },
          bottomPill: 'EventRouter SMT'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\norders',
          pos: POS.kafkaPipe,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'order.paid ✓', tone: 'ok' },
          bottomPill: 'key = order_id'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Billing &\nShipping',
          pos: POS.consumerPipe,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'processed ✓', tone: 'ok' },
          bottomPill: 'processed_events'
        }
      ],
      edges: [
        { id: 'order-pg', from: 'order-svc', to: 'postgres' },
        { id: 'pg-relay', from: 'postgres', to: 'relay', label: 'WAL stream' },
        { id: 'relay-kafka', from: 'relay', to: 'kafka' },
        { id: 'kafka-cons', from: 'kafka', to: 'consumer' }
      ],
      flows: [
        { id: 'sb-init-w', edgeIds: ['order-pg'], kind: 'request', ratePerSec: 0.9 },
        { id: 'sb-init-p', edgeIds: ['pg-relay', 'relay-kafka', 'kafka-cons'], kind: 'event', ratePerSec: 1.05, phaseOffset: 0.25 }
      ]
    }
  ]
};
