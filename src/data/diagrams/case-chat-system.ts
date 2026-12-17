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
// Every simultaneous pair is spaced >= 2.8 grid units apart with safe badge/pill margins.
const POS = {
  // Step 1: Scope & scale overview
  s1Users: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s1Platform: { gx: -0.6, gy: 0.6 }, // (-53, 0)
  s1Store: { gx: 3.2, gy: -0.8 }, // (+176, +55)
  s1Card: { gx: 0.2, gy: -4.4 }, // (+202, -97)

  // Step 2: HTTP short-polling storm
  s2Clients: { gx: -2.7, gy: 3.7 }, // (-282, +23)
  s2Api: { gx: 0.5, gy: 0.5 }, // (0, +23)
  s2Db: { gx: 3.7, gy: -2.7 }, // (+282, +23)
  s2Card: { gx: -2.7, gy: -2.7 }, // (0, -124)

  // Step 3: Persistent WebSockets
  s3Alice: { gx: -4.4, gy: 1.6 }, // (-264, -64)
  s3Bob: { gx: -1.6, gy: 4.4 }, // (-264, +64)
  s3Lb: { gx: -0.6, gy: 0.6 }, // (-53, 0)
  s3Gw: { gx: 2.8, gy: -2.8 }, // (+246, 0)

  // Step 4: Split stateful sockets
  s4Alice: { gx: -4.9, gy: 0.5 }, // (-238, -101)
  s4Bob: { gx: 0.5, gy: -4.9 }, // (+238, -101)
  s4GwA: { gx: -0.7, gy: 3.1 }, // (-167, +55)
  s4GwB: { gx: 3.1, gy: -0.7 }, // (+167, +55)
  s4Card: { gx: -2.4, gy: -2.4 }, // (0, -110)

  // Step 5 & Step 12 (Sandbox): Full 6-node WebSocket mesh diamond
  meshAlice: { gx: -5.2, gy: 0.8 }, // (-264, -101)
  meshBob: { gx: 0.8, gy: -5.2 }, // (+264, -101)
  meshGwA: { gx: -1.8, gy: 2.2 }, // (-176, +9)
  meshGwB: { gx: 2.2, gy: -1.8 }, // (+176, +9)
  meshRedis: { gx: -2.2, gy: -2.2 }, // (0, -101)
  meshBus: { gx: 2.2, gy: 2.2 }, // (0, +101)

  // Step 6: Persist + Snowflake ordering
  s6Alice: { gx: -4.8, gy: 1.2 }, // (-264, -83)
  s6GwA: { gx: -1.8, gy: 2.2 }, // (-176, +9)
  s6Svc: { gx: 0, gy: 0 }, // (0, 0)
  s6Db: { gx: 3.8, gy: -0.4 }, // (+185, +78)
  s6Bob: { gx: 0.8, gy: -4.6 }, // (+238, -87)
  s6Card: { gx: -2.6, gy: -2.6 }, // (0, -120)

  // Step 7: Offline & multi-device gap
  s7Alice: { gx: -4.8, gy: 1.2 }, // (-264, -83)
  s7GwA: { gx: -1.8, gy: 2.2 }, // (-176, +9)
  s7Bus: { gx: 0.4, gy: 0.4 }, // (0, +18)
  s7Phone: { gx: 0.4, gy: -4.4 }, // (+211, -92)
  s7Laptop: { gx: 4.2, gy: -0.6 }, // (+211, +83)

  // Step 8: Cursor + Push sync
  s8Store: { gx: -1.8, gy: 2.2 }, // (-176, +9)
  s8Sync: { gx: 0, gy: 0 }, // (0, 0)
  s8Push: { gx: -2.4, gy: -2.4 }, // (0, -110)
  s8Cursor: { gx: 1.6, gy: 3.4 }, // (-79, +115)
  s8Phone: { gx: 0.8, gy: -4.8 }, // (+246, -92)
  s8Laptop: { gx: 4.4, gy: -0.6 }, // (+220, +87)

  // Step 9: Group fan-out vs Mega-channel pull
  s9Alice: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s9Kafka: { gx: -0.6, gy: 0.6 }, // (-53, 0)
  s9Small: { gx: -0.2, gy: -3.8 }, // (+158, -92)
  s9Mega: { gx: 3.8, gy: 0.2 }, // (+158, +92)
  s9Members: { gx: 3.5, gy: -3.5 }, // (+308, 0)

  // Step 10: Presence storm
  s10Alice: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s10Presence: { gx: 0.2, gy: 0.2 }, // (0, +9)
  s10Friends: { gx: 3.4, gy: -3.0 }, // (+282, +9)
  s10Card: { gx: -2.6, gy: -2.6 }, // (0, -120)

  // Step 11: Presence TTL
  s11Alice: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s11Presence: { gx: -0.5, gy: 0.5 }, // (-44, 0)
  s11Redis: { gx: 0.3, gy: -4.1 }, // (+194, -87)
  s11Friends: { gx: 4.1, gy: -0.3 } // (+194, +87)
};

function computeChatSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const transport = String(state.transport ?? 'websocket-mesh');
  const bobOnline = Boolean(state.bobOnline ?? true);
  const groupSize = String(state.groupSize ?? 'dm-2');
  const presenceTtl = Boolean(state.presenceTtl ?? true);

  const isPolling = transport === 'http-polling';
  const isMega = groupSize === 'mega-50k';
  const isGroup = groupSize === 'group-100';

  const bobLabel = isMega
    ? 'Channel\n50k Users'
    : isGroup
      ? 'Group\n100 Users'
      : 'Bob\nPhone';

  const bobKind: DiagramNodeSpec['kind'] = isMega || isGroup ? 'users' : 'client';

  // Metrics
  const deliveryMetric: MetricCardSpec = isPolling
    ? {
        id: 'delivery',
        label: 'DELIVERY P95',
        value: isMega ? '~2,400 ms' : isGroup ? '~1,400 ms' : '~1,050 ms',
        tone: 'bad'
      }
    : !bobOnline
      ? { id: 'delivery', label: 'DELIVERY P95', value: 'Push + Sync', tone: 'warn' }
      : isMega
        ? { id: 'delivery', label: 'DELIVERY P95', value: '~180 ms pull', tone: 'warn' }
        : isGroup
          ? { id: 'delivery', label: 'DELIVERY P95', value: '~65 ms', tone: 'good' }
          : { id: 'delivery', label: 'DELIVERY P95', value: '~35 ms', tone: 'good' };

  const fanoutMetric: MetricCardSpec = isPolling
    ? {
        id: 'fanout',
        label: 'GATEWAY FAN-OUT',
        value: isMega ? '50k poll flood!' : isGroup ? '100× poll storm' : '50M poll/s!',
        tone: 'bad'
      }
    : isMega
      ? { id: 'fanout', label: 'GATEWAY FAN-OUT', value: 'Pull partition', tone: 'good' }
      : isGroup
        ? { id: 'fanout', label: 'GATEWAY FAN-OUT', value: '100× Kafka push', tone: 'good' }
        : { id: 'fanout', label: 'GATEWAY FAN-OUT', value: '1-to-1 Pub/Sub', tone: 'good' };

  const offlineMetric: MetricCardSpec = isPolling
    ? {
        id: 'offline',
        label: 'OFFLINE HANDLING',
        value: bobOnline ? 'Online (poll)' : 'Poll on return',
        tone: 'warn'
      }
    : bobOnline
      ? { id: 'offline', label: 'OFFLINE HANDLING', value: 'Live Socket ✓', tone: 'good' }
      : { id: 'offline', label: 'OFFLINE HANDLING', value: 'APNs + Cursor', tone: 'good' };

  const presenceMetric: MetricCardSpec = presenceTtl
    ? { id: 'presence', label: 'PRESENCE LOAD', value: 'Low (60s TTL)', tone: 'good' }
    : { id: 'presence', label: 'PRESENCE LOAD', value: 'Storm (N×M!)', tone: 'bad' };

  const metrics: MetricCardSpec[] = [deliveryMetric, fanoutMetric, offlineMetric, presenceMetric];

  // Nodes
  const aliceNode: DiagramNodeSpec = {
    id: 'alice',
    kind: 'client',
    label: 'Alice\nSender',
    pos: POS.meshAlice,
    tone: isPolling ? 'amber' : 'blue',
    status: isPolling ? 'warning' : 'healthy',
    badge: isPolling
      ? { text: 'GET /msg 1s', tone: 'warn' }
      : { text: 'wss:// live', tone: 'ok' },
    bottomPill: isMega ? 'posts to 50k' : isGroup ? 'posts to 100' : 'sends DM'
  };

  const gwANode: DiagramNodeSpec = isPolling
    ? {
        id: 'gw-a',
        kind: 'server',
        label: 'HTTP API\nFleet',
        pos: POS.meshGwA,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: '50M poll QPS!', tone: 'danger' },
        bottomPill: '99% empty GET'
      }
    : {
        id: 'gw-a',
        kind: 'gateway',
        label: 'Gateway\nPod A',
        pos: POS.meshGwA,
        tone: presenceTtl ? 'green' : 'amber',
        status: presenceTtl ? 'healthy' : 'warning',
        badge: presenceTtl
          ? { text: 'Snowflake ID ✓', tone: 'ok' }
          : { text: 'presence flood!', tone: 'danger' },
        bottomPill: 'holds Alice'
      };

  const redisNode: DiagramNodeSpec = {
    id: 'redis-reg',
    kind: 'cache',
    label: 'Redis\nSess+TTL',
    pos: POS.meshRedis,
    tone: presenceTtl ? 'teal' : 'rose',
    status: presenceTtl ? 'healthy' : 'overloaded',
    badge: presenceTtl
      ? { text: '60s TTL · calm', tone: 'ok' }
      : { text: 'N×M blip storm!', tone: 'danger' },
    bottomPill: isPolling ? 'no socket map' : 'user → gw map'
  };

  const busNode: DiagramNodeSpec = isPolling
    ? {
        id: 'routing-bus',
        kind: 'database',
        label: 'ScyllaDB\nStore',
        pos: POS.meshBus,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'hot read storm', tone: 'danger' },
        bottomPill: 'polled every 1s'
      }
    : isMega
      ? {
          id: 'routing-bus',
          kind: 'database',
          label: 'Channel\nPartition',
          pos: POS.meshBus,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'client pull ✓', tone: 'ok' },
          bottomPill: 'no 50k fan-out'
        }
      : isGroup
        ? {
            id: 'routing-bus',
            kind: 'queue',
            label: 'Kafka\nFan-out',
            pos: POS.meshBus,
            tone: 'amber',
            status: 'healthy',
            badge: { text: '100× async bus', tone: 'ok' },
            bottomPill: 'ScyllaDB saved'
          }
        : {
            id: 'routing-bus',
            kind: 'queue',
            label: 'Pub/Sub\nBus',
            pos: POS.meshBus,
            tone: 'violet',
            status: 'healthy',
            badge: { text: 'gw-A → gw-B', tone: 'ok' },
            bottomPill: 'ScyllaDB saved'
          };

  const gwBNode: DiagramNodeSpec = isPolling
    ? {
        id: 'gw-b',
        kind: 'server',
        label: 'Poll API\nPod B',
        pos: POS.meshGwB,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'no server push', tone: 'danger' },
        bottomPill: 'DB read spikes'
      }
    : !bobOnline
      ? {
          id: 'gw-b',
          kind: 'orchestrator',
          label: 'APNs/FCM\n+ Cursor',
          pos: POS.meshGwB,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'push + catch-up', tone: 'warn' },
          bottomPill: 'msg_id > cursor'
        }
      : {
          id: 'gw-b',
          kind: 'gateway',
          label: 'Gateway\nPod B',
          pos: POS.meshGwB,
          tone: presenceTtl ? 'green' : 'amber',
          status: presenceTtl ? 'healthy' : 'warning',
          badge: isMega
            ? { text: 'pull edge ✓', tone: 'ok' }
            : { text: 'push < 50 ms', tone: 'ok' },
          bottomPill: isMega ? 'serves 50k pull' : 'holds Bob'
        };

  const bobNode: DiagramNodeSpec = !bobOnline
    ? {
        id: 'bob',
        kind: bobKind,
        label: bobLabel,
        pos: POS.meshBob,
        tone: 'stone',
        status: 'down',
        badge: { text: 'Offline subway', tone: 'danger' },
        bottomPill: isPolling ? 'polls on return' : 'woken by push'
      }
    : {
        id: 'bob',
        kind: bobKind,
        label: bobLabel,
        pos: POS.meshBob,
        tone: isPolling ? 'amber' : 'blue',
        status: isPolling ? 'warning' : 'healthy',
        badge: isPolling
          ? { text: '1s poll lag', tone: 'warn' }
          : isMega
            ? { text: 'pulls partition', tone: 'ok' }
            : { text: 'wss:// live', tone: 'ok' },
        bottomPill: isPolling ? 'battery drain' : 'cursor acked ✓'
      };

  const nodes: DiagramNodeSpec[] = [aliceNode, gwANode, redisNode, busNode, gwBNode, bobNode];

  // Edges
  const edges: DiagramEdgeSpec[] = [
    { id: 'e-a-gwa', from: 'alice', to: 'gw-a', bidirectional: !isPolling },
    {
      id: 'e-gwa-redis',
      from: 'gw-a',
      to: 'redis-reg',
      style: presenceTtl ? 'dashed' : 'solid',
      bidirectional: true
    },
    { id: 'e-gwa-bus', from: 'gw-a', to: 'routing-bus' },
    {
      id: 'e-bus-gwb',
      from: 'routing-bus',
      to: 'gw-b',
      bidirectional: isPolling || isMega
    },
    {
      id: 'e-gwb-redis',
      from: 'gw-b',
      to: 'redis-reg',
      style: presenceTtl ? 'dashed' : 'solid',
      bidirectional: true
    },
    {
      id: 'e-gwb-bob',
      from: 'gw-b',
      to: 'bob',
      style: !bobOnline ? 'dashed' : 'solid',
      bidirectional: !isPolling && bobOnline
    }
  ];

  // Flows
  const flows: PacketFlowSpec[] = [];
  if (isPolling) {
    flows.push(
      { id: 'sb-poll-a', edgeIds: ['e-a-gwa', 'e-gwa-bus'], kind: 'heavy', ratePerSec: 1.5 },
      {
        id: 'sb-poll-b',
        edgeIds: ['e-gwb-bob', 'e-bus-gwb'],
        kind: bobOnline ? 'heavy' : 'fail',
        ratePerSec: bobOnline ? 1.5 : 0.7,
        failAtProgress: bobOnline ? undefined : 0.45,
        phaseOffset: 0.3
      }
    );
  } else {
    flows.push({
      id: 'sb-msg',
      edgeIds: ['e-a-gwa', 'e-gwa-bus', 'e-bus-gwb'],
      kind: isGroup || isMega ? 'event' : 'request',
      ratePerSec: isGroup ? 1.2 : 0.9
    });
    flows.push({
      id: 'sb-deliver',
      edgeIds: ['e-gwb-bob'],
      kind: bobOnline ? 'response' : 'compensate',
      ratePerSec: bobOnline ? 1.0 : 0.65,
      phaseOffset: 0.4
    });
  }

  flows.push({
    id: 'sb-presence',
    edgeIds: ['e-gwa-redis', 'e-gwb-redis'],
    kind: presenceTtl ? 'health' : 'fail',
    ratePerSec: presenceTtl ? 0.55 : 1.7,
    phaseOffset: 0.2
  });

  return { nodes, edges, flows, metrics };
}

