import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

function computePhysicalSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mode = String(state.mode ?? 'circuit-virtual');
  const snrDb = Number(state.snrDb ?? 30);
  const bwMhz = Number(state.bwMhz ?? 10);

  const snrLinear = Math.pow(10, snrDb / 10);
  const shannonMbps = Math.round(bwMhz * Math.log2(1 + snrLinear) * 10) / 10;
  const noisy = snrDb < 15;

  const nodes: DiagramNodeSpec[] = [
    { id: 'tx', kind: 'client', label: 'Transmissor', sublabel: `${bwMhz} MHz / ${snrDb} dB`, pos: { gx: -4.2, gy: 0.8 }, tone: 'blue', status: 'healthy' },
    { id: 'mux', kind: 'orchestrator', label: mode === 'datagram' ? 'Roteador IP' : mode === 'circuit' ? 'Comutador TDM' : 'Switch L2.5 (VCI)', pos: { gx: -1.3, gy: 0.8 }, tone: 'teal', status: noisy ? 'warning' : 'healthy' },
    { id: 'core', kind: 'server', label: mode === 'datagram' ? 'Núcleo Best-Effort' : 'Enlace Óptico DWDM', sublabel: `Shannon: ${shannonMbps} Mbps`, pos: { gx: 1.5, gy: 0.8 }, tone: noisy ? 'amber' : 'green', status: noisy ? 'warning' : 'healthy' },
    { id: 'rx', kind: 'server', label: 'Receptor', sublabel: mode === 'circuit' ? 'Ordem Fixa' : mode === 'datagram' ? 'Pode Reordenar' : 'Ordem por VCI', pos: { gx: 4.2, gy: 0.8 }, tone: 'violet', status: 'healthy' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'tx', to: 'mux', style: 'solid' },
    { id: 'e2', from: 'mux', to: 'core', style: noisy ? 'dashed' : 'solid' },
    { id: 'e3', from: 'core', to: 'rx', style: 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f1',
      edgeIds: ['e1', 'e2', 'e3'],
      kind: noisy ? 'fail' : mode === 'circuit' ? 'health' : 'request',
      ratePerSec: noisy ? 1.0 : 2.0,
      failAtProgress: noisy ? 0.65 : undefined
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'shannon', label: 'Capacidade de Shannon', value: `${shannonMbps} Mbps`, tone: noisy ? 'bad' : 'good' },
    { id: 'switching', label: 'Comutação', value: mode === 'circuit' ? 'Circuitos (Setup)' : mode === 'datagram' ? 'Datagramas (IP)' : 'Circuitos Virtuais', tone: 'neutral' },
    { id: 'order', label: 'Ordenação / Jitter', value: mode === 'datagram' ? 'Sem garantia' : 'Ordenado no caminho', tone: mode === 'datagram' ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

const BASE_NODES: DiagramNodeSpec[] = [
  { id: 'tx', kind: 'client', label: 'Emissor (Dados)', pos: { gx: -4.2, gy: 0.8 }, tone: 'blue', status: 'healthy' },
  { id: 'enc', kind: 'orchestrator', label: 'Codificação / Modulação', pos: { gx: -1.4, gy: 0.8 }, tone: 'teal', status: 'healthy' },
  { id: 'mux', kind: 'gateway', label: 'Multiplexador (WDM/TDM)', pos: { gx: 1.4, gy: 0.8 }, tone: 'amber', status: 'healthy' },
  { id: 'rx', kind: 'server', label: 'Receptor', pos: { gx: 4.2, gy: 0.8 }, tone: 'green', status: 'healthy' }
];

const BASE_EDGES: DiagramEdgeSpec[] = [
  { id: 'e1', from: 'tx', to: 'enc', style: 'solid' },
  { id: 'e2', from: 'enc', to: 'mux', style: 'solid' },
  { id: 'e3', from: 'mux', to: 'rx', style: 'solid' }
];

export const PHYSICAL_SIGNALS_MULTIPLEXING_SWITCHING_DIAGRAM: LessonDiagramSpec = {
  slug: 'physical-signals-multiplexing-switching',
  legend: ['request', 'response', 'cache-hit', 'health', 'fail'],
  sandbox: {
    hint: 'Ajuste largura de banda, SNR (dB) e paradigma de comutação para observar o limite de Shannon e o comportamento do fluxo.',
    controls: [
      {
        id: 'mode',
        kind: 'select',
        label: 'Comutação',
        options: [
          { value: 'circuit', label: 'Circuitos (TDM)' },
          { value: 'datagram', label: 'Datagramas (IP)' },
          { value: 'circuit-virtual', label: 'Circuitos Virtuais (MPLS/ATM)' }
        ],
        defaultValue: 'circuit-virtual'
      },
      { id: 'bwMhz', kind: 'slider', label: 'Banda (MHz)', min: 1, max: 40, step: 1, unit: 'MHz', defaultValue: 10 },
      { id: 'snrDb', kind: 'slider', label: 'SNR (dB)', min: 5, max: 40, step: 1, unit: 'dB', defaultValue: 30 }
    ],
    initialState: { mode: 'circuit-virtual', bwMhz: 10, snrDb: 30 },
    computeScene: computePhysicalSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Nyquist & Shannon',
      badge: 'INSIGHT',
      title: 'Limites Físicos de Canal (Nyquist e Shannon)',
      summary: [
        'Sinais digitais são compostos por infinitas harmônicas e sofrem atenuação, distorção e ruído no meio físico.',
        'Nyquist (2B log2 L) define a taxa sem ruído; Shannon (B log2(1 + SNR)) estabelece o teto absoluto em canais ruidosos.'
      ],
      metrics: [
        { id: 'm1', label: 'Nyquist (Sem Ruído)', value: '2 B log2(L)', tone: 'neutral' },
        { id: 'm2', label: 'Shannon (Com Ruído)', value: 'B log2(1+SNR)', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'request', ratePerSec: 1.5 }],
      completedObjectives: [0]
    },
    {
      step: 2,
      shortLabel: 'Codificação & Modulação',
      badge: 'TECHNIQUE',
      title: 'Codificação de Linha, PCM e Modulação QAM',
      summary: [
        'Manchester, AMI e 4B/5B garantem sincronismo de clock e eliminam componente DC em banda base.',
        'Em canais passa-banda, ASK, FSK, PSK e QAM (amplitude + fase) modulam múltiplos bits por símbolo (baud).'
      ],
      metrics: [
        { id: 'm1', label: 'PCM Voz', value: '64 kbps (8kHz × 8b)', tone: 'good' },
        { id: 'm2', label: 'QAM', value: 'Amplitude + Fase', tone: 'neutral' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'cache-hit', ratePerSec: 1.8 }]
    },
    {
      step: 3,
      shortLabel: 'Multiplexação',
      badge: 'SOLUTION',
      title: 'FDM, WDM, TDM (Síncrono vs Estatístico) e Espalhamento',
      summary: [
        'FDM e WDM dividem o espectro em frequências/comprimentos de onda; TDM divide o tempo em slots.',
        'TDM Estatístico aloca slots sob demanda, enquanto FHSS e DSSS espalham o sinal contra interferência.'
      ],
      metrics: [
        { id: 'm1', label: 'WDM / DWDM', value: 'Multiplexação Óptica', tone: 'good' },
        { id: 'm2', label: 'TDM Estatístico', value: 'Sob demanda', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'response', ratePerSec: 2.0 }]
    },
    {
      step: 4,
      shortLabel: 'Comutação & Sandbox',
      badge: 'PLAYGROUND',
      title: 'Comutação de Circuitos, Datagramas e Circuitos Virtuais',
      summary: [
        'Circuitos reservam banda dedicada; Datagramas roteiam pacotes independentes; Circuitos Virtuais unem setup prévio com rótulos curtos.',
        'Teste os controles do sandbox para simular ruído (SNR) e alternar entre os modos de comutação.'
      ],
      metrics: [
        { id: 'm1', label: 'Modos', value: 'Circuitos / Datagrama / VC', tone: 'neutral' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'request', ratePerSec: 1.8 }],
      sandboxEnabled: true,
      completedObjectives: [0, 1]
    }
  ]
};
