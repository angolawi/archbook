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

function computeForensicsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const scenario = String(state.scenario ?? 'cgnat-full');

  if (scenario === 'cgnat-no-port') {
    const nodes: DiagramNodeSpec[] = [
      { id: 'u1', kind: 'client', label: 'Assinante A (100.64.0.10)', pos: { gx: -4.0, gy: -0.6 }, tone: 'blue', status: 'healthy' },
      { id: 'u2', kind: 'client', label: 'Assinante B (100.64.0.22)', pos: { gx: -4.0, gy: 2.4 }, tone: 'rose', status: 'warning' },
      { id: 'cg', kind: 'gateway', label: 'CGNAT Operadora', sublabel: 'IP Público Único: 200.1.2.3', pos: { gx: 0.2, gy: 0.9 }, tone: 'amber', status: 'warning', badge: { text: 'SEM LOG DE PORTA!', tone: 'danger', position: 'top' } },
      { id: 'alvo', kind: 'server', label: 'Servidor Alvo / Perícia', sublabel: 'Vê apenas 200.1.2.3', pos: { gx: 4.0, gy: 0.9 }, tone: 'rose', status: 'overloaded' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'u1', to: 'cg', style: 'solid' },
      { id: 'e2', from: 'u2', to: 'cg', style: 'solid' },
      { id: 'e3', from: 'cg', to: 'alvo', style: 'severed' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1', 'e3'], kind: 'fail', ratePerSec: 1.4, failAtProgress: 0.85 },
      { id: 'f2', edgeIds: ['e2', 'e3'], kind: 'fail', ratePerSec: 1.4, failAtProgress: 0.85 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'id', label: 'Identificação do Assinante', value: 'INCONCLUSIVA (Colisão)', tone: 'bad' },
      { id: 'req', label: 'Dados Faltantes', value: 'Porta Lógica + Timestamp UTC', tone: 'bad' },
      { id: 'marco', label: 'Marco Civil / RFC 6598', value: 'IP Público compartilhado', tone: 'warn' }
    ];
    return { nodes, edges, flows, metrics };
  }

  if (scenario === 'cgnat-full') {
    const nodes: DiagramNodeSpec[] = [
      { id: 'u1', kind: 'client', label: 'Assinante A (100.64.0.10)', pos: { gx: -4.0, gy: -0.6 }, tone: 'blue', status: 'healthy' },
      { id: 'u2', kind: 'client', label: 'Assinante B (100.64.0.22)', pos: { gx: -4.0, gy: 2.4 }, tone: 'teal', status: 'healthy' },
      { id: 'cg', kind: 'gateway', label: 'CGNAT + Log Completo', sublabel: '200.1.2.3:41020 → Assinante B', pos: { gx: 0.2, gy: 0.9 }, tone: 'teal', status: 'healthy', badge: { text: 'IP+PORTA+UTC', tone: 'ok', position: 'top' } },
      { id: 'alvo', kind: 'server', label: 'Perícia Digital', sublabel: 'Correlação Exata (NTP/UTC)', pos: { gx: 4.0, gy: 0.9 }, tone: 'teal', status: 'healthy' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'u1', to: 'cg', style: 'dashed' },
      { id: 'e2', from: 'u2', to: 'cg', style: 'solid' },
      { id: 'e3', from: 'cg', to: 'alvo', style: 'solid' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e2', 'e3'], kind: 'cache-hit', ratePerSec: 1.6 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'id', label: 'Identificação do Assinante', value: 'INEQUÍVOCA (Assinante B)', tone: 'good' },
      { id: 'req', label: 'Tupla Forense Mínima', value: 'IP Público + Porta Origem + UTC', tone: 'good' },
      { id: 'ntp', label: 'Sincronismo', value: 'NTP/UTC obrigatório', tone: 'good' }
    ];
    return { nodes, edges, flows, metrics };
  }

  // SDN Control vs Data Plane
  const nodes: DiagramNodeSpec[] = [
    { id: 'ctrl', kind: 'orchestrator', label: 'Controlador SDN (Control Plane)', sublabel: 'Visão global + Northbound API', pos: { gx: 0.0, gy: -1.8 }, tone: 'violet', status: 'healthy', badge: { text: 'OPENFLOW (SOUTHBOUND)', tone: 'ok', position: 'top' } },
    { id: 'sw1', kind: 'load-balancer', label: 'Switch OpenFlow 1', sublabel: 'Apenas Data Plane (Flow Table)', pos: { gx: -3.2, gy: 1.4 }, tone: 'teal', status: 'healthy' },
    { id: 'sw2', kind: 'load-balancer', label: 'Switch OpenFlow 2', sublabel: 'Encaminhamento em hardware', pos: { gx: 3.2, gy: 1.4 }, tone: 'teal', status: 'healthy' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'ctrl', to: 'sw1', style: 'dashed', label: 'Regras OpenFlow' },
    { id: 'e2', from: 'ctrl', to: 'sw2', style: 'dashed', label: 'Regras OpenFlow' },
    { id: 'e3', from: 'sw1', to: 'sw2', style: 'solid', label: 'Data Plane' }
  ];
  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e3'], kind: 'request', ratePerSec: 1.8 },
    { id: 'f2', edgeIds: ['e1'], kind: 'health', ratePerSec: 0.8 }
  ];
  const metrics: MetricCardSpec[] = [
    { id: 'sep', label: 'Arquitetura SDN', value: 'Desacopla Control e Data Plane', tone: 'good' },
    { id: 'sb', label: 'Southbound API', value: 'OpenFlow / NETCONF', tone: 'neutral' },
    { id: 'nb', label: 'Northbound API', value: 'REST / gRPC p/ Aplicações', tone: 'neutral' }
  ];
  return { nodes, edges, flows, metrics };
}

