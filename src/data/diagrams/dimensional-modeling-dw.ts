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
// x = (gx - gy) * 44, y = (gx + gy) * 23 — all nodes strictly inside x in [-300,+300], y in [-145,+145]
const POS = {
  // 2-column side-by-side comparison (2 nodes + 2 cards, >= 170px apart)
  cmpLTop: { gx: -4.12, gy: 0.42 }, // (-200, -85)
  cmpLBot: { gx: -0.42, gy: 4.12 }, // (-200, +85)
  cmpRTop: { gx: 0.42, gy: -4.12 }, // (+200, -85)
  cmpRBot: { gx: 4.12, gy: -0.42 }, // (+200, +85)

  // 3-column horizontal
  left: { gx: -2.95, gy: 2.95 }, // (-260, 0)
  center: { gx: 0.0, gy: 0.0 }, // (0, 0)
  right: { gx: 2.95, gy: -2.95 }, // (+260, 0)

  // 2x3 grid (>= 180px apart)
  g11: { gx: -4.8, gy: 0.88 }, // (-250, -90)
  g12: { gx: -1.96, gy: -1.96 }, // (0, -90)
  g13: { gx: 0.88, gy: -4.8 }, // (+250, -90)
  g21: { gx: -0.88, gy: 4.8 }, // (-250, +90)
  g22: { gx: 1.96, gy: 1.96 }, // (0, +90)
  g23: { gx: 4.8, gy: -0.88 }, // (+250, +90)

  // 5-node star / hub-and-spoke
  hub: { gx: 0.0, gy: 0.0 }, // (0, 0)
  nTL: { gx: -4.84, gy: 0.5 }, // (-235, -100)
  nTR: { gx: 0.5, gy: -4.84 }, // (+235, -100)
  nBL: { gx: -0.5, gy: 4.84 }, // (-235, +100)
  nBR: { gx: 4.84, gy: -0.5 }, // (+235, +100)

  // 3-node arc on left / right (>= 141px apart)
  lTop: { gx: -5.33, gy: -0.33 }, // (-220, -130)
  lMid: { gx: -3.13, gy: 3.13 }, // (-275, 0)
  lBot: { gx: 0.33, gy: 5.33 }, // (-220, +130)
  rTop: { gx: -0.33, gy: -5.33 }, // (+220, -130)
  rMid: { gx: 3.13, gy: -3.13 }, // (+275, 0)
  rBot: { gx: 5.33, gy: 0.33 }, // (+220, +130)

  // 6-node galaxy / dual-hub (>= 145px apart)
  hubL: { gx: -1.63, gy: 0.76 }, // (-105, -20)
  hubR: { gx: 1.74, gy: -0.65 }, // (+105, +25)
  topMid: { gx: -2.72, gy: -2.72 }, // (0, -125)
  botMid: { gx: 2.72, gy: 2.72 }, // (0, +125)

  // Sandbox positions
  sbBi: { gx: -3.07, gy: 3.07 }, // (-270, 0)
  sbEngine: { gx: -1.02, gy: 1.02 }, // (-90, 0)
  sbFact: { gx: 0.91, gy: -0.91 }, // (+80, 0)
  sbFactTop: { gx: -0.8, gy: -2.9 }, // (+92, -85)
  sbFactBot: { gx: 2.9, gy: 0.8 } // (+92, +85)
};

function computeDwSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const schema = String(state.schema ?? 'star');
  const olapEngine = String(state.olapEngine ?? 'holap');
  const scdType = String(state.scdType ?? 'scd2');

  const joinCount = schema === 'star' ? 3 : schema === 'snowflake' ? 6 : 5;
  const schemaTone = schema === 'star' ? 'good' : schema === 'galaxy' ? 'neutral' : 'warn';

  const historyValue =
    scdType === 'scd2' ? 'Full history' : scdType === 'scd1' ? 'Overwritten' : 'Current + 1 prev';
  const historyTone = scdType === 'scd2' ? 'good' : scdType === 'scd3' ? 'neutral' : 'warn';

  const scdBadge =
    scdType === 'scd2' ? 'SCD-2 · new row' : scdType === 'scd1' ? 'SCD-1 · overwrite' : 'SCD-3 · prev col';
  const scdPill =
    scdType === 'scd2' ? 'valid_from/to + current' : scdType === 'scd1' ? 'in-place update' : 'curr + prev_value';

  const baseLatencyMs = olapEngine === 'molap' ? 18 : olapEngine === 'holap' ? 45 : 210;
  const schemaLatencyMult = schema === 'star' ? 1 : schema === 'galaxy' ? 1.35 : 1.75;
  const scdLatencyAdd = scdType === 'scd2' ? 12 : 0;
  const latencyMs = Math.round(baseLatencyMs * schemaLatencyMult + scdLatencyAdd);
  const latencyValue = latencyMs >= 1000 ? `${(latencyMs / 1000).toFixed(1)} s` : `${latencyMs} ms`;
  const latencyTone = latencyMs <= 65 ? 'good' : latencyMs <= 260 ? 'warn' : 'bad';

  const engineStorage = olapEngine === 'rolap' ? '1.0×' : olapEngine === 'holap' ? '1.6×' : '2.4×';
  const storageValue =
    scdType === 'scd2'
      ? `${engineStorage} + versions`
      : schema === 'snowflake'
        ? `${engineStorage} compact`
        : engineStorage;
  const storageTone =
    olapEngine === 'molap' && scdType === 'scd2'
      ? 'warn'
      : olapEngine === 'rolap'
        ? 'good'
        : 'neutral';

  const engineLabel =
    olapEngine === 'molap'
      ? 'MOLAP\nCube Cache'
      : olapEngine === 'holap'
        ? 'HOLAP\nHybrid'
        : 'ROLAP\nSQL Engine';
  const engineKind: DiagramNodeSpec['kind'] =
    olapEngine === 'molap' ? 'cache' : olapEngine === 'holap' ? 'orchestrator' : 'server';
  const engineNodeTone: DiagramNodeSpec['tone'] =
    olapEngine === 'molap' ? 'teal' : olapEngine === 'holap' ? 'blue' : 'amber';
  const engineBadge =
    olapEngine === 'molap'
      ? 'pre-aggregated cube'
      : olapEngine === 'holap'
        ? 'cube + drill-through'
        : 'live SQL JOINs';
  const engineMeter = olapEngine === 'molap' ? 22 : olapEngine === 'holap' ? 42 : Math.min(96, 54 + joinCount * 6);

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'bi',
      kind: 'client',
      label: 'BI & SQL\nAnalysts',
      pos: POS.sbBi,
      tone: 'blue',
      status: 'healthy',
      bottomPill: 'SLICE · ROLL-UP'
    },
    {
      id: 'engine',
      kind: engineKind,
      label: engineLabel,
      pos: POS.sbEngine,
      tone: engineNodeTone,
      status: latencyMs > 300 ? 'warning' : 'healthy',
      meter: { value: engineMeter },
      badge: { text: engineBadge, tone: olapEngine === 'molap' ? 'ok' : olapEngine === 'holap' ? 'ok' : 'warn' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'bi-eng', from: 'bi', to: 'engine', bidirectional: true, label: 'OLAP query' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'sb-q',
      edgeIds: ['bi-eng'],
      kind: olapEngine === 'molap' ? 'cache-hit' : 'request',
      ratePerSec: 1.2
    }
  ];

  if (schema === 'star') {
    nodes.push(
      {
        id: 'fact-sales',
        kind: 'database',
        label: 'fact_sales\n(Grain: item)',
        pos: POS.sbFact,
        tone: 'violet',
        status: 'healthy',
        badge: { text: '3 direct FKs', tone: 'ok' }
      },
      {
        id: 'dim-customer',
        kind: 'database',
        label: 'dim_customer',
        pos: POS.rTop,
        tone: 'green',
        status: 'healthy',
        badge: { text: scdBadge, tone: scdType === 'scd2' ? 'ok' : 'neutral' },
        bottomPill: scdPill
      },
      {
        id: 'dim-product',
        kind: 'database',
        label: 'dim_product',
        pos: POS.rMid,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'denormalized', tone: 'ok' }
      },
      {
        id: 'dim-date',
        kind: 'database',
        label: 'dim_date',
        pos: POS.rBot,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'conformed dim', tone: 'ok' }
      }
    );
    edges.push(
      { id: 'eng-f', from: 'engine', to: 'fact-sales', label: olapEngine === 'molap' ? 'refresh' : 'scan', style: olapEngine === 'molap' ? 'dashed' : 'solid' },
      { id: 'f-dc', from: 'fact-sales', to: 'dim-customer' },
      { id: 'f-dp', from: 'fact-sales', to: 'dim-product' },
      { id: 'f-dd', from: 'fact-sales', to: 'dim-date' }
    );
    flows.push(
      {
        id: 'sb-f',
        edgeIds: ['eng-f', 'f-dc'],
        kind: olapEngine === 'rolap' ? 'heavy' : 'response',
        ratePerSec: olapEngine === 'molap' ? 0.35 : 0.9,
        phaseOffset: 0.3
      },
      {
        id: 'sb-dp',
        edgeIds: ['f-dp'],
        kind: 'response',
        ratePerSec: 0.75,
        phaseOffset: 0.6
      }
    );
  } else if (schema === 'snowflake') {
    nodes.push(
      {
        id: 'fact-sales',
        kind: 'database',
        label: 'fact_sales',
        pos: POS.sbFact,
        tone: 'violet',
        status: latencyMs > 300 ? 'warning' : 'healthy',
        badge: { text: '6 chained JOINs', tone: 'warn' }
      },
      {
        id: 'dim-customer',
        kind: 'database',
        label: 'dim_customer\n+ dim_city',
        pos: POS.rTop,
        tone: 'amber',
        status: 'healthy',
        badge: { text: scdBadge, tone: 'neutral' },
        bottomPill: scdPill
      },
      {
        id: 'dim-product',
        kind: 'database',
        label: 'dim_product\n+ subcat',
        pos: POS.rMid,
        tone: 'amber',
        status: 'warning',
        badge: { text: '3NF chain', tone: 'warn' }
      },
      {
        id: 'dim-date',
        kind: 'database',
        label: 'dim_date\n+ month/year',
        pos: POS.rBot,
        tone: 'amber',
        status: 'healthy',
        badge: { text: 'normalized', tone: 'neutral' }
      }
    );
    edges.push(
      { id: 'eng-f', from: 'engine', to: 'fact-sales', label: 'deep JOINs', style: olapEngine === 'molap' ? 'dashed' : 'solid' },
      { id: 'f-dc', from: 'fact-sales', to: 'dim-customer', label: '2 hops' },
      { id: 'f-dp', from: 'fact-sales', to: 'dim-product', label: '2 hops' },
      { id: 'f-dd', from: 'fact-sales', to: 'dim-date', label: '2 hops' }
    );
    flows.push(
      {
        id: 'sb-sf1',
        edgeIds: ['eng-f', 'f-dp'],
        kind: 'heavy',
        ratePerSec: olapEngine === 'molap' ? 0.35 : 0.95,
        phaseOffset: 0.25
      },
      {
        id: 'sb-sf2',
        edgeIds: ['f-dc'],
        kind: 'heavy',
        ratePerSec: 0.7,
        phaseOffset: 0.65
      }
    );
  } else {
    // galaxy (fact constellation)
    nodes.push(
      {
        id: 'fact-sales',
        kind: 'database',
        label: 'fact_sales',
        pos: POS.sbFactTop,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'Fact #1', tone: 'ok' }
      },
      {
        id: 'fact-ship',
        kind: 'database',
        label: 'fact_shipments',
        pos: POS.sbFactBot,
        tone: 'rose',
        status: 'healthy',
        badge: { text: 'Fact #2', tone: 'ok' }
      },
      {
        id: 'dim-customer',
        kind: 'database',
        label: 'dim_customer',
        pos: POS.rTop,
        tone: 'green',
        status: 'healthy',
        badge: { text: scdBadge, tone: 'ok' },
        bottomPill: scdPill
      },
      {
        id: 'dim-product',
        kind: 'database',
        label: 'dim_product',
        pos: POS.rMid,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'shared conformed', tone: 'ok' }
      },
      {
        id: 'dim-date',
        kind: 'database',
        label: 'dim_date',
        pos: POS.rBot,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'shared conformed', tone: 'ok' }
      }
    );
    edges.push(
      { id: 'eng-f1', from: 'engine', to: 'fact-sales', style: olapEngine === 'molap' ? 'dashed' : 'solid' },
      { id: 'eng-f2', from: 'engine', to: 'fact-ship', style: olapEngine === 'molap' ? 'dashed' : 'solid' },
      { id: 'f1-dc', from: 'fact-sales', to: 'dim-customer' },
      { id: 'f1-dp', from: 'fact-sales', to: 'dim-product' },
      { id: 'f2-dp', from: 'fact-ship', to: 'dim-product' },
      { id: 'f2-dd', from: 'fact-ship', to: 'dim-date' },
      { id: 'f1-dd', from: 'fact-sales', to: 'dim-date', style: 'dashed' }
    );
    flows.push(
      {
        id: 'sb-g1',
        edgeIds: ['eng-f1', 'f1-dp'],
        kind: 'event',
        ratePerSec: 0.85,
        phaseOffset: 0.2
      },
      {
        id: 'sb-g2',
        edgeIds: ['eng-f2', 'f2-dp'],
        kind: 'event',
        ratePerSec: 0.85,
        phaseOffset: 0.55
      }
    );
  }

  const metrics: MetricCardSpec[] = [
    {
      id: 'joins',
      label: 'JOINS / QUERY',
      value: `${joinCount} joins`,
      tone: schemaTone
    },
    {
      id: 'history',
      label: 'DIM HISTORY',
      value: historyValue,
      tone: historyTone
    },
    {
      id: 'latency',
      label: 'QUERY P95',
      value: latencyValue,
      tone: latencyTone
    },
    {
      id: 'storage',
      label: 'FOOTPRINT',
      value: storageValue,
      tone: storageTone
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const DIMENSIONAL_MODELING_DW_DIAGRAM: LessonDiagramSpec = {
  slug: 'dimensional-modeling-dw',
  legend: ['request', 'heavy', 'response', 'event', 'cache-hit'],
  sandbox: {
    hint: 'Combine Star/Snowflake/Galaxy schemas, ROLAP/MOLAP/HOLAP engines, and SCD Types 1–3 to inspect joins, history tracking, latency, and footprint.',
    controls: [
      {
        id: 'schema',
        kind: 'select',
        label: 'Dimensional Schema',
        defaultValue: 'star',
        options: [
          { value: 'star', label: 'Star Schema' },
          { value: 'snowflake', label: 'Snowflake Schema' },
          { value: 'galaxy', label: 'Galaxy (Constellation)' }
        ]
      },
      {
        id: 'olapEngine',
        kind: 'select',
        label: 'OLAP Engine',
        defaultValue: 'holap',
        options: [
          { value: 'rolap', label: 'ROLAP (SQL)' },
          { value: 'molap', label: 'MOLAP (Cube)' },
          { value: 'holap', label: 'HOLAP (Hybrid)' }
        ]
      },
      {
        id: 'scdType',
        kind: 'select',
        label: 'SCD Strategy',
        defaultValue: 'scd2',
        options: [
          { value: 'scd1', label: 'SCD Type 1' },
          { value: 'scd2', label: 'SCD Type 2' },
          { value: 'scd3', label: 'SCD Type 3' }
        ]
      }
    ],
    initialState: {
      schema: 'star',
      olapEngine: 'holap',
      scdType: 'scd2'
    },
    computeScene: computeDwSandbox
  },
  steps: [
    // STEP 1 — OLTP vs OLAP
    {
      step: 1,
      shortLabel: 'OLTP vs OLAP',
      badge: 'PROBLEM',
      title: 'Analytical scans collide with transactional OLTP workloads',
      summary: [
        'OLTP databases run millions of short, concurrent INSERT/UPDATE/DELETE calls on normalized 3NF tables holding current state.',
        'OLAP queries scan billions of historical rows across multi-year horizons — running them on production OLTP locks tables and spikes checkout latency.'
      ],
      callout: {
        kind: 'warn',
        label: 'Classic workload clash',
        text: 'OLTP optimizes write integrity and point lookups; OLAP optimizes bulk sequential scans, aggregations, and read-heavy decision support.'
      },
      metrics: [
        { id: 'oltp-scan', label: 'OLTP SCAN', value: '1–50 rows', tone: 'good' },
        { id: 'olap-scan', label: 'OLAP SCAN', value: '100M+ rows', tone: 'warn' },
        { id: 'norm', label: 'NORMALIZATION', value: '3NF vs Denorm', tone: 'neutral' },
        { id: 'horizon', label: 'TIME HORIZON', value: 'Days vs 5–10 yr', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'oltp-db',
          kind: 'database',
          label: 'OLTP Database\n(3NF · ACID)',
          pos: POS.cmpLTop,
          tone: 'blue',
          status: 'healthy',
          meter: { value: 38 },
          badge: { text: '10k TPS · current', tone: 'ok' }
        },
        {
          id: 'oltp-card',
          kind: 'callout-card',
          label: 'OLTP Profile',
          pos: POS.cmpLBot,
          cardLines: [
            { text: '• Short CRUD · ms latency', highlight: true },
            { text: '• 3NF avoids update anomalies' },
            { text: '• Atomic, current-day records' },
            { text: '• Users: apps, clerks, APIs' }
          ]
        },
        {
          id: 'olap-db',
          kind: 'database',
          label: 'OLAP Warehouse\n(Dimensional)',
          pos: POS.cmpRTop,
          tone: 'violet',
          status: 'healthy',
          meter: { value: 76 },
          badge: { text: 'GROUP BY · 7 yrs', tone: 'neutral' }
        },
        {
          id: 'olap-card',
          kind: 'callout-card',
          label: 'OLAP Profile',
          pos: POS.cmpRBot,
          cardLines: [
            { text: '• Few complex reads · sec/min', highlight: true },
            { text: '• Denormalized for fewer JOINs' },
            { text: '• Historical + summarized data' },
            { text: '• Users: analysts, BI, execs' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 2 — Inmon's 4 Pillars
    {
      step: 2,
      shortLabel: '4 DW Pillars',
      badge: 'SOLUTION',
      title: 'Inmon defines a Data Warehouse around four core properties',
      summary: [
        'Bill Inmon formalized the Data Warehouse as subject-oriented, integrated, time-variant, and non-volatile.',
        'Instead of mirroring every application screen, it unifies terminology, keys, and historical snapshots into a read-oriented analytical foundation.'
      ],
      callout: {
        kind: 'insight',
        label: 'Non-volatile != never changed',
        text: 'Non-volatile means end users do not run ad-hoc UPDATE/DELETE rows; the warehouse only accepts scheduled batch/CDC loads and read queries.'
      },
      changes: [
        { op: '+', text: 'Dedicated analytical Data Warehouse separated from OLTP' },
        { op: '+', text: 'Four pillars: Subject-Oriented, Integrated, Time-Variant, Non-Volatile' }
      ],
      metrics: [
        { id: 'subjects', label: 'ORGANIZATION', value: 'By Subject', tone: 'good' },
        { id: 'encoding', label: 'INTEGRATION', value: 'Unified Keys', tone: 'good' },
        { id: 'history', label: 'TIME-VARIANT', value: 'Snapshots', tone: 'good' },
        { id: 'writes', label: 'VOLATILITY', value: 'Load + Read', tone: 'good' }
      ],
      nodes: [
        {
          id: 'dw-core',
          kind: 'database',
          label: 'Enterprise\nData Warehouse',
          pos: POS.hub,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'Inmon (1992)', tone: 'ok' }
        },
        {
          id: 'p-subject',
          kind: 'callout-card',
          label: '1. Subject-Oriented',
          pos: POS.nTL,
          cardLines: [
            { text: 'Modeled on business domains:', highlight: true },
            { text: 'Customer, Sales, Claims.' },
            { text: 'Not app-specific processes.' }
          ]
        },
        {
          id: 'p-integrated',
          kind: 'callout-card',
          label: '2. Integrated',
          pos: POS.nTR,
          cardLines: [
            { text: 'Harmonizes naming & units:', highlight: true },
            { text: 'M/F, 1/0, Male -> Male.' },
            { text: 'One consistent encoding.' }
          ]
        },
        {
          id: 'p-time',
          kind: 'callout-card',
          label: '3. Time-Variant',
          pos: POS.nBL,
          cardLines: [
            { text: 'Every record carries time:', highlight: true },
            { text: '5–10 years of snapshots.' },
            { text: 'Supports trend analysis.' }
          ]
        },
        {
          id: 'p-nonvol',
          kind: 'callout-card',
          label: '4. Non-Volatile',
          pos: POS.nBR,
          cardLines: [
            { text: 'Stable once loaded:', highlight: true },
            { text: 'No user UPDATE / DELETE.' },
            { text: 'Only periodic load & access.' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 3 — Inmon vs Kimball
    {
      step: 3,
      shortLabel: 'Inmon vs Kimball',
      badge: 'TRADE-OFF',
      title: 'Top-Down 3NF EDW (Inmon) vs Bottom-Up Bus Matrix (Kimball)',
      summary: [
        'Inmon’s Corporate Information Factory builds a centralized, normalized (3NF) Enterprise DW first, then feeds dimensional Data Marts downstream.',
        'Kimball’s Bottom-Up approach delivers dimensional Data Marts (Star Schemas) iteratively per business process, linked via conformed dimensions in the Enterprise Bus Matrix.'
      ],
      callout: {
        kind: 'tip',
        label: 'Time-to-value vs enterprise rigor',
        text: 'Kimball delivers faster initial ROI with lower upfront cost; Inmon minimizes redundancy in the core EDW and enforces strict enterprise-wide consistency.'
      },
      metrics: [
        { id: 'inmon', label: 'INMON CORE', value: '3NF · Top-Down', tone: 'neutral' },
        { id: 'kimball', label: 'KIMBALL CORE', value: 'Star · Bottom-Up', tone: 'neutral' },
        { id: 'bridge', label: 'KIMBALL GLUE', value: 'Bus Matrix', tone: 'good' },
        { id: 'roi', label: 'FIRST DELIVERY', value: 'Kimball faster', tone: 'good' }
      ],
      nodes: [
        {
          id: 'inmon-node',
          kind: 'database',
          label: 'Inmon (CIF)\nTop-Down 3NF',
          pos: POS.cmpLTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'EDW -> Data Marts', tone: 'neutral' }
        },
        {
          id: 'inmon-card',
          kind: 'callout-card',
          label: 'Inmon Characteristics',
          pos: POS.cmpLBot,
          cardLines: [
            { text: '• Centralized 3NF EDW first', highlight: true },
            { text: '• Dependent Data Marts after' },
            { text: '• Single source of truth' },
            { text: '• Higher upfront cost & time' }
          ]
        },
        {
          id: 'kimball-node',
          kind: 'database',
          label: 'Kimball (Bus)\nBottom-Up Star',
          pos: POS.cmpRTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Marts -> DW union', tone: 'ok' }
        },
        {
          id: 'kimball-card',
          kind: 'callout-card',
          label: 'Kimball Characteristics',
          pos: POS.cmpRBot,
          cardLines: [
            { text: '• Dimensional Marts first', highlight: true },
            { text: '• Conformed dims + Bus Matrix' },
            { text: '• Faster incremental delivery' },
            { text: '• Needs strict dim governance' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 4 — DW Ecosystem
    {
      step: 4,
      shortLabel: 'DW Ecosystem',
      badge: 'TECHNIQUE',
      title: 'Six layers carry raw operational records to executive BI',
      summary: [
        'Data flows from heterogeneous sources into a transient Staging Area for cleansing, deduplication, and transformation (ETL) — with an optional ODS for near-real-time integrated operational queries.',
        'Curated history lands in the EDW, feeds department-focused Data Marts (Sales, Finance), and finally serves BI dashboards, OLAP cubes, and SQL analytics.'
      ],
      callout: {
        kind: 'insight',
        label: 'What is the Staging Area rule?',
        text: 'Staging is strictly back-room and off-limits to BI users; it holds raw extracts temporarily without query services or presentation guarantees.'
      },
      changes: [
        { op: '+', text: 'Added transient Staging Area (ETL back-room) and ODS' },
        { op: '+', text: 'Connected EDW -> Data Marts -> BI presentation layer' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'staging', label: 'STAGING AREA', value: 'Volatile · ETL', tone: 'neutral' },
        { id: 'ods', label: 'ODS', value: 'Current · Upd.', tone: 'neutral' },
        { id: 'edw', label: 'EDW', value: 'Historical · RO', tone: 'good' },
        { id: 'marts', label: 'DATA MARTS', value: 'Departmental', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sources',
          kind: 'server',
          label: 'Source Systems\nERP · CRM · APIs',
          pos: POS.g11,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'OLTP + files', tone: 'neutral' }
        },
        {
          id: 'staging',
          kind: 'queue',
          label: 'Staging Area\n(Transient)',
          pos: POS.g12,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'extract & clean', tone: 'warn' }
        },
        {
          id: 'ods',
          kind: 'database',
          label: 'ODS\n(Operational)',
          pos: POS.g13,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'current · NRT', tone: 'neutral' }
        },
        {
          id: 'edw',
          kind: 'database',
          label: 'EDW\n(Enterprise DW)',
          pos: POS.g23,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'long history', tone: 'ok' }
        },
        {
          id: 'marts',
          kind: 'database',
          label: 'Data Marts\nSales · Finance',
          pos: POS.g22,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Star / OLAP', tone: 'ok' }
        },
        {
          id: 'bi-layer',
          kind: 'client',
          label: 'BI Layer\nDashboards · SQL',
          pos: POS.g21,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'read-only', tone: 'ok' }
        }
      ],
      edges: [
        { id: 'src-stg', from: 'sources', to: 'staging', label: 'extract' },
        { id: 'stg-ods', from: 'staging', to: 'ods', label: 'integrate' },
        { id: 'ods-edw', from: 'ods', to: 'edw', label: 'load' },
        { id: 'edw-dm', from: 'edw', to: 'marts', label: 'publish' },
        { id: 'dm-bi', from: 'marts', to: 'bi-layer', label: 'query' }
      ],
      flows: [
        { id: 's4-f1', edgeIds: ['src-stg', 'stg-ods', 'ods-edw'], kind: 'event', ratePerSec: 0.75 },
        { id: 's4-f2', edgeIds: ['edw-dm', 'dm-bi'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.45 }
      ]
    },

    // STEP 5 — Fact Table
    {
      step: 5,
      shortLabel: 'Fact Tables',
      badge: 'INSIGHT',
      title: 'Fact tables store measurements at one strictly declared grain',
      summary: [
        'Kimball’s #1 design rule: declare the grain first — exactly what a single row represents (e.g., one scanned line item on a receipt). Never mix grains in one fact table.',
        'Each row holds foreign keys pointing to dimensions plus numeric measures classified as additive, semi-additive, non-additive — or zero measures in a factless fact table.'
      ],
      callout: {
        kind: 'warn',
        label: 'Never SUM a balance across time',
        text: 'Account balance or inventory stock is semi-additive: you can sum across branches or products, but across dates you must take an average or period-end snapshot.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'rule', label: 'RULE #1', value: 'Declare Grain', tone: 'good' },
        { id: 'keys', label: 'KEY STRUCTURE', value: 'Composite FKs', tone: 'neutral' },
        { id: 'add', label: 'ADDITIVE', value: 'Revenue, Qty', tone: 'good' },
        { id: 'semi', label: 'SEMI-ADDITIVE', value: 'Balance, Stock', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'fact-core',
          kind: 'database',
          label: 'fact_sales\nGrain: 1 line item',
          pos: POS.hub,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'FKs + Measures', tone: 'ok' },
          bottomPill: 'tall & narrow · billions rows'
        },
        {
          id: 'c-add',
          kind: 'callout-card',
          label: 'Additive Facts',
          pos: POS.nTL,
          cardLines: [
            { text: 'SUM across ALL dimensions:', highlight: true },
            { text: '• quantity_sold' },
            { text: '• net_revenue_cents' },
            { text: '• discount_amount' }
          ]
        },
        {
          id: 'c-semi',
          kind: 'callout-card',
          label: 'Semi-Additive Facts',
          pos: POS.nTR,
          cardLines: [
            { text: 'NOT summable across TIME:', highlight: true },
            { text: '• account_balance' },
            { text: '• inventory_on_hand' },
            { text: '• headcount_snapshot' }
          ]
        },
        {
          id: 'c-non',
          kind: 'callout-card',
          label: 'Non-Additive Facts',
          pos: POS.nBL,
          cardLines: [
            { text: 'Cannot SUM any dimension:', highlight: true },
            { text: '• unit_price, margin_pct' },
            { text: '• temperature, ratios' },
            { text: 'Store numerator & denom.' }
          ]
        },
        {
          id: 'c-less',
          kind: 'callout-card',
          label: 'Factless Fact Table',
          pos: POS.nBR,
          cardLines: [
            { text: 'Only FKs — no numeric col:', highlight: true },
            { text: '• student_attendance' },
            { text: '• promo_coverage' },
            { text: 'Count rows (or dummy 1).' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 6 — Dimension Tables
    {
      step: 6,
      shortLabel: 'Dimensions',
      badge: 'TECHNIQUE',
      title: 'Dimensions supply descriptive context via surrogate keys',
      summary: [
        'Dimensions are wide and shallow tables containing textual attributes used for WHERE filters, GROUP BY labels, and report headers (who, what, where, when, why).',
        'Use meaningless integer surrogate keys (SK) instead of source natural keys so you can absorb key reuse, merge multiple ERPs, and version history (SCD Type 2).'
      ],
      callout: {
        kind: 'tip',
        label: 'Role-playing dimensions save space',
        text: 'A single physical dim_date table can be joined multiple times via views as order_date, ship_date, and delivery_date without duplicating calendar rows.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'pk', label: 'PRIMARY KEY', value: 'Surrogate Key', tone: 'good' },
        { id: 'shape', label: 'TABLE SHAPE', value: 'Wide & Shallow', tone: 'neutral' },
        { id: 'role', label: 'SQL ROLE', value: 'WHERE / GROUP BY', tone: 'neutral' },
        { id: 'variants', label: 'SPECIAL TYPES', value: '4 key patterns', tone: 'good' }
      ],
      nodes: [
        {
          id: 'dim-hub',
          kind: 'database',
          label: 'dim_customer\ncustomer_sk (PK)',
          pos: POS.hub,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'SK decouples ERP', tone: 'ok' },
          bottomPill: 'keep natural_id as attr'
        },
        {
          id: 'd-conf',
          kind: 'callout-card',
          label: 'Conformed Dimension',
          pos: POS.nTL,
          cardLines: [
            { text: 'Shared across multiple facts:', highlight: true },
            { text: 'Same dim_date & dim_product' },
            { text: 'in Sales and Inventory.' },
            { text: 'Enables drill-across.' }
          ]
        },
        {
          id: 'd-deg',
          kind: 'callout-card',
          label: 'Degenerate Dimension',
          pos: POS.nTR,
          cardLines: [
            { text: 'Dim key with NO dim table:', highlight: true },
            { text: '• invoice_number, order_id' },
            { text: 'Lives directly inside the' },
            { text: 'fact table to group lines.' }
          ]
        },
        {
          id: 'd-junk',
          kind: 'callout-card',
          label: 'Junk Dimension',
          pos: POS.nBL,
          cardLines: [
            { text: 'Groups low-cardinality flags:', highlight: true },
            { text: 'is_gift, pay_method, channel.' },
            { text: 'Avoids dozens of tiny dims' },
            { text: 'cluttering the fact table.' }
          ]
        },
        {
          id: 'd-role',
          kind: 'callout-card',
          label: 'Role-Playing Dimension',
          pos: POS.nBR,
          cardLines: [
            { text: 'One table, multiple FKs:', highlight: true },
            { text: 'order_date_sk -> dim_date' },
            { text: 'ship_date_sk  -> dim_date' },
            { text: 'Exposed via SQL views.' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 7 — Star vs Snowflake vs Galaxy
    {
      step: 7,
      shortLabel: 'Schemas',
      badge: 'TRADE-OFF',
      title: 'Star, Snowflake, and Galaxy balance JOIN depth vs normalization',
      summary: [
        'Star Schema surrounds one central fact table with denormalized dimensions (only 1 JOIN per dimension), yielding fast, intuitive queries with modest disk redundancy.',
        'Snowflake normalizes dimension hierarchies into sub-tables (3NF) to save space at the cost of extra JOINs; Galaxy (Fact Constellation) links multiple fact tables through shared conformed dimensions.'
      ],
      callout: {
        kind: 'insight',
        label: 'Why Star wins in practice',
        text: 'Dimension tables typically occupy less than 5% of total DW storage, so saving space via Snowflake rarely justifies slower multi-hop JOINs and harder SQL.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'star', label: 'STAR', value: '1 fact · 1-hop', tone: 'good' },
        { id: 'snowflake', label: 'SNOWFLAKE', value: 'Normalized dims', tone: 'warn' },
        { id: 'galaxy', label: 'GALAXY', value: 'Multi-fact', tone: 'good' },
        { id: 'redund', label: 'REDUNDANCY', value: 'Star > Snowflake', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'sc-star',
          kind: 'database',
          label: 'Star Schema\n(Estrela)',
          pos: POS.g11,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'fewest JOINs', tone: 'ok' }
        },
        {
          id: 'sc-star-c',
          kind: 'callout-card',
          label: 'Star Trade-offs',
          pos: POS.g21,
          cardLines: [
            { text: '+ Fastest, simplest SQL', highlight: true },
            { text: '+ Denormalized dimensions' },
            { text: '- Controlled dim redundancy' },
            { text: 'Default choice in Kimball.' }
          ]
        },
        {
          id: 'sc-snow',
          kind: 'database',
          label: 'Snowflake\n(Floco de Neve)',
          pos: POS.g12,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'chained JOINs', tone: 'warn' }
        },
        {
          id: 'sc-snow-c',
          kind: 'callout-card',
          label: 'Snowflake Trade-offs',
          pos: POS.g22,
          cardLines: [
            { text: '+ Less dim storage bloat', highlight: true },
            { text: '+ Easier dim hierarchy edits' },
            { text: '- Extra JOINs hurt latency' },
            { text: 'prod -> subcat -> category.' }
          ]
        },
        {
          id: 'sc-gal',
          kind: 'database',
          label: 'Galaxy Schema\n(Constellation)',
          pos: POS.g13,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'shared dims', tone: 'ok' }
        },
        {
          id: 'sc-gal-c',
          kind: 'callout-card',
          label: 'Galaxy Trade-offs',
          pos: POS.g23,
          cardLines: [
            { text: '+ Multiple fact tables', highlight: true },
            { text: '+ Reuses conformed dims' },
            { text: '- Higher ETL complexity' },
            { text: 'Sales + Shipments + Stock.' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 8 — Slowly Changing Dimensions (SCD 0–6)
    {
      step: 8,
      shortLabel: 'SCD 0–6',
      badge: 'TECHNIQUE',
      title: 'Slowly Changing Dimensions decide how attribute changes keep history',
      summary: [
        'When a customer moves from Rio to São Paulo, SCD Type 1 overwrites the old city (losing history), whereas SCD Type 2 inserts a new row with a fresh surrogate key, valid_from/valid_to dates, and is_current.',
        'Type 0 freezes the original value; Type 3 keeps one previous-value column; Type 4 splits fast-changing attributes into a mini-dimension; Type 6 combines 1 + 2 + 3.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why 1 + 2 + 3 = 6',
        text: 'SCD Type 6 is a hybrid: it inserts a new row like Type 2, adds a current/previous column like Type 3, and overwrites the current_value column across all rows of that key like Type 1.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'scd1', label: 'TYPE 1', value: 'Overwrite', tone: 'warn' },
        { id: 'scd2', label: 'TYPE 2', value: 'New Row (Full)', tone: 'good' },
        { id: 'scd3', label: 'TYPE 3', value: 'New Column (1)', tone: 'neutral' },
        { id: 'scd6', label: 'TYPE 6', value: 'Hybrid 1+2+3', tone: 'good' }
      ],
      nodes: [
        {
          id: 'scd-src',
          kind: 'callout-card',
          label: 'SCD Type 0 & Type 1',
          pos: POS.g11,
          cardLines: [
            { text: 'Type 0: Retain original', highlight: true },
            { text: '  e.g. birth_date, signup_dt.' },
            { text: 'Type 1: Overwrite in place', highlight: true },
            { text: '  Fixes typos; zero history.' }
          ]
        },
        {
          id: 'scd-2',
          kind: 'callout-card',
          label: 'SCD Type 2 (Most Common)',
          pos: POS.g12,
          cardLines: [
            { text: 'Add new row + new SK:', highlight: true },
            { text: 'SK=101 Rio | 2024 | N' },
            { text: 'SK=209 SP  | 2025 | Y' },
            { text: 'Full point-in-time history.' }
          ]
        },
        {
          id: 'scd-3',
          kind: 'callout-card',
          label: 'SCD Type 3 (Limited)',
          pos: POS.g13,
          cardLines: [
            { text: 'Add previous-value column:', highlight: true },
            { text: 'city=SP | prev_city=Rio' },
            { text: 'Only current + 1 prior state.' },
            { text: 'Good for territory re-orgs.' }
          ]
        },
        {
          id: 'scd-4',
          kind: 'callout-card',
          label: 'SCD Type 4 (Mini-Dim)',
          pos: POS.g21,
          cardLines: [
            { text: 'Split volatile attributes:', highlight: true },
            { text: 'credit_score, age_band move' },
            { text: 'to dim_demographics table.' },
            { text: 'Stops Type 2 row explosion.' }
          ]
        },
        {
          id: 'scd-db',
          kind: 'database',
          label: 'SCD Engine\nMERGE Pipeline',
          pos: POS.g22,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Type 2 default', tone: 'ok' }
        },
        {
          id: 'scd-6',
          kind: 'callout-card',
          label: 'SCD Type 6 (1 + 2 + 3)',
          pos: POS.g23,
          cardLines: [
            { text: 'New row + hist + current:', highlight: true },
            { text: 'SK=101 hist=Rio curr=SP' },
            { text: 'SK=209 hist=SP  curr=SP' },
            { text: 'Supports as-was & as-is.' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 9 — OLAP Cube Operations
    {
      step: 9,
      shortLabel: 'OLAP Ops',
      badge: 'INSIGHT',
      title: 'Seven OLAP operations navigate granularity and cube axes',
      summary: [
        'Roll-up climbs a hierarchy to summarize (Day → Month → Year), while Drill-down descends into finer detail (Year → Month → Day).',
        'Slice fixes one dimension to a single value (e.g., Year = 2026), Dice selects a sub-cube across two or more dimensions, Pivot rotates axes, Drill-across joins two cubes, and Drill-through jumps to atomic source rows.'
      ],
      callout: {
        kind: 'warn',
        label: 'Slice vs Dice & Drill-across vs Drill-through',
        text: 'Slice cuts 1 dimension (reduces dimensionality by 1); Dice filters 2+ dimensions. Drill-across jumps horizontally to another fact table; Drill-through drops down to transactional detail.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'gran', label: 'GRANULARITY', value: 'Roll-up / Down', tone: 'good' },
        { id: 'filter', label: 'SUB-CUBE', value: 'Slice / Dice', tone: 'good' },
        { id: 'orient', label: 'ROTATION', value: 'Pivot (Rotate)', tone: 'neutral' },
        { id: 'jump', label: 'CROSS / DETAIL', value: 'Across / Through', tone: 'good' }
      ],
      nodes: [
        {
          id: 'cube',
          kind: 'cache',
          label: 'OLAP Cube\n(Time×Prod×Store)',
          pos: POS.hub,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'multidimensional', tone: 'ok' }
        },
        {
          id: 'op-hier',
          kind: 'callout-card',
          label: 'Roll-up & Drill-down',
          pos: POS.nTL,
          cardLines: [
            { text: 'Roll-up (Drill-up):', highlight: true },
            { text: '  City -> State -> Country' },
            { text: 'Drill-down:', highlight: true },
            { text: '  Year -> Quarter -> Day' }
          ]
        },
        {
          id: 'op-sd',
          kind: 'callout-card',
          label: 'Slice & Dice',
          pos: POS.nTR,
          cardLines: [
            { text: 'Slice: fix 1 dimension', highlight: true },
            { text: '  WHERE year = 2026 (3D->2D)' },
            { text: 'Dice: filter 2+ dims', highlight: true },
            { text: '  year IN (25,26) & reg=SE' }
          ]
        },
        {
          id: 'op-piv',
          kind: 'callout-card',
          label: 'Pivot (Rotate)',
          pos: POS.nBL,
          cardLines: [
            { text: 'Reorients presentation axes:', highlight: true },
            { text: 'Swap rows (Region) with' },
            { text: 'columns (Product).' },
            { text: 'Same data, new perspective.' }
          ]
        },
        {
          id: 'op-drill',
          kind: 'callout-card',
          label: 'Drill-across & Through',
          pos: POS.nBR,
          cardLines: [
            { text: 'Drill-across:', highlight: true },
            { text: '  Compare Sales & Budget cube' },
            { text: 'Drill-through:', highlight: true },
            { text: '  Jump to raw invoice rows' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 10 — ROLAP vs MOLAP vs HOLAP
    {
      step: 10,
      shortLabel: 'OLAP Storage',
      badge: 'TRADE-OFF',
      title: 'ROLAP, MOLAP, and HOLAP trade query speed against data volume',
      summary: [
        'ROLAP keeps data in relational tables and translates OLAP calls into dynamic SQL — scaling to petabytes with zero cube duplication, but slower on complex aggregations.',
        'MOLAP stores pre-computed aggregates in specialized multidimensional arrays for millisecond queries, while HOLAP keeps hot summaries in MOLAP and atomic detail in ROLAP.'
      ],
      callout: {
        kind: 'tip',
        label: 'Watch out for cube sparsity',
        text: 'In MOLAP, if most (Store × Product × Day) cells are empty, the array becomes sparse and requires compression and long batch rebuild windows.'
      },
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'rolap', label: 'ROLAP', value: 'Max Scale · SQL', tone: 'neutral' },
        { id: 'molap', label: 'MOLAP', value: 'Fastest · Array', tone: 'good' },
        { id: 'holap', label: 'HOLAP', value: 'Balanced Hybrid', tone: 'good' },
        { id: 'fresh', label: 'FRESHNESS', value: 'ROLAP > MOLAP', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'st-rolap',
          kind: 'database',
          label: 'ROLAP\nRelational SQL',
          pos: POS.g11,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'dynamic SQL', tone: 'neutral' }
        },
        {
          id: 'st-rolap-c',
          kind: 'callout-card',
          label: 'ROLAP Profile',
          pos: POS.g21,
          cardLines: [
            { text: '+ Huge data volumes', highlight: true },
            { text: '+ Reuses RDBMS security' },
            { text: '+ High data freshness' },
            { text: '- Slower ad-hoc JOINs' }
          ]
        },
        {
          id: 'st-molap',
          kind: 'cache',
          label: 'MOLAP\nMulti-Dim Array',
          pos: POS.g12,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'pre-aggregated', tone: 'ok' }
        },
        {
          id: 'st-molap-c',
          kind: 'callout-card',
          label: 'MOLAP Profile',
          pos: POS.g22,
          cardLines: [
            { text: '+ Fastest slice/dice (ms)', highlight: true },
            { text: '+ Rich pre-built calcs' },
            { text: '- Limited size & sparsity' },
            { text: '- Cube rebuild lag' }
          ]
        },
        {
          id: 'st-holap',
          kind: 'orchestrator',
          label: 'HOLAP\nHybrid Engine',
          pos: POS.g13,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'best of both', tone: 'ok' }
        },
        {
          id: 'st-holap-c',
          kind: 'callout-card',
          label: 'HOLAP Profile',
          pos: POS.g23,
          cardLines: [
            { text: '+ Summaries in MOLAP', highlight: true },
            { text: '+ Atomic detail in ROLAP' },
            { text: '+ Fast roll-up + drill-down' },
            { text: '- Higher admin complexity' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 11 — PLAYGROUND
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: Dimensional Schema, OLAP Engine & SCD Strategy',
      summary: [
        'Switch between Star, Snowflake, and Galaxy schemas, choose ROLAP/MOLAP/HOLAP execution, and toggle SCD Types 1, 2, or 3.',
        'Observe how JOIN count, history preservation, query p95 latency, and storage footprint shift live across the warehouse.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try these scenarios',
        text: '1) Snowflake + ROLAP vs Star + MOLAP · 2) SCD Type 1 vs Type 2 on dim_customer · 3) Galaxy sharing conformed dim_product and dim_date across two facts.'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      ...computeDwSandbox({} as LessonStepSpec, {
        schema: 'star',
        olapEngine: 'holap',
        scdType: 'scd2'
      })
    }
  ]
};
