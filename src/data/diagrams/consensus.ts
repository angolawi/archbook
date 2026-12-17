import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Isometric coordinates projected into DiagramStage viewBox="-415 -220 830 440"
// via isoToScreen: x = (gx - gy) * 44, y = (gx + gy) * 23.
// Every simultaneous pair of nodes is spaced >= 3.8 grid units apart so badges,
// meters, and bottomPills never collide.
const POS = {
  // Centered 3-node triangle (Steps 1-4, 8)
  triTop: { gx: -2.4, gy: -2.4 }, // screen: (0, -110)
  triLeft: { gx: -0.2, gy: 4.0 }, // screen: (-185, +87)
  triRight: { gx: 4.0, gy: -0.2 }, // screen: (+185, +87)

  // Symmetric 4-node diamond (Steps 6-7)
  quadTL: { gx: -3.8, gy: -0.4 }, // screen: (-150, -97)
  quadTR: { gx: -0.4, gy: -3.8 }, // screen: (+150, -97)
  quadBL: { gx: 0.5, gy: 3.9 }, // screen: (-150, +101)
  quadBR: { gx: 3.9, gy: 0.5 }, // screen: (+150, +101)

  // 5-node network partition: 2 minority (left) vs 3 majority (right) (Step 9)
  pMinTop: { gx: -5.0, gy: 0.4 }, // screen: (-238, -106)
  pMinBot: { gx: -0.7, gy: 4.7 }, // screen: (-238, +92)
  pMajTop: { gx: -1.4, gy: -3.2 }, // screen: (+79, -106)
  pMajMid: { gx: 3.1, gy: -3.3 }, // screen: (+282, -5)
  pMajBot: { gx: 2.9, gy: 1.1 }, // screen: (+79, +92)

  // Step 10 comparison (2f + 1 sizing)
  c3: { gx: -4.6, gy: 0.4 }, // screen: (-220, -97)
  c4: { gx: 0.4, gy: -4.6 }, // screen: (+220, -97)
  c5: { gx: -0.3, gy: 4.7 }, // screen: (-220, +101)
  cCard: { gx: 4.5, gy: 0.1 }, // screen: (+194, +106)

  // Client + 3-node / 5-node cluster (Step 5 & Sandbox)
  client: { gx: -3.7, gy: 3.7 }, // screen: (-326, 0)
  sb3N1: { gx: -1.6, gy: -2.8 }, // screen: (+53, -101)
  sb3N2: { gx: 2.3, gy: 1.9 }, // screen: (+18, +97)
  sb3N3: { gx: 3.3, gy: -3.3 }, // screen: (+290, 0)

  sb5N1: { gx: -3.2, gy: -1.6 }, // screen: (-70, -110)
  sb5N2: { gx: 1.5, gy: 3.1 }, // screen: (-70, +106)
  sb5N3: { gx: -0.5, gy: -4.3 }, // screen: (+167, -110)
  sb5N4: { gx: 3.8, gy: -3.8 }, // screen: (+334, 0)
  sb5N5: { gx: 4.2, gy: 0.4 } // screen: (+167, +106)
};

function computeConsensusSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const clusterSize = String(state.clusterSize ?? '3') === '5' ? 5 : 3;
  const majority = Math.floor(clusterSize / 2) + 1;
  const partitionLeader = Boolean(state.partitionLeader ?? false);

  const killedFromControl = Array.isArray(state.kill) ? (state.kill as string[]) : [];
  const killedFromClick = Array.isArray(state.killedNodes) ? (state.killedNodes as string[]) : [];
  const killed = new Set<string>([...killedFromControl, ...killedFromClick]);

  const allIds = clusterSize === 5 ? ['n1', 'n2', 'n3', 'n4', 'n5'] : ['n1', 'n2', 'n3'];
  const posById: Record<string, { gx: number; gy: number }> =
    clusterSize === 5
      ? {
          n1: POS.sb5N1,
          n2: POS.sb5N2,
          n3: POS.sb5N3,
          n4: POS.sb5N4,
          n5: POS.sb5N5
        }
      : {
          n1: POS.sb3N1,
          n2: POS.sb3N2,
          n3: POS.sb3N3
        };

  const n1Isolated = partitionLeader && !killed.has('n1');
  const mainAliveIds = allIds.filter((id) => !killed.has(id) && !(partitionLeader && id === 'n1'));
  const mainAliveCount = mainAliveIds.length;
  const hasQuorum = mainAliveCount >= majority;

  const activeLeaderId = hasQuorum ? mainAliveIds[0] : null;

  let term = 2;
  if (!hasQuorum) {
    term = 3;
  } else if (activeLeaderId === 'n1') {
    term = 2;
  } else if (activeLeaderId === 'n2') {
    term = 3;
  } else if (activeLeaderId === 'n3') {
    term = 4;
  } else {
    term = 5;
  }

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'client',
      kind: 'client',
      label: 'Client',
      pos: POS.client,
      tone: hasQuorum ? 'teal' : 'rose',
      status: hasQuorum ? 'healthy' : 'overloaded',
      badge: hasQuorum
        ? { text: 'Committed', tone: 'ok' }
        : { text: 'Blocked!', tone: 'danger' },
      bottomPill: hasQuorum ? 'SET x = 42' : 'no quorum!'
    }
  ];

  for (const id of allIds) {
    const num = id.slice(1);
    const label = `Node ${num}`;
    const isDead = killed.has(id);
    const isIsolated = id === 'n1' && n1Isolated;
    const isLeader = id === activeLeaderId;

    if (isDead) {
      nodes.push({
        id,
        kind: 'server',
        label,
        pos: posById[id],
        tone: 'stone',
        status: 'down',
        badge: { text: 'Down', tone: 'danger' },
        bottomPill: 'offline'
      });
    } else if (isIsolated) {
      nodes.push({
        id,
        kind: 'server',
        label,
        pos: posById[id],
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'Isolated', tone: 'danger' },
        bottomPill: `1/${clusterSize} blocked`
      });
    } else if (isLeader) {
      nodes.push({
        id,
        kind: 'orchestrator',
        label,
        pos: posById[id],
        tone: 'green',
        status: 'healthy',
        badge: { text: 'Leader', tone: 'ok' },
        bottomPill: `Term ${term} · commits`
      });
    } else if (hasQuorum) {
      nodes.push({
        id,
        kind: 'server',
        label,
        pos: posById[id],
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'Follower', tone: 'ok' },
        bottomPill: `Term ${term} · synced`
      });
    } else {
      nodes.push({
        id,
        kind: 'server',
        label,
        pos: posById[id],
        tone: 'amber',
        status: 'warning',
        badge: { text: 'Follower', tone: 'warn' },
        bottomPill: 'no quorum'
      });
    }
  }

  const edges: DiagramEdgeSpec[] = [];
  const flows: PacketFlowSpec[] = [];

  if (activeLeaderId) {
    edges.push({
      id: 'c-leader',
      from: 'client',
      to: activeLeaderId,
      bidirectional: true
    });
    flows.push({
      id: 'sb-client',
      edgeIds: ['c-leader'],
      kind: 'request',
      ratePerSec: 1.0
    });

    if (n1Isolated) {
      edges.push({
        id: 'leader-n1-cut',
        from: activeLeaderId,
        to: 'n1',
        style: 'severed',
        label: 'partition'
      });
      flows.push({
        id: 'sb-part-fail',
        edgeIds: ['leader-n1-cut'],
        kind: 'fail',
        ratePerSec: 0.65,
        failAtProgress: 0.5,
        phaseOffset: 0.25
      });
    }

    let phase = 0.15;
    for (const id of allIds) {
      if (id === activeLeaderId || (id === 'n1' && n1Isolated)) continue;
      const edgeId = `l-${id}`;
      if (killed.has(id)) {
        edges.push({
          id: edgeId,
          from: activeLeaderId,
          to: id,
          style: 'severed'
        });
      } else {
        edges.push({
          id: edgeId,
          from: activeLeaderId,
          to: id,
          bidirectional: true
        });
        flows.push({
          id: `sb-rep-${id}`,
          edgeIds: [edgeId],
          kind: 'event',
          ratePerSec: 0.85,
          phaseOffset: phase
        });
        phase = (phase + 0.25) % 1;
      }
    }
  } else {
    // Quorum lost — writes cannot commit anywhere
    const targetId = n1Isolated ? 'n1' : mainAliveIds[0] ?? 'n1';
    edges.push({
      id: 'c-blocked',
      from: 'client',
      to: targetId,
      style: 'severed'
    });
    flows.push({
      id: 'sb-blocked',
      edgeIds: ['c-blocked'],
      kind: 'fail',
      ratePerSec: 0.9,
      failAtProgress: 0.55
    });

    if (clusterSize === 3) {
      edges.push(
        { id: 'n1-n2-cut', from: 'n1', to: 'n2', style: 'severed' },
        { id: 'n2-n3-cut', from: 'n2', to: 'n3', style: 'severed' }
      );
    } else {
      edges.push(
        { id: 'n1-n2-cut', from: 'n1', to: 'n2', style: 'severed' },
        { id: 'n1-n3-cut', from: 'n1', to: 'n3', style: 'severed' },
        { id: 'n3-n4-cut', from: 'n3', to: 'n4', style: 'dashed' },
        { id: 'n4-n5-cut', from: 'n4', to: 'n5', style: 'dashed' }
      );
    }
  }

  const leaderMetricVal = activeLeaderId
    ? activeLeaderId === 'n1'
      ? 'Node 1'
      : `Node ${activeLeaderId.slice(1)} (promoted)`
    : 'None';

  const metrics: MetricCardSpec[] = [
    {
      id: 'quorum',
      label: 'QUORUM',
      value: `${mainAliveCount} / ${clusterSize} (need ${majority})`,
      tone: mainAliveCount === clusterSize ? 'good' : hasQuorum ? 'warn' : 'bad'
    },
    {
      id: 'writes',
      label: 'WRITES',
      value: hasQuorum ? 'Committed' : 'Blocked — no quorum!',
      tone: hasQuorum ? 'good' : 'bad'
    },
    {
      id: 'leader',
      label: 'LEADER',
      value: leaderMetricVal,
      tone: activeLeaderId === 'n1' ? 'good' : activeLeaderId ? 'warn' : 'bad'
    },
    {
      id: 'term',
      label: 'TERM',
      value: hasQuorum ? `Term ${term}` : `Term ${term} (stalled)`,
      tone: hasQuorum ? 'good' : 'bad'
    }
  ];

  return { nodes, edges, flows, metrics };
}

