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
  titular: { gx: -4.2, gy: 0.4 },
  controlador: { gx: -1.4, gy: 0.4 },
  dpo: { gx: 0.8, gy: -1.8 },
  operador: { gx: 0.8, gy: 1.8 },
  anpd: { gx: 3.8, gy: 0.4 }
};

function computeLgpdSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const legalBasis = Boolean(state.legalBasis ?? true);
  const incidentComms = String(state.incidentComms ?? '3-days');
  const childProtection = Boolean(state.childProtection ?? true);

  const sanctionRisk = legalBasis && incidentComms === '3-days' && childProtection ? 'Baixo (Conforme)' : 'Alto (Sanção Art. 52)';
  const res15Status = incidentComms === '3-days' ? 'Prazo OK (3 dias úteis)' : 'Intempestivo!';

  const nodes: DiagramNodeSpec[] = [
    { id: 'titular', kind: 'users', label: 'Titular / Criança', sublabel: childProtection ? 'Padrão mais protetivo (15.211)' : 'Perfilamento irrestrito!', pos: POS.titular, tone: 'blue', status: childProtection ? 'healthy' : 'warning' },
    { id: 'controlador', kind: 'gateway', label: 'Controlador / Plataforma', sublabel: legalBasis ? 'Base Legal Art. 7º/11' : 'Sem base legal!', pos: POS.controlador, tone: 'violet', status: legalBasis ? 'healthy' : 'overloaded' },
    { id: 'dpo', kind: 'orchestrator', label: 'Encarregado (Res. 18)', sublabel: 'Canal Titular + ANPD', pos: POS.dpo, tone: 'teal', status: 'healthy' },
    { id: 'operador', kind: 'server', label: 'Operador', sublabel: 'Trata sob instruções', pos: POS.operador, tone: 'amber', status: 'healthy' },
    { id: 'anpd', kind: 'database', label: 'ANPD (Res. 15 & 36)', sublabel: res15Status, pos: POS.anpd, tone: 'green', status: incidentComms === '3-days' ? 'healthy' : 'down' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-t-c', from: 'titular', to: 'controlador', style: 'solid' },
    { id: 'e-c-d', from: 'controlador', to: 'dpo', style: 'solid' },
    { id: 'e-c-o', from: 'controlador', to: 'operador', style: 'solid' },
    { id: 'e-d-a', from: 'dpo', to: 'anpd', style: incidentComms === '3-days' ? 'solid' : 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-lgpd',
      edgeIds: ['e-t-c', 'e-c-d', 'e-d-a'],
      kind: sanctionRisk.startsWith('Baixo') ? 'health' : 'fail',
      ratePerSec: 1.4
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'risk', label: 'Conformidade LGPD', value: sanctionRisk, tone: sanctionRisk.startsWith('Baixo') ? 'good' : 'bad' },
    { id: 'res15', label: 'Comunicação Incidente', value: res15Status, tone: incidentComms === '3-days' ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const LGPD_ANPD_MARCO_CIVIL_ECA_DIAGRAM: LessonDiagramSpec = {
  slug: 'lgpd-anpd-marco-civil-eca',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'LGPD Papéis',
      title: '1. LGPD (Lei nº 13.709/2018): Conceitos, Princípios & Agentes',
      summary: [
        'Dado pessoal (identificado/identificável), sensível (origem racial, saúde, biometria, opinião política, etc.) e anonimizado (NÃO é dado pessoal se irreversível; pseudonimizado É dado pessoal).',
        'Agentes de tratamento: Controlador (decide) e Operador (executa em nome do controlador). Encarregado/DPO (Res. CD/ANPD nº 18/2024) atua como canal de comunicação.'
      ],
      metrics: [
        { id: 'anon', label: 'Anonimizado vs Pseudo', value: 'Fora vs Dentro da LGPD', tone: 'warn' },
        { id: 'dpo', label: 'Encarregado', value: 'Res. CD/ANPD nº 18/2024', tone: 'good' }
      ],
      nodes: [
        { id: 'titular', kind: 'users', label: 'Titular (Art. 18)', sublabel: 'Acesso, correção, eliminação', pos: POS.titular, tone: 'blue', status: 'healthy' },
        { id: 'controlador', kind: 'gateway', label: 'Controlador', sublabel: 'Define finalidade e meios', pos: POS.controlador, tone: 'violet', status: 'healthy' },
        { id: 'dpo', kind: 'orchestrator', label: 'Encarregado (DPO)', sublabel: 'Ato formal + autonomia', pos: POS.dpo, tone: 'teal', status: 'healthy' },
        { id: 'operador', kind: 'server', label: 'Operador', sublabel: 'Trata conforme instruções', pos: POS.operador, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'titular', to: 'controlador', style: 'solid' },
        { id: 'e2', from: 'controlador', to: 'dpo', style: 'solid' },
        { id: 'e3', from: 'controlador', to: 'operador', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: 'Res. 15/2024',
      title: '2. Comunicação de Incidentes (Res. CD/ANPD nº 15/2024)',
      summary: [
        'Controlador deve comunicar à ANPD e ao titular incidentes de segurança que possam acarretar risco ou dano relevante aos titulares.',
        'Prazo geral: 3 dias úteis contados do conhecimento do incidente (com possibilidade de complementação posterior em até 20 dias úteis).'
      ],
      callout: {
        kind: 'warn',
        label: 'Prazo de Prova!',
        text: 'Resolução CD/ANPD nº 15/2024 fixou o prazo em 3 DIAS ÚTEIS (6 dias úteis para agentes de pequeno porte conforme Res. 2/2022).'
      },
      metrics: [
        { id: 'prazo', label: 'Prazo Regra Geral', value: '3 dias úteis', tone: 'good' },
        { id: 'comp', label: 'Complementação', value: 'Até 20 dias úteis', tone: 'neutral' }
      ],
      nodes: [
        { id: 'controlador', kind: 'gateway', label: 'Conhecimento do Incidente', sublabel: 'Risco ou dano relevante', pos: POS.titular, tone: 'rose', status: 'warning' },
        { id: 'dpo', kind: 'orchestrator', label: 'Comunicação (3d úteis)', sublabel: 'ANPD + Titulares afetados', pos: POS.controlador, tone: 'teal', status: 'healthy' },
        { id: 'anpd', kind: 'database', label: 'ANPD (Fiscalização)', sublabel: 'Registro + Medidas corretivas', pos: POS.anpd, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'controlador', to: 'dpo', style: 'solid' },
        { id: 'e2', from: 'dpo', to: 'anpd', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'Marco Civil',
      title: '3. Marco Civil da Internet (Lei 12.965/2014) & Decretos 12.975/12.976 (2026)',
      summary: [
        'Guarda de registros: Provedor de Conexão guarda logs de conexão por 1 ANO; Provedor de Aplicação guarda logs de acesso a aplicações por 6 MESES (sigilo, entrega mediante ordem judicial).',
        'Decretos nº 12.975/2026 e 12.976/2026 e interpretação do STF detalham deveres de plataformas, proteção de mulheres no ambiente digital e competências regulatórias da ANPD.'
      ],
      metrics: [
        { id: 'conn', label: 'Logs Conexão', value: '1 ano', tone: 'neutral' },
        { id: 'app', label: 'Logs Aplicação', value: '6 meses', tone: 'neutral' }
      ],
      nodes: [
        { id: 'titular', kind: 'client', label: 'Provedor de Conexão', sublabel: 'Logs IP/Porta/UTC: 1 ano', pos: POS.titular, tone: 'blue', status: 'healthy' },
        { id: 'controlador', kind: 'server', label: 'Provedor de Aplicação', sublabel: 'Logs Acesso: 6 meses + Transparência', pos: POS.controlador, tone: 'violet', status: 'healthy' },
        { id: 'anpd', kind: 'database', label: 'ANPD (Res. 36/2026)', sublabel: 'Regulação Plataformas', pos: POS.anpd, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'titular', to: 'controlador', style: 'solid' },
        { id: 'e2', from: 'controlador', to: 'anpd', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'SOLUTION',
      shortLabel: 'ECA Digital',
      title: '4. Proteção de Crianças e Adolescentes (Lei nº 15.211/2025 & Dec. 12.880/2026)',
      summary: [
        'Doutrina da proteção integral e melhor interesse da criança/adolescente em produtos direcionados ou de acesso provável por eles.',
        'Exige configurações padrão mais protetivas (privacy/safety by default), aferição de idade, supervisão parental, mitigação de uso compulsivo, restrições a caixas de recompensa (loot boxes) e perfilamento publicitário.'
      ],
      metrics: [
        { id: 'def', label: 'Padrão (Default)', value: 'Mais Protetivo', tone: 'good' },
        { id: 'age', label: 'Aferição Idade', value: 'Obrigatória + Supervisão', tone: 'good' }
      ],
      nodes: [
        { id: 'titular', kind: 'users', label: 'Criança / Adolescente', sublabel: 'Melhor Interesse', pos: POS.titular, tone: 'blue', status: 'healthy' },
        { id: 'controlador', kind: 'gateway', label: 'Plataforma / Jogo / App', sublabel: 'Aferição Idade + Sem perfilamento', pos: POS.controlador, tone: 'teal', status: 'healthy' },
        { id: 'anpd', kind: 'database', label: 'Supervisão & ANPD', sublabel: 'Remoção rápida + Sanções', pos: POS.anpd, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'titular', to: 'controlador', style: 'solid' },
        { id: 'e2', from: 'controlador', to: 'anpd', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 5,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '5. Sandbox: Conformidade LGPD, Res. 15/2024 & Lei 15.211/2025',
      summary: [
        'Simule a presença de base legal válida, prazo de comunicação de incidentes à ANPD e configurações protetivas para crianças e adolescentes.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Mantenha base legal válida, comunicação em até 3 dias úteis e proteção infantojuvenil ativa.',
    controls: [
      { id: 'legalBasis', kind: 'toggle', label: 'Base Legal Válida (Arts. 7º / 11 LGPD)', defaultValue: true },
      {
        id: 'incidentComms',
        kind: 'select',
        label: 'Comunicação de Incidente (Res. 15/2024)',
        options: [
          { value: '3-days', label: 'Até 3 dias úteis (Conforme)' },
          { value: 'late', label: 'Após 15 dias / Omissão' }
        ],
        defaultValue: '3-days'
      },
      { id: 'childProtection', kind: 'toggle', label: 'Configuração Protetiva Infantojuvenil (Lei 15.211)', defaultValue: true }
    ],
    initialState: {
      legalBasis: true,
      incidentComms: '3-days',
      childProtection: true
    },
    computeScene: computeLgpdSandbox
  }
};
