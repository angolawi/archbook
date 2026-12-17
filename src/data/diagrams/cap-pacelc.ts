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
// Every simultaneous pair is spaced > 2.2 grid units apart with generous badge/pill margins.
const POS = {
  // Symmetric US-East (left) <-> EU-West (right) geo-replicated topology
  usClient: { gx: -4.9, gy: 0.3 }, // (-229, -106)
  euClient: { gx: 0.3, gy: -4.9 }, // (+229, -106)
  usNode: { gx: -0.7, gy: 3.1 }, // (-167, +55)
  euNode: { gx: 3.1, gy: -0.7 }, // (+167, +55)
  calloutTop: { gx: -2.6, gy: -2.6 }, // (0, -120)

  // Step 6: Per-operation CP vs AP router
  apiLeft: { gx: -2.4, gy: 2.4 }, // (-211, 0)
  routerMid: { gx: 0, gy: 0 }, // (0, 0)
  storeTop: { gx: 0.7, gy: -4.2 }, // (+216, -81)
  storeBot: { gx: 4.2, gy: -0.7 }, // (+216, +81)

  // Step 8: PACELC decision tree
  pacelcRoot: { gx: -2.8, gy: 2.8 }, // (-246, 0)
  branchP: { gx: -1.8, gy: -1.8 }, // (0, -83)
  branchE: { gx: 1.8, gy: 1.8 }, // (0, +83)
  choiceP: { gx: 0.9, gy: -4.5 }, // (+238, -83)
  choiceE: { gx: 4.5, gy: -0.9 }, // (+238, +83)

  // Step 9: 2x2 PACELC system comparison cards
  cardTL: { gx: -4.2, gy: 0.1 }, // (-189, -94)
  cardTR: { gx: 0.1, gy: -4.2 }, // (+189, -94)
  cardBL: { gx: -0.1, gy: 4.2 }, // (-189, +94)
  cardBR: { gx: 4.2, gy: -0.1 } // (+189, +94)
};

