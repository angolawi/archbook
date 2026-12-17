import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  IsoCoord,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Converts desired SVG stage coords (x, y) inside viewBox="-415 -220 830 440"
// into exact IsoCoord matching isoToScreen: x = (gx - gy) * 44, y = (gx + gy) * 23.
function pt(x: number, y: number): IsoCoord {
  return {
    gx: Number(((x / 44 + y / 23) / 2).toFixed(3)),
    gy: Number(((y / 23 - x / 44) / 2).toFixed(3))
  };
}

const POS = {
  // Canonical 3-column Kafka flow: Producer (left) -> Brokers/Partitions (center) -> Consumers (right)
  producer: pt(-290, 0),
  producerWide: pt(-310, 0),

  // 1-partition center
  bSingle: pt(0, 0),

  // 2-partition center
  b2Top: pt(-20, -85),
  b2Bot: pt(-20, 85),

  // 3-partition center
  b3Top: pt(-15, -135),
  b3Mid: pt(-15, 0),
  b3Bot: pt(-15, 135),

  // 3-partition shifted slightly left when 4-5 staggered consumers are on the right
  b3ShiftTop: pt(-45, -135),
  b3ShiftMid: pt(-45, 0),
  b3ShiftBot: pt(-45, 135),

  // 4-partition staggered center (sandbox partitions=4)
  b4P0: pt(-90, -130),
  b4P1: pt(40, -45),
  b4P2: pt(-90, 45),
  b4P3: pt(40, 130),

  // Right-side consumers (1..3 single column, 4..5 staggered 2 sub-columns)
  c1Single: pt(285, 0),

  c2Top: pt(285, -85),
  c2Bot: pt(285, 85),

  c3Top: pt(285, -135),
  c3Mid: pt(285, 0),
  c3Bot: pt(285, 135),

  cStag1: pt(200, -135),
  cStag2: pt(200, 0),
  cStag3: pt(200, 135),
  cStag4: pt(330, -68),
  cStag5: pt(330, 68),

  // Step 9 bend point for Broker 1 -> Broker 3 ISR sync (avoids Broker 2)
  isrBendLeft: pt(-125, 0),

  // Step 10: Manual offset commit flow
  s10Broker: pt(-285, 0),
  s10Consumer: pt(0, 0),
  s10Db: pt(275, -90),
  s10Offsets: pt(275, 90),

  // Step 11: KRaft metadata architecture
  s11Ctrl1: pt(-265, -90),
  s11Ctrl2: pt(-265, 90),
  s11Meta: pt(0, -90),
  s11B1: pt(265, -90),
  s11B2: pt(265, 90),
  s11Card: pt(0, 115)
};

function partitionPositions(count: number, wideRight: boolean): IsoCoord[] {
  if (count === 2) return [POS.b2Top, POS.b2Bot];
  if (count === 4) return [POS.b4P0, POS.b4P1, POS.b4P2, POS.b4P3];
  return wideRight
    ? [POS.b3ShiftTop, POS.b3ShiftMid, POS.b3ShiftBot]
    : [POS.b3Top, POS.b3Mid, POS.b3Bot];
}

function consumerPositions(count: number): IsoCoord[] {
  if (count === 1) return [POS.c1Single];
  if (count === 2) return [POS.c2Top, POS.c2Bot];
  if (count === 3) return [POS.c3Top, POS.c3Mid, POS.c3Bot];
  if (count === 4) return [POS.cStag1, POS.cStag2, POS.cStag3, POS.cStag5];
  return [POS.cStag1, POS.cStag2, POS.cStag3, POS.cStag4, POS.cStag5];
}

function formatPartitionList(indices: number[]): string {
  if (indices.length === 1) return `owns P${indices[0]}`;
  if (indices.length >= 3 && indices[indices.length - 1] - indices[0] === indices.length - 1) {
    return `owns P${indices[0]}–P${indices[indices.length - 1]}`;
  }
  return `owns ${indices.map((i) => `P${i}`).join(', ')}`;
}

function computeKafkaSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const partitions = Math.max(2, Math.min(4, Number(state.partitions ?? 3)));
  const consumers = Math.max(1, Math.min(5, Number(state.consumers ?? 3)));
  const acks = String(state.acks ?? 'all');
  const minIsr = String(state.minIsr ?? '2');
  const brokerDown = Boolean(state.brokerDown ?? false);

  const activeConsumers = Math.min(consumers, partitions);
  const idlePods = Math.max(0, consumers - partitions);

  const perLaneK = acks === '0' ? 36 : acks === '1' ? 32 : 28;
  const totalThroughputK = Math.round(activeConsumers * perLaneK * (brokerDown ? 0.8 : 1));

  // Durability / RPO assessment under RF=3
  let durabilityVal: string;
  let durabilityTone: MetricCardSpec['tone'];
  let producerBadge: string;
  let producerBadgeTone: 'ok' | 'warn' | 'danger';
  let producerStatus: DiagramNodeSpec['status'] = 'healthy';
  let producerTone: DiagramNodeSpec['tone'] = 'blue';
  let p0DownPill: string;
  let p0WriteFails = false;

  if (brokerDown) {
    if (acks === 'all' && minIsr === '2') {
      durabilityVal = 'RPO = 0 (ISR 2/3)';
      durabilityTone = 'good';
      producerBadge = 'acks=all · ISR OK';
      producerBadgeTone = 'ok';
      producerTone = 'green';
      p0DownPill = 'ISR failover ✓';
    } else if (acks === 'all' && minIsr === '1') {
      durabilityVal = 'Fragile (minISR=1)';
      durabilityTone = 'warn';
      producerBadge = 'acks=all · ISR≥1';
      producerBadgeTone = 'warn';
      producerStatus = 'warning';
      producerTone = 'amber';
      p0DownPill = '1-copy risk';
    } else if (acks === '1') {
      durabilityVal = 'Lost tail (acks=1)';
      durabilityTone = 'bad';
      producerBadge = 'acks=1 · data loss';
      producerBadgeTone = 'danger';
      producerStatus = 'warning';
      producerTone = 'rose';
      p0DownPill = 'unreplicated lost';
      p0WriteFails = true;
    } else {
      durabilityVal = 'Silent loss (acks=0)';
      durabilityTone = 'bad';
      producerBadge = 'acks=0 · dropped!';
      producerBadgeTone = 'danger';
      producerStatus = 'warning';
      producerTone = 'rose';
      p0DownPill = 'silent drop!';
      p0WriteFails = true;
    }
  } else {
    if (acks === 'all' && minIsr === '2') {
      durabilityVal = 'RPO = 0 (ISR 3/3)';
      durabilityTone = 'good';
      producerBadge = 'acks=all · minISR=2';
      producerBadgeTone = 'ok';
      producerTone = 'green';
      p0DownPill = 'ISR OK';
    } else if (acks === 'all' && minIsr === '1') {
      durabilityVal = 'Weak (minISR=1)';
      durabilityTone = 'warn';
      producerBadge = 'acks=all · minISR=1';
      producerBadgeTone = 'warn';
      producerTone = 'amber';
      p0DownPill = 'ISR OK';
    } else if (acks === '1') {
      durabilityVal = 'Leader only (RPO>0)';
      durabilityTone = 'warn';
      producerBadge = 'acks=1 (leader)';
      producerBadgeTone = 'warn';
      producerTone = 'amber';
      p0DownPill = 'async followers';
    } else {
      durabilityVal = 'No ACK (acks=0)';
      durabilityTone = 'bad';
      producerBadge = 'acks=0 (unsafe)';
      producerBadgeTone = 'danger';
      producerStatus = 'warning';
      producerTone = 'rose';
      p0DownPill = 'fire & forget';
    }
  }

  const pPos = partitionPositions(partitions, consumers >= 4);
  const cPos = consumerPositions(consumers);

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'producer',
      kind: 'client',
      label: 'Order\nProducer',
      pos: POS.producerWide,
      tone: producerTone,
      status: producerStatus,
      badge: { text: producerBadge, tone: producerBadgeTone },
      bottomPill: 'key = orderId'
    }
  ];

  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  // Partition / Broker nodes
  for (let i = 0; i < partitions; i++) {
    const pId = `p${i}`;
    const brokerNum = (i % 3) + 1;
    const isCrashedBroker = brokerDown && i === 0;

    nodes.push({
      id: pId,
      kind: 'queue',
      label: `Broker ${brokerNum}\nP${i}`,
      pos: pPos[i],
      tone: isCrashedBroker ? 'stone' : brokerDown ? 'amber' : 'violet',
      status: isCrashedBroker ? 'down' : brokerDown ? 'warning' : 'healthy',
      badge: isCrashedBroker
        ? { text: 'Broker Down', tone: 'danger' }
        : brokerDown
          ? { text: 'Under-replicated', tone: 'warn' }
          : { text: `Leader P${i}`, tone: 'ok' },
      bottomPill: isCrashedBroker ? p0DownPill : brokerDown ? 'ISR 2/3' : 'ISR OK'
    });

    if (isCrashedBroker) {
      edges.push({
        id: `prod-${pId}`,
        from: 'producer',
        to: pId,
        style: p0WriteFails ? 'severed' : 'dashed'
      });
      if (p0WriteFails) {
        flows.push({
          id: `sb-fail-${pId}`,
          edgeIds: [`prod-${pId}`],
          kind: 'fail',
          ratePerSec: 0.75,
          failAtProgress: 0.84
        });
      }
    } else {
      edges.push({
        id: `prod-${pId}`,
        from: 'producer',
        to: pId
      });
      flows.push({
        id: `sb-prod-${pId}`,
        edgeIds: [`prod-${pId}`],
        kind: acks === 'all' ? 'event' : 'request',
        ratePerSec: 0.8,
        phaseOffset: (i * 0.23) % 1
      });
    }
  }

  // Assign partitions round-robin across active consumers
  const assignments: number[][] = Array.from({ length: consumers }, () => []);
  for (let p = 0; p < partitions; p++) {
    assignments[p % activeConsumers].push(p);
  }

  for (let c = 0; c < consumers; c++) {
    const cId = `c${c + 1}`;
    const owned = assignments[c];
    const isIdle = owned.length === 0;

    nodes.push({
      id: cId,
      kind: 'server',
      label: `Pod C${c + 1}`,
      pos: cPos[c],
      tone: isIdle ? 'stone' : 'green',
      status: isIdle ? 'idle' : 'healthy',
      badge: isIdle
        ? { text: 'Idle!', tone: 'warn' }
        : { text: formatPartitionList(owned), tone: 'ok' },
      bottomPill: isIdle ? '0 partitions' : 'active'
    });

    for (const pIdx of owned) {
      // If P0 broker is down and acks=all survived via ISR failover, route failover stream from P1's broker
      const sourceId = brokerDown && pIdx === 0 && !p0WriteFails ? 'p1' : `p${pIdx}`;
      const edgeId = `e-${pIdx}-${cId}`;
      const isSevered = brokerDown && pIdx === 0 && p0WriteFails;
      const isFailover = brokerDown && pIdx === 0 && !p0WriteFails;

      edges.push({
        id: edgeId,
        from: sourceId,
        to: cId,
        style: isSevered ? 'severed' : isFailover ? 'dashed' : 'solid'
      });

      if (!isSevered) {
        flows.push({
          id: `sb-cons-${pIdx}-${cId}`,
          edgeIds: [edgeId],
          kind: isFailover ? 'compensate' : 'response',
          ratePerSec: 0.85,
          phaseOffset: ((pIdx + c) * 0.19) % 1
        });
      }
    }
  }

  const metrics: MetricCardSpec[] = [
    {
      id: 'active-consumers',
      label: 'ACTIVE CONSUMERS',
      value: `${activeConsumers} / ${partitions} P`,
      tone: activeConsumers === partitions ? 'good' : 'warn'
    },
    {
      id: 'idle-pods',
      label: 'IDLE PODS',
      value: idlePods === 0 ? '0 idle' : `${idlePods} idle!`,
      tone: idlePods === 0 ? 'good' : 'warn'
    },
    {
      id: 'durability',
      label: 'DURABILITY / RPO',
      value: durabilityVal,
      tone: durabilityTone
    },
    {
      id: 'throughput',
      label: 'THROUGHPUT',
      value: `${totalThroughputK}k evt/s`,
      tone: brokerDown && p0WriteFails ? 'bad' : totalThroughputK >= 75 ? 'good' : 'neutral'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const KAFKA_INTERNALS_DIAGRAM: LessonDiagramSpec = {
  slug: 'kafka-internals',
  legend: ['request', 'heavy', 'response', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Scale partitions and consumers to see idle pods appear, toggle a broker crash, and tune acks + min.insync.replicas for RPO = 0.',
    initialState: {
      partitions: 3,
      consumers: 3,
      acks: 'all',
      minIsr: '2',
      brokerDown: false
    },
    controls: [
      {
        id: 'partitions',
        kind: 'stepper',
        label: 'Partitions',
        min: 2,
        max: 4,
        defaultValue: 3
      },
      {
        id: 'consumers',
        kind: 'stepper',
        label: 'Consumers',
        min: 1,
        max: 5,
        defaultValue: 3
      },
      {
        id: 'acks',
        kind: 'select',
        label: 'Producer acks',
        options: [
          { value: '0', label: 'acks=0 (Fire & Forget)' },
          { value: '1', label: 'acks=1 (Leader Only)' },
          { value: 'all', label: 'acks=all (Full ISR)' }
        ],
        defaultValue: 'all'
      },
      {
        id: 'minIsr',
        kind: 'select',
        label: 'min.insync.replicas',
        options: [
          { value: '1', label: 'minISR = 1' },
          { value: '2', label: 'minISR = 2' }
        ],
        defaultValue: '2'
      },
      {
        id: 'brokerDown',
        kind: 'toggle',
        label: 'Broker 1 Crash',
        defaultValue: false
      }
    ],
    computeScene: computeKafkaSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Single log wall
    {
      step: 1,
      shortLabel: 'Single log wall',
      badge: 'PROBLEM',
      title: 'One partition on one broker caps both writes and consumers',
      summary: [
        'All orders events land in a single append-only partition (P0) on Broker 1, capping write throughput at one disk and one network NIC.',
        'Worse, Kafka allows only ONE consumer instance per group to read P0 at a time — so adding pods cannot drain the growing lag.'
      ],
      callout: {
        kind: 'warn',
        label: 'Single-partition ceiling',
        text: 'A 1-partition topic cannot scale horizontally on either broker writes or consumer group reads.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'throughput', label: 'THROUGHPUT', value: '30k evt/s', tone: 'warn' },
        { id: 'parallelism', label: 'MAX CONSUMERS', value: '1 pod max', tone: 'bad' },
        { id: 'durability', label: 'PARTITIONS', value: '1 (P0 only)', tone: 'bad' },
        { id: 'state', label: 'CONSUMER LAG', value: '45k ↑', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producer,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '90k evt/s in', tone: 'warn' },
          bottomPill: 'topic: orders'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nLog P0',
          pos: POS.bSingle,
          tone: 'amber',
          status: 'overloaded',
          meter: { value: 96, display: '96%' },
          badge: { text: '1 disk ceiling!', tone: 'danger' },
          bottomPill: 'single leader'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Billing\nPod C1',
          pos: POS.c1Single,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 98, display: '98%' },
          badge: { text: 'lagging 45k', tone: 'danger' },
          bottomPill: 'only 1 reader'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1', label: 'all orders' },
        { id: 'b1-c1', from: 'b1', to: 'c1', label: '1 reader max' }
      ],
      flows: [
        { id: 's1-in', edgeIds: ['prod-b1'], kind: 'heavy', ratePerSec: 1.2 },
        { id: 's1-out', edgeIds: ['b1-c1'], kind: 'heavy', ratePerSec: 0.55, phaseOffset: 0.3 },
        { id: 's1-drop', edgeIds: ['b1-c1'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.82, phaseOffset: 0.65 }
      ]
    },

    // STEP 2 — SOLUTION: Partitions
    {
      step: 2,
      shortLabel: 'Partitions',
      badge: 'SOLUTION',
      title: 'Split the topic into 3 partitions across 3 brokers',
      summary: [
        'Splitting orders into P0, P1, and P2 across three brokers spreads leader writes and disk I/O horizontally, tripling throughput immediately.',
        'Sequential log segment appends stay hot in the OS page cache and stream to consumers via zero-copy sendfile(), bypassing JVM heap copies.'
      ],
      callout: {
        kind: 'insight',
        label: 'Why Kafka is fast',
        text: 'Sequential disk I/O + OS page cache + zero-copy sendfile() let a single commodity broker saturate a 10 Gbps NIC.'
      },
      changes: [
        { op: '+', text: 'Split orders topic into 3 partitions (P0, P1, P2)' },
        { op: '+', text: 'Spread partition leaders across Brokers 1, 2, and 3' },
        { op: '~', text: 'Aggregate write throughput: 30k → 90k evt/s (3x)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'throughput', label: 'THROUGHPUT', value: '90k evt/s', tone: 'good' },
        { id: 'parallelism', label: 'PARTITIONS', value: '3 (P0–P2)', tone: 'good' },
        { id: 'durability', label: 'READ PATH', value: 'Zero-copy', tone: 'good' },
        { id: 'state', label: 'DISK I/O', value: 'Sequential', tone: 'good' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producer,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '90k evt/s', tone: 'ok' },
          bottomPill: '3x write scale'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nLog P0',
          pos: POS.b3Top,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'page cache', tone: 'ok' },
          bottomPill: 'sendfile()'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nLog P1',
          pos: POS.b3Mid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'page cache', tone: 'ok' },
          bottomPill: 'sendfile()'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nLog P2',
          pos: POS.b3Bot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'page cache', tone: 'ok' },
          bottomPill: 'sendfile()'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Billing\nService',
          pos: POS.c1Single,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'reads P0–P2', tone: 'ok' },
          bottomPill: 'OS zero-copy'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1' },
        { id: 'prod-b2', from: 'producer', to: 'b2' },
        { id: 'prod-b3', from: 'producer', to: 'b3' },
        { id: 'b1-c1', from: 'b1', to: 'c1' },
        { id: 'b2-c1', from: 'b2', to: 'c1' },
        { id: 'b3-c1', from: 'b3', to: 'c1' }
      ],
      flows: [
        { id: 's2-p0', edgeIds: ['prod-b1', 'b1-c1'], kind: 'event', ratePerSec: 0.85 },
        { id: 's2-p1', edgeIds: ['prod-b2', 'b2-c1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 's2-p2', edgeIds: ['prod-b3', 'b3-c1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    },

    // STEP 3 — PROBLEM: Out of order
    {
      step: 3,
      shortLabel: 'Out of order',
      badge: 'PROBLEM',
      title: 'With key = null, related events scatter and arrive out of order',
      summary: [
        'The producer publishes OrderCreated and OrderCancelled for Order #42 with key = null, so sticky/round-robin partitioning sends them to P0 and P2.',
        'Because each partition advances independently, OrderCancelled from P2 can be consumed BEFORE OrderCreated from P0 — corrupting order state!'
      ],
      callout: {
        kind: 'warn',
        label: 'Kafka ordering rule',
        text: 'Kafka guarantees strict FIFO order ONLY within a single partition — never across different partitions.'
      },
      changes: [
        { op: '~', text: 'Producer publishes with key = null (sticky / round-robin)' },
        { op: '-', text: 'Order #42 events split: Created → P0, Cancelled → P2' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'throughput', label: 'THROUGHPUT', value: '90k evt/s', tone: 'good' },
        { id: 'parallelism', label: 'RECORD KEY', value: 'null (RR)', tone: 'bad' },
        { id: 'durability', label: 'ORDERING', value: 'Broken!', tone: 'bad' },
        { id: 'state', label: 'ORDER #42', value: 'Cancel < Create', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producer,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'key = null', tone: 'danger' },
          bottomPill: 'sticky / RR'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nP0',
          pos: POS.b3Top,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'Created #42', tone: 'warn' },
          bottomPill: 'delayed lag'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nP1',
          pos: POS.b3Mid,
          tone: 'stone',
          status: 'idle',
          bottomPill: 'other orders'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nP2',
          pos: POS.b3Bot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'Cancel #42!', tone: 'danger' },
          bottomPill: 'arrives 1st!'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Billing\nConsumer',
          pos: POS.c1Single,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'Cancel < Create!', tone: 'danger' },
          bottomPill: 'state corrupt'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1', label: 'Created' },
        { id: 'prod-b3', from: 'producer', to: 'b3', label: 'Cancelled' },
        { id: 'b1-c1', from: 'b1', to: 'c1', style: 'dashed' },
        { id: 'b3-c1', from: 'b3', to: 'c1' }
      ],
      flows: [
        { id: 's3-slow', edgeIds: ['prod-b1', 'b1-c1'], kind: 'heavy', ratePerSec: 0.45 },
        { id: 's3-fast', edgeIds: ['prod-b3', 'b3-c1'], kind: 'fail', ratePerSec: 1.05, failAtProgress: 0.94, phaseOffset: 0.25 }
      ]
    },

    // STEP 4 — SOLUTION: Ordering key
    {
      step: 4,
      shortLabel: 'Ordering key',
      badge: 'SOLUTION',
      title: 'Hash key = orderId so every order always hits the same partition',
      summary: [
        'Setting key = orderId routes every event through murmur2(key) % partitions, pinning Order #42 Created, Paid, and Cancelled to P0 in exact order.',
        'Different orders hash across P0, P1, and P2 — giving you strict per-entity FIFO ordering without losing horizontal scale.'
      ],
      callout: {
        kind: 'tip',
        label: 'Choose high-cardinality keys',
        text: 'Use entity IDs like orderId or accountId; low-cardinality keys like country=BR concentrate traffic onto one hot partition.'
      },
      changes: [
        { op: '+', text: 'Producer sets key = orderId (murmur2 % 3)' },
        { op: '+', text: 'All events for Order #42 pinned in FIFO order on P0' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'throughput', label: 'THROUGHPUT', value: '90k evt/s', tone: 'good' },
        { id: 'parallelism', label: 'RECORD KEY', value: 'orderId', tone: 'good' },
        { id: 'durability', label: 'ORDERING', value: 'Per-key FIFO', tone: 'good' },
        { id: 'state', label: 'HASH RULE', value: 'murmur2 % 3', tone: 'good' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producer,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'key = orderId', tone: 'ok' },
          bottomPill: 'murmur2 % 3'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nP0',
          pos: POS.b3Top,
          tone: 'green',
          status: 'healthy',
          badge: { text: '#42: 1→2→3 ✓', tone: 'ok' },
          bottomPill: 'strict FIFO'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nP1',
          pos: POS.b3Mid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '#88: 1→2 ✓', tone: 'ok' },
          bottomPill: 'strict FIFO'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nP2',
          pos: POS.b3Bot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '#91: 1→2 ✓', tone: 'ok' },
          bottomPill: 'strict FIFO'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Billing\nConsumer',
          pos: POS.c1Single,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'in-order ✓', tone: 'ok' },
          bottomPill: 'per-order FIFO'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1' },
        { id: 'prod-b2', from: 'producer', to: 'b2' },
        { id: 'prod-b3', from: 'producer', to: 'b3' },
        { id: 'b1-c1', from: 'b1', to: 'c1' },
        { id: 'b2-c1', from: 'b2', to: 'c1' },
        { id: 'b3-c1', from: 'b3', to: 'c1' }
      ],
      flows: [
        { id: 's4-p0', edgeIds: ['prod-b1', 'b1-c1'], kind: 'event', ratePerSec: 0.9 },
        { id: 's4-p1', edgeIds: ['prod-b2', 'b2-c1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 's4-p2', edgeIds: ['prod-b3', 'b3-c1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    },

    // STEP 5 — TECHNIQUE: Consumer group
    {
      step: 5,
      shortLabel: 'Consumer group',
      badge: 'TECHNIQUE',
      title: 'Scale a Consumer Group so each pod owns one exclusive partition',
      summary: [
        'Scaling billing-svc from 1 to 3 pods with the same group.id assigns one exclusive partition per pod (C1→P0, C2→P1, C3→P2).',
        'Consumption speed triples cleanly with zero duplicate processing inside the group — while another group (e.g. analytics) can read the same stream independently.'
      ],
      callout: {
        kind: 'insight',
        label: 'Same group vs new group',
        text: 'Pods sharing a group.id split partitions for parallel work; a second group.id gets its own independent copy of every event.'
      },
      changes: [
        { op: '+', text: 'Scaled billing-svc Consumer Group from 1 → 3 pods' },
        { op: '+', text: 'Exclusive partition map: C1→P0, C2→P1, C3→P2' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'throughput', label: 'CONSUME RATE', value: '90k evt/s', tone: 'good' },
        { id: 'parallelism', label: 'ACTIVE PODS', value: '3 / 3 P', tone: 'good' },
        { id: 'durability', label: 'IDLE PODS', value: '0 idle', tone: 'good' },
        { id: 'state', label: 'GROUP ID', value: 'billing-svc', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producer,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'key = orderId', tone: 'ok' },
          bottomPill: '90k evt/s'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nP0',
          pos: POS.b3Top,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Leader P0', tone: 'ok' },
          bottomPill: '→ Pod C1'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nP1',
          pos: POS.b3Mid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Leader P1', tone: 'ok' },
          bottomPill: '→ Pod C2'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nP2',
          pos: POS.b3Bot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Leader P2', tone: 'ok' },
          bottomPill: '→ Pod C3'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Pod C1\nbilling',
          pos: POS.c3Top,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'owns P0', tone: 'ok' },
          bottomPill: '30k evt/s'
        },
        {
          id: 'c2',
          kind: 'server',
          label: 'Pod C2\nbilling',
          pos: POS.c3Mid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'owns P1', tone: 'ok' },
          bottomPill: '30k evt/s'
        },
        {
          id: 'c3',
          kind: 'server',
          label: 'Pod C3\nbilling',
          pos: POS.c3Bot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'owns P2', tone: 'ok' },
          bottomPill: '30k evt/s'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1' },
        { id: 'prod-b2', from: 'producer', to: 'b2' },
        { id: 'prod-b3', from: 'producer', to: 'b3' },
        { id: 'b1-c1', from: 'b1', to: 'c1' },
        { id: 'b2-c2', from: 'b2', to: 'c2' },
        { id: 'b3-c3', from: 'b3', to: 'c3' }
      ],
      flows: [
        { id: 's5-0', edgeIds: ['prod-b1', 'b1-c1'], kind: 'event', ratePerSec: 0.9 },
        { id: 's5-1', edgeIds: ['prod-b2', 'b2-c2'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.33 },
        { id: 's5-2', edgeIds: ['prod-b3', 'b3-c3'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.66 }
      ]
    },

    // STEP 6 — TRADE-OFF: Max parallelism
    {
      step: 6,
      shortLabel: 'Max parallelism',
      badge: 'TRADE-OFF',
      title: 'Add a 4th consumer to 3 partitions — Pod C4 sits completely idle',
      summary: [
        'Autoscaling billing-svc to 4 pods on a 3-partition topic assigns P0, P1, and P2 to C1–C3 while Pod C4 receives zero partitions.',
        'Because only one consumer per group may own a partition at once, partition count is your hard consumer parallelism ceiling.'
      ],
      callout: {
        kind: 'warn',
        label: 'Size partitions for peak',
        text: 'Increasing partitions later changes murmur2(key) % N mapping and temporarily breaks per-key ordering — pick a generous count upfront (e.g. 12 or 24).'
      },
      changes: [
        { op: '+', text: 'Scaled group billing-svc to 4 pods' },
        { op: '~', text: 'Pod C4 receives 0 partitions (idle until failover)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'throughput', label: 'CONSUME RATE', value: '90k (capped)', tone: 'warn' },
        { id: 'parallelism', label: 'ACTIVE PODS', value: '3 / 4 pods', tone: 'warn' },
        { id: 'durability', label: 'IDLE PODS', value: '1 idle (C4)', tone: 'bad' },
        { id: 'state', label: 'CEILING', value: '3 partitions', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producerWide,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '3 partitions', tone: 'neutral' },
          bottomPill: 'hard ceiling'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nP0',
          pos: POS.b3ShiftTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Leader P0', tone: 'ok' },
          bottomPill: '1 reader max'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nP1',
          pos: POS.b3ShiftMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Leader P1', tone: 'ok' },
          bottomPill: '1 reader max'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nP2',
          pos: POS.b3ShiftBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Leader P2', tone: 'ok' },
          bottomPill: '1 reader max'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Pod C1',
          pos: POS.cStag1,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'owns P0', tone: 'ok' },
          bottomPill: 'active'
        },
        {
          id: 'c2',
          kind: 'server',
          label: 'Pod C2',
          pos: POS.cStag2,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'owns P1', tone: 'ok' },
          bottomPill: 'active'
        },
        {
          id: 'c3',
          kind: 'server',
          label: 'Pod C3',
          pos: POS.cStag3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'owns P2', tone: 'ok' },
          bottomPill: 'active'
        },
        {
          id: 'c4',
          kind: 'server',
          label: 'Pod C4',
          pos: POS.cStag5,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'Idle!', tone: 'warn' },
          bottomPill: '0 partitions'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1' },
        { id: 'prod-b2', from: 'producer', to: 'b2' },
        { id: 'prod-b3', from: 'producer', to: 'b3' },
        { id: 'b1-c1', from: 'b1', to: 'c1' },
        { id: 'b2-c2', from: 'b2', to: 'c2' },
        { id: 'b3-c3', from: 'b3', to: 'c3' }
      ],
      flows: [
        { id: 's6-0', edgeIds: ['prod-b1', 'b1-c1'], kind: 'event', ratePerSec: 0.9 },
        { id: 's6-1', edgeIds: ['prod-b2', 'b2-c2'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.33 },
        { id: 's6-2', edgeIds: ['prod-b3', 'b3-c3'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.66 }
      ]
    },

    // STEP 7 — PROBLEM: Rebalance storm
    {
      step: 7,
      shortLabel: 'Rebalance storm',
      badge: 'PROBLEM',
      title: 'GC pause triggers rebalance — use CooperativeStickyAssignor',
      summary: [
        'Pod C2 stalls in a GC pause longer than max.poll.interval.ms; under legacy eager rebalancing, the coordinator revokes ALL partitions across C1 and C3 too (stop-the-world lag spike!).',
        'Switching to CooperativeStickyAssignor isolates the blast radius: C1 keeps P0 and C3 keeps P2 with zero pause while only orphaned P1 migrates.'
      ],
      callout: {
        kind: 'tip',
        label: 'Stop rebalance storms',
        text: 'Always set partition.assignment.strategy=CooperativeStickyAssignor and cap max.poll.records so batches finish well inside max.poll.interval.ms.'
      },
      changes: [
        { op: '-', text: 'Pod C2 evicted after exceeding max.poll.interval.ms' },
        { op: '+', text: 'CooperativeStickyAssignor migrates only P1 → C3 (no global stop)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'throughput', label: 'EAGER PAUSE', value: 'All 3 P stop!', tone: 'bad' },
        { id: 'parallelism', label: 'COOP STICKY', value: 'Only P1 moves', tone: 'good' },
        { id: 'durability', label: 'TRIGGER', value: 'poll timeout', tone: 'warn' },
        { id: 'state', label: 'P0 & P2', value: 'Zero pause ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Group\nCoord',
          pos: POS.producer,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'coop sticky', tone: 'ok' },
          bottomPill: 'moves P1 only'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nP0',
          pos: POS.b3Top,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'stays on C1', tone: 'ok' },
          bottomPill: 'zero pause'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nP1',
          pos: POS.b3Mid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'reassign P1', tone: 'warn' },
          bottomPill: 'migrates → C3'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nP2',
          pos: POS.b3Bot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'stays on C3', tone: 'ok' },
          bottomPill: 'zero pause'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Pod C1',
          pos: POS.c3Top,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'keeps P0 ✓', tone: 'ok' },
          bottomPill: 'no stop!'
        },
        {
          id: 'c2',
          kind: 'server',
          label: 'Pod C2',
          pos: POS.c3Mid,
          tone: 'rose',
          status: 'draining',
          badge: { text: 'GC stall!', tone: 'danger' },
          bottomPill: 'evicted'
        },
        {
          id: 'c3',
          kind: 'server',
          label: 'Pod C3',
          pos: POS.c3Bot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'P2 + takes P1', tone: 'ok' },
          bottomPill: 'absorbs P1'
        }
      ],
      edges: [
        { id: 'coord-b2', from: 'coord', to: 'b2', style: 'dashed', label: 'revoke P1' },
        { id: 'b1-c1', from: 'b1', to: 'c1' },
        { id: 'b2-c2', from: 'b2', to: 'c2', style: 'severed' },
        { id: 'b2-c3', from: 'b2', to: 'c3', style: 'dashed' },
        { id: 'b3-c3', from: 'b3', to: 'c3' }
      ],
      flows: [
        { id: 's7-p0', edgeIds: ['b1-c1'], kind: 'event', ratePerSec: 0.9 },
        { id: 's7-p2', edgeIds: ['b3-c3'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.3 },
        { id: 's7-evict', edgeIds: ['b2-c2'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.55 },
        { id: 's7-move', edgeIds: ['coord-b2', 'b2-c3'], kind: 'compensate', ratePerSec: 0.75, phaseOffset: 0.45 }
      ]
    },

    // STEP 8 — PROBLEM: Broker dies
    {
      step: 8,
      shortLabel: 'Broker dies',
      badge: 'PROBLEM',
      title: 'Broker 1 crashes — with RF=1, Partition P0 vanishes',
      summary: [
        'Broker 1 (sole leader of P0) dies from a host or disk crash while replication.factor = 1.',
        'All writes hashed to P0 fail immediately and every unconsumed record stored on Broker 1 is permanently lost.'
      ],
      callout: {
        kind: 'warn',
        label: 'Never run RF=1 in production',
        text: 'With replication.factor = 1, any single broker reboot or disk loss wipes out 1/N of your topic and stalls every key mapped to it.'
      },
      changes: [
        { op: '-', text: 'Broker 1 crashed — Partition P0 completely offline' },
        { op: '-', text: 'Zero replicas available for automatic failover' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'throughput', label: 'AVAILABILITY', value: '66% (P0 down)', tone: 'bad' },
        { id: 'parallelism', label: 'REPL. FACTOR', value: 'RF = 1', tone: 'bad' },
        { id: 'durability', label: 'DATA LOSS', value: 'P0 lost!', tone: 'bad' },
        { id: 'state', label: 'BROKER 1', value: 'Broker Down', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producer,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'P0 writes fail', tone: 'danger' },
          bottomPill: 'RF = 1'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nP0',
          pos: POS.b3Top,
          tone: 'stone',
          status: 'down',
          badge: { text: 'Broker Down', tone: 'danger' },
          bottomPill: 'data lost!'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nP1',
          pos: POS.b3Mid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Leader P1', tone: 'ok' },
          bottomPill: 'online'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nP2',
          pos: POS.b3Bot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Leader P2', tone: 'ok' },
          bottomPill: 'online'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Billing\nGroup',
          pos: POS.c1Single,
          tone: 'amber',
          status: 'warning',
          badge: { text: '1/3 offline', tone: 'danger' },
          bottomPill: 'P0 unavailable'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1', style: 'severed' },
        { id: 'prod-b2', from: 'producer', to: 'b2' },
        { id: 'prod-b3', from: 'producer', to: 'b3' },
        { id: 'b1-c1', from: 'b1', to: 'c1', style: 'severed' },
        { id: 'b2-c1', from: 'b2', to: 'c1' },
        { id: 'b3-c1', from: 'b3', to: 'c1' }
      ],
      flows: [
        { id: 's8-fail', edgeIds: ['prod-b1'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.85 },
        { id: 's8-p1', edgeIds: ['prod-b2', 'b2-c1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 's8-p2', edgeIds: ['prod-b3', 'b3-c1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.6 }
      ]
    },

    // STEP 9 — SOLUTION: ISR + acks=all
    {
      step: 9,
      shortLabel: 'ISR + acks=all',
      badge: 'SOLUTION',
      title: 'RF=3, min.insync.replicas=2, and acks=all survive crashes with RPO=0',
      summary: [
        'With replication.factor = 3, Broker 1 leads P0 while Brokers 2 and 3 keep caught-up In-Sync Replicas (ISR).',
        'With acks=all and min.insync.replicas=2, the leader waits for at least one ISR follower to write the batch before ACKing — surviving any single broker crash with zero lost commits.'
      ],
      callout: {
        kind: 'insight',
        label: 'Golden durability config',
        text: 'Pair RF=3, min.insync.replicas=2, acks=all, and enable.idempotence=true (+ unclean.leader.election.enable=false) for RPO=0.'
      },
      changes: [
        { op: '+', text: 'Enabled replication.factor = 3 with ISR followers on B2 & B3' },
        { op: '+', text: 'Set producer acks=all + topic min.insync.replicas=2' },
        { op: '~', text: 'Crash recovery: data loss → RPO = 0' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'throughput', label: 'REPL. FACTOR', value: 'RF = 3', tone: 'good' },
        { id: 'parallelism', label: 'MIN ISR', value: '2 replicas', tone: 'good' },
        { id: 'durability', label: 'DURABILITY / RPO', value: 'RPO = 0 ✓', tone: 'good' },
        { id: 'state', label: 'PRODUCER ACKS', value: 'acks = all', tone: 'good' }
      ],
      nodes: [
        {
          id: 'producer',
          kind: 'client',
          label: 'Order\nProducer',
          pos: POS.producer,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'acks = all', tone: 'ok' },
          bottomPill: 'idempotent ✓'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nLeader P0',
          pos: POS.b3Top,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Leader P0', tone: 'ok' },
          bottomPill: 'waits ISR ACK'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nISR P0',
          pos: POS.b3Mid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'ISR OK', tone: 'ok' },
          bottomPill: 'in-sync copy'
        },
        {
          id: 'b3',
          kind: 'queue',
          label: 'Broker 3\nISR P0',
          pos: POS.b3Bot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'ISR OK', tone: 'ok' },
          bottomPill: 'in-sync copy'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Billing\nGroup',
          pos: POS.c1Single,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'committed only', tone: 'ok' },
          bottomPill: 'RPO = 0'
        }
      ],
      edges: [
        { id: 'prod-b1', from: 'producer', to: 'b1', bidirectional: true, label: 'acks=all' },
        { id: 'b1-b2', from: 'b1', to: 'b2', bidirectional: true },
        { id: 'b1-b3', from: 'b1', to: 'b3', via: [POS.isrBendLeft], bidirectional: true },
        { id: 'b1-c1', from: 'b1', to: 'c1', label: 'high watermark' }
      ],
      flows: [
        { id: 's9-write', edgeIds: ['prod-b1'], kind: 'request', ratePerSec: 0.9 },
        { id: 's9-isr1', edgeIds: ['b1-b2'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.25 },
        { id: 's9-isr2', edgeIds: ['b1-b3'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.5 },
        { id: 's9-read', edgeIds: ['b1-c1'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.7 }
      ]
    },

    // STEP 10 — TECHNIQUE: Offset commit
    {
      step: 10,
      shortLabel: 'Offset commit',
      badge: 'TECHNIQUE',
      title: 'Commit offsets manually ONLY after processing finishes',
      summary: [
        'With enable.auto.commit = true, the client auto-commits offsets every 5 s — if a pod crashes right after auto-commit but before saving to Postgres, those events vanish silently.',
        'Disabling auto-commit and committing to __consumer_offsets only AFTER the DB commit guarantees at-least-once processing (safe when paired with an idempotent consumer).'
      ],
      callout: {
        kind: 'tip',
        label: 'At-least-once + idempotency',
        text: 'If a pod crashes between the DB commit and the offset commit, Kafka redelivers offset 420 — an idempotency key deduplicates it safely.'
      },
      changes: [
        { op: '-', text: 'Disabled enable.auto.commit (no timer-based message loss)' },
        { op: '+', text: 'Manual commit to __consumer_offsets after DB transaction' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'throughput', label: 'AUTO COMMIT', value: 'false', tone: 'good' },
        { id: 'parallelism', label: 'ACK MODE', value: 'MANUAL_IMM.', tone: 'good' },
        { id: 'durability', label: 'SILENT LOSS', value: 'Prevented ✓', tone: 'good' },
        { id: 'state', label: 'SEMANTICS', value: 'At-least-once', tone: 'good' }
      ],
      nodes: [
        {
          id: 'broker',
          kind: 'queue',
          label: 'Broker 1\nP0 Log',
          pos: POS.s10Broker,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'offset 420', tone: 'neutral' },
          bottomPill: 'orders P0'
        },
        {
          id: 'c1',
          kind: 'server',
          label: 'Billing\nPod C1',
          pos: POS.s10Consumer,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'manual ack', tone: 'ok' },
          bottomPill: 'auto.commit=false'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Orders\nDB',
          pos: POS.s10Db,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1. DB commit ✓', tone: 'ok' },
          bottomPill: 'idempotent'
        },
        {
          id: 'offsets',
          kind: 'database',
          label: 'Offsets\nTopic',
          pos: POS.s10Offsets,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '2. commit 421', tone: 'ok' },
          bottomPill: '__consumer_offsets'
        }
      ],
      edges: [
        { id: 'b-c1', from: 'broker', to: 'c1', label: 'poll #420' },
        { id: 'c1-db', from: 'c1', to: 'db', bidirectional: true, label: '1. persist' },
        { id: 'c1-off', from: 'c1', to: 'offsets', label: '2. commit 421' }
      ],
      flows: [
        { id: 's10-poll', edgeIds: ['b-c1'], kind: 'event', ratePerSec: 0.85 },
        { id: 's10-db', edgeIds: ['c1-db'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 's10-ack', edgeIds: ['c1-off'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.65 }
      ]
    },

    // STEP 11 — INSIGHT: KRaft metadata
    {
      step: 11,
      shortLabel: 'KRaft metadata',
      badge: 'INSIGHT',
      title: 'KRaft replaces ZooKeeper with native Raft metadata consensus',
      summary: [
        'Legacy Kafka relied on an external ZooKeeper ensemble for controller election and metadata, adding operational overhead and slow failovers at high partition counts.',
        'Modern Kafka runs KRaft: an internal Raft quorum of controllers replicates cluster state into a __cluster_metadata log, enabling sub-second failover and millions of partitions.'
      ],
      callout: {
        kind: 'insight',
        label: 'Simpler, faster cluster',
        text: 'Kafka 4.0+ is KRaft-only — one distributed system to monitor, instant controller warm standby, and no ZooKeeper metadata drift.'
      },
      changes: [
        { op: '-', text: 'Removed external ZooKeeper dependency' },
        { op: '+', text: 'KRaft Raft quorum manages __cluster_metadata natively' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'throughput', label: 'CONSENSUS', value: 'KRaft (Raft)', tone: 'good' },
        { id: 'parallelism', label: 'ZOOKEEPER', value: 'Removed ✓', tone: 'good' },
        { id: 'durability', label: 'FAILOVER', value: 'Sub-second', tone: 'good' },
        { id: 'state', label: 'SCALE LIMIT', value: 'Millions P', tone: 'good' }
      ],
      nodes: [
        {
          id: 'ctrl1',
          kind: 'orchestrator',
          label: 'KRaft\nCtrl 1',
          pos: POS.s11Ctrl1,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Raft Leader', tone: 'ok' },
          bottomPill: 'active ctrl'
        },
        {
          id: 'ctrl2',
          kind: 'orchestrator',
          label: 'KRaft\nCtrl 2',
          pos: POS.s11Ctrl2,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Raft Voter', tone: 'ok' },
          bottomPill: 'warm standby'
        },
        {
          id: 'meta',
          kind: 'database',
          label: 'Metadata\nLog',
          pos: POS.s11Meta,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'Raft quorum', tone: 'ok' },
          bottomPill: '__cluster_metadata'
        },
        {
          id: 'b1',
          kind: 'queue',
          label: 'Broker 1\nP0..Pn',
          pos: POS.s11B1,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'fast failover', tone: 'ok' },
          bottomPill: 'pulls metadata'
        },
        {
          id: 'b2',
          kind: 'queue',
          label: 'Broker 2\nP0..Pn',
          pos: POS.s11B2,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'millions P', tone: 'ok' },
          bottomPill: 'pulls metadata'
        },
        {
          id: 'kraft-card',
          kind: 'callout-card',
          label: 'KRaft vs ZooKeeper',
          pos: POS.s11Card,
          cardLines: [
            { text: 'No external ZooKeeper cluster' },
            { text: 'Single Raft metadata log' },
            { text: 'Sub-second controller failover', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c1-c2', from: 'ctrl1', to: 'ctrl2', bidirectional: true, label: 'Raft' },
        { id: 'c1-meta', from: 'ctrl1', to: 'meta', label: 'append' },
        { id: 'meta-b1', from: 'meta', to: 'b1', label: 'sync' },
        { id: 'meta-b2', from: 'meta', to: 'b2' }
      ],
      flows: [
        { id: 's11-raft', edgeIds: ['c1-c2'], kind: 'health', ratePerSec: 0.75 },
        { id: 's11-meta', edgeIds: ['c1-meta', 'meta-b1'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.25 },
        { id: 's11-b2', edgeIds: ['c1-meta', 'meta-b2'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.6 }
      ]
    },

    // STEP 12 — PLAYGROUND: Interactive Kafka Partition & Durability Lab
    {
      step: 12,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Sandbox: test partitions, consumer parallelism, and ISR crashes',
      summary: [
        'Push Consumers above Partitions to watch extra pods go idle immediately, or lower Consumers to see one pod absorb multiple partitions.',
        'Toggle Broker 1 Crash while switching acks (0, 1, all) and min.insync.replicas (1 vs 2) to verify why acks=all + minISR=2 delivers RPO=0.'
      ],
      callout: {
        kind: 'insight',
        label: 'Production checklist',
        text: 'Hash by high-cardinality key · size partitions for peak pods · CooperativeStickyAssignor · RF=3 + minISR=2 + acks=all · manual commit after DB write.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      ...computeKafkaSandbox({} as LessonStepSpec, {
        partitions: 3,
        consumers: 3,
        acks: 'all',
        minIsr: '2',
        brokerDown: false
      })
    }
  ]
};
