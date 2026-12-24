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
  left: { gx: -4.2, gy: 1.4 },
  mid1: { gx: -1.3, gy: 1.4 },
  mid2: { gx: 1.5, gy: 1.4 },
  right: { gx: 4.2, gy: 1.4 },
  top: { gx: -0.2, gy: -2.0 },
  bot: { gx: 1.8, gy: -1.8 }
};

function computeArchSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const topology = String(state.topology ?? 'client-server');
  const centralDown = Boolean(state.centralDown ?? false);

  if (topology === 'client-server') {
    const nodes: DiagramNodeSpec[] = [
      { id: 'c1', kind: 'client', label: 'Cliente Web', pos: { gx: -4.2, gy: -0.8 }, tone: 'blue', status: 'healthy' },
      { id: 'c2', kind: 'client', label: 'App Mobile', pos: { gx: -4.2, gy: 2.2 }, tone: 'blue', status: 'healthy' },
      { id: 'srv', kind: 'server', label: 'Servidor Central', sublabel: centralDown ? 'INDISPONÍVEL' : 'Coordena & Persiste', pos: { gx: 0.4, gy: 0.8 }, tone: centralDown ? 'rose' : 'teal', status: centralDown ? 'down' : 'healthy', badge: centralDown ? { text: 'SPOF!', tone: 'danger', position: 'top' } : { text: 'CONTROLE CENTRAL', tone: 'ok', position: 'top' } },
      { id: 'db', kind: 'database', label: 'Banco de Dados', pos: { gx: 4.0, gy: 0.8 }, tone: 'amber', status: centralDown ? 'warning' : 'healthy' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'c1', to: 'srv', style: centralDown ? 'severed' : 'solid' },
      { id: 'e2', from: 'c2', to: 'srv', style: centralDown ? 'severed' : 'solid' },
      { id: 'e3', from: 'srv', to: 'db', style: centralDown ? 'dashed' : 'solid' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: centralDown ? ['e1'] : ['e1', 'e3'], kind: centralDown ? 'fail' : 'request', ratePerSec: 1.5, failAtProgress: centralDown ? 0.85 : undefined },
      { id: 'f2', edgeIds: centralDown ? ['e2'] : ['e2', 'e3'], kind: centralDown ? 'fail' : 'response', ratePerSec: 1.3, failAtProgress: centralDown ? 0.85 : undefined }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'spof', label: 'Ponto Único de Falha', value: centralDown ? 'Parado (SPOF)' : 'Servidor Central', tone: centralDown ? 'bad' : 'warn' },
      { id: 'gov', label: 'Governança / Consistência', value: 'Alta (Centralizada)', tone: 'good' },
      { id: 'scale', label: 'Custo de Banda', value: 'Concentrado no Servidor', tone: 'warn' }
    ];
    return { nodes, edges, flows, metrics };
  }

  // P2P (puro ou híbrido)
  const isHybrid = topology === 'p2p-hybrid';
  const nodes: DiagramNodeSpec[] = [
    { id: 'p1', kind: 'client', label: 'Peer A', pos: { gx: -3.8, gy: 1.4 }, tone: 'violet', status: 'healthy' },
    { id: 'p2', kind: 'client', label: 'Peer B', pos: { gx: 0.2, gy: 2.6 }, tone: 'violet', status: 'healthy' },
    { id: 'p3', kind: 'client', label: 'Peer C', pos: { gx: 3.8, gy: 1.4 }, tone: 'violet', status: 'healthy' },
    {
      id: 'idx',
      kind: isHybrid ? 'orchestrator' : 'client',
      label: isHybrid ? 'Tracker / Índice' : 'Peer D (DHT)',
      sublabel: isHybrid && centralDown ? 'Índice caiu' : isHybrid ? 'Só descoberta' : 'Sem servidor central',
      pos: { gx: 0.0, gy: -1.8 },
      tone: isHybrid && centralDown ? 'rose' : 'teal',
      status: isHybrid && centralDown ? 'down' : 'healthy'
    }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'p1', to: 'p2', style: 'solid', bidirectional: true },
    { id: 'e2', from: 'p2', to: 'p3', style: 'solid', bidirectional: true },
    { id: 'e3', from: 'p1', to: 'idx', style: isHybrid && centralDown ? 'severed' : 'dashed' },
    { id: 'e4', from: 'p3', to: 'idx', style: isHybrid && centralDown ? 'severed' : 'dashed' }
  ];
  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.6 },
    ...(isHybrid && centralDown
      ? [{ id: 'f2', edgeIds: ['e3'], kind: 'fail' as const, ratePerSec: 1.0, failAtProgress: 0.85 }]
      : [{ id: 'f2', edgeIds: ['e3'], kind: 'health' as const, ratePerSec: 1.0 }])
  ];
  const metrics: MetricCardSpec[] = [
    { id: 'spof', label: 'Resiliência a Falha', value: isHybrid && centralDown ? 'Peers ativos / Descoberta off' : 'Alta (Distribuída)', tone: isHybrid && centralDown ? 'warn' : 'good' },
    { id: 'gov', label: 'Governança / Consistência', value: 'Complexa (Distribuída)', tone: 'warn' },
    { id: 'scale', label: 'Escalabilidade de Banda', value: 'Cresce com Nº de Peers', tone: 'good' }
  ];
  return { nodes, edges, flows, metrics };
}

