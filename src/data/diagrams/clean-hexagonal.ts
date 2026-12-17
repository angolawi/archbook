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
  inTop: { gx: -3.2, gy: 0.4 },
  inBot: { gx: -2.4, gy: 3.1 },
  core: { gx: -0.1, gy: 0.3 },
  outTop: { gx: 1.0, gy: -3.2 },
  outMid: { gx: 3.2, gy: -1.4 },
  outBot: { gx: 4.9, gy: 0.8 },
  callout: { gx: -3.3, gy: -2.6 }
};

function computeHexagonalSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const inbound = String(state.inbound ?? 'rest');
  const outbound = String(state.outbound ?? 'postgres');
  const strictRule = Boolean(state.strictRule ?? true);

  const isFake = outbound === 'fake';
  const testTime = !strictRule ? '4.2 s (Spring)' : isFake ? '14 ms (pure)' : '1.4 s (Testcnt.)';
  const domainImports = strictRule ? '0 framework' : 'JPA + Jackson!';

  const inboundLabel =
    inbound === 'kafka'
      ? 'Kafka\nConsumer'
      : inbound === 'zeebe'
        ? 'Zeebe\nWorker'
        : 'REST\nController';

  const outboundNode: DiagramNodeSpec = isFake
    ? {
        id: 'out-mid',
        kind: 'cache',
        label: 'In-Memory\nFake',
        pos: POS.outMid,
        tone: 'green',
        status: 'healthy',
        badge: { text: '14 ms unit tests', tone: 'ok' }
      }
    : {
        id: 'out-mid',
        kind: 'database',
        label: 'Postgres\nJPA Adapter',
        pos: POS.outMid,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'maps @Entity ↔ Domain', tone: 'ok' }
      };

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'in-bot',
      kind: inbound === 'kafka' ? 'queue' : inbound === 'zeebe' ? 'orchestrator' : 'gateway',
      label: inboundLabel,
      pos: POS.inBot,
      tone: 'amber',
      status: 'healthy',
      bottomPill: 'driving adapter'
    },
    {
      id: 'core',
      kind: 'server',
      label: 'Domain &\nUse Cases',
      pos: POS.core,
      tone: strictRule ? 'blue' : 'rose',
      status: strictRule ? 'healthy' : 'warning',
      badge: strictRule
        ? { text: 'pure Java 21 core', tone: 'ok' }
        : { text: 'leaks @Entity / HTTP!', tone: 'danger' },
      bottomPill: 'in/out ports'
    },
    outboundNode,
    {
      id: 'out-bot',
      kind: 'queue',
      label: 'Kafka\nPublisher',
      pos: POS.outBot,
      tone: 'teal',
      status: 'healthy',
      badge: { text: 'driven adapter', tone: 'neutral' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'in-c', from: 'in-bot', to: 'core', label: 'in port' },
    { id: 'c-om', from: 'core', to: 'out-mid', label: 'out port' },
    { id: 'c-ob', from: 'core', to: 'out-bot', via: [{ gx: 2.2, gy: 1.0 }], style: 'dashed', label: 'event port' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'hx-1', edgeIds: ['in-c', 'c-om'], kind: inbound === 'kafka' ? 'event' : 'request', ratePerSec: 1.0 },
    { id: 'hx-2', edgeIds: ['c-ob'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.45 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'purity', label: 'CORE IMPORTS', value: domainImports, tone: strictRule ? 'good' : 'bad' },
    { id: 'test', label: 'TEST SPEED', value: testTime, tone: strictRule && isFake ? 'good' : strictRule ? 'neutral' : 'bad' },
    { id: 'inb', label: 'DRIVER', value: inbound.toUpperCase(), tone: 'neutral' },
    { id: 'swap', label: 'SWAP COST', value: strictRule ? '1 adapter' : 'rewrite core', tone: strictRule ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const CLEAN_HEXAGONAL_DIAGRAM: LessonDiagramSpec = {
  slug: 'clean-hexagonal',
  legend: ['request', 'event', 'response', 'fail'],
  sandbox: {
    hint: 'Swap Inbound drivers (REST/Kafka/Zeebe), swap Postgres for an In-Memory Fake, or break the Dependency Rule.',
    initialState: {
      inbound: 'rest',
      outbound: 'postgres',
      strictRule: true
    },
    controls: [
      {
        id: 'inbound',
        kind: 'select',
        label: 'Inbound Adapter',
        defaultValue: 'rest',
        options: [
          { value: 'rest', label: 'REST Controller' },
          { value: 'kafka', label: 'Kafka Consumer' },
          { value: 'zeebe', label: 'Zeebe JobWorker' }
        ]
      },
      {
        id: 'outbound',
        kind: 'select',
        label: 'Outbound Store',
        defaultValue: 'postgres',
        options: [
          { value: 'postgres', label: 'Postgres JPA (Prod)' },
          { value: 'fake', label: 'In-Memory Fake (Test)' }
        ]
      },
      { id: 'strictRule', kind: 'toggle', label: 'Enforce Dependency Rule', defaultValue: true }
    ],
    computeScene: computeHexagonalSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Layered trap',
      badge: 'PROBLEM',
      title: 'Classic 3-tier layering puts the database at the center',
      summary: [
        'In a typical Controller → Service → JpaRepository app, Hibernate @Entity classes leak straight into services and REST responses.',
        'Every business rule depends on JPA lazy loading, database schemas, and Spring annotations — making refactors painful and unit tests slow.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'When your database schema IS your domain model, every table migration ripples all the way to your HTTP API.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'purity', label: 'CENTER OF GRAVITY', value: 'JPA / DB', tone: 'bad' },
        { id: 'test', label: 'TEST SPEED', value: '4.2 s boot', tone: 'bad' }
      ],
      nodes: [
        { id: 'in-bot', kind: 'gateway', label: 'REST\nController', pos: POS.inBot, tone: 'amber', status: 'healthy' },
        { id: 'core', kind: 'server', label: 'Order\nService', pos: POS.core, tone: 'rose', status: 'warning', badge: { text: 'imports @Entity!', tone: 'danger' } },
        { id: 'out-mid', kind: 'database', label: 'Postgres\n@Entity', pos: POS.outMid, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'in-c', from: 'in-bot', to: 'core', label: 'depends →' },
        { id: 'c-om', from: 'core', to: 'out-mid', label: 'depends →' }
      ],
      flows: [{ id: 'h1', edgeIds: ['in-c', 'c-om'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 2,
      shortLabel: 'Flip arrow',
      badge: 'SOLUTION',
      title: 'The Dependency Rule: every arrow points inward',
      summary: [
        'Hexagonal (Ports & Adapters) and Clean Architecture place pure domain logic at the center with zero Spring, JPA, or Kafka imports.',
        'Infrastructure adapters sit on the outside and depend on interfaces (ports) defined inside the domain.'
      ],
      changes: [
        { op: '+', text: 'Domain core isolated from Spring & JPA' },
        { op: '~', text: 'Persistence arrow inverted via Repository port' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'purity', label: 'CORE IMPORTS', value: 'pure Java', tone: 'good' },
        { id: 'test', label: 'DEPENDENCY FLOW', value: 'inward →', tone: 'good' }
      ],
      nodes: [
        { id: 'in-bot', kind: 'gateway', label: 'REST\nAdapter', pos: POS.inBot, tone: 'amber', status: 'healthy' },
        { id: 'core', kind: 'server', label: 'Domain &\nUse Cases', pos: POS.core, tone: 'blue', status: 'healthy', badge: { text: '0 framework imports', tone: 'ok' } },
        { id: 'out-mid', kind: 'database', label: 'JPA\nAdapter', pos: POS.outMid, tone: 'violet', status: 'healthy', badge: { text: 'implements port', tone: 'ok' } }
      ],
      edges: [
        { id: 'in-c', from: 'in-bot', to: 'core', label: 'calls in-port' },
        { id: 'c-om', from: 'core', to: 'out-mid', label: 'out-port ← impl' }
      ],
      flows: [{ id: 'h2', edgeIds: ['in-c', 'c-om'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 3,
      shortLabel: 'Driving ports',
      badge: 'TECHNIQUE',
      title: 'Inbound (driving) adapters trigger the same use case',
      summary: [
        'A PlaceOrderUseCase input port does not care whether a request came from REST, a Kafka consumer, or a Camunda/Zeebe job worker.',
        'Each inbound adapter simply translates its transport payload into a domain command record and invokes the exact same use case.'
      ],
      changes: [{ op: '+', text: 'REST, Kafka, and Zeebe share 1 core use case' }],
      completedObjectives: [0],
      metrics: [
        { id: 'inb', label: 'DRIVERS', value: '3 adapters', tone: 'good' },
        { id: 'purity', label: 'DUPLICATION', value: '0%', tone: 'good' }
      ],
      nodes: [
        { id: 'in-top', kind: 'queue', label: 'Kafka\nConsumer', pos: POS.inTop, tone: 'teal', status: 'healthy' },
        { id: 'in-bot', kind: 'gateway', label: 'REST\nController', pos: POS.inBot, tone: 'amber', status: 'healthy' },
        { id: 'core', kind: 'server', label: 'PlaceOrder\nUseCase', pos: POS.core, tone: 'blue', status: 'healthy', bottomPill: 'inbound port' }
      ],
      edges: [
        { id: 'it-c', from: 'in-top', to: 'core' },
        { id: 'ib-c', from: 'in-bot', to: 'core' }
      ],
      flows: [
        { id: 'h3-1', edgeIds: ['it-c'], kind: 'event', ratePerSec: 0.8 },
        { id: 'h3-2', edgeIds: ['ib-c'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.5 }
      ]
    },
    {
      step: 4,
      shortLabel: 'Driven ports',
      badge: 'TECHNIQUE',
      title: 'Outbound (driven) adapters isolate DBs, Redis & partners',
      summary: [
        'Whenever the domain needs external I/O, it declares a narrow outbound port (OrderRepository, EventPublisher, PaymentPort).',
        'Postgres JPA, KafkaTemplate, and HTTP clients live in adapter packages that map domain objects to tables or JSON.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'purity', label: 'OUTBOUND PORTS', value: '3 seams', tone: 'good' },
        { id: 'swap', label: 'SWAP ADAPTER', value: 'localized', tone: 'good' }
      ],
      nodes: [
        { id: 'core', kind: 'server', label: 'Domain\nCore', pos: POS.core, tone: 'blue', status: 'healthy' },
        { id: 'out-top', kind: 'cache', label: 'Redis\nAdapter', pos: POS.outTop, tone: 'green', status: 'healthy' },
        { id: 'out-mid', kind: 'database', label: 'Postgres\nAdapter', pos: POS.outMid, tone: 'violet', status: 'healthy' },
        { id: 'out-bot', kind: 'queue', label: 'Kafka\nAdapter', pos: POS.outBot, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'c-ot', from: 'core', to: 'out-top', via: [{ gx: -0.2, gy: -1.6 }] },
        { id: 'c-om', from: 'core', to: 'out-mid' },
        { id: 'c-ob', from: 'core', to: 'out-bot', via: [{ gx: 2.2, gy: 1.0 }], style: 'dashed' }
      ],
      flows: [
        { id: 'h4-1', edgeIds: ['c-ot'], kind: 'response', ratePerSec: 0.8 },
        { id: 'h4-2', edgeIds: ['c-om'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.33 },
        { id: 'h4-3', edgeIds: ['c-ob'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.66 }
      ]
    },
    {
      step: 5,
      shortLabel: '14 ms tests',
      badge: 'SOLUTION',
      title: 'Fast domain tests without booting Spring Boot',
      summary: [
        'Swap PostgresAdapter for a 20-line InMemoryOrderRepository fake in JUnit 5 and test 50 edge cases in 14 milliseconds.',
        'Save slow Testcontainers integration tests strictly for verifying SQL queries, migrations, and Kafka serialization in adapters.'
      ],
      callout: {
        kind: 'tip',
        label: 'Testing pyramid win',
        text: 'Hundreds of 10 ms pure-domain tests + a thin layer of real Testcontainers adapter contract tests beat brittle Mockito mocks.'
      },
      changes: [
        { op: '+', text: 'In-memory fake adapter for domain tests' },
        { op: '~', text: 'Unit test suite 4.2 s → 14 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'test', label: 'DOMAIN TESTS', value: '14 ms', tone: 'good' },
        { id: 'purity', label: 'SPRING BOOT?', value: 'not needed', tone: 'good' }
      ],
      nodes: [
        { id: 'in-bot', kind: 'client', label: 'JUnit 5\nTest', pos: POS.inBot, status: 'healthy', bottomPill: 'no @SpringBootTest' },
        { id: 'core', kind: 'server', label: 'Domain &\nUse Cases', pos: POS.core, tone: 'blue', status: 'healthy' },
        { id: 'out-mid', kind: 'cache', label: 'In-Memory\nFake', pos: POS.outMid, tone: 'green', status: 'healthy', badge: { text: '14 ms run', tone: 'ok' } }
      ],
      edges: [
        { id: 'in-c', from: 'in-bot', to: 'core' },
        { id: 'c-om', from: 'core', to: 'out-mid' }
      ],
      flows: [{ id: 'h5', edgeIds: ['in-c', 'c-om'], kind: 'response', ratePerSec: 1.2 }]
    },
    {
      step: 6,
      shortLabel: 'Mapping tax',
      badge: 'TRADE-OFF',
      title: 'The real cost: DTO ↔ Domain ↔ Entity mapping',
      summary: [
        'Strict separation means converting JSON Request → Domain Command → Domain Entity → JPA @Entity (and back).',
        'For simple CRUD admin tables, that mapping boilerplate slows teams down without protecting any real business invariants.'
      ],
      callout: {
        kind: 'insight',
        label: 'Pragmatic rule',
        text: 'Use full Hexagonal separation for rich core domains (payments, scheduling, pricing); allow lightweight CRUD slices for read-only reporting or admin tables.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'purity', label: 'CORE DOMAIN', value: 'Hexagonal', tone: 'good' },
        { id: 'swap', label: 'SIMPLE CRUD', value: 'pragmatic', tone: 'warn' }
      ],
      nodes: [
        { id: 'in-bot', kind: 'gateway', label: 'HTTP DTO', pos: POS.inBot, tone: 'amber', status: 'healthy' },
        { id: 'core', kind: 'server', label: 'Domain\nModel', pos: POS.core, tone: 'blue', status: 'healthy' },
        { id: 'out-mid', kind: 'database', label: 'JPA @Entity', pos: POS.outMid, tone: 'violet', status: 'healthy' },
        {
          id: 'map-card',
          kind: 'callout-card',
          label: 'Where to Invest',
          pos: POS.callout,
          cardLines: [
            { text: 'Core invariants → Full Hexagonal', highlight: true },
            { text: 'Read projections → Direct SQL' },
            { text: 'Admin CRUD → Simple slice' }
          ]
        }
      ],
      edges: [
        { id: 'in-c', from: 'in-bot', to: 'core', label: 'map' },
        { id: 'c-om', from: 'core', to: 'out-mid', label: 'map' }
      ],
      flows: [{ id: 'h6', edgeIds: ['in-c', 'c-om'], kind: 'request', ratePerSec: 0.8 }]
    },
    {
      step: 7,
      shortLabel: 'Transactions',
      badge: 'TECHNIQUE',
      title: 'Where does @Transactional live?',
      summary: [
        'Keep @Transactional at the application/use-case boundary (or a thin Spring wrapper around the use case), never scattered inside individual repository adapters.',
        'That guarantees domain state updates and outbox event inserts commit atomically in one database transaction.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'purity', label: 'TX BOUNDARY', value: 'use case', tone: 'good' },
        { id: 'swap', label: 'ATOMICITY', value: 'DB + Outbox', tone: 'good' }
      ],
      nodes: [
        { id: 'in-bot', kind: 'gateway', label: 'Tx Wrapper\n(@Transactional)', pos: POS.inBot, tone: 'amber', status: 'healthy' },
        { id: 'core', kind: 'server', label: 'PlaceOrder\nUseCase', pos: POS.core, tone: 'blue', status: 'healthy' },
        { id: 'out-mid', kind: 'database', label: 'Orders +\nOutbox DB', pos: POS.outMid, tone: 'violet', status: 'healthy', badge: { text: '1 atomic commit', tone: 'ok' } }
      ],
      edges: [
        { id: 'in-c', from: 'in-bot', to: 'core' },
        { id: 'c-om', from: 'core', to: 'out-mid' }
      ],
      flows: [{ id: 'h7', edgeIds: ['in-c', 'c-om'], kind: 'request', ratePerSec: 0.9 }]
    },
    {
      step: 8,
      shortLabel: 'ArchUnit',
      badge: 'TECHNIQUE',
      title: 'Enforce architecture boundaries automatically in CI',
      summary: [
        'Slide decks rot in weeks — encode the dependency rule in an ArchUnit or Spring Modulith test that fails the build if `..domain..` ever imports `jakarta.persistence` or `org.springframework.web`.',
        'Automated fitness functions keep boundaries clean across large teams.'
      ],
      changes: [{ op: '+', text: 'ArchUnit CI guard on ..domain.. package' }],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'purity', label: 'CI ENFORCED', value: 'ArchUnit', tone: 'good' },
        { id: 'swap', label: 'DRIFT RISK', value: 'blocked', tone: 'good' }
      ],
      nodes: [
        { id: 'core', kind: 'server', label: 'domain.*', pos: POS.core, tone: 'blue', status: 'healthy', badge: { text: 'ArchUnit verified ✓', tone: 'ok' } },
        { id: 'out-mid', kind: 'database', label: 'adapter.jpa.*', pos: POS.outMid, tone: 'violet', status: 'healthy' }
      ],
      edges: [{ id: 'c-om', from: 'core', to: 'out-mid', style: 'dashed', label: 'no JPA in domain' }],
      flows: [{ id: 'h8', edgeIds: ['c-om'], kind: 'response', ratePerSec: 0.7 }]
    },
    {
      step: 9,
      shortLabel: 'Packages',
      badge: 'INSIGHT',
      title: 'Organize by feature/module first, hexagon second',
      summary: [
        'Package by business capability (`orders/domain`, `orders/application`, `orders/adapter`) rather than global horizontal layers (`controllers/`, `services/`, `repositories/`).',
        'Feature-first packaging matches Spring Modulith and makes extracting a future microservice trivial.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'purity', label: 'LAYOUT', value: 'feature-first', tone: 'good' },
        { id: 'swap', label: 'MODULITH', value: 'ready', tone: 'good' }
      ],
      nodes: [
        { id: 'core', kind: 'server', label: 'orders.*', pos: POS.core, tone: 'blue', status: 'healthy' },
        {
          id: 'pkg',
          kind: 'callout-card',
          label: 'Feature-First Hexagon',
          pos: POS.callout,
          cardLines: [
            { text: 'orders/domain/      (pure)', highlight: true },
            { text: 'orders/application/ (ports)' },
            { text: 'orders/adapter/in/  (REST/Kafka)' },
            { text: 'orders/adapter/out/ (JPA/HTTP)' }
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
      title: 'Play: swap Inbound & Outbound adapters live',
      summary: [
        'Swap the driving adapter between REST, Kafka, and Zeebe, swap Postgres for an In-Memory Fake, and toggle the Dependency Rule on/off.',
        'Notice that the core use case never changes a single line regardless of how requests arrive or where state is stored.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'Point all dependencies inward · isolate domain from JPA/HTTP · test core in milliseconds with fakes · enforce rules with ArchUnit.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'purity', label: 'CORE IMPORTS', value: '0 framework', tone: 'good' },
        { id: 'test', label: 'TEST SPEED', value: '1.4 s (Testcnt.)', tone: 'neutral' },
        { id: 'inb', label: 'DRIVER', value: 'REST', tone: 'neutral' },
        { id: 'swap', label: 'SWAP COST', value: '1 adapter', tone: 'good' }
      ],
      nodes: [
        { id: 'in-bot', kind: 'gateway', label: 'REST\nController', pos: POS.inBot, tone: 'amber', status: 'healthy', bottomPill: 'driving adapter' },
        { id: 'core', kind: 'server', label: 'Domain &\nUse Cases', pos: POS.core, tone: 'blue', status: 'healthy', badge: { text: 'pure Java 21 core', tone: 'ok' }, bottomPill: 'in/out ports' },
        { id: 'out-mid', kind: 'database', label: 'Postgres\nJPA Adapter', pos: POS.outMid, tone: 'violet', status: 'healthy', badge: { text: 'maps @Entity ↔ Domain', tone: 'ok' } },
        { id: 'out-bot', kind: 'queue', label: 'Kafka\nPublisher', pos: POS.outBot, tone: 'teal', status: 'healthy', badge: { text: 'driven adapter', tone: 'neutral' } }
      ],
      edges: [
        { id: 'in-c', from: 'in-bot', to: 'core', label: 'in port' },
        { id: 'c-om', from: 'core', to: 'out-mid', label: 'out port' },
        { id: 'c-ob', from: 'core', to: 'out-bot', via: [{ gx: 2.2, gy: 1.0 }], style: 'dashed', label: 'event port' }
      ],
      flows: [
        { id: 'h10-1', edgeIds: ['in-c', 'c-om'], kind: 'request', ratePerSec: 1.0 },
        { id: 'h10-2', edgeIds: ['c-ob'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.45 }
      ]
    }
  ]
};