const SANDBOX_INITIAL_STATE: SandboxState = {
  clusterSize: '3',
  kill: [],
  partitionLeader: false
};

const STEP_11_INITIAL = computeConsensusSandbox(
  {} as LessonStepSpec,
  SANDBOX_INITIAL_STATE
);

export const CONSENSUS_DIAGRAM: LessonDiagramSpec = {
  slug: 'consensus',
  legend: ['request', 'event', 'health', 'fail'],
  sandbox: {
    hint: 'Resize the Raft cluster (3 vs 5 nodes), crash individual nodes, or isolate Leader N1 to observe quorum, Term bumps, and re-election.',
    initialState: SANDBOX_INITIAL_STATE,
    controls: [
      {
        id: 'clusterSize',
        kind: 'select',
        label: 'Cluster Size',
        defaultValue: '3',
        options: [
          { value: '3', label: '3 nodes (f=1)' },
          { value: '5', label: '5 nodes (f=2)' }
        ]
      },
      {
        id: 'kill',
        kind: 'node-kill',
        label: 'Crash Nodes',
        targets: [
          { id: 'n1', label: 'Kill Leader N1' },
          { id: 'n2', label: 'Kill Node N2' },
          { id: 'n3', label: 'Kill Node N3' }
        ]
      },
      {
        id: 'partitionLeader',
        kind: 'toggle',
        label: 'Partition Leader N1',
        defaultValue: false
      }
    ],
    computeScene: computeConsensusSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Who is leader?
    {
      step: 1,
      shortLabel: 'Who is leader?',
      badge: 'PROBLEM',
      title: 'Three nodes boot together — without consensus, they split-brain',
      summary: [
        'Three cluster nodes boot at once without an agreed leader-election protocol.',
        'Either nobody steps up (total outage) or two nodes both claim leadership and accept conflicting writes that silently diverge.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Hard-coding a static primary breaks the instant that host crashes or drops packets; clusters need automatic, quorum-backed leader election.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'term', label: 'TERM', value: 'none', tone: 'bad' },
        { id: 'leader', label: 'LEADER', value: '2 conflicting!', tone: 'bad' },
        { id: 'quorum', label: 'QUORUM', value: 'no agreement', tone: 'bad' },
        { id: 'writes', label: 'WRITES', value: 'Diverged!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'server',
          label: 'Node 1',
          pos: POS.triTop,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'I am leader!', tone: 'danger' },
          bottomPill: 'writes x = 10'
        },
        {
          id: 'n2',
          kind: 'server',
          label: 'Node 2',
          pos: POS.triLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'No, I lead!', tone: 'danger' },
          bottomPill: 'writes x = 99'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.triRight,
          tone: 'stone',
          status: 'warning',
          badge: { text: 'Confused', tone: 'warn' },
          bottomPill: 'who leads?'
        }
      ],
      edges: [
        { id: 'n1-n2', from: 'n1', to: 'n2', style: 'severed', label: 'conflict!' },
        { id: 'n1-n3', from: 'n1', to: 'n3', style: 'dashed' },
        { id: 'n2-n3', from: 'n2', to: 'n3', style: 'dashed' }
      ],
      flows: [
        { id: 's1-f1', edgeIds: ['n1-n2'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.55 },
        { id: 's1-f2', edgeIds: ['n1-n3'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.3 },
        { id: 's1-f3', edgeIds: ['n2-n3'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.65 }
      ]
    },

    // STEP 2 — SOLUTION: Raft roles
    {
      step: 2,
      shortLabel: 'Raft roles',
      badge: 'SOLUTION',
      title: 'Raft splits every node into Leader, Follower, or Candidate by Term',
      summary: [
        'Raft decomposes consensus into three roles — Follower, Candidate, and Leader — ordered by monotonically increasing Terms (Term 1, Term 2, …).',
        'Every node boots as a Follower with a randomized election timer; seeing any higher Term immediately forces a node to step down to Follower.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Terms act as Raft’s logical clock: at most one Leader can be elected per Term because each node casts at most one vote per Term.'
      },
      changes: [
        { op: '+', text: 'Three Raft roles: Follower, Candidate, Leader' },
        { op: '+', text: 'Monotonic Term numbers (Term 1, Term 2, …)' },
        { op: '~', text: 'Cluster state: split-brain → all boot as Followers' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 1', tone: 'neutral' },
        { id: 'leader', label: 'LEADER', value: 'none yet', tone: 'warn' },
        { id: 'quorum', label: 'QUORUM', value: '2 / 3 needed', tone: 'neutral' },
        { id: 'writes', label: 'WRITES', value: 'Waiting', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'server',
          label: 'Node 1',
          pos: POS.triTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower', tone: 'neutral' },
          bottomPill: 'Term 1 · 160ms'
        },
        {
          id: 'n2',
          kind: 'server',
          label: 'Node 2',
          pos: POS.triLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower', tone: 'neutral' },
          bottomPill: 'Term 1 · 240ms'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.triRight,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower', tone: 'neutral' },
          bottomPill: 'Term 1 · 290ms'
        }
      ],
      edges: [
        { id: 'n1-n2', from: 'n1', to: 'n2', style: 'dashed', bidirectional: true },
        { id: 'n1-n3', from: 'n1', to: 'n3', style: 'dashed', bidirectional: true },
        { id: 'n2-n3', from: 'n2', to: 'n3', style: 'dashed', bidirectional: true }
      ],
      flows: [
        { id: 's2-h1', edgeIds: ['n1-n2'], kind: 'health', ratePerSec: 0.45 },
        { id: 's2-h2', edgeIds: ['n1-n3'], kind: 'health', ratePerSec: 0.45, phaseOffset: 0.5 }
      ]
    },

    // STEP 3 — TECHNIQUE: Election
    {
      step: 3,
      shortLabel: 'Election',
      badge: 'TECHNIQUE',
      title: 'First timeout wins: RequestVote gathers a 2/3 majority in Term 2',
      summary: [
        'Node 1’s randomized 160 ms timer expires first — it increments to Term 2, becomes Candidate, votes for itself, and broadcasts RequestVote.',
        'Nodes 2 and 3 have not voted in Term 2 yet, so they grant their votes; reaching majority (2/3) immediately crowns Node 1 as Leader!'
      ],
      callout: {
        kind: 'tip',
        label: 'Why self-vote?',
        text: 'A Candidate always votes for itself first (1/3), so in a 3-node cluster just one peer’s VoteGranted completes the 2/3 quorum.'
      },
      changes: [
        { op: '+', text: 'Node 1 timeout fires at 160 ms → increments to Term 2' },
        { op: '+', text: 'RequestVote RPC broadcast + majority votes granted' },
        { op: '~', text: 'Node 1 role: Follower → Candidate → Leader' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 2', tone: 'good' },
        { id: 'leader', label: 'LEADER', value: 'Node 1 ✓', tone: 'good' },
        { id: 'quorum', label: 'VOTES', value: '3 / 3 (maj 2)', tone: 'good' },
        { id: 'writes', label: 'ELECTION', value: '~180 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'orchestrator',
          label: 'Node 1',
          pos: POS.triTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'Candidate → Leader', tone: 'ok' },
          bottomPill: 'Term 2 · 3/3 votes'
        },
        {
          id: 'n2',
          kind: 'server',
          label: 'Node 2',
          pos: POS.triLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'VoteGranted', tone: 'ok' },
          bottomPill: 'voted N1 · T2'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.triRight,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'VoteGranted', tone: 'ok' },
          bottomPill: 'voted N1 · T2'
        }
      ],
      edges: [
        { id: 'n1-n2', from: 'n1', to: 'n2', bidirectional: true, label: 'RequestVote' },
        { id: 'n1-n3', from: 'n1', to: 'n3', bidirectional: true, label: 'RequestVote' },
        { id: 'n2-n3', from: 'n2', to: 'n3', style: 'dashed' }
      ],
      flows: [
        { id: 's3-v1', edgeIds: ['n1-n2'], kind: 'event', ratePerSec: 0.9 },
        { id: 's3-v2', edgeIds: ['n1-n3'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.35 }
      ]
    },

    // STEP 4 — TECHNIQUE: Heartbeats
    {
      step: 4,
      shortLabel: 'Heartbeats',
      badge: 'TECHNIQUE',
      title: 'Periodic AppendEntries heartbeats hold authority for Term 2',
      summary: [
        'Leader Node 1 sends lightweight empty AppendEntries heartbeats every 50 ms — far shorter than the 150–300 ms election timeout.',
        'Each valid heartbeat resets Followers’ election timers so no peer starts a disruptive election while the Leader is healthy.'
      ],
      callout: {
        kind: 'tip',
        label: 'Timing invariant',
        text: 'Raft requires broadcastTime ≪ electionTimeout ≪ MTBF — keeping heartbeats 3–5× faster than timeouts prevents spurious leader churn.'
      },
      changes: [
        { op: '+', text: '50 ms AppendEntries heartbeats from Leader Node 1' },
        { op: '~', text: 'Follower election timers continuously reset' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 2', tone: 'good' },
        { id: 'leader', label: 'LEADER', value: 'Node 1', tone: 'good' },
        { id: 'quorum', label: 'QUORUM', value: '3 / 3 alive', tone: 'good' },
        { id: 'writes', label: 'HEARTBEAT', value: 'every 50 ms', tone: 'good' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'orchestrator',
          label: 'Node 1',
          pos: POS.triTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Leader (T2)', tone: 'ok' },
          bottomPill: 'heartbeat 50ms'
        },
        {
          id: 'n2',
          kind: 'server',
          label: 'Node 2',
          pos: POS.triLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower', tone: 'ok' },
          bottomPill: 'timer reset ✓'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.triRight,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower', tone: 'ok' },
          bottomPill: 'timer reset ✓'
        }
      ],
      edges: [
        { id: 'n1-n2', from: 'n1', to: 'n2', label: 'heartbeat 50ms' },
        { id: 'n1-n3', from: 'n1', to: 'n3', label: 'heartbeat 50ms' },
        { id: 'n2-n3', from: 'n2', to: 'n3', style: 'dashed' }
      ],
      flows: [
        { id: 's4-h1', edgeIds: ['n1-n2'], kind: 'health', ratePerSec: 1.0 },
        { id: 's4-h2', edgeIds: ['n1-n3'], kind: 'health', ratePerSec: 1.0, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — SOLUTION: Log replication
    {
      step: 5,
      shortLabel: 'Log replication',
      badge: 'SOLUTION',
      title: 'Leader commits SET x = 42 once a 2/3 majority persists the entry',
      summary: [
        'Client sends SET x = 42 to Leader Node 1, which appends the entry to its local uncommitted log and replicates it via AppendEntries.',
        'Once a strict majority (Node 1 + Node 2 = 2/3) fsyncs the entry, Node 1 commits it, applies x = 42, and returns 200 OK.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Because commits only wait for a majority (2/3), a single slow or GC-paused Follower never stalls client write latency.'
      },
      changes: [
        { op: '+', text: 'Client write SET x = 42 appended to Leader log' },
        { op: '+', text: 'AppendEntries replication + 2/3 majority commit' },
        { op: '~', text: 'Durability: committed entry survives any 1 node failure' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 2', tone: 'good' },
        { id: 'leader', label: 'LEADER', value: 'Node 1', tone: 'good' },
        { id: 'quorum', label: 'ACK QUORUM', value: '2 / 3 (committed)', tone: 'good' },
        { id: 'writes', label: 'WRITES', value: '200 OK ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Client',
          pos: POS.client,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '200 OK ✓', tone: 'ok' },
          bottomPill: 'SET x = 42'
        },
        {
          id: 'n1',
          kind: 'orchestrator',
          label: 'Node 1',
          pos: POS.sb3N1,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Leader · commit', tone: 'ok' },
          bottomPill: 'log[1]: x=42 ✓'
        },
        {
          id: 'n2',
          kind: 'server',
          label: 'Node 2',
          pos: POS.sb3N2,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'ACKed (2/3)', tone: 'ok' },
          bottomPill: 'log[1]: x=42 ✓'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.sb3N3,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower', tone: 'ok' },
          bottomPill: 'syncing log[1]'
        }
      ],
      edges: [
        { id: 'c-n1', from: 'client', to: 'n1', bidirectional: true, label: 'SET x=42' },
        { id: 'n1-n2', from: 'n1', to: 'n2', bidirectional: true, label: 'AppendEntries' },
        { id: 'n1-n3', from: 'n1', to: 'n3', bidirectional: true }
      ],
      flows: [
        { id: 's5-c', edgeIds: ['c-n1'], kind: 'request', ratePerSec: 0.9 },
        { id: 's5-r1', edgeIds: ['n1-n2'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.3 },
        { id: 's5-r2', edgeIds: ['n1-n3'], kind: 'event', ratePerSec: 0.6, phaseOffset: 0.65 }
      ]
    },

    // STEP 6 — PROBLEM: Split vote
    {
      step: 6,
      shortLabel: 'Split vote',
      badge: 'PROBLEM',
      title: 'Two Candidates time out together — a 2–2 split vote stalls Term 2',
      summary: [
        'In a 4-node cluster, Node 1 and Node 2 time out at the exact same millisecond and both campaign for Term 2.',
        'Node 3 votes for Node 1 (2/4) while Node 4 votes for Node 2 (2/4) — neither hits strict majority (3/4), so Term 2 produces no leader.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'If timers stayed synchronized, repeated split votes could livelock the cluster indefinitely with zero write availability.'
      },
      changes: [
        { op: '+', text: 'Simultaneous election timeouts on Node 1 and Node 2' },
        { op: '~', text: 'Votes tied 2 vs 2 (< 3/4 quorum) → no Leader elected' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 2', tone: 'warn' },
        { id: 'leader', label: 'LEADER', value: 'None (split!)', tone: 'bad' },
        { id: 'quorum', label: 'VOTES', value: '2 vs 2 (need 3)', tone: 'bad' },
        { id: 'writes', label: 'WRITES', value: 'Blocked', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'server',
          label: 'Node 1',
          pos: POS.quadTL,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'Candidate (2/4)', tone: 'warn' },
          bottomPill: 'Term 2 · tied'
        },
        {
          id: 'n2',
          kind: 'server',
          label: 'Node 2',
          pos: POS.quadTR,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'Candidate (2/4)', tone: 'warn' },
          bottomPill: 'Term 2 · tied'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.quadBL,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Voted N1', tone: 'neutral' },
          bottomPill: 'Term 2'
        },
        {
          id: 'n4',
          kind: 'server',
          label: 'Node 4',
          pos: POS.quadBR,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Voted N2', tone: 'neutral' },
          bottomPill: 'Term 2'
        }
      ],
      edges: [
        { id: 'n1-n3', from: 'n1', to: 'n3', bidirectional: true },
        { id: 'n2-n4', from: 'n2', to: 'n4', bidirectional: true },
        { id: 'n1-n2', from: 'n1', to: 'n2', style: 'severed', label: 'split vote 2–2' },
        { id: 'n3-n4', from: 'n3', to: 'n4', style: 'dashed' }
      ],
      flows: [
        { id: 's6-v1', edgeIds: ['n1-n3'], kind: 'event', ratePerSec: 0.75 },
        { id: 's6-v2', edgeIds: ['n2-n4'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.5 },
        { id: 's6-tie', edgeIds: ['n1-n2'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.5 }
      ]
    },

    // STEP 7 — SOLUTION: Random timeout
    {
      step: 7,
      shortLabel: 'Random timeout',
      badge: 'SOLUTION',
      title: 'Randomized election timeouts break symmetry cleanly in Term 3',
      summary: [
        'After a split vote, every node picks a fresh random timeout between 150 ms and 300 ms, breaking symmetry automatically.',
        'Node 2 wakes up first at 165 ms, bumps to Term 3, and wins 3/4 votes before Node 1’s 275 ms timer even expires.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Randomized timeouts make Raft dramatically simpler than Paxos-based tie-breakers while resolving split votes in a single extra round.'
      },
      changes: [
        { op: '+', text: 'Randomized 150–300 ms election timers break tie' },
        { op: '~', text: 'Term 2 (split) → Term 3: Node 2 elected (3/4 majority)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 3', tone: 'good' },
        { id: 'leader', label: 'LEADER', value: 'Node 2 ✓', tone: 'good' },
        { id: 'quorum', label: 'VOTES', value: '3 / 4 (majority)', tone: 'good' },
        { id: 'writes', label: 'WRITES', value: 'Committed ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'server',
          label: 'Node 1',
          pos: POS.quadTL,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower (T3)', tone: 'ok' },
          bottomPill: 'timer 275ms'
        },
        {
          id: 'n2',
          kind: 'orchestrator',
          label: 'Node 2',
          pos: POS.quadTR,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Leader (T3)', tone: 'ok' },
          bottomPill: '165ms · 3/4 votes'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.quadBL,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'VoteGranted', tone: 'ok' },
          bottomPill: 'Term 3'
        },
        {
          id: 'n4',
          kind: 'server',
          label: 'Node 4',
          pos: POS.quadBR,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'VoteGranted', tone: 'ok' },
          bottomPill: 'Term 3'
        }
      ],
      edges: [
        { id: 'n2-n1', from: 'n2', to: 'n1', label: 'Term 3 wins' },
        { id: 'n2-n3', from: 'n2', to: 'n3', bidirectional: true },
        { id: 'n2-n4', from: 'n2', to: 'n4', bidirectional: true }
      ],
      flows: [
        { id: 's7-h1', edgeIds: ['n2-n1'], kind: 'health', ratePerSec: 0.85 },
        { id: 's7-h2', edgeIds: ['n2-n3'], kind: 'health', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 's7-h3', edgeIds: ['n2-n4'], kind: 'health', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    },

    // STEP 8 — PROBLEM: Leader crash
    {
      step: 8,
      shortLabel: 'Leader crash',
      badge: 'PROBLEM',
      title: 'Leader crashes — Log Completeness Rule blocks stale candidates',
      summary: [
        'Leader Node 1 crashes mid-term! Heartbeats cease, triggering a Term 4 election among the remaining Followers.',
        'Node 3 is missing committed log[5] while Node 2 holds it — Raft’s Log Completeness Rule denies votes to any stale log, so only Node 2 can win.'
      ],
      callout: {
        kind: 'insight',
        label: 'Safety guarantee',
        text: 'Voters compare (lastLogTerm, lastLogIndex) before granting a vote — guaranteeing every new Leader already has 100% of committed entries.'
      },
      changes: [
        { op: '-', text: 'Leader Node 1 crashes (heartbeats stop)' },
        { op: '+', text: 'Term 4 election guarded by Log Completeness Rule' },
        { op: '~', text: 'Node 2 (log[5]) elected Leader; lagging Node 3 syncs' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 4', tone: 'good' },
        { id: 'leader', label: 'LEADER', value: 'Node 2 (T4)', tone: 'good' },
        { id: 'quorum', label: 'QUORUM', value: '2 / 3 alive', tone: 'warn' },
        { id: 'writes', label: 'DATA LOSS', value: '0 committed lost', tone: 'good' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'server',
          label: 'Node 1',
          pos: POS.triTop,
          tone: 'stone',
          status: 'down',
          badge: { text: 'Crashed!', tone: 'danger' },
          bottomPill: 'old Leader T3'
        },
        {
          id: 'n2',
          kind: 'orchestrator',
          label: 'Node 2',
          pos: POS.triLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'New Leader (T4)', tone: 'ok' },
          bottomPill: 'log[5] complete ✓'
        },
        {
          id: 'n3',
          kind: 'server',
          label: 'Node 3',
          pos: POS.triRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'Follower (lag)', tone: 'warn' },
          bottomPill: 'log[4] → catches up'
        }
      ],
      edges: [
        { id: 'n1-n2', from: 'n1', to: 'n2', style: 'severed', label: 'no heartbeat' },
        { id: 'n1-n3', from: 'n1', to: 'n3', style: 'severed' },
        { id: 'n2-n3', from: 'n2', to: 'n3', bidirectional: true, label: 'replicates log[5]' }
      ],
      flows: [
        { id: 's8-dead', edgeIds: ['n1-n2'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.45 },
        { id: 's8-rep', edgeIds: ['n2-n3'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.25 }
      ]
    },

    // STEP 9 — PROBLEM: Partition split
    {
      step: 9,
      shortLabel: 'Partition split',
      badge: 'PROBLEM',
      title: 'Network partition: 3-node majority elects Term 5; old 2-node side stalls',
      summary: [
        'A network partition splits a 5-node cluster into Old Leader Node 1 + Node 2 (2/5 minority) versus Nodes 3, 4, and 5 (3/5 majority).',
        'The 3-node side elects Node 3 in Term 5 and commits writes; Old Leader Node 1 only sees 2/5 (< quorum) so it can never commit — zero split-brain!'
      ],
      callout: {
        kind: 'warn',
        label: 'Stale read trap',
        text: 'The partitioned Old Leader cannot commit writes, but it can still serve stale local reads unless Raft runs a ReadIndex quorum heartbeat first.'
      },
      changes: [
        { op: '-', text: 'Network partition divides 5 nodes into 2 vs 3' },
        { op: '+', text: 'Majority partition (3/5) elects Node 3 in Term 5' },
        { op: '~', text: 'Old Leader Node 1 (2/5) blocked from committing' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'term', label: 'TERM', value: 'Term 5 (maj)', tone: 'good' },
        { id: 'leader', label: 'ACTIVE LEADER', value: 'Node 3 (3/5)', tone: 'good' },
        { id: 'quorum', label: 'OLD LEADER', value: 'Blocked (2/5)', tone: 'warn' },
        { id: 'writes', label: 'SPLIT-BRAIN', value: 'Prevented ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'n1',
          kind: 'server',
          label: 'Node 1',
          pos: POS.pMinTop,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'Old Leader (T4)', tone: 'danger' },
          bottomPill: '2/5 · cannot commit'
        },
        {
          id: 'n2',
          kind: 'server',
          label: 'Node 2',
          pos: POS.pMinBot,
          tone: 'stone',
          status: 'warning',
          badge: { text: 'Isolated', tone: 'warn' },
          bottomPill: 'minority (2/5)'
        },
        {
          id: 'n3',
          kind: 'orchestrator',
          label: 'Node 3',
          pos: POS.pMajTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'New Leader (T5)', tone: 'ok' },
          bottomPill: 'quorum 3/5 ✓'
        },
        {
          id: 'n4',
          kind: 'server',
          label: 'Node 4',
          pos: POS.pMajMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower (T5)', tone: 'ok' },
          bottomPill: 'committed ✓'
        },
        {
          id: 'n5',
          kind: 'server',
          label: 'Node 5',
          pos: POS.pMajBot,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Follower (T5)', tone: 'ok' },
          bottomPill: 'committed ✓'
        }
      ],
      edges: [
        { id: 'n1-n2', from: 'n1', to: 'n2', style: 'dashed' },
        { id: 'n1-n3', from: 'n1', to: 'n3', style: 'severed', label: 'network partition' },
        { id: 'n2-n5', from: 'n2', to: 'n5', style: 'severed' },
        { id: 'n3-n4', from: 'n3', to: 'n4', bidirectional: true },
        { id: 'n3-n5', from: 'n3', to: 'n5', bidirectional: true }
      ],
      flows: [
        { id: 's9-old', edgeIds: ['n1-n2'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.85 },
        { id: 's9-cut', edgeIds: ['n1-n3'], kind: 'fail', ratePerSec: 0.6, failAtProgress: 0.5, phaseOffset: 0.2 },
        { id: 's9-ok1', edgeIds: ['n3-n4'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.1 },
        { id: 's9-ok2', edgeIds: ['n3-n5'], kind: 'event', ratePerSec: 0.95, phaseOffset: 0.55 }
      ]
    },

    // STEP 10 — INSIGHT: Why 2f + 1
    {
      step: 10,
      shortLabel: 'Why 2f + 1',
      badge: 'INSIGHT',
      title: 'Why Raft, etcd, Zeebe, and Kafka KRaft always run odd sizes (2f + 1)',
      summary: [
        'Tolerating f crash failures requires N = 2f + 1 nodes: 3 nodes survive 1 failure (quorum 2), and 5 nodes survive 2 failures (quorum 3).',
        'A 4-node cluster needs quorum 3/4 — still only surviving 1 failure while adding a 4th failure domain, giving worse availability than 3 nodes!'
      ],
      callout: {
        kind: 'tip',
        label: 'Production sizing',
        text: 'Use 3 nodes for standard HA (f=1) and 5 nodes when you must survive 1 unplanned crash during a planned rolling upgrade (f=2).'
      },
      changes: [
        { op: '+', text: 'Quorum math: majority = ⌊N / 2⌋ + 1, fault tolerance f = ⌊(N - 1) / 2⌋' },
        { op: '~', text: 'N = 4 matches N = 3 fault tolerance (f = 1) at higher risk' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'term', label: 'N = 3', value: 'f = 1 (maj 2)', tone: 'good' },
        { id: 'leader', label: 'N = 4', value: 'f = 1 (avoid!)', tone: 'bad' },
        { id: 'quorum', label: 'N = 5', value: 'f = 2 (maj 3)', tone: 'good' },
        { id: 'writes', label: 'RULE', value: 'Always 2f + 1', tone: 'good' }
      ],
      nodes: [
        {
          id: 'c3',
          kind: 'orchestrator',
          label: '3 Nodes\n(f = 1)',
          pos: POS.c3,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'quorum = 2/3', tone: 'ok' },
          bottomPill: 'survives 1 down'
        },
        {
          id: 'c4',
          kind: 'orchestrator',
          label: '4 Nodes\n(f = 1!)',
          pos: POS.c4,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'quorum = 3/4!', tone: 'warn' },
          bottomPill: 'same f=1, worse!'
        },
        {
          id: 'c5',
          kind: 'orchestrator',
          label: '5 Nodes\n(f = 2)',
          pos: POS.c5,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'quorum = 3/5', tone: 'ok' },
          bottomPill: 'survives 2 down'
        },
        {
          id: 'quorum-card',
          kind: 'callout-card',
          label: '2f + 1 Quorum Math',
          pos: POS.cCard,
          cardLines: [
            { text: 'N = 3 → maj 2 → tolerates f = 1' },
            { text: 'N = 4 → maj 3 → still f = 1 (avoid!)' },
            { text: 'N = 5 → maj 3 → tolerates f = 2', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c3-c4', from: 'c3', to: 'c4', style: 'dashed', label: '+1 node = 0 extra f' },
        { id: 'c3-c5', from: 'c3', to: 'c5', style: 'solid' }
      ],
      flows: [
        { id: 's10-bad', edgeIds: ['c3-c4'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.85 },
        { id: 's10-good', edgeIds: ['c3-c5'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.35 }
      ]
    },

    // STEP 11 — PLAYGROUND: Sandbox
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Raft Cluster Simulator: crash nodes, partition the leader, test quorum',
      summary: [
        'Toggle between 3-node (f=1) and 5-node (f=2) clusters, kill nodes N1–N3, or isolate Leader N1 behind a network partition.',
        'Watch Term increments, automatic Leader promotion when a majority survives, and writes blocking the moment alive nodes drop below quorum.'
      ],
      callout: {
        kind: 'tip',
        label: 'Try this',
        text: 'Kill Leader N1 in a 3-node cluster to watch N2 take over in Term 3; then kill N2 too and see quorum collapse. Switch to 5 nodes and repeat — 3/5 keeps committing!'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: STEP_11_INITIAL.metrics,
      nodes: STEP_11_INITIAL.nodes,
      edges: STEP_11_INITIAL.edges,
      flows: STEP_11_INITIAL.flows
    }
  ]
};
