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

function computeSemanticaSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const conotativo = Boolean(state.conotativo ?? true);
  const metafora = Boolean(state.metafora ?? true);

  const sentido = conotativo
    ? metafora
      ? 'Conotativo — Metáfora (transferência por semelhança)'
      : 'Conotativo — Metonímia (contiguidade: autor pela obra / parte pelo todo)'
    : 'Denotativo — Sentido referencial próprio (dicionário)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'a', kind: 'users', label: 'Vocábulo / Expressão', sublabel: conotativo ? (metafora ? 'Raiz do problema' : 'Ler Celso Cunha') : 'Raiz da planta', pos: POS.a, tone: 'blue', status: 'healthy' },
    { id: 'b', kind: 'gateway', label: 'Plano Semântico', sublabel: conotativo ? 'Figurado / Afetivo' : 'Literal / Referencial', pos: POS.b, tone: conotativo ? 'amber' : 'teal', status: 'healthy' },
    { id: 'c', kind: 'server', label: 'Classificação', sublabel: conotativo ? (metafora ? 'Metáfora' : 'Metonímia') : 'Denotação', pos: POS.c, tone: 'green', status: 'healthy' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'a', to: 'b', style: 'solid' },
    { id: 'e2', from: 'b', to: 'c', style: 'solid' }
  ];
  const flows: PacketFlowSpec[] = [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }];
  const metrics: MetricCardSpec[] = [
    { id: 'sem', label: 'Leitura', value: sentido, tone: 'good' }
  ];
  return { nodes, edges, flows, metrics };
}

export const SEMANTICA_FIGURAS_REESCRITA_FGV_DIAGRAM: LessonDiagramSpec = {
  slug: 'semantica-figuras-reescrita-fgv',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Semântica',
      title: '1. Denotação × Conotação, Polissemia, Homonímia e Paronímia',
      summary: [
        'Denotação é o sentido próprio/referencial; Conotação é o sentido figurado/associativo (Othon M. Garcia, 2. Voc., Cap. I, 1.4).',
        'Polissemia é a pluralidade de sentidos da mesma palavra conforme o contexto; homônimos coincidem na forma e parônimos são parecidos (ratificar × retificar).'
      ],
      metrics: [
        { id: 'den', label: 'Denotação', value: 'Sentido literal', tone: 'good' },
        { id: 'con', label: 'Conotação', value: 'Sentido figurado', tone: 'warn' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Contexto', sublabel: 'Define a acepção', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Polissemia / Homonímia', sublabel: 'Mesma forma, vários sentidos', pos: POS.b, tone: 'teal', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Hiperonímia / Sinonímia', sublabel: 'Substituição coesa', pos: POS.c, tone: 'green', status: 'healthy' }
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
      shortLabel: 'Figuras & Vícios',
      title: '2. Figuras de Linguagem/Sintaxe e Vícios de Linguagem',
      summary: [
        'Figuras comuns na FGV: metáfora, metonímia, antítese, paradoxo, ironia, eufemismo, elipse, zeugma e silepse.',
        'Vícios comprometem a clareza: ambiguidade (anfibologia), pleonasmo vicioso ("subir para cima"), cacofonia e prolixidade.'
      ],
      metrics: [
        { id: 'fig', label: 'Figuras', value: 'Recurso expressivo', tone: 'good' },
        { id: 'vic', label: 'Vícios', value: 'Falha de clareza/norma', tone: 'bad' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Figuras Semânticas', sublabel: 'Metáfora, Metonímia, Ironia', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Figuras de Sintaxe', sublabel: 'Elipse, Zeugma, Silepse', pos: POS.b, tone: 'amber', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Vícios a Evitar', sublabel: 'Ambiguidade, Pleonasmo vicioso', pos: POS.c, tone: 'rose', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'b', style: 'solid' },
        { id: 'e2', from: 'b', to: 'c', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'Reescrita FGV',
      title: '3. Reescrita de Frases e Níveis de Formalidade',
      summary: [
        'Para manter o sentido na reescrita FGV: (1) preserve a tese e os nexos lógicos; (2) mantenha a correção gramatical; (3) evite alterar o tempo verbal ou o sujeito sem equivalência.',
        'Adequar o registro formal significa evitar coloquialismos em textos oficiais e evitar prolixidade artificial.'
      ],
      metrics: [
        { id: 'sent', label: 'Critério 1', value: 'Manutenção de sentido', tone: 'good' },
        { id: 'norm', label: 'Critério 2', value: 'Correção gramatical', tone: 'good' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Texto Original', sublabel: 'Sentido + Registro', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Filtro FGV', sublabel: 'Voz ativa/passiva, conectores', pos: POS.b, tone: 'teal', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Paráfrase Válida', sublabel: 'Clareza + Equivalência', pos: POS.c, tone: 'green', status: 'healthy' }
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
      title: '4. Sandbox: Denotação × Conotação (Metáfora vs Metonímia)',
      summary: [
        'Alterne entre sentido literal e figurado para distinguir denotação, metáfora e metonímia.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Compare sentido literal (denotativo) e figurado (metáfora vs metonímia).',
    controls: [
      { id: 'conotativo', kind: 'toggle', label: 'Sentido Conotativo (Figurado)', defaultValue: true },
      { id: 'metafora', kind: 'toggle', label: 'Semelhança (Metáfora vs Metonímia)', defaultValue: true }
    ],
    initialState: { conotativo: true, metafora: true },
    computeScene: computeSemanticaSandbox
  }
};
