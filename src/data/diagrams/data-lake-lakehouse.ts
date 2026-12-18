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
  // 2-column side-by-side comparison (>= 170px apart)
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

  // 5-node hub-and-spoke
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

  // Dual center stacked (>= 170px apart)
  midTop: { gx: -1.85, gy: -1.85 }, // (0, -85)
  midBot: { gx: 1.85, gy: 1.85 }, // (0, +85)

  // 4-column staggered pipeline (>= 195px apart)
  p1: { gx: -3.56, gy: 2.69 }, // (-275, -20)
  p2: { gx: 0.44, gy: 2.6 }, // (-95, +70)
  p3: { gx: -0.01, gy: -2.17 }, // (+95, -50)
  p4: { gx: 4.1, gy: -2.15 } // (+275, +45)
};

function computeLakehouseSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const platform = String(state.platform ?? 'lakehouse');
  const dataMix = String(state.dataMix ?? 'mixed');
  const governance = Boolean(state.governance ?? true);

  const isDw = platform === 'dw';
  const isLake = platform === 'lake';

  const acidValue = isLake ? 'None' : isDw ? 'Full (DBMS)' : 'Full (Delta/Iceberg)';
  const acidTone = isLake ? 'bad' : 'good';

  const costValue = isDw
    ? dataMix === 'unstructured'
      ? '$$$ ($180/TB+)'
      : '$$$ ($120/TB)'
    : isLake
      ? '$ ($23/TB)'
      : '$ ($28/TB)';
  const costTone = isDw ? 'bad' : 'good';

  const swampValue =
    isLake && !governance
      ? 'High (Data Swamp)'
      : !governance
        ? isDw
          ? 'Low (rigid schema)'
          : 'Medium (ungoverned)'
        : isLake
          ? 'Low (cataloged)'
          : 'Very Low';
  const swampTone =
    isLake && !governance
      ? 'bad'
      : !governance && !isDw
        ? 'warn'
        : 'good';

  const dwRejectsUnstructured = isDw && dataMix !== 'structured';
  const workloadsValue = isDw
    ? dataMix === 'structured'
      ? 'BI / SQL only'
      : 'BI only (blocks raw)'
    : isLake
      ? governance
        ? 'ML / Streaming / Raw'
        : 'Raw dump (fragile BI)'
      : 'BI + SQL + ML + Stream';
  const workloadsTone = isLake ? (governance ? 'neutral' : 'warn') : dwRejectsUnstructured ? 'warn' : 'good';

  const srcPill =
    dataMix === 'structured'
      ? 'SQL tables · CSV'
      : dataMix === 'unstructured'
        ? 'Images · Audio · Logs'
        : 'SQL · JSON · Images';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'sources',
      kind: 'server',
      label: 'Incoming\nData Sources',
      pos: POS.lMid,
      tone: 'stone',
      status: 'healthy',
      bottomPill: srcPill
    }
  ];

  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  if (isDw) {
    nodes.push(
      {
        id: 'store',
        kind: 'database',
        label: 'Classic\nData Warehouse',
        pos: POS.midBot,
        tone: 'violet',
        status: dwRejectsUnstructured ? 'warning' : 'healthy',
        meter: { value: dwRejectsUnstructured ? 88 : 54 },
        badge: {
          text: dwRejectsUnstructured ? 'schema rejects raw' : 'schema-on-write',
          tone: dwRejectsUnstructured ? 'danger' : 'ok'
        }
      },
      {
        id: 'catalog',
        kind: 'orchestrator',
        label: 'Catalog &\nGovernance',
        pos: POS.midTop,
        tone: governance ? 'blue' : 'stone',
        status: governance ? 'healthy' : 'idle',
        badge: { text: governance ? 'RBAC + lineage' : 'disabled', tone: governance ? 'ok' : 'warn' }
      },
      {
        id: 'bi',
        kind: 'client',
        label: 'BI & SQL\nDashboards',
        pos: POS.rTop,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'fast & reliable', tone: 'ok' }
      },
      {
        id: 'ml',
        kind: 'server',
        label: 'AI / ML &\nUnstructured',
        pos: POS.rBot,
        tone: 'rose',
        status: 'down',
        badge: { text: 'unsupported raw', tone: 'danger' }
      }
    );
    edges.push(
      { id: 's-st', from: 'sources', to: 'store', label: 'strict ETL' },
      { id: 'cat-st', from: 'catalog', to: 'store', style: governance ? 'solid' : 'dashed' },
      { id: 'st-bi', from: 'store', to: 'bi', label: 'ACID SQL' },
      { id: 'st-ml', from: 'store', to: 'ml', style: 'severed', label: 'blocked' }
    );
    flows.push(
      { id: 'f-in', edgeIds: ['s-st'], kind: 'request', ratePerSec: 1.0 },
      { id: 'f-bi', edgeIds: ['st-bi'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.35 }
    );
    if (dwRejectsUnstructured) {
      flows.push({ id: 'f-drop', edgeIds: ['s-st'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.78 });
    }
  } else if (isLake) {
    nodes.push(
      {
        id: 'store',
        kind: 'database',
        label: 'Object Storage\nS3 / ADLS / GCS',
        pos: POS.midBot,
        tone: governance ? 'teal' : 'rose',
        status: governance ? 'healthy' : 'overloaded',
        meter: { value: governance ? 42 : 95 },
        badge: {
          text: governance ? 'schema-on-read' : 'Data Swamp!',
          tone: governance ? 'neutral' : 'danger'
        },
        bottomPill: 'no ACID · raw files'
      },
      {
        id: 'catalog',
        kind: 'orchestrator',
        label: 'Catalog &\nGovernance',
        pos: POS.midTop,
        tone: governance ? 'blue' : 'rose',
        status: governance ? 'healthy' : 'down',
        badge: { text: governance ? 'metadata + zones' : 'missing catalog', tone: governance ? 'ok' : 'danger' }
      },
      {
        id: 'bi',
        kind: 'client',
        label: 'BI & SQL\nDashboards',
        pos: POS.rTop,
        tone: 'amber',
        status: governance ? 'warning' : 'overloaded',
        badge: { text: governance ? 'slow · no ACID' : 'untrusted data', tone: governance ? 'warn' : 'danger' }
      },
      {
        id: 'ml',
        kind: 'server',
        label: 'AI / ML &\nData Science',
        pos: POS.rBot,
        tone: 'green',
        status: governance ? 'healthy' : 'warning',
        badge: { text: governance ? 'native raw files' : 'noisy inputs', tone: governance ? 'ok' : 'warn' }
      }
    );
    edges.push(
      { id: 's-st', from: 'sources', to: 'store', label: 'raw ingest' },
      { id: 'cat-st', from: 'catalog', to: 'store', style: governance ? 'solid' : 'severed' },
      { id: 'st-bi', from: 'store', to: 'bi', style: 'dashed', label: 'file scan' },
      { id: 'st-ml', from: 'store', to: 'ml', label: 'raw read' }
    );
    flows.push(
      { id: 'f-in', edgeIds: ['s-st'], kind: 'event', ratePerSec: 1.2 },
      { id: 'f-ml', edgeIds: ['st-ml'], kind: governance ? 'response' : 'heavy', ratePerSec: 0.9, phaseOffset: 0.3 },
      {
        id: 'f-bi',
        edgeIds: ['st-bi'],
        kind: governance ? 'heavy' : 'fail',
        ratePerSec: 0.75,
        failAtProgress: governance ? undefined : 0.72
      }
    );
  } else {
    // lakehouse
    nodes.push(
      {
        id: 'store',
        kind: 'database',
        label: 'Lakehouse\nParquet + S3',
        pos: POS.midBot,
        tone: 'teal',
        status: 'healthy',
        meter: { value: 38 },
        badge: { text: 'Delta / Iceberg / Hudi', tone: 'ok' },
        bottomPill: 'ACID + Time Travel'
      },
      {
        id: 'catalog',
        kind: 'orchestrator',
        label: 'Metadata &\nGovernance',
        pos: POS.midTop,
        tone: governance ? 'blue' : 'amber',
        status: governance ? 'healthy' : 'warning',
        badge: { text: governance ? 'Unity / Polaris' : 'catalog off', tone: governance ? 'ok' : 'warn' }
      },
      {
        id: 'bi',
        kind: 'client',
        label: 'BI & SQL\nDashboards',
        pos: POS.rTop,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'fast ACID SQL', tone: 'ok' }
      },
      {
        id: 'ml',
        kind: 'server',
        label: 'AI / ML &\nStreaming',
        pos: POS.rBot,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'open Parquet read', tone: 'ok' }
      }
    );
    edges.push(
      { id: 's-st', from: 'sources', to: 'store', label: 'batch + stream' },
      { id: 'cat-st', from: 'catalog', to: 'store', style: governance ? 'solid' : 'dashed' },
      { id: 'st-bi', from: 'store', to: 'bi', label: 'pruned scan' },
      { id: 'st-ml', from: 'store', to: 'ml', label: 'direct API' }
    );
    flows.push(
      { id: 'f-in', edgeIds: ['s-st'], kind: 'event', ratePerSec: 1.15 },
      { id: 'f-bi', edgeIds: ['st-bi'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.3 },
      { id: 'f-ml', edgeIds: ['st-ml'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.6 }
    );
  }

  const metrics: MetricCardSpec[] = [
    { id: 'acid', label: 'ACID TX', value: acidValue, tone: acidTone },
    { id: 'cost-tb', label: 'STORAGE / TB', value: costValue, tone: costTone },
    { id: 'swamp-risk', label: 'SWAMP RISK', value: swampValue, tone: swampTone },
    { id: 'workloads', label: 'WORKLOADS', value: workloadsValue, tone: workloadsTone }
  ];

  return { nodes, edges, flows, metrics };
}

