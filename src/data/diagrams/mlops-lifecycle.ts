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
  ingest: { gx: -3.2, gy: 3.2 },
  feature: { gx: -1.1, gy: 1.1 },
  train: { gx: 1.1, gy: -1.1 },
  serveA: { gx: 2.3, gy: -3.6 },
  serveB: { gx: 3.6, gy: -2.3 },
  calloutTop: { gx: -2.7, gy: -2.7 }
};

function computeMlopsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const featureStore = Boolean(state.featureStore ?? true);
  const rolloutMode = String(state.rolloutMode ?? 'shadow');
  const driftDetected = Boolean(state.driftDetected ?? false);

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'fs',
      kind: featureStore ? 'cache' : 'database',
      label: featureStore ? 'Feature Store\n(Online+Offline)' : 'Ad-Hoc\nSQL Scripts',
      pos: POS.ingest,
      tone: featureStore ? 'teal' : 'amber',
      status: featureStore ? 'healthy' : 'warning',
      badge: { text: featureStore ? '< 8ms + No Skew ✓' : 'Skew Risk!', tone: featureStore ? 'ok' : 'warn' }
    },
    {
      id: 'reg',
      kind: 'orchestrator',
      label: 'Model Registry\n(v1 & v2)',
      pos: POS.feature,
      tone: 'blue',
      status: 'healthy',
      badge: { text: driftDetected ? 'Retrain Triggered' : 'Lineage ✓', tone: driftDetected ? 'warn' : 'ok' }
    },
    {
      id: 'prod',
      kind: 'server',
      label: 'Prod Model v1\n(Live)',
      pos: POS.serveA,
      tone: driftDetected ? 'rose' : 'green',
      status: driftDetected ? 'warning' : 'healthy',
      meter: { label: 'Traffic', value: rolloutMode === 'canary' ? 90 : 100, display: rolloutMode === 'canary' ? '90%' : '100%' },
      badge: { text: driftDetected ? 'PSI 0.31 Drift!' : 'AUC 0.94 ✓', tone: driftDetected ? 'danger' : 'ok' }
    },
    {
      id: 'cand',
      kind: 'server',
      label: rolloutMode === 'shadow' ? 'Shadow v2\n(Mirrored)' : 'Canary v2\n(10% Live)',
      pos: POS.serveB,
      tone: 'violet',
      status: 'healthy',
      meter: { label: 'Traffic', value: rolloutMode === 'shadow' ? 0 : 10, display: rolloutMode === 'shadow' ? '0% User Risk' : '10% Live' },
      badge: { text: rolloutMode === 'shadow' ? 'Shadow Safe ✓' : 'A/B KPIs', tone: 'ok' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'fs-reg', from: 'fs', to: 'reg' },
    { id: 'reg-prod', from: 'reg', to: 'prod' },
    { id: 'reg-cand', from: 'reg', to: 'cand', style: rolloutMode === 'shadow' ? 'dashed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['fs-reg', 'reg-prod'], kind: driftDetected ? 'heavy' : 'request', ratePerSec: 1.1 },
    { id: 'f2', edgeIds: ['fs-reg', 'reg-cand'], kind: 'event', ratePerSec: rolloutMode === 'shadow' ? 0.8 : 0.45 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'skew', label: 'TRAIN-SERVE', value: featureStore ? '0 Skew ✓' : 'Skew Risk!', tone: featureStore ? 'good' : 'bad' },
    { id: 'rollout', label: 'MODEL ROLLOUT', value: rolloutMode === 'shadow' ? 'Shadow (0% risk)' : 'Canary 10%', tone: 'good' },
    { id: 'drift', label: 'INPUT PSI', value: driftDetected ? '0.31 (Drift!)' : '0.04 (Healthy)', tone: driftDetected ? 'bad' : 'good' },
    { id: 'retrain', label: 'CT PIPELINE', value: driftDetected ? 'Auto-Retrain ✓' : 'Standby', tone: driftDetected ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const MLOPS_LIFECYCLE_DIAGRAM: LessonDiagramSpec = {
  slug: 'mlops-lifecycle',
  legend: ['request', 'event', 'heavy', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Notebook Trap',
      badge: 'PROBLEM',
      title: 'Ad-hoc notebooks suffer from training-serving skew and silent decay',
      summary: [
        'When data scientists train on ad-hoc SQL exports and engineers re-implement features in Java/Python, subtle mismatches ruin production accuracy.',
        'Worse, HTTP 200 latency stays green even when shifting user behavior degrades predictions.'
      ],
      callout: { kind: 'warn', label: 'Silent failure', text: 'ML models fail silently — 99.99% HTTP uptime can still hide a 25% drop in fraud detection.' },
      metrics: [
        { id: 'skew', label: 'TRAIN-SERVE', value: 'High Skew!', tone: 'bad' },
        { id: 'rollout', label: 'LINEAGE', value: 'model.pkl?', tone: 'bad' },
        { id: 'drift', label: 'DRIFT MONITOR', value: 'None', tone: 'bad' },
        { id: 'retrain', label: 'RETRAIN', value: 'Manual', tone: 'bad' }
      ],
      nodes: [
        { id: 'nb', kind: 'client', label: 'Laptop\nNotebook', pos: POS.ingest, tone: 'amber', status: 'warning', badge: { text: 'model.pkl', tone: 'warn' } },
        { id: 'api', kind: 'server', label: 'Prod API\n(Rewritten)', pos: POS.feature, tone: 'rose', status: 'warning', badge: { text: 'Skewed Features!', tone: 'danger' } },
        { id: 'user', kind: 'users', label: 'Live Users\nSilent Loss', pos: POS.train, tone: 'rose', status: 'overloaded', badge: { text: '200 OK / Bad Pred', tone: 'danger' } }
      ],
      edges: [
        { id: 'e1', from: 'nb', to: 'api', style: 'dashed' },
        { id: 'e2', from: 'api', to: 'user' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'fail', ratePerSec: 0.9 }]
    },
    {
      step: 2,
      shortLabel: 'Feature Store',
      badge: 'SOLUTION',
      title: 'A Feature Store serves consistent offline & online features',
      summary: [
        'Feature transformations are defined once and materialized to both an Offline Store (Parquet/Iceberg) for training and an Online Store (Redis) for <10 ms serving.',
        'Point-in-time joins prevent future data leakage during training.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'skew', label: 'TRAIN-SERVE', value: '0 Skew ✓', tone: 'good' },
        { id: 'rollout', label: 'ONLINE READ', value: '< 8 ms Redis', tone: 'good' },
        { id: 'drift', label: 'LEAKAGE', value: 'ASOF Join ✓', tone: 'good' },
        { id: 'retrain', label: 'REUSE', value: 'Shared Catalog', tone: 'good' }
      ],
      nodes: [
        { id: 'stream', kind: 'queue', label: 'Kafka + Flink\nFeatures', pos: POS.ingest, tone: 'blue', status: 'healthy', badge: { text: 'Single Def', tone: 'ok' } },
        { id: 'off', kind: 'database', label: 'Offline Store\n(Parquet)', pos: POS.serveA, tone: 'violet', status: 'healthy', bottomPill: 'point-in-time' },
        { id: 'on', kind: 'cache', label: 'Online Store\n(Redis <8ms)', pos: POS.serveB, tone: 'teal', status: 'healthy', bottomPill: 'real-time serving' }
      ],
      edges: [
        { id: 'e1', from: 'stream', to: 'off' },
        { id: 'e2', from: 'stream', to: 'on' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 0.8 },
        { id: 'f2', edgeIds: ['e2'], kind: 'cache-hit', ratePerSec: 1.2 }
      ]
    },
    {
      step: 3,
      shortLabel: 'Train & Registry',
      badge: 'TECHNIQUE',
      title: 'Automated training logs lineage and artifacts to a Model Registry',
      summary: [
        'Versioned pipelines (Kubeflow/Airflow) train on immutable feature snapshots and log code SHA, hyperparameters, and validation AUC to MLflow.',
        'Only models beating the production baseline are promoted from Staging to Production.'
      ],
      metrics: [
        { id: 'skew', label: 'REPRODUCIBLE', value: 'Code+Data SHA', tone: 'good' },
        { id: 'rollout', label: 'REGISTRY', value: 'MLflow v2', tone: 'good' },
        { id: 'drift', label: 'EVAL GATE', value: 'AUC > 0.92 ✓', tone: 'good' },
        { id: 'retrain', label: 'ROLLBACK', value: '1-Click ✓', tone: 'good' }
      ],
      nodes: [
        { id: 'off', kind: 'database', label: 'Offline\nFeatures', pos: POS.ingest, tone: 'violet', status: 'healthy' },
        { id: 'train', kind: 'orchestrator', label: 'Training\nPipeline', pos: POS.feature, tone: 'blue', status: 'healthy', badge: { text: 'GPU Job ✓', tone: 'ok' } },
        { id: 'reg', kind: 'gateway', label: 'Model\nRegistry', pos: POS.train, tone: 'teal', status: 'healthy', badge: { text: 'v2 Promoted ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'off', to: 'train' },
        { id: 'e2', from: 'train', to: 'reg' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'event', ratePerSec: 0.9 }]
    },
    {
      step: 4,
      shortLabel: 'Online vs Batch',
      badge: 'TRADE-OFF',
      title: 'Choose online (<30 ms) vs batch pre-computed inference by use case',
      summary: [
        'Fraud and dynamic pricing require online REST/gRPC serving with live Redis feature lookups.',
        'Churn scores and daily recommendations can run as cheap nightly batch jobs cached in Postgres/Redis.'
      ],
      metrics: [
        { id: 'skew', label: 'ONLINE P99', value: '18 ms', tone: 'good' },
        { id: 'rollout', label: 'BATCH COST', value: '-80% Compute', tone: 'good' },
        { id: 'drift', label: 'FRESHNESS', value: 'ms vs 24h', tone: 'neutral' },
        { id: 'retrain', label: 'SERVING', value: 'KServe/Triton', tone: 'good' }
      ],
      nodes: [
        { id: 'reg', kind: 'orchestrator', label: 'Model\nRegistry', pos: POS.ingest, tone: 'blue', status: 'healthy' },
        { id: 'on', kind: 'server', label: 'Online KServe\n(<30ms gRPC)', pos: POS.serveA, tone: 'green', status: 'healthy', badge: { text: 'Live Fraud', tone: 'ok' } },
        { id: 'batch', kind: 'database', label: 'Batch Spark\n(Nightly)', pos: POS.serveB, tone: 'violet', status: 'healthy', badge: { text: 'Churn Scores', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'reg', to: 'on' },
        { id: 'e2', from: 'reg', to: 'batch' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.2 },
        { id: 'f2', edgeIds: ['e2'], kind: 'heavy', ratePerSec: 0.5 }
      ]
    },
    {
      step: 5,
      shortLabel: 'Shadow Mode',
      badge: 'TECHNIQUE',
      title: 'Shadow deployments test new models on live traffic with zero user risk',
      summary: [
        'Production traffic is mirrored asynchronously to Candidate v2 while Prod v1 still returns every user-facing response.',
        'Teams compare latency, memory, and prediction score distributions before exposing a single user.'
      ],
      metrics: [
        { id: 'skew', label: 'USER RISK', value: '0% (Mirrored)', tone: 'good' },
        { id: 'rollout', label: 'MODE', value: 'Shadow v2', tone: 'good' },
        { id: 'drift', label: 'SCORE PARITY', value: 'Verified ✓', tone: 'good' },
        { id: 'retrain', label: 'COMPUTE', value: '2x Temporary', tone: 'warn' }
      ],
      nodes: [
        { id: 'gw', kind: 'load-balancer', label: 'Inference\nGateway', pos: POS.feature, tone: 'teal', status: 'healthy', badge: { text: 'Mirror Async', tone: 'ok' } },
        { id: 'v1', kind: 'server', label: 'Prod v1\n(Responds)', pos: POS.serveA, tone: 'green', status: 'healthy', meter: { label: 'Live', value: 100, display: '100%' } },
        { id: 'v2', kind: 'server', label: 'Shadow v2\n(Log Only)', pos: POS.serveB, tone: 'violet', status: 'healthy', badge: { text: '0% User Impact', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'gw', to: 'v1' },
        { id: 'e2', from: 'gw', to: 'v2', style: 'dashed' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.2 },
        { id: 'f2', edgeIds: ['e2'], kind: 'event', ratePerSec: 1.0 }
      ]
    },
    {
      step: 6,
      shortLabel: 'Canary A/B',
      badge: 'TECHNIQUE',
      title: 'Canary A/B splits validate real business KPIs before 100% rollout',
      summary: [
        'Once Shadow mode passes, 10% of live traffic routes to v2 to measure true business metrics like conversion, precision, or chargeback rate.',
        'Automated guardrails roll back to v1 if latency or error thresholds trip.'
      ],
      metrics: [
        { id: 'skew', label: 'SPLIT', value: '90% / 10%', tone: 'good' },
        { id: 'rollout', label: 'KPI LIFT', value: '+3.2% Recall', tone: 'good' },
        { id: 'drift', label: 'P99 LATENCY', value: '19 ms ✓', tone: 'good' },
        { id: 'retrain', label: 'PROMOTE', value: 'Safe -> 100%', tone: 'good' }
      ],
      nodes: [
        { id: 'gw', kind: 'load-balancer', label: 'Inference\nRouter', pos: POS.feature, tone: 'teal', status: 'healthy', badge: { text: '90 / 10 Split', tone: 'ok' } },
        { id: 'v1', kind: 'server', label: 'Prod v1', pos: POS.serveA, tone: 'green', status: 'healthy', meter: { label: 'Traffic', value: 90, display: '90%' } },
        { id: 'v2', kind: 'server', label: 'Canary v2', pos: POS.serveB, tone: 'violet', status: 'healthy', meter: { label: 'Traffic', value: 10, display: '10%' }, badge: { text: '+3.2% KPI ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'gw', to: 'v1' },
        { id: 'e2', from: 'gw', to: 'v2' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.2 },
        { id: 'f2', edgeIds: ['e2'], kind: 'heavy', ratePerSec: 0.45 }
      ]
    },
    {
      step: 7,
      shortLabel: 'Drift Monitor',
      badge: 'INSIGHT',
      title: 'Monitor Data Drift P(X) and Concept Drift P(y|X) continuously',
      summary: [
        'Data drift (measured via PSI on live input features) warns immediately when incoming traffic diverges from training data.',
        'Concept drift tracks delayed ground-truth labels (e.g., chargebacks) to detect when the underlying world relationship changed.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'skew', label: 'DATA DRIFT', value: 'PSI = 0.31!', tone: 'bad' },
        { id: 'rollout', label: 'CONCEPT DRIFT', value: 'AUC -8%', tone: 'warn' },
        { id: 'drift', label: 'ALERT', value: 'Fired ✓', tone: 'warn' },
        { id: 'retrain', label: 'ACTION', value: 'Trigger CT', tone: 'good' }
      ],
      nodes: [
        { id: 'prod', kind: 'server', label: 'Prod Serving\nLogs', pos: POS.ingest, tone: 'amber', status: 'warning', badge: { text: 'Inputs Shifted', tone: 'warn' } },
        { id: 'mon', kind: 'orchestrator', label: 'Drift Monitor\n(PSI + Labels)', pos: POS.feature, tone: 'rose', status: 'warning', badge: { text: 'PSI > 0.25!', tone: 'danger' } },
        { id: 'bus', kind: 'queue', label: 'Retrain\nTrigger Event', pos: POS.train, tone: 'blue', status: 'healthy', badge: { text: 'CT Pipeline', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'prod', to: 'mon' },
        { id: 'e2', from: 'mon', to: 'bus' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'event', ratePerSec: 1.0 }]
    },
    {
      step: 8,
      shortLabel: 'Closed Loop CT',
      badge: 'RECAP',
      title: 'Continuous Training (CT) closes the loop from drift to safe re-deploy',
      summary: [
        'A drift event triggers automated retraining on fresh Feature Store data, registers v3, validates it in Shadow mode, and promotes safely.'
      ],
      metrics: [
        { id: 'skew', label: 'SKEW', value: '0 (Feature Store)', tone: 'good' },
        { id: 'rollout', label: 'PROMOTION', value: 'Shadow -> Canary', tone: 'good' },
        { id: 'drift', label: 'DRIFT', value: 'Recovered ✓', tone: 'good' },
        { id: 'retrain', label: 'MATURITY', value: 'MLOps Level 2', tone: 'good' }
      ],
      nodes: [
        { id: 'card', kind: 'callout-card', label: 'MLOps\nClosed Loop', pos: POS.calloutTop, tone: 'teal', cardLines: [{ text: 'Feature Store -> Train -> Registry', highlight: true }, { text: 'Shadow/Canary -> Drift -> Retrain' }] },
        { id: 'fs', kind: 'cache', label: 'Feature\nStore', pos: POS.feature, tone: 'teal', status: 'healthy' },
        { id: 'prod', kind: 'server', label: 'KServe\nv3 Live ✓', pos: POS.train, tone: 'green', status: 'healthy', badge: { text: 'AUC 0.95 ✓', tone: 'ok' } }
      ],
      edges: [{ id: 'e1', from: 'fs', to: 'prod' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.1 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment with Feature Store, Shadow vs Canary, and Data Drift',
      summary: [
        'Toggle the Feature Store, switch between Shadow and Canary rollouts, and inject Data Drift to observe automated retraining.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'skew', label: 'TRAIN-SERVE', value: '0 Skew ✓', tone: 'good' },
        { id: 'rollout', label: 'MODEL ROLLOUT', value: 'Shadow (0% risk)', tone: 'good' },
        { id: 'drift', label: 'INPUT PSI', value: '0.04 (Healthy)', tone: 'good' },
        { id: 'retrain', label: 'CT PIPELINE', value: 'Standby', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Inject Data Drift and compare Shadow vs Canary rollouts with or without a Feature Store.',
    controls: [
      { id: 'featureStore', kind: 'toggle', label: 'Unified Feature Store', defaultValue: true },
      {
        id: 'rolloutMode',
        kind: 'select',
        label: 'Model Rollout Strategy',
        options: [
          { value: 'shadow', label: 'Shadow Mode (Mirrored)' },
          { value: 'canary', label: 'Canary A/B (10% Live)' }
        ],
        defaultValue: 'shadow'
      },
      { id: 'driftDetected', kind: 'toggle', label: 'Inject Data Drift (PSI > 0.25)', defaultValue: false }
    ],
    initialState: { featureStore: true, rolloutMode: 'shadow', driftDetected: false },
    computeScene: computeMlopsSandbox
  }
};
