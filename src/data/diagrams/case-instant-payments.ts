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
// Every simultaneous pair is spaced > 2.2 grid units apart with zero crossing edges.
const POS = {
  // Core 6-node Pix architecture (used consistently across Steps 2–12)
  payer: { gx: -3.5, gy: 3.5 }, // (-308, 0)
  api: { gx: -1.5, gy: 1.5 }, // (-132, 0)
  topMid: { gx: -1.8, gy: -2.8 }, // (+44, -106) — Zeebe / DICT Redis / Fraud / Outbox Kafka
  topRight: { gx: 0.7, gy: -5.3 }, // (+264, -106) — Central SPI / Central DICT / Push & Receipts
  botMid: { gx: 2.8, gy: 1.8 }, // (+44, +106) — Ledger Postgres / Recon Engine
  botRight: { gx: 5.3, gy: -0.7 }, // (+264, +106) — Outbox & Recon / SPI (Step 11)

  // Step 1: 4-node end-to-end SLO overview + top callout card
  s1Payer: { gx: -2.5, gy: 4.5 }, // (-308, +46)
  s1Api: { gx: -0.5, gy: 2.5 }, // (-132, +46)
  s1Spi: { gx: 1.5, gy: 0.5 }, // (+44, +46)
  s1Payee: { gx: 3.7, gy: -1.7 }, // (+238, +46)
  s1Card: { gx: -2.4, gy: -2.4 }, // (0, -110)

  // Callout cards positioned clear of active nodes
  cardTopRight: { gx: -0.5, gy: -3.9 }, // (+150, -101) — Steps 2, 3, 5, 6
  cardMidRight: { gx: 2.8, gy: -2.8 }, // (+246, 0) — Step 7
  cardBotRight: { gx: 5.1, gy: -0.5 } // (+246, +106) — Steps 8, 9, 10
};

