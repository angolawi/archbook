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

function computePontuacaoSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const palavraAtrativa = Boolean(state.palavraAtrativa ?? true);
  const posVirgula = Boolean(state.posVirgula ?? false);

  const colocacao = posVirgula
    ? 'Ênclise obrigatória (vírgula bloqueia próclise)'
    : palavraAtrativa
      ? 'Próclise obrigatória (não, nunca, que, se, já)'
      : 'Ênclise padrão (ou mesóclise no futuro)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'a', kind: 'users', label: posVirgula ? 'Adjunto + Vírgula' : palavraAtrativa ? 'Palavra Atrativa' : 'Sujeito / Verbo', sublabel: posVirgula ? 'Hoje, ...' : palavraAtrativa ? 'Não / Que / Sempre' : 'O diretor', pos: POS.a, tone: 'blue', status: 'healthy' },
    { id: 'b', kind: 'gateway', label: 'Posição do Átono', sublabel: posVirgula ? 'Pausa impede próclise' : palavraAtrativa ? 'Atrai o pronome' : 'Sem atrativo', pos: POS.b, tone: 'amber', status: 'healthy' },
    { id: 'c', kind: 'server', label: 'Forma Culta', sublabel: posVirgula ? 'entregou-se' : palavraAtrativa ? 'se entregou' : 'entregou-se', pos: POS.c, tone: 'green', status: 'healthy' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'a', to: 'b', style: 'solid' },
    { id: 'e2', from: 'b', to: 'c', style: 'solid' }
  ];
  const flows: PacketFlowSpec[] = [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }];
  const metrics: MetricCardSpec[] = [
    { id: 'col', label: 'Colocação', value: colocacao, tone: 'good' }
  ];
  return { nodes, edges, flows, metrics };
}

export const PONTUACAO_TEMPOS_MODOS_COLOCACAO_DIAGRAM: LessonDiagramSpec = {
  slug: 'pontuacao-tempos-modos-colocacao',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Pontuação',
      title: '1. Vírgula Proibida × Obrigatória, Ponto e Vírgula e Dois-Pontos',
      summary: [
        'Regra de ouro: NÃO se separa por vírgula única o sujeito do verbo nem o verbo do seu complemento.',
        'Vírgula é obrigatória para isolar vocativo, aposto explicativo, adjunto adverbial deslocado longo e orações intercaladas.'
      ],
      metrics: [
        { id: 'proib', label: 'Proibido', value: 'Suj. , Verbo | Verbo , Compl.', tone: 'bad' },
        { id: 'obrig', label: 'Obrigatório', value: 'Vocativo, Aposto, Intercalada', tone: 'good' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Sujeito + Verbo + Compl.', sublabel: 'Elo intacto (sem vírgula)', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Termos Deslocados', sublabel: 'Isolados por 2 vírgulas', pos: POS.b, tone: 'amber', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Ponto e Vírgula / Dois-Pontos', sublabel: 'Pausa média / enumeração', pos: POS.c, tone: 'green', status: 'healthy' }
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
      shortLabel: 'Tempos & Modos',
      title: '2. Valores dos Tempos e Modos Verbais e Correlação Verbal',
      summary: [
        'Indicativo expressa certeza/fato; Subjuntivo expressa hipótese, dúvida ou desejo; Imperativo expressa ordem ou pedido.',
        'Correlação verbal exige harmonia entre tempos (ex.: pretérito imperfeito do subjuntivo + futuro do pretérito: "Se revisasse, evitaria").'
      ],
      metrics: [
        { id: 'ind', label: 'Indicativo', value: 'Fato / Certeza', tone: 'good' },
        { id: 'subj', label: 'Subjuntivo', value: 'Hipótese / Dúvida', tone: 'warn' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Pretérito Imperfeito Subj.', sublabel: 'Se o banco revisasse...', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Correlação Verbal', sublabel: 'Harmonia temporal', pos: POS.b, tone: 'teal', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Futuro do Pretérito', sublabel: '...evitaria o risco.', pos: POS.c, tone: 'violet', status: 'healthy' }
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
      shortLabel: 'Colocação',
      title: '3. Colocação dos Pronomes Átonos: Próclise, Mesóclise e Ênclise',
      summary: [
        'Próclise (antes do verbo) é atraída por palavras negativas, advérbios sem vírgula, pronomes relativos/indefinidos e conjunções subordinativas.',
        'Não se inicia frase com pronome átono; no futuro do presente/pretérito sem atrativo, usa-se mesóclise ("far-se-á").'
      ],
      metrics: [
        { id: 'pro', label: 'Próclise', value: 'Com palavra atrativa', tone: 'good' },
        { id: 'enc', label: 'Ênclise', value: 'Início de oração / pós-vírgula', tone: 'neutral' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Próclise', sublabel: 'Não se aplica', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Mesóclise', sublabel: 'Aplicar-se-á (futuro)', pos: POS.b, tone: 'amber', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Ênclise', sublabel: 'Aplica-se a regra', pos: POS.c, tone: 'green', status: 'healthy' }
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
      title: '4. Sandbox: Próclise vs Ênclise com Palavra Atrativa e Vírgula',
      summary: [
        'Alterne a presença de palavra atrativa e de vírgula após o adjunto adverbial para ver como a norma culta define a colocação.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Observe como a vírgula após advérbio anula a atração proclítica.',
    controls: [
      { id: 'palavraAtrativa', kind: 'toggle', label: 'Palavra Atrativa Presente', defaultValue: true },
      { id: 'posVirgula', kind: 'toggle', label: 'Vírgula Antes do Verbo', defaultValue: false }
    ],
    initialState: { palavraAtrativa: true, posVirgula: false },
    computeScene: computePontuacaoSandbox
  }
};
