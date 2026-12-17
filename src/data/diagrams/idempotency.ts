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
// Every simultaneous node pair is spaced >= 3.3 grid units apart to avoid badge/pill collisions.
const POS = {
  client: { gx: -2.6, gy: 2.6 }, // (-229, 0)
  clientTop: { gx: -4.2, gy: 0.5 }, // (-207, -85)
  clientBot: { gx: -0.7, gy: 4.2 }, // (-216, +81)
  api: { gx: -0.2, gy: 0.2 }, // (-18, 0)
  rightMid: { gx: 2.5, gy: -2.5 }, // (+220, 0)
  rightTop: { gx: 0.7, gy: -4.1 }, // (+211, -78)
  rightBot: { gx: 4.2, gy: -0.7 }, // (+216, +81)
  calloutBot: { gx: 2.6, gy: 3.1 } // (-22, +131)
};

function computeIdempotencySandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const keyStorage = String(state.keyStorage ?? 'postgres-tx');
  const inFlightLock = Boolean(state.inFlightLock ?? true);
  const payloadCheck = Boolean(state.payloadCheck ?? true);
  const retryScenario = String(state.retryScenario ?? 'concurrent-dup');

  let chargesVal = '1 × $120';
  let chargesTone: MetricCardSpec['tone'] = 'good';
  let httpVal = '200 Replayed';
  let httpTone: MetricCardSpec['tone'] = 'good';
  let safetyVal = 'Safe replay ✓';
  let safetyTone: MetricCardSpec['tone'] = 'good';
  let guardVal = keyStorage === 'postgres-tx' ? 'Postgres ACID' : keyStorage === 'redis-separate' ? 'Redis cache' : 'No key store';
  let guardTone: MetricCardSpec['tone'] = 'good';

  let doubleCharged = false;
  let silentBug = false;
  let blocked409 = false;
  let blocked422 = false;

  if (retryScenario === 'timeout-retry') {
    if (keyStorage === 'none') {
      doubleCharged = true;
      chargesVal = '2 × $120 DOUBLE!';
      chargesTone = 'bad';
      httpVal = '200 DUPLICATE!';
      httpTone = 'bad';
      safetyVal = 'Double charged!';
      safetyTone = 'bad';
      guardVal = 'No key store';
      guardTone = 'bad';
    } else {
      chargesVal = '1 × $120';
      chargesTone = 'good';
      httpVal = '200 Replayed';
      httpTone = 'good';
      safetyVal = 'Safe replay ✓';
      safetyTone = 'good';
      guardVal = keyStorage === 'postgres-tx' ? 'Postgres ACID' : 'Redis cache';
      guardTone = 'good';
    }
  } else if (retryScenario === 'concurrent-dup') {
    if (keyStorage === 'none') {
      doubleCharged = true;
      chargesVal = '2 × $120 DOUBLE!';
      chargesTone = 'bad';
      httpVal = '200 DUPLICATE!';
      httpTone = 'bad';
      safetyVal = 'Double charged!';
      safetyTone = 'bad';
      guardVal = 'No key store';
      guardTone = 'bad';
    } else if (!inFlightLock) {
      doubleCharged = true;
      chargesVal = '2 × $120 DOUBLE!';
      chargesTone = 'bad';
      httpVal = '200 DUPLICATE!';
      httpTone = 'bad';
      safetyVal = 'In-flight race!';
      safetyTone = 'bad';
      guardVal = 'No IN_PROGRESS';
      guardTone = 'bad';
    } else {
      blocked409 = true;
      chargesVal = '1 × $120';
      chargesTone = 'good';
      httpVal = '409 In-Flight';
      httpTone = 'warn';
      safetyVal = 'Race blocked ✓';
      safetyTone = 'good';
      guardVal = keyStorage === 'postgres-tx' ? 'DB IN_PROGRESS' : 'Redis SET NX';
      guardTone = 'good';
    }
  } else if (retryScenario === 'payload-mismatch') {
    if (keyStorage === 'none') {
      doubleCharged = true;
      chargesVal = '2 × ($120+$500)!';
      chargesTone = 'bad';
      httpVal = '200 DUPLICATE!';
      httpTone = 'bad';
      safetyVal = 'Both charged!';
      safetyTone = 'bad';
      guardVal = 'No key store';
      guardTone = 'bad';
    } else if (!payloadCheck) {
      silentBug = true;
      chargesVal = '1 × $120';
      chargesTone = 'warn';
      httpVal = '200 Wrong Replay!';
      httpTone = 'warn';
      safetyVal = 'Silent bug!';
      safetyTone = 'warn';
      guardVal = 'Hash unchecked';
      guardTone = 'warn';
    } else {
      blocked422 = true;
      chargesVal = '1 × $120';
      chargesTone = 'good';
      httpVal = '422 Mismatch';
      httpTone = 'warn';
      safetyVal = 'Mismatch caught ✓';
      safetyTone = 'good';
      guardVal = 'SHA-256 guard';
      guardTone = 'good';
    }
  } else {
    // pod-crash-gap
    if (keyStorage === 'none') {
      doubleCharged = true;
      chargesVal = '2 × $120 DOUBLE!';
      chargesTone = 'bad';
      httpVal = '200 DUPLICATE!';
      httpTone = 'bad';
      safetyVal = 'Double charged!';
      safetyTone = 'bad';
      guardVal = 'No key store';
      guardTone = 'bad';
    } else if (keyStorage === 'redis-separate') {
      doubleCharged = true;
      chargesVal = '2 × $120 DOUBLE!';
      chargesTone = 'bad';
      httpVal = '200 DUPLICATE!';
      httpTone = 'bad';
      safetyVal = 'Dual-write gap!';
      safetyTone = 'bad';
      guardVal = 'Redis lost key!';
      guardTone = 'bad';
    } else {
      chargesVal = '1 × $120';
      chargesTone = 'good';
      httpVal = '200 Replayed';
      httpTone = 'good';
      safetyVal = 'ACID atomic ✓';
      safetyTone = 'good';
      guardVal = 'Postgres ACID';
      guardTone = 'good';
    }
  }

  const isMismatch = retryScenario === 'payload-mismatch';
  const isConcurrent = retryScenario === 'concurrent-dup';
  const isCrashGap = retryScenario === 'pod-crash-gap';

  const req1Node: DiagramNodeSpec = {
    id: 'req-1',
    kind: 'client',
    label: 'Client 1\n($120)',
    pos: POS.clientTop,
    tone: 'green',
    status: 'healthy',
    badge: {
      text: isConcurrent ? 'in flight (400ms)' : 'initial $120 OK',
      tone: 'ok'
    },
    bottomPill: 'key: 9f3a'
  };

  const req2Badge = doubleCharged
    ? { text: 'charges again!', tone: 'danger' as const }
    : blocked409
      ? { text: '409 Conflict', tone: 'warn' as const }
      : blocked422
        ? { text: '422 Mismatch', tone: 'warn' as const }
        : silentBug
          ? { text: 'wrong $120 replay', tone: 'warn' as const }
          : { text: '200 Replayed ✓', tone: 'ok' as const };

  const req2Node: DiagramNodeSpec = {
    id: 'req-2',
    kind: 'client',
    label: isMismatch ? 'Retry\n($500!)' : 'Retry\n($120)',
    pos: POS.clientBot,
    tone: doubleCharged ? 'rose' : blocked409 || blocked422 || silentBug ? 'amber' : 'blue',
    status: doubleCharged ? 'overloaded' : silentBug ? 'warning' : 'healthy',
    badge: req2Badge,
    bottomPill: isConcurrent
      ? 'arrives +5ms'
      : isMismatch
        ? 'reuses key: 9f3a'
        : isCrashGap
          ? 'after pod crash'
          : 'after timeout'
  };

  const apiNode: DiagramNodeSpec = {
    id: 'api',
    kind: keyStorage === 'none' ? 'server' : 'orchestrator',
    label: keyStorage === 'none' ? 'Payment\nAPI' : 'Idemp.\nGuard',
    pos: POS.api,
    tone: doubleCharged ? 'rose' : silentBug ? 'amber' : 'teal',
    status:
      isCrashGap && keyStorage === 'redis-separate'
        ? 'down'
        : doubleCharged
          ? 'overloaded'
          : silentBug
            ? 'warning'
            : 'healthy',
    badge: {
      text: guardVal,
      tone: doubleCharged ? 'danger' : silentBug ? 'warn' : 'ok'
    },
    bottomPill:
      keyStorage === 'none'
        ? 'stateless POST'
        : `${inFlightLock ? 'lock ON' : 'lock OFF'} · ${payloadCheck ? 'hash ON' : 'hash OFF'}`
  };

  const nodes: DiagramNodeSpec[] = [req1Node, req2Node, apiNode];
  const edges: DiagramEdgeSpec[] = [
    { id: 'r1-api', from: 'req-1', to: 'api' },
    {
      id: 'r2-api',
      from: 'req-2',
      to: 'api',
      style: blocked409 || blocked422 ? 'dashed' : 'solid'
    }
  ];

  if (keyStorage === 'redis-separate') {
    nodes.push(
      {
        id: 'redis',
        kind: 'cache',
        label: 'Redis\nKeys',
        pos: POS.rightTop,
        tone: isCrashGap ? 'rose' : blocked409 || blocked422 ? 'teal' : 'green',
        status: isCrashGap ? 'warning' : 'healthy',
        badge: isCrashGap
          ? { text: 'key LOST on crash', tone: 'danger' }
          : blocked409
            ? { text: 'SET NX lock', tone: 'ok' }
            : blocked422
              ? { text: 'hash mismatch', tone: 'warn' }
              : doubleCharged
                ? { text: 'race: key empty', tone: 'danger' }
                : { text: 'key cached ✓', tone: 'ok' }
      },
      {
        id: 'db',
        kind: 'database',
        label: 'Postgres\nLedger',
        pos: POS.rightBot,
        tone: doubleCharged ? 'rose' : 'violet',
        status: doubleCharged ? 'overloaded' : 'healthy',
        badge: doubleCharged
          ? { text: '2 charges ($240)!', tone: 'danger' }
          : { text: '1 charge ($120)', tone: 'ok' }
      }
    );
    edges.push(
      {
        id: 'api-redis',
        from: 'api',
        to: 'redis',
        style: isCrashGap ? 'severed' : 'solid',
        bidirectional: !isCrashGap
      },
      { id: 'api-db', from: 'api', to: 'db' }
    );
  } else {
    nodes.push(
      {
        id: 'acquirer',
        kind: 'gateway',
        label: 'Card\nAcquirer',
        pos: POS.rightTop,
        tone: doubleCharged ? 'rose' : 'green',
        status: doubleCharged ? 'overloaded' : 'healthy',
        badge: doubleCharged
          ? { text: isMismatch ? '$120 + $500!' : '2× $120 billed!', tone: 'danger' }
          : { text: '1× $120 billed', tone: 'ok' }
      },
      {
        id: 'db',
        kind: 'database',
        label: 'Postgres\nLedger',
        pos: POS.rightBot,
        tone: doubleCharged ? 'rose' : 'violet',
        status: doubleCharged ? 'overloaded' : 'healthy',
        badge:
          keyStorage === 'none'
            ? { text: 'no key table!', tone: 'danger' }
            : doubleCharged
              ? { text: 'no IN_PROGRESS!', tone: 'danger' }
              : blocked409
                ? { text: '9f3a: IN_PROGRESS', tone: 'ok' }
                : blocked422
                  ? { text: '9f3a: hash a1c9', tone: 'ok' }
                  : { text: 'UNIQUE + $120 ✓', tone: 'ok' }
      }
    );
    edges.push(
      { id: 'api-acq', from: 'api', to: 'acquirer', style: blocked409 || blocked422 ? 'solid' : 'solid' },
      { id: 'api-db', from: 'api', to: 'db', bidirectional: keyStorage === 'postgres-tx' }
    );
  }

  const rightTargetEdge = keyStorage === 'redis-separate' ? 'api-db' : 'api-acq';
  const keyCheckEdge = keyStorage === 'redis-separate' ? 'api-redis' : 'api-db';

  const flows: PacketFlowSpec[] = [
    { id: 'sb-r1', edgeIds: ['r1-api', rightTargetEdge], kind: 'request', ratePerSec: 0.75 },
    {
      id: 'sb-r2',
      edgeIds: doubleCharged
        ? ['r2-api', rightTargetEdge]
        : blocked409 || blocked422
          ? ['r2-api']
          : ['r2-api', keyCheckEdge],
      kind: doubleCharged
        ? 'fail'
        : blocked409 || blocked422
          ? 'compensate'
          : silentBug
            ? 'fail'
            : 'cache-hit',
      ratePerSec: 0.85,
      failAtProgress: doubleCharged ? 0.92 : silentBug ? 0.88 : undefined,
      phaseOffset: 0.35
    }
  ];

  if (keyStorage === 'redis-separate' && isCrashGap) {
    flows.push({
      id: 'sb-crash',
      edgeIds: ['api-redis'],
      kind: 'fail',
      ratePerSec: 0.7,
      failAtProgress: 0.52,
      phaseOffset: 0.65
    });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'charges', label: 'CHARGES CREATED', value: chargesVal, tone: chargesTone },
    { id: 'http', label: 'HTTP STATUS', value: httpVal, tone: httpTone },
    { id: 'safety', label: 'SAFETY STATUS', value: safetyVal, tone: safetyTone },
    { id: 'guard', label: 'GUARD', value: guardVal, tone: guardTone }
  ];

  return { nodes, edges, flows, metrics };
}