export const CEBRASPE_SDN_MPLS_FORENSICS_DIAGRAM: LessonDiagramSpec = {
  slug: 'cebraspe-sdn-mpls-forensics',
  legend: ['request', 'cache-hit', 'health', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'MPLS (L2.5)',
      badge: 'TECHNIQUE',
      title: 'MPLS (Multiprotocol Label Switching) — "Camada 2.5" e Rótulo de 32 Bits',
      summary: [
        'O MPLS insere um cabeçalho de 32 bits (20b Label, 3b TC/EXP, 1b Bottom-of-Stack S, 8b TTL) entre o cabeçalho de Enlace (L2) e o de Rede (L3).',
        'Permite encaminhamento ultrarrápido por troca de rótulos (Label Swapping) sem inspecionar tabelas IP completas em cada salto do núcleo.'
      ],
      metrics: [
        { id: 'pos', label: 'Posição na Pilha', value: 'Entre L2 e L3 ("L2.5")', tone: 'good' },
        { id: 'hdr', label: 'Cabeçalho MPLS', value: '32 bits (Label 20b + TTL 8b)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'ler1', kind: 'gateway', label: 'LER Ingresso (Push)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'lsr', kind: 'load-balancer', label: 'LSR Núcleo (Swap)', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'ler2', kind: 'gateway', label: 'LER Egresso (Pop)', pos: POS.right, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ler1', to: 'lsr', style: 'solid', label: 'Label 101' },
        { id: 'e2', from: 'lsr', to: 'ler2', style: 'solid', label: 'Label 205' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 2,
      shortLabel: 'LER, LSR, FEC & LSP',
      badge: 'INSIGHT',
      title: 'Componentes MPLS: LER, LSR, FEC e Túnel LSP',
      summary: [
        'LER (Label Edge Router) fica na borda e faz Push (insere) ou Pop (remove) do rótulo. LSR (Label Switch Router) fica no núcleo e faz Swap.',
        'FEC (Forwarding Equivalence Class) agrupa pacotes que seguem o mesmo caminho unidirecional chamado LSP (Label Switched Path).'
      ],
      metrics: [
        { id: 'ler', label: 'LER (Borda)', value: 'Push / Pop', tone: 'good' },
        { id: 'lsr', label: 'LSR (Núcleo)', value: 'Swap de rótulo', tone: 'good' }
      ],
      nodes: [
        { id: 'fec', kind: 'callout-card', label: 'Fluxo MPLS', pos: POS.mid1, tone: 'teal', status: 'healthy', cardLines: [{ text: 'FEC: Classe de Equivalência', highlight: true }, { text: 'LSP: Caminho unidirecional de rótulos' }, { text: 'PHP: Penultimate Hop Popping' }] }
      ],
      edges: [],
      flows: []
    },
    {
      step: 3,
      shortLabel: 'SDN Control/Data',
      badge: 'SOLUTION',
      title: 'SDN (Software-Defined Networking): Separação Control Plane vs Data Plane',
      summary: [
        'Em redes tradicionais, cada roteador decide e encaminha localmente. Na SDN, o Control Plane é centralizado logicamente em um Controlador SDN programável.',
        'Os switches ficam apenas com o Data Plane (encaminhamento rápido em Flow Tables), obedecendo regras instaladas pelo controlador.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'cp', label: 'Control Plane', value: 'Centralizado no Controlador', tone: 'good' },
        { id: 'dp', label: 'Data Plane', value: 'Switches (Flow Tables)', tone: 'good' }
      ],
      nodes: [
        { id: 'ctrl', kind: 'orchestrator', label: 'Controlador SDN', pos: POS.top, tone: 'violet', status: 'healthy' },
        { id: 's1', kind: 'load-balancer', label: 'Switch Data Plane 1', pos: POS.left, tone: 'teal', status: 'healthy' },
        { id: 's2', kind: 'load-balancer', label: 'Switch Data Plane 2', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ctrl', to: 's1', style: 'dashed' },
        { id: 'e2', from: 'ctrl', to: 's2', style: 'dashed' },
        { id: 'e3', from: 's1', to: 's2', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e3'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 4,
      shortLabel: 'OpenFlow & NFV',
      badge: 'TECHNIQUE',
      title: 'Interfaces SDN (Southbound/Northbound) e Diferença para NFV',
      summary: [
        'A interface Southbound (ex.: OpenFlow, NETCONF) conecta o controlador aos switches; a Northbound (REST/gRPC) expõe a rede às aplicações.',
        'NFV (Network Functions Virtualization) virtualiza funções de rede (firewall, roteador, load balancer) como VMs/containers (VNFs) em servidores x86 comuns — complementar à SDN, mas conceito distinto.'
      ],
      metrics: [
        { id: 'sb', label: 'Southbound / Northbound', value: 'OpenFlow vs REST API', tone: 'neutral' },
        { id: 'nfv', label: 'NFV', value: 'Virtualiza funções (VNF) em x86', tone: 'good' }
      ],
      nodes: [
        { id: 'app', kind: 'client', label: 'Apps de Rede', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'sdn', kind: 'orchestrator', label: 'Controlador SDN', sublabel: 'Northbound ↔ Southbound', pos: POS.mid1, tone: 'violet', status: 'healthy' },
        { id: 'nfv', kind: 'server', label: 'VNFs (NFV)', sublabel: 'Firewall/LB em x86', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'sdn', style: 'solid' },
        { id: 'e2', from: 'sdn', to: 'nfv', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 5,
      shortLabel: 'NAT, PAT & CGNAT',
      badge: 'PROBLEM',
      title: 'NAT Estático, PAT (NAPT) e CGNAT (NAT444)',
      summary: [
        'PAT (Port Address Translation) mapeia múltiplos IPs privados para um único IP público diferenciando sessões pelas portas de origem TCP/UDP.',
        'CGNAT (RFC 6598, bloco 100.64.0.0/10) adiciona uma segunda camada de NAT na operadora (NAT444), fazendo milhares de clientes compartilharem o mesmo IPv4 público.'
      ],
      metrics: [
        { id: 'pat', label: 'PAT / NAPT', value: 'Multiplexa por Porta L4', tone: 'neutral' },
        { id: 'cg', label: 'CGNAT', value: '100.64.0.0/10 (NAT444)', tone: 'warn' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'LAN (192.168.1.x)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'cpe', kind: 'gateway', label: 'Roteador Casa (NAT1)', sublabel: '100.64.0.10', pos: POS.mid1, tone: 'amber', status: 'healthy' },
        { id: 'isp', kind: 'gateway', label: 'CGNAT ISP (NAT2)', sublabel: '200.1.2.3 público', pos: POS.right, tone: 'rose', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'cpe', style: 'solid' },
        { id: 'e2', from: 'cpe', to: 'isp', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      shortLabel: 'Perícia em CGNAT',
      badge: 'INSIGHT',
      title: 'Correlação Forense Atrás de CGNAT: IP Público + Porta Lógica + UTC',
      summary: [
        'Em investigações cibernéticas (Marco Civil da Internet), apenas o IP público e a hora são insuficientes quando há CGNAT: dezenas de usuários usam o mesmo IP no mesmo segundo.',
        'É indispensável requisitar a porta lógica de origem (source port) e o timestamp exato em UTC (sincronizado via NTP) para individualizar o assinante.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'tup', label: 'Tupla Obrigatória', value: 'IP Público + Porta Origem + UTC', tone: 'good' },
        { id: 'ntp', label: 'Sincronismo', value: 'NTP / fuso UTC explícito', tone: 'warn' }
      ],
      nodes: [
        { id: 'log', kind: 'callout-card', label: 'Requisição Judicial / Pericial', pos: POS.mid1, tone: 'teal', status: 'healthy', cardLines: [{ text: 'IP Público + Porta Lógica de Origem', highlight: true }, { text: 'Data/Hora precisa com fuso (UTC)' }, { text: 'Sem porta → identificação impossível no CGNAT' }] }
      ],
      edges: [],
      flows: []
    },
    {
      step: 7,
      shortLabel: 'PCAP vs NetFlow',
      badge: 'TECHNIQUE',
      title: 'Captura Forense: Full Packet Capture (PCAP) vs NetFlow / IPFIX',
      summary: [
        'PCAP (tcpdump, Wireshark) grava cabeçalhos e payload completos de cada pacote — essencial para análise profunda e prova material (com hash SHA-256 para cadeia de custódia).',
        'NetFlow / IPFIX registra apenas metadados de fluxos (IP orig/dest, portas, protocolo, bytes, timestamps), consumindo ~1% do armazenamento do PCAP, mas sem payload.'
      ],
      metrics: [
        { id: 'pcap', label: 'PCAP', value: 'Conteúdo completo (alto disco)', tone: 'good' },
        { id: 'nf', label: 'NetFlow / IPFIX', value: 'Metadados de fluxo (sem payload)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'tap', kind: 'gateway', label: 'Network TAP / SPAN', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'pcap', kind: 'database', label: 'Storage PCAP (SHA-256)', sublabel: 'Cabeçalho + Payload', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'nf', kind: 'server', label: 'Coletor NetFlow/IPFIX', sublabel: 'Só Metadados', pos: POS.right, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'tap', to: 'pcap', style: 'solid' },
        { id: 'e2', from: 'tap', to: 'nf', style: 'dashed' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.5 },
        { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 1.0 }
      ]
    },
    {
      step: 8,
      shortLabel: 'Custódia & Logs',
      badge: 'TRADE-OFF',
      title: 'Cadeia de Custódia Digital, Hashing e Preservação de Evidências de Rede',
      summary: [
        'Toda evidência de rede (PCAP, logs de firewall/CGNAT/RADIUS) deve ser preservada em mídia somente leitura com cálculo imediato de hash criptográfico (SHA-256).',
        'A análise pericial ocorre exclusivamente sobre cópias espelhadas, mantendo a integridade e auditabilidade da cadeia de custódia.'
      ],
      metrics: [
        { id: 'hash', label: 'Integridade', value: 'SHA-256 na coleta', tone: 'good' },
        { id: 'copy', label: 'Análise', value: 'Sempre em cópia (nunca original)', tone: 'good' }
      ],
      nodes: [
        { id: 'orig', kind: 'database', label: 'Evidência Original', sublabel: 'Lacrada + SHA-256', pos: POS.left, tone: 'teal', status: 'healthy' },
        { id: 'work', kind: 'server', label: 'Cópia de Trabalho', sublabel: 'Wireshark / Zeek', pos: POS.right, tone: 'blue', status: 'healthy' }
      ],
      edges: [{ id: 'e1', from: 'orig', to: 'work', style: 'dashed' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.2 }]
    },
    {
      step: 9,
      shortLabel: 'Laboratório Forense',
      badge: 'PLAYGROUND',
      title: 'Simulador Interativo: Rastreamento CGNAT & Arquitetura SDN',
      summary: [
        'Compare uma investigação atrás de CGNAT sem log de porta lógica (colisão de assinantes) versus com registro completo (IP + Porta + UTC).',
        'Alterne para o modo SDN para visualizar o desacoplamento entre Control Plane (OpenFlow) e Data Plane.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Selecione o cenário forense de CGNAT ou a arquitetura SDN Control/Data Plane.',
    controls: [
      {
        id: 'scenario',
        kind: 'select',
        label: 'Cenário de Análise',
        options: [
          { value: 'cgnat-no-port', label: 'CGNAT sem Log de Porta (Colisão)' },
          { value: 'cgnat-full', label: 'CGNAT com IP + Porta + UTC (Forense)' },
          { value: 'sdn-plane', label: 'SDN: Control Plane vs Data Plane' }
        ],
        defaultValue: 'cgnat-full'
      }
    ],
    initialState: {
      scenario: 'cgnat-full'
    },
    computeScene: computeForensicsSandbox
  }
};
