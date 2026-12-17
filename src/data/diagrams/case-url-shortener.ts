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
// Every simultaneous pair is spaced >= 2.2 grid units apart with safe badge/pill margins.
const POS = {
  // Step 1: Back-of-envelope scale cards + 3-node overview
  cardTopL: { gx: -4.2, gy: -0.6 }, // (-158, -110)
  cardTopR: { gx: -0.6, gy: -4.2 }, // (+158, -110)
  s1Users: { gx: -1.3, gy: 4.7 }, // (-264, +78)
  s1Api: { gx: 1.7, gy: 1.7 }, // (0, +78)
  s1Db: { gx: 4.7, gy: -1.3 }, // (+264, +78)

  // Steps 2, 3, 5: Linear 3-node chain + optional top card
  leftMid: { gx: -3.1, gy: 3.1 }, // (-273, 0)
  centerMid: { gx: 0, gy: 0 }, // (0, 0)
  rightMid: { gx: 3.1, gy: -3.1 }, // (+273, 0)
  cardTopCenter: { gx: -2.9, gy: -2.9 }, // (0, -133)

  // Step 4: Dual API pods + Range Allocator + Postgres
  s4Users: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s4PodA: { gx: -2.0, gy: -2.0 }, // (0, -92)
  s4PodB: { gx: 2.0, gy: 2.0 }, // (0, +92)
  s4Alloc: { gx: 0.9, gy: -4.7 }, // (+246, -87)
  s4Db: { gx: 4.7, gy: -0.9 }, // (+246, +87)

  // Steps 6–9: Edge/API + Redis + Sharded Postgres (+ optional Bot Scanner)
  s6Users: { gx: -3.3, gy: 3.3 }, // (-290, 0)
  s6Bots: { gx: -4.7, gy: 0.9 }, // (-246, -87)
  s6RealUsers: { gx: -0.9, gy: 4.7 }, // (-246, +87)
  s6Api: { gx: -0.4, gy: 0.4 }, // (-35, 0)
  s6Redis: { gx: 0.7, gy: -4.5 }, // (+229, -87)
  s6Db: { gx: 4.5, gy: -0.7 }, // (+229, +87)

  // Steps 10–11: Full production & interactive sandbox topology
  prodUsersSolo: { gx: -3.3, gy: 3.3 }, // (-290, 0)
  prodUsersTop: { gx: -4.9, gy: 1.7 }, // (-290, -74)
  prodBotsBot: { gx: -1.6, gy: 5.0 }, // (-290, +78)
  prodEdge: { gx: -1.0, gy: 1.0 }, // (-88, 0)
  prodRedis: { gx: -1.2, gy: -3.2 }, // (+88, -101)
  prodDb: { gx: 3.2, gy: 1.2 }, // (+88, +101)
  prodKafka: { gx: 1.5, gy: -5.1 }, // (+290, -83)
  prodAnalytics: { gx: 5.1, gy: -1.5 }, // (+290, +83)
  viaCorridor: { gx: 0.9, gy: -1.1 } // (+88, -5) clean corridor between Redis & Postgres
};

function computeUrlShortenerSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const is301 = String(state.redirectCode ?? '302-tracked') === '301-cached';
  const cacheEnabled = Boolean(state.cacheEnabled ?? true);
  const asyncAnalytics = Boolean(state.asyncAnalytics ?? true);
  const botAttack = Boolean(state.botAttack ?? false);
  const bloomEnabled = Boolean(state.bloomEnabled ?? true);

  // Real user traffic hitting origin: 25k/s viral peak under 302 vs ~7.5k/s under 301 browser caching
  const originUserQps = is301 ? 7500 : 25000;
  const dbReadFromUsers = cacheEnabled ? Math.round(originUserQps * 0.03) : originUserQps;
  const botBypassQps = botAttack ? (bloomEnabled ? 150 : 15000) : 0;

  // Synchronous UPDATE urls SET clicks = clicks + 1 creates hot-row lock contention
  const syncWritePenalty = asyncAnalytics ? 0 : is301 ? 38 : 78;
  const dbReadCpu = Math.round(((dbReadFromUsers + botBypassQps) / 14000) * 85);
  const dbCpu = Math.min(100, Math.max(8, 6 + dbReadCpu + syncWritePenalty));

  // Redirect p95 latency
  let p95Ms = is301 ? 3 : 4;
  if (!cacheEnabled) p95Ms += is301 ? 140 : 420;
  if (!asyncAnalytics) p95Ms += is301 ? 180 : 680;
  if (botAttack && !bloomEnabled) p95Ms += 310;
  if (dbCpu >= 95) p95Ms = Math.max(p95Ms, 820);

  const p95Tone = p95Ms <= 15 ? 'good' : p95Ms <= 200 ? 'warn' : 'bad';
  const dbTone = dbCpu <= 45 ? 'good' : dbCpu <= 75 ? 'warn' : 'bad';

  const analyticsValue = is301
    ? '~28% (301 blind)'
    : asyncAnalytics
      ? dbCpu >= 95
        ? 'Degraded (5xx)'
        : '99.9% (Async)'
      : dbCpu >= 95
        ? 'Drops (Lock)'
        : '100% (Locking)';
  const analyticsTone = is301
    ? 'bad'
    : asyncAnalytics && dbCpu < 95
      ? 'good'
      : dbCpu >= 95
        ? 'bad'
        : 'warn';

  const shieldValue = botAttack
    ? bloomEnabled
      ? '99% Blocked'
      : 'Penetrated!'
    : bloomEnabled
      ? 'Bloom Armed'
      : 'Unprotected';
  const shieldTone = botAttack
    ? bloomEnabled
      ? 'good'
      : 'bad'
    : bloomEnabled
      ? 'good'
      : 'warn';

  const redisCpu = cacheEnabled ? (is301 ? 10 : 24) + (botAttack && !bloomEnabled ? 22 : 0) : 0;
  const edgeStatus =
    dbCpu >= 90
      ? 'overloaded'
      : p95Ms > 50 || (botAttack && !bloomEnabled)
        ? 'warning'
        : 'healthy';
  const dbStatus = dbCpu >= 85 ? 'overloaded' : dbCpu >= 55 ? 'warning' : 'healthy';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'users',
      kind: 'users',
      label: 'Users',
      pos: botAttack ? POS.prodUsersTop : POS.prodUsersSolo,
      tone: 'blue',
      status: p95Ms > 250 ? 'warning' : 'healthy',
      badge: {
        text: is301 ? '301 browser cache' : '302 tracked clicks',
        tone: is301 ? 'warn' : 'ok'
      },
      bottomPill: is301 ? '7.5k/s origin' : '25k/s origin'
    },
    ...(botAttack
      ? [
          {
            id: 'bots',
            kind: 'client' as const,
            label: 'Bot\nScanner',
            pos: POS.prodBotsBot,
            tone: 'rose' as const,
            status: bloomEnabled ? ('warning' as const) : ('overloaded' as const),
            badge: {
              text: bloomEnabled ? '404/429 blocked' : '15k/s 404 flood!',
              tone: bloomEnabled ? ('ok' as const) : ('danger' as const)
            },
            bottomPill: 'random 7-char'
          }
        ]
      : []),
    {
      id: 'edge',
      kind: 'gateway',
      label: 'Redirect\nEdge',
      pos: POS.prodEdge,
      tone: edgeStatus === 'healthy' ? 'teal' : edgeStatus === 'warning' ? 'amber' : 'rose',
      status: edgeStatus,
      badge: {
        text: bloomEnabled ? 'Bloom + Rate ON' : 'No Edge Filter',
        tone: bloomEnabled ? 'ok' : botAttack ? 'danger' : 'warn'
      },
      bottomPill: `p95: ${p95Ms} ms`
    },
    {
      id: 'redis',
      kind: 'cache',
      label: 'Redis\nCluster',
      pos: POS.prodRedis,
      tone: cacheEnabled ? (botAttack && !bloomEnabled ? 'amber' : 'green') : 'stone',
      status: cacheEnabled ? (botAttack && !bloomEnabled ? 'warning' : 'healthy') : 'down',
      meter: cacheEnabled ? { value: redisCpu, display: `${redisCpu}%` } : undefined,
      badge: {
        text: !cacheEnabled
          ? 'Cache OFF'
          : botAttack && !bloomEnabled
            ? '15k/s bot miss!'
            : '97% hit ✓',
        tone: !cacheEnabled ? 'danger' : botAttack && !bloomEnabled ? 'warn' : 'ok'
      },
      bottomPill: cacheEnabled ? '< 1 ms GET' : 'bypassed'
    },
    {
      id: 'db',
      kind: 'database',
      label: 'Sharded\nPostgres',
      pos: POS.prodDb,
      tone: dbStatus === 'overloaded' ? 'rose' : 'violet',
      status: dbStatus,
      meter: { value: dbCpu, display: `${dbCpu}%` },
      badge: {
        text: !asyncAnalytics
          ? 'Row Lock Queue!'
          : botAttack && !bloomEnabled
            ? 'Penetration!'
            : !cacheEnabled
              ? 'Read Flood!'
              : 'Healthy ✓',
        tone: dbCpu >= 85 ? 'danger' : dbCpu >= 55 ? 'warn' : 'ok'
      },
      bottomPill: !asyncAnalytics ? 'sync clicks+1' : `${dbReadFromUsers + botBypassQps}/s reads`
    },
    {
      id: 'kafka',
      kind: 'queue',
      label: 'Kafka\nClicks',
      pos: POS.prodKafka,
      tone: asyncAnalytics ? (is301 ? 'amber' : 'teal') : 'stone',
      status: asyncAnalytics ? (is301 ? 'warning' : 'healthy') : 'down',
      badge: {
        text: !asyncAnalytics
          ? 'Async OFF'
          : is301
            ? '72% clicks blind'
            : 'non-blocking',
        tone: !asyncAnalytics ? 'warn' : is301 ? 'warn' : 'ok'
      },
      bottomPill: asyncAnalytics ? 'ClickEvent' : 'unused'
    },
    {
      id: 'analytics',
      kind: 'server',
      label: 'Batch\nAnalytics',
      pos: POS.prodAnalytics,
      tone: asyncAnalytics ? (is301 ? 'amber' : 'blue') : 'stone',
      status: asyncAnalytics ? (is301 ? 'warning' : 'healthy') : 'down',
      badge: {
        text: !asyncAnalytics
          ? 'Paused'
          : is301
            ? 'Partial counts'
            : '10s batch ✓',
        tone: !asyncAnalytics ? 'neutral' : is301 ? 'warn' : 'ok'
      },
      bottomPill: asyncAnalytics ? 'ClickHouse' : 'sync in DB'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'u-edge', from: 'users', to: 'edge', bidirectional: true },
    ...(botAttack
      ? [{ id: 'b-edge', from: 'bots', to: 'edge', style: bloomEnabled ? ('dashed' as const) : ('solid' as const) }]
      : []),
    { id: 'edge-redis', from: 'edge', to: 'redis', style: cacheEnabled ? 'solid' : 'severed' },
    {
      id: 'edge-db',
      from: 'edge',
      to: 'db',
      style: cacheEnabled && asyncAnalytics && !(botAttack && !bloomEnabled) ? 'dashed' : 'solid'
    },
    {
      id: 'edge-kafka',
      from: 'edge',
      to: 'kafka',
      via: [POS.viaCorridor],
      style: asyncAnalytics ? 'dashed' : 'severed'
    },
    {
      id: 'kafka-ana',
      from: 'kafka',
      to: 'analytics',
      style: asyncAnalytics ? 'solid' : 'severed'
    }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'sb-users',
      edgeIds: ['u-edge'],
      kind: p95Ms > 250 ? 'heavy' : 'request',
      ratePerSec: is301 ? 0.65 : 1.25
    }
  ];

  if (cacheEnabled) {
    flows.push({
      id: 'sb-redis',
      edgeIds: ['edge-redis'],
      kind: 'cache-hit',
      ratePerSec: is301 ? 0.6 : 1.15,
      phaseOffset: 0.2
    });
  }

  if (!cacheEnabled || !asyncAnalytics || (botAttack && !bloomEnabled)) {
    flows.push({
      id: 'sb-db-heavy',
      edgeIds: ['edge-db'],
      kind: dbCpu >= 90 ? 'fail' : 'heavy',
      ratePerSec: dbCpu >= 85 ? 1.2 : 0.75,
      failAtProgress: dbCpu >= 95 ? 0.88 : undefined,
      phaseOffset: 0.35
    });
  } else {
    flows.push({
      id: 'sb-db-miss',
      edgeIds: ['edge-db'],
      kind: 'cache-miss',
      ratePerSec: 0.3,
      phaseOffset: 0.5
    });
  }

  if (botAttack) {
    if (bloomEnabled) {
      flows.push({
        id: 'sb-bot-block',
        edgeIds: ['b-edge'],
        kind: 'fail',
        ratePerSec: 1.1,
        failAtProgress: 0.9,
        phaseOffset: 0.15
      });
    } else {
      flows.push({
        id: 'sb-bot-pen',
        edgeIds: ['b-edge', 'edge-redis'],
        kind: 'cache-miss',
        ratePerSec: 1.1,
        phaseOffset: 0.15
      });
    }
  }

  if (asyncAnalytics) {
    flows.push({
      id: 'sb-kafka',
      edgeIds: ['edge-kafka', 'kafka-ana'],
      kind: 'event',
      ratePerSec: is301 ? 0.4 : 0.95,
      phaseOffset: 0.45
    });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'p95', label: 'REDIRECT P95', value: `${p95Ms} ms`, tone: p95Tone },
    { id: 'db-load', label: 'DB LOAD', value: `${dbCpu}%`, tone: dbTone },
    { id: 'analytics', label: 'ANALYTICS ACCURACY', value: analyticsValue, tone: analyticsTone },
    { id: 'shield', label: 'EDGE PROTECTION', value: shieldValue, tone: shieldTone }
  ];

  return { nodes, edges, flows, metrics };
}

