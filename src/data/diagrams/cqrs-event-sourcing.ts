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
// Every simultaneous pair is spaced >= 2.8 grid units apart with generous badge/pill margins.
const POS = {
  // Single-model & split-row layout (Steps 1, 2, Sandbox single-crud)
  topLeft: { gx: -4.4, gy: 0.4 }, // (-211.2, -92.0)
  botLeft: { gx: -0.9, gy: 4.5 }, // (-237.6, +82.8)
  monoApi: { gx: -0.6, gy: 0.6 }, // (-52.8, 0.0)
  singleDb: { gx: 2.3, gy: -2.3 }, // (+202.4, 0.0)
  topMid: { gx: -2.4, gy: -1.6 }, // (-35.2, -92.0)
  botMid: { gx: 1.2, gy: 2.4 }, // (-52.8, +82.8)
  topRight: { gx: 0.5, gy: -4.5 }, // (+220.0, -92.0)
  botRight: { gx: 4.1, gy: -0.5 }, // (+202.4, +82.8)

  // Step 3: Async projection fan-out
  projWrite: { gx: -3.2, gy: 3.2 }, // (-281.6, 0.0)
  projKafka: { gx: -1.1, gy: 1.1 }, // (-96.8, 0.0)
  projWorker: { gx: 0.9, gy: -0.9 }, // (+79.2, 0.0)
  projPg: { gx: -0.2, gy: -5.2 }, // (+220.0, -124.2)
  projRedis: { gx: 3.2, gy: -3.2 }, // (+281.6, 0.0)
  projEs: { gx: 5.2, gy: 0.2 }, // (+220.0, +124.2)

  // Steps 4, 5, 6: Linear command chain + bottom callout card
  linClient: { gx: -3.6, gy: 2.6 }, // (-272.8, -23.0)
  linApi: { gx: -1.1, gy: 0.1 }, // (-52.8, -23.0)
  linDb: { gx: 1.7, gy: -2.7 }, // (+193.6, -23.0)
  cardBot: { gx: 2.5, gy: 2.5 }, // (0.0, +115.0)

  // Step 7: Snapshot + Tail Event Store
  snapClient: { gx: -3.1, gy: 3.1 }, // (-272.8, 0.0)
  snapApi: { gx: -0.6, gy: 0.6 }, // (-52.8, 0.0)
  snapCache: { gx: 0.5, gy: -4.5 }, // (+220.0, -92.0)
  snapEvents: { gx: 4.1, gy: -0.5 }, // (+202.4, +82.8)

  // Steps 8, 9, 10: Hexagonal CQRS + Event Sourcing loop
  hexUi: { gx: -3.2, gy: 3.2 }, // (-281.6, 0.0)
  hexCmdApi: { gx: -3.0, gy: -1.2 }, // (-79.2, -96.6)
  hexWriteDb: { gx: -0.6, gy: -3.6 }, // (+132.0, -96.6)
  hexKafka: { gx: 3.3, gy: -3.3 }, // (+290.4, 0.0)
  hexReadDb: { gx: 3.6, gy: 0.6 }, // (+132.0, +96.6)
  hexQueryApi: { gx: 1.2, gy: 3.0 } // (-79.2, +96.6)
};

function formatEvCount(count: number): string {
  if (count >= 1000) {
    const k = count / 1000;
    return Number.isInteger(k) ? `${k}k` : `${k.toFixed(1)}k`;
  }
  return `${count}`;
}

function computeCqrsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const architecture = String(state.architecture ?? 'cqrs-es');
  const eventsCount = Number(state.eventsCount ?? 10000);
  const snapshotsEnabled = Boolean(state.snapshotsEnabled ?? true);
  const projectorLagMs = Number(state.projectorLagMs ?? 60);

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];
  let metrics: MetricCardSpec[];

  if (architecture === 'single-crud') {
    nodes = [
      {
        id: 'checkout-client',
        kind: 'client',
        label: 'Checkout\nClient',
        pos: POS.topLeft,
        tone: 'amber',
        status: 'warning',
        badge: { text: '185 ms write!', tone: 'danger' },
        bottomPill: 'POST /pay'
      },
      {
        id: 'report-client',
        kind: 'client',
        label: 'Reports\nClient',
        pos: POS.botLeft,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: '640 ms JOIN', tone: 'danger' },
        bottomPill: '5-table search'
      },
      {
        id: 'mono-api',
        kind: 'server',
        label: 'Monolith\nAPI',
        pos: POS.monoApi,
        tone: 'amber',
        status: 'warning',
        badge: { text: 'shared model', tone: 'warn' },
        bottomPill: 'writes + reports'
      },
      {
        id: 'single-db',
        kind: 'database',
        label: 'Single\nPostgres',
        pos: POS.singleDb,
        tone: 'rose',
        status: 'overloaded',
        meter: { value: 92, display: '92% CPU' },
        badge: { text: '5-JOIN lock!', tone: 'danger' },
        bottomPill: 'buffer contention'
      }
    ];

    edges = [
      { id: 'c-mono', from: 'checkout-client', to: 'mono-api', bidirectional: true },
      { id: 'r-mono', from: 'report-client', to: 'mono-api', bidirectional: true },
      { id: 'mono-db', from: 'mono-api', to: 'single-db', bidirectional: true }
    ];

    flows = [
      { id: 'sb-w', edgeIds: ['c-mono', 'mono-db'], kind: 'request', ratePerSec: 0.7 },
      { id: 'sb-r', edgeIds: ['r-mono', 'mono-db'], kind: 'heavy', ratePerSec: 0.95, phaseOffset: 0.35 }
    ];

    metrics = [
      { id: 'write-p95', label: 'WRITE / LOAD P95', value: '185 ms', tone: 'bad' },
      { id: 'read-p95', label: 'READ QUERY P95', value: '640 ms', tone: 'bad' },
      { id: 'audit-trail', label: 'AUDIT TRAIL', value: 'None (UPDATE)', tone: 'bad' },
      { id: 'ui-freshness', label: 'UI FRESHNESS', value: 'Immediate (0 ms)', tone: 'good' }
    ];
  } else if (architecture === 'cqrs-only') {
    const highLag = projectorLagMs > 250;

    nodes = [
      {
        id: 'ui-client',
        kind: 'client',
        label: 'Web / App\nUI',
        pos: POS.hexUi,
        tone: highLag ? 'amber' : 'blue',
        status: highLag ? 'warning' : 'healthy',
        badge: { text: highLag ? 'stale read risk' : 'fast UI reads', tone: highLag ? 'warn' : 'ok' },
        bottomPill: `lag ${projectorLagMs} ms`
      },
      {
        id: 'cmd-api',
        kind: 'server',
        label: 'Command\nAPI',
        pos: POS.hexCmdApi,
        tone: 'blue',
        status: 'healthy',
        badge: { text: '14 ms write ✓', tone: 'ok' },
        bottomPill: 'invariants only'
      },
      {
        id: 'write-db',
        kind: 'database',
        label: 'Write\nPostgres',
        pos: POS.hexWriteDb,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'normalized CRUD', tone: 'ok' },
        bottomPill: 'no JOIN lock ✓'
      },
      {
        id: 'kafka-proj',
        kind: 'queue',
        label: 'Outbox +\nKafka',
        pos: POS.hexKafka,
        tone: highLag ? 'amber' : 'teal',
        status: highLag ? 'warning' : 'healthy',
        badge: { text: `Lag ${projectorLagMs} ms`, tone: highLag ? 'warn' : 'ok' },
        bottomPill: 'async projector'
      },
      {
        id: 'read-db',
        kind: 'database',
        label: 'Read\nViews',
        pos: POS.hexReadDb,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'pre-joined ✓', tone: 'ok' },
        bottomPill: 'tuned for UI'
      },
      {
        id: 'query-api',
        kind: 'server',
        label: 'Query\nAPI',
        pos: POS.hexQueryApi,
        tone: 'green',
        status: 'healthy',
        badge: { text: '8 ms query ✓', tone: 'ok' },
        bottomPill: 'zero JOINs'
      }
    ];

    edges = [
      { id: 'ui-cmd', from: 'ui-client', to: 'cmd-api' },
      { id: 'cmd-wdb', from: 'cmd-api', to: 'write-db' },
      { id: 'wdb-kafka', from: 'write-db', to: 'kafka-proj', style: 'dashed' },
      { id: 'kafka-rdb', from: 'kafka-proj', to: 'read-db', style: 'dashed' },
      { id: 'ui-qry', from: 'ui-client', to: 'query-api', bidirectional: true },
      { id: 'qry-rdb', from: 'query-api', to: 'read-db', bidirectional: true }
    ];

    const projRate = Math.max(0.3, 1.05 - projectorLagMs / 800);
    flows = [
      { id: 'sb-cmd', edgeIds: ['ui-cmd', 'cmd-wdb'], kind: 'request', ratePerSec: 0.85 },
      { id: 'sb-evt', edgeIds: ['wdb-kafka', 'kafka-rdb'], kind: 'event', ratePerSec: projRate, phaseOffset: 0.25 },
      { id: 'sb-qry', edgeIds: ['ui-qry', 'qry-rdb'], kind: 'response', ratePerSec: 1.05, phaseOffset: 0.5 }
    ];

    metrics = [
      { id: 'write-p95', label: 'WRITE / LOAD P95', value: '14 ms', tone: 'good' },
      { id: 'read-p95', label: 'READ QUERY P95', value: '8 ms', tone: 'good' },
      { id: 'audit-trail', label: 'AUDIT TRAIL', value: 'None (CRUD)', tone: 'warn' },
      {
        id: 'ui-freshness',
        label: 'UI FRESHNESS',
        value: `Eventual (${projectorLagMs} ms)`,
        tone: highLag ? 'bad' : 'warn'
      }
    ];
  } else {
    // Full CQRS + Event Sourcing
    const highLag = projectorLagMs > 250;
    const evLabel = formatEvCount(eventsCount);
    const tailEvents = eventsCount <= 100 ? eventsCount : Math.min(100, eventsCount % 1000 || 100);
    const snapVer = Math.max(0, eventsCount - tailEvents);

    const writeLoadMs = snapshotsEnabled
      ? 6 + Math.round(tailEvents * 0.04)
      : Math.max(12, Math.round(eventsCount * 0.018));

    const heavyReplay = !snapshotsEnabled && eventsCount >= 5000;
    const writeTone = writeLoadMs <= 25 ? 'good' : writeLoadMs <= 160 ? 'warn' : 'bad';

    nodes = [
      {
        id: 'ui-client',
        kind: 'client',
        label: 'Web / App\nUI',
        pos: POS.hexUi,
        tone: highLag ? 'amber' : 'blue',
        status: highLag ? 'warning' : 'healthy',
        badge: { text: highLag ? 'stale read risk' : 'ver-gated UI', tone: highLag ? 'warn' : 'ok' },
        bottomPill: `lag ${projectorLagMs} ms`
      },
      {
        id: 'cmd-api',
        kind: 'server',
        label: 'Command\nAPI',
        pos: POS.hexCmdApi,
        tone: heavyReplay ? 'rose' : snapshotsEnabled ? 'blue' : 'amber',
        status: heavyReplay ? 'overloaded' : snapshotsEnabled ? 'healthy' : 'warning',
        badge: {
          text: snapshotsEnabled ? `${writeLoadMs} ms load ✓` : `${writeLoadMs} ms fold!`,
          tone: snapshotsEnabled ? 'ok' : heavyReplay ? 'danger' : 'warn'
        },
        bottomPill: snapshotsEnabled ? 'snap + fold' : heavyReplay ? 'JVM heap spike' : 'linear replay'
      },
      {
        id: 'event-store',
        kind: 'database',
        label: 'Event\nStore',
        pos: POS.hexWriteDb,
        tone: snapshotsEnabled ? 'violet' : heavyReplay ? 'rose' : 'amber',
        status: snapshotsEnabled ? 'healthy' : heavyReplay ? 'overloaded' : 'warning',
        badge: {
          text: snapshotsEnabled ? `Snapshot @v${snapVer}` : `Full fold ${evLabel}!`,
          tone: snapshotsEnabled ? 'ok' : heavyReplay ? 'danger' : 'warn'
        },
        bottomPill: snapshotsEnabled ? `+${tailEvents} tail evts` : 'replays from v1'
      },
      {
        id: 'kafka-proj',
        kind: 'queue',
        label: 'Kafka +\nProjector',
        pos: POS.hexKafka,
        tone: highLag ? 'amber' : 'teal',
        status: highLag ? 'warning' : 'healthy',
        badge: { text: `Lag ${projectorLagMs} ms`, tone: highLag ? 'warn' : 'ok' },
        bottomPill: 'async projector'
      },
      {
        id: 'read-db',
        kind: 'database',
        label: 'Read\nViews',
        pos: POS.hexReadDb,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'pre-joined ✓', tone: 'ok' },
        bottomPill: 'rebuildable ✓'
      },
      {
        id: 'query-api',
        kind: 'server',
        label: 'Query\nAPI',
        pos: POS.hexQueryApi,
        tone: 'green',
        status: 'healthy',
        badge: { text: '7 ms query ✓', tone: 'ok' },
        bottomPill: 'zero JOINs'
      }
    ];

    edges = [
      { id: 'ui-cmd', from: 'ui-client', to: 'cmd-api' },
      { id: 'cmd-es', from: 'cmd-api', to: 'event-store', bidirectional: true },
      { id: 'es-kafka', from: 'event-store', to: 'kafka-proj', style: 'dashed' },
      { id: 'kafka-rdb', from: 'kafka-proj', to: 'read-db', style: 'dashed' },
      { id: 'ui-qry', from: 'ui-client', to: 'query-api', bidirectional: true },
      { id: 'qry-rdb', from: 'query-api', to: 'read-db', bidirectional: true }
    ];

    const cmdRate = heavyReplay ? 0.35 : 0.85;
    const projRate = Math.max(0.3, 1.05 - projectorLagMs / 800);
    flows = [
      {
        id: 'sb-cmd',
        edgeIds: ['ui-cmd', 'cmd-es'],
        kind: heavyReplay ? 'heavy' : 'request',
        ratePerSec: cmdRate
      },
      { id: 'sb-evt', edgeIds: ['es-kafka', 'kafka-rdb'], kind: 'event', ratePerSec: projRate, phaseOffset: 0.25 },
      { id: 'sb-qry', edgeIds: ['ui-qry', 'qry-rdb'], kind: 'response', ratePerSec: 1.05, phaseOffset: 0.5 }
    ];

    metrics = [
      { id: 'write-p95', label: 'WRITE / LOAD P95', value: `${writeLoadMs} ms`, tone: writeTone },
      { id: 'read-p95', label: 'READ QUERY P95', value: '7 ms', tone: 'good' },
      { id: 'audit-trail', label: 'AUDIT TRAIL', value: `Full (${evLabel} evts)`, tone: 'good' },
      {
        id: 'ui-freshness',
        label: 'UI FRESHNESS',
        value: `Eventual (${projectorLagMs} ms)`,
        tone: highLag ? 'bad' : 'warn'
      }
    ];
  }

  return { nodes, edges, flows, metrics };
}

