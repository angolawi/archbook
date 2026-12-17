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
// Every simultaneous node pair is spaced >= 2.2 grid units apart with generous badge/pill margins.
const POS = {
  // Left ingress & middle Tomcat / Bulkhead layer
  users: { gx: -2.9, gy: 2.9 }, // (-255, 0)
  service: { gx: -0.6, gy: 0.6 }, // (-53, 0)
  bhCore: { gx: -2.4, gy: -1.2 }, // (-53, -83)
  bhPdf: { gx: 1.2, gy: 2.4 }, // (-53, +83)

  // Staggered isometric 3-target right column (Steps 1-4 & Sandbox)
  rightTop: { gx: -1.3, gy: -4.4 }, // (+136, -131)
  rightMid: { gx: 2.5, gy: -2.4 }, // (+216, +2)
  rightBot: { gx: 5.5, gy: 0.2 }, // (+233, +131)

  // Two-lane horizontal comparison (Step 5: Semaphore vs Thread-Pool; Step 7: Pool Split)
  topLeft: { gx: -4.3, gy: 0.7 }, // (-220, -83)
  topMid: { gx: -1.8, gy: -1.8 }, // (0, -83)
  topRight: { gx: 0.7, gy: -4.3 }, // (+220, -83)
  botLeft: { gx: -0.7, gy: 4.3 }, // (-220, +83)
  botMid: { gx: 1.8, gy: 1.8 }, // (0, +83)
  botRight: { gx: 4.3, gy: -0.7 }, // (+220, +83)

  // Step 6: Shared HikariCP bottleneck
  hikariMid: { gx: 0, gy: 0 }, // (0, 0)
  pgRight: { gx: 2.6, gy: -2.6 }, // (+229, 0)

  // Step 8: Cell-based / Multi-tenant isolation
  routerLeft: { gx: -2.8, gy: 2.8 } // (-246, 0)
};

function computeBulkheadSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const bulkheadMode = String(state.bulkheadMode ?? 'semaphore-bh');
  const dbPoolSplit = Boolean(state.dbPoolSplit ?? true);
  const partnerSlow = Boolean(state.partnerSlow ?? true);
  const reportSpike = Boolean(state.reportSpike ?? false);

  const isSharedHttp = bulkheadMode === 'shared-pool';
  const isThreadPool = bulkheadMode === 'threadpool-bh';
  const httpFlooded = isSharedHttp && partnerSlow;
  const dbStarved = !dbPoolSplit && reportSpike;
  const coreFailed = httpFlooded || dbStarved;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'sb-users',
      kind: 'users',
      label: 'Users',
      pos: POS.users,
      status: coreFailed ? 'overloaded' : 'healthy',
      badge: httpFlooded
        ? { text: '503 Outage!', tone: 'danger' }
        : dbStarved
          ? { text: 'Checkout 503!', tone: 'danger' }
          : partnerSlow
            ? { text: 'Core 200 OK', tone: 'ok' }
            : undefined,
      bottomPill: reportSpike ? 'mixed + reports' : 'mixed traffic'
    }
  ];

  if (isSharedHttp) {
    nodes.push({
      id: 'sb-tomcat',
      kind: 'server',
      label: 'Tomcat\n200T',
      pos: POS.service,
      tone: httpFlooded ? 'rose' : 'amber',
      status: httpFlooded ? 'overloaded' : dbStarved ? 'warning' : 'healthy',
      meter: {
        value: httpFlooded ? 100 : reportSpike ? 45 : 25,
        display: httpFlooded ? '200/200 T' : reportSpike ? '90/200 T' : '50/200 T'
      },
      badge: httpFlooded
        ? { text: '0 free threads!', tone: 'danger' }
        : { text: 'no bulkhead', tone: 'warn' },
      bottomPill: 'shared 200T pool'
    });
  } else {
    nodes.push(
      {
        id: 'sb-bh-core',
        kind: 'server',
        label: isThreadPool ? 'Core Pool\n180T' : 'Core BH\n180 slots',
        pos: POS.bhCore,
        tone: dbStarved ? 'amber' : 'green',
        status: dbStarved ? 'warning' : 'healthy',
        meter: {
          value: dbStarved ? 78 : 22,
          display: dbStarved ? '140/180' : '40/180'
        },
        badge: dbStarved
          ? { text: 'DB conn wait!', tone: 'danger' }
          : { text: isThreadPool ? '16 ms p95 ✓' : '14 ms p95 ✓', tone: 'ok' },
        bottomPill: isThreadPool ? 'isolated pool' : '180 permits'
      },
      {
        id: 'sb-bh-pdf',
        kind: 'queue',
        label: isThreadPool ? 'PDF Pool\n20T + Q' : 'PDF Sem.\n20 slots',
        pos: POS.bhPdf,
        tone: partnerSlow ? 'amber' : 'teal',
        status: partnerSlow ? 'warning' : 'healthy',
        meter: {
          value: partnerSlow ? 100 : 20,
          display: partnerSlow ? '20/20 full' : '4/20 used'
        },
        badge: partnerSlow
          ? { text: isThreadPool ? '429 + TimeLimiter' : '429 in <1 ms', tone: 'warn' }
          : { text: isThreadPool ? 'bounded queue' : '0 ctx-switch', tone: 'ok' },
        bottomPill: partnerSlow ? 'shedding excess' : '20 max slots'
      }
    );
  }

  // Right column: OLTP DB / Shared HikariCP, Admin Reports / Replica, Invoice Partner
  nodes.push(
    {
      id: 'sb-oltp',
      kind: 'database',
      label: dbPoolSplit ? 'OLTP DB\n(20 conn)' : 'Shared\nHikariCP',
      pos: POS.rightTop,
      tone: dbStarved ? 'rose' : httpFlooded ? 'stone' : 'violet',
      status: dbStarved ? 'overloaded' : httpFlooded ? 'idle' : 'healthy',
      meter: {
        value: dbStarved ? 100 : httpFlooded ? 5 : dbPoolSplit ? 25 : 30,
        display: dbStarved ? '20/20 full' : httpFlooded ? '0/20 idle' : dbPoolSplit ? '5/20 conn' : '6/20 conn'
      },
      badge: dbStarved
        ? { text: '503 DB Timeout', tone: 'danger' }
        : httpFlooded
          ? { text: 'healthy · starved', tone: 'warn' }
          : { text: 'Auth+Cart OK ✓', tone: 'ok' },
      bottomPill: dbPoolSplit ? 'dedicated OLTP' : 'shared DB pool'
    },
    {
      id: 'sb-reports',
      kind: dbPoolSplit ? 'database' : 'server',
      label: dbPoolSplit ? 'Reports\n(4 conn)' : 'Admin\nReports',
      pos: POS.rightMid,
      tone: reportSpike ? 'amber' : 'teal',
      status: reportSpike ? (dbPoolSplit ? 'warning' : 'overloaded') : httpFlooded ? 'idle' : 'healthy',
      meter: dbPoolSplit
        ? {
            value: reportSpike ? 100 : 25,
            display: reportSpike ? '4/4 capped' : '1/4 conn'
          }
        : undefined,
      badge: reportSpike
        ? {
            text: dbPoolSplit ? 'capped at 4' : 'holds 18/20!',
            tone: dbPoolSplit ? 'warn' : 'danger'
          }
        : { text: dbPoolSplit ? 'read replica' : 'light SQL', tone: 'neutral' },
      bottomPill: dbPoolSplit ? 'isolated replica' : 'uses shared DB'
    },
    {
      id: 'sb-invoice',
      kind: 'server',
      label: 'Invoice\nPartner',
      pos: POS.rightBot,
      tone: partnerSlow ? 'rose' : 'blue',
      status: partnerSlow ? 'overloaded' : 'healthy',
      badge: partnerSlow
        ? { text: '6,000 ms hang!', tone: 'danger' }
        : { text: '120 ms OK', tone: 'ok' },
      bottomPill: partnerSlow
        ? httpFlooded
          ? 'floods 200T'
          : 'bounded to 20'
        : 'healthy API'
    }
  );

  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  if (isSharedHttp) {
    edges.push(
      { id: 'sb-u-t', from: 'sb-users', to: 'sb-tomcat' },
      { id: 'sb-t-oltp', from: 'sb-tomcat', to: 'sb-oltp', style: httpFlooded ? 'dashed' : 'solid' },
      { id: 'sb-t-rep', from: 'sb-tomcat', to: 'sb-reports', style: httpFlooded ? 'dashed' : 'solid' },
      { id: 'sb-t-inv', from: 'sb-tomcat', to: 'sb-invoice' }
    );
    if (!dbPoolSplit) {
      edges.push({ id: 'sb-rep-oltp', from: 'sb-reports', to: 'sb-oltp', style: reportSpike ? 'solid' : 'dashed' });
    }

    if (httpFlooded) {
      flows.push(
        { id: 'f-flood', edgeIds: ['sb-u-t', 'sb-t-inv'], kind: 'heavy', ratePerSec: 1.2 },
        { id: 'f-drop', edgeIds: ['sb-u-t'], kind: 'fail', ratePerSec: 1.1, failAtProgress: 0.85, phaseOffset: 0.35 }
      );
    } else if (dbStarved) {
      flows.push(
        { id: 'f-rep-hog', edgeIds: ['sb-u-t', 'sb-t-rep', 'sb-rep-oltp'], kind: 'heavy', ratePerSec: 1.1 },
        { id: 'f-oltp-fail', edgeIds: ['sb-t-oltp'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.82, phaseOffset: 0.4 },
        { id: 'f-inv-ok', edgeIds: ['sb-u-t', 'sb-t-inv'], kind: 'response', ratePerSec: 0.6, phaseOffset: 0.2 }
      );
    } else {
      flows.push(
        { id: 'f-oltp-ok', edgeIds: ['sb-u-t', 'sb-t-oltp'], kind: 'request', ratePerSec: 0.95 },
        { id: 'f-rep-ok', edgeIds: ['sb-u-t', 'sb-t-rep'], kind: reportSpike ? 'heavy' : 'response', ratePerSec: reportSpike ? 0.9 : 0.45, phaseOffset: 0.3 },
        { id: 'f-inv-ok', edgeIds: ['sb-u-t', 'sb-t-inv'], kind: 'response', ratePerSec: 0.65, phaseOffset: 0.6 }
      );
    }
  } else {
    edges.push(
      { id: 'sb-u-core', from: 'sb-users', to: 'sb-bh-core' },
      { id: 'sb-u-pdf', from: 'sb-users', to: 'sb-bh-pdf' },
      { id: 'sb-core-oltp', from: 'sb-bh-core', to: 'sb-oltp', style: dbStarved ? 'dashed' : 'solid' },
      { id: 'sb-core-rep', from: 'sb-bh-core', to: 'sb-reports' },
      { id: 'sb-pdf-inv', from: 'sb-bh-pdf', to: 'sb-invoice' }
    );
    if (!dbPoolSplit) {
      edges.push({ id: 'sb-rep-oltp', from: 'sb-reports', to: 'sb-oltp', style: reportSpike ? 'solid' : 'dashed' });
    }

    if (dbStarved) {
      flows.push(
        { id: 'f-rep-hog', edgeIds: ['sb-u-core', 'sb-core-rep', 'sb-rep-oltp'], kind: 'heavy', ratePerSec: 1.1 },
        { id: 'f-oltp-fail', edgeIds: ['sb-core-oltp'], kind: 'fail', ratePerSec: 0.95, failAtProgress: 0.82, phaseOffset: 0.35 }
      );
    } else {
      flows.push(
        { id: 'f-core-ok', edgeIds: ['sb-u-core', 'sb-core-oltp'], kind: 'response', ratePerSec: 1.05 },
        {
          id: 'f-rep-ok',
          edgeIds: ['sb-u-core', 'sb-core-rep'],
          kind: reportSpike ? 'heavy' : 'request',
          ratePerSec: reportSpike ? 0.95 : 0.45,
          phaseOffset: 0.3
        }
      );
    }

    if (partnerSlow) {
      flows.push(
        { id: 'f-pdf-slow', edgeIds: ['sb-pdf-inv'], kind: 'heavy', ratePerSec: 0.45, phaseOffset: 0.2 },
        { id: 'f-pdf-shed', edgeIds: ['sb-u-pdf'], kind: 'fail', ratePerSec: 1.0, failAtProgress: 0.86, phaseOffset: 0.55 }
      );
    } else {
      flows.push({ id: 'f-pdf-ok', edgeIds: ['sb-u-pdf', 'sb-pdf-inv'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.4 });
    }
  }

  const metrics: MetricCardSpec[] = [
    {
      id: 'auth-checkout',
      label: 'AUTH & CHECKOUT',
      value: httpFlooded
        ? 'STARVED · 503!'
        : dbStarved
          ? 'DB TIMEOUT · 503'
          : isThreadPool
            ? '100% Healthy · 16 ms'
            : '100% Healthy · 14 ms',
      tone: coreFailed ? 'bad' : 'good'
    },
    {
      id: 'invoice-pool',
      label: 'INVOICE POOL',
      value: httpFlooded
        ? '200/200 Flooded!'
        : isSharedHttp
          ? '40/200 Shared'
          : partnerSlow
            ? isThreadPool
              ? '20/20 + Q (429)'
              : '20/20 Shedding'
            : isThreadPool
              ? '4/20 ThreadPool'
              : '4/20 Semaphore',
      tone: httpFlooded ? 'bad' : isSharedHttp || partnerSlow ? 'warn' : 'good'
    },
    {
      id: 'hikari-oltp',
      label: 'HIKARICP OLTP',
      value: dbStarved
        ? '20/20 Starved!'
        : httpFlooded
          ? '0/20 Idle (Blocked)'
          : !dbPoolSplit
            ? '6/20 Shared'
            : '5/20 Healthy',
      tone: dbStarved ? 'bad' : httpFlooded || !dbPoolSplit ? 'warn' : 'good'
    },
    {
      id: 'blast-radius',
      label: 'BLAST RADIUS',
      value:
        httpFlooded && dbStarved
          ? 'Full JVM + DB Outage!'
          : httpFlooded
            ? 'Full JVM Outage!'
            : dbStarved
              ? 'OLTP DB Starved!'
              : partnerSlow || reportSpike
                ? 'Contained ✓'
                : isSharedHttp || !dbPoolSplit
                  ? 'Exposed (No Fault)'
                  : 'Contained ✓',
      tone: coreFailed ? 'bad' : !partnerSlow && !reportSpike && (isSharedHttp || !dbPoolSplit) ? 'warn' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

const SANDBOX_INITIAL_STATE: SandboxState = {
  bulkheadMode: 'semaphore-bh',
  dbPoolSplit: true,
  partnerSlow: true,
  reportSpike: false
};

const STEP9_BASE_PLACEHOLDER: LessonStepSpec = {
  step: 9,
  shortLabel: 'Sandbox',
  badge: 'PLAYGROUND',
  title: '',
  summary: [],
  metrics: [],
  nodes: [],
  edges: [],
  flows: []
};

const STEP9_INITIAL_SCENE = computeBulkheadSandbox(STEP9_BASE_PLACEHOLDER, SANDBOX_INITIAL_STATE);

export const BULKHEAD_DIAGRAM: LessonDiagramSpec = {
  slug: 'bulkhead',
  legend: ['request', 'heavy', 'response', 'event', 'fail'],
  sandbox: {
    hint: 'Switch bulkhead strategies, toggle HikariCP pool splitting, and inject a 6 s partner hang or SQL report spike to watch the blast radius.',
    initialState: SANDBOX_INITIAL_STATE,
    controls: [
      {
        id: 'bulkheadMode',
        kind: 'select',
        label: 'HTTP Bulkhead Mode',
        options: [
          { value: 'shared-pool', label: 'Shared Tomcat Pool (200T)' },
          { value: 'semaphore-bh', label: 'Semaphore Bulkhead (20 slots)' },
          { value: 'threadpool-bh', label: 'Thread-Pool Bulkhead (20T + Q)' }
        ],
        defaultValue: 'semaphore-bh'
      },
      {
        id: 'dbPoolSplit',
        kind: 'toggle',
        label: 'Split HikariCP Pools',
        defaultValue: true
      },
      {
        id: 'partnerSlow',
        kind: 'toggle',
        label: 'Invoice Partner Slow (6 s)',
        defaultValue: true
      },
      {
        id: 'reportSpike',
        kind: 'toggle',
        label: 'Admin SQL Report Spike',
        defaultValue: false
      }
    ],
    computeScene: computeBulkheadSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Shared pool
    {
      step: 1,
      shortLabel: 'Shared pool',
      badge: 'PROBLEM',
      title: 'One 200-thread Tomcat pool serves all 3 downstream calls',
      summary: [
        'A single Spring Boot service shares its default 200-thread Tomcat pool across Auth, Checkout, and Invoice PDF Partner.',
        'At 25% thread usage everything looks fast and healthy — hiding the fatal coupling between critical checkout flows and an external PDF vendor.'
      ],
      callout: {
        kind: 'insight',
        label: 'Hidden coupling',
        text: 'Sharing one thread pool works fine only while every downstream dependency stays fast — one slow neighbor can seize every worker.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'auth-checkout', label: 'AUTH & CHECKOUT', value: '100% · 14 ms', tone: 'good' },
        { id: 'invoice-pool', label: 'INVOICE POOL', value: 'Shared 200T', tone: 'warn' },
        { id: 'threads', label: 'TOMCAT THREADS', value: '25% (50/200)', tone: 'good' },
        { id: 'blast-radius', label: 'ISOLATION', value: 'None (Shared)', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.users,
          status: 'healthy',
          bottomPill: 'mixed traffic'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Spring\nTomcat',
          pos: POS.service,
          tone: 'blue',
          status: 'healthy',
          meter: { value: 25, display: '50/200 T' },
          bottomPill: '1 shared pool'
        },
        {
          id: 'auth',
          kind: 'server',
          label: 'Auth\nService',
          pos: POS.rightTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '12 ms OK', tone: 'ok' },
          bottomPill: 'critical'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nService',
          pos: POS.rightMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: '16 ms OK', tone: 'ok' },
          bottomPill: 'critical'
        },
        {
          id: 'invoice',
          kind: 'server',
          label: 'Invoice\nPartner',
          pos: POS.rightBot,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '120 ms OK', tone: 'ok' },
          bottomPill: '3rd-party PDF'
        }
      ],
      edges: [
        { id: 'u-svc', from: 'users', to: 'service' },
        { id: 'svc-auth', from: 'service', to: 'auth' },
        { id: 'svc-checkout', from: 'service', to: 'checkout' },
        { id: 'svc-invoice', from: 'service', to: 'invoice' }
      ],
      flows: [
        { id: 's1-auth', edgeIds: ['u-svc', 'svc-auth'], kind: 'request', ratePerSec: 0.9 },
        { id: 's1-chk', edgeIds: ['u-svc', 'svc-checkout'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.3 },
        { id: 's1-inv', edgeIds: ['u-svc', 'svc-invoice'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0.6 }
      ]
    },

    // STEP 2 — PROBLEM: Total flood
    {
      step: 2,
      shortLabel: 'Total flood',
      badge: 'PROBLEM',
      title: 'One slow PDF partner starves Auth and Checkout into 503',
      summary: [
        'Invoice PDF Partner begins hanging for 8 seconds. Incoming PDF requests rapidly swallow all 200 Tomcat threads waiting on socket I/O.',
        'Now Auth and Checkout die with HTTP 503 even though both Auth and Checkout databases are 100% healthy!'
      ],
      callout: {
        kind: 'warn',
        label: 'Cascading starvation',
        text: 'Without bulkheads, your highest-revenue checkout endpoint inherits the worst latency and availability of your flakiest external partner.'
      },
      changes: [
        { op: '~', text: 'Invoice Partner latency spikes: 120 ms → 8,000 ms' },
        { op: '-', text: 'All 200 Tomcat threads pinned waiting on PDF responses' },
        { op: '-', text: 'Auth & Checkout fail with 503 despite healthy DBs' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'auth-checkout', label: 'AUTH & CHECKOUT', value: 'STARVED · 503!', tone: 'bad' },
        { id: 'invoice-pool', label: 'INVOICE POOL', value: '200/200 Flooded!', tone: 'bad' },
        { id: 'threads', label: 'TOMCAT THREADS', value: '100% Blocked', tone: 'bad' },
        { id: 'blast-radius', label: 'BLAST RADIUS', value: 'Full JVM Outage!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.users,
          status: 'overloaded',
          badge: { text: '503 Outage!', tone: 'danger' },
          bottomPill: 'all endpoints down'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Spring\nTomcat',
          pos: POS.service,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 100, display: '200/200 T' },
          badge: { text: '0 free threads!', tone: 'danger' },
          bottomPill: 'queue backing up'
        },
        {
          id: 'auth',
          kind: 'server',
          label: 'Auth\nService',
          pos: POS.rightTop,
          tone: 'stone',
          status: 'idle',
          badge: { text: '100% healthy!', tone: 'ok' },
          bottomPill: 'starved at caller'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nService',
          pos: POS.rightMid,
          tone: 'stone',
          status: 'idle',
          badge: { text: '100% healthy!', tone: 'ok' },
          bottomPill: 'starved at caller'
        },
        {
          id: 'invoice',
          kind: 'server',
          label: 'Invoice\nPartner',
          pos: POS.rightBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '8,000 ms hang!', tone: 'danger' },
          bottomPill: 'pins 200 threads'
        }
      ],
      edges: [
        { id: 'u-svc', from: 'users', to: 'service' },
        { id: 'svc-auth', from: 'service', to: 'auth', style: 'dashed' },
        { id: 'svc-checkout', from: 'service', to: 'checkout', style: 'dashed' },
        { id: 'svc-invoice', from: 'service', to: 'invoice' }
      ],
      flows: [
        { id: 's2-flood', edgeIds: ['u-svc', 'svc-invoice'], kind: 'heavy', ratePerSec: 1.25 },
        { id: 's2-fail', edgeIds: ['u-svc'], kind: 'fail', ratePerSec: 1.1, failAtProgress: 0.85, phaseOffset: 0.35 }
      ]
    },

    // STEP 3 — SOLUTION: Thread bulkhead
    {
      step: 3,
      shortLabel: 'Thread bulkhead',
      badge: 'SOLUTION',
      title: 'Partition concurrency into watertight bulkhead compartments',
      summary: [
        'Like watertight compartments inside a ship hull, bulkheads partition concurrency per dependency so a leak in one hull stays contained.',
        'Capping Invoice PDF at maxConcurrent = 20 leaves 180 threads permanently dedicated to Auth and Checkout!'
      ],
      callout: {
        kind: 'insight',
        label: 'Watertight ship hull',
        text: 'A bulkhead cannot speed up the broken PDF vendor — it enforces a hard concurrency ceiling so the rest of the JVM never sinks.'
      },
      changes: [
        { op: '+', text: 'Invoice PDF Bulkhead capped at maxConcurrent = 20' },
        { op: '+', text: '180 threads isolated for Auth & Checkout traffic' },
        { op: '~', text: 'Blast radius shrinks from Full JVM → Invoice PDF only' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'auth-checkout', label: 'AUTH & CHECKOUT', value: '100% · 14 ms', tone: 'good' },
        { id: 'invoice-pool', label: 'INVOICE POOL', value: '20/20 Capped', tone: 'warn' },
        { id: 'threads', label: 'CORE BUDGET', value: '180 Free Threads', tone: 'good' },
        { id: 'blast-radius', label: 'BLAST RADIUS', value: 'Contained ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.users,
          status: 'healthy',
          badge: { text: 'Core 200 OK', tone: 'ok' },
          bottomPill: 'mixed traffic'
        },
        {
          id: 'bh-core',
          kind: 'server',
          label: 'Core\nBulkhead',
          pos: POS.bhCore,
          tone: 'green',
          status: 'healthy',
          meter: { value: 22, display: '40/180' },
          badge: { text: '180 reserved', tone: 'ok' },
          bottomPill: 'Auth & Checkout'
        },
        {
          id: 'bh-pdf',
          kind: 'queue',
          label: 'PDF\nBulkhead',
          pos: POS.bhPdf,
          tone: 'amber',
          status: 'warning',
          meter: { value: 100, display: '20/20' },
          badge: { text: 'max = 20 slots', tone: 'warn' },
          bottomPill: 'isolated hull'
        },
        {
          id: 'auth',
          kind: 'server',
          label: 'Auth\nService',
          pos: POS.rightTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '12 ms ✓', tone: 'ok' },
          bottomPill: '100% uptime'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nService',
          pos: POS.rightMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: '14 ms ✓', tone: 'ok' },
          bottomPill: '100% uptime'
        },
        {
          id: 'invoice',
          kind: 'server',
          label: 'Invoice\nPartner',
          pos: POS.rightBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '8,000 ms hang!', tone: 'danger' },
          bottomPill: 'max 20 in-flight'
        }
      ],
      edges: [
        { id: 'u-core', from: 'users', to: 'bh-core' },
        { id: 'u-pdf', from: 'users', to: 'bh-pdf' },
        { id: 'core-auth', from: 'bh-core', to: 'auth' },
        { id: 'core-chk', from: 'bh-core', to: 'checkout' },
        { id: 'pdf-inv', from: 'bh-pdf', to: 'invoice' }
      ],
      flows: [
        { id: 's3-auth', edgeIds: ['u-core', 'core-auth'], kind: 'request', ratePerSec: 0.9 },
        { id: 's3-chk', edgeIds: ['u-core', 'core-chk'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.3 },
        { id: 's3-pdf', edgeIds: ['u-pdf', 'pdf-inv'], kind: 'heavy', ratePerSec: 0.45, phaseOffset: 0.5 }
      ]
    },

    // STEP 4 — TECHNIQUE: Fast reject
    {
      step: 4,
      shortLabel: 'Fast reject',
      badge: 'TECHNIQUE',
      title: 'Reject the 21st PDF request in < 1 ms — zero queueing',
      summary: [
        'Once all 20 Invoice slots are occupied, the 21st request fails immediately with BulkheadFullException (HTTP 429) in under 1 ms instead of parking Tomcat threads.',
        'Auth and Checkout stay locked at 14 ms p95 and 100% availability while the PDF caller receives a fast fallback or retry-later message.'
      ],
      callout: {
        kind: 'tip',
        label: 'Set maxWaitDuration = 0',
        text: 'Never let callers block for seconds waiting for a bulkhead permit — waiting threads silently recreate the exact thread-pool starvation you fixed.'
      },
      changes: [
        { op: '+', text: 'maxWaitDuration = 0 ms → instant BulkheadFullException (429)' },
        { op: '~', text: '21st PDF latency: 8,000 ms wait → < 1 ms fast reject' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'auth-checkout', label: 'AUTH & CHECKOUT', value: '100% · 14 ms', tone: 'good' },
        { id: 'invoice-pool', label: 'INVOICE POOL', value: '20/20 Shedding', tone: 'warn' },
        { id: 'threads', label: '21ST PDF REQ', value: '429 in < 1 ms', tone: 'good' },
        { id: 'blast-radius', label: 'BLAST RADIUS', value: 'Contained ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: 'Users',
          pos: POS.users,
          status: 'healthy',
          badge: { text: 'PDF → 429 fast', tone: 'warn' },
          bottomPill: 'Core → 200 OK'
        },
        {
          id: 'bh-core',
          kind: 'server',
          label: 'Core\nBulkhead',
          pos: POS.bhCore,
          tone: 'green',
          status: 'healthy',
          meter: { value: 22, display: '40/180' },
          badge: { text: '14 ms p95 ✓', tone: 'ok' },
          bottomPill: 'zero queuing'
        },
        {
          id: 'bh-pdf',
          kind: 'queue',
          label: 'PDF\nBulkhead',
          pos: POS.bhPdf,
          tone: 'amber',
          status: 'warning',
          meter: { value: 100, display: '20/20 full' },
          badge: { text: '429 in <1 ms!', tone: 'danger' },
          bottomPill: 'maxWait = 0ms'
        },
        {
          id: 'auth',
          kind: 'server',
          label: 'Auth\nService',
          pos: POS.rightTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '12 ms ✓', tone: 'ok' },
          bottomPill: 'unaffected'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nService',
          pos: POS.rightMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: '14 ms ✓', tone: 'ok' },
          bottomPill: 'unaffected'
        },
        {
          id: 'invoice',
          kind: 'server',
          label: 'Invoice\nPartner',
          pos: POS.rightBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '8,000 ms hang!', tone: 'danger' },
          bottomPill: '20 slots capped'
        }
      ],
      edges: [
        { id: 'u-core', from: 'users', to: 'bh-core' },
        { id: 'u-pdf', from: 'users', to: 'bh-pdf' },
        { id: 'core-auth', from: 'bh-core', to: 'auth' },
        { id: 'core-chk', from: 'bh-core', to: 'checkout' },
        { id: 'pdf-inv', from: 'bh-pdf', to: 'invoice' }
      ],
      flows: [
        { id: 's4-auth', edgeIds: ['u-core', 'core-auth'], kind: 'request', ratePerSec: 0.9 },
        { id: 's4-chk', edgeIds: ['u-core', 'core-chk'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.25 },
        { id: 's4-pdf-slow', edgeIds: ['pdf-inv'], kind: 'heavy', ratePerSec: 0.4, phaseOffset: 0.1 },
        { id: 's4-pdf-reject', edgeIds: ['u-pdf'], kind: 'fail', ratePerSec: 1.15, failAtProgress: 0.86, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — TRADE-OFF: Semaphore vs Thread-Pool Bulkhead
    {
      step: 5,
      shortLabel: 'Semaphore vs TP',
      badge: 'TRADE-OFF',
      title: 'Semaphore vs Thread-Pool Bulkhead: overhead vs cancellation',
      summary: [
        'A Semaphore bulkhead runs on the caller thread with zero context-switch overhead — ideal for Virtual Threads or WebFlux, but it cannot interrupt stuck blocking I/O on its own.',
        'A Thread-Pool bulkhead hands work to a bounded pool + queue and pairs with TimeLimiter to cancel hung calls, paying thread-switch and memory overhead.'
      ],
      callout: {
        kind: 'insight',
        label: 'Java 21 rule of thumb',
        text: 'Default to Semaphore bulkheads on Virtual Threads or reactive HTTP clients (with strict socket timeouts); pick Thread-Pool bulkheads for legacy blocking SDKs that need isolated timeouts.'
      },
      changes: [
        { op: '~', text: 'Semaphore: 0 context switches, caller thread, no built-in interrupt' },
        { op: '~', text: 'Thread-Pool: bounded queue + TimeLimiter cancel, adds memory/switch cost' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'auth-checkout', label: 'SEMAPHORE', value: '0 ctx-switch', tone: 'good' },
        { id: 'invoice-pool', label: 'THREAD-POOL', value: 'TimeLimiter ✓', tone: 'good' },
        { id: 'threads', label: 'VIRTUAL THREADS', value: 'Use Semaphore', tone: 'good' },
        { id: 'blast-radius', label: 'TP GOTCHA', value: 'MDC / Memory', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'sem-caller',
          kind: 'client',
          label: 'Caller /\nVThread',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'same thread'
        },
        {
          id: 'sem-gate',
          kind: 'gateway',
          label: 'Semaphore\n20 slots',
          pos: POS.topMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '0 ctx-switch', tone: 'ok' },
          bottomPill: 'no queue · fast'
        },
        {
          id: 'sem-down',
          kind: 'server',
          label: 'Downstream',
          pos: POS.topRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'needs socket TO', tone: 'warn' },
          bottomPill: 'WebFlux / VT'
        },
        {
          id: 'tp-caller',
          kind: 'client',
          label: 'Caller\nThread',
          pos: POS.botLeft,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'hands off task'
        },
        {
          id: 'tp-pool',
          kind: 'queue',
          label: 'ThreadPool\n20T + Q',
          pos: POS.botMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'ctx-switch cost', tone: 'warn' },
          bottomPill: 'bounded queue'
        },
        {
          id: 'tp-down',
          kind: 'server',
          label: 'Downstream',
          pos: POS.botRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'TimeLimiter ✓', tone: 'ok' },
          bottomPill: 'cancels hung I/O'
        }
      ],
      edges: [
        { id: 'sem-1', from: 'sem-caller', to: 'sem-gate' },
        { id: 'sem-2', from: 'sem-gate', to: 'sem-down' },
        { id: 'tp-1', from: 'tp-caller', to: 'tp-pool' },
        { id: 'tp-2', from: 'tp-pool', to: 'tp-down' }
      ],
      flows: [
        { id: 's5-sem', edgeIds: ['sem-1', 'sem-2'], kind: 'response', ratePerSec: 1.05 },
        { id: 's5-tp', edgeIds: ['tp-1', 'tp-2'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.35 }
      ]
    },

    // STEP 6 — PROBLEM: DB pool leak
    {
      step: 6,
      shortLabel: 'DB pool leak',
      badge: 'PROBLEM',
      title: 'HTTP bulkheads fail if HikariCP is still one shared pool',
      summary: [
        'Even with isolated HTTP thread bulkheads, Checkout and Admin Export still borrow from a single shared 20-connection HikariCP pool.',
        'When a heavy Admin Export report grabs 18 connections for 30 seconds, Checkout stalls waiting for a free DB connection and crashes with 503!'
      ],
      callout: {
        kind: 'warn',
        label: 'Deeper bottleneck',
        text: 'Protecting only Tomcat threads while sharing one database pool merely moves the single point of starvation down to HikariCP.'
      },
      changes: [
        { op: '~', text: 'Admin Export SQL grabs 18 / 20 shared HikariCP connections' },
        { op: '-', text: 'Checkout hits SQLTransientConnectionException → 503' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'auth-checkout', label: 'CHECKOUT', value: 'DB TIMEOUT · 503', tone: 'bad' },
        { id: 'invoice-pool', label: 'ADMIN EXPORT', value: 'Holds 18/20', tone: 'bad' },
        { id: 'hikari-oltp', label: 'HIKARICP SHARED', value: '20/20 Exhausted!', tone: 'bad' },
        { id: 'blast-radius', label: 'BLAST RADIUS', value: 'OLTP DB Starved!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'checkout-app',
          kind: 'server',
          label: 'Checkout\nHTTP',
          pos: POS.topLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '503 DB Timeout', tone: 'danger' },
          bottomPill: '2/20 conns left'
        },
        {
          id: 'export-app',
          kind: 'server',
          label: 'Admin\nExport',
          pos: POS.botLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: '30 s report SQL', tone: 'warn' },
          bottomPill: 'holds 18/20!'
        },
        {
          id: 'hikari-shared',
          kind: 'queue',
          label: 'HikariCP\nShared',
          pos: POS.hikariMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 100, display: '20/20 conn' },
          badge: { text: 'pool exhausted!', tone: 'danger' },
          bottomPill: '1 shared pool'
        },
        {
          id: 'pg-primary',
          kind: 'database',
          label: 'Postgres\nPrimary',
          pos: POS.pgRight,
          tone: 'violet',
          status: 'warning',
          meter: { value: 92, display: '92% CPU' },
          bottomPill: 'table scans'
        }
      ],
      edges: [
        { id: 'chk-hk', from: 'checkout-app', to: 'hikari-shared', style: 'dashed' },
        { id: 'exp-hk', from: 'export-app', to: 'hikari-shared' },
        { id: 'hk-pg', from: 'hikari-shared', to: 'pg-primary' }
      ],
      flows: [
        { id: 's6-exp', edgeIds: ['exp-hk', 'hk-pg'], kind: 'heavy', ratePerSec: 1.15 },
        { id: 's6-chk-fail', edgeIds: ['chk-hk'], kind: 'fail', ratePerSec: 0.95, failAtProgress: 0.85, phaseOffset: 0.4 }
      ]
    },

    // STEP 7 — SOLUTION: Pool split
    {
      step: 7,
      shortLabel: 'Pool split',
      badge: 'SOLUTION',
      title: 'Split HikariCP-OLTP from HikariCP-Reports + Read Replica',
      summary: [
        'Dedicate HikariCP-OLTP (20 connections to Postgres Primary) to critical transactional writes, and isolate reporting into HikariCP-Reports (4 connections routed to a Read Replica).',
        'Now an Admin Export spike saturates only its 4 replica slots — Checkout stays at 14 ms p95 and Postgres Primary stays protected!'
      ],
      callout: {
        kind: 'tip',
        label: 'Right-size HikariCP',
        text: 'Keep pools compact (~2× DB CPU cores) with a short connectionTimeout (2–3 s) — oversized pools thrash Postgres locks and memory.'
      },
      changes: [
        { op: '+', text: 'HikariCP-OLTP (20 conns) dedicated to Postgres Primary' },
        { op: '+', text: 'HikariCP-Reports (4 conns) isolated on Read Replica' },
        { op: '~', text: 'Checkout recovers: 503 Timeout → 14 ms p95 ✓' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'auth-checkout', label: 'CHECKOUT', value: '100% · 14 ms', tone: 'good' },
        { id: 'hikari-oltp', label: 'HIKARICP OLTP', value: '5/20 Healthy', tone: 'good' },
        { id: 'invoice-pool', label: 'HIKARI REPORTS', value: '4/4 Capped', tone: 'warn' },
        { id: 'blast-radius', label: 'BLAST RADIUS', value: 'Replica Only ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'checkout-app',
          kind: 'server',
          label: 'Checkout\nHTTP',
          pos: POS.topLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: '14 ms p95 ✓', tone: 'ok' },
          bottomPill: 'OLTP writes'
        },
        {
          id: 'hikari-oltp',
          kind: 'queue',
          label: 'HikariCP\nOLTP',
          pos: POS.topMid,
          tone: 'green',
          status: 'healthy',
          meter: { value: 25, display: '5/20 conn' },
          badge: { text: '20 dedicated', tone: 'ok' },
          bottomPill: 'connTimeout 2s'
        },
        {
          id: 'pg-primary',
          kind: 'database',
          label: 'Postgres\nPrimary',
          pos: POS.topRight,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 30, display: '30% CPU' },
          bottomPill: 'protected ✓'
        },
        {
          id: 'export-app',
          kind: 'server',
          label: 'Admin\nExport',
          pos: POS.botLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'report spike', tone: 'warn' },
          bottomPill: 'heavy queries'
        },
        {
          id: 'hikari-reports',
          kind: 'queue',
          label: 'HikariCP\nReports',
          pos: POS.botMid,
          tone: 'amber',
          status: 'warning',
          meter: { value: 100, display: '4/4 conn' },
          badge: { text: 'capped at 4', tone: 'warn' },
          bottomPill: 'isolated pool'
        },
        {
          id: 'pg-replica',
          kind: 'database',
          label: 'Read\nReplica',
          pos: POS.botRight,
          tone: 'teal',
          status: 'warning',
          meter: { value: 84, display: '84% CPU' },
          bottomPill: 'async replica'
        }
      ],
      edges: [
        { id: 'chk-oltp', from: 'checkout-app', to: 'hikari-oltp' },
        { id: 'oltp-pg', from: 'hikari-oltp', to: 'pg-primary' },
        { id: 'exp-rep', from: 'export-app', to: 'hikari-reports' },
        { id: 'rep-pg', from: 'hikari-reports', to: 'pg-replica' },
        { id: 'pg-repl', from: 'pg-primary', to: 'pg-replica', style: 'dashed' }
      ],
      flows: [
        { id: 's7-oltp', edgeIds: ['chk-oltp', 'oltp-pg'], kind: 'response', ratePerSec: 1.0 },
        { id: 's7-rep', edgeIds: ['exp-rep', 'rep-pg'], kind: 'heavy', ratePerSec: 0.75, phaseOffset: 0.3 },
        { id: 's7-wal', edgeIds: ['pg-repl'], kind: 'event', ratePerSec: 0.55, phaseOffset: 0.6 }
      ]
    },

    // STEP 8 — TECHNIQUE: Cell / Tenant isolation
    {
      step: 8,
      shortLabel: 'Cell / Tenant',
      badge: 'TECHNIQUE',
      title: 'Macro bulkheads: Cell-based and multi-tenant isolation',
      summary: [
        'Bulkheads scale beyond threads and pools into full infrastructure cells — separating Tier-1 Enterprise and Free/bursty tenants into distinct Kubernetes deployments, Kafka consumer groups, and databases.',
        'When a noisy-neighbor customer triggers a 50× surge or poison-pill storm in Cell B, Cell A keeps humming at 99.99% availability!'
      ],
      callout: {
        kind: 'insight',
        label: 'Blast radius = 1 / N cells',
        text: 'Cell-based architecture (used by AWS and Stripe) bounds not only noisy neighbors, but also bad config pushes and regional brownouts.'
      },
      changes: [
        { op: '+', text: 'Tenant Router splits traffic across isolated Cells A & B' },
        { op: '+', text: 'Separate K8s deployments, Kafka consumer groups, and DBs' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'auth-checkout', label: 'CELL A (TIER-1)', value: '99.99% · 11 ms', tone: 'good' },
        { id: 'invoice-pool', label: 'CELL B (FREE)', value: 'Noisy Surge', tone: 'warn' },
        { id: 'hikari-oltp', label: 'SHARED STATE', value: 'Zero (Isolated)', tone: 'good' },
        { id: 'blast-radius', label: 'BLAST RADIUS', value: '1 Cell Only ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'router',
          kind: 'gateway',
          label: 'Tenant\nRouter',
          pos: POS.routerLeft,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'cell routing', tone: 'ok' },
          bottomPill: 'by tenant tier'
        },
        {
          id: 'cell-a',
          kind: 'server',
          label: 'Cell A\nTier-1',
          pos: POS.topMid,
          tone: 'green',
          status: 'healthy',
          meter: { value: 32, display: '32% load' },
          badge: { text: '99.99% SLA ✓', tone: 'ok' },
          bottomPill: 'dedicated K8s'
        },
        {
          id: 'cell-b',
          kind: 'server',
          label: 'Cell B\nFree',
          pos: POS.botMid,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 98, display: '98% load' },
          badge: { text: 'noisy tenant!', tone: 'danger' },
          bottomPill: 'contained here'
        },
        {
          id: 'store-a',
          kind: 'database',
          label: 'Kafka +\nDB A',
          pos: POS.topRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '11 ms p95 ✓', tone: 'ok' },
          bottomPill: 'group-tier1'
        },
        {
          id: 'store-b',
          kind: 'database',
          label: 'Kafka +\nDB B',
          pos: POS.botRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'consumer lag', tone: 'warn' },
          bottomPill: 'group-free'
        }
      ],
      edges: [
        { id: 'r-ca', from: 'router', to: 'cell-a' },
        { id: 'r-cb', from: 'router', to: 'cell-b' },
        { id: 'ca-sa', from: 'cell-a', to: 'store-a' },
        { id: 'cb-sb', from: 'cell-b', to: 'store-b' }
      ],
      flows: [
        { id: 's8-a', edgeIds: ['r-ca', 'ca-sa'], kind: 'response', ratePerSec: 0.95 },
        { id: 's8-b', edgeIds: ['r-cb', 'cb-sb'], kind: 'heavy', ratePerSec: 1.25, phaseOffset: 0.25 }
      ]
    },

    // STEP 9 — PLAYGROUND: Interactive Blast-Radius & Bulkhead Simulator
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: break pools and contain the blast radius live',
      summary: [
        'Switch between a shared Tomcat pool, Semaphore bulkhead, and Thread-Pool bulkhead while the Invoice Partner hangs at 6 seconds.',
        'Then fire an Admin SQL Report Spike with and without HikariCP pool splitting to verify isolation all the way to Postgres!'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Isolate slow dependencies with bounded concurrency · set maxWaitDuration near 0 · split OLTP vs reporting HikariCP pools · separate noisy tenants into cells.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: STEP9_INITIAL_SCENE.metrics,
      nodes: STEP9_INITIAL_SCENE.nodes,
      edges: STEP9_INITIAL_SCENE.edges,
      flows: STEP9_INITIAL_SCENE.flows
    }
  ]
};
