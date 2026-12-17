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
// Every simultaneous pair is spaced > 3.9 grid units apart with generous badge/pill margins.
const POS = {
  // 3-column centered pipeline (Steps 1, 2, 8, 9)
  leftMid: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  center: { gx: 0, gy: 0 }, // (0, 0)
  rightMid: { gx: 3.2, gy: -3.2 }, // (+282, 0)
  calloutTop: { gx: -2.9, gy: -2.9 }, // (0, -133)

  // Symmetric 2x3 write-top / read-bottom architecture (Steps 3, 4, 5, 6, 7, 10, 11)
  topLeft: { gx: -5.2, gy: 1.2 }, // (-282, -92)
  topMid: { gx: -2.0, gy: -2.0 }, // (0, -92)
  topRight: { gx: 1.2, gy: -5.2 }, // (+282, -92)
  botLeft: { gx: -1.2, gy: 5.2 }, // (-282, +92)
  botMid: { gx: 2.0, gy: 2.0 }, // (0, +92)
  botRight: { gx: 5.2, gy: -1.2 } // (+282, +92)
};

function computeFeedSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const fanoutModel = String(state.fanoutModel ?? 'hybrid');
  const authorType = String(state.authorType ?? 'celeb-40m');
  const pagination = String(state.pagination ?? 'cursor');
  const skipInactive = Boolean(state.skipInactive ?? true);

  const isCeleb = authorType === 'celeb-40m';
  const isOffset = pagination === 'offset';

  const authorLabel = isCeleb ? 'Celebrity\n(40M flw)' : 'Normal\n(300 flw)';

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];
  let metrics: MetricCardSpec[];

  if (fanoutModel === 'pull-only') {
    const readP95 = isOffset ? '2,100 ms' : '1,650 ms';
    const pageUx = isOffset ? 'Dupes + slow' : 'Stable (DB slow)';

    nodes = [
      {
        id: 'sb-author',
        kind: 'client',
        label: authorLabel,
        pos: POS.topLeft,
        tone: 'green',
        status: 'healthy',
        badge: { text: '1 DB write', tone: 'ok' },
        bottomPill: 'fast write'
      },
      {
        id: 'sb-kafka',
        kind: 'queue',
        label: 'Kafka\nFan-out',
        pos: POS.topMid,
        tone: 'stone',
        status: 'idle',
        badge: { text: 'bypassed', tone: 'neutral' },
        bottomPill: 'no push'
      },
      {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nTimelines',
        pos: POS.topRight,
        tone: 'stone',
        status: 'idle',
        badge: { text: 'unused', tone: 'neutral' },
        bottomPill: '0 GB RAM'
      },
      {
        id: 'sb-reader',
        kind: 'users',
        label: 'Feed\nReaders',
        pos: POS.botLeft,
        tone: 'amber',
        status: 'warning',
        badge: { text: isOffset ? 'dupes + 2.1s!' : '1.65s wait!', tone: 'danger' },
        bottomPill: isOffset ? 'OFFSET scan' : 'cursor seek'
      },
      {
        id: 'sb-api',
        kind: 'orchestrator',
        label: 'Feed\nService',
        pos: POS.botMid,
        tone: 'amber',
        status: 'warning',
        badge: { text: '300-way IN()', tone: 'warn' },
        bottomPill: 'pull on read'
      },
      {
        id: 'sb-storage',
        kind: 'database',
        label: 'Postgres\nPosts DB',
        pos: POS.botRight,
        tone: 'rose',
        status: 'overloaded',
        meter: { value: isOffset ? 98 : 92, display: isOffset ? '98%' : '92%' },
        badge: { text: 'CPU 98%!', tone: 'danger' },
        bottomPill: '60k reads/s'
      }
    ];

    edges = [
      { id: 'e-author-db', from: 'sb-author', to: 'sb-storage', label: '1 INSERT' },
      { id: 'e-reader-api', from: 'sb-reader', to: 'sb-api', bidirectional: true },
      { id: 'e-api-db', from: 'sb-api', to: 'sb-storage', bidirectional: true, label: '300-ID JOIN' }
    ];

    flows = [
      { id: 'f-write', edgeIds: ['e-author-db'], kind: 'request', ratePerSec: 0.45 },
      { id: 'f-read', edgeIds: ['e-reader-api', 'e-api-db'], kind: 'heavy', ratePerSec: 1.05, phaseOffset: 0.25 }
    ];

    metrics = [
      { id: 'read-p95', label: 'FEED READ P95', value: readP95, tone: 'bad' },
      { id: 'write-ops', label: 'WRITE FAN-OUT OPS', value: '1 DB write', tone: 'good' },
      { id: 'redis-mem', label: 'REDIS MEMORY', value: '0 GB (pull)', tone: 'neutral' },
      { id: 'page-ux', label: 'PAGINATION UX', value: pageUx, tone: isOffset ? 'bad' : 'warn' }
    ];
  } else if (fanoutModel === 'push-only') {
    const writeOps = isCeleb
      ? skipInactive
        ? '16M ZADDs!'
        : '40M ZADDs!'
      : skipInactive
        ? '120 ZADDs'
        : '300 ZADDs';
    const redisMem = skipInactive ? '1.2 TB (trimmed)' : '3.0 TB (all users)';
    const readP95 = isCeleb
      ? isOffset
        ? '68 ms (lagged)'
        : '16 ms (stale!)'
      : isOffset
        ? '42 ms'
        : '14 ms';
    const pageUx = isCeleb
      ? isOffset
        ? 'Dupes + lag'
        : 'Stable (lagged)'
      : isOffset
        ? 'Dupes on insert'
        : 'O(log N) exact ✓';

    nodes = [
      {
        id: 'sb-author',
        kind: 'client',
        label: authorLabel,
        pos: POS.topLeft,
        tone: isCeleb ? 'rose' : 'blue',
        status: isCeleb ? 'overloaded' : 'healthy',
        badge: { text: isCeleb ? 'hotkey bomb!' : 'posts photo', tone: isCeleb ? 'danger' : 'ok' },
        bottomPill: isCeleb ? '40M push' : 'push all'
      },
      {
        id: 'sb-kafka',
        kind: 'queue',
        label: 'Kafka\nFan-out',
        pos: POS.topMid,
        tone: isCeleb ? 'rose' : 'amber',
        status: isCeleb ? 'overloaded' : 'healthy',
        meter: {
          value: isCeleb ? (skipInactive ? 94 : 99) : skipInactive ? 22 : 35,
          display: isCeleb ? (skipInactive ? '5m lag' : '12m lag') : skipInactive ? '22%' : '35%'
        },
        badge: { text: writeOps, tone: isCeleb ? 'danger' : 'ok' },
        bottomPill: skipInactive ? 'skips >30d' : 'pushes idle'
      },
      {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nTimelines',
        pos: POS.topRight,
        tone: isCeleb ? 'rose' : 'green',
        status: isCeleb ? 'overloaded' : skipInactive ? 'healthy' : 'warning',
        meter: {
          value: isCeleb ? 97 : skipInactive ? 38 : 78,
          display: isCeleb ? '97%' : skipInactive ? '1.2 TB' : '3.0 TB'
        },
        badge: { text: 'cap 800 IDs', tone: isCeleb ? 'danger' : skipInactive ? 'ok' : 'warn' },
        bottomPill: 'ZADD IDs'
      },
      {
        id: 'sb-reader',
        kind: 'users',
        label: 'Feed\nReaders',
        pos: POS.botLeft,
        tone: isOffset || isCeleb ? 'amber' : 'blue',
        status: isOffset || isCeleb ? 'warning' : 'healthy',
        badge: {
          text: isOffset ? 'page 2 dupes!' : isCeleb ? 'feed delayed!' : '14 ms p95 ✓',
          tone: isOffset ? 'danger' : isCeleb ? 'warn' : 'ok'
        },
        bottomPill: isOffset ? 'OFFSET drift' : 'cursor seek'
      },
      {
        id: 'sb-api',
        kind: 'orchestrator',
        label: 'Feed\nService',
        pos: POS.botMid,
        tone: 'teal',
        status: isOffset ? 'warning' : 'healthy',
        badge: { text: isOffset ? 'OFFSET scan' : 'ZREVRANGEBYSCORE', tone: isOffset ? 'warn' : 'ok' },
        bottomPill: 'MGET hydrate'
      },
      {
        id: 'sb-storage',
        kind: 'database',
        label: 'Post &\nUser DB',
        pos: POS.botRight,
        tone: 'violet',
        status: 'healthy',
        badge: { text: '1× JSON copy', tone: 'ok' },
        bottomPill: 'MGET 20'
      }
    ];

    edges = [
      { id: 'e-author-kafka', from: 'sb-author', to: 'sb-kafka' },
      { id: 'e-kafka-redis', from: 'sb-kafka', to: 'sb-redis', label: writeOps },
      { id: 'e-reader-api', from: 'sb-reader', to: 'sb-api', bidirectional: true },
      { id: 'e-api-redis', from: 'sb-api', to: 'sb-redis', bidirectional: true, label: '20 IDs' },
      { id: 'e-api-db', from: 'sb-api', to: 'sb-storage', bidirectional: true, label: 'MGET' }
    ];

    flows = [
      {
        id: 'f-push',
        edgeIds: ['e-author-kafka', 'e-kafka-redis'],
        kind: isCeleb ? 'fail' : 'event',
        ratePerSec: isCeleb ? 1.35 : 0.75,
        failAtProgress: isCeleb ? 0.88 : undefined
      },
      { id: 'f-read-ids', edgeIds: ['e-reader-api', 'e-api-redis'], kind: 'cache-hit', ratePerSec: 0.95, phaseOffset: 0.3 },
      { id: 'f-hydrate', edgeIds: ['e-api-db'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.6 }
    ];

    metrics = [
      { id: 'read-p95', label: 'FEED READ P95', value: readP95, tone: isCeleb || isOffset ? 'warn' : 'good' },
      { id: 'write-ops', label: 'WRITE FAN-OUT OPS', value: writeOps, tone: isCeleb ? 'bad' : 'good' },
      {
        id: 'redis-mem',
        label: 'REDIS MEMORY',
        value: redisMem,
        tone: isCeleb ? 'bad' : skipInactive ? 'good' : 'warn'
      },
      {
        id: 'page-ux',
        label: 'PAGINATION UX',
        value: pageUx,
        tone: isOffset ? 'bad' : isCeleb ? 'warn' : 'good'
      }
    ];
  } else {
    // Hybrid fan-out (Push Normal + Pull Celebrity)
    const writeOps = isCeleb ? '1 bucket write' : skipInactive ? '120 ZADDs' : '300 ZADDs';
    const readP95 = isCeleb
      ? isOffset
        ? '74 ms'
        : '38 ms'
      : isOffset
        ? '58 ms'
        : '28 ms';
    const redisMem = skipInactive ? '1.2 TB (trimmed)' : '3.0 TB (all users)';
    const pageUx = isOffset ? 'Dupes on insert' : 'O(log N) exact ✓';

    nodes = [
      {
        id: 'sb-author',
        kind: 'client',
        label: authorLabel,
        pos: POS.topLeft,
        tone: isCeleb ? 'violet' : 'blue',
        status: 'healthy',
        badge: { text: isCeleb ? 'no fan-out ✓' : 'push path ✓', tone: 'ok' },
        bottomPill: isCeleb ? 'pull flag' : '< 50k flw'
      },
      {
        id: 'sb-kafka',
        kind: 'queue',
        label: 'Kafka\nFan-out',
        pos: POS.topMid,
        tone: 'green',
        status: 'healthy',
        meter: {
          value: isCeleb ? 14 : skipInactive ? 22 : 34,
          display: isCeleb ? '14%' : skipInactive ? '22%' : '34%'
        },
        badge: { text: isCeleb ? '0 celeb ops' : writeOps, tone: 'ok' },
        bottomPill: skipInactive ? 'skips >30d' : 'pushes idle'
      },
      {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nTimelines',
        pos: POS.topRight,
        tone: 'green',
        status: skipInactive ? 'healthy' : 'warning',
        meter: {
          value: skipInactive ? 38 : 76,
          display: skipInactive ? '1.2 TB' : '3.0 TB'
        },
        badge: { text: 'pushed IDs', tone: skipInactive ? 'ok' : 'warn' },
        bottomPill: 'cap 800 IDs'
      },
      {
        id: 'sb-reader',
        kind: 'users',
        label: 'Feed\nReaders',
        pos: POS.botLeft,
        tone: isOffset ? 'amber' : 'blue',
        status: isOffset ? 'warning' : 'healthy',
        badge: { text: isOffset ? 'page 2 dupes!' : `${readP95} p95 ✓`, tone: isOffset ? 'danger' : 'ok' },
        bottomPill: isOffset ? 'OFFSET drift' : 'cursor seek'
      },
      {
        id: 'sb-api',
        kind: 'orchestrator',
        label: 'Feed\nService',
        pos: POS.botMid,
        tone: 'teal',
        status: isOffset ? 'warning' : 'healthy',
        badge: { text: 'push+pull merge', tone: isOffset ? 'warn' : 'ok' },
        bottomPill: isOffset ? 'OFFSET scan' : 'ZREVRANGEBYSCORE'
      },
      {
        id: 'sb-storage',
        kind: 'cache',
        label: 'Celeb\nBucket',
        pos: POS.botRight,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'pulled on read', tone: 'ok' },
        bottomPill: 'small hot set'
      }
    ];

    edges = isCeleb
      ? [
          { id: 'e-author-celeb', from: 'sb-author', to: 'sb-storage', label: '1 bucket write' },
          { id: 'e-reader-api', from: 'sb-reader', to: 'sb-api', bidirectional: true },
          { id: 'e-api-redis', from: 'sb-api', to: 'sb-redis', bidirectional: true, label: 'pushed IDs' },
          { id: 'e-api-celeb', from: 'sb-api', to: 'sb-storage', bidirectional: true, label: 'pull celeb' }
        ]
      : [
          { id: 'e-author-kafka', from: 'sb-author', to: 'sb-kafka' },
          { id: 'e-kafka-redis', from: 'sb-kafka', to: 'sb-redis', label: writeOps },
          { id: 'e-reader-api', from: 'sb-reader', to: 'sb-api', bidirectional: true },
          { id: 'e-api-redis', from: 'sb-api', to: 'sb-redis', bidirectional: true, label: 'pushed IDs' },
          { id: 'e-api-celeb', from: 'sb-api', to: 'sb-storage', style: 'dashed', label: 'merge celebs' }
        ];

    flows = isCeleb
      ? [
          { id: 'f-celeb-write', edgeIds: ['e-author-celeb'], kind: 'event', ratePerSec: 0.65 },
          { id: 'f-read-push', edgeIds: ['e-reader-api', 'e-api-redis'], kind: 'cache-hit', ratePerSec: 0.9, phaseOffset: 0.2 },
          { id: 'f-read-celeb', edgeIds: ['e-api-celeb'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.55 }
        ]
      : [
          { id: 'f-normal-push', edgeIds: ['e-author-kafka', 'e-kafka-redis'], kind: 'event', ratePerSec: 0.8 },
          { id: 'f-read-push', edgeIds: ['e-reader-api', 'e-api-redis'], kind: 'cache-hit', ratePerSec: 0.95, phaseOffset: 0.25 },
          { id: 'f-read-celeb', edgeIds: ['e-api-celeb'], kind: 'response', ratePerSec: 0.55, phaseOffset: 0.6 }
        ];

    metrics = [
      { id: 'read-p95', label: 'FEED READ P95', value: readP95, tone: isOffset ? 'warn' : 'good' },
      { id: 'write-ops', label: 'WRITE FAN-OUT OPS', value: writeOps, tone: 'good' },
      { id: 'redis-mem', label: 'REDIS MEMORY', value: redisMem, tone: skipInactive ? 'good' : 'warn' },
      { id: 'page-ux', label: 'PAGINATION UX', value: pageUx, tone: isOffset ? 'bad' : 'good' }
    ];
  }

  return { nodes, edges, flows, metrics };
}