export const DATA_LAKE_LAKEHOUSE_DIAGRAM: LessonDiagramSpec = {
  slug: 'data-lake-lakehouse',
  legend: ['request', 'heavy', 'response', 'event', 'fail'],
  sandbox: {
    hint: 'Compare Classic Data Warehouse, raw Data Lake, and Lakehouse across data mixes and governance toggles to see ACID support, cost, and Data Swamp risk.',
    controls: [
      {
        id: 'platform',
        kind: 'select',
        label: 'Platform',
        defaultValue: 'lakehouse',
        options: [
          { value: 'dw', label: 'Data Warehouse' },
          { value: 'lake', label: 'Data Lake' },
          { value: 'lakehouse', label: 'Data Lakehouse' }
        ]
      },
      {
        id: 'dataMix',
        kind: 'select',
        label: 'Data Mix',
        defaultValue: 'mixed',
        options: [
          { value: 'structured', label: 'Structured Only' },
          { value: 'mixed', label: 'Mixed (SQL + JSON + Media)' },
          { value: 'unstructured', label: 'Unstructured Heavy' }
        ]
      },
      {
        id: 'governance',
        kind: 'toggle',
        label: 'Catalog & Governance',
        defaultValue: true
      }
    ],
    initialState: {
      platform: 'lakehouse',
      dataMix: 'mixed',
      governance: true
    },
    computeScene: computeLakehouseSandbox
  },
  steps: [
    // STEP 1 — Limits of classic Data Warehouses
    {
      step: 1,
      shortLabel: 'DW Limits',
      badge: 'PROBLEM',
      title: 'Classic Data Warehouses struggle with unstructured data and scale',
      summary: [
        'Traditional on-premise Data Warehouses excel at structured SQL reporting, but reject semi-structured JSON payloads and unstructured audio, video, or images without costly pre-processing.',
        'Proprietary storage formats create vendor lock-in, and coupled compute + storage forces teams to buy expensive appliance nodes just to retain cold historical data.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why compute + storage coupling hurts',
        text: 'Doubling storage for compliance archives forces you to double CPU and licensing too — even when those archived tables are queried once a quarter.'
      },
      metrics: [
        { id: 'types', label: 'DATA TYPES', value: 'Structured only', tone: 'warn' },
        { id: 'format', label: 'STORAGE', value: 'Proprietary', tone: 'bad' },
        { id: 'scaling', label: 'SCALING', value: 'Coupled CPU+Disk', tone: 'bad' },
        { id: 'ml', label: 'AI / ML READY', value: 'Poor (export req.)', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'src-sql',
          kind: 'server',
          label: 'ERP Tables\n(Structured)',
          pos: POS.lTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'fixed schema', tone: 'ok' }
        },
        {
          id: 'src-json',
          kind: 'server',
          label: 'Clickstream\n(JSON / XML)',
          pos: POS.lMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'nested events', tone: 'warn' }
        },
        {
          id: 'src-media',
          kind: 'server',
          label: 'Images, Audio\n& Raw Logs',
          pos: POS.lBot,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'unstructured', tone: 'danger' }
        },
        {
          id: 'dw-box',
          kind: 'database',
          label: 'Classic DW\nAppliance',
          pos: POS.center,
          tone: 'violet',
          status: 'overloaded',
          meter: { value: 89 },
          badge: { text: 'vendor lock-in', tone: 'danger' }
        },
        {
          id: 'lim-card',
          kind: 'callout-card',
          label: 'Classic DW Bottlenecks',
          pos: POS.rMid,
          cardLines: [
            { text: '✗ No native images/audio/logs', highlight: true },
            { text: '✗ Proprietary closed format' },
            { text: '✗ Coupled compute & storage' },
            { text: '✗ High $/TB for cold archive' }
          ]
        }
      ],
      edges: [
        { id: 'e-sql', from: 'src-sql', to: 'dw-box', label: 'ETL ok' },
        { id: 'e-json', from: 'src-json', to: 'dw-box', style: 'dashed', label: 'brittle parse' },
        { id: 'e-media', from: 'src-media', to: 'dw-box', style: 'severed', label: 'rejected' }
      ],
      flows: [
        { id: 's1-ok', edgeIds: ['e-sql'], kind: 'request', ratePerSec: 1.0 },
        { id: 's1-js', edgeIds: ['e-json'], kind: 'heavy', ratePerSec: 0.65 },
        { id: 's1-no', edgeIds: ['e-media'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.75 }
      ]
    },

    // STEP 2 — Data Lake
    {
      step: 2,
      shortLabel: 'Data Lake',
      badge: 'SOLUTION',
      title: 'Data Lakes store all raw data cheaply on open object storage',
      summary: [
        'A Data Lake lands structured tables, semi-structured JSON/XML, and unstructured images, audio, and logs in their native format on elastic object storage (Amazon S3, ADLS Gen2, GCS).',
        'Storage and compute decouple completely: teams pay pennies per GB to keep everything, spinning up Spark, Trino, or Python ML clusters only when running a job.'
      ],
      callout: {
        kind: 'insight',
        label: 'Native fidelity preserves future value',
        text: 'Because raw data is stored without lossy upfront transformations, data scientists can train new ML models later using fields that BI reports originally ignored.'
      },
      changes: [
        { op: '+', text: 'Decoupled object storage (S3 / ADLS / GCS) accepts all 3 data types' },
        { op: '+', text: 'Cost drops ~5× vs proprietary DW appliances' }
      ],
      metrics: [
        { id: 'types', label: 'DATA TYPES', value: 'All (Struct+Raw)', tone: 'good' },
        { id: 'cost', label: 'STORAGE COST', value: '~$23 / TB / mo', tone: 'good' },
        { id: 'scaling', label: 'SCALING', value: 'Decoupled', tone: 'good' },
        { id: 'acid', label: 'NATIVE ACID', value: 'None (files)', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'src-sql',
          kind: 'server',
          label: 'Structured\nERP · CSV',
          pos: POS.lTop,
          tone: 'green',
          status: 'healthy'
        },
        {
          id: 'src-json',
          kind: 'server',
          label: 'Semi-Structured\nJSON · XML',
          pos: POS.lMid,
          tone: 'blue',
          status: 'healthy'
        },
        {
          id: 'src-media',
          kind: 'server',
          label: 'Unstructured\nMedia · Logs',
          pos: POS.lBot,
          tone: 'teal',
          status: 'healthy'
        },
        {
          id: 'lake',
          kind: 'database',
          label: 'Data Lake\nS3 / ADLS / GCS',
          pos: POS.center,
          tone: 'teal',
          status: 'healthy',
          meter: { value: 28 },
          badge: { text: 'raw native files', tone: 'ok' },
          bottomPill: 'decoupled storage'
        },
        {
          id: 'eng-spark',
          kind: 'server',
          label: 'Spark / ML\nEphemeral',
          pos: POS.rTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'scale on demand', tone: 'ok' }
        },
        {
          id: 'eng-sql',
          kind: 'server',
          label: 'Trino / Athena\nSQL Engine',
          pos: POS.rBot,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'query-in-place', tone: 'neutral' }
        }
      ],
      edges: [
        { id: 'e1', from: 'src-sql', to: 'lake' },
        { id: 'e2', from: 'src-json', to: 'lake' },
        { id: 'e3', from: 'src-media', to: 'lake' },
        { id: 'e4', from: 'lake', to: 'eng-spark', label: 'raw read' },
        { id: 'e5', from: 'lake', to: 'eng-sql', label: 'scan files' }
      ],
      flows: [
        { id: 's2-1', edgeIds: ['e1', 'e4'], kind: 'event', ratePerSec: 0.9 },
        { id: 's2-2', edgeIds: ['e2', 'e5'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.35 },
        { id: 's2-3', edgeIds: ['e3'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.65 }
      ]
    },

    // STEP 3 — Schema-on-Write vs Schema-on-Read
    {
      step: 3,
      shortLabel: 'Schema Timing',
      badge: 'TRADE-OFF',
      title: 'Schema-on-Write validates on ingest; Schema-on-Read parses at query',
      summary: [
        'Data Warehouses enforce Schema-on-Write: every column, type, and constraint is defined before loading, guaranteeing clean, fast BI reads at the cost of rigid, slower ingestion pipelines.',
        'Data Lakes default to Schema-on-Read: raw files land immediately with minimal friction, and each consumer applies its own schema interpretation when reading.'
      ],
      callout: {
        kind: 'tip',
        label: 'ELT follows Schema-on-Read',
        text: 'Classic DW pairs with ETL (Transform before Load -> Schema-on-Write); Data Lakes pair with ELT (Load raw first, Transform on demand -> Schema-on-Read).'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'sow', label: 'DW TIMING', value: 'Schema-on-Write', tone: 'neutral' },
        { id: 'sor', label: 'LAKE TIMING', value: 'Schema-on-Read', tone: 'neutral' },
        { id: 'ingest', label: 'INGEST SPEED', value: 'Lake >> DW', tone: 'good' },
        { id: 'trust', label: 'READ TRUST', value: 'DW >> Raw Lake', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'sow-node',
          kind: 'database',
          label: 'Schema-on-Write\n(Data Warehouse)',
          pos: POS.cmpLTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'DDL before load', tone: 'ok' }
        },
        {
          id: 'sow-card',
          kind: 'callout-card',
          label: 'Schema-on-Write Profile',
          pos: POS.cmpLBot,
          cardLines: [
            { text: '+ Strong integrity & speed', highlight: true },
            { text: '+ Bad rows fail early' },
            { text: '- Slow to onboard new fields' },
            { text: 'Pairs with ETL pipelines.' }
          ]
        },
        {
          id: 'sor-node',
          kind: 'database',
          label: 'Schema-on-Read\n(Data Lake)',
          pos: POS.cmpRTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'parse at query', tone: 'neutral' }
        },
        {
          id: 'sor-card',
          kind: 'callout-card',
          label: 'Schema-on-Read Profile',
          pos: POS.cmpRBot,
          cardLines: [
            { text: '+ Instant raw ingestion', highlight: true },
            { text: '+ Multiple views per consumer' },
            { text: '- Corrupted rows hide until read' },
            { text: 'Pairs with ELT pipelines.' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 4 — Data Swamp
    {
      step: 4,
      shortLabel: 'Data Swamp',
      badge: 'PROBLEM',
      title: 'Without catalog and governance, a Data Lake rots into a Data Swamp',
      summary: [
        'Dumping terabytes of undocumented files into shared buckets without a data catalog, metadata, lineage, access control, or quality checks creates a Data Swamp.',
        'Analysts cannot tell which file is authoritative, broken JSON silently corrupts downstream jobs, and millions of tiny files destroy scan performance.'
      ],
      callout: {
        kind: 'warn',
        label: 'Classic exam definition',
        text: 'A Data Swamp is an unmanaged, poorly governed Data Lake lacking metadata, cataloging, and data quality — making stored data hard to find, trust, or govern.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'catalog', label: 'CATALOG', value: 'Missing', tone: 'bad' },
        { id: 'lineage', label: 'LINEAGE', value: 'Unknown', tone: 'bad' },
        { id: 'files', label: 'SMALL FILES', value: '10M+ tiny JSON', tone: 'bad' },
        { id: 'risk', label: 'STATE', value: 'Data Swamp', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'swamp-hub',
          kind: 'database',
          label: 'Ungoverned Lake\n(Data Swamp)',
          pos: POS.hub,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 96 },
          badge: { text: 'no trust · no catalog', tone: 'danger' },
          bottomPill: 'final_v2_REAL.json'
        },
        {
          id: 'sw-1',
          kind: 'callout-card',
          label: 'Missing Metadata',
          pos: POS.nTL,
          cardLines: [
            { text: 'No catalog or schema docs.', highlight: true },
            { text: 'Nobody knows what col_4' },
            { text: 'means or who owns the file.' }
          ]
        },
        {
          id: 'sw-2',
          kind: 'callout-card',
          label: 'No Data Quality',
          pos: POS.nTR,
          cardLines: [
            { text: 'Nulls, dupes & schema drift', highlight: true },
            { text: 'slip in silently during raw' },
            { text: 'ingest and break ML models.' }
          ]
        },
        {
          id: 'sw-3',
          kind: 'callout-card',
          label: 'Zero Lineage / Security',
          pos: POS.nBL,
          cardLines: [
            { text: 'Cannot trace origin or PII.', highlight: true },
            { text: 'Fails LGPD / GDPR audits' },
            { text: 'and leaks sensitive columns.' }
          ]
        },
        {
          id: 'sw-4',
          kind: 'callout-card',
          label: 'Small-Files Problem',
          pos: POS.nBR,
          cardLines: [
            { text: 'Streaming writes 10 KB files.', highlight: true },
            { text: 'S3 LIST + open overhead' },
            { text: 'dwarfs actual query compute.' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 5 — Two-Tier Architecture
    {
      step: 5,
      shortLabel: 'Two-Tier',
      badge: 'TRADE-OFF',
      title: 'Two-Tier Lake + DW solves BI trust but doubles cost and staleness',
      summary: [
        'To regain ACID reliability for BI while keeping ML on raw data, organizations adopted a Two-Tier stack: land everything in a Data Lake, then run nightly ETL to copy subsets into a Data Warehouse.',
        'The result is duplicate storage, stale DW copies lagging behind the lake, brittle ETL glue pipelines, and two separate security/governance policies to keep in sync.'
      ],
      callout: {
        kind: 'warn',
        label: 'Four chronic Two-Tier pains',
        text: '1) Reliability risk (extra ETL hop breaks) · 2) Data staleness · 3) Limited advanced analytics on the DW · 4) Double storage & governance overhead.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'copies', label: 'DATA COPIES', value: '2× (Lake + DW)', tone: 'bad' },
        { id: 'stale', label: 'FRESHNESS', value: 'Hours / Nightly', tone: 'warn' },
        { id: 'gov', label: 'GOVERNANCE', value: 'Split (2× ACL)', tone: 'bad' },
        { id: 'cost', label: 'TOTAL COST', value: 'High (2 tiers)', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'src',
          kind: 'server',
          label: 'Sources\nApps · Streams',
          pos: POS.p1,
          tone: 'stone',
          status: 'healthy'
        },
        {
          id: 'lake',
          kind: 'database',
          label: 'Tier 1: Lake\n(Raw Files)',
          pos: POS.p2,
          tone: 'teal',
          status: 'warning',
          badge: { text: 'ACL #1 · ML', tone: 'warn' }
        },
        {
          id: 'dw',
          kind: 'database',
          label: 'Tier 2: DW\n(Copy #2)',
          pos: POS.p3,
          tone: 'violet',
          status: 'warning',
          badge: { text: 'ACL #2 · stale', tone: 'warn' }
        },
        {
          id: 'bi',
          kind: 'client',
          label: 'BI Reports\n(Lagging)',
          pos: POS.p4,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'nightly copy', tone: 'warn' }
        }
      ],
      edges: [
        { id: 'e-sl', from: 'src', to: 'lake', label: 'ingest' },
        { id: 'e-ld', from: 'lake', to: 'dw', style: 'dashed', label: 'extra ETL hop' },
        { id: 'e-db', from: 'dw', to: 'bi', label: 'SQL' }
      ],
      flows: [
        { id: 's5-1', edgeIds: ['e-sl'], kind: 'event', ratePerSec: 1.0 },
        { id: 's5-2', edgeIds: ['e-ld'], kind: 'heavy', ratePerSec: 0.55, phaseOffset: 0.3 },
        { id: 's5-3', edgeIds: ['e-db'], kind: 'response', ratePerSec: 0.75, phaseOffset: 0.65 }
      ]
    },

    // STEP 6 — Open Columnar Formats
    {
      step: 6,
      shortLabel: 'Parquet / ORC',
      badge: 'TECHNIQUE',
      title: 'Columnar formats (Parquet, ORC) slash analytical I/O by 10–50×',
      summary: [
        'Row-oriented formats (CSV, JSON, Avro) store entire records sequentially — great for streaming writes, wasteful when a query reads 2 columns out of 120.',
        'Apache Parquet and ORC group values by column inside row groups with min/max statistics, enabling strong compression (dictionary/RLE/ZSTD), column pruning, and predicate pushdown.'
      ],
      callout: {
        kind: 'insight',
        label: 'Avro vs Parquet / ORC',
        text: 'Use Avro (row-oriented, compact binary with schema evolution) for Kafka streaming and write-heavy ingestion; convert to Parquet or ORC (columnar) for analytical scans.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'row', label: 'ROW-ORIENTED', value: 'CSV · JSON · Avro', tone: 'neutral' },
        { id: 'col', label: 'COLUMNAR', value: 'Parquet · ORC', tone: 'good' },
        { id: 'size', label: 'COMPRESSION', value: '5–10× smaller', tone: 'good' },
        { id: 'io', label: 'SCAN I/O', value: 'Pruned columns', tone: 'good' }
      ],
      nodes: [
        {
          id: 'fmt-row',
          kind: 'queue',
          label: 'Row Formats\nCSV · JSON · Avro',
          pos: POS.cmpLTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'reads full row', tone: 'warn' }
        },
        {
          id: 'fmt-row-c',
          kind: 'callout-card',
          label: 'Row-Oriented Trade-offs',
          pos: POS.cmpLBot,
          cardLines: [
            { text: '+ Fast append / write-heavy', highlight: true },
            { text: '+ Avro: compact + Kafka std' },
            { text: '- Reads unused columns' },
            { text: '- CSV/JSON lack schema/types' }
          ]
        },
        {
          id: 'fmt-col',
          kind: 'database',
          label: 'Columnar Formats\nParquet · ORC',
          pos: POS.cmpRTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'skip unused cols', tone: 'ok' }
        },
        {
          id: 'fmt-col-c',
          kind: 'callout-card',
          label: 'Columnar Optimizations',
          pos: POS.cmpRBot,
          cardLines: [
            { text: '+ Column pruning (read 2/120)', highlight: true },
            { text: '+ Predicate pushdown (min/max)' },
            { text: '+ RLE / Dict / ZSTD / Snappy' },
            { text: '- Slower single-row updates' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 7 — Data Lakehouse
    {
      step: 7,
      shortLabel: 'Lakehouse',
      badge: 'SOLUTION',
      title: 'A Data Lakehouse adds a transactional metadata layer atop object storage',
      summary: [
        'Instead of copying data into a separate DW, a Data Lakehouse places an open table format — Delta Lake, Apache Iceberg, or Apache Hudi — directly over Parquet/ORC files in S3/ADLS/GCS.',
        'One unified platform serves BI SQL, streaming, and ML simultaneously with ACID guarantees, open-format zero lock-in, and a single governance catalog.'
      ],
      callout: {
        kind: 'tip',
        label: 'No vendor lock-in on the data layer',
        text: 'Because tables stay as standard Parquet files + open JSON/Avro metadata logs in your own bucket, Spark, Trino, DuckDB, Flink, and Snowflake can all query the exact same copy.'
      },
      changes: [
        { op: '-', text: 'Eliminated duplicate Tier-2 DW copy and nightly glue ETL' },
        { op: '+', text: 'Added open table format layer (Delta Lake / Iceberg / Hudi)' },
        { op: '+', text: 'Unified governance catalog across BI, SQL, and ML' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'copies', label: 'DATA COPIES', value: '1× (Unified)', tone: 'good' },
        { id: 'acid', label: 'ACID TX', value: 'Yes (Open log)', tone: 'good' },
        { id: 'lockin', label: 'LOCK-IN', value: 'Open Parquet', tone: 'good' },
        { id: 'gov', label: 'GOVERNANCE', value: 'Single Catalog', tone: 'good' }
      ],
      nodes: [
        {
          id: 'src',
          kind: 'server',
          label: 'All Sources\nBatch + Stream',
          pos: POS.lMid,
          tone: 'stone',
          status: 'healthy'
        },
        {
          id: 'meta',
          kind: 'orchestrator',
          label: 'Open Table Layer\nDelta · Iceberg · Hudi',
          pos: POS.midTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'ACID + Catalog', tone: 'ok' }
        },
        {
          id: 'obj',
          kind: 'database',
          label: 'Object Storage\nS3 / ADLS (Parquet)',
          pos: POS.midBot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'single cheap copy', tone: 'ok' }
        },
        {
          id: 'bi',
          kind: 'client',
          label: 'BI & SQL\n(Trino / DuckDB)',
          pos: POS.rTop,
          tone: 'green',
          status: 'healthy'
        },
        {
          id: 'ml',
          kind: 'server',
          label: 'AI / ML & Stream\n(Spark / PyTorch)',
          pos: POS.rBot,
          tone: 'green',
          status: 'healthy'
        }
      ],
      edges: [
        { id: 'e-so', from: 'src', to: 'obj', label: 'write Parquet' },
        { id: 'e-mo', from: 'meta', to: 'obj', label: 'commit log' },
        { id: 'e-ob', from: 'obj', to: 'bi', label: 'ACID read' },
        { id: 'e-om', from: 'obj', to: 'ml', label: 'direct read' }
      ],
      flows: [
        { id: 's7-1', edgeIds: ['e-so', 'e-ob'], kind: 'response', ratePerSec: 1.0 },
        { id: 's7-2', edgeIds: ['e-so', 'e-om'], kind: 'event', ratePerSec: 1.0, phaseOffset: 0.4 }
      ]
    },

    // STEP 8 — Open Table Format Capabilities
    {
      step: 8,
      shortLabel: 'Table Features',
      badge: 'TECHNIQUE',
      title: 'Metadata logs unlock ACID, Time Travel, Schema Enforcement & Clustering',
      summary: [
        'Each commit atomically appends a new metadata entry (e.g., Delta _delta_log JSON or Iceberg manifest snapshot) listing active Parquet files — giving snapshot isolation via optimistic concurrency control (OCC).',
        'Because old Parquet files remain immutable until vacuumed/expired, you get Time Travel, MERGE/UPSERT/DELETE (LGPD right to erasure), schema enforcement/evolution, and background compaction + Z-Ordering.'
      ],
      callout: {
        kind: 'warn',
        label: 'Parquet files are still immutable!',
        text: 'An UPDATE or DELETE does not mutate bytes inside a Parquet file — Copy-on-Write (CoW) writes a new Parquet file and flips the metadata pointer; Merge-on-Read (MoR) writes a tiny delta delete file.'
      },
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'iso', label: 'ISOLATION', value: 'Snapshot / OCC', tone: 'good' },
        { id: 'tt', label: 'TIME TRAVEL', value: 'AS OF version/ts', tone: 'good' },
        { id: 'schema', label: 'SCHEMA', value: 'Enforce + Evolve', tone: 'good' },
        { id: 'layout', label: 'OPTIMIZE', value: 'Compact + Z-Order', tone: 'good' }
      ],
      nodes: [
        {
          id: 'log-hub',
          kind: 'orchestrator',
          label: 'Transaction Log\nv0 -> v1 -> v2',
          pos: POS.hub,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'atomic pointers', tone: 'ok' }
        },
        {
          id: 'cap-acid',
          kind: 'callout-card',
          label: '1. ACID & MERGE',
          pos: POS.nTL,
          cardLines: [
            { text: 'Snapshot isolation + OCC.', highlight: true },
            { text: 'Readers never see half-written' },
            { text: 'jobs. Enables UPDATE, DELETE,' },
            { text: 'and idempotent MERGE.' }
          ]
        },
        {
          id: 'cap-tt',
          kind: 'callout-card',
          label: '2. Time Travel',
          pos: POS.nTR,
          cardLines: [
            { text: 'Query historical snapshots:', highlight: true },
            { text: 'VERSION AS OF 12 or' },
            { text: 'TIMESTAMP AS OF yesterday.' },
            { text: 'Audits, rollback, ML repro.' }
          ]
        },
        {
          id: 'cap-sch',
          kind: 'callout-card',
          label: '3. Schema Guardrails',
          pos: POS.nBL,
          cardLines: [
            { text: 'Enforcement blocks bad types', highlight: true },
            { text: 'before corrupting the table.' },
            { text: 'Evolution safely adds/renames' },
            { text: 'columns when explicitly allowed.' }
          ]
        },
        {
          id: 'cap-opt',
          kind: 'callout-card',
          label: '4. Compaction & Z-Order',
          pos: POS.nBR,
          cardLines: [
            { text: 'OPTIMIZE merges tiny files', highlight: true },
            { text: 'into 128 MB–1 GB Parquet.' },
            { text: 'Z-Order / Liquid Clustering' },
            { text: 'co-locates keys for skipping.' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 9 — DW vs Lake vs Lakehouse + Data Mesh & Data Fabric
    {
      step: 9,
      shortLabel: 'Mesh & Fabric',
      badge: 'INSIGHT',
      title: 'Storage architectures vs organizational paradigms (Mesh & Fabric)',
      summary: [
        'DW, Data Lake, and Lakehouse describe where and how analytical data is stored; a Lakehouse combines DW governance/ACID with Data Lake openness and low cost.',
        'Data Mesh is a sociotechnical paradigm (domain ownership, data as a product, self-serve platform, federated governance), while Data Fabric is an architecture pattern using active metadata and AI to integrate distributed sources.'
      ],
      callout: {
        kind: 'insight',
        label: 'Mesh and Fabric are complementary to Lakehouse',
        text: 'You can implement Data Mesh domains on top of a Lakehouse platform — Mesh is about people and ownership (decentralized), whereas Fabric is about automated metadata-driven integration.'
      },
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'dw', label: 'DW', value: 'BI · Closed · $$$', tone: 'neutral' },
        { id: 'lake', label: 'DATA LAKE', value: 'Raw · No ACID · $', tone: 'neutral' },
        { id: 'lh', label: 'LAKEHOUSE', value: 'BI+ML · ACID · $', tone: 'good' },
        { id: 'mesh', label: 'MESH vs FABRIC', value: 'Org vs Metadata', tone: 'good' }
      ],
      nodes: [
        {
          id: 'c-dw',
          kind: 'callout-card',
          label: 'DW vs Lake vs Lakehouse',
          pos: POS.g11,
          cardLines: [
            { text: 'DW: struct, ACID, BI, $$$', highlight: true },
            { text: 'Lake: all, no ACID, ML, $' },
            { text: 'Lakehouse: all, ACID,', highlight: true },
            { text: '  BI + ML, open format, $' }
          ]
        },
        {
          id: 'c-mesh',
          kind: 'callout-card',
          label: 'Data Mesh (Z. Dehghani)',
          pos: POS.g12,
          cardLines: [
            { text: 'Decentralized & org-focused:', highlight: true },
            { text: '1. Domain ownership' },
            { text: '2. Data as a product' },
            { text: '3. Self-serve + fed. gov.' }
          ]
        },
        {
          id: 'c-fab',
          kind: 'callout-card',
          label: 'Data Fabric (Gartner)',
          pos: POS.g13,
          cardLines: [
            { text: 'Metadata- & tech-focused:', highlight: true },
            { text: '• Active metadata & knowledge' },
            { text: '  graph across silos' },
            { text: '• Automated AI integration' }
          ]
        },
        {
          id: 'n-lh',
          kind: 'database',
          label: 'Lakehouse\nStorage Engine',
          pos: POS.g21,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'platform layer', tone: 'ok' }
        },
        {
          id: 'n-mesh',
          kind: 'users',
          label: 'Domain Teams\n(Data Products)',
          pos: POS.g22,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'sociotechnical', tone: 'ok' }
        },
        {
          id: 'n-fab',
          kind: 'orchestrator',
          label: 'Active Metadata\nControl Plane',
          pos: POS.g23,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'automated mesh', tone: 'ok' }
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 10 — PLAYGROUND
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: DW vs Data Lake vs Lakehouse & Governance',
      summary: [
        'Switch between a classic Data Warehouse, a raw Data Lake, and a Data Lakehouse, vary the incoming data mix, and toggle Catalog & Governance.',
        'Watch ACID support, cost per TB, Data Swamp risk, and supported workloads respond immediately.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try these scenarios',
        text: '1) Data Lake with Catalog & Governance OFF (triggers Data Swamp!) · 2) Classic DW with Unstructured Heavy mix · 3) Lakehouse with Mixed data and Governance ON.'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      ...computeLakehouseSandbox({} as LessonStepSpec, {
        platform: 'lakehouse',
        dataMix: 'mixed',
        governance: true
      })
    }
  ]
};
