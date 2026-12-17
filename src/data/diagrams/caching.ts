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
  users: { gx: -2.6, gy: 2.9 }, // (-242, +7)
  app: { gx: -0.2, gy: 0.5 }, // (-31, +7)
  cache: { gx: -2.5, gy: -2.6 }, // (+4, -117)
  bloom: { gx: 1.9, gy: -0.1 }, // (+88, +41)
  db: { gx: 4.1, gy: -0.5 }, // (+202, +83)
  callout: { gx: 1.7, gy: -4.1 } // (+255, -55)
};

const USERS_NODE: DiagramNodeSpec = {
  id: 'users',
  kind: 'users',
  label: 'Users',
  pos: POS.users,
  status: 'healthy',
  bottomPill: '25,000 users'
};

function makeApp(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'app',
    kind: 'server',
    label: 'Spring\nAPI',
    pos: POS.app,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeCache(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'cache',
    kind: 'cache',
    label: 'Redis\nCache',
    pos: POS.cache,
    tone: 'green',
    status: 'healthy',
    ...overrides
  };
}

function makeDb(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'db',
    kind: 'database',
    label: 'Postgres',
    pos: POS.db,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function computeCachingSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const rps = Number(state.traffic ?? 8000);
  const cacheOn = Boolean(state.cacheEnabled ?? true);
  const baseHitRate = Number(state.hitRate ?? 92);
  const stampede = Boolean(state.stampede ?? false);
  const singleFlight = Boolean(state.singleFlight ?? true);
  const badKeyAttack = Boolean(state.penetration ?? false);
  const bloomOn = Boolean(state.bloomFilter ?? true);

  let effectiveHitRate = cacheOn ? baseHitRate : 0;
  if (cacheOn && stampede && !singleFlight) {
    effectiveHitRate = Math.max(25, Math.round(effectiveHitRate * 0.42));
  }
  if (cacheOn && badKeyAttack && !bloomOn) {
    effectiveHitRate = Math.max(30, effectiveHitRate - 38);
  }

  // Postgres comfortable capacity ~ 2,400 read QPS before saturation
  const dbQps = Math.round(rps * (1 - effectiveHitRate / 100));
  const stampedeBurst = cacheOn && stampede && !singleFlight ? 1400 : 0;
  const dbCpu = Math.min(100, Math.max(4, Math.round(((dbQps + stampedeBurst) / 2400) * 100)));

  const hitLatency = 2;
  const dbLatency = dbCpu >= 95 ? 1150 : dbCpu >= 80 ? 390 : dbCpu >= 60 ? 110 : 22;
  const p95Ms = cacheOn
    ? Math.round((effectiveHitRate / 100) * hitLatency + (1 - effectiveHitRate / 100) * dbLatency + 14)
    : Math.round(dbLatency + 18);

  const latencyStr = p95Ms >= 1000 ? `${(p95Ms / 1000).toFixed(1)} s` : `${p95Ms} ms`;
  const latencyTone: MetricCardSpec['tone'] =
    p95Ms >= 500 ? 'bad' : p95Ms >= 120 ? 'warn' : 'good';
  const dbTone: MetricCardSpec['tone'] =
    dbCpu >= 88 ? 'bad' : dbCpu >= 68 ? 'warn' : 'good';

  const nodes: DiagramNodeSpec[] = [
    {
      ...USERS_NODE,
      bottomPill: `${Math.round((rps / 8000) * 25000).toLocaleString()} users`
    },
    makeApp({
      meter: { value: Math.min(92, Math.round((rps / 20000) * 75 + 15)) },
      bottomPill:
        cacheOn && stampede && singleFlight
          ? 'single-flight lock'
          : cacheOn
            ? 'cache-aside'
            : 'direct DB'
    }),
    makeCache({
      status: cacheOn ? (stampede && !singleFlight ? 'warning' : 'healthy') : 'down',
      badge: !cacheOn
        ? { text: 'cache off', tone: 'danger' }
        : stampede && !singleFlight
          ? { text: 'hot key expired', tone: 'warn' }
          : stampede && singleFlight
            ? { text: '1 mutex refill', tone: 'ok' }
            : { text: `${effectiveHitRate}% hits`, tone: 'ok' },
      interactiveKill: true
    }),
    makeDb({
      status: dbCpu >= 92 ? 'overloaded' : dbCpu >= 72 ? 'warning' : 'healthy',
      meter: { value: dbCpu },
      badge:
        dbCpu >= 95
          ? { text: `${Math.round((dbCpu - 85) * 6)} queued`, tone: 'danger' }
          : undefined
    })
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'users-app', from: 'users', to: 'app' },
    {
      id: 'app-cache',
      from: 'app',
      to: 'cache',
      style: cacheOn ? 'solid' : 'severed',
      bidirectional: cacheOn
    }
  ];

  if (bloomOn && badKeyAttack) {
    nodes.push({
      id: 'bloom',
      kind: 'gateway',
      label: 'Bloom\nFilter',
      pos: POS.bloom,
      tone: 'teal',
      status: 'healthy',
      badge: { text: 'blocks missing IDs', tone: 'ok' }
    });
    edges.push(
      { id: 'app-bloom', from: 'app', to: 'bloom' },
      { id: 'bloom-db', from: 'bloom', to: 'db', style: 'dashed' }
    );
  } else {
    edges.push({
      id: 'app-db',
      from: 'app',
      to: 'db',
      style: cacheOn && effectiveHitRate >= 90 ? 'dashed' : 'solid'
    });
  }

  const flows: PacketFlowSpec[] = [
    { id: 'sb-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: Math.max(0.6, rps / 7500) }
  ];

  if (cacheOn) {
    flows.push({
      id: 'sb-hit',
      edgeIds: ['app-cache'],
      kind: 'cache-hit',
      ratePerSec: Math.max(0.4, (effectiveHitRate / 100) * 1.4),
      phaseOffset: 0.15
    });
  }

  const dbEdgeChain = bloomOn && badKeyAttack ? ['app-bloom', 'bloom-db'] : ['app-db'];
  if (!cacheOn || effectiveHitRate < 99) {
    flows.push({
      id: 'sb-miss',
      edgeIds: dbEdgeChain,
      kind: !cacheOn ? 'request' : 'cache-miss',
      ratePerSec: Math.max(0.3, (dbCpu / 100) * 1.5),
      phaseOffset: 0.45
    });
  }

  if (badKeyAttack && bloomOn) {
    flows.push({
      id: 'sb-blocked',
      edgeIds: ['app-bloom'],
      kind: 'fail',
      ratePerSec: 0.9,
      failAtProgress: 0.92,
      phaseOffset: 0.25
    });
  } else if (dbCpu >= 96) {
    flows.push({
      id: 'sb-db-drop',
      edgeIds: dbEdgeChain,
      kind: 'fail',
      ratePerSec: 0.75,
      failAtProgress: 0.92,
      phaseOffset: 0.7
    });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'rps', label: 'READS / S', value: rps.toLocaleString(), tone: 'neutral' },
    { id: 'latency', label: 'P95 LATENCY', value: latencyStr, tone: latencyTone },
    {
      id: 'hit-rate',
      label: 'HIT RATE',
      value: `${effectiveHitRate}%`,
      tone: !cacheOn ? 'bad' : effectiveHitRate >= 85 ? 'good' : 'warn'
    },
    { id: 'db-cpu', label: 'DB CPU', value: `${dbCpu}%`, tone: dbTone },
    {
      id: 'cache-mode',
      label: 'REDIS',
      value: cacheOn ? 'active' : 'off',
      tone: cacheOn ? 'good' : 'bad'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const CACHING_DIAGRAM: LessonDiagramSpec = {
  slug: 'caching',
  legend: ['request', 'cache-hit', 'cache-miss', 'fail'],
  sandbox: {
    hint: 'Toggle Redis on/off, adjust traffic & hit rate, trigger a stampede, or test a Bloom filter.',
    initialState: {
      traffic: 8000,
      cacheEnabled: true,
      hitRate: 92,
      stampede: false,
      singleFlight: true,
      penetration: false,
      bloomFilter: true
    },
    controls: [
      {
        id: 'cacheEnabled',
        kind: 'toggle',
        label: 'Redis Cache On',
        defaultValue: true
      },
      {
        id: 'traffic',
        kind: 'slider',
        label: 'Read Traffic',
        min: 2000,
        max: 18000,
        step: 1000,
        unit: 'req/s',
        defaultValue: 8000
      },
      {
        id: 'hitRate',
        kind: 'slider',
        label: 'Base Hit Rate',
        min: 50,
        max: 98,
        step: 2,
        unit: '%',
        defaultValue: 92
      },
      {
        id: 'stampede',
        kind: 'toggle',
        label: 'Trigger Stampede',
        defaultValue: false
      },
      {
        id: 'singleFlight',
        kind: 'toggle',
        label: 'Single-Flight Lock',
        defaultValue: true
      },
      {
        id: 'penetration',
        kind: 'toggle',
        label: 'Missing-Key Attack',
        defaultValue: false
      },
      {
        id: 'bloomFilter',
        kind: 'toggle',
        label: 'Bloom Filter',
        defaultValue: true
      }
    ],
    computeScene: computeCachingSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: DB Melts
    {
      step: 1,
      shortLabel: 'DB melts',
      badge: 'PROBLEM',
      title: 'Every product read hits Postgres',
      summary: [
        'At 8,000 product page views per second, every request travels from Spring Boot straight to Postgres.',
        'Disk I/O and query planning push Postgres to 92% CPU and drag p95 latency up to 460 ms.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Scaling the stateless API tier only increases connection-pool pressure on the database behind it.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '460 ms', tone: 'bad' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '0%', tone: 'neutral' },
        { id: 'db-cpu', label: 'DB CPU', value: '92%', tone: 'bad' },
        { id: 'freshness', label: 'DATA STATE', value: 'fresh', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 38 } }),
        makeDb({
          status: 'overloaded',
          meter: { value: 92 },
          badge: { text: '41 queued', tone: 'danger' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'c1', edgeIds: ['users-app', 'app-db'], kind: 'request', ratePerSec: 1.5 },
        { id: 'c1f', edgeIds: ['app-db'], kind: 'fail', ratePerSec: 0.35, failAtProgress: 0.92, phaseOffset: 0.5 }
      ]
    },

    // STEP 2 — INSIGHT: Zipf Skew
    {
      step: 2,
      shortLabel: 'Same reads',
      badge: 'INSIGHT',
      title: 'Most traffic asks for the same few rows',
      summary: [
        'Real read workloads follow a power-law (Zipf) distribution: the top 10% of items absorb roughly 85% of all queries.',
        'Postgres is executing identical joins thousands of times per second for data that rarely changes.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Caching wins whenever read frequency vastly outpaces write frequency on a hot subset of keys.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '460 ms', tone: 'bad' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '0%', tone: 'neutral' },
        { id: 'db-cpu', label: 'DB CPU', value: '92%', tone: 'bad' },
        { id: 'freshness', label: 'DATA STATE', value: 'fresh', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 38 } }),
        makeDb({
          status: 'overloaded',
          meter: { value: 92 },
          badge: { text: 'same 10% SKUs', tone: 'warn' }
        }),
        {
          id: 'skew-card',
          kind: 'callout-card',
          label: 'Read Distribution',
          pos: POS.callout,
          cardLines: [
            { text: 'Top 1% SKUs  → 50% traffic', highlight: true },
            { text: 'Top 10% SKUs → 85% traffic' },
            { text: 'Long tail    → 15% traffic' }
          ]
        }
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'c2', edgeIds: ['users-app', 'app-db'], kind: 'request', ratePerSec: 1.4 }
      ]
    },

    // STEP 3 — SOLUTION: Cache-Aside with Redis
    {
      step: 3,
      shortLabel: 'Add Redis',
      badge: 'SOLUTION',
      title: 'Add Redis with the cache-aside pattern',
      summary: [
        'Spring Boot checks Redis in memory (~1 ms) before touching Postgres.',
        'On a miss, the API queries Postgres, stores the serialized DTO in Redis with a TTL, and returns the result — cutting DB CPU from 92% to 24%.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why cache-aside?',
        text: 'Only requested keys consume RAM, and if Redis restarts your app still falls back to Postgres instead of failing hard.'
      },
      changes: [
        { op: '+', text: 'In-memory Redis cache' },
        { op: '~', text: 'Hit rate 0% → 80%, DB CPU 92% → 24%' },
        { op: '~', text: 'p95 latency 460 ms → 42 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '42 ms', tone: 'good' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '80%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '24%', tone: 'good' },
        { id: 'freshness', label: 'DATA STATE', value: 'fresh', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 30 }, bottomPill: 'cache-aside' }),
        makeCache({ badge: { text: '80% hits · 1 ms', tone: 'ok' } }),
        makeDb({ meter: { value: 24 } })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed', label: '20% misses' }
      ],
      flows: [
        { id: 'c3-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.2 },
        { id: 'c3-hit', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 1.2, phaseOffset: 0.2 },
        { id: 'c3-miss', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 0.4, phaseOffset: 0.6 }
      ]
    },

    // STEP 4 — TECHNIQUE: Hit Rate Math
    {
      step: 4,
      shortLabel: 'Hit rate',
      badge: 'TECHNIQUE',
      title: 'Small hit-rate gains slash database load',
      summary: [
        'Because a database miss costs ~20× more than a Redis hit, lifting hit rate from 80% to 95% cuts database traffic by 75%.',
        'Sizing Redis memory for the active working set and tuning TTLs drives DB CPU down to 8%.'
      ],
      callout: {
        kind: 'insight',
        label: 'Math check',
        text: 'Going from 80% to 95% shrinks the miss rate from 20% to 5% — four times fewer queries reaching Postgres.'
      },
      changes: [
        { op: '~', text: 'Hit rate 80% → 95%' },
        { op: '~', text: 'DB CPU 24% → 8%, p95 latency → 24 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '24 ms', tone: 'good' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '95%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '8%', tone: 'good' },
        { id: 'freshness', label: 'DATA STATE', value: 'fresh', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 28 }, bottomPill: 'cache-aside' }),
        makeCache({ badge: { text: '95% hits', tone: 'ok' } }),
        makeDb({ meter: { value: 8 } }),
        {
          id: 'math-card',
          kind: 'callout-card',
          label: 'Average Read Cost',
          pos: POS.callout,
          cardLines: [
            { text: 'Redis hit ≈ 1 ms · DB ≈ 20 ms' },
            { text: '80% hits: 0.8×1 + 0.2×20 = 4.8 ms' },
            { text: '95% hits: 0.95×1 + 0.05×20 = 2.0 ms', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed', label: '5% misses' }
      ],
      flows: [
        { id: 'c4-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.2 },
        { id: 'c4-hit', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 1.45 },
        { id: 'c4-miss', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 0.22, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — PROBLEM: Stale Data
    {
      step: 5,
      shortLabel: 'Stale data',
      badge: 'PROBLEM',
      title: 'The price changed, but Redis did not',
      summary: [
        'A merchant updates SKU #42 in Postgres from $49 to $39, yet Redis still holds the cached $49 entry.',
        'Until the key expires or gets evicted, 95% of shoppers see the wrong price.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Caching trades strict consistency for speed — you must decide how much staleness the domain tolerates.'
      },
      changes: [
        { op: '~', text: 'Postgres updated to $39, Redis still serves $49' },
        { op: '~', text: 'Data state: fresh → stale' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '24 ms', tone: 'good' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '95%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '8%', tone: 'good' },
        { id: 'freshness', label: 'DATA STATE', value: 'stale', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 28 } }),
        makeCache({
          status: 'warning',
          badge: { text: 'sku:42 = $49 (stale)', tone: 'danger' }
        }),
        makeDb({
          meter: { value: 8 },
          badge: { text: 'sku:42 = $39', tone: 'ok' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed' }
      ],
      flows: [
        { id: 'c5-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.1 },
        { id: 'c5-stale', edgeIds: ['app-cache'], kind: 'cache-miss', ratePerSec: 1.1 }
      ]
    },

    // STEP 6 — SOLUTION: Invalidate + TTL
    {
      step: 6,
      shortLabel: 'Invalidate',
      badge: 'SOLUTION',
      title: 'Delete on write and backstop with a TTL',
      summary: [
        'After committing the new price to Postgres, the write path issues DEL sku:42 in Redis (@CacheEvict) rather than racing to overwrite it.',
        'Every entry also carries a bounded TTL (e.g. 5 minutes + random jitter) as a safety net if a delete ever drops.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why delete instead of update?',
        text: 'Two concurrent writes can overwrite Redis out of order; deleting forces the next reader to pull the latest committed row cleanly.'
      },
      changes: [
        { op: '+', text: 'DEL sku:42 after DB commit + 5m TTL' },
        { op: '~', text: 'Data state: stale → fresh' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '26 ms', tone: 'good' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '94%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '9%', tone: 'good' },
        { id: 'freshness', label: 'DATA STATE', value: 'fresh', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 29 }, bottomPill: 'write DB → DEL key' }),
        makeCache({ badge: { text: 'DEL sku:42 · TTL 5m', tone: 'ok' } }),
        makeDb({ meter: { value: 9 }, badge: { text: 'sku:42 = $39', tone: 'ok' } })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', label: 'DEL + refill' },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed' }
      ],
      flows: [
        { id: 'c6-hit', edgeIds: ['users-app', 'app-cache'], kind: 'cache-hit', ratePerSec: 1.1 },
        { id: 'c6-refill', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 0.3, phaseOffset: 0.5 }
      ]
    },

    // STEP 7 — TRADE-OFF: Eviction Policies
    {
      step: 7,
      shortLabel: 'Eviction',
      badge: 'TRADE-OFF',
      title: 'When RAM fills up, choose what to evict',
      summary: [
        'Memory is finite — once Redis hits maxmemory, it must drop keys to admit new ones.',
        'LRU drops the least recently used entries, while LFU tracks access frequency so a one-off batch scan cannot flush your hottest keys.'
      ],
      callout: {
        kind: 'insight',
        label: 'Redis setting',
        text: 'Use allkeys-lfu for skewed read caches and reserve volatile-lru when some keys have no TTL and must never be evicted.'
      },
      changes: [
        { op: '~', text: 'Redis memory at 94% — eviction active (LFU)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '30 ms', tone: 'good' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '91%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '12%', tone: 'good' },
        { id: 'freshness', label: 'REDIS RAM', value: '94% (LFU)', tone: 'warn' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 30 } }),
        makeCache({
          status: 'warning',
          meter: { value: 94 },
          badge: { text: 'evicting cold keys', tone: 'warn' }
        }),
        makeDb({ meter: { value: 12 } }),
        {
          id: 'evict-card',
          kind: 'callout-card',
          label: 'Eviction Policy',
          pos: POS.callout,
          cardLines: [
            { text: 'LRU: drops oldest access' },
            { text: 'LFU: keeps frequent hot keys', highlight: true },
            { text: 'noeviction: returns OOM error' }
          ]
        }
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed' }
      ],
      flows: [
        { id: 'c7-hit', edgeIds: ['users-app', 'app-cache'], kind: 'cache-hit', ratePerSec: 1.2 },
        { id: 'c7-miss', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 0.4, phaseOffset: 0.4 }
      ]
    },

    // STEP 8 — PROBLEM: Cache Stampede
    {
      step: 8,
      shortLabel: 'Stampede',
      badge: 'PROBLEM',
      title: 'Case: the cache stampede',
      summary: [
        'At peak flash-sale traffic, the hot homepage key expires in Redis at the exact same millisecond.',
        'Hundreds of concurrent threads see a cache miss and hammer Postgres with identical queries, pinning DB CPU to 100% and spiking latency to 1.5 s.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Never give all keys the exact same fixed TTL — synchronized expiry creates periodic stampede waves.'
      },
      changes: [
        { op: '-', text: 'Hot key expired at peak load' },
        { op: '~', text: 'DB CPU 12% → 100% (92 queued)' },
        { op: '~', text: 'p95 latency 30 ms → 1.5 s' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '1.5 s', tone: 'bad' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '38%', tone: 'bad' },
        { id: 'db-cpu', label: 'DB CPU', value: '100%', tone: 'bad' },
        { id: 'freshness', label: 'DATA STATE', value: 'fresh', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 78 }, badge: { text: '400 misses/s', tone: 'danger' } }),
        makeCache({ status: 'warning', badge: { text: 'hot key expired!', tone: 'danger' } }),
        makeDb({
          status: 'overloaded',
          meter: { value: 100 },
          badge: { text: '92 queued', tone: 'danger' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', style: 'dashed' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'c8-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.5 },
        { id: 'c8-miss', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 1.6 },
        { id: 'c8-fail', edgeIds: ['app-db'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.9, phaseOffset: 0.3 }
      ]
    },

    // STEP 9 — SOLUTION: Single-Flight / Mutex Refill
    {
      step: 9,
      shortLabel: 'Single flight',
      badge: 'SOLUTION',
      title: 'Let one request refill the cache',
      summary: [
        'On a miss, the first thread acquires a short per-key mutex (or Redis SETNX lock) and fetches the row from Postgres once.',
        'Waiting threads either coalesce onto that single fetch or serve a brief stale copy while it refreshes, keeping DB CPU at 9%.'
      ],
      callout: {
        kind: 'tip',
        label: 'Bonus defense',
        text: 'Add ±10% random jitter to every TTL and use probabilistic early refresh for ultra-hot keys so they never expire cold.'
      },
      changes: [
        { op: '+', text: 'Per-key single-flight lock + TTL jitter' },
        { op: '~', text: 'DB CPU 100% → 9%, p95 latency 1.5 s → 28 ms' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '28 ms', tone: 'good' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '96%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '9%', tone: 'good' },
        { id: 'freshness', label: 'DATA STATE', value: 'fresh', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 32 }, bottomPill: 'single-flight lock' }),
        makeCache({ badge: { text: '1 refill · 399 wait', tone: 'ok' } }),
        makeDb({ meter: { value: 9 } })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed', label: '1 query' }
      ],
      flows: [
        { id: 'c9-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.3 },
        { id: 'c9-hit', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 1.4 },
        { id: 'c9-one', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 0.25 }
      ]
    },

    // STEP 10 — PROBLEM: Cache Penetration
    {
      step: 10,
      shortLabel: 'Missing keys',
      badge: 'PROBLEM',
      title: 'Case: asking for IDs that do not exist',
      summary: [
        'A scraper or buggy client floods GET /products/99999999 with random nonexistent IDs.',
        'Because null rows are never cached, every single request misses Redis and hits Postgres — spiking DB CPU back to 86%.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Cache penetration bypasses your cache completely even when Redis has plenty of free RAM.'
      },
      changes: [
        { op: '+', text: 'Random nonexistent-ID traffic' },
        { op: '~', text: 'Hit rate 96% → 48%, DB CPU 9% → 86%' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '540 ms', tone: 'bad' },
        { id: 'hit-rate', label: 'CACHE HIT RATE', value: '48%', tone: 'warn' },
        { id: 'db-cpu', label: 'DB CPU', value: '86%', tone: 'bad' },
        { id: 'freshness', label: 'MISS TYPE', value: '404 floods', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 52 } }),
        makeCache({ status: 'warning', badge: { text: 'misses on bad IDs', tone: 'warn' } }),
        makeDb({
          status: 'overloaded',
          meter: { value: 86 },
          badge: { text: 'empty lookups', tone: 'danger' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', style: 'dashed' },
        { id: 'app-db', from: 'app', to: 'db', label: '404 misses' }
      ],
      flows: [
        { id: 'c10-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.4 },
        { id: 'c10-miss', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 1.3 }
      ]
    },

    // STEP 11 — SOLUTION: Bloom Filter + Negative Caching
    {
      step: 11,
      shortLabel: 'Bloom filter',
      badge: 'SOLUTION',
      title: 'Reject impossible keys before Postgres',
      summary: [
        'A compact Bloom filter in Redis checks whether an ID could possibly exist in O(k) time using a few bits per item.',
        'Nonexistent IDs are rejected immediately with 404, and rare false positives are absorbed by short-TTL negative caching (e.g. 30 s).'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Bloom filters have zero false negatives: if it says "not present", you can skip the database with 100% certainty.'
      },
      changes: [
        { op: '+', text: 'Redis Bloom filter ahead of Postgres' },
        { op: '~', text: 'DB CPU 86% → 9%, p95 latency 540 ms → 26 ms' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'latency', label: 'P95 LATENCY', value: '26 ms', tone: 'good' },
        { id: 'hit-rate', label: 'FILTERED + HIT', value: '96%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '9%', tone: 'good' },
        { id: 'freshness', label: 'MISS TYPE', value: 'blocked', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 30 } }),
        makeCache({ badge: { text: '95% hits', tone: 'ok' } }),
        {
          id: 'bloom',
          kind: 'gateway',
          label: 'Bloom\nFilter',
          pos: POS.bloom,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'blocks 404s', tone: 'ok' }
        },
        makeDb({ meter: { value: 9 } })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-bloom', from: 'app', to: 'bloom' },
        { id: 'bloom-db', from: 'bloom', to: 'db', style: 'dashed' }
      ],
      flows: [
        { id: 'c11-hit', edgeIds: ['users-app', 'app-cache'], kind: 'cache-hit', ratePerSec: 1.2 },
        { id: 'c11-blk', edgeIds: ['app-bloom'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.9, phaseOffset: 0.3 },
        { id: 'c11-real', edgeIds: ['app-bloom', 'bloom-db'], kind: 'cache-miss', ratePerSec: 0.2, phaseOffset: 0.7 }
      ]
    },

    // STEP 12 — PLAYGROUND & RECAP
    {
      step: 12,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: turn Redis off or trigger a stampede',
      summary: [
        'Use the live controls above (or click Redis directly) to turn the cache off, simulate a hot-key stampede, or unleash a missing-key attack.',
        'Watch how single-flight locking and a Bloom filter protect Postgres CPU and p95 latency immediately.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap checklist',
        text: 'Use cache-aside for read-heavy hot keys · delete on write + jittered TTL · pick LFU for skewed workloads · coalesce stampedes · guard misses with Bloom filters.'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      metrics: [
        { id: 'rps', label: 'READS / S', value: '8,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '18 ms', tone: 'good' },
        { id: 'hit-rate', label: 'HIT RATE', value: '92%', tone: 'good' },
        { id: 'db-cpu', label: 'DB CPU', value: '27%', tone: 'good' },
        { id: 'cache-mode', label: 'REDIS', value: 'active', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 45 }, bottomPill: 'cache-aside' }),
        makeCache({ badge: { text: '92% hits', tone: 'ok' }, interactiveKill: true }),
        makeDb({ meter: { value: 27 } })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db', style: 'dashed' }
      ],
      flows: [
        { id: 'c12-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.1 },
        { id: 'c12-hit', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 1.3 },
        { id: 'c12-miss', edgeIds: ['app-db'], kind: 'cache-miss', ratePerSec: 0.3 }
      ]
    }
  ]
};
