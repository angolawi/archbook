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
// Every simultaneous pair of nodes stays >= 135px apart inside x in [-290, +290], y in [-135, +135].
const POS = {
  // Primary 3-column & 2-row anchors
  left: { gx: -3.0, gy: 3.0 }, // (-264, 0)
  leftMid: { gx: -2.25, gy: 2.25 }, // (-198, 0)
  center: { gx: 0.0, gy: 0.0 }, // (0, 0)
  centerHigh: { gx: -1.0, gy: -1.0 }, // (0, -46)
  rightMid: { gx: 2.25, gy: -2.25 }, // (+198, 0)
  right: { gx: 3.0, gy: -3.0 }, // (+264, 0)

  // Corners (well inside bounds)
  topLeft: { gx: -4.75, gy: 0.25 }, // (-220, -103.5)
  topCenter: { gx: -2.25, gy: -2.25 }, // (0, -103.5)
  topRight: { gx: 0.25, gy: -4.75 }, // (+220, -103.5)
  botLeft: { gx: -0.25, gy: 4.75 }, // (-220, +103.5)
  botCenter: { gx: 2.25, gy: 2.25 }, // (0, +103.5)
  botRight: { gx: 4.75, gy: -0.25 }, // (+220, +103.5)

  // Slightly wider top/bottom rows for 3-across layouts
  wideTopLeft: { gx: -5.25, gy: 0.25 }, // (-242, -115)
  wideTopCenter: { gx: -2.5, gy: -2.5 }, // (0, -115)
  wideTopRight: { gx: 0.25, gy: -5.25 }, // (+242, -115)
  wideBotLeft: { gx: -0.25, gy: 5.25 }, // (-242, +115)
  wideBotCenter: { gx: 2.5, gy: 2.5 }, // (0, +115)
  wideBotRight: { gx: 5.25, gy: -0.25 }, // (+242, +115)

  // Asymmetric / shifted rows for dense diagrams
  midLeftHigh: { gx: -4.0, gy: 1.5 }, // (-242, -57.5)
  midLeftLow: { gx: -1.5, gy: 4.0 }, // (-242, +57.5)
  midRightHigh: { gx: 1.5, gy: -4.0 }, // (+242, -57.5)
  midRightLow: { gx: 4.0, gy: -1.5 }, // (+242, +57.5)
  farTopRight: { gx: -0.5, gy: -5.0 }, // (+198, -126.5)
  farBotRight: { gx: 5.0, gy: 0.5 }, // (+198, +126.5)
  farTopLeft: { gx: -5.0, gy: -0.5 }, // (-198, -126.5)
  farBotLeft: { gx: 0.5, gy: 5.0 }, // (-198, +126.5)

  // Vertical fan-out & staggered anchors (all pairs >= 140px)
  stackTop: { gx: -0.75, gy: -4.75 }, // (+176, -126.5)
  stackMid: { gx: 3.0, gy: -3.0 }, // (+264, 0)
  stackBot: { gx: 4.75, gy: 0.75 }, // (+176, +126.5)
  staggerTop: { gx: -3.25, gy: -2.25 }, // (-44, -126.5)
  staggerMid: { gx: 0.5, gy: -0.5 }, // (+44, 0)
  staggerBot: { gx: 2.25, gy: 3.25 }, // (-44, +126.5)
  eerSuper: { gx: -4.5, gy: -0.5 }, // (-176, -115)
  eerHub: { gx: -0.5, gy: 0.5 }, // (-44, 0)
  eerSubL: { gx: 0.0, gy: 5.0 }, // (-220, +115)
  eerSubR: { gx: 4.0, gy: 1.0 }, // (+132, +115)
  rightLow: { gx: 4.25, gy: -1.25 } // (+242, +69)
};

function computeErSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const cardinality = String(state.cardinality ?? 'N:M');
  const inheritance = String(state.inheritance ?? 'class-table');
  const onDelete = String(state.onDelete ?? 'restrict');

  // Inheritance contribution
  const inhTables = inheritance === 'single-table' ? 1 : inheritance === 'class-table' ? 3 : 2;
  const inhJoins = inheritance === 'class-table' ? 1 : 0;
  const inhLabel =
    inheritance === 'single-table'
      ? 'TPH (1 table)'
      : inheritance === 'class-table'
        ? 'TPT (3 tables)'
        : 'TPC (2 tables)';

  // Cardinality contribution
  const relTables = cardinality === 'N:M' ? 3 : 2;
  const relJoins = cardinality === 'N:M' ? 2 : 1;

  const totalTables = relTables + inhTables;
  const totalJoins = relJoins + inhJoins;

  const nullRiskText =
    inheritance === 'single-table'
      ? onDelete === 'set-null'
        ? 'High (TPH + NULL)'
        : 'High (sparse cols)'
      : onDelete === 'set-null'
        ? 'Medium (nullable FK)'
        : 'Low (NOT NULL FK)';
  const nullRiskTone: MetricCardSpec['tone'] =
    inheritance === 'single-table' ? 'bad' : onDelete === 'set-null' ? 'warn' : 'good';

  const isWeakSetNullInvalid = cardinality === 'weak' && onDelete === 'set-null';
  const deleteRuleText = isWeakSetNullInvalid
    ? 'Invalid (PK!=NULL)'
    : onDelete === 'cascade'
      ? 'CASCADE'
      : onDelete === 'set-null'
        ? 'SET NULL'
        : 'RESTRICT';
  const deleteRuleTone: MetricCardSpec['tone'] = isWeakSetNullInvalid
    ? 'bad'
    : onDelete === 'cascade'
      ? 'warn'
      : 'good';

  const fkEdgeLabel =
    onDelete === 'cascade'
      ? 'FK · CASCADE'
      : onDelete === 'set-null'
        ? 'FK · SET NULL'
        : 'FK · RESTRICT';

  const nodes: DiagramNodeSpec[] = [];
  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  if (cardinality === 'N:M') {
    nodes.push(
      {
        id: 'sb-orders',
        kind: 'database',
        label: 'orders',
        pos: POS.topLeft,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'PK: order_id', tone: 'ok' },
        bottomPill: 'parent table'
      },
      {
        id: 'sb-junction',
        kind: 'database',
        label: 'order_items',
        pos: POS.center,
        tone: 'amber',
        status: 'healthy',
        badge: { text: 'PK: (order, prod)', tone: 'warn' },
        bottomPill: 'junction table'
      },
      {
        id: 'sb-products',
        kind: 'database',
        label: 'products',
        pos: POS.botLeft,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'PK: product_id', tone: 'ok' },
        bottomPill: 'parent table'
      }
    );
    edges.push(
      { id: 'e-o-j', from: 'sb-orders', to: 'sb-junction', label: fkEdgeLabel },
      { id: 'e-p-j', from: 'sb-products', to: 'sb-junction', label: fkEdgeLabel }
    );
    flows.push(
      {
        id: 'f-o-j',
        edgeIds: ['e-o-j'],
        kind: onDelete === 'cascade' ? 'compensate' : 'request',
        ratePerSec: 1.0
      },
      {
        id: 'f-p-j',
        edgeIds: ['e-p-j'],
        kind: 'request',
        ratePerSec: 0.85,
        phaseOffset: 0.45
      }
    );
  } else if (cardinality === 'weak') {
    nodes.push(
      {
        id: 'sb-emp',
        kind: 'database',
        label: 'employees',
        pos: POS.left,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'PK: emp_id', tone: 'ok' },
        bottomPill: 'owner entity'
      },
      {
        id: 'sb-dep',
        kind: 'database',
        label: 'dependents',
        pos: POS.center,
        tone: isWeakSetNullInvalid ? 'rose' : 'violet',
        status: isWeakSetNullInvalid ? 'overloaded' : 'healthy',
        badge: {
          text: isWeakSetNullInvalid ? 'PK cannot be NULL!' : 'PK: (emp_id, seq)',
          tone: isWeakSetNullInvalid ? 'danger' : 'warn'
        },
        bottomPill: 'weak entity'
      }
    );
    edges.push({
      id: 'e-e-d',
      from: 'sb-emp',
      to: 'sb-dep',
      style: isWeakSetNullInvalid ? 'severed' : 'solid',
      label: isWeakSetNullInvalid ? 'FK error: NOT NULL' : fkEdgeLabel
    });
    flows.push({
      id: 'f-e-d',
      edgeIds: ['e-e-d'],
      kind: isWeakSetNullInvalid ? 'fail' : onDelete === 'cascade' ? 'compensate' : 'request',
      ratePerSec: 0.95,
      failAtProgress: isWeakSetNullInvalid ? 0.65 : undefined
    });
  } else if (cardinality === '1:N') {
    nodes.push(
      {
        id: 'sb-dept',
        kind: 'database',
        label: 'departments',
        pos: POS.left,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'PK: dept_id', tone: 'ok' },
        bottomPill: '1-side parent'
      },
      {
        id: 'sb-emp',
        kind: 'database',
        label: 'employees',
        pos: POS.center,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'FK: dept_id', tone: 'ok' },
        bottomPill: 'N-side child'
      }
    );
    edges.push({ id: 'e-d-e', from: 'sb-dept', to: 'sb-emp', label: fkEdgeLabel });
    flows.push({
      id: 'f-d-e',
      edgeIds: ['e-d-e'],
      kind: onDelete === 'cascade' ? 'compensate' : 'request',
      ratePerSec: 1.0
    });
  } else {
    // 1:1
    nodes.push(
      {
        id: 'sb-user',
        kind: 'database',
        label: 'users',
        pos: POS.left,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'PK: user_id', tone: 'ok' },
        bottomPill: 'parent side'
      },
      {
        id: 'sb-profile',
        kind: 'database',
        label: 'user_profiles',
        pos: POS.center,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'FK UNIQUE: user_id', tone: 'ok' },
        bottomPill: '1:1 total side'
      }
    );
    edges.push({ id: 'e-u-p', from: 'sb-user', to: 'sb-profile', label: fkEdgeLabel });
    flows.push({
      id: 'f-u-p',
      edgeIds: ['e-u-p'],
      kind: onDelete === 'cascade' ? 'compensate' : 'request',
      ratePerSec: 0.9
    });
  }

  // Right-side EER inheritance mapping card (no edges attached)
  const inhLines =
    inheritance === 'single-table'
      ? [
          { text: 'Single Table (TPH)', highlight: true },
          { text: 'accounts(id, type, cnpj, cpf)' },
          { text: '0 joins · many NULL columns' },
          { text: 'CHECK enforces subtype cols' }
        ]
      : inheritance === 'class-table'
        ? [
            { text: 'Class Table (TPT)', highlight: true },
            { text: 'accounts + pf + pj (3 tables)' },
            { text: 'Shared PK/FK · zero NULLs' },
            { text: '+1 JOIN per subtype read' }
          ]
        : [
            { text: 'Concrete Table (TPC)', highlight: true },
            { text: 'pf_accounts, pj_accounts' },
            { text: 'Duplicates base columns' },
            { text: 'UNION ALL for all accounts' }
          ];

  nodes.push(
    {
      id: 'sb-inh-card',
      kind: 'callout-card',
      label: inhLabel,
      pos: POS.topRight,
      cardLines: inhLines
    },
    {
      id: 'sb-del-card',
      kind: 'callout-card',
      label: 'Delete Behavior',
      pos: POS.botRight,
      cardLines:
        cardinality === 'weak' && onDelete === 'set-null'
          ? [
              { text: 'SET NULL blocked on PK!', highlight: true },
              { text: 'emp_id is part of PK' },
              { text: 'Entity integrity forbids NULL' },
              { text: 'Use CASCADE or RESTRICT' }
            ]
          : onDelete === 'cascade'
            ? [
                { text: 'ON DELETE CASCADE', highlight: true },
                { text: 'Deletes parent + all children' },
                { text: 'Ideal for weak dependents' },
                { text: 'Risky on historical orders' }
              ]
            : onDelete === 'set-null'
              ? [
                  { text: 'ON DELETE SET NULL', highlight: true },
                  { text: 'Keeps child rows alive' },
                  { text: 'Clears FK to NULL value' },
                  { text: 'Requires optional FK col' }
                ]
              : [
                  { text: 'ON DELETE RESTRICT', highlight: true },
                  { text: 'Aborts delete if child exists' },
                  { text: 'Checked immediately in SQL' },
                  { text: 'Safest default for audits' }
                ]
    }
  );

  const metrics: MetricCardSpec[] = [
    {
      id: 'tables',
      label: 'TABLES',
      value: `${totalTables} tables`,
      tone: totalTables >= 6 ? 'warn' : 'good'
    },
    {
      id: 'joins',
      label: 'JOINS',
      value: `${totalJoins} ${totalJoins === 1 ? 'join' : 'joins'}`,
      tone: totalJoins >= 3 ? 'warn' : 'good'
    },
    {
      id: 'null-risk',
      label: 'NULL RISK',
      value: nullRiskText,
      tone: nullRiskTone
    },
    {
      id: 'delete-rule',
      label: 'DELETE RULE',
      value: deleteRuleText,
      tone: deleteRuleTone
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const RELATIONAL_MODELING_ER_DIAGRAM: LessonDiagramSpec = {
  slug: 'relational-modeling-er',
  legend: ['request', 'response', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Combine ER cardinality, EER inheritance strategy, and ON DELETE action to inspect generated tables, joins, NULL risk, and integrity traps.',
    controls: [
      {
        id: 'cardinality',
        kind: 'select',
        label: 'ER Relationship',
        options: [
          { value: '1:1', label: '1:1 (Unique FK)' },
          { value: '1:N', label: '1:N (FK on N-side)' },
          { value: 'N:M', label: 'N:M (Junction table)' },
          { value: 'weak', label: 'Weak Entity (Composite PK)' }
        ],
        defaultValue: 'N:M'
      },
      {
        id: 'inheritance',
        kind: 'select',
        label: 'EER Inheritance',
        options: [
          { value: 'single-table', label: 'Single Table (TPH)' },
          { value: 'class-table', label: 'Class Table (TPT)' },
          { value: 'concrete-table', label: 'Concrete Table (TPC)' }
        ],
        defaultValue: 'class-table'
      },
      {
        id: 'onDelete',
        kind: 'select',
        label: 'ON DELETE Rule',
        options: [
          { value: 'restrict', label: 'RESTRICT' },
          { value: 'cascade', label: 'CASCADE' },
          { value: 'set-null', label: 'SET NULL' }
        ],
        defaultValue: 'restrict'
      }
    ],
    initialState: {
      cardinality: 'N:M',
      inheritance: 'class-table',
      onDelete: 'restrict'
    },
    computeScene: computeErSandbox
  },
  steps: [
    // STEP 1 — ANSI/SPARC 3-schema architecture
    {
      step: 1,
      shortLabel: 'ANSI/SPARC',
      badge: 'INSIGHT',
      title: 'ANSI/SPARC separates views, meaning, and disk storage',
      summary: [
        'The three-schema architecture isolates External user views, the single Conceptual schema (entities and rules), and the Internal physical layout (files, B-Trees, partitions).',
        'Two mappings between levels provide logical data independence (change tables without breaking views) and physical data independence (add indexes without altering queries).'
      ],
      callout: {
        kind: 'insight',
        label: 'Exam classic',
        text: 'Physical data independence sits between Conceptual and Internal schemas and is easier to achieve; logical data independence sits between External and Conceptual schemas.'
      },
      metrics: [
        { id: 'levels', label: 'SCHEMA LEVELS', value: '3 tiers', tone: 'good' },
        { id: 'ext-views', label: 'EXTERNAL', value: 'Many views', tone: 'neutral' },
        { id: 'independence', label: 'INDEPENDENCE', value: 'Logical + Phys', tone: 'good' },
        { id: 'stage', label: 'PHASE', value: 'Architecture', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'ext-a',
          kind: 'users',
          label: 'External View\nHR App',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'subset of columns'
        },
        {
          id: 'ext-b',
          kind: 'client',
          label: 'External View\nBilling API',
          pos: POS.botLeft,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'SQL VIEWs'
        },
        {
          id: 'conceptual',
          kind: 'orchestrator',
          label: 'Conceptual\nSchema',
          pos: POS.center,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1 global model', tone: 'ok' },
          bottomPill: 'entities & constraints'
        },
        {
          id: 'internal',
          kind: 'database',
          label: 'Internal\nSchema',
          pos: POS.rightLow,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'pages & indexes', tone: 'neutral' },
          bottomPill: 'heap, B-Tree, WAL'
        },
        {
          id: 'sparc-card',
          kind: 'callout-card',
          label: 'Data Independence',
          pos: POS.wideTopRight,
          cardLines: [
            { text: 'Ext <-> Concept: Logical', highlight: true },
            { text: 'Concept <-> Int: Physical' },
            { text: 'ER models stay conceptual' },
            { text: 'Physical = easiest to change' }
          ]
        }
      ],
      edges: [
        { id: 'ea-c', from: 'ext-a', to: 'conceptual', label: 'logical map' },
        { id: 'eb-c', from: 'ext-b', to: 'conceptual', label: 'logical map' },
        { id: 'c-i', from: 'conceptual', to: 'internal', label: 'physical map' }
      ],
      flows: [
        { id: 's1-a', edgeIds: ['ea-c', 'c-i'], kind: 'request', ratePerSec: 0.9 },
        { id: 's1-b', edgeIds: ['eb-c', 'c-i'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.5 }
      ]
    },

    // STEP 2 — Strong vs weak entities
    {
      step: 2,
      shortLabel: 'Strong vs Weak',
      badge: 'TECHNIQUE',
      title: 'Weak entities borrow their identity from an owner',
      summary: [
        'A strong entity has its own independent primary key (Employee identified by emp_id) and can exist alone.',
        'A weak entity (Dependent) has only a partial key (discriminator, like dep_seq) and needs an identifying relationship with its owner to form a unique key: (emp_id, dep_seq).'
      ],
      callout: {
        kind: 'tip',
        label: 'Notation & rule',
        text: 'In Chen notation, weak entities use a double rectangle, identifying relationships use a double diamond, and partial keys use a dashed underline. Participation of the weak entity is always total (1,1).'
      },
      changes: [
        { op: '+', text: 'Strong entity Employee (PK: emp_id)' },
        { op: '+', text: 'Weak entity Dependent (partial key: dep_seq)' },
        { op: '~', text: 'Identifying link propagates emp_id into Dependent PK' }
      ],
      metrics: [
        { id: 'strong-pk', label: 'OWNER PK', value: 'emp_id', tone: 'good' },
        { id: 'weak-pk', label: 'WEAK PK', value: '(emp_id, seq)', tone: 'warn' },
        { id: 'participation', label: 'WEAK SIDE', value: 'Total (1,1)', tone: 'good' },
        { id: 'existence', label: 'EXISTENCE', value: 'Dependent', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'employee',
          kind: 'server',
          label: 'EMPLOYEE\n(Strong)',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PK: emp_id', tone: 'ok' },
          bottomPill: 'single rectangle'
        },
        {
          id: 'id-rel',
          kind: 'gateway',
          label: 'HAS_DEP\n(Identifying)',
          pos: POS.centerHigh,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'double diamond', tone: 'warn' },
          bottomPill: '1 : N'
        },
        {
          id: 'dependent',
          kind: 'database',
          label: 'DEPENDENT\n(Weak)',
          pos: POS.right,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'partial: dep_seq', tone: 'warn' },
          bottomPill: 'double rectangle'
        },
        {
          id: 'weak-card',
          kind: 'callout-card',
          label: 'Weak Entity Checklist',
          pos: POS.wideBotCenter,
          cardLines: [
            { text: 'No standalone PK of its own', highlight: true },
            { text: 'Full PK = Owner PK + partial' },
            { text: 'Owner deleted -> child gone' },
            { text: 'Ex: OrderItem, Dependent' }
          ]
        }
      ],
      edges: [
        { id: 'e-r', from: 'employee', to: 'id-rel', label: '(0, N) optional' },
        { id: 'r-d', from: 'id-rel', to: 'dependent', label: '(1, 1) total' }
      ],
      flows: [
        { id: 's2-id', edgeIds: ['e-r', 'r-d'], kind: 'event', ratePerSec: 1.0 }
      ]
    },

    // STEP 3 — Attribute taxonomy
    {
      step: 3,
      shortLabel: 'Attributes',
      badge: 'TECHNIQUE',
      title: 'Classify attributes before choosing columns or tables',
      summary: [
        'Attributes describe entities along three orthogonal axes: simple vs composite (can split into sub-parts), single-valued vs multivalued (multiple values per row), and stored vs derived (computed on read).',
        'Multivalued attributes like phone numbers cannot fit directly into a 1NF column — they always become a separate child table during logical mapping.'
      ],
      callout: {
        kind: 'warn',
        label: 'Stored vs Derived trap',
        text: 'Never store age when birth_date is available — derived attributes (dashed oval) are computed via expression or query to avoid stale data, unless intentionally cached.'
      },
      completedObjectives: [0],
      changes: [
        { op: '+', text: 'Identifier: cpf (unique key, underlined)' },
        { op: '+', text: 'Composite: address → (street, city, zip)' },
        { op: '+', text: 'Multivalued: phones* & Derived: age()' }
      ],
      metrics: [
        { id: 'simple', label: 'ATOMIC', value: 'name, cpf', tone: 'good' },
        { id: 'composite', label: 'COMPOSITE', value: 'address', tone: 'neutral' },
        { id: 'multival', label: 'MULTIVALUED', value: 'phones*', tone: 'warn' },
        { id: 'derived', label: 'DERIVED', value: 'age()', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'customer',
          kind: 'server',
          label: 'CUSTOMER',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PK: cpf', tone: 'ok' },
          bottomPill: 'entity instance'
        },
        {
          id: 'attr-comp',
          kind: 'cache',
          label: 'Composite\naddress',
          pos: POS.staggerTop,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'street, city, zip'
        },
        {
          id: 'attr-multi',
          kind: 'queue',
          label: 'Multivalued\nphones*',
          pos: POS.staggerMid,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'double oval', tone: 'warn' },
          bottomPill: 'becomes child table'
        },
        {
          id: 'attr-deriv',
          kind: 'orchestrator',
          label: 'Derived\nage()',
          pos: POS.staggerBot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'dashed oval', tone: 'neutral' },
          bottomPill: 'now() - birth_date'
        },
        {
          id: 'attr-card',
          kind: 'callout-card',
          label: 'Attribute Taxonomy',
          pos: POS.right,
          cardLines: [
            { text: 'Simple: indivisible (cpf)', highlight: true },
            { text: 'Composite: flattened to cols' },
            { text: 'Single: 1 value per tuple' },
            { text: 'Multi: new table (1NF rule)' },
            { text: 'Derived: computed, not stored' }
          ]
        }
      ],
      edges: [
        { id: 'c-ac', from: 'customer', to: 'attr-comp', style: 'dashed' },
        { id: 'c-am', from: 'customer', to: 'attr-multi', style: 'dashed' },
        { id: 'c-ad', from: 'customer', to: 'attr-deriv', style: 'dashed' }
      ],
      flows: [
        { id: 's3-m', edgeIds: ['c-am'], kind: 'event', ratePerSec: 0.9 }
      ]
    },

    // STEP 4 — Relationship degree & associative entity
    {
      step: 4,
      shortLabel: 'Degrees',
      badge: 'TECHNIQUE',
      title: 'Relationship degree counts participating entities, not cardinality',
      summary: [
        'Degree measures how many entity types join a relationship: unary (recursive, Employee manages Employee), binary (Customer places Order), or ternary (Supplier + Part + Project).',
        'When an N:M relationship itself needs to relate to a third entity or carry rich lifecycle state, promote it into an associative entity (gerund) with its own rectangle around the diamond.'
      ],
      callout: {
        kind: 'insight',
        label: 'Ternary ≠ 3 binaries',
        text: 'Knowing (Supplier S, Part P), (Part P, Project J), and (Supplier S, Project J) separately does NOT prove S supplied P specifically to J — keep it ternary when the 3-way fact matters.'
      },
      changes: [
        { op: '+', text: 'Unary (degree 1): Employee manages Employee' },
        { op: '+', text: 'Ternary (degree 3): Supplier–Part–Project' },
        { op: '+', text: 'Associative entity promotes N:M into a first-class entity' }
      ],
      metrics: [
        { id: 'unary', label: 'UNARY', value: 'Degree 1', tone: 'neutral' },
        { id: 'binary', label: 'BINARY', value: 'Degree 2', tone: 'good' },
        { id: 'ternary', label: 'TERNARY', value: 'Degree 3', tone: 'warn' },
        { id: 'assoc', label: 'ASSOCIATIVE', value: 'Gerund N:M', tone: 'good' }
      ],
      nodes: [
        {
          id: 'supplier',
          kind: 'server',
          label: 'SUPPLIER',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          bottomPill: 'entity 1'
        },
        {
          id: 'part',
          kind: 'server',
          label: 'PART',
          pos: POS.botLeft,
          tone: 'teal',
          status: 'healthy',
          bottomPill: 'entity 2'
        },
        {
          id: 'supply',
          kind: 'gateway',
          label: 'SUPPLY\n(Ternary)',
          pos: POS.center,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'attr: qty, date', tone: 'warn' },
          bottomPill: 'degree = 3'
        },
        {
          id: 'project',
          kind: 'server',
          label: 'PROJECT',
          pos: POS.topRight,
          tone: 'violet',
          status: 'healthy',
          bottomPill: 'entity 3'
        },
        {
          id: 'unary-card',
          kind: 'callout-card',
          label: 'Unary & Associative',
          pos: POS.botRight,
          cardLines: [
            { text: 'Unary: self-referencing FK', highlight: true },
            { text: 'Ex: emp.manager_id -> emp.id' },
            { text: 'Always label role names!' },
            { text: 'Associative: N:M + invoice' }
          ]
        }
      ],
      edges: [
        { id: 's-sup', from: 'supplier', to: 'supply', label: 'supplies' },
        { id: 'p-sup', from: 'part', to: 'supply', label: 'item' },
        { id: 'pr-sup', from: 'project', to: 'supply', label: 'destination' }
      ],
      flows: [
        { id: 's4-1', edgeIds: ['s-sup'], kind: 'request', ratePerSec: 0.85 },
        { id: 's4-2', edgeIds: ['p-sup'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 's4-3', edgeIds: ['pr-sup'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    },

    // STEP 5 — Cardinality & participation
    {
      step: 5,
      shortLabel: 'Cardinality',
      badge: 'INSIGHT',
      title: '(min, max) encodes both participation and maximum multiplicity',
      summary: [
        'Minimum cardinality sets participation: 0 means partial (optional), while 1 means total (mandatory — double line in Chen, solid bar in Crow’s Foot).',
        'Maximum cardinality (1 or N) classifies the relationship as 1:1, 1:N, or N:M and tells you exactly where the foreign key must live.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch notation direction!',
        text: 'In (min, max) / Heuser notation, the pair beside Entity A counts how many times ONE instance of A participates. In classic Chen, max labels sit on the opposite side.'
      },
      changes: [
        { op: '+', text: 'Customer (0, N): optional participation, many orders' },
        { op: '+', text: 'Order (1, 1): total participation, exactly 1 customer' },
        { op: '~', text: 'FK customer_id is NOT NULL on orders (mandatory side)' }
      ],
      metrics: [
        { id: 'min-zero', label: 'MIN = 0', value: 'Partial / Opt', tone: 'neutral' },
        { id: 'min-one', label: 'MIN = 1', value: 'Total / Mand', tone: 'good' },
        { id: 'ratio', label: 'MAX RATIO', value: '1 : N', tone: 'good' },
        { id: 'fk-null', label: 'FK NULLABLE', value: 'NOT NULL', tone: 'good' }
      ],
      nodes: [
        {
          id: 'cust',
          kind: 'users',
          label: 'CUSTOMER',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '(0, N)', tone: 'neutral' },
          bottomPill: 'partial participation'
        },
        {
          id: 'places',
          kind: 'gateway',
          label: 'PLACES',
          pos: POS.centerHigh,
          tone: 'teal',
          status: 'healthy',
          bottomPill: '1 : N binary'
        },
        {
          id: 'ord',
          kind: 'database',
          label: 'ORDER',
          pos: POS.right,
          tone: 'green',
          status: 'healthy',
          badge: { text: '(1, 1)', tone: 'ok' },
          bottomPill: 'total · NOT NULL FK'
        },
        {
          id: 'card-guide',
          kind: 'callout-card',
          label: 'Reading (min, max)',
          pos: POS.wideBotCenter,
          cardLines: [
            { text: '1 Customer -> 0..N Orders', highlight: true },
            { text: '1 Order -> min 1, max 1 Cust' },
            { text: 'min=1 => total (double line)' },
            { text: 'min=0 => partial (single line)' }
          ]
        }
      ],
      edges: [
        { id: 'c-pl', from: 'cust', to: 'places', style: 'dashed', label: '0..N optional' },
        { id: 'pl-o', from: 'places', to: 'ord', label: '1..1 mandatory' }
      ],
      flows: [
        { id: 's5-1', edgeIds: ['c-pl', 'pl-o'], kind: 'request', ratePerSec: 1.0 }
      ]
    },

    // STEP 6 — EER generalization/specialization
    {
      step: 6,
      shortLabel: 'EER Subtypes',
      badge: 'TECHNIQUE',
      title: 'EER specialization combines completeness and disjointness',
      summary: [
        'Specialization splits a superclass (Account) into subclasses (Individual, Corporate) that inherit all superclass attributes and relationships, while adding their own.',
        'Two independent constraints define four combinations: completeness is total (t, every parent must belong to a subtype) or partial (p), and disjointness is disjoint (d, at most one subtype) or overlapping (o).'
      ],
      callout: {
        kind: 'insight',
        label: 'Four valid EER pairs',
        text: '{t, d} (e.g., Person → PF | PJ), {t, o} (e.g., Part → Manufactured | Purchased), {p, d} (e.g., Employee → Engineer | Driver), and {p, o} (e.g., Employee → Manager | Tech).'
      },
      completedObjectives: [0, 1],
      changes: [
        { op: '+', text: 'Superclass PERSON with shared PK and attributes' },
        { op: '+', text: 'Disjoint constraint {t, d}: exclusive PF vs PJ' },
        { op: '+', text: 'Subclasses inherit PK and all parent relationships' }
      ],
      metrics: [
        { id: 'complete', label: 'COMPLETENESS', value: 'Total (t)', tone: 'good' },
        { id: 'disjoint', label: 'DISJOINTNESS', value: 'Disjoint (d)', tone: 'good' },
        { id: 'combos', label: 'COMBINATIONS', value: '4 pairs', tone: 'neutral' },
        { id: 'inherit', label: 'INHERITANCE', value: 'Top-down', tone: 'good' }
      ],
      nodes: [
        {
          id: 'super',
          kind: 'server',
          label: 'PERSON\n(Superclass)',
          pos: POS.eerSuper,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PK: id, name', tone: 'ok' },
          bottomPill: 'shared attributes'
        },
        {
          id: 'circle-d',
          kind: 'gateway',
          label: '{t, d}\nIS-A',
          pos: POS.eerHub,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'total + disjoint', tone: 'warn' }
        },
        {
          id: 'sub-pf',
          kind: 'database',
          label: 'INDIVIDUAL\n(PF)',
          pos: POS.eerSubL,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '+ cpf, birth', tone: 'ok' }
        },
        {
          id: 'sub-pj',
          kind: 'database',
          label: 'CORPORATE\n(PJ)',
          pos: POS.eerSubR,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '+ cnpj, trade', tone: 'ok' }
        },
        {
          id: 'eer-card',
          kind: 'callout-card',
          label: 'Completeness x Disjoint',
          pos: POS.topRight,
          cardLines: [
            { text: '{t, d}: exactly 1 subtype', highlight: true },
            { text: '{t, o}: 1 or more subtypes' },
            { text: '{p, d}: 0 or 1 subtype' },
            { text: '{p, o}: 0, 1, or more' }
          ]
        }
      ],
      edges: [
        { id: 'sup-d', from: 'super', to: 'circle-d', label: 'total (==)' },
        { id: 'd-pf', from: 'circle-d', to: 'sub-pf', label: 'subtype' },
        { id: 'd-pj', from: 'circle-d', to: 'sub-pj', label: 'subtype' }
      ],
      flows: [
        { id: 's6-1', edgeIds: ['sup-d', 'd-pf'], kind: 'event', ratePerSec: 0.8 },
        { id: 's6-2', edgeIds: ['sup-d', 'd-pj'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.5 }
      ]
    },

    // STEP 7 — Key hierarchy
    {
      step: 7,
      shortLabel: 'Keys',
      badge: 'INSIGHT',
      title: 'Candidate keys are minimal superkeys; one becomes the PK',
      summary: [
        'A superkey uniquely identifies every tuple, even with extra redundant columns like (cpf, name). Removing redundant attributes yields a candidate key (minimal superkey).',
        'You pick one candidate key as the Primary Key (PK — unique, NOT NULL); the remaining candidate keys become Alternate Keys (UNIQUE). A Foreign Key (FK) references a PK or UNIQUE key.'
      ],
      callout: {
        kind: 'warn',
        label: 'Classic FK misconception',
        text: 'An FK CAN be NULL (when participation is partial) and CAN reference a UNIQUE alternate key — it does not strictly have to target a PK. Every PK is a candidate key and a superkey.'
      },
      changes: [
        { op: '+', text: 'Superkey ⊇ Candidate Key ⊇ Primary Key' },
        { op: '+', text: 'Unchosen candidate keys become Alternate Keys (UNIQUE)' },
        { op: '+', text: 'Surrogate (UUID/BIGINT) vs Natural key (CPF/ISBN)' }
      ],
      metrics: [
        { id: 'pk-null', label: 'PK NULL?', value: 'Never', tone: 'good' },
        { id: 'fk-null', label: 'FK NULL?', value: 'If optional', tone: 'neutral' },
        { id: 'fk-target', label: 'FK TARGET', value: 'PK or UNIQUE', tone: 'good' },
        { id: 'ck-rule', label: 'CANDIDATE KEY', value: 'Minimal SK', tone: 'good' }
      ],
      nodes: [
        {
          id: 'superkey',
          kind: 'cache',
          label: 'Superkeys\n(All unique sets)',
          pos: POS.left,
          tone: 'stone',
          status: 'healthy',
          bottomPill: '(id, name), (cpf, id)...'
        },
        {
          id: 'candidate',
          kind: 'orchestrator',
          label: 'Candidate Keys\n(Minimal)',
          pos: POS.center,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'no redundant col', tone: 'ok' },
          bottomPill: 'id | cpf | email'
        },
        {
          id: 'pk',
          kind: 'database',
          label: 'Primary Key\n(id)',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'chosen · NOT NULL', tone: 'ok' }
        },
        {
          id: 'ak',
          kind: 'database',
          label: 'Alternate Keys\n(cpf, email)',
          pos: POS.botRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'UNIQUE constraint', tone: 'neutral' }
        },
        {
          id: 'key-card',
          kind: 'callout-card',
          label: 'Natural vs Surrogate',
          pos: POS.botLeft,
          cardLines: [
            { text: 'Natural: CPF, email, ISBN', highlight: true },
            { text: 'Risk: business rules change' },
            { text: 'Surrogate: BIGSERIAL, UUIDv7' },
            { text: 'Stable PK + UNIQUE on natural' }
          ]
        }
      ],
      edges: [
        { id: 'sk-ck', from: 'superkey', to: 'candidate', label: 'minimize' },
        { id: 'ck-pk', from: 'candidate', to: 'pk', label: 'pick 1' },
        { id: 'ck-ak', from: 'candidate', to: 'ak', label: 'rest = AK' }
      ],
      flows: [
        { id: 's7-1', edgeIds: ['sk-ck', 'ck-pk'], kind: 'request', ratePerSec: 0.9 },
        { id: 's7-2', edgeIds: ['sk-ck', 'ck-ak'], kind: 'response', ratePerSec: 0.7, phaseOffset: 0.5 }
      ]
    },

    // STEP 8 — ER-to-relational mapping rules
    {
      step: 8,
      shortLabel: 'ER Mapping',
      badge: 'SOLUTION',
      title: 'Deterministic rules turn every ER construct into SQL tables',
      summary: [
        'For 1:N, put the FK on the N-side table. For 1:1, put a UNIQUE FK on the total-participation side (or merge into one table if both sides are total).',
        'For N:M, always create a new junction table whose composite PK holds both FKs plus any relationship attributes. Multivalued attributes also become a new table with PK (owner_fk, value).'
      ],
      callout: {
        kind: 'tip',
        label: 'Why FK goes on the N-side',
        text: 'Putting an array of child IDs on the 1-side violates 1NF. Placing a single parent_id on each N-side row stays atomic and supports an instant B-Tree foreign-key index.'
      },
      changes: [
        { op: '+', text: '1:N → FK on N-side table (no new table)' },
        { op: '+', text: 'N:M → new junction table order_items' },
        { op: '+', text: 'Multivalued phones* → new table cust_phones' }
      ],
      metrics: [
        { id: 'map-1n', label: '1:N RULE', value: 'FK on N-side', tone: 'good' },
        { id: 'map-nm', label: 'N:M RULE', value: 'Junction tbl', tone: 'good' },
        { id: 'map-11', label: '1:1 RULE', value: 'UNIQUE FK', tone: 'neutral' },
        { id: 'map-mv', label: 'MULTIVAL', value: 'Child table', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'orders',
          kind: 'database',
          label: 'orders',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PK: order_id', tone: 'ok' },
          bottomPill: 'FK: cust_id (1:N)'
        },
        {
          id: 'order-items',
          kind: 'database',
          label: 'order_items',
          pos: POS.center,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'PK:(order, prod)', tone: 'warn' },
          bottomPill: 'qty, unit_price'
        },
        {
          id: 'products',
          kind: 'database',
          label: 'products',
          pos: POS.botLeft,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'PK: prod_id', tone: 'ok' },
          bottomPill: 'name, sku'
        },
        {
          id: 'phones',
          kind: 'database',
          label: 'cust_phones',
          pos: POS.topRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'PK:(cust, phone)', tone: 'ok' },
          bottomPill: 'multivalued attr'
        },
        {
          id: 'map-card',
          kind: 'callout-card',
          label: '5 Golden Mapping Rules',
          pos: POS.botRight,
          cardLines: [
            { text: '1:1 -> UNIQUE FK (total side)', highlight: true },
            { text: '1:N -> FK on N-side table' },
            { text: 'N:M -> new junction table' },
            { text: 'Weak -> PK = owner + partial' },
            { text: 'Multi -> PK = owner + value' }
          ]
        }
      ],
      edges: [
        { id: 'o-oi', from: 'orders', to: 'order-items', label: '1:N · FK' },
        { id: 'p-oi', from: 'products', to: 'order-items', label: '1:N · FK' }
      ],
      flows: [
        { id: 's8-1', edgeIds: ['o-oi'], kind: 'request', ratePerSec: 0.9 },
        { id: 's8-2', edgeIds: ['p-oi'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.5 }
      ]
    },

    // STEP 9 — EER inheritance mapping (TPH / TPT / TPC)
    {
      step: 9,
      shortLabel: 'TPH/TPT/TPC',
      badge: 'TRADE-OFF',
      title: 'Three ways to map EER inheritance trade joins against NULLs',
      summary: [
        'Single Table (TPH) puts parent and all subtypes in one wide table with a discriminator column — zero joins, but sparse NULLs. Class Table (TPT) creates one table per class linked by a shared PK/FK — zero NULLs, but requires JOINs.',
        'Concrete Table (TPC) gives each concrete subtype its own full copy of parent columns — works best only when specialization is total and disjoint ({t, d}), and polymorphic queries need UNION ALL.'
      ],
      callout: {
        kind: 'warn',
        label: 'TPC restriction',
        text: 'Concrete Table (TPC) cannot enforce cross-subtype PK uniqueness or polymorphic foreign keys cleanly in SQL, and it fails on partial hierarchies where a parent row has no subtype.'
      },
      changes: [
        { op: '+', text: 'TPH (Single): 1 table, 0 joins, many NULLs' },
        { op: '+', text: 'TPT (Class): N+1 tables, 1 join, clean NOT NULLs' },
        { op: '+', text: 'TPC (Concrete): N tables, duplicated base columns' }
      ],
      metrics: [
        { id: 'tph', label: 'TPH (SINGLE)', value: '0 joins · NULLs', tone: 'warn' },
        { id: 'tpt', label: 'TPT (CLASS)', value: '1 join · clean', tone: 'good' },
        { id: 'tpc', label: 'TPC (CONCRETE)', value: 'UNION ALL', tone: 'warn' },
        { id: 'best-gen', label: 'ALL {t,d,p,o}', value: 'TPT works all', tone: 'good' }
      ],
      nodes: [
        {
          id: 'tph-node',
          kind: 'database',
          label: 'Single Table\n(TPH)',
          pos: POS.topLeft,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '1 table · type col', tone: 'warn' }
        },
        {
          id: 'tpt-node',
          kind: 'database',
          label: 'Class Table\n(TPT)',
          pos: POS.topCenter,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'shared PK/FK', tone: 'ok' }
        },
        {
          id: 'tpc-node',
          kind: 'database',
          label: 'Concrete Table\n(TPC)',
          pos: POS.topRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'no parent table', tone: 'neutral' }
        },
        {
          id: 'tph-card',
          kind: 'callout-card',
          label: 'TPH Trade-offs',
          pos: POS.botLeft,
          cardLines: [
            { text: '+ Fast reads (0 JOINs)', highlight: true },
            { text: '- Many nullable columns' },
            { text: '- Needs CHECK constraints' },
            { text: 'Best: {p/t, d} few cols' }
          ]
        },
        {
          id: 'tpt-card',
          kind: 'callout-card',
          label: 'TPT Trade-offs',
          pos: POS.botCenter,
          cardLines: [
            { text: '+ Zero spurious NULLs', highlight: true },
            { text: '+ Supports {t,d,p,o} all' },
            { text: '- Extra JOIN per read' },
            { text: 'Best: rich distinct subtypes' }
          ]
        },
        {
          id: 'tpc-card',
          kind: 'callout-card',
          label: 'TPC Trade-offs',
          pos: POS.botRight,
          cardLines: [
            { text: '+ Fast single-subtype read', highlight: true },
            { text: '- Duplicates parent columns' },
            { text: '- Polymorphic = UNION ALL' },
            { text: 'Only safe for {t, d}' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 10 — Integrity constraints + Relational Algebra cheat-card
    {
      step: 10,
      shortLabel: 'Integrity & RA',
      badge: 'RECAP',
      title: 'Integrity rules guard data validity; relational algebra powers SQL',
      summary: [
        'Relational schemas enforce four constraint tiers: Domain (types, CHECK), Entity (no part of a PK may be NULL), Referential (FK matches an existing target or is NULL, with RESTRICT/NO ACTION, CASCADE, SET NULL, SET DEFAULT), and User-Defined (triggers, assertions).',
        'Relational algebra defines the formal operators behind every SQL query: σ filters rows, π picks columns, ⋈ joins matching tuples, and ÷ answers "for all" queries.'
      ],
      callout: {
        kind: 'insight',
        label: 'RESTRICT vs NO ACTION',
        text: 'Both block deleting a referenced parent row. The subtle SQL standard difference (including PostgreSQL): NO ACTION can be deferred until COMMIT (DEFERRABLE), while RESTRICT is always checked immediately.'
      },
      completedObjectives: [0, 1, 2],
      changes: [
        { op: '+', text: '4 integrity tiers: Domain, Entity, Referential, Business' },
        { op: '+', text: 'Referential actions: RESTRICT, NO ACTION, CASCADE, SET NULL/DEFAULT' },
        { op: '+', text: 'Relational algebra cheat-card (σ, π, ×, ⋈, ∪, −, ∩, ÷, ρ)' }
      ],
      metrics: [
        { id: 'entity-int', label: 'ENTITY', value: 'PK != NULL', tone: 'good' },
        { id: 'ref-int', label: 'REFERENTIAL', value: '4 ON DELETE', tone: 'good' },
        { id: 'domain-int', label: 'DOMAIN', value: 'Type + CHECK', tone: 'good' },
        { id: 'ra-ops', label: 'REL ALGEBRA', value: '9 core ops', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'guard',
          kind: 'gateway',
          label: 'DBMS\nConstraint Guard',
          pos: POS.left,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'enforced on write', tone: 'ok' }
        },
        {
          id: 'int-card',
          kind: 'callout-card',
          label: 'Integrity Constraints',
          pos: POS.topCenter,
          cardLines: [
            { text: 'Domain: type, NOT NULL, CHECK', highlight: true },
            { text: 'Entity: PK unique & != NULL' },
            { text: 'Ref: FK -> PK/UNIQUE or NULL' },
            { text: 'User: CHECK / trigger rules' }
          ]
        },
        {
          id: 'del-card',
          kind: 'callout-card',
          label: 'Referential Actions',
          pos: POS.botCenter,
          cardLines: [
            { text: 'RESTRICT: block immediately', highlight: true },
            { text: 'NO ACTION: block (deferrable)' },
            { text: 'CASCADE: delete/update child' },
            { text: 'SET NULL / SET DEFAULT' }
          ]
        },
        {
          id: 'ra-card',
          kind: 'callout-card',
          label: 'Relational Algebra',
          pos: POS.right,
          cardLines: [
            { text: 'σ(sel) WHERE | π(proj) SELECT', highlight: true },
            { text: '×(cross)     | ⋈(join) JOIN' },
            { text: '∪ UNION | − EXCEPT | ∩ INTER' },
            { text: '÷ division ("for all" query)' },
            { text: 'ρ rename table / attributes' }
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
      title: 'Experiment: ER mapping, inheritance, and ON DELETE rules',
      summary: [
        'Toggle relationship cardinality (1:1, 1:N, N:M, Weak Entity), EER inheritance strategy (TPH, TPT, TPC), and ON DELETE action.',
        'Watch the generated relational tables, join count, NULL risk, and entity-integrity conflict detection update live.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try these experiments',
        text: '1) Pick Weak Entity + SET NULL to trigger an entity-integrity error · 2) Compare N:M + TPT vs 1:1 + TPH for table and join count · 3) Switch RESTRICT to CASCADE on N:M.'
      },
      completedObjectives: [0, 1, 2],
      sandboxEnabled: true,
      metrics: [
        { id: 'tables', label: 'TABLES', value: '6 tables', tone: 'warn' },
        { id: 'joins', label: 'JOINS', value: '3 joins', tone: 'warn' },
        { id: 'null-risk', label: 'NULL RISK', value: 'Low (NOT NULL FK)', tone: 'good' },
        { id: 'delete-rule', label: 'DELETE RULE', value: 'RESTRICT', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sb-orders',
          kind: 'database',
          label: 'orders',
          pos: POS.topLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PK: order_id', tone: 'ok' },
          bottomPill: 'parent table'
        },
        {
          id: 'sb-junction',
          kind: 'database',
          label: 'order_items',
          pos: POS.center,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'PK: (order, prod)', tone: 'warn' },
          bottomPill: 'junction table'
        },
        {
          id: 'sb-products',
          kind: 'database',
          label: 'products',
          pos: POS.botLeft,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'PK: product_id', tone: 'ok' },
          bottomPill: 'parent table'
        },
        {
          id: 'sb-inh-card',
          kind: 'callout-card',
          label: 'TPT (3 tables)',
          pos: POS.topRight,
          cardLines: [
            { text: 'Class Table (TPT)', highlight: true },
            { text: 'accounts + pf + pj (3 tables)' },
            { text: 'Shared PK/FK · zero NULLs' },
            { text: '+1 JOIN per subtype read' }
          ]
        },
        {
          id: 'sb-del-card',
          kind: 'callout-card',
          label: 'Delete Behavior',
          pos: POS.botRight,
          cardLines: [
            { text: 'ON DELETE RESTRICT', highlight: true },
            { text: 'Aborts delete if child exists' },
            { text: 'Checked immediately in SQL' },
            { text: 'Safest default for audits' }
          ]
        }
      ],
      edges: [
        { id: 'e-o-j', from: 'sb-orders', to: 'sb-junction', label: 'FK · RESTRICT' },
        { id: 'e-p-j', from: 'sb-products', to: 'sb-junction', label: 'FK · RESTRICT' }
      ],
      flows: [
        { id: 'f-o-j', edgeIds: ['e-o-j'], kind: 'request', ratePerSec: 1.0 },
        { id: 'f-p-j', edgeIds: ['e-p-j'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    }
  ]
};
