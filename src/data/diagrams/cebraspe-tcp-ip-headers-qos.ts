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
  mid1: { gx: -1.2, gy: 1.4 },
  mid2: { gx: 1.6, gy: 1.4 },
  right: { gx: 4.2, gy: 1.4 },
  top: { gx: 0.0, gy: -2.0 }
};

function computeTcpQosSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const tcpPhase = String(state.tcpPhase ?? 'aimd');
  const qosModel = String(state.qosModel ?? 'diffserv');

  const cwndMap: Record<string, { label: string; rate: number; tone: 'blue' | 'teal' | 'amber' | 'rose'; status: DiagramNodeSpec['status']; kind: PacketFlowSpec['kind']; desc: string }> = {
    'slow-start': { label: 'Slow Start (2× por RTT)', rate: 1.2, tone: 'blue', status: 'healthy', kind: 'request', desc: 'Crescimento exponencial até ssthresh' },
    aimd: { label: 'Congestion Avoidance (AIMD)', rate: 1.8, tone: 'teal', status: 'healthy', kind: 'cache-hit', desc: 'Crescimento linear (+1 MSS / RTT)' },
    'fast-retransmit': { label: '3 ACKs Duplicados (Fast Retransmit)', rate: 1.4, tone: 'amber', status: 'warning', kind: 'event', desc: 'CWND cai pela metade (Fast Recovery)' },
    timeout: { label: 'RTO Timeout (Perda Severa)', rate: 0.6, tone: 'rose', status: 'overloaded', kind: 'fail', desc: 'CWND reseta para 1 MSS!' }
  };

  const tcp = cwndMap[tcpPhase] ?? cwndMap.aimd;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'sender',
      kind: 'client',
      label: 'Emissor TCP',
      sublabel: tcp.label,
      pos: POS.left,
      tone: tcp.tone,
      status: tcp.status,
      badge: { text: tcpPhase.toUpperCase(), tone: tcpPhase === 'timeout' ? 'danger' : tcpPhase === 'fast-retransmit' ? 'warn' : 'ok', position: 'top' }
    },
    {
      id: 'router',
      kind: 'gateway',
      label: qosModel === 'diffserv' ? 'Roteador DiffServ (DSCP)' : qosModel === 'shaping' ? 'Traffic Shaping (Fila)' : 'Traffic Policing (Drop)',
      sublabel: qosModel === 'diffserv' ? 'PHB por classe (EF/AF)' : qosModel === 'shaping' ? 'Suaviza rajadas com buffer' : 'Descarta excesso imediato',
      pos: POS.mid1,
      tone: qosModel === 'policing' ? 'amber' : 'teal',
      status: 'healthy'
    },
    {
      id: 'recv',
      kind: 'server',
      label: 'Receptor TCP (RWND)',
      sublabel: tcp.desc,
      pos: POS.right,
      tone: 'blue',
      status: 'healthy'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'sender', to: 'router', style: 'solid', bidirectional: true },
    { id: 'e2', from: 'router', to: 'recv', style: tcpPhase === 'timeout' ? 'severed' : 'solid', bidirectional: true }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f1',
      edgeIds: tcpPhase === 'timeout' ? ['e1'] : ['e1', 'e2'],
      kind: tcp.kind,
      ratePerSec: tcp.rate,
      failAtProgress: tcpPhase === 'timeout' ? 0.85 : undefined
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'janela', label: 'Janela Efetiva TCP', value: 'min(CWND, RWND)', tone: 'good' },
    { id: 'cwnd', label: 'Comportamento CWND', value: tcp.desc, tone: tcpPhase === 'timeout' ? 'bad' : tcpPhase === 'fast-retransmit' ? 'warn' : 'good' },
    { id: 'qos', label: 'Política QoS', value: qosModel === 'diffserv' ? 'DiffServ (Sem estado/fluxo)' : qosModel === 'shaping' ? 'Shaping (Bufferiza excesso)' : 'Policing (Descarta excesso)', tone: 'neutral' }
  ];

  return { nodes, edges, flows, metrics };
}

