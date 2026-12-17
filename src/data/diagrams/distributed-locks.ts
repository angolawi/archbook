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
// Every simultaneous pair is spaced >= 3.1 grid units apart to avoid badge/pill collisions.
const POS = {
  podA: { gx: -4.2, gy: 0.4 }, // (-202, -87)
  podB: { gx: -0.7, gy: 4.3 }, // (-220, +83)
  lockMid: { gx: -0.1, gy: 0.1 }, // (-9, 0)
  lockTop: { gx: -1.8, gy: -1.6 }, // (-9, -78)
  lockBot: { gx: 1.6, gy: 1.8 }, // (-9, +78)
  storage: { gx: 2.6, gy: -2.6 }, // (+229, 0)
  rightTop: { gx: 0.7, gy: -4.2 }, // (+216, -81)
  rightBot: { gx: 4.3, gy: -0.7 }, // (+220, +83)
  // Step 6 Redlock 5-node pentagon around lockMid (-9, 0)
  red1: { gx: -4.3, gy: 0.3 }, // (-202, -92)
  red2: { gx: -0.3, gy: 4.3 }, // (-202, +92)
  red3: { gx: -2.7, gy: -2.7 }, // (0, -124)
  red4: { gx: 0.3, gy: -4.3 }, // (+202, -92)
  red5: { gx: 4.3, gy: -0.3 }, // (+202, +92)
  // Callout cards (top/bottom clear zones)
  calloutTop: { gx: -2.8, gy: -3.0 }, // (+9, -133)
  calloutBot: { gx: 2.9, gy: 2.9 } // (0, +133)
};

// Clean arch waypoints above/below the center lock node(s)
const VIA_TOP = { gx: -2.2, gy: -2.3 }; // (+4, -104)
const VIA_BOT = { gx: 2.3, gy: 2.2 }; // (+4, +104)
const VIA_HIGH = { gx: -3.5, gy: -3.5 }; // (0, -161)
const VIA_LOW = { gx: 3.5, gy: 3.5 }; // (0, +161)

