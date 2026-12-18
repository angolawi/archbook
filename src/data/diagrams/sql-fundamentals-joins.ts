import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Origin-centered isometric coordinates verified for SVG viewBox="-415 -220 830 440"
// x = (gx - gy) * 44, y = (gx + gy) * 23
const POS = {
  // Primary 2x2 + center grid
  center: { gx: 0.0, gy: 0.0 }, // (0, 0)
  leftTop: { gx: -4.5, gy: 0.5 }, // (-220, -92)
  leftBot: { gx: -0.5, gy: 4.5 }, // (-220, +92)
  rightTop: { gx: 0.5, gy: -4.5 }, // (+220, -92)
  rightBot: { gx: 4.5, gy: -0.5 }, // (+220, +92)

  // Centerline & vertical spine
  leftMid: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  rightMid: { gx: 3.0, gy: -3.0 }, // (+264, 0)
  centerTop: { gx: -2.0, gy: -2.0 }, // (0, -92)
  centerBot: { gx: 2.0, gy: 2.0 }, // (0, +92)
  centerLeft: { gx: -1.5, gy: 1.5 }, // (-132, 0)
  centerRight: { gx: 1.5, gy: -1.5 }, // (+132, 0)

  // Upper horizontal chain (y = -46) + lower card (y = +92)
  chainL: { gx: -3.8, gy: 1.8 }, // (-246, -46)
  chainM: { gx: -1.0, gy: -1.0 }, // (0, -46)
  chainR: { gx: 1.8, gy: -3.8 }, // (+246, -46)

  // 2x2 tighter / offset slots
  midLeftTop: { gx: -3.5, gy: -0.5 }, // (-132, -92)
  midRightTop: { gx: -0.5, gy: -3.5 }, // (+132, -92)
  midLeftBot: { gx: 0.5, gy: 3.5 }, // (-132, +92)
  midRightBot: { gx: 3.5, gy: 0.5 }, // (+132, +92)

  // Triangle layout
  triTop: { gx: -2.2, gy: -2.2 }, // (0, -101)
  triLeft: { gx: -1.5, gy: 3.5 }, // (-220, +46)
  triRight: { gx: 3.5, gy: -1.5 } // (+220, +46)
};

interface SampleOrder {
  id: string;
  cid: string | null;
}

interface SampleCustomer {
  id: string;
  active: boolean;
}

const ALL_ORDERS: SampleOrder[] = [
  { id: 'o1', cid: 'c1' },
  { id: 'o2', cid: 'c1' },
  { id: 'o3', cid: 'c2' },
  { id: 'o4', cid: null }
];

const ALL_CUSTOMERS: SampleCustomer[] = [
  { id: 'c1', active: true },
  { id: 'c2', active: false },
  { id: 'c3', active: true }
];

function computeJoinRows(
  joinType: string,
  nullPresent: boolean,
  filterPlacement: string
): {
  pairs: Array<[string, string]>;
  effectiveLabel: string;
  isTrap: boolean;
  isCrossNoOn: boolean;
} {
  const orders = nullPresent ? ALL_ORDERS : ALL_ORDERS.slice(0, 3);
  const customers = ALL_CUSTOMERS;
  const onFilter = filterPlacement === 'on';
  const whereFilter = filterPlacement === 'where';

  const matchesOn = (o: SampleOrder, c: SampleCustomer): boolean =>
    o.cid !== null && o.cid === c.id && (!onFilter || c.active);

  const raw: Array<[SampleOrder | null, SampleCustomer | null]> = [];

  if (joinType === 'cross') {
    for (const o of orders) {
      for (const c of customers) {
        raw.push([o, c]);
      }
    }
  } else if (joinType === 'inner') {
    for (const o of orders) {
      for (const c of customers) {
        if (matchesOn(o, c)) raw.push([o, c]);
      }
    }
  } else if (joinType === 'left') {
    for (const o of orders) {
      const hits = customers.filter((c) => matchesOn(o, c));
      if (hits.length > 0) {
        for (const c of hits) raw.push([o, c]);
      } else {
        raw.push([o, null]);
      }
    }
  } else if (joinType === 'right') {
    for (const c of customers) {
      const hits = orders.filter((o) => matchesOn(o, c));
      if (hits.length > 0) {
        for (const o of hits) raw.push([o, c]);
      } else {
        raw.push([null, c]);
      }
    }
  } else {
    // full outer
    const matchedCustomers = new Set<string>();
    for (const o of orders) {
      const hits = customers.filter((c) => matchesOn(o, c));
      if (hits.length > 0) {
        for (const c of hits) {
          matchedCustomers.add(c.id);
          raw.push([o, c]);
        }
      } else {
        raw.push([o, null]);
      }
    }
    for (const c of customers) {
      if (!matchedCustomers.has(c.id)) {
        raw.push([null, c]);
      }
    }
  }

  const finalRows = whereFilter
    ? raw.filter(([, c]) => c !== null && c.active === true)
    : raw;

  const pairs: Array<[string, string]> = finalRows.map(([o, c]) => [
    o ? o.id : 'NULL',
    c ? c.id : 'NULL'
  ]);

  let effectiveLabel = 'INNER JOIN';
  let isTrap = false;
  const isCrossNoOn = joinType === 'cross' && onFilter;

  if (joinType === 'inner') {
    effectiveLabel = whereFilter ? 'INNER (same)' : 'INNER JOIN';
  } else if (joinType === 'left') {
    if (whereFilter) {
      effectiveLabel = 'INNER (trap!)';
      isTrap = true;
    } else if (onFilter) {
      effectiveLabel = 'LEFT (NULL right)';
    } else {
      effectiveLabel = 'LEFT JOIN';
    }
  } else if (joinType === 'right') {
    if (whereFilter) {
      effectiveLabel = 'RIGHT (c filtered)';
    } else if (onFilter) {
      effectiveLabel = 'RIGHT (NULL left)';
    } else {
      effectiveLabel = 'RIGHT JOIN';
    }
  } else if (joinType === 'full') {
    if (whereFilter) {
      effectiveLabel = 'RIGHT (trap!)';
      isTrap = true;
    } else if (onFilter) {
      effectiveLabel = 'FULL (unmatched)';
    } else {
      effectiveLabel = 'FULL OUTER';
    }
  } else {
    if (onFilter) {
      effectiveLabel = 'CROSS (no ON)';
    } else if (whereFilter) {
      effectiveLabel = 'CROSS + WHERE';
    } else {
      effectiveLabel = 'CROSS (L x R)';
    }
  }

  return { pairs, effectiveLabel, isTrap, isCrossNoOn };
}

function computeSqlJoinSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const joinType = String(state.joinType ?? 'left');
  const nullPresent = Boolean(state.nullPresent ?? true);
  const filterPlacement = String(state.filterPlacement ?? 'none');

  const leftCount = nullPresent ? 4 : 3;
  const rightCount = 3;
  const { pairs, effectiveLabel, isTrap, isCrossNoOn } = computeJoinRows(
    joinType,
    nullPresent,
    filterPlacement
  );
  const outCount = pairs.length;
  const joinTitle = joinType.toUpperCase() + (joinType === 'full' ? ' OUTER' : '') + ' JOIN';

  const previewLines: Array<{ text: string; highlight?: boolean }> = [];
  const compact = pairs.map(([l, r]) => `(${l},${r})`);
  if (compact.length <= 6) {
    previewLines.push({
      text: compact.slice(0, 3).join(' '),
      highlight: isTrap
    });
    if (compact.length > 3) {
      previewLines.push({ text: compact.slice(3, 6).join(' ') });
    }
  } else {
    previewLines.push({ text: compact.slice(0, 3).join(' ') + ' ...' });
    previewLines.push({
      text: `Cartesian product: ${leftCount} x ${filterPlacement === 'where' ? 2 : rightCount}`,
      highlight: true
    });
  }

  if (isTrap && joinType === 'left') {
    previewLines.push({ text: 'WHERE drops NULL right rows!', highlight: true });
  } else if (isTrap && joinType === 'full') {
    previewLines.push({ text: 'WHERE drops unmatched left!', highlight: true });
  } else if (isCrossNoOn) {
    previewLines.push({ text: 'CROSS has no ON clause', highlight: true });
  } else if (filterPlacement === 'on' && joinType === 'left') {
    previewLines.push({ text: 'ON preserves o3/o4 as NULL' });
  } else if (filterPlacement === 'on' && joinType === 'right') {
    previewLines.push({ text: 'ON keeps c2 with NULL left' });
  } else if (filterPlacement === 'on' && joinType === 'full') {
    previewLines.push({ text: 'o3 & c2 fail ON -> separate' });
  } else if (nullPresent) {
    previewLines.push({ text: 'o4.cid is NULL (never = c.id)' });
  } else {
    previewLines.push({ text: 'All orders have non-NULL FK' });
  }

  if (previewLines.length < 3) {
    previewLines.push({ text: `Input: ${leftCount} orders x 3 customers` });
  }

  const filterBadge =
    filterPlacement === 'none'
      ? 'no filter'
      : filterPlacement === 'on'
        ? isCrossNoOn
          ? 'ON ignored'
          : 'filter in ON'
        : 'filter in WHERE';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'orders',
      kind: 'database',
      label: 'orders\n(left table)',
      pos: POS.leftTop,
      tone: 'blue',
      status: 'healthy',
      badge: { text: `${leftCount} rows`, tone: 'ok' },
      bottomPill: nullPresent ? 'o1,o2->c1 o3->c2 o4->NULL' : 'o1,o2->c1 o3->c2'
    },
    {
      id: 'customers',
      kind: 'database',
      label: 'customers\n(right table)',
      pos: POS.leftBot,
      tone: 'teal',
      status: 'healthy',
      badge: { text: '3 rows', tone: 'ok' },
      bottomPill: 'c1*, c2(off), c3*'
    },
    {
      id: 'join-op',
      kind: 'server',
      label: joinTitle.replace(' ', '\n'),
      pos: POS.center,
      tone: isTrap ? 'rose' : isCrossNoOn ? 'amber' : 'violet',
      status: isTrap ? 'warning' : isCrossNoOn ? 'warning' : 'healthy',
      badge: {
        text: filterBadge,
        tone: isTrap ? 'danger' : isCrossNoOn ? 'warn' : 'ok'
      },
      bottomPill: 'o.cid = c.id'
    },
    {
      id: 'result',
      kind: 'client',
      label: 'Result Set\nOutput',
      pos: POS.rightTop,
      tone: isTrap ? 'rose' : 'green',
      status: isTrap ? 'warning' : 'healthy',
      badge: {
        text: `${outCount} ${outCount === 1 ? 'row' : 'rows'}`,
        tone: isTrap ? 'danger' : 'ok'
      },
      bottomPill: effectiveLabel
    },
    {
      id: 'out-card',
      kind: 'callout-card',
      label: 'Matched Output Pairs',
      pos: POS.rightBot,
      cardLines: previewLines.slice(0, 4)
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'o-join', from: 'orders', to: 'join-op', label: `${leftCount} left` },
    { id: 'c-join', from: 'customers', to: 'join-op', label: '3 right' },
    {
      id: 'join-res',
      from: 'join-op',
      to: 'result',
      style: isTrap ? 'dashed' : 'solid',
      label: isTrap ? 'outer broken' : 'emit rows'
    }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-o', edgeIds: ['o-join'], kind: 'request', ratePerSec: 1.0 },
    {
      id: 'f-c',
      edgeIds: ['c-join'],
      kind: 'request',
      ratePerSec: 0.9,
      phaseOffset: 0.3
    },
    {
      id: 'f-res',
      edgeIds: ['join-res'],
      kind: isTrap ? 'fail' : joinType === 'cross' ? 'heavy' : 'response',
      ratePerSec: joinType === 'cross' ? 1.5 : 1.0,
      phaseOffset: 0.55
    }
  ];

  const metrics: MetricCardSpec[] = [
    {
      id: 'rows-out',
      label: 'ROWS OUT',
      value: `${outCount} ${outCount === 1 ? 'row' : 'rows'}`,
      tone: isTrap ? 'bad' : outCount >= 9 ? 'warn' : 'good'
    },
    {
      id: 'left-rows',
      label: 'LEFT (ORDERS)',
      value: `${leftCount} rows`,
      tone: 'neutral'
    },
    {
      id: 'right-rows',
      label: 'RIGHT (CUSTOMERS)',
      value: `${rightCount} rows`,
      tone: 'neutral'
    },
    {
      id: 'effective-join',
      label: 'EFFECTIVE JOIN',
      value: effectiveLabel,
      tone: isTrap ? 'bad' : isCrossNoOn ? 'warn' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const SQL_FUNDAMENTALS_JOINS_DIAGRAM: LessonDiagramSpec = {
  slug: 'sql-fundamentals-joins',
  legend: ['request', 'heavy', 'response', 'event', 'fail', 'compensate'],
  sandbox: {
    hint: 'Switch JOIN types, toggle the NULL foreign key order (o4), and move the right-table filter between ON and WHERE.',
    initialState: {
      joinType: 'left',
      nullPresent: true,
      filterPlacement: 'none'
    },
    controls: [
      {
        id: 'joinType',
        kind: 'select',
        label: 'JOIN Type',
        options: [
          { value: 'inner', label: 'INNER JOIN' },
          { value: 'left', label: 'LEFT JOIN' },
          { value: 'right', label: 'RIGHT JOIN' },
          { value: 'full', label: 'FULL OUTER JOIN' },
          { value: 'cross', label: 'CROSS JOIN' }
        ],
        defaultValue: 'left'
      },
      {
        id: 'nullPresent',
        kind: 'toggle',
        label: 'Include NULL FK order',
        defaultValue: true
      },
      {
        id: 'filterPlacement',
        kind: 'select',
        label: 'Right-table filter (c.active)',
        options: [
          { value: 'none', label: 'None' },
          { value: 'on', label: 'ON ... AND c.active' },
          { value: 'where', label: 'WHERE c.active = true' }
        ],
        defaultValue: 'none'
      }
    ],
    computeScene: computeSqlJoinSandbox
  },
  steps: [
    // STEP 1 — SQL sublanguages
    {
      step: 1,
      shortLabel: 'Sublanguages',
      badge: 'INSIGHT',
      title: 'SQL divides commands into five distinct sublanguages',
      summary: [
        'Every SQL statement belongs to a specific scope: schema definition (DDL), row manipulation (DML), querying (DQL), permissions (DCL), or transactions (TCL).',
        'Classifying commands precisely matters for exams and operations — for instance, TRUNCATE is DDL (not DML), while SELECT is classified as DQL in many curricula.'
      ],
      callout: {
        kind: 'insight',
        label: 'Exam classic',
        text: 'TRUNCATE is DDL (SQL:2008). Most textbooks group SELECT under DQL, though some ANSI references list it as DML.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'groups', label: 'SUBLANGUAGES', value: '5 groups', tone: 'neutral' },
        { id: 'ddl-scope', label: 'DDL SCOPE', value: 'Schema', tone: 'good' },
        { id: 'dml-scope', label: 'DML SCOPE', value: 'Rows', tone: 'good' },
        { id: 'truncate', label: 'TRUNCATE', value: 'DDL', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'engine',
          kind: 'database',
          label: 'SQL\nEngine',
          pos: POS.center,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'parser & catalog', tone: 'ok' }
        },
        {
          id: 'ddl',
          kind: 'server',
          label: 'DDL\nDefinition',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'schema objects', tone: 'neutral' },
          bottomPill: 'CREATE ALTER DROP TRUNCATE'
        },
        {
          id: 'dml',
          kind: 'server',
          label: 'DML / DQL\nData',
          pos: POS.leftBot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'rows & queries', tone: 'ok' },
          bottomPill: 'INSERT UPDATE DELETE SELECT'
        },
        {
          id: 'dcl',
          kind: 'gateway',
          label: 'DCL\nControl',
          pos: POS.rightTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'privileges', tone: 'warn' },
          bottomPill: 'GRANT REVOKE'
        },
        {
          id: 'tcl',
          kind: 'orchestrator',
          label: 'TCL\nTransactions',
          pos: POS.rightBot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'ACID units', tone: 'ok' },
          bottomPill: 'COMMIT ROLLBACK SAVEPOINT'
        }
      ],
      edges: [
        { id: 'ddl-e', from: 'ddl', to: 'engine', label: 'structure' },
        { id: 'dml-e', from: 'dml', to: 'engine', label: 'tuples' },
        { id: 'dcl-e', from: 'dcl', to: 'engine', label: 'access' },
        { id: 'tcl-e', from: 'tcl', to: 'engine', label: 'boundaries' }
      ],
      flows: [
        { id: 's1-1', edgeIds: ['ddl-e'], kind: 'request', ratePerSec: 0.7 },
        { id: 's1-2', edgeIds: ['dml-e'], kind: 'request', ratePerSec: 1.0, phaseOffset: 0.25 },
        { id: 's1-3', edgeIds: ['dcl-e'], kind: 'event', ratePerSec: 0.6, phaseOffset: 0.5 },
        { id: 's1-4', edgeIds: ['tcl-e'], kind: 'response', ratePerSec: 0.7, phaseOffset: 0.75 }
      ]
    },

    // STEP 2 — Logical execution order
    {
      step: 2,
      shortLabel: 'Exec order',
      badge: 'TECHNIQUE',
      title: 'SQL executes FROM first — long before SELECT aliases exist',
      summary: [
        'You write SELECT at the top of a query, but the engine evaluates FROM and JOIN first, then WHERE, GROUP BY, HAVING, and only then SELECT.',
        'Because SELECT runs in step 5, referencing a column alias inside WHERE raises an undefined-column error; ORDER BY can see aliases because it runs after SELECT.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why WHERE fails on aliases',
        text: 'SELECT price * 1.1 AS gross FROM items WHERE gross > 100 fails! Repeat the expression in WHERE or wrap it in a subquery/CTE.'
      },
      changes: [
        { op: '+', text: 'Logical pipeline: FROM/JOIN -> WHERE -> GROUP BY -> HAVING' },
        { op: '~', text: 'SELECT runs 5th, followed by DISTINCT, ORDER BY, LIMIT' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'first', label: '1ST EVALUATED', value: 'FROM / JOIN', tone: 'good' },
        { id: 'select-pos', label: 'SELECT STEP', value: '5th of 8', tone: 'warn' },
        { id: 'where-alias', label: 'ALIAS IN WHERE', value: 'Error', tone: 'bad' },
        { id: 'order-alias', label: 'ALIAS IN ORDER BY', value: 'Allowed', tone: 'good' }
      ],
      nodes: [
        {
          id: 'from-join',
          kind: 'database',
          label: '1. FROM\n& JOIN',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'base rowset', tone: 'ok' }
        },
        {
          id: 'where',
          kind: 'gateway',
          label: '2. WHERE',
          pos: POS.centerTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'filter rows', tone: 'warn' }
        },
        {
          id: 'group-having',
          kind: 'server',
          label: '3-4. GROUP BY\n& HAVING',
          pos: POS.rightTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'bucket & filter', tone: 'neutral' }
        },
        {
          id: 'select-dist',
          kind: 'server',
          label: '5-6. SELECT\n& DISTINCT',
          pos: POS.rightBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'aliases created', tone: 'ok' }
        },
        {
          id: 'order-by',
          kind: 'orchestrator',
          label: '7. ORDER BY',
          pos: POS.centerBot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'sees aliases', tone: 'ok' }
        },
        {
          id: 'limit',
          kind: 'client',
          label: '8. LIMIT /\nOFFSET',
          pos: POS.leftBot,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'final slice', tone: 'neutral' }
        }
      ],
      edges: [
        { id: 'e1', from: 'from-join', to: 'where' },
        { id: 'e2', from: 'where', to: 'group-having' },
        { id: 'e3', from: 'group-having', to: 'select-dist' },
        { id: 'e4', from: 'select-dist', to: 'order-by' },
        { id: 'e5', from: 'order-by', to: 'limit' }
      ],
      flows: [
        { id: 's2-pipe', edgeIds: ['e1', 'e2', 'e3', 'e4', 'e5'], kind: 'request', ratePerSec: 0.7 },
        {
          id: 's2-pipe2',
          edgeIds: ['e1', 'e2', 'e3', 'e4', 'e5'],
          kind: 'response',
          ratePerSec: 0.7,
          phaseOffset: 0.5
        }
      ]
    },

    // STEP 3 — DELETE vs TRUNCATE vs DROP
    {
      step: 3,
      shortLabel: 'DEL/TRUNC/DROP',
      badge: 'TRADE-OFF',
      title: 'DELETE, TRUNCATE, and DROP remove data at three different layers',
      summary: [
        'DELETE is DML: it removes selected rows with WHERE, fires row-level triggers, logs every row to the WAL, and leaves IDENTITY sequences untouched.',
        'TRUNCATE is DDL: it empties all pages at once with minimal logging, skips ON DELETE FOR EACH ROW triggers, and optionally resets IDENTITY. DROP destroys the entire table definition, indexes, and constraints.'
      ],
      callout: {
        kind: 'tip',
        label: 'PostgreSQL vs Oracle/MySQL rollback',
        text: 'In PostgreSQL, TRUNCATE and DROP are transactional and CAN be rolled back inside BEGIN...ROLLBACK. In Oracle and MySQL DDL triggers an implicit COMMIT.'
      },
      changes: [
        { op: '+', text: 'DELETE: DML, supports WHERE, row triggers, row locks' },
        { op: '+', text: 'TRUNCATE: DDL, full table wipe, ACCESS EXCLUSIVE lock' },
        { op: '-', text: 'DROP: DDL, deletes rows plus schema, indexes, and grants' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'delete', label: 'DELETE', value: 'DML · WHERE', tone: 'good' },
        { id: 'truncate', label: 'TRUNCATE', value: 'DDL · all rows', tone: 'warn' },
        { id: 'drop', label: 'DROP', value: 'DDL · schema', tone: 'bad' },
        { id: 'pg-rollback', label: 'PG ROLLBACK', value: 'All 3 in TX', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'del-node',
          kind: 'server',
          label: 'DELETE\n(DML)',
          pos: POS.leftTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'row-by-row', tone: 'ok' },
          bottomPill: 'WHERE · row locks'
        },
        {
          id: 'trunc-node',
          kind: 'server',
          label: 'TRUNCATE\n(DDL)',
          pos: POS.centerTop,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'page wipe', tone: 'warn' },
          bottomPill: 'RESTART IDENTITY'
        },
        {
          id: 'drop-node',
          kind: 'database',
          label: 'DROP TABLE\n(DDL)',
          pos: POS.rightTop,
          tone: 'rose',
          status: 'down',
          badge: { text: 'table gone', tone: 'danger' },
          bottomPill: 'CASCADE / RESTRICT'
        },
        {
          id: 'cmp-card',
          kind: 'callout-card',
          label: 'DELETE vs TRUNCATE vs DROP',
          pos: POS.centerBot,
          cardLines: [
            { text: 'DELETE: WHERE yes | row triggers' },
            { text: 'TRUNCATE: no WHERE | stmt trigger', highlight: true },
            { text: 'TRUNCATE: keeps table schema' },
            { text: 'DROP: removes schema & indexes', highlight: true }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 4 — NULL & 3-Valued Logic (3VL)
    {
      step: 4,
      shortLabel: 'NULL & 3VL',
      badge: 'PROBLEM',
      title: 'NULL means unknown — turning booleans into 3-valued logic',
      summary: [
        'In SQL, NULL is neither zero nor an empty string; it represents a missing or unknown value. Any comparison like col = NULL or col <> NULL evaluates to UNKNOWN, never TRUE.',
        'WHERE and HAVING keep ONLY rows where the predicate is TRUE, discarding both FALSE and UNKNOWN. Use IS [NOT] NULL, IS DISTINCT FROM, COALESCE, and NULLIF instead.'
      ],
      callout: {
        kind: 'warn',
        label: 'Classic 3VL surprise',
        text: 'WHERE status <> \'PAID\' silently hides rows where status IS NULL! Use IS DISTINCT FROM \'PAID\' (or status <> \'PAID\' OR status IS NULL).'
      },
      changes: [
        { op: '-', text: 'col = NULL and col <> NULL both yield UNKNOWN' },
        { op: '+', text: 'IS NULL, IS DISTINCT FROM, COALESCE, and NULLIF' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'eq-null', label: 'NULL = NULL', value: 'UNKNOWN', tone: 'bad' },
        { id: 'not-unk', label: 'NOT UNKNOWN', value: 'UNKNOWN', tone: 'warn' },
        { id: 'where-rule', label: 'WHERE KEEPS', value: 'TRUE only', tone: 'neutral' },
        { id: 'safe-op', label: 'SAFE CHECK', value: 'IS NULL', tone: 'good' }
      ],
      nodes: [
        {
          id: 'input',
          kind: 'database',
          label: 'Row Value\n(NULL)',
          pos: POS.chainL,
          tone: 'stone',
          status: 'warning',
          badge: { text: 'unknown value', tone: 'warn' },
          bottomPill: 'not 0 · not ""'
        },
        {
          id: 'eval',
          kind: 'gateway',
          label: '3VL\nEvaluator',
          pos: POS.chainM,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'T / F / UNK', tone: 'warn' },
          bottomPill: 'NULL = NULL -> UNK'
        },
        {
          id: 'filter',
          kind: 'client',
          label: 'WHERE\nGate',
          pos: POS.chainR,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'drops UNK', tone: 'danger' },
          bottomPill: 'keeps TRUE only'
        },
        {
          id: 'vl-card',
          kind: 'callout-card',
          label: 'NULL-Safe Toolkit & Truth Table',
          pos: POS.centerBot,
          cardLines: [
            { text: 'TRUE OR UNKNOWN  -> TRUE' },
            { text: 'FALSE AND UNKNOWN -> FALSE' },
            { text: 'TRUE AND UNKNOWN -> UNKNOWN', highlight: true },
            { text: 'COALESCE(a, b) | NULLIF(x, 0)', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'in-ev', from: 'input', to: 'eval', label: 'col = NULL' },
        { id: 'ev-flt', from: 'eval', to: 'filter', style: 'dashed', label: 'UNKNOWN' }
      ],
      flows: [
        { id: 's4-1', edgeIds: ['in-ev'], kind: 'request', ratePerSec: 1.0 },
        { id: 's4-2', edgeIds: ['ev-flt'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.45, failAtProgress: 0.78 }
      ]
    },

    // STEP 5 — INNER JOIN & CROSS JOIN
    {
      step: 5,
      shortLabel: 'INNER & CROSS',
      badge: 'TECHNIQUE',
      title: 'INNER JOIN keeps matches only; CROSS JOIN multiplies every pair',
      summary: [
        'INNER JOIN emits a row only when the ON predicate evaluates to TRUE — unmatched rows and NULL join keys are dropped from both sides.',
        'CROSS JOIN produces the full Cartesian product (|A| x |B| rows) with no ON clause; forgetting a join predicate in legacy comma-joins creates one by accident and can explode memory.'
      ],
      callout: {
        kind: 'insight',
        label: 'Exact cardinality check',
        text: 'With 4 orders (o1,o2->c1, o3->c2, o4->NULL) and 3 customers (c1,c2,c3): INNER yields 3 rows, while CROSS yields 4 x 3 = 12 rows.'
      },
      changes: [
        { op: '+', text: 'INNER JOIN: intersection on ON (3 matched rows)' },
        { op: '+', text: 'CROSS JOIN: Cartesian product |A| x |B| (12 rows)' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'orders', label: 'ORDERS |A|', value: '4 rows', tone: 'neutral' },
        { id: 'customers', label: 'CUSTOMERS |B|', value: '3 rows', tone: 'neutral' },
        { id: 'inner-out', label: 'INNER OUT', value: '3 rows', tone: 'good' },
        { id: 'cross-out', label: 'CROSS OUT', value: '12 rows', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'tbl-a',
          kind: 'database',
          label: 'orders\n(4 rows)',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'o4.cid = NULL', tone: 'neutral' }
        },
        {
          id: 'tbl-b',
          kind: 'database',
          label: 'customers\n(3 rows)',
          pos: POS.leftBot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'c3 no orders', tone: 'neutral' }
        },
        {
          id: 'inner',
          kind: 'server',
          label: 'INNER\nJOIN',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: '3 rows out', tone: 'ok' },
          bottomPill: '(o1,c1) (o2,c1) (o3,c2)'
        },
        {
          id: 'cross',
          kind: 'server',
          label: 'CROSS\nJOIN',
          pos: POS.rightBot,
          tone: 'amber',
          status: 'warning',
          badge: { text: '12 rows (4x3)', tone: 'warn' },
          bottomPill: 'no ON clause'
        }
      ],
      edges: [
        { id: 'a-in', from: 'tbl-a', to: 'inner', label: 'ON match' },
        { id: 'b-in', from: 'tbl-b', to: 'inner' },
        { id: 'a-cr', from: 'tbl-a', to: 'cross', style: 'dashed' },
        { id: 'b-cr', from: 'tbl-b', to: 'cross', style: 'dashed', label: 'all pairs' }
      ],
      flows: [
        { id: 's5-1', edgeIds: ['a-in'], kind: 'request', ratePerSec: 0.9 },
        { id: 's5-2', edgeIds: ['b-in'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.35 },
        { id: 's5-3', edgeIds: ['a-cr'], kind: 'heavy', ratePerSec: 1.3, phaseOffset: 0.2 },
        { id: 's5-4', edgeIds: ['b-cr'], kind: 'heavy', ratePerSec: 1.3, phaseOffset: 0.65 }
      ]
    },

    // STEP 6 — LEFT, RIGHT, FULL OUTER + ON vs WHERE trap
    {
      step: 6,
      shortLabel: 'OUTER & ON/WHERE',
      badge: 'PROBLEM',
      title: 'Filtering the right table in WHERE silently breaks a LEFT JOIN',
      summary: [
        'LEFT JOIN preserves every left row and pads unmatched right columns with NULL; RIGHT preserves the right side, and FULL OUTER preserves both.',
        'If you put AND c.active = true in WHERE instead of ON, WHERE runs after the join and discards every NULL-padded row — silently turning your LEFT JOIN into an INNER JOIN.'
      ],
      callout: {
        kind: 'warn',
        label: 'The #1 JOIN exam trap',
        text: 'LEFT JOIN customers c ON o.cid = c.id AND c.active = true returns 4 rows. Moving c.active = true to WHERE drops o3 and o4 and returns only 2 rows!'
      },
      changes: [
        { op: '+', text: 'Filter in ON: evaluated during match, preserves left rows' },
        { op: '-', text: 'Filter in WHERE: drops NULL-padded rows -> INNER JOIN' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'left-none', label: 'LEFT (NO FILTER)', value: '4 rows', tone: 'neutral' },
        { id: 'left-on', label: 'FILTER IN ON', value: '4 rows', tone: 'good' },
        { id: 'left-where', label: 'FILTER IN WHERE', value: '2 rows', tone: 'bad' },
        { id: 'full-none', label: 'FULL OUTER', value: '5 rows', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'left-join',
          kind: 'database',
          label: 'LEFT JOIN\n4 rows',
          pos: POS.leftMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'o4 -> NULL', tone: 'ok' }
        },
        {
          id: 'on-path',
          kind: 'server',
          label: 'Filter in ON\nc.active = true',
          pos: POS.centerTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'keeps o3, o4', tone: 'ok' }
        },
        {
          id: 'where-path',
          kind: 'gateway',
          label: 'Filter in WHERE\nc.active = true',
          pos: POS.centerBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'NULL -> dropped', tone: 'danger' }
        },
        {
          id: 'ok-out',
          kind: 'client',
          label: 'True LEFT\n4 rows',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'o3,o4 NULLed', tone: 'ok' }
        },
        {
          id: 'trap-out',
          kind: 'client',
          label: 'Broken INNER\n2 rows',
          pos: POS.rightBot,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'only o1, o2', tone: 'danger' }
        }
      ],
      edges: [
        { id: 'lj-on', from: 'left-join', to: 'on-path', label: 'during match' },
        { id: 'lj-wh', from: 'left-join', to: 'where-path', style: 'dashed', label: 'after join' },
        { id: 'on-ok', from: 'on-path', to: 'ok-out', label: '4 rows' },
        { id: 'wh-tr', from: 'where-path', to: 'trap-out', style: 'severed', label: '2 rows' }
      ],
      flows: [
        { id: 's6-good', edgeIds: ['lj-on', 'on-ok'], kind: 'response', ratePerSec: 1.0 },
        { id: 's6-bad', edgeIds: ['lj-wh', 'wh-tr'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.4, failAtProgress: 0.72 }
      ]
    },

    // STEP 7 — SELF JOIN, NATURAL JOIN & USING
    {
      step: 7,
      shortLabel: 'SELF & NATURAL',
      badge: 'TRADE-OFF',
      title: 'SELF JOIN models hierarchies; avoid NATURAL JOIN in production',
      summary: [
        'A SELF JOIN joins a table to itself using two distinct aliases (e.g., employees e LEFT JOIN employees m ON e.manager_id = m.id) to pair rows like employee and manager.',
        'USING (dept_id) cleanly joins on a shared column name and merges it once. NATURAL JOIN implicitly joins on ALL identically named columns — so adding an updated_at column silently changes query results.'
      ],
      callout: {
        kind: 'warn',
        label: 'Silent breakage of NATURAL JOIN',
        text: 'If someone adds created_at to both orders and customers, SELECT * FROM orders NATURAL JOIN customers suddenly requires identical timestamps and returns 0 rows!'
      },
      changes: [
        { op: '+', text: 'SELF JOIN: same table with mandatory distinct aliases' },
        { op: '+', text: 'USING (col): explicit shared key, single output column' },
        { op: '-', text: 'NATURAL JOIN: implicit match on all same-named columns' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'self-alias', label: 'SELF JOIN', value: '2 aliases', tone: 'good' },
        { id: 'using-col', label: 'USING (id)', value: '1 output col', tone: 'good' },
        { id: 'natural-risk', label: 'NATURAL JOIN', value: 'Schema trap', tone: 'bad' },
        { id: 'best-prod', label: 'PRODUCTION', value: 'Explicit ON', tone: 'good' }
      ],
      nodes: [
        {
          id: 'emp-e',
          kind: 'database',
          label: 'employees e\n(subordinate)',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'e.manager_id'
        },
        {
          id: 'emp-m',
          kind: 'database',
          label: 'employees m\n(manager)',
          pos: POS.rightTop,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'm.id'
        },
        {
          id: 'self-card',
          kind: 'callout-card',
          label: 'SELF JOIN & USING',
          pos: POS.leftBot,
          cardLines: [
            { text: 'FROM emp e LEFT JOIN emp m' },
            { text: '  ON e.manager_id = m.id', highlight: true },
            { text: 'JOIN dept USING (dept_id)' },
            { text: '-> explicit & schema-safe' }
          ]
        },
        {
          id: 'nat-card',
          kind: 'callout-card',
          label: 'NATURAL JOIN Hazard',
          pos: POS.rightBot,
          cardLines: [
            { text: 'Joins ALL same-named cols', highlight: true },
            { text: 'No ON or USING allowed' },
            { text: 'New updated_at col -> 0 rows!', highlight: true },
            { text: 'Avoid in production queries' }
          ]
        }
      ],
      edges: [
        { id: 'e-m', from: 'emp-e', to: 'emp-m', label: 'e.manager_id = m.id' }
      ],
      flows: [
        { id: 's7-1', edgeIds: ['e-m'], kind: 'request', ratePerSec: 0.9 }
      ]
    },

    // STEP 8 — Aggregate functions & NULL
    {
      step: 8,
      shortLabel: 'Aggregates',
      badge: 'TECHNIQUE',
      title: 'Aggregates ignore NULLs — except COUNT(*)',
      summary: [
        'Given bonus values (100, 100, NULL, 200), COUNT(*) counts all 4 rows, COUNT(bonus) counts only 3 non-NULL rows, and COUNT(DISTINCT bonus) counts 2 unique non-NULL values.',
        'SUM, AVG, MIN, and MAX all skip NULLs too — so AVG(bonus) is (100+100+200)/3 = 133.33, NOT 400/4 = 100. Wrap with COALESCE(bonus, 0) if NULL should count as zero.'
      ],
      callout: {
        kind: 'insight',
        label: 'Empty input rule',
        text: 'On a 0-row (or all-NULL) set, COUNT(*) and COUNT(col) return 0, while SUM, AVG, MIN, and MAX return NULL!'
      },
      changes: [
        { op: '+', text: 'COUNT(*) includes NULL rows (4); COUNT(col) skips them (3)' },
        { op: '~', text: 'AVG divides by non-NULL count (3), not total rows (4)' }
      ],
      completedObjectives: [2],
      metrics: [
        { id: 'cnt-star', label: 'COUNT(*)', value: '4', tone: 'neutral' },
        { id: 'cnt-col', label: 'COUNT(bonus)', value: '3', tone: 'warn' },
        { id: 'cnt-dist', label: 'COUNT(DISTINCT)', value: '2', tone: 'good' },
        { id: 'avg-val', label: 'AVG(bonus)', value: '133.33', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'src',
          kind: 'database',
          label: 'bonus column\n(4 rows)',
          pos: POS.chainL,
          tone: 'blue',
          status: 'healthy',
          bottomPill: '100, 100, NULL, 200'
        },
        {
          id: 'agg',
          kind: 'server',
          label: 'Aggregate\nEngine',
          pos: POS.chainM,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'skips NULLs', tone: 'warn' }
        },
        {
          id: 'out',
          kind: 'client',
          label: 'Single\nSummary Row',
          pos: POS.chainR,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'SUM = 400', tone: 'ok' }
        },
        {
          id: 'agg-card',
          kind: 'callout-card',
          label: 'bonus = [100, 100, NULL, 200]',
          pos: POS.centerBot,
          cardLines: [
            { text: 'COUNT(*) = 4  | COUNT(b) = 3' },
            { text: 'COUNT(DISTINCT b) = 2' },
            { text: 'AVG(b) = 400 / 3 = 133.33', highlight: true },
            { text: 'AVG(COALESCE(b,0)) = 400/4 = 100', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'src-agg', from: 'src', to: 'agg', label: '4 values' },
        { id: 'agg-out', from: 'agg', to: 'out', label: '1 row' }
      ],
      flows: [
        { id: 's8-1', edgeIds: ['src-agg', 'agg-out'], kind: 'request', ratePerSec: 1.0 }
      ]
    },

    // STEP 9 — GROUP BY, HAVING, ROLLUP, CUBE, GROUPING SETS
    {
      step: 9,
      shortLabel: 'GROUP & ROLLUP',
      badge: 'TECHNIQUE',
      title: 'WHERE filters rows; HAVING filters groups; ROLLUP adds subtotals',
      summary: [
        'WHERE removes individual rows before grouping and cannot contain aggregate functions. HAVING runs after GROUP BY and filters whole buckets (e.g., HAVING SUM(total) > 1000).',
        'Every non-aggregated column in SELECT must appear in GROUP BY (standard SQL). Extensions like GROUPING SETS, ROLLUP (hierarchical subtotals), and CUBE (all 2^n combinations) emit subtotals in one pass.'
      ],
      callout: {
        kind: 'tip',
        label: 'How many grouping sets?',
        text: 'For n columns: ROLLUP(a,b) emits n+1 = 3 sets: (a,b), (a), (). CUBE(a,b) emits 2^n = 4 sets: (a,b), (a), (b), ().'
      },
      changes: [
        { op: '+', text: 'WHERE (pre-group) vs HAVING (post-group with aggregates)' },
        { op: '+', text: 'ROLLUP (n+1), CUBE (2^n), and GROUPING SETS (custom)' }
      ],
      completedObjectives: [2],
      metrics: [
        { id: 'where-agg', label: 'WHERE + SUM()', value: 'Forbidden', tone: 'bad' },
        { id: 'having-agg', label: 'HAVING + SUM()', value: 'Allowed', tone: 'good' },
        { id: 'rollup-n', label: 'ROLLUP(a,b)', value: '3 sets (n+1)', tone: 'neutral' },
        { id: 'cube-n', label: 'CUBE(a,b)', value: '4 sets (2^n)', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'where',
          kind: 'gateway',
          label: 'WHERE\nstatus = PAID',
          pos: POS.chainL,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'pre-group', tone: 'warn' }
        },
        {
          id: 'groupby',
          kind: 'server',
          label: 'GROUP BY\ndept, year',
          pos: POS.chainM,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'builds buckets', tone: 'ok' }
        },
        {
          id: 'having',
          kind: 'gateway',
          label: 'HAVING\nSUM(val) > 1k',
          pos: POS.chainR,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'post-group', tone: 'ok' }
        },
        {
          id: 'olap-card',
          kind: 'callout-card',
          label: 'OLAP Grouping Extensions (a, b)',
          pos: POS.centerBot,
          cardLines: [
            { text: 'ROLLUP(a,b): (a,b), (a), ()', highlight: true },
            { text: 'CUBE(a,b): (a,b),(a),(b),()', highlight: true },
            { text: 'GROUPING SETS: pick exact sets' },
            { text: 'GROUPING(col)=1 -> subtotal NULL' }
          ]
        }
      ],
      edges: [
        { id: 'w-g', from: 'where', to: 'groupby', label: 'kept rows' },
        { id: 'g-h', from: 'groupby', to: 'having', label: 'groups' }
      ],
      flows: [
        { id: 's9-1', edgeIds: ['w-g'], kind: 'request', ratePerSec: 1.0 },
        { id: 's9-2', edgeIds: ['g-h'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    },

    // STEP 10 — DCL & TCL
    {
      step: 10,
      shortLabel: 'DCL & TCL',
      badge: 'RECAP',
      title: 'DCL governs who can act; TCL governs when changes become final',
      summary: [
        'GRANT gives privileges (SELECT, INSERT, UPDATE) and WITH GRANT OPTION lets the recipient delegate them further. REVOKE removes them — RESTRICT (default) fails if dependents exist, while CASCADE revokes downstream grants too.',
        'TCL brackets atomic work with BEGIN, COMMIT (durable), and ROLLBACK (undo all). SAVEPOINT creates an intermediate marker so ROLLBACK TO sp1 undoes only part of the transaction without aborting it.'
      ],
      callout: {
        kind: 'insight',
        label: 'SAVEPOINT trap',
        text: 'ROLLBACK TO SAVEPOINT sp1 keeps the transaction open and keeps sp1 itself alive (you can roll back to it again), while discarding any savepoints created after sp1.'
      },
      changes: [
        { op: '+', text: 'DCL: GRANT ... WITH GRANT OPTION, REVOKE CASCADE/RESTRICT' },
        { op: '+', text: 'TCL: BEGIN, SAVEPOINT, ROLLBACK TO, COMMIT / ROLLBACK' }
      ],
      completedObjectives: [2],
      metrics: [
        { id: 'delegate', label: 'DELEGATE PRIV', value: 'GRANT OPTION', tone: 'neutral' },
        { id: 'revoke-def', label: 'REVOKE DEFAULT', value: 'RESTRICT', tone: 'warn' },
        { id: 'partial-undo', label: 'PARTIAL UNDO', value: 'ROLLBACK TO', tone: 'good' },
        { id: 'durability', label: 'MAKE DURABLE', value: 'COMMIT', tone: 'good' }
      ],
      nodes: [
        {
          id: 'dcl-node',
          kind: 'gateway',
          label: 'DCL\nPermissions',
          pos: POS.leftTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'GRANT / REVOKE', tone: 'warn' }
        },
        {
          id: 'tcl-node',
          kind: 'orchestrator',
          label: 'TCL\nTransactions',
          pos: POS.rightTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'ACID control', tone: 'ok' }
        },
        {
          id: 'dcl-card',
          kind: 'callout-card',
          label: 'Privilege Delegation (DCL)',
          pos: POS.leftBot,
          cardLines: [
            { text: 'GRANT SELECT ON t TO ana' },
            { text: '  WITH GRANT OPTION;', highlight: true },
            { text: 'REVOKE ... RESTRICT (fails)' },
            { text: 'REVOKE ... CASCADE (chain)', highlight: true }
          ]
        },
        {
          id: 'tcl-card',
          kind: 'callout-card',
          label: 'Transaction Control (TCL)',
          pos: POS.rightBot,
          cardLines: [
            { text: 'BEGIN; INSERT ...;' },
            { text: 'SAVEPOINT sp1; UPDATE ...;', highlight: true },
            { text: 'ROLLBACK TO sp1; (partial)', highlight: true },
            { text: 'COMMIT; (or ROLLBACK;)' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 11 — PLAYGROUND
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: JOIN types, NULL keys, and ON vs WHERE traps',
      summary: [
        'Test every JOIN type against 4 orders (including o4 with a NULL customer_id) and 3 customers (c1 active, c2 inactive, c3 active with no orders).',
        'Move the c.active = true filter from ON to WHERE on LEFT and FULL OUTER JOIN to watch NULL-padded rows vanish and break the outer join.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try these experiments',
        text: '1) LEFT + NULL ON + WHERE -> drops from 4 to 2 rows (INNER trap!) · 2) FULL + ON -> 6 rows (o3 and c2 split!) · 3) FULL + WHERE -> collapses into RIGHT (3 rows).'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      metrics: [
        { id: 'rows-out', label: 'ROWS OUT', value: '4 rows', tone: 'good' },
        { id: 'left-rows', label: 'LEFT (ORDERS)', value: '4 rows', tone: 'neutral' },
        { id: 'right-rows', label: 'RIGHT (CUSTOMERS)', value: '3 rows', tone: 'neutral' },
        { id: 'effective-join', label: 'EFFECTIVE JOIN', value: 'LEFT JOIN', tone: 'good' }
      ],
      nodes: [
        {
          id: 'orders',
          kind: 'database',
          label: 'orders\n(left table)',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '4 rows', tone: 'ok' },
          bottomPill: 'o1,o2->c1 o3->c2 o4->NULL'
        },
        {
          id: 'customers',
          kind: 'database',
          label: 'customers\n(right table)',
          pos: POS.leftBot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '3 rows', tone: 'ok' },
          bottomPill: 'c1*, c2(off), c3*'
        },
        {
          id: 'join-op',
          kind: 'server',
          label: 'LEFT\nJOIN',
          pos: POS.center,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'no filter', tone: 'ok' },
          bottomPill: 'o.cid = c.id'
        },
        {
          id: 'result',
          kind: 'client',
          label: 'Result Set\nOutput',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: '4 rows', tone: 'ok' },
          bottomPill: 'LEFT JOIN'
        },
        {
          id: 'out-card',
          kind: 'callout-card',
          label: 'Matched Output Pairs',
          pos: POS.rightBot,
          cardLines: [
            { text: '(o1,c1) (o2,c1) (o3,c2)' },
            { text: '(o4,NULL)' },
            { text: 'o4.cid is NULL (never = c.id)' }
          ]
        }
      ],
      edges: [
        { id: 'o-join', from: 'orders', to: 'join-op', label: '4 left' },
        { id: 'c-join', from: 'customers', to: 'join-op', label: '3 right' },
        { id: 'join-res', from: 'join-op', to: 'result', label: 'emit rows' }
      ],
      flows: [
        { id: 'f-o', edgeIds: ['o-join'], kind: 'request', ratePerSec: 1.0 },
        { id: 'f-c', edgeIds: ['c-join'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.3 },
        { id: 'f-res', edgeIds: ['join-res'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.55 }
      ]
    }
  ]
};
