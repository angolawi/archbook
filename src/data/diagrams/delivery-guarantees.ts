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
// Every simultaneous pair is spaced > 2.9 grid units apart with generous badge/pill margins.
const POS = {
  // Primary 4-node horizontal pipeline (upper lane, leaves room for bottom callout or retry/DLT)
  prodTop: { gx: -5.0, gy: 1.8 }, // (-299.2, -73.6)
  kafkaTop: { gx: -2.7, gy: -0.5 }, // (-96.8, -73.6)
  consTop: { gx: -0.4, gy: -2.8 }, // (+105.6, -73.6)
  dbTop: { gx: 1.9, gy: -5.1 }, // (+308.0, -73.6)

  // Bottom callout card centered below the upper pipeline
  calloutBot: { gx: 2.2, gy: 2.2 }, // (0, +101.2)

  // Bottom retry + DLT lane (Steps 6 & 10)
  retryBot: { gx: 1.1, gy: 2.7 }, // (-70.4, +87.4)
  dltBot: { gx: 3.7, gy: 0.1 }, // (+158.4, +87.4)

  // Step 4: Kafka-to-Kafka EOS vs External DB
  eosIn: { gx: -4.4, gy: 1.2 }, // (-246.4, -73.6)
  eosProc: { gx: -1.6, gy: -1.6 }, // (0, -73.6)
  eosOut: { gx: 1.2, gy: -4.4 }, // (+246.4, -73.6)
  eosTx: { gx: 0.4, gy: 3.4 }, // (-132.0, +87.4)
  eosExtDb: { gx: 3.4, gy: 0.4 }, // (+132.0, +87.4)

  // Step 8: Backpressure + KEDA scaling
  bpProd: { gx: -3.9, gy: 2.9 }, // (-299.2, -23.0)
  bpKafka: { gx: -1.8, gy: 0.8 }, // (-114.4, -23.0)
  bpKeda: { gx: 1.1, gy: 3.7 }, // (-114.4, +110.4)
  bpCons1: { gx: -0.8, gy: -3.2 }, // (+105.6, -92.0)
  bpCons2: { gx: 2.5, gy: 0.1 }, // (+105.6, +59.8)
  bpDb: { gx: 3.15, gy: -3.85 }, // (+308.0, -16.1)

  // Step 9: DLT Replay into patched idempotent consumer
  repKafka: { gx: -4.4, gy: 1.2 }, // (-246.4, -73.6)
  repCons: { gx: -1.6, gy: -1.6 }, // (0, -73.6)
  repDb: { gx: 1.2, gy: -4.4 }, // (+246.4, -73.6)
  repDlt: { gx: -0.9, gy: 4.7 }, // (-246.4, +87.4)
  repJob: { gx: 1.9, gy: 1.9 }, // (0, +87.4)
  repCard: { gx: 4.4, gy: -0.6 } // (+220.0, +87.4)
};

function makeProducer(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'producer',
    kind: 'client',
    label: 'Order\nProducer',
    pos: POS.prodTop,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeKafka(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'kafka',
    kind: 'queue',
    label: 'Kafka\nTopic',
    pos: POS.kafkaTop,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function makeConsumer(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'consumer',
    kind: 'server',
    label: 'Payment\nWorker',
    pos: POS.consTop,
    tone: 'teal',
    status: 'healthy',
    ...overrides
  };
}

function makePostgres(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'postgres',
    kind: 'database',
    label: 'Postgres\nLedger',
    pos: POS.dbTop,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function makeRetryTopic(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'retry-topic',
    kind: 'queue',
    label: 'Retry\nTopics',
    pos: POS.retryBot,
    tone: 'amber',
    status: 'idle',
    ...overrides
  };
}

function makeDltTopic(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'dlt-topic',
    kind: 'queue',
    label: 'Orders\nDLT',
    pos: POS.dltBot,
    tone: 'stone',
    status: 'idle',
    ...overrides
  };
}

function computeDeliverySandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const deliveryMode = String(state.deliveryMode ?? 'at-least-idempotent');
  const poisonHandling = String(state.poisonHandling ?? 'non-blocking-dlt');
  const injectPoison = Boolean(state.injectPoison ?? false);
  const consumerCrash = Boolean(state.consumerCrash ?? false);
  const produceRate = Number(state.produceRate ?? 3000);

  const consumerCapacity = 3000;
  const isStalled = injectPoison && poisonHandling === 'blocking-retry';
  const isNonBlockingDlt = poisonHandling === 'non-blocking-dlt';
  const effectiveLagRate = isStalled ? produceRate : Math.max(0, produceRate - consumerCapacity);
  const isLagging = effectiveLagRate > 0;
  const dbLoadPct = isStalled
    ? 8
    : Math.min(100, Math.round((Math.min(produceRate, consumerCapacity) / consumerCapacity) * 78 + (isLagging ? 18 : 0)));

  // 1. Data Integrity metric & DB behavior on crash
  let integrityVal = 'Zero Loss ✓';
  let integrityTone: MetricCardSpec['tone'] = 'good';
  if (consumerCrash && deliveryMode === 'at-most-once') {
    integrityVal = 'Lost Msg!';
    integrityTone = 'bad';
  } else if (consumerCrash && deliveryMode === 'at-least-once') {
    integrityVal = 'Duplicate!';
    integrityTone = 'bad';
  }

  // 2. Partition Flow metric
  const flowVal = isStalled ? 'Stalled!' : 'Healthy';
  const flowTone: MetricCardSpec['tone'] = isStalled ? 'bad' : 'good';

  // 3. Consumer Lag metric
  const lagVal = effectiveLagRate === 0 ? '0 msg/s' : `+${effectiveLagRate} msg/s`;
  const lagTone: MetricCardSpec['tone'] =
    effectiveLagRate === 0 ? 'good' : effectiveLagRate <= 2000 && !isStalled ? 'warn' : 'bad';

  // 4. DLT Depth metric
  let dltVal = '0 msgs';
  let dltTone: MetricCardSpec['tone'] = 'good';
  if (injectPoison && isNonBlockingDlt) {
    dltVal = '1 msg (DLT)';
    dltTone = 'warn';
  } else if (isStalled) {
    dltVal = '0 (Stuck!)';
    dltTone = 'bad';
  }

  // Node statuses & badges
  const producerNode = makeProducer({
    tone: produceRate >= 6000 ? 'amber' : 'blue',
    status: produceRate >= 6000 ? 'warning' : 'healthy',
    badge: { text: `${produceRate} msg/s`, tone: produceRate > consumerCapacity ? 'warn' : 'ok' },
    bottomPill: injectPoison ? 'sends #51 bad' : 'valid events'
  });

  const kafkaNode = makeKafka({
    tone: isStalled || effectiveLagRate > 2000 ? 'rose' : isLagging ? 'amber' : 'amber',
    status: isStalled || effectiveLagRate > 2000 ? 'overloaded' : isLagging ? 'warning' : 'healthy',
    badge: isStalled
      ? { text: 'head-of-line!', tone: 'danger' }
      : isLagging
        ? { text: `lag +${effectiveLagRate}/s`, tone: effectiveLagRate > 2000 ? 'danger' : 'warn' }
        : { text: 'lag 0 ✓', tone: 'ok' },
    bottomPill:
      deliveryMode === 'at-most-once'
        ? 'auto-commit'
        : 'manual commit'
  });

  let consumerBadge: DiagramNodeSpec['badge'];
  let consumerPill: string;
  let consumerStatus: DiagramNodeSpec['status'] = 'healthy';
  let consumerTone: DiagramNodeSpec['tone'] = 'teal';

  if (isStalled) {
    consumerStatus = 'overloaded';
    consumerTone = 'rose';
    consumerBadge = { text: 'retry #51 ∞', tone: 'danger' };
    consumerPill = 'partition stuck';
  } else if (consumerCrash) {
    if (deliveryMode === 'at-most-once') {
      consumerStatus = 'down';
      consumerTone = 'rose';
      consumerBadge = { text: 'crash → lost!', tone: 'danger' };
      consumerPill = 'resumes #51';
    } else if (deliveryMode === 'at-least-once') {
      consumerStatus = 'warning';
      consumerTone = 'amber';
      consumerBadge = { text: 're-delivers #50', tone: 'warn' };
      consumerPill = 'no dedup key';
    } else {
      consumerStatus = 'warning';
      consumerTone = 'teal';
      consumerBadge = { text: 're-delivers #50', tone: 'ok' };
      consumerPill = 'dedup safe ✓';
    }
  } else if (injectPoison && isNonBlockingDlt) {
    consumerStatus = 'healthy';
    consumerTone = 'teal';
    consumerBadge = { text: 'isolates #51', tone: 'ok' };
    consumerPill = 'main flows ✓';
  } else if (isLagging) {
    consumerStatus = 'warning';
    consumerTone = 'amber';
    consumerBadge = { text: 'max 3000/s', tone: 'warn' };
    consumerPill = 'pool saturated';
  } else {
    consumerStatus = 'healthy';
    consumerTone = 'teal';
    consumerBadge = { text: '3000/s cap', tone: 'ok' };
    consumerPill = deliveryMode === 'at-least-idempotent' ? 'idempotent ✓' : 'processing';
  }

  const consumerNode = makeConsumer({
    tone: consumerTone,
    status: consumerStatus,
    badge: consumerBadge,
    bottomPill: consumerPill
  });

  let dbBadge: DiagramNodeSpec['badge'];
  let dbPill: string;
  let dbStatus: DiagramNodeSpec['status'] = 'healthy';
  let dbTone: DiagramNodeSpec['tone'] = 'violet';

  if (consumerCrash && deliveryMode === 'at-most-once') {
    dbStatus = 'warning';
    dbTone = 'rose';
    dbBadge = { text: '#50 missing!', tone: 'danger' };
    dbPill = 'silent loss';
  } else if (consumerCrash && deliveryMode === 'at-least-once') {
    dbStatus = 'overloaded';
    dbTone = 'rose';
    dbBadge = { text: '2x charged!', tone: 'danger' };
    dbPill = 'duplicate row';
  } else if (consumerCrash && deliveryMode === 'at-least-idempotent') {
    dbStatus = 'healthy';
    dbTone = 'green';
    dbBadge = { text: 'ON CONFLICT ✓', tone: 'ok' };
    dbPill = '1x applied ✓';
  } else if (isLagging && !isStalled) {
    dbStatus = 'warning';
    dbTone = 'amber';
    dbBadge = { text: '3000 writes/s', tone: 'warn' };
    dbPill = 'maxed out';
  } else if (isStalled) {
    dbStatus = 'idle';
    dbTone = 'stone';
    dbBadge = { text: 'starved', tone: 'warn' };
    dbPill = '0 writes/s';
  } else {
    dbStatus = 'healthy';
    dbTone = 'violet';
    dbBadge = {
      text: deliveryMode === 'at-least-idempotent' ? 'dedup PK ✓' : 'committed',
      tone: 'ok'
    };
    dbPill = '3000/s max';
  }

  const postgresNode = makePostgres({
    tone: dbTone,
    status: dbStatus,
    badge: dbBadge,
    bottomPill: dbPill,
    meter: { value: dbLoadPct, display: `${dbLoadPct}%` }
  });

  const retryNode = makeRetryTopic({
    tone: isNonBlockingDlt ? (injectPoison ? 'amber' : 'teal') : 'stone',
    status: !isNonBlockingDlt ? 'down' : injectPoison ? 'warning' : 'idle',
    badge: !isNonBlockingDlt
      ? { text: 'disabled', tone: 'neutral' }
      : injectPoison
        ? { text: '5s → 30s → 5m', tone: 'warn' }
        : { text: 'standby ✓', tone: 'ok' },
    bottomPill: !isNonBlockingDlt ? 'blocking mode' : 'non-blocking'
  });

  const dltNode = makeDltTopic({
    tone: isNonBlockingDlt && injectPoison ? 'rose' : 'stone',
    status: !isNonBlockingDlt ? 'down' : injectPoison ? 'warning' : 'idle',
    badge: !isNonBlockingDlt
      ? { text: 'unreachable', tone: 'danger' }
      : injectPoison
        ? { text: '#51 parked', tone: 'warn' }
        : { text: '0 msgs', tone: 'ok' },
    bottomPill: isNonBlockingDlt && injectPoison ? 'safe replay' : 'dead letters'
  });

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
    {
      id: 'e-kafka-cons',
      from: 'kafka',
      to: 'consumer',
      style: isStalled ? 'severed' : 'solid'
    },
    {
      id: 'e-cons-db',
      from: 'consumer',
      to: 'postgres',
      style: isStalled || (consumerCrash && deliveryMode === 'at-most-once') ? 'dashed' : 'solid'
    },
    {
      id: 'e-cons-retry',
      from: 'consumer',
      to: 'retry-topic',
      style: 'dashed'
    },
    {
      id: 'e-retry-dlt',
      from: 'retry-topic',
      to: 'dlt-topic',
      style: 'dashed'
    }
  ];

  const prodFlowRate = Math.min(1.6, 0.5 + (produceRate / 8000) * 1.1);
  const flows: PacketFlowSpec[] = [
    {
      id: 'sb-prod',
      edgeIds: ['e-prod-kafka'],
      kind: produceRate > consumerCapacity ? 'heavy' : 'event',
      ratePerSec: prodFlowRate
    }
  ];

  if (isStalled) {
    flows.push({
      id: 'sb-stall',
      edgeIds: ['e-kafka-cons'],
      kind: 'fail',
      ratePerSec: 0.9,
      failAtProgress: 0.72
    });
  } else {
    flows.push({
      id: 'sb-cons',
      edgeIds: ['e-kafka-cons'],
      kind: consumerCrash ? 'compensate' : 'event',
      ratePerSec: Math.min(1.1, prodFlowRate),
      phaseOffset: 0.2
    });

    if (consumerCrash && deliveryMode === 'at-most-once') {
      flows.push({
        id: 'sb-lost',
        edgeIds: ['e-cons-db'],
        kind: 'fail',
        ratePerSec: 0.75,
        failAtProgress: 0.55,
        phaseOffset: 0.4
      });
    } else if (consumerCrash && deliveryMode === 'at-least-once') {
      flows.push({
        id: 'sb-dup',
        edgeIds: ['e-cons-db'],
        kind: 'compensate',
        ratePerSec: 1.25,
        phaseOffset: 0.35
      });
    } else {
      flows.push({
        id: 'sb-db',
        edgeIds: ['e-cons-db'],
        kind: 'response',
        ratePerSec: Math.min(1.0, prodFlowRate),
        phaseOffset: 0.45
      });
    }

    if (injectPoison && isNonBlockingDlt) {
      flows.push({
        id: 'sb-dlt',
        edgeIds: ['e-cons-retry', 'e-retry-dlt'],
        kind: 'fail',
        ratePerSec: 0.55,
        phaseOffset: 0.6
      });
    }
  }

  const metrics: MetricCardSpec[] = [
    { id: 'integrity', label: 'DATA INTEGRITY', value: integrityVal, tone: integrityTone },
    { id: 'flow', label: 'PARTITION FLOW', value: flowVal, tone: flowTone },
    { id: 'lag', label: 'CONSUMER LAG', value: lagVal, tone: lagTone },
    { id: 'dlt', label: 'DLT DEPTH', value: dltVal, tone: dltTone }
  ];

  return {
    nodes: [producerNode, kafkaNode, consumerNode, postgresNode, retryNode, dltNode],
    edges,
    flows,
    metrics
  };
}

