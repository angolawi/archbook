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

function computeL2Sandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const topology = String(state.topology ?? 'switch-vlan-stp');
  const stpEnabled = Boolean(state.stpEnabled ?? true);

  if (topology === 'hub') {
    const nodes: DiagramNodeSpec[] = [
      { id: 'pc1', kind: 'client', label: 'Host A', pos: { gx: -4.0, gy: -0.6 }, tone: 'blue', status: 'healthy' },
      { id: 'pc2', kind: 'client', label: 'Host B', pos: { gx: -4.0, gy: 2.4 }, tone: 'blue', status: 'healthy' },
      { id: 'hub', kind: 'load-balancer', label: 'Hub (Camada 1)', sublabel: 'Repete bits p/ todas portas', pos: { gx: 0.2, gy: 0.9 }, tone: 'rose', status: 'overloaded', badge: { text: '1 DOMÍNIO COLISÃO', tone: 'danger', position: 'top' } },
      { id: 'pc3', kind: 'server', label: 'Host C', pos: { gx: 4.0, gy: 0.9 }, tone: 'amber', status: 'warning' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'pc1', to: 'hub', style: 'solid', bidirectional: true },
      { id: 'e2', from: 'pc2', to: 'hub', style: 'solid', bidirectional: true },
      { id: 'e3', from: 'hub', to: 'pc3', style: 'solid', bidirectional: true }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1', 'e3'], kind: 'fail', ratePerSec: 1.6, failAtProgress: 0.5 },
      { id: 'f2', edgeIds: ['e2'], kind: 'fail', ratePerSec: 1.6, failAtProgress: 0.5 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'col', label: 'Domínios de Colisão', value: '1 (compartilhado)', tone: 'bad' },
      { id: 'bcast', label: 'Domínios de Broadcast', value: '1', tone: 'warn' },
      { id: 'duplex', label: 'Duplex / Acesso', value: 'Half-Duplex (CSMA/CD)', tone: 'bad' }
    ];
    return { nodes, edges, flows, metrics };
  }

  if (topology === 'switch-flat') {
    const nodes: DiagramNodeSpec[] = [
      { id: 'pc1', kind: 'client', label: 'Host A (MAC :AA)', pos: { gx: -4.0, gy: -0.6 }, tone: 'blue', status: 'healthy' },
      { id: 'pc2', kind: 'client', label: 'Host B (MAC :BB)', pos: { gx: -4.0, gy: 2.4 }, tone: 'blue', status: 'healthy' },
      { id: 'sw', kind: 'load-balancer', label: 'Switch L2 (Tabela CAM)', sublabel: '1 domínio colisão / porta', pos: { gx: 0.2, gy: 0.9 }, tone: 'teal', status: 'healthy', badge: { text: 'FULL-DUPLEX', tone: 'ok', position: 'top' } },
      { id: 'pc3', kind: 'server', label: 'Host C (MAC :CC)', pos: { gx: 4.0, gy: 0.9 }, tone: 'teal', status: 'healthy' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'pc1', to: 'sw', style: 'solid' },
      { id: 'e2', from: 'pc2', to: 'sw', style: 'dashed' },
      { id: 'e3', from: 'sw', to: 'pc3', style: 'solid' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1', 'e3'], kind: 'cache-hit', ratePerSec: 1.5 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'col', label: 'Domínios de Colisão', value: '3 (1 por porta)', tone: 'good' },
      { id: 'bcast', label: 'Domínios de Broadcast', value: '1 (VLAN padrão)', tone: 'warn' },
      { id: 'duplex', label: 'Duplex', value: 'Full-Duplex (sem colisão)', tone: 'good' }
    ];
    return { nodes, edges, flows, metrics };
  }

  // Switch com VLAN 802.1Q + STP
  const nodes: DiagramNodeSpec[] = [
    { id: 'sw1', kind: 'load-balancer', label: 'Switch Root (802.1Q)', sublabel: 'VLAN 10 & VLAN 20', pos: { gx: -3.6, gy: 0.8 }, tone: 'teal', status: 'healthy', badge: { text: 'ROOT BRIDGE', tone: 'ok', position: 'top' } },
    { id: 'sw2', kind: 'load-balancer', label: 'Switch Borda', sublabel: 'Trunk 802.1Q (Tag 4B)', pos: { gx: 0.4, gy: -1.6 }, tone: 'blue', status: 'healthy' },
    { id: 'sw3', kind: 'load-balancer', label: 'Switch Redundante', sublabel: stpEnabled ? 'Porta Bloqueada (STP)' : 'TEMPESTADE DE BROADCAST!', pos: { gx: 0.4, gy: 2.6 }, tone: stpEnabled ? 'amber' : 'rose', status: stpEnabled ? 'warning' : 'overloaded', badge: { text: stpEnabled ? 'BLOCKING (STP)' : 'LOOP L2!', tone: stpEnabled ? 'warn' : 'danger', position: 'bottom' } },
    { id: 'rtr', kind: 'gateway', label: 'Roteador (L3)', sublabel: 'Separa Broadcasts', pos: { gx: 4.0, gy: 0.8 }, tone: 'violet', status: 'healthy' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'sw1', to: 'sw2', style: 'solid', label: 'Trunk' },
    { id: 'e2', from: 'sw1', to: 'sw3', style: 'solid' },
    { id: 'e3', from: 'sw2', to: 'sw3', style: stpEnabled ? 'severed' : 'solid', label: stpEnabled ? 'STP Bloq.' : 'LOOP!' },
    { id: 'e4', from: 'sw2', to: 'rtr', style: 'solid' }
  ];
  const flows: PacketFlowSpec[] = stpEnabled
    ? [
        { id: 'f1', edgeIds: ['e1', 'e4'], kind: 'cache-hit', ratePerSec: 1.5 },
        { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 0.8 }
      ]
    : [
        { id: 'f1', edgeIds: ['e1', 'e3'], kind: 'fail', ratePerSec: 2.5, failAtProgress: 0.9 },
        { id: 'f2', edgeIds: ['e2'], kind: 'fail', ratePerSec: 2.5, failAtProgress: 0.9 }
      ];
  const metrics: MetricCardSpec[] = [
    { id: 'bcast', label: 'Domínios de Broadcast', value: '2 VLANs + Roteador L3', tone: 'good' },
    { id: 'loop', label: 'Prevenção de Loop L2', value: stpEnabled ? 'STP/RSTP Ativo (BPDU)' : 'TEMPESTADE L2 (Sem TTL!)', tone: stpEnabled ? 'good' : 'bad' },
    { id: 'tag', label: 'Tag 802.1Q', value: '4 bytes (TPID 0x8100)', tone: 'neutral' }
  ];
  return { nodes, edges, flows, metrics };
}

