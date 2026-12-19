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
  ingress: { gx: -3.0, gy: 3.0 },
  service: { gx: -1.0, gy: 1.0 },
  podA: { gx: 1.2, gy: -3.0 },
  podB: { gx: 3.0, gy: -1.2 },
  db: { gx: 3.4, gy: -3.4 },
  calloutTop: { gx: -2.7, gy: -2.7 }
};

function computeK8sSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const traffic = Number(state.traffic ?? 2000);
  const hpa = Boolean(state.hpa ?? true);
  const dbCoupledLiveness = Boolean(state.dbCoupledLiveness ?? false);
  const dbBlip = Boolean(state.dbBlip ?? false);

  const replicas = hpa ? Math.min(8, Math.max(2, Math.ceil(traffic / 1000))) : 2;
  const loadPerPod = Math.round((traffic / (replicas * 1000)) * 100);
  const overloaded = loadPerPod > 95;
  const cascadingCrash = dbBlip && dbCoupledLiveness;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'ingress',
      kind: 'load-balancer',
      label: 'K8s Service\nEndpoints',
      pos: POS.ingress,
      tone: 'teal',
      status: cascadingCrash ? 'down' : 'healthy',
      badge: { text: `${replicas} Ready Pods`, tone: cascadingCrash ? 'danger' : 'ok' }
    },
    {
      id: 'pod-a',
      kind: 'server',
      label: `App Pods\n(x${replicas})`,
      pos: POS.service,
      tone: cascadingCrash ? 'rose' : overloaded ? 'amber' : 'green',
      status: cascadingCrash ? 'down' : overloaded ? 'overloaded' : 'healthy',
      meter: { label: 'CPU', value: Math.min(100, loadPerPod), display: `${loadPerPod}%` },
      badge: {
        text: cascadingCrash ? 'CrashLoop!' : dbBlip ? 'Readiness Fail' : hpa ? 'HPA Active' : 'Fixed x2',
        tone: cascadingCrash ? 'danger' : overloaded || dbBlip ? 'warn' : 'ok'
      }
    },
    {
      id: 'db',
      kind: 'database',
      label: 'Postgres\nPrimary',
      pos: POS.db,
      tone: dbBlip ? 'rose' : 'violet',
      status: dbBlip ? 'down' : 'healthy',
      badge: { text: dbBlip ? '10s Failover!' : 'Healthy ✓', tone: dbBlip ? 'danger' : 'ok' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'ing-pod', from: 'ingress', to: 'pod-a', style: cascadingCrash ? 'severed' : 'solid' },
    { id: 'pod-db', from: 'pod-a', to: 'db', style: dbBlip ? 'severed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-in',
      edgeIds: ['ing-pod'],
      kind: cascadingCrash ? 'fail' : overloaded ? 'heavy' : 'request',
      ratePerSec: Math.min(2.0, traffic / 1500),
      failAtProgress: cascadingCrash ? 0.8 : undefined
    },
    {
      id: 'f-db',
      edgeIds: ['pod-db'],
      kind: dbBlip ? 'fail' : 'request',
      ratePerSec: 0.9,
      failAtProgress: dbBlip ? 0.85 : undefined
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'replicas', label: 'POD REPLICAS', value: cascadingCrash ? '0 / ' + replicas : `${replicas} Pods`, tone: cascadingCrash ? 'bad' : 'good' },
    { id: 'cpu', label: 'POD CPU', value: `${loadPerPod}%`, tone: overloaded ? 'bad' : 'good' },
    { id: 'availability', label: 'AVAILABILITY', value: cascadingCrash ? '0% (Restart Storm)' : dbBlip ? 'Degraded (No Restart)' : '99.99% ✓', tone: cascadingCrash ? 'bad' : dbBlip ? 'warn' : 'good' },
    { id: 'probe', label: 'LIVENESS', value: dbCoupledLiveness ? 'DB-Coupled!' : 'Process-Only ✓', tone: dbCoupledLiveness ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const CONTAINERS_KUBERNETES_DIAGRAM: LessonDiagramSpec = {
  slug: 'containers-kubernetes',
  legend: ['request', 'heavy', 'health', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Namespaces',
      badge: 'TECHNIQUE',
      title: 'Containers isolate processes using Linux namespaces and cgroups',
      summary: [
        'Unlike VMs that boot a full guest OS, containers share the host Linux kernel.',
        'Namespaces isolate visibility (PID, network, filesystem), while cgroups enforce strict CPU and memory limits.'
      ],
      metrics: [
        { id: 'replicas', label: 'ISOLATION', value: 'Namespaces', tone: 'good' },
        { id: 'cpu', label: 'QUOTAS', value: 'cgroups v2', tone: 'good' },
        { id: 'availability', label: 'BOOT TIME', value: '< 500 ms', tone: 'good' },
        { id: 'probe', label: 'OVERHEAD', value: 'Near-zero', tone: 'good' }
      ],
      nodes: [
        { id: 'host', kind: 'orchestrator', label: 'Linux Host\nKernel', pos: POS.ingress, tone: 'blue', status: 'healthy', badge: { text: 'Shared Kernel', tone: 'ok' } },
        { id: 'c1', kind: 'server', label: 'Container A\nPID/NET NS', pos: POS.podA, tone: 'green', status: 'healthy', bottomPill: 'cgroup: 1Gi' },
        { id: 'c2', kind: 'server', label: 'Container B\nPID/NET NS', pos: POS.podB, tone: 'teal', status: 'healthy', bottomPill: 'cgroup: 1Gi' }
      ],
      edges: [
        { id: 'e1', from: 'host', to: 'c1' },
        { id: 'e2', from: 'host', to: 'c2' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 0.7 },
        { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 0.7 }
      ]
    },
    {
      step: 2,
      shortLabel: 'Scheduling',
      badge: 'TECHNIQUE',
      title: 'The Scheduler filters and scores Nodes using resource requests',
      summary: [
        'When a Pod is created, kube-scheduler filters out nodes lacking requested CPU/memory or matching taints, then scores the remaining nodes.',
        'Pod resource requests drive scheduling, while memory limits trigger OOMKill (Exit 137) if exceeded.'
      ],
      metrics: [
        { id: 'replicas', label: 'PHASE 1', value: 'Filter Nodes', tone: 'neutral' },
        { id: 'cpu', label: 'PHASE 2', value: 'Score Spread', tone: 'neutral' },
        { id: 'availability', label: 'QOS CLASS', value: 'Guaranteed', tone: 'good' },
        { id: 'probe', label: 'OOM GUARD', value: 'req == limit', tone: 'good' }
      ],
      nodes: [
        { id: 'sched', kind: 'orchestrator', label: 'kube-\nscheduler', pos: POS.ingress, tone: 'blue', status: 'healthy', badge: { text: 'Filter + Score', tone: 'ok' } },
        { id: 'n1', kind: 'server', label: 'Node 1\n(80% full)', pos: POS.podA, tone: 'amber', status: 'warning' },
        { id: 'n2', kind: 'server', label: 'Node 2\n(20% full)', pos: POS.podB, tone: 'green', status: 'healthy', badge: { text: 'Selected ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'sched', to: 'n1', style: 'dashed' },
        { id: 'e2', from: 'sched', to: 'n2' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e2'], kind: 'event', ratePerSec: 0.9 }]
    },
    {
      step: 3,
      shortLabel: 'DB Liveness Bug',
      badge: 'PROBLEM',
      title: 'DB-coupled liveness probes turn brief DB blips into full outages',
      summary: [
        'If livenessProbe queries PostgreSQL, a 10-second DB failover causes kubelet to kill and restart every API pod at once.',
        'Even after PostgreSQL recovers, the fleet is stuck in a cold-start JVM restart storm.'
      ],
      callout: { kind: 'warn', label: 'Classic outage', text: 'Never point livenessProbe at external dependencies like databases or Redis.' },
      metrics: [
        { id: 'replicas', label: 'POD REPLICAS', value: '0 / 12!', tone: 'bad' },
        { id: 'cpu', label: 'RESTARTS', value: 'CrashLoop', tone: 'bad' },
        { id: 'availability', label: 'AVAILABILITY', value: '0% Outage!', tone: 'bad' },
        { id: 'probe', label: 'LIVENESS', value: 'DB-Coupled!', tone: 'bad' }
      ],
      nodes: [
        { id: 'ing', kind: 'load-balancer', label: 'K8s\nService', pos: POS.ingress, tone: 'teal', status: 'warning' },
        { id: 'pod', kind: 'server', label: 'API Pods\nRestarting', pos: POS.service, tone: 'rose', status: 'down', badge: { text: 'Killed by kubelet', tone: 'danger' } },
        { id: 'db', kind: 'database', label: 'Postgres\n10s Blip', pos: POS.db, tone: 'rose', status: 'down', badge: { text: 'Failover', tone: 'danger' } }
      ],
      edges: [
        { id: 'e1', from: 'ing', to: 'pod', style: 'severed' },
        { id: 'e2', from: 'pod', to: 'db', style: 'severed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'fail', ratePerSec: 1.0, failAtProgress: 0.7 }]
    },
    {
      step: 4,
      shortLabel: '3 Probes',
      badge: 'SOLUTION',
      title: 'Separate startup, readiness, and process-only liveness probes',
      summary: [
        'startupProbe protects slow-booting JVMs from premature kills; readinessProbe removes unready pods from Service traffic without restarting them.',
        'livenessProbe checks only local process health so external blips never trigger fleet-wide restarts.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'replicas', label: 'STARTUP', value: 'Boot Guard', tone: 'good' },
        { id: 'cpu', label: 'READINESS', value: 'Traffic Gate', tone: 'good' },
        { id: 'availability', label: 'AVAILABILITY', value: 'No Restart Storm', tone: 'good' },
        { id: 'probe', label: 'LIVENESS', value: 'Process-Only ✓', tone: 'good' }
      ],
      nodes: [
        { id: 'ing', kind: 'load-balancer', label: 'K8s\nService', pos: POS.ingress, tone: 'teal', status: 'healthy', badge: { text: 'Routes Ready Only', tone: 'ok' } },
        { id: 'pod', kind: 'server', label: 'API Pod\nWarm/Ready', pos: POS.service, tone: 'green', status: 'healthy', badge: { text: '3 Probes OK ✓', tone: 'ok' } },
        { id: 'db', kind: 'database', label: 'Postgres\nPrimary', pos: POS.db, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ing', to: 'pod' },
        { id: 'e2', from: 'pod', to: 'db' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.1 },
        { id: 'f2', edgeIds: ['e1'], kind: 'health', ratePerSec: 0.6 }
      ]
    },
    {
      step: 5,
      shortLabel: 'HPA & KEDA',
      badge: 'TECHNIQUE',
      title: 'HPA scales Pod replicas horizontally on CPU, RPS, or queue lag',
      summary: [
        'Horizontal Pod Autoscaler queries metrics-server or Prometheus every 15s and adjusts Deployment replicas to match demand.',
        'For Kafka/SQS workers, KEDA scales from 0 to N based on consumer lag.'
      ],
      metrics: [
        { id: 'replicas', label: 'REPLICAS', value: '2 -> 6 Pods', tone: 'good' },
        { id: 'cpu', label: 'POD CPU', value: '48% (Target 60)', tone: 'good' },
        { id: 'availability', label: 'SCALING', value: 'Horizontal', tone: 'good' },
        { id: 'probe', label: 'COOLDOWN', value: '5m Scale-down', tone: 'neutral' }
      ],
      nodes: [
        { id: 'hpa', kind: 'orchestrator', label: 'HPA\nController', pos: POS.ingress, tone: 'blue', status: 'healthy', badge: { text: 'CPU > 60% -> +4', tone: 'ok' } },
        { id: 'p1', kind: 'server', label: 'Pod Pool\n(2 -> 6)', pos: POS.podA, tone: 'green', status: 'healthy', meter: { label: 'CPU', value: 48, display: '48%' } },
        { id: 'ca', kind: 'gateway', label: 'Cluster\nAutoscaler', pos: POS.podB, tone: 'teal', status: 'healthy', bottomPill: 'adds EC2 nodes' }
      ],
      edges: [
        { id: 'e1', from: 'hpa', to: 'p1' },
        { id: 'e2', from: 'p1', to: 'ca', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 0.9 }]
    },
    {
      step: 6,
      shortLabel: 'SIGTERM Race',
      badge: 'PROBLEM',
      title: 'Async endpoint removal causes 502s during rolling updates',
      summary: [
        'When Kubernetes terminates a Pod, kubelet sends SIGTERM while kube-proxy removes the Pod IP from iptables in parallel.',
        'If the app closes its socket immediately, packets still in flight hit a closed port and return 502 Bad Gateway.'
      ],
      metrics: [
        { id: 'replicas', label: 'SHUTDOWN', value: 'Immediate', tone: 'bad' },
        { id: 'cpu', label: 'IPTABLES', value: 'Still Stale!', tone: 'bad' },
        { id: 'availability', label: '502 ERRORS', value: 'Spike on Deploy', tone: 'bad' },
        { id: 'probe', label: 'PRESTOP', value: 'Missing', tone: 'bad' }
      ],
      nodes: [
        { id: 'ing', kind: 'load-balancer', label: 'kube-proxy\n(Stale IP)', pos: POS.ingress, tone: 'amber', status: 'warning', badge: { text: '2s lag', tone: 'warn' } },
        { id: 'pod', kind: 'server', label: 'Terminating\nPod', pos: POS.service, tone: 'rose', status: 'down', badge: { text: 'Socket Closed!', tone: 'danger' } }
      ],
      edges: [{ id: 'e1', from: 'ing', to: 'pod', style: 'severed' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.0, failAtProgress: 0.9 }]
    },
    {
      step: 7,
      shortLabel: 'preStop Drain',
      badge: 'SOLUTION',
      title: 'preStop sleep + graceful shutdown + PDB achieve zero-downtime',
      summary: [
        'A 10-second preStop hook keeps the Pod accepting late-routed packets while kube-proxy finishes removing its Endpoint.',
        'Then SIGTERM triggers graceful HTTP draining while a PodDisruptionBudget guarantees minimum available capacity.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'replicas', label: 'PRESTOP', value: 'sleep 10s ✓', tone: 'good' },
        { id: 'cpu', label: 'GRACEFUL', value: 'In-flight finish', tone: 'good' },
        { id: 'availability', label: '502 ERRORS', value: '0 (Zero!) ✓', tone: 'good' },
        { id: 'probe', label: 'PDB GUARD', value: 'minAvail 75%', tone: 'good' }
      ],
      nodes: [
        { id: 'ing', kind: 'load-balancer', label: 'EndpointSlice\nUpdated', pos: POS.ingress, tone: 'teal', status: 'healthy', badge: { text: 'IP Removed ✓', tone: 'ok' } },
        { id: 'pod', kind: 'server', label: 'Draining\nPod', pos: POS.service, tone: 'amber', status: 'draining', badge: { text: 'preStop 10s', tone: 'ok' }, bottomPill: '0 dropped reqs' },
        { id: 'new', kind: 'server', label: 'New Pod\nReady', pos: POS.db, tone: 'green', status: 'healthy', badge: { text: 'Serving 100%', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'ing', to: 'pod', style: 'dashed' },
        { id: 'e2', from: 'ing', to: 'new' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 8,
      shortLabel: 'Summary',
      badge: 'RECAP',
      title: 'Resilient Kubernetes workloads combine isolation, probes, and draining',
      summary: [
        'Guaranteed memory QoS prevents OOM surprises, separated probes isolate external blips, and HPA + preStop hooks keep rollouts invisible to users.'
      ],
      metrics: [
        { id: 'replicas', label: 'SCALING', value: 'HPA + CA', tone: 'good' },
        { id: 'cpu', label: 'QOS', value: 'Mem req==lim', tone: 'good' },
        { id: 'availability', label: 'ROLLOUTS', value: '0-Downtime ✓', tone: 'good' },
        { id: 'probe', label: 'PROBES', value: '3 Separated', tone: 'good' }
      ],
      nodes: [
        { id: 'card', kind: 'callout-card', label: 'K8s\nChecklist', pos: POS.calloutTop, tone: 'teal', cardLines: [{ text: '1. Startup + Readiness + Local Liveness', highlight: true }, { text: '2. preStop + PDB + HPA' }] },
        { id: 'ing', kind: 'load-balancer', label: 'Service\nEndpoints', pos: POS.ingress, tone: 'teal', status: 'healthy' },
        { id: 'pod', kind: 'server', label: 'Autoscaled\nPods', pos: POS.service, tone: 'green', status: 'healthy', badge: { text: 'Healthy ✓', tone: 'ok' } }
      ],
      edges: [{ id: 'e1', from: 'ing', to: 'pod' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.2 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Simulate traffic spikes, HPA scaling, and DB-coupled liveness failures',
      summary: [
        'Adjust RPS, toggle HPA, and trigger a 10-second Postgres failover to see why process-only liveness prevents restart storms.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'replicas', label: 'POD REPLICAS', value: '2 Pods', tone: 'good' },
        { id: 'cpu', label: 'POD CPU', value: '100%', tone: 'warn' },
        { id: 'availability', label: 'AVAILABILITY', value: '99.99% ✓', tone: 'good' },
        { id: 'probe', label: 'LIVENESS', value: 'Process-Only ✓', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Trigger a DB blip with DB-coupled liveness on vs off to observe restart storms.',
    controls: [
      { id: 'traffic', kind: 'slider', label: 'Incoming Traffic', min: 500, max: 6000, step: 500, unit: 'RPS', defaultValue: 2000 },
      { id: 'hpa', kind: 'toggle', label: 'HPA Autoscaling Enabled', defaultValue: true },
      { id: 'dbCoupledLiveness', kind: 'toggle', label: 'DB-Coupled Liveness Probe (Bug)', defaultValue: false },
      { id: 'dbBlip', kind: 'toggle', label: 'Simulate 10s Postgres Failover', defaultValue: false }
    ],
    initialState: { traffic: 2000, hpa: true, dbCoupledLiveness: false, dbBlip: false },
    computeScene: computeK8sSandbox
  }
};