function makePodA(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'pod-a',
    kind: 'server',
    label: 'Pod A\nBilling',
    pos: POS.podA,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makePodB(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'pod-b',
    kind: 'server',
    label: 'Pod B\nBilling',
    pos: POS.podB,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeStorage(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'storage',
    kind: 'database',
    label: 'Storage\nDB',
    pos: POS.storage,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function computeLocksSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const lockBackend = String(state.lockBackend ?? 'etcd-raft');
  const fencingEnabled = Boolean(state.fencingEnabled ?? true);
  const luaSafeUnlock = Boolean(state.luaSafeUnlock ?? true);
  const fault = String(state.fault ?? 'gc-pause');

  const isEtcd = lockBackend === 'etcd-raft';
  const lockLatency = isEtcd ? '11 ms' : '2 ms';
  const lockLabel = isEtcd ? 'etcd\nRaft' : 'Redis\nAsync';

  let corrupted = false;
  let tokenMetric = fencingEnabled ? '#33 (valid)' : 'Disabled';
  let staleWriteMetric = 'None';
  let staleWriteTone: MetricCardSpec['tone'] = 'good';

  let podA: DiagramNodeSpec;
  let podB: DiagramNodeSpec;
  let lockNode: DiagramNodeSpec;
  let storageNode: DiagramNodeSpec;
  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  if (fault === 'none') {
    corrupted = false;
    tokenMetric = fencingEnabled ? '#33 (active)' : 'Disabled';
    staleWriteMetric = 'None';
    staleWriteTone = 'good';

    podA = makePodA({
      tone: 'green',
      status: 'healthy',
      badge: { text: fencingEnabled ? 'token #33 ✓' : 'lock a9f1 ✓', tone: 'ok' },
      bottomPill: 'active owner'
    });
    podB = makePodB({
      tone: 'blue',
      status: 'idle',
      badge: { text: 'lock busy (wait)', tone: 'neutral' },
      bottomPill: 'skips cycle'
    });
    lockNode = {
      id: 'lock-svc',
      kind: isEtcd ? 'orchestrator' : 'cache',
      label: lockLabel,
      pos: POS.lockMid,
      tone: 'teal',
      status: 'healthy',
      badge: { text: isEtcd ? 'Raft lease ✓' : 'SET NX PX ✓', tone: 'ok' },
      bottomPill: luaSafeUnlock ? 'safe unlock on' : 'blind DEL risk'
    };
    storageNode = makeStorage({
      tone: 'green',
      status: 'healthy',
      badge: { text: fencingEnabled ? 'last_token = 33' : '1x write ✓', tone: 'ok' },
      bottomPill: 'Protected'
    });

    edges.push(
      { id: 'poda-lock', from: 'pod-a', to: 'lock-svc' },
      { id: 'podb-lock', from: 'pod-b', to: 'lock-svc', style: 'dashed' },
      {
        id: 'poda-db',
        from: 'pod-a',
        to: 'storage',
        via: [VIA_TOP],
        label: fencingEnabled ? 'write #33 ✓' : 'write ✓'
      }
    );
    flows.push(
      { id: 'sb-a-lock', edgeIds: ['poda-lock'], kind: 'health', ratePerSec: 0.75 },
      { id: 'sb-a-db', edgeIds: ['poda-db'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.25 }
    );
  } else if (fault === 'gc-pause') {
    // Pod A pauses 15s in GC, lease expires, Pod B gets #34 and writes, Pod A wakes and writes #33
    corrupted = !fencingEnabled;
    tokenMetric = fencingEnabled ? '#33 < #34' : 'Disabled';
    staleWriteMetric = fencingEnabled ? 'Rejected ✓' : 'Overwritten!';
    staleWriteTone = fencingEnabled ? 'good' : 'bad';

    podA = makePodA({
      tone: 'rose',
      status: corrupted ? 'overloaded' : 'warning',
      badge: { text: fencingEnabled ? 'stale #33 (GC)' : '15s GC pause!', tone: 'danger' },
      bottomPill: fencingEnabled ? 'write rejected' : 'overwrites DB!'
    });
    podB = makePodB({
      tone: 'green',
      status: 'healthy',
      badge: { text: fencingEnabled ? 'fresh #34 ✓' : 'new lease ✓', tone: 'ok' },
      bottomPill: 'writes fresh data'
    });
    lockNode = {
      id: 'lock-svc',
      kind: isEtcd ? 'orchestrator' : 'cache',
      label: lockLabel,
      pos: POS.lockMid,
      tone: 'teal',
      status: 'warning',
      badge: { text: fencingEnabled ? 'issued #33 → #34' : 'lease → Pod B', tone: 'warn' },
      bottomPill: 'Pod A expired'
    };
    storageNode = makeStorage({
      tone: corrupted ? 'rose' : 'green',
      status: corrupted ? 'overloaded' : 'healthy',
      badge: {
        text: corrupted ? 'CORRUPTED!' : 'last_token = 34',
        tone: corrupted ? 'danger' : 'ok'
      },
      bottomPill: corrupted ? 'stale write won!' : '#33 REJECTED ✓'
    });

    edges.push(
      { id: 'poda-lock', from: 'pod-a', to: 'lock-svc', style: 'dashed' },
      { id: 'podb-lock', from: 'pod-b', to: 'lock-svc' },
      {
        id: 'poda-db',
        from: 'pod-a',
        to: 'storage',
        via: [VIA_TOP],
        style: fencingEnabled ? 'severed' : 'solid',
        label: fencingEnabled ? 'write #33 ✕' : 'stale write!'
      },
      {
        id: 'podb-db',
        from: 'pod-b',
        to: 'storage',
        via: [VIA_BOT],
        label: fencingEnabled ? 'write #34 ✓' : 'write ✓'
      }
    );
    flows.push(
      { id: 'sb-b-lock', edgeIds: ['podb-lock'], kind: 'health', ratePerSec: 0.7 },
      { id: 'sb-b-db', edgeIds: ['podb-db'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.2 },
      {
        id: 'sb-a-db',
        edgeIds: ['poda-db'],
        kind: 'fail',
        ratePerSec: 0.8,
        failAtProgress: fencingEnabled ? 0.82 : 0.95,
        phaseOffset: 0.55
      }
    );
  } else if (fault === 'slow-unlock') {
    // Pod A finishes late after TTL expiry and tries to release the lock while Pod B holds it
    const lockProtected = luaSafeUnlock;
    corrupted = !luaSafeUnlock && !fencingEnabled;
    tokenMetric = fencingEnabled ? (lockProtected ? '#34 (safe)' : '#33 < #34') : 'Disabled';
    staleWriteMetric = lockProtected
      ? 'Unlock blocked ✓'
      : fencingEnabled
        ? 'Fenced at DB ✓'
        : 'Overwritten!';
    staleWriteTone = lockProtected ? 'good' : fencingEnabled ? 'warn' : 'bad';

    podA = makePodA({
      tone: lockProtected ? 'amber' : 'rose',
      status: lockProtected ? 'warning' : 'overloaded',
      badge: {
        text: lockProtected ? 'Lua unlock → 0' : 'blind DEL!',
        tone: lockProtected ? 'warn' : 'danger'
      },
      bottomPill: lockProtected ? 'wrong owner' : 'deleted Pod B!'
    });
    podB = makePodB({
      tone: lockProtected ? 'green' : 'amber',
      status: lockProtected ? 'healthy' : 'warning',
      badge: {
        text: lockProtected ? 'keeps lock ✓' : 'lock stolen!',
        tone: lockProtected ? 'ok' : 'danger'
      },
      bottomPill: fencingEnabled ? 'holds token #34' : 'owner = b7c2'
    });
    lockNode = {
      id: 'lock-svc',
      kind: isEtcd ? 'orchestrator' : 'cache',
      label: lockLabel,
      pos: POS.lockMid,
      tone: lockProtected ? 'teal' : 'rose',
      status: lockProtected ? 'healthy' : 'overloaded',
      badge: {
        text: lockProtected ? 'owner check ✓' : 'b7c2 DELETED!',
        tone: lockProtected ? 'ok' : 'danger'
      },
      bottomPill: lockProtected ? 'Lua / lease ID' : 'blind DEL used'
    };
    storageNode = makeStorage({
      tone: corrupted ? 'rose' : 'green',
      status: corrupted ? 'overloaded' : 'healthy',
      badge: {
        text: corrupted ? 'CORRUPTED!' : fencingEnabled ? 'last_token = 34' : 'Pod B only ✓',
        tone: corrupted ? 'danger' : 'ok'
      },
      bottomPill: corrupted
        ? 'overlap write!'
        : lockProtected
          ? 'Protected'
          : '#33 REJECTED ✓'
    });

    edges.push(
      {
        id: 'poda-lock',
        from: 'pod-a',
        to: 'lock-svc',
        style: lockProtected ? 'dashed' : 'solid',
        label: lockProtected ? 'EVAL a9f1' : 'DEL key!'
      },
      { id: 'podb-lock', from: 'pod-b', to: 'lock-svc' },
      {
        id: 'podb-db',
        from: 'pod-b',
        to: 'storage',
        via: [VIA_BOT],
        label: fencingEnabled ? 'write #34 ✓' : 'write ✓'
      }
    );
    flows.push(
      {
        id: 'sb-a-unlock',
        edgeIds: ['poda-lock'],
        kind: lockProtected ? 'compensate' : 'fail',
        ratePerSec: 0.75,
        failAtProgress: lockProtected ? undefined : 0.88
      },
      { id: 'sb-b-db', edgeIds: ['podb-db'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.3 }
    );

    if (!lockProtected) {
      edges.push({
        id: 'poda-db',
        from: 'pod-a',
        to: 'storage',
        via: [VIA_TOP],
        style: fencingEnabled ? 'severed' : 'solid',
        label: fencingEnabled ? 'write #33 ✕' : '2nd writer!'
      });
      flows.push({
        id: 'sb-a-db',
        edgeIds: ['poda-db'],
        kind: 'fail',
        ratePerSec: 0.8,
        failAtProgress: fencingEnabled ? 0.82 : 0.95,
        phaseOffset: 0.6
      });
    }
  } else {
    // fault === 'lock-failover'
    // Single-node async Redis loses lock + counter on failover; etcd Raft quorum preserves both
    corrupted = !isEtcd;
    tokenMetric = isEtcd
      ? fencingEnabled
        ? '#33 (quorum)'
        : 'Disabled'
      : fencingEnabled
        ? 'Dup #33 (lost!)'
        : 'Disabled';
    staleWriteMetric = isEtcd ? 'Blocked ✓' : 'Duplicate lock!';
    staleWriteTone = isEtcd ? 'good' : 'bad';

    podA = makePodA({
      tone: isEtcd ? 'green' : 'amber',
      status: isEtcd ? 'healthy' : 'warning',
      badge: {
        text: isEtcd ? (fencingEnabled ? 'holds #33 ✓' : 'holds lease ✓') : 'holds #33',
        tone: isEtcd ? 'ok' : 'warn'
      },
      bottomPill: isEtcd ? 'quorum backed' : 'from dead pri'
    });
    podB = makePodB({
      tone: isEtcd ? 'blue' : 'rose',
      status: isEtcd ? 'idle' : 'overloaded',
      badge: {
        text: isEtcd ? 'blocked (quorum)' : fencingEnabled ? 'dup token #33!' : 'got 2nd lock!',
        tone: isEtcd ? 'ok' : 'danger'
      },
      bottomPill: isEtcd ? 'respects lease' : 'empty standby'
    });
    lockNode = {
      id: 'lock-svc',
      kind: isEtcd ? 'orchestrator' : 'cache',
      label: lockLabel,
      pos: POS.lockMid,
      tone: isEtcd ? 'teal' : 'rose',
      status: isEtcd ? 'healthy' : 'overloaded',
      badge: {
        text: isEtcd ? 'Raft failover ✓' : 'async lost lock!',
        tone: isEtcd ? 'ok' : 'danger'
      },
      bottomPill: isEtcd ? '2/3 quorum intact' : 'counter rolled back'
    };
    storageNode = makeStorage({
      tone: corrupted ? 'rose' : 'green',
      status: corrupted ? 'overloaded' : 'healthy',
      badge: {
        text: corrupted ? 'CORRUPTED!' : fencingEnabled ? 'last_token = 33' : '1x write ✓',
        tone: corrupted ? 'danger' : 'ok'
      },
      bottomPill: corrupted
        ? fencingEnabled
          ? 'dup #33 accepted!'
          : '2x concurrent!'
        : 'Protected'
    });

    edges.push(
      { id: 'poda-lock', from: 'pod-a', to: 'lock-svc', style: isEtcd ? 'solid' : 'severed' },
      { id: 'podb-lock', from: 'pod-b', to: 'lock-svc', style: isEtcd ? 'dashed' : 'solid' },
      {
        id: 'poda-db',
        from: 'pod-a',
        to: 'storage',
        via: [VIA_TOP],
        label: fencingEnabled ? 'write #33' : 'write A'
      }
    );
    flows.push(
      { id: 'sb-a-db', edgeIds: ['poda-db'], kind: 'request', ratePerSec: 0.85 },
      {
        id: 'sb-b-lock',
        edgeIds: ['podb-lock'],
        kind: isEtcd ? 'compensate' : 'fail',
        ratePerSec: 0.75,
        failAtProgress: isEtcd ? undefined : 0.85
      }
    );

    if (!isEtcd) {
      edges.push({
        id: 'podb-db',
        from: 'pod-b',
        to: 'storage',
        via: [VIA_BOT],
        label: fencingEnabled ? 'dup #33!' : 'write B!'
      });
      flows.push({
        id: 'sb-b-db',
        edgeIds: ['podb-db'],
        kind: 'fail',
        ratePerSec: 0.85,
        failAtProgress: 0.94,
        phaseOffset: 0.45
      });
    }
  }

  const nodes: DiagramNodeSpec[] = [podA, podB, lockNode, storageNode];

  const metrics: MetricCardSpec[] = [
    {
      id: 'storage',
      label: 'STORAGE',
      value: corrupted ? 'Corrupted!' : 'Protected',
      tone: corrupted ? 'bad' : 'good'
    },
    {
      id: 'tokens',
      label: 'FENCING TOKEN',
      value: tokenMetric,
      tone: corrupted ? 'bad' : fencingEnabled ? 'good' : 'warn'
    },
    {
      id: 'staleWrite',
      label: 'STALE WRITE',
      value: staleWriteMetric,
      tone: staleWriteTone
    },
    {
      id: 'latency',
      label: 'LOCK LATENCY',
      value: lockLatency,
      tone: isEtcd ? 'neutral' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const DISTRIBUTED_LOCKS_DIAGRAM: LessonDiagramSpec = {
  slug: 'distributed-locks',
  legend: ['request', 'health', 'compensate', 'fail'],
  sandbox: {
    hint: 'Inject a GC pause, slow unlock, or lock failover — then toggle fencing tokens, Lua safe unlock, and Redis vs etcd to see what keeps Storage safe.',
    initialState: {
      lockBackend: 'etcd-raft',
      fencingEnabled: true,
      luaSafeUnlock: true,
      fault: 'gc-pause'
    },
    controls: [
      {
        id: 'lockBackend',
        kind: 'select',
        label: 'Lock Backend',
        options: [
          { value: 'redis-single', label: 'Redis (Single + Async)' },
          { value: 'etcd-raft', label: 'etcd (Raft Quorum)' }
        ],
        defaultValue: 'etcd-raft'
      },
      {
        id: 'fencingEnabled',
        kind: 'toggle',
        label: 'Fencing Tokens',
        defaultValue: true
      },
      {
        id: 'luaSafeUnlock',
        kind: 'toggle',
        label: 'Safe Owner Unlock (Lua)',
        defaultValue: true
      },
      {
        id: 'fault',
        kind: 'select',
        label: 'Inject Fault',
        options: [
          { value: 'none', label: 'None (Healthy)' },
          { value: 'gc-pause', label: '15s JVM GC Pause' },
          { value: 'slow-unlock', label: 'Slow Worker Unlock' },
          { value: 'lock-failover', label: 'Lock Node Failover' }
        ],
        defaultValue: 'gc-pause'
      }
    ],
    computeScene: computeLocksSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Duplicate job
    {
      step: 1,
      shortLabel: 'Duplicate job',
      badge: 'PROBLEM',
      title: 'Two billing pods charge the same customer twice',
      summary: [
        'At 00:00, both Spring Boot replicas fire their @Scheduled billing job in parallel.',
        'Without distributed mutual exclusion, Pod A and Pod B invoice the exact same customer twice — double-charging production accounts.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Local JVM synchronized or ReentrantLock only coordinates threads inside one container — replicas in Kubernetes cannot see each other’s locks.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'exclusivity', label: 'EXCLUSIVITY', value: 'None', tone: 'bad' },
        { id: 'invoices', label: 'CHARGES', value: '2x billed!', tone: 'bad' },
        { id: 'storage', label: 'STORAGE', value: 'Corrupted!', tone: 'bad' },
        { id: 'latency', label: 'LOCK LATENCY', value: '0 ms', tone: 'neutral' }
      ],
      nodes: [
        makePodA({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'runs 00:00 job', tone: 'danger' },
          bottomPill: '@Scheduled'
        }),
        makePodB({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'runs 00:00 job!', tone: 'danger' },
          bottomPill: '@Scheduled'
        }),
        makeStorage({
          label: 'Billing\nDB',
          status: 'overloaded',
          badge: { text: '2x invoiced!', tone: 'danger' },
          bottomPill: 'no mutual excl.'
        }),
        {
          id: 'dup-card',
          kind: 'callout-card',
          label: 'Midnight Collision',
          pos: POS.calloutBot,
          cardLines: [
            { text: '00:00.01: Pod A charges Invoice #1042' },
            { text: '00:00.02: Pod B charges Invoice #1042', highlight: true },
            { text: 'Customer billed $198 instead of $99!' }
          ]
        }
      ],
      edges: [
        { id: 'poda-db', from: 'pod-a', to: 'storage', label: 'CHARGE $99' },
        { id: 'podb-db', from: 'pod-b', to: 'storage', label: 'CHARGE $99!' }
      ],
      flows: [
        { id: 's1-a', edgeIds: ['poda-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's1-b', edgeIds: ['podb-db'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.92, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — SOLUTION: Redis SET NX
    {
      step: 2,
      shortLabel: 'Redis SET NX',
      badge: 'SOLUTION',
      title: 'Acquire an atomic Redis lease with SET NX PX',
      summary: [
        'Each pod runs SET lock:billing <owner-uuid> NX PX 10000 in Redis — atomically claiming the key only if absent with a 10 s TTL lease.',
        'Pod A wins the lease and bills the customer once, Pod B receives nil and skips the cycle, and the TTL auto-releases the lock if Pod A crashes.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why atomic NX + PX?',
        text: 'Never split SETNX and EXPIRE into two round trips — if the worker crashes right between them, the lock key stays stuck forever (deadlock).'
      },
      changes: [
        { op: '+', text: 'Atomic Redis SET lock:billing <uuid> NX PX 10000' },
        { op: '+', text: '10 s TTL lease prevents crash deadlocks' },
        { op: '~', text: 'Charges: 2x billed → 1x billed cleanly' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'exclusivity', label: 'EXCLUSIVITY', value: 'Redis lease', tone: 'good' },
        { id: 'invoices', label: 'CHARGES', value: '1x billed ✓', tone: 'good' },
        { id: 'storage', label: 'STORAGE', value: 'Protected', tone: 'good' },
        { id: 'latency', label: 'LOCK LATENCY', value: '2 ms', tone: 'good' }
      ],
      nodes: [
        makePodA({
          tone: 'green',
          badge: { text: 'NX → OK ✓', tone: 'ok' },
          bottomPill: 'owner: a9f1'
        }),
        makePodB({
          tone: 'blue',
          status: 'idle',
          badge: { text: 'NX → nil (skip)', tone: 'neutral' },
          bottomPill: 'stands down'
        }),
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nLock',
          pos: POS.lockMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'NX PX 10000', tone: 'ok' },
          bottomPill: 'owner = a9f1'
        },
        makeStorage({
          label: 'Billing\nDB',
          tone: 'green',
          badge: { text: '1x invoiced ✓', tone: 'ok' },
          bottomPill: 'single writer'
        })
      ],
      edges: [
        { id: 'poda-redis', from: 'pod-a', to: 'redis', label: 'SET NX PX' },
        { id: 'podb-redis', from: 'pod-b', to: 'redis', style: 'dashed', label: 'NX → nil' },
        { id: 'poda-db', from: 'pod-a', to: 'storage', via: [VIA_TOP], label: 'CHARGE $99 ✓' }
      ],
      flows: [
        { id: 's2-a-r', edgeIds: ['poda-redis'], kind: 'health', ratePerSec: 0.8 },
        { id: 's2-b-r', edgeIds: ['podb-redis'], kind: 'compensate', ratePerSec: 0.55, phaseOffset: 0.4 },
        { id: 's2-a-db', edgeIds: ['poda-db'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.25 }
      ]
    },

    // STEP 3 — PROBLEM: Wrong unlock
    {
      step: 3,
      shortLabel: 'Wrong unlock',
      badge: 'PROBLEM',
      title: 'A slow pod calls plain DEL and deletes Pod B’s lock',
      summary: [
        'Pod A’s batch takes 12 s, outliving its 10 s TTL — Redis expires the key and grants lock:billing to Pod B.',
        'When Pod A finishes at t=12 s and calls naive DEL lock:billing, it blindly deletes Pod B’s active lock, breaking mutual exclusion!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Plain DEL has no idea who owns the key — any slow worker whose lease expired can silently unlock another worker’s critical section.'
      },
      changes: [
        { op: '~', text: 'Pod A runtime (12 s) exceeds 10 s Redis TTL' },
        { op: '-', text: 'Blind DEL lock:billing erases Pod B’s active lease' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'exclusivity', label: 'EXCLUSIVITY', value: 'Broken!', tone: 'bad' },
        { id: 'invoices', label: 'POD B LOCK', value: 'Deleted!', tone: 'bad' },
        { id: 'storage', label: 'STORAGE', value: 'Exposed!', tone: 'bad' },
        { id: 'latency', label: 'LOCK LATENCY', value: '2 ms', tone: 'neutral' }
      ],
      nodes: [
        makePodA({
          tone: 'rose',
          status: 'warning',
          badge: { text: 'TTL expired!', tone: 'danger' },
          bottomPill: 'calls DEL key'
        }),
        makePodB({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'lock stolen!', tone: 'danger' },
          bottomPill: 'owner: b7c2'
        }),
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nLock',
          pos: POS.lockMid,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'b7c2 DELETED!', tone: 'danger' },
          bottomPill: 'key now empty'
        },
        makeStorage({
          label: 'Billing\nDB',
          status: 'warning',
          badge: { text: 'unsafe overlap', tone: 'danger' },
          bottomPill: 'Pod B unprotected'
        }),
        {
          id: 'del-card',
          kind: 'callout-card',
          label: 'Blind DEL Bug',
          pos: POS.calloutTop,
          cardLines: [
            { text: 't=10s: Pod A lease expires in Redis' },
            { text: 't=11s: Pod B locks (owner = b7c2)' },
            { text: 't=12s: Pod A DEL erases b7c2!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'poda-redis', from: 'pod-a', to: 'redis', label: 'DEL key!' },
        { id: 'podb-redis', from: 'pod-b', to: 'redis', label: 'owns b7c2' },
        { id: 'podb-db', from: 'pod-b', to: 'storage', via: [VIA_BOT], label: 'unprotected' }
      ],
      flows: [
        { id: 's3-a', edgeIds: ['poda-redis'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.88 },
        { id: 's3-b', edgeIds: ['podb-redis'], kind: 'health', ratePerSec: 0.65, phaseOffset: 0.3 },
        { id: 's3-db', edgeIds: ['podb-db'], kind: 'compensate', ratePerSec: 0.75, phaseOffset: 0.55 }
      ]
    },

    // STEP 4 — TECHNIQUE: Lua release
    {
      step: 4,
      shortLabel: 'Lua release',
      badge: 'TECHNIQUE',
      title: 'Compare-and-delete atomically via a Redis Lua script',
      summary: [
        'Release the lock with an atomic Lua script: if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) end.',
        'Because Redis executes Lua single-threaded, Pod A’s stale token a9f1 fails the comparison and Pod B’s lock b7c2 remains untouched.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why Lua instead of GET + DEL?',
        text: 'Running GET and DEL as two client commands still leaves a race window where the TTL can expire between the GET reply and the DEL command.'
      },
      changes: [
        { op: '+', text: 'Atomic Lua compare-and-delete on owner UUID' },
        { op: '~', text: 'Pod B lock: deleted by Pod A → safely preserved' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'exclusivity', label: 'UNLOCK', value: 'Lua atomic ✓', tone: 'good' },
        { id: 'invoices', label: 'POD B LOCK', value: 'Preserved ✓', tone: 'good' },
        { id: 'storage', label: 'STORAGE', value: 'Protected', tone: 'good' },
        { id: 'latency', label: 'LOCK LATENCY', value: '2 ms', tone: 'good' }
      ],
      nodes: [
        makePodA({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'EVAL a9f1 → 0', tone: 'warn' },
          bottomPill: 'stale release'
        }),
        makePodB({
          tone: 'green',
          badge: { text: 'keeps lock ✓', tone: 'ok' },
          bottomPill: 'owner: b7c2'
        }),
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nLua Eval',
          pos: POS.lockMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'GET == owner?', tone: 'ok' },
          bottomPill: 'b7c2 preserved'
        },
        makeStorage({
          label: 'Billing\nDB',
          tone: 'green',
          badge: { text: 'Pod B only ✓', tone: 'ok' },
          bottomPill: 'safe release'
        })
      ],
      edges: [
        { id: 'poda-redis', from: 'pod-a', to: 'redis', style: 'dashed', label: 'EVAL a9f1' },
        { id: 'podb-redis', from: 'pod-b', to: 'redis', label: 'owner b7c2' },
        { id: 'podb-db', from: 'pod-b', to: 'storage', via: [VIA_BOT], label: 'CHARGE $99 ✓' }
      ],
      flows: [
        { id: 's4-a', edgeIds: ['poda-redis'], kind: 'compensate', ratePerSec: 0.75 },
        { id: 's4-b', edgeIds: ['podb-redis'], kind: 'health', ratePerSec: 0.7, phaseOffset: 0.3 },
        { id: 's4-db', edgeIds: ['podb-db'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — PROBLEM: Redis failover
    {
      step: 5,
      shortLabel: 'Redis failover',
      badge: 'PROBLEM',
      title: 'Async Redis failover drops the lock and grants it twice',
      summary: [
        'Redis Primary grants lock:billing to Pod A and crashes before asynchronous replication copies the key to its standby.',
        'Sentinel promotes the Standby with an empty keyspace — Pod B immediately acquires the exact same lock, and both pods write concurrently!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Redis primary-replica replication is asynchronous by default — any failover during the replication lag window silently loses active locks.'
      },
      changes: [
        { op: '-', text: 'Redis Primary crashes before async replication' },
        { op: '+', text: 'Promoted Standby grants duplicate lock to Pod B' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'exclusivity', label: 'EXCLUSIVITY', value: '2 owners!', tone: 'bad' },
        { id: 'invoices', label: 'REPLICATION', value: 'Async lost!', tone: 'bad' },
        { id: 'storage', label: 'STORAGE', value: 'Corrupted!', tone: 'bad' },
        { id: 'latency', label: 'FAILOVER', value: 'Split lock', tone: 'bad' }
      ],
      nodes: [
        makePodA({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'holds lock #1', tone: 'warn' },
          bottomPill: 'OK from primary'
        }),
        makePodB({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'holds lock #2!', tone: 'danger' },
          bottomPill: 'OK from standby'
        }),
        {
          id: 'redis-pri',
          kind: 'cache',
          label: 'Redis\nPrimary',
          pos: POS.lockTop,
          tone: 'rose',
          status: 'down',
          badge: { text: 'crashed!', tone: 'danger' },
          bottomPill: 'lost lock: a9f1'
        },
        {
          id: 'redis-stby',
          kind: 'cache',
          label: 'Redis\nStandby',
          pos: POS.lockBot,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'promoted empty!', tone: 'danger' },
          bottomPill: 'grants b7c2'
        },
        makeStorage({
          label: 'Billing\nDB',
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '2x writes!', tone: 'danger' },
          bottomPill: 'failover bug'
        })
      ],
      edges: [
        { id: 'poda-pri', from: 'pod-a', to: 'redis-pri', style: 'severed' },
        { id: 'pri-stby', from: 'redis-pri', to: 'redis-stby', style: 'severed' },
        { id: 'podb-stby', from: 'pod-b', to: 'redis-stby', label: 'SET NX → OK' },
        { id: 'poda-db', from: 'pod-a', to: 'storage', via: [VIA_HIGH], label: 'write A' },
        { id: 'podb-db', from: 'pod-b', to: 'storage', via: [VIA_LOW], label: 'write B!' }
      ],
      flows: [
        { id: 's5-rep', edgeIds: ['pri-stby'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.5 },
        { id: 's5-b-r', edgeIds: ['podb-stby'], kind: 'health', ratePerSec: 0.75, phaseOffset: 0.2 },
        { id: 's5-a-db', edgeIds: ['poda-db'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 's5-b-db', edgeIds: ['podb-db'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.92, phaseOffset: 0.6 }
      ]
    },

    // STEP 6 — TRADE-OFF: Redlock debate
    {
      step: 6,
      shortLabel: 'Redlock debate',
      badge: 'TRADE-OFF',
      title: 'Redlock votes across 5 Redis nodes — but trusts wall clocks',
      summary: [
        'Redlock acquires locks across a majority (3 of 5) of independent Redis primaries with no replication, surviving single-node crashes.',
        'Yet Redlock still relies on bounded execution and synchronized wall clocks — an NTP clock jump or long pause can expire leases early and break exclusivity.'
      ],
      callout: {
        kind: 'insight',
        label: 'The Kleppmann vs Antirez debate',
        text: 'Redlock reduces single-instance failover risk, but because it has no monotonic fencing tokens, it cannot guarantee strict correctness under async delays.'
      },
      changes: [
        { op: '+', text: '5 independent Redis nodes (3/5 majority quorum)' },
        { op: '~', text: 'Survives node crash, but still relies on wall-clock TTLs' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'exclusivity', label: 'QUORUM', value: '3 / 5 nodes', tone: 'warn' },
        { id: 'invoices', label: 'CLOCK RISK', value: 'NTP / pauses!', tone: 'warn' },
        { id: 'storage', label: 'FENCING', value: 'None', tone: 'bad' },
        { id: 'latency', label: 'LOCK LATENCY', value: '6 ms', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'pod-a',
          kind: 'server',
          label: 'Pod A\nRedlock',
          pos: POS.lockMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'quorum 3 / 5', tone: 'warn' },
          bottomPill: 'TTL − elapsed'
        },
        {
          id: 'r1',
          kind: 'cache',
          label: 'Redis 1',
          pos: POS.red1,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'locked ✓', tone: 'ok' }
        },
        {
          id: 'r2',
          kind: 'cache',
          label: 'Redis 2',
          pos: POS.red2,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'locked ✓', tone: 'ok' }
        },
        {
          id: 'r3',
          kind: 'cache',
          label: 'Redis 3',
          pos: POS.red3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'locked ✓', tone: 'ok' }
        },
        {
          id: 'r4',
          kind: 'cache',
          label: 'Redis 4',
          pos: POS.red4,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'NTP +12s jump!', tone: 'danger' }
        },
        {
          id: 'r5',
          kind: 'cache',
          label: 'Redis 5',
          pos: POS.red5,
          tone: 'rose',
          status: 'down',
          badge: { text: 'unreachable', tone: 'danger' }
        },
        {
          id: 'redlock-card',
          kind: 'callout-card',
          label: 'Wall-Clock Assumption',
          pos: POS.calloutBot,
          cardLines: [
            { text: '3/5 majority survives up to 2 node crashes' },
            { text: 'NTP jump expires TTL early on a node', highlight: true },
            { text: 'Still breaks under JVM GC pauses!' }
          ]
        }
      ],
      edges: [
        { id: 'a-r1', from: 'pod-a', to: 'r1' },
        { id: 'a-r2', from: 'pod-a', to: 'r2' },
        { id: 'a-r3', from: 'pod-a', to: 'r3' },
        { id: 'a-r4', from: 'pod-a', to: 'r4', style: 'dashed' },
        { id: 'a-r5', from: 'pod-a', to: 'r5', style: 'severed' }
      ],
      flows: [
        { id: 's6-1', edgeIds: ['a-r1'], kind: 'health', ratePerSec: 0.75 },
        { id: 's6-2', edgeIds: ['a-r2'], kind: 'health', ratePerSec: 0.75, phaseOffset: 0.2 },
        { id: 's6-3', edgeIds: ['a-r3'], kind: 'health', ratePerSec: 0.75, phaseOffset: 0.4 },
        { id: 's6-4', edgeIds: ['a-r4'], kind: 'compensate', ratePerSec: 0.6, phaseOffset: 0.6 },
        { id: 's6-5', edgeIds: ['a-r5'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.65, phaseOffset: 0.8 }
      ]
    },

    // STEP 7 — PROBLEM: GC pause bug
    {
      step: 7,
      shortLabel: 'GC pause bug',
      badge: 'PROBLEM',
      title: 'Even a perfect lock breaks when a JVM freezes in GC',
      summary: [
        'Pod A acquires a lease from a linearizable lock service, then freezes for 15 s in a stop-the-world JVM GC pause right before writing.',
        'Its 10 s lease expires, Pod B acquires the lock and writes cleanly — then Pod A wakes up unaware its lease died and overwrites Storage!'
      ],
      callout: {
        kind: 'warn',
        label: 'Why no lock service alone is enough',
        text: 'Even with etcd or ZooKeeper, a client paused by GC, swap, or network delay can resume after lease expiry and send a zombie write directly to Storage.'
      },
      changes: [
        { op: '+', text: 'Linearizable lock service (survives failover)' },
        { op: '-', text: '15 s JVM GC pause outlives 10 s lease → stale overwrite!' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'exclusivity', label: 'LOCK SERVICE', value: 'Linearizable', tone: 'good' },
        { id: 'invoices', label: 'POD A PAUSE', value: '15s GC > 10s', tone: 'bad' },
        { id: 'storage', label: 'STORAGE', value: 'Corrupted!', tone: 'bad' },
        { id: 'latency', label: 'STALE WRITE', value: 'Overwritten!', tone: 'bad' }
      ],
      nodes: [
        makePodA({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '15s GC pause!', tone: 'danger' },
          bottomPill: 'wakes up stale'
        }),
        makePodB({
          tone: 'green',
          badge: { text: 'new lease ✓', tone: 'ok' },
          bottomPill: 'writes fresh data'
        }),
        {
          id: 'lock-svc',
          kind: 'orchestrator',
          label: 'Lock\nService',
          pos: POS.lockMid,
          tone: 'teal',
          status: 'warning',
          badge: { text: 'lease → Pod B', tone: 'warn' },
          bottomPill: 'Pod A expired'
        },
        makeStorage({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'CORRUPTED!', tone: 'danger' },
          bottomPill: 'Pod A overwrote!'
        })
      ],
      edges: [
        { id: 'poda-lock', from: 'pod-a', to: 'lock-svc', style: 'dashed', label: 'expired!' },
        { id: 'podb-lock', from: 'pod-b', to: 'lock-svc', label: 'active lease' },
        { id: 'poda-db', from: 'pod-a', to: 'storage', via: [VIA_TOP], label: 'zombie write!' },
        { id: 'podb-db', from: 'pod-b', to: 'storage', via: [VIA_BOT], label: 'valid write' }
      ],
      flows: [
        { id: 's7-b-l', edgeIds: ['podb-lock'], kind: 'health', ratePerSec: 0.7 },
        { id: 's7-b-db', edgeIds: ['podb-db'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.2 },
        { id: 's7-a-db', edgeIds: ['poda-db'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.94, phaseOffset: 0.55 }
      ]
    },

    // STEP 8 — SOLUTION: Fencing token
    {
      step: 8,
      shortLabel: 'Fencing token',
      badge: 'SOLUTION',
      title: 'Monotonic fencing tokens let Storage reject stale writes',
      summary: [
        'A consensus lock service (etcd, ZooKeeper, or a Postgres sequence) issues a strictly increasing Fencing Token with every lease: #33 to Pod A, #34 to Pod B.',
        'Storage persists last_token = 34 and enforces WHERE last_token < :token — deterministically rejecting Pod A’s stale #33 write!'
      ],
      callout: {
        kind: 'insight',
        label: 'Closing the safety loop',
        text: 'Distributed locks only guarantee correctness when the backing datastore validates the monotonic token on every mutation.'
      },
      changes: [
        { op: '+', text: 'Monotonic fencing token issued per lease (#33 → #34)' },
        { op: '+', text: 'Storage enforces WHERE last_token < :token' },
        { op: '~', text: 'Pod A zombie write #33: overwrote DB → rejected ✓' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'exclusivity', label: 'FENCING TOKEN', value: '#33 < #34', tone: 'good' },
        { id: 'invoices', label: 'STALE WRITE', value: 'Rejected ✓', tone: 'good' },
        { id: 'storage', label: 'STORAGE', value: 'Protected', tone: 'good' },
        { id: 'latency', label: 'LOCK LATENCY', value: '11 ms', tone: 'good' }
      ],
      nodes: [
        makePodA({
          tone: 'rose',
          status: 'warning',
          badge: { text: 'stale token #33', tone: 'danger' },
          bottomPill: 'woke after GC'
        }),
        makePodB({
          tone: 'green',
          badge: { text: 'fresh token #34', tone: 'ok' },
          bottomPill: 'writes #34 ✓'
        }),
        {
          id: 'etcd',
          kind: 'orchestrator',
          label: 'etcd /\nRaft Lock',
          pos: POS.lockMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'monotonic #33→34', tone: 'ok' },
          bottomPill: 'linearizable'
        },
        makeStorage({
          tone: 'green',
          badge: { text: 'last_token = 34', tone: 'ok' },
          bottomPill: '#33 REJECTED ✓'
        })
      ],
      edges: [
        { id: 'poda-etcd', from: 'pod-a', to: 'etcd', style: 'dashed', label: 'token #33' },
        { id: 'podb-etcd', from: 'pod-b', to: 'etcd', label: 'token #34' },
        { id: 'poda-db', from: 'pod-a', to: 'storage', via: [VIA_TOP], style: 'severed', label: 'write #33 ✕' },
        { id: 'podb-db', from: 'pod-b', to: 'storage', via: [VIA_BOT], label: 'write #34 ✓' }
      ],
      flows: [
        { id: 's8-b-e', edgeIds: ['podb-etcd'], kind: 'health', ratePerSec: 0.75 },
        { id: 's8-b-db', edgeIds: ['podb-db'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.2 },
        { id: 's8-a-db', edgeIds: ['poda-db'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.82, phaseOffset: 0.55 }
      ]
    },

    // STEP 9 — INSIGHT: Efficiency vs Safety
    {
      step: 9,
      shortLabel: 'Fast vs Safe',
      badge: 'INSIGHT',
      title: 'Kleppmann’s rule: efficiency locks vs correctness locks',
      summary: [
        'Use single-node Redis SET NX PX + Lua for efficiency — avoiding duplicate cache warmups or redundant emails where rare overlap is harmless.',
        'Use consensus leases + storage-checked fencing tokens (or database row/advisory locks) for correctness — billing, ledgers, and inventory where overlap corrupts state.'
      ],
      callout: {
        kind: 'insight',
        label: 'The golden design question',
        text: 'Ask: “If two pods enter this critical section simultaneously once a year, do we merely waste CPU or do we lose money / corrupt data?”'
      },
      changes: [
        { op: '+', text: 'Efficiency path: fast Redis SET NX + Lua (~2 ms)' },
        { op: '+', text: 'Correctness path: etcd/DB lease + storage fencing token' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'exclusivity', label: 'EFFICIENCY', value: 'Redis + Lua', tone: 'good' },
        { id: 'invoices', label: 'CORRECTNESS', value: 'Lease + Fence', tone: 'good' },
        { id: 'storage', label: 'DB SHORTCUT', value: 'Advisory/Row', tone: 'good' },
        { id: 'latency', label: 'COST', value: '2ms vs 11ms', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'eff-app',
          kind: 'server',
          label: 'Cache\nWarmer',
          pos: POS.podA,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'efficiency lock', tone: 'neutral' },
          bottomPill: 'overlap = OK'
        },
        {
          id: 'eff-redis',
          kind: 'cache',
          label: 'Redis\nSET NX',
          pos: POS.lockTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'fast · 2 ms', tone: 'ok' },
          bottomPill: 'Lua unlock'
        },
        {
          id: 'eff-target',
          kind: 'cache',
          label: 'Warm\nCache',
          pos: POS.rightTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'saves work ✓', tone: 'ok' },
          bottomPill: 'no fencing'
        },
        {
          id: 'safe-app',
          kind: 'server',
          label: 'Ledger\nWorker',
          pos: POS.podB,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'safety lock', tone: 'ok' },
          bottomPill: 'overlap = BUG'
        },
        {
          id: 'safe-etcd',
          kind: 'orchestrator',
          label: 'etcd / DB\nLease',
          pos: POS.lockBot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'token #34', tone: 'ok' },
          bottomPill: 'Raft / ACID'
        },
        {
          id: 'safe-target',
          kind: 'database',
          label: 'Ledger\nStorage',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'checks token ✓', tone: 'ok' },
          bottomPill: 'zero corruption'
        }
      ],
      edges: [
        { id: 'eff-a-r', from: 'eff-app', to: 'eff-redis', label: 'SET NX' },
        { id: 'eff-r-t', from: 'eff-redis', to: 'eff-target', label: 'warm' },
        { id: 'safe-a-e', from: 'safe-app', to: 'safe-etcd', label: 'lease #34' },
        { id: 'safe-e-t', from: 'safe-etcd', to: 'safe-target', label: 'fence #34' }
      ],
      flows: [
        { id: 's9-eff', edgeIds: ['eff-a-r', 'eff-r-t'], kind: 'health', ratePerSec: 0.9 },
        { id: 's9-safe', edgeIds: ['safe-a-e', 'safe-e-t'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.35 }
      ]
    },

    // STEP 10 — PLAYGROUND: Interactive Lock & Fencing Simulator
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: break distributed locks and test fencing tokens',
      summary: [
        'Inject a 15 s JVM GC pause, a slow worker unlock, or an async lock failover — then switch between Redis and etcd, Lua safe unlock, and fencing tokens.',
        'Watch how Storage switches between Protected and Corrupted! — notice why fencing tokens require both storage validation and a linearizable token counter.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Always use SET NX PX + Lua compare-and-delete for Redis efficiency locks · enforce monotonic fencing tokens (from etcd/ZooKeeper/DB sequence) on Storage whenever correctness matters.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'storage', label: 'STORAGE', value: 'Protected', tone: 'good' },
        { id: 'tokens', label: 'FENCING TOKEN', value: '#33 < #34', tone: 'good' },
        { id: 'staleWrite', label: 'STALE WRITE', value: 'Rejected ✓', tone: 'good' },
        { id: 'latency', label: 'LOCK LATENCY', value: '11 ms', tone: 'neutral' }
      ],
      nodes: [
        makePodA({
          tone: 'rose',
          status: 'warning',
          badge: { text: 'stale #33 (GC)', tone: 'danger' },
          bottomPill: 'write rejected'
        }),
        makePodB({
          tone: 'green',
          badge: { text: 'fresh #34 ✓', tone: 'ok' },
          bottomPill: 'writes fresh data'
        }),
        {
          id: 'lock-svc',
          kind: 'orchestrator',
          label: 'etcd\nRaft',
          pos: POS.lockMid,
          tone: 'teal',
          status: 'warning',
          badge: { text: 'issued #33 → #34', tone: 'warn' },
          bottomPill: 'Pod A expired'
        },
        makeStorage({
          tone: 'green',
          badge: { text: 'last_token = 34', tone: 'ok' },
          bottomPill: '#33 REJECTED ✓'
        })
      ],
      edges: [
        { id: 'poda-lock', from: 'pod-a', to: 'lock-svc', style: 'dashed' },
        { id: 'podb-lock', from: 'pod-b', to: 'lock-svc' },
        { id: 'poda-db', from: 'pod-a', to: 'storage', via: [VIA_TOP], style: 'severed', label: 'write #33 ✕' },
        { id: 'podb-db', from: 'pod-b', to: 'storage', via: [VIA_BOT], label: 'write #34 ✓' }
      ],
      flows: [
        { id: 'sb-b-lock', edgeIds: ['podb-lock'], kind: 'health', ratePerSec: 0.7 },
        { id: 'sb-b-db', edgeIds: ['podb-db'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.2 },
        { id: 'sb-a-db', edgeIds: ['poda-db'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.82, phaseOffset: 0.55 }
      ]
    }
  ]
};
