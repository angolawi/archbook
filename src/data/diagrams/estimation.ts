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
  lb: { gx: -0.9, gy: 0.9 },
  app: { gx: 0.7, gy: -0.7 },
  cache: { gx: -1.6, gy: -3.2 },
  db: { gx: 3.6, gy: -0.8 },
  callout: { gx: -3.5, gy: -1.7 }
};

function fmtBytes(gb: number): string {
  if (gb >= 1000) return `${(gb / 1000).toFixed(1)} TB`;
  return `${Math.round(gb)} GB`;
}

function computeEstimationSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const dauMillions = Number(state.dauMillions ?? 10);
  const actionsPerDay = Number(state.actionsPerDay ?? 20);
  const peakMult = Number(state.peakMultiplier ?? 3);
  const payloadKb = Number(state.payloadKb ?? 2);

  // Use 86,400 ≈ 10^5 mental shortcut: (DAU * actions) / 86,400
  const totalDailyReqs = dauMillions * 1_000_000 * actionsPerDay;
  const avgQps = Math.round(totalDailyReqs / 86_400);
  const peakQps = Math.round(avgQps * peakMult);
  // Assume 1 JVM pod comfortably handles 2,000 QPS at 65% target headroom
  const pods = Math.max(2, Math.ceil(peakQps / 2000));
  // Assume 10% of actions are writes; 5 years = 1,825 days; replicate 3×
  const dailyWriteGb = (totalDailyReqs * 0.1 * payloadKb) / (1024 * 1024);
  const fiveYearGb = dailyWriteGb * 365 * 5 * 3;
  // 20% hot working set in Redis for 1 day
  const cacheGb = Math.max(2, Math.round(dailyWriteGb * 2.5));
  const bandwidthMbps = Math.round((peakQps * payloadKb * 8) / 1000);

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'users',
      kind: 'users',
      label: 'Users',
      pos: POS.users,
      status: 'healthy',
      bottomPill: `${dauMillions}M DAU`
    },
    {
      id: 'lb',
      kind: 'load-balancer',
      label: 'Edge LB',
      pos: POS.lb,
      tone: 'amber',
      status: 'healthy',
      bottomPill: `${bandwidthMbps.toLocaleString()} Mbps`
    },
    {
      id: 'app',
      kind: 'server',
      label: `${pods} API\nPods`,
      pos: POS.app,
      tone: 'blue',
      status: pods >= 20 ? 'warning' : 'healthy',
      badge: { text: `${peakQps.toLocaleString()} peak QPS`, tone: pods >= 20 ? 'warn' : 'ok' }
    },
    {
      id: 'cache',
      kind: 'cache',
      label: 'Redis\nCluster',
      pos: POS.cache,
      tone: 'green',
      status: 'healthy',
      badge: { text: `${fmtBytes(cacheGb)} RAM`, tone: 'ok' }
    },
    {
      id: 'db',
      kind: 'database',
      label: 'Postgres',
      pos: POS.db,
      tone: 'violet',
      status: fiveYearGb >= 10000 ? 'warning' : 'healthy',
      badge: { text: `${fmtBytes(fiveYearGb)} (5y, 3×)`, tone: fiveYearGb >= 10000 ? 'warn' : 'ok' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'u-lb', from: 'users', to: 'lb' },
    { id: 'lb-app', from: 'lb', to: 'app' },
    { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
    { id: 'app-db', from: 'app', to: 'db' }
  ];

  const rate = Math.max(0.55, Math.min(1.6, peakQps / 12000));
  const flows: PacketFlowSpec[] = [
    { id: 'e-in', edgeIds: ['u-lb', 'lb-app'], kind: 'request', ratePerSec: rate },
    { id: 'e-c', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: rate * 0.9, phaseOffset: 0.2 },
    { id: 'e-db', edgeIds: ['app-db'], kind: 'request', ratePerSec: Math.max(0.35, rate * 0.45), phaseOffset: 0.5 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'avg', label: 'AVG QPS', value: avgQps.toLocaleString(), tone: 'neutral' },
    { id: 'peak', label: 'PEAK QPS', value: peakQps.toLocaleString(), tone: peakQps > 25000 ? 'warn' : 'good' },
    { id: 'pods', label: 'API PODS', value: `${pods} pods`, tone: 'good' },
    { id: 'ram', label: 'CACHE RAM', value: fmtBytes(cacheGb), tone: 'good' },
    { id: 'disk', label: '5Y STORAGE', value: fmtBytes(fiveYearGb), tone: fiveYearGb > 15000 ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const ESTIMATION_DIAGRAM: LessonDiagramSpec = {
  slug: 'estimation',
  legend: ['request', 'cache-hit', 'response'],
  sandbox: {
    hint: 'Adjust DAU, actions/day, peak multiplier, and payload size to size pods, Redis RAM, and 5-year disk.',
    initialState: {
      dauMillions: 10,
      actionsPerDay: 20,
      peakMultiplier: 3,
      payloadKb: 2
    },
    controls: [
      { id: 'dauMillions', kind: 'slider', label: 'DAU', min: 1, max: 50, step: 1, unit: 'M', defaultValue: 10 },
      { id: 'actionsPerDay', kind: 'slider', label: 'Reqs / User / Day', min: 5, max: 80, step: 5, unit: 'reqs', defaultValue: 20 },
      { id: 'peakMultiplier', kind: 'slider', label: 'Peak Multiplier', min: 2, max: 10, step: 1, unit: '×', defaultValue: 3 },
      { id: 'payloadKb', kind: 'slider', label: 'Row Payload', min: 1, max: 16, step: 1, unit: 'KB', defaultValue: 2 }
    ],
    computeScene: computeEstimationSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Why math?',
      badge: 'PROBLEM',
      title: 'Guessing “we need sharding” without numbers',
      summary: [
        'Proposing 16 database shards when your entire 5-year dataset fits in 80 GB of SSD is a classic system design red flag.',
        'Two minutes of rounded powers-of-10 math tells you immediately whether Postgres fits on one box or needs partitioning.'
      ],
      callout: {
        kind: 'insight',
        label: 'Goal of napkin math',
        text: 'You do not need exact decimals — getting within an order of magnitude (10×) chooses the right architecture.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'avg', label: 'DAU', value: '10M', tone: 'neutral' },
        { id: 'peak', label: 'PEAK QPS', value: '?', tone: 'warn' },
        { id: 'disk', label: '5Y DISK', value: '?', tone: 'warn' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '10M DAU' },
        { id: 'app', kind: 'server', label: 'API Tier', pos: POS.app, tone: 'blue', status: 'healthy', badge: { text: 'how many pods?', tone: 'warn' } },
        { id: 'db', kind: 'database', label: 'Database', pos: POS.db, tone: 'violet', status: 'healthy', badge: { text: 'single or sharded?', tone: 'warn' } }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [{ id: 'es1', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 0.8 }]
    },
    {
      step: 2,
      shortLabel: 'Powers of 10',
      badge: 'TECHNIQUE',
      title: 'Memorize 5 anchor numbers for instant math',
      summary: [
        'Round 86,400 seconds/day to 10⁵ (100,000) and keep powers of 10 in your pocket: 10⁶ = 1M (MB), 10⁹ = 1B (GB), 10¹² = 1T (TB).',
        'With those shortcuts, dividing daily traffic by 10⁵ happens in your head in two seconds.'
      ],
      callout: {
        kind: 'tip',
        label: 'Rounding rule',
        text: '86,400 ≈ 10⁵ is only ~15% off — well within estimation tolerance when you apply a 3× peak safety factor.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'avg', label: 'SECONDS / DAY', value: '≈ 10⁵', tone: 'good' },
        { id: 'peak', label: '1M × 1 KB', value: '1 GB', tone: 'good' },
        { id: 'disk', label: '1B × 1 KB', value: '1 TB', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '10M DAU' },
        { id: 'app', kind: 'server', label: 'API Tier', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'db', kind: 'database', label: 'Database', pos: POS.db, tone: 'violet', status: 'healthy' },
        {
          id: 'anchors',
          kind: 'callout-card',
          label: 'Mental Shortcuts',
          pos: POS.callout,
          cardLines: [
            { text: '1 day ≈ 10⁵ sec (86,400)' },
            { text: '10⁶ req × 1 KB = 1 GB', highlight: true },
            { text: '10⁹ req × 1 KB = 1 TB' },
            { text: '1 yr ≈ 365 d (5 yr ≈ 2,000 d)' }
          ]
        }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [{ id: 'es2', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 0.8 }]
    },
    {
      step: 3,
      shortLabel: 'Avg QPS',
      badge: 'TECHNIQUE',
      title: 'Step 1: Convert DAU into average QPS',
      summary: [
        'Suppose 10M daily active users each trigger 20 API calls per day = 200M (2 × 10⁸) requests/day.',
        'Dividing 2 × 10⁸ by 10⁵ seconds/day gives roughly 2,000 average QPS (exact: 2,315 QPS).'
      ],
      changes: [
        { op: '+', text: '200M req/day ÷ 10⁵ ≈ 2,000 avg QPS' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'avg', label: 'DAILY REQS', value: '200M', tone: 'neutral' },
        { id: 'peak', label: 'AVG QPS', value: '~2,300 / s', tone: 'good' },
        { id: 'disk', label: 'WRITE QPS (10%)', value: '~230 / s', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '10M × 20/day' },
        { id: 'lb', kind: 'load-balancer', label: 'Edge LB', pos: POS.lb, tone: 'amber', status: 'healthy', bottomPill: '2,300 avg QPS' },
        { id: 'app', kind: 'server', label: 'API Tier', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'u-lb', from: 'users', to: 'lb' },
        { id: 'lb-app', from: 'lb', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [{ id: 'es3', edgeIds: ['u-lb', 'lb-app', 'app-db'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 4,
      shortLabel: 'Peak QPS',
      badge: 'TECHNIQUE',
      title: 'Step 2: Multiply by peak factor (3× diurnal)',
      summary: [
        'Users are not evenly distributed across 24 hours; peak evening traffic is typically 2×–3× average (and up to 10× for events).',
        'Multiplying 2,300 avg QPS by 3× gives ~7,000 peak QPS — which directly drives our pod and load-balancer count.'
      ],
      changes: [
        { op: '~', text: '2,300 avg QPS × 3× peak ≈ 7,000 peak QPS' },
        { op: '+', text: '4 API pods (2k QPS/pod @ 65% headroom)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'avg', label: 'AVG QPS', value: '2,300 / s', tone: 'neutral' },
        { id: 'peak', label: 'PEAK QPS (3×)', value: '7,000 / s', tone: 'warn' },
        { id: 'pods', label: 'API PODS', value: '4 pods', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '3× evening peak' },
        { id: 'lb', kind: 'load-balancer', label: 'Edge LB', pos: POS.lb, tone: 'amber', status: 'healthy', bottomPill: '7,000 peak QPS' },
        { id: 'app', kind: 'server', label: '4 API\nPods', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 65 } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'u-lb', from: 'users', to: 'lb' },
        { id: 'lb-app', from: 'lb', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [{ id: 'es4', edgeIds: ['u-lb', 'lb-app', 'app-db'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 5,
      shortLabel: 'Bandwidth',
      badge: 'TECHNIQUE',
      title: 'Step 3: Check network bandwidth (MB/s & Gbps)',
      summary: [
        'At 7,000 peak QPS with 2 KB JSON responses, egress is 14 MB/s (~112 Mbps) — easily handled by a single 10 Gbps NIC.',
        'If instead those were 2 MB images, egress jumps 1,000× to 14 GB/s (112 Gbps) — immediately proving you need a CDN + S3.'
      ],
      callout: {
        kind: 'tip',
        label: 'Watch media payloads',
        text: 'Text/JSON APIs rarely saturate network cards; images, PDFs, and video almost always require S3 + CDN offloading.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'avg', label: '2 KB JSON', value: '112 Mbps', tone: 'good' },
        { id: 'peak', label: '2 MB MEDIA', value: '112 Gbps!', tone: 'bad' },
        { id: 'pods', label: 'NIC LIMIT', value: '10 Gbps', tone: 'neutral' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '7k req/s' },
        { id: 'lb', kind: 'load-balancer', label: 'Edge LB', pos: POS.lb, tone: 'amber', status: 'healthy', badge: { text: '112 Mbps OK', tone: 'ok' } },
        { id: 'app', kind: 'server', label: '4 API\nPods', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'u-lb', from: 'users', to: 'lb', label: '14 MB/s' },
        { id: 'lb-app', from: 'lb', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [{ id: 'es5', edgeIds: ['u-lb', 'lb-app'], kind: 'response', ratePerSec: 1.1 }]
    },
    {
      step: 6,
      shortLabel: 'Cache RAM',
      badge: 'TECHNIQUE',
      title: 'Step 4: Size Redis RAM for the hot 20% working set',
      summary: [
        'You rarely cache 5 years of history in RAM — apply the 80/20 rule and size Redis for 20% of daily active records plus ~1.5× object/index overhead.',
        '20M hot rows × 2 KB ≈ 40 GB raw (~60 GB with overhead), fitting comfortably on one primary + replica r6g.2xlarge Redis pair.'
      ],
      changes: [
        { op: '+', text: 'Redis cluster sized at ~60 GB RAM (hot 20%)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'avg', label: 'HOT KEYS', value: '20% daily', tone: 'neutral' },
        { id: 'ram', label: 'REDIS RAM', value: '~60 GB', tone: 'good' },
        { id: 'pods', label: 'OVERHEAD', value: '1.5× safety', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '10M DAU' },
        { id: 'lb', kind: 'load-balancer', label: 'Edge LB', pos: POS.lb, tone: 'amber', status: 'healthy' },
        { id: 'app', kind: 'server', label: '4 API\nPods', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'cache', kind: 'cache', label: 'Redis', pos: POS.cache, tone: 'green', status: 'healthy', badge: { text: '60 GB RAM', tone: 'ok' } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'u-lb', from: 'users', to: 'lb' },
        { id: 'lb-app', from: 'lb', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed' }
      ],
      flows: [
        { id: 'es6-1', edgeIds: ['u-lb', 'lb-app', 'app-cache'], kind: 'cache-hit', ratePerSec: 1.2 },
        { id: 'es6-2', edgeIds: ['app-db'], kind: 'request', ratePerSec: 0.3, phaseOffset: 0.5 }
      ]
    },
    {
      step: 7,
      shortLabel: '5y storage',
      badge: 'TECHNIQUE',
      title: 'Step 5: Estimate 5-year disk storage + replication',
      summary: [
        '20M new writes/day × 2 KB = 40 GB/day ≈ 14.6 TB/year ≈ 73 TB over 5 years — or ~220 TB raw disk with 3× replication and indexes.',
        'Because a single Postgres node comfortably holds ~5–15 TB before vacuums and backups hurt, 73 TB proves you need sharding or cold-tier archival!'
      ],
      callout: {
        kind: 'insight',
        label: 'Decision unlocked',
        text: 'Under ~5 TB over 5 years? Keep a single primary Postgres + replicas. Above ~20 TB? Plan partitioning or cold S3 archival.'
      },
      changes: [
        { op: '~', text: '5y data (~73 TB × 3 replicas) → archive or shard' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'avg', label: 'DAILY WRITES', value: '40 GB/day', tone: 'neutral' },
        { id: 'disk', label: '5Y LOGICAL', value: '73 TB', tone: 'warn' },
        { id: 'ram', label: 'WITH 3× REPL', value: '220 TB', tone: 'warn' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '20M writes/day' },
        { id: 'app', kind: 'server', label: '4 API\nPods', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'db', kind: 'database', label: 'Postgres\nShards', pos: POS.db, tone: 'violet', status: 'warning', badge: { text: '220 TB (5y, 3×)', tone: 'warn' } },
        {
          id: 'disk-card',
          kind: 'callout-card',
          label: '5-Year Disk Math',
          pos: POS.callout,
          cardLines: [
            { text: '20M/d × 2 KB = 40 GB/day' },
            { text: '40 GB × 1,825 d ≈ 73 TB' },
            { text: '× 3 replicas ≈ 220 TB', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [{ id: 'es7', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 1.0 }]
    },
    {
      step: 8,
      shortLabel: 'Hardware scale',
      badge: 'INSIGHT',
      title: 'Sanity-check against real single-node limits',
      summary: [
        'Anchor your estimates against modern commodity hardware: one NVMe Postgres node does ~10k–30k simple reads/s; one Redis node handles ~100k ops/s; one Kafka broker sustains hundreds of MB/s.',
        'Comparing your numbers to single-node ceilings keeps you from inventing unnecessary distributed clusters.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'avg', label: '1 REDIS NODE', value: '~100k ops/s', tone: 'good' },
        { id: 'peak', label: '1 POSTGRES', value: '~10k+ QPS', tone: 'good' },
        { id: 'disk', label: '1 KAFKA NODE', value: '300+ MB/s', tone: 'good' }
      ],
      nodes: [
        { id: 'app', kind: 'server', label: '1 JVM Pod', pos: POS.app, tone: 'blue', status: 'healthy', badge: { text: '2k–5k QPS', tone: 'ok' } },
        { id: 'cache', kind: 'cache', label: '1 Redis', pos: POS.cache, tone: 'green', status: 'healthy', badge: { text: '100k ops/s', tone: 'ok' } },
        { id: 'db', kind: 'database', label: '1 Postgres', pos: POS.db, tone: 'violet', status: 'healthy', badge: { text: '10k+ QPS', tone: 'ok' } },
        {
          id: 'lat-card',
          kind: 'callout-card',
          label: 'Latency Reference',
          pos: POS.callout,
          cardLines: [
            { text: 'RAM lookup:       ~100 ns' },
            { text: 'Redis (same AZ):   ~0.5 ms', highlight: true },
            { text: 'NVMe SSD read:     ~0.1 ms' },
            { text: 'Cross-continent:   ~150 ms' }
          ]
        }
      ],
      edges: [
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', bidirectional: true }
      ],
      flows: [
        { id: 'es8-1', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 1.1 },
        { id: 'es8-2', edgeIds: ['app-db'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.4 }
      ]
    },
    {
      step: 9,
      shortLabel: 'Calculator',
      badge: 'PLAYGROUND',
      title: 'Play: live capacity & storage calculator',
      summary: [
        'Slide DAU, requests per user, peak multiplier, and row payload size above to watch API pod count, Redis RAM, bandwidth, and 5-year replicated disk recalculate live.',
        'Notice how a 5× jump in row payload or peak factor shifts the bottleneck from compute to storage or network.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'DAU → Avg QPS (÷10⁵) → Peak QPS (×3–10) → Bandwidth & Pods → Hot Cache RAM (20%) → 5-Year Storage (×3 replicas).'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'avg', label: 'AVG QPS', value: '2,315', tone: 'neutral' },
        { id: 'peak', label: 'PEAK QPS', value: '6,945', tone: 'good' },
        { id: 'pods', label: 'API PODS', value: '4 pods', tone: 'good' },
        { id: 'ram', label: 'CACHE RAM', value: '95 GB', tone: 'good' },
        { id: 'disk', label: '5Y STORAGE', value: '209 TB', tone: 'warn' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: '10M DAU' },
        { id: 'lb', kind: 'load-balancer', label: 'Edge LB', pos: POS.lb, tone: 'amber', status: 'healthy', bottomPill: '111 Mbps' },
        { id: 'app', kind: 'server', label: '4 API\nPods', pos: POS.app, tone: 'blue', status: 'healthy', badge: { text: '6,945 peak QPS', tone: 'ok' } },
        { id: 'cache', kind: 'cache', label: 'Redis\nCluster', pos: POS.cache, tone: 'green', status: 'healthy', badge: { text: '95 GB RAM', tone: 'ok' } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'warning', badge: { text: '209 TB (5y, 3×)', tone: 'warn' } }
      ],
      edges: [
        { id: 'u-lb', from: 'users', to: 'lb' },
        { id: 'lb-app', from: 'lb', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'es9-1', edgeIds: ['u-lb', 'lb-app'], kind: 'request', ratePerSec: 1.0 },
        { id: 'es9-2', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 0.9, phaseOffset: 0.25 },
        { id: 'es9-3', edgeIds: ['app-db'], kind: 'request', ratePerSec: 0.45, phaseOffset: 0.5 }
      ]
    }
  ]
};
