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
  users: { gx: -2.8, gy: 2.9 },
  gateway: { gx: -0.7, gy: 0.7 },
  app: { gx: 0.4, gy: -0.4 },
  cache: { gx: -1.8, gy: -3.2 },
  queue: { gx: 2.7, gy: 2.5 },
  dbPrimary: { gx: 2.9, gy: -2.2 },
  dbReplica: { gx: 5.7, gy: 0.5 },
  callout: { gx: -3.5, gy: -1.7 }
};

const USERS: DiagramNodeSpec = {
  id: 'users',
  kind: 'users',
  label: 'Users',
  pos: POS.users,
  status: 'healthy',
  bottomPill: 'API Clients'
};

function computeRequirementsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const workload = String(state.workload ?? 'read-heavy');
  const strongConsistency = Boolean(state.strongConsistency ?? false);
  const flashBurst = Boolean(state.flashBurst ?? true);
  const tightLatency = Boolean(state.tightLatency ?? true);

  const needsCache = workload === 'read-heavy' && (!strongConsistency || tightLatency);
  const needsQueue = workload === 'write-heavy' || flashBurst;
  const needsReplica = workload === 'read-heavy' && !strongConsistency;

  const nodes: DiagramNodeSpec[] = [
    {
      ...USERS,
      bottomPill: flashBurst ? '10× burst traffic' : 'steady traffic'
    },
    {
      id: 'app',
      kind: 'server',
      label: 'Spring\nService',
      pos: POS.app,
      tone: 'blue',
      status: 'healthy',
      bottomPill: strongConsistency ? 'ACID path' : 'eventual OK'
    },
    {
      id: 'db-primary',
      kind: 'database',
      label: strongConsistency ? 'Primary DB\n(Sync)' : 'Primary DB',
      pos: POS.dbPrimary,
      tone: 'violet',
      status: strongConsistency && workload === 'write-heavy' && !needsQueue ? 'warning' : 'healthy',
      badge: strongConsistency
        ? { text: 'strict serializable', tone: 'warn' }
        : { text: 'source of truth', tone: 'ok' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'u-app', from: 'users', to: 'app' },
    { id: 'app-db', from: 'app', to: 'db-primary' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'sb-in', edgeIds: ['u-app'], kind: 'request', ratePerSec: flashBurst ? 1.4 : 0.85 },
    { id: 'sb-db', edgeIds: ['app-db'], kind: 'request', ratePerSec: needsCache ? 0.35 : 0.9, phaseOffset: 0.2 }
  ];

  if (needsCache) {
    nodes.push({
      id: 'cache',
      kind: 'cache',
      label: 'Redis\nCache',
      pos: POS.cache,
      tone: 'green',
      status: 'healthy',
      badge: { text: strongConsistency ? 'short TTL / lock' : '94% read hits', tone: 'ok' }
    });
    edges.push({ id: 'app-cache', from: 'app', to: 'cache', bidirectional: true });
    flows.push({ id: 'sb-hit', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 1.25 });
  }

  if (needsQueue) {
    nodes.push({
      id: 'queue',
      kind: 'queue',
      label: 'Kafka\nBuffer',
      pos: POS.queue,
      tone: 'teal',
      status: 'healthy',
      badge: { text: flashBurst ? 'absorbs 10× spike' : 'async writes', tone: 'ok' }
    });
    edges.push(
      { id: 'app-q', from: 'app', to: 'queue' },
      { id: 'q-db', from: 'queue', to: 'db-primary', style: 'dashed' }
    );
    flows.push({ id: 'sb-q', edgeIds: ['app-q', 'q-db'], kind: 'event', ratePerSec: 1.0, phaseOffset: 0.4 });
  }

  if (needsReplica) {
    nodes.push({
      id: 'db-replica',
      kind: 'database',
      label: 'Read\nReplica',
      pos: POS.dbReplica,
      tone: 'blue',
      status: 'healthy',
      badge: { text: 'scales reads', tone: 'ok' }
    });
    edges.push(
      { id: 'db-rep', from: 'db-primary', to: 'db-replica', style: 'dashed', label: 'async' },
      { id: 'app-rep', from: 'app', to: 'db-replica', style: 'dashed' }
    );
    flows.push({ id: 'sb-rep', edgeIds: ['app-rep'], kind: 'response', ratePerSec: 0.65, phaseOffset: 0.6 });
  }

  const p95 =
    tightLatency && needsCache
      ? '28 ms'
      : strongConsistency
        ? '140 ms'
        : needsQueue
          ? '55 ms'
          : '95 ms';

  const componentsCount = nodes.length - 1;
  const metrics: MetricCardSpec[] = [
    { id: 'shape', label: 'WORKLOAD', value: workload, tone: 'neutral' },
    {
      id: 'consistency',
      label: 'CONSISTENCY',
      value: strongConsistency ? 'strong' : 'eventual',
      tone: strongConsistency ? 'warn' : 'good'
    },
    { id: 'p95', label: 'EST. P95', value: p95, tone: tightLatency ? 'good' : 'neutral' },
    { id: 'parts', label: 'MOVING PARTS', value: `${componentsCount} nodes`, tone: componentsCount >= 5 ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const REQUIREMENTS_CONSTRAINTS_DIAGRAM: LessonDiagramSpec = {
  slug: 'requirements-constraints',
  legend: ['request', 'cache-hit', 'event', 'fail'],
  sandbox: {
    hint: 'Change workload, consistency, and burst constraints to see how NFRs drive architecture.',
    initialState: {
      workload: 'read-heavy',
      strongConsistency: false,
      flashBurst: true,
      tightLatency: true
    },
    controls: [
      {
        id: 'workload',
        kind: 'select',
        label: 'Workload',
        defaultValue: 'read-heavy',
        options: [
          { value: 'read-heavy', label: 'Read-Heavy (100:1)' },
          { value: 'write-heavy', label: 'Write-Heavy (Telemetry/Orders)' },
          { value: 'balanced', label: 'Balanced CRUD' }
        ]
      },
      { id: 'strongConsistency', kind: 'toggle', label: 'Strong Consistency', defaultValue: false },
      { id: 'flashBurst', kind: 'toggle', label: '10× Flash Bursts', defaultValue: true },
      { id: 'tightLatency', kind: 'toggle', label: 'p95 < 50 ms', defaultValue: true }
    ],
    computeScene: computeRequirementsSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Vague prompt',
      badge: 'PROBLEM',
      title: '“Design a booking system” is not a spec',
      summary: [
        'Jumping straight into drawing Kubernetes, Kafka, and Redis before clarifying constraints produces over-engineered or wrong designs.',
        'Without knowing traffic ratio, consistency rules, and peak bursts, a single API + DB box might either be perfect or melt on launch day.'
      ],
      callout: {
        kind: 'warn',
        label: 'Interview trap',
        text: 'Spending 3 minutes clarifying constraints saves 30 minutes of building the wrong architecture.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'scope', label: 'SCOPE', value: 'unclear', tone: 'bad' },
        { id: 'nfr', label: 'CONSTRAINTS', value: 'unknown', tone: 'bad' },
        { id: 'risk', label: 'DESIGN RISK', value: 'high', tone: 'bad' }
      ],
      nodes: [
        USERS,
        {
          id: 'app',
          kind: 'server',
          label: 'App\nServer',
          pos: POS.app,
          tone: 'stone',
          status: 'warning',
          badge: { text: 'what scale?', tone: 'warn' }
        },
        {
          id: 'db-primary',
          kind: 'database',
          label: 'Database',
          pos: POS.dbPrimary,
          tone: 'stone',
          status: 'warning',
          badge: { text: 'SQL or NoSQL?', tone: 'warn' }
        }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db-primary' }
      ],
      flows: [{ id: 'r1', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 0.8 }]
    },
    {
      step: 2,
      shortLabel: 'Functional',
      badge: 'TECHNIQUE',
      title: 'Lock functional scope to 3 core user flows',
      summary: [
        'Functional requirements define what the system does: actors, core APIs, and what is explicitly out of scope.',
        'Narrowing to 3 concrete flows (Search slots, Reserve slot, Cancel booking) keeps your design focused and testable.'
      ],
      callout: {
        kind: 'tip',
        label: 'Interview habit',
        text: 'State non-goals aloud ("skipping billing UI and admin analytics for v1") and confirm with the interviewer.'
      },
      changes: [
        { op: '+', text: 'Concrete API contract (3 core flows)' },
        { op: '~', text: 'Scope: unclear → bounded MVP' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'scope', label: 'SCOPE', value: '3 core APIs', tone: 'good' },
        { id: 'nfr', label: 'CONSTRAINTS', value: 'pending', tone: 'warn' },
        { id: 'risk', label: 'DESIGN RISK', value: 'medium', tone: 'warn' }
      ],
      nodes: [
        USERS,
        {
          id: 'app',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.app,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'REST / JSON'
        },
        {
          id: 'db-primary',
          kind: 'database',
          label: 'Postgres',
          pos: POS.dbPrimary,
          tone: 'violet',
          status: 'healthy'
        },
        {
          id: 'func-card',
          kind: 'callout-card',
          label: 'Functional Scope',
          pos: POS.callout,
          cardLines: [
            { text: 'GET  /slots?doctorId=…', highlight: true },
            { text: 'POST /reservations' },
            { text: 'DEL  /reservations/{id}' }
          ]
        }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db-primary' }
      ],
      flows: [{ id: 'r2', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 3,
      shortLabel: 'Read-heavy',
      badge: 'INSIGHT',
      title: 'NFR #1: Read/write ratio shapes the data tier',
      summary: [
        'Non-functional requirements (NFRs) — scale, latency, consistency, availability — dictate the actual boxes on your whiteboard.',
        'A 100:1 read-heavy catalog immediately calls for Redis caching and read replicas; Postgres alone would choke on repetitive lookups.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Functional specs choose the endpoints; non-functional constraints choose the architecture.'
      },
      changes: [
        { op: '+', text: 'Redis read cache + async Read Replica' },
        { op: '~', text: 'Handles 100:1 read ratio at p95 25 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'scope', label: 'READ : WRITE', value: '100 : 1', tone: 'neutral' },
        { id: 'nfr', label: 'TARGET P95', value: '25 ms', tone: 'good' },
        { id: 'risk', label: 'DB LOAD', value: 'low', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'app', kind: 'server', label: 'Booking\nAPI', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'cache', kind: 'cache', label: 'Redis\nCache', pos: POS.cache, tone: 'green', status: 'healthy', badge: { text: '95% reads', tone: 'ok' } },
        { id: 'db-primary', kind: 'database', label: 'Primary', pos: POS.dbPrimary, tone: 'violet', status: 'healthy' },
        { id: 'db-replica', kind: 'database', label: 'Replica', pos: POS.dbReplica, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db-primary', style: 'dashed' },
        { id: 'db-rep', from: 'db-primary', to: 'db-replica', style: 'dashed' }
      ],
      flows: [
        { id: 'r3-in', edgeIds: ['u-app'], kind: 'request', ratePerSec: 1.1 },
        { id: 'r3-hit', edgeIds: ['app-cache'], kind: 'cache-hit', ratePerSec: 1.3 },
        { id: 'r3-w', edgeIds: ['app-db', 'db-rep'], kind: 'request', ratePerSec: 0.25, phaseOffset: 0.5 }
      ]
    },
    {
      step: 4,
      shortLabel: 'Strong ACID',
      badge: 'TRADE-OFF',
      title: 'NFR #2: Zero double-booking forces strong consistency',
      summary: [
        'Browsing available slots can tolerate 3 seconds of Redis staleness, but confirming a reservation cannot.',
        'Strong consistency routes mutations straight to the primary database with unique/exclusion constraints — trading a bit of write latency for correctness.'
      ],
      callout: {
        kind: 'tip',
        label: 'Split by path',
        text: 'Never apply one consistency model globally — keep browse reads fast and eventual, and lock down booking writes strongly.'
      },
      changes: [
        { op: '~', text: 'Booking writes bypass cache → strict primary constraint' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'scope', label: 'BROWSE PATH', value: 'eventual', tone: 'good' },
        { id: 'nfr', label: 'BOOKING PATH', value: 'strong ACID', tone: 'warn' },
        { id: 'risk', label: 'DOUBLE-BOOK', value: '0%', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'app', kind: 'server', label: 'Booking\nAPI', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'cache', kind: 'cache', label: 'Redis\nCache', pos: POS.cache, tone: 'green', status: 'healthy', badge: { text: 'browse only', tone: 'ok' } },
        {
          id: 'db-primary',
          kind: 'database',
          label: 'Primary',
          pos: POS.dbPrimary,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'UNIQUE(slot_id)', tone: 'warn' }
        }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', label: 'reads' },
        { id: 'app-db', from: 'app', to: 'db-primary', label: 'ACID writes' }
      ],
      flows: [
        { id: 'r4-r', edgeIds: ['u-app', 'app-cache'], kind: 'cache-hit', ratePerSec: 1.0 },
        { id: 'r4-w', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 0.6, phaseOffset: 0.4 }
      ]
    },
    {
      step: 5,
      shortLabel: 'Peak burst',
      badge: 'PROBLEM',
      title: 'NFR #3: Average traffic lies — size for bursts',
      summary: [
        'Concert tickets or payday Pix transfers do not arrive smoothly: 90% of daily load can hit in 60 seconds (10×–50× average QPS).',
        'Without an ingestion buffer or rate limiter, synchronous bursts exhaust database connections and drop legitimate requests.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Always ask: “Is traffic smooth, diurnal (2–3× peak), or flash-spike (10×+)?”'
      },
      changes: [
        { op: '+', text: '10× flash traffic burst' },
        { op: '~', text: 'Primary DB hits 100% CPU, 18% errors' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'scope', label: 'PEAK FACTOR', value: '10× burst', tone: 'bad' },
        { id: 'nfr', label: 'DB CPU', value: '100%', tone: 'bad' },
        { id: 'risk', label: 'ERROR RATE', value: '18%', tone: 'bad' }
      ],
      nodes: [
        { ...USERS, bottomPill: '10× spike!' },
        { id: 'app', kind: 'server', label: 'Booking\nAPI', pos: POS.app, tone: 'blue', status: 'warning', meter: { value: 84 } },
        {
          id: 'db-primary',
          kind: 'database',
          label: 'Primary',
          pos: POS.dbPrimary,
          tone: 'violet',
          status: 'overloaded',
          meter: { value: 100 },
          badge: { text: 'pool exhausted', tone: 'danger' }
        }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db-primary' }
      ],
      flows: [
        { id: 'r5-1', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 1.6 },
        { id: 'r5-f', edgeIds: ['app-db'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.9, phaseOffset: 0.3 }
      ]
    },
    {
      step: 6,
      shortLabel: 'Buffer async',
      badge: 'SOLUTION',
      title: 'Decouple non-critical work onto Kafka',
      summary: [
        'Accepting the request and sending confirmation emails, audit logs, and analytics do not need to finish inside the same HTTP response.',
        'Buffering side effects onto Kafka absorbs spikes cleanly while workers drain at a steady pace Postgres can handle.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Ask which side effects must be synchronous (user waits) versus asynchronous (eventual within seconds).'
      },
      changes: [
        { op: '+', text: 'Kafka queue absorbs bursty side effects' },
        { op: '~', text: 'DB CPU 100% → 42%, errors → 0%' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'scope', label: 'PEAK FACTOR', value: '10× absorbed', tone: 'good' },
        { id: 'nfr', label: 'DB CPU', value: '42%', tone: 'good' },
        { id: 'risk', label: 'ERROR RATE', value: '0%', tone: 'good' }
      ],
      nodes: [
        { ...USERS, bottomPill: '10× spike' },
        { id: 'app', kind: 'server', label: 'Booking\nAPI', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 48 } },
        { id: 'queue', kind: 'queue', label: 'Kafka\nBuffer', pos: POS.queue, tone: 'teal', status: 'healthy', badge: { text: 'absorbs burst', tone: 'ok' } },
        { id: 'db-primary', kind: 'database', label: 'Primary', pos: POS.dbPrimary, tone: 'violet', status: 'healthy', meter: { value: 42 } }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db-primary' },
        { id: 'app-q', from: 'app', to: 'queue' },
        { id: 'q-db', from: 'queue', to: 'db-primary', style: 'dashed', label: 'steady drain' }
      ],
      flows: [
        { id: 'r6-in', edgeIds: ['u-app', 'app-q'], kind: 'event', ratePerSec: 1.3 },
        { id: 'r6-d', edgeIds: ['q-db'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.4 }
      ]
    },
    {
      step: 7,
      shortLabel: 'Durability',
      badge: 'TECHNIQUE',
      title: 'NFR #4: Durability, compliance & RPO/RTO',
      summary: [
        'Losing a view-count increment is harmless; losing a committed financial debit or medical record is a legal incident.',
        'Define RPO (how much data loss is tolerable — 0 s for payments) and RTO (how fast recovery must finish) up front.'
      ],
      callout: {
        kind: 'tip',
        label: 'Zero-data-loss baseline',
        text: 'RPO = 0 requires synchronous replication across availability zones and append-only audit trails.'
      },
      changes: [
        { op: '+', text: 'Sync standby replica across AZs (RPO = 0)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'scope', label: 'RPO', value: '0 sec', tone: 'good' },
        { id: 'nfr', label: 'RTO', value: '< 60 sec', tone: 'good' },
        { id: 'risk', label: 'COMPLIANCE', value: 'audit log', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'app', kind: 'server', label: 'Booking\nAPI', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'db-primary', kind: 'database', label: 'Primary\nAZ-1', pos: POS.dbPrimary, tone: 'violet', status: 'healthy' },
        { id: 'db-replica', kind: 'database', label: 'Standby\nAZ-2', pos: POS.dbReplica, tone: 'green', status: 'healthy', badge: { text: 'sync RPO=0', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db-primary' },
        { id: 'db-rep', from: 'db-primary', to: 'db-replica', label: 'sync WAL' }
      ],
      flows: [
        { id: 'r7-1', edgeIds: ['u-app', 'app-db', 'db-rep'], kind: 'request', ratePerSec: 0.9 }
      ]
    },
    {
      step: 8,
      shortLabel: 'Checklist',
      badge: 'INSIGHT',
      title: 'The 5-question interview requirements framework',
      summary: [
        'Every international system design interview opens with the exact same five clarification pillars before touching architecture.',
        'Writing these 5 lines in the top corner of your canvas anchors every later trade-off decision.'
      ],
      callout: {
        kind: 'insight',
        label: 'Senior signal',
        text: 'Tie every box you draw back to a constraint: “I’m adding Kafka here specifically because we agreed on 10× burst spikes.”'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'scope', label: 'TIME BUDGET', value: '3–5 min', tone: 'good' },
        { id: 'nfr', label: 'CLARITY', value: 'aligned', tone: 'good' },
        { id: 'risk', label: 'OVER-DESIGN', value: 'avoided', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'app', kind: 'server', label: 'API Tier', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'db-primary', kind: 'database', label: 'Data Tier', pos: POS.dbPrimary, tone: 'violet', status: 'healthy' },
        {
          id: 'five-q',
          kind: 'callout-card',
          label: '5 Pillars to Clarify',
          pos: POS.callout,
          cardLines: [
            { text: '1. Core flows + explicit non-goals' },
            { text: '2. Scale: DAU, read/write ratio, burst', highlight: true },
            { text: '3. Latency SLO (p95 / p99)' },
            { text: '4. Consistency & durability (RPO/RTO)' },
            { text: '5. Security, compliance, multi-region' }
          ]
        }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db-primary' }
      ],
      flows: [{ id: 'r8', edgeIds: ['u-app', 'app-db'], kind: 'request', ratePerSec: 0.8 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Play: watch constraints reshape the architecture',
      summary: [
        'Toggle Read-Heavy vs Write-Heavy, Strong Consistency, 10× Flash Bursts, and tight latency SLOs above.',
        'Watch how each non-functional constraint justifies adding — or omitting — Redis, Kafka, and read replicas.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'Never add infrastructure out of habit. Every component should exist to satisfy a concrete functional or non-functional constraint.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'shape', label: 'WORKLOAD', value: 'read-heavy', tone: 'neutral' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'eventual', tone: 'good' },
        { id: 'p95', label: 'EST. P95', value: '28 ms', tone: 'good' },
        { id: 'parts', label: 'MOVING PARTS', value: '4 nodes', tone: 'good' }
      ],
      nodes: [
        USERS,
        { id: 'app', kind: 'server', label: 'Spring\nService', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'cache', kind: 'cache', label: 'Redis\nCache', pos: POS.cache, tone: 'green', status: 'healthy' },
        { id: 'queue', kind: 'queue', label: 'Kafka\nBuffer', pos: POS.queue, tone: 'teal', status: 'healthy' },
        { id: 'db-primary', kind: 'database', label: 'Primary DB', pos: POS.dbPrimary, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-cache', from: 'app', to: 'cache', bidirectional: true },
        { id: 'app-db', from: 'app', to: 'db-primary' },
        { id: 'app-q', from: 'app', to: 'queue' },
        { id: 'q-db', from: 'queue', to: 'db-primary', style: 'dashed' }
      ],
      flows: [
        { id: 'r9-1', edgeIds: ['u-app', 'app-cache'], kind: 'cache-hit', ratePerSec: 1.1 },
        { id: 'r9-2', edgeIds: ['app-q', 'q-db'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.4 }
      ]
    }
  ]
};