export const DELIVERY_GUARANTEES_DIAGRAM: LessonDiagramSpec = {
  slug: 'delivery-guarantees',
  legend: ['event', 'heavy', 'response', 'compensate', 'fail'],
  sandbox: {
    hint: 'Combine delivery guarantees, poison pill handling, mid-flight crashes, and traffic bursts to test end-to-end resilience.',
    initialState: {
      deliveryMode: 'at-least-idempotent',
      poisonHandling: 'non-blocking-dlt',
      injectPoison: false,
      consumerCrash: false,
      produceRate: 3000
    },
    controls: [
      {
        id: 'deliveryMode',
        kind: 'select',
        label: 'Delivery Mode',
        options: [
          { value: 'at-most-once', label: 'At-Most-Once' },
          { value: 'at-least-once', label: 'At-Least-Once' },
          { value: 'at-least-idempotent', label: 'At-Least-Once + Idempotent' }
        ],
        defaultValue: 'at-least-idempotent'
      },
      {
        id: 'poisonHandling',
        kind: 'select',
        label: 'Poison Pill Strategy',
        options: [
          { value: 'blocking-retry', label: 'Blocking Retry' },
          { value: 'non-blocking-dlt', label: 'Non-Blocking + DLT' }
        ],
        defaultValue: 'non-blocking-dlt'
      },
      {
        id: 'injectPoison',
        kind: 'toggle',
        label: 'Inject Poison Pill',
        defaultValue: false
      },
      {
        id: 'consumerCrash',
        kind: 'toggle',
        label: 'Crash Before Offset Commit',
        defaultValue: false
      },
      {
        id: 'produceRate',
        kind: 'slider',
        label: 'Produce Rate',
        min: 2000,
        max: 8000,
        step: 1000,
        unit: 'msg/s',
        defaultValue: 3000
      }
    ],
    computeScene: computeDeliverySandbox
  },
  steps: [
    // STEP 1 — PROBLEM: At-most-once
    {
      step: 1,
      shortLabel: 'At-most-once',
      badge: 'PROBLEM',
      title: 'Auto-commit before processing silently loses Payment #50',
      summary: [
        'With auto-commit on poll(), the consumer advances Kafka to offset 50 the instant it fetches the batch — before writing anything to Postgres.',
        'When the pod crashes mid-processing, the restarted worker resumes at offset 51 and Payment #50 vanishes without an alert or error.'
      ],
      callout: {
        kind: 'warn',
        label: 'Silent data loss',
        text: 'At-most-once is fine for ephemeral metrics or click logs, but catastrophic for payments, invoices, or order fulfillment.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'integrity', label: 'DATA INTEGRITY', value: 'Lost #50!', tone: 'bad' },
        { id: 'commit-order', label: 'COMMIT ORDER', value: 'Before DB', tone: 'bad' },
        { id: 'flow', label: 'GUARANTEE', value: 'At-most-once', tone: 'warn' },
        { id: 'lag', label: 'KAFKA OFFSET', value: '51 (skipped)', tone: 'bad' }
      ],
      nodes: [
        makeProducer({
          badge: { text: 'emits #50', tone: 'ok' },
          bottomPill: 'payment event'
        }),
        makeKafka({
          status: 'warning',
          badge: { text: 'offset → 51', tone: 'warn' },
          bottomPill: 'auto-committed'
        }),
        makeConsumer({
          tone: 'rose',
          status: 'down',
          badge: { text: 'OOM Crash!', tone: 'danger' },
          bottomPill: 'died before DB'
        }),
        makePostgres({
          tone: 'stone',
          status: 'warning',
          badge: { text: '#50 missing!', tone: 'danger' },
          bottomPill: 'never written'
        }),
        {
          id: 'step1-card',
          kind: 'callout-card',
          label: 'At-Most-Once Timeline',
          pos: POS.calloutBot,
          cardLines: [
            { text: '1. poll() fetches #50 & auto-commits offset' },
            { text: '2. Pod crashes before Postgres INSERT' },
            { text: '3. Restart reads #51 → #50 lost forever!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
        { id: 'e-kafka-cons', from: 'kafka', to: 'consumer' },
        { id: 'e-cons-db', from: 'consumer', to: 'postgres', style: 'severed' }
      ],
      flows: [
        { id: 's1-in', edgeIds: ['e-prod-kafka', 'e-kafka-cons'], kind: 'event', ratePerSec: 0.75 },
        { id: 's1-drop', edgeIds: ['e-cons-db'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.55, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — SOLUTION: At-least-once
    {
      step: 2,
      shortLabel: 'At-least-once',
      badge: 'SOLUTION',
      title: 'Commit offsets ONLY after Postgres commits — zero loss, but duplicates',
      summary: [
        'We disable auto-commit and send Kafka commitSync() only after Postgres finishes its transaction. A crash before the DB commit safely replays #50.',
        'However, if the pod crashes in the tiny window AFTER Postgres commits and BEFORE Kafka receives the offset commit, restart re-delivers #50 and charges twice!'
      ],
      callout: {
        kind: 'warn',
        label: 'The redelivery window',
        text: 'At-least-once guarantees zero lost messages, but every Kafka consumer must assume any message can arrive two or more times.'
      },
      changes: [
        { op: '+', text: 'Manual offset commit after Postgres transaction finishes' },
        { op: '~', text: 'Failure mode shifts: silent loss → duplicate delivery' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'integrity', label: 'DATA INTEGRITY', value: 'Duplicate #50!', tone: 'warn' },
        { id: 'commit-order', label: 'COMMIT ORDER', value: 'After DB', tone: 'good' },
        { id: 'flow', label: 'GUARANTEE', value: 'At-least-once', tone: 'warn' },
        { id: 'lag', label: 'DATA LOSS', value: 'Zero ✓', tone: 'good' }
      ],
      nodes: [
        makeProducer({
          badge: { text: 'emits #50', tone: 'ok' },
          bottomPill: 'payment event'
        }),
        makeKafka({
          status: 'warning',
          badge: { text: 're-sends #50', tone: 'warn' },
          bottomPill: 'offset still 50'
        }),
        makeConsumer({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'crash pre-ACK', tone: 'warn' },
          bottomPill: 'restarted pod'
        }),
        makePostgres({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '2x charged!', tone: 'danger' },
          bottomPill: '#50 + #50 dup'
        }),
        {
          id: 'step2-card',
          kind: 'callout-card',
          label: 'Duplicate Window',
          pos: POS.calloutBot,
          cardLines: [
            { text: '1. Postgres commits Payment #50 ✓' },
            { text: '2. Pod crashes before Kafka commitSync()' },
            { text: '3. Restart re-reads #50 → double charge!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
        { id: 'e-kafka-cons', from: 'kafka', to: 'consumer' },
        { id: 'e-cons-db', from: 'consumer', to: 'postgres' }
      ],
      flows: [
        { id: 's2-in', edgeIds: ['e-prod-kafka'], kind: 'event', ratePerSec: 0.7 },
        { id: 's2-dup', edgeIds: ['e-kafka-cons', 'e-cons-db'], kind: 'compensate', ratePerSec: 1.05, phaseOffset: 0.25 }
      ]
    },

    // STEP 3 — SOLUTION: Idempotent consumer
    {
      step: 3,
      shortLabel: 'Idempotent sub',
      badge: 'SOLUTION',
      title: 'At-Least-Once + Idempotent Consumer = Effectively-Once processing',
      summary: [
        'Inside the same Postgres transaction, we INSERT event_id into a processed_events table (PRIMARY KEY) with ON CONFLICT DO NOTHING before applying the ledger debit.',
        'When Kafka redelivers #50 after a crash, the PK constraint detects the duplicate atomically and skips the side effect — zero loss and zero double charges!'
      ],
      callout: {
        kind: 'insight',
        label: 'The production gold standard',
        text: 'At-least-once transport plus an atomic database deduplication table achieves effectively-once business semantics across any external DB.'
      },
      changes: [
        { op: '+', text: 'processed_events(event_id PK) table in same Postgres TX' },
        { op: '~', text: 'Duplicate #50 → ON CONFLICT DO NOTHING (safe no-op)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'integrity', label: 'DATA INTEGRITY', value: 'Zero Loss ✓', tone: 'good' },
        { id: 'commit-order', label: 'DEDUP GUARD', value: 'PK in same TX', tone: 'good' },
        { id: 'flow', label: 'SEMANTICS', value: 'Effectively-1x', tone: 'good' },
        { id: 'lag', label: 'DUPLICATES', value: 'Blocked ✓', tone: 'good' }
      ],
      nodes: [
        makeProducer({
          badge: { text: 'event_id: #50', tone: 'ok' },
          bottomPill: 'UUID key'
        }),
        makeKafka({
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'at-least-once', tone: 'ok' },
          bottomPill: 'safe redelivery'
        }),
        makeConsumer({
          tone: 'green',
          status: 'healthy',
          badge: { text: 'commit after DB', tone: 'ok' },
          bottomPill: 'idempotent'
        }),
        makePostgres({
          tone: 'green',
          status: 'healthy',
          badge: { text: 'ON CONFLICT ✓', tone: 'ok' },
          bottomPill: '1x applied ✓'
        }),
        {
          id: 'step3-card',
          kind: 'callout-card',
          label: 'Single Atomic Postgres TX',
          pos: POS.calloutBot,
          cardLines: [
            { text: 'INSERT INTO processed_events(id) ON CONFLICT DO NOTHING' },
            { text: 'If rows == 0 → already processed, skip & ACK' },
            { text: 'If rows == 1 → debit ledger + COMMIT ✓', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
        { id: 'e-kafka-cons', from: 'kafka', to: 'consumer' },
        { id: 'e-cons-db', from: 'consumer', to: 'postgres', bidirectional: true }
      ],
      flows: [
        { id: 's3-ok', edgeIds: ['e-prod-kafka', 'e-kafka-cons', 'e-cons-db'], kind: 'response', ratePerSec: 0.9 },
        { id: 's3-retry', edgeIds: ['e-kafka-cons', 'e-cons-db'], kind: 'event', ratePerSec: 0.45, phaseOffset: 0.5 }
      ]
    },

    // STEP 4 — TRADE-OFF: Kafka EOS
    {
      step: 4,
      shortLabel: 'Kafka EOS',
      badge: 'TRADE-OFF',
      title: 'Kafka Transactions give native EOS only for Kafka-to-Kafka pipelines',
      summary: [
        'Enabling idempotent producers, transactional.id, and read_committed lets a stream processor atomically commit input offsets and output records inside Kafka.',
        'The catch: transactions add ~15–25% latency and throughput overhead, and they CANNOT wrap external HTTP calls or Postgres writes — those still need idempotency!'
      ],
      callout: {
        kind: 'tip',
        label: 'Interview distinction',
        text: 'Never say "turn on Kafka EOS" to fix duplicate Postgres rows or Stripe charges — Kafka EOS stops at the Kafka broker boundary.'
      },
      changes: [
        { op: '+', text: 'Kafka Transaction Coordinator atomic input→output commit' },
        { op: '~', text: 'Overhead: +15–25% latency · external DB still outside TX' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'integrity', label: 'KAFKA → KAFKA', value: 'True EOS ✓', tone: 'good' },
        { id: 'commit-order', label: 'EOS OVERHEAD', value: '+15–25% lat.', tone: 'warn' },
        { id: 'flow', label: 'ISOLATION', value: 'read_committed', tone: 'neutral' },
        { id: 'lag', label: 'EXTERNAL DB/API', value: 'Needs Dedup!', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'eos-in',
          kind: 'queue',
          label: 'Orders\nTopic',
          pos: POS.eosIn,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'input topic', tone: 'ok' },
          bottomPill: 'offsets in TX'
        },
        {
          id: 'eos-proc',
          kind: 'orchestrator',
          label: 'Stream\nProcessor',
          pos: POS.eosProc,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Kafka EOS', tone: 'ok' },
          bottomPill: 'read_committed'
        },
        {
          id: 'eos-out',
          kind: 'queue',
          label: 'Enriched\nTopic',
          pos: POS.eosOut,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'atomic write ✓', tone: 'ok' },
          bottomPill: 'EOS inside Kafka'
        },
        {
          id: 'eos-tx',
          kind: 'gateway',
          label: 'Tx\nCoord.',
          pos: POS.eosTx,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '2PC markers', tone: 'warn' },
          bottomPill: '~20% overhead'
        },
        {
          id: 'eos-ext',
          kind: 'database',
          label: 'External\nDB / API',
          pos: POS.eosExtDb,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'outside EOS!', tone: 'danger' },
          bottomPill: 'still needs PK'
        }
      ],
      edges: [
        { id: 'e-in-proc', from: 'eos-in', to: 'eos-proc', label: 'consume' },
        { id: 'e-proc-out', from: 'eos-proc', to: 'eos-out', label: 'atomic TX' },
        { id: 'e-proc-tx', from: 'eos-proc', to: 'eos-tx', bidirectional: true, style: 'dashed' },
        { id: 'e-proc-ext', from: 'eos-proc', to: 'eos-ext', style: 'severed', label: 'not in TX' }
      ],
      flows: [
        { id: 's4-eos', edgeIds: ['e-in-proc', 'e-proc-out'], kind: 'response', ratePerSec: 0.75 },
        { id: 's4-tx', edgeIds: ['e-proc-tx'], kind: 'event', ratePerSec: 0.6, phaseOffset: 0.3 },
        { id: 's4-ext', edgeIds: ['e-proc-ext'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.6, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — PROBLEM: Poison pill
    {
      step: 5,
      shortLabel: 'Poison pill',
      badge: 'PROBLEM',
      title: 'One malformed record (#51) stalls the entire partition forever',
      summary: [
        'Record #51 arrives with invalid JSON or a domain bug that throws an exception on every attempt. A naive blocking retry loop refuses to advance past offset 51.',
        'Because Kafka partitions are consumed sequentially, thousands of healthy orders (#52..#9000) freeze behind #51 — classic head-of-line blocking!'
      ],
      callout: {
        kind: 'warn',
        label: 'Never retry infinitely in-place',
        text: 'A single corrupt payload can halt a high-revenue partition for hours and even trigger consumer group rebalance loops if max.poll.interval.ms expires.'
      },
      changes: [
        { op: '-', text: 'Corrupt payload #51 enters partition 0' },
        { op: '~', text: 'Blocking retry loop freezes #52..#9000 behind #51' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'integrity', label: 'POISON RECORD', value: '#51 (bad JSON)', tone: 'bad' },
        { id: 'flow', label: 'PARTITION FLOW', value: 'Stalled!', tone: 'bad' },
        { id: 'lag', label: 'BLOCKED MSGS', value: '#52..#9000', tone: 'bad' },
        { id: 'dlt', label: 'RETRY LOOP', value: 'Infinite ∞', tone: 'bad' }
      ],
      nodes: [
        makeProducer({
          badge: { text: '#52..#9000 ok', tone: 'ok' },
          bottomPill: 'healthy traffic'
        }),
        makeKafka({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'stuck @ #51!', tone: 'danger' },
          bottomPill: 'head-of-line'
        }),
        makeConsumer({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'retry #51 ∞', tone: 'danger' },
          bottomPill: 'CPU spinning'
        }),
        makePostgres({
          tone: 'stone',
          status: 'idle',
          badge: { text: 'starved', tone: 'warn' },
          bottomPill: '0 writes/s'
        }),
        {
          id: 'step5-card',
          kind: 'callout-card',
          label: 'Head-of-Line Blocking',
          pos: POS.calloutBot,
          cardLines: [
            { text: '#51 fails JSON parse → seek(51) → retry immediately' },
            { text: '#52..#9000 are valid, yet cannot be read' },
            { text: 'Entire partition halts on 1 bad byte!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
        { id: 'e-kafka-cons', from: 'kafka', to: 'consumer', style: 'severed' },
        { id: 'e-cons-db', from: 'consumer', to: 'postgres', style: 'dashed' }
      ],
      flows: [
        { id: 's5-in', edgeIds: ['e-prod-kafka'], kind: 'heavy', ratePerSec: 1.0 },
        { id: 's5-fail', edgeIds: ['e-kafka-cons'], kind: 'fail', ratePerSec: 0.95, failAtProgress: 0.72, phaseOffset: 0.2 }
      ]
    },

    // STEP 6 — SOLUTION: Non-blocking Retry + DLT
    {
      step: 6,
      shortLabel: 'Retry + DLQ',
      badge: 'SOLUTION',
      title: 'Isolate poison pills with non-blocking retry topics and a DLT',
      summary: [
        'Instead of blocking partition 0, Spring Kafka @RetryableTopic forwards failed #51 to delayed retry topics (orders-retry-5s → orders-retry-1m) and commits offset 51.',
        'Healthy records #52..#9000 keep flowing at full speed, while persistently failing #51 lands in the Dead Letter Topic (DLT) after 3 attempts with full error headers.'
      ],
      callout: {
        kind: 'insight',
        label: 'Ordering trade-off to know',
        text: 'Non-blocking retries break strict per-key ordering for the failed key while #51 is sidelined — acceptable for most workflows, or guard with entity version checks.'
      },
      changes: [
        { op: '+', text: 'Non-blocking retry topics (5s → 30s → 5m) + Orders DLT' },
        { op: '~', text: 'Main partition unblocked: #52..#9000 flow normally' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'integrity', label: 'MAIN PARTITION', value: 'Flowing ✓', tone: 'good' },
        { id: 'flow', label: 'RETRY POLICY', value: '5s → 30s → 5m', tone: 'good' },
        { id: 'lag', label: 'HEAD-OF-LINE', value: 'Eliminated ✓', tone: 'good' },
        { id: 'dlt', label: 'ORDERS DLT', value: '#51 parked', tone: 'warn' }
      ],
      nodes: [
        makeProducer({
          badge: { text: '#52..#9000 ok', tone: 'ok' },
          bottomPill: 'steady stream'
        }),
        makeKafka({
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'offset → 9000', tone: 'ok' },
          bottomPill: 'unblocked ✓'
        }),
        makeConsumer({
          tone: 'green',
          status: 'healthy',
          badge: { text: '@RetryableTopic', tone: 'ok' },
          bottomPill: 'routes #51 out'
        }),
        makePostgres({
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'healthy writes', tone: 'ok' },
          bottomPill: '#52..#9000 ✓'
        }),
        makeRetryTopic({
          tone: 'amber',
          status: 'warning',
          badge: { text: '5s → 1m retry', tone: 'warn' },
          bottomPill: '3 attempts'
        }),
        makeDltTopic({
          tone: 'rose',
          status: 'warning',
          badge: { text: '#51 + trace', tone: 'warn' },
          bottomPill: 'alert fired'
        })
      ],
      edges: [
        { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
        { id: 'e-kafka-cons', from: 'kafka', to: 'consumer' },
        { id: 'e-cons-db', from: 'consumer', to: 'postgres' },
        { id: 'e-cons-retry', from: 'consumer', to: 'retry-topic', style: 'dashed', label: 'fail #51' },
        { id: 'e-retry-dlt', from: 'retry-topic', to: 'dlt-topic', style: 'dashed', label: 'after 3x' }
      ],
      flows: [
        { id: 's6-main', edgeIds: ['e-prod-kafka', 'e-kafka-cons', 'e-cons-db'], kind: 'response', ratePerSec: 1.0 },
        { id: 's6-dlt', edgeIds: ['e-cons-retry', 'e-retry-dlt'], kind: 'fail', ratePerSec: 0.45, phaseOffset: 0.4 }
      ]
    },

    // STEP 7 — PROBLEM: Consumer lag
    {
      step: 7,
      shortLabel: 'Consumer lag',
      badge: 'PROBLEM',
      title: 'When producers outrun consumers, lag climbs toward retention expiry',
      summary: [
        'During a flash sale, producers surge to 8,000 msg/s while a single consumer writing row-by-row to Postgres caps out at 3,000 msg/s.',
        'Consumer lag grows by +5,000 msg/s every second — SLAs blow up, and if lag outruns topic retention (e.g. 7 days), Kafka deletes unconsumed messages permanently!'
      ],
      callout: {
        kind: 'warn',
        label: 'Lag is a ticking clock',
        text: 'Kafka buffers bursts gracefully only up to retention.ms / retention.bytes — sustained lag eventually turns a latency problem into permanent data loss.'
      },
      changes: [
        { op: '~', text: 'Producer surge: 3,000 → 8,000 msg/s (+166% burst)' },
        { op: '-', text: 'Unbounded lag climbs at +5,000 msg/s (DB saturated)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'integrity', label: 'PRODUCE RATE', value: '8,000 msg/s', tone: 'bad' },
        { id: 'flow', label: 'CONSUME CAP', value: '3,000 msg/s', tone: 'warn' },
        { id: 'lag', label: 'LAG GROWTH', value: '+5,000 /s!', tone: 'bad' },
        { id: 'dlt', label: 'RETENTION RISK', value: 'High!', tone: 'bad' }
      ],
      nodes: [
        makeProducer({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '8,000 msg/s!', tone: 'danger' },
          bottomPill: 'flash sale spike'
        }),
        makeKafka({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'lag +5,000/s', tone: 'danger' },
          bottomPill: 'growing backlog'
        }),
        makeConsumer({
          tone: 'amber',
          status: 'warning',
          badge: { text: '3,000/s max', tone: 'warn' },
          bottomPill: '1x row-by-row'
        }),
        makePostgres({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'pool 100%!', tone: 'danger' },
          bottomPill: 'write bottleneck',
          meter: { value: 98, display: '98%' }
        }),
        {
          id: 'step7-card',
          kind: 'callout-card',
          label: 'Runaway Lag Math',
          pos: POS.calloutBot,
          cardLines: [
            { text: 'Inflow 8,000/s − Outflow 3,000/s = +5,000/s lag' },
            { text: '10 minutes of spike = 3,000,000 queued events' },
            { text: 'Past retention.ms → silent broker eviction!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
        { id: 'e-kafka-cons', from: 'kafka', to: 'consumer' },
        { id: 'e-cons-db', from: 'consumer', to: 'postgres' }
      ],
      flows: [
        { id: 's7-burst', edgeIds: ['e-prod-kafka'], kind: 'heavy', ratePerSec: 1.55 },
        { id: 's7-slow', edgeIds: ['e-kafka-cons', 'e-cons-db'], kind: 'event', ratePerSec: 0.55, phaseOffset: 0.3 }
      ]
    },

    // STEP 8 — SOLUTION: Backpressure + Autoscale
    {
      step: 8,
      shortLabel: 'Backpressure',
      badge: 'SOLUTION',
      title: 'Control demand with pull backpressure, batching, and KEDA scaling',
      summary: [
        'Kafka consumers naturally exert pull-based backpressure: tune max.poll.records, pause()/resume() partitions when HikariCP saturates, and batch-insert 500 rows per DB round trip.',
        'Pair batching with KEDA autoscaling on Kafka consumer lag to spin up extra worker pods (up to the topic partition count) so throughput overtakes 8,000 msg/s.'
      ],
      callout: {
        kind: 'tip',
        label: 'Partition ceiling rule',
        text: 'One consumer group can only parallelize up to N pods for N partitions — size partition count upfront so KEDA has headroom to scale out.'
      },
      changes: [
        { op: '+', text: 'KEDA scales workers on lag + JDBC batch writes (500/tx)' },
        { op: '+', text: 'max.poll.records + pause/resume guard DB pool' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'integrity', label: 'PRODUCE RATE', value: '8,000 msg/s', tone: 'neutral' },
        { id: 'flow', label: 'CONSUME CAP', value: '10,000 msg/s', tone: 'good' },
        { id: 'lag', label: 'CONSUMER LAG', value: 'Draining ✓', tone: 'good' },
        { id: 'dlt', label: 'DB POOL LOAD', value: '62% (Batched)', tone: 'good' }
      ],
      nodes: [
        makeProducer({
          pos: POS.bpProd,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '8,000 msg/s', tone: 'ok' },
          bottomPill: 'peak burst'
        }),
        makeKafka({
          pos: POS.bpKafka,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '6 partitions', tone: 'ok' },
          bottomPill: 'pull-paced'
        }),
        {
          id: 'keda',
          kind: 'orchestrator',
          label: 'KEDA\nScaler',
          pos: POS.bpKeda,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'lag → scale', tone: 'ok' },
          bottomPill: 'pods ≤ parts'
        },
        {
          id: 'cons-1',
          kind: 'server',
          label: 'Worker\nPod 1',
          pos: POS.bpCons1,
          tone: 'green',
          status: 'healthy',
          badge: { text: '5,000/s batch', tone: 'ok' },
          bottomPill: 'max.poll tuned'
        },
        {
          id: 'cons-2',
          kind: 'server',
          label: 'Worker\nPod 2',
          pos: POS.bpCons2,
          tone: 'green',
          status: 'healthy',
          badge: { text: '5,000/s batch', tone: 'ok' },
          bottomPill: 'pause/resume'
        },
        makePostgres({
          pos: POS.bpDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'batch INSERT', tone: 'ok' },
          bottomPill: 'healthy pool',
          meter: { value: 62, display: '62%' }
        })
      ],
      edges: [
        { id: 'e-bp-pk', from: 'producer', to: 'kafka' },
        { id: 'e-bp-k1', from: 'kafka', to: 'cons-1' },
        { id: 'e-bp-k2', from: 'kafka', to: 'cons-2' },
        { id: 'e-bp-1d', from: 'cons-1', to: 'postgres' },
        { id: 'e-bp-2d', from: 'cons-2', to: 'postgres' },
        { id: 'e-bp-keda', from: 'kafka', to: 'keda', style: 'dashed', label: 'lag metric' }
      ],
      flows: [
        { id: 's8-top', edgeIds: ['e-bp-pk', 'e-bp-k1', 'e-bp-1d'], kind: 'response', ratePerSec: 1.0 },
        { id: 's8-bot', edgeIds: ['e-bp-pk', 'e-bp-k2', 'e-bp-2d'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.5 },
        { id: 's8-keda', edgeIds: ['e-bp-keda'], kind: 'event', ratePerSec: 0.5, phaseOffset: 0.25 }
      ]
    },

    // STEP 9 — INSIGHT: Replay DLT safely
    {
      step: 9,
      shortLabel: 'Replay DLT',
      badge: 'INSIGHT',
      title: 'Patch the bug, then replay the DLT safely through idempotent workers',
      summary: [
        'A DLT is a staging area for recovery, not a graveyard. Alert on DLT depth > 0, inspect the exception headers on #51, and deploy the patched parser (v2.4).',
        'A rate-limited replay job feeds #51 back through the idempotent Payment Worker — already-processed siblings safely no-op, while #51 finally commits cleanly!'
      ],
      callout: {
        kind: 'insight',
        label: 'Why idempotency unlocks replay',
        text: 'Because Step 3 made every consumer idempotent, replaying an entire DLT window carries zero risk of double-charging previously succeeded orders.'
      },
      changes: [
        { op: '+', text: 'Patched worker v2.4 + rate-limited DLT Replay Job' },
        { op: '~', text: 'DLT depth drains 1 → 0 with zero lost payments' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'integrity', label: 'DATA INTEGRITY', value: '100% Recovered', tone: 'good' },
        { id: 'flow', label: 'LIVE TRAFFIC', value: 'Uninterrupted', tone: 'good' },
        { id: 'lag', label: 'DLT DEPTH', value: '0 (Drained ✓)', tone: 'good' },
        { id: 'dlt', label: 'OBSERVABILITY', value: 'Alert + Audit', tone: 'good' }
      ],
      nodes: [
        makeKafka({
          pos: POS.repKafka,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'live stream', tone: 'ok' },
          bottomPill: 'orders topic'
        }),
        makeConsumer({
          pos: POS.repCons,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'patched v2.4', tone: 'ok' },
          bottomPill: 'idempotent ✓'
        }),
        makePostgres({
          pos: POS.repDb,
          tone: 'green',
          status: 'healthy',
          badge: { text: '#51 applied ✓', tone: 'ok' },
          bottomPill: '0 lost · 0 dup'
        }),
        makeDltTopic({
          pos: POS.repDlt,
          tone: 'teal',
          status: 'draining',
          badge: { text: 'draining #51', tone: 'ok' },
          bottomPill: '1 → 0 msgs'
        }),
        {
          id: 'replayer',
          kind: 'orchestrator',
          label: 'Replay\nJob',
          pos: POS.repJob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'rate-limited', tone: 'ok' },
          bottomPill: 'safe re-inject'
        },
        {
          id: 'step9-card',
          kind: 'callout-card',
          label: 'DLT Runbook',
          pos: POS.repCard,
          cardLines: [
            { text: '1. Page on-call when DLT > 0' },
            { text: '2. Fix bug & deploy v2.4' },
            { text: '3. Replay DLT safely (idempotent) ✓', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-rep-live', from: 'kafka', to: 'consumer' },
        { id: 'e-rep-db', from: 'consumer', to: 'postgres' },
        { id: 'e-rep-dlt', from: 'dlt-topic', to: 'replayer' },
        { id: 'e-rep-up', from: 'replayer', to: 'consumer', style: 'dashed', label: 'replay #51' }
      ],
      flows: [
        { id: 's9-live', edgeIds: ['e-rep-live', 'e-rep-db'], kind: 'response', ratePerSec: 0.9 },
        { id: 's9-replay', edgeIds: ['e-rep-dlt', 'e-rep-up', 'e-rep-db'], kind: 'event', ratePerSec: 0.55, phaseOffset: 0.4 }
      ]
    },

    // STEP 10 — PLAYGROUND: Sandbox
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: break commits, inject poison pills, and stress consumer lag',
      summary: [
        'Toggle Crash Before Offset Commit across all three delivery modes to watch At-Most-Once lose messages, At-Least-Once duplicate charges, and Idempotent stay exact.',
        'Inject a Poison Pill under Blocking Retry vs Non-Blocking + DLT, then drag Produce Rate above 3,000 msg/s to observe consumer lag.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Commit offsets after DB writes · deduplicate in the same DB transaction · isolate poison pills to retry/DLT topics · pace consumers with backpressure & KEDA.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'integrity', label: 'DATA INTEGRITY', value: 'Zero Loss ✓', tone: 'good' },
        { id: 'flow', label: 'PARTITION FLOW', value: 'Healthy', tone: 'good' },
        { id: 'lag', label: 'CONSUMER LAG', value: '0 msg/s', tone: 'good' },
        { id: 'dlt', label: 'DLT DEPTH', value: '0 msgs', tone: 'good' }
      ],
      nodes: [
        makeProducer({
          badge: { text: '3000 msg/s', tone: 'ok' },
          bottomPill: 'valid events'
        }),
        makeKafka({
          badge: { text: 'lag 0 ✓', tone: 'ok' },
          bottomPill: 'manual commit'
        }),
        makeConsumer({
          badge: { text: '3000/s cap', tone: 'ok' },
          bottomPill: 'idempotent ✓'
        }),
        makePostgres({
          badge: { text: 'dedup PK ✓', tone: 'ok' },
          bottomPill: '3000/s max',
          meter: { value: 78, display: '78%' }
        }),
        makeRetryTopic({
          tone: 'teal',
          status: 'idle',
          badge: { text: 'standby ✓', tone: 'ok' },
          bottomPill: 'non-blocking'
        }),
        makeDltTopic({
          tone: 'stone',
          status: 'idle',
          badge: { text: '0 msgs', tone: 'ok' },
          bottomPill: 'dead letters'
        })
      ],
      edges: [
        { id: 'e-prod-kafka', from: 'producer', to: 'kafka' },
        { id: 'e-kafka-cons', from: 'kafka', to: 'consumer' },
        { id: 'e-cons-db', from: 'consumer', to: 'postgres' },
        { id: 'e-cons-retry', from: 'consumer', to: 'retry-topic', style: 'dashed' },
        { id: 'e-retry-dlt', from: 'retry-topic', to: 'dlt-topic', style: 'dashed' }
      ],
      flows: [
        { id: 'sb-prod', edgeIds: ['e-prod-kafka'], kind: 'event', ratePerSec: 0.91 },
        { id: 'sb-cons', edgeIds: ['e-kafka-cons'], kind: 'event', ratePerSec: 0.91, phaseOffset: 0.2 },
        { id: 'sb-db', edgeIds: ['e-cons-db'], kind: 'response', ratePerSec: 0.91, phaseOffset: 0.45 }
      ]
    }
  ]
};
