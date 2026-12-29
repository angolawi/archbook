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
  p1: { gx: -3.5, gy: 0.0 },
  lig: { gx: 0.0, gy: 0.0 },
  p2: { gx: 3.5, gy: 0.0 }
};

function computePeriodoSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const explicativa = Boolean(state.explicativa ?? false);
  const reduzida = Boolean(state.reduzida ?? false);

  const exemplo = explicativa
    ? 'Os bancos, que aderiram ao Pix, cresceram. (TODOS aderiram)'
    : 'Os bancos que aderiram ao Pix cresceram. (APENAS os que aderiram)';
  const forma = reduzida ? 'Reduzida de Gerúndio/Infinitivo (sem conector)' : 'Desenvolvida (conector + verbo flexionado)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'p1', kind: 'users', label: 'Oração Principal', sublabel: 'Os bancos cresceram', pos: POS.p1, tone: 'blue', status: 'healthy' },
    { id: 'lig', kind: 'gateway', label: explicativa ? 'Com Vírgulas (Explicativa)' : 'Sem Vírgulas (Restritiva)', sublabel: explicativa ? 'Generaliza o conjunto' : 'Delimita subconjunto', pos: POS.lig, tone: explicativa ? 'amber' : 'teal', status: 'healthy' },
    { id: 'p2', kind: 'server', label: 'Subordinada Adjetiva', sublabel: 'que aderiram ao Pix', pos: POS.p2, tone: 'violet', status: 'healthy' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'p1', to: 'lig', style: 'solid' },
    { id: 'e2', from: 'lig', to: 'p2', style: explicativa ? 'dashed' : 'solid' }
  ];
  const flows: PacketFlowSpec[] = [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }];
  const metrics: MetricCardSpec[] = [
    { id: 'sent', label: 'Sentido', value: exemplo, tone: explicativa ? 'warn' : 'good' },
    { id: 'frm', label: 'Estrutura', value: forma, tone: 'neutral' }
  ];
  return { nodes, edges, flows, metrics };
}

export const PERIODO_COMPOSTO_COORDENACAO_SUBORDINACAO_PARALELISMO_DIAGRAM: LessonDiagramSpec = {
  slug: 'periodo-composto-coordenacao-subordinacao-paralelismo',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Coord. × Subord.',
      title: '1. Coordenação (Encadeamento) × Subordinação (Hierarquia)',
      summary: [
        'Na coordenação, as orações têm autonomia sintática (assindéticas ou sindéticas: aditiva, adversativa, alternativa, conclusiva, explicativa).',
        'Na subordinação, uma oração exerce função sintática de termo de outra (substantiva, adjetiva ou adverbial).'
      ],
      metrics: [
        { id: 'c', label: 'Coordenação', value: 'Autonomia sintática', tone: 'good' },
        { id: 's', label: 'Subordinação', value: 'Dependência + Hierarquia', tone: 'neutral' }
      ],
      nodes: [
        { id: 'p1', kind: 'users', label: 'Oração 1 / Principal', sublabel: 'Núcleo da tese', pos: POS.p1, tone: 'blue', status: 'healthy' },
        { id: 'lig', kind: 'gateway', label: 'Relação Sintática', sublabel: 'Independência vs Função', pos: POS.lig, tone: 'teal', status: 'healthy' },
        { id: 'p2', kind: 'server', label: 'Oração 2 / Subordinada', sublabel: 'Subst., Adj. ou Adv.', pos: POS.p2, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'p1', to: 'lig', style: 'solid' },
        { id: 'e2', from: 'lig', to: 'p2', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'PROBLEM',
      shortLabel: 'Adjetivas',
      title: '2. Subordinadas Substantivas e Adjetivas (Restritiva × Explicativa)',
      summary: [
        'Substantivas equivalem a um substantivo (sujeito, OD, OI, CN, predicativo, aposto), introduzidas por conjunção integrante (que/se).',
        'Adjetivas são introduzidas por pronome relativo: SEM vírgula restringem parte do conjunto; COM vírgulas explicam todo o conjunto.'
      ],
      metrics: [
        { id: 'rest', label: 'Restritiva', value: 'Sem vírgula (só parte)', tone: 'good' },
        { id: 'expl', label: 'Explicativa', value: 'Com vírgula (todos)', tone: 'warn' }
      ],
      nodes: [
        { id: 'p1', kind: 'users', label: 'Antecedente', sublabel: 'Os auditores', pos: POS.p1, tone: 'blue', status: 'healthy' },
        { id: 'lig', kind: 'gateway', label: 'Pronome Relativo (que)', sublabel: 'Vírgula muda o sentido!', pos: POS.lig, tone: 'amber', status: 'warning' },
        { id: 'p2', kind: 'server', label: 'Adjetiva', sublabel: 'que revisaram o edital', pos: POS.p2, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'p1', to: 'lig', style: 'solid' },
        { id: 'e2', from: 'lig', to: 'p2', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'Reduzidas & Paral.',
      title: '3. Orações Reduzidas e Paralelismo Sintático-Semântico',
      summary: [
        'Reduzidas usam infinitivo, gerúndio ou particípio sem conector; em reescritas FGV, desdobram-se em desenvolvidas mantendo o valor lógico.',
        'Paralelismo exige simetria gramatical entre termos coordenados ("não só X, mas também Y" com mesma classe/estrutura).'
      ],
      metrics: [
        { id: 'red', label: 'Reduzidas', value: 'Infinitivo / Gerúndio / Part.', tone: 'good' },
        { id: 'par', label: 'Paralelismo', value: 'Simetria formal e lógica', tone: 'good' }
      ],
      nodes: [
        { id: 'p1', kind: 'users', label: 'Forma Reduzida', sublabel: 'Terminada a análise, ...', pos: POS.p1, tone: 'blue', status: 'healthy' },
        { id: 'lig', kind: 'gateway', label: 'Desdobramento FGV', sublabel: 'Quando terminou a análise...', pos: POS.lig, tone: 'teal', status: 'healthy' },
        { id: 'p2', kind: 'server', label: 'Paralelismo', sublabel: 'Mesma estrutura nos pares', pos: POS.p2, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'p1', to: 'lig', style: 'solid' },
        { id: 'e2', from: 'lig', to: 'p2', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Efeito das Vírgulas na Oração Adjetiva',
      summary: [
        'Alterne entre oração adjetiva restritiva e explicativa para visualizar a mudança semântica cobrada pela FGV.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Ative ou desative as vírgulas da oração adjetiva para comparar restrição vs generalização.',
    controls: [
      { id: 'explicativa', kind: 'toggle', label: 'Com Vírgulas (Adjetiva Explicativa)', defaultValue: false },
      { id: 'reduzida', kind: 'toggle', label: 'Forma Reduzida', defaultValue: false }
    ],
    initialState: { explicativa: false, reduzida: false },
    computeScene: computePeriodoSandbox
  }
};
