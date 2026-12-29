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
  a: { gx: -3.5, gy: 0.0 },
  b: { gx: 0.0, gy: 0.0 },
  c: { gx: 3.5, gy: 0.0 }
};

function computeInterpretacaoSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const dedutivo = Boolean(state.dedutivo ?? true);
  const valido = Boolean(state.valido ?? true);

  const raciocinio = dedutivo
    ? valido
      ? 'Silogismo Dedutivo Válido (geral -> particular)'
      : 'Falácia Dedutiva (Non sequitur / Petição de princípio)'
    : valido
      ? 'Indução Consistente (dados/exemplos -> generalização prudente)'
      : 'Falácia Indutiva (Generalização excessiva / Falsa causa)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'a', kind: 'users', label: dedutivo ? 'Premissa Geral' : 'Casos / Evidências', sublabel: dedutivo ? 'Todo banco regulado...' : 'Amostra de 50 bancos...', pos: POS.a, tone: 'blue', status: 'healthy' },
    { id: 'b', kind: 'gateway', label: valido ? 'Nexo Lógico Válido' : 'Salto Lógico (Falácia)', sublabel: valido ? 'Sustenta a conclusão' : 'Extrapolação / Erro formal', pos: POS.b, tone: valido ? 'teal' : 'rose', status: valido ? 'healthy' : 'warning' },
    { id: 'c', kind: 'server', label: 'Conclusão', sublabel: valido ? 'Inferência autorizada' : 'Inferência inválida', pos: POS.c, tone: valido ? 'green' : 'amber', status: valido ? 'healthy' : 'down' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'a', to: 'b', style: 'solid' },
    { id: 'e2', from: 'b', to: 'c', style: valido ? 'solid' : 'severed' }
  ];
  const flows: PacketFlowSpec[] = [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: valido ? 'health' : 'fail', ratePerSec: 1.4 }];
  const metrics: MetricCardSpec[] = [
    { id: 'rac', label: 'Raciocínio', value: raciocinio, tone: valido ? 'good' : 'bad' }
  ];
  return { nodes, edges, flows, metrics };
}

export const TIPOLOGIA_GENEROS_LOGICA_INTERPRETACAO_FGV_DIAGRAM: LessonDiagramSpec = {
  slug: 'tipologia-generos-logica-interpretacao-fgv',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Tipos & Gêneros',
      title: '1. Tipologia Textual × Gêneros Textuais',
      summary: [
        'Tipos textuais são sequências estruturais limitadas: narração, descrição, dissertação (expositiva ou argumentativa) e injunção.',
        'Gêneros são realizações concretas com função social: notícia, editorial, artigo de opinião, crônica, relatório técnico e edital.'
      ],
      metrics: [
        { id: 'tip', label: 'Tipos (5)', value: 'Narr., Descr., Diss., Inj.', tone: 'good' },
        { id: 'gen', label: 'Gêneros', value: 'Função comunicativa real', tone: 'neutral' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Dissertação Expositiva', sublabel: 'Informa / explica sem persuadir', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Dissertação Argumentativa', sublabel: 'Defende tese com provas', pos: POS.b, tone: 'amber', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Injunção / Narração', sublabel: 'Instrução / Fatos no tempo', pos: POS.c, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'b', style: 'solid' },
        { id: 'e2', from: 'b', to: 'c', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'TECHNIQUE',
      shortLabel: 'Lógica & Provas',
      title: '2. Eficácia, Dedução, Indução e Consistência dos Argumentos',
      summary: [
        'Othon M. Garcia (4. Com., Cap. I): dedução parte de premissa geral para conclusão particular (silogismo / entimema); indução generaliza a partir de fatos/indícios observados.',
        'Argumentos consistentes apoiam-se em fatos verificáveis, dados estatísticos, exemplos e testemunho autorizado.'
      ],
      metrics: [
        { id: 'ded', label: 'Dedução', value: 'Geral -> Particular', tone: 'good' },
        { id: 'ind', label: 'Indução', value: 'Particular -> Geral', tone: 'neutral' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Fatos & Evidências', sublabel: 'Dados, exemplos, autoridade', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Inferência / Método', sublabel: 'Dedutivo vs Indutivo', pos: POS.b, tone: 'teal', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Tese Sustentada', sublabel: 'Conclusão válida', pos: POS.c, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'b', style: 'solid' },
        { id: 'e2', from: 'b', to: 'c', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'PROBLEM',
      shortLabel: 'Falácias & FGV',
      title: '3. Falácias Argumentativas e Armadilhas de Interpretação FGV',
      summary: [
        'Falácias clássicas (Othon M. Garcia, 4. Com., Cap. II): falsa causa (post hoc), generalização excessiva, petição de princípio, falso dilema, ad hominem e falsa analogia.',
        'Na FGV, erros de interpretação ocorrem por extrapolação (ir além do texto), redução (restringir o escopo) ou contradição.'
      ],
      metrics: [
        { id: 'fal', label: 'Falácias', value: 'Falsa causa / Gen. excessiva', tone: 'bad' },
        { id: 'int', label: 'Leitura FGV', value: 'Compreensão × Inferência', tone: 'warn' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Texto-Base', sublabel: 'Dados explícitos + pressupostos', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Filtro de Validade', sublabel: 'Evita extrapolação/redução', pos: POS.b, tone: 'amber', status: 'warning' },
        { id: 'c', kind: 'server', label: 'Inferência Segura', sublabel: 'Autorizada pelas pistas', pos: POS.c, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'b', style: 'solid' },
        { id: 'e2', from: 'b', to: 'c', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Validade de Raciocínio Dedutivo e Indutivo',
      summary: [
        'Alterne entre método dedutivo/indutivo e validade lógica para observar a diferença entre argumento consistente e falácia.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Teste a diferença entre argumento válido e falácia em dedução e indução.',
    controls: [
      { id: 'dedutivo', kind: 'toggle', label: 'Método Dedutivo (vs Indutivo)', defaultValue: true },
      { id: 'valido', kind: 'toggle', label: 'Nexo Lógico Válido (vs Falácia)', defaultValue: true }
    ],
    initialState: { dedutivo: true, valido: true },
    computeScene: computeInterpretacaoSandbox
  }
};
