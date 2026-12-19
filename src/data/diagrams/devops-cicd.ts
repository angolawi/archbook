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
const POS = {
  dev: { gx: -3.1, gy: 3.1 },
  ci: { gx: -1.1, gy: 1.1 },
  gitops: { gx: 1.1, gy: -1.1 },
  prodA: { gx: 2.3, gy: -3.9 },
  prodB: { gx: 3.9, gy: -2.3 },
  calloutTop: { gx: -2.8, gy: -2.8 }
};

function computeDevopsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const strategy = String(state.strategy ?? 'canary');
  const gitops = Boolean(state.gitops ?? true);
  const badRelease = Boolean(state.badRelease ?? false);

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'ci',
      kind: 'orchestrator',
      label: 'CI Build\nsha256',
      pos: POS.dev,
      tone: 'blue',
      status: 'healthy',
      badge: { text: 'Immutable OCI', tone: 'ok' },
      bottomPill: 'build once'
    },
    {
      id: 'gitops',
      kind: 'gateway',
      label: gitops ? 'ArgoCD\nGitOps' : 'Manual\nkubectl',
      pos: POS.ci,
      tone: gitops ? 'teal' : 'amber',
      status: gitops ? 'healthy' : 'warning',
      badge: { text: gitops ? 'Auto-sync ✓' : 'Push CI', tone: gitops ? 'ok' : 'warn' },
      bottomPill: gitops ? 'pull reconcile' : 'drift risk'
    },
    {
      id: 'stable',
      kind: 'server',
      label: strategy === 'blue-green' ? 'Blue v1\n(Idle/Live)' : 'Stable v1\nFleet',
      pos: POS.prodA,
      tone: 'green',
      status: 'healthy',
      meter: { label: 'Traffic', value: badRelease ? 100 : strategy === 'canary' ? 90 : 0, display: badRelease ? '100%' : strategy === 'canary' ? '90%' : '0%' },
      badge: { text: badRelease ? 'Rollback ✓' : 'Healthy', tone: 'ok' },
      bottomPill: 'v1.4.2'
    },
    {
      id: 'canary',
      kind: 'server',
      label: strategy === 'blue-green' ? 'Green v2\nFull Fleet' : 'Canary v2\nSlice',
      pos: POS.prodB,
      tone: badRelease ? 'rose' : 'violet',
      status: badRelease ? 'down' : 'healthy',
      meter: { label: 'Traffic', value: badRelease ? 0 : strategy === 'canary' ? 10 : 100, display: badRelease ? '0% (Aborted)' : strategy === 'canary' ? '10%' : '100%' },
      badge: { text: badRelease ? '5xx > 1%!' : strategy === 'canary' ? '10% Canary' : '100% Cutover', tone: badRelease ? 'danger' : 'ok' },
      bottomPill: 'v1.5.0'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'ci-git', from: 'ci', to: 'gitops' },
    { id: 'git-stable', from: 'gitops', to: 'stable' },
    { id: 'git-canary', from: 'gitops', to: 'canary', style: badRelease ? 'severed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-ci', edgeIds: ['ci-git'], kind: 'event', ratePerSec: 0.7 },
    { id: 'f-stable', edgeIds: ['git-stable'], kind: 'request', ratePerSec: badRelease ? 1.5 : strategy === 'canary' ? 1.3 : 0.2 },
    ...(badRelease
      ? [{ id: 'f-fail', edgeIds: ['git-canary'], kind: 'fail' as const, ratePerSec: 0.8, failAtProgress: 0.85 }]
      : [{ id: 'f-canary', edgeIds: ['git-canary'], kind: 'heavy' as const, ratePerSec: strategy === 'canary' ? 0.45 : 1.4 }])
  ];

  const blastRadius = badRelease ? (strategy === 'canary' ? '10% (<60s)' : '100% users!') : strategy === 'canary' ? '10% slice' : '100% cutover';
  const metrics: MetricCardSpec[] = [
    { id: 'strategy', label: 'ROLLOUT', value: strategy === 'canary' ? 'Canary 10%' : 'Blue-Green', tone: 'neutral' },
    { id: 'blast', label: 'BLAST RADIUS', value: blastRadius, tone: badRelease && strategy === 'blue-green' ? 'bad' : 'good' },
    { id: 'drift', label: 'CONFIG DRIFT', value: gitops ? '0 (Healed ✓)' : 'Unchecked', tone: gitops ? 'good' : 'warn' },
    { id: 'mttr', label: 'ROLLBACK MTTR', value: badRelease ? '< 30s ✓' : 'Standby', tone: 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const DEVOPS_CICD_DIAGRAM: LessonDiagramSpec = {
  slug: 'devops-cicd',
  legend: ['request', 'event', 'heavy', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Manual Ops',
      badge: 'PROBLEM',
      title: 'Manual SSH deploys and snowflake servers cause outages',
      summary: [
        'When engineers build on laptops and SSH into production boxes, every server slowly diverges into an undocumented snowflake.',
        'A routine release works in staging yet breaks in production because of a forgotten library patch or manual Nginx edit.'
      ],
      callout: { kind: 'warn', label: 'Anti-pattern', text: 'Snowflake servers make rollbacks guesswork and turn 2 AM incidents into hours of debugging.' },
      metrics: [
        { id: 'strategy', label: 'DEPLOY', value: 'Manual SSH', tone: 'bad' },
        { id: 'blast', label: 'BLAST RADIUS', value: '100% Fleet', tone: 'bad' },
        { id: 'drift', label: 'CONFIG DRIFT', value: 'High!', tone: 'bad' },
        { id: 'mttr', label: 'ROLLBACK MTTR', value: '45 min', tone: 'bad' }
      ],
      nodes: [
        { id: 'dev', kind: 'client', label: 'Engineer\nLaptop', pos: POS.dev, tone: 'amber', status: 'warning', badge: { text: 'scp jar', tone: 'warn' } },
        { id: 'srv-a', kind: 'server', label: 'Prod Box A\n(Snowflake)', pos: POS.prodA, tone: 'rose', status: 'warning', badge: { text: 'JDK 17.0.2', tone: 'warn' } },
        { id: 'srv-b', kind: 'server', label: 'Prod Box B\n(Drifted)', pos: POS.prodB, tone: 'rose', status: 'overloaded', badge: { text: 'JDK 17.0.9!', tone: 'danger' } }
      ],
      edges: [
        { id: 'd-a', from: 'dev', to: 'srv-a', style: 'dashed' },
        { id: 'd-b', from: 'dev', to: 'srv-b', style: 'dashed' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['d-a'], kind: 'request', ratePerSec: 0.7 },
        { id: 'f2', edgeIds: ['d-b'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.9 }
      ]
    },
    {
      step: 2,
      shortLabel: 'Immutable CI',
      badge: 'TECHNIQUE',
      title: 'Build once into an immutable sha256 OCI artifact',
      summary: [
        'CI compiles, runs unit/integration tests, and packages a single immutable container image pinned by its cryptographic sha256 digest.',
        'Instead of rebuilding per environment, the exact same bytes move from dev to staging to production.'
      ],
      changes: [
        { op: '+', text: 'Automated CI runner builds and tests on every PR' },
        { op: '+', text: 'Artifact pinned by immutable sha256 digest (never :latest)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'strategy', label: 'ARTIFACT', value: 'sha256 OCI', tone: 'good' },
        { id: 'blast', label: 'PARITY', value: '100% Byte-exact', tone: 'good' },
        { id: 'drift', label: 'CONFIG DRIFT', value: 'Reduced', tone: 'neutral' },
        { id: 'mttr', label: 'LEAD TIME', value: '12 min', tone: 'good' }
      ],
      nodes: [
        { id: 'dev', kind: 'client', label: 'Git Push\nPR Merge', pos: POS.dev, tone: 'blue', status: 'healthy', badge: { text: 'commit a3f9c', tone: 'ok' } },
        { id: 'ci', kind: 'orchestrator', label: 'CI Runner\nBuild+Test', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: 'Tests ✓', tone: 'ok' } },
        { id: 'reg', kind: 'database', label: 'OCI\nRegistry', pos: POS.gitops, tone: 'violet', status: 'healthy', badge: { text: '@sha256:8f9c', tone: 'ok' }, bottomPill: 'immutable' }
      ],
      edges: [
        { id: 'e1', from: 'dev', to: 'ci' },
        { id: 'e2', from: 'ci', to: 'reg' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'event', ratePerSec: 0.9 }]
    },
    {
      step: 3,
      shortLabel: 'Terraform IaC',
      badge: 'TECHNIQUE',
      title: 'Declare cloud infrastructure in Terraform with remote state locking',
      summary: [
        'VPCs, databases, and Kubernetes clusters are defined declaratively in Terraform modules rather than clicked in a cloud console.',
        'Remote state with locking prevents two engineers from corrupting infrastructure during concurrent applies.'
      ],
      metrics: [
        { id: 'strategy', label: 'INFRA', value: 'Terraform IaC', tone: 'good' },
        { id: 'blast', label: 'STATE LOCK', value: 'DynamoDB ✓', tone: 'good' },
        { id: 'drift', label: 'CONFIG DRIFT', value: 'Detectable', tone: 'good' },
        { id: 'mttr', label: 'REPRODUCIBLE', value: '100%', tone: 'good' }
      ],
      nodes: [
        { id: 'dev', kind: 'client', label: 'PR Plan\nReview', pos: POS.dev, tone: 'blue', status: 'healthy', badge: { text: 'tf plan ✓', tone: 'ok' } },
        { id: 'ci', kind: 'orchestrator', label: 'Terraform\nApply', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: 'State Lock', tone: 'ok' } },
        { id: 'prod', kind: 'gateway', label: 'Cloud VPC\n+ EKS', pos: POS.gitops, tone: 'green', status: 'healthy', badge: { text: 'Provisioned', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'dev', to: 'ci' },
        { id: 'e2', from: 'ci', to: 'prod' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 0.8 }]
    },
    {
      step: 4,
      shortLabel: 'Pull GitOps',
      badge: 'SOLUTION',
      title: 'Pull-based GitOps reconciles cluster state continuously',
      summary: [
        'Instead of CI pushing kubectl apply with admin tokens, ArgoCD/Flux runs inside the cluster and pulls desired YAML from Git.',
        'Any manual out-of-band edit in the cluster is detected as drift and automatically healed back to the Git commit.'
      ],
      callout: { kind: 'insight', label: 'Key insight', text: 'Cluster-admin credentials never leave the cluster; Git becomes the single auditable source of truth.' },
      metrics: [
        { id: 'strategy', label: 'SYNC MODEL', value: 'Pull GitOps', tone: 'good' },
        { id: 'blast', label: 'CI CREDS', value: 'No cluster key', tone: 'good' },
        { id: 'drift', label: 'CONFIG DRIFT', value: 'Auto-healed ✓', tone: 'good' },
        { id: 'mttr', label: 'ROLLBACK MTTR', value: 'git revert', tone: 'good' }
      ],
      nodes: [
        { id: 'ci', kind: 'orchestrator', label: 'Git Config\nRepo', pos: POS.dev, tone: 'blue', status: 'healthy', badge: { text: 'Desired State', tone: 'ok' } },
        { id: 'argo', kind: 'gateway', label: 'ArgoCD\nController', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: 'Reconcile 3m', tone: 'ok' } },
        { id: 'prod', kind: 'server', label: 'K8s Prod\nCluster', pos: POS.gitops, tone: 'green', status: 'healthy', badge: { text: 'Synced ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'argo', to: 'ci', label: 'watch' },
        { id: 'e2', from: 'argo', to: 'prod', label: 'apply' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 0.7 },
        { id: 'f2', edgeIds: ['e2'], kind: 'event', ratePerSec: 0.9 }
      ]
    },
    {
      step: 5,
      shortLabel: 'Blue-Green',
      badge: 'TRADE-OFF',
      title: 'Blue-Green switches 100% traffic instantly between two full fleets',
      summary: [
        'Blue-Green keeps two identical production environments: Blue serves live traffic while Green is warmed up and smoke-tested.',
        'Flipping the router gives instant cutover and 1-second rollback, but requires 2x compute capacity during deploys.'
      ],
      metrics: [
        { id: 'strategy', label: 'ROLLOUT', value: 'Blue-Green', tone: 'neutral' },
        { id: 'blast', label: 'CUTOVER', value: '0% -> 100%', tone: 'warn' },
        { id: 'drift', label: 'CAPACITY COST', value: '2x Compute', tone: 'warn' },
        { id: 'mttr', label: 'ROLLBACK MTTR', value: '< 5s ✓', tone: 'good' }
      ],
      nodes: [
        { id: 'lb', kind: 'load-balancer', label: 'Ingress\nRouter', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: 'Switch -> Green', tone: 'ok' } },
        { id: 'blue', kind: 'server', label: 'Blue v1\n(Standby)', pos: POS.prodA, tone: 'stone', status: 'idle', meter: { label: 'Traffic', value: 0, display: '0%' }, bottomPill: 'rollback ready' },
        { id: 'green', kind: 'server', label: 'Green v2\n(Active)', pos: POS.prodB, tone: 'green', status: 'healthy', meter: { label: 'Traffic', value: 100, display: '100%' }, badge: { text: 'Live ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'lb', to: 'blue', style: 'dashed' },
        { id: 'e2', from: 'lb', to: 'green' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      shortLabel: 'Canary',
      badge: 'TECHNIQUE',
      title: 'Canary rollouts shift 5-10% traffic and gate promotion on SLOs',
      summary: [
        'Argo Rollouts routes a small 10% slice to the Canary pod while Prometheus checks 5xx error rate and p99 latency every 30 seconds.',
        'If a bug slips past tests, only 10% of requests see it and the controller aborts automatically before wider exposure.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'strategy', label: 'ROLLOUT', value: 'Canary 10%', tone: 'good' },
        { id: 'blast', label: 'BLAST RADIUS', value: '10% slice ✓', tone: 'good' },
        { id: 'drift', label: 'SLO GATE', value: 'Prometheus', tone: 'good' },
        { id: 'mttr', label: 'AUTO-ABORT', value: '< 30s ✓', tone: 'good' }
      ],
      nodes: [
        { id: 'lb', kind: 'load-balancer', label: 'Argo Rollout\nIngress', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: '90 / 10 split', tone: 'ok' } },
        { id: 'stable', kind: 'server', label: 'Stable v1\n(9 pods)', pos: POS.prodA, tone: 'green', status: 'healthy', meter: { label: 'Traffic', value: 90, display: '90%' } },
        { id: 'canary', kind: 'server', label: 'Canary v2\n(1 pod)', pos: POS.prodB, tone: 'violet', status: 'healthy', meter: { label: 'Traffic', value: 10, display: '10%' }, badge: { text: 'p99 OK ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'lb', to: 'stable' },
        { id: 'e2', from: 'lb', to: 'canary' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e2'], kind: 'heavy', ratePerSec: 0.4 }
      ]
    },
    {
      step: 7,
      shortLabel: 'Expand-Contract',
      badge: 'TECHNIQUE',
      title: 'Expand-and-Contract keeps DB schemas compatible during rollouts',
      summary: [
        'During Canary or Rolling updates, v1 and v2 pods run concurrently against the same PostgreSQL database.',
        'Adding new columns first, dual-writing, and dropping old columns only in a later release prevents schema-mismatch 500s.'
      ],
      metrics: [
        { id: 'strategy', label: 'MIGRATION', value: 'Expand-Contract', tone: 'good' },
        { id: 'blast', label: 'DOWNTIME', value: '0 ms ✓', tone: 'good' },
        { id: 'drift', label: 'COMPATIBILITY', value: 'v1 + v2 safe', tone: 'good' },
        { id: 'mttr', label: 'ROLLBACK', value: 'Safe ✓', tone: 'good' }
      ],
      nodes: [
        { id: 'v1', kind: 'server', label: 'Pod v1\nReads old_col', pos: POS.dev, tone: 'green', status: 'healthy', badge: { text: 'Dual-write', tone: 'ok' } },
        { id: 'v2', kind: 'server', label: 'Pod v2\nReads new_col', pos: POS.ci, tone: 'violet', status: 'healthy', badge: { text: 'Dual-write', tone: 'ok' } },
        { id: 'db', kind: 'database', label: 'Postgres\nBoth Cols', pos: POS.gitops, tone: 'blue', status: 'healthy', badge: { text: 'Zero Lock', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'v1', to: 'db' },
        { id: 'e2', from: 'v2', to: 'db' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 0.9 },
        { id: 'f2', edgeIds: ['e2'], kind: 'event', ratePerSec: 0.9 }
      ]
    },
    {
      step: 8,
      shortLabel: 'DORA Metrics',
      badge: 'INSIGHT',
      title: 'DORA metrics balance delivery speed with production stability',
      summary: [
        'Elite teams track four DORA signals: Deployment Frequency, Lead Time for Changes, Change Failure Rate, and MTTR.',
        'Speed without safety spikes Change Failure Rate; automated Canary gates and GitOps keep both throughput and reliability high.'
      ],
      metrics: [
        { id: 'strategy', label: 'DEPLOY FREQ', value: 'On-demand', tone: 'good' },
        { id: 'blast', label: 'LEAD TIME', value: '< 1 hour', tone: 'good' },
        { id: 'drift', label: 'FAIL RATE', value: '< 5%', tone: 'good' },
        { id: 'mttr', label: 'MTTR', value: '< 15 min', tone: 'good' }
      ],
      nodes: [
        { id: 'card', kind: 'callout-card', label: 'DORA\nScorecard', pos: POS.calloutTop, tone: 'teal', cardLines: [{ text: 'Throughput: Freq + Lead Time', highlight: true }, { text: 'Stability: CFR <5% + MTTR <15m' }] },
        { id: 'ci', kind: 'orchestrator', label: 'CI + GitOps\nPipeline', pos: POS.ci, tone: 'blue', status: 'healthy', badge: { text: 'Automated', tone: 'ok' } },
        { id: 'prod', kind: 'server', label: 'Production\nSLO Green', pos: POS.gitops, tone: 'green', status: 'healthy', badge: { text: '99.99% Up', tone: 'ok' } }
      ],
      edges: [{ id: 'e1', from: 'ci', to: 'prod' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 1.0 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment with Canary vs Blue-Green, GitOps, and bad releases',
      summary: [
        'Toggle a faulty release or disable GitOps to see how rollout strategy controls blast radius and recovery speed.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'strategy', label: 'ROLLOUT', value: 'Canary 10%', tone: 'neutral' },
        { id: 'blast', label: 'BLAST RADIUS', value: '10% slice', tone: 'good' },
        { id: 'drift', label: 'CONFIG DRIFT', value: '0 (Healed ✓)', tone: 'good' },
        { id: 'mttr', label: 'ROLLBACK MTTR', value: 'Standby', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Switch rollout strategy and trigger a bad release to compare blast radius.',
    controls: [
      {
        id: 'strategy',
        kind: 'select',
        label: 'Deployment Strategy',
        options: [
          { value: 'canary', label: 'Canary (10% Progressive)' },
          { value: 'blue-green', label: 'Blue-Green (100% Cutover)' }
        ],
        defaultValue: 'canary'
      },
      { id: 'gitops', kind: 'toggle', label: 'GitOps Auto-Reconcile', defaultValue: true },
      { id: 'badRelease', kind: 'toggle', label: 'Inject Bad v1.5.0 Release (5xx)', defaultValue: false }
    ],
    initialState: { strategy: 'canary', gitops: true, badRelease: false },
    computeScene: computeDevopsSandbox
  }
};
