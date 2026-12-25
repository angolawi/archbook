import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

function computeNmMultimediaSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const domain = String(state.domain ?? 'voip-sip');
  const jitterHigh = Boolean(state.jitterHigh ?? false);
  const snmpSecure = Boolean(state.snmpSecure ?? true);

  if (domain === 'snmp') {
    const nodes: DiagramNodeSpec[] = [
      { id: 'mgr', kind: 'orchestrator', label: 'Gerente SNMP (NMS)', sublabel: snmpSecure ? 'SNMPv3 authPriv' : 'SNMPv2c Texto Claro', pos: { gx: -3.5, gy: 0.8 }, tone: snmpSecure ? 'teal' : 'amber', status: 'healthy' },
      { id: 'agt', kind: 'gateway', label: 'Agente (MIB OID)', sublabel: 'UDP 161 (Get/Set) | 162 (Trap)', pos: { gx: 3.5, gy: 0.8 }, tone: 'blue', status: 'healthy' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'mgr', to: 'agt', style: 'solid', bidirectional: true, label: 'UDP 161 / 162' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.5 },
      { id: 'f2', edgeIds: ['e1'], kind: 'event', ratePerSec: 1.0 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'sec', label: 'Segurança SNMP', value: snmpSecure ? 'v3 (SHA + AES)' : 'v2c (Community exposta)', tone: snmpSecure ? 'good' : 'bad' },
      { id: 'ports', label: 'Portas UDP', value: '161 (Req) / 162 (Trap)', tone: 'neutral' }
    ];
    return { nodes, edges, flows, metrics };
  }

  const nodes: DiagramNodeSpec[] = [
    { id: 'uac', kind: 'client', label: 'Caller (Alice)', pos: { gx: -4.0, gy: 0.8 }, tone: 'blue', status: 'healthy' },
    { id: 'proxy', kind: 'orchestrator', label: 'SIP Proxy / Registrar', sublabel: 'Sinalização UDP/TLS 5060/5061', pos: { gx: 0.0, gy: -1.5 }, tone: 'teal', status: 'healthy' },
    { id: 'uas', kind: 'server', label: 'Callee (Bob + Jitter Buffer)', sublabel: jitterHigh ? 'Jitter Alto -> Buffer Cheio' : 'RTP/RTCP Estável', pos: { gx: 4.0, gy: 0.8 }, tone: jitterHigh ? 'amber' : 'green', status: jitterHigh ? 'warning' : 'healthy' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'uac', to: 'proxy', style: 'dashed', bidirectional: true, label: 'SIP INVITE/SDP' },
    { id: 'e2', from: 'proxy', to: 'uas', style: 'dashed', bidirectional: true },
    { id: 'e3', from: 'uac', to: 'uas', style: jitterHigh ? 'dashed' : 'solid', bidirectional: true, label: 'Mídia RTP/UDP' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 0.8 },
    { id: 'f2', edgeIds: ['e3'], kind: jitterHigh ? 'fail' : 'request', ratePerSec: 2.2, failAtProgress: jitterHigh ? 0.75 : undefined }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'sig', label: 'Sinalização', value: 'SIP (5060) + SDP', tone: 'good' },
    { id: 'media', label: 'Transporte de Mídia', value: 'RTP / RTCP sobre UDP', tone: jitterHigh ? 'warn' : 'good' },
    { id: 'jit', label: 'Qualidade (Jitter)', value: jitterHigh ? 'Degradada (Atraso)' : 'Fluida (<150ms)', tone: jitterHigh ? 'bad' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

const BASE_NODES: DiagramNodeSpec[] = [
  { id: 'uac', kind: 'client', label: 'Agente / Caller', pos: { gx: -3.8, gy: 0.8 }, tone: 'blue', status: 'healthy' },
  { id: 'srv', kind: 'orchestrator', label: 'NMS / SIP Proxy', pos: { gx: 0.0, gy: 0.8 }, tone: 'teal', status: 'healthy' },
  { id: 'uas', kind: 'server', label: 'Dispositivo / Callee', pos: { gx: 3.8, gy: 0.8 }, tone: 'green', status: 'healthy' }
];

const BASE_EDGES: DiagramEdgeSpec[] = [
  { id: 'e1', from: 'uac', to: 'srv', style: 'solid', bidirectional: true },
  { id: 'e2', from: 'srv', to: 'uas', style: 'solid', bidirectional: true }
];

export const NETWORK_MANAGEMENT_MULTIMEDIA_DIAGRAM: LessonDiagramSpec = {
  slug: 'network-management-multimedia',
  legend: ['request', 'response', 'cache-hit', 'health', 'event', 'fail'],
  sandbox: {
    hint: 'Alterne entre o fluxo de Gerenciamento SNMP (v2c vs v3) e VoIP (SIP + RTP com variação de Jitter).',
    controls: [
      {
        id: 'domain',
        kind: 'select',
        label: 'Cenário',
        options: [
          { value: 'voip-sip', label: 'VoIP (SIP + SDP + RTP/RTCP)' },
          { value: 'snmp', label: 'Gerência (SNMP + MIB)' }
        ],
        defaultValue: 'voip-sip'
      },
      { id: 'jitterHigh', kind: 'toggle', label: 'Simular Jitter Alto (VoIP)', defaultValue: false },
      { id: 'snmpSecure', kind: 'toggle', label: 'Usar SNMPv3 (authPriv)', defaultValue: true }
    ],
    initialState: { domain: 'voip-sip', jitterHigh: false, snmpSecure: true },
    computeScene: computeNmMultimediaSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'SNMP, SMI & MIB',
      badge: 'TECHNIQUE',
      title: 'Gerenciamento FCAPS, Arquitetura SNMP e Árvore MIB (OIDs)',
      summary: [
        'O Gerente envia Get/Set para UDP 161 do Agente; o Agente envia Traps/Informs para UDP 162 do Gerente.',
        'SMI (ASN.1) define os tipos e a MIB organiza objetos em árvore (1.3.6.1.2.1); SNMPv3 adiciona USM/VACM.'
      ],
      metrics: [
        { id: 'm1', label: 'UDP 161 / 162', value: 'Get/Set vs Trap', tone: 'neutral' },
        { id: 'm2', label: 'SNMPv3', value: 'Auth + Criptografia', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }],
      completedObjectives: [0]
    },
    {
      step: 2,
      shortLabel: 'RTP, RTCP & Jitter',
      badge: 'INSIGHT',
      title: 'Multimídia em Tempo Real: Jitter Buffer, RTP e RTCP',
      summary: [
        'O RTP (sobre UDP) adiciona Sequence Number, Timestamp e SSRC para reordenar pacotes no Jitter Buffer.',
        'O RTCP envia relatórios SR/RR periódicos informando perda de pacotes e jitter.'
      ],
      metrics: [
        { id: 'm1', label: 'RTP', value: 'Seq + Timestamp + SSRC', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 2.0 }]
    },
    {
      step: 3,
      shortLabel: 'SIP, SDP & Sandbox',
      badge: 'PLAYGROUND',
      title: 'Sinalização VoIP com SIP/SDP e Mídia Direta em RTP',
      summary: [
        'O SIP (UDP/TCP 5060) negocia codecs e portas via SDP (INVITE → 200 OK → ACK), enquanto a voz flui direto em RTP.',
        'Explore o sandbox para comparar SNMPv2c/v3 e simular o impacto de jitter alto em chamadas VoIP.'
      ],
      metrics: [
        { id: 'm1', label: 'SIP', value: 'Sinalização (5060)', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'response', ratePerSec: 1.8 }],
      sandboxEnabled: true,
      completedObjectives: [0, 1]
    }
  ]
};