export const CASE_URL_SHORTENER_DIAGRAM: LessonDiagramSpec = {
  slug: 'case-url-shortener',
  legend: ['request', 'heavy', 'cache-hit', 'cache-miss', 'event', 'fail'],
  sandbox: {
    hint: 'Compare 302 vs 301 redirects, toggle Redis and async Kafka analytics, and trigger a 15k/s bot 404 scan with or without the Bloom filter.',
    initialState: {
      redirectCode: '302-tracked',
      cacheEnabled: true,
      asyncAnalytics: true,
      botAttack: false,
      bloomEnabled: true
    },
    controls: [
      {
        id: 'redirectCode',
        kind: 'select',
        label: 'Redirect Status',
        options: [
          { value: '302-tracked', label: '302 Found (Tracked)' },
          { value: '301-cached', label: '301 Permanent (Browser Cached)' }
        ],
        defaultValue: '302-tracked'
      },
      {
        id: 'cacheEnabled',
        kind: 'toggle',
        label: 'Redis Cache-Aside',
        defaultValue: true
      },
      {
        id: 'asyncAnalytics',
        kind: 'toggle',
        label: 'Kafka Async Clicks',
        defaultValue: true
      },
      {
        id: 'botAttack',
        kind: 'toggle',
        label: '15k/s 404 Bot Scan',
        defaultValue: false
      },
      {
        id: 'bloomEnabled',
        kind: 'toggle',
        label: 'Bloom + Rate Shield',
        defaultValue: true
      }
    ],
    computeScene: computeUrlShortenerSandbox
  },
  steps: [
    // STEP 1 — INSIGHT: Scope & math
    {
      step: 1,
      shortLabel: 'Scope & math',
      badge: 'INSIGHT',
      title: 'Back-of-envelope sizing: 100:1 reads and 3.5 trillion Base62 keys',
      summary: [
        'Start every URL shortener interview with the math: 100M new URLs/month is only ~40 writes/s, while a 100:1 read/write ratio means ~4,000 redirects/s average and 20k+ QPS at viral peaks.',
        'Using 7 Base62 characters (0–9, a–z, A–Z) yields 62⁷ = 3.52 trillion unique codes — nearly 2,900 years of key runway at 100M links/month.'
      ],
      callout: {
        kind: 'insight',
        label: 'Interview opener',
        text: 'This is a massively read-heavy, point-lookup system (~500 bytes/row → ~3 TB over 5 years). Design for fast key generation on writes and sub-10 ms cached redirects on reads.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'writes', label: 'WRITES / SEC', value: '~40 / s', tone: 'good' },
        { id: 'reads', label: 'READS (PEAK)', value: '4k (20k pk)', tone: 'warn' },
        { id: 'keyspace', label: 'BASE62 (7 CH)', value: '3.52T keys', tone: 'good' },
        { id: 'runway', label: 'KEY RUNWAY', value: '~2,900 yrs', tone: 'good' }
      ],
      nodes: [
        {
          id: 'card-traffic',
          kind: 'callout-card',
          label: 'Workload (100:1 R/W)',
          pos: POS.cardTopL,
          cardLines: [
            { text: 'Writes: 100M/mo ≈ 40 req/s' },
            { text: 'Reads: 4,000/s avg · 20k+ peak', highlight: true },
            { text: '5-yr data: 6B rows ≈ 3 TB' }
          ]
        },
        {
          id: 'card-base62',
          kind: 'callout-card',
          label: '7-Char Base62 Space',
          pos: POS.cardTopR,
          cardLines: [
            { text: 'Chars: [0-9a-zA-Z] = 62 symbols' },
            { text: '62⁷ = 3,521,614,606,208 keys', highlight: true },
            { text: 'Runway: ~2,900 years @ 100M/mo' }
          ]
        },
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.s1Users,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '100:1 reads', tone: 'ok' },
          bottomPill: 'create + click'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Shortener\nAPI',
          pos: POS.s1Api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '7-char code', tone: 'ok' },
          bottomPill: 'POST / GET'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'URL\nStore',
          pos: POS.s1Db,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '~3 TB / 5 yr', tone: 'neutral' },
          bottomPill: 'code → long_url'
        }
      ],
      edges: [
        { id: 'u-api', from: 'users', to: 'api', bidirectional: true },
        { id: 'api-db', from: 'api', to: 'db', bidirectional: true }
      ],
      flows: [
        { id: 's1-read', edgeIds: ['u-api', 'api-db'], kind: 'request', ratePerSec: 1.0 },
        { id: 's1-write', edgeIds: ['u-api', 'api-db'], kind: 'event', ratePerSec: 0.3, phaseOffset: 0.5 }
      ]
    },

    // STEP 2 — PROBLEM: Naive DB MVP
    {
      step: 2,
      shortLabel: 'Naive DB MVP',
      badge: 'PROBLEM',
      title: 'Naive Postgres SERIAL IDs leak volume and put every redirect on the DB',
      summary: [
        'Our first MVP uses one API and a Postgres table with SERIAL auto-increment IDs encoded to Base62 (/b, /c, /d). It ships in an hour, yet has two fatal flaws.',
        'Sequential IDs let competitors measure your daily signups and scrape private unlisted links — and 100% of redirects still hit one primary database.'
      ],
      callout: {
        kind: 'warn',
        label: 'Security & business leak',
        text: 'Creating two links 24 hours apart and subtracting their Base62 IDs reveals exact company volume — and lets attackers enumerate every private link in order.'
      },
      changes: [
        { op: '+', text: 'Single API + Postgres SERIAL primary key' },
        { op: '-', text: 'Predictable sequential codes (/a, /b, /c) leak growth' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'writes', label: 'CODE STYLE', value: 'Sequential!', tone: 'bad' },
        { id: 'reads', label: 'ENUMERATION', value: 'Trivial', tone: 'bad' },
        { id: 'keyspace', label: 'DB REDIRECTS', value: '100% hits', tone: 'bad' },
        { id: 'runway', label: 'COLLISIONS', value: '0%', tone: 'good' }
      ],
      nodes: [
        {
          id: 'card-leak',
          kind: 'callout-card',
          label: 'Predictable SERIAL Leak',
          pos: POS.cardTopCenter,
          cardLines: [
            { text: 'ID 1 → /b · ID 2 → /c · ID 3 → /d' },
            { text: 'Competitor diffs IDs → exact daily growth!' },
            { text: 'Private links scraped sequentially', highlight: true }
          ]
        },
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.leftMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'GET /b, /c, /d', tone: 'warn' },
          bottomPill: 'scrapable IDs'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Shortener\nAPI',
          pos: POS.centerMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'Base62(SERIAL)', tone: 'warn' },
          bottomPill: 'single tier'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres\nPrimary',
          pos: POS.rightMid,
          tone: 'violet',
          status: 'warning',
          meter: { value: 64, display: '64%' },
          badge: { text: '100% traffic', tone: 'danger' },
          bottomPill: 'SERIAL lock'
        }
      ],
      edges: [
        { id: 'u-api', from: 'users', to: 'api', bidirectional: true },
        { id: 'api-db', from: 'api', to: 'db', bidirectional: true }
      ],
      flows: [
        { id: 's2-req', edgeIds: ['u-api', 'api-db'], kind: 'request', ratePerSec: 0.95 },
        { id: 's2-heavy', edgeIds: ['api-db'], kind: 'heavy', ratePerSec: 0.6, phaseOffset: 0.4 }
      ]
    },

    // STEP 3 — PROBLEM: Hash collide
    {
      step: 3,
      shortLabel: 'Hash collide',
      badge: 'PROBLEM',
      title: 'Truncated MD5/SHA-256 hashes cause collisions and extra DB round-trips',
      summary: [
        'To hide sequential IDs, teams try hashing the long URL with SHA-256 and taking the first 7 Base62 characters. That breaks predictability — but truncating a hash creates collisions.',
        'Every write now requires a read-before-write lookup or UNIQUE violation catch, appending a random salt and retrying the database round-trip until a free slot is found.'
      ],
      callout: {
        kind: 'warn',
        label: 'Birthday paradox tax',
        text: 'Even before collisions spike, hash truncation forces an extra index probe or retry loop on the write path — and breaks if two users want distinct custom analytics for the same target URL.'
      },
      changes: [
        { op: '+', text: 'SHA-256(longUrl) truncated to 7 Base62 chars' },
        { op: '-', text: 'Collision checks force extra DB lookup + salt retry loop' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'writes', label: 'WRITE PATH', value: 'Lookup + Retry', tone: 'bad' },
        { id: 'reads', label: 'COLLISIONS', value: 'Possible!', tone: 'bad' },
        { id: 'keyspace', label: 'PREDICTABLE', value: 'No (hashed)', tone: 'good' },
        { id: 'runway', label: 'DB QUERIES/W', value: '2–3x', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'card-collide',
          kind: 'callout-card',
          label: 'Collision Retry Loop',
          pos: POS.cardTopCenter,
          cardLines: [
            { text: '1. SHA-256(url)[:7] → /a7K9m2P' },
            { text: '2. UNIQUE clash on existing code!', highlight: true },
            { text: '3. Append salt & retry DB write' }
          ]
        },
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.leftMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'POST /shorten', tone: 'neutral' },
          bottomPill: 'higher tail p95'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Shortener\nAPI',
          pos: POS.centerMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'SHA-256[:7]', tone: 'warn' },
          bottomPill: 'salt retry loop'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres\nPrimary',
          pos: POS.rightMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 82, display: '82%' },
          badge: { text: 'UNIQUE clash!', tone: 'danger' },
          bottomPill: 'read-before-write'
        }
      ],
      edges: [
        { id: 'u-api', from: 'users', to: 'api', bidirectional: true },
        { id: 'api-db', from: 'api', to: 'db', bidirectional: true, label: 'check + retry' }
      ],
      flows: [
        { id: 's3-req', edgeIds: ['u-api', 'api-db'], kind: 'heavy', ratePerSec: 0.8 },
        { id: 's3-clash', edgeIds: ['api-db'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.84, phaseOffset: 0.35 }
      ]
    },

    // STEP 4 — SOLUTION: Range + Base62
    {
      step: 4,
      shortLabel: 'Range + Base62',
      badge: 'SOLUTION',
      title: 'Hi-Lo range blocks + Feistel scramble → Base62: zero collisions, zero locks',
      summary: [
        'Each API pod leases a disjoint block of 10,000 IDs in RAM from a Range Allocator (e.g., Postgres SEQUENCE with INCREMENT BY 10000 or etcd/ZooKeeper).',
        'Before Base62 encoding, the pod scrambles the integer with a reversible 42-bit Feistel/bit-permutation — guaranteeing mathematically zero collisions, zero cross-pod locks, and completely opaque codes!'
      ],
      callout: {
        kind: 'tip',
        label: 'Why interviewers love this',
        text: 'One allocator call serves 10,000 creates in pure RAM (~100 ns). If a pod crashes mid-block, losing a few thousand IDs out of 3.52 trillion is completely harmless.'
      },
      changes: [
        { op: '+', text: 'Range Allocator leases 10,000-ID blocks per API pod' },
        { op: '+', text: 'Reversible Feistel bit-scramble before Base62 encoding' },
        { op: '~', text: 'Collisions: possible → 0% · DB write round-trips: 2–3x → 1' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'writes', label: 'ID ALLOC', value: 'RAM (10k blk)', tone: 'good' },
        { id: 'reads', label: 'COLLISIONS', value: '0% (bijective)', tone: 'good' },
        { id: 'keyspace', label: 'PREDICTABLE', value: 'No (Feistel)', tone: 'good' },
        { id: 'runway', label: 'DB QUERIES/W', value: '1 INSERT', tone: 'good' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.s4Users,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'POST /shorten', tone: 'ok' },
          bottomPill: '40–200 writes/s'
        },
        {
          id: 'pod-a',
          kind: 'server',
          label: 'API Pod A',
          pos: POS.s4PodA,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'RAM 10k..19.9k', tone: 'ok' },
          bottomPill: 'Feistel → Base62'
        },
        {
          id: 'pod-b',
          kind: 'server',
          label: 'API Pod B',
          pos: POS.s4PodB,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'RAM 20k..29.9k', tone: 'ok' },
          bottomPill: '0 cross-pod locks'
        },
        {
          id: 'alloc',
          kind: 'orchestrator',
          label: 'Range\nAllocator',
          pos: POS.s4Alloc,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '10k ID blocks', tone: 'ok' },
          bottomPill: '1 call / 10k URLs'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres\nPrimary',
          pos: POS.s4Db,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 18, display: '18%' },
          badge: { text: '0 collisions ✓', tone: 'ok' },
          bottomPill: 'plain INSERT'
        }
      ],
      edges: [
        { id: 'u-a', from: 'users', to: 'pod-a' },
        { id: 'u-b', from: 'users', to: 'pod-b' },
        { id: 'a-alloc', from: 'pod-a', to: 'alloc', style: 'dashed' },
        { id: 'b-alloc', from: 'pod-b', to: 'alloc', style: 'dashed' },
        { id: 'a-db', from: 'pod-a', to: 'db' },
        { id: 'b-db', from: 'pod-b', to: 'db' }
      ],
      flows: [
        { id: 's4-a', edgeIds: ['u-a', 'a-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's4-b', edgeIds: ['u-b', 'b-db'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.45 },
        { id: 's4-lease', edgeIds: ['a-alloc'], kind: 'event', ratePerSec: 0.25, phaseOffset: 0.2 }
      ]
    },

    // STEP 5 — PROBLEM: Read wall
    {
      step: 5,
      shortLabel: 'Read wall',
      badge: 'PROBLEM',
      title: 'A viral link hits 25,000 clicks/sec — Postgres pegs at 98% CPU',
      summary: [
        'Write generation is solved, yet a single celebrity link goes viral and sends 25,000 GET /g7K2x9A redirects per second straight to Postgres.',
        'Because 99% of traffic is read-only lookups on hot keys, database CPU saturates at 98%, HikariCP connection pools exhaust, and redirect p95 rockets to 900 ms.'
      ],
      callout: {
        kind: 'warn',
        label: 'Zipfian hot keys',
        text: 'URL shortener traffic follows an extreme power law: the top 1–5% of active links often drive 80%+ of all redirects.'
      },
      changes: [
        { op: '~', text: 'Viral spike: 4,000 → 25,000 redirects/s on hot links' },
        { op: '-', text: 'Postgres CPU pegged at 98% · redirect p95 → 900 ms' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'p95', label: 'REDIRECT P95', value: '900 ms', tone: 'bad' },
        { id: 'db-load', label: 'POSTGRES CPU', value: '98%', tone: 'bad' },
        { id: 'reads', label: 'TRAFFIC', value: '25k / s', tone: 'warn' },
        { id: 'hit', label: 'CACHE HIT', value: '0%', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Viral\nTraffic',
          pos: POS.leftMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: '25k clicks/s!', tone: 'danger' },
          bottomPill: '99% reads'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Redirect\nAPI',
          pos: POS.centerMid,
          tone: 'amber',
          status: 'warning',
          meter: { value: 72, display: '72%' },
          badge: { text: 'pool waiting', tone: 'warn' },
          bottomPill: 'p95: 900 ms'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres\nPrimary',
          pos: POS.rightMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 98, display: '98%' },
          badge: { text: 'CPU pegged!', tone: 'danger' },
          bottomPill: '25k SELECT/s'
        }
      ],
      edges: [
        { id: 'u-api', from: 'users', to: 'api', label: '25k/s GET' },
        { id: 'api-db', from: 'api', to: 'db', label: '25k SELECT/s' }
      ],
      flows: [
        { id: 's5-heavy', edgeIds: ['u-api', 'api-db'], kind: 'heavy', ratePerSec: 1.35 },
        { id: 's5-fail', edgeIds: ['api-db'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.88, phaseOffset: 0.4 }
      ]
    },

    // STEP 6 — SOLUTION: Redis + 301/302
    {
      step: 6,
      shortLabel: 'Redis + 301/302',
      badge: 'SOLUTION',
      title: 'Redis cache-aside cuts p95 to 6 ms — now choose HTTP 301 vs 302',
      summary: [
        'Placing a Redis Cluster in front of sharded Postgres absorbs 97% of viral redirects in < 1 ms — slashing DB CPU from 98% down to 12% and redirect p95 to 6 ms.',
        'At the HTTP layer, choose deliberately: 301 Moved Permanently lets browsers cache forever (lowest server cost, blind to repeat analytics), whereas 302 Found hits our server every time (enabling click tracking & link updates).'
      ],
      callout: {
        kind: 'insight',
        label: '301 vs 302 interview classic',
        text: 'Default to 302 Found (or 307) when analytics, A/B routing, or link revocation matter; use 301 only for static immutable links where saving origin bandwidth beats click counts.'
      },
      changes: [
        { op: '+', text: 'Redis Cache-Aside (LRU) serving 97% of redirects in < 1 ms' },
        { op: '+', text: 'Sharded Postgres handles only 3% cold misses (~750 req/s)' },
        { op: '~', text: 'Redirect p95: 900 ms → 6 ms · DB CPU: 98% → 12%' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'p95', label: 'REDIRECT P95', value: '6 ms', tone: 'good' },
        { id: 'db-load', label: 'POSTGRES CPU', value: '12%', tone: 'good' },
        { id: 'hit', label: 'REDIS HIT', value: '97%', tone: 'good' },
        { id: 'status', label: 'HTTP STATUS', value: '302 vs 301', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Browsers',
          pos: POS.s6Users,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '302 tracked / 301 cached', tone: 'ok' },
          bottomPill: '25k clicks/s'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Redirect\nAPI',
          pos: POS.s6Api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'p95: 6 ms ✓', tone: 'ok' },
          bottomPill: 'cache-aside'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCluster',
          pos: POS.s6Redis,
          tone: 'green',
          status: 'healthy',
          meter: { value: 24, display: '24%' },
          badge: { text: '97% hit ✓', tone: 'ok' },
          bottomPill: '< 1 ms GET'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Sharded\nPostgres',
          pos: POS.s6Db,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 12, display: '12%' },
          badge: { text: '3% misses', tone: 'ok' },
          bottomPill: '750 req/s only'
        }
      ],
      edges: [
        { id: 'u-api', from: 'users', to: 'api', bidirectional: true },
        { id: 'api-redis', from: 'api', to: 'redis', label: '97% hits' },
        { id: 'api-db', from: 'api', to: 'db', style: 'dashed', label: '3% miss' }
      ],
      flows: [
        { id: 's6-hit', edgeIds: ['u-api', 'api-redis'], kind: 'cache-hit', ratePerSec: 1.25 },
        { id: 's6-miss', edgeIds: ['api-db'], kind: 'cache-miss', ratePerSec: 0.3, phaseOffset: 0.5 }
      ]
    },

    // STEP 7 — PROBLEM: 404 scan flood
    {
      step: 7,
      shortLabel: '404 scan flood',
      badge: 'PROBLEM',
      title: 'Bot scanners probe random 7-char codes — cache penetration hammers Postgres',
      summary: [
        'Scrapers fire 15,000 requests/sec for nonexistent random keys (/x9zQ1pA). Because none of those keys exist in Redis, every single probe misses the cache.',
        'All 15,000 empty lookups bypass Redis and smash directly into Postgres (cache penetration), driving DB CPU back to 95% and starving real users.'
      ],
      callout: {
        kind: 'warn',
        label: 'Cache penetration',
        text: 'Normal caching only speeds up keys that exist — an attacker probing random missing keys turns your Redis cluster into a transparent pass-through straight to the database.'
      },
      changes: [
        { op: '+', text: 'Malicious bot scanner probing 15k/s nonexistent codes' },
        { op: '-', text: '100% miss bypasses Redis → Postgres CPU spikes to 95%' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'p95', label: 'REDIRECT P95', value: '540 ms', tone: 'bad' },
        { id: 'db-load', label: 'POSTGRES CPU', value: '95%', tone: 'bad' },
        { id: 'bots', label: '404 PROBES', value: '15k / s', tone: 'bad' },
        { id: 'shield', label: 'EDGE SHIELD', value: 'None!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'bots',
          kind: 'client',
          label: 'Bot\nScanner',
          pos: POS.s6Bots,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '15k/s random!', tone: 'danger' },
          bottomPill: '/x9zQ1pA → 404'
        },
        {
          id: 'users',
          kind: 'users',
          label: 'Real\nUsers',
          pos: POS.s6RealUsers,
          tone: 'blue',
          status: 'warning',
          badge: { text: '4k/s valid', tone: 'warn' },
          bottomPill: 'slowed down'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Redirect\nAPI',
          pos: POS.s6Api,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'miss storm!', tone: 'danger' },
          bottomPill: 'forwards to DB'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCluster',
          pos: POS.s6Redis,
          tone: 'amber',
          status: 'warning',
          meter: { value: 48, display: '48%' },
          badge: { text: '100% bot miss', tone: 'warn' },
          bottomPill: 'key not found'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Sharded\nPostgres',
          pos: POS.s6Db,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 95, display: '95%' },
          badge: { text: 'Penetration!', tone: 'danger' },
          bottomPill: '15k empty SELECT'
        }
      ],
      edges: [
        { id: 'b-api', from: 'bots', to: 'api' },
        { id: 'u-api', from: 'users', to: 'api' },
        { id: 'api-redis', from: 'api', to: 'redis' },
        { id: 'api-db', from: 'api', to: 'db' }
      ],
      flows: [
        { id: 's7-bot', edgeIds: ['b-api', 'api-redis'], kind: 'cache-miss', ratePerSec: 1.25 },
        { id: 's7-db', edgeIds: ['api-db'], kind: 'heavy', ratePerSec: 1.2, phaseOffset: 0.25 },
        { id: 's7-user', edgeIds: ['u-api'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.5 }
      ]
    },

    // STEP 8 — SOLUTION: Bloom + Rate
    {
      step: 8,
      shortLabel: 'Bloom + Rate',
      badge: 'SOLUTION',
      title: 'Bloom filter + token-bucket rate limiter stop 99% of invalid probes at the edge',
      summary: [
        'We place a compact Bloom Filter (or negative-cache short TTL) alongside a Redis Token-Bucket Rate Limiter directly at the Redirect Edge.',
        'If the Bloom Filter says a 7-char key was never created, the edge returns HTTP 404 in < 1 ms without touching Postgres; abusive IPs get HTTP 429 before causing damage.'
      ],
      callout: {
        kind: 'tip',
        label: 'Memory efficiency',
        text: 'A Bloom Filter for 1 billion short codes at 1% false-positive rate takes only ~1.2 GB of RAM (zero false negatives — valid links are never wrongly rejected).'
      },
      changes: [
        { op: '+', text: 'Edge Bloom Filter rejects nonexistent codes in < 1 ms' },
        { op: '+', text: 'Redis Token-Bucket throttles abusive scanner IPs (429)' },
        { op: '~', text: 'Postgres CPU: 95% → 11% · Redirect p95: 540 ms → 5 ms' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'p95', label: 'REDIRECT P95', value: '5 ms', tone: 'good' },
        { id: 'db-load', label: 'POSTGRES CPU', value: '11%', tone: 'good' },
        { id: 'bots', label: 'BOTS BLOCKED', value: '99% (<1 ms)', tone: 'good' },
        { id: 'shield', label: 'EDGE SHIELD', value: 'Bloom + 429', tone: 'good' }
      ],
      nodes: [
        {
          id: 'bots',
          kind: 'client',
          label: 'Bot\nScanner',
          pos: POS.s6Bots,
          tone: 'rose',
          status: 'warning',
          badge: { text: '404 / 429', tone: 'ok' },
          bottomPill: 'dropped at edge'
        },
        {
          id: 'users',
          kind: 'users',
          label: 'Real\nUsers',
          pos: POS.s6RealUsers,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '5 ms fast ✓', tone: 'ok' },
          bottomPill: 'unharmed'
        },
        {
          id: 'edge',
          kind: 'gateway',
          label: 'Edge\nShield',
          pos: POS.s6Api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Bloom + 429', tone: 'ok' },
          bottomPill: 'blocks 99% <1ms'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCluster',
          pos: POS.s6Redis,
          tone: 'green',
          status: 'healthy',
          meter: { value: 22, display: '22%' },
          badge: { text: '97% valid hit', tone: 'ok' },
          bottomPill: 'clean cache'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Sharded\nPostgres',
          pos: POS.s6Db,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 11, display: '11%' },
          badge: { text: 'Protected ✓', tone: 'ok' },
          bottomPill: '~1% FP only'
        }
      ],
      edges: [
        { id: 'b-edge', from: 'bots', to: 'edge', style: 'dashed' },
        { id: 'u-edge', from: 'users', to: 'edge' },
        { id: 'edge-redis', from: 'edge', to: 'redis' },
        { id: 'edge-db', from: 'edge', to: 'db', style: 'dashed' }
      ],
      flows: [
        { id: 's8-block', edgeIds: ['b-edge'], kind: 'fail', ratePerSec: 1.15, failAtProgress: 0.9 },
        { id: 's8-hit', edgeIds: ['u-edge', 'edge-redis'], kind: 'cache-hit', ratePerSec: 1.1, phaseOffset: 0.25 },
        { id: 's8-fp', edgeIds: ['edge-db'], kind: 'cache-miss', ratePerSec: 0.25, phaseOffset: 0.6 }
      ]
    },

    // STEP 9 — PROBLEM: Sync click DB
    {
      step: 9,
      shortLabel: 'Sync click DB',
      badge: 'PROBLEM',
      title: 'Synchronous UPDATE clicks = clicks + 1 causes viral row-lock pileups',
      summary: [
        'Product asks for click analytics, so a naive implementation runs UPDATE urls SET clicks = clicks + 1 inside the redirect handler before returning HTTP 302.',
        'Even though Redis resolves the URL in 1 ms, 25,000 concurrent redirects fight for the exact same Postgres row lock — collapsing redirect p95 to 780 ms!'
      ],
      callout: {
        kind: 'warn',
        label: 'Never write on the hot read path',
        text: 'Putting a synchronous database write inside a read-heavy redirect turns an O(1) cached lookup into a serialized single-row lock queue.'
      },
      changes: [
        { op: '+', text: 'Sync UPDATE urls SET clicks = clicks + 1 inside GET /:code' },
        { op: '-', text: 'Single hot-row lock queue pushes redirect p95 to 780 ms' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'p95', label: 'REDIRECT P95', value: '780 ms', tone: 'bad' },
        { id: 'db-load', label: 'POSTGRES CPU', value: '96%', tone: 'bad' },
        { id: 'locks', label: 'ROW LOCKS', value: 'Serialized!', tone: 'bad' },
        { id: 'analytics', label: 'ANALYTICS', value: '100% (slow)', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Viral\nClicks',
          pos: POS.s6Users,
          tone: 'amber',
          status: 'warning',
          badge: { text: '25k/s same key', tone: 'danger' },
          bottomPill: '/g7K2x9A'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Redirect\nAPI',
          pos: POS.s6Api,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'waits on LOCK!', tone: 'danger' },
          bottomPill: 'p95: 780 ms'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCluster',
          pos: POS.s6Redis,
          tone: 'green',
          status: 'healthy',
          meter: { value: 24, display: '24%' },
          badge: { text: '1 ms read ✓', tone: 'ok' },
          bottomPill: 'fast lookup'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres\nPrimary',
          pos: POS.s6Db,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 96, display: '96%' },
          badge: { text: 'Row Lock Queue!', tone: 'danger' },
          bottomPill: 'UPDATE clicks+1'
        }
      ],
      edges: [
        { id: 'u-api', from: 'users', to: 'api', bidirectional: true },
        { id: 'api-redis', from: 'api', to: 'redis', label: '1 ms GET' },
        { id: 'api-db', from: 'api', to: 'db', label: 'sync UPDATE!' }
      ],
      flows: [
        { id: 's9-hit', edgeIds: ['u-api', 'api-redis'], kind: 'cache-hit', ratePerSec: 1.0 },
        { id: 's9-lock', edgeIds: ['api-db'], kind: 'heavy', ratePerSec: 1.25, phaseOffset: 0.2 },
        { id: 's9-fail', edgeIds: ['api-db'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 10 — SOLUTION: Kafka clicks
    {
      step: 10,
      shortLabel: 'Kafka clicks',
      badge: 'SOLUTION',
      title: 'Decouple clicks via Kafka: 4 ms HTTP 302 + 10-second batched aggregation',
      summary: [
        'Return HTTP 302 to the browser in 4 ms from Redis and fire a non-blocking ClickEvent (code, timestamp, referrer, geo) to a Kafka topic partitioned by short code.',
        'A stream aggregator (Flink / Kafka Streams) folds 250,000 raw clicks into one single batched increment per link every 10 seconds into ClickHouse/Postgres — zero row locks!'
      ],
      callout: {
        kind: 'tip',
        label: 'Eventual analytics wins',
        text: 'Users never notice a 10-second delay on a click dashboard, yet decoupling writes removes 99.9% of database row-lock contention from the user-facing redirect path.'
      },
      changes: [
        { op: '+', text: 'Non-blocking ClickEvent fire-and-forget to Kafka topic' },
        { op: '+', text: 'Stream aggregator flushes 10s batched counts to ClickHouse' },
        { op: '~', text: 'Redirect p95: 780 ms → 4 ms · Postgres CPU: 96% → 11%' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'p95', label: 'REDIRECT P95', value: '4 ms', tone: 'good' },
        { id: 'db-load', label: 'DB LOAD', value: '11%', tone: 'good' },
        { id: 'analytics', label: 'ANALYTICS', value: '99.9% (Async)', tone: 'good' },
        { id: 'shield', label: 'EDGE SHIELD', value: 'Bloom Armed', tone: 'good' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.prodUsersSolo,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '302 in 4 ms ✓', tone: 'ok' },
          bottomPill: '25k clicks/s'
        },
        {
          id: 'edge',
          kind: 'gateway',
          label: 'Redirect\nEdge',
          pos: POS.prodEdge,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Bloom + Rate', tone: 'ok' },
          bottomPill: 'fire-and-forget'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCluster',
          pos: POS.prodRedis,
          tone: 'green',
          status: 'healthy',
          meter: { value: 24, display: '24%' },
          badge: { text: '97% hit ✓', tone: 'ok' },
          bottomPill: '< 1 ms GET'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Sharded\nPostgres',
          pos: POS.prodDb,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 11, display: '11%' },
          badge: { text: 'Zero locks ✓', tone: 'ok' },
          bottomPill: '750/s reads'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nClicks',
          pos: POS.prodKafka,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'non-blocking', tone: 'ok' },
          bottomPill: 'ClickEvent'
        },
        {
          id: 'analytics',
          kind: 'server',
          label: 'Batch\nAnalytics',
          pos: POS.prodAnalytics,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '10s batch ✓', tone: 'ok' },
          bottomPill: 'ClickHouse'
        }
      ],
      edges: [
        { id: 'u-edge', from: 'users', to: 'edge', bidirectional: true },
        { id: 'edge-redis', from: 'edge', to: 'redis' },
        { id: 'edge-db', from: 'edge', to: 'db', style: 'dashed' },
        { id: 'edge-kafka', from: 'edge', to: 'kafka', via: [POS.viaCorridor], style: 'dashed' },
        { id: 'kafka-ana', from: 'kafka', to: 'analytics' }
      ],
      flows: [
        { id: 's10-hit', edgeIds: ['u-edge', 'edge-redis'], kind: 'cache-hit', ratePerSec: 1.2 },
        { id: 's10-miss', edgeIds: ['edge-db'], kind: 'cache-miss', ratePerSec: 0.28, phaseOffset: 0.5 },
        { id: 's10-evt', edgeIds: ['edge-kafka', 'kafka-ana'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.3 }
      ]
    },

    // STEP 11 — PLAYGROUND: Sandbox
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Simulate URL shortener scale, 301 vs 302, bot floods & async clicks',
      summary: [
        'Stress-test every architectural trade-off live: switch 302 vs 301 to see browser caching trade analytics accuracy for lower origin QPS, or disable Kafka async clicks to trigger viral row-lock contention.',
        'Turn on the 15k/s 404 Bot Scan and toggle the Bloom + Rate Shield off and on to watch cache penetration slam Postgres and recover instantly.'
      ],
      callout: {
        kind: 'insight',
        label: 'Interview recap',
        text: 'Range-block + Feistel Base62 for zero-collision writes · Redis cache-aside + 302 for fast tracked reads · Bloom + rate limit against 404 scans · Kafka batched click aggregation.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'p95', label: 'REDIRECT P95', value: '4 ms', tone: 'good' },
        { id: 'db-load', label: 'DB LOAD', value: '11%', tone: 'good' },
        { id: 'analytics', label: 'ANALYTICS ACCURACY', value: '99.9% (Async)', tone: 'good' },
        { id: 'shield', label: 'EDGE PROTECTION', value: 'Bloom Armed', tone: 'good' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.prodUsersSolo,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '302 tracked clicks', tone: 'ok' },
          bottomPill: '25k/s origin'
        },
        {
          id: 'edge',
          kind: 'gateway',
          label: 'Redirect\nEdge',
          pos: POS.prodEdge,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Bloom + Rate ON', tone: 'ok' },
          bottomPill: 'p95: 4 ms'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCluster',
          pos: POS.prodRedis,
          tone: 'green',
          status: 'healthy',
          meter: { value: 24, display: '24%' },
          badge: { text: '97% hit ✓', tone: 'ok' },
          bottomPill: '< 1 ms GET'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Sharded\nPostgres',
          pos: POS.prodDb,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 11, display: '11%' },
          badge: { text: 'Healthy ✓', tone: 'ok' },
          bottomPill: '750/s reads'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nClicks',
          pos: POS.prodKafka,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'non-blocking', tone: 'ok' },
          bottomPill: 'ClickEvent'
        },
        {
          id: 'analytics',
          kind: 'server',
          label: 'Batch\nAnalytics',
          pos: POS.prodAnalytics,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '10s batch ✓', tone: 'ok' },
          bottomPill: 'ClickHouse'
        }
      ],
      edges: [
        { id: 'u-edge', from: 'users', to: 'edge', bidirectional: true },
        { id: 'edge-redis', from: 'edge', to: 'redis' },
        { id: 'edge-db', from: 'edge', to: 'db', style: 'dashed' },
        { id: 'edge-kafka', from: 'edge', to: 'kafka', via: [POS.viaCorridor], style: 'dashed' },
        { id: 'kafka-ana', from: 'kafka', to: 'analytics' }
      ],
      flows: [
        { id: 'sb-users', edgeIds: ['u-edge'], kind: 'request', ratePerSec: 1.25 },
        { id: 'sb-redis', edgeIds: ['edge-redis'], kind: 'cache-hit', ratePerSec: 1.15, phaseOffset: 0.2 },
        { id: 'sb-db-miss', edgeIds: ['edge-db'], kind: 'cache-miss', ratePerSec: 0.3, phaseOffset: 0.5 },
        { id: 'sb-kafka', edgeIds: ['edge-kafka', 'kafka-ana'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.45 }
      ]
    }
  ]
};
