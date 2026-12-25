import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

function computeRoutingSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const algo = String(state.algo ?? 'ospf');
  const linkDown = Boolean(state.linkDown ?? false);

  const nodes: DiagramNodeSpec[] = [
    { id: 'r1', kind: 'gateway', label: algo === 'bgp' ? 'AS 65001 (Borda)' : 'Roteador R1', pos: { gx: -4.0, gy: 0.8 }, tone: 'blue', status: 'healthy' },
    { id: 'r2', kind: 'gateway', label: algo === 'bgp' ? 'AS 65002 (Trânsito)' : 'Roteador R2', pos: { gx: 0.0, gy: -1.4 }, tone: linkDown ? 'rose' : 'teal', status: linkDown ? 'down' : 'healthy' },
    { id: 'r3', kind: 'gateway', label: algo === 'bgp' ? 'AS 65003 (Backup)' : 'Roteador R3', pos: { gx: 0.0, gy: 2.6 }, tone: 'amber', status: 'healthy' },
    { id: 'dst', kind: 'server', label: algo === 'multicast' ? 'Grupo Multicast (PIM-SM)' : 'Destino 10.20.0.0/24', pos: { gx: 4.0, gy: 0.8 }, tone: 'green', status: 'healthy' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'r1', to: 'r2', style: linkDown ? 'severed' : 'solid', label: algo === 'ospf' ? 'Custo 10' : '1 salto' },
    { id: 'e2', from: 'r2', to: 'dst', style: linkDown ? 'severed' : 'solid' },
    { id: 'e3', from: 'r1', to: 'r3', style: 'solid', label: algo === 'ospf' ? 'Custo 50' : '2 saltos' },
    { id: 'e4', from: 'r3', to: 'dst', style: 'solid' }
  ];

  const flows: PacketFlowSpec[] = linkDown
    ? [{ id: 'f1', edgeIds: ['e3', 'e4'], kind: algo === 'rip' ? 'heavy' : 'request', ratePerSec: algo === 'rip' ? 0.8 : 2.0 }]
    : [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 2.0 }];

  const metrics: MetricCardSpec[] = [
    { id: 'algo', label: 'Protocolo', value: algo === 'rip' ? 'RIP (Bellman-Ford)' : algo === 'ospf' ? 'OSPF (Dijkstra)' : algo === 'bgp' ? 'BGP (Path-Vector)' : 'Multicast (PIM-SM)', tone: 'neutral' },
    { id: 'conv', label: 'Convergência pós-falha', value: !linkDown ? 'Estável' : algo === 'rip' ? 'Lenta (Risco Loop)' : 'Rápida (LSDB/AS_PATH)', tone: !linkDown ? 'good' : algo === 'rip' ? 'bad' : 'good' },
    { id: 'path', label: 'Caminho Ativo', value: linkDown ? 'R1 → R3 → Destino' : 'R1 → R2 → Destino', tone: linkDown ? 'warn' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

const BASE_NODES: DiagramNodeSpec[] = [
  { id: 'r1', kind: 'gateway', label: 'Roteador R1', pos: { gx: -4.0, gy: 0.8 }, tone: 'blue', status: 'healthy' },
  { id: 'r2', kind: 'gateway', label: 'Roteador R2 (SPF)', pos: { gx: 0.0, gy: -1.4 }, tone: 'teal', status: 'healthy' },
  { id: 'r3', kind: 'gateway', label: 'Roteador R3', pos: { gx: 0.0, gy: 2.6 }, tone: 'amber', status: 'healthy' },
  { id: 'dst', kind: 'server', label: 'Rede Destino', pos: { gx: 4.0, gy: 0.8 }, tone: 'green', status: 'healthy' }
];

const BASE_EDGES: DiagramEdgeSpec[] = [
  { id: 'e1', from: 'r1', to: 'r2', style: 'solid' },
  { id: 'e2', from: 'r2', to: 'dst', style: 'solid' },
  { id: 'e3', from: 'r1', to: 'r3', style: 'dashed' },
  { id: 'e4', from: 'r3', to: 'dst', style: 'dashed' }
];

export const ROUTING_ALGORITHMS_MULTICAST_DIAGRAM: LessonDiagramSpec = {
  slug: 'routing-algorithms-multicast',
  legend: ['request', 'response', 'cache-hit', 'heavy'],
  sandbox: {
    hint: 'Simule a queda do enlace principal (R2) e compare a convergência entre RIP, OSPF, BGP e Multicast.',
    controls: [
      {
        id: 'algo',
        kind: 'select',
        label: 'Protocolo',
        options: [
          { value: 'ospf', label: 'OSPF (Link-State / Dijkstra)' },
          { value: 'rip', label: 'RIP (Distance-Vector / Bellman-Ford)' },
          { value: 'bgp', label: 'BGP-4 (Path-Vector / TCP 179)' },
          { value: 'multicast', label: 'Multicast (RPF / PIM-SM)' }
        ],
        defaultValue: 'ospf'
      },
      { id: 'linkDown', kind: 'toggle', label: 'Simular Falha em R2', defaultValue: false }
    ],
    initialState: { algo: 'ospf', linkDown: false },
    computeScene: computeRoutingSandbox
  },
  steps: [
    {
      step: 1,
      shortLabel: 'Vetor Distância (RIP)',
      badge: 'PROBLEM',
      title: 'Bellman-Ford, Contagem ao Infinito e Split Horizon',
      summary: [
        'No Vetor Distância (RIP, máx. 15 saltos, UDP 520), roteadores trocam estimativas apenas com vizinhos diretos.',
        'Falhas de enlace podem gerar Contagem ao Infinito, mitigada por Split Horizon e Poison Reverse.'
      ],
      metrics: [
        { id: 'm1', label: 'RIP Máx Saltos', value: '15 (16 = infinito)', tone: 'warn' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }],
      completedObjectives: [0]
    },
    {
      step: 2,
      shortLabel: 'Estado Enlace (OSPF)',
      badge: 'SOLUTION',
      title: 'Dijkstra (SPF), LSDB, Áreas (Área 0) e DR/BDR no OSPF',
      summary: [
        'No OSPF (IP Proto 89), cada roteador inunda LSAs na área construindo uma LSDB idêntica e roda Dijkstra.',
        'Grandes redes dividem-se em áreas conectadas à Área 0 (Backbone) via ABRs.'
      ],
      metrics: [
        { id: 'm1', label: 'OSPF Métrica', value: 'Custo de Banda', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 2.0 }]
    },
    {
      step: 3,
      shortLabel: 'Path-Vector (BGP)',
      badge: 'TECHNIQUE',
      title: 'BGP-4: AS_PATH, eBGP vs iBGP e Políticas (LOCAL_PREF, MED)',
      summary: [
        'BGP (TCP 179) interliga Sistemas Autônomos guiado por políticas e evita loops verificando o próprio ASN no AS_PATH.',
        'Rotas iBGP não são reanunciadas a outros peers iBGP, exigindo full-mesh ou Route Reflectors.'
      ],
      metrics: [
        { id: 'm1', label: 'BGP Transporte', value: 'TCP 179', tone: 'neutral' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'response', ratePerSec: 1.8 }]
    },
    {
      step: 4,
      shortLabel: 'Multicast & Sandbox',
      badge: 'PLAYGROUND',
      title: 'Roteamento Multicast (RPF, IGMP, DVMRP, MOSPF, PIM-SM)',
      summary: [
        'O RPF valida se o pacote multicast chegou pela interface de menor caminho de volta à origem, evitando loops.',
        'Use o sandbox para simular falhas de enlace e comparar os protocolos.'
      ],
      metrics: [
        { id: 'm1', label: 'Anti-loop Multicast', value: 'RPF (Reverse Path)', tone: 'good' }
      ],
      nodes: BASE_NODES,
      edges: BASE_EDGES,
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.8 }],
      sandboxEnabled: true,
      completedObjectives: [0, 1]
    }
  ]
};
