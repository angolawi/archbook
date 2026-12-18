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
// Every simultaneous pair of nodes stays >= 145px apart inside x in [-290, +290], y in [-135, +135].
const POS = {
  left: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  center: { gx: 0.0, gy: 0.0 }, // (0, 0)
  centerHigh: { gx: -1.0, gy: -1.0 }, // (0, -46)
  right: { gx: 3.0, gy: -3.0 }, // (+264, 0)

  topLeft: { gx: -4.75, gy: 0.25 }, // (-220, -103.5)
  topCenter: { gx: -2.25, gy: -2.25 }, // (0, -103.5)
  topRight: { gx: 0.25, gy: -4.75 }, // (+220, -103.5)
  botLeft: { gx: -0.25, gy: 4.75 }, // (-220, +103.5)
  botCenter: { gx: 2.25, gy: 2.25 }, // (0, +103.5)
  wideBotCenter: { gx: 2.5, gy: 2.5 }, // (0, +115)
  botRight: { gx: 4.75, gy: -0.25 }, // (+220, +103.5)

  // Staggered 3-node middle column (pairs >= 154px apart)
  staggerTop: { gx: -3.25, gy: -2.25 }, // (-44, -126.5)
  staggerMid: { gx: 0.5, gy: -0.5 }, // (+44, 0)
  staggerBot: { gx: 2.25, gy: 3.25 }, // (-44, +126.5)

  // Split 2-left / 1-center / 2-right with generous spacing
  wideTopRight: { gx: 0.25, gy: -5.25 }, // (+242, -115)
  wideBotRight: { gx: 5.25, gy: -0.25 }, // (+242, +115)
  wideTopLeft: { gx: -5.25, gy: 0.25 }, // (-242, -115)
  wideBotLeft: { gx: -0.25, gy: 5.25 } // (-242, +115)
};

function computeNormalizationSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const targetNf = String(state.targetNf ?? '3nf');
  const workload = String(state.workload ?? 'write-heavy');
  const isReadHeavy = workload === 'read-heavy';

  const nodes: DiagramNodeSpec[] = [];
  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  let tablesVal = '4 tables';
  let tablesTone: MetricCardSpec['tone'] = 'good';
  let anomaliesVal = '0';
  let anomaliesTone: MetricCardSpec['tone'] = 'good';
  let redundancyVal = 'Minimal';
  let redundancyTone: MetricCardSpec['tone'] = 'good';
  let joinsVal = '3 joins';
  let joinsTone: MetricCardSpec['tone'] = 'neutral';
  let latencyMs = 8;
  let latencyTone: MetricCardSpec['tone'] = 'good';

  if (targetNf === '0nf') {
    tablesVal = '1 table';
    anomaliesVal = '3 active';
    anomaliesTone = 'bad';
    redundancyVal = 'Very high (78%)';
    redundancyTone = 'bad';
    joinsVal = '0 joins';
    joinsTone = 'good';
    latencyMs = isReadHeavy ? 2 : 34;
    latencyTone = isReadHeavy ? 'good' : 'bad';

    nodes.push(
      {
        id: 'sb-app',
        kind: 'client',
        label: 'Order App',
        pos: POS.left,
        tone: 'blue',
        status: 'healthy',
        bottomPill: isReadHeavy ? '90% SELECT' : '80% INSERT/UPD'
      },
      {
        id: 'sb-flat',
        kind: 'database',
        label: 'raw_orders\n(0NF flat)',
        pos: POS.center,
        tone: 'rose',
        status: 'overloaded',
        meter: { value: isReadHeavy ? 35 : 94 },
        badge: { text: '3 anomalies active', tone: 'danger' },
        bottomPill: 'items: "A:2, B:1"'
      },
      {
        id: 'sb-card',
        kind: 'callout-card',
        label: '0NF Status',
        pos: POS.right,
        cardLines: [
          { text: 'Repeating groups in 1 cell', highlight: true },
          { text: 'Insert: blocked without order' },
          { text: 'Update: edit N copied rows' },
          { text: 'Delete: loses customer info' }
        ]
      }
    );
    edges.push({
      id: 'e-app-flat',
      from: 'sb-app',
      to: 'sb-flat',
      label: isReadHeavy ? '0 joins' : 'fan-out rewrite'
    });
    flows.push({
      id: 'f-app-flat',
      edgeIds: ['e-app-flat'],
      kind: isReadHeavy ? 'request' : 'heavy',
      ratePerSec: 1.2
    });
  } else if (targetNf === '1nf') {
    tablesVal = '1 table';
    anomaliesVal = '3 active';
    anomaliesTone = 'bad';
    redundancyVal = 'High (64%)';
    redundancyTone = 'bad';
    joinsVal = '0 joins';
    joinsTone = 'good';
    latencyMs = isReadHeavy ? 3 : 26;
    latencyTone = isReadHeavy ? 'good' : 'bad';

    nodes.push(
      {
        id: 'sb-app',
        kind: 'client',
        label: 'Order App',
        pos: POS.left,
        tone: 'blue',
        status: 'healthy',
        bottomPill: isReadHeavy ? '90% SELECT' : '80% INSERT/UPD'
      },
      {
        id: 'sb-1nf',
        kind: 'database',
        label: 'order_lines\n(1NF atomic)',
        pos: POS.center,
        tone: 'amber',
        status: 'warning',
        meter: { value: isReadHeavy ? 38 : 78 },
        badge: { text: 'PK: (order, prod)', tone: 'warn' },
        bottomPill: 'partial + transitive FD'
      },
      {
        id: 'sb-card',
        kind: 'callout-card',
        label: '1NF Status',
        pos: POS.right,
        cardLines: [
          { text: 'Atomic cells, 1 item / row', highlight: true },
          { text: 'No repeating groups left' },
          { text: 'Still repeats prod_name' },
          { text: 'Still repeats cust_city' }
        ]
      }
    );
    edges.push({
      id: 'e-app-1nf',
      from: 'sb-app',
      to: 'sb-1nf',
      label: 'atomic rows'
    });
    flows.push({
      id: 'f-app-1nf',
      edgeIds: ['e-app-1nf'],
      kind: isReadHeavy ? 'request' : 'heavy',
      ratePerSec: 1.1
    });
  } else if (targetNf === '2nf') {
    tablesVal = '3 tables';
    anomaliesVal = '1 active';
    anomaliesTone = 'warn';
    redundancyVal = 'Medium (28%)';
    redundancyTone = 'warn';
    joinsVal = '2 joins';
    joinsTone = 'neutral';
    latencyMs = isReadHeavy ? 7 : 11;
    latencyTone = isReadHeavy ? 'good' : 'warn';

    nodes.push(
      {
        id: 'sb-orders',
        kind: 'database',
        label: 'orders',
        pos: POS.topLeft,
        tone: 'amber',
        status: 'warning',
        badge: { text: 'cust_city inside!', tone: 'warn' },
        bottomPill: 'transitive FD left'
      },
      {
        id: 'sb-items',
        kind: 'database',
        label: 'order_items',
        pos: POS.center,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'PK: (order, prod)', tone: 'ok' },
        bottomPill: 'qty, price'
      },
      {
        id: 'sb-products',
        kind: 'database',
        label: 'products',
        pos: POS.botLeft,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'PK: prod_id', tone: 'ok' },
        bottomPill: 'name, sku'
      },
      {
        id: 'sb-card',
        kind: 'callout-card',
        label: '2NF Status',
        pos: POS.right,
        cardLines: [
          { text: 'Partial FDs removed', highlight: true },
          { text: 'products split cleanly' },
          { text: 'order -> cust_id -> city' },
          { text: 'Transitive FD still active' }
        ]
      }
    );
    edges.push(
      { id: 'e-o-i', from: 'sb-orders', to: 'sb-items', label: 'FK order_id' },
      { id: 'e-p-i', from: 'sb-products', to: 'sb-items', label: 'FK prod_id' }
    );
    flows.push(
      { id: 'f-o-i', edgeIds: ['e-o-i'], kind: 'request', ratePerSec: 1.0 },
      { id: 'f-p-i', edgeIds: ['e-p-i'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.5 }
    );
  } else if (targetNf === '3nf') {
    tablesVal = '4 tables';
    anomaliesVal = '0';
    anomaliesTone = 'good';
    redundancyVal = 'Minimal (0%)';
    redundancyTone = 'good';
    joinsVal = '3 joins';
    joinsTone = isReadHeavy ? 'warn' : 'good';
    latencyMs = isReadHeavy ? 12 : 6;
    latencyTone = isReadHeavy ? 'warn' : 'good';

    nodes.push(
      {
        id: 'sb-cust',
        kind: 'database',
        label: 'customers',
        pos: POS.topLeft,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'PK: cust_id', tone: 'ok' },
        bottomPill: 'name, city'
      },
      {
        id: 'sb-orders',
        kind: 'database',
        label: 'orders',
        pos: POS.botLeft,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'PK: order_id', tone: 'ok' },
        bottomPill: 'FK: cust_id'
      },
      {
        id: 'sb-items',
        kind: 'database',
        label: 'order_items',
        pos: POS.center,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'PK: (order, prod)', tone: 'ok' },
        bottomPill: 'qty, unit_price'
      },
      {
        id: 'sb-products',
        kind: 'database',
        label: 'products',
        pos: POS.topRight,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'PK: prod_id', tone: 'ok' },
        bottomPill: 'name, sku'
      },
      {
        id: 'sb-card',
        kind: 'callout-card',
        label: '3NF Status',
        pos: POS.botRight,
        cardLines: [
          { text: 'Key, whole key, only key', highlight: true },
          { text: '1 fact stored in 1 place' },
          { text: 'Fast single-row UPDATEs' },
          { text: '3 JOINs on full receipt' }
        ]
      }
    );
    edges.push(
      { id: 'e-c-o', from: 'sb-cust', to: 'sb-orders', label: '1:N' },
      { id: 'e-o-i', from: 'sb-orders', to: 'sb-items', label: '1:N' },
      { id: 'e-p-i', from: 'sb-products', to: 'sb-items', label: '1:N' }
    );
    flows.push(
      { id: 'f-co', edgeIds: ['e-c-o', 'e-o-i'], kind: 'request', ratePerSec: 1.0 },
      { id: 'f-pi', edgeIds: ['e-p-i'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
    );
  } else if (targetNf === 'bcnf') {
    tablesVal = '5 tables';
    tablesTone = 'warn';
    anomaliesVal = '0';
    anomaliesTone = 'good';
    redundancyVal = 'None (strict)';
    redundancyTone = 'good';
    joinsVal = '4 joins';
    joinsTone = isReadHeavy ? 'bad' : 'warn';
    latencyMs = isReadHeavy ? 17 : 7;
    latencyTone = isReadHeavy ? 'warn' : 'good';

    nodes.push(
      {
        id: 'sb-cust',
        kind: 'database',
        label: 'customers',
        pos: POS.topLeft,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'PK: cust_id', tone: 'ok' }
      },
      {
        id: 'sb-reps',
        kind: 'database',
        label: 'sales_reps',
        pos: POS.botLeft,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'rep -> region', tone: 'ok' },
        bottomPill: 'BCNF split'
      },
      {
        id: 'sb-orders',
        kind: 'database',
        label: 'orders',
        pos: POS.center,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'PK: order_id', tone: 'ok' }
      },
      {
        id: 'sb-items',
        kind: 'database',
        label: 'order_items',
        pos: POS.topRight,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'PK: (order, prod)', tone: 'ok' }
      },
      {
        id: 'sb-products',
        kind: 'database',
        label: 'products',
        pos: POS.botRight,
        tone: 'amber',
        status: 'healthy',
        badge: { text: 'PK: prod_id', tone: 'ok' }
      }
    );
    edges.push(
      { id: 'e-c-o', from: 'sb-cust', to: 'sb-orders', label: 'FK' },
      { id: 'e-r-o', from: 'sb-reps', to: 'sb-orders', label: 'FK rep_id' },
      { id: 'e-o-i', from: 'sb-orders', to: 'sb-items', label: '1:N' },
      { id: 'e-p-i', from: 'sb-products', to: 'sb-items', label: '1:N' }
    );
    flows.push(
      { id: 'f-co', edgeIds: ['e-c-o', 'e-o-i'], kind: 'request', ratePerSec: 0.9 },
      { id: 'f-ro', edgeIds: ['e-r-o', 'e-o-i'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.35 },
      { id: 'f-pi', edgeIds: ['e-p-i'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.7 }
    );
  } else {
    // denorm
    tablesVal = '3 tables';
    anomaliesVal = '1 guarded';
    anomaliesTone = 'warn';
    redundancyVal = 'Low (snapshots)';
    redundancyTone = 'warn';
    joinsVal = '1 join';
    joinsTone = 'good';
    latencyMs = isReadHeavy ? 4 : 10;
    latencyTone = isReadHeavy ? 'good' : 'warn';

    nodes.push(
      {
        id: 'sb-orders',
        kind: 'database',
        label: 'orders\n(+total, city)',
        pos: POS.topLeft,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'cached summary', tone: 'ok' },
        bottomPill: '0 join for header'
      },
      {
        id: 'sb-items',
        kind: 'database',
        label: 'order_items\n(+price_snap)',
        pos: POS.center,
        tone: 'amber',
        status: 'healthy',
        badge: { text: 'immutable snap', tone: 'warn' },
        bottomPill: 'frozen at checkout'
      },
      {
        id: 'sb-cust',
        kind: 'database',
        label: 'customers',
        pos: POS.botLeft,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'source of truth', tone: 'ok' }
      },
      {
        id: 'sb-card',
        kind: 'callout-card',
        label: 'Controlled Denorm',
        pos: POS.right,
        cardLines: [
          { text: 'Starts from clean 3NF first', highlight: true },
          { text: 'Freezes unit_price snapshot' },
          { text: 'Caches total_cents on order' },
          { text: 'Sync via tx/trigger required' }
        ]
      }
    );
    edges.push(
      { id: 'e-o-i', from: 'sb-orders', to: 'sb-items', label: '1:N' },
      { id: 'e-c-o', from: 'sb-cust', to: 'sb-orders', style: 'dashed', label: 'async/tx sync' }
    );
    flows.push(
      { id: 'f-oi', edgeIds: ['e-o-i'], kind: 'cache-hit', ratePerSec: 1.1 },
      { id: 'f-co', edgeIds: ['e-c-o'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.5 }
    );
  }

  const metrics: MetricCardSpec[] = [
    { id: 'tables', label: 'TABLES', value: tablesVal, tone: tablesTone },
    { id: 'anomalies', label: 'ANOMALIES', value: anomaliesVal, tone: anomaliesTone },
    { id: 'redundancy', label: 'REDUNDANCY', value: redundancyVal, tone: redundancyTone },
    { id: 'joins', label: 'JOINS', value: joinsVal, tone: joinsTone },
    { id: 'latency', label: 'P95 LATENCY', value: `${latencyMs} ms`, tone: latencyTone }
  ];

  return { nodes, edges, flows, metrics };
}

