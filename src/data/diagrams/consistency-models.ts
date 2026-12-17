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

// Isometric coordinates projected via isoToScreen into viewBox="-415 -220 830 440"
// (x = (gx - gy) * 44, y = (gx + gy) * 23).
// Every simultaneous pair is spaced >= 2.2 grid units apart to avoid badge/pill collisions.
const POS = {
  alice: { gx: -4.4, gy: 1.4 }, // (-255, -69)
  bob: { gx: -1.4, gy: 4.4 }, // (-255, +69)
  clientMid: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  center: { gx: -0.2, gy: 0.2 }, // (-18, 0)
  sandboxCoord: { gx: -0.6, gy: 0.6 }, // (-53, 0)

  // 2-node right column
  rightTop2: { gx: 1.2, gy: -4.4 }, // (+246, -74)
  rightBot2: { gx: 4.4, gy: -1.2 }, // (+246, +74)

  // 3-node right arc
  rightTop3: { gx: 0.0, gy: -5.0 }, // (+220, -115)
  rightMid3: { gx: 2.8, gy: -2.8 }, // (+246, 0)
  rightBot3: { gx: 5.0, gy: 0.0 }, // (+220, +115)

  // Causal 3-client layout (Steps 5 & 6)
  causalAlice: { gx: -4.8, gy: 0.8 }, // (-246, -92)
  causalBob: { gx: -1.6, gy: 4.0 }, // (-246, +55)
  causalUs: { gx: -1.4, gy: -1.6 }, // (+9, -69)
  causalEu: { gx: 1.6, gy: 1.4 }, // (+9, +69)
  causalCarol: { gx: 3.8, gy: -1.8 }, // (+246, +46)
  causalCard: { gx: -0.2, gy: -5.2 }, // (+220, -124)

  // Callout card positions
  calloutTop: { gx: -2.7, gy: -3.2 }, // (+22, -136)
  calloutTopLeft: { gx: -3.2, gy: -2.6 } // (-26, -133)
};

// Sandbox replica layouts for N = 3, 4, 5 — all spaced >= 3.1 grid units apart
const SANDBOX_REPLICA_POS: Record<number, IsoCoord[]> = {
  3: [
    { gx: 0.0, gy: -4.8 }, // (+211, -110)
    { gx: 2.6, gy: -2.6 }, // (+229, 0)
    { gx: 4.8, gy: 0.0 } // (+211, +110)
  ],
  4: [
    { gx: -1.0, gy: -4.4 }, // (+150, -124)
    { gx: 2.2, gy: -4.8 }, // (+308, -60)
    { gx: 4.8, gy: -2.2 }, // (+308, +60)
    { gx: 4.4, gy: 1.0 } // (+150, +124)
  ],
  5: [
    { gx: -1.0, gy: -4.4 }, // (+150, -124)
    { gx: 2.2, gy: -4.8 }, // (+308, -60)
    { gx: 1.6, gy: -1.6 }, // (+141, 0)
    { gx: 4.8, gy: -2.2 }, // (+308, +60)
    { gx: 4.4, gy: 1.0 } // (+150, +124)
  ]
};

function computeQuorumSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const n = Math.max(3, Math.min(5, Math.round(Number(state.nReplicas ?? 3))));
  const w = Math.max(1, Math.min(n, Math.round(Number(state.writeQuorum ?? 2))));
  const r = Math.max(1, Math.min(n, Math.round(Number(state.readQuorum ?? 2))));
  const readRepair = Boolean(state.readRepair ?? true);
  const nodeDown = Boolean(state.nodeDown ?? false);

  const aliveCount = nodeDown ? n - 1 : n;
  const writeAvailable = aliveCount >= w;
  const readAvailable = aliveCount >= r;
  const hasOverlap = w + r > n;

  // Assign write set to first W alive nodes and read set to last R alive nodes (worst-case overlap test)
  const writeSet = new Set<number>();
  if (writeAvailable) {
    for (let i = 0; i < w; i++) writeSet.add(i);
  }

  const readSet = new Set<number>();
  if (readAvailable) {
    for (let i = aliveCount - r; i < aliveCount; i++) readSet.add(i);
  }

  let actualOverlap = false;
  for (const idx of readSet) {
    if (writeSet.has(idx)) {
      actualOverlap = true;
      break;
    }
  }

  const readSeesFresh = writeAvailable && readAvailable && actualOverlap;

  const writeMs = 6 + (w - 1) * 8 + (nodeDown ? 5 : 0);
  const readMs =
    6 + (r - 1) * 7 + (nodeDown ? 4 : 0) + (readRepair && readSeesFresh && w < aliveCount ? 3 : 0);

  const replicaCoords = SANDBOX_REPLICA_POS[n] ?? SANDBOX_REPLICA_POS[3];

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'writer',
      kind: 'client',
      label: `Writer\nW = ${w}`,
      pos: POS.alice,
      tone: writeAvailable ? 'green' : 'rose',
      status: writeAvailable ? 'healthy' : 'overloaded',
      badge: writeAvailable
        ? { text: 'writes v2 ✓', tone: 'ok' }
        : { text: '503 No Quorum', tone: 'danger' },
      bottomPill: writeAvailable ? `${w}/${n} ACKs` : `need ${w}`
    },
    {
      id: 'reader',
      kind: 'client',
      label: `Reader\nR = ${r}`,
      pos: POS.bob,
      tone: !readAvailable ? 'rose' : readSeesFresh ? 'blue' : 'amber',
      status: !readAvailable ? 'overloaded' : readSeesFresh ? 'healthy' : 'warning',
      badge: !readAvailable
        ? { text: '503 No Quorum', tone: 'danger' }
        : readSeesFresh
          ? { text: 'reads v2 ✓', tone: 'ok' }
          : { text: 'stale v1!', tone: 'danger' },
      bottomPill: readAvailable ? (readRepair ? 'repair ON' : 'repair OFF') : `need ${r}`
    },
    {
      id: 'coord',
      kind: 'gateway',
      label: 'Quorum\nCoord',
      pos: POS.sandboxCoord,
      tone: !writeAvailable || !readAvailable ? 'rose' : hasOverlap ? 'teal' : 'amber',
      status: !writeAvailable || !readAvailable ? 'warning' : hasOverlap ? 'healthy' : 'warning',
      badge:
        !writeAvailable || !readAvailable
          ? { text: 'quorum lost!', tone: 'danger' }
          : hasOverlap
            ? { text: 'overlap ✓', tone: 'ok' }
            : { text: 'no overlap!', tone: 'warn' },
      bottomPill: `${aliveCount}/${n} alive`
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    {
      id: 'w-coord',
      from: 'writer',
      to: 'coord',
      style: writeAvailable ? 'solid' : 'severed'
    },
    {
      id: 'r-coord',
      from: 'reader',
      to: 'coord',
      style: readAvailable ? 'solid' : 'severed',
      bidirectional: readAvailable
    }
  ];

  const flows: PacketFlowSpec[] = [];

  if (writeAvailable) {
    flows.push({ id: 'sb-w-in', edgeIds: ['w-coord'], kind: 'request', ratePerSec: 0.85 });
  } else {
    flows.push({
      id: 'sb-w-fail',
      edgeIds: ['w-coord'],
      kind: 'fail',
      ratePerSec: 0.75,
      failAtProgress: 0.75
    });
  }

  if (readAvailable) {
    flows.push({
      id: 'sb-r-in',
      edgeIds: ['r-coord'],
      kind: readSeesFresh ? 'response' : 'fail',
      ratePerSec: 0.85,
      phaseOffset: 0.4,
      failAtProgress: readSeesFresh ? undefined : 0.88
    });
  } else {
    flows.push({
      id: 'sb-r-fail',
      edgeIds: ['r-coord'],
      kind: 'fail',
      ratePerSec: 0.75,
      phaseOffset: 0.4,
      failAtProgress: 0.75
    });
  }

  for (let i = 0; i < n; i++) {
    const id = `node-${i + 1}`;
    const isDown = nodeDown && i === n - 1;
    const inWrite = writeSet.has(i);
    const inRead = readSet.has(i);
    const isRepaired = !isDown && !inWrite && inRead && readSeesFresh && readRepair;

    let badge: DiagramNodeSpec['badge'];
    let tone: DiagramNodeSpec['tone'];
    let status: DiagramNodeSpec['status'];

    if (isDown) {
      badge = { text: 'Offline', tone: 'danger' };
      tone = 'rose';
      status = 'down';
    } else if (inWrite) {
      badge = { text: 'ACK v2', tone: 'ok' };
      tone = inRead ? 'violet' : 'green';
      status = 'healthy';
    } else if (isRepaired) {
      badge = { text: 'Read-repaired', tone: 'ok' };
      tone = 'teal';
      status = 'healthy';
    } else {
      badge = { text: 'Stale v1', tone: inRead ? 'danger' : 'warn' };
      tone = 'amber';
      status = 'warning';
    }

    nodes.push({
      id,
      kind: 'database',
      label: `Node ${i + 1}`,
      pos: replicaCoords[i],
      tone,
      status,
      badge
    });

    const edgeId = `c-n${i + 1}`;
    edges.push({
      id: edgeId,
      from: 'coord',
      to: id,
      style: isDown ? 'severed' : inWrite || inRead ? 'solid' : 'dashed',
      bidirectional: !isDown && inRead
    });

    if (isDown) {
      flows.push({
        id: `sb-f-${i}`,
        edgeIds: [edgeId],
        kind: 'fail',
        ratePerSec: 0.45,
        phaseOffset: (i * 0.2) % 1,
        failAtProgress: 0.6
      });
    } else if (inWrite) {
      flows.push({
        id: `sb-fw-${i}`,
        edgeIds: [edgeId],
        kind: 'request',
        ratePerSec: 0.75,
        phaseOffset: (i * 0.17) % 1
      });
    } else if (isRepaired) {
      flows.push({
        id: `sb-frr-${i}`,
        edgeIds: [edgeId],
        kind: 'compensate',
        ratePerSec: 0.7,
        phaseOffset: (i * 0.23) % 1
      });
    } else if (inRead) {
      flows.push({
        id: `sb-fr-${i}`,
        edgeIds: [edgeId],
        kind: readSeesFresh ? 'response' : 'fail',
        ratePerSec: 0.7,
        phaseOffset: (i * 0.21) % 1,
        failAtProgress: readSeesFresh ? undefined : 0.88
      });
    }
  }

  const faultTol = Math.min(n - w, n - r);
  const availValue =
    !writeAvailable && !readAvailable
      ? 'W & R Blocked!'
      : !writeAvailable
        ? 'Write Blocked!'
        : !readAvailable
          ? 'Read Blocked!'
          : nodeDown
            ? '1 Down OK ✓'
            : `Tol. ${faultTol} down`;

  const availTone: MetricCardSpec['tone'] =
    !writeAvailable || !readAvailable ? 'bad' : nodeDown || faultTol >= 1 ? 'good' : 'warn';

  const staleValue =
    !writeAvailable || !readAvailable
      ? 'Op Rejected'
      : hasOverlap && readRepair
        ? 'Low (Repaired)'
        : hasOverlap && !readRepair
          ? 'Med (No RR)'
          : 'High (Stale!)';

  const staleTone: MetricCardSpec['tone'] =
    !writeAvailable || !readAvailable
      ? 'bad'
      : hasOverlap && readRepair
        ? 'good'
        : hasOverlap
          ? 'warn'
          : 'bad';

  const latencyValue =
    !writeAvailable && !readAvailable
      ? 'Blocked'
      : !writeAvailable
        ? `ERR / ${readMs} ms`
        : !readAvailable
          ? `${writeMs} ms / ERR`
          : `${writeMs} / ${readMs} ms`;

  const latencyTone: MetricCardSpec['tone'] =
    !writeAvailable || !readAvailable
      ? 'bad'
      : writeMs + readMs <= 34
        ? 'good'
        : writeMs + readMs <= 54
          ? 'warn'
          : 'bad';

  const metrics: MetricCardSpec[] = [
    {
      id: 'quorum',
      label: 'QUORUM RULE',
      value: hasOverlap ? `W+R=${w + r} > ${n} ✓` : `W+R=${w + r} ≤ ${n}`,
      tone: hasOverlap ? 'good' : 'bad'
    },
    {
      id: 'availability',
      label: 'AVAILABILITY',
      value: availValue,
      tone: availTone
    },
    {
      id: 'staleness',
      label: 'STALE RISK',
      value: staleValue,
      tone: staleTone
    },
    {
      id: 'latency',
      label: 'W / R LATENCY',
      value: latencyValue,
      tone: latencyTone
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const CONSISTENCY_MODELS_DIAGRAM: LessonDiagramSpec = {
  slug: 'consistency-models',
  legend: ['request', 'response', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Tune N, W, and R, toggle Read Repair, and knock down a replica to observe quorum overlap, fault tolerance, and staleness.',
    initialState: {
      nReplicas: 3,
      writeQuorum: 2,
      readQuorum: 2,
      readRepair: true,
      nodeDown: false
    },
    controls: [
      {
        id: 'nReplicas',
        kind: 'stepper',
        label: 'Replicas (N)',
        min: 3,
        max: 5,
        defaultValue: 3
      },
      {
        id: 'writeQuorum',
        kind: 'stepper',
        label: 'Write Quorum (W)',
        min: 1,
        max: 5,
        defaultValue: 2
      },
      {
        id: 'readQuorum',
        kind: 'stepper',
        label: 'Read Quorum (R)',
        min: 1,
        max: 5,
        defaultValue: 2
      },
      {
        id: 'readRepair',
        kind: 'toggle',
        label: 'Read Repair',
        defaultValue: true
      },
      {
        id: 'nodeDown',
        kind: 'toggle',
        label: 'Knock Down 1 Node',
        defaultValue: false
      }
    ],
    computeScene: computeQuorumSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Eventual lag
    {
      step: 1,
      shortLabel: 'Eventual lag',
      badge: 'PROBLEM',
      title: 'Eventual consistency leaves a real window of stale reads',
      summary: [
        'Alice updates a feature flag from v1 to v2 on Replica 1 and receives an instant 200 OK.',
        '80 ms later, Bob reads Replica 3 and still sees v1 — replicas eventually converge, but staleness windows break assumptions.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Eventual consistency only promises convergence if writes stop — it gives zero bound on how long a reader may see stale state.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'model', label: 'MODEL', value: 'Eventual', tone: 'warn' },
        { id: 'staleness', label: 'STALE WINDOW', value: '120 ms', tone: 'bad' },
        { id: 'latency', label: 'P95 LATENCY', value: '8 ms', tone: 'good' },
        { id: 'availability', label: 'AVAILABILITY', value: '99.99%', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nWriter',
          pos: POS.alice,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'writes v2', tone: 'ok' },
          bottomPill: 't = 0 ms'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nReader',
          pos: POS.bob,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'reads v1!', tone: 'danger' },
          bottomPill: 't = 80 ms'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'Replica 1',
          pos: POS.rightTop3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'flag = v2', tone: 'ok' },
          bottomPill: 'async gossip'
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'Replica 2',
          pos: POS.rightMid3,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'flag = v2', tone: 'ok' },
          bottomPill: 'synced 40 ms'
        },
        {
          id: 'r3',
          kind: 'database',
          label: 'Replica 3',
          pos: POS.rightBot3,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'stale: v1!', tone: 'danger' },
          bottomPill: 'lag: 120 ms'
        }
      ],
      edges: [
        { id: 'alice-r1', from: 'alice', to: 'r1', label: 'SET v2' },
        { id: 'r1-r2', from: 'r1', to: 'r2', style: 'dashed' },
        { id: 'r1-r3', from: 'r1', to: 'r3', style: 'dashed' },
        { id: 'bob-r3', from: 'bob', to: 'r3', bidirectional: true, label: 'GET → v1' }
      ],
      flows: [
        { id: 's1-w', edgeIds: ['alice-r1'], kind: 'request', ratePerSec: 0.8 },
        { id: 's1-g1', edgeIds: ['r1-r2'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.2 },
        { id: 's1-g2', edgeIds: ['r1-r3'], kind: 'event', ratePerSec: 0.35, phaseOffset: 0.5 },
        {
          id: 's1-r',
          edgeIds: ['bob-r3'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.88,
          phaseOffset: 0.35
        }
      ]
    },

    // STEP 2 — INSIGHT: Linearizability
    {
      step: 2,
      shortLabel: 'Linearizability',
      badge: 'INSIGHT',
      title: 'Linearizability gives the illusion of a single copy of data',
      summary: [
        'Linearizability (strong consistency) enforces a real-time recency barrier across every node in the cluster.',
        'Once Alice’s write v2 completes at real-time t1, every read starting at t2 > t1 MUST see v2 or newer — never v1.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Linearizability is a single-object real-time guarantee (used by Raft, etcd, and ZooKeeper), distinct from multi-row ACID serializability.'
      },
      changes: [
        { op: '+', text: 'Raft leader committing writes to a majority quorum' },
        { op: '~', text: 'Stale window: 120 ms → 0 ms (single-copy recency)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'model', label: 'MODEL', value: 'Linearizable', tone: 'good' },
        { id: 'staleness', label: 'STALE WINDOW', value: '0 ms', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '38 ms', tone: 'warn' },
        { id: 'availability', label: 'AVAILABILITY', value: 'Quorum req.', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nWriter',
          pos: POS.alice,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'ACK v2 @ t1', tone: 'ok' },
          bottomPill: 'linearized'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nReader',
          pos: POS.bob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'reads v2 ✓', tone: 'ok' },
          bottomPill: 't2 > t1'
        },
        {
          id: 'leader',
          kind: 'orchestrator',
          label: 'Raft\nLeader',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'quorum commit', tone: 'ok' },
          bottomPill: 'single-copy view'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'Replica 1',
          pos: POS.rightTop2,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'v2 committed', tone: 'ok' }
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'Replica 2',
          pos: POS.rightBot2,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'v2 committed', tone: 'ok' }
        },
        {
          id: 'lin-card',
          kind: 'callout-card',
          label: 'Linearization Rule',
          pos: POS.calloutTop,
          cardLines: [
            { text: 't1: Alice writes v2 → ACK' },
            { text: 't2 > t1: Bob reads v2 ✓', highlight: true },
            { text: 'State never reverts to v1' }
          ]
        }
      ],
      edges: [
        { id: 'alice-l', from: 'alice', to: 'leader', label: 'write v2' },
        { id: 'bob-l', from: 'bob', to: 'leader', bidirectional: true, label: 'read v2' },
        { id: 'l-r1', from: 'leader', to: 'r1' },
        { id: 'l-r2', from: 'leader', to: 'r2' }
      ],
      flows: [
        { id: 's2-w', edgeIds: ['alice-l', 'l-r1'], kind: 'request', ratePerSec: 0.8 },
        { id: 's2-w2', edgeIds: ['alice-l', 'l-r2'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.25 },
        { id: 's2-r', edgeIds: ['bob-l'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    },

    // STEP 3 — TRADE-OFF: Linearizable cost
    {
      step: 3,
      shortLabel: 'Lineariz. cost',
      badge: 'TRADE-OFF',
      title: 'Linearizable reads pay quorum RTT and block on partition',
      summary: [
        'To prevent a deposed leader from serving stale data, even reads must run a ReadIndex quorum check or lease validation, raising p95 latency.',
        'When a network partition splits off a minority replica, that side must reject reads and writes (503) rather than risk breaking recency.'
      ],
      callout: {
        kind: 'warn',
        label: 'PACELC in action',
        text: 'You pay linearizability’s latency tax on every normal request (quorum RTT) — and you pay with unavailability whenever a partition isolates a node.'
      },
      changes: [
        { op: '+', text: 'ReadIndex / leader lease round-trip on reads' },
        { op: '-', text: 'Partitioned EU follower must reject requests (503)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'model', label: 'MODEL', value: 'Linearizable', tone: 'warn' },
        { id: 'staleness', label: 'STALE WINDOW', value: '0 ms', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '75 ms', tone: 'bad' },
        { id: 'availability', label: 'MINORITY SIDE', value: 'Unavailable', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'US\nClient',
          pos: POS.alice,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'ReadIndex RTT', tone: 'warn' },
          bottomPill: 'p95: 75 ms'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'EU\nClient',
          pos: POS.bob,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '503 Blocked', tone: 'danger' },
          bottomPill: 'no quorum'
        },
        {
          id: 'leader',
          kind: 'orchestrator',
          label: 'Primary\nLeader',
          pos: POS.center,
          tone: 'teal',
          status: 'warning',
          badge: { text: 'lease check', tone: 'warn' },
          bottomPill: 'quorum 2 / 3'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'US-East\nNode',
          pos: POS.rightTop2,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'ACK quorum', tone: 'ok' }
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'EU-West\nNode',
          pos: POS.rightBot2,
          tone: 'rose',
          status: 'down',
          badge: { text: 'partitioned', tone: 'danger' },
          bottomPill: 'cannot serve'
        }
      ],
      edges: [
        { id: 'alice-l', from: 'alice', to: 'leader', bidirectional: true, label: 'ReadIndex' },
        { id: 'l-r1', from: 'leader', to: 'r1', bidirectional: true, label: 'quorum RTT' },
        { id: 'l-r2', from: 'leader', to: 'r2', style: 'severed', label: 'partition' },
        {
          id: 'bob-r2',
          from: 'bob',
          to: 'r2',
          via: [{ gx: 2.2, gy: 3.0 }],
          style: 'severed',
          label: '503'
        }
      ],
      flows: [
        { id: 's3-ok', edgeIds: ['alice-l', 'l-r1'], kind: 'request', ratePerSec: 0.7 },
        { id: 's3-part', edgeIds: ['l-r2'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.5 },
        {
          id: 's3-eu',
          edgeIds: ['bob-r2'],
          kind: 'fail',
          ratePerSec: 0.8,
          failAtProgress: 0.72,
          phaseOffset: 0.3
        }
      ]
    },

    // STEP 4 — TECHNIQUE: Sequential consistency
    {
      step: 4,
      shortLabel: 'Sequential',
      badge: 'TECHNIQUE',
      title: 'Sequential consistency keeps global order without wall clocks',
      summary: [
        'Sequential consistency guarantees every node observes writes in the exact same global sequence and respects each client’s program order.',
        'Because it drops real-time wall-clock binding, Bob can read a local replica fast (seeing v1 then v2) as long as order never breaks.'
      ],
      callout: {
        kind: 'tip',
        label: 'Linearizable vs Sequential',
        text: 'Sequential = one global order + program order. Linearizable = Sequential + real-time wall-clock recency (ZooKeeper default reads are sequential; sync() makes them linearizable).'
      },
      changes: [
        { op: '+', text: 'Total-order log replicated in sequence (#1 → #2)' },
        { op: '~', text: 'Local replica reads allowed → p95 drops 75 ms → 12 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'model', label: 'MODEL', value: 'Sequential', tone: 'good' },
        { id: 'staleness', label: 'ORDERING', value: 'Global order', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '12 ms', tone: 'good' },
        { id: 'availability', label: 'REAL-TIME', value: 'Relaxed', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nWriter',
          pos: POS.alice,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'W(v1), W(v2)', tone: 'ok' },
          bottomPill: 'program order'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nReader',
          pos: POS.bob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'sees v1 → v2 ✓', tone: 'ok' },
          bottomPill: 'fast local read'
        },
        {
          id: 'log',
          kind: 'queue',
          label: 'Ordered\nLog',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'seq #1 → #2', tone: 'ok' },
          bottomPill: 'global sequence'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'Replica 1',
          pos: POS.rightTop2,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'at seq #2', tone: 'ok' },
          bottomPill: 'flag = v2'
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'Replica 2',
          pos: POS.rightBot2,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'seq #1 → #2', tone: 'ok' },
          bottomPill: 'in-order lag'
        }
      ],
      edges: [
        { id: 'alice-log', from: 'alice', to: 'log', label: 'append #1,#2' },
        { id: 'log-r1', from: 'log', to: 'r1' },
        { id: 'log-r2', from: 'log', to: 'r2' },
        {
          id: 'bob-r2',
          from: 'bob',
          to: 'r2',
          via: [{ gx: 2.2, gy: 3.0 }],
          bidirectional: true,
          label: 'local read'
        }
      ],
      flows: [
        { id: 's4-w1', edgeIds: ['alice-log', 'log-r1'], kind: 'request', ratePerSec: 0.8 },
        { id: 's4-w2', edgeIds: ['alice-log', 'log-r2'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.3 },
        { id: 's4-r', edgeIds: ['bob-r2'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.45 }
      ]
    },

    // STEP 5 — PROBLEM: Causal bug
    {
      step: 5,
      shortLabel: 'Causal bug',
      badge: 'PROBLEM',
      title: 'Eventual consistency can deliver an answer before its question',
      summary: [
        'Alice asks “Should we deploy?” on the US replica; Bob reads it and replies “Yes!” — a causally dependent event.',
        'Under unordered eventual replication, Carol’s EU replica receives Bob’s reply before Alice’s question — showing effect before cause!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Causality bugs show up in real systems as comment replies without parent posts, order-shipped events before order-created, and broken audit trails.'
      },
      changes: [
        { op: '+', text: 'Multi-region writes with causal cause → effect dependency' },
        { op: '~', text: 'EU replica delivers Bob’s reply before Alice’s question' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'model', label: 'MODEL', value: 'Eventual', tone: 'bad' },
        { id: 'staleness', label: 'CAUSALITY', value: 'Violated!', tone: 'bad' },
        { id: 'latency', label: 'P95 LATENCY', value: '10 ms', tone: 'good' },
        { id: 'availability', label: 'COORDINATION', value: 'None', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice',
          pos: POS.causalAlice,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '"Deploy?"', tone: 'ok' },
          bottomPill: 'cause (t1)'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob',
          pos: POS.causalBob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '"Yes!"', tone: 'warn' },
          bottomPill: 'effect (t2)'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'US\nReplica',
          pos: POS.causalUs,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Q then A', tone: 'ok' },
          bottomPill: 'slow link to EU'
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'EU\nReplica',
          pos: POS.causalEu,
          tone: 'rose',
          status: 'warning',
          badge: { text: '"Yes!" first!', tone: 'danger' },
          bottomPill: 'missing question'
        },
        {
          id: 'carol',
          kind: 'client',
          label: 'Carol\nReader',
          pos: POS.causalCarol,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'Effect < Cause!', tone: 'danger' },
          bottomPill: 'sees "Yes!" only'
        },
        {
          id: 'causal-card',
          kind: 'callout-card',
          label: 'Carol’s Feed (Broken)',
          pos: POS.causalCard,
          cardLines: [
            { text: '1. Bob: "Yes!" (arrived early)', highlight: true },
            { text: '2. Alice: "Deploy?" (delayed)' },
            { text: 'Effect shown before cause!' }
          ]
        }
      ],
      edges: [
        { id: 'a-r1', from: 'alice', to: 'r1', label: 'Q' },
        { id: 'b-r2', from: 'bob', to: 'r2', label: 'A (fast)' },
        { id: 'r1-r2', from: 'r1', to: 'r2', style: 'dashed' },
        { id: 'r2-c', from: 'r2', to: 'carol', label: 'A only!' }
      ],
      flows: [
        { id: 's5-q', edgeIds: ['a-r1', 'r1-r2'], kind: 'event', ratePerSec: 0.4 },
        {
          id: 's5-a',
          edgeIds: ['b-r2', 'r2-c'],
          kind: 'fail',
          ratePerSec: 0.9,
          failAtProgress: 0.9,
          phaseOffset: 0.25
        }
      ]
    },

    // STEP 6 — SOLUTION: Causal + Clocks
    {
      step: 6,
      shortLabel: 'Causal + Clocks',
      badge: 'SOLUTION',
      title: 'Vector clocks buffer replies until causal dependencies arrive',
      summary: [
        'Each write attaches a Lamport / Vector Clock stamp: Alice’s question carries [A:1], and Bob’s reply carries [A:1, B:1].',
        'When the EU replica receives [A:1, B:1] before seeing A:1, it buffers Bob’s reply until A:1 arrives — preserving cause → effect without global locks!'
      ],
      callout: {
        kind: 'insight',
        label: 'Strongest AP model',
        text: 'Causal consistency is the strongest consistency model achievable while staying 100% available under network partitions (AP).'
      },
      changes: [
        { op: '+', text: 'Lamport / Vector Clock metadata ([A:1], [A:1, B:1])' },
        { op: '+', text: 'Causal dependency hold-back buffer on EU replica' },
        { op: '~', text: 'Causality: violated → preserved with zero global locks' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'model', label: 'MODEL', value: 'Causal+', tone: 'good' },
        { id: 'staleness', label: 'CAUSALITY', value: 'Preserved ✓', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '14 ms', tone: 'good' },
        { id: 'availability', label: 'PARTITION', value: 'Available (AP)', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice',
          pos: POS.causalAlice,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'msg [A:1]', tone: 'ok' },
          bottomPill: '"Deploy?"'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob',
          pos: POS.causalBob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'msg [A:1,B:1]', tone: 'ok' },
          bottomPill: '"Yes!"'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'US\nReplica',
          pos: POS.causalUs,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'stamps [A:1]', tone: 'ok' },
          bottomPill: 'tracks deps'
        },
        {
          id: 'r2',
          kind: 'orchestrator',
          label: 'EU + Dep\nBuffer',
          pos: POS.causalEu,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'waits for A:1', tone: 'ok' },
          bottomPill: 'delivers Q → A'
        },
        {
          id: 'carol',
          kind: 'client',
          label: 'Carol\nReader',
          pos: POS.causalCarol,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Q then A ✓', tone: 'ok' },
          bottomPill: 'causal order'
        },
        {
          id: 'causal-card',
          kind: 'callout-card',
          label: 'Vector Clock Gate',
          pos: POS.causalCard,
          cardLines: [
            { text: 'Recv [A:1, B:1] → buffer (need A:1)' },
            { text: 'Recv [A:1] → release Q then A ✓', highlight: true },
            { text: 'Zero global leader coordination' }
          ]
        }
      ],
      edges: [
        { id: 'a-r1', from: 'alice', to: 'r1', label: '[A:1]' },
        { id: 'b-r2', from: 'bob', to: 'r2', label: '[A:1,B:1]' },
        { id: 'r1-r2', from: 'r1', to: 'r2' },
        { id: 'r2-c', from: 'r2', to: 'carol', label: 'Q → A ✓' }
      ],
      flows: [
        { id: 's6-q', edgeIds: ['a-r1', 'r1-r2', 'r2-c'], kind: 'request', ratePerSec: 0.75 },
        { id: 's6-a', edgeIds: ['b-r2', 'r2-c'], kind: 'response', ratePerSec: 0.75, phaseOffset: 0.4 }
      ]
    },

    // STEP 7 — TECHNIQUE: Session guarantees
    {
      step: 7,
      shortLabel: 'Session rules',
      badge: 'TECHNIQUE',
      title: 'Session guarantees make eventual stores feel consistent',
      summary: [
        'Most user-facing apps do not need global linearizability — they need Read-Your-Writes, Monotonic Reads, and Monotonic Writes.',
        'Passing a lightweight LSN watermark token in the user session lets the router skip lagging replicas so a user never sees their own edit vanish.'
      ],
      callout: {
        kind: 'tip',
        label: 'Production staple',
        text: 'MongoDB Causal Sessions, DynamoDB session tokens, and Postgres LSN cookie routing all implement these three client-centric guarantees at minimal latency cost.'
      },
      changes: [
        { op: '+', text: 'Session watermark token (LSN 42) carried on requests' },
        { op: '+', text: 'Router skips lagging Replica 2 (LSN 39) for this user' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'model', label: 'MODEL', value: 'Session (RYW)', tone: 'good' },
        { id: 'staleness', label: 'TIME REGRESS', value: 'Blocked ✓', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '11 ms', tone: 'good' },
        { id: 'availability', label: 'OVERHEAD', value: 'Token only', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'User App\nSession',
          pos: POS.clientMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'token: LSN 42', tone: 'ok' },
          bottomPill: 'RYW + Monotonic'
        },
        {
          id: 'router',
          kind: 'gateway',
          label: 'Session\nRouter',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'needs LSN ≥ 42', tone: 'ok' },
          bottomPill: 'watermark check'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'Replica 1',
          pos: POS.rightTop2,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'LSN 42 ✓', tone: 'ok' },
          bottomPill: 'serves session'
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'Replica 2',
          pos: POS.rightBot2,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'LSN 39 (lag)', tone: 'warn' },
          bottomPill: 'skipped'
        },
        {
          id: 'session-card',
          kind: 'callout-card',
          label: '3 Session Guarantees',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'Read-Your-Writes: see own edits' },
            { text: 'Monotonic Reads: never go back' },
            { text: 'Monotonic Writes: keep write order', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'a-rt', from: 'alice', to: 'router', bidirectional: true, label: 'LSN 42' },
        { id: 'rt-r1', from: 'router', to: 'r1', bidirectional: true, label: 'fresh ✓' },
        { id: 'rt-r2', from: 'router', to: 'r2', style: 'dashed', label: 'skip lag' }
      ],
      flows: [
        { id: 's7-ok', edgeIds: ['a-rt', 'rt-r1'], kind: 'request', ratePerSec: 0.9 },
        { id: 's7-res', edgeIds: ['rt-r1', 'a-rt'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.5 }
      ]
    },

    // STEP 8 — SOLUTION: W + R > N Quorums
    {
      step: 8,
      shortLabel: 'W + R > N',
      badge: 'SOLUTION',
      title: 'Tunable quorums (W + R > N) guarantee an overlapping fresh node',
      summary: [
        'In leaderless Dynamo-style stores (Cassandra, DynamoDB), a write waits for W replicas to ACK and a read queries R replicas, returning the highest version.',
        'With N = 3, W = 2, and R = 2, W + R = 4 > 3 forces at least one node into BOTH sets — so the reader sees v2 while tolerating 1 dead node!'
      ],
      callout: {
        kind: 'insight',
        label: 'Pigeonhole principle',
        text: 'Any two subsets of size W and R out of N replicas MUST intersect by at least (W + R − N) nodes — tune W and R per endpoint to trade read vs write speed.'
      },
      changes: [
        { op: '+', text: 'Leaderless quorum coordinator (N = 3, W = 2, R = 2)' },
        { op: '+', text: 'Pigeonhole overlap on Node 2 guarantees v2 is seen' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'model', label: 'QUORUM', value: 'N=3 W=2 R=2', tone: 'good' },
        { id: 'staleness', label: 'OVERLAP', value: 'W+R=4 > 3 ✓', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '22 ms', tone: 'good' },
        { id: 'availability', label: 'FAULT TOL.', value: '1 node down', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Writer\nW = 2',
          pos: POS.alice,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'writes v2', tone: 'ok' },
          bottomPill: '2 / 3 ACKs'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Reader\nR = 2',
          pos: POS.bob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'picks v2 ✓', tone: 'ok' },
          bottomPill: 'max(v2, v1)'
        },
        {
          id: 'coord',
          kind: 'gateway',
          label: 'Quorum\nCoord',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'W+R=4 > N=3', tone: 'ok' },
          bottomPill: '1+ overlap'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'Node 1',
          pos: POS.rightTop3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'ACK v2 (W)', tone: 'ok' }
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'Node 2',
          pos: POS.rightMid3,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'v2 (W ∩ R) ✓', tone: 'ok' },
          bottomPill: 'overlap node'
        },
        {
          id: 'r3',
          kind: 'database',
          label: 'Node 3',
          pos: POS.rightBot3,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'v1 (R stale)', tone: 'warn' }
        }
      ],
      edges: [
        { id: 'a-c', from: 'alice', to: 'coord', label: 'W=2' },
        { id: 'b-c', from: 'bob', to: 'coord', bidirectional: true, label: 'R=2' },
        { id: 'c-r1', from: 'coord', to: 'r1' },
        { id: 'c-r2', from: 'coord', to: 'r2', bidirectional: true },
        { id: 'c-r3', from: 'coord', to: 'r3', bidirectional: true }
      ],
      flows: [
        { id: 's8-w1', edgeIds: ['a-c', 'c-r1'], kind: 'request', ratePerSec: 0.8 },
        { id: 's8-w2', edgeIds: ['a-c', 'c-r2'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.2 },
        { id: 's8-r2', edgeIds: ['b-c', 'c-r2'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.45 },
        { id: 's8-r3', edgeIds: ['b-c', 'c-r3'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.6 }
      ]
    },

    // STEP 9 — PROBLEM: Sloppy quorum & non-linearizable edge cases
    {
      step: 9,
      shortLabel: 'Sloppy / stale',
      badge: 'PROBLEM',
      title: 'W + R > N alone does not guarantee strict linearizability',
      summary: [
        'A favorite senior interview trap: sloppy quorums (writing to a fallback node during a partition), clock-skewed concurrent writes, or partial writes can still violate linearizability.',
        'Without synchronous read repair, Client A can read v2 from Node 2 while Client B reads v1 from Node 3 moments later!'
      ],
      callout: {
        kind: 'warn',
        label: 'Interview trap',
        text: 'Even with W + R > N, a read must repair stale replicas BEFORE returning (read repair) and use versioned conflict resolution — or switch to Raft/Paxos consensus for true linearizability.'
      },
      changes: [
        { op: '-', text: 'Node 1 unreachable → sloppy write diverted to fallback' },
        { op: '-', text: 'Read repair disabled → Client B regresses to stale v1!' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'model', label: 'QUORUM', value: 'Sloppy W+R>N', tone: 'warn' },
        { id: 'staleness', label: 'LINEARIZABLE', value: 'No (stale v1!)', tone: 'bad' },
        { id: 'latency', label: 'READ REPAIR', value: 'Disabled', tone: 'bad' },
        { id: 'availability', label: 'FIX', value: 'Repair + Ver.', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Client A\nReader 1',
          pos: POS.alice,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'reads v2', tone: 'ok' },
          bottomPill: 't1: hits Node 2'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Client B\nReader 2',
          pos: POS.bob,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'reads v1!', tone: 'danger' },
          bottomPill: 't2 > t1 regress!'
        },
        {
          id: 'coord',
          kind: 'gateway',
          label: 'Sloppy\nCoord',
          pos: POS.center,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no read repair!', tone: 'danger' },
          bottomPill: 'hinted handoff'
        },
        {
          id: 'r1',
          kind: 'database',
          label: 'Node 1',
          pos: POS.rightTop3,
          tone: 'rose',
          status: 'down',
          badge: { text: 'unreachable', tone: 'danger' },
          bottomPill: 'sloppy bypass'
        },
        {
          id: 'r2',
          kind: 'database',
          label: 'Node 2',
          pos: POS.rightMid3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'v2 (partial)', tone: 'warn' }
        },
        {
          id: 'r3',
          kind: 'database',
          label: 'Node 3',
          pos: POS.rightBot3,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'stale v1!', tone: 'danger' },
          bottomPill: 'never repaired'
        },
        {
          id: 'trap-card',
          kind: 'callout-card',
          label: 'Why W + R > N Leaks',
          pos: POS.calloutTopLeft,
          cardLines: [
            { text: 'Sloppy quorum writes off-ring' },
            { text: 'Clock skew drops LWW writes' },
            { text: 'No read repair → A:v2, B:v1!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'a-c', from: 'alice', to: 'coord', bidirectional: true, label: 'sees v2' },
        { id: 'b-c', from: 'bob', to: 'coord', bidirectional: true, label: 'sees v1!' },
        { id: 'c-r1', from: 'coord', to: 'r1', style: 'severed' },
        { id: 'c-r2', from: 'coord', to: 'r2', bidirectional: true },
        { id: 'c-r3', from: 'coord', to: 'r3', bidirectional: true }
      ],
      flows: [
        { id: 's9-dead', edgeIds: ['c-r1'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.55 },
        { id: 's9-a', edgeIds: ['a-c', 'c-r2'], kind: 'response', ratePerSec: 0.75 },
        {
          id: 's9-b',
          edgeIds: ['b-c', 'c-r3'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.9,
          phaseOffset: 0.4
        }
      ]
    },

    // STEP 10 — PLAYGROUND: Interactive Quorum (N, W, R) & Consistency Lab
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: Quorum (N, W, R) & consistency lab',
      summary: [
        'Adjust replica count N (3–5), write quorum W, and read quorum R to test W + R > N overlap, latency, and stale-read exposure.',
        'Toggle Read Repair and knock down a replica to see how N − W fault tolerance behaves — try W = 3, R = 1, N = 3 with 1 node down!'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Use Linearizability (Raft/LWT) for unique locks & balances · Causal + Session tokens for feeds & UX · Quorum (W + R > N) + Read Repair for scalable tunable storage.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      ...computeQuorumSandbox({} as LessonStepSpec, {
        nReplicas: 3,
        writeQuorum: 2,
        readQuorum: 2,
        readRepair: true,
        nodeDown: false
      })
    }
  ]
};
