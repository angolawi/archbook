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
// Every simultaneous node pair stays inside x in [-300, +300], y in [-145, +145]
// and is spaced >= 135 px apart with generous margins.
const POS = {
  // 4-stage horizontal pipeline (with room above for cardTop)
  s4_1: { gx: -2.7, gy: 3.7 }, // (-281.6, +23.0)
  s4_2: { gx: -0.6, gy: 1.6 }, // (-96.8, +23.0)
  s4_3: { gx: 1.6, gy: -0.6 }, // (+96.8, +23.0)
  s4_4: { gx: 3.7, gy: -2.7 }, // (+281.6, +23.0)
  cardTop: { gx: -2.8, gy: -2.8 }, // (0.0, -128.8)

  // Centered 4-stage horizontal pipeline (no top card)
  c4_1: { gx: -3.2, gy: 3.2 }, // (-281.6, 0.0)
  c4_2: { gx: -1.1, gy: 1.1 }, // (-96.8, 0.0)
  c4_3: { gx: 1.1, gy: -1.1 }, // (+96.8, 0.0)
  c4_4: { gx: 3.2, gy: -3.2 }, // (+281.6, 0.0)

  // Step 1: Siloed sources fan-in (3 staggered left -> hub -> 2 right)
  s1Top: { gx: -4.8, gy: -0.2 }, // (-202.4, -115.0)
  s1Mid: { gx: -3.2, gy: 3.2 }, // (-281.6, 0.0)
  s1Bot: { gx: 0.2, gy: 4.8 }, // (-202.4, +115.0)
  s1Hub: { gx: 0.0, gy: 0.0 }, // (0.0, 0.0)
  s1OutTop: { gx: 0.5, gy: -4.5 }, // (+220.0, -92.0)
  s1OutBot: { gx: 4.5, gy: -0.5 }, // (+220.0, +92.0)

  // Step 4: Ingestion modes + Reverse ETL
  ingSrc: { gx: -3.2, gy: 3.2 }, // (-281.6, 0.0)
  ingBatch: { gx: -3.4, gy: -0.8 }, // (-114.4, -96.6)
  ingCdc: { gx: 0.8, gy: 3.4 }, // (-114.4, +96.6)
  ingHub: { gx: 0.8, gy: -0.8 }, // (+70.4, 0.0)
  ingBi: { gx: 1.0, gy: -5.0 }, // (+264.0, -92.0)
  ingCrm: { gx: 5.0, gy: -1.0 }, // (+264.0, +92.0)

  // Step 5 & Sandbox: Lambda split-merge (5 nodes)
  lamSrc: { gx: -3.2, gy: 3.2 }, // (-281.6, 0.0)
  lamBatch: { gx: -2.5, gy: -1.5 }, // (-44.0, -92.0)
  lamSpeed: { gx: 1.5, gy: 2.5 }, // (-44.0, +92.0)
  lamServe: { gx: 1.5, gy: -1.5 }, // (+132.0, 0.0)
  lamBi: { gx: 3.3, gy: -3.3 }, // (+290.4, 0.0)

  // Step 6: Lambda trade-offs (4 nodes + top-right callout card)
  lam6Src: { gx: -2.5, gy: 3.5 }, // (-264.0, +23.0)
  lam6Batch: { gx: -2.3, gy: -1.7 }, // (-26.4, -92.0)
  lam6Speed: { gx: 2.2, gy: 2.8 }, // (-26.4, +115.0)
  lam6Serve: { gx: 3.5, gy: -2.5 }, // (+264.0, +23.0)
  cardTopRight: { gx: -0.2, gy: -5.0 }, // (+211.2, -119.6)

  // Step 8: Kappa reprocessing (parallel v1 & v2 replay)
  kapLog: { gx: -3.2, gy: 3.2 }, // (-281.6, 0.0)
  kapV1: { gx: -3.5, gy: -0.5 }, // (-132.0, -92.0)
  kapV2: { gx: 0.5, gy: 3.5 }, // (-132.0, +92.0)
  kapTbl1: { gx: -0.5, gy: -3.5 }, // (+132.0, -92.0)
  kapTbl2: { gx: 3.5, gy: 0.5 }, // (+132.0, +92.0)
  kapBi: { gx: 3.3, gy: -3.3 } // (+290.4, 0.0)
};

function computePipelineSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const architecture = String(state.architecture ?? 'medallion');
  const freshness = String(state.freshness ?? 'streaming');
  const lateData = Boolean(state.lateData ?? false);
  const schemaDrift = Boolean(state.schemaDrift ?? false);
  const isStream = freshness === 'streaming';

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];
  let metrics: MetricCardSpec[];

  if (architecture === 'etl') {
    const broken = schemaDrift;
    nodes = [
      {
        id: 'sb-src',
        kind: 'database',
        label: 'Source\nSystems',
        pos: POS.c4_1,
        tone: 'blue',
        status: broken ? 'warning' : 'healthy',
        badge: { text: broken ? '+new_col!' : isStream ? 'CDC stream' : 'nightly dump', tone: broken ? 'warn' : 'ok' },
        bottomPill: lateData ? 'late rows!' : 'OLTP + APIs'
      },
      {
        id: 'sb-etl',
        kind: 'server',
        label: 'ETL\nStaging',
        pos: POS.c4_2,
        tone: broken ? 'rose' : 'amber',
        status: broken ? 'down' : lateData ? 'warning' : 'healthy',
        meter: { label: 'CPU', value: broken ? 0 : lateData ? 86 : 62, display: broken ? 'CRASH' : lateData ? '86%' : '62%' },
        badge: {
          text: broken ? 'Schema crash!' : lateData ? 'Window missed' : 'Transform + mask',
          tone: broken ? 'danger' : lateData ? 'warn' : 'ok'
        },
        bottomPill: broken ? 'raw dropped!' : 'pre-load LGPD'
      },
      {
        id: 'sb-dw',
        kind: 'database',
        label: 'Enterprise\nDW',
        pos: POS.c4_3,
        tone: 'violet',
        status: broken ? 'draining' : 'healthy',
        badge: { text: broken ? 'Stale data!' : 'Curated only', tone: broken ? 'danger' : 'neutral' },
        bottomPill: 'no raw copy'
      },
      {
        id: 'sb-bi',
        kind: 'users',
        label: 'BI &\nReports',
        pos: POS.c4_4,
        tone: 'green',
        status: broken ? 'warning' : 'healthy',
        badge: { text: broken ? 'Blocked' : 'SQL ready', tone: broken ? 'warn' : 'ok' },
        bottomPill: isStream ? 'min-level' : 'daily SLA'
      }
    ];
    edges = [
      { id: 'e-src-etl', from: 'sb-src', to: 'sb-etl', label: 'extract' },
      { id: 'e-etl-dw', from: 'sb-etl', to: 'sb-dw', style: broken ? 'severed' : 'solid', label: broken ? 'halted!' : 'load' },
      { id: 'e-dw-bi', from: 'sb-dw', to: 'sb-bi', style: broken ? 'dashed' : 'solid' }
    ];
    flows = broken
      ? [{ id: 'f-etl-fail', edgeIds: ['e-src-etl'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88 }]
      : [
          {
            id: 'f-etl-ok',
            edgeIds: ['e-src-etl', 'e-etl-dw', 'e-dw-bi'],
            kind: isStream ? 'event' : 'heavy',
            ratePerSec: isStream ? 1.1 : 0.45
          },
          ...(lateData
            ? [{ id: 'f-etl-late', edgeIds: ['e-src-etl'], kind: 'fail' as const, ratePerSec: 0.35, phaseOffset: 0.5, failAtProgress: 0.92 }]
            : [])
        ];
    metrics = [
      { id: 'codebases', label: 'CODEBASES', value: '1 (ETL jobs)', tone: 'good' },
      { id: 'latency', label: 'FRESHNESS', value: broken ? 'Stalled!' : isStream ? '1–5 min' : 'Hours (batch)', tone: broken ? 'bad' : isStream ? 'good' : 'warn' },
      { id: 'replay', label: 'REPLAY', value: 'Re-extract src', tone: 'bad' },
      { id: 'drift-status', label: 'SCHEMA DRIFT', value: broken ? 'Pipeline broke!' : lateData ? 'Late rows lost' : 'Strict (OK)', tone: broken ? 'bad' : lateData ? 'warn' : 'good' }
    ];
  } else if (architecture === 'elt') {
    nodes = [
      {
        id: 'sb-src',
        kind: 'database',
        label: 'Source\nSystems',
        pos: POS.c4_1,
        tone: 'blue',
        status: 'healthy',
        badge: { text: schemaDrift ? '+new_col' : isStream ? 'CDC stream' : 'batch sync', tone: schemaDrift ? 'warn' : 'ok' },
        bottomPill: lateData ? 'late events' : 'OLTP + APIs'
      },
      {
        id: 'sb-raw',
        kind: 'database',
        label: 'Raw Landing\n(DW)',
        pos: POS.c4_2,
        tone: 'amber',
        status: schemaDrift ? 'warning' : 'healthy',
        badge: { text: schemaDrift ? 'Absorbed raw ✓' : 'As-received ✓', tone: 'ok' },
        bottomPill: 'immutable JSON'
      },
      {
        id: 'sb-dbt',
        kind: 'orchestrator',
        label: 'In-Place\ndbt / SQL',
        pos: POS.c4_3,
        tone: 'teal',
        status: lateData ? 'warning' : 'healthy',
        badge: { text: lateData ? 'MERGE backfill' : 'Elastic SQL', tone: lateData ? 'warn' : 'ok' },
        bottomPill: schemaDrift ? 'map later' : 'versioned SQL'
      },
      {
        id: 'sb-bi',
        kind: 'users',
        label: 'BI &\nAnalysts',
        pos: POS.c4_4,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'Marts intact ✓', tone: 'ok' },
        bottomPill: isStream ? 'micro-batch' : 'scheduled'
      }
    ];
    edges = [
      { id: 'e-src-raw', from: 'sb-src', to: 'sb-raw', label: 'load raw' },
      { id: 'e-raw-dbt', from: 'sb-raw', to: 'sb-dbt', label: 'transform' },
      { id: 'e-dbt-bi', from: 'sb-dbt', to: 'sb-bi' }
    ];
    flows = [
      {
        id: 'f-elt-main',
        edgeIds: ['e-src-raw', 'e-raw-dbt', 'e-dbt-bi'],
        kind: isStream ? 'event' : 'heavy',
        ratePerSec: isStream ? 1.1 : 0.5
      },
      ...(lateData
        ? [{ id: 'f-elt-late', edgeIds: ['e-raw-dbt'], kind: 'compensate' as const, ratePerSec: 0.4, phaseOffset: 0.5 }]
        : [])
    ];
    metrics = [
      { id: 'codebases', label: 'CODEBASES', value: '1 (SQL / dbt)', tone: 'good' },
      { id: 'latency', label: 'FRESHNESS', value: isStream ? '1–10 min' : 'Hours (batch)', tone: isStream ? 'good' : 'warn' },
      { id: 'replay', label: 'REPLAY', value: 'SQL from raw ✓', tone: 'good' },
      { id: 'drift-status', label: 'SCHEMA DRIFT', value: schemaDrift ? 'Isolated in raw ✓' : 'No drift', tone: schemaDrift ? 'warn' : 'good' }
    ];
  } else if (architecture === 'lambda') {
    nodes = [
      {
        id: 'sb-src',
        kind: 'queue',
        label: 'Event Bus\n& Sources',
        pos: POS.lamSrc,
        tone: 'blue',
        status: 'healthy',
        badge: { text: schemaDrift ? '+new_col!' : 'dual feed', tone: schemaDrift ? 'warn' : 'ok' },
        bottomPill: lateData ? 'late events' : 'append-only'
      },
      {
        id: 'sb-batch',
        kind: 'server',
        label: 'Batch Layer\n(Spark)',
        pos: POS.lamBatch,
        tone: 'amber',
        status: schemaDrift ? 'warning' : 'healthy',
        meter: { label: 'JOB', value: schemaDrift ? 90 : 55, display: schemaDrift ? 'PATCH!' : '55%' },
        badge: { text: schemaDrift ? 'Fix batch SQL' : lateData ? 'Reconciles ✓' : 'Master dataset', tone: schemaDrift ? 'warn' : 'ok' },
        bottomPill: 'codebase #1'
      },
      {
        id: 'sb-speed',
        kind: 'server',
        label: 'Speed Layer\n(Flink)',
        pos: POS.lamSpeed,
        tone: schemaDrift ? 'rose' : 'teal',
        status: schemaDrift ? 'warning' : 'healthy',
        meter: { label: 'CPU', value: schemaDrift ? 88 : 48, display: schemaDrift ? 'PATCH!' : '48%' },
        badge: { text: schemaDrift ? 'Fix stream job' : isStream ? 'Real-time view' : 'Near-RT view', tone: schemaDrift ? 'danger' : 'ok' },
        bottomPill: 'codebase #2'
      },
      {
        id: 'sb-serve',
        kind: 'database',
        label: 'Serving\nLayer',
        pos: POS.lamServe,
        tone: 'violet',
        status: schemaDrift ? 'warning' : 'healthy',
        badge: { text: schemaDrift ? 'Drift risk!' : 'Merged views', tone: schemaDrift ? 'warn' : 'neutral' },
        bottomPill: 'batch + speed'
      },
      {
        id: 'sb-bi',
        kind: 'users',
        label: 'BI &\nApps',
        pos: POS.lamBi,
        tone: 'green',
        status: 'healthy',
        badge: { text: isStream ? 'Seconds SLA' : 'Batch SLA', tone: 'ok' },
        bottomPill: 'unified query'
      }
    ];
    edges = [
      { id: 'e-src-b', from: 'sb-src', to: 'sb-batch', label: 'master' },
      { id: 'e-src-s', from: 'sb-src', to: 'sb-speed', label: 'stream' },
      { id: 'e-b-srv', from: 'sb-batch', to: 'sb-serve' },
      { id: 'e-s-srv', from: 'sb-speed', to: 'sb-serve' },
      { id: 'e-srv-bi', from: 'sb-serve', to: 'sb-bi' }
    ];
    flows = [
      { id: 'f-lam-b', edgeIds: ['e-src-b', 'e-b-srv', 'e-srv-bi'], kind: 'heavy', ratePerSec: 0.35 },
      { id: 'f-lam-s', edgeIds: ['e-src-s', 'e-s-srv', 'e-srv-bi'], kind: schemaDrift ? 'fail' : 'event', ratePerSec: isStream ? 1.2 : 0.65, ...(schemaDrift ? { failAtProgress: 0.6 } : {}) },
      ...(lateData
        ? [{ id: 'f-lam-late', edgeIds: ['e-b-srv'], kind: 'compensate' as const, ratePerSec: 0.4, phaseOffset: 0.4 }]
        : [])
    ];
    metrics = [
      { id: 'codebases', label: 'CODEBASES', value: '2 (batch + stream)', tone: 'bad' },
      { id: 'latency', label: 'FRESHNESS', value: isStream ? '< 5 sec' : 'Hours (batch)', tone: isStream ? 'good' : 'warn' },
      { id: 'replay', label: 'REPLAY', value: 'Batch recompute', tone: 'good' },
      { id: 'drift-status', label: 'SCHEMA DRIFT', value: schemaDrift ? '2x fix + drift!' : lateData ? 'Fixed by batch' : 'Dual sync OK', tone: schemaDrift ? 'bad' : 'warn' }
    ];
  } else if (architecture === 'kappa') {
    nodes = [
      {
        id: 'sb-src',
        kind: 'database',
        label: 'Source\nSystems',
        pos: POS.c4_1,
        tone: 'blue',
        status: 'healthy',
        badge: { text: schemaDrift ? '+new_col!' : 'CDC events', tone: schemaDrift ? 'warn' : 'ok' },
        bottomPill: lateData ? 'late events' : 'append-only'
      },
      {
        id: 'sb-kafka',
        kind: 'queue',
        label: 'Kafka\nLog',
        pos: POS.c4_2,
        tone: 'amber',
        status: 'healthy',
        badge: { text: 'Offset 0..N ✓', tone: 'ok' },
        bottomPill: 'immutable log'
      },
      {
        id: 'sb-flink',
        kind: 'server',
        label: 'Flink\nEngine',
        pos: POS.c4_3,
        tone: 'teal',
        status: schemaDrift || lateData ? 'warning' : 'healthy',
        meter: { label: 'CPU', value: lateData ? 74 : 46, display: lateData ? '74%' : '46%' },
        badge: {
          text: schemaDrift ? 'Registry check' : lateData ? 'Watermarks ✓' : 'Single engine',
          tone: schemaDrift ? 'warn' : 'ok'
        },
        bottomPill: 'no batch layer'
      },
      {
        id: 'sb-serve',
        kind: 'database',
        label: 'Serving\n& BI',
        pos: POS.c4_4,
        tone: 'green',
        status: 'healthy',
        badge: { text: isStream ? 'Sub-second ✓' : 'Micro-batch', tone: 'ok' },
        bottomPill: 'atomic v2 swap'
      }
    ];
    edges = [
      { id: 'e-src-k', from: 'sb-src', to: 'sb-kafka', label: 'publish' },
      { id: 'e-k-f', from: 'sb-kafka', to: 'sb-flink', label: 'consume' },
      { id: 'e-f-srv', from: 'sb-flink', to: 'sb-serve', label: 'upsert' }
    ];
    flows = [
      {
        id: 'f-kap-main',
        edgeIds: ['e-src-k', 'e-k-f', 'e-f-srv'],
        kind: 'event',
        ratePerSec: isStream ? 1.3 : 0.65
      },
      ...(lateData
        ? [{ id: 'f-kap-late', edgeIds: ['e-k-f', 'e-f-srv'], kind: 'compensate' as const, ratePerSec: 0.4, phaseOffset: 0.5 }]
        : [])
    ];
    metrics = [
      { id: 'codebases', label: 'CODEBASES', value: '1 (stream only)', tone: 'good' },
      { id: 'latency', label: 'FRESHNESS', value: isStream ? '< 1 sec' : '1–5 min', tone: 'good' },
      { id: 'replay', label: 'REPLAY', value: 'Offset 0 + v2 ✓', tone: 'good' },
      { id: 'drift-status', label: 'SCHEMA DRIFT', value: schemaDrift ? 'Schema Registry' : lateData ? 'Watermark + DLQ' : 'No drift', tone: schemaDrift ? 'warn' : 'good' }
    ];
  } else {
    // medallion (default)
    nodes = [
      {
        id: 'sb-src',
        kind: 'database',
        label: 'Source\nSystems',
        pos: POS.c4_1,
        tone: 'blue',
        status: 'healthy',
        badge: { text: schemaDrift ? '+new_col' : isStream ? 'CDC + stream' : 'batch dump', tone: schemaDrift ? 'warn' : 'ok' },
        bottomPill: lateData ? 'late events' : 'OLTP + APIs'
      },
      {
        id: 'sb-bronze',
        kind: 'database',
        label: 'Bronze\n(Raw)',
        pos: POS.c4_2,
        tone: 'amber',
        status: schemaDrift ? 'warning' : 'healthy',
        badge: { text: schemaDrift ? 'Isolated raw ✓' : 'Append-only ✓', tone: 'ok' },
        bottomPill: '_ingested_at'
      },
      {
        id: 'sb-silver',
        kind: 'server',
        label: 'Silver\n(Cleansed)',
        pos: POS.c4_3,
        tone: 'stone',
        status: lateData ? 'warning' : 'healthy',
        badge: {
          text: lateData ? 'MERGE dedup ✓' : schemaDrift ? 'Evolve schema' : 'Validated ✓',
          tone: lateData ? 'warn' : 'ok'
        },
        bottomPill: 'quality gates'
      },
      {
        id: 'sb-gold',
        kind: 'database',
        label: 'Gold\n(Curated BI)',
        pos: POS.c4_4,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'Protected ✓', tone: 'ok' },
        bottomPill: 'star schema'
      }
    ];
    edges = [
      { id: 'e-src-br', from: 'sb-src', to: 'sb-bronze', label: 'raw' },
      { id: 'e-br-si', from: 'sb-bronze', to: 'sb-silver', label: 'MERGE' },
      { id: 'e-si-go', from: 'sb-silver', to: 'sb-gold', label: 'curate' }
    ];
    flows = [
      {
        id: 'f-med-main',
        edgeIds: ['e-src-br', 'e-br-si', 'e-si-go'],
        kind: isStream ? 'event' : 'heavy',
        ratePerSec: isStream ? 1.15 : 0.5
      },
      ...(lateData
        ? [{ id: 'f-med-late', edgeIds: ['e-br-si', 'e-si-go'], kind: 'compensate' as const, ratePerSec: 0.4, phaseOffset: 0.45 }]
        : [])
    ];
    metrics = [
      { id: 'codebases', label: 'CODEBASES', value: '1 (SQL / Spark)', tone: 'good' },
      { id: 'latency', label: 'FRESHNESS', value: isStream ? 'Sec–min' : 'Hours (batch)', tone: isStream ? 'good' : 'warn' },
      { id: 'replay', label: 'REPLAY', value: 'From Bronze ✓', tone: 'good' },
      { id: 'drift-status', label: 'SCHEMA DRIFT', value: schemaDrift ? 'Isolated in Bronze ✓' : lateData ? 'Handled via MERGE' : 'No drift', tone: schemaDrift ? 'warn' : 'good' }
    ];
  }

  return { nodes, edges, flows, metrics };
}