export const CASE_CHAT_SYSTEM_DIAGRAM: LessonDiagramSpec = {
  slug: 'case-chat-system',
  legend: ['request', 'heavy', 'response', 'health', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch HTTP polling vs WebSocket mesh, toggle Bob offline into a subway tunnel, scale DM to 50k channels, and test 60s presence TTL.',
    initialState: {
      transport: 'websocket-mesh',
      bobOnline: true,
      groupSize: 'dm-2',
      presenceTtl: true
    },
    controls: [
      {
        id: 'transport',
        kind: 'select',
        label: 'Transport Layer',
        options: [
          { value: 'http-polling', label: 'HTTP Polling (1s)' },
          { value: 'websocket-mesh', label: 'WebSocket Mesh' }
        ],
        defaultValue: 'websocket-mesh'
      },
      {
        id: 'bobOnline',
        kind: 'toggle',
        label: 'Bob Online (Socket)',
        defaultValue: true
      },
      {
        id: 'groupSize',
        kind: 'select',
        label: 'Conversation Size',
        options: [
          { value: 'dm-2', label: '1-on-1 DM' },
          { value: 'group-100', label: 'Group (100)' },
          { value: 'mega-50k', label: 'Channel (50k)' }
        ],
        defaultValue: 'dm-2'
      },
      {
        id: 'presenceTtl',
        kind: 'toggle',
        label: '60s Heartbeat TTL',
        defaultValue: true
      }
    ],
    computeScene: computeChatSandbox
  },
  steps: [
    // STEP 1 — INSIGHT: Chat scale
    {
      step: 1,
      shortLabel: 'Chat scale',
      badge: 'INSIGHT',
      title: 'Clarify scope: 50M DAU means 50M concurrent stateful sockets',
      summary: [
        'Start every chat interview by locking down scale: 50M DAU, 1-on-1 and group chats up to 500 members, live online presence, multi-device sync, and offline push delivery.',
        'Unlike stateless REST APIs, real-time chat must hold ~50M long-lived open connections while delivering ~580k messages/sec under 50 ms.'
      ],
      callout: {
        kind: 'insight',
        label: 'Back-of-envelope sizing',
        text: '50M concurrent connections ÷ 100k sockets per tuned gateway pod = ~500 stateful gateway pods before counting HA headroom.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'delivery', label: 'CONCURRENT', value: '~50M sockets', tone: 'warn' },
        { id: 'fanout', label: 'GROUP LIMIT', value: '≤ 500 / room', tone: 'neutral' },
        { id: 'offline', label: 'MULTI-DEVICE', value: 'Sync + Push', tone: 'neutral' },
        { id: 'presence', label: 'MSG VOLUME', value: '~580k msg/s', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: '50M DAU\nDevices',
          pos: POS.s1Users,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'phone + laptop', tone: 'neutral' },
          bottomPill: '50M open conns'
        },
        {
          id: 'platform',
          kind: 'gateway',
          label: 'Chat\nPlatform',
          pos: POS.s1Platform,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '< 50 ms SLO', tone: 'ok' },
          bottomPill: 'DM + groups'
        },
        {
          id: 'history',
          kind: 'database',
          label: 'Message\nHistory',
          pos: POS.s1Store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'trillions rows', tone: 'neutral' },
          bottomPill: 'ordered log'
        },
        {
          id: 'scale-card',
          kind: 'callout-card',
          label: 'Chat Scope & Scale',
          pos: POS.s1Card,
          cardLines: [
            { text: '50M DAU · ~580k msg/sec peak', highlight: true },
            { text: '1-on-1 & groups (≤ 500 members)' },
            { text: 'Presence + multi-device + offline' }
          ]
        }
      ],
      edges: [
        { id: 'u-p', from: 'users', to: 'platform', bidirectional: true },
        { id: 'p-h', from: 'platform', to: 'history', bidirectional: true }
      ],
      flows: [
        { id: 's1-f1', edgeIds: ['u-p'], kind: 'request', ratePerSec: 1.0 },
        { id: 's1-f2', edgeIds: ['p-h'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — PROBLEM: HTTP polling
    {
      step: 2,
      shortLabel: 'HTTP polling',
      badge: 'PROBLEM',
      title: 'HTTP short-polling wastes 99% empty calls and melts servers',
      summary: [
        'If 50M clients call GET /messages every second to check for new texts, your API fleet gets crushed by 50M req/s — and over 99% of replies come back empty.',
        'Repeated TLS/HTTP headers drain mobile batteries while users still suffer up to a full second of polling lag.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why polling fails',
        text: 'Even HTTP long-polling still burns header overhead and repeated reconnect cycles per message — real-time chat needs true bidirectional push.'
      },
      changes: [
        { op: '+', text: 'Naive 1s GET /messages short-polling loop' },
        { op: '~', text: 'API traffic explodes to 50M req/s (99% empty)' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'delivery', label: 'POLL QPS', value: '50M req/s', tone: 'bad' },
        { id: 'fanout', label: 'EMPTY POLLS', value: '99.2% waste', tone: 'bad' },
        { id: 'offline', label: 'DELIVERY P95', value: '~1,000 ms', tone: 'bad' },
        { id: 'presence', label: 'FLEET CPU', value: 'Melted!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'clients',
          kind: 'users',
          label: '50M\nClients',
          pos: POS.s2Clients,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'battery drain!', tone: 'danger' },
          bottomPill: 'GET every 1s'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'HTTP API\nFleet',
          pos: POS.s2Api,
          tone: 'rose',
          status: 'overloaded',
          meter: { label: 'CPU', value: 98, display: '98% CPU' },
          badge: { text: '50M QPS!', tone: 'danger' },
          bottomPill: '99% 204 Empty'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Message\nDB',
          pos: POS.s2Db,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'read meltdown', tone: 'danger' },
          bottomPill: 'pool exhausted'
        },
        {
          id: 'poll-card',
          kind: 'callout-card',
          label: 'Short-Polling Waste',
          pos: POS.s2Card,
          cardLines: [
            { text: '50M clients × 1 req/s = 50M QPS', highlight: true },
            { text: '99.2% of polls return zero messages' },
            { text: 'Up to 1,000 ms latency + radio drain' }
          ]
        }
      ],
      edges: [
        { id: 'c-api', from: 'clients', to: 'api', label: 'GET /messages (1s)' },
        { id: 'api-db', from: 'api', to: 'db', label: 'SELECT > ts' }
      ],
      flows: [
        { id: 's2-f1', edgeIds: ['c-api'], kind: 'heavy', ratePerSec: 1.8 },
        { id: 's2-f2', edgeIds: ['api-db'], kind: 'fail', ratePerSec: 1.5, failAtProgress: 0.78, phaseOffset: 0.2 }
      ]
    },

    // STEP 3 — SOLUTION: WebSockets
    {
      step: 3,
      shortLabel: 'WebSockets',
      badge: 'SOLUTION',
      title: 'Upgrade to persistent full-duplex WebSockets on Chat Gateways',
      summary: [
        'Each client performs one HTTP Upgrade handshake (RFC 6455) to open a persistent wss:// TCP tunnel held by a fleet of Stateful Chat Gateways.',
        'Servers push messages the instant they arrive with 2-byte framing overhead, cutting p95 delivery below 45 ms and eliminating empty polls.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why L4 load balancing?',
        text: 'Terminate TLS and route WebSocket connections via L4/NLB or WebSocket-aware Envoy, keeping ~100k idle sockets per tuned Netty/epoll pod.'
      },
      changes: [
        { op: '+', text: 'HTTP Upgrade → wss:// (RFC 6455) full-duplex sockets' },
        { op: '+', text: 'Stateful Chat Gateway fleet (~100k sockets/pod)' },
        { op: '~', text: 'Empty poll waste: 99.2% → 0%' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'delivery', label: 'DELIVERY P95', value: '< 45 ms', tone: 'good' },
        { id: 'fanout', label: 'EMPTY POLLS', value: '0% (push)', tone: 'good' },
        { id: 'offline', label: 'FRAME HEADER', value: '2–6 bytes', tone: 'good' },
        { id: 'presence', label: 'POD DENSITY', value: '100k conn/pod', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nPhone',
          pos: POS.s3Alice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'wss:// open', tone: 'ok' },
          bottomPill: 'full-duplex'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nLaptop',
          pos: POS.s3Bob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'wss:// open', tone: 'ok' },
          bottomPill: 'server push'
        },
        {
          id: 'lb',
          kind: 'load-balancer',
          label: 'L4 Edge\nLB',
          pos: POS.s3Lb,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'TCP passthrough', tone: 'ok' },
          bottomPill: 'long-lived'
        },
        {
          id: 'gw',
          kind: 'gateway',
          label: 'Chat\nGateway',
          pos: POS.s3Gw,
          tone: 'green',
          status: 'healthy',
          badge: { text: '100k sockets', tone: 'ok' },
          bottomPill: 'in-RAM map'
        }
      ],
      edges: [
        { id: 'a-lb', from: 'alice', to: 'lb', bidirectional: true },
        { id: 'b-lb', from: 'bob', to: 'lb', bidirectional: true },
        { id: 'lb-gw', from: 'lb', to: 'gw', bidirectional: true, label: 'wss:// RFC 6455' }
      ],
      flows: [
        { id: 's3-f1', edgeIds: ['a-lb', 'lb-gw'], kind: 'request', ratePerSec: 0.9 },
        { id: 's3-f2', edgeIds: ['lb-gw', 'b-lb'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.45 }
      ]
    },

    // STEP 4 — PROBLEM: Split sockets
    {
      step: 4,
      shortLabel: 'Split sockets',
      badge: 'PROBLEM',
      title: 'Alice is on Gateway A, Bob is on Gateway B — how do we route?',
      summary: [
        'A single gateway holds ~100k sockets, so 50M users spread across ~500 stateful gateway pods. Alice lands on Gateway A while Bob holds his TCP socket on Gateway B.',
        'When Alice sends "Hey Bob", Gateway A checks its local memory map and finds zero socket for Bob — without cross-gateway routing, delivery fails.'
      ],
      callout: {
        kind: 'warn',
        label: 'Stateful routing trap',
        text: 'Unlike stateless HTTP servers, you cannot send Bob’s reply to just any gateway pod — it MUST reach the exact pod holding Bob’s open TCP file descriptor.'
      },
      changes: [
        { op: '+', text: 'Fleet scales to 500 stateful Gateway pods' },
        { op: '-', text: 'Gateway A has no TCP socket or route to Bob' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'delivery', label: 'GW A → BOB', value: 'No socket!', tone: 'bad' },
        { id: 'fanout', label: 'GATEWAY PODS', value: '~500 pods', tone: 'warn' },
        { id: 'offline', label: 'ALICE SOCKET', value: 'On Pod A', tone: 'neutral' },
        { id: 'presence', label: 'BOB SOCKET', value: 'On Pod B', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nPhone',
          pos: POS.s4Alice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'sends "Hey Bob"', tone: 'neutral' },
          bottomPill: 'wss:// Pod A'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nPhone',
          pos: POS.s4Bob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'waiting...', tone: 'warn' },
          bottomPill: 'wss:// Pod B'
        },
        {
          id: 'gw-a',
          kind: 'gateway',
          label: 'Gateway\nPod A',
          pos: POS.s4GwA,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'Bob not local!', tone: 'danger' },
          bottomPill: 'has Alice only'
        },
        {
          id: 'gw-b',
          kind: 'gateway',
          label: 'Gateway\nPod B',
          pos: POS.s4GwB,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'holds Bob TCP', tone: 'ok' },
          bottomPill: 'never notified'
        },
        {
          id: 'split-card',
          kind: 'callout-card',
          label: 'Split Stateful Sockets',
          pos: POS.s4Card,
          cardLines: [
            { text: '500 gateway pods hold 100k sockets each' },
            { text: 'Alice → Pod A · Bob → Pod B' },
            { text: 'How does Pod A find & reach Pod B?', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'a-gwa', from: 'alice', to: 'gw-a' },
        { id: 'gwa-gwb', from: 'gw-a', to: 'gw-b', style: 'severed', label: 'no route to Pod B!' },
        { id: 'b-gwb', from: 'bob', to: 'gw-b', bidirectional: true }
      ],
      flows: [
        { id: 's4-a', edgeIds: ['a-gwa'], kind: 'request', ratePerSec: 0.9 },
        { id: 's4-cut', edgeIds: ['gwa-gwb'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.5, phaseOffset: 0.3 }
      ]
    },

    // STEP 5 — SOLUTION: Session + Bus
    {
      step: 5,
      shortLabel: 'Session + Bus',
      badge: 'SOLUTION',
      title: 'Locate Bob via Redis Session Registry and route via Pub/Sub',
      summary: [
        'Every gateway registers connected users in a fast Redis Session Registry (user:bob → gw-B) and subscribes to its own gateway channel on a routing bus (Redis Pub/Sub or Kafka).',
        'Gateway A looks up Bob’s gateway in < 1 ms, publishes the frame to gw-B’s channel, and Gateway B pushes it straight down Bob’s open WebSocket.'
      ],
      callout: {
        kind: 'insight',
        label: 'Why gateway-channel routing?',
        text: 'Subscribing each pod to one gateway channel (gw:B) avoids creating 50M separate Redis Pub/Sub channels — keeping broker memory tiny and O(pods)!'
      },
      changes: [
        { op: '+', text: 'Redis Session Registry mapping user:bob → gw-B' },
        { op: '+', text: 'Redis Pub/Sub / Kafka cross-gateway routing bus' },
        { op: '~', text: 'Cross-pod DM delivery restored at ~35 ms p95' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'delivery', label: 'DELIVERY P95', value: '~35 ms', tone: 'good' },
        { id: 'fanout', label: 'SESSION LOOKUP', value: '< 1 ms Redis', tone: 'good' },
        { id: 'offline', label: 'BUS CHANNELS', value: '1 per GW pod', tone: 'good' },
        { id: 'presence', label: 'HOP COUNT', value: 'A → Bus → B', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nPhone',
          pos: POS.meshAlice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'sends "Hey"', tone: 'ok' },
          bottomPill: 'wss:// Pod A'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nPhone',
          pos: POS.meshBob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'receives 35ms ✓', tone: 'ok' },
          bottomPill: 'wss:// Pod B'
        },
        {
          id: 'gw-a',
          kind: 'gateway',
          label: 'Gateway\nPod A',
          pos: POS.meshGwA,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'lookup + pub', tone: 'ok' },
          bottomPill: 'holds Alice'
        },
        {
          id: 'gw-b',
          kind: 'gateway',
          label: 'Gateway\nPod B',
          pos: POS.meshGwB,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'sub gw:B → push', tone: 'ok' },
          bottomPill: 'holds Bob'
        },
        {
          id: 'redis-reg',
          kind: 'cache',
          label: 'Session\nRegistry',
          pos: POS.meshRedis,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'bob → gw-B', tone: 'ok' },
          bottomPill: '< 1 ms lookup'
        },
        {
          id: 'routing-bus',
          kind: 'queue',
          label: 'Pub/Sub\nBus',
          pos: POS.meshBus,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'chan: gw-B', tone: 'ok' },
          bottomPill: 'cross-pod hop'
        }
      ],
      edges: [
        { id: 'a-gwa', from: 'alice', to: 'gw-a', bidirectional: true },
        { id: 'gwa-reg', from: 'gw-a', to: 'redis-reg', style: 'dashed', bidirectional: true },
        { id: 'gwa-bus', from: 'gw-a', to: 'routing-bus' },
        { id: 'bus-gwb', from: 'routing-bus', to: 'gw-b' },
        { id: 'gwb-bob', from: 'gw-b', to: 'bob', bidirectional: true }
      ],
      flows: [
        { id: 's5-lookup', edgeIds: ['gwa-reg'], kind: 'cache-hit', ratePerSec: 0.7 },
        { id: 's5-msg', edgeIds: ['a-gwa', 'gwa-bus', 'bus-gwb', 'gwb-bob'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.2 }
      ]
    },

    // STEP 6 — TECHNIQUE: Persist & ID
    {
      step: 6,
      shortLabel: 'Persist & ID',
      badge: 'TECHNIQUE',
      title: 'Order and persist chat history with Snowflake IDs in ScyllaDB',
      summary: [
        'Never trust mobile device clocks to sort chat messages — NTP skew flips replies out of order. Instead, the Message Service stamps a time-sortable 64-bit Snowflake ID on arrival.',
        'Persist every message durably in a partitioned LSM wide-column store (Cassandra / ScyllaDB) keyed by (channel_id, message_id) for append-only writes and fast range scans.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why LSM wide-column?',
        text: 'Chat writes are 99% append-only and reads fetch recent slices per channel — ScyllaDB/Cassandra clusters by (channel_id, bucket) + message_id DESC with zero random B-Tree page splits.'
      },
      changes: [
        { op: '+', text: 'Server-side 64-bit Snowflake ID generator (time-sortable)' },
        { op: '+', text: 'Partitioned LSM store keyed by (channel_id, message_id)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'delivery', label: 'ORDERING KEY', value: 'Snowflake 64b', tone: 'good' },
        { id: 'fanout', label: 'PARTITION KEY', value: '(chan, bucket)', tone: 'good' },
        { id: 'offline', label: 'WRITE PATH', value: 'Append LSM', tone: 'good' },
        { id: 'presence', label: 'CLOCK SKEW', value: 'Eliminated ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nPhone',
          pos: POS.s6Alice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'client_msg_id', tone: 'neutral' },
          bottomPill: 'dedup key'
        },
        {
          id: 'gw-a',
          kind: 'gateway',
          label: 'Gateway\nPod A',
          pos: POS.s6GwA,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'wss:// frame', tone: 'ok' },
          bottomPill: 'forwards frame'
        },
        {
          id: 'msg-svc',
          kind: 'orchestrator',
          label: 'Message\nService',
          pos: POS.s6Svc,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'stamps ID #9042', tone: 'ok' },
          bottomPill: 'persist + route'
        },
        {
          id: 'scylla',
          kind: 'database',
          label: 'ScyllaDB\nLSM Store',
          pos: POS.s6Db,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '(chan, msg_id)', tone: 'ok' },
          bottomPill: 'durable append'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nPhone',
          pos: POS.s6Bob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'sorted #9042 ✓', tone: 'ok' },
          bottomPill: 'exact order'
        },
        {
          id: 'snowflake-card',
          kind: 'callout-card',
          label: '64-bit Snowflake ID',
          pos: POS.s6Card,
          cardLines: [
            { text: '41b ms timestamp | 10b node | 12b seq', highlight: true },
            { text: 'Strictly sortable within each channel' },
            { text: 'No central auto-increment lock!' }
          ]
        }
      ],
      edges: [
        { id: 'a-gwa', from: 'alice', to: 'gw-a' },
        { id: 'gwa-svc', from: 'gw-a', to: 'msg-svc' },
        { id: 'svc-db', from: 'msg-svc', to: 'scylla' },
        { id: 'svc-bob', from: 'msg-svc', to: 'bob' }
      ],
      flows: [
        { id: 's6-persist', edgeIds: ['a-gwa', 'gwa-svc', 'svc-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's6-push', edgeIds: ['svc-bob'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    },

    // STEP 7 — PROBLEM: Offline & drop
    {
      step: 7,
      shortLabel: 'Offline & drop',
      badge: 'PROBLEM',
      title: 'Subway tunnels and multi-device gaps break push-only delivery',
      summary: [
        'Bob rides into a subway tunnel and his phone’s WebSocket drops silently. Pushing only to live sockets loses those messages while he is offline.',
        'Even worse, Bob also uses a laptop — if the server deletes messages after pushing to his phone, his laptop wakes up permanently missing history.'
      ],
      callout: {
        kind: 'warn',
        label: 'Never delete on push',
        text: 'Treating chat like an ephemeral queue breaks multi-device sync. History must remain durable in the channel log so every device can catch up independently.'
      },
      changes: [
        { op: '-', text: 'Bob’s phone WebSocket drops inside subway tunnel' },
        { op: '~', text: 'Bob’s laptop lags 14 messages behind his phone' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'delivery', label: 'BOB PHONE', value: 'Offline (drop!)', tone: 'bad' },
        { id: 'fanout', label: 'BOB LAPTOP', value: '14 msgs stale', tone: 'bad' },
        { id: 'offline', label: 'PUSH-ONLY', value: 'Missed msgs!', tone: 'bad' },
        { id: 'presence', label: 'SYNC STATE', value: 'Out of sync', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nPhone',
          pos: POS.s7Alice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'sends #9043..45', tone: 'neutral' },
          bottomPill: 'wss:// live'
        },
        {
          id: 'gw-a',
          kind: 'gateway',
          label: 'Gateway\nPod A',
          pos: POS.s7GwA,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'forwards msg', tone: 'ok' },
          bottomPill: 'online'
        },
        {
          id: 'routing-bus',
          kind: 'queue',
          label: 'Pub/Sub\nBus',
          pos: POS.s7Bus,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no active pod!', tone: 'danger' },
          bottomPill: 'ephemeral push'
        },
        {
          id: 'bob-phone',
          kind: 'client',
          label: 'Bob\nPhone',
          pos: POS.s7Phone,
          tone: 'stone',
          status: 'down',
          badge: { text: 'Subway offline!', tone: 'danger' },
          bottomPill: 'socket severed'
        },
        {
          id: 'bob-laptop',
          kind: 'client',
          label: 'Bob\nLaptop',
          pos: POS.s7Laptop,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'missed 14 msgs', tone: 'danger' },
          bottomPill: 'out of sync'
        }
      ],
      edges: [
        { id: 'a-gwa', from: 'alice', to: 'gw-a' },
        { id: 'gwa-bus', from: 'gw-a', to: 'routing-bus' },
        { id: 'bus-phone', from: 'routing-bus', to: 'bob-phone', style: 'severed' },
        { id: 'bus-laptop', from: 'routing-bus', to: 'bob-laptop', style: 'dashed' }
      ],
      flows: [
        { id: 's7-in', edgeIds: ['a-gwa', 'gwa-bus'], kind: 'request', ratePerSec: 0.85 },
        { id: 's7-drop', edgeIds: ['bus-phone'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.65, phaseOffset: 0.3 },
        { id: 's7-stale', edgeIds: ['bus-laptop'], kind: 'fail', ratePerSec: 0.45, failAtProgress: 0.8, phaseOffset: 0.5 }
      ]
    },

    // STEP 8 — SOLUTION: Cursor + Push
    {
      step: 8,
      shortLabel: 'Cursor + Push',
      badge: 'SOLUTION',
      title: 'Track per-device cursors and wake offline users via APNs/FCM',
      summary: [
        'Each device tracks its own last_acked_message_id cursor. When Bob’s session is absent in Redis, the Message Service triggers an APNs / FCM push notification so his phone buzzes when signal returns.',
        'On reconnect, both his phone and laptop query WHERE message_id > cursor from ScyllaDB, closing every gap cleanly with zero duplicates.'
      ],
      callout: {
        kind: 'tip',
        label: 'Read receipts & sync',
        text: 'Because Snowflake IDs are strictly monotonic per channel, storing one 8-byte cursor per (user_id, device_id, channel_id) replaces millions of per-message delivery rows!'
      },
      changes: [
        { op: '+', text: 'Per-device last_acked_message_id cursor store' },
        { op: '+', text: 'APNs / FCM push fallback when no live socket exists' },
        { op: '~', text: 'Reconnect catch-up: WHERE message_id > cursor' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'delivery', label: 'OFFLINE ALERT', value: 'APNs / FCM ✓', tone: 'good' },
        { id: 'fanout', label: 'RECONNECT SYNC', value: 'msg_id > cursor', tone: 'good' },
        { id: 'offline', label: 'MULTI-DEVICE', value: 'Independent ✓', tone: 'good' },
        { id: 'presence', label: 'DATA LOSS', value: '0 messages', tone: 'good' }
      ],
      nodes: [
        {
          id: 'scylla',
          kind: 'database',
          label: 'ScyllaDB\nHistory',
          pos: POS.s8Store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '#9040..#9045', tone: 'ok' },
          bottomPill: 'range scan'
        },
        {
          id: 'sync-svc',
          kind: 'orchestrator',
          label: 'Sync &\nCursor',
          pos: POS.s8Sync,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'msg_id > cursor', tone: 'ok' },
          bottomPill: 'gap-free sync'
        },
        {
          id: 'push-gw',
          kind: 'queue',
          label: 'APNs /\nFCM Push',
          pos: POS.s8Push,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'offline alert', tone: 'ok' },
          bottomPill: 'wakes phone'
        },
        {
          id: 'cursor-db',
          kind: 'cache',
          label: 'Device\nCursors',
          pos: POS.s8Cursor,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'phone:#9042', tone: 'ok' },
          bottomPill: 'laptop:#9031'
        },
        {
          id: 'bob-phone',
          kind: 'client',
          label: 'Bob\nPhone',
          pos: POS.s8Phone,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'caught up ✓', tone: 'ok' },
          bottomPill: 'acks #9045'
        },
        {
          id: 'bob-laptop',
          kind: 'client',
          label: 'Bob\nLaptop',
          pos: POS.s8Laptop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'synced +14 ✓', tone: 'ok' },
          bottomPill: 'acks #9045'
        }
      ],
      edges: [
        { id: 'sync-db', from: 'sync-svc', to: 'scylla', bidirectional: true },
        { id: 'sync-cur', from: 'sync-svc', to: 'cursor-db', style: 'dashed', bidirectional: true },
        { id: 'sync-push', from: 'sync-svc', to: 'push-gw', style: 'dashed' },
        { id: 'push-phone', from: 'push-gw', to: 'bob-phone', style: 'dashed' },
        { id: 'sync-phone', from: 'sync-svc', to: 'bob-phone', bidirectional: true },
        { id: 'sync-laptop', from: 'sync-svc', to: 'bob-laptop', bidirectional: true }
      ],
      flows: [
        { id: 's8-push', edgeIds: ['sync-push', 'push-phone'], kind: 'compensate', ratePerSec: 0.65 },
        { id: 's8-phone', edgeIds: ['sync-db', 'sync-phone'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.25 },
        { id: 's8-laptop', edgeIds: ['sync-db', 'sync-laptop'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.55 }
      ]
    },

    // STEP 9 — TECHNIQUE: Group fan-out
    {
      step: 9,
      shortLabel: 'Group fan-out',
      badge: 'TECHNIQUE',
      title: 'Push small groups via Kafka; switch mega channels to pull',
      summary: [
        'For small groups (≤ 500 members), publish once to Kafka and let Fan-out Workers resolve each member’s gateway in Redis, coalescing messages per target gateway pod.',
        'For massive broadcast channels (100k+ members), per-member fan-out explodes writes — store one shared channel partition and let active clients pull or subscribe to the channel stream.'
      ],
      callout: {
        kind: 'insight',
        label: 'Hybrid fan-out threshold',
        text: 'WhatsApp caps groups around 1,024 members for server-side fan-out; Discord and Slack channels switch large servers to channel-scoped subscriptions + gateway coalescing.'
      },
      changes: [
        { op: '+', text: 'Kafka async fan-out workers for groups ≤ 500 members' },
        { op: '+', text: 'Shared channel partition pull model for 100k+ rooms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'delivery', label: 'SMALL GROUP', value: '≤ 500 push', tone: 'good' },
        { id: 'fanout', label: 'MEGA CHANNEL', value: '100k+ pull', tone: 'good' },
        { id: 'offline', label: 'WRITE AMP', value: 'Bounded ✓', tone: 'good' },
        { id: 'presence', label: 'COALESCING', value: 'Per GW pod', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Sender\nAlice',
          pos: POS.s9Alice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '1 msg sent', tone: 'ok' },
          bottomPill: 'wss:// live'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nFan-out',
          pos: POS.s9Kafka,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'size router', tone: 'ok' },
          bottomPill: 'async buffer'
        },
        {
          id: 'small-grp',
          kind: 'server',
          label: 'Group\n≤ 500',
          pos: POS.s9Small,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'push to GWs', tone: 'ok' },
          bottomPill: 'async fan-out'
        },
        {
          id: 'mega-chan',
          kind: 'database',
          label: 'Channel\n100k+',
          pos: POS.s9Mega,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1 shared log', tone: 'ok' },
          bottomPill: 'clients pull'
        },
        {
          id: 'members',
          kind: 'users',
          label: 'Active\nMembers',
          pos: POS.s9Members,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'push OR pull', tone: 'ok' },
          bottomPill: 'no meltdowns'
        }
      ],
      edges: [
        { id: 'a-k', from: 'alice', to: 'kafka' },
        { id: 'k-small', from: 'kafka', to: 'small-grp' },
        { id: 'k-mega', from: 'kafka', to: 'mega-chan' },
        { id: 'small-m', from: 'small-grp', to: 'members' },
        { id: 'mega-m', from: 'mega-chan', to: 'members', style: 'dashed', bidirectional: true }
      ],
      flows: [
        { id: 's9-push', edgeIds: ['a-k', 'k-small', 'small-m'], kind: 'event', ratePerSec: 0.9 },
        { id: 's9-pull', edgeIds: ['a-k', 'k-mega', 'mega-m'], kind: 'response', ratePerSec: 0.65, phaseOffset: 0.4 }
      ]
    },

    // STEP 10 — PROBLEM: Presence storm
    {
      step: 10,
      shortLabel: 'Presence storm',
      badge: 'PROBLEM',
      title: 'Instant online/offline broadcasts trigger N×M presence storms',
      summary: [
        'Mobile networks drop and reconnect constantly on elevators and cell towers. Broadcasting "Alice is Offline / Online" to all 500 friends on every TCP flap creates an N×M fan-out storm.',
        'During a regional carrier hiccup or gateway deploy, presence events quickly outnumber actual chat messages 20-to-1 and starve delivery.'
      ],
      callout: {
        kind: 'warn',
        label: 'Hidden chat killer',
        text: 'Presence is often the #1 bandwidth and CPU consumer in large chat systems — never tie green-dot broadcasts directly to raw TCP connect/disconnect callbacks!'
      },
      changes: [
        { op: '+', text: 'Naive TCP disconnect → instant fan-out to all friends' },
        { op: '~', text: 'Flaky 4G triggers 20× more presence events than chats' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'delivery', label: 'PRESENCE FAN-OUT', value: 'N × M storm!', tone: 'bad' },
        { id: 'fanout', label: 'RECONNECT FLAPS', value: '10× / min', tone: 'bad' },
        { id: 'offline', label: 'TRAFFIC SHARE', value: '95% presence!', tone: 'bad' },
        { id: 'presence', label: 'PRESENCE CPU', value: 'Overloaded!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Flaky 4G\nAlice',
          pos: POS.s10Alice,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'flaps 10×/min', tone: 'danger' },
          bottomPill: 'elevator 4G'
        },
        {
          id: 'presence-svc',
          kind: 'server',
          label: 'Presence\nBroadcast',
          pos: POS.s10Presence,
          tone: 'rose',
          status: 'overloaded',
          meter: { label: 'CPU', value: 96, display: '96% CPU' },
          badge: { text: 'N×M fan-out!', tone: 'danger' },
          bottomPill: 'broadcasts all'
        },
        {
          id: 'friends',
          kind: 'users',
          label: '500+\nFriends',
          pos: POS.s10Friends,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'green/gray spam', tone: 'danger' },
          bottomPill: 'even off-screen'
        },
        {
          id: 'storm-card',
          kind: 'callout-card',
          label: 'Presence Storm Math',
          pos: POS.s10Card,
          cardLines: [
            { text: '1M users blip × 500 friends = 500M events', highlight: true },
            { text: 'Broadcasts reach offline & hidden screens' },
            { text: 'Starves real chat message delivery!' }
          ]
        }
      ],
      edges: [
        { id: 'a-p', from: 'alice', to: 'presence-svc', label: 'connect/drop ×10' },
        { id: 'p-f', from: 'presence-svc', to: 'friends', label: '500× broadcast!' }
      ],
      flows: [
        { id: 's10-f1', edgeIds: ['a-p'], kind: 'heavy', ratePerSec: 1.7 },
        { id: 's10-f2', edgeIds: ['p-f'], kind: 'fail', ratePerSec: 1.8, failAtProgress: 0.85, phaseOffset: 0.25 }
      ]
    },

    // STEP 11 — SOLUTION: Presence TTL
    {
      step: 11,
      shortLabel: 'Presence TTL',
      badge: 'SOLUTION',
      title: 'Smooth presence with 20s heartbeats, 60s Redis TTL, and lazy fetch',
      summary: [
        'Clients send a tiny heartbeat every 20 s that refreshes SETEX presence:alice 60 online in Redis. A brief 15-second elevator blip never marks Alice offline because her 60 s TTL stays warm.',
        'Instead of broadcasting to 500 friends, apps lazily fetch or subscribe only to the ~15 contacts currently visible on screen — slashing presence load by > 95%.'
      ],
      callout: {
        kind: 'tip',
        label: 'Lazy presence wins',
        text: 'Nobody needs live green-dot updates for 485 contacts scrolled off-screen. Pair 60 s Redis TTLs with viewport-scoped subscriptions to keep presence whisper-quiet.'
      },
      changes: [
        { op: '+', text: '20s client heartbeat refreshing 60s Redis TTL key' },
        { op: '+', text: 'Lazy viewport fetch for visible contacts only' },
        { op: '~', text: 'Presence traffic cut by > 95%; zero blip storms' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'delivery', label: 'HEARTBEAT', value: 'Every 20 s', tone: 'good' },
        { id: 'fanout', label: 'REDIS TTL', value: '60 s grace', tone: 'good' },
        { id: 'offline', label: 'FAN-OUT SCOPE', value: 'Visible only', tone: 'good' },
        { id: 'presence', label: 'LOAD DROP', value: '-95% events', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nPhone',
          pos: POS.s11Alice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'ping every 20s', tone: 'ok' },
          bottomPill: 'blips absorbed'
        },
        {
          id: 'presence-svc',
          kind: 'server',
          label: 'Presence\nService',
          pos: POS.s11Presence,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'calm · 12% CPU', tone: 'ok' },
          bottomPill: 'no global push'
        },
        {
          id: 'redis-ttl',
          kind: 'cache',
          label: 'Redis\n60s TTL',
          pos: POS.s11Redis,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'SETEX 60s ✓', tone: 'ok' },
          bottomPill: 'auto-expires'
        },
        {
          id: 'friends',
          kind: 'users',
          label: 'Visible\nContacts',
          pos: POS.s11Friends,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'lazy fetch ~15', tone: 'ok' },
          bottomPill: 'viewport only'
        }
      ],
      edges: [
        { id: 'a-p', from: 'alice', to: 'presence-svc', label: '20s heartbeat' },
        { id: 'p-r', from: 'presence-svc', to: 'redis-ttl', bidirectional: true },
        { id: 'p-f', from: 'presence-svc', to: 'friends', style: 'dashed', bidirectional: true }
      ],
      flows: [
        { id: 's11-hb', edgeIds: ['a-p', 'p-r'], kind: 'health', ratePerSec: 0.7 },
        { id: 's11-lazy', edgeIds: ['p-f'], kind: 'cache-hit', ratePerSec: 0.55, phaseOffset: 0.4 }
      ]
    },

    // STEP 12 — PLAYGROUND: Sandbox
    {
      step: 12,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: tune transport, offline sync, group size, and presence',
      summary: [
        'Compare HTTP Polling against the full WebSocket Mesh, drop Bob into an offline subway tunnel, and scale from a 1-on-1 DM to a 50k broadcast channel.',
        'Toggle 60s Heartbeat TTL off to see how instant disconnect broadcasts instantly trigger an N×M presence storm on Redis and Gateways.'
      ],
      callout: {
        kind: 'tip',
        label: 'Interview summary checklist',
        text: 'Stateful WebSocket Gateways · Redis Session Registry + Pub/Sub/Kafka routing · Snowflake-ordered ScyllaDB · Per-device cursors + APNs/FCM · Hybrid fan-out · 20s/60s Presence TTL.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'delivery', label: 'DELIVERY P95', value: '~35 ms', tone: 'good' },
        { id: 'fanout', label: 'GATEWAY FAN-OUT', value: '1-to-1 Pub/Sub', tone: 'good' },
        { id: 'offline', label: 'OFFLINE HANDLING', value: 'Live Socket ✓', tone: 'good' },
        { id: 'presence', label: 'PRESENCE LOAD', value: 'Low (60s TTL)', tone: 'good' }
      ],
      nodes: [
        {
          id: 'alice',
          kind: 'client',
          label: 'Alice\nSender',
          pos: POS.meshAlice,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'wss:// live', tone: 'ok' },
          bottomPill: 'sends DM'
        },
        {
          id: 'gw-a',
          kind: 'gateway',
          label: 'Gateway\nPod A',
          pos: POS.meshGwA,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Snowflake ID ✓', tone: 'ok' },
          bottomPill: 'holds Alice'
        },
        {
          id: 'redis-reg',
          kind: 'cache',
          label: 'Redis\nSess+TTL',
          pos: POS.meshRedis,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '60s TTL · calm', tone: 'ok' },
          bottomPill: 'user → gw map'
        },
        {
          id: 'routing-bus',
          kind: 'queue',
          label: 'Pub/Sub\nBus',
          pos: POS.meshBus,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'gw-A → gw-B', tone: 'ok' },
          bottomPill: 'ScyllaDB saved'
        },
        {
          id: 'gw-b',
          kind: 'gateway',
          label: 'Gateway\nPod B',
          pos: POS.meshGwB,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'push < 50 ms', tone: 'ok' },
          bottomPill: 'holds Bob'
        },
        {
          id: 'bob',
          kind: 'client',
          label: 'Bob\nPhone',
          pos: POS.meshBob,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'wss:// live', tone: 'ok' },
          bottomPill: 'cursor acked ✓'
        }
      ],
      edges: [
        { id: 'e-a-gwa', from: 'alice', to: 'gw-a', bidirectional: true },
        { id: 'e-gwa-redis', from: 'gw-a', to: 'redis-reg', style: 'dashed', bidirectional: true },
        { id: 'e-gwa-bus', from: 'gw-a', to: 'routing-bus' },
        { id: 'e-bus-gwb', from: 'routing-bus', to: 'gw-b' },
        { id: 'e-gwb-redis', from: 'gw-b', to: 'redis-reg', style: 'dashed', bidirectional: true },
        { id: 'e-gwb-bob', from: 'gw-b', to: 'bob', bidirectional: true }
      ],
      flows: [
        { id: 'sb-msg', edgeIds: ['e-a-gwa', 'e-gwa-bus', 'e-bus-gwb'], kind: 'request', ratePerSec: 0.9 },
        { id: 'sb-deliver', edgeIds: ['e-gwb-bob'], kind: 'response', ratePerSec: 1.0, phaseOffset: 0.4 },
        { id: 'sb-presence', edgeIds: ['e-gwa-redis', 'e-gwb-redis'], kind: 'health', ratePerSec: 0.55, phaseOffset: 0.2 }
      ]
    }
  ]
};
