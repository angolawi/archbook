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
  red: { gx: -4.2, gy: -1.4 },
  cti: { gx: -1.4, gy: -1.8 },
  ndr: { gx: -1.4, gy: 1.6 },
  soc: { gx: 1.4, gy: 0.2 },
  logs: { gx: 1.4, gy: -2.2 },
  ir: { gx: 4.0, gy: 0.2 }
};

function computeIrSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const ctiSharing = Boolean(state.ctiSharing ?? true);
  const ndrActive = Boolean(state.ndrActive ?? true);
  const purpleExercises = Boolean(state.purpleExercises ?? true);

  const mttd = ndrActive && ctiSharing ? '6 min' : ndrActive || ctiSharing ? '45 min' : '14 dias';
  const mttr = purpleExercises && ndrActive ? '25 min' : '6 horas';
  const visibility = ndrActive ? 'L3–L7 + East-West' : 'Apenas Perímetro';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'red',
      kind: 'users',
      label: 'Ameaça / Red Team',
      sublabel: 'TTPs MITRE ATT&CK',
      pos: POS.red,
      tone: 'rose',
      status: 'warning'
    },
    {
      id: 'cti',
      kind: 'gateway',
      label: 'CTI (STIX/TAXII)',
      sublabel: ctiSharing ? 'IoCs + TTPs ativos' : 'Feeds desconectados',
      pos: POS.cti,
      tone: 'amber',
      status: ctiSharing ? 'healthy' : 'down'
    },
    {
      id: 'ndr',
      kind: 'load-balancer',
      label: 'NDR (Rede East-West)',
      sublabel: visibility,
      pos: POS.ndr,
      tone: 'teal',
      status: ndrActive ? 'healthy' : 'down'
    },
    {
      id: 'logs',
      kind: 'database',
      label: 'Logs (NIST 800-92)',
      sublabel: 'NTP + WORM + Correlação',
      pos: POS.logs,
      tone: 'blue',
      status: 'healthy'
    },
    {
      id: 'soc',
      kind: 'orchestrator',
      label: 'SOC / Purple Team',
      sublabel: purpleExercises ? 'Detecções validadas' : 'Regras estáticas',
      pos: POS.soc,
      tone: 'violet',
      status: purpleExercises ? 'healthy' : 'warning'
    },
    {
      id: 'ir',
      kind: 'server',
      label: 'CSIRT (800-61 r3)',
      sublabel: 'Respond & Recover',
      pos: POS.ir,
      tone: 'green',
      status: 'healthy'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-r-n', from: 'red', to: 'ndr', style: 'solid' },
    { id: 'e-c-s', from: 'cti', to: 'soc', style: ctiSharing ? 'solid' : 'severed' },
    { id: 'e-n-s', from: 'ndr', to: 'soc', style: ndrActive ? 'solid' : 'severed' },
    { id: 'e-l-s', from: 'logs', to: 'soc', style: 'solid' },
    { id: 'e-s-i', from: 'soc', to: 'ir', style: 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-attack',
      edgeIds: ['e-r-n', 'e-n-s', 'e-s-i'],
      kind: ndrActive ? 'health' : 'fail',
      ratePerSec: 1.5
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'mttd', label: 'MTTD', value: mttd, tone: mttd === '6 min' ? 'good' : mttd === '45 min' ? 'warn' : 'bad' },
    { id: 'mttr', label: 'MTTR', value: mttr, tone: mttr === '25 min' ? 'good' : 'warn' },
    { id: 'vis', label: 'Visibilidade', value: visibility, tone: ndrActive ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const CTI_PURPLE_INCIDENT_RESPONSE_DIAGRAM: LessonDiagramSpec = {
  slug: 'cti-purple-incident-response',
  legend: ['fail', 'request', 'health'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Teams',
      title: '1. Red Team, Blue Team & Purple Team',
      summary: [
        'Red Team simula adversários reais para testar pessoas, processos e tecnologia; Blue Team defende e detecta.',
        'Purple Team une ambos para validar e ajustar regras de detecção em tempo real.'
      ],
      metrics: [
        { id: 'red', label: 'Red Team', value: 'Ofensivo', tone: 'warn' },
        { id: 'purple', label: 'Purple Team', value: 'Colaborativo', tone: 'good' }
      ],
      nodes: [
        { id: 'red', kind: 'users', label: 'Red Team', sublabel: 'Simulação de TTPs', pos: POS.red, tone: 'rose', status: 'healthy' },
        { id: 'soc', kind: 'orchestrator', label: 'Purple Team', sublabel: 'Ciclo feedback contínuo', pos: POS.soc, tone: 'violet', status: 'healthy' },
        { id: 'ir', kind: 'server', label: 'Blue Team / SOC', sublabel: 'Tuning de detecção', pos: POS.ir, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'red', to: 'soc', style: 'solid' },
        { id: 'e2', from: 'soc', to: 'ir', style: 'solid', bidirectional: true }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: 'ATT&CK & CTI',
      title: '2. CTI, IoCs, MITRE ATT&CK & NIST SP 800-150',
      summary: [
        'IoCs (hashes, IPs, domínios) têm vida útil curta; TTPs mapeados no MITRE ATT&CK revelam o comportamento do atacante.',
        'O NIST SP 800-150 (2016) orienta o compartilhamento de CTI, operacionalizado hoje com os padrões OASIS STIX/TAXII 2.1 (2021).'
      ],
      metrics: [
        { id: 'cti', label: 'Padrão CTI', value: 'STIX / TAXII', tone: 'good' },
        { id: 'pyr', label: 'Foco Pirâmide', value: 'TTPs (ATT&CK)', tone: 'good' }
      ],
      nodes: [
        { id: 'cti', kind: 'gateway', label: 'ISAC / MISP', sublabel: 'STIX 2.1 + TAXII', pos: POS.red, tone: 'amber', status: 'healthy' },
        { id: 'soc', kind: 'orchestrator', label: 'Matriz ATT&CK', sublabel: 'Táticas × Técnicas', pos: POS.soc, tone: 'violet', status: 'healthy' },
        { id: 'ir', kind: 'server', label: 'Threat Hunting', sublabel: 'Busca proativa', pos: POS.ir, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'cti', to: 'soc', style: 'solid' },
        { id: 'e2', from: 'soc', to: 'ir', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'NDR & Logs',
      title: '3. NDR & Gestão Centralizada de Logs (NIST SP 800-92)',
      summary: [
        'O NDR monitora tráfego Leste-Oeste detectando anomalias e C2 mesmo sem agente no endpoint.',
        'O NIST SP 800-92 exige sincronização NTP, integridade (WORM/assinatura) e retenção segura de logs.'
      ],
      metrics: [
        { id: 'ndr', label: 'NDR', value: 'Tráfego East-West', tone: 'good' },
        { id: 'logs', label: 'NIST 800-92', value: 'NTP + Integridade', tone: 'good' }
      ],
      nodes: [
        { id: 'ndr', kind: 'load-balancer', label: 'Sensor NDR', sublabel: 'Análise comportamental L3-L7', pos: POS.ndr, tone: 'teal', status: 'healthy' },
        { id: 'logs', kind: 'database', label: 'Log Server (800-92)', sublabel: 'UTC/NTP + Imutabilidade', pos: POS.logs, tone: 'blue', status: 'healthy' },
        { id: 'soc', kind: 'orchestrator', label: 'SIEM / SOAR', sublabel: 'Correlação em tempo real', pos: POS.soc, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ndr', to: 'soc', style: 'solid' },
        { id: 'e2', from: 'logs', to: 'soc', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.5 }]
    },
    {
      step: 4,
      badge: 'SOLUTION',
      shortLabel: '800-61 r3',
      title: '4. Resposta a Incidentes no NIST SP 800-61 r3 (CSF 2.0)',
      summary: [
        'A revisão 3 do NIST SP 800-61 integra a resposta a incidentes às 6 funções do CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover).'
      ],
      callout: {
        kind: 'insight',
        label: 'Dica de Prova',
        text: 'Diferença chave: 800-61 r2 usava 4 fases clássicas; 800-61 r3 é um Perfil Comunitário do NIST CSF 2.0.'
      },
      metrics: [
        { id: 'fw', label: 'Framework', value: 'CSF 2.0 Profile', tone: 'good' },
        { id: 'r3', label: 'Foco r3', value: 'Govern -> Recover', tone: 'neutral' }
      ],
      nodes: [
        { id: 'cti', kind: 'gateway', label: 'Detect (DE)', sublabel: 'Triagem & Declaração', pos: POS.red, tone: 'amber', status: 'healthy' },
        { id: 'soc', kind: 'orchestrator', label: 'Respond (RS)', sublabel: 'Análise + Contenção', pos: POS.soc, tone: 'violet', status: 'healthy' },
        { id: 'ir', kind: 'server', label: 'Recover (RC)', sublabel: 'Erradicação + Lições', pos: POS.ir, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'cti', to: 'soc', style: 'solid' },
        { id: 'e2', from: 'soc', to: 'ir', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 5,
      badge: 'TECHNIQUE',
      shortLabel: 'Contenção',
      title: '5. Contenção, Erradicação, Recuperação & Pós-Incidente',
      summary: [
        'Contenção estanca o dano (isolar host, revogar credenciais) preservando evidências antes de erradicar (remover persistência, corrigir causa raiz) e recuperar.'
      ],
      metrics: [
        { id: 'gold', label: 'Regra de Ouro', value: 'Preservar Evidências', tone: 'warn' },
        { id: 'post', label: 'Pós-Incidente', value: 'Prevenir Recorrência', tone: 'good' }
      ],
      nodes: [
        { id: 'red', kind: 'users', label: 'Host Comprometido', sublabel: 'Isolado via EDR/NAC', pos: POS.red, tone: 'rose', status: 'down' },
        { id: 'logs', kind: 'database', label: 'Imagem Forense', sublabel: 'Memória + Logs preservados', pos: POS.logs, tone: 'blue', status: 'healthy' },
        { id: 'ir', kind: 'server', label: 'Ambiente Limpo', sublabel: 'Reconstrução + Monitoração', pos: POS.ir, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'red', to: 'logs', style: 'solid' },
        { id: 'e2', from: 'logs', to: 'ir', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.2 }]
    },
    {
      step: 6,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '6. Sandbox: Impacto de CTI, NDR e Purple Team no MTTD/MTTR',
      summary: [
        'Ligue ou desligue o compartilhamento CTI, o sensor NDR e os exercícios Purple Team para medir o efeito no tempo de detecção e resposta.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Ative CTI, NDR e Purple Team para reduzir MTTD e MTTR no SOC.',
    controls: [
      { id: 'ctiSharing', kind: 'toggle', label: 'CTI / STIX-TAXII Ativo', defaultValue: true },
      { id: 'ndrActive', kind: 'toggle', label: 'Sensor NDR (East-West)', defaultValue: true },
      { id: 'purpleExercises', kind: 'toggle', label: 'Exercícios Purple Team', defaultValue: true }
    ],
    initialState: {
      ctiSharing: true,
      ndrActive: true,
      purpleExercises: true
    },
    computeScene: computeIrSandbox
  }
};