export const DATA_PIPELINES_ARCHITECTURES_DIAGRAM: LessonDiagramSpec = {
  slug: 'data-pipelines-architectures',
  legend: ['heavy', 'event', 'request', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch architectures, freshness, late-arriving events, and source schema drift to compare codebases, replayability, and failure isolation.',
    controls: [
      {
        id: 'architecture',
        kind: 'select',
        label: 'Architecture',
        options: [
          { value: 'etl', label: 'Classic ETL' },
          { value: 'elt', label: 'Modern ELT' },
          { value: 'lambda', label: 'Lambda' },
          { value: 'kappa', label: 'Kappa' },
          { value: 'medallion', label: 'Medallion' }
        ],
        defaultValue: 'medallion'
      },
      {
        id: 'freshness',
        kind: 'select',
        label: 'Freshness mode',
        options: [
          { value: 'batch', label: 'Batch' },
          { value: 'streaming', label: 'Streaming / Micro-batch' }
        ],
        defaultValue: 'streaming'
      },
      {
        id: 'lateData',
        kind: 'toggle',
        label: 'Late-arriving events',
        defaultValue: false
      },
      {
        id: 'schemaDrift',
        kind: 'toggle',
        label: 'Source schema drift',
        defaultValue: false
      }
    ],
    initialState: {
      architecture: 'medallion',
      freshness: 'streaming',
      lateData: false,
      schemaDrift: false
    },
    computeScene: computePipelineSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Siloed sources & integration chaos
    {
      step: 1,
      shortLabel: 'Siloed sources',
      badge: 'PROBLEM',
      title: 'Siloed operational sources break ad-hoc analytics scripts',
      summary: [
        'Modern organizations scatter data across OLTP databases, SaaS APIs, CSV drops, clickstreams, and IoT sensors — each with its own schema and cadence.',
        'Wiring fragile cron scripts directly to BI dashboards and ML models causes silent schema breaks, duplicated counts, and heavy load on production OLTP.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why pipelines exist',
        text: 'Running heavy analytical scans straight against transactional Postgres degrades checkout latency and still cannot unify APIs, files, and IoT streams.'
      },
      metrics: [
        { id: 'codebases', label: 'SCRIPTS', value: 'N×M ad-hoc', tone: 'bad' },
        { id: 'latency', label: 'FRESHNESS', value: 'Unpredictable', tone: 'bad' },
        { id: 'replay', label: 'REPLAY', value: 'None', tone: 'bad' },
        { id: 'drift-status', label: 'SCHEMA DRIFT', value: 'Silent breaks!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'src-oltp',
          kind: 'database',
          label: 'OLTP\nPostgres',
          pos: POS.s1Top,
          tone: 'blue',
          status: 'overloaded',
          badge: { text: 'heavy scans!', tone: 'danger' },
          bottomPill: 'normalized'
        },
        {
          id: 'src-api',
          kind: 'gateway',
          label: 'SaaS APIs\n& CSVs',
          pos: POS.s1Mid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'mixed schemas', tone: 'warn' },
          bottomPill: 'JSON / files'
        },
        {
          id: 'src-iot',
          kind: 'queue',
          label: 'Events &\nIoT',
          pos: POS.s1Bot,
          tone: 'teal',
          status: 'warning',
          badge: { text: 'unbounded', tone: 'warn' },
          bottomPill: 'clickstream'
        },
        {
          id: 'adhoc-hub',
          kind: 'server',
          label: 'Ad-hoc\nCron Scripts',
          pos: POS.s1Hub,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'brittle glue!', tone: 'danger' },
          bottomPill: 'no governance'
        },
        {
          id: 'out-bi',
          kind: 'users',
          label: 'BI\nDashboards',
          pos: POS.s1OutTop,
          tone: 'violet',
          status: 'warning',
          badge: { text: 'conflicting KPIs', tone: 'warn' },
          bottomPill: 'stale metrics'
        },
        {
          id: 'out-ml',
          kind: 'client',
          label: 'ML\nModels',
          pos: POS.s1OutBot,
          tone: 'stone',
          status: 'warning',
          badge: { text: 'dirty features', tone: 'warn' },
          bottomPill: 'no lineage'
        }
      ],
      edges: [
        { id: 'oltp-hub', from: 'src-oltp', to: 'adhoc-hub' },
        { id: 'api-hub', from: 'src-api', to: 'adhoc-hub' },
        { id: 'iot-hub', from: 'src-iot', to: 'adhoc-hub' },
        { id: 'hub-bi', from: 'adhoc-hub', to: 'out-bi', style: 'dashed' },
        { id: 'hub-ml', from: 'adhoc-hub', to: 'out-ml', style: 'dashed' }
      ],
      flows: [
        { id: 'f-oltp', edgeIds: ['oltp-hub', 'hub-bi'], kind: 'heavy', ratePerSec: 0.7 },
        { id: 'f-api', edgeIds: ['api-hub', 'hub-bi'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.68 },
        { id: 'f-iot', edgeIds: ['iot-hub', 'hub-ml'], kind: 'event', ratePerSec: 0.9 }
      ]
    },

    // STEP 2 — SOLUTION: Classic ETL
    {
      step: 2,
      shortLabel: 'Classic ETL',
      badge: 'SOLUTION',
      title: 'Classic ETL transforms and masks data before loading the warehouse',
      summary: [
        'In ETL (Extract → Transform → Load), an external staging server cleans, joins, and masks rows before writing them into the target Data Warehouse.',
        'It shines when target compute or storage is expensive and when compliance (LGPD / GDPR) forbids sensitive PII from ever entering the analytical store.'
      ],
      callout: {
        kind: 'insight',
        label: 'Trade-off',
        text: 'Because ETL discards unmapped fields before loading, changing a business rule or encountering a new source column often breaks the job and requires re-extracting.'
      },
      changes: [
        { op: '+', text: 'Dedicated ETL staging server executes cleaning and joins before load' },
        { op: '+', text: 'Pre-load PII masking keeps regulated columns out of the DW (LGPD)' },
        { op: '-', text: 'Raw records are discarded instead of stored inside the warehouse' }
      ],
      metrics: [
        { id: 'codebases', label: 'CODEBASES', value: '1 (ETL jobs)', tone: 'good' },
        { id: 'latency', label: 'FRESHNESS', value: 'Hours (batch)', tone: 'warn' },
        { id: 'replay', label: 'REPLAY', value: 'Re-extract src', tone: 'bad' },
        { id: 'drift-status', label: 'SCHEMA DRIFT', value: 'Fragile (breaks)', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'etl-src',
          kind: 'database',
          label: 'Source\nSystems',
          pos: POS.s4_1,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1. Extract', tone: 'ok' },
          bottomPill: 'OLTP + CSV'
        },
        {
          id: 'etl-stage',
          kind: 'server',
          label: 'ETL Staging\nServer',
          pos: POS.s4_2,
          tone: 'amber',
          status: 'warning',
          meter: { label: 'CPU', value: 78, display: '78%' },
          badge: { text: '2. Transform', tone: 'warn' },
          bottomPill: 'mask PII / LGPD'
        },
        {
          id: 'etl-dw',
          kind: 'database',
          label: 'Enterprise\nDW',
          pos: POS.s4_3,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '3. Load', tone: 'ok' },
          bottomPill: 'curated only'
        },
        {
          id: 'etl-bi',
          kind: 'users',
          label: 'BI &\nReports',
          pos: POS.s4_4,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'conformed ✓', tone: 'ok' },
          bottomPill: 'schema-on-write'
        },
        {
          id: 'etl-card',
          kind: 'callout-card',
          label: 'Classic ETL Rules',
          pos: POS.cardTop,
          tone: 'amber',
          cardLines: [
            { text: '1. Extract from source DBs/APIs' },
            { text: '2. Transform on staging server', highlight: true },
            { text: '3. Mask PII / LGPD before load' },
            { text: '4. Load curated rows into DW' },
            { text: '⚠ Raw data is discarded on load', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-ext', from: 'etl-src', to: 'etl-stage', label: 'extract' },
        { id: 'e-load', from: 'etl-stage', to: 'etl-dw', label: 'load' },
        { id: 'e-bi', from: 'etl-dw', to: 'etl-bi' }
      ],
      flows: [
        { id: 'f-etl', edgeIds: ['e-ext', 'e-load', 'e-bi'], kind: 'heavy', ratePerSec: 0.55 }
      ]
    },

    // STEP 3 — TECHNIQUE: Modern ELT
    {
      step: 3,
      shortLabel: 'Modern ELT',
      badge: 'TECHNIQUE',
      title: 'Modern ELT loads raw data fast and transforms in-place on cloud compute',
      summary: [
        'In ELT (Extract → Load → Transform), cheap cloud storage lets you ingest untouched raw payloads straight into a Data Warehouse or Lakehouse first.',
        'Elastic engines (SQL, dbt, Spark) then run version-controlled transformations in-place, preserving the full raw history for future audits and replay.'
      ],
      callout: {
        kind: 'tip',
        label: 'Exam distinction',
        text: 'ELT does NOT eliminate transformations — it moves them after loading so you leverage scalable cloud compute and keep immutable raw data for reprocessing.'
      },
      changes: [
        { op: '+', text: 'Fast raw landing into cloud DW / Lakehouse with zero pre-filtering' },
        { op: '+', text: 'In-place SQL / dbt transformations leverage elastic target compute' },
        { op: '~', text: 'PII governance moves inside the warehouse (access policies & masking)' }
      ],
      metrics: [
        { id: 'codebases', label: 'CODEBASES', value: '1 (SQL / dbt)', tone: 'good' },
        { id: 'latency', label: 'FRESHNESS', value: 'Min–hours', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'SQL from raw ✓', tone: 'good' },
        { id: 'drift-status', label: 'SCHEMA DRIFT', value: 'Absorbed raw ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'elt-src',
          kind: 'database',
          label: 'Source\nSystems',
          pos: POS.s4_1,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1. Extract', tone: 'ok' },
          bottomPill: 'as-is rows'
        },
        {
          id: 'elt-raw',
          kind: 'database',
          label: 'Raw Zone\n(Lakehouse)',
          pos: POS.s4_2,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '2. Load raw ✓', tone: 'ok' },
          bottomPill: 'schema-on-read'
        },
        {
          id: 'elt-dbt',
          kind: 'orchestrator',
          label: 'dbt / Spark\nIn-Place',
          pos: POS.s4_3,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '3. Transform', tone: 'ok' },
          bottomPill: 'elastic SQL'
        },
        {
          id: 'elt-bi',
          kind: 'users',
          label: 'BI & ML\nConsumers',
          pos: POS.s4_4,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'replayable ✓', tone: 'ok' },
          bottomPill: 'curated marts'
        },
        {
          id: 'elt-card',
          kind: 'callout-card',
          label: 'Modern ELT Rules',
          pos: POS.cardTop,
          tone: 'teal',
          cardLines: [
            { text: '1. Extract as-is (fast ingest)' },
            { text: '2. Load raw into DW / Lakehouse', highlight: true },
            { text: '3. Transform in-place (SQL/dbt)' },
            { text: '4. Raw kept for audit & replay', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-elt-1', from: 'elt-src', to: 'elt-raw', label: 'load' },
        { id: 'e-elt-2', from: 'elt-raw', to: 'elt-dbt', label: 'SQL / dbt' },
        { id: 'e-elt-3', from: 'elt-dbt', to: 'elt-bi' }
      ],
      flows: [
        { id: 'f-elt', edgeIds: ['e-elt-1', 'e-elt-2', 'e-elt-3'], kind: 'event', ratePerSec: 0.95 }
      ]
    },

    // STEP 4 — TECHNIQUE: Ingestion modes, CDC & Reverse ETL
    {
      step: 4,
      shortLabel: 'CDC & Reverse',
      badge: 'TECHNIQUE',
      title: 'Ingestion cadence: Batch, Micro-batch, CDC, and Reverse ETL',
      summary: [
        'Batch moves scheduled slices (hours), micro-batch groups tiny intervals (seconds–minutes), and streaming + CDC tails the database WAL/binlog continuously with low OLTP impact.',
        'Reverse ETL flows in the opposite direction: pushing curated warehouse segments and scores back into operational SaaS tools like CRMs and marketing platforms.'
      ],
      callout: {
        kind: 'tip',
        label: 'Direction matters',
        text: 'CDC (e.g., Debezium) captures OLTP changes INTO the lakehouse without polling SELECT queries. Reverse ETL activates curated Gold data BACK OUT to operational apps.'
      },
      changes: [
        { op: '+', text: 'CDC reads WAL/binlog to capture inserts, updates, and deletes in ms' },
        { op: '+', text: 'Batch handles bulk historical files and scheduled snapshots' },
        { op: '+', text: 'Reverse ETL syncs curated KPIs back to CRM / ERP tools' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'codebases', label: 'MODES', value: 'Batch + CDC', tone: 'good' },
        { id: 'latency', label: 'FRESHNESS', value: 'ms to hours', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Snapshot + log', tone: 'good' },
        { id: 'drift-status', label: 'ACTIVATION', value: 'Reverse ETL ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'ing-src',
          kind: 'database',
          label: 'OLTP &\nFiles',
          pos: POS.ingSrc,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'WAL + CSV', tone: 'ok' },
          bottomPill: 'source of truth'
        },
        {
          id: 'ing-batch',
          kind: 'server',
          label: 'Batch /\nMicro-batch',
          pos: POS.ingBatch,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'sec–hours', tone: 'neutral' },
          bottomPill: 'scheduled jobs'
        },
        {
          id: 'ing-cdc',
          kind: 'queue',
          label: 'CDC / Stream\n(Debezium)',
          pos: POS.ingCdc,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'real-time ✓', tone: 'ok' },
          bottomPill: 'log-based'
        },
        {
          id: 'ing-hub',
          kind: 'database',
          label: 'Lakehouse\n/ Cloud DW',
          pos: POS.ingHub,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'unified store', tone: 'ok' },
          bottomPill: 'curated tables'
        },
        {
          id: 'ing-bi',
          kind: 'users',
          label: 'BI &\nAnalytics',
          pos: POS.ingBi,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'insights', tone: 'ok' },
          bottomPill: 'dashboards'
        },
        {
          id: 'ing-crm',
          kind: 'client',
          label: 'CRM / SaaS\n(Ops)',
          pos: POS.ingCrm,
          tone: 'rose',
          status: 'healthy',
          badge: { text: 'Reverse ETL', tone: 'ok' },
          bottomPill: 'activation'
        }
      ],
      edges: [
        { id: 'e-i-b', from: 'ing-src', to: 'ing-batch', label: 'schedule' },
        { id: 'e-i-c', from: 'ing-src', to: 'ing-cdc', label: 'WAL tail' },
        { id: 'e-b-h', from: 'ing-batch', to: 'ing-hub' },
        { id: 'e-c-h', from: 'ing-cdc', to: 'ing-hub' },
        { id: 'e-h-bi', from: 'ing-hub', to: 'ing-bi', label: 'SQL' },
        { id: 'e-h-crm', from: 'ing-hub', to: 'ing-crm', label: 'Reverse ETL', style: 'dashed' }
      ],
      flows: [
        { id: 'f-i-b', edgeIds: ['e-i-b', 'e-b-h', 'e-h-bi'], kind: 'heavy', ratePerSec: 0.4 },
        { id: 'f-i-c', edgeIds: ['e-i-c', 'e-c-h', 'e-h-bi'], kind: 'event', ratePerSec: 1.15 },
        { id: 'f-i-rev', edgeIds: ['e-h-crm'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — SOLUTION: Lambda Architecture
    {
      step: 5,
      shortLabel: 'Lambda arch',
      badge: 'SOLUTION',
      title: 'Lambda Architecture pairs a Batch Layer with a low-latency Speed Layer',
      summary: [
        'Proposed by Nathan Marz, Lambda splits every incoming event into two paths: an immutable Batch Layer for exact historical batch views, and a Speed Layer for fast, recent real-time views.',
        'The Serving Layer indexes batch views and merges them with the Speed Layer at query time, giving users both low latency and eventual full accuracy.'
      ],
      callout: {
        kind: 'insight',
        label: '3 Lambda layers',
        text: 'Batch Layer (immutable master dataset + batch views) · Speed Layer (compensates for batch lag on recent data only) · Serving Layer (merges both views for queries).'
      },
      changes: [
        { op: '+', text: 'Batch Layer stores immutable master dataset and precomputes exact views' },
        { op: '+', text: 'Speed Layer serves recent incremental events with seconds latency' },
        { op: '+', text: 'Serving Layer merges batch and real-time views behind one query API' }
      ],
      metrics: [
        { id: 'codebases', label: 'CODEBASES', value: '2 (batch + stream)', tone: 'warn' },
        { id: 'latency', label: 'FRESHNESS', value: '< 5 sec', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Batch recompute', tone: 'good' },
        { id: 'drift-status', label: 'ACCURACY', value: 'Eventually exact', tone: 'good' }
      ],
      nodes: [
        {
          id: 'l-src',
          kind: 'queue',
          label: 'Immutable\nIngest Bus',
          pos: POS.lamSrc,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'all events', tone: 'ok' },
          bottomPill: 'dual dispatch'
        },
        {
          id: 'l-batch',
          kind: 'server',
          label: 'Batch Layer\n(Master DB)',
          pos: POS.lamBatch,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'exact views', tone: 'ok' },
          bottomPill: 'immutable store'
        },
        {
          id: 'l-speed',
          kind: 'server',
          label: 'Speed Layer\n(Stream)',
          pos: POS.lamSpeed,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'recent only', tone: 'ok' },
          bottomPill: 'low latency'
        },
        {
          id: 'l-serve',
          kind: 'database',
          label: 'Serving\nLayer',
          pos: POS.lamServe,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'merges views', tone: 'ok' },
          bottomPill: 'batch + speed'
        },
        {
          id: 'l-bi',
          kind: 'users',
          label: 'Queries &\nApps',
          pos: POS.lamBi,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'complete + fast', tone: 'ok' },
          bottomPill: 'unified result'
        }
      ],
      edges: [
        { id: 'e-l-b', from: 'l-src', to: 'l-batch', label: 'append' },
        { id: 'e-l-s', from: 'l-src', to: 'l-speed', label: 'stream' },
        { id: 'e-b-srv', from: 'l-batch', to: 'l-serve', label: 'batch view' },
        { id: 'e-s-srv', from: 'l-speed', to: 'l-serve', label: 'RT view' },
        { id: 'e-srv-q', from: 'l-serve', to: 'l-bi' }
      ],
      flows: [
        { id: 'f-lb', edgeIds: ['e-l-b', 'e-b-srv', 'e-srv-q'], kind: 'heavy', ratePerSec: 0.35 },
        { id: 'f-ls', edgeIds: ['e-l-s', 'e-s-srv', 'e-srv-q'], kind: 'event', ratePerSec: 1.2 }
      ]
    },

    // STEP 6 — TRADE-OFF: Lambda dual codebase & logic drift
    {
      step: 6,
      shortLabel: 'Lambda cost',
      badge: 'TRADE-OFF',
      title: 'Lambda trade-off: two codebases, logic drift, and double operations',
      summary: [
        'Although Lambda tolerates human errors via full batch recomputation, every business metric must be coded, tested, and debugged twice across two different engines.',
        'Subtle differences in timezones, nulls, or window boundaries create logic drift where live numbers disagree with next-morning batch totals.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why teams move away',
        text: 'Even with unified frameworks like Apache Beam, maintaining two distinct distributed runtimes (e.g., Spark + Flink) and merging their views doubles operational toil.'
      },
      changes: [
        { op: '~', text: 'Same KPI implemented twice: batch SQL vs streaming engine' },
        { op: '-', text: 'Logic drift causes mismatches between live and historical numbers' },
        { op: '-', text: 'Double cluster ops, monitoring, and schema-migration burden' }
      ],
      metrics: [
        { id: 'codebases', label: 'CODEBASES', value: '2 (batch + stream)', tone: 'bad' },
        { id: 'latency', label: 'FRESHNESS', value: '< 5 sec', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Full batch run', tone: 'warn' },
        { id: 'drift-status', label: 'LOGIC DRIFT', value: 'High risk!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'l6-src',
          kind: 'queue',
          label: 'Ingest\nStream',
          pos: POS.lam6Src,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1 rule change', tone: 'warn' },
          bottomPill: 'same input'
        },
        {
          id: 'l6-batch',
          kind: 'server',
          label: 'Batch Code\n(Spark SQL)',
          pos: POS.lam6Batch,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'total = 1,042', tone: 'warn' },
          bottomPill: 'repo #1'
        },
        {
          id: 'l6-speed',
          kind: 'server',
          label: 'Stream Code\n(Flink)',
          pos: POS.lam6Speed,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'total = 1,039!', tone: 'danger' },
          bottomPill: 'repo #2'
        },
        {
          id: 'l6-serve',
          kind: 'database',
          label: 'Serving\nLayer',
          pos: POS.lam6Serve,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'mismatch!', tone: 'danger' },
          bottomPill: 'complex merge'
        },
        {
          id: 'drift-card',
          kind: 'callout-card',
          label: 'Lambda Pain Points',
          pos: POS.cardTopRight,
          tone: 'rose',
          cardLines: [
            { text: 'Batch: Spark / Hive SQL (slow)' },
            { text: 'Stream: Flink / Storm (fast)' },
            { text: '2 codebases = logic drift risk', highlight: true },
            { text: '2 clusters = double ops cost', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e6-b', from: 'l6-src', to: 'l6-batch', label: 'UTC day' },
        { id: 'e6-s', from: 'l6-src', to: 'l6-speed', label: 'local window' },
        { id: 'e6-bs', from: 'l6-batch', to: 'l6-serve' },
        { id: 'e6-ss', from: 'l6-speed', to: 'l6-serve' }
      ],
      flows: [
        { id: 'f6-b', edgeIds: ['e6-b', 'e6-bs'], kind: 'heavy', ratePerSec: 0.45 },
        { id: 'f6-s', edgeIds: ['e6-s', 'e6-ss'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.9 }
      ]
    },

    // STEP 7 — SOLUTION: Kappa Architecture
    {
      step: 7,
      shortLabel: 'Kappa arch',
      badge: 'SOLUTION',
      title: 'Kappa Architecture removes the Batch Layer with a single streaming path',
      summary: [
        'Proposed by Jay Kreps (2014), Kappa treats every dataset as a stream stored in a durable, immutable distributed log such as Apache Kafka.',
        'One streaming engine (e.g., Apache Flink or Spark Structured Streaming) handles both live traffic and historical computations, eliminating the dual codebase.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Kappa = Lambda minus the Batch Layer. It works best when your event log can retain full history (e.g., Kafka tiered storage) and logic maps cleanly to streaming.'
      },
      changes: [
        { op: '-', text: 'Removed separate Batch Layer and batch-vs-speed merge logic' },
        { op: '+', text: 'Immutable distributed log (Kafka) serves as the single source of truth' },
        { op: '+', text: 'Single streaming engine maintains 1 codebase for live + history' }
      ],
      metrics: [
        { id: 'codebases', label: 'CODEBASES', value: '1 (stream only)', tone: 'good' },
        { id: 'latency', label: 'FRESHNESS', value: '< 1 sec', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Log replay ✓', tone: 'good' },
        { id: 'drift-status', label: 'LOGIC DRIFT', value: 'Eliminated ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'k-src',
          kind: 'database',
          label: 'Source\nSystems',
          pos: POS.s4_1,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'events / CDC', tone: 'ok' },
          bottomPill: 'producers'
        },
        {
          id: 'k-log',
          kind: 'queue',
          label: 'Kafka\nEvent Log',
          pos: POS.s4_2,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'immutable ✓', tone: 'ok' },
          bottomPill: 'long retention'
        },
        {
          id: 'k-eng',
          kind: 'server',
          label: 'Flink / Spark\nStreaming',
          pos: POS.s4_3,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '1 codebase ✓', tone: 'ok' },
          bottomPill: 'single engine'
        },
        {
          id: 'k-srv',
          kind: 'database',
          label: 'Serving\nStore',
          pos: POS.s4_4,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'no merge ✓', tone: 'ok' },
          bottomPill: 'BI & apps'
        },
        {
          id: 'kappa-card',
          kind: 'callout-card',
          label: 'Kappa Core Principle',
          pos: POS.cardTop,
          tone: 'teal',
          cardLines: [
            { text: 'Single source: immutable log', highlight: true },
            { text: '1 engine: Flink / Spark Stream' },
            { text: 'Batch = bounded stream replay' },
            { text: 'No batch-vs-stream logic drift', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-k1', from: 'k-src', to: 'k-log', label: 'append' },
        { id: 'e-k2', from: 'k-log', to: 'k-eng', label: 'consume' },
        { id: 'e-k3', from: 'k-eng', to: 'k-srv', label: 'upsert' }
      ],
      flows: [
        { id: 'f-k', edgeIds: ['e-k1', 'e-k2', 'e-k3'], kind: 'event', ratePerSec: 1.25 }
      ]
    },

    // STEP 8 — TECHNIQUE: Kappa Reprocessing
    {
      step: 8,
      shortLabel: 'Kappa replay',
      badge: 'TECHNIQUE',
      title: 'Kappa reprocessing replays from offset 0 into a parallel v2 job',
      summary: [
        'When you fix a bug or change a metric in Kappa, you spin up a new v2 streaming job in parallel, reading the retained Kafka topic from offset 0 into a brand-new serving table.',
        'Once v2 catches up to the live tail alongside v1, readers perform an atomic swap to table v2, and the old v1 job and table are retired with zero downtime.'
      ],
      callout: {
        kind: 'tip',
        label: 'Zero-downtime blue/green replay',
        text: 'Never overwrite table v1 in place during a replay — partial backfills corrupt dashboards. Parallel v2 + atomic view/alias swap guarantees clean cutover.'
      },
      changes: [
        { op: '+', text: 'Launch parallel v2 stream job reading topic from offset 0' },
        { op: '+', text: 'Write recomputed state to an isolated serving table v2' },
        { op: '~', text: 'Atomic cutover redirects BI/apps to v2; retire v1 cleanly' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'codebases', label: 'CODEBASES', value: '1 (v2 replaces v1)', tone: 'good' },
        { id: 'latency', label: 'DOWNTIME', value: '0 s (atomic)', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Offset 0 → tail', tone: 'good' },
        { id: 'drift-status', label: 'CUTOVER', value: 'Alias swap ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'kr-log',
          kind: 'queue',
          label: 'Kafka\nTopic',
          pos: POS.kapLog,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'offset 0..N', tone: 'ok' },
          bottomPill: 'tiered storage'
        },
        {
          id: 'kr-v1',
          kind: 'server',
          label: 'Stream Job\nv1 (old)',
          pos: POS.kapV1,
          tone: 'stone',
          status: 'draining',
          badge: { text: 'retiring', tone: 'neutral' },
          bottomPill: 'group-v1'
        },
        {
          id: 'kr-v2',
          kind: 'server',
          label: 'Stream Job\nv2 (new)',
          pos: POS.kapV2,
          tone: 'teal',
          status: 'healthy',
          meter: { label: 'LAG', value: 96, display: '96%' },
          badge: { text: 'replaying ✓', tone: 'ok' },
          bottomPill: 'offset = 0'
        },
        {
          id: 'kr-t1',
          kind: 'database',
          label: 'Table\nv1',
          pos: POS.kapTbl1,
          tone: 'stone',
          status: 'draining',
          badge: { text: 'old alias', tone: 'neutral' },
          bottomPill: 'drop after swap'
        },
        {
          id: 'kr-t2',
          kind: 'database',
          label: 'Table\nv2',
          pos: POS.kapTbl2,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'ACTIVE ✓', tone: 'ok' },
          bottomPill: 'clean state'
        },
        {
          id: 'kr-bi',
          kind: 'users',
          label: 'BI &\nApps',
          pos: POS.kapBi,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'atomic swap', tone: 'ok' },
          bottomPill: 'reads v2'
        }
      ],
      edges: [
        { id: 'e-r-v1', from: 'kr-log', to: 'kr-v1', style: 'dashed', label: 'tail' },
        { id: 'e-r-v2', from: 'kr-log', to: 'kr-v2', label: 'offset 0' },
        { id: 'e-v1-t1', from: 'kr-v1', to: 'kr-t1', style: 'dashed' },
        { id: 'e-v2-t2', from: 'kr-v2', to: 'kr-t2', label: 'backfill' },
        { id: 'e-t1-bi', from: 'kr-t1', to: 'kr-bi', style: 'severed' },
        { id: 'e-t2-bi', from: 'kr-t2', to: 'kr-bi', label: 'swap ✓' }
      ],
      flows: [
        { id: 'f-r-v2', edgeIds: ['e-r-v2', 'e-v2-t2', 'e-t2-bi'], kind: 'compensate', ratePerSec: 1.2 },
        { id: 'f-r-v1', edgeIds: ['e-r-v1', 'e-v1-t1'], kind: 'event', ratePerSec: 0.35 }
      ]
    },

    // STEP 9 — TECHNIQUE: Medallion — Bronze Layer
    {
      step: 9,
      shortLabel: 'Bronze (Raw)',
      badge: 'TECHNIQUE',
      title: 'Medallion — Bronze Layer: append-only raw landing zone',
      summary: [
        'Popularized by Lakehouse architectures (Delta Lake, Iceberg, Hudi), Medallion organizes data into three progressive quality tiers: Bronze, Silver, and Gold.',
        'Bronze stores data exactly as received in an append-only, immutable zone — adding only ingestion metadata (_ingested_at, _source, _batch_id) for auditability and replay.'
      ],
      callout: {
        kind: 'warn',
        label: 'Never drop or mutate Bronze',
        text: 'Do not filter out rows, deduplicate, or apply business KPIs in Bronze. Keeping raw records intact guarantees you can fix bugs and replay Silver/Gold anytime.'
      },
      changes: [
        { op: '+', text: 'Append-only Bronze landing tables store source payloads verbatim' },
        { op: '+', text: 'Adds audit metadata: _ingested_at, _source, and _batch_id' },
        { op: '+', text: 'Isolates upstream schema drift without crashing downstream marts' }
      ],
      metrics: [
        { id: 'codebases', label: 'LAYER', value: '1 / 3 · Bronze', tone: 'neutral' },
        { id: 'latency', label: 'WRITE MODE', value: 'Append-only', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Full history ✓', tone: 'good' },
        { id: 'drift-status', label: 'SCHEMA DRIFT', value: 'Isolated here ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'm-src',
          kind: 'database',
          label: 'Sources &\nStreams',
          pos: POS.s4_1,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'batch + CDC', tone: 'ok' },
          bottomPill: 'untrusted raw'
        },
        {
          id: 'm-bronze',
          kind: 'database',
          label: 'Bronze\n(Raw)',
          pos: POS.s4_2,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'APPEND-ONLY ✓', tone: 'ok' },
          bottomPill: '+_ingested_at'
        },
        {
          id: 'm-silver',
          kind: 'database',
          label: 'Silver\n(Cleansed)',
          pos: POS.s4_3,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'next tier', tone: 'neutral' },
          bottomPill: 'conformed'
        },
        {
          id: 'm-gold',
          kind: 'database',
          label: 'Gold\n(Curated)',
          pos: POS.s4_4,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'final tier', tone: 'neutral' },
          bottomPill: 'BI & ML'
        },
        {
          id: 'bronze-card',
          kind: 'callout-card',
          label: 'Bronze Table Contract',
          pos: POS.cardTop,
          tone: 'amber',
          cardLines: [
            { text: 'Mode: append-only (immutable)', highlight: true },
            { text: 'Schema: raw / as-received' },
            { text: 'Meta: _ingested_at, _source' },
            { text: 'Use: audit trail & full replay', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-m-sb', from: 'm-src', to: 'm-bronze', label: 'raw ingest' },
        { id: 'e-m-bs', from: 'm-bronze', to: 'm-silver', style: 'dashed' },
        { id: 'e-m-sg', from: 'm-silver', to: 'm-gold', style: 'dashed' }
      ],
      flows: [
        { id: 'f-m-br', edgeIds: ['e-m-sb'], kind: 'event', ratePerSec: 1.15 }
      ]
    },

    // STEP 10 — TECHNIQUE: Medallion — Silver Layer
    {
      step: 10,
      shortLabel: 'Silver (Clean)',
      badge: 'TECHNIQUE',
      title: 'Medallion — Silver Layer: cleansed, deduplicated, and conformed',
      summary: [
        'Silver reads from Bronze and transforms raw records into an enterprise-wide single source of truth via deduplication (ROW_NUMBER), strict typing, and schema enforcement.',
        'Quality gates route malformed rows to a quarantine table, while conformed keys and Slowly Changing Dimensions (SCD Type 2) keep entities consistent across domains.'
      ],
      callout: {
        kind: 'tip',
        label: 'Idempotent upserts',
        text: 'Use MERGE (upsert) into Silver keyed by business ID so re-running a failed batch or receiving late-arriving CDC events never creates duplicate rows.'
      },
      changes: [
        { op: '+', text: 'Deduplication via ROW_NUMBER() and idempotent MERGE into Silver' },
        { op: '+', text: 'Strict data types, null checks, and schema enforcement gates' },
        { op: '+', text: 'Conformed enterprise keys and SCD Type 2 history tracking' }
      ],
      metrics: [
        { id: 'codebases', label: 'LAYER', value: '2 / 3 · Silver', tone: 'neutral' },
        { id: 'latency', label: 'WRITE MODE', value: 'Idempotent MERGE', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Rebuild fr Bronze', tone: 'good' },
        { id: 'drift-status', label: 'QUALITY', value: 'Enforced + DLQ ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'm-src',
          kind: 'database',
          label: 'Sources &\nStreams',
          pos: POS.s4_1,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'ingested', tone: 'neutral' },
          bottomPill: 'OLTP + APIs'
        },
        {
          id: 'm-bronze',
          kind: 'database',
          label: 'Bronze\n(Raw)',
          pos: POS.s4_2,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'raw + dupes', tone: 'warn' },
          bottomPill: 'immutable'
        },
        {
          id: 'm-silver',
          kind: 'server',
          label: 'Silver\n(Cleansed)',
          pos: POS.s4_3,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'VALIDATED ✓', tone: 'ok' },
          bottomPill: 'dedup + SCD2'
        },
        {
          id: 'm-gold',
          kind: 'database',
          label: 'Gold\n(Curated)',
          pos: POS.s4_4,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'next tier', tone: 'neutral' },
          bottomPill: 'BI & ML'
        },
        {
          id: 'silver-card',
          kind: 'callout-card',
          label: 'Silver Quality Gates',
          pos: POS.cardTop,
          tone: 'teal',
          cardLines: [
            { text: 'Dedup via ROW_NUMBER() window', highlight: true },
            { text: 'Strict types & schema checks' },
            { text: 'Bad rows -> quarantine table' },
            { text: 'Conformed keys & SCD Type 2', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-m-sb', from: 'm-src', to: 'm-bronze' },
        { id: 'e-m-bs', from: 'm-bronze', to: 'm-silver', label: 'MERGE' },
        { id: 'e-m-sg', from: 'm-silver', to: 'm-gold', style: 'dashed' }
      ],
      flows: [
        { id: 'f-m-si', edgeIds: ['e-m-sb', 'e-m-bs'], kind: 'event', ratePerSec: 1.0 }
      ]
    },

    // STEP 11 — INSIGHT: Medallion — Gold Layer
    {
      step: 11,
      shortLabel: 'Gold (Curated)',
      badge: 'INSIGHT',
      title: 'Medallion — Gold Layer: business-ready star schemas, KPIs, and LGPD',
      summary: [
        'Gold aggregates and denormalizes Silver tables into purpose-built business products: Kimball star schemas (facts & dimensions), KPI data marts, and ML feature tables.',
        'Because Gold serves analysts and executives directly, it applies fine-grained access control (RBAC, row/column LGPD masking) and guarantees fast, consistent BI queries.'
      ],
      callout: {
        kind: 'insight',
        label: 'No complex joins for BI',
        text: 'Gold is consumption-optimized: fewer joins, pre-computed business definitions (so Finance and Sales see the exact same revenue), and strict governance per role.'
      },
      changes: [
        { op: '+', text: 'Star schemas (fact & dimension tables) and pre-aggregated KPI marts' },
        { op: '+', text: 'ML feature store tables and Reverse ETL activation sources' },
        { op: '+', text: 'Fine-grained RBAC and row/column masking for LGPD compliance' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'codebases', label: 'LAYER', value: '3 / 3 · Gold', tone: 'good' },
        { id: 'latency', label: 'BI QUERIES', value: 'Sub-second ✓', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'Rebuild fr Silver', tone: 'good' },
        { id: 'drift-status', label: 'GOVERNANCE', value: 'RBAC + LGPD ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'm-bronze',
          kind: 'database',
          label: 'Bronze\n(Raw)',
          pos: POS.s4_1,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'append-only', tone: 'neutral' },
          bottomPill: 'audit & replay'
        },
        {
          id: 'm-silver',
          kind: 'database',
          label: 'Silver\n(Cleansed)',
          pos: POS.s4_2,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'conformed', tone: 'neutral' },
          bottomPill: 'dedup + typed'
        },
        {
          id: 'm-gold',
          kind: 'database',
          label: 'Gold\n(Curated)',
          pos: POS.s4_3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'STAR SCHEMA ✓', tone: 'ok' },
          bottomPill: 'LGPD masked'
        },
        {
          id: 'm-bi',
          kind: 'users',
          label: 'BI, ML &\nReverse ETL',
          pos: POS.s4_4,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'trusted KPIs ✓', tone: 'ok' },
          bottomPill: 'RBAC scoped'
        },
        {
          id: 'gold-card',
          kind: 'callout-card',
          label: 'Gold Serving Layer',
          pos: POS.cardTop,
          tone: 'green',
          cardLines: [
            { text: 'Star schema (facts & dims)', highlight: true },
            { text: 'Pre-aggregated KPI marts' },
            { text: 'ML feature store tables' },
            { text: 'LGPD masking & RBAC per role', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'e-g-bs', from: 'm-bronze', to: 'm-silver', label: 'clean' },
        { id: 'e-g-sg', from: 'm-silver', to: 'm-gold', label: 'aggregate' },
        { id: 'e-g-gb', from: 'm-gold', to: 'm-bi', label: 'serve' }
      ],
      flows: [
        { id: 'f-g-all', edgeIds: ['e-g-bs', 'e-g-sg', 'e-g-gb'], kind: 'event', ratePerSec: 1.1 }
      ]
    },

    // STEP 12 — PLAYGROUND: Interactive Sandbox
    {
      step: 12,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: compare ETL, ELT, Lambda, Kappa, and Medallion under stress',
      summary: [
        'Toggle the architecture, freshness mode, late-arriving events, and source schema drift to see how each topology handles failures, replay, and codebase count.',
        'Notice how schema drift breaks Classic ETL, doubles patching in Lambda, and is cleanly isolated inside raw/Bronze in ELT and Medallion.'
      ],
      callout: {
        kind: 'tip',
        label: 'Recap checklist',
        text: 'ETL masks before load (discards raw) · ELT keeps raw and transforms in-place · Lambda = 2 codebases (batch+speed) · Kappa = 1 streaming engine + offset-0 replay · Medallion = Bronze → Silver → Gold.'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      metrics: [
        { id: 'codebases', label: 'CODEBASES', value: '1 (SQL / Spark)', tone: 'good' },
        { id: 'latency', label: 'FRESHNESS', value: 'Sec–min', tone: 'good' },
        { id: 'replay', label: 'REPLAY', value: 'From Bronze ✓', tone: 'good' },
        { id: 'drift-status', label: 'SCHEMA DRIFT', value: 'No drift', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sb-src',
          kind: 'database',
          label: 'Source\nSystems',
          pos: POS.c4_1,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'CDC + stream', tone: 'ok' },
          bottomPill: 'OLTP + APIs'
        },
        {
          id: 'sb-bronze',
          kind: 'database',
          label: 'Bronze\n(Raw)',
          pos: POS.c4_2,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'Append-only ✓', tone: 'ok' },
          bottomPill: '_ingested_at'
        },
        {
          id: 'sb-silver',
          kind: 'server',
          label: 'Silver\n(Cleansed)',
          pos: POS.c4_3,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'Validated ✓', tone: 'ok' },
          bottomPill: 'quality gates'
        },
        {
          id: 'sb-gold',
          kind: 'database',
          label: 'Gold\n(Curated BI)',
          pos: POS.c4_4,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Protected ✓', tone: 'ok' },
          bottomPill: 'star schema'
        }
      ],
      edges: [
        { id: 'e-src-br', from: 'sb-src', to: 'sb-bronze', label: 'raw' },
        { id: 'e-br-si', from: 'sb-bronze', to: 'sb-silver', label: 'MERGE' },
        { id: 'e-si-go', from: 'sb-silver', to: 'sb-gold', label: 'curate' }
      ],
      flows: [
        { id: 'f-med-main', edgeIds: ['e-src-br', 'e-br-si', 'e-si-go'], kind: 'event', ratePerSec: 1.15 }
      ]
    }
  ]
};
