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
  data: { gx: -4.2, gy: 0.4 },
  ml: { gx: -1.4, gy: 0.4 },
  nn: { gx: 1.4, gy: -1.4 },
  nlp: { gx: 1.4, gy: 1.6 },
  out: { gx: 3.8, gy: 0.4 }
};

function computeAiSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const paradigm = String(state.paradigm ?? 'supervised');
  const useTransformer = Boolean(state.useTransformer ?? true);

  const labelType =
    paradigm === 'supervised'
      ? 'Dados Rotulados (Classif./Regressão)'
      : paradigm === 'unsupervised'
        ? 'Sem Rótulos (Clustering/PCA)'
        : paradigm === 'semi'
          ? 'Poucos Rótulos + Muitos Não-Rotulados'
          : 'Agente + Recompensa (RL)';

  const archType = useTransformer ? 'Transformer / LLM (Self-Attention)' : 'MLP / CNN / RNN Clássica';

  const nodes: DiagramNodeSpec[] = [
    { id: 'data', kind: 'database', label: 'Dataset / Corpus', sublabel: labelType, pos: POS.data, tone: 'blue', status: 'healthy' },
    { id: 'ml', kind: 'orchestrator', label: 'Aprendizado de Máquina', sublabel: paradigm.toUpperCase(), pos: POS.ml, tone: 'amber', status: 'healthy' },
    { id: 'nn', kind: 'gateway', label: 'Redes Neurais / DL', sublabel: archType, pos: POS.nn, tone: 'violet', status: 'healthy' },
    { id: 'nlp', kind: 'cache', label: 'PLN & Tokens', sublabel: useTransformer ? 'Embeddings + Atenção' : 'TF-IDF / Bag-of-Words', pos: POS.nlp, tone: 'teal', status: 'healthy' },
    { id: 'out', kind: 'server', label: 'Predição / IA Gen.', sublabel: useTransformer ? 'Geração de Texto/Código' : 'Score Preditivo', pos: POS.out, tone: 'green', status: 'healthy' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-d-m', from: 'data', to: 'ml', style: 'solid' },
    { id: 'e-m-n', from: 'ml', to: 'nn', style: 'solid' },
    { id: 'e-m-nl', from: 'ml', to: 'nlp', style: 'solid' },
    { id: 'e-n-o', from: 'nn', to: 'out', style: 'solid' },
    { id: 'e-nl-o', from: 'nlp', to: 'out', style: 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-ai', edgeIds: ['e-d-m', 'e-m-n', 'e-n-o'], kind: 'health', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'par', label: 'Paradigma ML', value: labelType, tone: 'good' },
    { id: 'arch', label: 'Arquitetura', value: archType, tone: 'neutral' }
  ];

  return { nodes, edges, flows, metrics };
}

export const AI_ML_DL_NLP_LLMS_DIAGRAM: LessonDiagramSpec = {
  slug: 'ai-ml-dl-nlp-llms',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Tipos ML',
      title: '1. Paradigmas de Aprendizado de Máquina & Análise Preditiva',
      summary: [
        'Supervisionado usa dados rotulados (Classificação e Regressão / Análise Preditiva); Não Supervisionado descobre padrões sem rótulos (Clustering K-Means, Redução de Dimensionalidade PCA, Anomalias).',
        'Semi-supervisionado combina pequena parcela rotulada com grande volume sem rótulo; Aprendizado por Reforço (RL) aprende por tentativa, recompensa e política (agente-ambiente).'
      ],
      metrics: [
        { id: 'sup', label: 'Supervisionado', value: 'Rótulos (Classif./Regr.)', tone: 'good' },
        { id: 'unsup', label: 'Não-Sup. / RL', value: 'Clusters / Recompensa', tone: 'neutral' }
      ],
      nodes: [
        { id: 'data', kind: 'database', label: 'Dados (Rotulados ou Não)', sublabel: 'Features + Alvo', pos: POS.data, tone: 'blue', status: 'healthy' },
        { id: 'ml', kind: 'orchestrator', label: 'Treinamento ML', sublabel: 'Sup / Não-Sup / Semi / RL', pos: POS.ml, tone: 'amber', status: 'healthy' },
        { id: 'out', kind: 'server', label: 'Análise Preditiva', sublabel: 'Inferência + Generalização', pos: POS.out, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'data', to: 'ml', style: 'solid' },
        { id: 'e2', from: 'ml', to: 'out', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'TECHNIQUE',
      shortLabel: 'Redes Neurais',
      title: '2. Redes Neurais Artificiais & Deep Learning',
      summary: [
        'Perceptrons multicamadas (MLP) ajustam pesos sinápticos via Backpropagation e Gradiente Descendente usando funções de ativação não lineares (ReLU, Sigmoid, Softmax).',
        'Deep Learning emprega múltiplas camadas ocultas especializadas: CNNs (visão computacional/convoluções), RNNs/LSTMs (sequências) e Transformers (paralelismo por autoatenção).'
      ],
      metrics: [
        { id: 'dl', label: 'Treinamento DL', value: 'Backpropagation + Gradiente', tone: 'neutral' },
        { id: 'over', label: 'Risco Clássico', value: 'Overfitting (Regularização)', tone: 'warn' }
      ],
      nodes: [
        { id: 'data', kind: 'client', label: 'Camada de Entrada', sublabel: 'Tensores / Features', pos: POS.data, tone: 'blue', status: 'healthy' },
        { id: 'nn', kind: 'gateway', label: 'Camadas Ocultas (Deep)', sublabel: 'Pesos + ReLU + Dropout', pos: POS.ml, tone: 'violet', status: 'healthy' },
        { id: 'out', kind: 'server', label: 'Camada de Saída', sublabel: 'Softmax / Probabilidades', pos: POS.out, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'data', to: 'nn', style: 'solid' },
        { id: 'e2', from: 'nn', to: 'out', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'PLN & LLMs',
      title: '3. PLN, Transformers, LLMs & IA Generativa',
      summary: [
        'PLN (Processamento de Linguagem Natural) evoluiu de Bag-of-Words/TF-IDF para Word Embeddings e arquitetura Transformer com Self-Attention (atenção a todo o contexto em paralelo).',
        'LLMs (Large Language Models) são pré-treinados em corpus massivos para prever o próximo token e ajustados via SFT e RLHF, gerando texto, código e multimodalidade (IA Generativa) com riscos específicos à LGPD (Art. 20 revisão automatizada).'
      ],
      metrics: [
        { id: 'trf', label: 'Base LLMs', value: 'Transformer (Self-Attention)', tone: 'good' },
        { id: 'lgpd', label: 'LGPD Art. 20', value: 'Decisão Automatizada', tone: 'warn' }
      ],
      nodes: [
        { id: 'nlp', kind: 'cache', label: 'Tokenização & Embeddings', sublabel: 'Subpalavras -> Vetores', pos: POS.data, tone: 'teal', status: 'healthy' },
        { id: 'nn', kind: 'orchestrator', label: 'Transformer + RLHF', sublabel: 'Self-Attention Multi-Head', pos: POS.ml, tone: 'violet', status: 'healthy' },
        { id: 'out', kind: 'server', label: 'IA Generativa / RAG', sublabel: 'Alucinação vs Grounding', pos: POS.out, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'nlp', to: 'nn', style: 'solid' },
        { id: 'e2', from: 'nn', to: 'out', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Paradigmas de ML & Arquitetura Transformer',
      summary: [
        'Alterne o paradigma de aprendizado e o uso de arquitetura Transformer/PLN para comparar requisitos de dados e capacidades.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Compare aprendizado supervisionado, não supervisionado, semi-supervisionado e por reforço com arquiteturas clássicas e LLMs.',
    controls: [
      {
        id: 'paradigm',
        kind: 'select',
        label: 'Paradigma de ML',
        options: [
          { value: 'supervised', label: 'Supervisionado (Preditiva)' },
          { value: 'unsupervised', label: 'Não Supervisionado (Clustering)' },
          { value: 'semi', label: 'Semi-Supervisionado' },
          { value: 'rl', label: 'Aprendizado por Reforço' }
        ],
        defaultValue: 'supervised'
      },
      { id: 'useTransformer', kind: 'toggle', label: 'Arquitetura Transformer / LLM (PLN)', defaultValue: true }
    ],
    initialState: {
      paradigm: 'supervised',
      useTransformer: true
    },
    computeScene: computeAiSandbox
  }
};