export const OSI_TCPIP_ARCHITECTURES_DIAGRAM: LessonDiagramSpec = {
  slug: 'osi-tcpip-architectures',
  legend: ['request', 'cache-hit', 'health', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Por Que Camadas',
      badge: 'INSIGHT',
      title: 'Dividir Para Conquistar: Comunicação em Camadas',
      summary: [
        'Sem camadas de abstração, uma aplicação web precisaria lidar com sinais elétricos, cabos, roteadores e retransmissão.',
        'Modelos em camadas isolam responsabilidades: cada camada conversa com sua equivalente no destino usando serviços da camada abaixo.'
      ],
      metrics: [
        { id: 'osi', label: 'Modelo OSI', value: '7 Camadas (Referência)', tone: 'neutral' },
        { id: 'tcpip', label: 'Arquitetura TCP/IP', value: '4 Camadas (Prática)', tone: 'good' }
      ],
      nodes: [
        { id: 'app', kind: 'client', label: 'Aplicação (HTTP)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'trans', kind: 'gateway', label: 'Transporte (TCP)', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'net', kind: 'orchestrator', label: 'Rede (IP)', pos: POS.mid2, tone: 'violet', status: 'healthy' },
        { id: 'phy', kind: 'server', label: 'Enlace / Físico', pos: POS.right, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'trans', style: 'solid' },
        { id: 'e2', from: 'trans', to: 'net', style: 'solid' },
        { id: 'e3', from: 'net', to: 'phy', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 2,
      shortLabel: 'OSI (1–4)',
      badge: 'TECHNIQUE',
      title: 'Modelo OSI — Camadas Inferiores (Física, Enlace, Rede, Transporte)',
      summary: [
        '1-Física (bits no cabo/rádio), 2-Enlace (quadros, MAC, switch), 3-Rede (pacotes, IP, roteador) e 4-Transporte (segmentos, TCP/UDP, portas).',
        'Essas 4 camadas resolvem desde o sinal físico até a entrega ponta a ponta entre processos.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'l12', label: 'L1 / L2', value: 'Bits / Quadros (MAC)', tone: 'neutral' },
        { id: 'l34', label: 'L3 / L4', value: 'Pacotes (IP) / Segmentos (TCP)', tone: 'good' }
      ],
      nodes: [
        { id: 'l1', kind: 'server', label: '1. Física (Bits)', pos: POS.left, tone: 'stone', status: 'healthy' },
        { id: 'l2', kind: 'gateway', label: '2. Enlace (Quadros/MAC)', pos: POS.mid1, tone: 'amber', status: 'healthy' },
        { id: 'l3', kind: 'orchestrator', label: '3. Rede (Pacotes/IP)', pos: POS.mid2, tone: 'violet', status: 'healthy' },
        { id: 'l4', kind: 'server', label: '4. Transporte (TCP/UDP)', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'l1', to: 'l2', style: 'solid' },
        { id: 'e2', from: 'l2', to: 'l3', style: 'solid' },
        { id: 'e3', from: 'l3', to: 'l4', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 3,
      shortLabel: 'OSI (5–7)',
      badge: 'TECHNIQUE',
      title: 'Modelo OSI — Camadas Superiores (Sessão, Apresentação, Aplicação)',
      summary: [
        '5-Sessão gerencia diálogo e checkpoints; 6-Apresentação cuida de codificação, compressão e criptografia (TLS/JSON/UTF-8).',
        '7-Aplicação fornece a interface direta com os softwares do usuário (HTTP, DNS, SMTP, SSH).'
      ],
      metrics: [
        { id: 'l56', label: 'L5 / L6', value: 'Sessão / Apresentação (TLS)', tone: 'neutral' },
        { id: 'l7', label: 'L7', value: 'Aplicação (HTTP, DNS, SMTP)', tone: 'good' }
      ],
      nodes: [
        { id: 'l5', kind: 'orchestrator', label: '5. Sessão', sublabel: 'Controle de diálogo', pos: POS.left, tone: 'amber', status: 'healthy' },
        { id: 'l6', kind: 'gateway', label: '6. Apresentação', sublabel: 'TLS / JSON / UTF-8', pos: POS.mid1, tone: 'violet', status: 'healthy' },
        { id: 'l7', kind: 'client', label: '7. Aplicação', sublabel: 'HTTP / DNS / SMTP', pos: POS.right, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'l5', to: 'l6', style: 'solid' },
        { id: 'e2', from: 'l6', to: 'l7', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 4,
      shortLabel: 'TCP/IP',
      badge: 'SOLUTION',
      title: 'Arquitetura TCP/IP: As 4 Camadas que Movem a Internet',
      summary: [
        'O modelo TCP/IP consolida Físico+Enlace em Acesso à Rede e Sessão+Apresentação+Aplicação em uma única camada de Aplicação.',
        'Mantém Internet (IP) e Transporte (TCP/UDP) no centro — formato enxuto que venceu na prática.'
      ],
      changes: [{ op: '~', text: '7 camadas do OSI mapeadas para 4 camadas práticas do TCP/IP' }],
      metrics: [
        { id: 'layers', label: 'Camadas TCP/IP', value: '4 (Acesso, Internet, Transp, App)', tone: 'good', changed: true },
        { id: 'adopt', label: 'Adoção', value: 'Padrão da Internet', tone: 'good' }
      ],
      nodes: [
        { id: 'app', kind: 'client', label: 'Aplicação (OSI 5–7)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'trn', kind: 'gateway', label: 'Transporte (OSI 4)', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'net', kind: 'orchestrator', label: 'Internet (OSI 3)', pos: POS.mid2, tone: 'violet', status: 'healthy' },
        { id: 'acc', kind: 'server', label: 'Acesso à Rede (OSI 1–2)', pos: POS.right, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'trn', style: 'solid' },
        { id: 'e2', from: 'trn', to: 'net', style: 'solid' },
        { id: 'e3', from: 'net', to: 'acc', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 5,
      shortLabel: 'Encapsulamento',
      badge: 'TECHNIQUE',
      title: 'Encapsulamento de PDUs: Dados → Segmento → Pacote → Quadro',
      summary: [
        'Ao descer na pilha, cada camada adiciona seu cabeçalho: Dados (L7) → Segmento (L4) → Pacote (L3) → Quadro + FCS (L2) → Bits (L1).',
        'No destino, ocorre o desencapsulamento na ordem inversa até entregar os dados originais à aplicação.'
      ],
      metrics: [
        { id: 'pdu', label: 'PDUs', value: 'Dados → Seg → Pacote → Quadro', tone: 'good' },
        { id: 'mtu', label: 'Limite Típico', value: '1500 bytes (Ethernet MTU)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'd', kind: 'client', label: 'Dados (HTTP)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 's', kind: 'gateway', label: '+TCP = Segmento', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'p', kind: 'orchestrator', label: '+IP = Pacote', pos: POS.mid2, tone: 'violet', status: 'healthy' },
        { id: 'q', kind: 'server', label: '+MAC = Quadro', pos: POS.right, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'd', to: 's', style: 'solid' },
        { id: 'e2', from: 's', to: 'p', style: 'solid' },
        { id: 'e3', from: 'p', to: 'q', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'request', ratePerSec: 1.6 }]
    },
    {
      step: 6,
      shortLabel: 'Cliente-Servidor',
      badge: 'SOLUTION',
      title: 'Arquitetura Cliente-Servidor: Centralização e Controle',
      summary: [
        'Clientes solicitam recursos e um servidor dedicado (ou cluster) centraliza autenticação, regras de negócio e persistência.',
        'Facilita governança, backups e consistência, mas concentra custo de infraestrutura e pode virar gargalo/SPOF se não escalado.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'ctrl', label: 'Controle & Segurança', value: 'Centralizado', tone: 'good' },
        { id: 'spof', label: 'Risco', value: 'Gargalo / SPOF sem HA', tone: 'warn' }
      ],
      nodes: [
        { id: 'c1', kind: 'client', label: 'Navegador', pos: { gx: -4.2, gy: -0.8 }, tone: 'blue', status: 'healthy' },
        { id: 'c2', kind: 'client', label: 'App Mobile', pos: { gx: -4.2, gy: 2.2 }, tone: 'blue', status: 'healthy' },
        { id: 'srv', kind: 'server', label: 'Servidor de Aplicação', pos: { gx: 0.4, gy: 0.8 }, tone: 'teal', status: 'healthy' },
        { id: 'db', kind: 'database', label: 'Banco Central', pos: { gx: 4.0, gy: 0.8 }, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'c1', to: 'srv', style: 'solid' },
        { id: 'e2', from: 'c2', to: 'srv', style: 'solid' },
        { id: 'e3', from: 'srv', to: 'db', style: 'solid' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1', 'e3'], kind: 'request', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e2', 'e3'], kind: 'response', ratePerSec: 1.2 }
      ]
    },
    {
      step: 7,
      shortLabel: 'Redes P2P',
      badge: 'TECHNIQUE',
      title: 'Redes Peer-to-Peer (P2P): Cada Nó é Cliente e Servidor',
      summary: [
        'Em redes P2P, os participantes (peers) compartilham armazenamento, processamento e banda diretamente entre si.',
        'A capacidade total cresce conforme novos peers entram, eliminando dependência de servidor único — ideal para BitTorrent e IPFS.'
      ],
      changes: [{ op: '+', text: 'Eliminação do servidor central no plano de dados' }],
      metrics: [
        { id: 'scale', label: 'Capacidade', value: 'Escala com os Peers', tone: 'good', changed: true },
        { id: 'ctrl', label: 'Consistência / Confiança', value: 'Mais Complexa', tone: 'warn' }
      ],
      nodes: [
        { id: 'p1', kind: 'client', label: 'Peer 1', pos: { gx: -3.6, gy: 1.4 }, tone: 'violet', status: 'healthy' },
        { id: 'p2', kind: 'client', label: 'Peer 2', pos: { gx: 0.2, gy: -1.6 }, tone: 'violet', status: 'healthy' },
        { id: 'p3', kind: 'client', label: 'Peer 3', pos: { gx: 3.6, gy: 1.4 }, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'p1', to: 'p2', style: 'solid', bidirectional: true },
        { id: 'e2', from: 'p2', to: 'p3', style: 'solid', bidirectional: true },
        { id: 'e3', from: 'p1', to: 'p3', style: 'dashed', bidirectional: true }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 },
        { id: 'f2', edgeIds: ['e3'], kind: 'cache-hit', ratePerSec: 1.1 }
      ]
    },
    {
      step: 8,
      shortLabel: 'P2P Puro vs Híbrido',
      badge: 'TRADE-OFF',
      title: 'P2P Puro (DHT) vs P2P Híbrido (Tracker / Supernós)',
      summary: [
        'No P2P puro (ex.: Kademlia DHT), a descoberta de nós também é distribuída, sem nenhum coordenador central.',
        'No P2P híbrido, um servidor de índice (tracker/matchmaker) ajuda os peers a se encontrarem antes da troca direta de dados.'
      ],
      metrics: [
        { id: 'pure', label: 'P2P Puro', value: 'DHT Descentralizada', tone: 'good' },
        { id: 'hyb', label: 'P2P Híbrido', value: 'Descoberta Rápida via Tracker', tone: 'neutral' }
      ],
      nodes: [
        { id: 'p1', kind: 'client', label: 'Peer A', pos: POS.left, tone: 'violet', status: 'healthy' },
        { id: 'trk', kind: 'orchestrator', label: 'Tracker (Opcional)', sublabel: 'Plano de Controle', pos: POS.top, tone: 'amber', status: 'healthy' },
        { id: 'p2', kind: 'client', label: 'Peer B', pos: POS.right, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'p1', to: 'trk', style: 'dashed', label: 'Descoberta' },
        { id: 'e2', from: 'p1', to: 'p2', style: 'solid', label: 'Dados Diretos' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 1.0 },
        { id: 'f2', edgeIds: ['e2'], kind: 'cache-hit', ratePerSec: 1.6 }
      ]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Laboratório: Cliente-Servidor vs P2P sob Falha',
      summary: [
        'Alterne entre Cliente-Servidor, P2P Híbrido e P2P Puro e simule a queda do nó central.',
        'Veja como a topologia define o impacto de disponibilidade e o controle.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'spof', label: 'Ponto Único de Falha', value: 'Servidor Central', tone: 'warn' },
        { id: 'gov', label: 'Governança / Consistência', value: 'Alta (Centralizada)', tone: 'good' },
        { id: 'scale', label: 'Custo de Banda', value: 'Concentrado no Servidor', tone: 'warn' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Alterne a arquitetura e simule a falha do nó coordenador.',
    controls: [
      {
        kind: 'select',
        id: 'topology',
        label: 'Arquitetura',
        defaultValue: 'client-server',
        options: [
          { value: 'client-server', label: 'Cliente-Servidor' },
          { value: 'p2p-hybrid', label: 'P2P Híbrido (Com Tracker)' },
          { value: 'p2p-pure', label: 'P2P Puro (DHT)' }
        ]
      },
      {
        kind: 'toggle',
        id: 'centralDown',
        label: 'Simular Queda do Nó Central',
        defaultValue: false
      }
    ],
    initialState: {
      topology: 'client-server',
      centralDown: false
    },
    computeScene: computeArchSandbox
  }
};
