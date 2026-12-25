import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

function computeDatalinkSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const arq = String(state.arq ?? 'selective-repeat');
  const loss = Boolean(state.loss ?? false);

  const nodes: DiagramNodeSpec[] = [
    { id: 'tx', kind: 'client', label: 'Emissor L2', sublabel: arq === 'stop-and-wait' ? 'Janela = 1' : arq === 'go-back-n' ? 'Janela = 2^m - 1' : 'Janela = 2^(m-1)', pos: { gx: -3.8, gy: 0.8 }, tone: 'blue', status: 'healthy' },
    { id: 'crc', kind: 'orchestrator', label: 'Enquadramento & CRC-32', sublabel: loss ? 'Erro detectado!' : 'FCS Íntegro', pos: { gx: 0.0, gy: 0.8 }, tone: loss ? 'rose' : 'teal', status: loss ? 'warning' : 'healthy' },
    { id: 'rx', kind: 'server', label: 'Receptor L2', sublabel: arq === 'go-back-n' ? 'Buffer = 1' : 'Buffer Multi-quadro', pos: { gx: 3.8, gy: 0.8 }, tone: 'green', status: 'healthy' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'tx', to: 'crc', style: 'solid', bidirectional: true },
    { id: 'e2', from: 'crc', to: 'rx', style: loss ? 'dashed' : 'solid', bidirectional: true }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1', 'e2'], kind: loss ? 'fail' : 'request', ratePerSec: arq === 'stop-and-wait' ? 0.9 : 2.2, failAtProgress: loss ? 0.7 : undefined },
    { id: 'f2', edgeIds: ['e2', 'e1'], kind: loss ? 'compensate' : 'response', ratePerSec: 1.2 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'arq', label: 'Protocolo ARQ', value: arq === 'stop-and-wait' ? 'Stop-and-Wait' : arq === 'go-back-n' ? 'Go-Back-N' : 'Selective Repeat', tone: 'neutral' },
    { id: 'retrans', label: 'Custo de Perda', value: !loss ? 'Sem perdas' : arq === 'go-back-n' ? 'Reenvia toda janela' : 'Reenvia só 1 quadro', tone: !loss ? 'good' : arq === 'go-back-n' ? 'bad' : 'warn' },
    { id: 'fcs', label: 'Verificação', value: 'CRC-32 (Resto = 0)', tone: loss ? 'bad' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

const BASE_NODES: DiagramNodeSpec[] = [
  { id: 'tx', kind: 'client', label: 'Emissor (Dados + CRC)', pos: { gx: -3.8, gy: 0.8 }, tone: 'blue', status: 'healthy' },
  { id: 'link', kind: 'orchestrator', label: 'Enlace / HDLC / PPP', pos: { gx: 0.0, gy: 0.8 }, tone: 'teal', status: 'healthy' },
  { id: 'rx', kind: 'server', label: 'Receptor (ARQ + ACK)', pos: { gx: 3.8, gy: 0.8 }, tone: 'green', status: 'healthy' }
];

const BASE_EDGES: DiagramEdgeSpec[] = [
  { id: 'e1', from: 'tx', to: 'link', style: 'solid', bidirectional: true },
  { id: 'e2', from: 'link', to: 'rx', style: 'solid', bidirectional: true }
];

export const DATALINK_ERROR_CONTROL_ARQ_DIAGRAM: LessonDiagramSpec = {
  slug: 'datalink-error-control-arq',
  legend: ['request', 'response', 'cache-hit', 'compensate', 'fail'],
  sandbox: {
    hint: 'Compare Stop-and-Wait, Go-Back-N e Selective Repeat simulando perda/corrupção de quadro detectada pelo CRC.',
    controls: [
      {
        id: 'arq',
        kind: 'select',
        label: 'Controle ARQ',
        options: [
          { value: 'stop-and-wait', label: 'Stop-and-Wait ARQ' },
          { value: 'go-back-n', label: 'Go-Back-N ARQ' },
          { value: 'selective-repeat', label: 'Selective Repeat ARQ' }
        ],
        defaultValue: 'selective-repeat'
      },
      { id: 'loss', kind: 'toggle', label: 'Simular Erro de Rajada', defaultValue: false }
    ],
    initialState: { arq: 'selective-repeat', loss: false },
    computeScene: computeDatalinkSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Hamming & Paridade',
      badge: 'INSIGHT',
      title: 'Distância de Hamming e Códigos de Blocos Lineares',
      summary: [
        'Para detectar até s erros exige-se d_min >= s + 1; para corrigir até t erros exige-se d_min >= 2t + 1.',
        'Paridade simples (d_min = 2) detecta apenas número ímpar de erros; Hamming (d_min = 3) corrige 1 bit.'
      ],
      metrics: [
        { id: 'm1', label: 'Detecção', value: 'd_min >= s + 1', tone: 'neutral' },
        { id: 'm2', label: 'Correção', value: 'd_min >= 2t + 1', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }],
      completedObjectives: [0]
    },
    {
      step: 2,
      shortLabel: 'CRC & Checksum',
      badge: 'TECHNIQUE',
      title: 'Códigos Cíclicos (CRC) e Checksum (Complemento de 1)',
      summary: [
        'O CRC divide os dados pelo polinômio gerador G(x) em módulo-2; resto diferente de zero descarta o quadro.',
        'O Checksum soma blocos de 16 bits em complemento de 1 para proteção rápida nas camadas IP/TCP/UDP.'
      ],
      metrics: [
        { id: 'm1', label: 'CRC-32', value: 'Detecta rajadas <= 32b', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.6 }]
    },
    {
      step: 3,
      shortLabel: 'Framing & ARQ',
      badge: 'SOLUTION',
      title: 'Byte/Bit Stuffing e Janelas Deslizantes (GBN vs SR)',
      summary: [
        'Bit Stuffing insere um bit 0 após cinco bits 1 consecutivos para evitar falsa flag 01111110 no HDLC.',
        'Go-Back-N usa janela até 2^m - 1; Selective Repeat limita a janela a 2^(m-1) e reenvia só o quadro perdido.'
      ],
      metrics: [
        { id: 'm1', label: 'Go-Back-N', value: 'Janela <= 2^m - 1', tone: 'warn' },
        { id: 'm2', label: 'Selective Repeat', value: 'Janela <= 2^(m-1)', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'response', ratePerSec: 2.0 }]
    },
    {
      step: 4,
      shortLabel: 'HDLC & PPP',
      badge: 'PLAYGROUND',
      title: 'HDLC e PPP (LCP, PAP/CHAP, IPCP) no Sandbox',
      summary: [
        'O PPP negocia enlace via LCP, autentica com PAP (texto claro) ou CHAP (hash 3-way) e configura IP via NCP/IPCP.',
        'Use o sandbox para alternar entre Stop-and-Wait, Go-Back-N e Selective Repeat sob falhas.'
      ],
      metrics: [
        { id: 'm1', label: 'PPP Auth', value: 'CHAP (Seguro) vs PAP', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.8 }],
      sandboxEnabled: true,
      completedObjectives: [0, 1]
    }
  ]
};
