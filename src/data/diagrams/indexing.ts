import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Origin-centered isometric coordinates verified for SVG viewBox="-415 -220 830 440"
// x = (gx - gy) * 44, y = (gx + gy) * 23
const POS = {
  // Primary left-to-right B-Tree & query path
  client: { gx: -3.0, gy: 3.45 }, // (-284, +10)
  btree: { gx: -1.2, gy: -0.75 }, // (-20, -45)
  heap: { gx: 3.85, gy: -1.45 }, // (+233, +55)
  calloutTopRight: { gx: -0.35, gy: -5.4 }, // (+222, -132)

  // Step 3 write fan-out (8 redundant indexes)
  heapMid: { gx: -0.15, gy: 1.65 }, // (-79, +35)
  idxA: { gx: -1.0, gy: -3.75 }, // (+121, -109)
  idxB: { gx: 3.0, gy: -2.8 }, // (+255, +5)
  idxC: { gx: 4.25, gy: 1.2 }, // (+134, +125)

  // Steps 6-9 LSM-Tree write/read/compaction/Bloom path
  walTop: { gx: -3.0, gy: -1.3 }, // (-75, -99)
  memBot: { gx: 0.75, gy: 2.3 }, // (-68, +70)
  memTop: { gx: -2.7, gy: -1.0 }, // (-75, -85)
  compBot: { gx: 1.4, gy: 2.75 }, // (-59, +95)
  bloomMid: { gx: -0.65, gy: 0.85 }, // (-66, +5)
  sst0: { gx: 0.6, gy: -3.85 }, // (+196, -75)
  sst1: { gx: 4.5, gy: -0.35 }, // (+213, +95)
  sstL0: { gx: -0.05, gy: -4.25 }, // (+185, -99)
  sstL1: { gx: 3.45, gy: -2.8 }, // (+275, +15)
  sstL2: { gx: 4.85, gy: 1.0 }, // (+169, +135)

  // Step 10 side-by-side comparison
  cmpBtreeNode: { gx: -4.25, gy: 0.55 }, // (-211, -85)
  cmpBtreeCard: { gx: -0.35, gy: 4.05 }, // (-194, +85)
  cmpLsmNode: { gx: 0.55, gy: -4.25 }, // (+211, -85)
  cmpLsmCard: { gx: 4.05, gy: -0.35 }, // (+194, +85)

  // Sandbox B-Tree positions
  sbBtree: { gx: -1.8, gy: -0.8 }, // (-44, -60)
  sbWal: { gx: -0.25, gy: -4.45 }, // (+185, -108)
  sbHeap: { gx: 3.9, gy: -1.0 } // (+216, +67)
};

function makeClient(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'client',
    kind: 'client',
    label: 'Order API',
    pos: POS.client,
    status: 'healthy',
    ...overrides
  };
}

