import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Centered isometric coordinates projected inside viewBox="-415 -220 830 440"
// x = (gx - gy) * 44, y = (gx + gy) * 23 — every pair spaced >= 3.0 grid units apart
const POS = {
  users: { gx: -3.4, gy: 3.8 }, // (-317, +9)
  router: { gx: -1.2, gy: 1.6 }, // (-123, +9)
  callout: { gx: -4.2, gy: -1.3 }, // (-128, -127) — wide open upper-left

  // Single Primary + Read Replica (Step 1)
  primary: { gx: 3.1, gy: -0.9 }, // (+176, +51)
  replica: { gx: 1.4, gy: -4.6 }, // (+264, -74)

  // 3-shard staggered column (Steps 2, 3, 4, 8, 9, 10, Sandbox N=3)
  s3_0: { gx: -1.6, gy: -3.6 }, // (+88, -120)
  s3_1: { gx: 2.5, gy: -2.0 }, // (+198, +12)
  s3_2: { gx: 6.4, gy: -0.3 }, // (+295, +140)

  // 3-shard ring triangle (Step 7 Virtual Nodes)
  r3_0: { gx: -0.1, gy: -5.0 }, // (+216, -117)
  r3_1: { gx: 4.1, gy: -3.5 }, // (+334, +14)
  r3_2: { gx: 4.0, gy: 1.7 }, // (+101, +131)

  // 4-shard diamond ring (Steps 5, 6, Sandbox N=4)
  r4_0: { gx: -0.1, gy: -5.0 }, // (+216, -117)
  r4_1: { gx: 4.1, gy: -3.5 }, // (+334, +14)
  r4_2: { gx: 5.6, gy: 0.7 }, // (+216, +145)
  r4_3: { gx: 1.4, gy: -0.8 }, // (+97, +14)

  // 5-shard pentagon ring (Sandbox N=5)
  r5_0: { gx: -0.2, gy: -4.6 }, // (+194, -110)
  r5_1: { gx: 3.1, gy: -4.6 }, // (+339, -35)
  r5_2: { gx: 6.1, gy: -1.1 }, // (+317, +115)
  r5_3: { gx: 3.7, gy: 1.6 }, // (+92, +122)
  r5_4: { gx: 0.2, gy: -1.6 } // (+79, -32)
};

const USERS_NODE: DiagramNodeSpec = {
  id: 'users',
  kind: 'users',
  label: 'Writers',
  pos: POS.users,
  status: 'healthy',
  bottomPill: '28k writes/s'
};