const SANDBOX_INITIAL_STATE: SandboxState = {
  keyStorage: 'postgres-tx',
  inFlightLock: true,
  payloadCheck: true,
  retryScenario: 'concurrent-dup'
};

const STEP_10_BASE: LessonStepSpec = {
  step: 10,
  shortLabel: 'Sandbox',
  badge: 'PLAYGROUND',
  title: 'Test idempotency defenses against real retry hazards',
  summary: [
    'Switch between no key storage, separate Redis keys, and atomic Postgres transactions while toggling in-flight locking and SHA-256 payload checks.',
    'Trigger timeouts, 5 ms concurrent races, payload reuse bugs, and pod crash gaps to see exactly which guard stops double-charging.'
  ],
  callout: {
    kind: 'tip',
    label: 'Recap checklist',
    text: 'Client mints UUIDv4 per action · persist UNIQUE key in same Postgres tx · claim IN_PROGRESS before external calls · verify SHA-256 body hash · deduplicate Kafka via processed_events.'
  },
  completedObjectives: [0, 1],
  sandboxEnabled: true,
  metrics: [],
  nodes: [],
  edges: [],
  flows: []
};

const STEP_10_INITIAL_SCENE = computeIdempotencySandbox(STEP_10_BASE, SANDBOX_INITIAL_STATE);