function makeHeap(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'heap',
    kind: 'database',
    label: 'Heap Table\n50M rows',
    pos: POS.heap,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function computeIndexingSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const engine = String(state.engine ?? 'btree');
  const workload = String(state.workload ?? 'read-heavy');
  const secondaryIndexes = Math.max(1, Math.min(6, Number(state.secondaryIndexes ?? 2)));
  const bloomEnabled = Boolean(state.bloomEnabled ?? true);
  const coveringIndex = Boolean(state.coveringIndex ?? false);

  const isLsm = engine === 'lsm';
  const workloadPill =
    workload === 'write-heavy'
      ? '45k writes/s'
      : workload === 'point-miss'
        ? 'missing-key lookup'
        : '20k reads/s';

  if (!isLsm) {
    // B-Tree simulation
    const readMs =
      workload === 'read-heavy'
        ? (coveringIndex ? 3 : 7) + (secondaryIndexes >= 5 ? 1 : 0)
        : workload === 'write-heavy'
          ? (coveringIndex ? 8 : 16) + (secondaryIndexes - 1) * 3
          : coveringIndex
            ? 2
            : 5;

    const writeMs =
      workload === 'write-heavy'
        ? 18 + (secondaryIndexes - 1) * 14
        : 5 + (secondaryIndexes - 1) * 4;

    const diskIoPct =
      workload === 'write-heavy'
        ? Math.min(100, 48 + secondaryIndexes * 11)
        : workload === 'read-heavy'
          ? Math.min(95, (coveringIndex ? 18 : 34) + secondaryIndexes * 3)
          : Math.min(90, (coveringIndex ? 14 : 26) + secondaryIndexes * 2);

    const heapLoad =
      workload === 'write-heavy'
        ? Math.min(100, 42 + secondaryIndexes * 10)
        : coveringIndex
          ? 8
          : Math.min(85, 32 + secondaryIndexes * 2);

    const ampFactor = (1 + secondaryIndexes * 0.8).toFixed(1);
    const btreeOverloaded = diskIoPct >= 90;
    const btreeWarn = diskIoPct >= 70 && !btreeOverloaded;

    const nodes: DiagramNodeSpec[] = [
      makeClient({
        label: 'App\nTraffic',
        bottomPill: workloadPill
      }),
      {
        id: 'btree',
        kind: 'server',
        label: 'B-Tree\nIndexes',
        pos: POS.sbBtree,
        tone: 'blue',
        status: btreeOverloaded ? 'overloaded' : btreeWarn ? 'warning' : 'healthy',
        meter: { value: diskIoPct },
        badge: btreeOverloaded
          ? { text: `${secondaryIndexes} trees · page splits`, tone: 'danger' }
          : coveringIndex && workload !== 'write-heavy'
            ? { text: 'index-only scan', tone: 'ok' }
            : {
                text: secondaryIndexes === 1 ? '1 B-Tree index' : `${secondaryIndexes} B-Tree indexes`,
                tone: secondaryIndexes >= 5 ? 'warn' : 'ok'
              },
        bottomPill: coveringIndex ? 'INCLUDE cols' : 'Root → Branch → Leaf'
      },
      {
        id: 'wal',
        kind: 'queue',
        label: 'WAL\nJournal',
        pos: POS.sbWal,
        tone: 'amber',
        status: workload === 'write-heavy' && secondaryIndexes >= 4 ? 'warning' : 'healthy',
        badge:
          workload === 'write-heavy'
            ? { text: 'fsync + page log', tone: 'warn' }
            : { text: 'append WAL', tone: 'neutral' }
      },
      {
        id: 'heap',
        kind: 'database',
        label: 'Heap Table\n(Disk)',
        pos: POS.sbHeap,
        tone: 'violet',
        status: heapLoad >= 90 ? 'overloaded' : heapLoad >= 70 ? 'warning' : 'healthy',
        meter: { value: heapLoad },
        badge:
          coveringIndex && workload !== 'write-heavy'
            ? { text: '0 heap fetches', tone: 'ok' }
            : workload === 'write-heavy'
              ? { text: 'random 8KB writes', tone: heapLoad >= 90 ? 'danger' : 'warn' }
              : { text: 'row lookup', tone: 'neutral' }
      }
    ];

    const edges: DiagramEdgeSpec[] = [
      { id: 'c-bt', from: 'client', to: 'btree', bidirectional: workload !== 'write-heavy' },
      {
        id: 'c-wal',
        from: 'client',
        to: 'wal',
        style: workload === 'write-heavy' ? 'solid' : 'dashed'
      },
      {
        id: 'bt-heap',
        from: 'btree',
        to: 'heap',
        style: coveringIndex && workload !== 'write-heavy' ? 'dashed' : 'solid',
        label:
          coveringIndex && workload !== 'write-heavy'
            ? 'skipped'
            : workload === 'write-heavy'
              ? `${secondaryIndexes}× updates`
              : 'fetch row'
      }
    ];

    const flows: PacketFlowSpec[] = [
      {
        id: 'sb-bt-in',
        edgeIds: ['c-bt'],
        kind: workload === 'write-heavy' ? 'heavy' : 'request',
        ratePerSec: workload === 'write-heavy' ? 1.4 : 1.1
      }
    ];

    if (workload === 'write-heavy') {
      flows.push(
        { id: 'sb-bt-wal', edgeIds: ['c-wal'], kind: 'event', ratePerSec: 1.2, phaseOffset: 0.2 },
        { id: 'sb-bt-heap', edgeIds: ['bt-heap'], kind: 'heavy', ratePerSec: 0.7 + secondaryIndexes * 0.16, phaseOffset: 0.4 }
      );
      if (diskIoPct >= 92) {
        flows.push({
          id: 'sb-bt-stall',
          edgeIds: ['bt-heap'],
          kind: 'fail',
          ratePerSec: 0.7,
          failAtProgress: 0.88,
          phaseOffset: 0.65
        });
      }
    } else if (!coveringIndex) {
      flows.push({
        id: 'sb-bt-read-heap',
        edgeIds: ['bt-heap'],
        kind: workload === 'point-miss' ? 'cache-miss' : 'response',
        ratePerSec: 0.85,
        phaseOffset: 0.45
      });
    } else {
      flows.push({
        id: 'sb-bt-cover',
        edgeIds: ['c-bt'],
        kind: 'cache-hit',
        ratePerSec: 1.2,
        phaseOffset: 0.5
      });
    }

    const metrics: MetricCardSpec[] = [
      {
        id: 'read-p95',
        label: 'READ P95',
        value: `${readMs} ms`,
        tone: readMs <= 8 ? 'good' : readMs <= 20 ? 'warn' : 'bad'
      },
      {
        id: 'write-p95',
        label: 'WRITE P95',
        value: `${writeMs} ms`,
        tone: writeMs <= 14 ? 'good' : writeMs <= 38 ? 'warn' : 'bad'
      },
      {
        id: 'disk-io',
        label: 'DISK IOPS',
        value: `${diskIoPct}%`,
        tone: diskIoPct >= 88 ? 'bad' : diskIoPct >= 68 ? 'warn' : 'good'
      },
      {
        id: 'storage-amp',
        label: 'WRITE AMP',
        value: `${ampFactor}× write`,
        tone: secondaryIndexes >= 5 ? 'bad' : secondaryIndexes >= 3 ? 'warn' : 'good'
      }
    ];

    return { nodes, edges, flows, metrics };
  }

  // LSM-Tree simulation
  const readMs =
    workload === 'point-miss'
      ? bloomEnabled
        ? 4
        : 42
      : workload === 'write-heavy'
        ? (bloomEnabled ? 14 : 32) + (secondaryIndexes - 1) * 2
        : (bloomEnabled ? 9 : 24) + (secondaryIndexes - 1) * 2;

  const writeMs =
    workload === 'write-heavy'
      ? 3 + (secondaryIndexes - 1)
      : 2 + Math.floor((secondaryIndexes - 1) / 2);

  const diskIoPct =
    workload === 'point-miss'
      ? bloomEnabled
        ? Math.min(60, 16 + secondaryIndexes * 2)
        : Math.min(98, 84 + secondaryIndexes * 3)
      : workload === 'write-heavy'
        ? Math.min(86, 34 + secondaryIndexes * 5)
        : bloomEnabled
          ? Math.min(72, 28 + secondaryIndexes * 3)
          : Math.min(92, 62 + secondaryIndexes * 4);

  const sstLoad =
    workload === 'point-miss' && bloomEnabled
      ? 8
      : Math.min(96, diskIoPct);

  const ampFactor = (2.0 + secondaryIndexes * 0.5).toFixed(1);

  const nodes: DiagramNodeSpec[] = [
    makeClient({
      label: 'App\nTraffic',
      bottomPill: workloadPill
    }),
    {
      id: 'memtable',
      kind: 'cache',
      label: 'MemTable\n+ WAL',
      pos: POS.memTop,
      tone: 'green',
      status: 'healthy',
      meter: { value: workload === 'write-heavy' ? 46 + secondaryIndexes * 4 : 24 },
      badge:
        workload === 'write-heavy'
          ? { text: 'sequential RAM write', tone: 'ok' }
          : { text: 'RAM lookup first', tone: 'ok' }
    },
    {
      id: 'bloom',
      kind: 'gateway',
      label: 'Bloom\nFilters',
      pos: POS.memBot,
      tone: 'teal',
      status: bloomEnabled ? 'healthy' : 'down',
      badge: !bloomEnabled
        ? { text: 'Bloom off', tone: 'danger' }
        : workload === 'point-miss'
          ? { text: 'skips 99% disk reads', tone: 'ok' }
          : { text: 'O(k) SSTable guard', tone: 'ok' }
    },
    {
      id: 'sst0',
      kind: 'database',
      label: 'SSTable L0\n(Disk)',
      pos: POS.sst0,
      tone: 'violet',
      status: sstLoad >= 88 ? 'overloaded' : sstLoad >= 68 ? 'warning' : 'healthy',
      meter: { value: sstLoad },
      badge:
        workload === 'write-heavy'
          ? { text: 'sequential flush', tone: 'ok' }
          : workload === 'point-miss' && bloomEnabled
            ? { text: 'skipped by Bloom', tone: 'ok' }
            : { text: 'level scan', tone: sstLoad >= 80 ? 'danger' : 'warn' }
    },
    {
      id: 'sst1',
      kind: 'database',
      label: 'SSTable L1–L2\nCompacted',
      pos: POS.sst1,
      tone: 'stone',
      status: !bloomEnabled && workload === 'point-miss' ? 'overloaded' : 'healthy',
      badge:
        workload === 'write-heavy'
          ? { text: 'bg compaction', tone: 'warn' }
          : workload === 'point-miss' && bloomEnabled
            ? { text: '0 disk seeks', tone: 'ok' }
            : { text: 'multi-level read', tone: bloomEnabled ? 'neutral' : 'danger' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'c-mem', from: 'client', to: 'memtable' },
    {
      id: 'c-bloom',
      from: 'client',
      to: 'bloom',
      style: workload === 'write-heavy' ? 'dashed' : bloomEnabled ? 'solid' : 'severed'
    },
    {
      id: 'mem-sst0',
      from: 'memtable',
      to: 'sst0',
      style: workload === 'write-heavy' ? 'solid' : 'dashed',
      label: workload === 'write-heavy' ? 'seq flush' : undefined
    },
    {
      id: 'bloom-sst0',
      from: 'bloom',
      to: 'sst0',
      style: bloomEnabled && workload === 'point-miss' ? 'dashed' : 'solid'
    },
    {
      id: 'sst0-sst1',
      from: 'sst0',
      to: 'sst1',
      style: workload === 'point-miss' && bloomEnabled ? 'dashed' : 'solid',
      label: workload === 'write-heavy' ? 'merge L0→L1' : undefined
    }
  ];

  const flows: PacketFlowSpec[] = [];
  if (workload === 'write-heavy') {
    flows.push(
      { id: 'sb-lsm-w', edgeIds: ['c-mem'], kind: 'event', ratePerSec: 1.5 },
      { id: 'sb-lsm-flush', edgeIds: ['mem-sst0', 'sst0-sst1'], kind: 'cache-hit', ratePerSec: 0.75, phaseOffset: 0.35 }
    );
  } else if (workload === 'point-miss' && bloomEnabled) {
    flows.push(
      { id: 'sb-lsm-in', edgeIds: ['c-bloom'], kind: 'request', ratePerSec: 1.2 },
      { id: 'sb-lsm-skip', edgeIds: ['c-bloom'], kind: 'cache-hit', ratePerSec: 1.1, phaseOffset: 0.5 }
    );
  } else if (workload === 'point-miss' && !bloomEnabled) {
    flows.push(
      { id: 'sb-lsm-miss1', edgeIds: ['c-mem', 'mem-sst0', 'sst0-sst1'], kind: 'cache-miss', ratePerSec: 1.3 },
      { id: 'sb-lsm-fail', edgeIds: ['sst0-sst1'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.9, phaseOffset: 0.4 }
    );
  } else {
    flows.push(
      { id: 'sb-lsm-r1', edgeIds: ['c-mem'], kind: 'cache-hit', ratePerSec: 0.9 },
      {
        id: 'sb-lsm-r2',
        edgeIds: bloomEnabled ? ['c-bloom', 'bloom-sst0'] : ['c-mem', 'mem-sst0', 'sst0-sst1'],
        kind: bloomEnabled ? 'request' : 'cache-miss',
        ratePerSec: bloomEnabled ? 0.75 : 1.15,
        phaseOffset: 0.35
      }
    );
  }

  const metrics: MetricCardSpec[] = [
    {
      id: 'read-p95',
      label: 'READ P95',
      value: `${readMs} ms`,
      tone: readMs <= 10 ? 'good' : readMs <= 24 ? 'warn' : 'bad'
    },
    {
      id: 'write-p95',
      label: 'WRITE P95',
      value: `${writeMs} ms`,
      tone: writeMs <= 10 ? 'good' : writeMs <= 24 ? 'warn' : 'bad'
    },
    {
      id: 'disk-io',
      label: 'DISK IOPS',
      value: `${diskIoPct}%`,
      tone: diskIoPct >= 88 ? 'bad' : diskIoPct >= 68 ? 'warn' : 'good'
    },
    {
      id: 'storage-amp',
      label: 'COMPACTION AMP',
      value: `${ampFactor}× compact`,
      tone: secondaryIndexes >= 5 ? 'warn' : 'neutral'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const INDEXING_DIAGRAM: LessonDiagramSpec = {
  slug: 'indexing',
  legend: ['request', 'heavy', 'cache-hit', 'cache-miss', 'event', 'fail'],
  sandbox: {
    hint: 'Compare B-Tree vs LSM-Tree under read-heavy, write-heavy, and missing-key workloads.',
    initialState: {
      engine: 'btree',
      workload: 'read-heavy',
      secondaryIndexes: 2,
      bloomEnabled: true,
      coveringIndex: false
    },
    controls: [
      {
        id: 'engine',
        kind: 'select',
        label: 'Storage Engine',
        options: [
          { value: 'btree', label: 'B-Tree (Postgres)' },
          { value: 'lsm', label: 'LSM-Tree (RocksDB)' }
        ],
        defaultValue: 'btree'
      },
      {
        id: 'workload',
        kind: 'select',
        label: 'Workload',
        options: [
          { value: 'read-heavy', label: 'Read-Heavy OLTP' },
          { value: 'write-heavy', label: 'Write-Heavy Ingest' },
          { value: 'point-miss', label: 'Missing-Key Point Lookup' }
        ],
        defaultValue: 'read-heavy'
      },
      {
        id: 'secondaryIndexes',
        kind: 'stepper',
        label: 'Secondary Indexes',
        min: 1,
        max: 6,
        defaultValue: 2
      },
      {
        id: 'bloomEnabled',
        kind: 'toggle',
        label: 'Bloom Filters (LSM)',
        defaultValue: true
      },
      {
        id: 'coveringIndex',
        kind: 'toggle',
        label: 'Covering Index (B-Tree)',
        defaultValue: false
      }
    ],
    computeScene: computeIndexingSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Full table scan
    {
      step: 1,
      shortLabel: 'Full table scan',
      badge: 'PROBLEM',
      title: 'No index forces a 420,000-page sequential scan',
      summary: [
        "Every query for WHERE tenant_id = 42 AND status = 'PAID' scans the entire 50M-row orders heap table page by page.",
        'Reading 420,000 disk pages pegs storage IOPS at 98% and drags p95 latency to 2.4 s.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'A query that feels instant on 10,000 dev rows turns into an O(N) outage once the table crosses tens of millions of rows.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'read-p95', label: 'READ P95', value: '2.4 s', tone: 'bad' },
        { id: 'pages', label: 'PAGES READ', value: '420,000', tone: 'bad' },
        { id: 'disk-io', label: 'DISK IOPS', value: '98%', tone: 'bad' },
        { id: 'scan-type', label: 'PLAN', value: 'Seq Scan', tone: 'bad' }
      ],
      nodes: [
        makeClient({ bottomPill: "tenant=42 · status='PAID'" }),
        makeHeap({
          status: 'overloaded',
          meter: { value: 98 },
          badge: { text: 'Seq Scan · 420k pages', tone: 'danger' }
        }),
        {
          id: 'scan-card',
          kind: 'callout-card',
          label: 'EXPLAIN ANALYZE',
          pos: POS.calloutTopRight,
          cardLines: [
            { text: 'Seq Scan on orders  (O(N))', highlight: true },
            { text: 'Rows Removed: 49,998,400' },
            { text: 'Shared Buffers Read: 420k' }
          ]
        }
      ],
      edges: [
        { id: 'c-heap', from: 'client', to: 'heap', label: 'full table scan' }
      ],
      flows: [
        { id: 's1-scan', edgeIds: ['c-heap'], kind: 'heavy', ratePerSec: 1.5 },
        { id: 's1-fail', edgeIds: ['c-heap'], kind: 'fail', ratePerSec: 0.45, failAtProgress: 0.9, phaseOffset: 0.5 }
      ]
    },

    // STEP 2 — SOLUTION: B-Tree index
    {
      step: 2,
      shortLabel: 'B-Tree index',
      badge: 'SOLUTION',
      title: 'A B-Tree jumps straight to the row in 3 page hops',
      summary: [
        'A balanced B-Tree stores sorted keys across wide 8 KB pages with high fan-out (~500 children per node).',
        'Even at 50 million rows, Root → Branch → Leaf takes just 3 page hops (O(log N)), slashing p95 latency from 2.4 s to 6 ms.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why so shallow?',
        text: 'With a branching factor of ~500, a 3-level B-Tree already indexes up to 500³ = 125 million keys, and the root + branch pages stay hot in RAM.'
      },
      changes: [
        { op: '+', text: 'B-Tree index (Root → Branch → Leaf)' },
        { op: '~', text: 'Pages read 420,000 → 4 (3 tree + 1 heap)' },
        { op: '~', text: 'p95 latency 2.4 s → 6 ms, Disk IOPS 98% → 16%' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'read-p95', label: 'READ P95', value: '6 ms', tone: 'good' },
        { id: 'pages', label: 'PAGES READ', value: '4 pages', tone: 'good' },
        { id: 'disk-io', label: 'DISK IOPS', value: '16%', tone: 'good' },
        { id: 'scan-type', label: 'PLAN', value: 'Index Scan', tone: 'good' }
      ],
      nodes: [
        makeClient({ bottomPill: 'tenant_id = 42' }),
        {
          id: 'btree',
          kind: 'server',
          label: 'B-Tree\nIndex',
          pos: POS.btree,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '3 page hops · O(log N)', tone: 'ok' },
          bottomPill: 'Root → Branch → Leaf'
        },
        makeHeap({
          meter: { value: 16 },
          badge: { text: '1 TID row fetch', tone: 'ok' }
        })
      ],
      edges: [
        { id: 'c-bt', from: 'client', to: 'btree', bidirectional: true },
        { id: 'bt-heap', from: 'btree', to: 'heap', label: 'TID pointer' }
      ],
      flows: [
        { id: 's2-in', edgeIds: ['c-bt'], kind: 'request', ratePerSec: 1.1 },
        { id: 's2-hop', edgeIds: ['bt-heap'], kind: 'cache-hit', ratePerSec: 0.9, phaseOffset: 0.35 }
      ]
    },

    // STEP 3 — PROBLEM: Write overhead from redundant indexes
    {
      step: 3,
      shortLabel: 'Write overhead',
      badge: 'PROBLEM',
      title: 'Eight redundant indexes multiply every write',
      summary: [
        'Teams keep adding single-column and overlapping indexes to fix individual slow endpoints until the hot orders table has 8 B-Trees.',
        'Every INSERT or UPDATE now updates the heap, WAL, and all 8 trees — triggering page splits and jumping write latency 5×.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Indexes are never free: each extra B-Tree adds write amplification, WAL volume, vacuum work, and RAM competition in shared_buffers.'
      },
      changes: [
        { op: '+', text: '8 overlapping B-Tree indexes on orders' },
        { op: '~', text: 'Write latency 8 ms → 41 ms (5× slower)' },
        { op: '~', text: 'Write amplification 1.8× → 7.4×' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-p95', label: 'WRITE P95', value: '41 ms', tone: 'bad' },
        { id: 'indexes', label: 'INDEXES', value: '8 B-Trees', tone: 'bad' },
        { id: 'disk-io', label: 'DISK IOPS', value: '89%', tone: 'bad' },
        { id: 'write-amp', label: 'WRITE AMP', value: '7.4×', tone: 'bad' }
      ],
      nodes: [
        makeClient({ label: 'Write API', bottomPill: 'INSERT / UPDATE' }),
        {
          id: 'heap-mid',
          kind: 'database',
          label: 'Heap +\nWAL',
          pos: POS.heapMid,
          tone: 'violet',
          status: 'overloaded',
          meter: { value: 89 },
          badge: { text: '8× index fan-out', tone: 'danger' }
        },
        {
          id: 'idx-a',
          kind: 'server',
          label: 'B-Tree\n#1–#3',
          pos: POS.idxA,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'page splits', tone: 'danger' }
        },
        {
          id: 'idx-b',
          kind: 'server',
          label: 'B-Tree\n#4–#6',
          pos: POS.idxB,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'dirty pages', tone: 'warn' }
        },
        {
          id: 'idx-c',
          kind: 'server',
          label: 'B-Tree\n#7–#8',
          pos: POS.idxC,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'redundant keys', tone: 'warn' }
        }
      ],
      edges: [
        { id: 'c-hm', from: 'client', to: 'heap-mid' },
        { id: 'hm-a', from: 'heap-mid', to: 'idx-a' },
        { id: 'hm-b', from: 'heap-mid', to: 'idx-b' },
        { id: 'hm-c', from: 'heap-mid', to: 'idx-c' }
      ],
      flows: [
        { id: 's3-in', edgeIds: ['c-hm'], kind: 'heavy', ratePerSec: 1.3 },
        { id: 's3-a', edgeIds: ['hm-a'], kind: 'heavy', ratePerSec: 1.1, phaseOffset: 0.1 },
        { id: 's3-b', edgeIds: ['hm-b'], kind: 'heavy', ratePerSec: 1.1, phaseOffset: 0.4 },
        { id: 's3-c', edgeIds: ['hm-c'], kind: 'heavy', ratePerSec: 1.1, phaseOffset: 0.7 },
        { id: 's3-fail', edgeIds: ['hm-a'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.88, phaseOffset: 0.25 }
      ]
    },

    // STEP 4 — TECHNIQUE: Composite index & leftmost-prefix rule
    {
      step: 4,
      shortLabel: 'Composite order',
      badge: 'TECHNIQUE',
      title: 'Order composite keys by equality first, range last',
      summary: [
        'One composite index on (tenant_id, status, created_at) replaces multiple single-column trees by sorting keys left to right.',
        'Equality filters narrow straight to a tight leaf slice before the created_at range scan — but querying status alone breaks the leftmost prefix and skips the index.'
      ],
      callout: {
        kind: 'insight',
        label: 'Leftmost-prefix rule',
        text: 'An index on (A, B, C) accelerates queries filtering (A), (A, B), or (A, B, C) — never (B) or (C) alone.'
      },
      changes: [
        { op: '-', text: 'Drop redundant single-column indexes' },
        { op: '+', text: 'Composite index (tenant_id, status, created_at)' },
        { op: '~', text: 'Write amp 7.4× → 2.2×, write p95 → 10 ms' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'read-p95', label: 'READ P95', value: '5 ms', tone: 'good' },
        { id: 'write-p95', label: 'WRITE P95', value: '10 ms', tone: 'good' },
        { id: 'write-amp', label: 'WRITE AMP', value: '2.2×', tone: 'good' },
        { id: 'scan-type', label: 'PREFIX', value: 'Eq → Range', tone: 'good' }
      ],
      nodes: [
        makeClient({ bottomPill: "tenant=42 · PAID · >= May" }),
        {
          id: 'btree',
          kind: 'server',
          label: 'Composite\nB-Tree',
          pos: POS.btree,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '(tenant, status, created_at)', tone: 'ok' },
          bottomPill: 'equality first · range last'
        },
        makeHeap({
          meter: { value: 20 },
          badge: { text: 'tight leaf slice', tone: 'ok' }
        }),
        {
          id: 'prefix-card',
          kind: 'callout-card',
          label: 'Leftmost-Prefix Match',
          pos: POS.calloutTopRight,
          cardLines: [
            { text: '✓ tenant_id + status + created_at', highlight: true },
            { text: '✓ tenant_id + status' },
            { text: '✗ status only → skips index!' }
          ]
        }
      ],
      edges: [
        { id: 'c-bt', from: 'client', to: 'btree', bidirectional: true },
        { id: 'bt-heap', from: 'btree', to: 'heap', label: 'matched TIDs' }
      ],
      flows: [
        { id: 's4-in', edgeIds: ['c-bt'], kind: 'request', ratePerSec: 1.1 },
        { id: 's4-ok', edgeIds: ['bt-heap'], kind: 'cache-hit', ratePerSec: 0.8, phaseOffset: 0.4 }
      ]
    },

    // STEP 5 — TECHNIQUE: Covering Index (Index-Only Scan)
    {
      step: 5,
      shortLabel: 'Covering scan',
      badge: 'TECHNIQUE',
      title: 'Answer queries directly from index leaves with INCLUDE',
      summary: [
        'Adding INCLUDE (total_cents) stores the selected payload column right inside the B-Tree leaf pages without bloating internal branch nodes.',
        'Postgres switches to an Index-Only Scan and skips random heap fetches completely, dropping read p95 to 2 ms.'
      ],
      callout: {
        kind: 'tip',
        label: 'Postgres visibility map',
        text: 'Index-Only Scans skip the heap only when autovacuum keeps the table visibility map up to date — monitor heap fetches in EXPLAIN (ANALYZE, BUFFERS).'
      },
      changes: [
        { op: '+', text: 'INCLUDE (total_cents) on composite index' },
        { op: '~', text: 'Plan: Index Scan → Index-Only Scan (0 heap hops)' },
        { op: '~', text: 'Read p95 5 ms → 2 ms' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'read-p95', label: 'READ P95', value: '2 ms', tone: 'good' },
        { id: 'heap-hops', label: 'HEAP FETCHES', value: '0', tone: 'good' },
        { id: 'disk-io', label: 'DISK IOPS', value: '7%', tone: 'good' },
        { id: 'scan-type', label: 'PLAN', value: 'Index-Only', tone: 'good' }
      ],
      nodes: [
        makeClient({ bottomPill: 'SELECT total_cents' }),
        {
          id: 'btree',
          kind: 'server',
          label: 'Covering\nB-Tree',
          pos: POS.btree,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'INCLUDE (total_cents)', tone: 'ok' },
          bottomPill: 'Index-Only Scan · 2 ms'
        },
        makeHeap({
          status: 'idle',
          meter: { value: 6 },
          badge: { text: '0 heap hops', tone: 'ok' }
        }),
        {
          id: 'cover-card',
          kind: 'callout-card',
          label: 'Leaf Page Payload',
          pos: POS.calloutTopRight,
          cardLines: [
            { text: 'Keys: (tenant_id, status, created_at)' },
            { text: 'Payload: INCLUDE (total_cents)', highlight: true },
            { text: 'Heap random I/O eliminated' }
          ]
        }
      ],
      edges: [
        { id: 'c-bt', from: 'client', to: 'btree', bidirectional: true },
        { id: 'bt-heap', from: 'btree', to: 'heap', style: 'dashed', label: 'skipped' }
      ],
      flows: [
        { id: 's5-in', edgeIds: ['c-bt'], kind: 'cache-hit', ratePerSec: 1.3 }
      ]
    },

    // STEP 6 — PROBLEM: Write-heavy wall on B-Tree
    {
      step: 6,
      shortLabel: 'Write I/O wall',
      badge: 'PROBLEM',
      title: '45k events/s hits the B-Tree random-I/O wall',
      summary: [
        'Switch to a high-ingest telemetry stream writing 45,000 random keys per second into a B-Tree engine.',
        'Updating scattered 8 KB leaf pages in place plus WAL fsyncs saturates disk IOPS at 96% and stalls ingest latency at 185 ms.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why B-Trees stall here',
        text: 'Random UUID or device keys scatter writes across thousands of disk pages, forcing expensive read-modify-write page I/O and frequent splits.'
      },
      changes: [
        { op: '+', text: '45,000 writes/s telemetry ingest stream' },
        { op: '~', text: 'Disk IOPS 7% → 96% (random page writes)' },
        { op: '~', text: 'Write p95 jumps to 185 ms' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'write-rps', label: 'WRITES / S', value: '45,000', tone: 'warn' },
        { id: 'write-p95', label: 'WRITE P95', value: '185 ms', tone: 'bad' },
        { id: 'disk-io', label: 'DISK IOPS', value: '96%', tone: 'bad' },
        { id: 'io-pattern', label: 'DISK PATTERN', value: 'Random 8KB', tone: 'bad' }
      ],
      nodes: [
        makeClient({ label: 'Telemetry\nIngest', bottomPill: '45k events/s' }),
        {
          id: 'wal',
          kind: 'queue',
          label: 'WAL\nLog',
          pos: POS.walTop,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'WAL sync queue', tone: 'warn' }
        },
        {
          id: 'btree-disk',
          kind: 'database',
          label: 'B-Tree\nDisk Pages',
          pos: POS.heap,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 96 },
          badge: { text: 'random page splits', tone: 'danger' }
        },
        {
          id: 'wall-card',
          kind: 'callout-card',
          label: 'In-Place Update Cost',
          pos: POS.calloutTopRight,
          cardLines: [
            { text: 'Write 120 B row → dirty 8 KB page', highlight: true },
            { text: 'Random seeks across 100k+ pages' },
            { text: 'IOPS pegged at 96%' }
          ]
        }
      ],
      edges: [
        { id: 'c-wal', from: 'client', to: 'wal' },
        { id: 'c-btd', from: 'client', to: 'btree-disk', label: 'random 8KB I/O' }
      ],
      flows: [
        { id: 's6-wal', edgeIds: ['c-wal'], kind: 'event', ratePerSec: 1.3 },
        { id: 's6-rand', edgeIds: ['c-btd'], kind: 'heavy', ratePerSec: 1.6, phaseOffset: 0.2 },
        { id: 's6-fail', edgeIds: ['c-btd'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.9, phaseOffset: 0.6 }
      ]
    },

    // STEP 7 — SOLUTION: LSM-Tree write path
    {
      step: 7,
      shortLabel: 'LSM-Tree',
      badge: 'SOLUTION',
      title: 'LSM-Trees turn random writes into sequential I/O',
      summary: [
        'Engines like RocksDB and Cassandra append every write to a sequential WAL and insert it into an in-memory sorted MemTable.',
        'When the MemTable fills, it flushes sequentially to immutable SSTable files on disk — cutting write p95 from 185 ms to 4 ms.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Never overwrite disk pages in place: sequential appends exploit full SSD/NVMe bandwidth and eliminate page splits.'
      },
      changes: [
        { op: '+', text: 'In-memory MemTable + sequential WAL' },
        { op: '+', text: 'Immutable SSTable flushes (L0 → L1)' },
        { op: '~', text: 'Write p95 185 ms → 4 ms, Disk IOPS 96% → 38%' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'write-rps', label: 'WRITES / S', value: '45,000', tone: 'good' },
        { id: 'write-p95', label: 'WRITE P95', value: '4 ms', tone: 'good' },
        { id: 'disk-io', label: 'DISK IOPS', value: '38%', tone: 'good' },
        { id: 'io-pattern', label: 'DISK PATTERN', value: 'Sequential', tone: 'good' }
      ],
      nodes: [
        makeClient({ label: 'Telemetry\nIngest', bottomPill: '45k events/s' }),
        {
          id: 'wal',
          kind: 'queue',
          label: 'Append\nWAL',
          pos: POS.walTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'append-only', tone: 'ok' }
        },
        {
          id: 'memtable',
          kind: 'cache',
          label: 'MemTable\n(RAM)',
          pos: POS.memBot,
          tone: 'green',
          status: 'healthy',
          meter: { value: 44 },
          badge: { text: 'sorted in RAM', tone: 'ok' }
        },
        {
          id: 'sst0',
          kind: 'database',
          label: 'SSTable L0\n(Disk)',
          pos: POS.sst0,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'immutable flush', tone: 'ok' }
        },
        {
          id: 'sst1',
          kind: 'database',
          label: 'SSTable L1\n(Disk)',
          pos: POS.sst1,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'sorted runs', tone: 'neutral' }
        }
      ],
      edges: [
        { id: 'c-wal', from: 'client', to: 'wal' },
        { id: 'c-mem', from: 'client', to: 'memtable' },
        { id: 'mem-sst0', from: 'memtable', to: 'sst0', label: 'seq flush' },
        { id: 'sst0-sst1', from: 'sst0', to: 'sst1', style: 'dashed', label: 'merge' }
      ],
      flows: [
        { id: 's7-wal', edgeIds: ['c-wal'], kind: 'event', ratePerSec: 1.4 },
        { id: 's7-mem', edgeIds: ['c-mem'], kind: 'cache-hit', ratePerSec: 1.4, phaseOffset: 0.15 },
        { id: 's7-flush', edgeIds: ['mem-sst0', 'sst0-sst1'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.45 }
      ]
    },

    // STEP 8 — TRADE-OFF: Read amplification & compaction
    {
      step: 8,
      shortLabel: 'LSM compaction',
      badge: 'TRADE-OFF',
      title: 'Fast writes shift the bill to reads and compaction',
      summary: [
        'Because updates append rather than overwrite, a point lookup may have to check the MemTable plus multiple SSTable levels — especially for nonexistent keys (read p95 = 38 ms).',
        'Meanwhile, background compaction continuously merges and deduplicates SSTables, burning extra CPU and disk bandwidth.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'If writes outpace background compaction, L0 files pile up and trigger a compaction stall that throttles foreground writes.'
      },
      changes: [
        { op: '~', text: 'Point reads check MemTable + L0 + L1 + L2' },
        { op: '~', text: 'Background compaction burns 68% I/O, read p95 → 38 ms' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'read-p95', label: 'READ P95', value: '38 ms', tone: 'bad' },
        { id: 'write-p95', label: 'WRITE P95', value: '5 ms', tone: 'good' },
        { id: 'disk-io', label: 'COMPACTION I/O', value: '68%', tone: 'warn' },
        { id: 'read-amp', label: 'READ AMP', value: '4 levels', tone: 'bad' }
      ],
      nodes: [
        makeClient({ label: 'Read\nQuery', bottomPill: 'GET key=missing_99' }),
        {
          id: 'memtable',
          kind: 'cache',
          label: 'MemTable\n(RAM)',
          pos: POS.memTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: '1. miss in RAM', tone: 'neutral' }
        },
        {
          id: 'compactor',
          kind: 'orchestrator',
          label: 'Compaction\nWorker',
          pos: POS.compBot,
          tone: 'amber',
          status: 'warning',
          meter: { value: 68 },
          badge: { text: 'merging L0→L2', tone: 'warn' }
        },
        {
          id: 'sst0',
          kind: 'database',
          label: 'SSTable\nL0',
          pos: POS.sstL0,
          tone: 'rose',
          status: 'warning',
          badge: { text: '2. check L0', tone: 'warn' }
        },
        {
          id: 'sst1',
          kind: 'database',
          label: 'SSTable\nL1',
          pos: POS.sstL1,
          tone: 'rose',
          status: 'warning',
          badge: { text: '3. check L1', tone: 'warn' }
        },
        {
          id: 'sst2',
          kind: 'database',
          label: 'SSTable\nL2',
          pos: POS.sstL2,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '4. miss on disk', tone: 'danger' }
        }
      ],
      edges: [
        { id: 'c-mem', from: 'client', to: 'memtable' },
        { id: 'mem-l0', from: 'memtable', to: 'sst0' },
        { id: 'l0-l1', from: 'sst0', to: 'sst1' },
        { id: 'l1-l2', from: 'sst1', to: 'sst2' },
        { id: 'cmp-l1', from: 'compactor', to: 'sst1', style: 'dashed' },
        { id: 'cmp-l2', from: 'compactor', to: 'sst2', style: 'dashed' }
      ],
      flows: [
        { id: 's8-miss', edgeIds: ['c-mem', 'mem-l0', 'l0-l1', 'l1-l2'], kind: 'cache-miss', ratePerSec: 1.2 },
        { id: 's8-cmp', edgeIds: ['cmp-l1'], kind: 'heavy', ratePerSec: 0.7, phaseOffset: 0.3 },
        { id: 's8-cmp2', edgeIds: ['cmp-l2'], kind: 'heavy', ratePerSec: 0.7, phaseOffset: 0.65 }
      ]
    },

    // STEP 9 — TECHNIQUE: Per-SSTable Bloom Filters
    {
      step: 9,
      shortLabel: 'Bloom filters',
      badge: 'TECHNIQUE',
      title: 'Per-SSTable Bloom filters skip disk seeks in O(k)',
      summary: [
        'Each SSTable keeps a compact bit-array Bloom filter in RAM (~10 bits per key for a ~1% false-positive rate).',
        'Nonexistent keys are rejected in memory with zero false negatives, slashing point-miss read p95 from 38 ms to 4 ms.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why 10 bits/key is magic',
        text: 'With 10 bits per key, 99% of unnecessary SSTable disk reads vanish in RAM — though range scans (BETWEEN) still bypass Bloom filters.'
      },
      changes: [
        { op: '+', text: 'In-memory Bloom filter per SSTable' },
        { op: '~', text: 'Point-miss read p95 38 ms → 4 ms' },
        { op: '~', text: 'Read amplification 4 levels → 0 disk seeks' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'read-p95', label: 'READ P95', value: '4 ms', tone: 'good' },
        { id: 'write-p95', label: 'WRITE P95', value: '5 ms', tone: 'good' },
        { id: 'disk-io', label: 'DISK SEEKS', value: '0 seeks', tone: 'good' },
        { id: 'fp-rate', label: 'FALSE POS', value: '~1%', tone: 'good' }
      ],
      nodes: [
        makeClient({ label: 'Read\nQuery', bottomPill: 'GET key=missing_99' }),
        {
          id: 'bloom',
          kind: 'gateway',
          label: 'Bloom\nFilters',
          pos: POS.bloomMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '10 bits/key · O(k)', tone: 'ok' },
          bottomPill: 'not in L0 or L1 → 404'
        },
        {
          id: 'memtable',
          kind: 'cache',
          label: 'MemTable\n(RAM)',
          pos: POS.sstL0,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'RAM check', tone: 'ok' }
        },
        {
          id: 'sst0',
          kind: 'database',
          label: 'SSTable\nL0',
          pos: POS.sstL1,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'skipped', tone: 'ok' }
        },
        {
          id: 'sst1',
          kind: 'database',
          label: 'SSTable\nL1–L2',
          pos: POS.sstL2,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'skipped', tone: 'ok' }
        }
      ],
      edges: [
        { id: 'c-bl', from: 'client', to: 'bloom', bidirectional: true },
        { id: 'bl-mem', from: 'bloom', to: 'memtable', style: 'dashed' },
        { id: 'bl-s0', from: 'bloom', to: 'sst0', style: 'dashed', label: '0 seeks' },
        { id: 'bl-s1', from: 'bloom', to: 'sst1', style: 'dashed', label: '0 seeks' }
      ],
      flows: [
        { id: 's9-in', edgeIds: ['c-bl'], kind: 'request', ratePerSec: 1.2 },
        { id: 's9-hit', edgeIds: ['c-bl'], kind: 'cache-hit', ratePerSec: 1.2, phaseOffset: 0.5 }
      ]
    },

    // STEP 10 — INSIGHT: B-Tree vs LSM-Tree comparison
    {
      step: 10,
      shortLabel: 'B-Tree vs LSM',
      badge: 'INSIGHT',
      title: 'Pick the storage engine that fits your read/write ratio',
      summary: [
        'B-Trees shine for predictable OLTP reads, range scans, and strict transactional locking (PostgreSQL, MySQL InnoDB).',
        'LSM-Trees win on sustained write-heavy ingest, time-series telemetry, and embedded stream state stores (RocksDB, Cassandra, Kafka Streams).'
      ],
      callout: {
        kind: 'insight',
        label: 'Decision heuristic',
        text: 'Default to Postgres B-Trees for relational OLTP; reach for LSM-backed stores when sustained random write throughput or compression ratio becomes the bottleneck.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'btree-fit', label: 'B-TREE WINS', value: 'OLTP Reads', tone: 'good' },
        { id: 'lsm-fit', label: 'LSM WINS', value: 'Heavy Ingest', tone: 'good' },
        { id: 'btree-risk', label: 'B-TREE RISK', value: 'Page Splits', tone: 'warn' },
        { id: 'lsm-risk', label: 'LSM RISK', value: 'Compaction', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'cmp-btree',
          kind: 'database',
          label: 'B-Tree\nPostgres',
          pos: POS.cmpBtreeNode,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'in-place 8KB pages', tone: 'ok' }
        },
        {
          id: 'cmp-btree-card',
          kind: 'callout-card',
          label: 'B-Tree Strengths & Trade-offs',
          pos: POS.cmpBtreeCard,
          cardLines: [
            { text: '+ Predictable p95 reads & ranges', highlight: true },
            { text: '+ Exact 1 copy per key (easy locks)' },
            { text: '- Random write I/O & page splits' },
            { text: 'Use: Postgres, MySQL, OLTP APIs' }
          ]
        },
        {
          id: 'cmp-lsm',
          kind: 'cache',
          label: 'LSM-Tree\nRocksDB',
          pos: POS.cmpLsmNode,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'sequential SSTables', tone: 'ok' }
        },
        {
          id: 'cmp-lsm-card',
          kind: 'callout-card',
          label: 'LSM-Tree Strengths & Trade-offs',
          pos: POS.cmpLsmCard,
          cardLines: [
            { text: '+ High sequential write throughput', highlight: true },
            { text: '+ Better disk compression ratio' },
            { text: '- Compaction IO & multi-level reads' },
            { text: 'Use: RocksDB, Cassandra, Kafka state' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 11 — PLAYGROUND: Interactive Storage Engine Sandbox
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: B-Tree vs LSM-Tree under live workloads',
      summary: [
        'Switch between B-Tree and LSM-Tree, crank secondary indexes up to 6 under write-heavy traffic, or toggle Bloom filters and covering indexes.',
        'Watch read p95, write p95, Disk IOPS, and amplification respond immediately on the diagram.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try these experiments',
        text: '1) Write-Heavy + 6 indexes on B-Tree vs LSM · 2) Missing-Key Lookup on LSM with Bloom OFF vs ON · 3) Read-Heavy on B-Tree with Covering Index ON.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'read-p95', label: 'READ P95', value: '7 ms', tone: 'good' },
        { id: 'write-p95', label: 'WRITE P95', value: '9 ms', tone: 'good' },
        { id: 'disk-io', label: 'DISK IOPS', value: '40%', tone: 'good' },
        { id: 'storage-amp', label: 'WRITE AMP', value: '2.6× write', tone: 'good' }
      ],
      nodes: [
        makeClient({ label: 'App\nTraffic', bottomPill: '20k reads/s' }),
        {
          id: 'btree',
          kind: 'server',
          label: 'B-Tree\nIndexes',
          pos: POS.sbBtree,
          tone: 'blue',
          status: 'healthy',
          meter: { value: 40 },
          badge: { text: '2 B-Tree indexes', tone: 'ok' },
          bottomPill: 'Root → Branch → Leaf'
        },
        {
          id: 'wal',
          kind: 'queue',
          label: 'WAL\nJournal',
          pos: POS.sbWal,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'append WAL', tone: 'neutral' }
        },
        {
          id: 'heap',
          kind: 'database',
          label: 'Heap Table\n(Disk)',
          pos: POS.sbHeap,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 36 },
          badge: { text: 'row lookup', tone: 'neutral' }
        }
      ],
      edges: [
        { id: 'c-bt', from: 'client', to: 'btree', bidirectional: true },
        { id: 'c-wal', from: 'client', to: 'wal', style: 'dashed' },
        { id: 'bt-heap', from: 'btree', to: 'heap', label: 'fetch row' }
      ],
      flows: [
        { id: 's11-in', edgeIds: ['c-bt'], kind: 'request', ratePerSec: 1.1 },
        { id: 's11-heap', edgeIds: ['bt-heap'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    }
  ]
};
