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
  users: { gx: -2.1, gy: 2.9 }, // (-220, +18)
  lb: { gx: -0.3, gy: 0.5 }, // (-35, +5)
  lbStandby: { gx: 1.3, gy: 2.8 }, // (-66, +94)
  serverA: { gx: -1.1, gy: -3.4 }, // (+101, -103)
  serverB: { gx: 1.9, gy: -2.3 }, // (+185, -9)
  serverC: { gx: 4.9, gy: -1.2 }, // (+268, +85)
  callout: { gx: -3.7, gy: -1.3 } // (-106, -115) — upper left open space
};

const USERS_NODE: DiagramNodeSpec = {
  id: 'users',
  kind: 'users',
  label: 'Users',
  pos: POS.users,
  status: 'healthy',
  bottomPill: '200,000 users'
};

function makeServer(
  id: string,
  label: string,
  pos: { gx: number; gy: number },
  overrides: Partial<DiagramNodeSpec> = {}
): DiagramNodeSpec {
  return {
    id,
    kind: 'server',
    label,
    pos,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeLb(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'lb',
    kind: 'load-balancer',
    label: 'Load\nBalancer',
    pos: POS.lb,
    tone: 'amber',
    status: 'healthy',
    ...overrides
  };
}

function makePoolEdges(
  opts: {
    aStyle?: DiagramEdgeSpec['style'];
    bStyle?: DiagramEdgeSpec['style'];
    cStyle?: DiagramEdgeSpec['style'];
    fromId?: string;
    aLabel?: string;
    bLabel?: string;
    cLabel?: string;
  } = {}
): DiagramEdgeSpec[] {
  const src = opts.fromId ?? 'lb';
  return [
    {
      id: `${src}-a`,
      from: src,
      to: 'server-a',
      via: [{ gx: -1.1, gy: -0.8 }],
      style: opts.aStyle ?? 'solid',
      label: opts.aLabel
    },
    {
      id: `${src}-b`,
      from: src,
      to: 'server-b',
      style: opts.bStyle ?? 'solid',
      label: opts.bLabel
    },
    {
      id: `${src}-c`,
      from: src,
      to: 'server-c',
      via: [{ gx: 2.3, gy: 0.7 }],
      style: opts.cStyle ?? 'solid',
      label: opts.cLabel
    }
  ];
}

function computeLoadBalancerSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const rps = Number(state.traffic ?? 6000);
  const strategy = String(state.strategy ?? 'least-connections');
  const heavyMix = Boolean(state.heavyWork ?? false);
  const serverCount = Math.max(2, Math.min(4, Number(state.serverCount ?? 3)));
  const standbyEnabled = Boolean(state.standbyLb ?? true);
  const killed = Array.isArray(state.killedNodes) ? (state.killedNodes as string[]) : [];

  const fourPositions = [
    { gx: -1.4, gy: -3.6 },
    { gx: 1.2, gy: -2.7 },
    { gx: 3.8, gy: -1.8 },
    { gx: 6.1, gy: -0.8 }
  ];
  const threePositions = [POS.serverA, POS.serverB, POS.serverC];
  const twoPositions = [
    { gx: -0.2, gy: -3.0 },
    { gx: 3.4, gy: -1.6 }
  ];

  const coords =
    serverCount === 2 ? twoPositions : serverCount === 4 ? fourPositions : threePositions;
  const ids = ['server-a', 'server-b', 'server-c', 'server-d'].slice(0, serverCount);
  const names = ['Server A', 'Server B', 'Server C', 'Server D'].slice(0, serverCount);

  const lbPrimaryDead = killed.includes('lb');
  const activeLbId = lbPrimaryDead && standbyEnabled ? 'lb-standby' : 'lb';
  const lbAvailable = !lbPrimaryDead || standbyEnabled;

  const aliveServerIds = ids.filter((id) => !killed.includes(id));
  const healthyServers = aliveServerIds.length;

  // Capacity per server ~ 3,000 normal req/s; heavy workload adds 45% effective load
  const effectiveRps = heavyMix ? rps * 1.45 : rps;
  const serverCap = 3000;

  const nodes: DiagramNodeSpec[] = [
    {
      ...USERS_NODE,
      bottomPill: `${Math.round((rps / 6000) * 200000).toLocaleString()} users`
    }
  ];

  nodes.push(
    makeLb({
      status: lbPrimaryDead ? 'down' : 'healthy',
      badge: lbPrimaryDead
        ? { text: standbyEnabled ? 'failed over' : 'offline', tone: 'danger' }
        : undefined,
      bottomPill: !lbPrimaryDead
        ? strategy === 'round-robin'
          ? 'round robin'
          : strategy === 'weighted'
            ? 'weighted 2:1:1'
            : 'least connections'
        : undefined,
      interactiveKill: true
    })
  );

  if (standbyEnabled) {
    nodes.push({
      id: 'lb-standby',
      kind: 'load-balancer',
      label: 'Standby\nLB',
      pos: POS.lbStandby,
      tone: lbPrimaryDead ? 'amber' : 'stone',
      status: lbPrimaryDead ? 'healthy' : 'idle',
      badge: lbPrimaryDead
        ? { text: 'active VIP', tone: 'ok', position: 'bottom' }
        : { text: 'VRRP standby', tone: 'neutral', position: 'bottom' }
    });
  }

  let worstCpu = 0;
  const cpuByServer = new Map<string, number>();

  ids.forEach((id, idx) => {
    const isDead = killed.includes(id);
    let share = 0;
    if (!isDead && lbAvailable && healthyServers > 0) {
      if (strategy === 'round-robin' && heavyMix && healthyServers >= 2) {
        // Skew heavy requests onto the second healthy node to demonstrate round-robin blind spots
        const unluckyId = aliveServerIds[Math.min(1, aliveServerIds.length - 1)];
        share = id === unluckyId ? 0.56 : 0.44 / Math.max(1, healthyServers - 1);
      } else if (strategy === 'weighted') {
        const weights = aliveServerIds.map((sid) => (sid === 'server-a' ? 2 : 1));
        const totalW = weights.reduce((a, b) => a + b, 0);
        const myW = id === 'server-a' ? 2 : 1;
        share = myW / totalW;
      } else {
        share = 1 / healthyServers;
      }
    }

    const cpu = isDead || !lbAvailable ? 0 : Math.min(100, Math.round(((effectiveRps * share) / serverCap) * 100));
    cpuByServer.set(id, cpu);
    if (cpu > worstCpu) worstCpu = cpu;

    const status = isDead
      ? 'down'
      : cpu >= 92
        ? 'overloaded'
        : cpu >= 74
          ? 'warning'
          : lbAvailable
            ? 'healthy'
            : 'idle';

    nodes.push(
      makeServer(id, names[idx], coords[idx], {
        status,
        meter: isDead ? undefined : { value: cpu },
        badge: isDead
          ? { text: 'out of pool', tone: 'warn' }
          : cpu >= 95
            ? { text: `${Math.round((cpu - 88) * 3)} queued`, tone: 'danger' }
            : undefined,
        interactiveKill: true
      })
    );
  });

  const edges: DiagramEdgeSpec[] = [
    {
      id: `users-${activeLbId}`,
      from: 'users',
      to: activeLbId,
      style: lbAvailable ? 'solid' : 'severed'
    }
  ];

  if (standbyEnabled) {
    edges.push({
      id: 'lb-heartbeat',
      from: 'lb',
      to: 'lb-standby',
      style: lbPrimaryDead ? 'severed' : 'dashed',
      label: lbPrimaryDead ? 'VIP moved' : 'heartbeat'
    });
  }

  ids.forEach((id) => {
    const isDead = killed.includes(id);
    edges.push({
      id: `${activeLbId}-${id}`,
      from: activeLbId,
      to: id,
      style: !lbAvailable || isDead ? 'severed' : 'solid'
    });
  });

  const flows: PacketFlowSpec[] = [];
  const rateScale = Math.max(0.45, Math.min(1.6, rps / 6000));

  if (!lbAvailable || healthyServers === 0) {
    flows.push({
      id: 'sb-fail',
      edgeIds: [`users-${activeLbId}`],
      kind: 'fail',
      ratePerSec: 1.2 * rateScale,
      failAtProgress: 0.88
    });
  } else {
    aliveServerIds.forEach((id, idx) => {
      const cpu = cpuByServer.get(id) ?? 0;
      const isHeavyTarget =
        heavyMix &&
        (strategy !== 'round-robin' || id === aliveServerIds[Math.min(1, aliveServerIds.length - 1)]);

      flows.push({
        id: `sb-req-${id}`,
        edgeIds: [`users-${activeLbId}`, `${activeLbId}-${id}`],
        kind: isHeavyTarget ? 'heavy' : 'request',
        ratePerSec: (0.75 * rateScale) / Math.max(1, aliveServerIds.length * 0.55),
        phaseOffset: idx / Math.max(1, aliveServerIds.length)
      });

      if (cpu >= 98) {
        flows.push({
          id: `sb-drop-${id}`,
          edgeIds: [`${activeLbId}-${id}`],
          kind: 'fail',
          ratePerSec: 0.7,
          phaseOffset: 0.35,
          failAtProgress: 0.92
        });
      }
    });

    ids.forEach((id, idx) => {
      if (!killed.includes(id)) {
        flows.push({
          id: `sb-hc-${id}`,
          edgeIds: [`${activeLbId}-${id}`],
          kind: 'health',
          ratePerSec: 0.3,
          phaseOffset: idx * 0.25
        });
      }
    });
  }

  let latencyStr = '85 ms';
  let latencyTone: MetricCardSpec['tone'] = 'good';
  let errorStr = '0%';
  let errorTone: MetricCardSpec['tone'] = 'good';

  if (!lbAvailable || healthyServers === 0) {
    latencyStr = 'timeout';
    latencyTone = 'bad';
    errorStr = '100%';
    errorTone = 'bad';
  } else if (worstCpu >= 95) {
    const ms = Math.round(900 + (effectiveRps / (healthyServers * serverCap)) * 550);
    latencyStr = `${(ms / 1000).toFixed(1)} s`;
    latencyTone = 'bad';
    const errPct = Math.min(45, Math.max(3, Math.round((worstCpu - 91) * 2.4)));
    errorStr = `${errPct}%`;
    errorTone = 'bad';
  } else if (worstCpu >= 75) {
    const ms = Math.round(130 + (worstCpu - 70) * 8);
    latencyStr = `${ms} ms`;
    latencyTone = 'warn';
    errorStr = '0%';
    errorTone = 'good';
  } else {
    const ms = Math.round(55 + worstCpu * 0.8);
    latencyStr = `${ms} ms`;
    latencyTone = 'good';
    errorStr = '0%';
    errorTone = 'good';
  }

  const metrics: MetricCardSpec[] = [
    { id: 'rps', label: 'REQUESTS / S', value: rps.toLocaleString(), tone: 'neutral' },
    { id: 'latency', label: 'P95 LATENCY', value: latencyStr, tone: latencyTone },
    { id: 'errors', label: 'ERROR RATE', value: errorStr, tone: errorTone },
    {
      id: 'healthy',
      label: 'HEALTHY POOL',
      value: `${healthyServers} / ${serverCount}`,
      tone:
        healthyServers === 0
          ? 'bad'
          : healthyServers < serverCount
            ? 'warn'
            : 'good'
    },
    {
      id: 'front-door',
      label: 'FRONT DOOR',
      value: !lbAvailable ? 'down' : lbPrimaryDead ? 'standby' : 'primary',
      tone: !lbAvailable ? 'bad' : lbPrimaryDead ? 'warn' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const LOAD_BALANCING_DIAGRAM: LessonDiagramSpec = {
  slug: 'load-balancing',
  legend: ['request', 'heavy', 'health', 'fail'],
  sandbox: {
    hint: 'Adjust traffic, change strategy, scale the pool, or click any node to kill/revive it.',
    initialState: {
      traffic: 6000,
      strategy: 'least-connections',
      heavyWork: false,
      serverCount: 3,
      standbyLb: true,
      killedNodes: []
    },
    controls: [
      {
        id: 'traffic',
        kind: 'slider',
        label: 'Traffic',
        min: 2000,
        max: 14000,
        step: 1000,
        unit: 'req/s',
        defaultValue: 6000
      },
      {
        id: 'strategy',
        kind: 'select',
        label: 'Strategy',
        defaultValue: 'least-connections',
        options: [
          { value: 'round-robin', label: 'Round Robin' },
          { value: 'least-connections', label: 'Least Connections' },
          { value: 'weighted', label: 'Weighted (2:1:1)' }
        ]
      },
      {
        id: 'heavyWork',
        kind: 'toggle',
        label: 'Heavy Requests',
        defaultValue: false
      },
      {
        id: 'serverCount',
        kind: 'stepper',
        label: 'Servers',
        min: 2,
        max: 4,
        defaultValue: 3
      },
      {
        id: 'standbyLb',
        kind: 'toggle',
        label: 'Standby LB',
        defaultValue: true
      },
      {
        id: 'killedNodes',
        kind: 'node-kill',
        label: 'Kill / Revive',
        targets: [
          { id: 'lb', label: 'Primary LB' },
          { id: 'server-b', label: 'Server B' },
          { id: 'server-c', label: 'Server C' }
        ]
      }
    ],
    computeScene: computeLoadBalancerSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Hotspot
    {
      step: 1,
      shortLabel: 'Hotspot',
      badge: 'PROBLEM',
      title: 'Three servers, one DNS address',
      summary: [
        'We added two more JVM instances to handle peak traffic, yet DNS still resolves to a single IP — Server B.',
        'Every incoming request hammers Server B to 100% CPU while Servers A and C sit idle at 3%.',
        'Extra compute buys zero headroom until a single entry point spreads traffic across the fleet.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'DNS round-robin alone caches stale IPs at clients and ignores dead hosts for minutes.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '1.8 s', tone: 'bad' },
        { id: 'errors', label: 'ERROR RATE', value: '12%', tone: 'bad' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeServer('server-a', 'Server A', POS.serverA, { status: 'idle', meter: { value: 3 } }),
        makeServer('server-b', 'Server B', POS.serverB, {
          status: 'overloaded',
          meter: { value: 100 },
          badge: { text: '38 queued', tone: 'danger' }
        }),
        makeServer('server-c', 'Server C', POS.serverC, { status: 'idle', meter: { value: 3 } })
      ],
      edges: [{ id: 'users-b', from: 'users', to: 'server-b' }],
      flows: [
        { id: 'f1', edgeIds: ['users-b'], kind: 'request', ratePerSec: 1.5 },
        { id: 'f2', edgeIds: ['users-b'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.94, phaseOffset: 0.4 }
      ]
    },

    // STEP 2 — SOLUTION: Add Load Balancer
    {
      step: 2,
      shortLabel: 'Add LB',
      badge: 'SOLUTION',
      title: 'Place a load balancer in front',
      summary: [
        'A load balancer (LB) owns the public virtual IP while your application instances stay behind it in a private target pool.',
        'Clients talk only to the LB, which fans requests across Servers A, B, and C and relays responses back.',
        'CPU drops to ~34% per host, p95 latency plunges from 1.8 s to 88 ms, and errors disappear.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Decoupling clients from backend IPs lets you scale, replace, or restart servers invisibly.'
      },
      changes: [
        { op: '+', text: 'Load balancer front door' },
        { op: '~', text: 'Server B CPU 100% → 35%' },
        { op: '~', text: 'p95 latency 1.8 s → 88 ms' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '88 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb(),
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 34 } }),
        makeServer('server-b', 'Server B', POS.serverB, { meter: { value: 35 } }),
        makeServer('server-c', 'Server C', POS.serverC, { meter: { value: 33 } })
      ],
      edges: [{ id: 'users-lb', from: 'users', to: 'lb' }, ...makePoolEdges()],
      flows: [
        { id: 'r-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0 },
        { id: 'r-b', edgeIds: ['users-lb', 'lb-b'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 'r-c', edgeIds: ['users-lb', 'lb-c'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    },

    // STEP 3 — TECHNIQUE: Round Robin
    {
      step: 3,
      shortLabel: 'Round robin',
      badge: 'TECHNIQUE',
      title: 'Round robin: simple turn-taking',
      summary: [
        'Round robin cycles through the pool in order: A, then B, then C, then back to A.',
        'It needs almost zero state per request and works well when every server has identical hardware and similar request cost.'
      ],
      callout: {
        kind: 'tip',
        label: 'Good to know',
        text: 'Weighted round robin assigns proportional shares (e.g., 2:1:1) when instance sizes differ.'
      },
      changes: [
        { op: '~', text: 'Routing policy: round robin (A → B → C)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '88 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'round robin' }),
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 33 } }),
        makeServer('server-b', 'Server B', POS.serverB, { meter: { value: 34 } }),
        makeServer('server-c', 'Server C', POS.serverC, { meter: { value: 33 } })
      ],
      edges: [{ id: 'users-lb', from: 'users', to: 'lb' }, ...makePoolEdges()],
      flows: [
        { id: 'rr-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0 },
        { id: 'rr-b', edgeIds: ['users-lb', 'lb-b'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0.33 },
        { id: 'rr-c', edgeIds: ['users-lb', 'lb-c'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0.66 }
      ]
    },

    // STEP 4 — PROBLEM: Lumpy / Heavy Requests
    {
      step: 4,
      shortLabel: 'Heavy work',
      badge: 'PROBLEM',
      title: 'When requests are not equal',
      summary: [
        'A catalog lookup takes 8 ms while generating a PDF invoice takes 4 seconds, yet round robin counts requests instead of active work.',
        'When heavy requests line up on Server B, its Tomcat threads saturate at 97% CPU while A and C cruise at 24%.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Round robin is blind to backend saturation — it keeps feeding an overloaded node.'
      },
      changes: [
        { op: '+', text: 'Heavy report/export requests' },
        { op: '~', text: 'Server B CPU 34% → 97% (23 queued)' },
        { op: '~', text: 'p95 latency 88 ms → 1.2 s' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '1.2 s', tone: 'bad' },
        { id: 'errors', label: 'ERROR RATE', value: '4%', tone: 'warn' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'round robin' }),
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 24 } }),
        makeServer('server-b', 'Server B', POS.serverB, {
          status: 'overloaded',
          meter: { value: 97 },
          badge: { text: '23 queued', tone: 'danger' }
        }),
        makeServer('server-c', 'Server C', POS.serverC, { meter: { value: 25 } })
      ],
      edges: [{ id: 'users-lb', from: 'users', to: 'lb' }, ...makePoolEdges()],
      flows: [
        { id: 'hw-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0 },
        { id: 'hw-b', edgeIds: ['users-lb', 'lb-b'], kind: 'heavy', ratePerSec: 1.0, phaseOffset: 0.25 },
        { id: 'hw-b-fail', edgeIds: ['lb-b'], kind: 'fail', ratePerSec: 0.35, failAtProgress: 0.9, phaseOffset: 0.6 },
        { id: 'hw-c', edgeIds: ['users-lb', 'lb-c'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.5 }
      ]
    },

    // STEP 5 — TECHNIQUE: Least Connections
    {
      step: 5,
      shortLabel: 'Least conns',
      badge: 'TECHNIQUE',
      title: 'Least connections tracks in-flight work',
      summary: [
        'Least connections routes each new request to whichever server holds the fewest active in-flight connections.',
        'While Server B chews through a slow export, lighter traffic automatically steers toward A and C, smoothing tail latency to 135 ms.'
      ],
      callout: {
        kind: 'insight',
        label: 'Production tip',
        text: 'Envoy and NGINX scale this with "Power of Two Choices" (P2C): sample two random hosts and pick the less busy one.'
      },
      changes: [
        { op: '~', text: 'Strategy: round robin → least connections' },
        { op: '~', text: 'Server B CPU 97% → 54%, queue cleared' },
        { op: '~', text: 'p95 latency 1.2 s → 135 ms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '135 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'least connections' }),
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 49 } }),
        makeServer('server-b', 'Server B', POS.serverB, { meter: { value: 54 } }),
        makeServer('server-c', 'Server C', POS.serverC, { meter: { value: 48 } })
      ],
      edges: [{ id: 'users-lb', from: 'users', to: 'lb' }, ...makePoolEdges()],
      flows: [
        { id: 'lc-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 0.95, phaseOffset: 0 },
        { id: 'lc-b', edgeIds: ['users-lb', 'lb-b'], kind: 'heavy', ratePerSec: 0.45, phaseOffset: 0.3 },
        { id: 'lc-c', edgeIds: ['users-lb', 'lb-c'], kind: 'request', ratePerSec: 0.95, phaseOffset: 0.6 }
      ]
    },

    // STEP 6 — TECHNIQUE: Health Checks
    {
      step: 6,
      shortLabel: 'Health checks',
      badge: 'TECHNIQUE',
      title: 'Health checks isolate crashed servers',
      summary: [
        'Every few seconds the LB probes GET /actuator/health/readiness on each host.',
        'When Server C crashes with an OutOfMemoryError and misses three consecutive probes, it is ejected from the pool while A and B absorb traffic with 0% errors.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Keep readiness checks shallow — probing a slow database inside /health can eject your entire healthy fleet at once.'
      },
      changes: [
        { op: '-', text: 'Server C crashed → pulled out of pool' },
        { op: '+', text: 'Active health probes (green rings)' },
        { op: '~', text: 'A & B absorb load (~58% CPU), 0% errors' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '150 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '2 / 3', tone: 'warn' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'least connections' }),
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 57 } }),
        makeServer('server-b', 'Server B', POS.serverB, { meter: { value: 59 } }),
        makeServer('server-c', 'Server C', POS.serverC, {
          status: 'down',
          badge: { text: 'out of pool', tone: 'warn' }
        })
      ],
      edges: [
        { id: 'users-lb', from: 'users', to: 'lb' },
        ...makePoolEdges({ cStyle: 'severed' })
      ],
      flows: [
        { id: 'hc-req-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 1.0, phaseOffset: 0 },
        { id: 'hc-req-b', edgeIds: ['users-lb', 'lb-b'], kind: 'request', ratePerSec: 1.0, phaseOffset: 0.5 },
        { id: 'hc-probe-a', edgeIds: ['lb-a'], kind: 'health', ratePerSec: 0.35, phaseOffset: 0.2 },
        { id: 'hc-probe-b', edgeIds: ['lb-b'], kind: 'health', ratePerSec: 0.35, phaseOffset: 0.7 }
      ]
    },

    // STEP 7 — PROBLEM: LB as SPOF
    {
      step: 7,
      shortLabel: 'LB fails',
      badge: 'PROBLEM',
      title: 'Who balances the load balancer?',
      summary: [
        'All three app servers are healthy, yet a single load balancer just became our new single point of failure.',
        'If the LB node loses power or crashes, every request fails with a 100% outage even though the backend fleet is idle.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Redundancy behind the front door is useless if the front door itself has no backup.'
      },
      changes: [
        { op: '-', text: 'Primary Load Balancer down' },
        { op: '~', text: 'Error rate 0% → 100% (total outage)' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: 'timeout', tone: 'bad' },
        { id: 'errors', label: 'ERROR RATE', value: '100%', tone: 'bad' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ status: 'down', badge: { text: 'SPOF offline', tone: 'danger' } }),
        makeServer('server-a', 'Server A', POS.serverA, { status: 'idle', meter: { value: 2 } }),
        makeServer('server-b', 'Server B', POS.serverB, { status: 'idle', meter: { value: 2 } }),
        makeServer('server-c', 'Server C', POS.serverC, { status: 'idle', meter: { value: 2 } })
      ],
      edges: [
        { id: 'users-lb', from: 'users', to: 'lb', style: 'severed' },
        ...makePoolEdges({ aStyle: 'severed', bStyle: 'severed', cStyle: 'severed' })
      ],
      flows: [
        { id: 'spof-fail', edgeIds: ['users-lb'], kind: 'fail', ratePerSec: 1.4, failAtProgress: 0.9 }
      ]
    },

    // STEP 8 — SOLUTION: Active-Passive Standby
    {
      step: 8,
      shortLabel: 'Standby LB',
      badge: 'SOLUTION',
      title: 'Pair it with a warm standby',
      summary: [
        'We deploy a second load balancer in active-passive mode sharing a floating virtual IP (VIP) via VRRP/Keepalived.',
        'The standby listens for sub-second heartbeats from the primary and stays ready to claim the VIP instantly.'
      ],
      callout: {
        kind: 'tip',
        label: 'At larger scale',
        text: 'Cloud providers run active-active LB fleets behind DNS + Anycast/ECMP so multiple balancers serve traffic concurrently.'
      },
      changes: [
        { op: '+', text: 'Standby LB with VRRP heartbeat' },
        { op: '~', text: 'Primary restored, 0% errors' }
      ],
      completedObjectives: [0, 1, 2],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '90 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'active VIP' }),
        {
          id: 'lb-standby',
          kind: 'load-balancer',
          label: 'Standby\nLB',
          pos: POS.lbStandby,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'VRRP standby', tone: 'neutral', position: 'bottom' }
        },
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 34 } }),
        makeServer('server-b', 'Server B', POS.serverB, { meter: { value: 35 } }),
        makeServer('server-c', 'Server C', POS.serverC, { meter: { value: 33 } })
      ],
      edges: [
        { id: 'users-lb', from: 'users', to: 'lb' },
        { id: 'lb-hb', from: 'lb', to: 'lb-standby', style: 'dashed', label: 'heartbeat' },
        ...makePoolEdges()
      ],
      flows: [
        { id: 'st-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0 },
        { id: 'st-b', edgeIds: ['users-lb', 'lb-b'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 'st-c', edgeIds: ['users-lb', 'lb-c'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.66 },
        { id: 'st-hb', edgeIds: ['lb-hb'], kind: 'health', ratePerSec: 0.55 }
      ]
    },

    // STEP 9 — SOLUTION: Automatic Failover
    {
      step: 9,
      shortLabel: 'Failover',
      badge: 'SOLUTION',
      title: 'Automatic failover in seconds',
      summary: [
        'When the primary LB dies, heartbeats stop and the standby claims the floating virtual IP automatically.',
        'Clients keep dialing the exact same address while traffic seamlessly flows through the standby to all three servers.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Because the VIP moves at the network layer, clients do not wait for slow DNS TTL expiration.'
      },
      changes: [
        { op: '-', text: 'Primary LB crashed' },
        { op: '~', text: 'Standby LB promoted to active VIP' },
        { op: '~', text: 'Traffic rerouted automatically' }
      ],
      completedObjectives: [0, 1, 2, 3],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '95 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ status: 'down', badge: { text: 'offline', tone: 'danger' } }),
        {
          id: 'lb-standby',
          kind: 'load-balancer',
          label: 'Standby\nLB',
          pos: POS.lbStandby,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'active VIP', tone: 'ok', position: 'bottom' }
        },
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 35 } }),
        makeServer('server-b', 'Server B', POS.serverB, { meter: { value: 36 } }),
        makeServer('server-c', 'Server C', POS.serverC, { meter: { value: 34 } })
      ],
      edges: [
        { id: 'users-sb', from: 'users', to: 'lb-standby' },
        { id: 'lb-hb', from: 'lb', to: 'lb-standby', style: 'severed', label: 'VIP moved' },
        { id: 'sb-a', from: 'lb-standby', to: 'server-a', via: [{ gx: -0.2, gy: -0.6 }] },
        { id: 'sb-b', from: 'lb-standby', to: 'server-b', via: [{ gx: 1.5, gy: 0.3 }] },
        { id: 'sb-c', from: 'lb-standby', to: 'server-c' }
      ],
      flows: [
        { id: 'fo-a', edgeIds: ['users-sb', 'sb-a'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0 },
        { id: 'fo-b', edgeIds: ['users-sb', 'sb-b'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.33 },
        { id: 'fo-c', edgeIds: ['users-sb', 'sb-c'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.66 }
      ]
    },

    // STEP 10 — TECHNIQUE: L7 Path Routing
    {
      step: 10,
      shortLabel: 'L7 routing',
      badge: 'TECHNIQUE',
      title: 'Layer-7 routing inspects HTTP paths',
      summary: [
        'A Layer-4 balancer sees only TCP packets, but a Layer-7 balancer terminates TLS and reads HTTP paths and headers.',
        'One front door can steer /api/orders to Spring Boot services, /payments to isolated PCI hosts, and /assets to static storage.'
      ],
      callout: {
        kind: 'tip',
        label: 'Trade-off',
        text: 'L7 unlocks canary splits, JWT header checks, and per-route retries, at higher CPU cost than pure L4 packet forwarding.'
      },
      changes: [
        { op: '+', text: 'L7 HTTP path routing rules' },
        { op: '~', text: 'Specialized target pools per domain' }
      ],
      completedObjectives: [0, 1, 2, 3],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '82 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'TARGET POOLS', value: '3 pools', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'L7 HTTP router' }),
        makeServer('server-a', 'Orders API', POS.serverA, { tone: 'blue', meter: { value: 38 } }),
        makeServer('server-b', 'Payments', POS.serverB, { tone: 'violet', meter: { value: 42 } }),
        makeServer('server-c', 'Static CDN', POS.serverC, { tone: 'green', meter: { value: 18 } }),
        {
          id: 'l7-rules',
          kind: 'callout-card',
          label: 'L7 Routing Rules',
          pos: POS.callout,
          cardLines: [
            { text: '/api/orders/* → Orders API', highlight: true },
            { text: '/payments/*   → Payments' },
            { text: '/assets/*     → Static CDN' }
          ]
        }
      ],
      edges: [
        { id: 'users-lb', from: 'users', to: 'lb' },
        ...makePoolEdges({ aLabel: '/orders', bLabel: '/payments', cLabel: '/assets' })
      ],
      flows: [
        { id: 'l7-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0 },
        { id: 'l7-b', edgeIds: ['users-lb', 'lb-b'], kind: 'heavy', ratePerSec: 0.55, phaseOffset: 0.35 },
        { id: 'l7-c', edgeIds: ['users-lb', 'lb-c'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.7 }
      ]
    },

    // STEP 11 — TECHNIQUE: Zero-Downtime Rolling Deploy
    {
      step: 11,
      shortLabel: 'Drain deploy',
      badge: 'TECHNIQUE',
      title: 'Zero-downtime deploy with connection draining',
      summary: [
        'To release v2.4 without dropping a single user request, Server C fails readiness first so the LB stops sending new traffic.',
        'Server C finishes its remaining in-flight requests (connection draining), restarts on v2.4, passes readiness, and rejoins the pool.'
      ],
      callout: {
        kind: 'tip',
        label: 'Spring Boot setting',
        text: 'Enable server.shutdown=graceful and give Kubernetes terminationGracePeriodSeconds longer than your drain timeout.'
      },
      changes: [
        { op: '~', text: 'Server C entering drain mode (no new reqs)' },
        { op: '~', text: 'A & B carry live traffic smoothly (0% errors)' }
      ],
      completedObjectives: [0, 1, 2, 3, 4],
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '96 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'ACTIVE POOL', value: '2 / 3', tone: 'warn' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'draining Server C' }),
        makeServer('server-a', 'Server A', POS.serverA, { sublabel: 'v2.4', tone: 'green', meter: { value: 52 } }),
        makeServer('server-b', 'Server B', POS.serverB, { sublabel: 'v2.4', tone: 'green', meter: { value: 54 } }),
        makeServer('server-c', 'Server C', POS.serverC, {
          sublabel: 'v2.3 → v2.4',
          status: 'draining',
          meter: { value: 12 },
          badge: { text: 'draining 4 reqs', tone: 'warn' }
        })
      ],
      edges: [
        { id: 'users-lb', from: 'users', to: 'lb' },
        ...makePoolEdges({ cStyle: 'dashed', cLabel: 'draining' })
      ],
      flows: [
        { id: 'dr-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 1.0, phaseOffset: 0 },
        { id: 'dr-b', edgeIds: ['users-lb', 'lb-b'], kind: 'request', ratePerSec: 1.0, phaseOffset: 0.5 },
        { id: 'dr-c', edgeIds: ['lb-c'], kind: 'response', ratePerSec: 0.35, phaseOffset: 0.25 }
      ]
    },

    // STEP 12 — PLAYGROUND & RECAP
    {
      step: 12,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment & recap',
      summary: [
        'Use the live controls above the diagram — or click any server or the primary LB directly — to inject traffic spikes, switch strategies, and test failover.',
        'Notice how Round Robin collapses under Heavy Requests while Least Connections holds steady, and how Standby LB absorbs a primary crash.'
      ],
      callout: {
        kind: 'insight',
        label: 'Recap checklist',
        text: 'Spread load behind one front door · prefer Least Connections for mixed work · keep health checks shallow · remove LB SPOF · drain before shutdown.'
      },
      completedObjectives: [0, 1, 2, 3, 4],
      sandboxEnabled: true,
      metrics: [
        { id: 'rps', label: 'REQUESTS / S', value: '6,000', tone: 'neutral' },
        { id: 'latency', label: 'P95 LATENCY', value: '86 ms', tone: 'good' },
        { id: 'errors', label: 'ERROR RATE', value: '0%', tone: 'good' },
        { id: 'healthy', label: 'HEALTHY POOL', value: '3 / 3', tone: 'good' },
        { id: 'front-door', label: 'FRONT DOOR', value: 'primary', tone: 'good' }
      ],
      nodes: [
        USERS_NODE,
        makeLb({ bottomPill: 'least connections', interactiveKill: true }),
        {
          id: 'lb-standby',
          kind: 'load-balancer',
          label: 'Standby\nLB',
          pos: POS.lbStandby,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'VRRP standby', tone: 'neutral', position: 'bottom' }
        },
        makeServer('server-a', 'Server A', POS.serverA, { meter: { value: 34 }, interactiveKill: true }),
        makeServer('server-b', 'Server B', POS.serverB, { meter: { value: 35 }, interactiveKill: true }),
        makeServer('server-c', 'Server C', POS.serverC, { meter: { value: 33 }, interactiveKill: true })
      ],
      edges: [
        { id: 'users-lb', from: 'users', to: 'lb' },
        { id: 'lb-heartbeat', from: 'lb', to: 'lb-standby', style: 'dashed', label: 'heartbeat' },
        ...makePoolEdges()
      ],
      flows: [
        { id: 'p-a', edgeIds: ['users-lb', 'lb-a'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0 },
        { id: 'p-b', edgeIds: ['users-lb', 'lb-b'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.33 },
        { id: 'p-c', edgeIds: ['users-lb', 'lb-c'], kind: 'request', ratePerSec: 0.8, phaseOffset: 0.66 }
      ]
    }
  ]
};
