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

function computeSubnetSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mode = String(state.mode ?? 'ipv4-cidr');
  const prefix = Number(state.prefix ?? 26);

  if (mode === 'ipv4-cidr') {
    const hostBits = 32 - prefix;
    const totalIps = Math.pow(2, hostBits);
    const validHosts = totalIps >= 4 ? totalIps - 2 : 0;
    const subnetsFrom24 = Math.pow(2, Math.max(0, prefix - 24));
    const maskOctet = 256 - totalIps;
    const broadcastAddr = `192.168.10.${totalIps - 1}`;
    const firstHost = totalIps >= 4 ? '192.168.10.1' : 'N/A';
    const lastHost = totalIps >= 4 ? `192.168.10.${totalIps - 2}` : 'N/A';

    const nodes: DiagramNodeSpec[] = [
      {
        id: 'net',
        kind: 'gateway',
        label: `192.168.10.0/${prefix}`,
        sublabel: `Máscara 255.255.255.${maskOctet}`,
        pos: POS.left,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'REDE (.0)', tone: 'ok', position: 'top' }
      },
      {
        id: 'hosts',
        kind: 'server',
        label: `${validHosts} Hosts Válidos`,
        sublabel: `${firstHost} – ${lastHost}`,
        pos: POS.mid1,
        tone: 'teal',
        status: 'healthy',
        badge: { text: `2^${hostBits} - 2`, tone: 'neutral', position: 'top' }
      },
      {
        id: 'bcast',
        kind: 'callout-card',
        label: `Broadcast: ${broadcastAddr}`,
        pos: POS.right,
        tone: 'amber',
        status: 'warning',
        cardLines: [
          { text: `Total de IPs: ${totalIps}`, highlight: true },
          { text: `Sub-redes em /24: ${subnetsFrom24}` },
          { text: 'Rede e Broadcast não atribuíveis' }
        ]
      }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'net', to: 'hosts', style: 'solid' },
      { id: 'e2', from: 'hosts', to: 'bcast', style: 'dashed' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.4 },
      { id: 'f2', edgeIds: ['e2'], kind: 'event', ratePerSec: 0.9 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'cidr', label: 'Prefixo / Máscara', value: `/${prefix} (.${maskOctet})`, tone: 'good' },
      { id: 'hosts', label: 'Hosts Utilizáveis', value: `${validHosts} hosts`, tone: validHosts > 0 ? 'good' : 'warn' },
      { id: 'subnets', label: 'Sub-redes a partir de /24', value: `${subnetsFrom24}x`, tone: 'neutral' }
    ];
    return { nodes, edges, flows, metrics };
  }

  // Modo IPv6 + NDP
  const nodes: DiagramNodeSpec[] = [
    {
      id: 'host6',
      kind: 'client',
      label: 'Host IPv6 (SLAAC)',
      sublabel: 'fe80::1a2b:3c4d/64',
      pos: POS.left,
      tone: 'violet',
      status: 'healthy',
      badge: { text: 'LINK-LOCAL', tone: 'ok', position: 'top' }
    },
    {
      id: 'ndp',
      kind: 'load-balancer',
      label: 'NDP (ICMPv6)',
      sublabel: 'RS / RA + NS / NA',
      pos: POS.mid1,
      tone: 'teal',
      status: 'healthy',
      badge: { text: 'SEM ARP/BROADCAST', tone: 'ok', position: 'top' }
    },
    {
      id: 'rtr6',
      kind: 'gateway',
      label: 'Roteador IPv6',
      sublabel: '2001:db8:cafe::/64',
      pos: POS.right,
      tone: 'blue',
      status: 'healthy',
      badge: { text: 'GLOBAL UNICAST', tone: 'ok', position: 'top' }
    }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'host6', to: 'ndp', style: 'solid', bidirectional: true },
    { id: 'e2', from: 'ndp', to: 'rtr6', style: 'solid', bidirectional: true }
  ];
  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }
  ];
  const metrics: MetricCardSpec[] = [
    { id: 'ndp', label: 'Descoberta de Vizinhos', value: 'NDP sobre ICMPv6', tone: 'good' },
    { id: 'bcast', label: 'Broadcast IPv6', value: 'Inexistente (usa Multicast)', tone: 'good' },
    { id: 'prefix', label: 'Tamanho Padrão Sub-rede', value: '/64 (Interface ID 64 bits)', tone: 'neutral' }
  ];
  return { nodes, edges, flows, metrics };
}

