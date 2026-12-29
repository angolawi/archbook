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
  normas: { gx: -4.2, gy: 0.4 },
  csf: { gx: -1.4, gy: -1.4 },
  ppsi: { gx: -1.4, gy: 1.6 },
  cis: { gx: 1.4, gy: 0.4 },
  itil: { gx: 3.8, gy: 0.4 }
};

function computeGovernanceSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const csfGovern = Boolean(state.csfGovern ?? true);
  const ppsiDiagnosis = Boolean(state.ppsiDiagnosis ?? true);
  const cisBaseline = Boolean(state.cisBaseline ?? true);

  const maturity = csfGovern && ppsiDiagnosis && cisBaseline ? 'Avançada / Otimizada' : ppsiDiagnosis || cisBaseline ? 'Em Evolução' : 'Inicial / Ad-hoc';
  const compliance = csfGovern && ppsiDiagnosis ? 'Alinhada (PPSI/PNCiber)' : 'Lacunas Normativas';

  const nodes: DiagramNodeSpec[] = [
    { id: 'normas', kind: 'database', label: 'PNSI / PNCiber / E-Ciber', sublabel: 'Diretrizes Federais', pos: POS.normas, tone: 'blue', status: 'healthy' },
    { id: 'csf', kind: 'gateway', label: 'NIST CSF 2.0', sublabel: csfGovern ? 'GV -> ID -> PR -> DE -> RS -> RC' : 'Sem função GOVERN', pos: POS.csf, tone: 'violet', status: csfGovern ? 'healthy' : 'warning' },
    { id: 'ppsi', kind: 'orchestrator', label: 'PPSI (SGD/MGI)', sublabel: ppsiDiagnosis ? 'iESPP / Diagnóstico ativo' : 'Sem plano de adequação', pos: POS.ppsi, tone: 'teal', status: ppsiDiagnosis ? 'healthy' : 'down' },
    { id: 'cis', kind: 'load-balancer', label: 'CIS Controls v8', sublabel: cisBaseline ? 'IG1 / IG2 / IG3 aplicados' : 'Sem salvaguardas base', pos: POS.cis, tone: 'amber', status: cisBaseline ? 'healthy' : 'warning' },
    { id: 'itil', kind: 'server', label: 'ITIL 4 & ISO 27001', sublabel: maturity, pos: POS.itil, tone: 'green', status: maturity.startsWith('Avançada') ? 'healthy' : 'warning' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-n-c', from: 'normas', to: 'csf', style: csfGovern ? 'solid' : 'dashed' },
    { id: 'e-n-p', from: 'normas', to: 'ppsi', style: ppsiDiagnosis ? 'solid' : 'severed' },
    { id: 'e-c-cis', from: 'csf', to: 'cis', style: 'solid' },
    { id: 'e-p-cis', from: 'ppsi', to: 'cis', style: 'solid' },
    { id: 'e-cis-i', from: 'cis', to: 'itil', style: 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-gov', edgeIds: ['e-n-c', 'e-c-cis', 'e-cis-i'], kind: csfGovern && ppsiDiagnosis && cisBaseline ? 'health' : 'fail', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'mat', label: 'Maturidade Institucional', value: maturity, tone: maturity.startsWith('Avançada') ? 'good' : 'warn' },
    { id: 'comp', label: 'Conformidade Federal', value: compliance, tone: csfGovern && ppsiDiagnosis ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const GOVERNANCE_PPSI_CSF_ITIL_DIAGRAM: LessonDiagramSpec = {
  slug: 'governance-ppsi-csf-itil',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'CSF 2.0 & CIS',
      title: '1. NIST CSF 2.0 (CSWP 29) & CIS Controls v8',
      summary: [
        'O NIST CSF 2.0 expandiu o escopo para todos os setores e adicionou a 6ª função transversal: GOVERN (GV), somada a Identify, Protect, Detect, Respond e Recover.',
        'Os CIS Controls (18 controles / 153 salvaguardas) organizam a implementação em Grupos de Implementação: IG1 (higiene cibernética essencial), IG2 e IG3.'
      ],
      callout: {
        kind: 'insight',
        label: 'Novidade CSF 2.0',
        text: 'A grande novidade do NIST CSF 2.0 (2024) é a função GOVERN no centro, conectando estratégia, papéis e cadeia de suprimentos às demais 5 funções.'
      },
      metrics: [
        { id: 'csf', label: 'CSF 2.0', value: '6 Funções (GV no centro)', tone: 'good' },
        { id: 'cis', label: 'CIS v8', value: '18 Controles (IG1/IG2/IG3)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'csf', kind: 'gateway', label: 'GOVERN (GV)', sublabel: 'Estratégia + Risco + C-SCRM', pos: POS.normas, tone: 'violet', status: 'healthy' },
        { id: 'cis', kind: 'orchestrator', label: 'ID / PR / DE / RS / RC', sublabel: 'Ciclo operacional', pos: POS.cis, tone: 'teal', status: 'healthy' },
        { id: 'itil', kind: 'server', label: 'CIS Controls (IG1–IG3)', sublabel: 'Salvaguardas priorizadas', pos: POS.itil, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'csf', to: 'cis', style: 'solid' },
        { id: 'e2', from: 'cis', to: 'itil', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: 'PPSI / MGI',
      title: '2. PPSI (SGD/MGI), PNSI, PNCiber & E-Ciber',
      summary: [
        'O Programa de Privacidade e Segurança da Informação (PPSI) da SGD/MGI estrutura a adequação de órgãos do SISP à LGPD e SI com base no CIS/NIST.',
        'Arcabouço estratégico nacional: PNSI (Dec. 9.637/2018), PNCiber (Dec. 11.856/2023) e E-Ciber (Estratégia Nacional de Cibersegurança).'
      ],
      metrics: [
        { id: 'ppsi', label: 'PPSI (MGI)', value: 'Privacidade + SI (SISP)', tone: 'good' },
        { id: 'pnc', label: 'PNCiber', value: 'Decreto nº 11.856/2023', tone: 'neutral' }
      ],
      nodes: [
        { id: 'normas', kind: 'database', label: 'PNSI & PNCiber', sublabel: 'Políticas Nacionais', pos: POS.normas, tone: 'blue', status: 'healthy' },
        { id: 'ppsi', kind: 'orchestrator', label: 'PPSI (SGD/MGI)', sublabel: 'Diagnóstico + Plano de Trabalho', pos: POS.cis, tone: 'teal', status: 'healthy' },
        { id: 'itil', kind: 'server', label: 'Maturidade Institucional', sublabel: 'Indicadores & Melhoria', pos: POS.itil, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'normas', to: 'ppsi', style: 'solid' },
        { id: 'e2', from: 'ppsi', to: 'itil', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'ITIL 4',
      title: '3. Gerenciamento de Serviços de TI: ITIL 4',
      summary: [
        'O ITIL 4 baseia-se no SVS (Service Value System), na Cadeia de Valor de Serviço (Plan, Improve, Engage, Design & Transition, Obtain/Build, Deliver & Support), 4 Dimensões e 34 Práticas (ex.: Gestão de Incidentes, Problemas, Mudanças e Segurança da Informação).'
      ],
      metrics: [
        { id: 'svs', label: 'ITIL 4 Núcleo', value: 'SVS + 4 Dimensões', tone: 'neutral' },
        { id: 'prac', label: 'Práticas Chave', value: 'Incident / Problem / Change', tone: 'good' }
      ],
      nodes: [
        { id: 'normas', kind: 'gateway', label: 'Demanda / Valor', sublabel: 'Princípios Orientadores', pos: POS.normas, tone: 'amber', status: 'healthy' },
        { id: 'cis', kind: 'orchestrator', label: 'Cadeia de Valor (SVC)', sublabel: '6 Atividades Flexíveis', pos: POS.cis, tone: 'violet', status: 'healthy' },
        { id: 'itil', kind: 'server', label: 'Práticas de Gestão', sublabel: 'Incidente vs Problema vs Mudança', pos: POS.itil, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'normas', to: 'cis', style: 'solid' },
        { id: 'e2', from: 'cis', to: 'itil', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Maturidade com CSF 2.0, PPSI & CIS Controls',
      summary: [
        'Ative ou desative a função GOVERN do CSF 2.0, o diagnóstico PPSI e as salvaguardas CIS para avaliar a maturidade cibernética institucional.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Combine governança (CSF 2.0), diagnóstico PPSI/MGI e salvaguardas técnicas CIS para atingir maturidade avançada.',
    controls: [
      { id: 'csfGovern', kind: 'toggle', label: 'NIST CSF 2.0 — Função GOVERN ativa', defaultValue: true },
      { id: 'ppsiDiagnosis', kind: 'toggle', label: 'Diagnóstico & Plano PPSI (SGD/MGI)', defaultValue: true },
      { id: 'cisBaseline', kind: 'toggle', label: 'Salvaguardas CIS Controls (IG1/IG2)', defaultValue: true }
    ],
    initialState: {
      csfGovern: true,
      ppsiDiagnosis: true,
      cisBaseline: true
    },
    computeScene: computeGovernanceSandbox
  }
};