function makePayer(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'payer',
    kind: 'client',
    label: 'Alice\nPix App',
    pos: POS.payer,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeApi(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'api',
    kind: 'server',
    label: 'Pix\nAPI',
    pos: POS.api,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeLedger(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'ledger',
    kind: 'database',
    label: 'Ledger\nPostgres',
    pos: POS.botMid,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function makeZeebe(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'zeebe',
    kind: 'orchestrator',
    label: 'Zeebe\nSaga',
    pos: POS.topMid,
    tone: 'teal',
    status: 'healthy',
    ...overrides
  };
}

function makeSpi(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'spi',
    kind: 'gateway',
    label: 'Central\nSPI',
    pos: POS.topRight,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function makeKafka(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'kafka',
    kind: 'queue',
    label: 'Outbox &\nRecon',
    pos: POS.botRight,
    tone: 'green',
    status: 'healthy',
    ...overrides
  };
}

function computeInstantPaymentsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const ledgerMode = String(state.ledgerMode ?? 'double-entry');
  const idempotency = Boolean(state.idempotency ?? true);
  const clearingOutcome = String(state.clearingOutcome ?? 'settled-ok');
  const timeoutPolicy = String(state.timeoutPolicy ?? 'zeebe-reconcile');
  const clientRetry = Boolean(state.clientRetry ?? false);

  const isDoubleEntry = ledgerMode === 'double-entry';
  const isDuplicateCharge = clientRetry && !idempotency;
  const isBlindRefundLoss = clearingOutcome === 'spi-timeout' && timeoutPolicy === 'blind-refund';
  const hasFloatDrift = !isDoubleEntry;

  // Metrics
  const invariantMetric: MetricCardSpec = isDuplicateCharge
    ? { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Dup Debit ($240)!', tone: 'bad' }
    : isBlindRefundLoss
      ? { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Free-Money Loss!', tone: 'bad' }
      : hasFloatDrift
        ? { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Float Drift (No Σ=0)', tone: 'bad' }
        : { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Balanced (Σ=0) ✓', tone: 'good' };

  let settlementMetric: MetricCardSpec;
  if (clearingOutcome === 'settled-ok') {
    settlementMetric = isDuplicateCharge
      ? { id: 'settlement', label: 'SETTLEMENT STATE', value: 'Settled ×2!', tone: 'bad' }
      : { id: 'settlement', label: 'SETTLEMENT STATE', value: 'Settled (pacs.002)', tone: 'good' };
  } else if (clearingOutcome === 'rejected-insuff') {
    settlementMetric = isDuplicateCharge
      ? { id: 'settlement', label: 'SETTLEMENT STATE', value: 'Retry Race!', tone: 'bad' }
      : { id: 'settlement', label: 'SETTLEMENT STATE', value: 'Hold Released ✓', tone: 'good' };
  } else {
    settlementMetric = isBlindRefundLoss
      ? { id: 'settlement', label: 'SETTLEMENT STATE', value: 'Double Loss!', tone: 'bad' }
      : {
          id: 'settlement',
          label: 'SETTLEMENT STATE',
          value: 'Reconciled ✓',
          tone: isDuplicateCharge ? 'bad' : hasFloatDrift ? 'warn' : 'good'
        };
  }

  let latencyMetric: MetricCardSpec;
  if (clearingOutcome === 'settled-ok') {
    latencyMetric = {
      id: 'latency',
      label: 'END-TO-END P95',
      value: clientRetry ? '1.35 s' : '0.85 s',
      tone: 'good'
    };
  } else if (clearingOutcome === 'rejected-insuff') {
    latencyMetric = {
      id: 'latency',
      label: 'END-TO-END P95',
      value: clientRetry ? '0.92 s' : '0.58 s',
      tone: 'good'
    };
  } else {
    latencyMetric = isBlindRefundLoss
      ? { id: 'latency', label: 'END-TO-END P95', value: '3.10 s (timeout)', tone: 'bad' }
      : { id: 'latency', label: 'END-TO-END P95', value: '2.20 s (polled)', tone: 'warn' };
  }

  const auditMetric: MetricCardSpec =
    isDuplicateCharge || isBlindRefundLoss
      ? { id: 'audit', label: 'AUDIT STATUS', value: 'Recon Alert!', tone: 'bad' }
      : hasFloatDrift
        ? { id: 'audit', label: 'AUDIT STATUS', value: 'History Lost!', tone: 'bad' }
        : { id: 'audit', label: 'AUDIT STATUS', value: 'Immutable ✓', tone: 'good' };

  const metrics: MetricCardSpec[] = [invariantMetric, settlementMetric, latencyMetric, auditMetric];

  // Nodes
  const payerNode = makePayer({
    tone: isDuplicateCharge || isBlindRefundLoss ? 'rose' : clientRetry ? 'amber' : 'blue',
    status: isDuplicateCharge || isBlindRefundLoss ? 'overloaded' : clientRetry ? 'warning' : 'healthy',
    badge: isDuplicateCharge
      ? { text: 'charged $240!', tone: 'danger' }
      : isBlindRefundLoss
        ? { text: 'refunded + paid!', tone: 'danger' }
        : clientRetry
          ? { text: 'retry deduped ✓', tone: 'ok' }
          : clearingOutcome === 'rejected-insuff'
            ? { text: 'rejected ($0)', tone: 'warn' }
            : clearingOutcome === 'spi-timeout'
              ? { text: 'settled after poll', tone: 'ok' }
              : { text: 'paid $120 ✓', tone: 'ok' },
    bottomPill: clientRetry ? '4G retry ×2' : '1× POST /pix'
  });

  const apiNode = makeApi({
    tone: isDuplicateCharge ? 'rose' : idempotency ? 'green' : 'amber',
    status: isDuplicateCharge ? 'overloaded' : !idempotency ? 'warning' : 'healthy',
    badge: isDuplicateCharge
      ? { text: 'no E2EID check!', tone: 'danger' }
      : clientRetry
        ? { text: 'E2EID replayed ✓', tone: 'ok' }
        : idempotency
          ? { text: 'E2EID locked ✓', tone: 'ok' }
          : { text: 'no E2EID guard', tone: 'warn' },
    bottomPill: idempotency ? 'UNIQUE E2EID' : 'unprotected'
  });

  const zeebeNode = makeZeebe({
    tone: isBlindRefundLoss || isDuplicateCharge ? 'rose' : clearingOutcome === 'spi-timeout' ? 'amber' : 'teal',
    status: isBlindRefundLoss || isDuplicateCharge ? 'overloaded' : clearingOutcome === 'spi-timeout' ? 'warning' : 'healthy',
    badge:
      clearingOutcome === 'settled-ok'
        ? isDuplicateCharge
          ? { text: '2 sagas ran!', tone: 'danger' }
          : { text: '4/4 steps ok', tone: 'ok' }
        : clearingOutcome === 'rejected-insuff'
          ? { text: 'hold compensated', tone: 'warn' }
          : isBlindRefundLoss
            ? { text: 'blind refund!', tone: 'danger' }
            : { text: 'polled status ✓', tone: 'ok' },
    bottomPill:
      clearingOutcome === 'spi-timeout'
        ? isBlindRefundLoss
          ? 'auto-undo bug'
          : 'GetTxStatus()'
        : clearingOutcome === 'rejected-insuff'
          ? 'safe rollback'
          : 'pacs.008 → 002'
  });

  const spiNode = makeSpi({
    tone:
      clearingOutcome === 'rejected-insuff'
        ? 'rose'
        : clearingOutcome === 'spi-timeout'
          ? 'amber'
          : isDuplicateCharge
            ? 'rose'
            : 'green',
    status:
      clearingOutcome === 'rejected-insuff'
        ? 'down'
        : clearingOutcome === 'spi-timeout' || isDuplicateCharge
          ? 'warning'
          : 'healthy',
    badge:
      clearingOutcome === 'settled-ok'
        ? isDuplicateCharge
          ? { text: 'settled ×2!', tone: 'danger' }
          : { text: 'pacs.002 OK', tone: 'ok' }
        : clearingOutcome === 'rejected-insuff'
          ? { text: 'pacs.002 RJCT', tone: 'danger' }
          : { text: 'timeout (settled!)', tone: 'warn' },
    bottomPill:
      clearingOutcome === 'settled-ok'
        ? 'instant clear'
        : clearingOutcome === 'rejected-insuff'
          ? 'rejected at SPI'
          : 'ACK lost on wire'
  });

  const ledgerNode = makeLedger({
    tone: isDuplicateCharge || isBlindRefundLoss || hasFloatDrift ? 'rose' : 'violet',
    status: isDuplicateCharge || isBlindRefundLoss || hasFloatDrift ? 'overloaded' : 'healthy',
    badge: isDuplicateCharge
      ? { text: '-$240 debited!', tone: 'danger' }
      : isBlindRefundLoss
        ? { text: '-$120 leaked!', tone: 'danger' }
        : hasFloatDrift
          ? { text: 'UPDATE float!', tone: 'danger' }
          : clearingOutcome === 'rejected-insuff'
            ? { text: 'hold released ✓', tone: 'ok' }
            : { text: 'SUM = 0 ✓', tone: 'ok' },
    bottomPill: isDoubleEntry ? 'append-only ¢' : 'mutable row'
  });

  const kafkaNode = makeKafka({
    tone: isDuplicateCharge || isBlindRefundLoss ? 'rose' : hasFloatDrift ? 'amber' : 'green',
    status: isDuplicateCharge || isBlindRefundLoss ? 'overloaded' : hasFloatDrift ? 'warning' : 'healthy',
    badge:
      isDuplicateCharge || isBlindRefundLoss
        ? { text: 'drift alert!', tone: 'danger' }
        : hasFloatDrift
          ? { text: 'audit gap!', tone: 'warn' }
          : { text: 'T+0 matched ✓', tone: 'ok' },
    bottomPill: isDuplicateCharge || isBlindRefundLoss ? 'SPI mismatch!' : 'outbox + recon'
  });

  const nodes: DiagramNodeSpec[] = [payerNode, apiNode, zeebeNode, spiNode, ledgerNode, kafkaNode];

  const edges: DiagramEdgeSpec[] = [
    { id: 'payer-api', from: 'payer', to: 'api', bidirectional: true },
    { id: 'api-ledger', from: 'api', to: 'ledger', bidirectional: true },
    { id: 'api-zeebe', from: 'api', to: 'zeebe' },
    { id: 'zeebe-ledger', from: 'zeebe', to: 'ledger', bidirectional: true },
    {
      id: 'zeebe-spi',
      from: 'zeebe',
      to: 'spi',
      bidirectional: true,
      style: clearingOutcome === 'spi-timeout' ? 'dashed' : 'solid',
      label:
        clearingOutcome === 'spi-timeout'
          ? isBlindRefundLoss
            ? 'timeout!'
            : 'poll E2EID'
          : 'pacs.008/002'
    },
    { id: 'ledger-kafka', from: 'ledger', to: 'kafka' },
    { id: 'spi-kafka', from: 'spi', to: 'kafka', style: 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'sb-in',
      edgeIds: ['payer-api', 'api-ledger'],
      kind: isDuplicateCharge ? 'heavy' : 'request',
      ratePerSec: clientRetry ? 1.25 : 0.8
    },
    {
      id: 'sb-orch',
      edgeIds: ['api-zeebe'],
      kind: isDuplicateCharge ? 'heavy' : 'request',
      ratePerSec: clientRetry && !idempotency ? 1.1 : 0.75,
      phaseOffset: 0.2
    }
  ];

  if (clearingOutcome === 'settled-ok') {
    flows.push(
      {
        id: 'sb-spi',
        edgeIds: ['zeebe-spi'],
        kind: isDuplicateCharge ? 'heavy' : 'response',
        ratePerSec: isDuplicateCharge ? 1.1 : 0.85,
        phaseOffset: 0.35
      },
      {
        id: 'sb-fin',
        edgeIds: ['zeebe-ledger', 'ledger-kafka'],
        kind: hasFloatDrift || isDuplicateCharge ? 'fail' : 'event',
        ratePerSec: 0.8,
        failAtProgress: hasFloatDrift || isDuplicateCharge ? 0.88 : undefined,
        phaseOffset: 0.55
      },
      {
        id: 'sb-recon',
        edgeIds: ['spi-kafka'],
        kind: isDuplicateCharge ? 'fail' : 'health',
        ratePerSec: 0.5,
        failAtProgress: isDuplicateCharge ? 0.85 : undefined,
        phaseOffset: 0.75
      }
    );
  } else if (clearingOutcome === 'rejected-insuff') {
    flows.push(
      {
        id: 'sb-rjct',
        edgeIds: ['zeebe-spi'],
        kind: 'fail',
        ratePerSec: 0.8,
        failAtProgress: 0.88,
        phaseOffset: 0.3
      },
      {
        id: 'sb-comp',
        edgeIds: ['zeebe-ledger'],
        kind: 'compensate',
        ratePerSec: 0.85,
        phaseOffset: 0.55
      },
      {
        id: 'sb-out',
        edgeIds: ['ledger-kafka'],
        kind: 'event',
        ratePerSec: 0.65,
        phaseOffset: 0.75
      }
    );
  } else if (isBlindRefundLoss) {
    flows.push(
      {
        id: 'sb-tmo',
        edgeIds: ['zeebe-spi'],
        kind: 'fail',
        ratePerSec: 0.85,
        failAtProgress: 0.55,
        phaseOffset: 0.25
      },
      {
        id: 'sb-bad-undo',
        edgeIds: ['zeebe-ledger'],
        kind: 'compensate',
        ratePerSec: 0.9,
        phaseOffset: 0.5
      },
      {
        id: 'sb-drift',
        edgeIds: ['spi-kafka'],
        kind: 'fail',
        ratePerSec: 0.75,
        failAtProgress: 0.88,
        phaseOffset: 0.75
      }
    );
  } else {
    // SPI timeout + Zeebe status query reconciliation
    flows.push(
      {
        id: 'sb-poll',
        edgeIds: ['zeebe-spi'],
        kind: 'health',
        ratePerSec: 0.95,
        phaseOffset: 0.25
      },
      {
        id: 'sb-fin',
        edgeIds: ['zeebe-ledger', 'ledger-kafka'],
        kind: hasFloatDrift || isDuplicateCharge ? 'fail' : 'response',
        ratePerSec: 0.75,
        failAtProgress: hasFloatDrift || isDuplicateCharge ? 0.88 : undefined,
        phaseOffset: 0.55
      },
      {
        id: 'sb-recon',
        edgeIds: ['spi-kafka'],
        kind: isDuplicateCharge ? 'fail' : 'health',
        ratePerSec: 0.5,
        failAtProgress: isDuplicateCharge ? 0.85 : undefined,
        phaseOffset: 0.78
      }
    );
  }

  return { nodes, edges, flows, metrics };
}

export const CASE_INSTANT_PAYMENTS_DIAGRAM: LessonDiagramSpec = {
  slug: 'case-instant-payments',
  legend: ['request', 'heavy', 'response', 'health', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch ledger modes, inject a 4G mobile retry with or without E2EID protection, and test SPI clearing timeouts against blind refunds vs Zeebe status polling.',
    initialState: {
      ledgerMode: 'double-entry',
      idempotency: true,
      clearingOutcome: 'settled-ok',
      timeoutPolicy: 'zeebe-reconcile',
      clientRetry: false
    },
    controls: [
      {
        id: 'ledgerMode',
        kind: 'select',
        label: 'Ledger Model',
        options: [
          { value: 'double-entry', label: 'Double-Entry (Cents)' },
          { value: 'mutable-row', label: 'Mutable Float Row' }
        ],
        defaultValue: 'double-entry'
      },
      {
        id: 'idempotency',
        kind: 'toggle',
        label: 'Atomic E2EID Guard',
        defaultValue: true
      },
      {
        id: 'clearingOutcome',
        kind: 'select',
        label: 'Clearing Outcome',
        options: [
          { value: 'settled-ok', label: 'SPI Settled (pacs.002)' },
          { value: 'rejected-insuff', label: 'SPI Rejected' },
          { value: 'spi-timeout', label: 'SPI Timeout (Unknown)' }
        ],
        defaultValue: 'settled-ok'
      },
      {
        id: 'timeoutPolicy',
        kind: 'select',
        label: 'Timeout Policy',
        options: [
          { value: 'zeebe-reconcile', label: 'Zeebe Status Query' },
          { value: 'blind-refund', label: 'Blind Auto-Refund' }
        ],
        defaultValue: 'zeebe-reconcile'
      },
      {
        id: 'clientRetry',
        kind: 'toggle',
        label: 'Inject 4G Retry (×2)',
        defaultValue: false
      }
    ],
    computeScene: computeInstantPaymentsSandbox
  },
  steps: [
    // STEP 1 — INSIGHT: Pix SLOs
    {
      step: 1,
      shortLabel: 'Pix SLOs',
      badge: 'INSIGHT',
      title: 'Instant payments demand 24×7 speed, zero lost money, and auditability',
      summary: [
        'A Pix-like instant payment rail settles bank-to-bank transfers 24×7 with p99 under 2.5 seconds and 99.99% availability.',
        'Unlike social feeds, you can never lose, invent, or double-charge a single cent — every movement must be provably exact-once and regulator-auditable.'
      ],
      callout: {
        kind: 'insight',
        label: 'Interview opener',
        text: 'Clarify non-functional invariants first: integer minor units, CP consistency on money movement, strict clearing SLOs, and full T+0 reconciliation.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'invariant', label: 'MONEY EFFECT', value: 'Exact-once', tone: 'good' },
        { id: 'settlement', label: 'AVAILABILITY', value: '99.99% (24×7)', tone: 'good' },
        { id: 'latency', label: 'E2E SLO (P99)', value: '< 2.5 s', tone: 'good' },
        { id: 'audit', label: 'AUDIT TRAIL', value: 'Regulator-grade', tone: 'neutral' }
      ],
      nodes: [
        makePayer({
          pos: POS.s1Payer,
          badge: { text: 'Pay $120.00', tone: 'ok' },
          bottomPill: 'instant UX'
        }),
        makeApi({
          pos: POS.s1Api,
          label: 'Payer\nPSP API',
          badge: { text: 'Java / Spring', tone: 'neutral' },
          bottomPill: 'CP ledger'
        }),
        makeSpi({
          pos: POS.s1Spi,
          badge: { text: 'ISO 20022', tone: 'ok' },
          bottomPill: 'real-time clear'
        }),
        {
          id: 'payee',
          kind: 'server',
          label: 'Bob\nBank',
          pos: POS.s1Payee,
          tone: 'green',
          status: 'healthy',
          badge: { text: '+$120.00 ✓', tone: 'ok' },
          bottomPill: 'credited <2.5s'
        },
        {
          id: 'slo-card',
          kind: 'callout-card',
          label: 'Pix / FedNow Constraints',
          pos: POS.s1Card,
          cardLines: [
            { text: 'p99 < 2.5 s · 99.99% uptime · 24×7×365' },
            { text: 'Zero lost or duplicated cents (exact-once)', highlight: true },
            { text: 'Immutable audit trail + Central Bank recon' }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-spi', from: 'api', to: 'spi' },
        { id: 'spi-payee', from: 'spi', to: 'payee' }
      ],
      flows: [
        { id: 's1-flow', edgeIds: ['p-api', 'api-spi', 'spi-payee'], kind: 'request', ratePerSec: 0.9 }
      ]
    },

    // STEP 2 — PROBLEM: Mutable float
    {
      step: 2,
      shortLabel: 'Mutable float',
      badge: 'PROBLEM',
      title: 'Naive UPDATE balance = balance - 120.50 corrupts money and erases history',
      summary: [
        'Storing balances as mutable floating-point columns overwrites the previous value on every transfer — rounding errors creep in and concurrent debits race.',
        'Worse, when an auditor or customer asks why a balance dropped, a single overwritten number cannot reconstruct the sequence of postings.'
      ],
      callout: {
        kind: 'warn',
        label: 'Never use floats for money',
        text: 'IEEE-754 binary floats cannot represent 0.10 or 120.50 exactly — penny drift across millions of Pix transfers breaks regulatory books.'
      },
      changes: [
        { op: '-', text: 'Single mutable balance column overwrites prior state' },
        { op: '~', text: 'Concurrent updates risk lost writes and float drift' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Float Drift!', tone: 'bad' },
        { id: 'settlement', label: 'CONCURRENCY', value: 'Lost-update race', tone: 'bad' },
        { id: 'latency', label: 'WRITE PATH', value: 'UPDATE row', tone: 'warn' },
        { id: 'audit', label: 'AUDIT TRAIL', value: 'Overwritten!', tone: 'bad' }
      ],
      nodes: [
        makePayer({
          tone: 'amber',
          badge: { text: '-$120.50', tone: 'warn' },
          bottomPill: '2 concurrent taps'
        }),
        makeApi({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'float math!', tone: 'danger' },
          bottomPill: 'read-modify-write'
        }),
        makeLedger({
          label: 'Accounts\nTable',
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'bal = 79.4999!', tone: 'danger' },
          bottomPill: 'history erased'
        }),
        {
          id: 'bug-card',
          kind: 'callout-card',
          label: 'Mutable Row Anti-Pattern',
          pos: POS.cardTopRight,
          cardLines: [
            { text: 'UPDATE accounts SET bal = bal - 120.50' },
            { text: '0.1 + 0.2 = 0.30000000000000004 (drift!)' },
            { text: 'No immutable trail — auditors blind!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-led', from: 'api', to: 'ledger', label: 'UPDATE balance' }
      ],
      flows: [
        { id: 's2-f1', edgeIds: ['p-api', 'api-led'], kind: 'heavy', ratePerSec: 0.9 },
        { id: 's2-f2', edgeIds: ['api-led'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.85, phaseOffset: 0.45 }
      ]
    },

    // STEP 3 — SOLUTION: Double-entry
    {
      step: 3,
      shortLabel: 'Double-entry',
      badge: 'SOLUTION',
      title: 'Use an append-only double-entry ledger in integer minor units (cents)',
      summary: [
        'Replace mutable balance overwrites with an immutable, append-only double-entry ledger storing integer cents (Java long / SQL BIGINT).',
        'Every transfer commits a balanced journal where debits and credits sum to zero (SUM = 0) inside a single PostgreSQL ACID transaction.'
      ],
      callout: {
        kind: 'tip',
        label: 'Accounting superpower',
        text: 'Because money is never created or destroyed inside your ledger, every cent debited from Alice has a matching credit to Settlement Clearing.'
      },
      changes: [
        { op: '+', text: 'Append-only ledger_entries table in integer cents (BIGINT)' },
        { op: '+', text: 'Zero-sum invariant (DEBIT -12000 + CREDIT +12000 = 0)' },
        { op: '~', text: 'Audit trail: Overwritten → Immutable journal' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Balanced (Σ=0) ✓', tone: 'good' },
        { id: 'settlement', label: 'MONEY UNIT', value: 'long (cents)', tone: 'good' },
        { id: 'latency', label: 'TX COMMIT', value: '~8 ms ACID', tone: 'good' },
        { id: 'audit', label: 'AUDIT TRAIL', value: 'Immutable ✓', tone: 'good' }
      ],
      nodes: [
        makePayer({
          tone: 'green',
          badge: { text: '12000 cents', tone: 'ok' },
          bottomPill: 'exact integer'
        }),
        makeApi({
          tone: 'green',
          badge: { text: 'SUM = 0 check', tone: 'ok' },
          bottomPill: 'balanced tx'
        }),
        makeLedger({
          badge: { text: 'append-only ✓', tone: 'ok' },
          bottomPill: 'BIGINT cents'
        }),
        {
          id: 'journal-card',
          kind: 'callout-card',
          label: 'Double-Entry Journal (Σ = 0)',
          pos: POS.cardTopRight,
          cardLines: [
            { text: 'DEBIT   Alice        -12000 ¢' },
            { text: 'CREDIT  Settlement   +12000 ¢' },
            { text: 'Invariant: SUM(postings) == 0 ✓', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-led', from: 'api', to: 'ledger', bidirectional: true, label: 'INSERT journal' }
      ],
      flows: [
        { id: 's3-f1', edgeIds: ['p-api', 'api-led'], kind: 'response', ratePerSec: 0.9 }
      ]
    },

    // STEP 4 — TECHNIQUE: Key directory
    {
      step: 4,
      shortLabel: 'Key directory',
      badge: 'TECHNIQUE',
      title: 'Resolve Pix aliases (DICT) in < 15 ms using a short-TTL Redis cache',
      summary: [
        'Before moving funds, the API resolves the recipient alias (alice@pix.br, phone, or CPF) into their bank ISPB and account via the Central Bank Key Directory (DICT).',
        'Caching hot aliases briefly in Redis with strict TTL and event-driven revocation invalidation cuts lookup latency below 15 ms without routing money to stale accounts.'
      ],
      callout: {
        kind: 'warn',
        label: 'Stale key danger',
        text: 'If a customer transfers their Pix key to another bank, cache revocation events must invalidate Redis immediately — always verify key ownership version at SPI.'
      },
      changes: [
        { op: '+', text: 'Redis DICT cache with short TTL + revocation invalidation' },
        { op: '+', text: 'Central DICT fallback on cache miss' },
        { op: '~', text: 'Alias lookup latency: ~120 ms → < 15 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'invariant', label: 'DICT LOOKUP', value: '< 15 ms (Redis)', tone: 'good' },
        { id: 'settlement', label: 'CACHE TTL', value: 'Short + Revoke', tone: 'good' },
        { id: 'latency', label: 'MISS FALLBACK', value: 'Central DICT', tone: 'neutral' },
        { id: 'audit', label: 'OWNERSHIP VER', value: 'Checked at SPI', tone: 'good' }
      ],
      nodes: [
        makePayer({
          badge: { text: 'bob@pix.br', tone: 'ok' },
          bottomPill: 'alias input'
        }),
        makeApi({
          badge: { text: 'resolves key', tone: 'ok' },
          bottomPill: '< 15 ms lookup'
        }),
        {
          id: 'dict-cache',
          kind: 'cache',
          label: 'DICT\nRedis',
          pos: POS.topMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'HIT: 4 ms ✓', tone: 'ok' },
          bottomPill: 'TTL + revoke'
        },
        {
          id: 'dict-spi',
          kind: 'database',
          label: 'Central\nDICT',
          pos: POS.topRight,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'source of truth', tone: 'neutral' },
          bottomPill: 'ISPB + acct'
        },
        makeLedger({
          status: 'idle',
          badge: { text: 'next: debit', tone: 'neutral' },
          bottomPill: 'waits routing'
        })
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-dict', from: 'api', to: 'dict-cache', bidirectional: true, label: 'lookup key' },
        { id: 'dict-central', from: 'dict-cache', to: 'dict-spi', style: 'dashed', bidirectional: true, label: 'miss / revoke' },
        { id: 'api-led', from: 'api', to: 'ledger', style: 'dashed' }
      ],
      flows: [
        { id: 's4-hit', edgeIds: ['p-api', 'api-dict'], kind: 'cache-hit', ratePerSec: 1.0 },
        { id: 's4-miss', edgeIds: ['dict-central'], kind: 'cache-miss', ratePerSec: 0.35, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — PROBLEM: Retry double
    {
      step: 5,
      shortLabel: 'Retry double',
      badge: 'PROBLEM',
      title: 'A 4G drop triggers a client retry — Alice gets charged $240 instead of $120',
      summary: [
        'Alice taps Pay on a shaky 4G connection; the server commits her $120 transfer, but the HTTP 200 response drops before reaching her phone.',
        'Her app retries POST /pix/transfers — without an atomic Idempotency-Key and endToEndId (E2EID) stored in the same Postgres transaction, the API debits her a second time!'
      ],
      callout: {
        kind: 'warn',
        label: 'Why Redis-only dedup fails',
        text: 'Checking a separate Redis key before Postgres leaves a crash window: if the JVM or Redis drops between check and commit, duplicate money still moves.'
      },
      changes: [
        { op: '-', text: 'HTTP 200 ACK lost on mobile 4G network' },
        { op: '~', text: 'Duplicate POST executes a second $120 debit ($240 total!)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'invariant', label: 'CHARGED ALICE', value: '$240 (×2!)', tone: 'bad' },
        { id: 'settlement', label: 'INTENDED', value: '$120 (×1)', tone: 'neutral' },
        { id: 'latency', label: 'RETRY CAUSE', value: '4G ACK drop', tone: 'warn' },
        { id: 'audit', label: 'DEDUP GUARD', value: 'Missing!', tone: 'bad' }
      ],
      nodes: [
        makePayer({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '4G retry ×2!', tone: 'danger' },
          bottomPill: 'ACK timed out'
        }),
        makeApi({
          tone: 'rose',
          status: 'warning',
          badge: { text: 'no E2EID guard!', tone: 'danger' },
          bottomPill: 'runs tx twice'
        }),
        makeLedger({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '-$240 debited!', tone: 'danger' },
          bottomPill: 'duplicate entry'
        }),
        {
          id: 'dup-card',
          kind: 'callout-card',
          label: 'Double-Charge Failure',
          pos: POS.cardTopRight,
          cardLines: [
            { text: 'Attempt 1: committed -$120, 4G drops ACK' },
            { text: 'Attempt 2: same tap retried, no E2EID lock' },
            { text: 'Result: Alice loses $240 instead of $120!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api', style: 'dashed', label: 'retry ×2' },
        { id: 'api-led', from: 'api', to: 'ledger', label: '2× INSERT!' }
      ],
      flows: [
        { id: 's5-r1', edgeIds: ['p-api', 'api-led'], kind: 'heavy', ratePerSec: 1.15 },
        { id: 's5-r2', edgeIds: ['p-api', 'api-led'], kind: 'fail', ratePerSec: 1.15, failAtProgress: 0.9, phaseOffset: 0.5 }
      ]
    },

    // STEP 6 — SOLUTION: Atomic E2EID
    {
      step: 6,
      shortLabel: 'Atomic E2EID',
      badge: 'SOLUTION',
      title: 'Bind UNIQUE(endToEndId) + Pending Hold in the exact same Postgres ACID tx',
      summary: [
        'Every Pix transfer carries a globally unique endToEndId (E2EID) paired with the client Idempotency-Key under a PostgreSQL UNIQUE constraint.',
        'Inserting the transfer record and the double-entry Pending Hold inside one ACID transaction guarantees that any 4G retry hits the constraint and replays the original status safely.'
      ],
      callout: {
        kind: 'tip',
        label: 'End-to-end protection',
        text: 'The same E2EID travels all the way to the Central Bank SPI — deduplicating both client-to-API retries and API-to-SPI clearing retries.'
      },
      changes: [
        { op: '+', text: 'UNIQUE(end_to_end_id, idempotency_key) in Postgres' },
        { op: '+', text: 'Atomic Pending Hold written in the same ACID tx' },
        { op: '~', text: 'Duplicate retry impact: $240 debit → Safe status replay' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Balanced (Σ=0) ✓', tone: 'good' },
        { id: 'settlement', label: 'RETRY EFFECT', value: 'Replayed ($120)', tone: 'good' },
        { id: 'latency', label: 'DEDUP COST', value: '1 UNIQUE index', tone: 'good' },
        { id: 'audit', label: 'IDEMPOTENCY', value: 'ACID atomic ✓', tone: 'good' }
      ],
      nodes: [
        makePayer({
          tone: 'green',
          badge: { text: '4G retry safe ✓', tone: 'ok' },
          bottomPill: 'same E2EID'
        }),
        makeApi({
          tone: 'green',
          badge: { text: 'replay 200 OK', tone: 'ok' },
          bottomPill: 'ON CONFLICT'
        }),
        makeLedger({
          badge: { text: '1× hold (-$120)', tone: 'ok' },
          bottomPill: 'UNIQUE E2EID'
        }),
        {
          id: 'e2e-card',
          kind: 'callout-card',
          label: 'Single ACID Transaction',
          pos: POS.cardTopRight,
          cardLines: [
            { text: '1. INSERT transfers (UNIQUE end_to_end_id)' },
            { text: '2. INSERT pending hold (-12000 / +12000 ¢)' },
            { text: 'Retry hits UNIQUE → returns original state ✓', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api', bidirectional: true },
        { id: 'api-led', from: 'api', to: 'ledger', bidirectional: true, label: '1 ACID tx' }
      ],
      flows: [
        { id: 's6-f1', edgeIds: ['p-api', 'api-led'], kind: 'request', ratePerSec: 0.85 },
        { id: 's6-f2', edgeIds: ['p-api'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    },

    // STEP 7 — TECHNIQUE: Fraud & limits
    {
      step: 7,
      shortLabel: 'Fraud & limits',
      badge: 'TECHNIQUE',
      title: 'Gate every transfer with < 40 ms Redis velocity checks and row-level locking',
      summary: [
        'Before committing a Pending Hold, evaluate real-time Fraud & Velocity Limits in Redis (< 40 ms sliding counters for Pix nightly caps and anomaly scores).',
        'Then acquire SELECT ... FOR UPDATE on Alice’s account row in Postgres to verify sufficient available balance atomically and eliminate overdraft races.'
      ],
      callout: {
        kind: 'insight',
        label: 'Two complementary guards',
        text: 'Redis handles ultra-fast sliding window velocity (e.g., R$ 1,000 nightly Pix cap), while Postgres FOR UPDATE guarantees strict balance serialization.'
      },
      changes: [
        { op: '+', text: 'Real-time Fraud & Velocity Limits in Redis (< 40 ms)' },
        { op: '+', text: 'Atomic SELECT ... FOR UPDATE balance gate in Postgres' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'invariant', label: 'OVERDRAFT RISK', value: 'Zero (locked)', tone: 'good' },
        { id: 'settlement', label: 'FRAUD CHECK', value: '< 40 ms Redis', tone: 'good' },
        { id: 'latency', label: 'NIGHTLY CAP', value: 'Sliding window', tone: 'good' },
        { id: 'audit', label: 'BALANCE LOCK', value: 'FOR UPDATE ✓', tone: 'good' }
      ],
      nodes: [
        makePayer({
          badge: { text: '23:15 · $120', tone: 'ok' },
          bottomPill: 'within cap'
        }),
        makeApi({
          badge: { text: 'pre-checks ok', tone: 'ok' },
          bottomPill: 'fail-fast gate'
        }),
        {
          id: 'fraud',
          kind: 'cache',
          label: 'Fraud &\nLimits',
          pos: POS.topMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'score 0.04 · 18ms', tone: 'ok' },
          bottomPill: 'Redis counters'
        },
        makeLedger({
          badge: { text: 'FOR UPDATE ✓', tone: 'ok' },
          bottomPill: 'bal >= 12000 ¢'
        }),
        {
          id: 'risk-card',
          kind: 'callout-card',
          label: 'Pre-Transfer Gates',
          pos: POS.cardMidRight,
          cardLines: [
            { text: '1. Redis: nightly cap + velocity (< 40 ms)' },
            { text: '2. Postgres: SELECT ... FOR UPDATE balance' },
            { text: 'Blocks fraud & concurrent overdrafts!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-fraud', from: 'api', to: 'fraud', bidirectional: true, label: '< 40 ms' },
        { id: 'api-led', from: 'api', to: 'ledger', bidirectional: true, label: 'FOR UPDATE' }
      ],
      flows: [
        { id: 's7-f1', edgeIds: ['p-api', 'api-fraud'], kind: 'cache-hit', ratePerSec: 0.9 },
        { id: 's7-f2', edgeIds: ['api-led'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.4 }
      ]
    },

    // STEP 8 — SOLUTION: Zeebe Saga
    {
      step: 8,
      shortLabel: 'Zeebe Saga',
      badge: 'SOLUTION',
      title: 'Orchestrate ISO 20022 clearing with a durable Camunda/Zeebe Saga',
      summary: [
        'Clearing across external banks cannot use 2PC locks. Camunda/Zeebe (Raft-backed durable workflow engine) drives each transfer through a deterministic state machine.',
        'Zeebe sequences: 1) Pending Hold → 2) Submit ISO 20022 pacs.008 to SPI → 3) Correlate pacs.002 ACK → 4) Finalize Debit (or Compensate Hold on rejection).'
      ],
      callout: {
        kind: 'insight',
        label: 'Why Zeebe over ad-hoc threads',
        text: 'If a Spring Boot pod restarts mid-transfer, Zeebe’s Raft log preserves the exact workflow state, timers, and E2EID correlation — zero orphaned holds.'
      },
      changes: [
        { op: '+', text: 'Camunda/Zeebe durable Saga orchestrator (Raft)' },
        { op: '+', text: 'ISO 20022 pacs.008 submission + pacs.002 correlation' },
        { op: '+', text: 'Automatic hold compensation on explicit SPI rejection' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Balanced (Σ=0) ✓', tone: 'good' },
        { id: 'settlement', label: 'ORCHESTRATION', value: 'Zeebe (Raft)', tone: 'good' },
        { id: 'latency', label: 'E2E SETTLEMENT', value: '~0.85 s p95', tone: 'good' },
        { id: 'audit', label: 'PROTOCOL', value: 'pacs.008 / 002', tone: 'neutral' }
      ],
      nodes: [
        makePayer({
          tone: 'green',
          badge: { text: 'settled 0.85s ✓', tone: 'ok' },
          bottomPill: '202 → 200 OK'
        }),
        makeApi({
          badge: { text: 'starts saga', tone: 'ok' },
          bottomPill: 'passes E2EID'
        }),
        makeZeebe({
          badge: { text: '4/4 steps ✓', tone: 'ok' },
          bottomPill: 'durable Raft'
        }),
        makeSpi({
          tone: 'green',
          badge: { text: 'pacs.002 OK', tone: 'ok' },
          bottomPill: 'Bob credited'
        }),
        makeLedger({
          badge: { text: 'hold → final ✓', tone: 'ok' },
          bottomPill: 'SUM = 0'
        }),
        {
          id: 'saga-card',
          kind: 'callout-card',
          label: 'Zeebe Settlement Saga',
          pos: POS.cardBotRight,
          cardLines: [
            { text: '1. Place Pending Hold (Ledger Postgres)' },
            { text: '2. Send pacs.008 → Wait pacs.002 ACK' },
            { text: '3. Finalize Debit (or Compensate on RJCT)', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-led', from: 'api', to: 'ledger' },
        { id: 'api-z', from: 'api', to: 'zeebe' },
        { id: 'z-spi', from: 'zeebe', to: 'spi', bidirectional: true, label: 'pacs.008 / 002' },
        { id: 'z-led', from: 'zeebe', to: 'ledger', bidirectional: true, label: 'finalize' }
      ],
      flows: [
        { id: 's8-f1', edgeIds: ['p-api', 'api-z', 'z-spi'], kind: 'request', ratePerSec: 0.85 },
        { id: 's8-f2', edgeIds: ['z-led'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.5 }
      ]
    },

    // STEP 9 — PROBLEM: SPI timeout
    {
      step: 9,
      shortLabel: 'SPI timeout',
      badge: 'PROBLEM',
      title: 'SPI times out after pacs.008 — NEVER auto-refund on an unknown timeout!',
      summary: [
        'After submitting pacs.008, the network drops before pacs.002 returns. You do NOT know whether the Central Bank rejected the payment or settled it 100 ms later!',
        'If your saga blindly auto-compensates and releases Alice’s $120 hold while SPI actually settled to Bob, your bank just lost $120 in a free-money double loss.'
      ],
      callout: {
        kind: 'warn',
        label: 'Golden rule of payments',
        text: 'A timeout is NOT a rejection. Never release or refund a pending hold until the clearing house confirms a definitive REJECTED outcome.'
      },
      changes: [
        { op: '-', text: 'pacs.002 settlement ACK lost / timed out' },
        { op: '~', text: 'Blind auto-refund would create an unrecoverable $120 loss' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'invariant', label: 'OUTCOME STATE', value: 'Unknown!', tone: 'bad' },
        { id: 'settlement', label: 'BLIND REFUND', value: 'Free-Money Loss', tone: 'bad' },
        { id: 'latency', label: 'SPI RESPONSE', value: 'Timed out!', tone: 'bad' },
        { id: 'audit', label: 'HOLD ACTION', value: 'Keep Frozen!', tone: 'warn' }
      ],
      nodes: [
        makePayer({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'pending...', tone: 'warn' },
          bottomPill: 'awaiting final'
        }),
        makeApi({
          tone: 'amber',
          badge: { text: 'in flight', tone: 'warn' },
          bottomPill: 'E2EID tracked'
        }),
        makeZeebe({
          tone: 'rose',
          status: 'warning',
          badge: { text: 'ACK timeout!', tone: 'danger' },
          bottomPill: 'DO NOT REFUND'
        }),
        makeSpi({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'maybe settled?', tone: 'warn' },
          bottomPill: 'ACK lost on wire'
        }),
        makeLedger({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'hold frozen!', tone: 'warn' },
          bottomPill: 'not released'
        }),
        {
          id: 'timeout-card',
          kind: 'callout-card',
          label: 'Why Blind Refund Is Fatal',
          pos: POS.cardBotRight,
          cardLines: [
            { text: 'SPI may have credited Bob 100 ms later' },
            { text: 'Auto-refund gives Alice $120 back too' },
            { text: 'Timeout = UNKNOWN, never REJECTED!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-z', from: 'api', to: 'zeebe' },
        { id: 'z-spi', from: 'zeebe', to: 'spi', style: 'dashed', label: 'pacs.002 timeout!' },
        { id: 'z-led', from: 'zeebe', to: 'ledger', style: 'dashed', label: 'hold kept' }
      ],
      flows: [
        { id: 's9-f1', edgeIds: ['p-api', 'api-z'], kind: 'request', ratePerSec: 0.7 },
        { id: 's9-f2', edgeIds: ['z-spi'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.55 }
      ]
    },

    // STEP 10 — SOLUTION: Status query
    {
      step: 10,
      shortLabel: 'Status query',
      badge: 'SOLUTION',
      title: 'Zeebe boundary timer polls GetTransactionStatus(e2eId) until definitive',
      summary: [
        'A Zeebe boundary timer catches the missing pacs.002 and transitions the workflow into an Uncertain Timeout recovery loop.',
        'Workers poll SPI’s GetTransactionStatus(e2eId) with exponential backoff and jitter until receiving a definitive SETTLED (finalize debit) or REJECTED (safely release hold).'
      ],
      callout: {
        kind: 'tip',
        label: 'Zero ambiguous money',
        text: 'Because E2EID is immutable end-to-end, polling SPI is 100% idempotent — Zeebe only commits finalization or compensation on a cryptographic verdict.'
      },
      changes: [
        { op: '+', text: 'Zeebe Uncertain Timeout boundary timer + backoff + jitter' },
        { op: '+', text: 'Idempotent GetTransactionStatus(e2eId) status inquiry' },
        { op: '~', text: 'Timeout outcome: Ambiguous loss → Definitive reconciliation' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Balanced (Σ=0) ✓', tone: 'good' },
        { id: 'settlement', label: 'RECOVERY', value: 'Polled → Settled', tone: 'good' },
        { id: 'latency', label: 'POLL BACKOFF', value: 'Exp + Jitter', tone: 'warn' },
        { id: 'audit', label: 'FINALITY', value: 'Definitive ✓', tone: 'good' }
      ],
      nodes: [
        makePayer({
          tone: 'green',
          badge: { text: 'settled ✓', tone: 'ok' },
          bottomPill: 'push receipt'
        }),
        makeApi({
          badge: { text: 'status synced', tone: 'ok' },
          bottomPill: 'exact state'
        }),
        makeZeebe({
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'timer → poll ✓', tone: 'ok' },
          bottomPill: 'backoff + jitter'
        }),
        makeSpi({
          tone: 'green',
          status: 'healthy',
          badge: { text: 'verdict: SETTLED', tone: 'ok' },
          bottomPill: 'GetTxStatus'
        }),
        makeLedger({
          badge: { text: 'debit finalized ✓', tone: 'ok' },
          bottomPill: 'hold cleared'
        }),
        {
          id: 'poll-card',
          kind: 'callout-card',
          label: 'Definitive Resolution Loop',
          pos: POS.cardBotRight,
          cardLines: [
            { text: 'Poll GetTransactionStatus(e2eId)' },
            { text: 'SETTLED  → Finalize Debit posting' },
            { text: 'REJECTED → Safely Compensate Hold ✓', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'payer', to: 'api' },
        { id: 'api-z', from: 'api', to: 'zeebe' },
        { id: 'z-spi', from: 'zeebe', to: 'spi', bidirectional: true, label: 'GetTxStatus(e2eId)' },
        { id: 'z-led', from: 'zeebe', to: 'ledger', bidirectional: true, label: 'finalize debit' }
      ],
      flows: [
        { id: 's10-poll', edgeIds: ['z-spi'], kind: 'health', ratePerSec: 0.95 },
        { id: 's10-fin', edgeIds: ['z-led'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.45 }
      ]
    },

    // STEP 11 — TECHNIQUE: Outbox + Recon
    {
      step: 11,
      shortLabel: 'Outbox + Recon',
      badge: 'TECHNIQUE',
      title: 'Emit events via Transactional Outbox and verify every cent with T+0/T+1 Recon',
      summary: [
        'Write PaymentSettled into an outbox table inside the same Postgres transaction as the final ledger posting, then relay it to Kafka for push alerts, receipts, and statements.',
        'In parallel, a continuous T+0 / T+1 Reconciliation Engine compares internal Ledger totals against Central Bank SPI settlement statements to catch any penny discrepancy.'
      ],
      callout: {
        kind: 'insight',
        label: 'Defense in depth',
        text: 'Even with ACID ledgers and Zeebe sagas, automated reconciliation is your non-negotiable financial safety net — it proves your books match the Central Bank.'
      },
      changes: [
        { op: '+', text: 'Transactional Outbox → Kafka for receipts & push alerts' },
        { op: '+', text: 'Continuous T+0 / T+1 automated SPI reconciliation' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'invariant', label: 'LEDGER vs SPI', value: '0 ¢ diff ✓', tone: 'good' },
        { id: 'settlement', label: 'EVENT RELAY', value: 'Outbox → Kafka', tone: 'good' },
        { id: 'latency', label: 'RECON CADENCE', value: 'T+0 & T+1', tone: 'good' },
        { id: 'audit', label: 'DUAL-WRITE BUG', value: 'Eliminated ✓', tone: 'good' }
      ],
      nodes: [
        makeApi({
          pos: POS.payer,
          badge: { text: 'commits final', tone: 'ok' },
          bottomPill: 'single ACID tx'
        }),
        makeLedger({
          pos: POS.api,
          badge: { text: 'ledger + outbox', tone: 'ok' },
          bottomPill: 'SUM = 0 ✓'
        }),
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Outbox\nKafka',
          pos: POS.topMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'PaymentSettled', tone: 'ok' },
          bottomPill: 'CDC relay'
        },
        {
          id: 'notify',
          kind: 'users',
          label: 'Push &\nReceipts',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'instant receipt', tone: 'ok' },
          bottomPill: 'statements'
        },
        {
          id: 'recon',
          kind: 'orchestrator',
          label: 'Recon\nEngine',
          pos: POS.botMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '0 ¢ variance ✓', tone: 'ok' },
          bottomPill: 'T+0 / T+1'
        },
        makeSpi({
          pos: POS.botRight,
          badge: { text: 'SPI statement', tone: 'ok' },
          bottomPill: 'clearing totals'
        })
      ],
      edges: [
        { id: 'api-led', from: 'api', to: 'ledger' },
        { id: 'led-kafka', from: 'ledger', to: 'kafka', label: 'CDC outbox' },
        { id: 'kafka-notify', from: 'kafka', to: 'notify', label: 'events' },
        { id: 'led-recon', from: 'ledger', to: 'recon', style: 'dashed', label: 'internal sum' },
        { id: 'spi-recon', from: 'spi', to: 'recon', style: 'dashed', label: 'SPI totals' }
      ],
      flows: [
        { id: 's11-ev', edgeIds: ['api-led', 'led-kafka', 'kafka-notify'], kind: 'event', ratePerSec: 0.9 },
        { id: 's11-r1', edgeIds: ['led-recon'], kind: 'health', ratePerSec: 0.6, phaseOffset: 0.3 },
        { id: 's11-r2', edgeIds: ['spi-recon'], kind: 'health', ratePerSec: 0.6, phaseOffset: 0.65 }
      ]
    },

    // STEP 12 — PLAYGROUND: Sandbox
    {
      step: 12,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: break and harden an instant payments pipeline live',
      summary: [
        'Inject a 4G mobile retry with Atomic E2EID Guard turned off to watch duplicate debits happen, then switch to SPI Timeout and compare Blind Auto-Refund vs Zeebe Status Query.',
        'Toggle between Mutable Float Row and Double-Entry (Cents) to see how ledger invariants, settlement state, and reconciliation react in real time.'
      ],
      callout: {
        kind: 'tip',
        label: 'Interview recap checklist',
        text: 'Append-only double-entry in integer cents (Σ=0) · UNIQUE E2EID in the same ACID tx · < 40 ms Redis fraud/velocity · Zeebe Saga + status polling on unknown timeouts · Outbox + T+0/T+1 recon.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'invariant', label: 'LEDGER INVARIANT', value: 'Balanced (Σ=0) ✓', tone: 'good' },
        { id: 'settlement', label: 'SETTLEMENT STATE', value: 'Settled (pacs.002)', tone: 'good' },
        { id: 'latency', label: 'END-TO-END P95', value: '0.85 s', tone: 'good' },
        { id: 'audit', label: 'AUDIT STATUS', value: 'Immutable ✓', tone: 'good' }
      ],
      nodes: [
        makePayer({
          badge: { text: 'paid $120 ✓', tone: 'ok' },
          bottomPill: '1× POST /pix'
        }),
        makeApi({
          tone: 'green',
          badge: { text: 'E2EID locked ✓', tone: 'ok' },
          bottomPill: 'UNIQUE E2EID'
        }),
        makeZeebe({
          badge: { text: '4/4 steps ok', tone: 'ok' },
          bottomPill: 'pacs.008 → 002'
        }),
        makeSpi({
          tone: 'green',
          badge: { text: 'pacs.002 OK', tone: 'ok' },
          bottomPill: 'instant clear'
        }),
        makeLedger({
          badge: { text: 'SUM = 0 ✓', tone: 'ok' },
          bottomPill: 'append-only ¢'
        }),
        makeKafka({
          badge: { text: 'T+0 matched ✓', tone: 'ok' },
          bottomPill: 'outbox + recon'
        })
      ],
      edges: [
        { id: 'payer-api', from: 'payer', to: 'api', bidirectional: true },
        { id: 'api-ledger', from: 'api', to: 'ledger', bidirectional: true },
        { id: 'api-zeebe', from: 'api', to: 'zeebe' },
        { id: 'zeebe-ledger', from: 'zeebe', to: 'ledger', bidirectional: true },
        { id: 'zeebe-spi', from: 'zeebe', to: 'spi', bidirectional: true, label: 'pacs.008/002' },
        { id: 'ledger-kafka', from: 'ledger', to: 'kafka' },
        { id: 'spi-kafka', from: 'spi', to: 'kafka', style: 'dashed' }
      ],
      flows: [
        { id: 'sb-in', edgeIds: ['payer-api', 'api-ledger'], kind: 'request', ratePerSec: 0.8 },
        { id: 'sb-orch', edgeIds: ['api-zeebe'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.2 },
        { id: 'sb-spi', edgeIds: ['zeebe-spi'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.35 },
        { id: 'sb-fin', edgeIds: ['zeebe-ledger', 'ledger-kafka'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.55 },
        { id: 'sb-recon', edgeIds: ['spi-kafka'], kind: 'health', ratePerSec: 0.5, phaseOffset: 0.75 }
      ]
    }
  ]
};