export const CEBRASPE_IPV4_IPV6_SUBNETTING_DIAGRAM: LessonDiagramSpec = {
  slug: 'cebraspe-ipv4-ipv6-subnetting',
  legend: ['request', 'cache-hit', 'event', 'health'],
  steps: [
    {
      step: 1,
      shortLabel: 'Classes Legadas',
      badge: 'PROBLEM',
      title: 'Endereçamento Classful (A, B, C, D, E) e Desperdício',
      summary: [
        'No modelo classful original, o primeiro octeto definia rigidamente as classes A (/8), B (/16) e C (/24), além de D (Multicast) e E (Experimental).',
        'Uma empresa com 300 hosts recebia uma Classe B inteira (65.534 hosts), desperdiçando mais de 99% dos endereços IPv4.'
      ],
      metrics: [
        { id: 'a', label: 'Classe A / B / C', value: '0-127 / 128-191 / 192-223', tone: 'neutral' },
        { id: 'd', label: 'Classe D (Multicast)', value: '224.0.0.0 – 239.255.255.255', tone: 'warn' }
      ],
      nodes: [
        { id: 'c', kind: 'client', label: '300 Hosts', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'callout-card', label: 'Classe B (/16)', pos: POS.right, tone: 'rose', status: 'overloaded', cardLines: [{ text: '65.534 hosts alocados', highlight: true }, { text: '65.234 IPs ociosos!' }] }
      ],
      edges: [{ id: 'e1', from: 'c', to: 'b', style: 'solid' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.2 }]
    },
    {
      step: 2,
      shortLabel: 'CIDR & Agregação',
      badge: 'SOLUTION',
      title: 'CIDR (RFC 4632) e Super-redes (Route Summarization)',
      summary: [
        'O CIDR eliminou fronteiras fixas de octetos usando notação de prefixo (/n) e Longest Prefix Match nas tabelas de roteamento.',
        'Permite também agregar blocos contíguos (supernetting), reduzindo drasticamente o tamanho das tabelas BGP na Internet.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'match', label: 'Critério de Roteamento', value: 'Longest Prefix Match', tone: 'good' },
        { id: 'agg', label: 'Supernetting', value: '4x /24 → 1x /22', tone: 'good' }
      ],
      nodes: [
        { id: 's1', kind: 'server', label: '10.0.0.0/24 .. .3.0/24', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'r', kind: 'gateway', label: 'Roteador BGP', sublabel: 'Sumariza para /22', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [{ id: 'e1', from: 's1', to: 'r', style: 'solid' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 3,
      shortLabel: 'VLSM & Cálculo',
      badge: 'TECHNIQUE',
      title: 'VLSM e Fórmula de Sub-redes (2^n - 2)',
      summary: [
        'VLSM (Variable Length Subnet Mask) permite dividir uma rede em sub-redes de tamanhos distintos conforme a demanda de cada setor.',
        'Para h bits de host, há 2^h endereços totais e 2^h - 2 utilizáveis (exceto /31 ponto-a-ponto RFC 3021 e /32 rota de host).'
      ],
      metrics: [
        { id: 'f', label: 'Hosts Válidos', value: '2^h - 2', tone: 'good' },
        { id: 'p2p', label: 'Enlace Ponto-a-Ponto', value: '/30 (2 hosts) ou /31', tone: 'neutral' }
      ],
      nodes: [
        { id: 'bloco', kind: 'gateway', label: '172.16.0.0/24', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'lan', kind: 'server', label: 'LAN: /25 (126 hosts)', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'wan', kind: 'server', label: 'WAN: /30 (2 hosts)', pos: POS.right, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'bloco', to: 'lan', style: 'solid' },
        { id: 'e2', from: 'bloco', to: 'wan', style: 'solid' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.3 },
        { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 1.0 }
      ]
    },
    {
      step: 4,
      shortLabel: 'IPv4 Reservados',
      badge: 'INSIGHT',
      title: 'Faixas Especiais IPv4 (RFC 1918, Loopback, APIPA e CGNAT)',
      summary: [
        'Provas CEBRASPE cobram exatamente os blocos reservados: RFC 1918 privados (10/8, 172.16/12, 192.168/16), Loopback (127.0.0.0/8) e APIPA/Link-Local (169.254.0.0/16).',
        'O bloco 100.64.0.0/10 (RFC 6598) é reservado exclusivamente para CGNAT (Carrier-Grade NAT) em operadoras.'
      ],
      metrics: [
        { id: 'priv', label: 'Privados (RFC 1918)', value: '10/8, 172.16/12, 192.168/16', tone: 'neutral' },
        { id: 'cgnat', label: 'CGNAT (RFC 6598)', value: '100.64.0.0/10', tone: 'warn' }
      ],
      nodes: [
        { id: 'apipa', kind: 'client', label: 'APIPA 169.254/16', sublabel: 'Falha de DHCP', pos: POS.left, tone: 'amber', status: 'warning' },
        { id: 'loop', kind: 'server', label: 'Loopback 127/8', sublabel: 'Localhost', pos: POS.mid1, tone: 'blue', status: 'healthy' },
        { id: 'cg', kind: 'gateway', label: 'CGNAT 100.64/10', sublabel: 'Operadora ISP', pos: POS.right, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'apipa', to: 'loop', style: 'dashed' },
        { id: 'e2', from: 'loop', to: 'cg', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e2'], kind: 'event', ratePerSec: 1.0 }]
    },
    {
      step: 5,
      shortLabel: 'IPv6 Estrutura',
      badge: 'TECHNIQUE',
      title: 'IPv6: 128 Bits, Compressão (::) e Fim do Broadcast',
      summary: [
        'Um endereço IPv6 possui 128 bits em 8 grupos hexadecimais de 16 bits. Zeros à esquerda em cada grupo podem ser omitidos, e "::" comprime uma única sequência contígua de grupos nulos.',
        'Não existe endereço de broadcast nem máscara decimal no IPv6: a comunicação grupo-a-grupo usa Multicast (ff00::/8) e Anycast.'
      ],
      metrics: [
        { id: 'bits', label: 'Tamanho', value: '128 bits (32 hex)', tone: 'good' },
        { id: 'comp', label: 'Regra "::"', value: 'Máximo 1 vez por endereço', tone: 'warn' }
      ],
      nodes: [
        { id: 'full', kind: 'callout-card', label: 'Forma Expandida', pos: POS.left, tone: 'blue', status: 'healthy', cardLines: [{ text: '2001:0db8:0000:0000:0000:0000:0000:0001' }] },
        { id: 'short', kind: 'callout-card', label: 'Forma Comprimida', pos: POS.right, tone: 'teal', status: 'healthy', cardLines: [{ text: '2001:db8::1', highlight: true }, { text: ':: só pode aparecer 1 vez' }] }
      ],
      edges: [{ id: 'e1', from: 'full', to: 'short', style: 'solid' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      shortLabel: 'Escopos IPv6',
      badge: 'INSIGHT',
      title: 'Prefixos IPv6: Global (2000::/3), Link-Local (fe80::/10) e ULA (fc00::/7)',
      summary: [
        'Global Unicast (2000::/3) equivale ao IPv4 público roteável na Internet; Link-Local (fe80::/10) é obrigatório em toda interface e nunca é roteado além do enlace.',
        'ULA (Unique Local Address, fc00::/7, na prática fd00::/8) substitui a RFC 1918 para redes privadas sem roteamento global.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'gua', label: 'Global Unicast', value: '2000::/3', tone: 'good' },
        { id: 'll', label: 'Link-Local / Loopback', value: 'fe80::/10 e ::1/128', tone: 'neutral' }
      ],
      nodes: [
        { id: 'll', kind: 'client', label: 'fe80::/10 (Link-Local)', pos: POS.left, tone: 'amber', status: 'healthy' },
        { id: 'ula', kind: 'server', label: 'fc00::/7 (ULA)', pos: POS.mid1, tone: 'violet', status: 'healthy' },
        { id: 'gua', kind: 'gateway', label: '2000::/3 (Global)', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'll', to: 'ula', style: 'dashed' },
        { id: 'e2', from: 'ula', to: 'gua', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 7,
      shortLabel: 'NDP & SLAAC',
      badge: 'TECHNIQUE',
      title: 'NDP (ICMPv6), DAD e Autoconfiguração SLAAC',
      summary: [
        'No IPv6, o protocolo NDP (Neighbor Discovery Protocol, sobre ICMPv6) substitui ARP, ICMP Router Discovery e detecção de duplicidade (DAD).',
        'Com SLAAC, o host envia Router Solicitation (RS) e recebe Router Advertisement (RA) com o prefixo /64, gerando seu próprio endereço sem DHCPv6 stateful.'
      ],
      metrics: [
        { id: 'ndp', label: 'Substitui ARP', value: 'NS / NA (ICMPv6)', tone: 'good' },
        { id: 'slaac', label: 'SLAAC', value: 'RS / RA + EUI-64 ou Privacy', tone: 'good' }
      ],
      nodes: [
        { id: 'h', kind: 'client', label: 'Host IPv6', sublabel: 'Envia RS (ff02::2)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'r', kind: 'gateway', label: 'Roteador', sublabel: 'Responde RA (Prefixo /64)', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [{ id: 'e1', from: 'h', to: 'r', style: 'solid', bidirectional: true }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 8,
      shortLabel: 'Transição v4→v6',
      badge: 'TRADE-OFF',
      title: 'Mecanismos de Transição: Dual-Stack, Tunelamento e NAT64/DNS64',
      summary: [
        'Dual-Stack (pilha dupla) executa IPv4 e IPv6 simultaneamente e é a estratégia recomendada para migração.',
        'Quando há ilhas IPv6 separadas por núcleo IPv4, usa-se tunelamento (6in4, Teredo); para clientes só-IPv6 falarem com servidores só-IPv4, usa-se tradução NAT64 + DNS64.'
      ],
      metrics: [
        { id: 'ds', label: 'Preferencial', value: 'Dual-Stack', tone: 'good' },
        { id: 'tr', label: 'Tradução', value: 'NAT64 + DNS64', tone: 'neutral' }
      ],
      nodes: [
        { id: 'v6', kind: 'client', label: 'Cliente IPv6-Only', pos: POS.left, tone: 'violet', status: 'healthy' },
        { id: 'nat64', kind: 'gateway', label: 'NAT64 / DNS64', pos: POS.mid1, tone: 'amber', status: 'healthy' },
        { id: 'v4', kind: 'server', label: 'Servidor IPv4-Only', pos: POS.right, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'v6', to: 'nat64', style: 'solid' },
        { id: 'e2', from: 'nat64', to: 'v4', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 9,
      shortLabel: 'Laboratório CIDR',
      badge: 'PLAYGROUND',
      title: 'Simulador Interativo: Máscaras CIDR IPv4 & Descoberta IPv6',
      summary: [
        'Ajuste o prefixo CIDR (/24 a /30) para observar em tempo real o endereço de rede, broadcast, faixa válida de hosts (2^h - 2) e quantidade de sub-redes.',
        'Alterne para o modo IPv6 para visualizar a substituição do ARP pelo NDP (ICMPv6) sem broadcast.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Altere o modo (IPv4 CIDR vs IPv6 NDP) e deslize o prefixo CIDR para validar os cálculos de sub-rede.',
    controls: [
      {
        id: 'mode',
        kind: 'select',
        label: 'Pilha de Protocolo',
        options: [
          { value: 'ipv4-cidr', label: 'IPv4 CIDR / VLSM' },
          { value: 'ipv6-ndp', label: 'IPv6 + NDP (SLAAC)' }
        ],
        defaultValue: 'ipv4-cidr'
      },
      {
        id: 'prefix',
        kind: 'slider',
        label: 'Prefixo CIDR IPv4',
        min: 24,
        max: 30,
        step: 1,
        unit: 'bits',
        defaultValue: 26
      }
    ],
    initialState: {
      mode: 'ipv4-cidr',
      prefix: 26
    },
    computeScene: computeSubnetSandbox
  }
};
