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
  users: { gx: -3.2, gy: 2.8 },
  ctxA: { gx: -1.3, gy: -1.6 },
  ctxB: { gx: 4.2, gy: 0.9 },
  acl: { gx: 0.7, gy: 3.1 },
  legacy: { gx: 4.0, gy: 3.8 },
  dbA: { gx: 1.5, gy: -4.2 },
  kafka: { gx: 1.9, gy: -1.6 },
  callout: { gx: -3.4, gy: -2.0 }
};

function computeDddSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const aggregateSize = String(state.aggregateSize ?? 'small');
  const aclOn = Boolean(state.aclEnabled ?? true);
  const crossCtxViaEvents = Boolean(state.eventIntegration ?? true);

  const isGod = aggregateSize === 'god';
  const lockConflicts = isGod ? '34% retry!' : '< 1%';
  const partnerBreak = aclOn ? 'isolated' : 'breaks core!';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'users',
      kind: 'users',
      label: 'Users',
      pos: POS.users,
      status: 'healthy',
      bottomPill: 'Concurrent writes'
    },
    {
      id: 'ctx-a',
      kind: 'server',
      label: isGod ? 'God Customer\nAggregate' : 'Order\nAggregate',
      pos: POS.ctxA,
      tone: isGod ? 'rose' : 'blue',
      status: isGod ? 'overloaded' : 'healthy',
      badge: isGod
        ? { text: 'locks Orders+Cart+Profile!', tone: 'danger' }
        : { text: 'small invariant boundary', tone: 'ok' },
      bottomPill: 'Sales Context'
    },
    {
      id: 'db-a',
      kind: 'database',
      label: 'Sales DB',
      pos: POS.dbA,
      tone: 'violet',
      status: isGod ? 'overloaded' : 'healthy',
      meter: { value: isGod ? 94 : 32 }
    },
    {
      id: 'ctx-b',
      kind: 'server',
      label: 'Billing\nContext',
      pos: POS.ctxB,
      tone: 'green',
      status: !aclOn ? 'warning' : 'healthy',
      badge: !aclOn ? { text: 'leaks legacy ERP!', tone: 'danger' } : { text: 'clean model', tone: 'ok' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'u-a', from: 'users', to: 'ctx-a' },
    { id: 'a-db', from: 'ctx-a', to: 'db-a' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'dd-1', edgeIds: ['u-a', 'a-db'], kind: isGod ? 'heavy' : 'request', ratePerSec: 1.0 }
  ];

  if (isGod) {
    flows.push({ id: 'dd-lock', edgeIds: ['a-db'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.88, phaseOffset: 0.35 });
  }

  if (crossCtxViaEvents) {
    nodes.push({
      id: 'kafka',
      kind: 'queue',
      label: 'Domain\nEvents',
      pos: POS.kafka,
      tone: 'teal',
      status: 'healthy',
      badge: { text: 'OrderPlaced', tone: 'ok' }
    });
    edges.push(
      { id: 'a-k', from: 'ctx-a', to: 'kafka', style: 'dashed' },
      { id: 'k-b', from: 'kafka', to: 'ctx-b', style: 'dashed' }
    );
    flows.push({ id: 'dd-ev', edgeIds: ['a-k', 'k-b'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.3 });
  } else {
    edges.push({ id: 'a-b', from: 'ctx-a', to: 'ctx-b', label: 'shared table!' });
    flows.push({ id: 'dd-sh', edgeIds: ['a-b'], kind: 'heavy', ratePerSec: 0.75, phaseOffset: 0.3 });
  }

  if (aclOn) {
    nodes.push({
      id: 'acl',
      kind: 'gateway',
      label: 'ACL\nTranslator',
      pos: POS.acl,
      tone: 'amber',
      status: 'healthy',
      badge: { text: 'shields core', tone: 'ok', position: 'bottom' }
    });
    edges.push({ id: 'b-acl', from: 'ctx-b', to: 'acl', style: 'dashed' });
    flows.push({ id: 'dd-acl', edgeIds: ['b-acl'], kind: 'health', ratePerSec: 0.65, phaseOffset: 0.6 });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'locks', label: 'LOCK CONFLICTS', value: lockConflicts, tone: isGod ? 'bad' : 'good' },
    { id: 'coupling', label: 'CONTEXT LINK', value: crossCtxViaEvents ? 'events' : 'shared DB', tone: crossCtxViaEvents ? 'good' : 'bad' },
    { id: 'acl', label: 'LEGACY CHANGE', value: partnerBreak, tone: aclOn ? 'good' : 'bad' },
    { id: 'autonomy', label: 'TEAM AUTONOMY', value: crossCtxViaEvents && aclOn ? 'high' : 'low', tone: crossCtxViaEvents && aclOn ? 'good' : 'warn' }
  ];

  return { nodes, edges, flows, metrics };
}

