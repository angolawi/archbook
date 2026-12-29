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
  client: { gx: -4.2, gy: 0.4 },
  guard: { gx: -1.6, gy: -1.2 },
  middle: { gx: 0.6, gy: 1.2 },
  exit: { gx: 2.4, gy: -1.2 },
  dest: { gx: 4.2, gy: 0.4 }
};

function computeTorSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const destTls = Boolean(state.destTls ?? true);
  const hiddenService = Boolean(state.hiddenService ?? false);
  const correlationAttack = Boolean(state.correlationAttack ?? false);

  const exitExposure = hiddenService
    ? 'Sem Exit Node (E2E .onion)'
    : destTls
      ? 'TLS protege conteúdo no Exit'
      : 'Exit Node lê tráfego em claro!';

  const anonymity = correlationAttack ? 'Comprometida (Timing End-to-End)' : 'Preservada (3 saltos cifrados)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'client', kind: 'client', label: 'Cliente TOR', sublabel: '3 camadas de cifragem', pos: POS.client, tone: 'blue', status: correlationAttack ? 'warning' : 'healthy' },
    { id: 'guard', kind: 'gateway', label: 'Entry / Guard Node', sublabel: 'Sabe IP origem; não destino', pos: POS.guard, tone: 'amber', status: correlationAttack ? 'overloaded' : 'healthy' },
    { id: 'middle', kind: 'orchestrator', label: 'Middle Relay', sublabel: 'Descasca 2ª camada', pos: POS.middle, tone: 'violet', status: 'healthy' },
    { id: 'exit', kind: 'load-balancer', label: hiddenService ? 'Rendezvous (.onion)' : 'Exit Relay', sublabel: exitExposure, pos: POS.exit, tone: 'teal', status: !hiddenService && !destTls ? 'overloaded' : 'healthy' },
    { id: 'dest', kind: 'server', label: hiddenService ? 'Onion Service (.onion)' : 'Servidor Destino', sublabel: destTls ? 'HTTPS/TLS' : 'HTTP claro', pos: POS.dest, tone: 'green', status: correlationAttack ? 'warning' : 'healthy' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-c-g', from: 'client', to: 'guard', style: 'solid' },
    { id: 'e-g-m', from: 'guard', to: 'middle', style: 'solid' },
    { id: 'e-m-e', from: 'middle', to: 'exit', style: 'solid' },
    { id: 'e-e-d', from: 'exit', to: 'dest', style: !hiddenService && !destTls ? 'dashed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-tor', edgeIds: ['e-c-g', 'e-g-m', 'e-m-e', 'e-e-d'], kind: correlationAttack || (!hiddenService && !destTls) ? 'fail' : 'health', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'anon', label: 'Anonimato do Circuito', value: anonymity, tone: correlationAttack ? 'bad' : 'good' },
    { id: 'exit', label: 'Visibilidade na Saída', value: exitExposure, tone: hiddenService || destTls ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const TOR_ANONYMITY_NETWORK_SECURITY_DIAGRAM: LessonDiagramSpec = {
  slug: 'tor-anonymity-network-security',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Onion Routing',
      title: '1. Redes TOR: Roteamento Cebola (3 Saltos & Criptografia em Camadas)',
      summary: [
        'A rede TOR (The Onion Router) provê anonimato na camada de transporte/aplicação TCP encapsulando o tráfego em 3 camadas de criptografia negociadas via TLS/circuitos.',
        'Cada salto descasca apenas uma camada: Guard/Entry conhece o IP do cliente (não o destino); Middle Relay não conhece nem origem nem destino; Exit Relay conhece o destino final (não o cliente).'
      ],
      callout: {
        kind: 'warn',
        label: 'Atenção Exit Node',
        text: 'O Exit Relay vê o tráfego que sai para a Internet aberta! Se o site destino usar HTTP (sem TLS), o Exit Node malicioso pode interceptar ou alterar os dados.'
      },
      metrics: [
        { id: 'hops', label: 'Circuito Padrão', value: '3 Saltos (Guard/Mid/Exit)', tone: 'neutral' },
        { id: 'proto', label: 'Transporte', value: 'TCP (SOCKS5 local)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'TOR Browser (SOCKS5)', sublabel: 'Cifra K3(K2(K1(dados)))', pos: POS.client, tone: 'blue', status: 'healthy' },
        { id: 'guard', kind: 'gateway', label: 'Guard Node', sublabel: 'Conhece Cliente', pos: POS.guard, tone: 'amber', status: 'healthy' },
        { id: 'middle', kind: 'orchestrator', label: 'Middle Relay', sublabel: 'Cego às pontas', pos: POS.middle, tone: 'violet', status: 'healthy' },
        { id: 'exit', kind: 'load-balancer', label: 'Exit Node', sublabel: 'Conhece Destino', pos: POS.exit, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'guard', style: 'solid' },
        { id: 'e2', from: 'guard', to: 'middle', style: 'solid' },
        { id: 'e3', from: 'middle', to: 'exit', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: '.onion & Ataques',
      title: '2. Serviços Ocultos (.onion) & Limitações (Correlação de Tráfego)',
      summary: [
        'Serviços Onion (`.onion`) operam integralmente dentro da rede TOR via Pontos de Encontro (Rendezvous Points), sem Exit Node e com criptografia ponta a ponta.',
        'Limitação: TOR não protege contra adversário global capaz de observar simultaneamente a entrada (Guard) e a saída (Exit), executando ataque de correlação temporal (timing/volume).'
      ],
      metrics: [
        { id: 'oni', label: 'Serviço .onion', value: '6 saltos (Sem Exit Node)', tone: 'good' },
        { id: 'atk', label: 'Ataque Principal', value: 'Correlação Entrada/Saída', tone: 'warn' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Cliente TOR', sublabel: 'Circuito até Rendezvous', pos: POS.client, tone: 'blue', status: 'healthy' },
        { id: 'middle', kind: 'orchestrator', label: 'Rendezvous Point', sublabel: 'Encontro anônimo E2E', pos: POS.middle, tone: 'violet', status: 'healthy' },
        { id: 'dest', kind: 'server', label: 'Serviço .onion', sublabel: 'Identidade por Chave Ed25519', pos: POS.dest, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'middle', style: 'solid' },
        { id: 'e2', from: 'middle', to: 'dest', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'Sniffers & QoS',
      title: '3. Monitoramento: Sniffers, Traffic Shaping & Protocolos Seguros',
      summary: [
        'Sniffers (Wireshark/tcpdump) capturam quadros em modo promíscuo (ou via SPAN/TAP em redes comutadas por switch) para diagnóstico e perícia.',
        'Traffic Shaping controla largura de banda e rajadas (Token/Leaky Bucket) atrasando pacotes excedentes para evitar congestionamento (diferente de Policing, que descarta imediatamente).'
      ],
      metrics: [
        { id: 'snf', label: 'Sniffer em Switch', value: 'Exige SPAN/TAP', tone: 'neutral' },
        { id: 'shp', label: 'Shaping vs Policing', value: 'Buffer/Atrasa vs Descarta', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Tráfego de Rede', sublabel: 'Captura SPAN / TAP', pos: POS.client, tone: 'blue', status: 'healthy' },
        { id: 'guard', kind: 'orchestrator', label: 'Sniffer (PCAP)', sublabel: 'Wireshark / tcpdump', pos: POS.middle, tone: 'amber', status: 'healthy' },
        { id: 'dest', kind: 'load-balancer', label: 'Traffic Shaping', sublabel: 'Token Bucket (QoS)', pos: POS.dest, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'guard', style: 'dashed' },
        { id: 'e2', from: 'client', to: 'dest', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Circuito TOR, TLS no Exit & Correlação Temporal',
      summary: [
        'Teste o efeito de acessar um site HTTP vs HTTPS pelo Exit Node, usar um serviço `.onion` ou sofrer correlação temporal entre Guard e Exit.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Compare acesso via Exit Node (HTTP vs HTTPS), serviço oculto .onion e ataque de correlação de tráfego.',
    controls: [
      { id: 'destTls', kind: 'toggle', label: 'Destino com HTTPS / TLS', defaultValue: true },
      { id: 'hiddenService', kind: 'toggle', label: 'Acessar Serviço Oculto (.onion)', defaultValue: false },
      { id: 'correlationAttack', kind: 'toggle', label: 'Simular Observador Guard + Exit (Correlação)', defaultValue: false }
    ],
    initialState: {
      destTls: true,
      hiddenService: false,
      correlationAttack: false
    },
    computeScene: computeTorSandbox
  }
};
