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
  users: { gx: -2.9, gy: 2.8 },
  edge: { gx: -0.9, gy: 0.8 },
  svc1: { gx: -1.1, gy: -3.2 },
  svc2: { gx: 1.7, gy: -1.8 },
  svc3: { gx: 4.5, gy: -0.4 },
  callout: { gx: -3.5, gy: -1.7 }
};

function computeSloSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const targetPct = Number(state.sloTarget ?? 99.9);
  const serialDeps = Math.max(1, Math.min(4, Number(state.serialDeps ?? 3)));
  const gracefulDegrade = Boolean(state.gracefulDegrade ?? false);
  const incidentErrPct = Number(state.incidentErrPct ?? 0.5);

  const monthMinutes = 43_200; // 30 days
  const budgetMin = Number(((monthMinutes * (100 - targetPct)) / 100).toFixed(1));

  // Each serial dependency at 99.9% compounds: (0.999)^N
  const effectiveSerial = gracefulDegrade ? Math.max(1, serialDeps - 2) : serialDeps;
  const perDep = 0.999;
  const compositePct = Number((Math.pow(perDep, effectiveSerial) * 100).toFixed(3));

  const allowedErrPct = 100 - targetPct;
  const burnRate = Number((incidentErrPct / Math.max(0.001, allowedErrPct)).toFixed(1));
  const hoursToExhaust =
    burnRate > 0 ? Math.max(0.1, Number(((30 * 24) / burnRate).toFixed(1))) : 720;

  const isFastBurn = burnRate >= 14.4; // Google SRE 2% budget in 1h page threshold
  const isWarnBurn = burnRate >= 2;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'users',
      kind: 'users',
      label: 'Users',
      pos: POS.users,
      status: 'healthy',
      bottomPill: `SLO ${targetPct}%`
    },
    {
      id: 'edge',
      kind: 'gateway',
      label: 'Checkout\nAPI',
      pos: POS.edge,
      tone: 'amber',
      status: isFastBurn ? 'overloaded' : isWarnBurn ? 'warning' : 'healthy',
      badge: isFastBurn
        ? { text: `PAGE! ${burnRate}× burn`, tone: 'danger' }
        : isWarnBurn
          ? { text: `ticket ${burnRate}× burn`, tone: 'warn' }
          : { text: 'budget healthy', tone: 'ok' },
      bottomPill: `composite ${compositePct}%`
    },
    {
      id: 'svc1',
      kind: 'server',
      label: 'Auth\n99.9%',
      pos: POS.svc1,
      tone: 'blue',
      status: 'healthy',
      badge: { text: 'critical', tone: 'neutral' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'u-e', from: 'users', to: 'edge' },
    { id: 'e-1', from: 'edge', to: 'svc1', via: [{ gx: -1.1, gy: -1.0 }] }
  ];

  if (serialDeps >= 2) {
    nodes.push({
      id: 'svc2',
      kind: 'server',
      label: 'Payments\n99.9%',
      pos: POS.svc2,
      tone: 'violet',
      status: isFastBurn ? 'warning' : 'healthy',
      badge: { text: 'critical', tone: 'neutral' }
    });
    edges.push({ id: 'e-2', from: 'edge', to: 'svc2' });
  }

  if (serialDeps >= 3) {
    nodes.push({
      id: 'svc3',
      kind: 'server',
      label: 'Recs\n99.9%',
      pos: POS.svc3,
      tone: 'green',
      status: gracefulDegrade ? 'idle' : 'healthy',
      badge: gracefulDegrade
        ? { text: 'fallback cached', tone: 'ok' }
        : { text: 'hard dependency', tone: 'warn' }
    });
    edges.push({
      id: 'e-3',
      from: 'edge',
      to: 'svc3',
      via: [{ gx: 1.8, gy: 0.7 }],
      style: gracefulDegrade ? 'dashed' : 'solid'
    });
  }

  const flows: PacketFlowSpec[] = [
    { id: 'sl-in', edgeIds: ['u-e'], kind: 'request', ratePerSec: 1.0 },
    { id: 'sl-1', edgeIds: ['e-1'], kind: 'request', ratePerSec: 0.85 }
  ];
  if (serialDeps >= 2) {
    flows.push({
      id: 'sl-2',
      edgeIds: ['e-2'],
      kind: isFastBurn ? 'fail' : 'request',
      ratePerSec: 0.85,
      failAtProgress: isFastBurn ? 0.9 : undefined,
      phaseOffset: 0.3
    });
  }
  if (serialDeps >= 3) {
    flows.push({
      id: 'sl-3',
      edgeIds: ['e-3'],
      kind: gracefulDegrade ? 'health' : 'request',
      ratePerSec: 0.7,
      phaseOffset: 0.6
    });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'budget', label: '30D BUDGET', value: `${budgetMin} min`, tone: 'neutral' },
    {
      id: 'comp',
      label: 'COMPOSITE',
      value: `${compositePct}%`,
      tone: compositePct < targetPct ? 'bad' : 'good'
    },
    {
      id: 'burn',
      label: 'BURN RATE',
      value: `${burnRate}×`,
      tone: isFastBurn ? 'bad' : isWarnBurn ? 'warn' : 'good'
    },
    {
      id: 'exhaust',
      label: 'BUDGET LEFT',
      value: hoursToExhaust < 48 ? `${hoursToExhaust} hrs` : `${Math.round(hoursToExhaust / 24)} days`,
      tone: isFastBurn ? 'bad' : isWarnBurn ? 'warn' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const SLI_SLO_DIAGRAM: LessonDiagramSpec = {
  slug: 'sli-slo',
  legend: ['request', 'response', 'health', 'fail'],
  sandbox: {
    hint: 'Change SLO target, serial dependencies, graceful fallback, and incident error rate to watch error budget burn.',
    initialState: {
      sloTarget: 99.9,
      serialDeps: 3,
      gracefulDegrade: false,
      incidentErrPct: 0.5
    },
    controls: [
      {
        id: 'sloTarget',
        kind: 'select',
        label: 'Monthly SLO',
        defaultValue: '99.9',
        options: [
          { value: '99.5', label: '99.5% (3.6 hrs/mo)' },
          { value: '99.9', label: '99.9% (43.2 min/mo)' },
          { value: '99.95', label: '99.95% (21.6 min/mo)' },
          { value: '99.99', label: '99.99% (4.3 min/mo)' }
        ]
      },
      { id: 'serialDeps', kind: 'stepper', label: 'Serial Deps', min: 1, max: 4, defaultValue: 3 },
      { id: 'gracefulDegrade', kind: 'toggle', label: 'Soft-Dep Fallback', defaultValue: false },
      { id: 'incidentErrPct', kind: 'slider', label: 'Current Error %', min: 0, max: 3, step: 0.2, unit: '%', defaultValue: 0.5 }
    ],
    computeScene: computeSloSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: '100% myth',
      badge: 'PROBLEM',
      title: '100% reliability is the wrong target',
      summary: [
        'Chasing 100% uptime freezes every release, costs exponentially more in multi-region redundancy, and users never even notice past their own cellular drop rate.',
        'Instead of “never break”, SRE defines an explicit target reliability (SLO) and treats the remaining slack as an Error Budget.'
      ],
      callout: {
        kind: 'insight',
        label: 'Google SRE principle',
        text: 'Each extra “nine” (99.9% → 99.99%) shrinks allowed downtime by 10× and roughly multiplies engineering cost.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'sli', label: '99.9% / MO', value: '43.2 min', tone: 'good' },
        { id: 'slo', label: '99.95% / MO', value: '21.6 min', tone: 'warn' },
        { id: 'sla', label: '99.99% / MO', value: '4.3 min', tone: 'bad' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: 'Real experience' },
        { id: 'edge', kind: 'server', label: 'Checkout\nAPI', pos: POS.edge, tone: 'blue', status: 'healthy' },
        {
          id: 'nines',
          kind: 'callout-card',
          label: '30-Day Downtime Budget',
          pos: POS.callout,
          cardLines: [
            { text: '99.0%  → 7.2 hours / mo' },
            { text: '99.9%  → 43.2 min / mo', highlight: true },
            { text: '99.99% → 4.3 min / mo' }
          ]
        }
      ],
      edges: [{ id: 'u-e', from: 'users', to: 'edge' }],
      flows: [{ id: 'sl1', edgeIds: ['u-e'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 2,
      shortLabel: 'SLI',
      badge: 'TECHNIQUE',
      title: 'SLI: measure what the user actually feels',
      summary: [
        'A Service Level Indicator (SLI) is a ratio of good events to valid events: good / total (e.g., non-5xx responses finishing under 300 ms).',
        'Measure SLIs as close to the user as possible — at the edge load balancer or client — not from CPU utilization.'
      ],
      changes: [
        { op: '+', text: 'Edge SLI: (2xx/4xx & <300 ms) ÷ valid requests' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'sli', label: 'AVAIL SLI', value: '99.94%', tone: 'good' },
        { id: 'slo', label: 'LATENCY SLI', value: '99.2% <300ms', tone: 'good' },
        { id: 'sla', label: 'MEASURED AT', value: 'Edge LB', tone: 'neutral' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: 'HTTP calls' },
        { id: 'edge', kind: 'load-balancer', label: 'Edge LB', pos: POS.edge, tone: 'amber', status: 'healthy', badge: { text: 'counts good / total', tone: 'ok' } },
        { id: 'svc2', kind: 'server', label: 'Orders API', pos: POS.svc2, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'u-e', from: 'users', to: 'edge' },
        { id: 'e-2', from: 'edge', to: 'svc2' }
      ],
      flows: [
        { id: 'sl2-1', edgeIds: ['u-e', 'e-2'], kind: 'request', ratePerSec: 1.0 },
        { id: 'sl2-2', edgeIds: ['e-2'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.5 }
      ]
    },
    {
      step: 3,
      shortLabel: 'SLI/SLO/SLA',
      badge: 'INSIGHT',
      title: 'Separate internal SLO from legal SLA',
      summary: [
        'SLI is the live measurement (99.94%), SLO is your internal engineering target (99.9%), and SLA is the external contract with financial credits (99.5%).',
        'Always set your internal SLO strictly tighter than the external SLA so you react long before paying penalties.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'sli', label: 'SLI (ACTUAL)', value: '99.94%', tone: 'good' },
        { id: 'slo', label: 'SLO (TARGET)', value: '99.90%', tone: 'good' },
        { id: 'sla', label: 'SLA (LEGAL)', value: '99.50%', tone: 'neutral' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: 'Contract: 99.5%' },
        { id: 'edge', kind: 'gateway', label: 'Checkout\nAPI', pos: POS.edge, tone: 'amber', status: 'healthy', badge: { text: 'SLO 99.9% > SLA 99.5%', tone: 'ok' } },
        { id: 'svc2', kind: 'server', label: 'Orders API', pos: POS.svc2, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'u-e', from: 'users', to: 'edge' },
        { id: 'e-2', from: 'edge', to: 'svc2' }
      ],
      flows: [{ id: 'sl3', edgeIds: ['u-e', 'e-2'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 4,
      shortLabel: 'Error budget',
      badge: 'TECHNIQUE',
      title: 'Error budget aligns product speed and stability',
      summary: [
        'A 99.9% monthly SLO gives you a 0.1% error budget (43.2 minutes of bad traffic).',
        'While budget remains, teams ship features freely; when a bad deploy burns through the budget, feature pushes pause and the team fixes reliability.'
      ],
      changes: [
        { op: '+', text: 'Error budget policy: 100% − SLO = 0.1%' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'sli', label: '30D BUDGET', value: '43.2 min', tone: 'neutral' },
        { id: 'slo', label: 'REMAINING', value: '68%', tone: 'good' },
        { id: 'sla', label: 'DEPLOYS', value: 'green light', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy' },
        { id: 'edge', kind: 'gateway', label: 'Checkout\nAPI', pos: POS.edge, tone: 'amber', status: 'healthy', meter: { value: 32, display: '32% used' } },
        { id: 'svc2', kind: 'server', label: 'Release\nPipeline', pos: POS.svc2, tone: 'green', status: 'healthy', badge: { text: 'deploys allowed', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-e', from: 'users', to: 'edge' },
        { id: 'e-2', from: 'edge', to: 'svc2' }
      ],
      flows: [{ id: 'sl4', edgeIds: ['u-e', 'e-2'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 5,
      shortLabel: 'Serial math',
      badge: 'PROBLEM',
      title: 'Serial dependencies multiply failure probability',
      summary: [
        'If Checkout synchronously requires Auth (99.9%), Payments (99.9%), and Recommendations (99.9%), overall availability drops to 0.999³ ≈ 99.7%!',
        'Adding more hard synchronous dependencies makes it mathematically impossible to hit a 99.9% SLO.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Five serial 99.9% microservices yield only 99.5% composite uptime — 3.6 hours of downtime per month!'
      },
      changes: [
        { op: '+', text: '3 serial 99.9% dependencies' },
        { op: '~', text: 'Composite availability drops to 99.70%' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'sli', label: 'EACH SVC', value: '99.9%', tone: 'good' },
        { id: 'slo', label: 'SERIAL (3×)', value: '99.70%', tone: 'bad' },
        { id: 'sla', label: 'TARGET SLO', value: '99.90%', tone: 'warn' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy' },
        { id: 'edge', kind: 'gateway', label: 'Checkout\nAPI', pos: POS.edge, tone: 'amber', status: 'warning', bottomPill: '0.999³ = 99.7%' },
        { id: 'svc1', kind: 'server', label: 'Auth\n99.9%', pos: POS.svc1, tone: 'blue', status: 'healthy' },
        { id: 'svc2', kind: 'server', label: 'Payments\n99.9%', pos: POS.svc2, tone: 'violet', status: 'healthy' },
        { id: 'svc3', kind: 'server', label: 'Recs\n99.9%', pos: POS.svc3, tone: 'green', status: 'down', badge: { text: 'breaks checkout!', tone: 'danger' } }
      ],
      edges: [
        { id: 'u-e', from: 'users', to: 'edge' },
        { id: 'e-1', from: 'edge', to: 'svc1', via: [{ gx: -1.1, gy: -1.0 }] },
        { id: 'e-2', from: 'edge', to: 'svc2' },
        { id: 'e-3', from: 'edge', to: 'svc3', via: [{ gx: 1.8, gy: 0.7 }], style: 'severed' }
      ],
      flows: [
        { id: 'sl5-1', edgeIds: ['u-e', 'e-1'], kind: 'request', ratePerSec: 0.8 },
        { id: 'sl5-2', edgeIds: ['e-3'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.9 }
      ]
    },
    {
      step: 6,
      shortLabel: 'Graceful',
      badge: 'SOLUTION',
      title: 'Turn non-critical calls into soft dependencies',
      summary: [
        'Recommendations should never block a customer from paying. Wrapping Recs with a circuit breaker and cached fallback removes it from Checkout’s availability equation.',
        'Parallel redundancy improves availability: two 99.9% active replicas yield 1 − 0.001² = 99.9999%!'
      ],
      changes: [
        { op: '~', text: 'Recs demoted to soft dependency with fallback' },
        { op: '~', text: 'Checkout stays UP when Recs fails' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'sli', label: 'HARD DEPS', value: '2 services', tone: 'good' },
        { id: 'slo', label: 'RECS DOWN', value: 'fallback OK', tone: 'good' },
        { id: 'sla', label: 'PARALLEL 2×', value: '99.9999%', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy' },
        { id: 'edge', kind: 'gateway', label: 'Checkout\nAPI', pos: POS.edge, tone: 'amber', status: 'healthy', bottomPill: 'graceful degrade' },
        { id: 'svc1', kind: 'server', label: 'Auth\n99.9%', pos: POS.svc1, tone: 'blue', status: 'healthy' },
        { id: 'svc2', kind: 'server', label: 'Payments\n99.9%', pos: POS.svc2, tone: 'violet', status: 'healthy' },
        { id: 'svc3', kind: 'server', label: 'Recs', pos: POS.svc3, tone: 'green', status: 'down', badge: { text: 'skipped cleanly', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-e', from: 'users', to: 'edge' },
        { id: 'e-1', from: 'edge', to: 'svc1', via: [{ gx: -1.1, gy: -1.0 }] },
        { id: 'e-2', from: 'edge', to: 'svc2' },
        { id: 'e-3', from: 'edge', to: 'svc3', via: [{ gx: 1.8, gy: 0.7 }], style: 'dashed', label: 'fallback' }
      ],
      flows: [
        { id: 'sl6-1', edgeIds: ['u-e', 'e-1'], kind: 'request', ratePerSec: 0.9 },
        { id: 'sl6-2', edgeIds: ['u-e', 'e-2'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.4 }
      ]
    },
    {
      step: 7,
      shortLabel: 'Burn alerts',
      badge: 'TECHNIQUE',
      title: 'Alert on burn rate, not noisy CPU spikes',
      summary: [
        'Paging engineers whenever CPU crosses 80% causes alert fatigue even when zero users are impacted.',
        'Multi-window burn-rate alerts page immediately only when error budget is burning fast (e.g., 14.4× = 2% of the month’s budget gone in 1 hour).'
      ],
      callout: {
        kind: 'tip',
        label: 'Multi-window check',
        text: 'Pair a 1-hour window with a 5-minute confirmation window so alerts reset fast once a rollback succeeds.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'sli', label: '14.4× BURN', value: 'Page now', tone: 'bad' },
        { id: 'slo', label: '6× BURN', value: 'Page (6h)', tone: 'warn' },
        { id: 'sla', label: '1× BURN', value: 'Ticket', tone: 'neutral' }
      ],
      nodes: [
        { id: 'edge', kind: 'gateway', label: 'SLO\nEvaluator', pos: POS.edge, tone: 'amber', status: 'overloaded', badge: { text: '14.4× fast burn!', tone: 'danger' } },
        { id: 'svc1', kind: 'server', label: 'PagerDuty', pos: POS.svc1, tone: 'rose', status: 'healthy', badge: { text: 'wake on-call', tone: 'danger' } },
        { id: 'svc2', kind: 'server', label: 'Jira\nBacklog', pos: POS.svc2, tone: 'blue', status: 'healthy', badge: { text: 'slow burn ticket', tone: 'neutral' } }
      ],
      edges: [
        { id: 'e-1', from: 'edge', to: 'svc1', via: [{ gx: -1.1, gy: -1.0 }], label: '2% in 1h' },
        { id: 'e-2', from: 'edge', to: 'svc2', style: 'dashed', label: '10% in 3d' }
      ],
      flows: [{ id: 'sl7', edgeIds: ['e-1'], kind: 'fail', ratePerSec: 1.0, failAtProgress: 0.92 }]
    },
    {
      step: 8,
      shortLabel: 'Good SLIs',
      badge: 'INSIGHT',
      title: 'Match the SLI to the workload type',
      summary: [
        'Request-driven REST APIs use availability and latency SLIs; Kafka pipelines use freshness (consumer lag < 30 s) and completeness; storage uses durability.',
        'Pick 2–3 user-visible SLIs per service — too many SLOs dilute focus.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'sli', label: 'REST API', value: 'avail + p99', tone: 'good' },
        { id: 'slo', label: 'KAFKA STREAM', value: 'freshness', tone: 'good' },
        { id: 'sla', label: 'STORAGE', value: 'durability', tone: 'good' }
      ],
      nodes: [
        { id: 'edge', kind: 'server', label: 'Spring\nREST', pos: POS.edge, tone: 'blue', status: 'healthy', badge: { text: 'non-5xx & <300ms', tone: 'ok' } },
        { id: 'svc2', kind: 'queue', label: 'Kafka\nWorker', pos: POS.svc2, tone: 'teal', status: 'healthy', badge: { text: 'lag < 30 s', tone: 'ok' } },
        { id: 'svc3', kind: 'database', label: 'Ledger DB', pos: POS.svc3, tone: 'violet', status: 'healthy', badge: { text: 'zero lost writes', tone: 'ok' } }
      ],
      edges: [
        { id: 'e-2', from: 'edge', to: 'svc2' },
        { id: '2-3', from: 'svc2', to: 'svc3' }
      ],
      flows: [{ id: 'sl8', edgeIds: ['e-2', '2-3'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Play: test composite availability & burn rates',
      summary: [
        'Adjust your Monthly SLO target, serial dependencies, and current error rate above to see how fast the error budget drains.',
        'Toggle Soft-Dep Fallback on to see how isolating non-critical dependencies restores composite availability.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'SLI measures user reality · SLO sets internal target · SLA sets legal buffer · serial dependencies multiply failures · alert on burn rate.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'budget', label: '30D BUDGET', value: '43.2 min', tone: 'neutral' },
        { id: 'comp', label: 'COMPOSITE', value: '99.7%', tone: 'bad' },
        { id: 'burn', label: 'BURN RATE', value: '5×', tone: 'warn' },
        { id: 'exhaust', label: 'BUDGET LEFT', value: '6 days', tone: 'warn' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: 'SLO 99.9%' },
        { id: 'edge', kind: 'gateway', label: 'Checkout\nAPI', pos: POS.edge, tone: 'amber', status: 'warning', badge: { text: 'ticket 5× burn', tone: 'warn' }, bottomPill: 'composite 99.7%' },
        { id: 'svc1', kind: 'server', label: 'Auth\n99.9%', pos: POS.svc1, tone: 'blue', status: 'healthy' },
        { id: 'svc2', kind: 'server', label: 'Payments\n99.9%', pos: POS.svc2, tone: 'violet', status: 'healthy' },
        { id: 'svc3', kind: 'server', label: 'Recs\n99.9%', pos: POS.svc3, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'u-e', from: 'users', to: 'edge' },
        { id: 'e-1', from: 'edge', to: 'svc1', via: [{ gx: -1.1, gy: -1.0 }] },
        { id: 'e-2', from: 'edge', to: 'svc2' },
        { id: 'e-3', from: 'edge', to: 'svc3', via: [{ gx: 1.8, gy: 0.7 }] }
      ],
      flows: [
        { id: 'sl9-1', edgeIds: ['u-e', 'e-1'], kind: 'request', ratePerSec: 0.9 },
        { id: 'sl9-2', edgeIds: ['e-2'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.35 },
        { id: 'sl9-3', edgeIds: ['e-3'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.7 }
      ]
    }
  ]
};
