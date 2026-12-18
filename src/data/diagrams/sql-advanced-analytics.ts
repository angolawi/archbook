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
  center: { gx: 0.0, gy: 0.0 }, // (0, 0)
  leftTop: { gx: -4.5, gy: 0.5 }, // (-220, -92)
  leftBot: { gx: -0.5, gy: 4.5 }, // (-220, +92)
  rightTop: { gx: 0.5, gy: -4.5 }, // (+220, -92)
  rightBot: { gx: 4.5, gy: -0.5 }, // (+220, +92)

  leftMid: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  rightMid: { gx: 3.0, gy: -3.0 }, // (+264, 0)
  centerTop: { gx: -2.0, gy: -2.0 }, // (0, -92)
  centerBot: { gx: 2.0, gy: 2.0 }, // (0, +92)

  // Upper horizontal chain (y = -46) + lower card (y = +92)
  chainL: { gx: -3.8, gy: 1.8 }, // (-246, -46)
  chainM: { gx: -1.0, gy: -1.0 }, // (0, -46)
  chainR: { gx: 1.8, gy: -3.8 } // (+246, -46)
};

function computeAdvancedSqlSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mode = String(state.mode ?? 'anti-join');
  const variant = String(state.variant ?? 'trap');
  const includeNull = Boolean(state.includeNull ?? true);

  if (mode === 'anti-join') {
    const isNotIn = variant === 'trap';
    const isNotExists = variant === 'safe';
    const isTrap = isNotIn && includeNull;
    const operator = isNotIn
      ? 'NOT IN'
      : isNotExists
        ? 'NOT EXISTS'
        : 'LEFT JOIN IS NULL';
    const rowsOut = isTrap ? 0 : 2;
    const behavior = isNotIn
      ? includeNull
        ? 'all UNKNOWN'
        : 'no NULLs yet'
      : isNotExists
        ? 'NULL-safe semi'
        : 'NULL-safe anti';
    const status = isTrap
      ? '3VL trap!'
      : isNotIn
        ? 'fragile (no NULL)'
        : 'safe';

    const cardLines: Array<{ text: string; highlight?: boolean }> = isTrap
      ? [
          { text: '1 NOT IN (2, NULL):', highlight: true },
          { text: '1<>2 AND 1<>NULL -> UNKNOWN', highlight: true },
          { text: '3 NOT IN (2, NULL) -> UNKNOWN' },
          { text: 'Output: [] (0 rows!)' }
        ]
      : isNotIn
        ? [
            { text: '1 NOT IN (2) -> TRUE' },
            { text: '3 NOT IN (2) -> TRUE' },
            { text: 'Output: [u1, u3] (2 rows)' },
            { text: 'Add 1 NULL -> breaks to 0!', highlight: true }
          ]
        : isNotExists
          ? [
              { text: 'u1: b.uid=1 -> none -> TRUE' },
              { text: 'u3: b.uid=3 -> none -> TRUE' },
              { text: 'NULL=1 is UNK (no match row)' },
              { text: 'Output: [u1, u3] (2 rows)', highlight: true }
            ]
          : [
              { text: 'LEFT JOIN pads u1,u3 -> NULL' },
              { text: 'WHERE b.uid IS NULL keeps 2' },
              { text: 'b.uid=NULL never matches u.id' },
              { text: 'Output: [u1, u3] (2 rows)', highlight: true }
            ];

    const nodes: DiagramNodeSpec[] = [
      {
        id: 'left-src',
        kind: 'database',
        label: 'users\n(3 rows)',
        pos: POS.leftTop,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'u1, u2, u3', tone: 'ok' }
      },
      {
        id: 'right-src',
        kind: 'database',
        label: 'banned\nsubquery',
        pos: POS.leftBot,
        tone: includeNull ? 'amber' : 'teal',
        status: includeNull ? 'warning' : 'healthy',
        badge: {
          text: includeNull ? '2, NULL' : '2 only',
          tone: includeNull ? 'warn' : 'ok'
        }
      },
      {
        id: 'op-node',
        kind: 'server',
        label: operator.replace(' IS ', '\nIS '),
        pos: POS.center,
        tone: isTrap ? 'rose' : isNotIn ? 'amber' : 'green',
        status: isTrap ? 'overloaded' : isNotIn ? 'warning' : 'healthy',
        badge: {
          text: status,
          tone: isTrap ? 'danger' : isNotIn ? 'warn' : 'ok'
        }
      },
      {
        id: 'out-node',
        kind: 'client',
        label: 'Query\nOutput',
        pos: POS.rightTop,
        tone: isTrap ? 'rose' : 'green',
        status: isTrap ? 'down' : 'healthy',
        badge: {
          text: `${rowsOut} rows`,
          tone: isTrap ? 'danger' : 'ok'
        },
        bottomPill: isTrap ? 'empty!' : 'u1, u3'
      },
      {
        id: 'trace-card',
        kind: 'callout-card',
        label: 'Anti-Join Evaluation Trace',
        pos: POS.rightBot,
        cardLines
      }
    ];

    const edges: DiagramEdgeSpec[] = [
      { id: 'l-op', from: 'left-src', to: 'op-node', label: '3 users' },
      {
        id: 'r-op',
        from: 'right-src',
        to: 'op-node',
        style: includeNull ? 'dashed' : 'solid',
        label: includeNull ? 'contains NULL' : 'clean list'
      },
      {
        id: 'op-out',
        from: 'op-node',
        to: 'out-node',
        style: isTrap ? 'severed' : 'solid',
        label: isTrap ? '0 rows' : '2 rows'
      }
    ];

    const flows: PacketFlowSpec[] = [
      { id: 'fa-l', edgeIds: ['l-op'], kind: 'request', ratePerSec: 1.0 },
      { id: 'fa-r', edgeIds: ['r-op'], kind: includeNull ? 'heavy' : 'request', ratePerSec: 0.85, phaseOffset: 0.3 },
      {
        id: 'fa-o',
        edgeIds: ['op-out'],
        kind: isTrap ? 'fail' : 'response',
        ratePerSec: 0.9,
        phaseOffset: 0.6,
        failAtProgress: isTrap ? 0.7 : undefined
      }
    ];

    const metrics: MetricCardSpec[] = [
      { id: 'operator', label: 'OPERATOR', value: operator, tone: 'neutral' },
      {
        id: 'rows-out',
        label: 'ROWS OUT',
        value: `${rowsOut} rows`,
        tone: isTrap ? 'bad' : 'good'
      },
      { id: 'behavior', label: 'BEHAVIOR', value: behavior, tone: isTrap ? 'bad' : isNotIn ? 'warn' : 'good' },
      { id: 'status', label: 'STATUS', value: status, tone: isTrap ? 'bad' : isNotIn ? 'warn' : 'good' }
    ];

    return { nodes, edges, flows, metrics };
  }

  if (mode === 'ranking') {
    const isRank = variant === 'trap';
    const isDense = variant === 'safe';
    const operator = isRank ? 'RANK()' : isDense ? 'DENSE_RANK()' : 'ROW_NUMBER()';
    const scores = includeNull ? [100, 100, 80, 60] : [100, 90, 80, 60];
    const ranks = includeNull
      ? isRank
        ? [1, 1, 3, 4]
        : isDense
          ? [1, 1, 2, 3]
          : [1, 2, 3, 4]
      : [1, 2, 3, 4];
    const rankStr = ranks.join(', ');
    const behavior = includeNull
      ? isRank
        ? 'skips rank (gap)'
        : isDense
          ? 'no gaps'
          : 'breaks ties'
      : 'no ties (identical)';
    const hasGap = includeNull && isRank;

    const nodes: DiagramNodeSpec[] = [
      {
        id: 'left-src',
        kind: 'database',
        label: 'scores\n(4 rows)',
        pos: POS.chainL,
        tone: 'blue',
        status: 'healthy',
        badge: { text: includeNull ? 'has ties' : 'distinct', tone: includeNull ? 'warn' : 'ok' },
        bottomPill: scores.join(', ')
      },
      {
        id: 'op-node',
        kind: 'server',
        label: operator,
        pos: POS.chainM,
        tone: hasGap ? 'amber' : isDense ? 'green' : 'violet',
        status: hasGap ? 'warning' : 'healthy',
        badge: { text: 'OVER (ORDER DESC)', tone: 'neutral' },
        bottomPill: behavior
      },
      {
        id: 'out-node',
        kind: 'client',
        label: 'Ranked\nOutput',
        pos: POS.chainR,
        tone: hasGap ? 'amber' : 'green',
        status: 'healthy',
        badge: { text: '4 rows kept', tone: 'ok' },
        bottomPill: rankStr
      },
      {
        id: 'trace-card',
        kind: 'callout-card',
        label: 'Score -> Assigned Rank',
        pos: POS.centerBot,
        cardLines: [
          { text: `score ${scores[0]} -> #${ranks[0]}   score ${scores[1]} -> #${ranks[1]}` },
          { text: `score ${scores[2]} -> #${ranks[2]}   score ${scores[3]} -> #${ranks[3]}`, highlight: hasGap },
          {
            text: hasGap
              ? 'Rank #2 skipped after tie!'
              : includeNull && isDense
                ? 'No gap: #2 follows tied #1'
                : includeNull
                  ? 'Arbitrary order on tie!'
                  : 'All 3 functions match (no ties)',
            highlight: includeNull
          }
        ]
      }
    ];

    const edges: DiagramEdgeSpec[] = [
      { id: 'l-op', from: 'left-src', to: 'op-node', label: '4 rows' },
      { id: 'op-out', from: 'op-node', to: 'out-node', label: '4 rows' }
    ];

    const flows: PacketFlowSpec[] = [
      { id: 'fr-1', edgeIds: ['l-op', 'op-out'], kind: 'request', ratePerSec: 1.0 }
    ];

    const metrics: MetricCardSpec[] = [
      { id: 'operator', label: 'OPERATOR', value: operator, tone: 'neutral' },
      { id: 'rows-out', label: 'ROWS OUT', value: '4 rows', tone: 'good' },
      { id: 'behavior', label: 'BEHAVIOR', value: behavior, tone: hasGap ? 'warn' : 'good' },
      { id: 'status', label: 'RANKS', value: rankStr, tone: hasGap ? 'warn' : 'good' }
    ];

    return { nodes, edges, flows, metrics };
  }

  // mode === 'set-ops'
  const isUnionAll = variant === 'safe';
  const isUnion = variant === 'trap';
  const operator = isUnionAll ? 'UNION ALL' : isUnion ? 'UNION' : 'INTERSECT';
  const setALabel = includeNull ? '{A, B, B}' : '{A, B}';
  const setACount = includeNull ? 3 : 2;
  const rowsOut = isUnionAll ? (includeNull ? 5 : 4) : isUnion ? 3 : 1;
  const behavior = isUnionAll
    ? 'keeps dups · O(N)'
    : isUnion
      ? 'dedups + sort'
      : 'common + dedup';
  const status = isUnionAll
    ? 'fast (no sort)'
    : isUnion
      ? includeNull
        ? '2 dups dropped'
        : '1 dup dropped'
      : 'only B';

  const cardLines: Array<{ text: string; highlight?: boolean }> = isUnionAll
    ? [
        { text: `A=${setALabel}  B={B, C}` },
        { text: includeNull ? 'Out: {A, B, B, B, C}' : 'Out: {A, B, B, C}', highlight: true },
        { text: 'No sort/hash dedup overhead' }
      ]
    : isUnion
      ? [
          { text: `A=${setALabel}  B={B, C}` },
          { text: 'Out: {A, B, C} (distinct)', highlight: true },
          { text: 'Implicit DISTINCT costs sort/hash' }
        ]
      : [
          { text: `A=${setALabel}  B={B, C}` },
          { text: 'Out: {B} (in both sets)', highlight: true },
          { text: 'Deduplicates overlapping rows' }
        ];

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'left-src',
      kind: 'database',
      label: `Set A\n(${setACount} rows)`,
      pos: POS.leftTop,
      tone: 'blue',
      status: 'healthy',
      badge: { text: setALabel, tone: 'ok' }
    },
    {
      id: 'right-src',
      kind: 'database',
      label: 'Set B\n(2 rows)',
      pos: POS.leftBot,
      tone: 'teal',
      status: 'healthy',
      badge: { text: '{B, C}', tone: 'ok' }
    },
    {
      id: 'op-node',
      kind: 'server',
      label: operator.replace(' ', '\n'),
      pos: POS.center,
      tone: isUnionAll ? 'green' : isUnion ? 'amber' : 'violet',
      status: isUnion ? 'warning' : 'healthy',
      badge: { text: behavior, tone: isUnion ? 'warn' : 'ok' }
    },
    {
      id: 'out-node',
      kind: 'client',
      label: 'Combined\nResult',
      pos: POS.rightTop,
      tone: 'green',
      status: 'healthy',
      badge: { text: `${rowsOut} ${rowsOut === 1 ? 'row' : 'rows'}`, tone: 'ok' },
      bottomPill: status
    },
    {
      id: 'trace-card',
      kind: 'callout-card',
      label: 'Set Operator Output',
      pos: POS.rightBot,
      cardLines
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'l-op', from: 'left-src', to: 'op-node', label: `${setACount} rows` },
    { id: 'r-op', from: 'right-src', to: 'op-node', label: '2 rows' },
    { id: 'op-out', from: 'op-node', to: 'out-node', label: `${rowsOut} ${rowsOut === 1 ? 'row' : 'rows'}` }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'fs-l', edgeIds: ['l-op'], kind: 'request', ratePerSec: 1.0 },
    { id: 'fs-r', edgeIds: ['r-op'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.35 },
    { id: 'fs-o', edgeIds: ['op-out'], kind: isUnion ? 'heavy' : 'response', ratePerSec: 1.0, phaseOffset: 0.6 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'operator', label: 'OPERATOR', value: operator, tone: 'neutral' },
    { id: 'rows-out', label: 'ROWS OUT', value: `${rowsOut} ${rowsOut === 1 ? 'row' : 'rows'}`, tone: 'good' },
    { id: 'behavior', label: 'BEHAVIOR', value: behavior, tone: isUnion ? 'warn' : 'good' },
    { id: 'status', label: 'STATUS', value: status, tone: isUnion ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const SQL_ADVANCED_ANALYTICS_DIAGRAM: LessonDiagramSpec = {
  slug: 'sql-advanced-analytics',
  legend: ['request', 'heavy', 'response', 'event', 'fail', 'compensate'],
  sandbox: {
    hint: 'Anti-join: trap=NOT IN, safe=NOT EXISTS, alt=LEFT JOIN IS NULL · Ranking: trap=RANK, safe=DENSE_RANK, alt=ROW_NUMBER · Set ops: safe=UNION ALL, trap=UNION, alt=INTERSECT.',
    initialState: {
      mode: 'anti-join',
      variant: 'trap',
      includeNull: true
    },
    controls: [
      {
        id: 'mode',
        kind: 'select',
        label: 'Mode',
        options: [
          { value: 'anti-join', label: 'Anti-Join (NOT IN vs EXISTS)' },
          { value: 'ranking', label: 'Ranking (RANK vs DENSE vs ROW)' },
          { value: 'set-ops', label: 'Set Ops (UNION / INTERSECT)' }
        ],
        defaultValue: 'anti-join'
      },
      {
        id: 'variant',
        kind: 'select',
        label: 'Operator / Variant',
        options: [
          { value: 'trap', label: 'Trap (NOT IN / RANK / UNION)' },
          { value: 'safe', label: 'Safe (NOT EXISTS / DENSE / UNION ALL)' },
          { value: 'alt', label: 'Alt (LEFT JOIN / ROW_NUM / INTERSECT)' }
        ],
        defaultValue: 'trap'
      },
      {
        id: 'includeNull',
        kind: 'toggle',
        label: 'Include NULL / Ties / Dups',
        defaultValue: true
      }
    ],
    computeScene: computeAdvancedSqlSandbox
  },
  steps: [
    // STEP 1 — Subqueries
    {
      step: 1,
      shortLabel: 'Subqueries',
      badge: 'INSIGHT',
      title: 'Subqueries nest queries — watch out for correlated loops',
      summary: [
        'A subquery can return a scalar (1x1 value in SELECT/WHERE), a single row/column, or a derived table (in FROM, requiring an alias).',
        'A non-correlated subquery runs once independently. A correlated subquery references an outer column, conceptually executing once per outer row (unless the optimizer decorrelates it into a join).'
      ],
      callout: {
        kind: 'insight',
        label: 'Derived table alias rule',
        text: 'Every subquery in FROM (derived table / inline view) MUST have an alias in PostgreSQL and MySQL: FROM (SELECT ...) AS sub.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'scalar', label: 'SCALAR', value: '1 row x 1 col', tone: 'neutral' },
        { id: 'non-corr', label: 'NON-CORRELATED', value: 'Runs once', tone: 'good' },
        { id: 'corr', label: 'CORRELATED', value: 'Per outer row', tone: 'warn' },
        { id: 'derived', label: 'FROM SUBQUERY', value: 'Needs alias', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'outer',
          kind: 'server',
          label: 'Outer Query\n(N rows)',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'reads outer e', tone: 'ok' }
        },
        {
          id: 'non-corr',
          kind: 'cache',
          label: 'Non-Correlated\nSubquery',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: '1 execution', tone: 'ok' },
          bottomPill: 'e.salary > (SELECT AVG)'
        },
        {
          id: 'corr',
          kind: 'database',
          label: 'Correlated\nSubquery',
          pos: POS.leftBot,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'references e.dept', tone: 'warn' },
          bottomPill: 'conceptually N runs'
        },
        {
          id: 'sub-card',
          kind: 'callout-card',
          label: 'Subquery Shapes',
          pos: POS.rightBot,
          cardLines: [
            { text: 'Scalar: 1x1 (>1 row -> error!)', highlight: true },
            { text: 'Row: (a, b) = (SELECT x, y)' },
            { text: 'Derived: FROM (SELECT ...) s' },
            { text: 'LATERAL: FROM referencing left', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'o-nc', from: 'outer', to: 'non-corr', label: 'once' },
        { id: 'o-c', from: 'outer', to: 'corr', style: 'dashed', bidirectional: true, label: 'per row (e.dept)' }
      ],
      flows: [
        { id: 'a1-1', edgeIds: ['o-nc'], kind: 'response', ratePerSec: 0.7 },
        { id: 'a1-2', edgeIds: ['o-c'], kind: 'heavy', ratePerSec: 1.2, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — IN vs EXISTS & the fatal NOT IN + NULL trap
    {
      step: 2,
      shortLabel: 'NOT IN trap',
      badge: 'PROBLEM',
      title: 'A single NULL inside NOT IN makes the entire query return 0 rows',
      summary: [
        'x NOT IN (2, NULL) expands to x <> 2 AND x <> NULL. Because x <> NULL is UNKNOWN, the whole AND becomes UNKNOWN (or FALSE when x = 2), so WHERE rejects every single row!',
        'Use NOT EXISTS or LEFT JOIN ... WHERE right.id IS NULL instead. EXISTS only checks whether at least one matching row exists, returning strictly TRUE or FALSE — never UNKNOWN.'
      ],
      callout: {
        kind: 'warn',
        label: 'Classic public-exam killer',
        text: 'If banned contains even ONE NULL, SELECT id FROM users WHERE id NOT IN (SELECT uid FROM banned) returns 0 rows — even for users clearly not banned!'
      },
      changes: [
        { op: '-', text: 'NOT IN + NULL -> x <> NULL is UNKNOWN -> 0 rows returned' },
        { op: '+', text: 'NOT EXISTS / LEFT JOIN IS NULL -> strictly NULL-safe' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'not-in', label: 'NOT IN (2,NULL)', value: '0 rows', tone: 'bad' },
        { id: 'not-exists', label: 'NOT EXISTS', value: '2 rows', tone: 'good' },
        { id: 'anti-join', label: 'LEFT JOIN NULL', value: '2 rows', tone: 'good' },
        { id: 'exists-ret', label: 'EXISTS RETURNS', value: 'TRUE / FALSE', tone: 'good' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'database',
          label: 'users\n[1, 2, 3]',
          pos: POS.leftMid,
          tone: 'blue',
          status: 'healthy'
        },
        {
          id: 'not-in',
          kind: 'gateway',
          label: 'NOT IN\n(2, NULL)',
          pos: POS.centerTop,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '3VL trap!', tone: 'danger' },
          bottomPill: 'x<>2 AND UNKNOWN'
        },
        {
          id: 'not-exists',
          kind: 'gateway',
          label: 'NOT EXISTS\n(b.uid = u.id)',
          pos: POS.centerBot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'NULL-safe', tone: 'ok' },
          bottomPill: 'anti semi-join'
        },
        {
          id: 'bad-out',
          kind: 'client',
          label: 'Output\n0 rows',
          pos: POS.rightTop,
          tone: 'rose',
          status: 'down',
          badge: { text: 'all dropped', tone: 'danger' }
        },
        {
          id: 'good-out',
          kind: 'client',
          label: 'Output\n[1, 3]',
          pos: POS.rightBot,
          tone: 'green',
          status: 'healthy',
          badge: { text: '2 rows', tone: 'ok' }
        }
      ],
      edges: [
        { id: 'u-ni', from: 'users', to: 'not-in', style: 'dashed' },
        { id: 'u-ne', from: 'users', to: 'not-exists' },
        { id: 'ni-b', from: 'not-in', to: 'bad-out', style: 'severed', label: 'UNKNOWN' },
        { id: 'ne-g', from: 'not-exists', to: 'good-out', label: '2 rows' }
      ],
      flows: [
        { id: 'a2-bad', edgeIds: ['u-ni', 'ni-b'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.72 },
        { id: 'a2-good', edgeIds: ['u-ne', 'ne-g'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.4 }
      ]
    },

    // STEP 3 — ANY / SOME and ALL
    {
      step: 3,
      shortLabel: 'ANY & ALL',
      badge: 'TECHNIQUE',
      title: 'ANY/SOME means at least one; ALL means every single value',
      summary: [
        'ANY and SOME are exact SQL synonyms. On non-NULL subqueries, x > ANY (S) equals x > MIN(S), while x > ALL (S) equals x > MAX(S).',
        'Similarly, x = ANY (S) is identical to x IN (S), and x <> ALL (S) is identical to x NOT IN (S) — so <> ALL shares the exact same 0-row NULL trap! On an empty subquery, ALL is TRUE (vacuous) and ANY is FALSE.'
      ],
      callout: {
        kind: 'insight',
        label: 'Empty subquery edge case',
        text: 'If S is empty: x > ALL (empty) evaluates to TRUE (no counterexample exists), while x > ANY (empty) evaluates to FALSE!'
      },
      changes: [
        { op: '+', text: '= ANY <=> IN  |  <> ALL <=> NOT IN (same NULL trap)' },
        { op: '+', text: '> ANY <=> > MIN  |  > ALL <=> > MAX (when no NULLs)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'eq-any', label: '= ANY (S)', value: 'Same as IN', tone: 'good' },
        { id: 'neq-all', label: '<> ALL (S)', value: 'Same as NOT IN', tone: 'warn' },
        { id: 'all-empty', label: 'ALL (EMPTY)', value: 'TRUE', tone: 'neutral' },
        { id: 'any-empty', label: 'ANY (EMPTY)', value: 'FALSE', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'any-node',
          kind: 'server',
          label: 'ANY / SOME\n(OR chain)',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'at least 1', tone: 'ok' }
        },
        {
          id: 'all-node',
          kind: 'server',
          label: 'ALL\n(AND chain)',
          pos: POS.rightTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'every element', tone: 'warn' }
        },
        {
          id: 'any-card',
          kind: 'callout-card',
          label: 'ANY / SOME Equivalences',
          pos: POS.leftBot,
          cardLines: [
            { text: 'x = ANY(S)  <=>  x IN (S)', highlight: true },
            { text: 'x > ANY(S)  <=>  x > MIN(S)' },
            { text: 'x < ANY(S)  <=>  x < MAX(S)' },
            { text: 'Empty set -> FALSE' }
          ]
        },
        {
          id: 'all-card',
          kind: 'callout-card',
          label: 'ALL Equivalences',
          pos: POS.rightBot,
          cardLines: [
            { text: 'x <> ALL(S) <=>  x NOT IN (S)', highlight: true },
            { text: 'x > ALL(S)  <=>  x > MAX(S)' },
            { text: 'x < ALL(S)  <=>  x < MIN(S)' },
            { text: 'Empty set -> TRUE (vacuous)' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 4 — Set operators
    {
      step: 4,
      shortLabel: 'Set operators',
      badge: 'TRADE-OFF',
      title: 'UNION deduplicates with a sort/hash; UNION ALL just appends',
      summary: [
        'Set operators combine rows vertically: UNION (distinct union), UNION ALL (keeps duplicates, fastest), INTERSECT (rows in both), and EXCEPT (called MINUS in Oracle — rows in A not in B).',
        'Both SELECTs must return the exact same number of columns with compatible data types. Column names come from the FIRST SELECT, and a single final ORDER BY sorts the combined output.'
      ],
      callout: {
        kind: 'tip',
        label: 'NULL equality in set operators',
        text: 'Unlike WHERE (=), UNION, INTERSECT, and EXCEPT treat two NULLs as EQUAL (not distinct) — so duplicate NULL rows are collapsed by UNION!'
      },
      changes: [
        { op: '+', text: 'UNION ALL preserves duplicates with zero sort/hash cost' },
        { op: '~', text: 'UNION, INTERSECT, EXCEPT deduplicate and treat NULL = NULL' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'union-all', label: 'UNION ALL', value: 'Keeps dups', tone: 'good' },
        { id: 'union', label: 'UNION', value: 'Dedup + sort', tone: 'warn' },
        { id: 'intersect', label: 'INTERSECT', value: 'A and B', tone: 'neutral' },
        { id: 'except', label: 'EXCEPT / MINUS', value: 'A minus B', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'q1',
          kind: 'database',
          label: 'Query A\n{A, B}',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'names columns', tone: 'ok' }
        },
        {
          id: 'q2',
          kind: 'database',
          label: 'Query B\n{B, C}',
          pos: POS.leftBot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'same col count', tone: 'neutral' }
        },
        {
          id: 'set-op',
          kind: 'server',
          label: 'Set\nOperator',
          pos: POS.center,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'vertical combine', tone: 'ok' }
        },
        {
          id: 'set-card',
          kind: 'callout-card',
          label: 'A={A, B}  vs  B={B, C}',
          pos: POS.rightMid,
          cardLines: [
            { text: 'UNION ALL -> {A, B, B, C} (4)', highlight: true },
            { text: 'UNION     -> {A, B, C}    (3)' },
            { text: 'INTERSECT -> {B}          (1)' },
            { text: 'EXCEPT    -> {A}          (1)' }
          ]
        }
      ],
      edges: [
        { id: 'q1-s', from: 'q1', to: 'set-op', label: 'compatible' },
        { id: 'q2-s', from: 'q2', to: 'set-op', label: 'types' }
      ],
      flows: [
        { id: 'a4-1', edgeIds: ['q1-s'], kind: 'request', ratePerSec: 1.0 },
        { id: 'a4-2', edgeIds: ['q2-s'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.4 }
      ]
    },

    // STEP 5 — CTEs (WITH)
    {
      step: 5,
      shortLabel: 'CTEs (WITH)',
      badge: 'TECHNIQUE',
      title: 'CTEs replace nested subqueries with readable, reusable stages',
      summary: [
        'A Common Table Expression (WITH cte AS (...)) defines a named temporary result set scoped to a single statement — including SELECT, INSERT, UPDATE, and DELETE.',
        'Since PostgreSQL 12, non-recursive CTEs referenced once are inlined (NOT MATERIALIZED) by default so the planner pushes WHERE predicates inside. Use AS MATERIALIZED to force single evaluation (an optimization fence).'
      ],
      callout: {
        kind: 'tip',
        label: 'MATERIALIZED vs NOT MATERIALIZED',
        text: 'Default in PG 12+: inlined if referenced once (predicate pushdown); materialized if referenced 2+ times. Override explicitly with WITH c AS MATERIALIZED (...).'
      },
      changes: [
        { op: '+', text: 'WITH clause scopes named stages to a single query' },
        { op: '~', text: 'PG 12+: NOT MATERIALIZED inlines; MATERIALIZED caches once' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'scope', label: 'CTE SCOPE', value: '1 statement', tone: 'neutral' },
        { id: 'inline', label: 'REF 1X (PG12+)', value: 'Inlined', tone: 'good' },
        { id: 'mat', label: 'MATERIALIZED', value: 'Eval once', tone: 'warn' },
        { id: 'pushdown', label: 'WHERE PUSHDOWN', value: 'When inlined', tone: 'good' }
      ],
      nodes: [
        {
          id: 'cte1',
          kind: 'server',
          label: 'CTE 1\npaid_orders',
          pos: POS.chainL,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'WITH stage', tone: 'ok' }
        },
        {
          id: 'cte2',
          kind: 'cache',
          label: 'CTE 2\ntotals_by_user',
          pos: POS.chainM,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'reads CTE 1', tone: 'ok' }
        },
        {
          id: 'main-q',
          kind: 'client',
          label: 'Main SELECT\n/ UPDATE',
          pos: POS.chainR,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'clean output', tone: 'ok' }
        },
        {
          id: 'cte-card',
          kind: 'callout-card',
          label: 'CTE Planner Hints (PG 12+)',
          pos: POS.centerBot,
          cardLines: [
            { text: 'NOT MATERIALIZED: fold & push WHERE', highlight: true },
            { text: 'MATERIALIZED: compute temp once' },
            { text: 'Great for expensive/volatile calls' },
            { text: 'Drops automatically after query' }
          ]
        }
      ],
      edges: [
        { id: 'c1-c2', from: 'cte1', to: 'cte2', label: 'named set' },
        { id: 'c2-m', from: 'cte2', to: 'main-q', label: 'reusable' }
      ],
      flows: [
        { id: 'a5-1', edgeIds: ['c1-c2', 'c2-m'], kind: 'request', ratePerSec: 1.0 }
      ]
    },

    // STEP 6 — Recursive CTEs
    {
      step: 6,
      shortLabel: 'Recursive CTE',
      badge: 'TECHNIQUE',
      title: 'WITH RECURSIVE walks trees and graphs until zero new rows arrive',
      summary: [
        'A recursive CTE has two parts joined by UNION ALL (or UNION to deduplicate): an anchor (base) member that seeds the working table, and a recursive member that references the CTE itself.',
        'On cyclic graphs, UNION ALL loops forever unless you track a visited path array, cap depth (WHERE depth < 20), or use PostgreSQL 14+ CYCLE id SET is_cycle USING path.'
      ],
      callout: {
        kind: 'warn',
        label: 'Always guard against cycles',
        text: 'Use UNION ALL when the data is a DAG/tree (much faster), and add a depth limit or CYCLE clause whenever bad data could create A -> B -> A.'
      },
      changes: [
        { op: '+', text: 'Anchor member seeds root rows (e.g., manager_id IS NULL)' },
        { op: '+', text: 'Recursive member iterates until working table is empty' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'parts', label: 'STRUCTURE', value: 'Anchor + Rec', tone: 'neutral' },
        { id: 'joiner', label: 'COMBINE WITH', value: 'UNION ALL', tone: 'good' },
        { id: 'stop', label: 'STOP CONDITION', value: '0 new rows', tone: 'good' },
        { id: 'cycle', label: 'CYCLE GUARD', value: 'CYCLE / path', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'anchor',
          kind: 'database',
          label: 'Anchor\nMember',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'CEO (depth=0)', tone: 'ok' }
        },
        {
          id: 'work',
          kind: 'queue',
          label: 'Working\nTable',
          pos: POS.centerTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'frontier rows', tone: 'warn' }
        },
        {
          id: 'rec',
          kind: 'orchestrator',
          label: 'Recursive\nMember',
          pos: POS.rightTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'joins employees', tone: 'neutral' }
        },
        {
          id: 'rec-card',
          kind: 'callout-card',
          label: 'Org-Chart Traversal Pattern',
          pos: POS.centerBot,
          cardLines: [
            { text: '1. Seed: manager_id IS NULL' },
            { text: '2. UNION ALL (keep all paths)' },
            { text: '3. JOIN emp ON e.mgr = org.id', highlight: true },
            { text: '4. Stop when frontier is empty', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'an-w', from: 'anchor', to: 'work', label: 'seed' },
        { id: 'w-r', from: 'work', to: 'rec', label: 'next level' },
        { id: 'r-w', from: 'rec', to: 'work', style: 'dashed', label: 'new children' }
      ],
      flows: [
        { id: 'a6-1', edgeIds: ['an-w'], kind: 'request', ratePerSec: 0.6 },
        { id: 'a6-2', edgeIds: ['w-r', 'r-w'], kind: 'event', ratePerSec: 1.0, phaseOffset: 0.3 }
      ]
    },

    // STEP 7 — Window functions vs GROUP BY
    {
      step: 7,
      shortLabel: 'Window funcs',
      badge: 'INSIGHT',
      title: 'Window functions compute aggregates without collapsing rows',
      summary: [
        'GROUP BY collapses 6 employee rows into 2 department summary rows. A window function (OVER (PARTITION BY dept ORDER BY salary DESC)) keeps all 6 rows while attaching the department average or rank to each row.',
        'Window functions run AFTER WHERE, GROUP BY, and HAVING — right before DISTINCT, ORDER BY, and LIMIT. That is why you cannot filter a window function directly inside WHERE (wrap it in a CTE or use QUALIFY where supported).'
      ],
      callout: {
        kind: 'warn',
        label: 'Window function in WHERE fails',
        text: 'WHERE ROW_NUMBER() OVER (...) = 1 raises a syntax/planner error! Wrap it in a CTE: WITH r AS (SELECT ..., ROW_NUMBER() OVER (...) AS rn ...) SELECT * FROM r WHERE rn = 1.'
      },
      changes: [
        { op: '-', text: 'GROUP BY: collapses N rows into K group rows' },
        { op: '+', text: 'OVER (PARTITION BY ...): keeps all N rows + metrics' }
      ],
      completedObjectives: [2],
      metrics: [
        { id: 'groupby-out', label: 'GROUP BY OUT', value: '2 rows', tone: 'neutral' },
        { id: 'win-out', label: 'WINDOW OUT', value: '6 rows kept', tone: 'good' },
        { id: 'in-where', label: 'IN WHERE?', value: 'No (use CTE)', tone: 'bad' },
        { id: 'clause', label: 'KEY CLAUSE', value: 'OVER (...)', tone: 'good' }
      ],
      nodes: [
        {
          id: 'emp',
          kind: 'database',
          label: 'employees\n(6 rows)',
          pos: POS.leftMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '2 depts', tone: 'ok' }
        },
        {
          id: 'gb',
          kind: 'server',
          label: 'GROUP BY\ndept',
          pos: POS.rightTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'collapses -> 2', tone: 'warn' },
          bottomPill: 'detail rows lost'
        },
        {
          id: 'win',
          kind: 'server',
          label: 'AVG() OVER\n(PARTITION BY)',
          pos: POS.rightBot,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'keeps all 6', tone: 'ok' },
          bottomPill: 'detail + dept_avg'
        }
      ],
      edges: [
        { id: 'e-gb', from: 'emp', to: 'gb', style: 'dashed', label: '6 -> 2' },
        { id: 'e-win', from: 'emp', to: 'win', label: '6 -> 6' }
      ],
      flows: [
        { id: 'a7-1', edgeIds: ['e-gb'], kind: 'request', ratePerSec: 0.7 },
        { id: 'a7-2', edgeIds: ['e-win'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.4 }
      ]
    },

    // STEP 8 — Ranking functions with ties
    {
      step: 8,
      shortLabel: 'Ranking ties',
      badge: 'TECHNIQUE',
      title: 'ROW_NUMBER, RANK, and DENSE_RANK diverge only when rows tie',
      summary: [
        'For distinct scores, all three emit 1, 2, 3, 4. For tied scores [100, 100, 80, 60], ROW_NUMBER assigns 1, 2, 3, 4 (breaking ties arbitrarily without a tiebreaker), RANK assigns 1, 1, 3, 4 (skipping 2), and DENSE_RANK assigns 1, 1, 2, 3 (no gaps).',
        'NTILE(n) divides the ordered partition into n roughly equal buckets (ideal for quartiles/percentiles).'
      ],
      callout: {
        kind: 'tip',
        label: 'Top-N per group recipe',
        text: 'Use ROW_NUMBER() for exactly 1 winner per group (add a deterministic tiebreaker like id), or DENSE_RANK() when you want all tied top-N ranks without skipping numbers.'
      },
      changes: [
        { op: '+', text: 'ROW_NUMBER: 1, 2, 3, 4 (unique, needs tiebreaker)' },
        { op: '+', text: 'RANK: 1, 1, 3, 4 (gaps)  |  DENSE_RANK: 1, 1, 2, 3 (no gaps)' }
      ],
      completedObjectives: [2],
      metrics: [
        { id: 'rn', label: 'ROW_NUMBER', value: '1, 2, 3, 4', tone: 'neutral' },
        { id: 'rk', label: 'RANK', value: '1, 1, 3, 4', tone: 'warn' },
        { id: 'dr', label: 'DENSE_RANK', value: '1, 1, 2, 3', tone: 'good' },
        { id: 'ntile', label: 'NTILE(4)', value: '4 buckets', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'rn-n',
          kind: 'server',
          label: 'ROW_NUMBER()',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1, 2, 3, 4', tone: 'neutral' },
          bottomPill: 'breaks ties'
        },
        {
          id: 'rk-n',
          kind: 'server',
          label: 'RANK()',
          pos: POS.centerTop,
          tone: 'amber',
          status: 'warning',
          badge: { text: '1, 1, 3, 4', tone: 'warn' },
          bottomPill: 'skips #2 (gap)'
        },
        {
          id: 'dr-n',
          kind: 'server',
          label: 'DENSE_RANK()',
          pos: POS.rightTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: '1, 1, 2, 3', tone: 'ok' },
          bottomPill: 'no gaps'
        },
        {
          id: 'rk-card',
          kind: 'callout-card',
          label: 'Input: [100, 100, 80, 60] DESC',
          pos: POS.centerBot,
          cardLines: [
            { text: '100 -> RN=1  RANK=1  DENSE=1' },
            { text: '100 -> RN=2  RANK=1  DENSE=1', highlight: true },
            { text: ' 80 -> RN=3  RANK=3  DENSE=2', highlight: true },
            { text: ' 60 -> RN=4  RANK=4  DENSE=3' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 9 — Offset & Window Frames
    {
      step: 9,
      shortLabel: 'Frames & LAG',
      badge: 'PROBLEM',
      title: 'LAST_VALUE fails silently unless you extend the default window frame',
      summary: [
        'LAG(col, 1) peeks at the previous row and LEAD(col, 1) peeks ahead — perfect for day-over-day deltas without a self-join. FIRST_VALUE and LAST_VALUE read the frame edges.',
        'When ORDER BY is present, the default frame is RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW — NOT the end of the partition! That makes LAST_VALUE return the current row unless you specify ROWS/RANGE BETWEEN ... AND UNBOUNDED FOLLOWING.'
      ],
      callout: {
        kind: 'warn',
        label: 'ROWS vs RANGE with ties',
        text: 'ROWS counts physical rows (deterministic running total). RANGE groups equal ORDER BY peer values together — so SUM(x) OVER (ORDER BY day) sums tied days at once!'
      },
      changes: [
        { op: '+', text: 'LAG / LEAD replace self-joins for previous/next row access' },
        { op: '~', text: 'Default frame stops at CURRENT ROW -> breaks LAST_VALUE' }
      ],
      completedObjectives: [2],
      metrics: [
        { id: 'prev', label: 'PREV ROW', value: 'LAG(x, 1)', tone: 'good' },
        { id: 'next', label: 'NEXT ROW', value: 'LEAD(x, 1)', tone: 'good' },
        { id: 'def-frame', label: 'DEFAULT FRAME', value: 'RANGE..CURRENT', tone: 'warn' },
        { id: 'fix-last', label: 'LAST_VALUE FIX', value: 'UNBOUNDED FOL.', tone: 'good' }
      ],
      nodes: [
        {
          id: 'lag',
          kind: 'cache',
          label: 'LAG / LEAD',
          pos: POS.chainL,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'no self-join', tone: 'ok' }
        },
        {
          id: 'frame',
          kind: 'server',
          label: 'Window Frame\nROWS vs RANGE',
          pos: POS.chainM,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'stops @ current', tone: 'warn' }
        },
        {
          id: 'moving',
          kind: 'client',
          label: 'Running Total\n& Moving Avg',
          pos: POS.chainR,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'O(N) pass', tone: 'ok' }
        },
        {
          id: 'fr-card',
          kind: 'callout-card',
          label: 'Common Frame Clauses',
          pos: POS.centerBot,
          cardLines: [
            { text: 'Running: ROWS UNBOUNDED PRECEDING' },
            { text: '7d avg: ROWS BETWEEN 6 PRECEDING', highlight: true },
            { text: '        AND CURRENT ROW' },
            { text: 'Full: ... AND UNBOUNDED FOLLOWING', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'l-f', from: 'lag', to: 'frame' },
        { id: 'f-m', from: 'frame', to: 'moving' }
      ],
      flows: [
        { id: 'a9-1', edgeIds: ['l-f', 'f-m'], kind: 'request', ratePerSec: 1.0 }
      ]
    },

    // STEP 10 — MERGE, Views, Triggers, Functions vs Procedures
    {
      step: 10,
      shortLabel: 'MERGE & Objects',
      badge: 'RECAP',
      title: 'MERGE, views, triggers, and routines package logic inside the DB',
      summary: [
        'MERGE (SQL standard, PG 15+) performs conditional INSERT/UPDATE/DELETE (UPSERT) in one statement using WHEN MATCHED / WHEN NOT MATCHED. A normal VIEW stores only the query (always fresh); a MATERIALIZED VIEW stores physical rows and needs REFRESH (add CONCURRENTLY + unique index to avoid blocking reads).',
        'Triggers run automatically BEFORE or AFTER DML (FOR EACH ROW vs FOR EACH STATEMENT). Functions return a value and can be called in SELECT (cannot COMMIT/ROLLBACK); Procedures are invoked with CALL and CAN control transactions.'
      ],
      callout: {
        kind: 'insight',
        label: 'FUNCTION vs PROCEDURE in PostgreSQL',
        text: 'Functions return a value, run inside SELECT, and cannot call COMMIT/ROLLBACK. Procedures use CALL proc(), have no return value (use OUT params), and support COMMIT/ROLLBACK.'
      },
      changes: [
        { op: '+', text: 'MERGE: atomic conditional INSERT / UPDATE / DELETE' },
        { op: '+', text: 'VIEW (virtual) vs MATERIALIZED VIEW (cached, needs REFRESH)' },
        { op: '+', text: 'TRIGGER (BEFORE/AFTER) | FUNCTION (SELECT) vs PROCEDURE (CALL)' }
      ],
      completedObjectives: [2],
      metrics: [
        { id: 'merge', label: 'MERGE (UPSERT)', value: 'PG 15+ / ANSI', tone: 'good' },
        { id: 'mat-view', label: 'MAT. VIEW', value: 'Needs REFRESH', tone: 'warn' },
        { id: 'func', label: 'FUNCTION', value: 'Returns value', tone: 'neutral' },
        { id: 'proc', label: 'PROCEDURE', value: 'CALL · TX ctrl', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'merge-n',
          kind: 'orchestrator',
          label: 'MERGE\n(UPSERT)',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'MATCHED / NOT', tone: 'ok' }
        },
        {
          id: 'view-n',
          kind: 'cache',
          label: 'VIEW vs\nMAT. VIEW',
          pos: POS.rightTop,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'virtual vs disk', tone: 'neutral' }
        },
        {
          id: 'trig-card',
          kind: 'callout-card',
          label: 'Triggers & Routines',
          pos: POS.leftBot,
          cardLines: [
            { text: 'BEFORE trigger: can modify NEW' },
            { text: 'AFTER trigger: audit / side effect' },
            { text: 'FUNCTION: in SELECT, no COMMIT', highlight: true },
            { text: 'PROCEDURE: CALL, allows COMMIT', highlight: true }
          ]
        },
        {
          id: 'view-card',
          kind: 'callout-card',
          label: 'MERGE & Materialized Views',
          pos: POS.rightBot,
          cardLines: [
            { text: 'WHEN MATCHED -> UPDATE / DELETE' },
            { text: 'WHEN NOT MATCHED -> INSERT', highlight: true },
            { text: 'REFRESH MATERIALIZED VIEW' },
            { text: '  CONCURRENTLY (needs UNIQUE idx)', highlight: true }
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
      title: 'Experiment: NOT IN traps, ranking ties, and set operators',
      summary: [
        'Pick one of three modes — Anti-Join, Ranking, or Set Ops — and toggle NULLs, tied scores, or duplicate rows to inspect exact outputs.',
        'Start in Anti-Join with NOT IN and NULL enabled to see all rows vanish to 0, then flip to NOT EXISTS or LEFT JOIN IS NULL to recover the 2 valid rows.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try these experiments',
        text: '1) Anti-Join: Trap (NOT IN) + NULL -> 0 rows! Switch to Safe (NOT EXISTS) -> 2 rows · 2) Ranking + Ties: compare RANK (1,1,3,4) vs DENSE_RANK (1,1,2,3) · 3) Set Ops + Dups: UNION ALL (5) vs UNION (3).'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      metrics: [
        { id: 'operator', label: 'OPERATOR', value: 'NOT IN', tone: 'neutral' },
        { id: 'rows-out', label: 'ROWS OUT', value: '0 rows', tone: 'bad' },
        { id: 'behavior', label: 'BEHAVIOR', value: 'all UNKNOWN', tone: 'bad' },
        { id: 'status', label: 'STATUS', value: '3VL trap!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'left-src',
          kind: 'database',
          label: 'users\n(3 rows)',
          pos: POS.leftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'u1, u2, u3', tone: 'ok' }
        },
        {
          id: 'right-src',
          kind: 'database',
          label: 'banned\nsubquery',
          pos: POS.leftBot,
          tone: 'amber',
          status: 'warning',
          badge: { text: '2, NULL', tone: 'warn' }
        },
        {
          id: 'op-node',
          kind: 'server',
          label: 'NOT IN',
          pos: POS.center,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '3VL trap!', tone: 'danger' }
        },
        {
          id: 'out-node',
          kind: 'client',
          label: 'Query\nOutput',
          pos: POS.rightTop,
          tone: 'rose',
          status: 'down',
          badge: { text: '0 rows', tone: 'danger' },
          bottomPill: 'empty!'
        },
        {
          id: 'trace-card',
          kind: 'callout-card',
          label: 'Anti-Join Evaluation Trace',
          pos: POS.rightBot,
          cardLines: [
            { text: '1 NOT IN (2, NULL):', highlight: true },
            { text: '1<>2 AND 1<>NULL -> UNKNOWN', highlight: true },
            { text: '3 NOT IN (2, NULL) -> UNKNOWN' },
            { text: 'Output: [] (0 rows!)' }
          ]
        }
      ],
      edges: [
        { id: 'l-op', from: 'left-src', to: 'op-node', label: '3 users' },
        { id: 'r-op', from: 'right-src', to: 'op-node', style: 'dashed', label: 'contains NULL' },
        { id: 'op-out', from: 'op-node', to: 'out-node', style: 'severed', label: '0 rows' }
      ],
      flows: [
        { id: 'fa-l', edgeIds: ['l-op'], kind: 'request', ratePerSec: 1.0 },
        { id: 'fa-r', edgeIds: ['r-op'], kind: 'heavy', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 'fa-o', edgeIds: ['op-out'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.6, failAtProgress: 0.7 }
      ]
    }
  ]
};
