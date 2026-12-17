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
// Every simultaneous pair is spaced > 3.6 grid units apart to avoid badge/pill collisions.
const POS = {
  app: { gx: -2.4, gy: 2.3 }, // (-207, -2)
  txA: { gx: -4.2, gy: 0.4 }, // (-202, -87)
  txB: { gx: -0.7, gy: 4.3 }, // (-220, +83)
  txMgr: { gx: -0.1, gy: 0.1 }, // (-9, 0)
  rightMid: { gx: 2.5, gy: -2.5 }, // (+220, 0)
  rightTop: { gx: 0.7, gy: -4.2 }, // (+216, -81)
  rightBot: { gx: 4.3, gy: -0.7 }, // (+220, +83)
  calloutTop: { gx: -2.7, gy: -3.2 }, // (+22, -136)
  calloutBot: { gx: 2.7, gy: 3.1 } // (-18, +133)
};

function makeTxA(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'tx-a',
    kind: 'client',
    label: 'Tx A\nWriter',
    pos: POS.txA,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function makeTxB(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'tx-b',
    kind: 'client',
    label: 'Tx B\nReader',
    pos: POS.txB,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeDb(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'db',
    kind: 'database',
    label: 'Postgres',
    pos: POS.rightMid,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function computeIsolationSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const isolation = String(state.isolation ?? 'read-committed');
  const locking = String(state.locking ?? 'none');
  const scenario = String(state.scenario ?? 'write-skew');
  const contention = Number(state.contention ?? 40);

  // Determine whether Postgres + chosen locking prevents the selected anomaly
  let prevented = false;
  let guardLabel = 'Unprotected!';

  if (scenario === 'non-repeatable') {
    if (isolation === 'repeatable-read' || isolation === 'serializable') {
      prevented = true;
      guardLabel = isolation === 'serializable' ? 'SSI Snapshot' : 'MVCC Snapshot';
    } else if (locking === 'pessimistic') {
      prevented = true;
      guardLabel = 'FOR SHARE lock';
    } else {
      prevented = false;
      guardLabel = 'Per-query snap';
    }
  } else if (scenario === 'lost-update') {
    if (locking === 'pessimistic') {
      prevented = true;
      guardLabel = 'FOR UPDATE';
    } else if (isolation === 'serializable') {
      prevented = true;
      guardLabel = 'SSI (40001)';
    } else if (isolation === 'repeatable-read') {
      prevented = true;
      guardLabel = 'First-committer';
    } else if (locking === 'optimistic') {
      prevented = true;
      guardLabel = '@Version CAS';
    } else {
      prevented = false;
      guardLabel = 'Unprotected!';
    }
  } else {
    // write-skew (disjoint rows sharing a multi-row invariant)
    if (isolation === 'serializable') {
      prevented = true;
      guardLabel = 'SSI (40001)';
    } else if (locking === 'pessimistic') {
      prevented = true;
      guardLabel = 'FOR UPDATE set';
    } else {
      prevented = false;
      guardLabel = isolation === 'repeatable-read' ? 'Disjoint rows!' : 'Unprotected!';
    }
  }

  // Compute conflict/wait % and p95 latency
  let conflictPct = 0;
  let p95Ms = 14 + Math.round(contention * 0.1);

  if (prevented) {
    if (locking === 'pessimistic') {
      conflictPct = Math.min(92, Math.round(contention * (scenario === 'non-repeatable' && isolation !== 'read-committed' ? 0.35 : 0.72)));
      p95Ms += Math.round(conflictPct * 1.45) + (isolation === 'serializable' ? 8 : 0);
    } else if (scenario === 'non-repeatable') {
      // Pure MVCC snapshot reads have zero lock waits and near-zero aborts
      conflictPct = isolation === 'serializable' ? Math.round(contention * 0.04) : 0;
      p95Ms += isolation === 'serializable' ? 6 : 2;
    } else if (isolation === 'serializable') {
      conflictPct = Math.min(68, Math.round(contention * 0.34));
      p95Ms += 10 + Math.round(conflictPct * 1.35);
    } else if (isolation === 'repeatable-read') {
      // First-committer-wins abort on lost-update
      conflictPct = Math.min(62, Math.round(contention * 0.3));
      p95Ms += 6 + Math.round(conflictPct * 1.15);
    } else {
      // Optimistic @Version CAS on lost-update
      conflictPct = Math.min(70, Math.round(contention * 0.38));
      p95Ms += 5 + Math.round(conflictPct * 1.25);
    }
  } else {
    // Silent corruption runs fast without waiting or retrying
    conflictPct = 0;
    p95Ms += 2;
  }

  const dbLoad = Math.min(
    98,
    Math.max(12, Math.round(contention * 0.55 + (prevented ? conflictPct * 0.45 : 8)))
  );

  const isoShort =
    isolation === 'serializable'
      ? 'SERIALIZABLE'
      : isolation === 'repeatable-read'
        ? 'REPEATABLE READ'
        : 'READ COMMITTED';

  const txALabel =
    scenario === 'write-skew'
      ? 'Tx A\nAlice'
      : scenario === 'lost-update'
        ? 'Tx A\nBuyer 1'
        : 'Tx A\nTransfer';
  const txBLabel =
    scenario === 'write-skew'
      ? 'Tx B\nBob'
      : scenario === 'lost-update'
        ? 'Tx B\nBuyer 2'
        : 'Tx B\nReport';

  const txBBadge = !prevented
    ? scenario === 'write-skew'
      ? { text: '0 doctors left!', tone: 'danger' as const }
      : scenario === 'lost-update'
        ? { text: 'oversells item!', tone: 'danger' as const }
        : { text: 'skewed report!', tone: 'danger' as const }
    : locking === 'pessimistic'
      ? { text: 'waits for lock', tone: 'warn' as const }
      : conflictPct >= 15
        ? { text: '40001 / CAS retry', tone: 'warn' as const }
        : { text: 'consistent ✓', tone: 'ok' as const };

  const mgrLabel =
    isolation === 'serializable'
      ? 'SSI\nEngine'
      : locking === 'pessimistic'
        ? 'Row Lock\nManager'
        : locking === 'optimistic'
          ? 'Version\nCAS Guard'
          : 'MVCC\nEngine';

  const isDisjointScenario = scenario === 'write-skew';

  const nodes: DiagramNodeSpec[] = [
    makeTxA({
      label: txALabel,
      tone: 'green',
      status: 'healthy',
      badge: { text: 'commits ✓', tone: 'ok' },
      bottomPill: `${contention} tx/s load`
    }),
    makeTxB({
      label: txBLabel,
      tone: prevented ? 'blue' : 'rose',
      status: !prevented ? 'overloaded' : conflictPct >= 28 ? 'warning' : 'healthy',
      badge: txBBadge,
      bottomPill: locking === 'none' ? 'no explicit lock' : locking === 'optimistic' ? '@Version CAS' : 'SELECT FOR UPDATE'
    }),
    {
      id: 'tx-mgr',
      kind: isolation === 'serializable' || locking !== 'none' ? 'orchestrator' : 'gateway',
      label: mgrLabel,
      pos: POS.txMgr,
      tone: prevented ? 'teal' : 'amber',
      status: !prevented ? 'warning' : conflictPct >= 35 ? 'warning' : 'healthy',
      badge: {
        text: guardLabel,
        tone: !prevented ? 'danger' : conflictPct >= 35 ? 'warn' : 'ok'
      },
      bottomPill: isoShort
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'txa-mgr', from: 'tx-a', to: 'tx-mgr' },
    { id: 'txb-mgr', from: 'tx-b', to: 'tx-mgr' }
  ];

  if (isDisjointScenario) {
    nodes.push(
      {
        id: 'row-a',
        kind: 'database',
        label: 'Row:\nAlice',
        pos: POS.rightTop,
        tone: 'violet',
        status: prevented ? 'healthy' : 'overloaded',
        meter: { value: dbLoad },
        badge: {
          text: 'on_call = false',
          tone: prevented ? 'ok' : 'danger'
        }
      },
      {
        id: 'row-b',
        kind: 'database',
        label: 'Row:\nBob',
        pos: POS.rightBot,
        tone: 'violet',
        status: prevented ? 'healthy' : 'overloaded',
        badge: {
          text: prevented ? 'on_call = true ✓' : 'on_call = false!',
          tone: prevented ? 'ok' : 'danger'
        }
      }
    );
    edges.push(
      { id: 'mgr-ra', from: 'tx-mgr', to: 'row-a' },
      { id: 'mgr-rb', from: 'tx-mgr', to: 'row-b', style: prevented && conflictPct > 0 ? 'dashed' : 'solid' }
    );
  } else {
    nodes.push(
      makeDb({
        label: scenario === 'lost-update' ? 'Inventory\nDB' : 'Ledger\nDB',
        status: !prevented ? 'overloaded' : dbLoad >= 82 ? 'warning' : 'healthy',
        meter: { value: dbLoad },
        badge: !prevented
          ? { text: scenario === 'lost-update' ? '2 sold (1 left)!' : 'reads disagree!', tone: 'danger' }
          : { text: scenario === 'lost-update' ? '1 sold cleanly' : 'invariant intact', tone: 'ok' }
      })
    );
    edges.push({ id: 'mgr-db', from: 'tx-mgr', to: 'db', bidirectional: true });
  }

  const rateBase = Math.max(0.55, Math.min(1.5, contention / 55));
  const flows: PacketFlowSpec[] = isDisjointScenario
    ? [
        { id: 'sb-a', edgeIds: ['txa-mgr', 'mgr-ra'], kind: 'request', ratePerSec: rateBase },
        {
          id: 'sb-b',
          edgeIds: ['txb-mgr', 'mgr-rb'],
          kind: !prevented ? 'fail' : locking === 'pessimistic' ? 'request' : 'compensate',
          ratePerSec: rateBase,
          failAtProgress: !prevented ? 0.92 : undefined,
          phaseOffset: 0.35
        }
      ]
    : [
        { id: 'sb-a', edgeIds: ['txa-mgr', 'mgr-db'], kind: 'request', ratePerSec: rateBase },
        {
          id: 'sb-b',
          edgeIds: ['txb-mgr', 'mgr-db'],
          kind: !prevented ? 'fail' : conflictPct >= 15 ? 'compensate' : 'response',
          ratePerSec: rateBase,
          failAtProgress: !prevented ? 0.92 : undefined,
          phaseOffset: 0.4
        }
      ];

  const conflictLabel =
    locking === 'pessimistic' && prevented
      ? `${conflictPct}% lock wait`
      : `${conflictPct}% retries`;

  const metrics: MetricCardSpec[] = [
    {
      id: 'anomaly',
      label: 'ANOMALY',
      value: prevented ? 'Prevented' : 'Occurs!',
      tone: prevented ? 'good' : 'bad'
    },
    {
      id: 'conflict',
      label: 'ABORT / WAIT',
      value: conflictLabel,
      tone: conflictPct <= 12 ? 'good' : conflictPct <= 35 ? 'warn' : 'bad'
    },
    {
      id: 'latency',
      label: 'P95 LATENCY',
      value: `${p95Ms} ms`,
      tone: p95Ms <= 48 ? 'good' : p95Ms <= 105 ? 'warn' : 'bad'
    },
    {
      id: 'guard',
      label: 'MECHANISM',
      value: guardLabel,
      tone: prevented ? 'good' : 'bad'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const TRANSACTIONS_ISOLATION_DIAGRAM: LessonDiagramSpec = {
  slug: 'transactions-isolation',
  legend: ['request', 'response', 'compensate', 'fail'],
  sandbox: {
    hint: 'Pick a concurrency anomaly, test isolation levels and locking strategies, and ramp contention up to 100 tx/s.',
    initialState: {
      isolation: 'read-committed',
      locking: 'none',
      scenario: 'write-skew',
      contention: 40
    },
    controls: [
      {
        id: 'isolation',
        kind: 'select',
        label: 'Isolation Level',
        options: [
          { value: 'read-committed', label: 'Read Committed' },
          { value: 'repeatable-read', label: 'Repeatable Read' },
          { value: 'serializable', label: 'Serializable (SSI)' }
        ],
        defaultValue: 'read-committed'
      },
      {
        id: 'locking',
        kind: 'select',
        label: 'Locking Strategy',
        options: [
          { value: 'none', label: 'None (MVCC only)' },
          { value: 'optimistic', label: 'Optimistic (@Version)' },
          { value: 'pessimistic', label: 'Pessimistic (FOR UPDATE)' }
        ],
        defaultValue: 'none'
      },
      {
        id: 'scenario',
        kind: 'select',
        label: 'Concurrency Bug',
        options: [
          { value: 'non-repeatable', label: 'Non-Repeatable Read' },
          { value: 'lost-update', label: 'Lost Update' },
          { value: 'write-skew', label: 'Write Skew' }
        ],
        defaultValue: 'write-skew'
      },
      {
        id: 'contention',
        kind: 'slider',
        label: 'Contention',
        min: 10,
        max: 100,
        step: 10,
        unit: 'tx/s',
        defaultValue: 40
      }
    ],
    computeScene: computeIsolationSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: No transaction
    {
      step: 1,
      shortLabel: 'No transaction',
      badge: 'PROBLEM',
      title: 'A crash mid-transfer destroys $100',
      summary: [
        'Transfer API debits $100 from Account A, then crashes before crediting Account B.',
        'Without a transaction boundary, the first write is already permanent while the second never runs — $100 vanishes mid-flight.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Auto-commit treats every SQL statement as its own committed transaction, leaving multi-step workflows half-applied on failure.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'auto-commit', tone: 'bad' },
        { id: 'anomaly', label: 'STATE', value: '$100 vanished', tone: 'bad' },
        { id: 'durability', label: 'ATOMICITY', value: 'broken', tone: 'bad' },
        { id: 'latency', label: 'P95 LATENCY', value: '12 ms', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'app',
          kind: 'server',
          label: 'Transfer\nAPI',
          pos: POS.app,
          tone: 'rose',
          status: 'down',
          badge: { text: 'crashed mid-tx', tone: 'danger' }
        },
        {
          id: 'acct-a',
          kind: 'database',
          label: 'Account A',
          pos: POS.rightTop,
          tone: 'violet',
          status: 'warning',
          badge: { text: '$500 → $400', tone: 'warn' }
        },
        {
          id: 'acct-b',
          kind: 'database',
          label: 'Account B',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'overloaded',
          badge: { text: 'still $500!', tone: 'danger' }
        },
        {
          id: 'sum-card',
          kind: 'callout-card',
          label: 'Ledger Check',
          pos: POS.calloutBot,
          cardLines: [
            { text: 'Before: $500 + $500 = $1,000' },
            { text: 'After crash: $400 + $500 = $900' },
            { text: '$100 disappeared mid-flight!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'app-a', from: 'app', to: 'acct-a', label: '-$100 committed' },
        { id: 'app-b', from: 'app', to: 'acct-b', style: 'severed', label: '+$100 never ran' }
      ],
      flows: [
        { id: 's1-a', edgeIds: ['app-a'], kind: 'request', ratePerSec: 0.7 },
        { id: 's1-b', edgeIds: ['app-b'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.55, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — SOLUTION: ACID + WAL
    {
      step: 2,
      shortLabel: 'ACID + WAL',
      badge: 'SOLUTION',
      title: 'Wrap both updates in an atomic WAL transaction',
      summary: [
        'BEGIN ... COMMIT bundles debit and credit into one indivisible ACID unit backed by the Write-Ahead Log (WAL).',
        'Every change appends sequentially to the WAL and fsyncs before COMMIT returns — if the process crashes early, Postgres rolls back cleanly.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why WAL first?',
        text: 'Sequential WAL appends are orders of magnitude faster than random B-Tree page writes while guaranteeing crash durability.'
      },
      changes: [
        { op: '+', text: 'Atomic BEGIN ... COMMIT transaction boundary' },
        { op: '+', text: 'Write-Ahead Log (WAL) fsync before commit' },
        { op: '~', text: 'Atomicity: broken → all-or-nothing' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'ACID tx', tone: 'good' },
        { id: 'anomaly', label: 'STATE', value: 'sum = $1,000', tone: 'good' },
        { id: 'durability', label: 'ATOMICITY', value: 'WAL durable', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '18 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'app',
          kind: 'server',
          label: 'Transfer\nAPI',
          pos: POS.app,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'BEGIN … COMMIT'
        },
        {
          id: 'wal',
          kind: 'orchestrator',
          label: 'WAL &\nTx Mgr',
          pos: POS.txMgr,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'fsync WAL first', tone: 'ok' },
          bottomPill: 'all-or-nothing'
        },
        {
          id: 'acct-a',
          kind: 'database',
          label: 'Account A',
          pos: POS.rightTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '$500 → $400', tone: 'ok' }
        },
        {
          id: 'acct-b',
          kind: 'database',
          label: 'Account B',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '$500 → $600', tone: 'ok' }
        }
      ],
      edges: [
        { id: 'app-wal', from: 'app', to: 'wal', label: 'atomic unit' },
        { id: 'wal-a', from: 'wal', to: 'acct-a', label: '-$100' },
        { id: 'wal-b', from: 'wal', to: 'acct-b', label: '+$100' }
      ],
      flows: [
        { id: 's2-a', edgeIds: ['app-wal', 'wal-a'], kind: 'request', ratePerSec: 0.85 },
        { id: 's2-b', edgeIds: ['app-wal', 'wal-b'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.35 }
      ]
    },

    // STEP 3 — PROBLEM: Dirty read
    {
      step: 3,
      shortLabel: 'Dirty read',
      badge: 'PROBLEM',
      title: 'Tx B reads uncommitted money before Tx A rolls back',
      summary: [
        'Under Read Uncommitted, Tx A writes Account A = $900 without committing, and Tx B immediately reads that uncommitted balance.',
        'When Tx A rolls back to $500, Tx B has already approved a payout based on phantom money that never existed.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Dirty reads leak half-baked state across transactions — Postgres actually treats READ UNCOMMITTED as READ COMMITTED to forbid them.'
      },
      changes: [
        { op: '+', text: 'Concurrent Tx B reading while Tx A is in flight' },
        { op: '~', text: 'Isolation: Read Uncommitted → dirty read occurs' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'Read Uncomm.', tone: 'bad' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Dirty read!', tone: 'bad' },
        { id: 'durability', label: 'READ VALUE', value: '$900 (fake)', tone: 'bad' },
        { id: 'latency', label: 'P95 LATENCY', value: '14 ms', tone: 'neutral' }
      ],
      nodes: [
        makeTxA({
          status: 'warning',
          badge: { text: 'ROLLBACK!', tone: 'danger' },
          bottomPill: 'writes $900'
        }),
        makeTxB({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'reads $900!', tone: 'danger' },
          bottomPill: 'approves payout'
        }),
        makeDb({
          status: 'warning',
          badge: { text: 'uncommitted: $900', tone: 'danger' },
          bottomPill: 'committed: $500'
        }),
        {
          id: 'dirty-card',
          kind: 'callout-card',
          label: 'Dirty Read Timeline',
          pos: POS.calloutTop,
          cardLines: [
            { text: 't1: Tx A sets bal = $900 (open)' },
            { text: 't2: Tx B reads $900 & pays out', highlight: true },
            { text: 't3: Tx A rolls back → bal is $500' }
          ]
        }
      ],
      edges: [
        { id: 'txa-db', from: 'tx-a', to: 'db', style: 'dashed', label: 'uncommitted' },
        { id: 'txb-db', from: 'tx-b', to: 'db', bidirectional: true, label: 'dirty read' }
      ],
      flows: [
        { id: 's3-a', edgeIds: ['txa-db'], kind: 'compensate', ratePerSec: 0.75 },
        { id: 's3-b', edgeIds: ['txb-db'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.88, phaseOffset: 0.35 }
      ]
    },

    // STEP 4 — SOLUTION: Read Committed + MVCC
    {
      step: 4,
      shortLabel: 'Read Committed',
      badge: 'SOLUTION',
      title: 'Read Committed exposes only committed MVCC versions',
      summary: [
        'Postgres defaults to READ COMMITTED: every query filters rows by transaction IDs (xmin/xmax) and only sees already-committed versions.',
        'Because MVCC keeps the old committed row alongside the new uncommitted tuple, readers never block writers and writers never block readers.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'MVCC gives you non-blocking reads by trading extra row-version storage (cleaned up later by VACUUM) for concurrency.'
      },
      changes: [
        { op: '+', text: 'MVCC row versioning (xmin / xmax visibility)' },
        { op: '~', text: 'Isolation: Read Uncommitted → Read Committed' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'Read Comm.', tone: 'good' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Dirty blocked', tone: 'good' },
        { id: 'durability', label: 'READ VALUE', value: '$500 (v1)', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '16 ms', tone: 'good' }
      ],
      nodes: [
        makeTxA({
          badge: { text: 'uncommitted v2', tone: 'warn' },
          bottomPill: 'writes $900'
        }),
        makeTxB({
          badge: { text: 'reads $500 (v1)', tone: 'ok' },
          bottomPill: 'zero read locks'
        }),
        {
          id: 'mvcc',
          kind: 'gateway',
          label: 'MVCC\nVersions',
          pos: POS.txMgr,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'xmin / xmax filter', tone: 'ok' },
          bottomPill: 'v1: $500 · v2: $900*'
        },
        makeDb({
          badge: { text: 'READ COMMITTED', tone: 'ok' }
        })
      ],
      edges: [
        { id: 'txa-mvcc', from: 'tx-a', to: 'mvcc', label: 'v2 open' },
        { id: 'txb-mvcc', from: 'tx-b', to: 'mvcc', label: 'sees v1' },
        { id: 'mvcc-db', from: 'mvcc', to: 'db', bidirectional: true }
      ],
      flows: [
        { id: 's4-a', edgeIds: ['txa-mvcc', 'mvcc-db'], kind: 'request', ratePerSec: 0.75 },
        { id: 's4-b', edgeIds: ['txb-mvcc', 'mvcc-db'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.4 }
      ]
    },

    // STEP 5 — PROBLEM: Non-repeatable read
    {
      step: 5,
      shortLabel: 'Non-repeatable',
      badge: 'PROBLEM',
      title: 'Two reads inside one transaction disagree',
      summary: [
        'Under Read Committed, each individual SQL statement takes a brand-new snapshot of committed data.',
        'If Tx B reads Account A ($500), Tx A commits a $100 transfer, and Tx B reads Account B ($600), the single report sums $1,100 instead of $1,000!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Read Committed prevents dirty reads, but still allows non-repeatable reads and read skew across multi-query reports or backups.'
      },
      changes: [
        { op: '+', text: 'Tx A commits between Tx B’s two SELECTs' },
        { op: '~', text: 'Report sum: $1,000 → $1,100 (inconsistent)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'Read Comm.', tone: 'warn' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Non-repeatable!', tone: 'bad' },
        { id: 'durability', label: 'REPORT SUM', value: '$1,100 (!)', tone: 'bad' },
        { id: 'latency', label: 'P95 LATENCY', value: '16 ms', tone: 'good' }
      ],
      nodes: [
        makeTxA({
          label: 'Tx A\nTransfer',
          badge: { text: 'commits mid-report', tone: 'warn' },
          bottomPill: 'A:$400, B:$600'
        }),
        makeTxB({
          label: 'Tx B\nReport',
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'sums $1,100!', tone: 'danger' },
          bottomPill: 'reads A=$500, B=$600'
        }),
        {
          id: 'mvcc',
          kind: 'gateway',
          label: 'Per-Query\nSnapshot',
          pos: POS.txMgr,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'new snap per SQL', tone: 'warn' }
        },
        makeDb({
          status: 'warning',
          badge: { text: 'READ COMMITTED', tone: 'warn' },
          bottomPill: 'A=$400 · B=$600'
        })
      ],
      edges: [
        { id: 'txa-mvcc', from: 'tx-a', to: 'mvcc', label: 'COMMIT' },
        { id: 'txb-mvcc', from: 'tx-b', to: 'mvcc', label: '2 SELECTs' },
        { id: 'mvcc-db', from: 'mvcc', to: 'db', bidirectional: true }
      ],
      flows: [
        { id: 's5-a', edgeIds: ['txa-mvcc', 'mvcc-db'], kind: 'request', ratePerSec: 0.7 },
        { id: 's5-b', edgeIds: ['txb-mvcc', 'mvcc-db'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.9, phaseOffset: 0.35 }
      ]
    },

    // STEP 6 — SOLUTION: MVCC Snapshot (Repeatable Read)
    {
      step: 6,
      shortLabel: 'MVCC Snapshot',
      badge: 'SOLUTION',
      title: 'Repeatable Read pins one consistent transaction snapshot',
      summary: [
        'REPEATABLE READ (Snapshot Isolation) freezes one MVCC snapshot at the transaction’s first query and reuses it for every subsequent read.',
        'Even after Tx A commits, Tx B reads A ($500) and B ($500) from the exact same instant — summing $1,000 cleanly with zero read locks.'
      ],
      callout: {
        kind: 'tip',
        label: 'Postgres bonus',
        text: 'In PostgreSQL, REPEATABLE READ also prevents phantom reads on range queries because the snapshot is frozen for the whole transaction.'
      },
      changes: [
        { op: '~', text: 'Isolation: Read Committed → Repeatable Read' },
        { op: '~', text: 'Report sum: $1,100 → $1,000 (consistent)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'Repeat. Read', tone: 'good' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Read skew fixed', tone: 'good' },
        { id: 'durability', label: 'REPORT SUM', value: '$1,000 ✓', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '18 ms', tone: 'good' }
      ],
      nodes: [
        makeTxA({
          label: 'Tx A\nTransfer',
          badge: { text: 'commits v2', tone: 'neutral' },
          bottomPill: 'A:$400, B:$600'
        }),
        makeTxB({
          label: 'Tx B\nReport',
          badge: { text: 'sums $1,000 ✓', tone: 'ok' },
          bottomPill: 'pinned @ snap t1'
        }),
        {
          id: 'mvcc',
          kind: 'gateway',
          label: 'MVCC\nSnapshot',
          pos: POS.txMgr,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'frozen at first SQL', tone: 'ok' },
          bottomPill: 'zero read locks'
        },
        makeDb({
          badge: { text: 'REPEATABLE READ', tone: 'ok' },
          bottomPill: 'v1: $500/$500'
        })
      ],
      edges: [
        { id: 'txa-mvcc', from: 'tx-a', to: 'mvcc', label: 'writes v2' },
        { id: 'txb-mvcc', from: 'tx-b', to: 'mvcc', label: 'reads snap t1' },
        { id: 'mvcc-db', from: 'mvcc', to: 'db', bidirectional: true }
      ],
      flows: [
        { id: 's6-a', edgeIds: ['txa-mvcc', 'mvcc-db'], kind: 'request', ratePerSec: 0.7 },
        { id: 's6-b', edgeIds: ['txb-mvcc', 'mvcc-db'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.4 }
      ]
    },

    // STEP 7 — PROBLEM: Lost update
    {
      step: 7,
      shortLabel: 'Lost update',
      badge: 'PROBLEM',
      title: 'Two concurrent checkouts oversell the last item',
      summary: [
        'Under Read Committed, Buyer 1 (Tx A) and Buyer 2 (Tx B) both read stock = 1, subtract 1 in Java, and issue UPDATE stock = 0.',
        'Tx B silently overwrites Tx A’s decrement — both checkouts return 200 OK and you just oversold your last item.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Any read-modify-write cycle in application code is vulnerable to lost updates under Read Committed unless guarded by locks or atomic SQL.'
      },
      changes: [
        { op: '+', text: 'Concurrent read-modify-write on stock = 1' },
        { op: '~', text: 'Inventory: 1 unit in stock → 2 orders confirmed!' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'Read Comm.', tone: 'warn' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Lost update!', tone: 'bad' },
        { id: 'durability', label: 'SOLD / STOCK', value: '2 / 1 (oversell)', tone: 'bad' },
        { id: 'latency', label: 'P95 LATENCY', value: '17 ms', tone: 'good' }
      ],
      nodes: [
        makeTxA({
          label: 'Tx A\nBuyer 1',
          status: 'warning',
          badge: { text: 'reads 1 → sets 0', tone: 'warn' },
          bottomPill: 'order confirmed'
        }),
        makeTxB({
          label: 'Tx B\nBuyer 2',
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'reads 1 → sets 0!', tone: 'danger' },
          bottomPill: 'clobbers Tx A!'
        }),
        makeDb({
          label: 'Inventory\nDB',
          status: 'overloaded',
          badge: { text: 'stock = 0 (2 sold!)', tone: 'danger' },
          bottomPill: 'no lock / no CAS'
        }),
        {
          id: 'lost-card',
          kind: 'callout-card',
          label: 'Lost Update Race',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'Tx A & Tx B both SELECT stock → 1' },
            { text: 'Tx A: UPDATE SET stock = 0 (OK)' },
            { text: 'Tx B: UPDATE SET stock = 0 (oversell!)', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'txa-db', from: 'tx-a', to: 'db', label: 'SET stock=0' },
        { id: 'txb-db', from: 'tx-b', to: 'db', label: 'overwrites!' }
      ],
      flows: [
        { id: 's7-a', edgeIds: ['txa-db'], kind: 'request', ratePerSec: 0.8 },
        { id: 's7-b', edgeIds: ['txb-db'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.9, phaseOffset: 0.3 }
      ]
    },

    // STEP 8 — TECHNIQUE: Optimistic vs Pessimistic locking
    {
      step: 8,
      shortLabel: 'Opt / Pess lock',
      badge: 'TECHNIQUE',
      title: 'Stop lost updates with Optimistic or Pessimistic locks',
      summary: [
        'Optimistic locking (@Version / WHERE version = v) detects stale writes at UPDATE time without holding locks — ideal for low contention.',
        'Pessimistic locking (SELECT ... FOR UPDATE) queues competing writers on the row immediately — better for hot flash-sale SKUs where retries thrash.'
      ],
      callout: {
        kind: 'insight',
        label: 'Rule of thumb',
        text: 'Use optimistic @Version by default; switch to SELECT ... FOR UPDATE (or atomic UPDATE ... WHERE stock > 0) when contention exceeds ~10–15%.'
      },
      changes: [
        { op: '+', text: '@Version CAS check or SELECT ... FOR UPDATE' },
        { op: '~', text: 'Oversells: 2 / 1 → 1 / 1 (clean conflict)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'isolation', label: 'GUARD', value: 'CAS / Lock', tone: 'good' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Lost upd. fixed', tone: 'good' },
        { id: 'durability', label: 'SOLD / STOCK', value: '1 / 1 ✓', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '24 ms', tone: 'good' }
      ],
      nodes: [
        makeTxA({
          label: 'Tx A\nBuyer 1',
          tone: 'green',
          badge: { text: 'ver 1→2 commits', tone: 'ok' },
          bottomPill: 'wins last item'
        }),
        makeTxB({
          label: 'Tx B\nBuyer 2',
          status: 'warning',
          badge: { text: '0 rows / waits', tone: 'warn' },
          bottomPill: 'sold out cleanly'
        }),
        {
          id: 'lock-mgr',
          kind: 'orchestrator',
          label: 'Lock / CAS\nGuard',
          pos: POS.txMgr,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '@Version or FOR UPDATE', tone: 'ok' },
          bottomPill: '1 winner only'
        },
        makeDb({
          label: 'Inventory\nDB',
          badge: { text: 'stock = 0 (1 sold)', tone: 'ok' },
          bottomPill: 'ver = 2'
        })
      ],
      edges: [
        { id: 'txa-lock', from: 'tx-a', to: 'lock-mgr', label: 'ver=1 OK' },
        { id: 'txb-lock', from: 'tx-b', to: 'lock-mgr', style: 'dashed', label: 'conflict' },
        { id: 'lock-db', from: 'lock-mgr', to: 'db' }
      ],
      flows: [
        { id: 's8-a', edgeIds: ['txa-lock', 'lock-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's8-b', edgeIds: ['txb-lock'], kind: 'compensate', ratePerSec: 0.7, phaseOffset: 0.45 }
      ]
    },

    // STEP 9 — PROBLEM: Write skew
    {
      step: 9,
      shortLabel: 'Write skew',
      badge: 'PROBLEM',
      title: 'Snapshot Isolation allows subtle multi-row write skew',
      summary: [
        'Hospital invariant: at least 1 doctor must stay on call. Under Repeatable Read, Alice (Tx A) and Bob (Tx B) both query COUNT(*) = 2.',
        'Each updates a different row (Alice marks herself off-duty, Bob marks himself off-duty) — no row lock collides, so both commit leaving 0 doctors!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Write skew breaks multi-row invariants (on-call shifts, double withdrawals across accounts, double-booked slots) even under Snapshot Isolation and @Version.'
      },
      changes: [
        { op: '+', text: 'Two transactions checking shared COUNT(*) ≥ 2' },
        { op: '~', text: 'Disjoint row updates → 0 doctors on call!' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'Repeat. Read', tone: 'warn' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Write skew!', tone: 'bad' },
        { id: 'durability', label: 'ON CALL', value: '0 doctors!', tone: 'bad' },
        { id: 'latency', label: 'P95 LATENCY', value: '19 ms', tone: 'good' }
      ],
      nodes: [
        makeTxA({
          label: 'Tx A\nAlice',
          status: 'warning',
          badge: { text: 'sees 2 → off-duty', tone: 'warn' },
          bottomPill: 'updates Alice'
        }),
        makeTxB({
          label: 'Tx B\nBob',
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'sees 2 → off-duty!', tone: 'danger' },
          bottomPill: 'updates Bob'
        }),
        {
          id: 'mvcc',
          kind: 'gateway',
          label: 'MVCC\nSnapshot',
          pos: POS.txMgr,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'disjoint rows: OK?', tone: 'danger' },
          bottomPill: 'REPEATABLE READ'
        },
        {
          id: 'row-a',
          kind: 'database',
          label: 'Row:\nAlice',
          pos: POS.rightTop,
          tone: 'violet',
          status: 'overloaded',
          badge: { text: 'on_call = false', tone: 'danger' }
        },
        {
          id: 'row-b',
          kind: 'database',
          label: 'Row:\nBob',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'overloaded',
          badge: { text: 'on_call = false', tone: 'danger' }
        }
      ],
      edges: [
        { id: 'txa-mvcc', from: 'tx-a', to: 'mvcc' },
        { id: 'txb-mvcc', from: 'tx-b', to: 'mvcc' },
        { id: 'mvcc-ra', from: 'mvcc', to: 'row-a', label: 'row A' },
        { id: 'mvcc-rb', from: 'mvcc', to: 'row-b', label: 'row B' }
      ],
      flows: [
        { id: 's9-a', edgeIds: ['txa-mvcc', 'mvcc-ra'], kind: 'request', ratePerSec: 0.8 },
        { id: 's9-b', edgeIds: ['txb-mvcc', 'mvcc-rb'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.92, phaseOffset: 0.35 }
      ]
    },

    // STEP 10 — SOLUTION: Serializable (SSI)
    {
      step: 10,
      shortLabel: 'Serializable',
      badge: 'SOLUTION',
      title: 'Serializable (SSI) detects the cycle and aborts Tx B',
      summary: [
        'Postgres SERIALIZABLE uses Serializable Snapshot Isolation (SSI) to track predicate read-write dependencies across disjoint rows without blocking readers.',
        'When Alice commits, SSI detects the rw-dependency cycle and aborts Bob with SQLSTATE 40001 — the app retries, sees COUNT(*) = 1, and keeps Bob on call.'
      ],
      callout: {
        kind: 'tip',
        label: 'Production tip',
        text: 'Always pair SERIALIZABLE with an application retry loop on SQLSTATE 40001 — or materialize a parent lock row / Postgres exclusion constraint for hot invariants.'
      },
      changes: [
        { op: '~', text: 'Isolation: Repeatable Read → Serializable (SSI)' },
        { op: '+', text: '40001 serialization failure + safe retry' },
        { op: '~', text: 'On-call invariant: 0 doctors → 1 doctor ✓' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'isolation', label: 'ISOLATION', value: 'Serializable', tone: 'good' },
        { id: 'anomaly', label: 'ANOMALY', value: 'Skew blocked', tone: 'good' },
        { id: 'durability', label: 'ON CALL', value: '1 doctor ✓', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '31 ms', tone: 'good' }
      ],
      nodes: [
        makeTxA({
          label: 'Tx A\nAlice',
          tone: 'green',
          badge: { text: 'commits ✓', tone: 'ok' },
          bottomPill: 'Alice off-duty'
        }),
        makeTxB({
          label: 'Tx B\nBob',
          status: 'warning',
          badge: { text: '40001 → retry', tone: 'warn' },
          bottomPill: 'sees 1 → stays on'
        }),
        {
          id: 'ssi',
          kind: 'orchestrator',
          label: 'SSI Cycle\nDetector',
          pos: POS.txMgr,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'SIREAD predicate lock', tone: 'ok' },
          bottomPill: 'SERIALIZABLE'
        },
        {
          id: 'row-a',
          kind: 'database',
          label: 'Row:\nAlice',
          pos: POS.rightTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'on_call = false', tone: 'ok' }
        },
        {
          id: 'row-b',
          kind: 'database',
          label: 'Row:\nBob',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'on_call = true ✓', tone: 'ok' }
        }
      ],
      edges: [
        { id: 'txa-ssi', from: 'tx-a', to: 'ssi' },
        { id: 'txb-ssi', from: 'tx-b', to: 'ssi', style: 'dashed', label: '40001 retry' },
        { id: 'ssi-ra', from: 'ssi', to: 'row-a' },
        { id: 'ssi-rb', from: 'ssi', to: 'row-b', style: 'dashed' }
      ],
      flows: [
        { id: 's10-a', edgeIds: ['txa-ssi', 'ssi-ra'], kind: 'request', ratePerSec: 0.85 },
        { id: 's10-b', edgeIds: ['txb-ssi'], kind: 'compensate', ratePerSec: 0.75, phaseOffset: 0.45 }
      ]
    },

    // STEP 11 — PLAYGROUND: Interactive Concurrency Lab
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: pit isolation levels & locks against real bugs',
      summary: [
        'Combine Read Committed, Repeatable Read, or Serializable with None, Optimistic, or Pessimistic locks across three classic concurrency anomalies.',
        'Dial contention up to 100 tx/s to see when anomalies disappear and how lock waits or 40001 retries impact p95 latency.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Default to Read Committed + atomic SQL or @Version · use Repeatable Read for consistent multi-query reports · use Serializable + 40001 retries or FOR UPDATE parent locks for multi-row invariants.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'anomaly', label: 'ANOMALY', value: 'Occurs!', tone: 'bad' },
        { id: 'conflict', label: 'ABORT / WAIT', value: '0% retries', tone: 'good' },
        { id: 'latency', label: 'P95 LATENCY', value: '20 ms', tone: 'good' },
        { id: 'guard', label: 'MECHANISM', value: 'Unprotected!', tone: 'bad' }
      ],
      nodes: [
        makeTxA({
          label: 'Tx A\nAlice',
          tone: 'green',
          badge: { text: 'commits ✓', tone: 'ok' },
          bottomPill: '40 tx/s load'
        }),
        makeTxB({
          label: 'Tx B\nBob',
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '0 doctors left!', tone: 'danger' },
          bottomPill: 'no explicit lock'
        }),
        {
          id: 'tx-mgr',
          kind: 'gateway',
          label: 'MVCC\nEngine',
          pos: POS.txMgr,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'Unprotected!', tone: 'danger' },
          bottomPill: 'READ COMMITTED'
        },
        {
          id: 'row-a',
          kind: 'database',
          label: 'Row:\nAlice',
          pos: POS.rightTop,
          tone: 'violet',
          status: 'overloaded',
          meter: { value: 30 },
          badge: { text: 'on_call = false', tone: 'danger' }
        },
        {
          id: 'row-b',
          kind: 'database',
          label: 'Row:\nBob',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'overloaded',
          badge: { text: 'on_call = false!', tone: 'danger' }
        }
      ],
      edges: [
        { id: 'txa-mgr', from: 'tx-a', to: 'tx-mgr' },
        { id: 'txb-mgr', from: 'tx-b', to: 'tx-mgr' },
        { id: 'mgr-ra', from: 'tx-mgr', to: 'row-a' },
        { id: 'mgr-rb', from: 'tx-mgr', to: 'row-b' }
      ],
      flows: [
        { id: 'sb-a', edgeIds: ['txa-mgr', 'mgr-ra'], kind: 'request', ratePerSec: 0.75 },
        { id: 'sb-b', edgeIds: ['txb-mgr', 'mgr-rb'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.92, phaseOffset: 0.35 }
      ]
    }
  ]
};
