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
  hostA: { gx: -4.2, gy: 1.4 },
  r1: { gx: -1.3, gy: 1.4 },
  r2: { gx: 1.5, gy: 1.4 },
  hostB: { gx: 4.2, gy: 1.4 },
  top: { gx: 0.1, gy: -2.0 }
};

function computeTransportSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const proto = String(state.proto ?? 'sctp');
  const linkLoss = Boolean(state.linkLoss ?? false);

  const isTcp = proto === 'tcp';
  const isUdp = proto === 'udp';
  const isSctp = proto === 'sctp';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'a',
      kind: 'client',
      label: 'Host Origem',
      sublabel: isSctp ? '2 IPs (Multi-homing)' : '1 IP Ativo',
      pos: POS.hostA,
      tone: 'blue',
      status: 'healthy'
    },
    {
      id: 'l1',
      kind: 'gateway',
      label: 'Enlace Primário',
      pos: { gx: 0.0, gy: 2.0 },
      tone: linkLoss ? 'rose' : 'teal',
      status: linkLoss ? 'down' : 'healthy',
      badge: linkLoss ? { text: 'FALHA DE LINK', tone: 'danger', position: 'top' } : undefined
    },
    {
      id: 'l2',
      kind: 'gateway',
      label: 'Enlace Backup',
      pos: { gx: 0.0, gy: -1.6 },
      tone: isSctp ? 'green' : 'stone',
      status: isSctp ? 'healthy' : 'idle',
      badge: isSctp && linkLoss ? { text: 'FAILOVER AUTO', tone: 'ok', position: 'top' } : undefined
    },
    {
      id: 'b',
      kind: 'server',
      label: 'Host Destino',
      sublabel: isTcp ? 'Stream de Bytes' : isUdp ? 'Datagramas' : 'Multi-Stream',
      pos: POS.hostB,
      tone: linkLoss && !isSctp ? 'rose' : 'green',
      status: linkLoss && !isSctp ? 'overloaded' : 'healthy'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'a', to: 'l1', style: linkLoss ? 'severed' : 'solid' },
    { id: 'e2', from: 'l1', to: 'b', style: linkLoss ? 'severed' : 'solid' },
    { id: 'e3', from: 'a', to: 'l2', style: isSctp ? 'dashed' : 'dashed' },
    { id: 'e4', from: 'l2', to: 'b', style: isSctp ? 'dashed' : 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    ...(!linkLoss
      ? [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: isUdp ? ('event' as const) : ('request' as const), ratePerSec: 1.6 }]
      : isSctp
        ? [{ id: 'f1', edgeIds: ['e3', 'e4'], kind: 'cache-hit' as const, ratePerSec: 1.6 }]
        : [{ id: 'f1', edgeIds: ['e1'], kind: 'fail' as const, ratePerSec: 1.5, failAtProgress: 0.85 }])
  ];

  const metrics: MetricCardSpec[] = [
    {
      id: 'hol',
      label: 'Head-of-Line Blocking',
      value: isTcp ? 'Sim (Stream único)' : 'Não (UDP / SCTP Multi-stream)',
      tone: isTcp ? 'warn' : 'good'
    },
    {
      id: 'rel',
      label: 'Confiabilidade',
      value: isUdp ? 'Best-Effort (Sem ACK)' : 'Confiável (ACK + Retransmissão)',
      tone: isUdp ? 'warn' : 'good'
    },
    {
      id: 'failover',
      label: 'Multi-Homing',
      value: isSctp ? 'Failover Transparente' : linkLoss ? 'Sessão Quebra' : '1 Caminho',
      tone: isSctp ? 'good' : linkLoss ? 'bad' : 'neutral'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const CORE_IP_TRANSPORT_ROUTING_DIAGRAM: LessonDiagramSpec = {
  slug: 'core-ip-transport-routing',
  legend: ['request', 'event', 'health', 'cache-hit'],
  steps: [
    {
      step: 1,
      shortLabel: 'DHCP & ARP',
      badge: 'TECHNIQUE',
      title: 'Subindo na Rede: DHCP (DORA) e ARP (IP → MAC)',
      summary: [
        'Ao conectar na rede, o host obtém IP, máscara, gateway e DNS via DHCP em 4 etapas (Discover, Offer, Request, Ack).',
        'Para enviar o quadro na LAN, o ARP resolve o IP do próximo salto para seu endereço MAC físico via broadcast.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'dhcp', label: 'DHCP', value: 'DORA (UDP 67/68)', tone: 'good' },
        { id: 'arp', label: 'ARP', value: 'Resolve IP → MAC (L2)', tone: 'good' }
      ],
      nodes: [
        { id: 'h', kind: 'client', label: 'Host Novo', sublabel: 'Sem IP ainda', pos: POS.hostA, tone: 'blue', status: 'healthy' },
        { id: 'dhcp', kind: 'orchestrator', label: 'Servidor DHCP', sublabel: 'Entrega IP + GW', pos: POS.top, tone: 'amber', status: 'healthy' },
        { id: 'gw', kind: 'gateway', label: 'Gateway (ARP)', sublabel: 'Responde MAC', pos: POS.hostB, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'h', to: 'dhcp', style: 'dashed', label: 'DORA' },
        { id: 'e2', from: 'h', to: 'gw', style: 'solid', label: 'Who-has IP?' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 1.3 },
        { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 1.3 }
      ]
    },
    {
      step: 2,
      shortLabel: 'IP (v4 / v6)',
      badge: 'TECHNIQUE',
      title: 'IP (IPv4 e IPv6): Endereçamento Lógico e Roteamento Best-Effort',
      summary: [
        'O protocolo IP (Camada 3) entrega pacotes entre redes distintas usando endereços lógicos hierárquicos e máscaras CIDR.',
        'IP é não-orientado a conexão e best-effort: roteadores encaminham salto a salto consultando o TTL para evitar loops.'
      ],
      metrics: [
        { id: 'v4', label: 'IPv4 vs IPv6', value: '32 bits vs 128 bits', tone: 'neutral' },
        { id: 'ttl', label: 'Proteção de Loop', value: 'TTL / Hop Limit', tone: 'good' }
      ],
      nodes: [
        { id: 'a', kind: 'client', label: '10.0.1.5', pos: POS.hostA, tone: 'blue', status: 'healthy' },
        { id: 'r1', kind: 'gateway', label: 'Roteador 1', sublabel: 'TTL - 1', pos: POS.r1, tone: 'violet', status: 'healthy' },
        { id: 'r2', kind: 'gateway', label: 'Roteador 2', sublabel: 'Tabela L3', pos: POS.r2, tone: 'violet', status: 'healthy' },
        { id: 'b', kind: 'server', label: '172.16.4.10', pos: POS.hostB, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'r1', style: 'solid' },
        { id: 'e2', from: 'r1', to: 'r2', style: 'solid' },
        { id: 'e3', from: 'r2', to: 'b', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 3,
      shortLabel: 'ICMP',
      badge: 'TECHNIQUE',
      title: 'ICMP: Diagnóstico e Sinalização de Erros da Camada IP',
      summary: [
        'O ICMP reporta falhas de rede (Destination Unreachable, Time Exceeded) e alimenta ferramentas como ping e traceroute.',
        'Não transporta dados de aplicação — funciona como o canal de telemetria e controle do próprio protocolo IP.'
      ],
      metrics: [
        { id: 'tools', label: 'Ferramentas', value: 'ping (Echo) & traceroute (TTL)', tone: 'good' },
        { id: 'pmtud', label: 'Uso Crítico', value: 'Path MTU Discovery', tone: 'good' }
      ],
      nodes: [
        { id: 'a', kind: 'client', label: 'Host (ping / traceroute)', pos: POS.hostA, tone: 'blue', status: 'healthy' },
        { id: 'r1', kind: 'gateway', label: 'Roteador', sublabel: 'ICMP Time Exceeded', pos: POS.r1, tone: 'amber', status: 'healthy' },
        { id: 'b', kind: 'server', label: 'Destino', sublabel: 'ICMP Echo Reply', pos: POS.hostB, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'r1', style: 'solid', bidirectional: true },
        { id: 'e2', from: 'r1', to: 'b', style: 'solid', bidirectional: true }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'event', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      shortLabel: 'OSPF',
      badge: 'SOLUTION',
      title: 'OSPF: Roteamento Interno (IGP) Baseado em Estado de Enlace',
      summary: [
        'Dentro de um Sistema Autônomo (AS), o OSPF troca LSAs sobre o estado dos enlaces e calcula a árvore mais curta via Dijkstra (SPF).',
        'Suporta áreas hierárquicas (Área 0 backbone) e converge em segundos após queda de enlace usando custo baseado em largura de banda.'
      ],
      metrics: [
        { id: 'scope', label: 'Escopo', value: 'Intra-AS (IGP)', tone: 'good' },
        { id: 'alg', label: 'Algoritmo', value: 'Link-State (Dijkstra)', tone: 'good' }
      ],
      nodes: [
        { id: 'r1', kind: 'gateway', label: 'Roteador Área 0', pos: POS.hostA, tone: 'teal', status: 'healthy' },
        { id: 'r2', kind: 'gateway', label: 'Roteador Core', sublabel: 'Calcula SPF', pos: POS.top, tone: 'teal', status: 'healthy', badge: { text: 'MENOR CUSTO', tone: 'ok', position: 'top' } },
        { id: 'r3', kind: 'gateway', label: 'Roteador Borda', pos: POS.hostB, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'r1', to: 'r2', style: 'solid', label: 'LSA' },
        { id: 'e2', from: 'r2', to: 'r3', style: 'solid', label: 'LSA' },
        { id: 'e3', from: 'r1', to: 'r3', style: 'dashed', label: 'Backup' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.5 }]
    },
    {
      step: 5,
      shortLabel: 'BGP',
      badge: 'SOLUTION',
      title: 'BGP: O Roteamento Path-Vector que Conecta a Internet',
      summary: [
        'O BGP (Border Gateway Protocol) interliga Sistemas Autônomos (operadoras, nuvens, CDNs) trocando prefixos sobre TCP porta 179.',
        'Em vez de apenas menor distância, o BGP escolhe rotas por políticas comerciais e caminho de AS (AS-PATH) para evitar loops.'
      ],
      metrics: [
        { id: 'scope', label: 'Escopo', value: 'Inter-AS (EGP / Internet)', tone: 'good' },
        { id: 'metric', label: 'Decisão', value: 'Políticas + AS-PATH', tone: 'good' }
      ],
      nodes: [
        { id: 'as1', kind: 'orchestrator', label: 'AS 65001 (Empresa)', pos: POS.hostA, tone: 'blue', status: 'healthy' },
        { id: 'as2', kind: 'gateway', label: 'AS 3356 (Operadora)', sublabel: 'BGP TCP/179', pos: POS.r1, tone: 'violet', status: 'healthy' },
        { id: 'as3', kind: 'server', label: 'AS 15169 (Nuvem)', pos: POS.hostB, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'as1', to: 'as2', style: 'solid', label: 'Anuncia Prefixo' },
        { id: 'e2', from: 'as2', to: 'as3', style: 'solid', label: 'AS-PATH' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      shortLabel: 'TCP',
      badge: 'TECHNIQUE',
      title: 'TCP: Conexão Confiável, 3-Way Handshake e Controle de Fluxo',
      summary: [
        'O TCP abre conexão com SYN → SYN-ACK → ACK, garante entrega ordenada sem perdas e ajusta a taxa com janela deslizante e controle de congestionamento.',
        'Por tratar tudo como um fluxo único de bytes, a perda de 1 pacote trava os pacotes seguintes até a retransmissão (Head-of-Line Blocking).'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'hs', label: 'Setup', value: '3-Way Handshake (1 RTT)', tone: 'neutral' },
        { id: 'hol', label: 'Trade-off', value: 'Head-of-Line Blocking', tone: 'warn' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Cliente TCP', pos: POS.hostA, tone: 'blue', status: 'healthy' },
        { id: 'srv', kind: 'server', label: 'Servidor TCP', sublabel: 'SYN / ACK + Janela', pos: POS.hostB, tone: 'teal', status: 'healthy', badge: { text: 'ORDENADO', tone: 'ok', position: 'top' } }
      ],
      edges: [{ id: 'e1', from: 'cli', to: 'srv', style: 'solid', bidirectional: true, label: 'Stream Único' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.6 }]
    },
    {
      step: 7,
      shortLabel: 'UDP',
      badge: 'TECHNIQUE',
      title: 'UDP: Baixa Latência Sem Estado e Sem Handshake',
      summary: [
        'O UDP envia datagramas independentes sem estabelecer conexão, sem ACKs e sem retransmissão automática.',
        'É ideal para DNS, streaming ao vivo, VoIP e jogos online — ou como base para protocolos modernos como QUIC (HTTP/3).'
      ],
      metrics: [
        { id: 'lat', label: 'Overhead', value: '8 bytes (Sem Handshake)', tone: 'good' },
        { id: 'rel', label: 'Entrega', value: 'Não Garantida (App decide)', tone: 'warn' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'App Tempo Real', pos: POS.hostA, tone: 'amber', status: 'healthy' },
        { id: 'srv', kind: 'server', label: 'Servidor VoIP / DNS', pos: POS.hostB, tone: 'teal', status: 'healthy', badge: { text: '0-RTT UDP', tone: 'ok', position: 'top' } }
      ],
      edges: [{ id: 'e1', from: 'cli', to: 'srv', style: 'dashed', label: 'Datagramas' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 2.0 }]
    },
    {
      step: 8,
      shortLabel: 'SCTP',
      badge: 'SOLUTION',
      title: 'SCTP: Multi-Streaming e Multi-Homing Nativos',
      summary: [
        'O SCTP combina a confiabilidade orientada a mensagens do transporte com múltiplos fluxos independentes na mesma associação (sem HoL blocking entre fluxos).',
        'Suporta multi-homing nativo: se uma interface de rede falha, o tráfego migra automaticamente para o IP secundário.'
      ],
      changes: [{ op: '+', text: 'Multi-streaming (sem HoL entre fluxos) + Multi-homing nativo' }],
      metrics: [
        { id: 'ms', label: 'Multi-Streaming', value: 'Elimina HoL entre fluxos', tone: 'good', changed: true },
        { id: 'mh', label: 'Multi-Homing', value: 'Failover de IPs nativo', tone: 'good', changed: true }
      ],
      nodes: [
        { id: 'a', kind: 'client', label: 'Host Multi-Home', sublabel: 'IP1 + IP2', pos: POS.hostA, tone: 'violet', status: 'healthy' },
        { id: 'b', kind: 'server', label: 'Destino SCTP', sublabel: 'Streams 0..N', pos: POS.hostB, tone: 'green', status: 'healthy', badge: { text: '4-WAY INIT', tone: 'ok', position: 'top' } }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'b', style: 'solid', label: 'Caminho Primário' },
        { id: 'e2', from: 'a', to: 'b', style: 'dashed', via: [POS.top], label: 'Caminho Backup' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 9,
      shortLabel: 'Resumo',
      badge: 'RECAP',
      title: 'Visão Integrada: Do Endereço Local ao Roteamento Global',
      summary: [
        'DHCP e ARP preparam o host na LAN; IP + ICMP + OSPF/BGP levam o pacote através das redes.',
        'Na ponta, TCP (confiável), UDP (rápido) e SCTP (multi-stream/multi-home) atendem requisitos distintos de aplicação.'
      ],
      metrics: [
        { id: 'lan', label: 'LAN / L3', value: 'ARP + DHCP + IP + ICMP', tone: 'good' },
        { id: 'rt', label: 'Roteamento', value: 'OSPF (Intra) + BGP (Inter)', tone: 'good' },
        { id: 'tr', label: 'Transporte', value: 'TCP / UDP / SCTP', tone: 'good' }
      ],
      nodes: [
        { id: 'lan', kind: 'client', label: 'ARP / DHCP', pos: POS.hostA, tone: 'blue', status: 'healthy' },
        { id: 'rt', kind: 'gateway', label: 'IP / OSPF / BGP', pos: POS.r1, tone: 'violet', status: 'healthy' },
        { id: 'tr', kind: 'server', label: 'TCP / UDP / SCTP', pos: POS.hostB, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'lan', to: 'rt', style: 'solid' },
        { id: 'e2', from: 'rt', to: 'tr', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Laboratório: Comparando TCP, UDP e SCTP sob Falha de Enlace',
      summary: [
        'Alterne entre TCP, UDP e SCTP e simule a queda do enlace primário.',
        'Observe como apenas o SCTP realiza failover transparente graças ao multi-homing.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'hol', label: 'Head-of-Line Blocking', value: 'Não (UDP / SCTP Multi-stream)', tone: 'good' },
        { id: 'rel', label: 'Confiabilidade', value: 'Confiável (ACK + Retransmissão)', tone: 'good' },
        { id: 'failover', label: 'Multi-Homing', value: 'Failover Transparente', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Escolha o protocolo de transporte e simule a perda do enlace primário.',
    controls: [
      {
        kind: 'select',
        id: 'proto',
        label: 'Protocolo de Transporte',
        defaultValue: 'sctp',
        options: [
          { value: 'tcp', label: 'TCP (Stream Confiável)' },
          { value: 'udp', label: 'UDP (Datagrama Rápido)' },
          { value: 'sctp', label: 'SCTP (Multi-Stream + Multi-Homing)' }
        ]
      },
      {
        kind: 'toggle',
        id: 'linkLoss',
        label: 'Simular Queda do Enlace Primário',
        defaultValue: false
      }
    ],
    initialState: {
      proto: 'sctp',
      linkLoss: false
    },
    computeScene: computeTransportSandbox
  }
};