export const NORMALIZATION_DIAGRAM: LessonDiagramSpec = {
  slug: 'normalization',
  legend: ['request', 'heavy', 'response', 'event', 'cache-hit', 'fail'],
  sandbox: {
    hint: 'Step through 0NF → BCNF → Controlled Denormalization and flip between write-heavy and read-heavy workloads to watch anomalies, joins, and latency shift.',
    controls: [
      {
        id: 'targetNf',
        kind: 'select',
        label: 'Target Normal Form',
        options: [
          { value: '0nf', label: '0NF (Unnormalized)' },
          { value: '1nf', label: '1NF (Atomic)' },
          { value: '2nf', label: '2NF (No Partial FD)' },
          { value: '3nf', label: '3NF (No Transitive FD)' },
          { value: 'bcnf', label: 'BCNF (Strict)' },
          { value: 'denorm', label: 'Controlled Denorm' }
        ],
        defaultValue: '3nf'
      },
      {
        id: 'workload',
        kind: 'select',
        label: 'Workload Pattern',
        options: [
          { value: 'write-heavy', label: 'Write-Heavy (OLTP)' },
          { value: 'read-heavy', label: 'Read-Heavy (Reporting)' }
        ],
        defaultValue: 'write-heavy'
      }
    ],
    initialState: {
      targetNf: '3nf',
      workload: 'write-heavy'
    },
    computeScene: computeNormalizationSandbox
  },
  steps: [
    // STEP 1 — Unnormalized table (0NF)
    {
      step: 1,
      shortLabel: '0NF Flat',
      badge: 'PROBLEM',
      title: 'A 0NF spreadsheet packs repeating groups into one monolithic table',
      summary: [
        'In an unnormalized (0NF) table, every order row jams customer info, product details, and a comma-separated list of line items into a single cell.',
        'Even basic SQL queries like "total units sold of SKU-42" require fragile string parsing, and indexes cannot target items buried inside a text blob.'
      ],
      callout: {
        kind: 'warn',
        label: 'Not even a true relation',
        text: 'Relational theory (and Codd) requires every table to be at least in 1NF. A 0NF table with repeating groups or nested arrays breaks the basic relational model.'
      },
      metrics: [
        { id: 'form', label: 'NORMAL FORM', value: '0NF (UNF)', tone: 'bad' },
        { id: 'tables', label: 'TABLES', value: '1 flat', tone: 'neutral' },
        { id: 'redundancy', label: 'REDUNDANCY', value: '78%', tone: 'bad' },
        { id: 'anomalies', label: 'ANOMALIES', value: '3 active', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'app',
          kind: 'client',
          label: 'Order App',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'parses CSV strings'
        },
        {
          id: 'raw-tbl',
          kind: 'database',
          label: 'raw_orders\n(0NF)',
          pos: POS.center,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 92 },
          badge: { text: 'repeating groups!', tone: 'danger' },
          bottomPill: 'cust + order + items'
        },
        {
          id: 'raw-card',
          kind: 'callout-card',
          label: 'Sample 0NF Row',
          pos: POS.right,
          cardLines: [
            { text: 'order_id: 101 | cust: Ana', highlight: true },
            { text: 'city: Recife | id: C7' },
            { text: 'items: "Mouse x2, Pad x1"' },
            { text: 'prices: "50.00, 30.00"' }
          ]
        }
      ],
      edges: [
        { id: 'a-r', from: 'app', to: 'raw-tbl', label: 'LIKE "%Mouse%"' }
      ],
      flows: [
        { id: 's1-1', edgeIds: ['a-r'], kind: 'heavy', ratePerSec: 1.2 }
      ]
    },

    // STEP 2 — The 3 classic anomalies
    {
      step: 2,
      shortLabel: '3 Anomalies',
      badge: 'PROBLEM',
      title: 'Mixing multiple facts in one table causes three data anomalies',
      summary: [
        'Because customer, product, and order facts live together in one row, every piece of data is duplicated across hundreds of rows.',
        'That redundancy triggers three classic anomalies: Insertion (cannot register a new product without an order), Update (renaming a product must touch every row or leaves split truth), and Deletion (canceling the only order wipes out the customer).'
      ],
      callout: {
        kind: 'insight',
        label: 'Why normalization exists',
        text: 'Saving disk space is a secondary bonus. The true goal of normalization is eliminating insertion, update, and deletion anomalies by storing each independent fact in exactly one place.'
      },
      changes: [
        { op: '+', text: 'Insertion anomaly: blocked until an unrelated fact exists' },
        { op: '+', text: 'Update anomaly: partial rewrite creates contradictory rows' },
        { op: '+', text: 'Deletion anomaly: removing 1 fact destroys another' }
      ],
      metrics: [
        { id: 'ins', label: 'INSERTION', value: 'Blocked', tone: 'bad' },
        { id: 'upd', label: 'UPDATE', value: 'Inconsistent', tone: 'bad' },
        { id: 'del', label: 'DELETION', value: 'Data loss', tone: 'bad' },
        { id: 'root', label: 'ROOT CAUSE', value: 'Redundancy', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'ins-node',
          kind: 'database',
          label: 'Insertion\nAnomaly',
          pos: POS.topLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'needs fake order', tone: 'danger' }
        },
        {
          id: 'upd-node',
          kind: 'database',
          label: 'Update\nAnomaly',
          pos: POS.topCenter,
          tone: 'amber',
          status: 'warning',
          badge: { text: '2 cities for Ana', tone: 'warn' }
        },
        {
          id: 'del-node',
          kind: 'database',
          label: 'Deletion\nAnomaly',
          pos: POS.topRight,
          tone: 'rose',
          status: 'down',
          badge: { text: 'loses last record', tone: 'danger' }
        },
        {
          id: 'ins-card',
          kind: 'callout-card',
          label: 'Cannot Insert Alone',
          pos: POS.botLeft,
          cardLines: [
            { text: 'New product "Webcam"', highlight: true },
            { text: 'PK requires order_id' },
            { text: 'No order yet -> NULL PK!' },
            { text: 'Rejected by entity integrity' }
          ]
        },
        {
          id: 'upd-card',
          kind: 'callout-card',
          label: 'Partial Update Drift',
          pos: POS.botCenter,
          cardLines: [
            { text: 'Ana moves to Olinda', highlight: true },
            { text: 'Row 101 updated -> Olinda' },
            { text: 'Row 102 missed -> Recife' },
            { text: 'Which city is true now?' }
          ]
        },
        {
          id: 'del-card',
          kind: 'callout-card',
          label: 'Collateral Data Loss',
          pos: POS.botRight,
          cardLines: [
            { text: 'Delete order #105', highlight: true },
            { text: 'Only row with cust "Leo"' },
            { text: 'Leo vanishes from DB too' },
            { text: 'Unintended loss of entity' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 3 — Functional dependencies (X -> Y)
    {
      step: 3,
      shortLabel: 'Func. Deps',
      badge: 'INSIGHT',
      title: 'Functional dependencies (X → Y) are the math behind every normal form',
      summary: [
        'X → Y means knowing the value of determinant X uniquely fixes the value of Y (if two rows share X, they must share Y).',
        'Normalization classifies dependencies into four kinds: trivial (Y ⊆ X), full (needs ALL of a composite key), partial (depends on only PART of a composite key — violates 2NF), and transitive (X → Z → Y through a non-key — violates 3NF).'
      ],
      callout: {
        kind: 'tip',
        label: 'Semantics, not sample rows!',
        text: 'You can NEVER prove a functional dependency by inspecting a single table snapshot — it comes from real-world business rules. Two rows can only DISPROVE a candidate FD.'
      },
      completedObjectives: [0],
      changes: [
        { op: '+', text: 'Full FD: (order_id, prod_id) → qty' },
        { op: '+', text: 'Partial FD: prod_id → prod_name (breaks 2NF)' },
        { op: '+', text: 'Transitive FD: order_id → cust_id → city (breaks 3NF)' }
      ],
      metrics: [
        { id: 'det', label: 'DETERMINANT', value: 'Left side (X)', tone: 'good' },
        { id: 'partial', label: 'PARTIAL FD', value: 'Breaks 2NF', tone: 'warn' },
        { id: 'trans', label: 'TRANSITIVE FD', value: 'Breaks 3NF', tone: 'warn' },
        { id: 'triv', label: 'TRIVIAL FD', value: 'Y ⊆ X', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'key-x',
          kind: 'orchestrator',
          label: 'Composite PK\n(order, prod)',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'determinant X', tone: 'ok' }
        },
        {
          id: 'fd-full',
          kind: 'database',
          label: 'Full FD\nqty',
          pos: POS.staggerTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'needs BOTH cols', tone: 'ok' }
        },
        {
          id: 'fd-part',
          kind: 'database',
          label: 'Partial FD\nprod_name',
          pos: POS.staggerMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'only prod_id!', tone: 'warn' }
        },
        {
          id: 'fd-trans',
          kind: 'database',
          label: 'Transitive FD\ncust_city',
          pos: POS.staggerBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'via cust_id!', tone: 'danger' }
        },
        {
          id: 'fd-card',
          kind: 'callout-card',
          label: 'FD Quick Cheat Sheet',
          pos: POS.right,
          cardLines: [
            { text: 'Trivial: (A, B) -> A (always)', highlight: true },
            { text: 'Full: (A, B) -> C, not A->C' },
            { text: 'Partial: (A, B) -> D & A->D' },
            { text: 'Transitive: A -> B -> C' },
            { text: 'Armstrong: Refl, Aug, Trans' }
          ]
        }
      ],
      edges: [
        { id: 'k-f', from: 'key-x', to: 'fd-full', label: 'full' },
        { id: 'k-p', from: 'key-x', to: 'fd-part', style: 'dashed', label: 'partial (2NF)' },
        { id: 'k-t', from: 'key-x', to: 'fd-trans', style: 'dashed', label: 'transitive (3NF)' }
      ],
      flows: [
        { id: 's3-1', edgeIds: ['k-f'], kind: 'response', ratePerSec: 0.9 },
        { id: 's3-2', edgeIds: ['k-p'], kind: 'fail', ratePerSec: 0.8, phaseOffset: 0.33, failAtProgress: 0.65 },
        { id: 's3-3', edgeIds: ['k-t'], kind: 'fail', ratePerSec: 0.8, phaseOffset: 0.66, failAtProgress: 0.65 }
      ]
    },

    // STEP 4 — 1NF
    {
      step: 4,
      shortLabel: '1NF',
      badge: 'SOLUTION',
      title: '1NF enforces atomic values and eliminates repeating groups',
      summary: [
        'To reach First Normal Form (1NF), every column must hold a single indivisible (atomic) value, with no comma-separated lists, nested tables, or numbered columns like item1, item2, item3.',
        'We explode order #101 into one row per product and assign a composite primary key (order_id, prod_id) — now SQL can filter and index items, though customer and product names still repeat.'
      ],
      callout: {
        kind: 'tip',
        label: '1NF checklist',
        text: 'A relation is in 1NF iff: (1) every cell is atomic, (2) no repeating groups or multivalued attributes, and (3) every row is uniquely identifiable by a primary key.'
      },
      changes: [
        { op: '-', text: 'Removed CSV repeating group items: "Mouse x2, Pad x1"' },
        { op: '+', text: 'Exploded into 1 atomic row per (order_id, prod_id)' },
        { op: '+', text: 'Defined composite PK (order_id, prod_id)' }
      ],
      metrics: [
        { id: 'form', label: 'NORMAL FORM', value: '1NF', tone: 'warn' },
        { id: 'atomic', label: 'ATOMICS', value: 'Yes', tone: 'good' },
        { id: 'redundancy', label: 'REDUNDANCY', value: '64%', tone: 'bad' },
        { id: 'anomalies', label: 'ANOMALIES', value: '3 left', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'app',
          kind: 'client',
          label: 'Order App',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'standard SQL WHERE'
        },
        {
          id: 'tbl-1nf',
          kind: 'database',
          label: 'order_lines\n(1NF)',
          pos: POS.center,
          tone: 'amber',
          status: 'warning',
          meter: { value: 76 },
          badge: { text: 'PK: (order, prod)', tone: 'warn' },
          bottomPill: '1 item per row'
        },
        {
          id: 'card-1nf',
          kind: 'callout-card',
          label: 'Exploded 1NF Rows',
          pos: POS.right,
          cardLines: [
            { text: '(101, P1) Ana | Recife | Mouse', highlight: true },
            { text: '(101, P2) Ana | Recife | Pad' },
            { text: '+ Atomic & SQL-indexable' },
            { text: '- Ana/Recife repeated per row' }
          ]
        }
      ],
      edges: [
        { id: 'a-1', from: 'app', to: 'tbl-1nf', label: 'WHERE prod_id = P1' }
      ],
      flows: [
        { id: 's4-1', edgeIds: ['a-1'], kind: 'request', ratePerSec: 1.0 }
      ]
    },

    // STEP 5 — 2NF
    {
      step: 5,
      shortLabel: '2NF',
      badge: 'SOLUTION',
      title: '2NF removes partial dependencies on a composite primary key',
      summary: [
        'A table is in 2NF if it is in 1NF and every non-key attribute is fully functionally dependent on the ENTIRE primary key — not on a proper subset of it.',
        'Since prod_name depends only on prod_id and cust_id/cust_city depend only on order_id, we extract products and orders, leaving only (order_id, prod_id, qty) in order_items.'
      ],
      callout: {
        kind: 'insight',
        label: 'Favorite exam shortcut',
        text: 'If a table is in 1NF and every candidate key is a SINGLE column (no composite keys), it is AUTOMATICALLY in 2NF! Partial dependencies can only exist with a composite key.'
      },
      changes: [
        { op: '+', text: 'Extracted products(prod_id, prod_name)' },
        { op: '+', text: 'Extracted orders(order_id, cust_id, cust_city)' },
        { op: '~', text: 'order_items keeps only full-FD attributes (qty)' }
      ],
      metrics: [
        { id: 'form', label: 'NORMAL FORM', value: '2NF', tone: 'warn' },
        { id: 'tables', label: 'TABLES', value: '3 tables', tone: 'good' },
        { id: 'redundancy', label: 'REDUNDANCY', value: '28%', tone: 'warn' },
        { id: 'anomalies', label: 'ANOMALIES', value: '1 left (3NF)', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'orders-2',
          kind: 'database',
          label: 'orders',
          pos: POS.topLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'has cust_city!', tone: 'warn' },
          bottomPill: 'PK: order_id'
        },
        {
          id: 'items-2',
          kind: 'database',
          label: 'order_items',
          pos: POS.center,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'PK: (order, prod)', tone: 'ok' },
          bottomPill: 'qty (full FD)'
        },
        {
          id: 'prods-2',
          kind: 'database',
          label: 'products',
          pos: POS.botLeft,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'PK: prod_id', tone: 'ok' },
          bottomPill: 'prod_name (1 place)'
        },
        {
          id: 'card-2nf',
          kind: 'callout-card',
          label: 'What 2NF Fixed',
          pos: POS.right,
          cardLines: [
            { text: '+ Insert Webcam w/o order', highlight: true },
            { text: '+ Rename Mouse in 1 row' },
            { text: '- orders still mixes cust_city' },
            { text: 'order -> cust_id -> cust_city' }
          ]
        }
      ],
      edges: [
        { id: 'o2-i2', from: 'orders-2', to: 'items-2', label: 'FK order_id' },
        { id: 'p2-i2', from: 'prods-2', to: 'items-2', label: 'FK prod_id' }
      ],
      flows: [
        { id: 's5-1', edgeIds: ['o2-i2'], kind: 'request', ratePerSec: 0.95 },
        { id: 's5-2', edgeIds: ['p2-i2'], kind: 'request', ratePerSec: 0.95, phaseOffset: 0.5 }
      ]
    },

    // STEP 6 — 3NF
    {
      step: 6,
      shortLabel: '3NF',
      badge: 'SOLUTION',
      title: '3NF eliminates transitive dependencies between non-key columns',
      summary: [
        'In orders(order_id, cust_id, cust_city), cust_city depends on cust_id (a non-key column), which in turn depends on order_id — a transitive dependency.',
        'Extracting customers(cust_id, cust_city) achieves 3NF: every non-key attribute depends on "the key, the whole key, and nothing but the key" — wiping out all three anomalies.'
      ],
      callout: {
        kind: 'tip',
        label: 'Formal 3NF definition (with prime attribute)',
        text: 'For every non-trivial FD X → A, either X is a superkey OR A is a prime attribute (part of some candidate key). That second clause is the exact gap BCNF closes!'
      },
      completedObjectives: [0, 1],
      changes: [
        { op: '+', text: 'Extracted customers(cust_id, cust_name, cust_city)' },
        { op: '-', text: 'Removed cust_city from orders (kept FK cust_id)' },
        { op: '~', text: 'Redundancy 28% → 0%, anomalies 1 → 0' }
      ],
      metrics: [
        { id: 'form', label: 'NORMAL FORM', value: '3NF', tone: 'good' },
        { id: 'tables', label: 'TABLES', value: '4 tables', tone: 'good' },
        { id: 'redundancy', label: 'REDUNDANCY', value: '0%', tone: 'good' },
        { id: 'anomalies', label: 'ANOMALIES', value: '0', tone: 'good' }
      ],
      nodes: [
        {
          id: 'cust-3',
          kind: 'database',
          label: 'customers',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PK: cust_id', tone: 'ok' },
          bottomPill: 'name, city'
        },
        {
          id: 'ord-3',
          kind: 'database',
          label: 'orders',
          pos: POS.botLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'PK: order_id', tone: 'ok' },
          bottomPill: 'FK: cust_id'
        },
        {
          id: 'items-3',
          kind: 'database',
          label: 'order_items',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'PK: (order, prod)', tone: 'ok' },
          bottomPill: 'qty'
        },
        {
          id: 'prod-3',
          kind: 'database',
          label: 'products',
          pos: POS.topRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'PK: prod_id', tone: 'ok' },
          bottomPill: 'prod_name'
        },
        {
          id: 'card-3nf',
          kind: 'callout-card',
          label: '3NF Sweet Spot',
          pos: POS.botRight,
          cardLines: [
            { text: '1. The key (1NF)', highlight: true },
            { text: '2. The whole key (2NF)' },
            { text: '3. Nothing but the key (3NF)' },
            { text: 'Default target for OLTP DBs' }
          ]
        }
      ],
      edges: [
        { id: 'c3-o3', from: 'cust-3', to: 'ord-3', label: '1:N' },
        { id: 'o3-i3', from: 'ord-3', to: 'items-3', label: '1:N' },
        { id: 'p3-i3', from: 'prod-3', to: 'items-3', label: '1:N' }
      ],
      flows: [
        { id: 's6-1', edgeIds: ['c3-o3', 'o3-i3'], kind: 'request', ratePerSec: 1.0 },
        { id: 's6-2', edgeIds: ['p3-i3'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 7 — BCNF (Boyce-Codd Normal Form)
    {
      step: 7,
      shortLabel: 'BCNF',
      badge: 'INSIGHT',
      title: 'BCNF: every non-trivial determinant must be a superkey',
      summary: [
        'Consider enrollment(student, subject, professor) where each student takes a subject with one professor ((student, subject) → professor), and each professor teaches ONLY ONE subject (professor → subject).',
        'It has overlapping candidate keys (student, subject) and (student, professor), so subject is prime — making it valid 3NF! Yet professor → subject fails BCNF because professor is NOT a superkey, causing anomalies until split.'
      ],
      callout: {
        kind: 'warn',
        label: 'The #1 BCNF trade-off',
        text: 'BCNF decomposition is always lossless-join, but NOT always dependency-preserving! Splitting into (professor, subject) and (student, professor) loses direct single-table enforcement of (student, subject) → professor.'
      },
      changes: [
        { op: '+', text: 'Split prof_subjects(professor, subject) — PK: professor' },
        { op: '+', text: 'Split student_profs(student, professor)' },
        { op: '~', text: 'Every determinant is now a superkey (true BCNF)' }
      ],
      metrics: [
        { id: 'form', label: 'NORMAL FORM', value: 'BCNF (3.5NF)', tone: 'good' },
        { id: 'lossless', label: 'LOSSLESS JOIN', value: 'Always yes', tone: 'good' },
        { id: 'dep-pres', label: 'PRESERVES FDs', value: 'Not always!', tone: 'warn' },
        { id: 'trap', label: 'TRIGGER', value: 'Overlap CKs', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'before-bcnf',
          kind: 'database',
          label: 'enrollment\n(3NF, NOT BCNF)',
          pos: POS.topLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'prof -> subject!', tone: 'warn' },
          bottomPill: '(stud, subj, prof)'
        },
        {
          id: 'bcnf-ps',
          kind: 'database',
          label: 'prof_subjects',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'PK: professor', tone: 'ok' },
          bottomPill: 'prof -> subject'
        },
        {
          id: 'bcnf-sp',
          kind: 'database',
          label: 'student_profs',
          pos: POS.botRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'PK: (stud, prof)', tone: 'ok' },
          bottomPill: 'FK: professor'
        },
        {
          id: 'bcnf-card',
          kind: 'callout-card',
          label: 'Why 3NF ≠ BCNF Here',
          pos: POS.botLeft,
          cardLines: [
            { text: 'CK1: (student, subject)', highlight: true },
            { text: 'CK2: (student, professor)' },
            { text: 'prof -> subject: subject prime' },
            { text: '3NF allows it; BCNF forbids!' }
          ]
        }
      ],
      edges: [
        { id: 'ps-sp', from: 'bcnf-ps', to: 'bcnf-sp', label: '1:N · FK prof' }
      ],
      flows: [
        { id: 's7-1', edgeIds: ['ps-sp'], kind: 'request', ratePerSec: 0.9 }
      ]
    },

    // STEP 8 — 4NF & 5NF (PJNF)
    {
      step: 8,
      shortLabel: '4NF & 5NF',
      badge: 'TECHNIQUE',
      title: '4NF removes multivalued dependencies; 5NF removes join dependencies',
      summary: [
        'In 4NF, a table must be in BCNF with no non-trivial multivalued dependencies (X ↠ Y) unless X is a superkey. If a course independently lists professors (course ↠ professor) and textbooks (course ↠ book), storing all 3 in one table forces a wasteful Cartesian product.',
        '5NF (Project-Join Normal Form) handles irreducible join dependencies: a table cannot be decomposed further into smaller projections that re-join losslessly without spurious tuples.'
      ],
      callout: {
        kind: 'insight',
        label: '4NF vs 1NF',
        text: '1NF removes repeating values inside ONE cell. 4NF applies when all cells are already atomic, yet two independent 1:N sets share a table and multiply rows (3 profs × 4 books = 12 rows instead of 3 + 4 = 7).'
      },
      changes: [
        { op: '-', text: 'Broke Cartesian table (course, professor, book)' },
        { op: '+', text: '4NF split: course_profs + course_books (independent MVDs)' },
        { op: '+', text: '5NF ensures lossless-join without spurious tuples' }
      ],
      metrics: [
        { id: 'mvd', label: '4NF TARGET', value: 'MVDs (X ↠ Y)', tone: 'good' },
        { id: 'jd', label: '5NF TARGET', value: 'Join Deps', tone: 'good' },
        { id: 'rows', label: '3 PROF x 4 BOOK', value: '12 → 7 rows', tone: 'good' },
        { id: 'hierarchy', label: 'STRICT ORDER', value: '5NF⊂4NF⊂BCNF', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'c-bad',
          kind: 'database',
          label: 'course_all\n(BCNF, NOT 4NF)',
          pos: POS.topLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: '12 cross rows', tone: 'warn' },
          bottomPill: 'c ↠ prof, c ↠ book'
        },
        {
          id: 'c-prof',
          kind: 'database',
          label: 'course_profs',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: '3 rows · 4NF', tone: 'ok' },
          bottomPill: 'PK: (course, prof)'
        },
        {
          id: 'c-book',
          kind: 'database',
          label: 'course_books',
          pos: POS.botRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '4 rows · 4NF', tone: 'ok' },
          bottomPill: 'PK: (course, book)'
        },
        {
          id: 'nf45-card',
          kind: 'callout-card',
          label: '4NF & 5NF Summary',
          pos: POS.botLeft,
          cardLines: [
            { text: '4NF: independent X ↠ Y & X ↠ Z', highlight: true },
            { text: 'Avoids P x B row explosion' },
            { text: '5NF (PJNF): join dependencies' },
            { text: 'Re-join must be lossless!' }
          ]
        }
      ],
      edges: [
        { id: 'cb-cp', from: 'c-bad', to: 'c-prof', style: 'dashed', label: 'project π(c,p)' },
        { id: 'cb-ck', from: 'c-bad', to: 'c-book', style: 'dashed', label: 'project π(c,b)' }
      ],
      flows: [
        { id: 's8-1', edgeIds: ['cb-cp'], kind: 'event', ratePerSec: 0.85 },
        { id: 's8-2', edgeIds: ['cb-ck'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 9 — Controlled denormalization
    {
      step: 9,
      shortLabel: 'Denorm',
      badge: 'TRADE-OFF',
      title: 'Normalize until it hurts, then denormalize selectively with guards',
      summary: [
        'Every normal form eliminates write anomalies at the cost of extra JOINs on reads. Controlled denormalization intentionally reintroduces redundancy AFTER starting from a clean 3NF model and measuring a real bottleneck.',
        'Classic valid cases include historical snapshots (freezing unit_price at checkout so catalog edits never rewrite old invoices), cached aggregates (orders.total_cents), and OLAP reporting/star schemas.'
      ],
      callout: {
        kind: 'warn',
        label: 'You now own the sync',
        text: 'Whenever you duplicate a mutable column (like order total or customer name), you take on the update-anomaly burden. Guard it with database triggers, transactional updates, or materialized views — never hope.'
      },
      completedObjectives: [0, 1, 2],
      changes: [
        { op: '+', text: 'unit_price snapshot on order_items (immutable history)' },
        { op: '+', text: 'Cached total_cents on orders (avoids SUM join)' },
        { op: '~', text: 'Documented sync mechanism: transaction or trigger' }
      ],
      metrics: [
        { id: 'read', label: 'READ SPEED', value: 'Faster', tone: 'good' },
        { id: 'write', label: 'WRITE COST', value: 'Higher sync', tone: 'warn' },
        { id: 'snap', label: 'PRICE SNAPSHOT', value: 'Domain fact', tone: 'good' },
        { id: 'rule', label: 'WHEN TO APPLY', value: 'After 3NF', tone: 'good' }
      ],
      nodes: [
        {
          id: 'oltp-3nf',
          kind: 'database',
          label: 'Clean 3NF\nSource of Truth',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '0 anomalies', tone: 'ok' }
        },
        {
          id: 'sync-guard',
          kind: 'orchestrator',
          label: 'Tx / Trigger /\nMat. View',
          pos: POS.centerHigh,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'keeps copy fresh', tone: 'warn' }
        },
        {
          id: 'read-model',
          kind: 'cache',
          label: 'Denormalized\nRead Columns',
          pos: POS.right,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'fewer JOINs', tone: 'ok' },
          bottomPill: 'total_cents, summary'
        },
        {
          id: 'denorm-card',
          kind: 'callout-card',
          label: 'Safe Denorm Cases',
          pos: POS.wideBotCenter,
          cardLines: [
            { text: '+ Historical price snapshots', highlight: true },
            { text: '+ Pre-aggregated totals' },
            { text: '+ Materialized reporting views' },
            { text: '- Never skip 3NF by laziness' }
          ]
        }
      ],
      edges: [
        { id: 'o-sg', from: 'oltp-3nf', to: 'sync-guard', label: 'on write' },
        { id: 'sg-rm', from: 'sync-guard', to: 'read-model', label: 'refresh / sync' }
      ],
      flows: [
        { id: 's9-1', edgeIds: ['o-sg', 'sg-rm'], kind: 'event', ratePerSec: 1.0 }
      ]
    },

    // STEP 10 — PLAYGROUND
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: 0NF to BCNF and Controlled Denormalization',
      summary: [
        'Choose a target normal form (0NF, 1NF, 2NF, 3NF, BCNF, or Controlled Denorm) and switch between Write-Heavy OLTP and Read-Heavy Reporting workloads.',
        'Compare table count, active anomalies, redundancy, JOIN count, and p95 latency across the entire normalization spectrum.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try these experiments',
        text: '1) Compare 0NF vs 3NF under Write-Heavy (3 active anomalies → 0) · 2) Switch to Read-Heavy at 3NF/BCNF vs Controlled Denorm · 3) Inspect 2NF to spot the leftover transitive FD.'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      metrics: [
        { id: 'tables', label: 'TABLES', value: '4 tables', tone: 'good' },
        { id: 'anomalies', label: 'ANOMALIES', value: '0', tone: 'good' },
        { id: 'redundancy', label: 'REDUNDANCY', value: 'Minimal (0%)', tone: 'good' },
        { id: 'joins', label: 'JOINS', value: '3 joins', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '6 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sb-cust',
          kind: 'database',
          label: 'customers',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PK: cust_id', tone: 'ok' },
          bottomPill: 'name, city'
        },
        {
          id: 'sb-orders',
          kind: 'database',
          label: 'orders',
          pos: POS.botLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'PK: order_id', tone: 'ok' },
          bottomPill: 'FK: cust_id'
        },
        {
          id: 'sb-items',
          kind: 'database',
          label: 'order_items',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'PK: (order, prod)', tone: 'ok' },
          bottomPill: 'qty, unit_price'
        },
        {
          id: 'sb-products',
          kind: 'database',
          label: 'products',
          pos: POS.topRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'PK: prod_id', tone: 'ok' },
          bottomPill: 'name, sku'
        },
        {
          id: 'sb-card',
          kind: 'callout-card',
          label: '3NF Status',
          pos: POS.botRight,
          cardLines: [
            { text: 'Key, whole key, only key', highlight: true },
            { text: '1 fact stored in 1 place' },
            { text: 'Fast single-row UPDATEs' },
            { text: '3 JOINs on full receipt' }
          ]
        }
      ],
      edges: [
        { id: 'e-c-o', from: 'sb-cust', to: 'sb-orders', label: '1:N' },
        { id: 'e-o-i', from: 'sb-orders', to: 'sb-items', label: '1:N' },
        { id: 'e-p-i', from: 'sb-products', to: 'sb-items', label: '1:N' }
      ],
      flows: [
        { id: 'f-co', edgeIds: ['e-c-o', 'e-o-i'], kind: 'request', ratePerSec: 1.0 },
        { id: 'f-pi', edgeIds: ['e-p-i'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    }
  ]
};
