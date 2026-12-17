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
  users: { gx: -2.8, gy: 2.8 },
  gateway: { gx: -0.7, gy: 0.7 },
  redis: { gx: -2.5, gy: -2.6 },
  app: { gx: 1.5, gy: -1.1 },
  db: { gx: 4.3, gy: -0.6 },
  callout: { gx: 1.8, gy: -4.2 }
};

function computeRateLimitSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const incoming = Number(state.incomingRps ?? 4000);
  const limit = Number(state.limitRps ?? 2500);
  const algorithm = String(state.algorithm ?? 'token-bucket');
  const priorityShed = Boolean(state.priorityShed ?? true);
  const limiterOn = Boolean(state.limiterEnabled ?? true);

  // Backend safe ceiling ~ 3,000 req/s
  const allowed = limiterOn
    ? algorithm === 'token-bucket'
      ? Math.min(incoming, Math.round(limit * 1.12)) // allows small burst
      : Math.min(incoming, limit)
    : incoming;
  const rejected429 = Math.max(0, incoming - allowed);
  const backendCpu = Math.min(100, Math.round((allowed / 3000) * 100));
  const overloaded = backendCpu >= 95;

  const p95 = overloaded
    ? `${(1.1 + (allowed - 2800) / 1500).toFixed(1)} s`
    : `${Math.round(35 + backendCpu * 0.7)} ms`;
  const checkoutOk = overloaded ? 'degraded!' : priorityShed || rejected429 === 0 ? '100% OK' : 'mixed 429';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'users',
      kind: 'users',
      label: 'Clients',
      pos: POS.users,
      status: 'healthy',
      bottomPill: `${incoming.toLocaleString()} req/s`
    },
    {
      id: 'gateway',
      kind: 'gateway',
      label: 'API\nGateway',
      pos: POS.gateway,
      tone: 'amber',
      status: !limiterOn ? 'idle' : rejected429 > 0 ? 'warning' : 'healthy',
      badge: !limiterOn
        ? { text: 'limiter OFF', tone: 'danger' }
        : rejected429 > 0
          ? { text: `${rejected429.toLocaleString()}/s → 429`, tone: 'warn' }
          : { text: 'within quota', tone: 'ok' },
      bottomPill: !limiterOn
        ? 'pass-through'
        : priorityShed
          ? `${algorithm} + priority`
          : algorithm
    },
    {
      id: 'redis',
      kind: 'cache',
      label: 'Redis\nCounters',
      pos: POS.redis,
      tone: 'green',
      status: limiterOn ? 'healthy' : 'down',
      badge: limiterOn ? { text: 'atomic Lua', tone: 'ok' } : { text: 'bypassed', tone: 'neutral' }
    },
    {
      id: 'app',
      kind: 'server',
      label: 'Orders\nAPI',
      pos: POS.app,
      tone: 'blue',
      status: overloaded ? 'overloaded' : backendCpu >= 78 ? 'warning' : 'healthy',
      meter: { value: backendCpu },
      badge: overloaded ? { text: 'threads maxed!', tone: 'danger' } : undefined
    },
    {
      id: 'db',
      kind: 'database',
      label: 'Postgres',
      pos: POS.db,
      tone: 'violet',
      status: overloaded ? 'overloaded' : 'healthy',
      meter: { value: Math.min(100, Math.round(backendCpu * 0.9)) }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'u-gw', from: 'users', to: 'gateway' },
    { id: 'gw-r', from: 'gateway', to: 'redis', style: limiterOn ? 'solid' : 'severed', bidirectional: limiterOn },
    { id: 'gw-app', from: 'gateway', to: 'app', label: `${allowed.toLocaleString()}/s` },
    { id: 'app-db', from: 'app', to: 'db' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'rl-in', edgeIds: ['u-gw'], kind: 'request', ratePerSec: Math.max(0.7, incoming / 3500) },
    { id: 'rl-ok', edgeIds: ['gw-app', 'app-db'], kind: 'request', ratePerSec: Math.max(0.5, allowed / 3000), phaseOffset: 0.2 }
  ];

  if (limiterOn) {
    flows.push({ id: 'rl-r', edgeIds: ['gw-r'], kind: 'health', ratePerSec: 0.9, phaseOffset: 0.1 });
  }
  if (rejected429 > 0) {
    flows.push({ id: 'rl-429', edgeIds: ['u-gw'], kind: 'fail', ratePerSec: Math.min(1.4, rejected429 / 1800 + 0.4), failAtProgress: 0.88, phaseOffset: 0.5 });
  }
  if (overloaded) {
    flows.push({ id: 'rl-drop', edgeIds: ['app-db'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.9, phaseOffset: 0.65 });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'allow', label: 'ALLOWED / S', value: allowed.toLocaleString(), tone: overloaded ? 'bad' : 'good' },
    { id: 'rej', label: '429 SHED / S', value: rejected429.toLocaleString(), tone: rejected429 > 0 ? 'warn' : 'good' },
    { id: 'p95', label: 'API P95', value: p95, tone: overloaded ? 'bad' : 'good' },
    { id: 'cpu', label: 'BACKEND CPU', value: `${backendCpu}%`, tone: overloaded ? 'bad' : backendCpu >= 78 ? 'warn' : 'good' },
    { id: 'pri', label: 'CHECKOUT', value: checkoutOk, tone: checkoutOk === '100% OK' ? 'good' : checkoutOk === 'mixed 429' ? 'warn' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const RATE_LIMITING_DIAGRAM: LessonDiagramSpec = {
  slug: 'rate-limiting',
  legend: ['request', 'heavy', 'health', 'fail'],
  sandbox: {
    hint: 'Push incoming traffic above capacity, toggle the limiter off, or enable priority shedding for checkout.',
    initialState: {
      limiterEnabled: true,
      incomingRps: 4500,
      limitRps: 2500,
      algorithm: 'token-bucket',
      priorityShed: true
    },
    controls: [
      { id: 'limiterEnabled', kind: 'toggle', label: 'Rate Limiter On', defaultValue: true },
      { id: 'incomingRps', kind: 'slider', label: 'Incoming Traffic', min: 1000, max: 8000, step: 500, unit: 'req/s', defaultValue: 4500 },
      { id: 'limitRps', kind: 'slider', label: 'Quota Limit', min: 1000, max: 4000, step: 500, unit: 'req/s', defaultValue: 2500 },
      {
        id: 'algorithm',
        kind: 'select',
        label: 'Algorithm',
        defaultValue: 'token-bucket',
        options: [
          { value: 'token-bucket', label: 'Token Bucket (burst-friendly)' },
          { value: 'sliding-window', label: 'Sliding Window Counter' },
          { value: 'leaky-bucket', label: 'Leaky Bucket (smooth out)' }
        ]
      },
      { id: 'priorityShed', kind: 'toggle', label: 'Priority Shedding', defaultValue: true }
    ],
    computeScene: computeRateLimitSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Noisy tenant',
      badge: 'PROBLEM',
      title: 'One buggy client takes down everyone',
      summary: [
        'A partner’s retry loop fires 6,000 req/s at your Spring Boot cluster, pinning CPU to 100% and exhausting Postgres connections.',
        'Without a rate limiter at the edge, one noisy tenant starves every well-behaved customer.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Autoscaling takes minutes to boot new pods — a tight retry loop saturates your database in seconds.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'allow', label: 'INCOMING', value: '6,000 / s', tone: 'bad' },
        { id: 'rej', label: 'HTTP 429', value: '0', tone: 'neutral' },
        { id: 'cpu', label: 'API CPU', value: '100%', tone: 'bad' },
        { id: 'p95', label: 'P95 LATENCY', value: '2.4 s', tone: 'bad' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy', bottomPill: '1 rogue tenant' },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'overloaded', meter: { value: 100 }, badge: { text: '85 queued', tone: 'danger' } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'overloaded', meter: { value: 98 } }
      ],
      edges: [
        { id: 'u-app', from: 'users', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'rl1-1', edgeIds: ['u-app', 'app-db'], kind: 'heavy', ratePerSec: 1.6 },
        { id: 'rl1-f', edgeIds: ['app-db'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.9, phaseOffset: 0.35 }
      ]
    },
    {
      step: 2,
      shortLabel: 'Edge gate',
      badge: 'SOLUTION',
      title: 'Reject excess traffic cheaply at the API Gateway',
      summary: [
        'Place a rate limiter at the edge gateway returning HTTP 429 Too Many Requests plus a Retry-After header.',
        'Dropping an abusive request at the gateway costs microseconds instead of burning JVM threads and SQL locks.'
      ],
      changes: [
        { op: '+', text: 'Edge gateway enforcing per-tenant quota' },
        { op: '~', text: 'Backend CPU 100% → 58%, p95 → 75 ms' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'allow', label: 'ALLOWED / S', value: '2,000', tone: 'good' },
        { id: 'rej', label: 'HTTP 429 / S', value: '4,000', tone: 'warn' },
        { id: 'cpu', label: 'API CPU', value: '58%', tone: 'good' },
        { id: 'p95', label: 'P95 LATENCY', value: '75 ms', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy', bottomPill: '6,000 req/s' },
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'healthy', badge: { text: '429 + Retry-After', tone: 'warn' } },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 58 } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy', meter: { value: 44 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-app', from: 'gateway', to: 'app', label: '2k/s' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'rl2-in', edgeIds: ['u-gw'], kind: 'request', ratePerSec: 1.4 },
        { id: 'rl2-429', edgeIds: ['u-gw'], kind: 'fail', ratePerSec: 0.95, failAtProgress: 0.88, phaseOffset: 0.3 },
        { id: 'rl2-ok', edgeIds: ['gw-app', 'app-db'], kind: 'request', ratePerSec: 0.8 }
      ]
    },
    {
      step: 3,
      shortLabel: 'Token bucket',
      badge: 'TECHNIQUE',
      title: 'Token bucket allows controlled short bursts',
      summary: [
        'Each tenant gets a bucket refilled at a steady rate R (e.g., 100 tokens/s) up to capacity B (e.g., 250).',
        'Every request consumes one token — idle tenants save up tokens to absorb short legitimate bursts without being throttled.'
      ],
      callout: {
        kind: 'insight',
        label: 'Why Stripe & AWS love Token Bucket',
        text: 'It needs only two numbers per key (tokens + last_refill_ts) and naturally handles bursty human interactions.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'allow', label: 'REFILL RATE', value: '100 / s', tone: 'good' },
        { id: 'rej', label: 'BURST CAP', value: '250 tokens', tone: 'good' },
        { id: 'cpu', label: 'STATE / KEY', value: '2 numbers', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'healthy', bottomPill: 'token bucket' },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 52 } },
        {
          id: 'tb-card',
          kind: 'callout-card',
          label: 'Token Bucket',
          pos: POS.callout,
          cardLines: [
            { text: 'Refill: +R tokens / sec' },
            { text: 'Capacity: B (allows bursts)', highlight: true },
            { text: 'tokens == 0 → HTTP 429' }
          ]
        }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-app', from: 'gateway', to: 'app' }
      ],
      flows: [{ id: 'rl3', edgeIds: ['u-gw', 'gw-app'], kind: 'request', ratePerSec: 1.0 }]
    },
    {
      step: 4,
      shortLabel: 'Window edge',
      badge: 'TRADE-OFF',
      title: 'Fixed window bursts vs sliding window counter',
      summary: [
        'A naive Fixed Window counter resets at :00, letting a client send 100 requests at 12:00:59 and 100 more at 12:01:01 — doubling the rate across the boundary.',
        'A Sliding Window Counter weights the previous window’s count by the overlap fraction, smoothing boundary spikes with tiny memory.'
      ],
      callout: {
        kind: 'tip',
        label: 'Leaky bucket alternative',
        text: 'Use Leaky Bucket (FIFO queue drained at constant rate) when downstream strictly requires flat, un-bursty traffic.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'allow', label: 'FIXED BOUNDARY', value: '2× spike', tone: 'bad' },
        { id: 'rej', label: 'SLIDING WINDOW', value: 'smooth', tone: 'good' },
        { id: 'cpu', label: 'MEMORY', value: 'O(1) / key', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'healthy', bottomPill: 'sliding window' },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 54 } },
        {
          id: 'sw-card',
          kind: 'callout-card',
          label: 'Algorithm Trade-off',
          pos: POS.callout,
          cardLines: [
            { text: 'Fixed Window: 2× edge burst' },
            { text: 'Sliding Log: exact, high RAM' },
            { text: 'Sliding Counter: O(1) + smooth', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-app', from: 'gateway', to: 'app' }
      ],
      flows: [{ id: 'rl4', edgeIds: ['u-gw', 'gw-app'], kind: 'request', ratePerSec: 0.95 }]
    },
    {
      step: 5,
      shortLabel: 'Multi-gateway',
      badge: 'PROBLEM',
      title: 'Local in-memory limits break across multiple gateways',
      summary: [
        'With 4 gateway pods each keeping an in-memory counter of 100 req/s, a tenant can send 400 req/s across the fleet.',
        'Even worse, naive GET-then-SET updates in a shared store suffer race conditions under high concurrency.'
      ],
      callout: {
        kind: 'warn',
        label: 'Race condition',
        text: 'Two pods reading tokens=1 simultaneously will both allow the request and write tokens=0.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'allow', label: 'GW PODS', value: '4 pods', tone: 'neutral' },
        { id: 'rej', label: 'ACTUAL LIMIT', value: '4× leak!', tone: 'bad' },
        { id: 'cpu', label: 'SHARED STATE', value: 'none', tone: 'bad' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'gateway', kind: 'gateway', label: '4 Gateway\nPods', pos: POS.gateway, tone: 'amber', status: 'warning', badge: { text: 'uncoordinated!', tone: 'danger' } },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'warning', meter: { value: 86 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-app', from: 'gateway', to: 'app', label: '4× leaked' }
      ],
      flows: [{ id: 'rl5', edgeIds: ['u-gw', 'gw-app'], kind: 'heavy', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      shortLabel: 'Redis Lua',
      badge: 'SOLUTION',
      title: 'Atomic distributed limits with Redis + Lua script',
      summary: [
        'Store each tenant’s bucket in Redis and execute the refill + decrement check inside a single Lua script (EVALSHA).',
        'Because Redis executes Lua scripts atomically on its single event loop, concurrent gateways never race — with <1 ms overhead.'
      ],
      callout: {
        kind: 'tip',
        label: 'Failure policy',
        text: 'Decide upfront: if Redis itself becomes unreachable, fail-open (allow traffic) for user APIs or fail-closed for sensitive login/payment endpoints.'
      },
      changes: [
        { op: '+', text: 'Centralized Redis with atomic Lua EVALSHA' },
        { op: '~', text: 'Cluster-wide limit enforced accurately (<1 ms)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'allow', label: 'ACCURACY', value: 'atomic', tone: 'good' },
        { id: 'rej', label: 'REDIS RTT', value: '0.8 ms', tone: 'good' },
        { id: 'cpu', label: 'API CPU', value: '55%', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'gateway', kind: 'gateway', label: '4 Gateway\nPods', pos: POS.gateway, tone: 'amber', status: 'healthy', bottomPill: 'EVALSHA' },
        { id: 'redis', kind: 'cache', label: 'Redis\nBuckets', pos: POS.redis, tone: 'green', status: 'healthy', badge: { text: 'atomic Lua', tone: 'ok' } },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 55 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-r', from: 'gateway', to: 'redis', bidirectional: true },
        { id: 'gw-app', from: 'gateway', to: 'app' }
      ],
      flows: [
        { id: 'rl6-1', edgeIds: ['u-gw', 'gw-app'], kind: 'request', ratePerSec: 1.0 },
        { id: 'rl6-r', edgeIds: ['gw-r'], kind: 'health', ratePerSec: 1.0, phaseOffset: 0.3 }
      ]
    },
    {
      step: 7,
      shortLabel: 'Global spike',
      badge: 'PROBLEM',
      title: 'When every user stays within quota, yet traffic still overloads',
      summary: [
        'During Black Friday, 100,000 legitimate shoppers each make only 2 req/s — nobody breaks their per-user quota, yet total load is 3× your backend capacity.',
        'Per-user rate limiting is not enough; you need global Load Shedding.'
      ],
      callout: {
        kind: 'warn',
        label: 'Rate limiting vs Load shedding',
        text: 'Rate limiting enforces per-client fairness; load shedding protects server survival based on live backend saturation.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'allow', label: 'PER-USER QUOTA', value: 'all valid', tone: 'neutral' },
        { id: 'rej', label: 'TOTAL LOAD', value: '3× capacity', tone: 'bad' },
        { id: 'cpu', label: 'API CPU', value: '100%', tone: 'bad' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy', bottomPill: 'Black Friday' },
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'warning', badge: { text: 'all under quota', tone: 'warn' } },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'overloaded', meter: { value: 100 }, badge: { text: 'collapsing!', tone: 'danger' } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'overloaded', meter: { value: 99 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-app', from: 'gateway', to: 'app' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'rl7-1', edgeIds: ['u-gw', 'gw-app', 'app-db'], kind: 'heavy', ratePerSec: 1.6 },
        { id: 'rl7-f', edgeIds: ['app-db'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.9, phaseOffset: 0.3 }
      ]
    },
    {
      step: 8,
      shortLabel: 'Priority shed',
      badge: 'SOLUTION',
      title: 'Priority load shedding saves revenue under overload',
      summary: [
        'Classify requests into priority tiers: Tier 0 (checkout & payments), Tier 1 (browse/search), Tier 2 (recommendations & analytics).',
        'When backend queue depth or latency spikes, shed Tier 2 first, then Tier 1 with HTTP 503 — keeping Tier 0 checkout at 100% success.'
      ],
      changes: [
        { op: '+', text: 'Priority load shedding (Tier 2 → Tier 1 → Tier 0)' },
        { op: '~', text: 'Checkout stays 100% healthy at 76% CPU' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'allow', label: 'TIER 0 PAY', value: '100% OK', tone: 'good' },
        { id: 'rej', label: 'TIER 2 RECS', value: 'shed (503)', tone: 'warn' },
        { id: 'cpu', label: 'API CPU', value: '76%', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy', bottomPill: 'mixed tiers' },
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'healthy', badge: { text: 'shed Tier 2 first', tone: 'ok' } },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 76 } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy', meter: { value: 68 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-app', from: 'gateway', to: 'app', label: 'Tier 0 + 1' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'rl8-ok', edgeIds: ['u-gw', 'gw-app', 'app-db'], kind: 'request', ratePerSec: 1.0 },
        { id: 'rl8-shed', edgeIds: ['u-gw'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.88, phaseOffset: 0.45 }
      ]
    },
    {
      step: 9,
      shortLabel: 'Adaptive',
      badge: 'TECHNIQUE',
      title: 'Adaptive concurrency limits (AIMD / CoDel)',
      summary: [
        'Static rate limits go stale whenever a query slows down or pods scale. Adaptive limiters (like Netflix Concurrency Limits) adjust max in-flight concurrency dynamically using live p95 latency.',
        'They gently probe upward while latency is flat, and cut concurrency fast the moment queuing appears.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'allow', label: 'CONCURRENCY', value: 'auto-tuned', tone: 'good' },
        { id: 'rej', label: 'QUEUING', value: 'bounded', tone: 'good' },
        { id: 'cpu', label: 'GOODPUT', value: 'maximal', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'gateway', kind: 'gateway', label: 'Adaptive\nLimiter', pos: POS.gateway, tone: 'teal', status: 'healthy', bottomPill: 'AIMD feedback' },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'healthy', meter: { value: 72 } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy', meter: { value: 64 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-app', from: 'gateway', to: 'app', bidirectional: true, label: 'RTT signal' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'rl9-1', edgeIds: ['u-gw', 'gw-app', 'app-db'], kind: 'request', ratePerSec: 1.0 },
        { id: 'rl9-s', edgeIds: ['gw-app'], kind: 'health', ratePerSec: 0.6, phaseOffset: 0.5 }
      ]
    },
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Play: tune quota, toggle limiter & priority shedding',
      summary: [
        'Drag Incoming Traffic past 4,000 req/s and toggle the Rate Limiter off to watch Postgres and the API melt — then re-enable it and test Token Bucket vs Sliding Window.',
        'Toggle Priority Shedding to see how protecting Tier 0 checkout keeps revenue flowing even during 2×–3× traffic floods.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'Enforce per-tenant quotas atomically in Redis (Lua) · pick Token Bucket for bursts · return 429 + Retry-After · pair with priority load shedding.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'allow', label: 'ALLOWED / S', value: '2,800', tone: 'good' },
        { id: 'rej', label: '429 SHED / S', value: '1,700', tone: 'warn' },
        { id: 'p95', label: 'API P95', value: '100 ms', tone: 'good' },
        { id: 'cpu', label: 'BACKEND CPU', value: '93%', tone: 'warn' },
        { id: 'pri', label: 'CHECKOUT', value: '100% OK', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy', bottomPill: '4,500 req/s' },
        { id: 'gateway', kind: 'gateway', label: 'API\nGateway', pos: POS.gateway, tone: 'amber', status: 'warning', badge: { text: '1,700/s → 429', tone: 'warn' }, bottomPill: 'token-bucket + priority' },
        { id: 'redis', kind: 'cache', label: 'Redis\nCounters', pos: POS.redis, tone: 'green', status: 'healthy', badge: { text: 'atomic Lua', tone: 'ok' } },
        { id: 'app', kind: 'server', label: 'Orders\nAPI', pos: POS.app, tone: 'blue', status: 'warning', meter: { value: 93 } },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.db, tone: 'violet', status: 'healthy', meter: { value: 84 } }
      ],
      edges: [
        { id: 'u-gw', from: 'users', to: 'gateway' },
        { id: 'gw-r', from: 'gateway', to: 'redis', bidirectional: true },
        { id: 'gw-app', from: 'gateway', to: 'app', label: '2,800/s' },
        { id: 'app-db', from: 'app', to: 'db' }
      ],
      flows: [
        { id: 'rl10-in', edgeIds: ['u-gw'], kind: 'request', ratePerSec: 1.3 },
        { id: 'rl10-429', edgeIds: ['u-gw'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88, phaseOffset: 0.4 },
        { id: 'rl10-ok', edgeIds: ['gw-app', 'app-db'], kind: 'request', ratePerSec: 0.95 },
        { id: 'rl10-r', edgeIds: ['gw-r'], kind: 'health', ratePerSec: 0.8, phaseOffset: 0.2 }
      ]
    }
  ]
};