function makeUsClient(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'us-client',
    kind: 'client',
    label: 'Client\nUS',
    pos: POS.usClient,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeEuClient(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'eu-client',
    kind: 'client',
    label: 'Client\nEU',
    pos: POS.euClient,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeUsNode(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'us-db',
    kind: 'database',
    label: 'Node A\nUS-East',
    pos: POS.usNode,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function makeEuNode(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'eu-db',
    kind: 'database',
    label: 'Node B\nEU-West',
    pos: POS.euNode,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function computeCapSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const partitioned = Boolean(state.partitioned ?? false);
  const partitionPolicy = String(state.partitionPolicy ?? 'cp');
  const elsePolicy = String(state.elsePolicy ?? 'ec');
  const regionRttMs = Number(state.regionRttMs ?? 100);

  const localWriteMs = 12;
  const lagMs = Math.round(regionRttMs / 2);
  const modeTag = `${partitionPolicy === 'cp' ? 'PC' : 'PA'}/${elsePolicy === 'ec' ? 'EC' : 'EL'}`;

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];
  let metrics: MetricCardSpec[];

  if (partitioned) {
    if (partitionPolicy === 'cp') {
      nodes = [
        makeUsClient({
          tone: 'green',
          status: 'healthy',
          badge: { text: '200 OK ($0)', tone: 'ok' },
          bottomPill: 'majority side'
        }),
        makeEuClient({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '503 Unavailable', tone: 'danger' },
          bottomPill: 'fenced out'
        }),
        makeUsNode({
          tone: 'green',
          status: 'healthy',
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'quorum leader'
        }),
        makeEuNode({
          tone: 'stone',
          status: 'draining',
          badge: { text: '503 Fenced', tone: 'danger' },
          bottomPill: 'no quorum'
        })
      ];

      edges = [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', style: 'dashed' },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', style: 'severed', label: 'PARTITION!' }
      ];

      flows = [
        { id: 'sb-us', edgeIds: ['us-c-db'], kind: 'response', ratePerSec: 0.9 },
        { id: 'sb-eu', edgeIds: ['eu-c-db'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.86, phaseOffset: 0.3 },
        { id: 'sb-cut', edgeIds: ['us-eu-repl'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.5, phaseOffset: 0.6 }
      ];

      metrics = [
        { id: 'write-lat', label: 'WRITE LATENCY', value: `${localWriteMs} ms (US)`, tone: 'warn' },
        { id: 'availability', label: 'AVAILABILITY', value: '50% (EU 503)', tone: 'bad' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'Linearizable', tone: 'good' },
        { id: 'mode-tag', label: 'PACELC MODE', value: `${modeTag} · Split`, tone: 'warn' }
      ];
    } else {
      // Partitioned + AP
      nodes = [
        makeUsClient({
          tone: 'green',
          status: 'healthy',
          badge: { text: '200 OK ($0)', tone: 'ok' },
          bottomPill: 'writes local'
        }),
        makeEuClient({
          tone: 'amber',
          status: 'warning',
          badge: { text: '200 OK (stale!)', tone: 'warn' },
          bottomPill: 'reads old $50'
        }),
        makeUsNode({
          tone: 'violet',
          status: 'warning',
          badge: { text: '200 OK', tone: 'warn' },
          bottomPill: 'diverged v2a'
        }),
        makeEuNode({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'Stale/Diverged', tone: 'danger' },
          bottomPill: 'diverged v2b'
        })
      ];

      edges = [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', bidirectional: true },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', style: 'severed', label: 'PARTITION!' }
      ];

      flows = [
        { id: 'sb-us', edgeIds: ['us-c-db'], kind: 'request', ratePerSec: 0.9 },
        { id: 'sb-eu', edgeIds: ['eu-c-db'], kind: 'compensate', ratePerSec: 0.9, phaseOffset: 0.3 },
        { id: 'sb-cut', edgeIds: ['us-eu-repl'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.5, phaseOffset: 0.6 }
      ];

      metrics = [
        { id: 'write-lat', label: 'WRITE LATENCY', value: `${localWriteMs} ms`, tone: 'good' },
        { id: 'availability', label: 'AVAILABILITY', value: '100% (Both)', tone: 'good' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'Stale/Diverged', tone: 'bad' },
        { id: 'mode-tag', label: 'PACELC MODE', value: `${modeTag} · Split`, tone: 'bad' }
      ];
    }
  } else if (elsePolicy === 'ec') {
    // Healthy network + EC (Sync cross-region)
    const syncWriteMs = localWriteMs + regionRttMs;
    const latTone = syncWriteMs <= 60 ? 'good' : syncWriteMs <= 120 ? 'warn' : 'bad';
    const slowWarn = regionRttMs >= 120;

    nodes = [
      makeUsClient({
        tone: slowWarn ? 'amber' : 'blue',
        status: slowWarn ? 'warning' : 'healthy',
        badge: { text: `${syncWriteMs} ms write`, tone: slowWarn ? 'warn' : 'ok' },
        bottomPill: '200 OK'
      }),
      makeEuClient({
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'fresh read ✓', tone: 'ok' },
        bottomPill: '200 OK'
      }),
      makeUsNode({
        tone: 'violet',
        status: slowWarn ? 'warning' : 'healthy',
        badge: { text: '200 OK', tone: slowWarn ? 'warn' : 'ok' },
        bottomPill: `waits ${regionRttMs} ms`
      }),
      makeEuNode({
        tone: 'violet',
        status: 'healthy',
        badge: { text: '200 OK', tone: 'ok' },
        bottomPill: 'in sync ✓'
      })
    ];

    edges = [
      { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
      { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', bidirectional: true },
      { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', bidirectional: true, label: `sync ${regionRttMs} ms` }
    ];

    flows = [
      {
        id: 'sb-us',
        edgeIds: ['us-c-db', 'us-eu-repl'],
        kind: slowWarn ? 'heavy' : 'request',
        ratePerSec: Math.max(0.4, 1.15 - regionRttMs / 260)
      },
      { id: 'sb-eu', edgeIds: ['eu-c-db'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.4 }
    ];

    metrics = [
      { id: 'write-lat', label: 'WRITE LATENCY', value: `${syncWriteMs} ms`, tone: latTone },
      { id: 'availability', label: 'AVAILABILITY', value: '100% (Both)', tone: 'good' },
      { id: 'consistency', label: 'CONSISTENCY', value: 'Linearizable', tone: 'good' },
      { id: 'mode-tag', label: 'PACELC MODE', value: `${modeTag} · Healthy`, tone: 'good' }
    ];
  } else {
    // Healthy network + EL (Fast async)
    nodes = [
      makeUsClient({
        tone: 'green',
        status: 'healthy',
        badge: { text: `${localWriteMs} ms write`, tone: 'ok' },
        bottomPill: '200 OK'
      }),
      makeEuClient({
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'fast local read', tone: 'ok' },
        bottomPill: '200 OK'
      }),
      makeUsNode({
        tone: 'teal',
        status: 'healthy',
        badge: { text: '200 OK', tone: 'ok' },
        bottomPill: 'async queue'
      }),
      makeEuNode({
        tone: 'teal',
        status: regionRttMs >= 140 ? 'warning' : 'healthy',
        badge: { text: '200 OK', tone: regionRttMs >= 140 ? 'warn' : 'ok' },
        bottomPill: `${lagMs} ms lag`
      })
    ];

    edges = [
      { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
      { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', bidirectional: true },
      { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', style: 'dashed', label: `async ${regionRttMs} ms` }
    ];

    flows = [
      { id: 'sb-us', edgeIds: ['us-c-db'], kind: 'request', ratePerSec: 1.05 },
      { id: 'sb-repl', edgeIds: ['us-eu-repl'], kind: 'event', ratePerSec: Math.max(0.45, 1.0 - regionRttMs / 320), phaseOffset: 0.25 },
      { id: 'sb-eu', edgeIds: ['eu-c-db'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.5 }
    ];

    metrics = [
      { id: 'write-lat', label: 'WRITE LATENCY', value: `${localWriteMs} ms`, tone: 'good' },
      { id: 'availability', label: 'AVAILABILITY', value: '100% (Both)', tone: 'good' },
      { id: 'consistency', label: 'CONSISTENCY', value: `Eventual (${lagMs} ms)`, tone: 'warn' },
      { id: 'mode-tag', label: 'PACELC MODE', value: `${modeTag} · Healthy`, tone: 'good' }
    ];
  }

  return { nodes, edges, flows, metrics };
}

export const CAP_PACELC_DIAGRAM: LessonDiagramSpec = {
  slug: 'cap-pacelc',
  legend: ['request', 'heavy', 'response', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Toggle a cross-region network partition, switch CP vs AP and EL vs EC policies, and adjust inter-region RTT.',
    initialState: {
      partitioned: false,
      partitionPolicy: 'cp',
      elsePolicy: 'ec',
      regionRttMs: 100
    },
    controls: [
      {
        id: 'partitioned',
        kind: 'toggle',
        label: 'Network Partition',
        defaultValue: false
      },
      {
        id: 'partitionPolicy',
        kind: 'select',
        label: 'Partition Policy (P)',
        options: [
          { value: 'cp', label: 'CP (Reject Minority)' },
          { value: 'ap', label: 'AP (Serve Both)' }
        ],
        defaultValue: 'cp'
      },
      {
        id: 'elsePolicy',
        kind: 'select',
        label: 'Normal Policy (E)',
        options: [
          { value: 'el', label: 'EL (Fast Async)' },
          { value: 'ec', label: 'EC (Sync Cross-Region)' }
        ],
        defaultValue: 'ec'
      },
      {
        id: 'regionRttMs',
        kind: 'slider',
        label: 'Region RTT',
        min: 20,
        max: 200,
        step: 20,
        unit: 'ms',
        defaultValue: 100
      }
    ],
    computeScene: computeCapSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Why replicate
    {
      step: 1,
      shortLabel: 'Why replicate',
      badge: 'PROBLEM',
      title: 'A single-region database is slow globally and a SPOF',
      summary: [
        'One primary database in US-East serves both American and European traffic — EU users pay a 140 ms cross-ocean round trip on every query.',
        'Worse, if US-East loses power or fiber, the entire global service goes dark at once.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'A single non-replicated database feels "consistent and available" only until that one region fails or cross-ocean latency breaks your SLO.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'write-lat', label: 'EU LATENCY', value: '140 ms', tone: 'bad' },
        { id: 'availability', label: 'AVAILABILITY', value: 'Single SPOF', tone: 'bad' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'Strong (1 DB)', tone: 'good' },
        { id: 'mode-tag', label: 'TOPOLOGY', value: 'Single region', tone: 'neutral' }
      ],
      nodes: [
        makeUsClient({
          badge: { text: '12 ms local', tone: 'ok' },
          bottomPill: 'US-East'
        }),
        makeEuClient({
          tone: 'amber',
          status: 'warning',
          badge: { text: '140 ms RTT!', tone: 'danger' },
          bottomPill: 'EU-West'
        }),
        makeUsNode({
          label: 'Primary\nUS-East',
          status: 'warning',
          badge: { text: 'single point of failure', tone: 'danger' },
          bottomPill: 'only copy'
        })
      ],
      edges: [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'us-db', bidirectional: true, label: '140 ms ocean RTT' }
      ],
      flows: [
        { id: 's1-us', edgeIds: ['us-c-db'], kind: 'request', ratePerSec: 0.95 },
        { id: 's1-eu', edgeIds: ['eu-c-db'], kind: 'heavy', ratePerSec: 0.45, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — SOLUTION: Two replicas
    {
      step: 2,
      shortLabel: 'Two replicas',
      badge: 'SOLUTION',
      title: 'Two replicas create the comfortable illusion of "CA"',
      summary: [
        'We place Node A in US-East and Node B in EU-West, replicating state across regions so every user talks to a nearby node.',
        'While the inter-region network stays healthy, both regions answer fast and agree on the exact same balance ($50) — making "CA" look achievable.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'When no partition exists, you do not have to choose between Consistency and Availability — CAP has not been triggered yet.'
      },
      changes: [
        { op: '+', text: 'Node B replica deployed in EU-West' },
        { op: '+', text: 'Cross-region replication link US ↔ EU' },
        { op: '~', text: 'EU local read latency: 140 ms → 12 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-lat', label: 'LOCAL READ', value: '12 ms', tone: 'good' },
        { id: 'availability', label: 'AVAILABILITY', value: 'Both regions', tone: 'good' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'In sync ($50)', tone: 'good' },
        { id: 'mode-tag', label: 'STATE', value: 'Healthy (C+A)', tone: 'good' }
      ],
      nodes: [
        makeUsClient({
          badge: { text: '12 ms local', tone: 'ok' },
          bottomPill: 'reads $50'
        }),
        makeEuClient({
          badge: { text: '12 ms local', tone: 'ok' },
          bottomPill: 'reads $50'
        }),
        makeUsNode({
          badge: { text: 'bal = $50', tone: 'ok' },
          bottomPill: 'synced ✓'
        }),
        makeEuNode({
          badge: { text: 'bal = $50', tone: 'ok' },
          bottomPill: 'synced ✓'
        })
      ],
      edges: [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', bidirectional: true },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', bidirectional: true, label: 'healthy sync' }
      ],
      flows: [
        { id: 's2-us', edgeIds: ['us-c-db'], kind: 'request', ratePerSec: 0.9 },
        { id: 's2-eu', edgeIds: ['eu-c-db'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.25 },
        { id: 's2-repl', edgeIds: ['us-eu-repl'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.5 }
      ]
    },

    // STEP 3 — PROBLEM: Network split
    {
      step: 3,
      shortLabel: 'Network split',
      badge: 'PROBLEM',
      title: 'The fiber link drops — Partition (P) is not a choice',
      summary: [
        'A subsea cable cut or BGP flap severs traffic between US-East and EU-West. Both nodes remain alive and reachable by their local clients, yet cannot talk to each other.',
        'Because networks always fail eventually, you cannot opt out of P — your system must decide beforehand how to behave when a split hits.'
      ],
      callout: {
        kind: 'warn',
        label: 'CAP reality check',
        text: 'There is no "CA" distributed database in production: "pick 2 of 3" really means "when P happens, choose C or A."'
      },
      changes: [
        { op: '-', text: 'Cross-region US ↔ EU replication link severed' },
        { op: '~', text: 'Cluster split: both nodes alive, zero sync' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-lat', label: 'WAN LINK', value: 'Severed!', tone: 'bad' },
        { id: 'availability', label: 'NODES UP', value: '2 / 2 alive', tone: 'warn' },
        { id: 'consistency', label: 'SYNC STATE', value: 'Blocked', tone: 'bad' },
        { id: 'mode-tag', label: 'CAP CHOICE', value: 'C or A?', tone: 'warn' }
      ],
      nodes: [
        makeUsClient({
          tone: 'amber',
          badge: { text: 'writes $50→$0', tone: 'warn' },
          bottomPill: 'reaches Node A'
        }),
        makeEuClient({
          tone: 'amber',
          badge: { text: 'reads balance', tone: 'warn' },
          bottomPill: 'reaches Node B'
        }),
        makeUsNode({
          status: 'warning',
          badge: { text: 'alive · isolated', tone: 'warn' },
          bottomPill: 'cannot reach B'
        }),
        makeEuNode({
          status: 'warning',
          badge: { text: 'alive · isolated', tone: 'warn' },
          bottomPill: 'cannot reach A'
        }),
        {
          id: 'split-card',
          kind: 'callout-card',
          label: 'CAP Dilemma',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'Both nodes are UP for local users' },
            { text: 'Inter-region link is completely cut' },
            { text: 'Choose now: C (fence) or A (diverge)!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'us-c-db', from: 'us-client', to: 'us-db' },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db' },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', style: 'severed', label: 'PARTITION!' }
      ],
      flows: [
        { id: 's3-us', edgeIds: ['us-c-db'], kind: 'request', ratePerSec: 0.8 },
        { id: 's3-eu', edgeIds: ['eu-c-db'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.3 },
        { id: 's3-cut', edgeIds: ['us-eu-repl'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.5 }
      ]
    },

    // STEP 4 — TRADE-OFF: Choose CP
    {
      step: 4,
      shortLabel: 'Choose CP',
      badge: 'TRADE-OFF',
      title: 'Choose CP: preserve linearizability, reject the minority',
      summary: [
        'Client US debits $50 → $0 on Node A (which holds the majority quorum). Node B in EU cannot reach quorum, so it refuses requests with HTTP 503 rather than return stale data.',
        'Linearizability stays unbroken — no user ever sees phantom money — at the cost of availability on the minority side of the split.'
      ],
      callout: {
        kind: 'tip',
        label: 'When CP wins',
        text: 'Choose CP for ledgers, payments, inventory reservations, and distributed locks — refusing an operation beats corrupting money.'
      },
      changes: [
        { op: '+', text: 'Quorum fencing on isolated minority (Node B → 503)' },
        { op: '~', text: 'Consistency: linearizable · EU availability: 0%' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-lat', label: 'US-EAST', value: '200 OK', tone: 'good' },
        { id: 'availability', label: 'EU-WEST', value: '503 Fenced', tone: 'bad' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'Linearizable', tone: 'good' },
        { id: 'mode-tag', label: 'CAP MODE', value: 'CP', tone: 'neutral' }
      ],
      nodes: [
        makeUsClient({
          tone: 'green',
          badge: { text: '200 OK ($0)', tone: 'ok' },
          bottomPill: 'majority side'
        }),
        makeEuClient({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '503 Unavailable', tone: 'danger' },
          bottomPill: 'request refused'
        }),
        makeUsNode({
          tone: 'green',
          status: 'healthy',
          badge: { text: 'bal = $0 ✓', tone: 'ok' },
          bottomPill: 'quorum leader'
        }),
        makeEuNode({
          tone: 'stone',
          status: 'draining',
          badge: { text: '503 Fenced', tone: 'danger' },
          bottomPill: 'no quorum'
        })
      ],
      edges: [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', style: 'dashed' },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', style: 'severed', label: 'no quorum link' }
      ],
      flows: [
        { id: 's4-us', edgeIds: ['us-c-db'], kind: 'response', ratePerSec: 0.9 },
        { id: 's4-eu', edgeIds: ['eu-c-db'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.85, phaseOffset: 0.3 },
        { id: 's4-cut', edgeIds: ['us-eu-repl'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.5, phaseOffset: 0.6 }
      ]
    },

    // STEP 5 — TRADE-OFF: Choose AP
    {
      step: 5,
      shortLabel: 'Choose AP',
      badge: 'TRADE-OFF',
      title: 'Choose AP: both sides serve 200 OK, but state diverges',
      summary: [
        'Under AP, both Node A and Node B keep answering 200 OK during the partition. Client US withdraws $50 → $0, while Client EU still reads stale $50 — or even writes a conflicting update!',
        'Uptime stays at 100%, but the two replicas now hold conflicting timelines that must be reconciled once the link heals.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'AP does not magically merge conflicts — after the partition heals, naive Last-Write-Wins (LWW) silently drops concurrent writes.'
      },
      changes: [
        { op: '~', text: 'EU-West availability: 503 Fenced → 200 OK (stale)' },
        { op: '~', text: 'Consistency: Linearizable → Diverged ($0 vs $50)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-lat', label: 'US-EAST', value: '200 OK', tone: 'good' },
        { id: 'availability', label: 'EU-WEST', value: '200 OK', tone: 'good' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'Diverged!', tone: 'bad' },
        { id: 'mode-tag', label: 'CAP MODE', value: 'AP', tone: 'warn' }
      ],
      nodes: [
        makeUsClient({
          tone: 'green',
          badge: { text: '200 OK ($0)', tone: 'ok' },
          bottomPill: 'writes $50→$0'
        }),
        makeEuClient({
          tone: 'amber',
          status: 'warning',
          badge: { text: '200 OK (stale!)', tone: 'warn' },
          bottomPill: 'reads $50!'
        }),
        makeUsNode({
          status: 'warning',
          badge: { text: 'bal = $0', tone: 'warn' },
          bottomPill: 'diverged v2a'
        }),
        makeEuNode({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'bal = $50!', tone: 'danger' },
          bottomPill: 'diverged v2b'
        })
      ],
      edges: [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', bidirectional: true },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', style: 'severed', label: 'diverged state!' }
      ],
      flows: [
        { id: 's5-us', edgeIds: ['us-c-db'], kind: 'request', ratePerSec: 0.9 },
        { id: 's5-eu', edgeIds: ['eu-c-db'], kind: 'compensate', ratePerSec: 0.9, phaseOffset: 0.3 },
        { id: 's5-cut', edgeIds: ['us-eu-repl'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.5, phaseOffset: 0.6 }
      ]
    },

    // STEP 6 — INSIGHT: CP vs AP nuance
    {
      step: 6,
      shortLabel: 'CP vs AP nuance',
      badge: 'INSIGHT',
      title: 'CP vs AP is a per-operation choice, not a database label',
      summary: [
        'Real platforms rarely make one blanket CAP choice. Inside the same storefront, payments and ledger debits enforce CP while shopping carts and product catalogs run AP.',
        'When a partition heals, AP paths rely on explicit reconciliation — CRDTs (add-wins sets), domain merge rules, or version vectors — instead of blind overwrites.'
      ],
      callout: {
        kind: 'insight',
        label: 'Kleppmann’s rule',
        text: 'Avoid stamping whole databases as "CP" or "AP" — consistency guarantees depend on your quorum settings, read preference, and exact endpoint.'
      },
      changes: [
        { op: '+', text: 'Per-operation Policy Router splitting CP vs AP paths' },
        { op: '+', text: 'Explicit conflict healing (CRDT / business merge)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-lat', label: 'LEDGER', value: 'CP (exact)', tone: 'good' },
        { id: 'availability', label: 'CART / VIEWS', value: 'AP (always on)', tone: 'good' },
        { id: 'consistency', label: 'HEAL MERGE', value: 'CRDT / Biz', tone: 'good' },
        { id: 'mode-tag', label: 'GRANULARITY', value: 'Per operation', tone: 'good' }
      ],
      nodes: [
        {
          id: 'api',
          kind: 'server',
          label: 'Store\nAPI',
          pos: POS.apiLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'one platform', tone: 'neutral' },
          bottomPill: 'mixed SLOs'
        },
        {
          id: 'router',
          kind: 'gateway',
          label: 'Policy\nRouter',
          pos: POS.routerMid,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'per-operation', tone: 'ok' },
          bottomPill: 'not per-DB!'
        },
        {
          id: 'cp-store',
          kind: 'database',
          label: 'Ledger\n(CP)',
          pos: POS.storeTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '503 on split', tone: 'ok' },
          bottomPill: 'no double-spend'
        },
        {
          id: 'ap-store',
          kind: 'database',
          label: 'Cart &\nCatalog',
          pos: POS.storeBot,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '200 OK always', tone: 'ok' },
          bottomPill: 'CRDT / merge'
        }
      ],
      edges: [
        { id: 'api-router', from: 'api', to: 'router' },
        { id: 'router-cp', from: 'router', to: 'cp-store', label: 'CP · Payments' },
        { id: 'router-ap', from: 'router', to: 'ap-store', label: 'AP · Cart' }
      ],
      flows: [
        { id: 's6-cp', edgeIds: ['api-router', 'router-cp'], kind: 'request', ratePerSec: 0.75 },
        { id: 's6-ap', edgeIds: ['api-router', 'router-ap'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.4 }
      ]
    },

    // STEP 7 — PROBLEM: Healthy network latency
    {
      step: 7,
      shortLabel: 'Healthy network',
      badge: 'PROBLEM',
      title: '99.95% of the time there is NO partition — why is it slow?',
      summary: [
        'Partitions are rare, yet a geo-replicated strongly consistent store still takes ~150 ms per write on a perfectly healthy network.',
        'To guarantee every region reads fresh data, Node A must wait for a full cross-ocean ACK from Node B before replying — and CAP says nothing about this normal-operation cost!'
      ],
      callout: {
        kind: 'warn',
        label: 'CAP’s blind spot',
        text: 'CAP only describes behavior during a network partition — it ignores the everyday speed-of-light latency tax paid on every healthy write.'
      },
      changes: [
        { op: '+', text: 'Network healed (zero partitions, 99.95% of year)' },
        { op: '~', text: 'Sync cross-region writes still stall at 150 ms' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-lat', label: 'WRITE LATENCY', value: '150 ms', tone: 'bad' },
        { id: 'availability', label: 'PARTITION', value: 'None (99.95%)', tone: 'good' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'Strong sync', tone: 'good' },
        { id: 'mode-tag', label: 'CAP SAYS', value: 'Nothing!', tone: 'warn' }
      ],
      nodes: [
        makeUsClient({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'waits 150 ms!', tone: 'danger' },
          bottomPill: 'sync write'
        }),
        makeEuClient({
          badge: { text: 'reads $0 ✓', tone: 'ok' },
          bottomPill: 'fresh data'
        }),
        makeUsNode({
          status: 'warning',
          badge: { text: 'blocks for ACK', tone: 'warn' },
          bottomPill: 'holds client'
        }),
        makeEuNode({
          badge: { text: 'commits + ACK', tone: 'ok' },
          bottomPill: '140 ms away'
        })
      ],
      edges: [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', bidirectional: true },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', bidirectional: true, label: 'sync WAN: 140 ms' }
      ],
      flows: [
        { id: 's7-write', edgeIds: ['us-c-db', 'us-eu-repl'], kind: 'heavy', ratePerSec: 0.5 },
        { id: 's7-read', edgeIds: ['eu-c-db'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.4 }
      ]
    },

    // STEP 8 — SOLUTION: PACELC
    {
      step: 8,
      shortLabel: 'PACELC',
      badge: 'SOLUTION',
      title: 'PACELC: if Partition → A vs C; Else → Latency vs Consistency',
      summary: [
        'Daniel Abadi’s PACELC theorem extends CAP to everyday life: if a Partition occurs, trade Availability vs Consistency; Else (healthy network), trade Latency vs Consistency.',
        'Replicating synchronously across regions buys strong consistency (EC) at the price of WAN RTT; replicating asynchronously buys low latency (EL) with brief replica lag.'
      ],
      callout: {
        kind: 'tip',
        label: 'Interview upgrade',
        text: 'When an interviewer asks about CAP, immediately add the ELC half — normal-state latency vs consistency shapes 99.95% of your users’ experience.'
      },
      changes: [
        { op: '+', text: 'P branch (CAP): Partition → Availability vs Consistency' },
        { op: '+', text: 'E branch (PACELC): Else → Latency vs Consistency' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-lat', label: 'IF PARTITION', value: 'A vs C', tone: 'warn' },
        { id: 'availability', label: 'ELSE (HEALTHY)', value: 'L vs C', tone: 'good' },
        { id: 'consistency', label: 'ASYNC (EL)', value: '~12 ms write', tone: 'good' },
        { id: 'mode-tag', label: 'SYNC (EC)', value: 'RTT + local', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'pacelc-root',
          kind: 'orchestrator',
          label: 'Replicated\nStore',
          pos: POS.pacelcRoot,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'PACELC rule', tone: 'ok' },
          bottomPill: '2 trade-offs'
        },
        {
          id: 'branch-p',
          kind: 'gateway',
          label: 'If P\nPartition',
          pos: POS.branchP,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'link severed', tone: 'danger' }
        },
        {
          id: 'branch-e',
          kind: 'gateway',
          label: 'Else E\nHealthy',
          pos: POS.branchE,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '99.95% of time', tone: 'ok' }
        },
        {
          id: 'choice-p',
          kind: 'database',
          label: 'A vs C',
          pos: POS.choiceP,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'PA or PC', tone: 'warn' },
          bottomPill: 'serve vs fence'
        },
        {
          id: 'choice-e',
          kind: 'database',
          label: 'L vs C',
          pos: POS.choiceE,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'EL or EC', tone: 'ok' },
          bottomPill: 'fast vs sync'
        }
      ],
      edges: [
        { id: 'root-p', from: 'pacelc-root', to: 'branch-p', style: 'dashed', label: 'network split' },
        { id: 'root-e', from: 'pacelc-root', to: 'branch-e', label: 'normal ops' },
        { id: 'p-ac', from: 'branch-p', to: 'choice-p', label: 'CAP' },
        { id: 'e-lc', from: 'branch-e', to: 'choice-e', label: 'steady state' }
      ],
      flows: [
        { id: 's8-p', edgeIds: ['root-p', 'p-ac'], kind: 'compensate', ratePerSec: 0.55 },
        { id: 's8-e', edgeIds: ['root-e', 'e-lc'], kind: 'request', ratePerSec: 0.95, phaseOffset: 0.3 }
      ]
    },

    // STEP 9 — INSIGHT: Real systems
    {
      step: 9,
      shortLabel: 'Real systems',
      badge: 'INSIGHT',
      title: 'Mapping real production databases onto PACELC',
      summary: [
        'Each quadrant represents a concrete engineering bet: PC/EC (Spanner, etcd, Raft/Zeebe) prioritizes correctness everywhere; PA/EL (Cassandra ONE, DynamoDB eventual) prioritizes speed and uptime.',
        'Hybrid systems like MongoDB (PA/EC tunable) and Yahoo PNUTS (PC/EL) split their preference between fault mode and steady state.'
      ],
      callout: {
        kind: 'insight',
        label: 'Tunable knobs matter',
        text: 'Cassandra with QUORUM reads + writes behaves closer to PC/EC, while DynamoDB offers per-request ConsistentRead=true on top of a PA/EL default.'
      },
      completedObjectives: [0, 1],
      metrics: [
        { id: 'write-lat', label: 'PC / EC', value: 'Spanner · etcd', tone: 'neutral' },
        { id: 'availability', label: 'PA / EL', value: 'Cassandra · DDB', tone: 'good' },
        { id: 'consistency', label: 'PA / EC', value: 'MongoDB', tone: 'warn' },
        { id: 'mode-tag', label: 'PC / EL', value: 'Yahoo PNUTS', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'card-pcec',
          kind: 'callout-card',
          label: 'PC / EC — Strict',
          pos: POS.cardTL,
          cardLines: [
            { text: 'Spanner, etcd, Raft / Zeebe', highlight: true },
            { text: 'Split: fence minority (503)' },
            { text: 'Healthy: sync quorum (~120ms)' }
          ]
        },
        {
          id: 'card-pael',
          kind: 'callout-card',
          label: 'PA / EL — Fast & Always On',
          pos: POS.cardTR,
          cardLines: [
            { text: 'Cassandra (ONE), DynamoDB (EC)', highlight: true },
            { text: 'Split: both sides serve (200)' },
            { text: 'Healthy: local write (~10ms)' }
          ]
        },
        {
          id: 'card-paec',
          kind: 'callout-card',
          label: 'PA / EC — Tunable Quorum',
          pos: POS.cardBL,
          cardLines: [
            { text: 'MongoDB (default / tunable)', highlight: true },
            { text: 'Split: prefer read availability' },
            { text: 'Healthy: primary / majority sync' }
          ]
        },
        {
          id: 'card-pcel',
          kind: 'callout-card',
          label: 'PC / EL — Async Mastered',
          pos: POS.cardBR,
          cardLines: [
            { text: 'Yahoo PNUTS (record master)', highlight: true },
            { text: 'Split: refuse writes w/o master' },
            { text: 'Healthy: fast local async reads' }
          ]
        }
      ],
      edges: [],
      flows: []
    },

    // STEP 10 — PLAYGROUND: Sandbox
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: break the link and tune CAP & PACELC live',
      summary: [
        'Flip Network Partition to sever the US ↔ EU link and compare CP (503 Fenced) against AP (Stale/Diverged) under identical traffic.',
        'Heal the partition and switch between EL (fast async) and EC (sync cross-region) while sliding Region RTT from 20 ms to 200 ms.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'P is mandatory in distributed networks · pick CP vs AP per operation · evaluate EL vs EC for the 99.95% healthy state · plan conflict reconciliation before choosing AP.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'write-lat', label: 'WRITE LATENCY', value: '112 ms', tone: 'warn' },
        { id: 'availability', label: 'AVAILABILITY', value: '100% (Both)', tone: 'good' },
        { id: 'consistency', label: 'CONSISTENCY', value: 'Linearizable', tone: 'good' },
        { id: 'mode-tag', label: 'PACELC MODE', value: 'PC/EC · Healthy', tone: 'good' }
      ],
      nodes: [
        makeUsClient({
          tone: 'blue',
          status: 'healthy',
          badge: { text: '112 ms write', tone: 'ok' },
          bottomPill: '200 OK'
        }),
        makeEuClient({
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'fresh read ✓', tone: 'ok' },
          bottomPill: '200 OK'
        }),
        makeUsNode({
          tone: 'violet',
          status: 'healthy',
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'waits 100 ms'
        }),
        makeEuNode({
          tone: 'violet',
          status: 'healthy',
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'in sync ✓'
        })
      ],
      edges: [
        { id: 'us-c-db', from: 'us-client', to: 'us-db', bidirectional: true },
        { id: 'eu-c-db', from: 'eu-client', to: 'eu-db', bidirectional: true },
        { id: 'us-eu-repl', from: 'us-db', to: 'eu-db', bidirectional: true, label: 'sync 100 ms' }
      ],
      flows: [
        { id: 'sb-us', edgeIds: ['us-c-db', 'us-eu-repl'], kind: 'request', ratePerSec: 0.77 },
        { id: 'sb-eu', edgeIds: ['eu-c-db'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.4 }
      ]
    }
  ]
};
