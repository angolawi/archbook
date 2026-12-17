import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Isometric coordinates projected via isoToScreen into viewBox="-415 -220 830 440".
// Every pair is spaced >= 2.2 grid units apart so badges, meters, and bottomPills never collide.
const POS = {
  users: { gx: -3.2, gy: 3.1 }, // screen: (-277, -2)
  app: { gx: -1.1, gy: 1.0 }, // screen: (-92, -2)
  primary: { gx: -0.6, gy: -4.0 }, // screen: (+149, -106)
  replica1: { gx: 4.1, gy: -3.2 }, // screen: (+321, +21)
  replica2: { gx: 4.9, gy: 1.0 }, // screen: (+171, +136)
  etcd: { gx: 2.3, gy: 2.8 }, // screen: (-22, +117)
  callout: { gx: -4.0, gy: -1.4 } // screen: (-114, -124)
};

const USERS_NODE: DiagramNodeSpec = {
  id: 'users',
  kind: 'users',
  label: 'Users',
  pos: POS.users,
  status: 'healthy',
  bottomPill: '12,000 req/s'
};

function makeApp(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'app',
    kind: 'server',
    label: 'Spring\nAPI',
    pos: POS.app,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makePrimary(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'primary',
    kind: 'database',
    label: 'Primary\nDB',
    pos: POS.primary,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function makeReplica1(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'replica-1',
    kind: 'database',
    label: 'Replica 1',
    pos: POS.replica1,
    tone: 'teal',
    status: 'healthy',
    ...overrides
  };
}

function makeReplica2(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'replica-2',
    kind: 'database',
    label: 'Replica 2',
    pos: POS.replica2,
    tone: 'teal',
    status: 'healthy',
    ...overrides
  };
}