export const IDEMPOTENCY_DIAGRAM: LessonDiagramSpec = {
  slug: 'idempotency',
  legend: ['request', 'response', 'cache-hit', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Pick a retry failure scenario, choose where keys live, and toggle in-flight locking or SHA-256 payload checks.',
    initialState: SANDBOX_INITIAL_STATE,
    controls: [
      {
        id: 'keyStorage',
        kind: 'select',
        label: 'Key Storage',
        options: [
          { value: 'none', label: 'None (Stateless POST)' },
          { value: 'redis-separate', label: 'Redis Separate SET' },
          { value: 'postgres-tx', label: 'Postgres Same-Tx UNIQUE' }
        ],
        defaultValue: 'postgres-tx'
      },
      {
        id: 'inFlightLock',
        kind: 'toggle',
        label: 'In-Flight Lock (IN_PROGRESS)',
        defaultValue: true
      },
      {
        id: 'payloadCheck',
        kind: 'toggle',
        label: 'Payload SHA-256 Check',
        defaultValue: true
      },
      {
        id: 'retryScenario',
        kind: 'select',
        label: 'Retry Scenario',
        options: [
          { value: 'timeout-retry', label: 'Timeout Retry' },
          { value: 'concurrent-dup', label: 'Concurrent Duplicate (5ms)' },
          { value: 'payload-mismatch', label: 'Payload Mismatch ($120→$500)' },
          { value: 'pod-crash-gap', label: 'Pod Crash Dual-Write Gap' }
        ],
        defaultValue: 'concurrent-dup'
      }
    ],
    computeScene: computeIdempotencySandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Lost response
    {
      step: 1,
      shortLabel: 'Lost response',
      badge: 'PROBLEM',
      title: 'A dropped 200 OK leaves the client blind to the charge',
      summary: [
        'Mobile App sends POST /payments ($120). Payment API charges the card and commits to Postgres, then the LTE link drops before the 200 OK arrives.',
        'The $120 charge is already durable in Postgres, yet the client only sees a network timeout and cannot know whether the payment succeeded.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Over an unreliable network, a client timeout means "outcome unknown" — never "the server rolled back."'
      },
      completedObjectives: [],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '1 × $120', tone: 'warn' },
        { id: 'http', label: 'HTTP STATUS', value: 'Timeout!', tone: 'bad' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'State unknown', tone: 'warn' },
        { id: 'latency', label: 'CLIENT WAIT', value: '30,000 ms', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.client,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'LTE timeout!', tone: 'danger' },
          bottomPill: 'POST /payments $120'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payment\nAPI',
          pos: POS.api,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '200 OK lost', tone: 'warn' },
          bottomPill: 'charged card ✓'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1 charge ($120)', tone: 'ok' },
          bottomPill: 'COMMITTED'
        },
        {
          id: 'lost-card',
          kind: 'callout-card',
          label: 'Ambiguous Timeout',
          pos: POS.calloutBot,
          cardLines: [
            { text: '1. API charges card & commits $120' },
            { text: '2. 200 OK drops on flaky mobile LTE' },
            { text: '3. Client sees timeout — did it pay?', highlight: true }
          ]
        }
      ],
      edges: [
        {
          id: 'c-api',
          from: 'client',
          to: 'api',
          via: [{ gx: -2.0, gy: 0.8 }],
          label: 'POST $120'
        },
        {
          id: 'api-c',
          from: 'api',
          to: 'client',
          via: [{ gx: -0.8, gy: 2.0 }],
          style: 'severed',
          label: '200 OK lost'
        },
        { id: 'api-db', from: 'api', to: 'db', label: 'COMMIT $120' }
      ],
      flows: [
        { id: 's1-req', edgeIds: ['c-api', 'api-db'], kind: 'request', ratePerSec: 0.8 },
        { id: 's1-lost', edgeIds: ['api-c'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.58, phaseOffset: 0.45 }
      ]
    },

    // STEP 2 — PROBLEM: Double charge
    {
      step: 2,
      shortLabel: 'Double charge',
      badge: 'PROBLEM',
      title: 'Retrying an unprotected POST bills the user twice',
      summary: [
        'Unsure whether the first attempt worked, the client SDK retries POST /payments ($120) automatically.',
        'Payment API sees an ordinary POST, runs the charge again, and inserts a second row in Postgres — $240 billed for one purchase!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'HTTP POST is not naturally idempotent. Adding blind retries to payment or order endpoints turns transient glitches into duplicate charges.'
      },
      changes: [
        { op: '+', text: 'Client automatic retry after LTE timeout' },
        { op: '~', text: 'Charges created: 1 × $120 → 2 × $120 DOUBLE!' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '2 × $120 DOUBLE!', tone: 'bad' },
        { id: 'http', label: 'HTTP STATUS', value: '200 DUPLICATE!', tone: 'bad' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'Double charged!', tone: 'bad' },
        { id: 'latency', label: 'TOTAL BILLED', value: '$240', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.client,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'retries POST!', tone: 'danger' },
          bottomPill: 'no idempotency key'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payment\nAPI',
          pos: POS.api,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'charges again!', tone: 'danger' },
          bottomPill: 'stateless POST'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightMid,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '2 charges ($240)!', tone: 'danger' },
          bottomPill: '#101 $120 · #102 $120'
        },
        {
          id: 'dup-card',
          kind: 'callout-card',
          label: 'Duplicate Ledger Rows',
          pos: POS.calloutBot,
          cardLines: [
            { text: 'Row #101: user_7, $120 (1st attempt)' },
            { text: 'Row #102: user_7, $120 (retry dup!)' },
            { text: 'Customer billed $240 for 1 order!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-api', from: 'client', to: 'api', label: 'retry POST' },
        { id: 'api-db', from: 'api', to: 'db', label: '2nd INSERT' }
      ],
      flows: [
        { id: 's2-req', edgeIds: ['c-api', 'api-db'], kind: 'request', ratePerSec: 0.7 },
        { id: 's2-dup', edgeIds: ['c-api', 'api-db'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.92, phaseOffset: 0.45 }
      ]
    },

    // STEP 3 — SOLUTION: Idempotency key
    {
      step: 3,
      shortLabel: 'Idempotency key',
      badge: 'SOLUTION',
      title: 'Attach a client UUIDv4 Idempotency-Key and replay cached results',
      summary: [
        'Mobile App generates one UUIDv4 Idempotency-Key header per user checkout action and sends that identical key on every retry.',
        'Payment API caches the outcome under the key — when the retry arrives, it skips charging and replays the saved 200 OK response.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'The client must generate the key once per logical intent (e.g., clicking "Pay"), never freshly inside the HTTP retry interceptor.'
      },
      changes: [
        { op: '+', text: 'Client-generated UUIDv4 Idempotency-Key header' },
        { op: '+', text: 'Saved response lookup before calling payment flow' },
        { op: '~', text: 'Charges created: 2 × $120 → 1 × $120 (safe replay)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '1 × $120', tone: 'good' },
        { id: 'http', label: 'HTTP STATUS', value: '200 Replayed', tone: 'good' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'Safe replay ✓', tone: 'good' },
        { id: 'latency', label: 'REPLAY TIME', value: '6 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.client,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'key: 9f3a…', tone: 'ok' },
          bottomPill: 'same UUID on retry'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payment\nAPI',
          pos: POS.api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'key hit → replay', tone: 'ok' },
          bottomPill: 'skips card charge'
        },
        {
          id: 'store',
          kind: 'cache',
          label: 'Key Store',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: '9f3a → 200 OK', tone: 'ok' }
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1 charge ($120)', tone: 'ok' }
        }
      ],
      edges: [
        { id: 'c-api', from: 'client', to: 'api', bidirectional: true, label: 'Key: 9f3a' },
        { id: 'api-store', from: 'api', to: 'store', bidirectional: true, label: 'cache hit' },
        { id: 'api-db', from: 'api', to: 'db', style: 'dashed', label: 'skipped' }
      ],
      flows: [
        { id: 's3-hit', edgeIds: ['c-api', 'api-store'], kind: 'cache-hit', ratePerSec: 0.9 },
        { id: 's3-res', edgeIds: ['c-api'], kind: 'response', ratePerSec: 0.7, phaseOffset: 0.5 }
      ]
    },

    // STEP 4 — PROBLEM: Dual-write gap
    {
      step: 4,
      shortLabel: 'Dual-write gap',
      badge: 'PROBLEM',
      title: 'Splitting keys in Redis and payments in Postgres breaks atomicity',
      summary: [
        'If Payment API commits the $120 charge to Postgres and crashes right before writing SET 9f3a to Redis, the two stores diverge.',
        'When Mobile App retries with key 9f3a, Redis reports a miss and Postgres happily inserts a second $120 charge!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Writing business state to Postgres and idempotency keys to a separate Redis instance creates an unrecoverable dual-write crash window.'
      },
      changes: [
        { op: '+', text: 'Separate Redis key store outside Postgres transaction' },
        { op: '-', text: 'Pod crashes between Postgres COMMIT and Redis SET' },
        { op: '~', text: 'Safety: Safe replay → Dual-write gap!' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '2 × $120 DOUBLE!', tone: 'bad' },
        { id: 'http', label: 'HTTP STATUS', value: '200 DUPLICATE!', tone: 'bad' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'Dual-write gap!', tone: 'bad' },
        { id: 'latency', label: 'CRASH WINDOW', value: '~8 ms gap', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.client,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'retries 9f3a', tone: 'warn' },
          bottomPill: 'same UUID key'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payment\nAPI',
          pos: POS.api,
          tone: 'rose',
          status: 'down',
          badge: { text: 'crash mid-write!', tone: 'danger' },
          bottomPill: 'DB ok, Redis lost'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nKeys',
          pos: POS.rightTop,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'key MISSING!', tone: 'danger' },
          bottomPill: 'SET never ran'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'overloaded',
          badge: { text: '2 charges ($240)!', tone: 'danger' },
          bottomPill: 'committed twice'
        }
      ],
      edges: [
        { id: 'c-api', from: 'client', to: 'api', label: 'retry 9f3a' },
        { id: 'api-redis', from: 'api', to: 'redis', style: 'severed', label: 'SET lost' },
        { id: 'api-db', from: 'api', to: 'db', label: 'COMMIT $120' }
      ],
      flows: [
        { id: 's4-db', edgeIds: ['c-api', 'api-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's4-fail', edgeIds: ['api-redis'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.55, phaseOffset: 0.35 }
      ]
    },

    // STEP 5 — SOLUTION: Atomic DB key
    {
      step: 5,
      shortLabel: 'Atomic DB key',
      badge: 'SOLUTION',
      title: 'Store the UNIQUE idempotency key inside the same Postgres transaction',
      summary: [
        'Place an idempotency_keys table with a UNIQUE constraint directly in Postgres and insert the key inside the same BEGIN ... COMMIT block as the payment row.',
        'Both writes share one WAL commit — either the charge and its key persist together, or both roll back cleanly on crash.'
      ],
      callout: {
        kind: 'tip',
        label: 'Production rule',
        text: 'Keep Postgres as the atomic source of truth for keys; if you need sub-millisecond replay reads, layer Redis strictly as a read-through cache.'
      },
      changes: [
        { op: '-', text: 'Separate Redis dual-write for idempotency keys' },
        { op: '+', text: 'UNIQUE idempotency_keys row inside payment tx' },
        { op: '~', text: 'Safety: Dual-write gap → ACID atomic ✓' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '1 × $120', tone: 'good' },
        { id: 'http', label: 'HTTP STATUS', value: '200 Replayed', tone: 'good' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'ACID atomic ✓', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '18 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.client,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'key: 9f3a…', tone: 'ok' },
          bottomPill: 'safe to retry'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payment\nAPI',
          pos: POS.api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '1 atomic tx', tone: 'ok' },
          bottomPill: 'BEGIN … COMMIT'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'UNIQUE + payment', tone: 'ok' },
          bottomPill: 'WAL all-or-nothing'
        },
        {
          id: 'tx-card',
          kind: 'callout-card',
          label: 'Single ACID Transaction',
          pos: POS.calloutBot,
          cardLines: [
            { text: 'BEGIN;' },
            { text: 'INSERT INTO idempotency_keys(key)…' },
            { text: 'INSERT INTO payments($120)… COMMIT;', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-api', from: 'client', to: 'api', bidirectional: true, label: 'Key: 9f3a' },
        { id: 'api-db', from: 'api', to: 'db', bidirectional: true, label: '1 ACID tx' }
      ],
      flows: [
        { id: 's5-req', edgeIds: ['c-api', 'api-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's5-hit', edgeIds: ['c-api', 'api-db'], kind: 'cache-hit', ratePerSec: 0.65, phaseOffset: 0.5 }
      ]
    },

    // STEP 6 — PROBLEM: Concurrent race
    {
      step: 6,
      shortLabel: 'Concurrent race',
      badge: 'PROBLEM',
      title: 'Two identical retries 5 ms apart both charge the card in parallel',
      summary: [
        'While Request 1 is awaiting a 400 ms response from the external Card Acquirer, an impatient Request 2 with the exact same key arrives 5 ms later.',
        'Without an upfront in-flight lock, both threads pass the initial key lookup and hit the Card Acquirer simultaneously — billing the card twice!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Postgres can roll back a duplicate DB row later, but it cannot un-charge an external card gateway. Claim the key BEFORE calling downstream APIs.'
      },
      changes: [
        { op: '+', text: 'Concurrent Request 2 arriving 5 ms after Request 1' },
        { op: '+', text: 'Slow 400 ms Card Acquirer call before DB commit' },
        { op: '~', text: 'Charges created: 1 × $120 → 2 × $120 DOUBLE!' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '2 × $120 DOUBLE!', tone: 'bad' },
        { id: 'http', label: 'HTTP STATUS', value: '200 DUPLICATE!', tone: 'bad' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'In-flight race!', tone: 'bad' },
        { id: 'latency', label: 'ARRIVAL GAP', value: '5 ms', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'req-1',
          kind: 'client',
          label: 'Request 1\n(t = 0ms)',
          pos: POS.clientTop,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'key miss → pay', tone: 'warn' },
          bottomPill: 'key: 9f3a'
        },
        {
          id: 'req-2',
          kind: 'client',
          label: 'Request 2\n(t = 5ms)',
          pos: POS.clientBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'key miss → pay!', tone: 'danger' },
          bottomPill: 'same key: 9f3a'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payment\nAPI',
          pos: POS.api,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'no in-flight lock', tone: 'danger' },
          bottomPill: 'inserts key too late'
        },
        {
          id: 'acquirer',
          kind: 'gateway',
          label: 'Card\nAcquirer',
          pos: POS.rightTop,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '2 card charges!', tone: 'danger' },
          bottomPill: '400 ms external'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'warning',
          badge: { text: 'key not saved yet', tone: 'warn' }
        }
      ],
      edges: [
        { id: 'r1-api', from: 'req-1', to: 'api' },
        { id: 'r2-api', from: 'req-2', to: 'api' },
        { id: 'api-acq', from: 'api', to: 'acquirer', label: '2× charge' },
        { id: 'api-db', from: 'api', to: 'db', style: 'dashed', label: 'both miss' }
      ],
      flows: [
        { id: 's6-r1', edgeIds: ['r1-api', 'api-acq'], kind: 'request', ratePerSec: 0.8 },
        { id: 's6-r2', edgeIds: ['r2-api', 'api-acq'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.92, phaseOffset: 0.18 }
      ]
    },

    // STEP 7 — TECHNIQUE: In-flight state
    {
      step: 7,
      shortLabel: 'In-flight state',
      badge: 'TECHNIQUE',
      title: 'Claim IN_PROGRESS first and reject concurrent duplicates with 409',
      summary: [
        'Model each key row as a state machine (IN_PROGRESS → COMPLETED | FAILED): Request 1 claims the UNIQUE row as IN_PROGRESS before touching the acquirer.',
        'Concurrent Request 2 hits ON CONFLICT, reads IN_PROGRESS, and immediately returns 409 Conflict (with Retry-After) instead of re-executing.'
      ],
      callout: {
        kind: 'tip',
        label: 'Lease recovery',
        text: 'Store a locked_until timestamp (e.g., +60 s) on IN_PROGRESS rows so an expired lease can be reclaimed if Request 1’s pod crashes mid-flight.'
      },
      changes: [
        { op: '+', text: 'Key state machine: IN_PROGRESS → COMPLETED | FAILED' },
        { op: '+', text: 'Atomic INSERT ... ON CONFLICT claim before acquirer call' },
        { op: '~', text: 'Concurrent Request 2: double charge → 409 Conflict' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '1 × $120', tone: 'good' },
        { id: 'http', label: 'HTTP STATUS', value: '409 In-Flight', tone: 'warn' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'Race blocked ✓', tone: 'good' },
        { id: 'latency', label: '409 RESPONSE', value: '5 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'req-1',
          kind: 'client',
          label: 'Request 1\n(t = 0ms)',
          pos: POS.clientTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'claims lock ✓', tone: 'ok' },
          bottomPill: 'proceeds to pay'
        },
        {
          id: 'req-2',
          kind: 'client',
          label: 'Request 2\n(t = 5ms)',
          pos: POS.clientBot,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '409 Conflict', tone: 'warn' },
          bottomPill: 'Retry-After: 2s'
        },
        {
          id: 'api',
          kind: 'orchestrator',
          label: 'State\nMachine',
          pos: POS.api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'IN_PROGRESS lock', tone: 'ok' },
          bottomPill: 'ON CONFLICT check'
        },
        {
          id: 'acquirer',
          kind: 'gateway',
          label: 'Card\nAcquirer',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: '1 charge ($120)', tone: 'ok' }
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '9f3a: IN_PROGRESS', tone: 'ok' },
          bottomPill: '→ COMPLETED'
        }
      ],
      edges: [
        { id: 'r1-api', from: 'req-1', to: 'api' },
        { id: 'r2-api', from: 'req-2', to: 'api', style: 'dashed' },
        { id: 'api-acq', from: 'api', to: 'acquirer', label: '1× charge' },
        { id: 'api-db', from: 'api', to: 'db', bidirectional: true, label: 'UNIQUE claim' }
      ],
      flows: [
        { id: 's7-r1', edgeIds: ['r1-api', 'api-acq'], kind: 'request', ratePerSec: 0.85 },
        { id: 's7-db', edgeIds: ['r1-api', 'api-db'], kind: 'response', ratePerSec: 0.7, phaseOffset: 0.25 },
        { id: 's7-r2', edgeIds: ['r2-api'], kind: 'compensate', ratePerSec: 0.75, phaseOffset: 0.55 }
      ]
    },

    // STEP 8 — TECHNIQUE: Payload hash
    {
      step: 8,
      shortLabel: 'Payload hash',
      badge: 'TECHNIQUE',
      title: 'Hash request payloads (SHA-256) to reject mismatched key reuse',
      summary: [
        'Suppose a buggy client accidentally reuses Idempotency-Key 9f3a for a $500 order after already paying $120 — blindly replaying the $120 receipt would mask a silent bug.',
        'Store a SHA-256 fingerprint of the canonical request body with the key, and reject any parameter mismatch with 422 Unprocessable Entity.'
      ],
      callout: {
        kind: 'insight',
        label: 'IETF & Stripe standard',
        text: 'Both Stripe and the IETF Idempotency-Key draft require comparing request fingerprints and returning 422 whenever a key is reused with different parameters.'
      },
      changes: [
        { op: '+', text: 'SHA-256 canonical request hash persisted on key row' },
        { op: '+', text: '422 Unprocessable Entity on fingerprint mismatch' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'charges', label: 'CHARGES CREATED', value: '1 × $120', tone: 'good' },
        { id: 'http', label: 'HTTP STATUS', value: '422 Mismatch', tone: 'warn' },
        { id: 'safety', label: 'SAFETY STATUS', value: 'Mismatch caught ✓', tone: 'good' },
        { id: 'latency', label: 'REJECT TIME', value: '4 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Buggy\nClient',
          pos: POS.client,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'reuses 9f3a ($500)', tone: 'warn' },
          bottomPill: 'hash: e4b2…'
        },
        {
          id: 'api',
          kind: 'orchestrator',
          label: 'Hash\nGuard',
          pos: POS.api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'a1c9 ≠ e4b2 → 422', tone: 'warn' },
          bottomPill: 'SHA-256 check'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '9f3a: hash a1c9', tone: 'ok' },
          bottomPill: '$120 untouched'
        },
        {
          id: 'hash-card',
          kind: 'callout-card',
          label: 'Fingerprint Comparison',
          pos: POS.calloutBot,
          cardLines: [
            { text: 'Saved 9f3a: SHA256($120) = a1c9…' },
            { text: 'Incoming:   SHA256($500) = e4b2…' },
            { text: 'Mismatch → 422 Unprocessable Entity', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-api', from: 'client', to: 'api', label: '9f3a + $500' },
        { id: 'api-db', from: 'api', to: 'db', bidirectional: true, label: 'verify hash' }
      ],
      flows: [
        { id: 's8-req', edgeIds: ['c-api'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.88 },
        { id: 's8-db', edgeIds: ['api-db'], kind: 'cache-hit', ratePerSec: 0.7, phaseOffset: 0.4 }
      ]
    },

    // STEP 9 — TECHNIQUE: Kafka dedup
    {
      step: 9,
      shortLabel: 'Kafka dedup',
      badge: 'TECHNIQUE',
      title: 'Deduplicate at-least-once Kafka consumers in the same DB transaction',
      summary: [
        'Kafka consumer groups deliver messages at-least-once: a rebalance or crash before offset commit redelivers the exact same PaymentSettled event.',
        'Insert event_id into a processed_events table (PRIMARY KEY) inside the same local Postgres transaction as the business update — duplicate deliveries become safe no-ops.'
      ],
      callout: {
        kind: 'tip',
        label: 'End-to-end exactness',
        text: 'Kafka EOS only spans Kafka-to-Kafka hops; whenever a consumer writes to Postgres, a local processed_events primary key is what guarantees effectively-once state.'
      },
      changes: [
        { op: '+', text: 'At-least-once Kafka consumer redelivery on rebalance' },
        { op: '+', text: 'processed_events(event_id PK) in same DB transaction' },
        { op: '~', text: 'Duplicate event: double ledger credit → safe no-op' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'charges', label: 'LEDGER CREDITS', value: '1 × $120', tone: 'good' },
        { id: 'http', label: 'DUPLICATE EVT', value: 'No-op (0 rows)', tone: 'good' },
        { id: 'safety', label: 'DELIVERY', value: 'Effectively 1×', tone: 'good' },
        { id: 'latency', label: 'DEDUP COST', value: '2 ms PK check', tone: 'good' }
      ],
      nodes: [
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nTopic',
          pos: POS.client,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'redelivers evt_88', tone: 'warn' },
          bottomPill: 'at-least-once'
        },
        {
          id: 'consumer',
          kind: 'server',
          label: 'Ledger\nConsumer',
          pos: POS.api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '0 rows → skip ✓', tone: 'ok' },
          bottomPill: 'same local DB tx'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres',
          pos: POS.rightMid,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'processed_events', tone: 'ok' },
          bottomPill: 'PK(evt_88) exists'
        },
        {
          id: 'kafka-card',
          kind: 'callout-card',
          label: 'Idempotent Consumer SQL',
          pos: POS.calloutBot,
          cardLines: [
            { text: 'INSERT INTO processed_events(id)' },
            { text: "VALUES ('evt_88') ON CONFLICT DO NOTHING;" },
            { text: 'If rows = 0 → duplicate, commit offset!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'k-con', from: 'kafka', to: 'consumer', label: 'evt_88 (×2)' },
        { id: 'con-db', from: 'consumer', to: 'db', bidirectional: true, label: 'PK dedup' }
      ],
      flows: [
        { id: 's9-evt', edgeIds: ['k-con', 'con-db'], kind: 'event', ratePerSec: 0.85 },
        { id: 's9-dup', edgeIds: ['k-con', 'con-db'], kind: 'cache-hit', ratePerSec: 0.65, phaseOffset: 0.48 }
      ]
    },

    // STEP 10 — PLAYGROUND: Sandbox
    {
      ...STEP_10_BASE,
      ...STEP_10_INITIAL_SCENE
    }
  ]
};