export const CQRS_EVENT_SOURCING_DIAGRAM: LessonDiagramSpec = {
  slug: 'cqrs-event-sourcing',
  legend: ['request', 'heavy', 'response', 'event', 'fail'],
  sandbox: {
    hint: 'Compare Single CRUD, CQRS-only, and CQRS + Event Sourcing — toggle snapshots, scale event history, and inject projector lag.',
    initialState: {
      architecture: 'cqrs-es',
      eventsCount: 10000,
      snapshotsEnabled: true,
      projectorLagMs: 60
    },
    controls: [
      {
        id: 'architecture',
        kind: 'select',
        label: 'Architecture',
        options: [
          { value: 'single-crud', label: 'Single CRUD' },
          { value: 'cqrs-only', label: 'CQRS Only' },
          { value: 'cqrs-es', label: 'CQRS + Event Sourcing' }
        ],
        defaultValue: 'cqrs-es'
      },
      {
        id: 'eventsCount',
        kind: 'slider',
        label: 'Aggregate Events',
        min: 100,
        max: 50000,
        step: 5000,
        unit: 'evts',
        defaultValue: 10000
      },
      {
        id: 'snapshotsEnabled',
        kind: 'toggle',
        label: 'Snapshots Enabled',
        defaultValue: true
      },
      {
        id: 'projectorLagMs',
        kind: 'slider',
        label: 'Projector Lag',
        min: 10,
        max: 600,
        step: 50,
        unit: 'ms',
        defaultValue: 60
      }
    ],
    computeScene: computeCqrsSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: One model wall
    {
      step: 1,
      shortLabel: 'One model wall',
      badge: 'PROBLEM',
      title: 'One normalized schema fights strict writes and 5-way search JOINs',
      summary: [
        'A single normalized Postgres schema tries to handle both ACID checkout debits and complex 5-table dashboard search queries.',
        'Heavy reporting scans churn the shared buffer pool and contend on row locks, tanking checkout p95 latency during peak traffic.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Optimizing one table layout for strict write invariants and ad-hoc multi-join reads forces painful compromises on indexes, locks, and cache hit rate.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'write-p95', label: 'CHECKOUT P95', value: '185 ms', tone: 'bad' },
        { id: 'read-p95', label: 'REPORT P95', value: '640 ms', tone: 'bad' },
        { id: 'audit-trail', label: 'DB CPU', value: '94% (hot)', tone: 'bad' },
        { id: 'ui-freshness', label: 'MODEL', value: '1 shared DB', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'checkout-client',
          kind: 'client',
          label: 'Checkout\nClient',
          pos: POS.topLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: '185 ms p95!', tone: 'danger' },
          bottomPill: 'POST /pay'
        },
        {
          id: 'report-client',
          kind: 'client',
          label: 'Reports\nClient',
          pos: POS.botLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '5-way JOINs', tone: 'danger' },
          bottomPill: 'GET /search'
        },
        {
          id: 'mono-api',
          kind: 'server',
          label: 'Monolith\nAPI',
          pos: POS.monoApi,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'one ORM model', tone: 'warn' },
          bottomPill: 'reads + writes'
        },
        {
          id: 'single-db',
          kind: 'database',
          label: 'Single\nPostgres',
          pos: POS.singleDb,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 94, display: '94% CPU' },
          badge: { text: '5-JOIN lock!', tone: 'danger' },
          bottomPill: 'shared buffers'
        }
      ],
      edges: [
        { id: 'c-mono', from: 'checkout-client', to: 'mono-api', bidirectional: true },
        { id: 'r-mono', from: 'report-client', to: 'mono-api', bidirectional: true },
        { id: 'mono-db', from: 'mono-api', to: 'single-db', bidirectional: true }
      ],
      flows: [
        { id: 's1-w', edgeIds: ['c-mono', 'mono-db'], kind: 'request', ratePerSec: 0.7 },
        { id: 's1-r', edgeIds: ['r-mono', 'mono-db'], kind: 'heavy', ratePerSec: 0.95, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — SOLUTION: Split CQRS
    {
      step: 2,
      shortLabel: 'Split CQRS',
      badge: 'SOLUTION',
      title: 'Split Command (Write) and Query (Read) models — no ES required',
      summary: [
        'CQRS separates the normalized Write Model (enforcing invariants with zero reporting load) from a denormalized Read Model shaped exactly for UI queries.',
        'Crucially, you can adopt CQRS with plain relational CRUD tables — you do not need Event Sourcing just to split reads from writes.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key distinction',
        text: 'CQRS is an architecture pattern for separating mutation and query responsibilities; Event Sourcing is a separate storage choice.'
      },
      changes: [
        { op: '+', text: 'Dedicated Command API + normalized Write Postgres' },
        { op: '+', text: 'Dedicated Query API + denormalized Read Views' },
        { op: '~', text: 'Checkout p95: 185 ms → 14 ms · Report p95: 640 ms → 8 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-p95', label: 'CHECKOUT P95', value: '14 ms', tone: 'good' },
        { id: 'read-p95', label: 'REPORT P95', value: '8 ms', tone: 'good' },
        { id: 'audit-trail', label: 'EVENT SOURCING', value: 'Not required', tone: 'neutral' },
        { id: 'ui-freshness', label: 'READ SYNC', value: 'Async view', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'checkout-client',
          kind: 'client',
          label: 'Checkout\nClient',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '14 ms write ✓', tone: 'ok' },
          bottomPill: 'POST /pay'
        },
        {
          id: 'report-client',
          kind: 'client',
          label: 'Reports\nClient',
          pos: POS.botLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: '8 ms read ✓', tone: 'ok' },
          bottomPill: 'GET /search'
        },
        {
          id: 'cmd-api',
          kind: 'server',
          label: 'Command\nAPI',
          pos: POS.topMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'enforces rules', tone: 'ok' },
          bottomPill: 'write model'
        },
        {
          id: 'query-api',
          kind: 'server',
          label: 'Query\nAPI',
          pos: POS.botMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'zero JOINs', tone: 'ok' },
          bottomPill: 'read model'
        },
        {
          id: 'write-db',
          kind: 'database',
          label: 'Write\nPostgres',
          pos: POS.topRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'normalized', tone: 'ok' },
          bottomPill: 'plain CRUD'
        },
        {
          id: 'read-db',
          kind: 'database',
          label: 'Read\nViews',
          pos: POS.botRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'pre-joined ✓', tone: 'ok' },
          bottomPill: 'tuned for UI'
        }
      ],
      edges: [
        { id: 'c-cmd', from: 'checkout-client', to: 'cmd-api', bidirectional: true },
        { id: 'cmd-wdb', from: 'cmd-api', to: 'write-db', bidirectional: true },
        { id: 'wdb-rdb', from: 'write-db', to: 'read-db', style: 'dashed', label: 'async sync' },
        { id: 'r-qry', from: 'report-client', to: 'query-api', bidirectional: true },
        { id: 'qry-rdb', from: 'query-api', to: 'read-db', bidirectional: true }
      ],
      flows: [
        { id: 's2-w', edgeIds: ['c-cmd', 'cmd-wdb'], kind: 'request', ratePerSec: 0.85 },
        { id: 's2-sync', edgeIds: ['wdb-rdb'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.25 },
        { id: 's2-r', edgeIds: ['r-qry', 'qry-rdb'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.5 }
      ]
    },

    // STEP 3 — TECHNIQUE: Async projections
    {
      step: 3,
      shortLabel: 'Projections',
      badge: 'TECHNIQUE',
      title: 'Project domain events asynchronously into purpose-built read stores',
      summary: [
        'The write side commits domain events atomically via a Transactional Outbox and streams them into Kafka.',
        'Independent projector workers consume that single stream to populate Postgres summaries, Redis hot balances, and Elasticsearch full-text indexes.'
      ],
      callout: {
        kind: 'tip',
        label: 'Polyglot read power',
        text: 'Because each projector is an independent consumer group, you can add a new Elasticsearch view tomorrow without touching the checkout write path.'
      },
      changes: [
        { op: '+', text: 'Transactional Outbox → Kafka event stream' },
        { op: '+', text: 'Projector workers fanning out to Postgres, Redis & Elastic' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-p95', label: 'OUTBOX TX', value: 'Atomic ✓', tone: 'good' },
        { id: 'read-p95', label: 'REDIS READ', value: '< 2 ms', tone: 'good' },
        { id: 'audit-trail', label: 'SEARCH READ', value: '12 ms (ES)', tone: 'good' },
        { id: 'ui-freshness', label: 'READ STORES', value: '3 tailored', tone: 'good' }
      ],
      nodes: [
        {
          id: 'write-outbox',
          kind: 'database',
          label: 'Write DB\n+ Outbox',
          pos: POS.projWrite,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1 ACID commit', tone: 'ok' },
          bottomPill: 'emits events'
        },
        {
          id: 'kafka-bus',
          kind: 'queue',
          label: 'Kafka\nEvents',
          pos: POS.projKafka,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'ordered topic', tone: 'ok' },
          bottomPill: 'key = acctId'
        },
        {
          id: 'projector',
          kind: 'server',
          label: 'Projector\nWorkers',
          pos: POS.projWorker,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'idempotent', tone: 'ok' },
          bottomPill: 'async fan-out'
        },
        {
          id: 'read-pg',
          kind: 'database',
          label: 'Postgres\nSummary',
          pos: POS.projPg,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'SQL dashboard', tone: 'ok' }
        },
        {
          id: 'read-redis',
          kind: 'cache',
          label: 'Redis\nBalance',
          pos: POS.projRedis,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '< 2 ms hot', tone: 'ok' }
        },
        {
          id: 'read-es',
          kind: 'database',
          label: 'Elastic\nSearch',
          pos: POS.projEs,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'full-text idx'
        }
      ],
      edges: [
        { id: 'w-kafka', from: 'write-outbox', to: 'kafka-bus', style: 'dashed' },
        { id: 'kafka-proj', from: 'kafka-bus', to: 'projector' },
        { id: 'proj-pg', from: 'projector', to: 'read-pg' },
        { id: 'proj-redis', from: 'projector', to: 'read-redis' },
        { id: 'proj-es', from: 'projector', to: 'read-es' }
      ],
      flows: [
        { id: 's3-pg', edgeIds: ['w-kafka', 'kafka-proj', 'proj-pg'], kind: 'event', ratePerSec: 0.75 },
        { id: 's3-rd', edgeIds: ['w-kafka', 'kafka-proj', 'proj-redis'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 's3-es', edgeIds: ['w-kafka', 'kafka-proj', 'proj-es'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.66 }
      ]
    },

    // STEP 4 — PROBLEM: CRUD amnesia
    {
      step: 4,
      shortLabel: 'CRUD amnesia',
      badge: 'PROBLEM',
      title: 'Standard CRUD UPDATE overwrites history — compliance hits a wall',
      summary: [
        'In a CRUD write store, UPDATE accounts SET balance = 350 destroys the previous value forever.',
        'When compliance asks "What was the balance on Tuesday at 14:00 and which transactions caused it?", the database has zero answer.'
      ],
      callout: {
        kind: 'warn',
        label: 'Silent data loss',
        text: 'Mutable UPDATE statements only keep the latest snapshot of state — every intermediate transition and business reason disappears on commit.'
      },
      changes: [
        { op: '-', text: 'Prior state overwritten in-place by SQL UPDATE' },
        { op: '~', text: 'Temporal audit query ("Tue 14:00?") impossible' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-p95', label: 'SQL WRITE', value: 'UPDATE row', tone: 'neutral' },
        { id: 'read-p95', label: 'CURRENT BAL', value: '$350', tone: 'neutral' },
        { id: 'audit-trail', label: 'AUDIT TRAIL', value: 'Lost!', tone: 'bad' },
        { id: 'ui-freshness', label: 'TUE 14:00?', value: 'Unknown', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'auditor',
          kind: 'client',
          label: 'Auditor /\nApp',
          pos: POS.linClient,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'Tue 14:00 bal?', tone: 'danger' },
          bottomPill: 'compliance req'
        },
        {
          id: 'account-api',
          kind: 'server',
          label: 'Account\nAPI',
          pos: POS.linApi,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no history!', tone: 'warn' },
          bottomPill: 'only latest row'
        },
        {
          id: 'crud-db',
          kind: 'database',
          label: 'Accounts\nPostgres',
          pos: POS.linDb,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'UPDATE overwrote', tone: 'danger' },
          bottomPill: 'balance = $350'
        },
        {
          id: 'amnesia-card',
          kind: 'callout-card',
          label: 'CRUD Amnesia',
          pos: POS.cardBot,
          cardLines: [
            { text: 'Row now holds: { id: 42, bal: 350 }' },
            { text: 'Was it +500 -150, or +1000 -650?' },
            { text: 'Past transitions destroyed forever!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'aud-api', from: 'auditor', to: 'account-api', bidirectional: true },
        { id: 'api-db', from: 'account-api', to: 'crud-db', bidirectional: true }
      ],
      flows: [
        { id: 's4-req', edgeIds: ['aud-api', 'api-db'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.9 }
      ]
    },

    // STEP 5 — SOLUTION: Event store
    {
      step: 5,
      shortLabel: 'Event store',
      badge: 'SOLUTION',
      title: 'Event Sourcing: append immutable facts and fold state on demand',
      summary: [
        'Instead of mutating a row in place, Event Sourcing appends every state transition as an immutable event (AccountOpened +500, Debited -150, Credited +40).',
        'Current balance is a pure function reduce(events), while UNIQUE(aggregate_id, version) enforces optimistic concurrency (expected_version = 3).'
      ],
      callout: {
        kind: 'insight',
        label: 'Time-travel audit',
        text: 'Need the exact balance on Tuesday at 14:00? Replay only events up to 14:00 — the event log IS the authoritative ledger.'
      },
      changes: [
        { op: '+', text: 'Append-only Event Store with UNIQUE(aggregate_id, version)' },
        { op: '+', text: 'Pure reduce(events) fold + optimistic concurrency guard' },
        { op: '~', text: 'Audit trail: Lost → 100% immutable history' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-p95', label: 'WRITE MODE', value: 'Append-only', tone: 'good' },
        { id: 'read-p95', label: 'CONCURRENCY', value: 'expected_ver=3', tone: 'good' },
        { id: 'audit-trail', label: 'AUDIT TRAIL', value: '100% Exact ✓', tone: 'good' },
        { id: 'ui-freshness', label: 'STATE FOLD', value: 'reduce(evts)', tone: 'good' }
      ],
      nodes: [
        {
          id: 'cmd-user',
          kind: 'client',
          label: 'Checkout\nClient',
          pos: POS.linClient,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Credit +$40', tone: 'ok' },
          bottomPill: 'POST /credit'
        },
        {
          id: 'cmd-api',
          kind: 'server',
          label: 'Account\nAggregate',
          pos: POS.linApi,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'reduce(events)', tone: 'ok' },
          bottomPill: 'expected_ver = 3'
        },
        {
          id: 'event-store',
          kind: 'database',
          label: 'Event\nStore',
          pos: POS.linDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'append-only ✓', tone: 'ok' },
          bottomPill: 'UNIQUE(id, ver)'
        },
        {
          id: 'log-card',
          kind: 'callout-card',
          label: 'Stream: acct-42 (pure fold)',
          pos: POS.cardBot,
          cardLines: [
            { text: 'v1: AccountOpened (+500) → $500' },
            { text: 'v2: Debited (-150) → $350' },
            { text: 'v3: Credited (+40) → $390 ✓', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'u-agg', from: 'cmd-user', to: 'cmd-api', bidirectional: true },
        { id: 'agg-es', from: 'cmd-api', to: 'event-store', bidirectional: true }
      ],
      flows: [
        { id: 's5-cmd', edgeIds: ['u-agg', 'agg-es'], kind: 'request', ratePerSec: 0.85 },
        { id: 's5-ev', edgeIds: ['agg-es'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.45 }
      ]
    },

    // STEP 6 — PROBLEM: Long replay
    {
      step: 6,
      shortLabel: 'Long replay',
      badge: 'PROBLEM',
      title: '120,000 events after 5 years — replaying from v1 stalls at 1.8 s',
      summary: [
        'An active merchant account accumulates 120,000 events over 5 years. Loading the aggregate from version 1 on every command deserializes all 120k rows.',
        'Each single write now burns JVM heap and spends 1,800 ms folding ancient history before checking a single invariant!'
      ],
      callout: {
        kind: 'warn',
        label: 'Unbounded stream trap',
        text: 'Long-lived aggregates without snapshots or stream closing (e.g., monthly accounting periods) turn O(1) writes into O(N) replay storms.'
      },
      changes: [
        { op: '~', text: 'Merchant stream grows to 120,000 events over 5 years' },
        { op: '~', text: 'Aggregate load p95 spikes: 12 ms → 1,800 ms (94% heap)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-p95', label: 'LOAD P95', value: '1,800 ms!', tone: 'bad' },
        { id: 'read-p95', label: 'STREAM LEN', value: '120k evts', tone: 'bad' },
        { id: 'audit-trail', label: 'JVM HEAP', value: '94% GC burn', tone: 'bad' },
        { id: 'ui-freshness', label: 'REPLAY COST', value: 'O(N) full scan', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'cmd-user',
          kind: 'client',
          label: 'Checkout\nClient',
          pos: POS.linClient,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '1.8 s timeout!', tone: 'danger' },
          bottomPill: 'every command'
        },
        {
          id: 'cmd-api',
          kind: 'server',
          label: 'Account\nAggregate',
          pos: POS.linApi,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 94, display: '94% heap' },
          badge: { text: 'folding 120k!', tone: 'danger' },
          bottomPill: 'GC pause risk'
        },
        {
          id: 'event-store',
          kind: 'database',
          label: 'Event\nStore',
          pos: POS.linDb,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'v1 → v120,000', tone: 'warn' },
          bottomPill: '5 yrs history'
        },
        {
          id: 'replay-card',
          kind: 'callout-card',
          label: 'Cold Replay Bottleneck',
          pos: POS.cardBot,
          cardLines: [
            { text: 'SELECT * FROM events WHERE id = m-9' },
            { text: '120,000 JSON rows deserialized on JVM' },
            { text: '1.8 s burned before 1 write!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'u-agg', from: 'cmd-user', to: 'cmd-api', bidirectional: true },
        { id: 'agg-es', from: 'cmd-api', to: 'event-store', bidirectional: true }
      ],
      flows: [
        { id: 's6-heavy', edgeIds: ['u-agg', 'agg-es'], kind: 'heavy', ratePerSec: 0.45 },
        { id: 's6-fail', edgeIds: ['u-agg'], kind: 'fail', ratePerSec: 0.4, failAtProgress: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 7 — SOLUTION: Snapshots
    {
      step: 7,
      shortLabel: 'Snapshots',
      badge: 'SOLUTION',
      title: 'Snapshots + tail events slash aggregate load from 1.8 s to 6 ms',
      summary: [
        'Every N events (e.g., every 1,000), persist a checkpoint Snapshot such as version 120,000: balance = $9,420.',
        'To handle a new command, the aggregate loads the latest snapshot plus only the tiny tail of events after version 120,000 — dropping load p95 to 6 ms!'
      ],
      callout: {
        kind: 'tip',
        label: 'Disposable cache',
        text: 'Snapshots are purely a performance optimization — if you delete them or change aggregate logic, you can always rebuild them from the immutable event log.'
      },
      changes: [
        { op: '+', text: 'Periodic Snapshot Store (checkpoint every 1,000 events)' },
        { op: '~', text: 'Load reads 1 snapshot + 3 tail events instead of 120,000' },
        { op: '~', text: 'Aggregate load p95: 1,800 ms → 6 ms (heap 94% → 18%)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-p95', label: 'LOAD P95', value: '6 ms ✓', tone: 'good' },
        { id: 'read-p95', label: 'ROWS READ', value: '1 snap + 3 evts', tone: 'good' },
        { id: 'audit-trail', label: 'JVM HEAP', value: '18% steady', tone: 'good' },
        { id: 'ui-freshness', label: 'SPEEDUP', value: '300× faster', tone: 'good' }
      ],
      nodes: [
        {
          id: 'cmd-user',
          kind: 'client',
          label: 'Checkout\nClient',
          pos: POS.snapClient,
          tone: 'green',
          status: 'healthy',
          badge: { text: '6 ms load ✓', tone: 'ok' },
          bottomPill: 'fast command'
        },
        {
          id: 'cmd-api',
          kind: 'server',
          label: 'Account\nAggregate',
          pos: POS.snapApi,
          tone: 'blue',
          status: 'healthy',
          meter: { value: 18, display: '18% heap' },
          badge: { text: 'snap + tail', tone: 'ok' },
          bottomPill: 'O(1) bounded'
        },
        {
          id: 'snapshot-store',
          kind: 'cache',
          label: 'Snapshot\nStore',
          pos: POS.snapCache,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'v120k: $9,420', tone: 'ok' },
          bottomPill: 'every 1k evts'
        },
        {
          id: 'event-store',
          kind: 'database',
          label: 'Event\nStore',
          pos: POS.snapEvents,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'only 3 tail evts', tone: 'ok' },
          bottomPill: 'v120,001..03'
        }
      ],
      edges: [
        { id: 'u-agg', from: 'cmd-user', to: 'cmd-api', bidirectional: true },
        { id: 'agg-snap', from: 'cmd-api', to: 'snapshot-store', bidirectional: true, label: '1. load v120k' },
        { id: 'agg-es', from: 'cmd-api', to: 'event-store', bidirectional: true, label: '2. tail > 120k' },
        { id: 'es-snap', from: 'event-store', to: 'snapshot-store', style: 'dashed' }
      ],
      flows: [
        { id: 's7-snap', edgeIds: ['u-agg', 'agg-snap'], kind: 'cache-hit', ratePerSec: 0.9 },
        { id: 's7-tail', edgeIds: ['u-agg', 'agg-es'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.35 },
        { id: 's7-chk', edgeIds: ['es-snap'], kind: 'event', ratePerSec: 0.45, phaseOffset: 0.7 }
      ]
    },

    // STEP 8 — PROBLEM: Eventual UI
    {
      step: 8,
      shortLabel: 'Eventual UI',
      badge: 'PROBLEM',
      title: 'Stale read-after-write: UI reloads in 15 ms and user double-pays!',
      summary: [
        'The user submits a $150 payment and gets 202 Accepted as version 4 commits to the Event Store.',
        'Fifteen milliseconds later the UI reloads from the Read Model while Kafka still has 120 ms of lag — the user sees the old $500 balance and clicks Pay again!'
      ],
      callout: {
        kind: 'warn',
        label: 'UX danger zone',
        text: 'Eventual consistency is invisible on architecture slides until a customer thinks their payment failed and triggers a duplicate charge.'
      },
      changes: [
        { op: '~', text: 'Write commits v4 ($350) while Read View lags at v3 ($500)' },
        { op: '-', text: 'Immediate UI refresh breaks read-your-own-writes' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-p95', label: 'EVENT STORE', value: 'v4 ($350)', tone: 'good' },
        { id: 'read-p95', label: 'READ MODEL', value: 'v3 ($500!)', tone: 'bad' },
        { id: 'audit-trail', label: 'KAFKA LAG', value: '120 ms', tone: 'warn' },
        { id: 'ui-freshness', label: 'USER ACTION', value: 'Clicks Pay 2×!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'ui-client',
          kind: 'client',
          label: 'Web / App\nUI',
          pos: POS.hexUi,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'clicks Pay 2×!', tone: 'danger' },
          bottomPill: 'sees old $500'
        },
        {
          id: 'cmd-api',
          kind: 'server',
          label: 'Command\nAPI',
          pos: POS.hexCmdApi,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '202 Accepted', tone: 'ok' },
          bottomPill: 'appended v4'
        },
        {
          id: 'event-store',
          kind: 'database',
          label: 'Event\nStore',
          pos: POS.hexWriteDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'v4: $350 ✓', tone: 'ok' },
          bottomPill: 'source of truth'
        },
        {
          id: 'kafka-proj',
          kind: 'queue',
          label: 'Kafka +\nProjector',
          pos: POS.hexKafka,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'lag 120 ms', tone: 'warn' },
          bottomPill: 'in flight...'
        },
        {
          id: 'read-db',
          kind: 'database',
          label: 'Read\nViews',
          pos: POS.hexReadDb,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'stale v3 ($500)', tone: 'danger' },
          bottomPill: 'not caught up'
        },
        {
          id: 'query-api',
          kind: 'server',
          label: 'Query\nAPI',
          pos: POS.hexQueryApi,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'serves $500!', tone: 'danger' },
          bottomPill: '15 ms reload'
        }
      ],
      edges: [
        { id: 'ui-cmd', from: 'ui-client', to: 'cmd-api' },
        { id: 'cmd-es', from: 'cmd-api', to: 'event-store' },
        { id: 'es-kafka', from: 'event-store', to: 'kafka-proj', style: 'dashed' },
        { id: 'kafka-rdb', from: 'kafka-proj', to: 'read-db', style: 'dashed' },
        { id: 'ui-qry', from: 'ui-client', to: 'query-api', bidirectional: true },
        { id: 'qry-rdb', from: 'query-api', to: 'read-db', bidirectional: true }
      ],
      flows: [
        { id: 's8-cmd', edgeIds: ['ui-cmd', 'cmd-es'], kind: 'request', ratePerSec: 0.75 },
        { id: 's8-lag', edgeIds: ['es-kafka', 'kafka-rdb'], kind: 'event', ratePerSec: 0.35, phaseOffset: 0.2 },
        { id: 's8-stale', edgeIds: ['ui-qry', 'qry-rdb'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.92, phaseOffset: 0.5 }
      ]
    },

    // STEP 9 — TECHNIQUE: UI & Upcasting
    {
      step: 9,
      shortLabel: 'UI & Upcasting',
      badge: 'TECHNIQUE',
      title: 'Version-gated UI for freshness, Upcasters for schema evolution',
      summary: [
        'Return the new aggregateVersion (v4) in the command response so the UI renders optimistically or waits until the Read Model reaches v4 — plus pair with idempotency keys.',
        'When event payloads evolve over time, never rewrite historical rows: attach Upcasters that translate v1 events into v2 in memory during replay.'
      ],
      callout: {
        kind: 'tip',
        label: 'Two golden rules',
        text: '1) Return aggregateVersion to close the read-after-write UX gap. 2) Treat stored events as sacred facts — evolve schemas with additive fields and Upcasters.'
      },
      changes: [
        { op: '+', text: 'Command API returns aggregateVersion: 4 + optimistic UI' },
        { op: '+', text: 'Query API version gate (wait or fallback if view < v4)' },
        { op: '+', text: 'In-memory Upcaster pipeline converting v1 → v2 on read' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'write-p95', label: 'CMD RESPONSE', value: 'ver: 4 + bal', tone: 'good' },
        { id: 'read-p95', label: 'READ GATE', value: 'minVersion=4', tone: 'good' },
        { id: 'audit-trail', label: 'OLD EVENTS', value: 'Immutable ✓', tone: 'good' },
        { id: 'ui-freshness', label: 'SCHEMA EVO', value: 'Upcaster v1→v2', tone: 'good' }
      ],
      nodes: [
        {
          id: 'ui-client',
          kind: 'client',
          label: 'Web / App\nUI',
          pos: POS.hexUi,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'optimistic $350', tone: 'ok' },
          bottomPill: 'requires ver ≥ 4'
        },
        {
          id: 'cmd-api',
          kind: 'server',
          label: 'Command\nAPI',
          pos: POS.hexCmdApi,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'returns ver: 4', tone: 'ok' },
          bottomPill: 'Upcaster v1→v2'
        },
        {
          id: 'event-store',
          kind: 'database',
          label: 'Event\nStore',
          pos: POS.hexWriteDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'v1 untouched ✓', tone: 'ok' },
          bottomPill: 'never mutate!'
        },
        {
          id: 'kafka-proj',
          kind: 'queue',
          label: 'Kafka +\nProjector',
          pos: POS.hexKafka,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'upcasts on read', tone: 'ok' },
          bottomPill: 'schema v1 → v2'
        },
        {
          id: 'read-db',
          kind: 'database',
          label: 'Read\nViews',
          pos: POS.hexReadDb,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'ver: 4 synced ✓', tone: 'ok' },
          bottomPill: 'tracks version'
        },
        {
          id: 'query-api',
          kind: 'server',
          label: 'Query\nAPI',
          pos: POS.hexQueryApi,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'gate: ver ≥ 4', tone: 'ok' },
          bottomPill: 'fresh $350 ✓'
        }
      ],
      edges: [
        { id: 'ui-cmd', from: 'ui-client', to: 'cmd-api', bidirectional: true },
        { id: 'cmd-es', from: 'cmd-api', to: 'event-store', bidirectional: true },
        { id: 'es-kafka', from: 'event-store', to: 'kafka-proj', style: 'dashed' },
        { id: 'kafka-rdb', from: 'kafka-proj', to: 'read-db', style: 'dashed' },
        { id: 'ui-qry', from: 'ui-client', to: 'query-api', bidirectional: true },
        { id: 'qry-rdb', from: 'query-api', to: 'read-db', bidirectional: true }
      ],
      flows: [
        { id: 's9-cmd', edgeIds: ['ui-cmd', 'cmd-es'], kind: 'request', ratePerSec: 0.85 },
        { id: 's9-up', edgeIds: ['es-kafka', 'kafka-rdb'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.25 },
        { id: 's9-qry', edgeIds: ['ui-qry', 'qry-rdb'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.55 }
      ]
    },

    // STEP 10 — PLAYGROUND: Sandbox
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'CQRS & Event Sourcing Lab: snapshots, replay cost & projector lag',
      summary: [
        'Switch between Single CRUD, CQRS Only, and CQRS + Event Sourcing to feel the exact latency, auditability, and freshness trade-offs.',
        'Toggle Snapshots OFF at 10k–50k events to watch full-fold latency explode, or push Projector Lag up to see stale-read risk appear on the UI.'
      ],
      callout: {
        kind: 'insight',
        label: 'Takeaway checklist',
        text: 'Use CQRS without ES when you only need read scaling · add ES for strict audit/ledger domains · always plan snapshots, version-gated UI, and Upcasters.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'write-p95', label: 'WRITE / LOAD P95', value: '10 ms', tone: 'good' },
        { id: 'read-p95', label: 'READ QUERY P95', value: '7 ms', tone: 'good' },
        { id: 'audit-trail', label: 'AUDIT TRAIL', value: 'Full (10k evts)', tone: 'good' },
        { id: 'ui-freshness', label: 'UI FRESHNESS', value: 'Eventual (60 ms)', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'ui-client',
          kind: 'client',
          label: 'Web / App\nUI',
          pos: POS.hexUi,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'ver-gated UI', tone: 'ok' },
          bottomPill: 'lag 60 ms'
        },
        {
          id: 'cmd-api',
          kind: 'server',
          label: 'Command\nAPI',
          pos: POS.hexCmdApi,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '10 ms load ✓', tone: 'ok' },
          bottomPill: 'snap + fold'
        },
        {
          id: 'event-store',
          kind: 'database',
          label: 'Event\nStore',
          pos: POS.hexWriteDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Snapshot @v9900', tone: 'ok' },
          bottomPill: '+100 tail evts'
        },
        {
          id: 'kafka-proj',
          kind: 'queue',
          label: 'Kafka +\nProjector',
          pos: POS.hexKafka,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Lag 60 ms', tone: 'ok' },
          bottomPill: 'async projector'
        },
        {
          id: 'read-db',
          kind: 'database',
          label: 'Read\nViews',
          pos: POS.hexReadDb,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'pre-joined ✓', tone: 'ok' },
          bottomPill: 'rebuildable ✓'
        },
        {
          id: 'query-api',
          kind: 'server',
          label: 'Query\nAPI',
          pos: POS.hexQueryApi,
          tone: 'green',
          status: 'healthy',
          badge: { text: '7 ms query ✓', tone: 'ok' },
          bottomPill: 'zero JOINs'
        }
      ],
      edges: [
        { id: 'ui-cmd', from: 'ui-client', to: 'cmd-api' },
        { id: 'cmd-es', from: 'cmd-api', to: 'event-store', bidirectional: true },
        { id: 'es-kafka', from: 'event-store', to: 'kafka-proj', style: 'dashed' },
        { id: 'kafka-rdb', from: 'kafka-proj', to: 'read-db', style: 'dashed' },
        { id: 'ui-qry', from: 'ui-client', to: 'query-api', bidirectional: true },
        { id: 'qry-rdb', from: 'query-api', to: 'read-db', bidirectional: true }
      ],
      flows: [
        { id: 's10-cmd', edgeIds: ['ui-cmd', 'cmd-es'], kind: 'request', ratePerSec: 0.85 },
        { id: 's10-evt', edgeIds: ['es-kafka', 'kafka-rdb'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.25 },
        { id: 's10-qry', edgeIds: ['ui-qry', 'qry-rdb'], kind: 'response', ratePerSec: 1.05, phaseOffset: 0.5 }
      ]
    }
  ]
};