export const DDD_DIAGRAM: LessonDiagramSpec = {
  slug: 'ddd',
  legend: ['request', 'heavy', 'event', 'fail'],
  sandbox: {
    hint: 'Compare God Aggregates vs Small Aggregates, Shared DB vs Domain Events, and Anti-Corruption Layer protection.',
    initialState: {
      aggregateSize: 'small',
      eventIntegration: true,
      aclEnabled: true
    },
    controls: [
      {
        id: 'aggregateSize',
        kind: 'select',
        label: 'Aggregate Size',
        defaultValue: 'small',
        options: [
          { value: 'small', label: 'Small Invariant Aggregate' },
          { value: 'god', label: 'God Aggregate (Customer→All)' }
        ]
      },
      { id: 'eventIntegration', kind: 'toggle', label: 'Domain Events (vs Shared DB)', defaultValue: true },
      { id: 'aclEnabled', kind: 'toggle', label: 'Anti-Corruption Layer', defaultValue: true }
    ],
    computeScene: computeDddSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: '1 big model',
      badge: 'PROBLEM',
      title: 'One shared “Customer” model collapses under 4 teams',
      summary: [
        'Sales, Billing, Shipping, and Support all share one giant Customer table with 80 columns and conflicting meanings of “active”.',
        'Every team’s migration breaks another team’s tests — a single unified model cannot serve every department cleanly.'
      ],
      callout: {
        kind: 'warn',
        label: 'Core DDD insight',
        text: 'Words mean different things in different contexts: “Product” in Catalog (photos, SEO) is not “Product” in Warehouse (weight, aisle bin).'
      },
      completedObjectives: [],
      metrics: [
        { id: 'locks', label: 'MODELS', value: '1 giant table', tone: 'bad' },
        { id: 'autonomy', label: 'TEAM COUPLING', value: 'blocked', tone: 'bad' }
      ],
      nodes: [
        { id: 'ctx-a', kind: 'server', label: 'Sales +\nBilling +\nShipping', pos: POS.ctxA, tone: 'rose', status: 'overloaded', badge: { text: '80-col Customer!', tone: 'danger' } },
        { id: 'db-a', kind: 'database', label: 'Shared\nMonolith DB', pos: POS.dbA, tone: 'violet', status: 'warning' }
      ],
      edges: [{ id: 'a-db', from: 'ctx-a', to: 'db-a' }],
      flows: [{ id: 'd1', edgeIds: ['a-db'], kind: 'heavy', ratePerSec: 1.1 }]
    },
    {
      step: 2,
      shortLabel: 'Bounded ctx',
      badge: 'SOLUTION',
      title: 'Draw explicit Bounded Contexts with Ubiquitous Language',
      summary: [
        'Split the domain along business language boundaries: Sales owns Order & Price; Billing owns Invoice & Ledger; Shipping owns Parcel & Route.',
        'Each Bounded Context owns its own schema, terminology, and invariants — whether deployed as a Spring Modulith module or a microservice.'
      ],
      changes: [
        { op: '+', text: 'Separate Sales & Billing Bounded Contexts' },
        { op: '~', text: 'Each context owns its own language & tables' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'locks', label: 'CONTEXTS', value: 'explicit', tone: 'good' },
        { id: 'autonomy', label: 'TEAM AUTONOMY', value: 'high', tone: 'good' }
      ],
      nodes: [
        { id: 'ctx-a', kind: 'server', label: 'Sales\nContext', pos: POS.ctxA, tone: 'blue', status: 'healthy', badge: { text: 'Order, Cart', tone: 'ok' } },
        { id: 'db-a', kind: 'database', label: 'Sales DB', pos: POS.dbA, tone: 'violet', status: 'healthy' },
        { id: 'ctx-b', kind: 'server', label: 'Billing\nContext', pos: POS.ctxB, tone: 'green', status: 'healthy', badge: { text: 'Invoice, Tax', tone: 'ok' } }
      ],
      edges: [
        { id: 'a-db', from: 'ctx-a', to: 'db-a' }
      ],
      flows: [{ id: 'd2', edgeIds: ['a-db'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 3,
      shortLabel: 'Value objects',
      badge: 'TECHNIQUE',
      title: 'Replace primitive obsession with immutable Value Objects',
      summary: [
        'Passing raw BigDecimal amount and String currency around lets bugs add BRL to USD silently.',
        'An immutable Java record `Money(long cents, Currency currency)` validates currency matching in one place and carries zero database identity.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'locks', label: 'IDENTITY', value: 'by value', tone: 'good' },
        { id: 'autonomy', label: 'INVALID STATE', value: 'impossible', tone: 'good' }
      ],
      nodes: [
        { id: 'ctx-a', kind: 'server', label: 'Order\nEntity', pos: POS.ctxA, tone: 'blue', status: 'healthy', bottomPill: 'UUID identity' },
        {
          id: 'vo-card',
          kind: 'callout-card',
          label: 'Entity vs Value Object',
          pos: POS.callout,
          cardLines: [
            { text: 'Entity: Order (tracks ID over time)' },
            { text: 'Value Object: Money, CPF, Email', highlight: true },
            { text: 'Immutable Java records → self-validating' }
          ]
        }
      ],
      edges: [],
      flows: []
    },
    {
      step: 4,
      shortLabel: 'Aggregate',
      badge: 'TECHNIQUE',
      title: 'Aggregates are transactional consistency boundaries',
      summary: [
        'An Aggregate clusters an Aggregate Root (Order) and its child items (OrderLine) that must obey a strict invariant together (e.g., total ≤ credit limit).',
        'External code may only mutate OrderLines through the Order root, which increments an optimistic lock `@Version` on commit.'
      ],
      callout: {
        kind: 'insight',
        label: 'Golden rule',
        text: 'One transaction should modify ONE Aggregate instance. Cross-aggregate updates happen eventually via Domain Events.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'locks', label: 'CONSISTENCY', value: '1 tx / agg', tone: 'good' },
        { id: 'autonomy', label: 'ENTRY POINT', value: 'Order root', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'ctx-a', kind: 'server', label: 'Order\nRoot', pos: POS.ctxA, tone: 'blue', status: 'healthy', badge: { text: 'guards invariants', tone: 'ok' }, bottomPill: '@Version lock' },
        { id: 'db-a', kind: 'database', label: 'Sales DB', pos: POS.dbA, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'u-a', from: 'users', to: 'ctx-a' },
        { id: 'a-db', from: 'ctx-a', to: 'db-a' }
      ],
      flows: [{ id: 'd4', edgeIds: ['u-a', 'a-db'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 5,
      shortLabel: 'God agg.',
      badge: 'PROBLEM',
      title: 'Oversized aggregates cause severe lock contention',
      summary: [
        'Making `Customer` the Aggregate Root holding a List<Order> of 10,000 orders locks the entire customer graph whenever any order or address updates.',
        'Concurrent requests collide on optimistic locks, forcing retries and dragging down write throughput.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Reference other aggregates by ID (`CustomerId`), never by direct JPA `@OneToMany` object graphs.'
      },
      changes: [
        { op: '~', text: 'Oversized Customer→Orders aggregate locks hot rows' },
        { op: '~', text: 'Optimistic lock conflicts jump to 34%' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'locks', label: 'LOCK CONFLICTS', value: '34% retry!', tone: 'bad' },
        { id: 'autonomy', label: 'DB CPU', value: '94%', tone: 'bad' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'ctx-a', kind: 'server', label: 'God Customer\nAggregate', pos: POS.ctxA, tone: 'rose', status: 'overloaded', badge: { text: 'locks 10k rows!', tone: 'danger' } },
        { id: 'db-a', kind: 'database', label: 'Sales DB', pos: POS.dbA, tone: 'violet', status: 'overloaded', meter: { value: 94 } }
      ],
      edges: [
        { id: 'u-a', from: 'users', to: 'ctx-a' },
        { id: 'a-db', from: 'ctx-a', to: 'db-a' }
      ],
      flows: [
        { id: 'd5-1', edgeIds: ['u-a', 'a-db'], kind: 'heavy', ratePerSec: 1.2 },
        { id: 'd5-f', edgeIds: ['a-db'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.88, phaseOffset: 0.4 }
      ]
    },
    {
      step: 6,
      shortLabel: 'Small agg.',
      badge: 'SOLUTION',
      title: 'Design small aggregates & reference peers by ID',
      summary: [
        'Split `Customer` and `Order` into separate Aggregates; `Order` holds only `CustomerId` (a typed Value Object) plus its own lines.',
        'Updating a customer’s address never collides with placing a new order — lock conflicts drop below 1%.'
      ],
      changes: [
        { op: '~', text: 'Order holds CustomerId instead of Customer graph' },
        { op: '~', text: 'Lock conflicts 34% → <1%' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'locks', label: 'LOCK CONFLICTS', value: '< 1%', tone: 'good' },
        { id: 'autonomy', label: 'DB CPU', value: '32%', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Clients', pos: POS.users, status: 'healthy' },
        { id: 'ctx-a', kind: 'server', label: 'Order\nAggregate', pos: POS.ctxA, tone: 'blue', status: 'healthy', badge: { text: 'holds CustomerId', tone: 'ok' } },
        { id: 'db-a', kind: 'database', label: 'Sales DB', pos: POS.dbA, tone: 'violet', status: 'healthy', meter: { value: 32 } }
      ],
      edges: [
        { id: 'u-a', from: 'users', to: 'ctx-a' },
        { id: 'a-db', from: 'ctx-a', to: 'db-a' }
      ],
      flows: [{ id: 'd6', edgeIds: ['u-a', 'a-db'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 7,
      shortLabel: 'Domain events',
      badge: 'TECHNIQUE',
      title: 'Integrate Bounded Contexts via Domain Events',
      summary: [
        'When Sales commits an Order, it emits an immutable past-tense Domain Event (`OrderPlaced`) through the Transactional Outbox to Kafka.',
        'Billing subscribes and creates its own Invoice asynchronously — zero shared tables and zero synchronous coupling.'
      ],
      changes: [{ op: '+', text: 'OrderPlaced event bridges Sales → Billing' }],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'coupling', label: 'INTEGRATION', value: 'Domain Events', tone: 'good' },
        { id: 'autonomy', label: 'SHARED TABLES', value: '0', tone: 'good' }
      ],
      nodes: [
        { id: 'ctx-a', kind: 'server', label: 'Sales\nContext', pos: POS.ctxA, tone: 'blue', status: 'healthy' },
        { id: 'kafka', kind: 'queue', label: 'Kafka\nEvents', pos: POS.kafka, tone: 'teal', status: 'healthy', badge: { text: 'OrderPlaced', tone: 'ok' } },
        { id: 'ctx-b', kind: 'server', label: 'Billing\nContext', pos: POS.ctxB, tone: 'green', status: 'healthy', badge: { text: 'creates Invoice', tone: 'ok' } }
      ],
      edges: [
        { id: 'a-k', from: 'ctx-a', to: 'kafka', style: 'dashed' },
        { id: 'k-b', from: 'kafka', to: 'ctx-b', style: 'dashed' }
      ],
      flows: [{ id: 'd7', edgeIds: ['a-k', 'k-b'], kind: 'event', ratePerSec: 0.95 }]
    },
    {
      step: 8,
      shortLabel: 'ACL shield',
      badge: 'SOLUTION',
      title: 'Guard your domain with an Anti-Corruption Layer (ACL)',
      summary: [
        'Integrating with a messy legacy ERP or external banking protocol risks infecting your clean domain model with cryptic codes like `STATUS_X9`.',
        'An Anti-Corruption Layer translates external schemas into your Ubiquitous Language at the boundary so legacy changes never leak inward.'
      ],
      changes: [{ op: '+', text: 'Anti-Corruption Layer translates legacy ERP' }],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'acl', label: 'LEGACY LEAK', value: 'blocked', tone: 'good' },
        { id: 'autonomy', label: 'CORE MODEL', value: 'clean', tone: 'good' }
      ],
      nodes: [
        { id: 'ctx-b', kind: 'server', label: 'Billing\nContext', pos: POS.ctxB, tone: 'green', status: 'healthy' },
        { id: 'acl', kind: 'gateway', label: 'ACL\nTranslator', pos: POS.acl, tone: 'amber', status: 'healthy', badge: { text: 'shields core', tone: 'ok' } },
        { id: 'legacy', kind: 'server', label: 'Legacy\nERP', pos: POS.legacy, tone: 'stone', status: 'warning', badge: { text: 'cryptic XML', tone: 'warn' } }
      ],
      edges: [
        { id: 'b-acl', from: 'ctx-b', to: 'acl' },
        { id: 'acl-l', from: 'acl', to: 'legacy', style: 'dashed' }
      ],
      flows: [{ id: 'd8', edgeIds: ['b-acl', 'acl-l'], kind: 'request', ratePerSec: 0.85 }]
    },
    {
      step: 9,
      shortLabel: 'Subdomains',
      badge: 'INSIGHT',
      title: 'Focus DDD depth on your Core Subdomain',
      summary: [
        'Not every module deserves rich tactical DDD. Invest deep domain modeling in your Core Subdomain (competitive advantage, e.g., Pix settlement or pricing engine).',
        'Buy or use off-the-shelf SaaS for Generic Subdomains (Auth0/Keycloak, Stripe, SendGrid) and keep Supporting Subdomains simple.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'locks', label: 'CORE', value: 'rich DDD', tone: 'good' },
        { id: 'acl', label: 'GENERIC', value: 'buy / SaaS', tone: 'neutral' }
      ],
      nodes: [
        { id: 'ctx-a', kind: 'server', label: 'Core\nDomain', pos: POS.ctxA, tone: 'blue', status: 'healthy', badge: { text: 'deep DDD investment', tone: 'ok' } },
        {
          id: 'sub-card',
          kind: 'callout-card',
          label: 'Strategic DDD Map',
          pos: POS.callout,
          cardLines: [
            { text: 'Core:       rich aggregates + Hex', highlight: true },
            { text: 'Supporting: clean simple CRUD' },
            { text: 'Generic:    buy SaaS (Auth/Email)' }
          ]
        }
      ],
      edges: [],
      flows: []
    },
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Play: test Aggregate size, Events & ACL boundaries',
      summary: [
        'Switch between Small Invariant Aggregates and a God Customer Aggregate above, toggle Domain Events vs Shared DB, and toggle the Anti-Corruption Layer.',
        'Watch how right-sized aggregates eliminate lock conflicts while events and ACLs keep teams shipping independently.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'Draw Bounded Contexts · keep Aggregates small (1 tx per aggregate) · reference peers by ID · connect contexts via Domain Events · shield legacy behind an ACL.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'locks', label: 'LOCK CONFLICTS', value: '< 1%', tone: 'good' },
        { id: 'coupling', label: 'CONTEXT LINK', value: 'events', tone: 'good' },
        { id: 'acl', label: 'LEGACY CHANGE', value: 'isolated', tone: 'good' },
        { id: 'autonomy', label: 'TEAM AUTONOMY', value: 'high', tone: 'good' }
      ],
      nodes: [
        { id: 'users', kind: 'users', label: 'Users', pos: POS.users, status: 'healthy', bottomPill: 'Concurrent writes' },
        { id: 'ctx-a', kind: 'server', label: 'Order\nAggregate', pos: POS.ctxA, tone: 'blue', status: 'healthy', badge: { text: 'small invariant boundary', tone: 'ok' }, bottomPill: 'Sales Context' },
        { id: 'db-a', kind: 'database', label: 'Sales DB', pos: POS.dbA, tone: 'violet', status: 'healthy', meter: { value: 32 } },
        { id: 'kafka', kind: 'queue', label: 'Domain\nEvents', pos: POS.kafka, tone: 'teal', status: 'healthy', badge: { text: 'OrderPlaced', tone: 'ok' } },
        { id: 'ctx-b', kind: 'server', label: 'Billing\nContext', pos: POS.ctxB, tone: 'green', status: 'healthy', badge: { text: 'clean model', tone: 'ok' } },
        { id: 'acl', kind: 'gateway', label: 'ACL\nTranslator', pos: POS.acl, tone: 'amber', status: 'healthy', badge: { text: 'shields core', tone: 'ok' } }
      ],
      edges: [
        { id: 'u-a', from: 'users', to: 'ctx-a' },
        { id: 'a-db', from: 'ctx-a', to: 'db-a' },
        { id: 'a-k', from: 'ctx-a', to: 'kafka', style: 'dashed' },
        { id: 'k-b', from: 'kafka', to: 'ctx-b', style: 'dashed' },
        { id: 'b-acl', from: 'ctx-b', to: 'acl', style: 'dashed' }
      ],
      flows: [
        { id: 'd10-1', edgeIds: ['u-a', 'a-db'], kind: 'request', ratePerSec: 1.0 },
        { id: 'd10-2', edgeIds: ['a-k', 'k-b'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 'd10-3', edgeIds: ['b-acl'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0.6 }
      ]
    }
  ]
};
