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
  caller: { gx: -3.5, gy: 3.1 },
  god: { gx: -1.2, gy: 1.0 },
  port: { gx: 0.9, gy: -0.9 },
  top: { gx: -0.9, gy: -3.8 },
  mid: { gx: 3.5, gy: -2.4 },
  bot: { gx: 5.2, gy: 0.6 },
  callout: { gx: -3.5, gy: -1.8 }
};

function computeSolidSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const srp = Boolean(state.srp ?? true);
  const ocp = Boolean(state.ocp ?? true);
  const isp = Boolean(state.isp ?? true);
  const dip = Boolean(state.dip ?? true);

  const score = [srp, ocp, isp, dip].filter(Boolean).length;
  const testMs = dip ? '18 ms' : '3.8 s';
  const blast = !srp ? 'whole service' : !ocp ? 'checkout if/else' : '1 class';
  const coupling = score >= 4 ? 'loose' : score >= 2 ? 'moderate' : 'tight';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'caller',
      kind: 'client',
      label: 'REST / Tests',
      pos: POS.caller,
      status: 'healthy',
      bottomPill: dip ? 'unit test: 18 ms' : 'Spring boot: 3.8 s'
    },
    {
      id: 'god',
      kind: 'server',
      label: srp ? 'Checkout\nUseCase' : 'GodOrder\nService',
      pos: POS.god,
      tone: srp ? 'blue' : 'rose',
      status: !srp ? 'overloaded' : !ocp ? 'warning' : 'healthy',
      badge: !srp
        ? { text: '1,400 lines · 6 actors', tone: 'danger' }
        : !ocp
          ? { text: 'edit switch on new rail', tone: 'warn' }
          : { text: 'cohesive core', tone: 'ok' },
      bottomPill: dip ? 'depends on ports' : 'imports JPA + Stripe'
    }
  ];

  const edges: DiagramEdgeSpec[] = [{ id: 'c-g', from: 'caller', to: 'god' }];
  const flows: PacketFlowSpec[] = [{ id: 'ss-0', edgeIds: ['c-g'], kind: 'request', ratePerSec: 0.9 }];

  if (dip || isp) {
    nodes.push({
      id: 'port',
      kind: 'gateway',
      label: isp ? 'Narrow\nPorts' : 'Fat\nInterface',
      pos: POS.port,
      tone: isp ? 'teal' : 'amber',
      status: isp ? 'healthy' : 'warning',
      badge: isp ? { text: 'ISP + DIP boundary', tone: 'ok' } : { text: '18 unused methods', tone: 'warn' }
    });
    edges.push({ id: 'g-p', from: 'god', to: 'port' });
  }

  const hubId = dip || isp ? 'port' : 'god';

  nodes.push(
    {
      id: 'rail-a',
      kind: 'server',
      label: ocp ? 'Pix\nStrategy' : 'Hardcoded\nPayments',
      pos: POS.top,
      tone: ocp ? 'green' : 'stone',
      status: ocp ? 'healthy' : 'warning',
      badge: ocp ? { text: 'plugin bean', tone: 'ok' } : { text: 'if/else branch', tone: 'warn' }
    },
    {
      id: 'rail-b',
      kind: 'database',
      label: dip ? 'Postgres\nAdapter' : 'JpaRepo\nDirect',
      pos: POS.mid,
      tone: 'violet',
      status: 'healthy'
    },
    {
      id: 'rail-c',
      kind: 'queue',
      label: srp ? 'Audit\nListener' : 'Inline\nEmail+PDF',
      pos: POS.bot,
      tone: srp ? 'blue' : 'rose',
      status: srp ? 'healthy' : 'warning'
    }
  );

  edges.push(
    { id: 'h-a', from: hubId, to: 'rail-a', via: [{ gx: -1.1, gy: -1.2 }] },
    { id: 'h-b', from: hubId, to: 'rail-b' },
    { id: 'h-c', from: hubId, to: 'rail-c', via: [{ gx: 2.1, gy: 0.9 }], style: srp ? 'dashed' : 'solid' }
  );

  flows.push(
    { id: 'ss-a', edgeIds: dip || isp ? ['g-p', 'h-a'] : ['h-a'], kind: 'request', ratePerSec: 0.8 },
    { id: 'ss-b', edgeIds: dip || isp ? ['g-p', 'h-b'] : ['h-b'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.35 },
    { id: 'ss-c', edgeIds: dip || isp ? ['g-p', 'h-c'] : ['h-c'], kind: srp ? 'event' : 'heavy', ratePerSec: 0.7, phaseOffset: 0.7 }
  );

  const metrics: MetricCardSpec[] = [
    { id: 'blast', label: 'CHANGE BLAST', value: blast, tone: blast === '1 class' ? 'good' : blast === 'whole service' ? 'bad' : 'warn' },
    { id: 'test', label: 'UNIT TEST', value: testMs, tone: dip ? 'good' : 'bad' },
    { id: 'coupling', label: 'COUPLING', value: coupling, tone: coupling === 'loose' ? 'good' : coupling === 'tight' ? 'bad' : 'warn' },
    { id: 'rules', label: 'SOLID ACTIVE', value: `${score} / 4`, tone: score === 4 ? 'good' : score >= 2 ? 'warn' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const SOLID_DIAGRAM: LessonDiagramSpec = {
  slug: 'solid-principles',
  legend: ['request', 'heavy', 'event', 'fail'],
  sandbox: {
    hint: 'Toggle SRP, OCP, ISP, and DIP individually to see how each principle reduces blast radius and speeds up tests.',
    initialState: { srp: true, ocp: true, isp: true, dip: true },
    controls: [
      { id: 'srp', kind: 'toggle', label: 'SRP Split', defaultValue: true },
      { id: 'ocp', kind: 'toggle', label: 'OCP Strategies', defaultValue: true },
      { id: 'isp', kind: 'toggle', label: 'ISP Narrow Ports', defaultValue: true },
      { id: 'dip', kind: 'toggle', label: 'DIP Inversion', defaultValue: true }
    ],
    computeScene: computeSolidSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'God service',
      badge: 'PROBLEM',
      title: 'The 1,500-line Spring Boot God Service',
      summary: [
        'OrderService validates carts, calculates tax, calls Stripe and Pix, builds PDFs, writes JPA entities, and sends emails — all in one @Service class.',
        'Every team touches the same file, PRs collide daily, and a tax tweak accidentally breaks invoice emails.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'SRP is not “a class does one line of code” — it means a module should have one cohesive reason to change (one actor).'
      },
      completedObjectives: [],
      metrics: [
        { id: 'blast', label: 'CHANGE BLAST', value: 'whole service', tone: 'bad' },
        { id: 'test', label: 'TEST BOOT', value: '4.1 s', tone: 'bad' },
        { id: 'coupling', label: 'COUPLING', value: 'tangled', tone: 'bad' }
      ],
      nodes: [
        { id: 'caller', kind: 'client', label: 'Controller', pos: POS.caller, status: 'healthy' },
        {
          id: 'god',
          kind: 'server',
          label: 'OrderService\n(1,500 LOC)',
          pos: POS.god,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '6 unrelated actors!', tone: 'danger' }
        },
        { id: 'db', kind: 'database', label: 'Postgres', pos: POS.mid, tone: 'violet', status: 'healthy' },
        { id: 'ext', kind: 'gateway', label: 'Stripe +\nSMTP + PDF', pos: POS.bot, tone: 'stone', status: 'warning' }
      ],
      edges: [
        { id: 'c-g', from: 'caller', to: 'god' },
        { id: 'g-db', from: 'god', to: 'db' },
        { id: 'g-ext', from: 'god', to: 'ext' }
      ],
      flows: [
        { id: 's1-1', edgeIds: ['c-g', 'g-db'], kind: 'heavy', ratePerSec: 1.0 },
        { id: 's1-2', edgeIds: ['g-ext'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.9, phaseOffset: 0.4 }
      ]
    },
    {
      step: 2,
      shortLabel: 'SRP split',
      badge: 'SOLUTION',
      title: 'S — Split by actor & reason to change (SRP)',
      summary: [
        'Separate OrderPlacement (checkout team), TaxCalculator (finance team), and InvoiceMailer (comms team) into focused collaborators.',
        'Now a finance tax rule change touches one small class with zero risk of breaking email templates or Kafka publishers.'
      ],
      changes: [
        { op: '+', text: 'Focused domain services per business actor' },
        { op: '~', text: 'Change blast radius: whole service → 1 domain unit' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'blast', label: 'CHANGE BLAST', value: '1 actor', tone: 'good' },
        { id: 'test', label: 'CONFLICTS', value: 'rare', tone: 'good' },
        { id: 'coupling', label: 'COHESION', value: 'high', tone: 'good' }
      ],
      nodes: [
        { id: 'caller', kind: 'client', label: 'Controller', pos: POS.caller, status: 'healthy' },
        { id: 'god', kind: 'server', label: 'Checkout\nFlow', pos: POS.god, tone: 'blue', status: 'healthy' },
        { id: 'tax', kind: 'server', label: 'Tax\nPolicy', pos: POS.top, tone: 'green', status: 'healthy', badge: { text: 'finance team', tone: 'ok' } },
        { id: 'db', kind: 'database', label: 'Orders DB', pos: POS.mid, tone: 'violet', status: 'healthy' },
        { id: 'mail', kind: 'queue', label: 'Invoice\nEvents', pos: POS.bot, tone: 'teal', status: 'healthy', badge: { text: 'comms team', tone: 'ok' } }
      ],
      edges: [
        { id: 'c-g', from: 'caller', to: 'god' },
        { id: 'g-t', from: 'god', to: 'tax', via: [{ gx: -1.1, gy: -1.2 }] },
        { id: 'g-db', from: 'god', to: 'db' },
        { id: 'g-m', from: 'god', to: 'mail', via: [{ gx: 2.0, gy: 0.9 }], style: 'dashed' }
      ],
      flows: [
        { id: 's2-1', edgeIds: ['c-g', 'g-t'], kind: 'request', ratePerSec: 0.8 },
        { id: 's2-2', edgeIds: ['c-g', 'g-db'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.35 },
        { id: 's2-3', edgeIds: ['g-m'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.7 }
      ]
    },
    {
      step: 3,
      shortLabel: 'OCP pain',
      badge: 'PROBLEM',
      title: 'A growing switch statement breaks Open/Closed',
      summary: [
        'Every time product adds a new payment rail (Card → Pix → Boleto → Apple Pay), developers reopen CheckoutFlow and edit the same 200-line switch block.',
        'Reopening battle-tested checkout code for every new integration invites regressions on existing payment methods.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'blast', label: 'NEW RAIL', value: 'edits core', tone: 'bad' },
        { id: 'test', label: 'REGRESSION RISK', value: 'high', tone: 'bad' }
      ],
      nodes: [
        { id: 'caller', kind: 'client', label: 'Checkout', pos: POS.caller, status: 'healthy' },
        { id: 'god', kind: 'server', label: 'Payment\nSwitch', pos: POS.god, tone: 'amber', status: 'warning', badge: { text: 'if PIX / else if CARD…', tone: 'danger' } },
        { id: 'a', kind: 'gateway', label: 'Stripe', pos: POS.top, tone: 'stone', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Pix API', pos: POS.mid, tone: 'stone', status: 'healthy' }
      ],
      edges: [
        { id: 'c-g', from: 'caller', to: 'god' },
        { id: 'g-a', from: 'god', to: 'a', via: [{ gx: -1.1, gy: -1.2 }] },
        { id: 'g-b', from: 'god', to: 'b' }
      ],
      flows: [{ id: 's3', edgeIds: ['c-g', 'g-b'], kind: 'heavy', ratePerSec: 1.0 }]
    },
    {
      step: 4,
      shortLabel: 'OCP plugin',
      badge: 'SOLUTION',
      title: 'O — Extend via Spring-injected Strategy beans (OCP)',
      summary: [
        'Define a PaymentRail interface and let Spring auto-inject List<PaymentRail> into a registry map keyed by PaymentMethod.',
        'Adding Apple Pay becomes creating one new @Component class — zero edits to CheckoutFlow.'
      ],
      callout: {
        kind: 'tip',
        label: 'Spring Boot idiom',
        text: 'Constructor-injecting List<PaymentRail> wires every implementation automatically — no manual factory switch needed.'
      },
      changes: [
        { op: '+', text: 'PaymentRail port + Spring bean registry' },
        { op: '~', text: 'Adding a rail touches 0 lines in core checkout' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'blast', label: 'NEW RAIL', value: '+1 new class', tone: 'good' },
        { id: 'test', label: 'CORE EDITS', value: '0 lines', tone: 'good' }
      ],
      nodes: [
        { id: 'caller', kind: 'client', label: 'Checkout', pos: POS.caller, status: 'healthy' },
        { id: 'god', kind: 'gateway', label: 'Rail\nRegistry', pos: POS.god, tone: 'teal', status: 'healthy', bottomPill: 'Map<Method, Rail>' },
        { id: 'a', kind: 'server', label: 'CardRail', pos: POS.top, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'server', label: 'PixRail', pos: POS.mid, tone: 'green', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'ApplePay', pos: POS.bot, tone: 'violet', status: 'healthy', badge: { text: 'new @Component', tone: 'ok' } }
      ],
      edges: [
        { id: 'c-g', from: 'caller', to: 'god' },
        { id: 'g-a', from: 'god', to: 'a', via: [{ gx: -1.1, gy: -1.2 }] },
        { id: 'g-b', from: 'god', to: 'b' },
        { id: 'g-c', from: 'god', to: 'c', via: [{ gx: 2.0, gy: 0.9 }] }
      ],
      flows: [
        { id: 's4-1', edgeIds: ['c-g', 'g-a'], kind: 'request', ratePerSec: 0.7 },
        { id: 's4-2', edgeIds: ['c-g', 'g-b'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.33 },
        { id: 's4-3', edgeIds: ['c-g', 'g-c'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.66 }
      ]
    },
    {
      step: 5,
      shortLabel: 'LSP trap',
      badge: 'PROBLEM',
      title: 'L — Broken substitution blows up at runtime (LSP)',
      summary: [
        'BoletoRail implements PaymentRail, but throws UnsupportedOperationException inside refund() because bank slips cannot be instant-refunded.',
        'Callers trusting the PaymentRail contract crash in production — or sprout ugly instanceof checks everywhere.'
      ],
      callout: {
        kind: 'warn',
        label: 'LSP smell test',
        text: 'Any UnsupportedOperationException or caller instanceof check signals a broken subtype contract.'
      },
      completedObjectives: [0],
      metrics: [
        { id: 'blast', label: 'CONTRACT', value: 'broken (LSP)', tone: 'bad' },
        { id: 'test', label: 'RUNTIME', value: 'UnsupportedOp!', tone: 'bad' }
      ],
      nodes: [
        { id: 'god', kind: 'server', label: 'Refund\nWorker', pos: POS.god, tone: 'blue', status: 'warning' },
        { id: 'a', kind: 'server', label: 'CardRail', pos: POS.top, tone: 'green', status: 'healthy', badge: { text: 'refund() OK', tone: 'ok' } },
        { id: 'b', kind: 'server', label: 'BoletoRail', pos: POS.mid, tone: 'rose', status: 'down', badge: { text: 'throws UnsupportedOp!', tone: 'danger' } }
      ],
      edges: [
        { id: 'g-a', from: 'god', to: 'a', via: [{ gx: -1.1, gy: -1.2 }] },
        { id: 'g-b', from: 'god', to: 'b', style: 'severed' }
      ],
      flows: [{ id: 's5', edgeIds: ['g-b'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88 }]
    },
    {
      step: 6,
      shortLabel: 'ISP split',
      badge: 'SOLUTION',
      title: 'I — Split fat interfaces into narrow capability ports (ISP)',
      summary: [
        'Split PaymentRail into Chargeable (implemented by Card, Pix, Boleto) and InstantRefundable (implemented only by Card and Pix).',
        'Now the Java compiler enforces who supports instant refunds — zero runtime surprises and tiny mocks in tests.'
      ],
      changes: [
        { op: '+', text: 'Separate Chargeable & InstantRefundable ports' },
        { op: '~', text: 'Invalid refunds rejected at compile time' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'blast', label: 'CONTRACT', value: 'compile-safe', tone: 'good' },
        { id: 'test', label: 'LSP + ISP', value: 'satisfied', tone: 'good' }
      ],
      nodes: [
        { id: 'god', kind: 'gateway', label: 'Narrow\nPorts', pos: POS.god, tone: 'teal', status: 'healthy', bottomPill: 'Chargeable | Refundable' },
        { id: 'a', kind: 'server', label: 'Card + Pix', pos: POS.top, tone: 'green', status: 'healthy', badge: { text: 'Charge + Refund', tone: 'ok' } },
        { id: 'b', kind: 'server', label: 'Boleto', pos: POS.mid, tone: 'blue', status: 'healthy', badge: { text: 'Chargeable only', tone: 'ok' } }
      ],
      edges: [
        { id: 'g-a', from: 'god', to: 'a', via: [{ gx: -1.1, gy: -1.2 }] },
        { id: 'g-b', from: 'god', to: 'b' }
      ],
      flows: [
        { id: 's6-1', edgeIds: ['g-a'], kind: 'request', ratePerSec: 0.85 },
        { id: 's6-2', edgeIds: ['g-b'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.5 }
      ]
    },
    {
      step: 7,
      shortLabel: 'DIP pain',
      badge: 'PROBLEM',
      title: 'High-level domain logic coupled directly to JPA & HTTP clients',
      summary: [
        'When CheckoutService directly imports JpaOrderEntity and StripeHttpClient, testing one discount rule requires booting Spring + Testcontainers Postgres (4 seconds per test).',
        'Upgrading Hibernate or swapping payment providers forces changes across core business logic.'
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'test', label: 'UNIT TEST', value: '4.0 s boot', tone: 'bad' },
        { id: 'coupling', label: 'DOMAIN IMPORTS', value: 'JPA + HTTP', tone: 'bad' }
      ],
      nodes: [
        { id: 'god', kind: 'server', label: 'Checkout\nDomain', pos: POS.god, tone: 'rose', status: 'warning', badge: { text: 'imports Hibernate!', tone: 'danger' } },
        { id: 'db', kind: 'database', label: 'JPA / SQL', pos: POS.mid, tone: 'violet', status: 'healthy' },
        { id: 'ext', kind: 'gateway', label: 'Stripe SDK', pos: POS.bot, tone: 'stone', status: 'healthy' }
      ],
      edges: [
        { id: 'g-db', from: 'god', to: 'db', label: 'direct import' },
        { id: 'g-ext', from: 'god', to: 'ext', label: 'direct import' }
      ],
      flows: [{ id: 's7', edgeIds: ['g-db'], kind: 'heavy', ratePerSec: 0.9 }]
    },
    {
      step: 8,
      shortLabel: 'DIP invert',
      badge: 'SOLUTION',
      title: 'D — Invert dependencies behind domain-owned ports (DIP)',
      summary: [
        'CheckoutDomain defines the OrderStore and PaymentGateway interfaces it needs; infrastructure adapters implement those interfaces and point inward.',
        'Now domain unit tests run in plain Java in 18 ms using an in-memory fake — while Spring wires Postgres and Stripe in production.'
      ],
      changes: [
        { op: '+', text: 'Domain-owned ports (OrderStore, PaymentGateway)' },
        { op: '~', text: 'Unit test runtime 4.0 s → 18 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'test', label: 'UNIT TEST', value: '18 ms', tone: 'good' },
        { id: 'coupling', label: 'DOMAIN IMPORTS', value: 'pure Java', tone: 'good' }
      ],
      nodes: [
        { id: 'god', kind: 'server', label: 'Checkout\nDomain', pos: POS.god, tone: 'blue', status: 'healthy', badge: { text: 'pure Java 21', tone: 'ok' } },
        { id: 'port', kind: 'gateway', label: 'Domain\nPorts', pos: POS.port, tone: 'teal', status: 'healthy' },
        { id: 'db', kind: 'database', label: 'Postgres\nAdapter', pos: POS.mid, tone: 'violet', status: 'healthy' },
        { id: 'fake', kind: 'cache', label: 'In-Memory\nFake', pos: POS.top, tone: 'green', status: 'healthy', badge: { text: '18 ms tests', tone: 'ok' } }
      ],
      edges: [
        { id: 'g-p', from: 'god', to: 'port' },
        { id: 'p-db', from: 'port', to: 'db', label: 'prod' },
        { id: 'p-f', from: 'port', to: 'fake', via: [{ gx: -1.1, gy: -1.2 }], style: 'dashed', label: 'test' }
      ],
      flows: [
        { id: 's8-1', edgeIds: ['g-p', 'p-db'], kind: 'request', ratePerSec: 0.8 },
        { id: 's8-2', edgeIds: ['g-p', 'p-f'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.5 }
      ]
    },
    {
      step: 9,
      shortLabel: 'Pragmatism',
      badge: 'TRADE-OFF',
      title: 'When NOT to over-abstract with interfaces',
      summary: [
        'Creating an IUserService interface with a single UserServiceImpl just for ceremony adds indirection without flexibility.',
        'Introduce ports at real architectural seams: external I/O (DB, Kafka, HTTP partners), variable business policies (pricing/payment rails), and team boundaries.'
      ],
      callout: {
        kind: 'insight',
        label: 'Rule of thumb',
        text: 'Abstract across I/O boundaries and true variation points; keep internal pure-domain helper classes concrete and simple.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'blast', label: 'PORTS AT', value: 'I/O + policies', tone: 'good' },
        { id: 'coupling', label: 'BOILERPLATE', value: 'minimal', tone: 'good' }
      ],
      nodes: [
        { id: 'god', kind: 'server', label: 'Domain\nCore', pos: POS.god, tone: 'blue', status: 'healthy', bottomPill: 'concrete helpers' },
        { id: 'port', kind: 'gateway', label: 'I/O Seam\nPorts', pos: POS.port, tone: 'teal', status: 'healthy', badge: { text: 'DB / Kafka / HTTP', tone: 'ok' } },
        {
          id: 'rule',
          kind: 'callout-card',
          label: 'Where SOLID Pays Off',
          pos: POS.callout,
          cardLines: [
            { text: '✓ External HTTP / DB / Kafka', highlight: true },
            { text: '✓ Pluggable rails & tax rules' },
            { text: '✗ 1-to-1 CRUD DTO interfaces' }
          ]
        }
      ],
      edges: [{ id: 'g-p', from: 'god', to: 'port' }],
      flows: [{ id: 's9', edgeIds: ['g-p'], kind: 'request', ratePerSec: 0.8 }]
    },
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Play: toggle SOLID principles and inspect blast radius',
      summary: [
        'Turn SRP, OCP, ISP, and DIP on or off above to compare a tangled God Service against a clean, testable Spring Boot module.',
        'Notice how DIP unlocks 18 ms unit tests while OCP + ISP eliminate fragile switch blocks and runtime exceptions.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap',
        text: 'SRP by actor · OCP via Spring strategy beans · LSP honor contracts · ISP narrow ports · DIP invert I/O dependencies.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'blast', label: 'CHANGE BLAST', value: '1 class', tone: 'good' },
        { id: 'test', label: 'UNIT TEST', value: '18 ms', tone: 'good' },
        { id: 'coupling', label: 'COUPLING', value: 'loose', tone: 'good' },
        { id: 'rules', label: 'SOLID ACTIVE', value: '4 / 4', tone: 'good' }
      ],
      nodes: [
        { id: 'caller', kind: 'client', label: 'REST / Tests', pos: POS.caller, status: 'healthy', bottomPill: 'unit test: 18 ms' },
        { id: 'god', kind: 'server', label: 'Checkout\nUseCase', pos: POS.god, tone: 'blue', status: 'healthy', badge: { text: 'cohesive core', tone: 'ok' }, bottomPill: 'depends on ports' },
        { id: 'port', kind: 'gateway', label: 'Narrow\nPorts', pos: POS.port, tone: 'teal', status: 'healthy', badge: { text: 'ISP + DIP boundary', tone: 'ok' } },
        { id: 'rail-a', kind: 'server', label: 'Pix\nStrategy', pos: POS.top, tone: 'green', status: 'healthy', badge: { text: 'plugin bean', tone: 'ok' } },
        { id: 'rail-b', kind: 'database', label: 'Postgres\nAdapter', pos: POS.mid, tone: 'violet', status: 'healthy' },
        { id: 'rail-c', kind: 'queue', label: 'Audit\nListener', pos: POS.bot, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'c-g', from: 'caller', to: 'god' },
        { id: 'g-p', from: 'god', to: 'port' },
        { id: 'h-a', from: 'port', to: 'rail-a', via: [{ gx: -1.1, gy: -1.2 }] },
        { id: 'h-b', from: 'port', to: 'rail-b' },
        { id: 'h-c', from: 'port', to: 'rail-c', via: [{ gx: 2.1, gy: 0.9 }], style: 'dashed' }
      ],
      flows: [
        { id: 's10-a', edgeIds: ['c-g', 'g-p', 'h-a'], kind: 'request', ratePerSec: 0.8 },
        { id: 's10-b', edgeIds: ['g-p', 'h-b'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.35 },
        { id: 's10-c', edgeIds: ['g-p', 'h-c'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.7 }
      ]
    }
  ]
};