function makeRouter(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'router',
    kind: 'gateway',
    label: 'Shard\nRouter',
    pos: POS.router,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function makeShard(
  id: string,
  label: string,
  pos: { gx: number; gy: number },
  overrides: Partial<DiagramNodeSpec> = {}
): DiagramNodeSpec {
  return {
    id,
    kind: 'database',
    label,
    pos,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function computeShardingSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const strategy = String(state.strategy ?? 'ring-vnodes');
  const shards = Math.max(3, Math.min(5, Number(state.shards ?? 3)));
  const celebrityHotspot = Boolean(state.celebrityHotspot ?? false);
  const saltingEnabled = Boolean(state.saltingEnabled ?? false);
  const crossShardQuery = Boolean(state.crossShardQuery ?? false);

  const scaledFrom3 = shards > 3;
  const isModulo = strategy === 'modulo';
  const isRawRing = strategy === 'consistent-ring';
  const isVnodes = strategy === 'ring-vnodes';

  // Exact key remapping ratio when scaling from 3 shards to N shards
  let remapPct = 0;
  let remapLabel = '0% (baseline)';
  let remapTone: MetricCardSpec['tone'] = 'good';

  if (scaledFrom3) {
    if (isModulo) {
      remapPct = shards === 4 ? 75 : 80;
      remapLabel = shards === 4 ? '75% storm!' : '80% storm!';
      remapTone = 'bad';
    } else {
      remapPct = shards === 4 ? 25 : 40;
      remapLabel = shards === 4 ? '25% (1/4)' : '40% (2/5)';
      remapTone = 'good';
    }
  }

  // Base per-shard CPU share (total steady write workload = 96 CPU-units across cluster)
  const baseCpuPerShard = Math.round(96 / shards);
  const fanoutOverhead = crossShardQuery ? 12 + shards * 2 : 0;
  const reshardOverhead = scaledFrom3 ? (isModulo ? 34 : 6) : 0;
  const saltOverhead = celebrityHotspot && saltingEnabled ? 5 : 0;

  const shardPositions =
    shards === 3
      ? [POS.s3_0, POS.s3_1, POS.s3_2]
      : shards === 4
        ? [POS.r4_0, POS.r4_1, POS.r4_2, POS.r4_3]
        : [POS.r5_0, POS.r5_1, POS.r5_2, POS.r5_3, POS.r5_4];

  // Uneven arc multipliers for raw consistent ring (1 token per server)
  const rawRingMultipliers =
    shards === 3
      ? [0.72, 1.48, 0.8]
      : shards === 4
        ? [0.76, 1.46, 0.84, 0.94]
        : [0.78, 1.44, 0.86, 0.9, 1.02];

  const shardCpus: number[] = [];
  for (let i = 0; i < shards; i++) {
    let cpu = baseCpuPerShard;
    if (isRawRing) {
      cpu = Math.round(baseCpuPerShard * rawRingMultipliers[i]);
    }
    if (celebrityHotspot && !saltingEnabled) {
      // 60% of writes hammer Shard 1; remaining 40% split across other shards
      cpu = i === 1 ? 74 + Math.round(24 / shards) : Math.round((38 / (shards - 1)) * (isRawRing ? rawRingMultipliers[i] : 1));
    }
    cpu = Math.min(100, Math.max(8, cpu + fanoutOverhead + reshardOverhead + saltOverhead));
    shardCpus.push(cpu);
  }

  const maxCpu = Math.max(...shardCpus);
  const minCpu = Math.min(...shardCpus);
  const skewDiff = maxCpu - minCpu;

  let skewValue = '< 4% even';
  let skewTone: MetricCardSpec['tone'] = 'good';
  if (celebrityHotspot && !saltingEnabled) {
    skewValue = '60% on S1!';
    skewTone = 'bad';
  } else if (isRawRing) {
    skewValue = '22% uneven';
    skewTone = 'warn';
  } else if (skewDiff > 8) {
    skewValue = `${skewDiff}% spread`;
    skewTone = 'warn';
  }

  // Query p95 latency estimation (ms)
  let p95Ms = 16;
  if (maxCpu >= 95) {
    p95Ms += 920;
  } else if (maxCpu >= 82) {
    p95Ms += 310;
  } else if (maxCpu >= 68) {
    p95Ms += 75;
  }
  if (scaledFrom3 && isModulo) {
    p95Ms += 380;
  }
  if (crossShardQuery) {
    p95Ms += 150 + shards * 42;
  }
  if (celebrityHotspot && saltingEnabled) {
    p95Ms += 9; // merge N salted buckets on read
  }

  const latencyStr = p95Ms >= 1000 ? `${(p95Ms / 1000).toFixed(1)} s` : `${p95Ms} ms`;
  const latencyTone: MetricCardSpec['tone'] = p95Ms >= 400 ? 'bad' : p95Ms >= 110 ? 'warn' : 'good';
  const maxCpuTone: MetricCardSpec['tone'] = maxCpu >= 88 ? 'bad' : maxCpu >= 68 ? 'warn' : 'good';

  const routerBottomPill = crossShardQuery
    ? 'scatter-gather'
    : celebrityHotspot && saltingEnabled
      ? 'salted #0..#3'
      : isModulo
        ? 'hash(k) % N'
        : isRawRing
          ? 'ring · 1 pt/node'
          : 'ring · 150 vnodes';

  const routerBadge: DiagramNodeSpec['badge'] = crossShardQuery
    ? { text: 'scatter ALL shards', tone: 'warn' }
    : scaledFrom3 && isModulo
      ? { text: `${remapPct}% keys moving!`, tone: 'danger' }
      : scaledFrom3
        ? { text: `${remapPct}% keys moved`, tone: 'ok' }
        : celebrityHotspot && saltingEnabled
          ? { text: 'key salted #0..#3', tone: 'ok' }
          : undefined;

  const nodes: DiagramNodeSpec[] = [
    USERS_NODE,
    makeRouter({
      status:
        (scaledFrom3 && isModulo) || (celebrityHotspot && !saltingEnabled)
          ? 'warning'
          : 'healthy',
      badge: routerBadge,
      bottomPill: routerBottomPill
    })
  ];

  const edges: DiagramEdgeSpec[] = [{ id: 'u-router', from: 'users', to: 'router' }];
  const flows: PacketFlowSpec[] = [
    {
      id: 'sb-in',
      edgeIds: ['u-router'],
      kind: celebrityHotspot && !saltingEnabled ? 'heavy' : 'request',
      ratePerSec: 1.4
    }
  ];

  for (let i = 0; i < shards; i++) {
    const id = `shard-${i}`;
    const cpu = shardCpus[i];
    const isHot = celebrityHotspot && !saltingEnabled && i === 1;
    const isNew = scaledFrom3 && i >= 3;
    const isWideArc = isRawRing && !celebrityHotspot && i === 1;

    let badge: DiagramNodeSpec['badge'];
    if (isHot) {
      badge = { text: 'mega_corp hot!', tone: 'danger' };
    } else if (scaledFrom3 && isModulo && i < 2) {
      badge = { text: 'reshard storm!', tone: 'danger' };
    } else if (isWideArc) {
      badge = { text: 'wide ring arc', tone: 'warn' };
    } else if (celebrityHotspot && saltingEnabled && i < 3) {
      badge = { text: 'salted bucket', tone: 'ok' };
    } else if (crossShardQuery && i === 0) {
      badge = { text: 'fan-out scan', tone: 'warn' };
    } else if (isNew) {
      badge = { text: 'new shard', tone: 'ok' };
    }

    nodes.push(
      makeShard(id, `Shard ${i}`, shardPositions[i], {
        tone: isNew ? 'teal' : 'violet',
        status: cpu >= 88 ? 'overloaded' : cpu >= 68 ? 'warning' : 'healthy',
        meter: { value: cpu },
        badge
      })
    );

    const edgeId = `r-s${i}`;
    edges.push({
      id: edgeId,
      from: 'router',
      to: id,
      style: crossShardQuery ? 'solid' : isHot ? 'solid' : 'solid',
      label: crossShardQuery && i === 0 ? 'scatter' : undefined
    });

    const baseRate = isHot
      ? 1.7
      : celebrityHotspot && !saltingEnabled
        ? 0.35
        : crossShardQuery
          ? 1.1
          : 0.75;

    flows.push({
      id: `sb-f${i}`,
      edgeIds: [edgeId],
      kind: isHot || crossShardQuery ? 'heavy' : 'request',
      ratePerSec: baseRate,
      phaseOffset: (i * 0.21) % 1
    });

    if (cpu >= 92) {
      flows.push({
        id: `sb-fail-${i}`,
        edgeIds: [edgeId],
        kind: 'fail',
        ratePerSec: 0.65,
        failAtProgress: 0.9,
        phaseOffset: 0.35
      });
    }
  }

  // Ring topology links for consistent-ring & ring-vnodes, or migration storm edges for modulo
  if (isRawRing || isVnodes) {
    for (let i = 0; i < shards; i++) {
      const next = (i + 1) % shards;
      const ringEdgeId = `ring-${i}-${next}`;
      edges.push({
        id: ringEdgeId,
        from: `shard-${i}`,
        to: `shard-${next}`,
        style: 'dashed'
      });
    }
    if (scaledFrom3) {
      // Only neighbors transfer keys to the newly added shard(s)
      flows.push({
        id: 'sb-ring-mig',
        edgeIds: ['ring-2-3'],
        kind: 'event',
        ratePerSec: 0.7,
        phaseOffset: 0.2
      });
      if (shards === 5) {
        flows.push({
          id: 'sb-ring-mig2',
          edgeIds: ['ring-3-4'],
          kind: 'event',
          ratePerSec: 0.7,
          phaseOffset: 0.6
        });
      }
    }
  } else if (scaledFrom3 && isModulo) {
    // Modulo resharding triggers cross-shard migration storm across all shards
    edges.push(
      { id: 'mig-0-3', from: 'shard-0', to: 'shard-3', style: 'dashed', label: 'migration' },
      { id: 'mig-1-2', from: 'shard-1', to: 'shard-2', style: 'dashed' },
      { id: 'mig-2-3', from: 'shard-2', to: 'shard-3', style: 'dashed' }
    );
    flows.push(
      { id: 'sb-m1', edgeIds: ['mig-0-3'], kind: 'event', ratePerSec: 1.5 },
      { id: 'sb-m2', edgeIds: ['mig-1-2'], kind: 'event', ratePerSec: 1.4, phaseOffset: 0.33 },
      { id: 'sb-m3', edgeIds: ['mig-2-3'], kind: 'event', ratePerSec: 1.4, phaseOffset: 0.66 }
    );
    if (shards === 5) {
      edges.push({ id: 'mig-0-4', from: 'shard-0', to: 'shard-4', style: 'dashed' });
      flows.push({ id: 'sb-m4', edgeIds: ['mig-0-4'], kind: 'event', ratePerSec: 1.5, phaseOffset: 0.5 });
    }
  }

  const metrics: MetricCardSpec[] = [
    { id: 'remap', label: 'KEYS REMAPPED', value: remapLabel, tone: remapTone },
    { id: 'max-cpu', label: 'MAX SHARD CPU', value: `${maxCpu}%`, tone: maxCpuTone },
    { id: 'skew', label: 'WRITE SKEW', value: skewValue, tone: skewTone },
    { id: 'latency', label: 'QUERY P95', value: latencyStr, tone: latencyTone }
  ];

  return { nodes, edges, flows, metrics };
}

export const SHARDING_DIAGRAM: LessonDiagramSpec = {
  slug: 'sharding',
  legend: ['request', 'heavy', 'event', 'fail'],
  sandbox: {
    hint: 'Scale from 3 to 5 shards to compare modulo vs hash ring remapping, trigger a celebrity hotspot, salt keys, or run a cross-shard query.',
    initialState: {
      strategy: 'ring-vnodes',
      shards: 3,
      celebrityHotspot: false,
      saltingEnabled: false,
      crossShardQuery: false
    },
    controls: [
      {
        id: 'strategy',
        kind: 'select',
        label: 'Partition Strategy',
        options: [
          { value: 'modulo', label: 'Hash Modulo (% N)' },
          { value: 'consistent-ring', label: 'Consistent Ring (1 pt)' },
          { value: 'ring-vnodes', label: 'Hash Ring + Vnodes' }
        ],
        defaultValue: 'ring-vnodes'
      },
      {
        id: 'shards',
        kind: 'stepper',
        label: 'Shard Count',
        min: 3,
        max: 5,
        defaultValue: 3
      },
      {
        id: 'celebrityHotspot',
        kind: 'toggle',
        label: 'Celebrity Hotspot',
        defaultValue: false
      },
      {
        id: 'saltingEnabled',
        kind: 'toggle',
        label: 'Key Salting (#0..#3)',
        defaultValue: false
      },
      {
        id: 'crossShardQuery',
        kind: 'toggle',
        label: 'Cross-Shard Query',
        defaultValue: false
      }
    ],
    computeScene: computeShardingSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Single Primary Write Ceiling
    {
      step: 1,
      shortLabel: 'Write ceiling',
      badge: 'PROBLEM',
      title: 'Read replicas cannot scale a single Primary’s writes',
      summary: [
        'At 40 TB of data and 28,000 writes/sec, read replicas absorb SELECTs — yet every INSERT and UPDATE still funnels through one Primary.',
        'WAL fsyncs, B-Tree index updates, and disk IOPS pin Primary CPU at 96% and push write p95 latency to 890 ms.'
      ],
      callout: {
        kind: 'warn',
        label: 'Vertical ceiling',
        text: 'Once the active index outgrows RAM and disk IOPS saturate, buying a bigger single box hits diminishing returns and painful failover times.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'max-cpu', label: 'PRIMARY CPU', value: '96%', tone: 'bad' },
        { id: 'skew', label: 'WRITE LOAD', value: '100% on 1', tone: 'bad' },
        { id: 'remap', label: 'KEYS REMAPPED', value: '0%', tone: 'neutral' },
        { id: 'latency', label: 'QUERY P95', value: '890 ms', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({
          label: 'App\nAPI',
          tone: 'blue',
          meter: { value: 42 },
          bottomPill: 'all writes → Primary'
        }),
        makeShard('primary', 'Primary\n40 TB', POS.primary, {
          status: 'overloaded',
          meter: { value: 96 },
          badge: { text: 'WAL IOPS maxed!', tone: 'danger' }
        }),
        makeShard('replica', 'Read\nReplica', POS.replica, {
          tone: 'teal',
          status: 'healthy',
          meter: { value: 24 },
          badge: { text: 'reads only', tone: 'neutral' }
        })
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-p', from: 'router', to: 'primary', label: '28k writes/s' },
        { id: 'p-rep', from: 'primary', to: 'replica', style: 'dashed', label: 'WAL stream' }
      ],
      flows: [
        { id: 's1-w', edgeIds: ['u-r', 'r-p'], kind: 'heavy', ratePerSec: 1.6 },
        { id: 's1-f', edgeIds: ['r-p'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.9, phaseOffset: 0.4 },
        { id: 's1-rep', edgeIds: ['p-rep'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.2 }
      ]
    },

    // STEP 2 — SOLUTION: Horizontal Shards
    {
      step: 2,
      shortLabel: '3 DB shards',
      badge: 'SOLUTION',
      title: 'Split rows horizontally across independent shards',
      summary: [
        'Instead of storing all 40 TB on one machine, partition rows across 3 independent database shards behind a stateless Shard Router.',
        'Each shard owns ~13 TB and handles a third of the write stream — working-set indexes fit in RAM again and p95 latency drops to 18 ms.'
      ],
      callout: {
        kind: 'tip',
        label: 'Shared-nothing scaling',
        text: 'Each shard has its own CPU, WAL, buffer pool, and disk IOPS — write throughput scales roughly linearly with shard count.'
      },
      changes: [
        { op: '+', text: 'Shard Router + 3 independent DB shards' },
        { op: '~', text: 'Max DB CPU 96% → 32%, p95 latency 890 ms → 18 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '32%', tone: 'good' },
        { id: 'skew', label: 'WRITE SKEW', value: '33% even', tone: 'good' },
        { id: 'remap', label: 'KEYS REMAPPED', value: 'initial split', tone: 'neutral' },
        { id: 'latency', label: 'QUERY P95', value: '18 ms', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({ bottomPill: 'route by shard_key' }),
        makeShard('shard-0', 'Shard 0\n13 TB', POS.s3_0, { meter: { value: 32 } }),
        makeShard('shard-1', 'Shard 1\n13 TB', POS.s3_1, { meter: { value: 33 } }),
        makeShard('shard-2', 'Shard 2\n13 TB', POS.s3_2, { meter: { value: 31 } })
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0' },
        { id: 'r-s1', from: 'router', to: 'shard-1' },
        { id: 'r-s2', from: 'router', to: 'shard-2' }
      ],
      flows: [
        { id: 's2-in', edgeIds: ['u-r'], kind: 'request', ratePerSec: 1.4 },
        { id: 's2-0', edgeIds: ['r-s0'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 's2-1', edgeIds: ['r-s1'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 's2-2', edgeIds: ['r-s2'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.66 }
      ]
    },

    // STEP 3 — TRADE-OFF: Range Sharding
    {
      step: 3,
      shortLabel: 'Range sharding',
      badge: 'TRADE-OFF',
      title: 'Range partitioning speeds scans but creates write hotspots',
      summary: [
        'Assigning contiguous key ranges (like A–H, I–P, Q–Z or monthly timestamps) lets range queries hit a single shard without fan-out.',
        'For time-ordered IDs, however, every brand-new write lands on the newest range — pinning Shard 2 at 94% CPU while older shards sit nearly idle.'
      ],
      callout: {
        kind: 'warn',
        label: 'Monotonic key trap',
        text: 'Never shard write-heavy tables by raw timestamp or auto-increment ID — all live traffic crowds onto the tail shard.'
      },
      changes: [
        { op: '~', text: 'Range boundaries: 2024 | 2025 | 2026 (live)' },
        { op: '~', text: 'Shard 2 spikes to 94% CPU while Shards 0 & 1 idle' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '94%', tone: 'bad' },
        { id: 'skew', label: 'WRITE SKEW', value: '88% on S2', tone: 'bad' },
        { id: 'remap', label: 'KEYS REMAPPED', value: '0%', tone: 'neutral' },
        { id: 'latency', label: 'QUERY P95', value: '420 ms', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({ status: 'warning', bottomPill: 'range: created_at' }),
        makeShard('shard-0', 'Shard 0\n2024', POS.s3_0, {
          meter: { value: 8 },
          badge: { text: 'cold archive', tone: 'neutral' }
        }),
        makeShard('shard-1', 'Shard 1\n2025', POS.s3_1, {
          meter: { value: 12 },
          badge: { text: 'mostly reads', tone: 'neutral' }
        }),
        makeShard('shard-2', 'Shard 2\n2026', POS.s3_2, {
          status: 'overloaded',
          meter: { value: 94 },
          badge: { text: 'live write hotspot!', tone: 'danger' }
        })
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0', style: 'dashed' },
        { id: 'r-s1', from: 'router', to: 'shard-1', style: 'dashed' },
        { id: 'r-s2', from: 'router', to: 'shard-2', label: '88% writes' }
      ],
      flows: [
        { id: 's3-in', edgeIds: ['u-r'], kind: 'heavy', ratePerSec: 1.5 },
        { id: 's3-0', edgeIds: ['r-s0'], kind: 'request', ratePerSec: 0.15 },
        { id: 's3-2', edgeIds: ['r-s2'], kind: 'heavy', ratePerSec: 1.65 },
        { id: 's3-f', edgeIds: ['r-s2'], kind: 'fail', ratePerSec: 0.45, failAtProgress: 0.9, phaseOffset: 0.4 }
      ]
    },

    // STEP 4 — TECHNIQUE: Hash Modulo
    {
      step: 4,
      shortLabel: 'Hash modulo',
      badge: 'TECHNIQUE',
      title: 'Hash modulo spreads writes uniformly across all shards',
      summary: [
        'Routing with hash(user_id) % 3 breaks sequential locality so adjacent timestamps and user IDs scatter evenly across the fleet.',
        'Every shard settles around 32–34% CPU and equal storage, restoring 18 ms p95 latency at the cost of ordered range scans.'
      ],
      callout: {
        kind: 'insight',
        label: 'Fast, deterministic math',
        text: 'Any stateless router computes the exact shard in nanoseconds with zero external metadata lookup.'
      },
      changes: [
        { op: '+', text: 'Routing rule: hash(user_id) % 3' },
        { op: '~', text: 'Max shard CPU 94% → 34%, p95 latency 420 ms → 18 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '34%', tone: 'good' },
        { id: 'skew', label: 'WRITE SKEW', value: '33% even', tone: 'good' },
        { id: 'remap', label: 'KEYS REMAPPED', value: '0%', tone: 'good' },
        { id: 'latency', label: 'QUERY P95', value: '18 ms', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({ bottomPill: 'hash(user_id) % 3' }),
        makeShard('shard-0', 'Shard 0', POS.s3_0, {
          meter: { value: 33 },
          badge: { text: 'rem = 0', tone: 'ok' }
        }),
        makeShard('shard-1', 'Shard 1', POS.s3_1, {
          meter: { value: 34 },
          badge: { text: 'rem = 1', tone: 'ok' }
        }),
        makeShard('shard-2', 'Shard 2', POS.s3_2, {
          meter: { value: 32 },
          badge: { text: 'rem = 2', tone: 'ok' }
        }),
        {
          id: 'mod-card',
          kind: 'callout-card',
          label: 'Modulo Routing (N = 3)',
          pos: POS.callout,
          cardLines: [
            { text: 'hash(u_101) % 3 = 0 → S0' },
            { text: 'hash(u_102) % 3 = 1 → S1', highlight: true },
            { text: 'hash(u_103) % 3 = 2 → S2' }
          ]
        }
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0' },
        { id: 'r-s1', from: 'router', to: 'shard-1' },
        { id: 'r-s2', from: 'router', to: 'shard-2' }
      ],
      flows: [
        { id: 's4-in', edgeIds: ['u-r'], kind: 'request', ratePerSec: 1.4 },
        { id: 's4-0', edgeIds: ['r-s0'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 's4-1', edgeIds: ['r-s1'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 's4-2', edgeIds: ['r-s2'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.66 }
      ]
    },

    // STEP 5 — PROBLEM: Modulo Resharding Storm
    {
      step: 5,
      shortLabel: 'Modulo reshard',
      badge: 'PROBLEM',
      title: 'Adding one shard with % N remaps 75% of all keys',
      summary: [
        'Traffic grows, so you add Shard 3 and change the divisor from % 3 to % 4 — suddenly almost every key hashes to a different shard.',
        '75% of your 40 TB dataset must stream across the network at once, saturating disk I/O, flushing caches, and spiking p95 latency to 1.4 s.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why 75%?',
        text: 'For k % 3 vs k % 4, only keys where k mod 12 ∈ {0, 1, 2} stay put (25%); the other 9 of 12 buckets (75%) must relocate.'
      },
      changes: [
        { op: '+', text: 'Added Shard 3 (N: 3 → 4)' },
        { op: '~', text: '75% of keys remapped — massive cross-shard migration storm' },
        { op: '~', text: 'Max shard CPU 34% → 95%, p95 latency 18 ms → 1.4 s' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '95%', tone: 'bad' },
        { id: 'skew', label: 'CACHE STATE', value: '75% cold', tone: 'bad' },
        { id: 'remap', label: 'KEYS REMAPPED', value: '75% storm!', tone: 'bad' },
        { id: 'latency', label: 'QUERY P95', value: '1.4 s', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({
          status: 'warning',
          badge: { text: '75% keys moving!', tone: 'danger' },
          bottomPill: 'hash(k) % 4'
        }),
        makeShard('shard-0', 'Shard 0', POS.r4_0, {
          status: 'overloaded',
          meter: { value: 92 },
          badge: { text: 'copying 75% out', tone: 'danger' }
        }),
        makeShard('shard-1', 'Shard 1', POS.r4_1, {
          status: 'overloaded',
          meter: { value: 95 },
          badge: { text: 'disk saturated', tone: 'danger' }
        }),
        makeShard('shard-2', 'Shard 2', POS.r4_2, {
          status: 'overloaded',
          meter: { value: 91 }
        }),
        makeShard('shard-3', 'Shard 3\nNEW', POS.r4_3, {
          tone: 'teal',
          status: 'warning',
          meter: { value: 88 },
          badge: { text: 'backfill flood', tone: 'warn' }
        })
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s3', from: 'router', to: 'shard-3' },
        { id: 'r-s0', from: 'router', to: 'shard-0' },
        { id: 'm-0-1', from: 'shard-0', to: 'shard-1', style: 'dashed' },
        { id: 'm-1-2', from: 'shard-1', to: 'shard-2', style: 'dashed' },
        { id: 'm-2-3', from: 'shard-2', to: 'shard-3', style: 'dashed' },
        { id: 'm-0-3', from: 'shard-0', to: 'shard-3', style: 'dashed', label: '30 TB move' }
      ],
      flows: [
        { id: 's5-in', edgeIds: ['u-r', 'r-s3'], kind: 'heavy', ratePerSec: 1.3 },
        { id: 's5-m1', edgeIds: ['m-0-1'], kind: 'event', ratePerSec: 1.6 },
        { id: 's5-m2', edgeIds: ['m-1-2'], kind: 'event', ratePerSec: 1.6, phaseOffset: 0.25 },
        { id: 's5-m3', edgeIds: ['m-2-3'], kind: 'event', ratePerSec: 1.6, phaseOffset: 0.5 },
        { id: 's5-m4', edgeIds: ['m-0-3'], kind: 'event', ratePerSec: 1.6, phaseOffset: 0.75 },
        { id: 's5-f', edgeIds: ['r-s0'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.9, phaseOffset: 0.3 }
      ]
    },

    // STEP 6 — SOLUTION: Consistent Hash Ring
    {
      step: 6,
      shortLabel: 'Hash ring',
      badge: 'SOLUTION',
      title: 'Consistent hashing moves only 1/N keys when adding a shard',
      summary: [
        'Hash both shards and keys onto a circular ring (0 .. 2³²−1); every key walks clockwise to the first shard it encounters.',
        'Inserting Shard 3 onto the ring steals only the slice immediately before it (~25% of keys from Shard 0) — the rest of the cluster never moves.'
      ],
      callout: {
        kind: 'insight',
        label: '1/N movement bound',
        text: 'When scaling from N−1 to N nodes on a consistent hash ring, only ~1/N of keys relocate and only a single neighbor streams data.'
      },
      changes: [
        { op: '+', text: 'Circular hash ring (0 .. 2³²−1) clockwise lookup' },
        { op: '~', text: 'Keys remapped 75% → 25% (only Shard 0 → Shard 3)' },
        { op: '~', text: 'p95 latency 1.4 s → 24 ms' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '38%', tone: 'good' },
        { id: 'skew', label: 'WRITE SKEW', value: '25% slice', tone: 'good' },
        { id: 'remap', label: 'KEYS REMAPPED', value: '25% (1/N)', tone: 'good' },
        { id: 'latency', label: 'QUERY P95', value: '24 ms', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({
          badge: { text: 'clockwise lookup', tone: 'ok' },
          bottomPill: 'hash ring 0..2³²'
        }),
        makeShard('shard-0', 'Shard 0\n0°', POS.r4_0, {
          meter: { value: 38 },
          badge: { text: 'hands off 1/4', tone: 'warn' }
        }),
        makeShard('shard-1', 'Shard 1\n90°', POS.r4_1, {
          meter: { value: 26 },
          badge: { text: '0% moved', tone: 'ok' }
        }),
        makeShard('shard-2', 'Shard 2\n180°', POS.r4_2, {
          meter: { value: 26 },
          badge: { text: '0% moved', tone: 'ok' }
        }),
        makeShard('shard-3', 'Shard 3\n270°', POS.r4_3, {
          tone: 'teal',
          meter: { value: 28 },
          badge: { text: 'takes 25% arc', tone: 'ok' }
        })
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s3', from: 'router', to: 'shard-3' },
        { id: 'ring-0-1', from: 'shard-0', to: 'shard-1', style: 'dashed' },
        { id: 'ring-1-2', from: 'shard-1', to: 'shard-2', style: 'dashed' },
        { id: 'ring-2-3', from: 'shard-2', to: 'shard-3', style: 'dashed' },
        { id: 'ring-3-0', from: 'shard-3', to: 'shard-0', style: 'dashed' }
      ],
      flows: [
        { id: 's6-in', edgeIds: ['u-r', 'r-s3'], kind: 'request', ratePerSec: 1.2 },
        { id: 's6-mig', edgeIds: ['ring-3-0'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.25 }
      ]
    },

    // STEP 7 — TECHNIQUE: Virtual Nodes (Vnodes)
    {
      step: 7,
      shortLabel: 'Virtual nodes',
      badge: 'TECHNIQUE',
      title: 'Virtual nodes smooth uneven ring arcs to < 5% skew',
      summary: [
        'With only 1 point per server on the ring, random hashes create lopsided arcs — and losing one shard dumps 100% of its load onto a single neighbor.',
        'Assigning 128–256 virtual nodes (vnodes) per physical shard interleaves small slices around the ring, cutting skew below 5% and spreading failovers evenly.'
      ],
      callout: {
        kind: 'tip',
        label: 'Bonus: heterogeneous hardware',
        text: 'Give a 2× larger machine 2× as many vnodes (e.g. 300 vs 150) so it naturally receives double the key space.'
      },
      changes: [
        { op: '+', text: '150 virtual nodes (vnodes) per physical shard' },
        { op: '~', text: 'Ring balance skew 22% → < 5%, failover spread across all peers' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '34%', tone: 'good' },
        { id: 'skew', label: 'WRITE SKEW', value: '< 5% skew', tone: 'good' },
        { id: 'remap', label: 'KEYS REMAPPED', value: '25% smooth', tone: 'good' },
        { id: 'latency', label: 'QUERY P95', value: '19 ms', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({
          badge: { text: '450 vnodes total', tone: 'ok' },
          bottomPill: 'TreeMap<Long, Shard>'
        }),
        makeShard('shard-0', 'Shard 0', POS.r3_0, {
          meter: { value: 33 },
          badge: { text: '150 vnodes', tone: 'ok' }
        }),
        makeShard('shard-1', 'Shard 1', POS.r3_1, {
          meter: { value: 34 },
          badge: { text: '150 vnodes', tone: 'ok' }
        }),
        makeShard('shard-2', 'Shard 2', POS.r3_2, {
          meter: { value: 32 },
          badge: { text: '150 vnodes', tone: 'ok' }
        }),
        {
          id: 'vnode-card',
          kind: 'callout-card',
          label: 'Interleaved Ring Tokens',
          pos: POS.callout,
          cardLines: [
            { text: 'S0#0 · S2#1 · S1#0 · S0#1 ...', highlight: true },
            { text: '150 vnodes/shard → < 5% skew' },
            { text: 'Node dies → load splits N−1 ways' }
          ]
        }
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0' },
        { id: 'r-s1', from: 'router', to: 'shard-1' },
        { id: 'r-s2', from: 'router', to: 'shard-2' },
        { id: 'ring-0-1', from: 'shard-0', to: 'shard-1', style: 'dashed' },
        { id: 'ring-1-2', from: 'shard-1', to: 'shard-2', style: 'dashed' },
        { id: 'ring-2-0', from: 'shard-2', to: 'shard-0', style: 'dashed' }
      ],
      flows: [
        { id: 's7-in', edgeIds: ['u-r'], kind: 'request', ratePerSec: 1.4 },
        { id: 's7-0', edgeIds: ['r-s0'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 's7-1', edgeIds: ['r-s1'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 's7-2', edgeIds: ['r-s2'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.66 }
      ]
    },

    // STEP 8 — PROBLEM: Celebrity / Mega-Tenant Hotspot
    {
      step: 8,
      shortLabel: 'Hot celebrity',
      badge: 'PROBLEM',
      title: 'A single viral key can still melt one shard',
      summary: [
        'Consistent hashing balances the number of keys — NOT traffic per key. When tenant=mega_corp launches a live event, 60% of all writes hash to Shard 1.',
        'Shard 1 hits 98% CPU and drops writes while Shards 0 and 2 loaf at 18% — adding more shards will not move mega_corp off its single owner.'
      ],
      callout: {
        kind: 'warn',
        label: 'The celebrity problem',
        text: 'Every hash function maps identical keys to the exact same partition; no ring algorithm alone can split one hot shard key.'
      },
      changes: [
        { op: '+', text: 'tenant=mega_corp surges to 60% of cluster writes' },
        { op: '~', text: 'Shard 1 CPU 34% → 98%, p95 latency 19 ms → 980 ms' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '98%', tone: 'bad' },
        { id: 'skew', label: 'WRITE SKEW', value: '60% on S1!', tone: 'bad' },
        { id: 'remap', label: 'KEYS REMAPPED', value: '0%', tone: 'neutral' },
        { id: 'latency', label: 'QUERY P95', value: '980 ms', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({
          status: 'warning',
          badge: { text: '60% → mega_corp', tone: 'danger' },
          bottomPill: 'hash(tenant_id)'
        }),
        makeShard('shard-0', 'Shard 0', POS.s3_0, { meter: { value: 18 } }),
        makeShard('shard-1', 'Shard 1', POS.s3_1, {
          status: 'overloaded',
          meter: { value: 98 },
          badge: { text: 'mega_corp hot!', tone: 'danger' }
        }),
        makeShard('shard-2', 'Shard 2', POS.s3_2, { meter: { value: 19 } })
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0', style: 'dashed' },
        { id: 'r-s1', from: 'router', to: 'shard-1', label: '60% writes' },
        { id: 'r-s2', from: 'router', to: 'shard-2', style: 'dashed' }
      ],
      flows: [
        { id: 's8-in', edgeIds: ['u-r'], kind: 'heavy', ratePerSec: 1.5 },
        { id: 's8-0', edgeIds: ['r-s0'], kind: 'request', ratePerSec: 0.3 },
        { id: 's8-1', edgeIds: ['r-s1'], kind: 'heavy', ratePerSec: 1.75 },
        { id: 's8-f', edgeIds: ['r-s1'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.9, phaseOffset: 0.35 },
        { id: 's8-2', edgeIds: ['r-s2'], kind: 'request', ratePerSec: 0.3, phaseOffset: 0.5 }
      ]
    },

    // STEP 9 — SOLUTION: Key Salting / Dedicated Isolation
    {
      step: 9,
      shortLabel: 'Key salting',
      badge: 'SOLUTION',
      title: 'Salt hot keys across buckets (or isolate mega-tenants)',
      summary: [
        'For known hot keys, append a bounded salt suffix (mega_corp#0 .. mega_corp#3) on write so its traffic fans out evenly across all shards.',
        'Reads for that hot tenant scatter across those 4 buckets and merge in memory, trading a small read merge (+9 ms) to bring Shard 1 down from 98% to 37% CPU.'
      ],
      callout: {
        kind: 'tip',
        label: 'Only salt the hot list',
        text: 'Keep normal tenants unsalted (1-shard reads) and store only hot tenant IDs in a tiny config map — or isolate enterprise whales onto dedicated shards.'
      },
      changes: [
        { op: '+', text: 'Hot-key salt suffix mega_corp#0..#3 on write' },
        { op: '~', text: 'Max shard CPU 98% → 37%, p95 latency 980 ms → 28 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '37%', tone: 'good' },
        { id: 'skew', label: 'WRITE SKEW', value: '< 4% even', tone: 'good' },
        { id: 'remap', label: 'SALT BUCKETS', value: '4 buckets', tone: 'good' },
        { id: 'latency', label: 'QUERY P95', value: '28 ms', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({
          badge: { text: 'key salted #0..#3', tone: 'ok' },
          bottomPill: 'mega_corp + #rand(4)'
        }),
        makeShard('shard-0', 'Shard 0', POS.s3_0, {
          meter: { value: 36 },
          badge: { text: 'mega_corp#0,3', tone: 'ok' }
        }),
        makeShard('shard-1', 'Shard 1', POS.s3_1, {
          meter: { value: 37 },
          badge: { text: 'mega_corp#1', tone: 'ok' }
        }),
        makeShard('shard-2', 'Shard 2', POS.s3_2, {
          meter: { value: 35 },
          badge: { text: 'mega_corp#2', tone: 'ok' }
        }),
        {
          id: 'salt-card',
          kind: 'callout-card',
          label: 'Hot-Key Salting Trade-off',
          pos: POS.callout,
          cardLines: [
            { text: 'Write: mega_corp#rand(0..3)', highlight: true },
            { text: 'Read: query 4 buckets + merge' },
            { text: 'Cold keys: unsalted (1 hop)' }
          ]
        }
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0' },
        { id: 'r-s1', from: 'router', to: 'shard-1' },
        { id: 'r-s2', from: 'router', to: 'shard-2' }
      ],
      flows: [
        { id: 's9-in', edgeIds: ['u-r'], kind: 'request', ratePerSec: 1.4 },
        { id: 's9-0', edgeIds: ['r-s0'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.0 },
        { id: 's9-1', edgeIds: ['r-s1'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.33 },
        { id: 's9-2', edgeIds: ['r-s2'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.66 }
      ]
    },

    // STEP 10 — TRADE-OFF: Scatter-Gather & Cross-Shard Joins
    {
      step: 10,
      shortLabel: 'Scatter-gather',
      badge: 'TRADE-OFF',
      title: 'Queries without the shard key fan out to every shard',
      summary: [
        'When your table is sharded by user_id, a query like WHERE email = ? cannot pick a single shard — the router must broadcast (scatter-gather) to all shards and wait for the slowest.',
        'Cross-shard JOINs and multi-shard ACID transactions vanish too; fix hot secondary lookups with a global lookup index or async search projection.'
      ],
      callout: {
        kind: 'warn',
        label: 'Tail latency amplification',
        text: 'Scatter-gather latency equals max(shard_0, ..., shard_N) — one slow GC pause on any shard slows every fan-out query.'
      },
      changes: [
        { op: '+', text: 'Non-shard-key query: WHERE email = ?' },
        { op: '~', text: '3× query fan-out across all shards, p95 latency 28 ms → 340 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '68%', tone: 'warn' },
        { id: 'skew', label: 'QUERY FAN-OUT', value: 'all 3 shards', tone: 'warn' },
        { id: 'remap', label: 'CROSS-SHARD ACID', value: 'broken', tone: 'bad' },
        { id: 'latency', label: 'QUERY P95', value: '340 ms', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({
          status: 'warning',
          badge: { text: 'WHERE email = ?', tone: 'warn' },
          bottomPill: 'scatter-gather + merge'
        }),
        makeShard('shard-0', 'Shard 0', POS.s3_0, {
          meter: { value: 52 },
          badge: { text: '14 ms', tone: 'ok' }
        }),
        makeShard('shard-1', 'Shard 1', POS.s3_1, {
          status: 'warning',
          meter: { value: 68 },
          badge: { text: 'slowest: 320 ms!', tone: 'danger' }
        }),
        makeShard('shard-2', 'Shard 2', POS.s3_2, {
          meter: { value: 50 },
          badge: { text: '19 ms', tone: 'ok' }
        }),
        {
          id: 'sg-card',
          kind: 'callout-card',
          label: 'Avoid Scatter-Gather',
          pos: POS.callout,
          cardLines: [
            { text: 'Include shard_key in every WHERE' },
            { text: 'Co-locate child rows by same key' },
            { text: 'Global email → user_id lookup index', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'u-r', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0', bidirectional: true, label: 'scatter' },
        { id: 'r-s1', from: 'router', to: 'shard-1', bidirectional: true, label: 'blocks p95' },
        { id: 'r-s2', from: 'router', to: 'shard-2', bidirectional: true }
      ],
      flows: [
        { id: 's10-in', edgeIds: ['u-r'], kind: 'heavy', ratePerSec: 1.3 },
        { id: 's10-0', edgeIds: ['r-s0'], kind: 'heavy', ratePerSec: 1.0, phaseOffset: 0.0 },
        { id: 's10-1', edgeIds: ['r-s1'], kind: 'heavy', ratePerSec: 1.1, phaseOffset: 0.1 },
        { id: 's10-2', edgeIds: ['r-s2'], kind: 'heavy', ratePerSec: 1.0, phaseOffset: 0.2 }
      ]
    },

    // STEP 11 — PLAYGROUND: Sharding & Rebalancing Lab
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: scale shards, break modulo, and tame hotspots',
      summary: [
        'Scale from 3 to 5 shards under Hash Modulo vs Consistent Ring + Vnodes to see the 75–80% resharding storm vanish to 1/N.',
        'Then trigger a Celebrity Hotspot to melt Shard 1, flip on Key Salting to spread the load, and test Cross-Shard Query tail amplification.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap checklist',
        text: 'Pick a high-cardinality shard key · use consistent hashing + 128–256 vnodes for safe scaling · salt or isolate celebrity keys · avoid scatter-gather with co-location or lookup indexes.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'remap', label: 'KEYS REMAPPED', value: '0% (baseline)', tone: 'good' },
        { id: 'max-cpu', label: 'MAX SHARD CPU', value: '32%', tone: 'good' },
        { id: 'skew', label: 'WRITE SKEW', value: '< 4% even', tone: 'good' },
        { id: 'latency', label: 'QUERY P95', value: '16 ms', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeRouter({ bottomPill: 'ring · 150 vnodes' }),
        makeShard('shard-0', 'Shard 0', POS.s3_0, { meter: { value: 32 } }),
        makeShard('shard-1', 'Shard 1', POS.s3_1, { meter: { value: 32 } }),
        makeShard('shard-2', 'Shard 2', POS.s3_2, { meter: { value: 32 } })
      ],
      edges: [
        { id: 'u-router', from: 'users', to: 'router' },
        { id: 'r-s0', from: 'router', to: 'shard-0' },
        { id: 'r-s1', from: 'router', to: 'shard-1' },
        { id: 'r-s2', from: 'router', to: 'shard-2' },
        { id: 'ring-0-1', from: 'shard-0', to: 'shard-1', style: 'dashed' },
        { id: 'ring-1-2', from: 'shard-1', to: 'shard-2', style: 'dashed' },
        { id: 'ring-2-0', from: 'shard-2', to: 'shard-0', style: 'dashed' }
      ],
      flows: [
        { id: 'sb-in', edgeIds: ['u-router'], kind: 'request', ratePerSec: 1.4 },
        { id: 'sb-f0', edgeIds: ['r-s0'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.0 },
        { id: 'sb-f1', edgeIds: ['r-s1'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 'sb-f2', edgeIds: ['r-s2'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.66 }
      ]
    }
  ]
};