export const CEBRASPE_TCP_IP_HEADERS_QOS_DIAGRAM: LessonDiagramSpec = {
  slug: 'cebraspe-tcp-ip-headers-qos',
  legend: ['request', 'cache-hit', 'event', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Cabeçalho IPv4',
      badge: 'TECHNIQUE',
      title: 'Cabeçalho IPv4 (20–60 bytes): TTL, Checksum, Protocol e Flags',
      summary: [
        'O cabeçalho IPv4 tem tamanho variável (mínimo 20 bytes, IHL=5, até 60 bytes com Options) e possui Header Checksum recalculado a cada salto porque o TTL é decrementado.',
        'Campos-chave em provas: TTL (evita loops L3), Protocol (6=TCP, 17=UDP, 1=ICMP, 89=OSPF) e Flags de fragmentação (DF e MF) + Fragment Offset.'
      ],
      metrics: [
        { id: 'size', label: 'Tamanho IPv4', value: '20 a 60 bytes (variável)', tone: 'neutral' },
        { id: 'ck', label: 'Header Checksum', value: 'Recalculado em todo roteador', tone: 'warn' }
      ],
      nodes: [
        { id: 'v4', kind: 'callout-card', label: 'Cabeçalho IPv4', pos: POS.mid1, tone: 'blue', status: 'healthy', cardLines: [{ text: 'Version | IHL | DSCP/ECN | Total Length', highlight: true }, { text: 'ID | Flags(DF/MF) | Frag Offset' }, { text: 'TTL | Protocol | Header Checksum' }] }
      ],
      edges: [],
      flows: []
    },
    {
      step: 2,
      shortLabel: 'Fragmentação IPv4',
      badge: 'INSIGHT',
      title: 'Fragmentação IPv4 (DF, MF, Offset em blocos de 8 bytes)',
      summary: [
        'Quando um pacote excede o MTU do enlace e a flag DF (Don’t Fragment) é 0, o roteador fragmenta: todos os fragmentos (exceto o último) levam MF=1 (More Fragments).',
        'O Fragment Offset mede o deslocamento em múltiplos de 8 bytes. Se DF=1 e MTU for menor, o pacote é descartado e retorna ICMP Type 3 Code 4 (Fragmentation Needed).'
      ],
      metrics: [
        { id: 'df', label: 'DF = 1', value: 'Proíbe fragmentar (PMTUD)', tone: 'warn' },
        { id: 'off', label: 'Unidade do Offset', value: 'Blocos de 8 bytes', tone: 'neutral' }
      ],
      nodes: [
        { id: 'orig', kind: 'client', label: 'Pacote 1500B (DF=0)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'rtr', kind: 'gateway', label: 'Roteador (MTU 1000)', sublabel: 'Fragmenta em 2', pos: POS.mid1, tone: 'amber', status: 'warning' },
        { id: 'dest', kind: 'server', label: 'Destino Remonta', sublabel: 'Frag1 (MF=1) + Frag2 (MF=0)', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'orig', to: 'rtr', style: 'solid' },
        { id: 'e2', from: 'rtr', to: 'dest', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      shortLabel: 'Cabeçalho IPv6',
      badge: 'SOLUTION',
      title: 'Cabeçalho IPv6 (40 bytes fixos): Sem Checksum L3 e Sem Fragmentação em Roteador',
      summary: [
        'O cabeçalho IPv6 tem tamanho fixo de 40 bytes (apenas 8 campos), eliminou o Checksum de camada 3 (delegado a L2 e L4) e substituiu TTL por Hop Limit e Protocol por Next Header.',
        'Roteadores IPv6 NUNCA fragmentam pacotes em trânsito: apenas o host de origem fragmenta usando Extension Header de Fragmento após Path MTU Discovery.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'sz', label: 'Tamanho IPv6', value: '40 bytes FIXOS (8 campos)', tone: 'good' },
        { id: 'frag', label: 'Fragmentação IPv6', value: 'Somente na Origem (nunca roteador)', tone: 'good' }
      ],
      nodes: [
        { id: 'v6', kind: 'callout-card', label: 'Cabeçalho Base IPv6 (40B)', pos: POS.mid1, tone: 'teal', status: 'healthy', cardLines: [{ text: 'Version | Traffic Class | Flow Label', highlight: true }, { text: 'Payload Length | Next Header | Hop Limit' }, { text: 'Source IPv6 (128b) | Dest IPv6 (128b)' }] }
      ],
      edges: [],
      flows: []
    },
    {
      step: 4,
      shortLabel: 'Flags TCP',
      badge: 'TECHNIQUE',
      title: 'Flags TCP (SYN, ACK, FIN, RST, PSH, URG) e Portas Efêmeras',
      summary: [
        'SYN inicia sincronização de números de sequência; ACK confirma bytes recebidos; FIN encerra graciosamente (half-close); RST aborta abruptamente (ex.: porta fechada).',
        'PSH instrui o receptor a entregar dados imediatamente à aplicação sem esperar encher o buffer; URG aponta para o Urgent Pointer.'
      ],
      metrics: [
        { id: 'fin', label: 'FIN vs RST', value: 'Gracioso (4-way) vs Abrupto', tone: 'neutral' },
        { id: 'psh', label: 'PSH', value: 'Flush imediato p/ aplicação', tone: 'good' }
      ],
      nodes: [
        { id: 'c', kind: 'client', label: 'Cliente TCP', sublabel: 'SYN → ACK → PSH → FIN', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 's', kind: 'server', label: 'Servidor TCP', sublabel: 'SYN-ACK / RST se fechada', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [{ id: 'e1', from: 'c', to: 's', style: 'solid', bidirectional: true }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 5,
      shortLabel: 'TIME_WAIT (2MSL)',
      badge: 'INSIGHT',
      title: 'Encerramento TCP (4-Way Teardown) e Estado TIME_WAIT (2×MSL)',
      summary: [
        'O encerramento TCP exige 4 mensagens (FIN → ACK, FIN → ACK) porque a conexão é full-duplex e cada direção fecha independentemente.',
        'Quem envia o último ACK entra em TIME_WAIT por 2×MSL (Maximum Segment Lifetime) para garantir que o ACK chegue e evitar que pacotes atrasados da conexão antiga contaminem uma nova conexão na mesma porta.'
      ],
      metrics: [
        { id: 'tw', label: 'Duração TIME_WAIT', value: '2 × MSL (~60-120s)', tone: 'warn' },
        { id: 'who', label: 'Quem entra em TIME_WAIT', value: 'Quem envia o 1º FIN', tone: 'neutral' }
      ],
      nodes: [
        { id: 'active', kind: 'client', label: 'Active Close', sublabel: 'Envia 1º FIN → TIME_WAIT', pos: POS.left, tone: 'amber', status: 'warning' },
        { id: 'passive', kind: 'server', label: 'Passive Close', sublabel: 'CLOSE_WAIT → LAST_ACK', pos: POS.right, tone: 'blue', status: 'healthy' }
      ],
      edges: [{ id: 'e1', from: 'active', to: 'passive', style: 'dashed', bidirectional: true }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 1.1 }]
    },
    {
      step: 6,
      shortLabel: 'RWND vs CWND',
      badge: 'TECHNIQUE',
      title: 'Controle de Fluxo (RWND) vs Controle de Congestionamento (CWND)',
      summary: [
        'Controle de Fluxo (RWND — Receive Window) protege o RECEPTOR de transbordamento de buffer, anunciado no campo Window Size de cada ACK.',
        'Controle de Congestionamento (CWND — Congestion Window) protege a REDE (roteadores/enlaces) de saturação. O emissor transmite no máximo min(CWND, RWND) bytes sem ACK.'
      ],
      metrics: [
        { id: 'rwnd', label: 'RWND (Fluxo)', value: 'Protege o Receptor', tone: 'good' },
        { id: 'cwnd', label: 'CWND (Congestionamento)', value: 'Protege a Rede', tone: 'good' }
      ],
      nodes: [
        { id: 'tx', kind: 'client', label: 'Emissor', sublabel: 'Envia min(CWND, RWND)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'net', kind: 'gateway', label: 'Rede (CWND)', pos: POS.mid1, tone: 'amber', status: 'healthy' },
        { id: 'rx', kind: 'server', label: 'Receptor (RWND)', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'tx', to: 'net', style: 'solid' },
        { id: 'e2', from: 'net', to: 'rx', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 7,
      shortLabel: 'Slow Start & AIMD',
      badge: 'TECHNIQUE',
      title: 'Slow Start, Congestion Avoidance (AIMD) e Fast Retransmit',
      summary: [
        'No Slow Start, a CWND dobra a cada RTT (crescimento exponencial) até atingir o limiar ssthresh, passando então ao crescimento linear (+1 MSS/RTT, AIMD).',
        '3 ACKs duplicados indicam perda leve: Fast Retransmit reduz CWND à metade (Fast Recovery). Já um Timeout (RTO) indica perda severa e derruba CWND de volta para 1 MSS.'
      ],
      metrics: [
        { id: 'ss', label: 'Slow Start', value: 'Exponencial (não é linear!)', tone: 'warn' },
        { id: 'loss', label: '3 Dup ACKs vs Timeout', value: 'CWND/2 vs CWND=1 MSS', tone: 'good' }
      ],
      nodes: [
        { id: 'ss', kind: 'client', label: 'Slow Start (2^n)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'aimd', kind: 'server', label: 'AIMD (+1 MSS/RTT)', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'loss', kind: 'gateway', label: 'Perda (3 DupACK / RTO)', pos: POS.right, tone: 'rose', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'ss', to: 'aimd', style: 'solid' },
        { id: 'e2', from: 'aimd', to: 'loss', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'event', ratePerSec: 1.3 }]
    },
    {
      step: 8,
      shortLabel: 'QoS: IntServ vs DiffServ',
      badge: 'TRADE-OFF',
      title: 'QoS: IntServ (RSVP) vs DiffServ (DSCP) e Shaping vs Policing',
      summary: [
        'IntServ reserva recursos ponta-a-ponta por fluxo via RSVP (não escala na Internet). DiffServ marca pacotes no cabeçalho IP (campo DSCP de 6 bits) para tratamento diferenciado por salto (PHB).',
        'Traffic Shaping armazena excesso em buffer suavizando o tráfego; Traffic Policing descarta (ou remarca) imediatamente o excesso acima da taxa contratada.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'int', label: 'IntServ vs DiffServ', value: 'Por fluxo (RSVP) vs Por classe (DSCP)', tone: 'good' },
        { id: 'sp', label: 'Shaping vs Policing', value: 'Enfileira vs Descarta excesso', tone: 'neutral' }
      ],
      nodes: [
        { id: 'int', kind: 'client', label: 'IntServ (RSVP)', sublabel: 'Reserva por fluxo', pos: POS.left, tone: 'amber', status: 'warning' },
        { id: 'diff', kind: 'gateway', label: 'DiffServ (DSCP)', sublabel: 'Escala em backbones', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [{ id: 'e1', from: 'int', to: 'diff', style: 'dashed' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.4 }]
    },
    {
      step: 9,
      shortLabel: 'Laboratório TCP/QoS',
      badge: 'PLAYGROUND',
      title: 'Simulador Interativo: Controle de Congestionamento TCP & QoS',
      summary: [
        'Alterne as fases da janela de congestionamento TCP (Slow Start, AIMD, 3 ACKs Duplicados e Timeout) e observe o impacto na taxa de envio.',
        'Compare o comportamento do roteador sob DiffServ, Traffic Shaping e Traffic Policing.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Selecione a fase do algoritmo de congestionamento TCP e a política de QoS no roteador.',
    controls: [
      {
        id: 'tcpPhase',
        kind: 'select',
        label: 'Estado do Congestionamento TCP',
        options: [
          { value: 'slow-start', label: 'Slow Start (Exponencial)' },
          { value: 'aimd', label: 'Congestion Avoidance (AIMD)' },
          { value: 'fast-retransmit', label: '3 ACKs Duplicados (Fast Retransmit)' },
          { value: 'timeout', label: 'RTO Timeout (Perda Severa)' }
        ],
        defaultValue: 'aimd'
      },
      {
        id: 'qosModel',
        kind: 'select',
        label: 'Mecanismo de QoS no Roteador',
        options: [
          { value: 'diffserv', label: 'DiffServ (DSCP / PHB)' },
          { value: 'shaping', label: 'Traffic Shaping (Buffer)' },
          { value: 'policing', label: 'Traffic Policing (Drop)' }
        ],
        defaultValue: 'diffserv'
      }
    ],
    initialState: {
      tcpPhase: 'aimd',
      qosModel: 'diffserv'
    },
    computeScene: computeTcpQosSandbox
  }
};
