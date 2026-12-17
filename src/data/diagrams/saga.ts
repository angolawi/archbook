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
  client: { gx: -3.5, gy: 3.1 }, // (-290, -9)
  coord: { gx: -1.2, gy: 1.3 }, // (-110, +2)
  payments: { gx: -1.8, gy: -3.5 }, // (+75, -122)
  dbPay: { gx: -0.1, gy: -5.2 }, // (+224, -122)
  inventory: { gx: 1.5, gy: -1.5 }, // (+132, 0)
  dbInv: { gx: 3.2, gy: -3.2 }, // (+282, 0)
  shipping: { gx: 4.8, gy: 0.5 }, // (+189, +122)
  dbShip: { gx: 6.5, gy: -1.2 }, // (+339, +122)
  callout: { gx: -3.9, gy: -1.6 } // (-101, -126)
};

const CLIENT_NODE: DiagramNodeSpec = {
  id: 'client',
  kind: 'client',
  label: 'Checkout',
  pos: POS.client,
  status: 'healthy',
  bottomPill: 'Order #81'
};

function serviceAndDbNodes(opts: {
  pay?: Partial<DiagramNodeSpec>;
  dbPay?: Partial<DiagramNodeSpec>;
  inv?: Partial<DiagramNodeSpec>;
  dbInv?: Partial<DiagramNodeSpec>;
  ship?: Partial<DiagramNodeSpec>;
  dbShip?: Partial<DiagramNodeSpec>;
} = {}): DiagramNodeSpec[] {
  return [
    {
      id: 'payments',
      kind: 'server',
      label: 'Payments',
      pos: POS.payments,
      tone: 'blue',
      status: 'healthy',
      ...opts.pay
    },
    {
      id: 'db-pay',
      kind: 'database',
      label: 'Pay DB',
      pos: POS.dbPay,
      tone: 'violet',
      status: 'healthy',
      ...opts.dbPay
    },
    {
      id: 'inventory',
      kind: 'server',
      label: 'Inventory',
      pos: POS.inventory,
      tone: 'amber',
      status: 'healthy',
      ...opts.inv
    },
    {
      id: 'db-inv',
      kind: 'database',
      label: 'Stock DB',
      pos: POS.dbInv,
      tone: 'violet',
      status: 'healthy',
      ...opts.dbInv
    },
    {
      id: 'shipping',
      kind: 'server',
      label: 'Shipping',
      pos: POS.shipping,
      tone: 'green',
      status: 'healthy',
      ...opts.ship
    },
    {
      id: 'db-ship',
      kind: 'database',
      label: 'Ship DB',
      pos: POS.dbShip,
      tone: 'violet',
      status: 'healthy',
      ...opts.dbShip
    }
  ];
}

const DB_EDGES: DiagramEdgeSpec[] = [
  { id: 'pay-db', from: 'payments', to: 'db-pay', bidirectional: true },
  { id: 'inv-db', from: 'inventory', to: 'db-inv', bidirectional: true },
  { id: 'ship-db', from: 'shipping', to: 'db-ship', bidirectional: true }
];

function computeSagaSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mode = String(state.mode ?? 'orchestration');
  const failure = String(state.failure ?? 'shipping-fail');
  const idempotent = Boolean(state.idempotency ?? true);

  const isOrch = mode === 'orchestration';
  const coordNode: DiagramNodeSpec = isOrch
    ? {
        id: 'coord',
        kind: 'orchestrator',
        label: 'Zeebe\nSaga',
        pos: POS.coord,
        tone: 'teal',
        status: failure === 'refund-retry' ? 'warning' : 'healthy',
        bottomPill:
          failure === 'none'
            ? '3/3 steps done'
            : failure === 'timeout-unknown'
              ? idempotent
                ? 'query key 81-ship'
                : 'blind undo risk!'
              : 'compensating'
      }
    : {
        id: 'coord',
        kind: 'queue',
        label: 'Kafka\nEvents',
        pos: POS.coord,
        tone: 'stone',
        status: 'healthy',
        bottomPill: failure === 'none' ? 'event topics' : 'undo events'
      };

  const payOverrides: Partial<DiagramNodeSpec> = {};
  const invOverrides: Partial<DiagramNodeSpec> = {};
  const shipOverrides: Partial<DiagramNodeSpec> = {};

  if (failure === 'none') {
    payOverrides.badge = { text: 'charged $120', tone: 'ok' };
    invOverrides.badge = { text: 'reserved', tone: 'ok' };
    shipOverrides.badge = { text: 'label created', tone: 'ok' };
  } else if (failure === 'inventory-fail') {
    payOverrides.badge = { text: 'refunded $120', tone: 'warn' };
    payOverrides.status = 'draining';
    invOverrides.status = 'down';
    invOverrides.badge = { text: 'out of stock', tone: 'danger' };
    shipOverrides.status = 'idle';
    shipOverrides.badge = { text: 'never called', tone: 'neutral' };
  } else if (failure === 'shipping-fail') {
    payOverrides.badge = { text: 'refunded $120', tone: 'warn' };
    payOverrides.status = 'draining';
    invOverrides.badge = { text: 'stock released', tone: 'warn' };
    invOverrides.status = 'draining';
    shipOverrides.status = 'down';
    shipOverrides.badge = { text: 'carrier rejected', tone: 'danger' };
  } else if (failure === 'refund-retry') {
    payOverrides.status = 'warning';
    payOverrides.badge = {
      text: idempotent ? 'retrying refund safely' : 'duplicate refund risk!',
      tone: idempotent ? 'warn' : 'danger'
    };
    invOverrides.status = 'draining';
    invOverrides.badge = { text: 'stock released', tone: 'warn' };
    shipOverrides.status = 'down';
    shipOverrides.badge = { text: 'carrier rejected', tone: 'danger' };
  } else if (failure === 'timeout-unknown') {
    payOverrides.badge = { text: 'charged $120', tone: 'ok' };
    invOverrides.badge = { text: 'reserved', tone: 'ok' };
    shipOverrides.status = 'warning';
    shipOverrides.badge = {
      text: idempotent ? 'key 81-ship → ok' : 'timed out (double ship!)',
      tone: idempotent ? 'ok' : 'danger'
    };
  }

  const nodes: DiagramNodeSpec[] = [
    CLIENT_NODE,
    coordNode,
    ...serviceAndDbNodes({ pay: payOverrides, inv: invOverrides, ship: shipOverrides })
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'c-coord', from: 'client', to: 'coord' },
    { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }] },
    { id: 'coord-inv', from: 'coord', to: 'inventory' },
    {
      id: 'coord-ship',
      from: 'coord',
      to: 'shipping',
      via: [{ gx: 1.6, gy: 1.2 }],
      style: failure === 'inventory-fail' ? 'dashed' : 'solid'
    },
    ...DB_EDGES
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'sb-s0', edgeIds: ['c-coord'], kind: 'request', ratePerSec: 0.7 }
  ];

  if (failure === 'none') {
    flows.push(
      { id: 'sb-p1', edgeIds: ['coord-pay', 'pay-db'], kind: isOrch ? 'request' : 'event', ratePerSec: 0.75, phaseOffset: 0 },
      { id: 'sb-p2', edgeIds: ['coord-inv', 'inv-db'], kind: isOrch ? 'request' : 'event', ratePerSec: 0.75, phaseOffset: 0.33 },
      { id: 'sb-p3', edgeIds: ['coord-ship', 'ship-db'], kind: isOrch ? 'request' : 'event', ratePerSec: 0.75, phaseOffset: 0.66 }
    );
  } else if (failure === 'inventory-fail') {
    flows.push(
      { id: 'sb-if', edgeIds: ['coord-inv'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.9 },
      { id: 'sb-ic', edgeIds: ['coord-pay', 'pay-db'], kind: 'compensate', ratePerSec: 0.85, phaseOffset: 0.4 }
    );
  } else if (failure === 'shipping-fail') {
    flows.push(
      { id: 'sb-sf', edgeIds: ['coord-ship'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.9 },
      { id: 'sb-sc1', edgeIds: ['coord-inv', 'inv-db'], kind: 'compensate', ratePerSec: 0.85, phaseOffset: 0.3 },
      { id: 'sb-sc2', edgeIds: ['coord-pay', 'pay-db'], kind: 'compensate', ratePerSec: 0.85, phaseOffset: 0.65 }
    );
  } else if (failure === 'refund-retry') {
    flows.push(
      { id: 'sb-rf1', edgeIds: ['coord-ship'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.9 },
      { id: 'sb-rc1', edgeIds: ['coord-inv', 'inv-db'], kind: 'compensate', ratePerSec: 0.7, phaseOffset: 0.25 },
      { id: 'sb-rc2', edgeIds: ['coord-pay'], kind: idempotent ? 'compensate' : 'fail', ratePerSec: 1.0, phaseOffset: 0.5, failAtProgress: idempotent ? undefined : 0.88 }
    );
  } else if (failure === 'timeout-unknown') {
    flows.push(
      { id: 'sb-t1', edgeIds: ['coord-ship'], kind: idempotent ? 'health' : 'fail', ratePerSec: 0.85, failAtProgress: idempotent ? undefined : 0.75 },
      { id: 'sb-t2', edgeIds: ['coord-pay', 'pay-db'], kind: idempotent ? 'response' : 'compensate', ratePerSec: 0.55, phaseOffset: 0.4 }
    );
  }

  const outcome =
    failure === 'none'
      ? 'committed'
      : failure === 'timeout-unknown'
        ? idempotent
          ? 'reconciled'
          : 'corrupted!'
        : failure === 'refund-retry'
          ? idempotent
            ? 'retrying undo'
            : 'double refund!'
          : 'compensated';

  const outcomeTone: MetricCardSpec['tone'] =
    outcome === 'committed' || outcome === 'reconciled'
      ? 'good'
      : outcome.includes('!')
        ? 'bad'
        : 'warn';

  const metrics: MetricCardSpec[] = [
    { id: 'atomic', label: 'OUTCOME', value: outcome, tone: outcomeTone },
    { id: 'locks', label: 'DB LOCKS HELD', value: 'none', tone: 'good' },
    {
      id: 'coord-mode',
      label: 'COORDINATION',
      value: isOrch ? 'Zeebe orch.' : 'Kafka events',
      tone: 'neutral'
    },
    {
      id: 'idem',
      label: 'IDEMPOTENCY',
      value: idempotent ? 'enforced' : 'off',
      tone: idempotent ? 'good' : 'bad'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const SAGA_DIAGRAM: LessonDiagramSpec = {
  slug: 'saga',
  legend: ['request', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch between Zeebe Orchestration and Kafka Choreography, inject failures, and toggle idempotency keys.',
    initialState: {
      mode: 'orchestration',
      failure: 'shipping-fail',
      idempotency: true
    },
    controls: [
      {
        id: 'mode',
        kind: 'select',
        label: 'Coordination',
        defaultValue: 'orchestration',
        options: [
          { value: 'orchestration', label: 'Orchestration (Camunda/Zeebe)' },
          { value: 'choreography', label: 'Choreography (Kafka Events)' }
        ]
      },
      {
        id: 'failure',
        kind: 'select',
        label: 'Scenario',
        defaultValue: 'shipping-fail',
        options: [
          { value: 'none', label: 'Happy Path (All Succeed)' },
          { value: 'inventory-fail', label: 'Inventory Out of Stock' },
          { value: 'shipping-fail', label: 'Shipping Rejected' },
          { value: 'refund-retry', label: 'Refund Gateway Flaky' },
          { value: 'timeout-unknown', label: 'Shipping Timeout (Unknown)' }
        ]
      },
      {
        id: 'idempotency',
        kind: 'toggle',
        label: 'Idempotency Keys',
        defaultValue: true
      }
    ],
    computeScene: computeSagaSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Half an order
    {
      step: 1,
      shortLabel: 'Half order',
      badge: 'PROBLEM',
      title: 'One checkout, three separate databases',
      summary: [
        'A customer places Order #81: Payments charges $120 and commits, Inventory reserves stock and commits, then Shipping rejects the address.',
        'Because each microservice owns its own database, there is no single SQL ROLLBACK — the customer was charged for an order that never ships.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Local ACID transactions stop at the boundary of a single database instance.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'broken', tone: 'bad' },
        { id: 'locks', label: 'LOCKS HELD', value: 'none', tone: 'neutral' },
        { id: 'coord-mode', label: 'COORDINATION', value: 'none', tone: 'neutral' }
      ],
      nodes: [
        CLIENT_NODE,
        ...serviceAndDbNodes({
          pay: { badge: { text: 'charged $120', tone: 'ok' } },
          inv: { badge: { text: 'reserved', tone: 'ok' } },
          ship: { status: 'down', badge: { text: 'rejected!', tone: 'danger' } }
        })
      ],
      edges: [
        { id: 'c-pay', from: 'client', to: 'payments', via: [{ gx: -1.4, gy: 0.4 }] },
        { id: 'c-inv', from: 'client', to: 'inventory' },
        { id: 'c-ship', from: 'client', to: 'shipping', via: [{ gx: 1.0, gy: 2.0 }], style: 'severed' },
        ...DB_EDGES
      ],
      flows: [
        { id: 's1-p', edgeIds: ['c-pay', 'pay-db'], kind: 'request', ratePerSec: 0.7 },
        { id: 's1-i', edgeIds: ['c-inv', 'inv-db'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.35 },
        { id: 's1-s', edgeIds: ['c-ship'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.9, phaseOffset: 0.65 }
      ]
    },

    // STEP 2 — TECHNIQUE: Two-Phase Commit
    {
      step: 2,
      shortLabel: '2PC',
      badge: 'TECHNIQUE',
      title: 'Two-phase commit locks every database first',
      summary: [
        'Two-Phase Commit (2PC / XA) adds a coordinator that first sends PREPARE to all three services; each acquires row locks and promises it can commit.',
        'Only after every participant votes YES does the coordinator broadcast COMMIT across all three databases.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: '2PC gives strong all-or-nothing atomicity, but turns three independent services into one synchronously coupled unit.'
      },
      changes: [
        { op: '+', text: '2PC coordinator (prepare → commit)' },
        { op: '~', text: 'Row locks held across network RTTs' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'strict', tone: 'good' },
        { id: 'locks', label: 'LOCKS HELD', value: 'during commit', tone: 'warn' },
        { id: 'coord-mode', label: 'COORDINATION', value: '2PC / XA', tone: 'neutral' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'gateway',
          label: '2PC\nCoord',
          pos: POS.coord,
          tone: 'stone',
          status: 'healthy',
          bottomPill: 'phase 1: prepare'
        },
        ...serviceAndDbNodes({
          pay: { badge: { text: 'prepared (locked)', tone: 'warn' } },
          inv: { badge: { text: 'prepared (locked)', tone: 'warn' } },
          ship: { badge: { text: 'prepared (locked)', tone: 'warn' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }] },
        { id: 'coord-inv', from: 'coord', to: 'inventory' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }] },
        ...DB_EDGES
      ],
      flows: [
        { id: 's2-1', edgeIds: ['coord-pay', 'pay-db'], kind: 'request', ratePerSec: 0.7 },
        { id: 's2-2', edgeIds: ['coord-inv', 'inv-db'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.33 },
        { id: 's2-3', edgeIds: ['coord-ship', 'ship-db'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.66 }
      ]
    },

    // STEP 3 — PROBLEM: 2PC Blocking
    {
      step: 3,
      shortLabel: 'Blocked',
      badge: 'PROBLEM',
      title: 'When the 2PC coordinator crashes, everyone blocks',
      summary: [
        'If the coordinator crashes right after participants vote YES, Payments, Inventory, and Shipping cannot safely commit or abort alone.',
        'All three databases stay frozen holding row locks until the coordinator recovers — stalling unrelated checkouts too.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why microservices avoid 2PC',
        text: '2PC is a blocking protocol, and external SaaS APIs (Stripe, carriers, Pix) cannot participate in XA locks anyway.'
      },
      changes: [
        { op: '-', text: '2PC coordinator crashed mid-protocol' },
        { op: '~', text: 'All 3 databases stuck holding locks' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'blocked', tone: 'bad' },
        { id: 'locks', label: 'LOCKS HELD', value: '3 DBs frozen', tone: 'bad' },
        { id: 'coord-mode', label: 'COORDINATION', value: '2PC (down)', tone: 'bad' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'gateway',
          label: '2PC\nCoord',
          pos: POS.coord,
          tone: 'stone',
          status: 'down',
          badge: { text: 'crashed!', tone: 'danger' }
        },
        ...serviceAndDbNodes({
          pay: { status: 'warning', badge: { text: 'locked · waiting', tone: 'danger' } },
          inv: { status: 'warning', badge: { text: 'locked · waiting', tone: 'danger' } },
          ship: { status: 'warning', badge: { text: 'locked · waiting', tone: 'danger' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord', style: 'severed' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }], style: 'severed' },
        { id: 'coord-inv', from: 'coord', to: 'inventory', style: 'severed' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }], style: 'severed' },
        ...DB_EDGES
      ],
      flows: [
        { id: 's3-f', edgeIds: ['c-coord'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88 }
      ]
    },

    // STEP 4 — SOLUTION: Saga + Compensations
    {
      step: 4,
      shortLabel: 'Saga undo',
      badge: 'SOLUTION',
      title: 'Saga: commit locally, compensate on failure',
      summary: [
        'A saga breaks one distributed transaction into a sequence of local commits, holding zero cross-service locks.',
        'When Shipping fails, the saga triggers semantic undo actions in reverse order: Inventory runs ReleaseStock, then Payments runs RefundPayment.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'A compensating action is a new forward business transaction (like issuing a refund), not a database rollback.'
      },
      changes: [
        { op: '+', text: 'Compensating actions (ReleaseStock → Refund)' },
        { op: '~', text: 'Cross-service DB locks: 3 frozen → none' }
      ],
      completedObjectives: [0, 2],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'eventually', tone: 'good' },
        { id: 'locks', label: 'LOCKS HELD', value: 'none', tone: 'good' },
        { id: 'coord-mode', label: 'COORDINATION', value: 'saga', tone: 'good' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Saga\nFlow',
          pos: POS.coord,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'running undo'
        },
        ...serviceAndDbNodes({
          pay: { status: 'draining', badge: { text: '2. refund $120', tone: 'warn' } },
          inv: { status: 'draining', badge: { text: '1. release stock', tone: 'warn' } },
          ship: { status: 'down', badge: { text: 'failed', tone: 'danger' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }] },
        { id: 'coord-inv', from: 'coord', to: 'inventory' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }], style: 'severed' },
        ...DB_EDGES
      ],
      flows: [
        { id: 's4-f', edgeIds: ['coord-ship'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.88 },
        { id: 's4-c1', edgeIds: ['coord-inv', 'inv-db'], kind: 'compensate', ratePerSec: 0.85, phaseOffset: 0.25 },
        { id: 's4-c2', edgeIds: ['coord-pay', 'pay-db'], kind: 'compensate', ratePerSec: 0.85, phaseOffset: 0.65 }
      ]
    },

    // STEP 5 — TECHNIQUE: Orchestration (Camunda / Zeebe)
    {
      step: 5,
      shortLabel: 'Zeebe orch.',
      badge: 'TECHNIQUE',
      title: 'Orchestration: Zeebe drives the state machine',
      summary: [
        'In an orchestrated saga, a workflow engine like Camunda / Zeebe owns the BPMN process definition and calls each Spring Boot worker in sequence.',
        'The entire happy path, retries, timeouts, and compensation handlers live in one visible, versioned workflow.'
      ],
      callout: {
        kind: 'tip',
        label: 'When orchestration shines',
        text: 'Ideal for 4+ step workflows (checkout, Pix settlement, loan underwriting) where visibility, SLAs, and auditing matter.'
      },
      changes: [
        { op: '+', text: 'Camunda / Zeebe durable orchestrator' },
        { op: '~', text: 'Explicit command flow: charge → reserve → ship' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'eventually', tone: 'good' },
        { id: 'locks', label: 'LOCKS HELD', value: 'none', tone: 'good' },
        { id: 'coord-mode', label: 'COORDINATION', value: 'Zeebe orch.', tone: 'good' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Zeebe\nEngine',
          pos: POS.coord,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'BPMN state machine'
        },
        ...serviceAndDbNodes({
          pay: { badge: { text: '1. charge-job', tone: 'ok' } },
          inv: { badge: { text: '2. reserve-job', tone: 'ok' } },
          ship: { badge: { text: '3. ship-job', tone: 'ok' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }], label: 'cmd 1' },
        { id: 'coord-inv', from: 'coord', to: 'inventory', label: 'cmd 2' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }], label: 'cmd 3' },
        ...DB_EDGES
      ],
      flows: [
        { id: 's5-0', edgeIds: ['c-coord'], kind: 'request', ratePerSec: 0.7 },
        { id: 's5-1', edgeIds: ['coord-pay', 'pay-db'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0 },
        { id: 's5-2', edgeIds: ['coord-inv', 'inv-db'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.33 },
        { id: 's5-3', edgeIds: ['coord-ship', 'ship-db'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.66 }
      ]
    },

    // STEP 6 — TECHNIQUE: Choreography (Kafka Events)
    {
      step: 6,
      shortLabel: 'Kafka choreo',
      badge: 'TECHNIQUE',
      title: 'Choreography: services react to Kafka events',
      summary: [
        'In a choreographed saga there is no central engine: Payments publishes PaymentCharged to Kafka, Inventory reacts and emits StockReserved, and Shipping consumes it.',
        'Services stay loosely coupled, but as steps multiply, tracing why an order stalled requires piecing together scattered event consumers.'
      ],
      callout: {
        kind: 'insight',
        label: 'Trade-off',
        text: 'Choreography fits simple 2–3 step flows cleanly; past 4 steps or complex branching, orchestration prevents cyclic spaghetti.'
      },
      changes: [
        { op: '-', text: 'Central orchestrator' },
        { op: '+', text: 'Kafka event bus (domain events)' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'eventually', tone: 'good' },
        { id: 'locks', label: 'LOCKS HELD', value: 'none', tone: 'good' },
        { id: 'coord-mode', label: 'COORDINATION', value: 'Kafka events', tone: 'good' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'queue',
          label: 'Kafka\nEvent Bus',
          pos: POS.coord,
          tone: 'stone',
          status: 'healthy',
          bottomPill: 'pub / sub topics'
        },
        ...serviceAndDbNodes({
          pay: { badge: { text: '→ PaymentCharged', tone: 'neutral' } },
          inv: { badge: { text: '→ StockReserved', tone: 'neutral' } },
          ship: { badge: { text: '→ OrderShipped', tone: 'neutral' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }], bidirectional: true },
        { id: 'coord-inv', from: 'coord', to: 'inventory', bidirectional: true },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }], bidirectional: true },
        ...DB_EDGES
      ],
      flows: [
        { id: 's6-0', edgeIds: ['c-coord'], kind: 'event', ratePerSec: 0.7 },
        { id: 's6-1', edgeIds: ['coord-pay', 'pay-db'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0 },
        { id: 's6-2', edgeIds: ['coord-inv', 'inv-db'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 's6-3', edgeIds: ['coord-ship', 'ship-db'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    },

    // STEP 7 — TRADE-OFF: No Isolation / Semantic Locks
    {
      step: 7,
      shortLabel: 'No isolation',
      badge: 'TRADE-OFF',
      title: 'The catch: sagas drop Isolation (ACD, not ACID)',
      summary: [
        'Because Payments commits before Shipping finishes, another request can see the order in an in-between state before a refund happens.',
        'Protect invariants with semantic locks: mark rows PENDING_CONFIRMATION during the saga and reject conflicting mutations until CONFIRMED or CANCELLED.'
      ],
      callout: {
        kind: 'tip',
        label: 'Design pattern',
        text: 'Place the riskiest or non-reversible step as the Pivot Transaction — everything after it is retried forward, never rolled back.'
      },
      changes: [
        { op: '+', text: 'Semantic lock: status = PENDING' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'eventually', tone: 'good' },
        { id: 'locks', label: 'ISOLATION', value: 'semantic lock', tone: 'warn' },
        { id: 'coord-mode', label: 'COORDINATION', value: 'Zeebe orch.', tone: 'neutral' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Zeebe\nEngine',
          pos: POS.coord,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'in-flight state'
        },
        ...serviceAndDbNodes({
          pay: { badge: { text: 'status: PENDING', tone: 'warn' } },
          inv: { badge: { text: 'hold: PENDING', tone: 'warn' } },
          ship: { status: 'idle', badge: { text: 'waiting…', tone: 'neutral' } }
        }),
        {
          id: 'iso-card',
          kind: 'callout-card',
          label: 'Saga Countermeasures',
          pos: POS.callout,
          cardLines: [
            { text: 'Semantic lock: PENDING flag', highlight: true },
            { text: 'Pivot step: point of no return' },
            { text: 'Commutative updates where safe' }
          ]
        }
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }] },
        { id: 'coord-inv', from: 'coord', to: 'inventory' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }], style: 'dashed' },
        ...DB_EDGES
      ],
      flows: [
        { id: 's7-1', edgeIds: ['coord-pay'], kind: 'request', ratePerSec: 0.55 },
        { id: 's7-2', edgeIds: ['coord-inv'], kind: 'request', ratePerSec: 0.55, phaseOffset: 0.5 }
      ]
    },

    // STEP 8 — INSIGHT: Durable Crash & Resume
    {
      step: 8,
      shortLabel: 'Crash resume',
      badge: 'INSIGHT',
      title: 'Case: orchestrator restarts mid-saga',
      summary: [
        'Every completed step is persisted to Zeebe’s Raft-replicated state log before dispatching the next command.',
        'If a node crashes after Inventory finishes, the replacement broker reads the durable log and resumes straight at Step 3 (Shipping).'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Never hold saga state only in JVM heap memory — durable event logs make orchestrator restarts boring.'
      },
      changes: [
        { op: '+', text: 'Durable saga log (steps 1 & 2 persisted)' },
        { op: '~', text: 'Resumes cleanly at step 3 (Shipping)' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'atomic', label: 'ALL-OR-NOTHING', value: 'eventually', tone: 'good' },
        { id: 'locks', label: 'SAGA LOG', value: 'durable', tone: 'good' },
        { id: 'coord-mode', label: 'COORDINATION', value: 'resumed @ #3', tone: 'good' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Zeebe\nEngine',
          pos: POS.coord,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'restarted · resumed', tone: 'ok' }
        },
        ...serviceAndDbNodes({
          pay: { badge: { text: '✓ done (logged)', tone: 'ok' } },
          inv: { badge: { text: '✓ done (logged)', tone: 'ok' } },
          ship: { badge: { text: '▶ executing #3', tone: 'warn' } }
        }),
        {
          id: 'log-card',
          kind: 'callout-card',
          label: 'Durable Saga Log',
          pos: POS.callout,
          cardLines: [
            { text: '1. PaymentCharged   ✓' },
            { text: '2. StockReserved    ✓' },
            { text: '3. CreateShipment   ▶', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }], style: 'dashed' },
        { id: 'coord-inv', from: 'coord', to: 'inventory', style: 'dashed' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }] },
        ...DB_EDGES
      ],
      flows: [
        { id: 's8-ship', edgeIds: ['coord-ship', 'ship-db'], kind: 'request', ratePerSec: 1.0 }
      ]
    },

    // STEP 9 — PROBLEM: Undo Fails
    {
      step: 9,
      shortLabel: 'Undo fails',
      badge: 'PROBLEM',
      title: 'Case: the compensation itself fails',
      summary: [
        'Shipping failed and Stock was released, but RefundPayment hits a transient 503 error from the payment provider.',
        'Because you cannot abandon a half-compensated saga, compensations must be idempotent and retried with exponential backoff until they succeed — escalating to a DLQ/incident only after exhaustion.'
      ],
      callout: {
        kind: 'warn',
        label: 'Production rule',
        text: 'Compensating actions must be semantically guaranteed to succeed eventually — make them idempotent and keep retrying.'
      },
      changes: [
        { op: '-', text: 'RefundPayment returned transient 503' },
        { op: '+', text: 'Retry loop with idempotency key + DLQ alert' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'atomic', label: 'UNDO STATUS', value: 'retrying', tone: 'warn' },
        { id: 'locks', label: 'LOCKS HELD', value: 'none', tone: 'good' },
        { id: 'coord-mode', label: 'RETRIES', value: 'backoff + DLQ', tone: 'warn' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Zeebe\nEngine',
          pos: POS.coord,
          tone: 'teal',
          status: 'warning',
          bottomPill: 'retry #3 · backoff'
        },
        ...serviceAndDbNodes({
          pay: { status: 'warning', badge: { text: 'refund 503 → retry', tone: 'danger' } },
          inv: { status: 'draining', badge: { text: '✓ stock released', tone: 'ok' } },
          ship: { status: 'down', badge: { text: 'failed', tone: 'danger' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }], label: 'retry refund' },
        { id: 'coord-inv', from: 'coord', to: 'inventory', style: 'dashed' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }], style: 'severed' },
        ...DB_EDGES
      ],
      flows: [
        { id: 's9-retry', edgeIds: ['coord-pay'], kind: 'compensate', ratePerSec: 1.0 },
        { id: 's9-503', edgeIds: ['coord-pay'], kind: 'fail', ratePerSec: 0.45, failAtProgress: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 10 — TECHNIQUE: Timeout Means Unknown
    {
      step: 10,
      shortLabel: 'Timeout',
      badge: 'TECHNIQUE',
      title: 'Case: a timeout means “unknown”, not “failed”',
      summary: [
        'The call to CreateShipment times out after 3 seconds — Shipping might have committed right before the TCP packet dropped.',
        'Never trigger a refund blindly on a timeout; retry or poll Shipping using the exact same idempotency key (order-81-ship) to learn the true outcome.'
      ],
      callout: {
        kind: 'tip',
        label: 'Three-state rule',
        text: 'Every remote saga step has three outcomes: Succeeded, Failed, or Unknown. Resolve Unknown via idempotent retry before compensating.'
      },
      changes: [
        { op: '~', text: 'Shipping timed out → status UNKNOWN' },
        { op: '+', text: 'Idempotent retry with key order-81-ship → booked!' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'atomic', label: 'OUTCOME', value: 'reconciled', tone: 'good' },
        { id: 'locks', label: 'LOCKS HELD', value: 'none', tone: 'good' },
        { id: 'coord-mode', label: 'IDEMPOTENCY', value: 'order-81-ship', tone: 'good' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Zeebe\nEngine',
          pos: POS.coord,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'retry key 81-ship'
        },
        ...serviceAndDbNodes({
          pay: { badge: { text: '✓ charged $120', tone: 'ok' } },
          inv: { badge: { text: '✓ reserved', tone: 'ok' } },
          ship: { status: 'healthy', badge: { text: '81-ship already ok', tone: 'ok' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }], style: 'dashed' },
        { id: 'coord-inv', from: 'coord', to: 'inventory', style: 'dashed' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }], label: 'key: 81-ship' },
        ...DB_EDGES
      ],
      flows: [
        { id: 's10-q', edgeIds: ['coord-ship'], kind: 'health', ratePerSec: 0.9 },
        { id: 's10-ok', edgeIds: ['coord-ship', 'ship-db'], kind: 'response', ratePerSec: 0.6, phaseOffset: 0.5 }
      ]
    },

    // STEP 11 — PLAYGROUND & RECAP
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: Orchestration vs Choreography & failures',
      summary: [
        'Switch between Camunda/Zeebe orchestration and Kafka choreography above, inject failures at different stages, and toggle idempotency keys off to see what breaks.',
        'Watch how compensations cascade backwards on rejection — and why timeouts become dangerous without idempotency.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap checklist',
        text: 'Avoid 2PC across services · commit locally + compensate on failure · use Zeebe for complex flows or Kafka for small ones · enforce idempotency and semantic locks.'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      metrics: [
        { id: 'atomic', label: 'OUTCOME', value: 'compensated', tone: 'warn' },
        { id: 'locks', label: 'DB LOCKS HELD', value: 'none', tone: 'good' },
        { id: 'coord-mode', label: 'COORDINATION', value: 'Zeebe orch.', tone: 'neutral' },
        { id: 'idem', label: 'IDEMPOTENCY', value: 'enforced', tone: 'good' }
      ],
      nodes: [
        CLIENT_NODE,
        {
          id: 'coord',
          kind: 'orchestrator',
          label: 'Zeebe\nSaga',
          pos: POS.coord,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'compensating'
        },
        ...serviceAndDbNodes({
          pay: { status: 'draining', badge: { text: 'refunded $120', tone: 'warn' } },
          inv: { status: 'draining', badge: { text: 'stock released', tone: 'warn' } },
          ship: { status: 'down', badge: { text: 'carrier rejected', tone: 'danger' } }
        })
      ],
      edges: [
        { id: 'c-coord', from: 'client', to: 'coord' },
        { id: 'coord-pay', from: 'coord', to: 'payments', via: [{ gx: -1.1, gy: -1.4 }] },
        { id: 'coord-inv', from: 'coord', to: 'inventory' },
        { id: 'coord-ship', from: 'coord', to: 'shipping', via: [{ gx: 1.6, gy: 1.2 }] },
        ...DB_EDGES
      ],
      flows: [
        { id: 's11-f', edgeIds: ['coord-ship'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.9 },
        { id: 's11-c1', edgeIds: ['coord-inv', 'inv-db'], kind: 'compensate', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 's11-c2', edgeIds: ['coord-pay', 'pay-db'], kind: 'compensate', ratePerSec: 0.85, phaseOffset: 0.65 }
      ]
    }
  ]
};
