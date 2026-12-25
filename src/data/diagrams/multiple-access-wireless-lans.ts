import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

function computeMultipleAccessSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mac = String(state.mac ?? 'csma-ca');
  const hiddenNode = Boolean(state.hiddenNode ?? false);
  const rtsCts = Boolean(state.rtsCts ?? true);

  const collision = hiddenNode && mac === 'csma-ca' && !rtsCts;

  const nodes: DiagramNodeSpec[] = [
    { id: 'sta1', kind: 'client', label: 'Estação A', pos: { gx: -3.8, gy: 0.8 }, tone: 'blue', status: 'healthy' },
    { id: 'ap', kind: 'gateway', label: mac === 'cdma' ? 'Canal CDMA (Walsh)' : mac === 'csma-cd' ? 'Barramento 802.3' : 'Access Point 802.11', sublabel: collision ? 'COLISÃO OCULTA!' : rtsCts && mac === 'csma-ca' ? 'RTS/CTS + NAV' : 'Meio Compartilhado', pos: { gx: 0.0, gy: 0.8 }, tone: collision ? 'rose' : 'teal', status: collision ? 'overloaded' : 'healthy' },
    { id: 'sta2', kind: 'client', label: hiddenNode ? 'Estação C (Oculta)' : 'Estação B', pos: { gx: 3.8, gy: 0.8 }, tone: 'violet', status: 'healthy' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'sta1', to: 'ap', style: collision ? 'dashed' : 'solid', bidirectional: true },
    { id: 'e2', from: 'sta2', to: 'ap', style: collision ? 'dashed' : 'solid', bidirectional: true }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1'], kind: collision ? 'fail' : 'request', ratePerSec: 1.8, failAtProgress: collision ? 0.8 : undefined },
    { id: 'f2', edgeIds: ['e2'], kind: collision ? 'fail' : 'cache-hit', ratePerSec: 1.8, failAtProgress: collision ? 0.8 : undefined }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'proto', label: 'Mecanismo MAC', value: mac === 'csma-cd' ? 'CSMA/CD (Cabo)' : mac === 'csma-ca' ? 'CSMA/CA (Wi-Fi)' : 'CDMA (Ortogonal)', tone: 'neutral' },
    { id: 'hidden', label: 'Terminal Oculto', value: collision ? 'Colisão em B!' : hiddenNode && rtsCts ? 'Mitigado por RTS/CTS' : 'Sem colisão', tone: collision ? 'bad' : 'good' },
    { id: 'eff', label: 'Eficiência', value: mac === 'cdma' ? 'Simultâneo (100%)' : collision ? 'Degradada' : 'Alta', tone: collision ? 'bad' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

const BASE_NODES: DiagramNodeSpec[] = [
  { id: 'sta1', kind: 'client', label: 'Estação A', pos: { gx: -3.8, gy: 0.8 }, tone: 'blue', status: 'healthy' },
  { id: 'ap', kind: 'gateway', label: 'Meio Sem Fio / AP', pos: { gx: 0.0, gy: 0.8 }, tone: 'teal', status: 'healthy' },
  { id: 'sta2', kind: 'client', label: 'Estação C', pos: { gx: 3.8, gy: 0.8 }, tone: 'violet', status: 'healthy' }
];

const BASE_EDGES: DiagramEdgeSpec[] = [
  { id: 'e1', from: 'sta1', to: 'ap', style: 'solid', bidirectional: true },
  { id: 'e2', from: 'sta2', to: 'ap', style: 'solid', bidirectional: true }
];

export const MULTIPLE_ACCESS_WIRELESS_LANS_DIAGRAM: LessonDiagramSpec = {
  slug: 'multiple-access-wireless-lans',
  legend: ['request', 'response', 'cache-hit', 'fail'],
  sandbox: {
    hint: 'Simule o problema do Terminal Oculto no Wi-Fi (CSMA/CA), ative/desative RTS/CTS e compare com CSMA/CD e CDMA.',
    controls: [
      {
        id: 'mac',
        kind: 'select',
        label: 'Protocolo MAC',
        options: [
          { value: 'csma-ca', label: 'CSMA/CA (Wi-Fi 802.11)' },
          { value: 'csma-cd', label: 'CSMA/CD (Ethernet Half)' },
          { value: 'cdma', label: 'CDMA (Códigos Walsh)' }
        ],
        defaultValue: 'csma-ca'
      },
      { id: 'hiddenNode', kind: 'toggle', label: 'Simular Terminal Oculto', defaultValue: false },
      { id: 'rtsCts', kind: 'toggle', label: 'Ativar RTS/CTS + NAV', defaultValue: true }
    ],
    initialState: { mac: 'csma-ca', hiddenNode: false, rtsCts: true },
    computeScene: computeMultipleAccessSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'ALOHA & CSMA',
      badge: 'PROBLEM',
      title: 'Acesso Randômico: ALOHA Puro/Slotted e CSMA/CD',
      summary: [
        'ALOHA Puro atinge no máximo 18,4% de vazão; Slotted ALOHA dobra para 36,8% ao sincronizar o início dos envios.',
        'CSMA/CD escuta antes e durante a transmissão, exigindo quadro mínimo de 64B (T_fr >= 2 T_p) no Ethernet half-duplex.'
      ],
      metrics: [
        { id: 'm1', label: 'ALOHA Puro', value: '18,4% (1/2e)', tone: 'warn' },
        { id: 'm2', label: 'Slotted ALOHA', value: '36,8% (1/e)', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }],
      completedObjectives: [0]
    },
    {
      step: 2,
      shortLabel: 'CSMA/CA & 802.11',
      badge: 'SOLUTION',
      title: 'Wi-Fi (IEEE 802.11): CSMA/CA, IFS, RTS/CTS e Terminal Oculto',
      summary: [
        'Em RF, estações não detectam colisões enquanto transmitem e sofrem com o problema do Terminal Oculto.',
        'O 802.11 usa DIFS/SIFS, Contention Window, ACK obrigatório e troca RTS/CTS com NAV para reservar o canal.'
      ],
      metrics: [
        { id: 'm1', label: 'Prevenção', value: 'RTS/CTS + NAV + ACK', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.8 }]
    },
    {
      step: 3,
      shortLabel: 'Controlado & CDMA',
      badge: 'TECHNIQUE',
      title: 'Polling, Token Passing e Canalização (FDMA, TDMA, CDMA)',
      summary: [
        'No acesso controlado (Polling/Token), não há colisões; na canalização, o meio é dividido em frequência, tempo ou código.',
        'No CDMA, todas as estações transmitem juntas na mesma frequência usando códigos ortogonais de Walsh.'
      ],
      metrics: [
        { id: 'm1', label: 'CDMA', value: 'Códigos Ortogonais', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'response', ratePerSec: 2.0 }]
    },
    {
      step: 4,
      shortLabel: 'Bluetooth & Satélites',
      badge: 'PLAYGROUND',
      title: 'Bluetooth (Piconet), Celular (1G–5G) & Satélites (GEO/MEO/LEO)',
      summary: [
        'Bluetooth usa FHSS em Piconets (1 Master + até 7 Slaves ativos); satélites LEO (~500–2000 km) oferecem latência muito menor que GEO.',
        'Interaja no sandbox para testar o impacto do Terminal Oculto com e sem RTS/CTS.'
      ],
      metrics: [
        { id: 'm1', label: 'Piconet BT', value: '1 Master + 7 Slaves', tone: 'neutral' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.8 }],
      sandboxEnabled: true,
      completedObjectives: [0, 1]
    }
  ]
};