export const CEBRASPE_L1_L2_SWITCHING_VLANS_DIAGRAM: LessonDiagramSpec = {
  slug: 'cebraspe-l1-l2-switching-vlans',
  legend: ['request', 'cache-hit', 'health', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Meios Físicos',
      badge: 'TECHNIQUE',
      title: 'Camada Física (L1): UTP, Fibra Óptica e Codificação de Sinais',
      summary: [
        'Cabos UTP (Cat5e/Cat6/Cat6A) usam pares trançados para mitigar diafonia (crosstalk), limitados a 100 metros no padrão Ethernet.',
        'Fibra Monomodo (SMF, núcleo ~9 µm, laser) atinge dezenas de km; Multimodo (MMF, núcleo 50/62,5 µm, LED/VCSEL) cobre curtas distâncias em data centers.'
      ],
      metrics: [
        { id: 'utp', label: 'UTP Cat6A', value: '10 Gbps até 100 m', tone: 'good' },
        { id: 'fibra', label: 'SMF vs MMF', value: 'Longa dist. vs Curta dist.', tone: 'neutral' }
      ],
      nodes: [
        { id: 'utp', kind: 'client', label: 'UTP Cat6A (100m)', sublabel: 'Sinal Elétrico / RJ-45', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'mmf', kind: 'server', label: 'Fibra Multimodo', sublabel: 'Núcleo 50µm (LED)', pos: POS.mid1, tone: 'amber', status: 'healthy' },
        { id: 'smf', kind: 'gateway', label: 'Fibra Monomodo', sublabel: 'Núcleo 9µm (Laser)', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'utp', to: 'mmf', style: 'dashed' },
        { id: 'e2', from: 'mmf', to: 'smf', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 2,
      shortLabel: 'Ethernet 802.3',
      badge: 'TECHNIQUE',
      title: 'Quadro Ethernet 802.3, Endereço MAC e FCS (CRC-32)',
      summary: [
        'O endereço MAC tem 48 bits (6 bytes): os 3 primeiros bytes formam o OUI (fabricante) e os 3 últimos identificam a placa (NIC).',
        'O quadro Ethernet traz Preâmbulo (7B) + SFD (1B), MAC Destino, MAC Origem, EtherType (0x0800 IPv4, 0x86DD IPv6), Payload (46–1500B) e FCS (CRC-32 de 4B).'
      ],
      metrics: [
        { id: 'mac', label: 'Endereço MAC', value: '48 bits (OUI 24 + NIC 24)', tone: 'neutral' },
        { id: 'fcs', label: 'Detecção de Erro L2', value: 'FCS (CRC-32, descarta quadro)', tone: 'good' }
      ],
      nodes: [
        { id: 'hdr', kind: 'callout-card', label: 'Quadro Ethernet 802.3', pos: POS.mid1, tone: 'blue', status: 'healthy', cardLines: [{ text: 'MAC Dest (6B) | MAC Orig (6B) | Type (2B)', highlight: true }, { text: 'Payload (46–1500B) | FCS CRC-32 (4B)' }] }
      ],
      edges: [],
      flows: []
    },
    {
      step: 3,
      shortLabel: 'CSMA/CD vs CA',
      badge: 'INSIGHT',
      title: 'Controle de Acesso ao Meio: CSMA/CD (802.3) vs CSMA/CA (802.11)',
      summary: [
        'CSMA/CD (Collision Detection) era usado em Ethernet Half-Duplex (Hubs): detecta colisão eletricamente e executa Binary Exponential Backoff. Em switches Full-Duplex modernos não há colisões.',
        'Wi-Fi (802.11) usa CSMA/CA (Collision Avoidance) com RTS/CTS e ACK explícito, pois rádios não conseguem transmitir e detectar colisões na mesma frequência simultaneamente.'
      ],
      metrics: [
        { id: 'cd', label: '802.3 Half-Duplex', value: 'CSMA/CD (Detecta)', tone: 'warn' },
        { id: 'ca', label: '802.11 Wi-Fi', value: 'CSMA/CA (Evita + ACK)', tone: 'good' }
      ],
      nodes: [
        { id: 'eth', kind: 'server', label: 'Ethernet Half-Duplex', sublabel: 'CSMA/CD (Backoff)', pos: POS.left, tone: 'amber', status: 'warning' },
        { id: 'wifi', kind: 'client', label: 'Wi-Fi 802.11', sublabel: 'CSMA/CA + RTS/CTS', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [{ id: 'e1', from: 'eth', to: 'wifi', style: 'dashed' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 1.0 }]
    },
    {
      step: 4,
      shortLabel: 'Colisão vs Broadcast',
      badge: 'PROBLEM',
      title: 'Domínio de Colisão vs Domínio de Broadcast (Hub, Switch e Roteador)',
      summary: [
        'Repetidor/Hub (L1): 1 domínio de colisão e 1 domínio de broadcast. Switch L2: isola domínios de colisão (1 por porta), mas propaga broadcast para todas as portas da mesma VLAN.',
        'Roteador (L3): isola tanto domínios de colisão quanto domínios de broadcast (não encaminha broadcast L2 entre interfaces).'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'sw', label: 'Switch L2', value: 'Separa Colisão (não Broadcast)', tone: 'good' },
        { id: 'rt', label: 'Roteador L3', value: 'Separa Colisão E Broadcast', tone: 'good' }
      ],
      nodes: [
        { id: 'hub', kind: 'load-balancer', label: 'Hub (L1)', sublabel: '1 Colisão / 1 Broadcast', pos: POS.left, tone: 'rose', status: 'overloaded' },
        { id: 'sw', kind: 'load-balancer', label: 'Switch (L2)', sublabel: 'N Colisões / 1 Broadcast', pos: POS.mid1, tone: 'amber', status: 'healthy' },
        { id: 'rtr', kind: 'gateway', label: 'Roteador (L3)', sublabel: 'N Colisões / N Broadcasts', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'hub', to: 'sw', style: 'solid' },
        { id: 'e2', from: 'sw', to: 'rtr', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 5,
      shortLabel: 'Tabela CAM',
      badge: 'SOLUTION',
      title: 'Operação do Switch L2: Aprendizado MAC (CAM), Flooding e Forwarding',
      summary: [
        'O switch aprende o MAC de origem associando-o à porta de entrada na tabela CAM (Content Addressable Memory) com aging timer.',
        'Se o MAC de destino for desconhecido (Unknown Unicast) ou Broadcast (FF:FF:FF:FF:FF:FF), o switch faz Flooding para todas as portas da VLAN, exceto a de origem.'
      ],
      metrics: [
        { id: 'learn', label: 'Aprendizado', value: 'Baseado no MAC de Origem', tone: 'good' },
        { id: 'fwd', label: 'Encaminhamento', value: 'MAC Destino conhecido = Unicast', tone: 'good' }
      ],
      nodes: [
        { id: 'a', kind: 'client', label: 'Host A (:AA)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'sw', kind: 'load-balancer', label: 'Switch CAM', sublabel: 'Porta 1 → :AA | Porta 2 → :BB', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'b', kind: 'server', label: 'Host B (:BB)', pos: POS.right, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'sw', style: 'solid' },
        { id: 'e2', from: 'sw', to: 'b', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 6,
      shortLabel: 'VLAN 802.1Q',
      badge: 'TECHNIQUE',
      title: 'VLANs e Tagueamento IEEE 802.1Q (Access vs Trunk)',
      summary: [
        'VLANs segmentam logicamente um switch físico em múltiplos domínios de broadcast isolados; comunicação entre VLANs exige roteamento L3 (Router-on-a-Stick ou Switch L3 SVI).',
        'Portas Trunk transportam múltiplas VLANs inserindo uma tag de 4 bytes (TPID 0x8100 + VID de 12 bits = até 4094 VLANs), exceto a VLAN Nativa (não tagueada).'
      ],
      metrics: [
        { id: 'tag', label: 'Tag 802.1Q', value: '4 bytes (TPID 0x8100)', tone: 'good' },
        { id: 'vid', label: 'VID (12 bits)', value: '1–4094 VLANs úteis', tone: 'neutral' }
      ],
      nodes: [
        { id: 'v10', kind: 'client', label: 'Porta Access (VLAN 10)', pos: POS.left, tone: 'blue', status: 'healthy' },
        { id: 'sw1', kind: 'load-balancer', label: 'Switch 1', sublabel: 'Insere Tag 802.1Q', pos: POS.mid1, tone: 'teal', status: 'healthy' },
        { id: 'sw2', kind: 'load-balancer', label: 'Switch 2', sublabel: 'Enlace Trunk', pos: POS.right, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'v10', to: 'sw1', style: 'solid', label: 'Sem Tag' },
        { id: 'e2', from: 'sw1', to: 'sw2', style: 'solid', label: 'Trunk 802.1Q' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 7,
      shortLabel: 'STP & RSTP',
      badge: 'SOLUTION',
      title: 'Spanning Tree Protocol (802.1D / 802.1w RSTP) Contra Loops L2',
      summary: [
        'Quadros Ethernet não possuem campo TTL: qualquer loop físico em switches gera tempestade de broadcast que derruba a rede em segundos.',
        'O STP elege um Root Bridge (menor Bridge ID = Prioridade + MAC) via quadros BPDU e coloca portas redundantes em estado Blocking/Discarding. RSTP (802.1w) reduz a convergência de ~30-50s para ~1s.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'root', label: 'Eleição Root Bridge', value: 'Menor Bridge ID (Prio + MAC)', tone: 'good' },
        { id: 'conv', label: 'STP vs RSTP', value: '30-50s vs <1-2s', tone: 'good' }
      ],
      nodes: [
        { id: 'rb', kind: 'load-balancer', label: 'Root Bridge', pos: POS.left, tone: 'teal', status: 'healthy' },
        { id: 'sw2', kind: 'load-balancer', label: 'Switch B', pos: POS.mid1, tone: 'blue', status: 'healthy' },
        { id: 'sw3', kind: 'load-balancer', label: 'Switch C', sublabel: 'Porta Alt. Blocking', pos: POS.right, tone: 'amber', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'rb', to: 'sw2', style: 'solid' },
        { id: 'e2', from: 'rb', to: 'sw3', style: 'solid' },
        { id: 'e3', from: 'sw2', to: 'sw3', style: 'severed', label: 'Bloqueada (STP)' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.2 }]
    },
    {
      step: 8,
      shortLabel: 'LACP 802.3ad',
      badge: 'TECHNIQUE',
      title: 'Agregação de Enlaces (Link Aggregation / LACP IEEE 802.3ad / 802.1AX)',
      summary: [
        'Em vez de bloquear enlaces paralelos com STP, o LACP agrupa múltiplas portas físicas em um único canal lógico (Port-Channel/EtherChannel).',
        'Garante maior banda agregada e failover imediato se um cabo romper, sem acionar reconvergência do STP.'
      ],
      metrics: [
        { id: 'lacp', label: 'Padrão', value: '802.3ad / 802.1AX', tone: 'good' },
        { id: 'stp', label: 'Visão do STP', value: '1 único enlace lógico', tone: 'good' }
      ],
      nodes: [
        { id: 's1', kind: 'load-balancer', label: 'Switch Core', pos: POS.left, tone: 'teal', status: 'healthy' },
        { id: 's2', kind: 'load-balancer', label: 'Switch Acesso', sublabel: '2x 10G = 20G LACP', pos: POS.right, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 's1', to: 's2', style: 'solid', label: 'Port-Channel (LACP)' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.8 }]
    },
    {
      step: 9,
      shortLabel: 'Laboratório L2',
      badge: 'PLAYGROUND',
      title: 'Simulador Interativo: Hub vs Switch L2 vs VLAN 802.1Q + STP',
      summary: [
        'Compare como Hub, Switch plano e Switch com VLAN + STP tratam domínios de colisão e domínios de broadcast.',
        'Desative o STP no cenário redundante para visualizar uma tempestade de broadcast L2 em tempo real.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Alterne a topologia L1/L2 e teste desativar o STP para ver o impacto de loops sem TTL.',
    controls: [
      {
        id: 'topology',
        kind: 'select',
        label: 'Topologia L1 / L2',
        options: [
          { value: 'hub', label: 'Hub (Camada 1 — Half-Duplex)' },
          { value: 'switch-flat', label: 'Switch L2 Plano (Tabela CAM)' },
          { value: 'switch-vlan-stp', label: 'Switch + VLAN 802.1Q + STP' }
        ],
        defaultValue: 'switch-vlan-stp'
      },
      {
        id: 'stpEnabled',
        kind: 'toggle',
        label: 'STP/RSTP Ativo (Anti-Loop)',
        defaultValue: true
      }
    ],
    initialState: {
      topology: 'switch-vlan-stp',
      stpEnabled: true
    },
    computeScene: computeL2Sandbox
  }
};