export const CASE_NEWS_FEED_DIAGRAM: LessonDiagramSpec = {
  slug: 'case-news-feed',
  legend: ['request', 'heavy', 'cache-hit', 'event', 'response', 'fail'],
  sandbox: {
    hint: 'Compare Pull-Only, Push-Only, and Hybrid fan-out for a normal user vs a 40M-follower celebrity, plus Cursor vs OFFSET pagination and inactive trimming.',
    initialState: {
      fanoutModel: 'hybrid',
      authorType: 'celeb-40m',
      pagination: 'cursor',
      skipInactive: true
    },
    controls: [
      {
        id: 'fanoutModel',
        kind: 'select',
        label: 'Fan-out Model',
        options: [
          { value: 'pull-only', label: 'Pull-Only (Read)' },
          { value: 'push-only', label: 'Push-Only (Write)' },
          { value: 'hybrid', label: 'Hybrid (Push + Pull)' }
        ],
        defaultValue: 'hybrid'
      },
      {
        id: 'authorType',
        kind: 'select',
        label: 'Author Account',
        options: [
          { value: 'normal-300', label: 'Normal (300 followers)' },
          { value: 'celeb-40m', label: 'Celebrity (40M followers)' }
        ],
        defaultValue: 'celeb-40m'
      },
      {
        id: 'pagination',
        kind: 'select',
        label: 'Pagination',
        options: [
          { value: 'offset', label: 'OFFSET (Legacy)' },
          { value: 'cursor', label: 'Cursor / Keyset' }
        ],
        defaultValue: 'cursor'
      },
      {
        id: 'skipInactive',
        kind: 'toggle',
        label: 'Skip Inactive (>30d)',
        defaultValue: true
      }
    ],
    computeScene: computeFeedSandbox
  },
  steps: [
    // STEP 1 — INSIGHT: Feed scale
    {
      step: 1,
      shortLabel: 'Feed scale',
      badge: 'INSIGHT',
      title: '100M DAU and a 100:1 read/write ratio dictate the architecture',
      summary: [
        'Each of our 100M daily active users follows ~300 accounts and opens their feed 10× per day — roughly 12k feed reads/sec on average and 60k reads/sec at peak.',
        'Because feeds are 100:1 read-heavy with a < 150 ms p95 latency SLO, the central design question is when to compute each user’s timeline: on read or on write.'
      ],
      callout: {
        kind: 'insight',
        label: 'Interview opener',
        text: 'Always state the read-to-write ratio (100:1) and follower distribution skew (normal 300 vs celebrity 40M) in the first 3 minutes — they drive every architecture choice.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'read-p95', label: 'TARGET P95', value: '< 150 ms', tone: 'good' },
        { id: 'write-ops', label: 'PEAK READS', value: '60k req/s', tone: 'warn' },
        { id: 'redis-mem', label: 'READ : WRITE', value: '100 : 1', tone: 'neutral' },
        { id: 'page-ux', label: 'AVG FOLLOWS', value: '300 accts', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'users-100m',
          kind: 'users',
          label: '100M DAU\nUsers',
          pos: POS.leftMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '10 opens/day', tone: 'neutral' },
          bottomPill: '300 followees'
        },
        {
          id: 'feed-gw',
          kind: 'gateway',
          label: 'Feed\nGateway',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '60k peak/s', tone: 'warn' },
          bottomPill: 'SLO < 150 ms'
        },
        {
          id: 'core-db',
          kind: 'database',
          label: 'Posts &\nGraph DB',
          pos: POS.rightMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '100:1 ratio', tone: 'neutral' },
          bottomPill: 'posts + edges'
        },
        {
          id: 'scale-card',
          kind: 'callout-card',
          label: 'Back-of-Envelope Scale',
          pos: POS.calloutTop,
          cardLines: [
            { text: '100M DAU × 10 opens = 1B reads/day (~12k/s avg)' },
            { text: '5× evening spike → 60k feed reads/s peak' },
            { text: 'Read-heavy 100:1 → optimize reads < 150 ms!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-u-gw', from: 'users-100m', to: 'feed-gw', bidirectional: true, label: '60k/s' },
        { id: 'e-gw-db', from: 'feed-gw', to: 'core-db', bidirectional: true, label: '100:1 R/W' }
      ],
      flows: [
        { id: 'f-s1-req', edgeIds: ['e-u-gw', 'e-gw-db'], kind: 'request', ratePerSec: 1.0 },
        { id: 'f-s1-res', edgeIds: ['e-gw-db', 'e-u-gw'], kind: 'response', ratePerSec: 0.7, phaseOffset: 0.45 }
      ]
    },

    // STEP 2 — PROBLEM: SQL JOIN wall
    {
      step: 2,
      shortLabel: 'SQL JOIN wall',
      badge: 'PROBLEM',
      title: 'Fan-out on Read (Pull) melts Postgres at 60k reads/s',
      summary: [
        'The naive approach runs SELECT posts WHERE author_id IN (300 followees) ORDER BY created_at DESC LIMIT 20 every time a user opens their app.',
        'Merging and sorting 300 authors’ timelines on every read explodes random disk I/O and CPU — pushing feed p95 latency to 2.1 seconds under peak load.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why Pull fails at scale',
        text: 'You repeat the exact same 300-way sort-merge 60,000 times per second even when none of those 300 authors published anything new.'
      },
      changes: [
        { op: '~', text: 'Every feed open triggers a 300-author SQL IN() sort-merge' },
        { op: '~', text: 'Postgres CPU saturates at 98% → Feed p95 spikes to 2.1 s' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'read-p95', label: 'FEED READ P95', value: '2,100 ms!', tone: 'bad' },
        { id: 'write-ops', label: 'WRITE COST', value: '1 INSERT', tone: 'good' },
        { id: 'redis-mem', label: 'DB CPU', value: '98% saturated', tone: 'bad' },
        { id: 'page-ux', label: 'SCANS / READ', value: '300 timelines', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'reader-pull',
          kind: 'client',
          label: 'Reader\nApp',
          pos: POS.leftMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: '2.1 s wait!', tone: 'danger' },
          bottomPill: 'SLO breached'
        },
        {
          id: 'feed-svc-pull',
          kind: 'server',
          label: 'Feed\nService',
          pos: POS.center,
          tone: 'amber',
          status: 'warning',
          badge: { text: '300-way IN()', tone: 'warn' },
          bottomPill: 'pull on read'
        },
        {
          id: 'pg-pull',
          kind: 'database',
          label: 'Postgres\nPosts DB',
          pos: POS.rightMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 98, display: 'CPU 98%' },
          badge: { text: 'sort-merge jam', tone: 'danger' },
          bottomPill: '60k JOINs/s'
        },
        {
          id: 'sql-card',
          kind: 'callout-card',
          label: 'Expensive Pull Query (Per Open)',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'SELECT * FROM posts WHERE author_id IN (...300 IDs)' },
            { text: 'ORDER BY created_at DESC LIMIT 20' },
            { text: '60k/s × 300 timelines → Postgres melts (2.1 s p95)!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-r-svc', from: 'reader-pull', to: 'feed-svc-pull', bidirectional: true },
        { id: 'e-svc-pg', from: 'feed-svc-pull', to: 'pg-pull', bidirectional: true, label: '300-ID JOIN' }
      ],
      flows: [
        { id: 'f-s2-heavy', edgeIds: ['e-r-svc', 'e-svc-pg'], kind: 'heavy', ratePerSec: 1.15 },
        { id: 'f-s2-fail', edgeIds: ['e-svc-pg'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 3 — SOLUTION: Fan-out write
    {
      step: 3,
      shortLabel: 'Fan-out write',
      badge: 'SOLUTION',
      title: 'Fan-out on Write (Push) pre-computes timelines in Redis',
      summary: [
        'When Bob (300 followers) publishes a post, an async Kafka Fan-out Worker pushes his post_id into all 300 followers’ pre-computed Redis Sorted Sets via ZADD feed:{uid} timestamp post_id.',
        'Opening a feed now requires zero SQL JOINs — just one O(log N) Redis ZREVRANGE call that completes in 12 ms!'
      ],
      callout: {
        kind: 'tip',
        label: 'Why Sorted Sets (ZSET)?',
        text: 'Redis ZSET keeps post_ids automatically ordered by publish timestamp (or Snowflake ID), giving O(log N) inserts and O(log N + 20) top-page reads.'
      },
      changes: [
        { op: '+', text: 'Async Kafka Fan-out Worker pushes post_id to 300 followers' },
        { op: '+', text: 'Per-user Redis Sorted Set timeline (ZADD / ZREVRANGE)' },
        { op: '~', text: 'Feed read latency drops from 2,100 ms → 12 ms p95' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'read-p95', label: 'FEED READ P95', value: '12 ms!', tone: 'good' },
        { id: 'write-ops', label: 'WRITE FAN-OUT', value: '300 ZADDs', tone: 'good' },
        { id: 'redis-mem', label: 'READ COMPLEXITY', value: 'O(log N)', tone: 'good' },
        { id: 'page-ux', label: 'SQL JOINS', value: '0 per read', tone: 'good' }
      ],
      nodes: [
        {
          id: 'bob-author',
          kind: 'client',
          label: 'Bob\n(300 flw)',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'posts photo', tone: 'ok' },
          bottomPill: 'normal user'
        },
        {
          id: 'kafka-push',
          kind: 'queue',
          label: 'Kafka\nFan-out',
          pos: POS.topMid,
          tone: 'amber',
          status: 'healthy',
          meter: { value: 26, display: '300 ops' },
          badge: { text: 'async worker', tone: 'ok' },
          bottomPill: 'decoupled'
        },
        {
          id: 'redis-zset',
          kind: 'cache',
          label: 'Redis\nTimelines',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'ZADD feed:{uid}', tone: 'ok' },
          bottomPill: 'Sorted Set'
        },
        {
          id: 'follower-app',
          kind: 'users',
          label: 'Follower\nApp',
          pos: POS.botLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '12 ms p95 ✓', tone: 'ok' },
          bottomPill: 'instant load'
        },
        {
          id: 'feed-svc-push',
          kind: 'server',
          label: 'Feed\nService',
          pos: POS.botMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'ZREVRANGE 0 19', tone: 'ok' },
          bottomPill: '0 SQL JOINs'
        }
      ],
      edges: [
        { id: 'e-bob-kafka', from: 'bob-author', to: 'kafka-push', label: 'post event' },
        { id: 'e-kafka-redis', from: 'kafka-push', to: 'redis-zset', label: '300 ZADDs' },
        { id: 'e-flw-svc', from: 'follower-app', to: 'feed-svc-push', bidirectional: true },
        { id: 'e-svc-redis', from: 'feed-svc-push', to: 'redis-zset', bidirectional: true, label: 'ZREVRANGE 20' }
      ],
      flows: [
        { id: 'f-s3-push', edgeIds: ['e-bob-kafka', 'e-kafka-redis'], kind: 'event', ratePerSec: 0.85 },
        { id: 'f-s3-read', edgeIds: ['e-flw-svc', 'e-svc-redis'], kind: 'cache-hit', ratePerSec: 1.0, phaseOffset: 0.35 }
      ]
    },

    // STEP 4 — TECHNIQUE: Store IDs only
    {
      step: 4,
      shortLabel: 'Store IDs only',
      badge: 'TECHNIQUE',
      title: 'Store only (post_id, score) in timelines and hydrate via MGET',
      summary: [
        'Never duplicate full post JSON, captions, or media URLs inside 300 followers’ Redis timelines — doing so bloats RAM 10× and leaves edits stale everywhere.',
        'Store only tiny 16-byte (post_id, score) tuples capped to the latest 800 entries via ZREMRANGEBYRANK, then hydrate the 20 returned IDs in one batched MGET.'
      ],
      callout: {
        kind: 'insight',
        label: 'Memory math',
        text: '800 IDs × ~24 B overhead ≈ 19 KB per active user instead of 2+ MB for duplicated JSON bodies — and post edits or deletes take effect immediately on hydration.'
      },
      changes: [
        { op: '+', text: 'Redis ZSET stores (post_id, timestamp) only, capped at 800 items' },
        { op: '+', text: 'Batched MGET hydrates full post bodies & author profiles on read' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'read-p95', label: 'FEED READ P95', value: '18 ms', tone: 'good' },
        { id: 'write-ops', label: 'ENTRY SIZE', value: '16 B (ID only)', tone: 'good' },
        { id: 'redis-mem', label: 'TIMELINE CAP', value: '800 IDs max', tone: 'good' },
        { id: 'page-ux', label: 'HYDRATION', value: '1× MGET (20)', tone: 'good' }
      ],
      nodes: [
        {
          id: 'bob-s4',
          kind: 'client',
          label: 'Bob\n(300 flw)',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'saves 1× body', tone: 'ok' },
          bottomPill: 'no duplication'
        },
        {
          id: 'kafka-s4',
          kind: 'queue',
          label: 'Kafka\nFan-out',
          pos: POS.topMid,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'IDs only', tone: 'ok' },
          bottomPill: 'ZREMRANGEBYRANK'
        },
        {
          id: 'redis-ids',
          kind: 'cache',
          label: 'Redis\nID Sets',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          meter: { value: 32, display: '19 KB' },
          badge: { text: 'cap 800 IDs', tone: 'ok' },
          bottomPill: '(post_id, ts)'
        },
        {
          id: 'reader-s4',
          kind: 'client',
          label: 'Follower\nApp',
          pos: POS.botLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '18 ms p95 ✓', tone: 'ok' },
          bottomPill: 'fresh edits'
        },
        {
          id: 'svc-s4',
          kind: 'server',
          label: 'Feed\nService',
          pos: POS.botMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'hydrate MGET', tone: 'ok' },
          bottomPill: '20 IDs → JSON'
        },
        {
          id: 'post-cache',
          kind: 'database',
          label: 'Post &\nUser Cache',
          pos: POS.botRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1× JSON copy', tone: 'ok' },
          bottomPill: 'MGET batch'
        }
      ],
      edges: [
        { id: 'e-s4-bk', from: 'bob-s4', to: 'kafka-s4' },
        { id: 'e-s4-kr', from: 'kafka-s4', to: 'redis-ids', label: 'ID + trim 800' },
        { id: 'e-s4-rs', from: 'reader-s4', to: 'svc-s4', bidirectional: true },
        { id: 'e-s4-sr', from: 'svc-s4', to: 'redis-ids', bidirectional: true, label: '20 IDs' },
        { id: 'e-s4-sp', from: 'svc-s4', to: 'post-cache', bidirectional: true, label: 'MGET 20' }
      ],
      flows: [
        { id: 'f-s4-push', edgeIds: ['e-s4-bk', 'e-s4-kr'], kind: 'event', ratePerSec: 0.75 },
        { id: 'f-s4-ids', edgeIds: ['e-s4-rs', 'e-s4-sr'], kind: 'cache-hit', ratePerSec: 0.9, phaseOffset: 0.25 },
        { id: 'f-s4-mget', edgeIds: ['e-s4-sp'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.55 }
      ]
    },

    // STEP 5 — PROBLEM: Celebrity bomb
    {
      step: 5,
      shortLabel: 'Celebrity bomb',
      badge: 'PROBLEM',
      title: 'A 40M-follower celebrity post triggers a write-amplification storm',
      summary: [
        'Pure Fan-out on Write collapses the moment a mega-account with 40 million followers publishes a single photo.',
        'Queueing 40 million Redis ZADDs saturates Kafka fan-out workers for 12 minutes — delaying every normal user’s posts behind a single celebrity hotkey!'
      ],
      callout: {
        kind: 'warn',
        label: 'The hotkey problem',
        text: 'Social graphs follow a heavy power-law distribution: 0.01% of accounts generate the majority of fan-out writes and starve the entire worker fleet.'
      },
      changes: [
        { op: '~', text: '1 celebrity post explodes into 40,000,000 Redis ZADDs' },
        { op: '-', text: 'Kafka fan-out lag spikes to 12 minutes — normal posts stall' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'read-p95', label: 'DELIVERY LAG', value: '12 min!', tone: 'bad' },
        { id: 'write-ops', label: 'WRITE FAN-OUT', value: '40M ZADDs!', tone: 'bad' },
        { id: 'redis-mem', label: 'KAFKA WORKERS', value: '99% choked', tone: 'bad' },
        { id: 'page-ux', label: 'NORMAL POSTS', value: 'Starved!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'celeb-s5',
          kind: 'client',
          label: 'Celebrity\n(40M flw)',
          pos: POS.topLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '1 new photo!', tone: 'danger' },
          bottomPill: '40M followers'
        },
        {
          id: 'kafka-s5',
          kind: 'queue',
          label: 'Kafka\nFan-out',
          pos: POS.topMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 99, display: '12m lag' },
          badge: { text: '40M queued!', tone: 'danger' },
          bottomPill: 'workers choked'
        },
        {
          id: 'redis-s5',
          kind: 'cache',
          label: 'Redis\nTimelines',
          pos: POS.topRight,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 98, display: '98%' },
          badge: { text: '40M ZADDs!', tone: 'danger' },
          bottomPill: 'hotkey flood'
        },
        {
          id: 'normal-s5',
          kind: 'users',
          label: 'Normal\nUsers',
          pos: POS.botLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'posts stuck!', tone: 'danger' },
          bottomPill: 'starved 12m'
        },
        {
          id: 'svc-s5',
          kind: 'server',
          label: 'Feed\nService',
          pos: POS.botMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'stale feeds', tone: 'warn' },
          bottomPill: 'queue jammed'
        }
      ],
      edges: [
        { id: 'e-s5-ck', from: 'celeb-s5', to: 'kafka-s5', label: '1 → 40M' },
        { id: 'e-s5-kr', from: 'kafka-s5', to: 'redis-s5', label: '40M ZADDs!' },
        { id: 'e-s5-nk', from: 'normal-s5', to: 'kafka-s5', style: 'dashed', label: 'blocked' },
        { id: 'e-s5-sr', from: 'svc-s5', to: 'redis-s5', style: 'dashed' }
      ],
      flows: [
        { id: 'f-s5-bomb', edgeIds: ['e-s5-ck', 'e-s5-kr'], kind: 'heavy', ratePerSec: 1.45 },
        { id: 'f-s5-starve', edgeIds: ['e-s5-nk'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.65, phaseOffset: 0.3 }
      ]
    },

    // STEP 6 — SOLUTION: Hybrid fan-out
    {
      step: 6,
      shortLabel: 'Hybrid fan-out',
      badge: 'SOLUTION',
      title: 'Hybrid Fan-out: push normal users, pull & merge celebrities',
      summary: [
        'Twitter and Instagram solve the hotkey bomb with Hybrid Fan-out: accounts under ~50k followers still fan out on write into Redis timelines.',
        'Mega-accounts are flagged as celebrity (0 fan-out writes); their recent posts live in a tiny cached celebrity bucket and are merged on the fly at read time in ~38 ms!'
      ],
      callout: {
        kind: 'tip',
        label: 'Best of both worlds',
        text: 'Most users follow only 5–15 celebrities, so pulling 10 tiny cached celebrity lists and k-way merging them with your pre-pushed Redis timeline costs < 15 ms.'
      },
      changes: [
        { op: '+', text: 'Celebrity threshold (> 50k followers) skips write fan-out' },
        { op: '+', text: 'Dedicated Celeb Bucket caches recent posts (1 write total)' },
        { op: '+', text: 'Feed Merger blends pre-pushed Redis + celebrity pull at read' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'read-p95', label: 'FEED READ P95', value: '38 ms', tone: 'good' },
        { id: 'write-ops', label: 'CELEB WRITE', value: '1 write only!', tone: 'good' },
        { id: 'redis-mem', label: 'KAFKA LAG', value: '< 100 ms ✓', tone: 'good' },
        { id: 'page-ux', label: 'STRATEGY', value: 'Hybrid P+P', tone: 'good' }
      ],
      nodes: [
        {
          id: 'normal-s6',
          kind: 'client',
          label: 'Normal\n(<50k flw)',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'push path', tone: 'ok' },
          bottomPill: '300 ZADDs'
        },
        {
          id: 'kafka-s6',
          kind: 'queue',
          label: 'Kafka\nFan-out',
          pos: POS.topMid,
          tone: 'green',
          status: 'healthy',
          meter: { value: 24, display: '<100ms' },
          badge: { text: 'skips celebs ✓', tone: 'ok' },
          bottomPill: 'zero storms'
        },
        {
          id: 'redis-s6',
          kind: 'cache',
          label: 'Redis\nTimelines',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'pushed IDs', tone: 'ok' },
          bottomPill: 'normal posts'
        },
        {
          id: 'celeb-s6',
          kind: 'client',
          label: 'Celebrity\n(40M flw)',
          pos: POS.botLeft,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1 write only!', tone: 'ok' },
          bottomPill: 'no fan-out'
        },
        {
          id: 'celeb-bucket-s6',
          kind: 'cache',
          label: 'Celeb\nBucket',
          pos: POS.botMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'hot small set', tone: 'ok' },
          bottomPill: 'pulled on read'
        },
        {
          id: 'merger-s6',
          kind: 'orchestrator',
          label: 'Feed\nMerger',
          pos: POS.botRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '38 ms p95 ✓', tone: 'ok' },
          bottomPill: 'push + pull'
        }
      ],
      edges: [
        { id: 'e-s6-nk', from: 'normal-s6', to: 'kafka-s6' },
        { id: 'e-s6-kr', from: 'kafka-s6', to: 'redis-s6', label: 'push' },
        { id: 'e-s6-cb', from: 'celeb-s6', to: 'celeb-bucket-s6', label: '1 write' },
        { id: 'e-s6-rm', from: 'redis-s6', to: 'merger-s6', label: 'pushed IDs' },
        { id: 'e-s6-bm', from: 'celeb-bucket-s6', to: 'merger-s6', label: 'pull celeb' }
      ],
      flows: [
        { id: 'f-s6-push', edgeIds: ['e-s6-nk', 'e-s6-kr', 'e-s6-rm'], kind: 'event', ratePerSec: 0.8 },
        { id: 'f-s6-pull', edgeIds: ['e-s6-cb', 'e-s6-bm'], kind: 'cache-hit', ratePerSec: 0.85, phaseOffset: 0.35 }
      ]
    },

    // STEP 7 — TECHNIQUE: Ranking stage
    {
      step: 7,
      shortLabel: 'Ranking stage',
      badge: 'TECHNIQUE',
      title: 'Merge top 200 candidates, filter blocks, then ML-rank top 20',
      summary: [
        'Chronological merging is only stage 1. Modern feeds gather ~200 candidate post IDs (pre-pushed + followed celebrities) and strip muted, blocked, or already-seen items.',
        'A lightweight ML Ranking Service scores those 200 candidates by affinity, recency, and engagement — returning the top 20 inside our < 150 ms budget.'
      ],
      callout: {
        kind: 'insight',
        label: 'Why 200 → 20?',
        text: 'Running ML over 100k posts per request is impossible; pre-filtering to 200 fresh candidates keeps ranking inference under 25 ms with graceful chronological fallback on timeout.'
      },
      changes: [
        { op: '+', text: 'Candidate Filter removes muted, blocked, and seen IDs (200 pool)' },
        { op: '+', text: 'ML Ranking Service scores top 200 → returns top 20 (~62 ms total)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'read-p95', label: 'TOTAL READ P95', value: '62 ms', tone: 'good' },
        { id: 'write-ops', label: 'CANDIDATES', value: '200 → 20', tone: 'good' },
        { id: 'redis-mem', label: 'ML BUDGET', value: '24 ms p95', tone: 'good' },
        { id: 'page-ux', label: 'FALLBACK', value: 'Chronological', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'redis-s7',
          kind: 'cache',
          label: 'Redis\nTimelines',
          pos: POS.topLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: '150 pushed IDs', tone: 'ok' },
          bottomPill: 'normal pool'
        },
        {
          id: 'celeb-s7',
          kind: 'cache',
          label: 'Celeb\nBucket',
          pos: POS.botLeft,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '50 pulled IDs', tone: 'ok' },
          bottomPill: 'celeb pool'
        },
        {
          id: 'filter-s7',
          kind: 'gateway',
          label: 'Candidate\nFilter',
          pos: POS.center,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '200 clean IDs', tone: 'ok' },
          bottomPill: 'mutes/blocks'
        },
        {
          id: 'ml-rank',
          kind: 'orchestrator',
          label: 'ML Rank\nService',
          pos: POS.topRight,
          tone: 'blue',
          status: 'healthy',
          meter: { value: 38, display: '24 ms' },
          badge: { text: 'score 200', tone: 'ok' },
          bottomPill: 'affinity + age'
        },
        {
          id: 'reader-s7',
          kind: 'client',
          label: 'Reader\nApp',
          pos: POS.botRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'top 20 feed ✓', tone: 'ok' },
          bottomPill: '62 ms total'
        }
      ],
      edges: [
        { id: 'e-s7-rf', from: 'redis-s7', to: 'filter-s7' },
        { id: 'e-s7-cf', from: 'celeb-s7', to: 'filter-s7' },
        { id: 'e-s7-fm', from: 'filter-s7', to: 'ml-rank', label: '200 IDs' },
        { id: 'e-s7-mr', from: 'ml-rank', to: 'reader-s7', label: 'top 20' }
      ],
      flows: [
        { id: 'f-s7-norm', edgeIds: ['e-s7-rf', 'e-s7-fm', 'e-s7-mr'], kind: 'cache-hit', ratePerSec: 0.85 },
        { id: 'f-s7-celeb', edgeIds: ['e-s7-cf', 'e-s7-fm', 'e-s7-mr'], kind: 'response', ratePerSec: 0.7, phaseOffset: 0.45 }
      ]
    },

    // STEP 8 — PROBLEM: Offset drift
    {
      step: 8,
      shortLabel: 'Offset drift',
      badge: 'PROBLEM',
      title: 'OFFSET pagination duplicates posts and degrades on deep scroll',
      summary: [
        'Paginating a live feed with LIMIT 20 OFFSET 20 breaks immediately: if 3 new posts arrive at the top while you read page 1, page 2 shifts down and repeats 3 posts you already saw!',
        'Worse, deep scrolling to OFFSET 5000 forces Postgres or Redis to scan and discard 5,000 rows before returning 20.'
      ],
      callout: {
        kind: 'warn',
        label: 'Never OFFSET a live stream',
        text: 'OFFSET counts rows from the moving head of the feed — every new insert shifts every subsequent page and turns deep scroll into O(N) wasted work.'
      },
      changes: [
        { op: '~', text: '3 new posts arrive at head → OFFSET 20 repeats 3 seen items' },
        { op: '~', text: 'Deep OFFSET 5000 scans 5,020 entries (O(N) CPU waste)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'read-p95', label: 'OFFSET 5000', value: 'O(N) scan!', tone: 'bad' },
        { id: 'write-ops', label: 'PAGE 2 BUG', value: '3 duplicates!', tone: 'bad' },
        { id: 'redis-mem', label: 'ROWS DISCARDED', value: '5,000 wasted', tone: 'bad' },
        { id: 'page-ux', label: 'SCROLL UX', value: 'Broken!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'reader-s8',
          kind: 'client',
          label: 'Scrolling\nReader',
          pos: POS.leftMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: '3 dupes seen!', tone: 'danger' },
          bottomPill: 'OFFSET 20'
        },
        {
          id: 'api-s8',
          kind: 'server',
          label: 'Feed\nAPI',
          pos: POS.center,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'shifted page', tone: 'warn' },
          bottomPill: 'moving head'
        },
        {
          id: 'store-s8',
          kind: 'database',
          label: 'Timeline\nStore',
          pos: POS.rightMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 88, display: '88%' },
          badge: { text: 'scans 5020 rows', tone: 'danger' },
          bottomPill: 'O(N) skip'
        },
        {
          id: 'drift-card',
          kind: 'callout-card',
          label: 'Why OFFSET Breaks Live Feeds',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'Page 1 reads posts [#1..#20] while scrolling' },
            { text: '+3 new posts arrive at top → old #18..#20 shift to 21..23' },
            { text: 'Page 2 (OFFSET 20) repeats #18, #19, #20!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-s8-ra', from: 'reader-s8', to: 'api-s8', bidirectional: true },
        { id: 'e-s8-as', from: 'api-s8', to: 'store-s8', bidirectional: true, label: 'OFFSET 5000' }
      ],
      flows: [
        { id: 'f-s8-heavy', edgeIds: ['e-s8-ra', 'e-s8-as'], kind: 'heavy', ratePerSec: 1.0 },
        { id: 'f-s8-fail', edgeIds: ['e-s8-ra'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.82, phaseOffset: 0.4 }
      ]
    },

    // STEP 9 — SOLUTION: Cursor page
    {
      step: 9,
      shortLabel: 'Cursor page',
      badge: 'SOLUTION',
      title: 'Keyset / Cursor Pagination stays O(log N) with zero drift',
      summary: [
        'Pass the last seen post’s timestamp or Snowflake ID as an opaque cursor: WHERE post_id < :lastCursor LIMIT 20 in SQL, or ZREVRANGEBYSCORE feed:{uid} (lastScore -inf LIMIT 0 20 in Redis.',
        'The index jumps straight to the cursor anchor in O(log N) time — zero duplicate or skipped items even while thousands of new posts stream in at the top!'
      ],
      callout: {
        kind: 'tip',
        label: 'Tie-breaking matters',
        text: 'Encode (timestamp, post_id) together — or use a time-ordered 64-bit Snowflake ID — so two posts published in the same millisecond never get skipped.'
      },
      changes: [
        { op: '-', text: 'Removed OFFSET-based page numbering on live feeds' },
        { op: '+', text: 'Keyset cursor seek (ZREVRANGEBYSCORE / WHERE post_id < :cursor)' },
        { op: '~', text: 'Deep scroll drops from O(N) row scans → O(log N) index seek' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'read-p95', label: 'DEEP SCROLL', value: 'O(log N) seek', tone: 'good' },
        { id: 'write-ops', label: 'DUPLICATES', value: '0 items ✓', tone: 'good' },
        { id: 'redis-mem', label: 'ROWS WASTED', value: '0 scanned', tone: 'good' },
        { id: 'page-ux', label: 'SCROLL UX', value: 'Exact cursor ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'reader-s9',
          kind: 'client',
          label: 'Scrolling\nReader',
          pos: POS.leftMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: '0 dupes ✓', tone: 'ok' },
          bottomPill: 'cursor=p891'
        },
        {
          id: 'api-s9',
          kind: 'server',
          label: 'Feed\nAPI',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'keyset seek', tone: 'ok' },
          bottomPill: 'stable anchor'
        },
        {
          id: 'store-s9',
          kind: 'cache',
          label: 'Redis / DB\nIndex',
          pos: POS.rightMid,
          tone: 'green',
          status: 'healthy',
          meter: { value: 14, display: '14%' },
          badge: { text: 'ZREVRANGEBYSCORE', tone: 'ok' },
          bottomPill: '0 wasted scan'
        },
        {
          id: 'cursor-card',
          kind: 'callout-card',
          label: 'Cursor / Keyset Pagination',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'SQL: WHERE post_id < :lastCursor ORDER BY post_id DESC LIMIT 20' },
            { text: 'Redis: ZREVRANGEBYSCORE feed:{uid} (score -inf LIMIT 0 20' },
            { text: 'Zero dupes or skips even under live inserts ✓', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-s9-ra', from: 'reader-s9', to: 'api-s9', bidirectional: true, label: 'cursor=p891' },
        { id: 'e-s9-as', from: 'api-s9', to: 'store-s9', bidirectional: true, label: 'score < cursor' }
      ],
      flows: [
        { id: 'f-s9-seek', edgeIds: ['e-s9-ra', 'e-s9-as'], kind: 'cache-hit', ratePerSec: 0.95 },
        { id: 'f-s9-res', edgeIds: ['e-s9-as', 'e-s9-ra'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    },

    // STEP 10 — TECHNIQUE: Inactive trim
    {
      step: 10,
      shortLabel: 'Inactive trim',
      badge: 'TECHNIQUE',
      title: 'Skip inactive users during fan-out and backfill on return',
      summary: [
        'In large social networks, 50–65% of registered accounts have not opened the app in 30+ days. Pushing Redis timelines for dormant users wastes terabytes of RAM and fan-out CPU.',
        'Fan-out workers check a compact active-user filter (last_seen < 30d) and skip dormant followers; if a dormant user returns, a Backfill Loader rebuilds their timeline once on demand.'
      ],
      callout: {
        kind: 'tip',
        label: 'Production cost lever',
        text: 'Combining 800-ID timeline caps + 30-day inactive pruning + Redis TTLs routinely cuts timeline cluster RAM bills by 60–70% with zero impact on active DAU.'
      },
      changes: [
        { op: '+', text: 'Active-user filter (last_seen < 30d) gates Kafka fan-out writes' },
        { op: '+', text: 'On-demand Backfill Loader warms cache if a dormant user returns' },
        { op: '~', text: 'Redis timeline RAM drops ~60% (3.0 TB → 1.2 TB)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'read-p95', label: 'ACTIVE READ', value: '38 ms', tone: 'good' },
        { id: 'write-ops', label: 'FAN-OUT SAVED', value: '-60% writes', tone: 'good' },
        { id: 'redis-mem', label: 'REDIS RAM', value: '1.2 TB (-60%)', tone: 'good' },
        { id: 'page-ux', label: 'DORMANT RETURN', value: '1× backfill', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'kafka-s10',
          kind: 'queue',
          label: 'Kafka\nFan-out',
          pos: POS.topLeft,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'checks active', tone: 'ok' },
          bottomPill: '30d filter'
        },
        {
          id: 'active-s10',
          kind: 'gateway',
          label: 'Active\nFilter',
          pos: POS.topMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'last_seen < 30d', tone: 'ok' },
          bottomPill: '40% active'
        },
        {
          id: 'redis-s10',
          kind: 'cache',
          label: 'Redis\nTimelines',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          meter: { value: 38, display: '1.2 TB' },
          badge: { text: 'active only ✓', tone: 'ok' },
          bottomPill: 'TTL 30 days'
        },
        {
          id: 'dormant-s10',
          kind: 'client',
          label: 'Dormant\n(>30d)',
          pos: POS.botLeft,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'skipped on write', tone: 'neutral' },
          bottomPill: '0 Redis RAM'
        },
        {
          id: 'backfill-s10',
          kind: 'server',
          label: 'Backfill\nLoader',
          pos: POS.botMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'on-demand', tone: 'ok' },
          bottomPill: 'rebuilds once'
        },
        {
          id: 'postdb-s10',
          kind: 'database',
          label: 'Posts &\nGraph DB',
          pos: POS.botRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'source of truth', tone: 'neutral' },
          bottomPill: 'cold pull'
        }
      ],
      edges: [
        { id: 'e-s10-ka', from: 'kafka-s10', to: 'active-s10' },
        { id: 'e-s10-ar', from: 'active-s10', to: 'redis-s10', label: 'active → ZADD' },
        { id: 'e-s10-db', from: 'dormant-s10', to: 'backfill-s10', style: 'dashed', label: 'returns' },
        { id: 'e-s10-bp', from: 'backfill-s10', to: 'postdb-s10', style: 'dashed', label: 'pull once' },
        { id: 'e-s10-br', from: 'backfill-s10', to: 'redis-s10', style: 'dashed', label: 'warm cache' }
      ],
      flows: [
        { id: 'f-s10-active', edgeIds: ['e-s10-ka', 'e-s10-ar'], kind: 'event', ratePerSec: 0.9 },
        { id: 'f-s10-backfill', edgeIds: ['e-s10-db', 'e-s10-bp'], kind: 'request', ratePerSec: 0.4, phaseOffset: 0.3 },
        { id: 'f-s10-warm', edgeIds: ['e-s10-br'], kind: 'cache-hit', ratePerSec: 0.4, phaseOffset: 0.7 }
      ]
    },

    // STEP 11 — PLAYGROUND: Sandbox
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Simulate Pull, Push, and Hybrid fan-out under celebrity load',
      summary: [
        'Switch between Pull-Only, Push-Only, and Hybrid fan-out for a 300-follower user vs a 40M-follower celebrity to watch Kafka lag, Redis RAM, and read p95 react live.',
        'Toggle OFFSET vs Cursor pagination and 30-day inactive pruning to see every trade-off from a senior news-feed interview side by side.'
      ],
      callout: {
        kind: 'insight',
        label: 'Interview checklist',
        text: '100:1 read/write → Hybrid fan-out (push normal, pull celebrity) · store IDs only (cap 800) + MGET hydrate · ML rank 200 → 20 · cursor pagination · prune >30d inactive.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'read-p95', label: 'FEED READ P95', value: '38 ms', tone: 'good' },
        { id: 'write-ops', label: 'WRITE FAN-OUT OPS', value: '1 bucket write', tone: 'good' },
        { id: 'redis-mem', label: 'REDIS MEMORY', value: '1.2 TB (trimmed)', tone: 'good' },
        { id: 'page-ux', label: 'PAGINATION UX', value: 'O(log N) exact ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sb-author',
          kind: 'client',
          label: 'Celebrity\n(40M flw)',
          pos: POS.topLeft,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'no fan-out ✓', tone: 'ok' },
          bottomPill: 'pull flag'
        },
        {
          id: 'sb-kafka',
          kind: 'queue',
          label: 'Kafka\nFan-out',
          pos: POS.topMid,
          tone: 'green',
          status: 'healthy',
          meter: { value: 14, display: '14%' },
          badge: { text: '0 celeb ops', tone: 'ok' },
          bottomPill: 'skips >30d'
        },
        {
          id: 'sb-redis',
          kind: 'cache',
          label: 'Redis\nTimelines',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          meter: { value: 38, display: '1.2 TB' },
          badge: { text: 'pushed IDs', tone: 'ok' },
          bottomPill: 'cap 800 IDs'
        },
        {
          id: 'sb-reader',
          kind: 'users',
          label: 'Feed\nReaders',
          pos: POS.botLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '38 ms p95 ✓', tone: 'ok' },
          bottomPill: 'cursor seek'
        },
        {
          id: 'sb-api',
          kind: 'orchestrator',
          label: 'Feed\nService',
          pos: POS.botMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'push+pull merge', tone: 'ok' },
          bottomPill: 'ZREVRANGEBYSCORE'
        },
        {
          id: 'sb-storage',
          kind: 'cache',
          label: 'Celeb\nBucket',
          pos: POS.botRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'pulled on read', tone: 'ok' },
          bottomPill: 'small hot set'
        }
      ],
      edges: [
        { id: 'e-author-celeb', from: 'sb-author', to: 'sb-storage', label: '1 bucket write' },
        { id: 'e-reader-api', from: 'sb-reader', to: 'sb-api', bidirectional: true },
        { id: 'e-api-redis', from: 'sb-api', to: 'sb-redis', bidirectional: true, label: 'pushed IDs' },
        { id: 'e-api-celeb', from: 'sb-api', to: 'sb-storage', bidirectional: true, label: 'pull celeb' }
      ],
      flows: [
        { id: 'f-celeb-write', edgeIds: ['e-author-celeb'], kind: 'event', ratePerSec: 0.65 },
        { id: 'f-read-push', edgeIds: ['e-reader-api', 'e-api-redis'], kind: 'cache-hit', ratePerSec: 0.9, phaseOffset: 0.2 },
        { id: 'f-read-celeb', edgeIds: ['e-api-celeb'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.55 }
      ]
    }
  ]
};