function makeEtcd(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'etcd',
    kind: 'orchestrator',
    label: 'Patroni\n+ etcd',
    pos: POS.etcd,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function computeReplicationSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mode = String(state.mode ?? 'semi-sync');
  const lagMs = Number(state.replicaLagMs ?? 150);
  const readRouting = String(state.readRouting ?? 'sticky-primary-rw');
  const fencing = Boolean(state.fencingEnabled ?? true);
  const killed = Array.isArray(state.killedNodes)
    ? (state.killedNodes as string[])
    : Array.isArray(state.kill)
      ? (state.kill as string[])
      : [];

  const primaryDead = killed.includes('primary');
  const r1Dead = killed.includes('replica-1');
  const isAsync = mode === 'async';
  const isFullSync = mode === 'full-sync';
  const isSticky = readRouting === 'sticky-primary-rw';

  const splitBrain = primaryDead && !fencing;
  const noQuorum = primaryDead && r1Dead && fencing;
  const fullSyncStalled = !primaryDead && isFullSync && r1Dead;

  // Compute metrics
  let writeLatVal: string;
  let writeLatTone: MetricCardSpec['tone'];
  let rpoVal: string;
  let rpoTone: MetricCardSpec['tone'];
  let consistencyVal: string;
  let consistencyTone: MetricCardSpec['tone'];
  let healthVal: string;
  let healthTone: MetricCardSpec['tone'];

  if (splitBrain) {
    writeLatVal = 'diverged';
    writeLatTone = 'bad';
    rpoVal = 'corrupted';
    rpoTone = 'bad';
    consistencyVal = 'split writes!';
    consistencyTone = 'bad';
    healthVal = 'SPLIT-BRAIN';
    healthTone = 'bad';
  } else if (noQuorum) {
    writeLatVal = 'blocked';
    writeLatTone = 'bad';
    rpoVal = isAsync && lagMs > 0 ? `lost ${lagMs} ms` : '0 bytes';
    rpoTone = isAsync && lagMs > 0 ? 'bad' : 'warn';
    consistencyVal = 'read-only';
    consistencyTone = 'warn';
    healthVal = 'no quorum (1/3)';
    healthTone = 'bad';
  } else if (fullSyncStalled) {
    writeLatVal = 'stalled!';
    writeLatTone = 'bad';
    rpoVal = '0 bytes';
    rpoTone = 'good';
    consistencyVal = 'consistent';
    consistencyTone = 'good';
    healthVal = 'writes blocked';
    healthTone = 'bad';
  } else {
    const baseWriteMs = isAsync ? 4 : isFullSync ? Math.round(18 + lagMs * 0.03) : 12;
    writeLatVal = `${baseWriteMs} ms`;
    writeLatTone = isFullSync ? 'warn' : 'good';

    if (primaryDead) {
      rpoVal = isAsync && lagMs > 0 ? `lost ${lagMs} ms` : '0 bytes';
      rpoTone = isAsync && lagMs > 0 ? 'bad' : 'good';
      healthVal = 'failed over (2/3)';
      healthTone = 'warn';
    } else if (r1Dead) {
      rpoVal = isAsync ? (lagMs > 0 ? `~${lagMs} ms` : '0 bytes') : '0 bytes';
      rpoTone = isAsync && lagMs > 0 ? 'warn' : 'good';
      healthVal = 'degraded (2/3)';
      healthTone = 'warn';
    } else {
      rpoVal = isAsync ? (lagMs > 0 ? `~${lagMs} ms` : '0 bytes') : '0 bytes';
      rpoTone = isAsync && lagMs > 0 ? 'warn' : 'good';
      healthVal = 'healthy (3/3)';
      healthTone = 'good';
    }

    if (isSticky || isFullSync || lagMs === 0) {
      consistencyVal = 'consistent';
      consistencyTone = 'good';
    } else if (lagMs <= 150) {
      consistencyVal = `lag ${lagMs} ms`;
      consistencyTone = 'warn';
    } else {
      consistencyVal = `stale (${lagMs} ms)`;
      consistencyTone = 'bad';
    }
  }

  // Build nodes
  const appNode = makeApp({
    status: splitBrain || noQuorum || fullSyncStalled ? 'warning' : 'healthy',
    meter: { value: 34 },
    badge: splitBrain
      ? { text: 'writes hit BOTH!', tone: 'danger' }
      : noQuorum
        ? { text: 'writes rejected', tone: 'danger' }
        : fullSyncStalled
          ? { text: 'waiting sync ACK', tone: 'warn' }
          : undefined,
    bottomPill: isSticky ? 'sticky R/W' : 'random replica'
  });

  const primaryNode = makePrimary({
    tone: splitBrain ? 'rose' : 'violet',
    status: splitBrain ? 'overloaded' : primaryDead ? 'down' : fullSyncStalled ? 'warning' : 'healthy',
    meter: primaryDead && !splitBrain ? undefined : { value: splitBrain ? 58 : isSticky ? 34 : 26 },
    badge: splitBrain
      ? { text: 'Primary (unfenced!)', tone: 'danger' }
      : primaryDead
        ? { text: 'Fenced / Down', tone: 'danger' }
        : fullSyncStalled
          ? { text: 'blocked on R1', tone: 'warn' }
          : { text: 'Primary', tone: 'ok' },
    bottomPill: primaryDead && !splitBrain ? 'demoted' : isAsync ? 'async WAL' : isFullSync ? 'full-sync' : 'semi-sync',
    interactiveKill: true
  });

  const r1Promoted = primaryDead && !r1Dead;
  const r1Node = makeReplica1({
    tone: splitBrain && !r1Dead ? 'rose' : r1Promoted ? 'green' : 'teal',
    status: r1Dead
      ? 'down'
      : splitBrain
        ? 'overloaded'
        : !isSticky && lagMs > 150 && !isFullSync
          ? 'warning'
          : 'healthy',
    meter: r1Dead ? undefined : { value: r1Promoted ? 42 : 30 },
    badge: r1Dead
      ? { text: 'Down', tone: 'danger' }
      : splitBrain
        ? { text: 'Promoted (diverged)', tone: 'danger' }
        : r1Promoted
          ? { text: 'Promoted Primary', tone: 'ok' }
          : isAsync
            ? { text: lagMs > 0 ? `async · ${lagMs}ms` : 'async · 0ms', tone: lagMs > 150 ? 'warn' : 'ok' }
            : { text: 'sync standby', tone: 'ok' },
    bottomPill: r1Dead ? 'offline' : r1Promoted ? 'lease #42' : undefined,
    interactiveKill: true
  });

  const r2Promoted = splitBrain && r1Dead;
  const r2Node = makeReplica2({
    tone: r2Promoted ? 'rose' : 'teal',
    status: r2Promoted
      ? 'overloaded'
      : noQuorum
        ? 'warning'
        : !isSticky && lagMs > 150 && !isFullSync
          ? 'warning'
          : 'healthy',
    meter: { value: noQuorum ? 18 : r1Dead ? 44 : 28 },
    badge: r2Promoted
      ? { text: 'Promoted (diverged)', tone: 'danger' }
      : noQuorum
        ? { text: 'Read-only (1/3)', tone: 'warn' }
        : isFullSync
          ? { text: 'sync standby', tone: 'ok' }
          : { text: lagMs > 0 ? `lag ${lagMs} ms` : 'caught up', tone: lagMs > 150 && !isSticky ? 'warn' : 'ok' }
  });

  const etcdNode = makeEtcd({
    status: !fencing ? 'down' : noQuorum ? 'warning' : 'healthy',
    badge: !fencing
      ? { text: 'Fencing OFF', tone: 'danger' }
      : noQuorum
        ? { text: 'Quorum lost 1/3', tone: 'danger' }
        : primaryDead || r1Dead
          ? { text: 'Quorum 2/3 OK', tone: 'warn' }
          : { text: 'Quorum 3/3 OK', tone: 'ok' },
    bottomPill: fencing ? 'fencing active' : 'no fencing!'
  });

  const nodes: DiagramNodeSpec[] = [USERS_NODE, appNode, primaryNode, r1Node, r2Node, etcdNode];

  // Build edges & flows
  const edges: DiagramEdgeSpec[] = [{ id: 'users-app', from: 'users', to: 'app' }];
  const flows: PacketFlowSpec[] = [
    { id: 'sb-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.25 }
  ];

  if (splitBrain) {
    const usurperId = r1Dead ? 'replica-2' : 'replica-1';
    edges.push(
      { id: 'app-primary', from: 'app', to: 'primary', label: 'writes A' },
      { id: 'app-usurper', from: 'app', to: usurperId, label: 'writes B' },
      { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'severed', label: 'partition!' },
      { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'severed' }
    );
    if (!r1Dead) {
      edges.push({ id: 'r1-r2', from: 'replica-1', to: 'replica-2', style: 'dashed', label: 'WAL' });
    }
    flows.push(
      { id: 'sb-split-a', edgeIds: ['app-primary'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.9 },
      { id: 'sb-split-b', edgeIds: ['app-usurper'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.9, phaseOffset: 0.45 }
    );
  } else if (noQuorum) {
    edges.push(
      { id: 'app-primary', from: 'app', to: 'primary', style: 'severed' },
      { id: 'app-r1', from: 'app', to: 'replica-1', style: 'severed' },
      { id: 'app-r2', from: 'app', to: 'replica-2', label: 'reads only' },
      { id: 'etcd-r2', from: 'etcd', to: 'replica-2', style: 'dashed', label: '1/3 no lease' }
    );
    flows.push(
      { id: 'sb-ro', edgeIds: ['app-r2'], kind: 'request', ratePerSec: 0.7 },
      { id: 'sb-wfail', edgeIds: ['app-primary'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.5 }
    );
  } else if (primaryDead) {
    // Clean quorum failover to replica-1
    edges.push(
      { id: 'app-primary', from: 'app', to: 'primary', style: 'severed', label: 'fenced' },
      { id: 'app-r1', from: 'app', to: 'replica-1', label: 'writes' },
      { id: 'app-r2', from: 'app', to: 'replica-2', label: 'reads' },
      {
        id: 'r1-r2',
        from: 'replica-1',
        to: 'replica-2',
        style: isAsync ? 'dashed' : 'solid',
        bidirectional: !isAsync,
        label: isAsync ? 'async WAL' : 'sync WAL'
      },
      { id: 'etcd-p', from: 'etcd', to: 'primary', style: 'severed', label: 'revoked' },
      { id: 'etcd-r1', from: 'etcd', to: 'replica-1', style: 'dashed', bidirectional: true, label: 'lease #42' }
    );
    flows.push(
      { id: 'sb-w', edgeIds: ['app-r1'], kind: 'request', ratePerSec: 1.0 },
      { id: 'sb-r', edgeIds: ['app-r2'], kind: !isSticky && lagMs > 150 && !isFullSync ? 'fail' : 'request', ratePerSec: 0.9, failAtProgress: !isSticky && lagMs > 150 && !isFullSync ? 0.88 : undefined, phaseOffset: 0.3 },
      { id: 'sb-wal', edgeIds: ['r1-r2'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.5 },
      { id: 'sb-hb', edgeIds: ['etcd-r1'], kind: 'health', ratePerSec: 0.65, phaseOffset: 0.2 }
    );
  } else {
    // Normal primary alive
    edges.push(
      { id: 'app-primary', from: 'app', to: 'primary', label: isSticky ? 'writes + own' : 'writes' },
      { id: 'app-r1', from: 'app', to: 'replica-1', style: r1Dead ? 'severed' : 'solid', label: r1Dead ? 'down' : 'reads' },
      { id: 'app-r2', from: 'app', to: 'replica-2', label: 'reads' },
      {
        id: 'p-r1',
        from: 'primary',
        to: 'replica-1',
        style: r1Dead ? 'severed' : isAsync ? 'dashed' : 'solid',
        bidirectional: !r1Dead && !isAsync
      },
      {
        id: 'p-r2',
        from: 'primary',
        to: 'replica-2',
        style: isFullSync ? 'solid' : 'dashed',
        bidirectional: isFullSync
      },
      { id: 'etcd-p', from: 'etcd', to: 'primary', style: 'dashed', bidirectional: true, label: 'lease' }
    );
    if (fullSyncStalled) {
      flows.push(
        { id: 'sb-stall', edgeIds: ['app-primary'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.85 },
        { id: 'sb-r2', edgeIds: ['app-r2'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.4 }
      );
    } else {
      flows.push(
        { id: 'sb-w', edgeIds: ['app-primary'], kind: 'request', ratePerSec: 0.95 },
        { id: 'sb-wal2', edgeIds: ['p-r2'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.35 },
        {
          id: 'sb-r2',
          edgeIds: ['app-r2'],
          kind: !isSticky && lagMs > 150 && !isFullSync ? 'fail' : 'request',
          ratePerSec: 0.85,
          failAtProgress: !isSticky && lagMs > 150 && !isFullSync ? 0.88 : undefined,
          phaseOffset: 0.6
        },
        { id: 'sb-hb', edgeIds: ['etcd-p'], kind: 'health', ratePerSec: 0.6, phaseOffset: 0.15 }
      );
      if (!r1Dead) {
        flows.push(
          { id: 'sb-wal1', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.2 },
          { id: 'sb-r1', edgeIds: ['app-r1'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.5 }
        );
      }
    }
  }

  const metrics: MetricCardSpec[] = [
    { id: 'write-lat', label: 'WRITE LATENCY', value: writeLatVal, tone: writeLatTone },
    { id: 'rpo', label: 'RPO RISK', value: rpoVal, tone: rpoTone },
    { id: 'consistency', label: 'READ VIEW', value: consistencyVal, tone: consistencyTone },
    { id: 'health', label: 'CLUSTER', value: healthVal, tone: healthTone }
  ];

  return { nodes, edges, flows, metrics };
}

export const REPLICATION_DIAGRAM: LessonDiagramSpec = {
  slug: 'replication',
  legend: ['request', 'event', 'health', 'fail'],
  sandbox: {
    hint: 'Switch replication mode, dial replica lag, toggle quorum fencing, or click Primary / Replica 1 to simulate failures.',
    initialState: {
      mode: 'semi-sync',
      replicaLagMs: 150,
      readRouting: 'sticky-primary-rw',
      killedNodes: [],
      fencingEnabled: true
    },
    controls: [
      {
        id: 'mode',
        kind: 'select',
        label: 'Replication',
        defaultValue: 'semi-sync',
        options: [
          { value: 'async', label: 'Async' },
          { value: 'semi-sync', label: 'Semi-Sync' },
          { value: 'full-sync', label: 'Full Sync' }
        ]
      },
      {
        id: 'replicaLagMs',
        kind: 'slider',
        label: 'Replica Lag',
        min: 0,
        max: 1000,
        step: 50,
        unit: 'ms',
        defaultValue: 150
      },
      {
        id: 'readRouting',
        kind: 'select',
        label: 'Read Routing',
        defaultValue: 'sticky-primary-rw',
        options: [
          { value: 'random-replica', label: 'Random Replica' },
          { value: 'sticky-primary-rw', label: 'Sticky Primary R/W' }
        ]
      },
      {
        id: 'killedNodes',
        kind: 'node-kill',
        label: 'Failover',
        targets: [
          { id: 'primary', label: 'Kill Primary' },
          { id: 'replica-1', label: 'Kill Replica 1' }
        ]
      },
      {
        id: 'fencingEnabled',
        kind: 'toggle',
        label: 'Quorum Fencing',
        defaultValue: true
      }
    ],
    computeScene: computeReplicationSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Single DB SPOF
    {
      step: 1,
      shortLabel: 'Single DB SPOF',
      badge: 'PROBLEM',
      title: 'One Postgres primary is a single point of failure',
      summary: [
        'A single Postgres instance handles every read and write in one availability zone, running hot at 82% CPU.',
        'If that disk or AZ fails, the entire product drops to 0% availability until a slow cold backup restores.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Nightly backups protect against accidental drops, not live outages — RPO and RTO both stretch into hours.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'avail', label: 'AVAILABILITY', value: '0% on crash', tone: 'bad' },
        { id: 'db-cpu', label: 'PRIMARY CPU', value: '82%', tone: 'bad' },
        { id: 'rpo', label: 'RPO', value: 'hours (backup)', tone: 'bad' },
        { id: 'consistency', label: 'READ VIEW', value: 'strong', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 34 }, bottomPill: 'reads + writes' }),
        makePrimary({
          status: 'overloaded',
          meter: { value: 82 },
          badge: { text: 'no failover', tone: 'danger' },
          bottomPill: 'AZ-a · SPOF'
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', label: '100% traffic' }
      ],
      flows: [
        { id: 'r1-req', edgeIds: ['users-app', 'app-primary'], kind: 'request', ratePerSec: 1.5 },
        { id: 'r1-fail', edgeIds: ['app-primary'], kind: 'fail', ratePerSec: 0.4, failAtProgress: 0.9, phaseOffset: 0.5 }
      ]
    },

    // STEP 2 — SOLUTION: Read Replicas
    {
      step: 2,
      shortLabel: 'Read replicas',
      badge: 'SOLUTION',
      title: 'Stream WAL changes to two read replicas',
      summary: [
        'The primary streams its Write-Ahead Log (WAL) continuously to two standby replicas in separate availability zones.',
        'Writes stay on the primary while read-heavy queries fan out across replicas, dropping primary CPU from 82% to 26%.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why WAL streaming?',
        text: 'Replaying physical WAL blocks keeps replicas byte-for-byte in sync with low overhead on the primary.'
      },
      changes: [
        { op: '+', text: '2 streaming read replicas in AZ-b and AZ-c' },
        { op: '~', text: 'Primary CPU 82% → 26%' },
        { op: '~', text: 'Warm standbys ready for failover' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'avail', label: 'AVAILABILITY', value: '99.95%', tone: 'good' },
        { id: 'db-cpu', label: 'PRIMARY CPU', value: '26%', tone: 'good' },
        { id: 'write-lat', label: 'WRITE P95', value: '4 ms', tone: 'good' },
        { id: 'rpo', label: 'RPO', value: '~150 ms lag', tone: 'warn' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 32 }, bottomPill: 'R/W split' }),
        makePrimary({
          meter: { value: 26 },
          badge: { text: 'WAL sender', tone: 'ok' },
          bottomPill: 'AZ-a · Primary'
        }),
        makeReplica1({
          meter: { value: 31 },
          badge: { text: 'read replica', tone: 'ok' },
          bottomPill: 'AZ-b'
        }),
        makeReplica2({
          meter: { value: 29 },
          badge: { text: 'read replica', tone: 'ok' },
          bottomPill: 'AZ-c'
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', label: 'writes' },
        { id: 'app-r1', from: 'app', to: 'replica-1', label: 'reads' },
        { id: 'app-r2', from: 'app', to: 'replica-2', label: 'reads' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'dashed', label: 'WAL' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'dashed', label: 'WAL' }
      ],
      flows: [
        { id: 'r2-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.3 },
        { id: 'r2-w', edgeIds: ['app-primary'], kind: 'request', ratePerSec: 0.55, phaseOffset: 0.1 },
        { id: 'r2-r1', edgeIds: ['app-r1'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 'r2-r2', edgeIds: ['app-r2'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.65 },
        { id: 'r2-wal1', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.2 },
        { id: 'r2-wal2', edgeIds: ['p-r2'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.5 }
      ]
    },

    // STEP 3 — TRADE-OFF: Async vs Semi-Sync
    {
      step: 3,
      shortLabel: 'Async vs Sync',
      badge: 'TRADE-OFF',
      title: 'Async speed vs semi-sync zero data loss',
      summary: [
        'Async replication commits locally in 4 ms, but committed WAL still in transit is lost if the primary crashes.',
        'Semi-sync (synchronous_commit = on) waits for one sync standby to flush WAL before returning OK — guaranteeing RPO = 0 for +8 ms write latency.'
      ],
      callout: {
        kind: 'insight',
        label: 'Why not full sync?',
        text: 'Requiring every replica to ACK means one dead standby halts all writes; semi-sync (1 sync + N async) keeps durability without sacrificing availability.'
      },
      changes: [
        { op: '~', text: 'Replica 1 promoted to synchronous standby' },
        { op: '~', text: 'RPO ~150 ms → 0 bytes · Write p95 4 ms → 12 ms' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-lat', label: 'WRITE P95', value: '12 ms (+8 ms)', tone: 'warn' },
        { id: 'rpo', label: 'RPO', value: '0 bytes', tone: 'good' },
        { id: 'db-cpu', label: 'PRIMARY CPU', value: '28%', tone: 'good' },
        { id: 'mode', label: 'MODE', value: 'semi-sync', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 32 } }),
        makePrimary({
          meter: { value: 28 },
          badge: { text: 'sync_commit = on', tone: 'ok' },
          bottomPill: 'waits 1 ACK'
        }),
        makeReplica1({
          tone: 'green',
          meter: { value: 32 },
          badge: { text: 'SYNC · RPO = 0', tone: 'ok' },
          bottomPill: 'flushes WAL'
        }),
        makeReplica2({
          meter: { value: 28 },
          badge: { text: 'ASYNC · 80 ms', tone: 'neutral' }
        }),
        {
          id: 'sync-card',
          kind: 'callout-card',
          label: 'Replication Modes',
          pos: POS.callout,
          cardLines: [
            { text: 'Async: 4 ms write · RPO > 0' },
            { text: 'Semi-sync: 12 ms · RPO = 0', highlight: true },
            { text: 'Full sync: 1 down halts all' }
          ]
        }
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', label: 'writes' },
        { id: 'app-r2', from: 'app', to: 'replica-2', label: 'reads' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'solid', bidirectional: true, label: 'sync + ACK' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'dashed', label: 'async WAL' }
      ],
      flows: [
        { id: 'r3-in', edgeIds: ['users-app', 'app-primary'], kind: 'request', ratePerSec: 1.0 },
        { id: 'r3-sync', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 1.0, phaseOffset: 0.25 },
        { id: 'r3-async', edgeIds: ['p-r2'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.6 },
        { id: 'r3-rd', edgeIds: ['app-r2'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.4 }
      ]
    },

    // STEP 4 — PROBLEM: Stale Own Write
    {
      step: 4,
      shortLabel: 'Stale own write',
      badge: 'PROBLEM',
      title: 'Read-after-write: your update appears to vanish',
      summary: [
        'A user updates their profile on the primary and immediately reloads the page.',
        'The GET query lands on an async replica lagging by 450 ms, returning the old profile so the edit looks lost.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Even 300–500 ms of replication lag breaks user trust when people cannot see the change they just saved.'
      },
      changes: [
        { op: '~', text: 'Write commits bio=v2 on Primary (LSN 94)' },
        { op: '~', text: 'Immediate GET hits lagging Replica 1 (bio=v1)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'write-lat', label: 'WRITE P95', value: '4 ms', tone: 'good' },
        { id: 'lag', label: 'REPLICA LAG', value: '450 ms', tone: 'bad' },
        { id: 'consistency', label: 'OWN WRITES', value: 'stale!', tone: 'bad' },
        { id: 'db-cpu', label: 'PRIMARY CPU', value: '26%', tone: 'good' }
      ],
      nodes: [
        { ...USERS_NODE, bottomPill: 'POST → GET' },
        makeApp({ meter: { value: 32 }, bottomPill: 'reads → replica' }),
        makePrimary({
          meter: { value: 26 },
          badge: { text: 'bio = v2 (LSN 94)', tone: 'ok' }
        }),
        makeReplica1({
          status: 'warning',
          meter: { value: 30 },
          badge: { text: 'bio = v1 · 450ms lag', tone: 'danger' }
        }),
        makeReplica2({
          meter: { value: 28 },
          badge: { text: 'LSN 88', tone: 'warn' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', label: '1. POST bio' },
        { id: 'app-r1', from: 'app', to: 'replica-1', label: '2. GET bio' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'dashed', label: '450ms lag' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'dashed' }
      ],
      flows: [
        { id: 'r4-w', edgeIds: ['users-app', 'app-primary'], kind: 'request', ratePerSec: 0.9 },
        { id: 'r4-wal', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 0.35, phaseOffset: 0.4 },
        { id: 'r4-stale', edgeIds: ['app-r1'], kind: 'fail', ratePerSec: 0.95, failAtProgress: 0.88, phaseOffset: 0.2 }
      ]
    },

    // STEP 5 — SOLUTION: Read-Your-Writes
    {
      step: 5,
      shortLabel: 'Read-your-write',
      badge: 'SOLUTION',
      title: 'Pin recent writers to the primary (or commit LSN)',
      summary: [
        'After a user mutates data, route that user’s own reads to the primary for a short window (e.g., 2–5 s) via a sticky session token.',
        'Alternatively, pass the commit LSN so a replica waits until it catches up — guaranteeing read-your-writes while other users stay on replicas.'
      ],
      callout: {
        kind: 'tip',
        label: 'Production pattern',
        text: 'Only the writer needs primary routing for a few seconds; 95% of readers still hit replicas, so primary CPU barely moves (26% → 32%).'
      },
      changes: [
        { op: '+', text: 'Sticky write-window cookie / commit LSN token' },
        { op: '~', text: 'Own writes: stale → consistent' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'write-lat', label: 'WRITE P95', value: '4 ms', tone: 'good' },
        { id: 'lag', label: 'REPLICA LAG', value: '450 ms', tone: 'warn' },
        { id: 'consistency', label: 'OWN WRITES', value: 'consistent', tone: 'good' },
        { id: 'db-cpu', label: 'PRIMARY CPU', value: '32%', tone: 'good' }
      ],
      nodes: [
        { ...USERS_NODE, bottomPill: 'token: LSN 94' },
        makeApp({ meter: { value: 33 }, bottomPill: 'writer → primary' }),
        makePrimary({
          meter: { value: 32 },
          badge: { text: 'serves own reads', tone: 'ok' }
        }),
        makeReplica1({
          meter: { value: 28 },
          badge: { text: 'other readers', tone: 'ok' }
        }),
        makeReplica2({
          meter: { value: 27 },
          badge: { text: 'other readers', tone: 'ok' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', label: 'POST + own GET' },
        { id: 'app-r1', from: 'app', to: 'replica-1', style: 'dashed', label: 'other reads' },
        { id: 'app-r2', from: 'app', to: 'replica-2', style: 'dashed', label: 'other reads' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'dashed' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'dashed' }
      ],
      flows: [
        { id: 'r5-own', edgeIds: ['users-app', 'app-primary'], kind: 'request', ratePerSec: 1.05 },
        { id: 'r5-r1', edgeIds: ['app-r1'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.35 },
        { id: 'r5-r2', edgeIds: ['app-r2'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.65 },
        { id: 'r5-wal', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.2 }
      ]
    },

    // STEP 6 — PROBLEM: Monotonic Read Anomaly
    {
      step: 6,
      shortLabel: 'Monotonic jump',
      badge: 'PROBLEM',
      title: 'Time moves backwards across uneven replicas',
      summary: [
        'A user refreshes twice: refresh #1 hits Replica 1 (20 ms lag) and displays a brand-new comment.',
        'Refresh #2 hits Replica 2 (600 ms lag) where that WAL record has not arrived yet — the comment disappears!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Even read-only users hit anomalies when a load balancer hops randomly between replicas with different lag.'
      },
      changes: [
        { op: '~', text: 'Replica 1 at 20 ms lag vs Replica 2 at 600 ms lag' },
        { op: '~', text: 'Monotonic reads: broken' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'lag', label: 'LAG SPREAD', value: '20 vs 600 ms', tone: 'bad' },
        { id: 'monotonic', label: 'MONOTONIC', value: 'broken!', tone: 'bad' },
        { id: 'db-cpu', label: 'PRIMARY CPU', value: '26%', tone: 'good' },
        { id: 'rpo', label: 'RPO', value: '0 (semi-sync)', tone: 'good' }
      ],
      nodes: [
        { ...USERS_NODE, bottomPill: 'F5 #1 → F5 #2' },
        makeApp({ meter: { value: 32 }, bottomPill: 'random replica' }),
        makePrimary({
          meter: { value: 26 },
          badge: { text: 'LSN 120', tone: 'ok' }
        }),
        makeReplica1({
          meter: { value: 30 },
          badge: { text: '20ms · sees msg', tone: 'ok' }
        }),
        makeReplica2({
          status: 'warning',
          meter: { value: 34 },
          badge: { text: '600ms · msg gone!', tone: 'danger' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-r1', from: 'app', to: 'replica-1', label: 'F5 #1 (LSN 119)' },
        { id: 'app-r2', from: 'app', to: 'replica-2', label: 'F5 #2 (LSN 104)' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'solid' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'dashed', label: '600ms lag' }
      ],
      flows: [
        { id: 'r6-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.2 },
        { id: 'r6-ok', edgeIds: ['app-r1'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.1 },
        { id: 'r6-jump', edgeIds: ['app-r2'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.88, phaseOffset: 0.5 },
        { id: 'r6-wal1', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 0.9 }
      ]
    },

    // STEP 7 — TECHNIQUE: Session Pinning
    {
      step: 7,
      shortLabel: 'Session pinning',
      badge: 'TECHNIQUE',
      title: 'Pin each user session to one replica',
      summary: [
        'Hashing the user or session ID to a single replica ensures every subsequent read sees LSNs moving strictly forward.',
        'If the pinned replica fails or falls below the session’s last-seen LSN, the router fails over to a caught-up replica or the primary.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Monotonic reads do not require zero lag — they only require that a user never jumps from a fresher replica to an older one.'
      },
      changes: [
        { op: '+', text: 'Consistent hash(sessionId) replica pinning' },
        { op: '~', text: 'Monotonic reads: broken → guaranteed' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'lag', label: 'SESSION LAG', value: '20 ms steady', tone: 'good' },
        { id: 'monotonic', label: 'MONOTONIC', value: 'guaranteed', tone: 'good' },
        { id: 'db-cpu', label: 'PRIMARY CPU', value: '26%', tone: 'good' },
        { id: 'rpo', label: 'RPO', value: '0 (semi-sync)', tone: 'good' }
      ],
      nodes: [
        { ...USERS_NODE, bottomPill: 'hash(sessionId)' },
        makeApp({ meter: { value: 32 }, bottomPill: 'pinned → R1' }),
        makePrimary({
          meter: { value: 26 },
          badge: { text: 'LSN 120', tone: 'ok' }
        }),
        makeReplica1({
          tone: 'green',
          meter: { value: 32 },
          badge: { text: 'pinned · LSN 119', tone: 'ok' }
        }),
        makeReplica2({
          meter: { value: 28 },
          badge: { text: 'other sessions', tone: 'neutral' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-r1', from: 'app', to: 'replica-1', label: 'all F5s (sticky)' },
        { id: 'app-r2', from: 'app', to: 'replica-2', style: 'dashed', label: 'other users' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'solid' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'dashed' }
      ],
      flows: [
        { id: 'r7-pin', edgeIds: ['users-app', 'app-r1'], kind: 'request', ratePerSec: 1.15 },
        { id: 'r7-wal1', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.25 },
        { id: 'r7-wal2', edgeIds: ['p-r2'], kind: 'event', ratePerSec: 0.55, phaseOffset: 0.6 }
      ]
    },

    // STEP 8 — PROBLEM: Split Brain
    {
      step: 8,
      shortLabel: 'Split brain',
      badge: 'PROBLEM',
      title: 'A network partition creates two primaries',
      summary: [
        'The network link between the primary and its standbys drops — the primary has not crashed, it is merely partitioned.',
        'Replica 1 assumes the primary is dead and promotes itself while the old primary still accepts writes: two leaders diverge and corrupt data.'
      ],
      callout: {
        kind: 'warn',
        label: 'Worst database outage',
        text: 'Dual primaries allocate conflicting primary keys and overwrite different rows — reconciling diverged WAL timelines often requires manual data recovery.'
      },
      changes: [
        { op: '-', text: 'Network partition isolates Primary from Replicas' },
        { op: '~', text: 'Replica 1 auto-promotes without fencing Old Primary' },
        { op: '~', text: 'Active leaders: 1 → 2 (SPLIT-BRAIN!)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'leaders', label: 'LEADERS', value: '2 (SPLIT!)', tone: 'bad' },
        { id: 'data', label: 'INTEGRITY', value: 'corrupted!', tone: 'bad' },
        { id: 'avail', label: 'CLUSTER', value: 'diverged', tone: 'bad' },
        { id: 'rpo', label: 'RECOVERY', value: 'manual merge', tone: 'bad' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({
          status: 'warning',
          meter: { value: 48 },
          badge: { text: 'writes hit BOTH!', tone: 'danger' }
        }),
        makePrimary({
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 54 },
          badge: { text: 'OLD PRIMARY', tone: 'danger' },
          bottomPill: 'isolated · writes A'
        }),
        makeReplica1({
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 58 },
          badge: { text: 'NEW PRIMARY', tone: 'danger' },
          bottomPill: 'promoted · writes B'
        }),
        makeReplica2({
          status: 'warning',
          meter: { value: 25 },
          badge: { text: 'follows new', tone: 'warn' }
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', label: 'writes A' },
        { id: 'app-r1', from: 'app', to: 'replica-1', label: 'writes B' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'severed' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'severed' },
        { id: 'r1-r2', from: 'replica-1', to: 'replica-2', style: 'dashed' }
      ],
      flows: [
        { id: 'r8-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.3 },
        { id: 'r8-a', edgeIds: ['app-primary'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.9 },
        { id: 'r8-b', edgeIds: ['app-r1'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.9, phaseOffset: 0.45 },
        { id: 'r8-w', edgeIds: ['r1-r2'], kind: 'event', ratePerSec: 0.6, phaseOffset: 0.3 }
      ]
    },

    // STEP 9 — SOLUTION: Quorum + Fencing
    {
      step: 9,
      shortLabel: 'Quorum+Fencing',
      badge: 'SOLUTION',
      title: 'Guarantee one leader with quorum leases and fencing',
      summary: [
        'Patroni + etcd (Raft) grants a time-bounded leader lease only to a node that can reach a majority quorum.',
        'When the old primary loses its lease, it demotes and fences itself read-only (or STONITH cuts it off) before Replica 1 promotes cleanly.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why majority quorum?',
        text: 'At most one side of any network partition can hold a majority (≥ 2 of 3 nodes), making two simultaneous valid leases mathematically impossible.'
      },
      changes: [
        { op: '+', text: 'Patroni + etcd Raft consensus & leader lease' },
        { op: '~', text: 'Old Primary fenced read-only before promotion' },
        { op: '~', text: 'Active leaders: 2 → 1 (fencing token #42)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'leaders', label: 'LEADERS', value: '1 (token #42)', tone: 'good' },
        { id: 'data', label: 'INTEGRITY', value: 'safe (fenced)', tone: 'good' },
        { id: 'rto', label: 'FAILOVER RTO', value: '~12 s', tone: 'good' },
        { id: 'rpo', label: 'RPO', value: '0 (semi-sync)', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 33 }, bottomPill: 'writes → promoted' }),
        makePrimary({
          status: 'down',
          badge: { text: 'FENCED (read-only)', tone: 'danger' },
          bottomPill: 'lease expired'
        }),
        makeReplica1({
          tone: 'green',
          meter: { value: 36 },
          badge: { text: 'PROMOTED PRIMARY', tone: 'ok' },
          bottomPill: 'lease #42'
        }),
        makeReplica2({
          meter: { value: 28 },
          badge: { text: 'follows R1', tone: 'ok' }
        }),
        makeEtcd({
          badge: { text: 'majority 2/3', tone: 'ok' },
          bottomPill: 'token #42'
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', style: 'severed', label: 'blocked' },
        { id: 'app-r1', from: 'app', to: 'replica-1', label: 'writes' },
        { id: 'app-r2', from: 'app', to: 'replica-2', label: 'reads' },
        { id: 'r1-r2', from: 'replica-1', to: 'replica-2', style: 'solid', bidirectional: true, label: 'sync WAL' },
        { id: 'etcd-p', from: 'etcd', to: 'primary', style: 'severed', label: 'revoked' },
        { id: 'etcd-r1', from: 'etcd', to: 'replica-1', style: 'dashed', bidirectional: true, label: 'lease #42' },
        { id: 'etcd-r2', from: 'etcd', to: 'replica-2', style: 'dashed', label: 'watch' }
      ],
      flows: [
        { id: 'r9-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.2 },
        { id: 'r9-w', edgeIds: ['app-r1'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.15 },
        { id: 'r9-r', edgeIds: ['app-r2'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.45 },
        { id: 'r9-wal', edgeIds: ['r1-r2'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 'r9-hb1', edgeIds: ['etcd-r1'], kind: 'health', ratePerSec: 0.7, phaseOffset: 0.1 },
        { id: 'r9-hb2', edgeIds: ['etcd-r2'], kind: 'health', ratePerSec: 0.55, phaseOffset: 0.55 }
      ]
    },

    // STEP 10 — PLAYGROUND: Interactive Replication & Failover Lab
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: tune replication mode, lag, and failovers',
      summary: [
        'Use the controls above (or click Primary / Replica 1 directly) to test async, semi-sync, and full-sync replication under lag and node failures.',
        'Turn Quorum Fencing off and kill the Primary to trigger split-brain corruption — then re-enable fencing for a clean promotion.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Use semi-sync for RPO = 0 without stalling on 1 dead node · pin recent writers for read-your-writes · pin sessions for monotonic reads · require quorum + fencing for every automatic failover.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'write-lat', label: 'WRITE LATENCY', value: '12 ms', tone: 'good' },
        { id: 'rpo', label: 'RPO RISK', value: '0 bytes', tone: 'good' },
        { id: 'consistency', label: 'READ VIEW', value: 'consistent', tone: 'good' },
        { id: 'health', label: 'CLUSTER', value: 'healthy (3/3)', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeApp({ meter: { value: 34 }, bottomPill: 'sticky R/W' }),
        makePrimary({
          meter: { value: 34 },
          badge: { text: 'Primary', tone: 'ok' },
          bottomPill: 'semi-sync',
          interactiveKill: true
        }),
        makeReplica1({
          meter: { value: 30 },
          badge: { text: 'sync standby', tone: 'ok' },
          interactiveKill: true
        }),
        makeReplica2({
          meter: { value: 28 },
          badge: { text: 'lag 150 ms', tone: 'ok' }
        }),
        makeEtcd({
          badge: { text: 'Quorum 3/3 OK', tone: 'ok' },
          bottomPill: 'fencing active'
        })
      ],
      edges: [
        { id: 'users-app', from: 'users', to: 'app' },
        { id: 'app-primary', from: 'app', to: 'primary', label: 'writes + own' },
        { id: 'app-r1', from: 'app', to: 'replica-1', label: 'reads' },
        { id: 'app-r2', from: 'app', to: 'replica-2', label: 'reads' },
        { id: 'p-r1', from: 'primary', to: 'replica-1', style: 'solid', bidirectional: true, label: 'sync WAL' },
        { id: 'p-r2', from: 'primary', to: 'replica-2', style: 'dashed', label: 'async WAL' },
        { id: 'etcd-p', from: 'etcd', to: 'primary', style: 'dashed', bidirectional: true, label: 'lease' }
      ],
      flows: [
        { id: 'r10-in', edgeIds: ['users-app'], kind: 'request', ratePerSec: 1.25 },
        { id: 'r10-w', edgeIds: ['app-primary'], kind: 'request', ratePerSec: 0.95 },
        { id: 'r10-r1', edgeIds: ['app-r1'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.5 },
        { id: 'r10-r2', edgeIds: ['app-r2'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.6 },
        { id: 'r10-wal1', edgeIds: ['p-r1'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.2 },
        { id: 'r10-wal2', edgeIds: ['p-r2'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.35 },
        { id: 'r10-hb', edgeIds: ['etcd-p'], kind: 'health', ratePerSec: 0.6, phaseOffset: 0.15 }
      ]
    }
  ]
};
