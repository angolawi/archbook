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

function computeConcSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const preposicao = Boolean(state.preposicao ?? false);
  const plural = Boolean(state.plural ?? true);

  const classificacao = preposicao
    ? 'VTI + SE (Índice de Indeterminação -> 3ª sing.)'
    : 'VTD + SE (Partícula Apassivadora -> concorda com sujeito)';
  const forma = preposicao
    ? 'Precisa-se de analistas.'
    : plural
      ? 'Analisam-se os relatórios.'
      : 'Analisa-se o relatório.';

  const nodes: DiagramNodeSpec[] = [
    { id: 'a', kind: 'users', label: preposicao ? 'Preposição (de/em/a)' : 'Sem Preposição (OD -> Suj.)', sublabel: preposicao ? 'de analistas' : plural ? 'os relatórios' : 'o relatório', pos: POS.a, tone: 'blue', status: 'healthy' },
    { id: 'b', kind: 'gateway', label: 'Pronome SE', sublabel: preposicao ? 'Índice de Indeterminação' : 'Partícula Apassivadora', pos: POS.b, tone: preposicao ? 'amber' : 'teal', status: 'healthy' },
    { id: 'c', kind: 'server', label: 'Verbo Resultante', sublabel: forma, pos: POS.c, tone: 'green', status: 'healthy' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'a', to: 'b', style: 'solid' },
    { id: 'e2', from: 'b', to: 'c', style: 'solid' }
  ];
  const flows: PacketFlowSpec[] = [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }];
  const metrics: MetricCardSpec[] = [
    { id: 'cls', label: 'Função do SE', value: classificacao, tone: 'good' },
    { id: 'frm', label: 'Concordância', value: forma, tone: 'good' }
  ];
  return { nodes, edges, flows, metrics };
}

export const CONCORDANCIA_REGENCIA_CRASE_DIAGRAM: LessonDiagramSpec = {
  slug: 'concordancia-regencia-crase',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Concordância',
      title: '1. Concordância Verbal e Nominal (SE Apassivador × Indeterminador)',
      summary: [
        'VTD + SE = partícula apassivadora: o termo sem preposição é sujeito paciente e o verbo concorda com ele ("Vendem-se casas").',
        'VTI/VI + SE = índice de indeterminação: com preposição ou sem objeto, o verbo fica obrigatoriamente na 3ª pessoa do singular ("Precisa-se de técnicos").'
      ],
      metrics: [
        { id: 'pa', label: 'VTD + SE', value: 'Concorda (Vendem-se)', tone: 'good' },
        { id: 'iis', label: 'VTI + SE', value: '3ª Singular (Precisa-se)', tone: 'warn' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Sujeito / Prep.', sublabel: 'Posposto ou preposicionado', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Regra do SE', sublabel: 'VTD vs VTI/VI', pos: POS.b, tone: 'teal', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Flexão Verbal', sublabel: 'Plural vs 3ª Singular', pos: POS.c, tone: 'green', status: 'healthy' }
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
      shortLabel: 'Regência',
      title: '2. Regência Verbal/Nominal e Uso de Preposição com Relativos',
      summary: [
        'Alguns verbos mudam de sentido conforme a regência: "assistir" (= ver -> VTI com "a"), "visar" (= ter por objetivo -> VTI com "a"), "aspirar" (= desejar -> VTI com "a").',
        'Se o verbo/nome exige preposição, ela deve anteceder o pronome relativo ("A norma a que obedecemos").'
      ],
      metrics: [
        { id: 'rel', label: 'Com Relativo', value: 'Prep. antes de que/qual', tone: 'good' },
        { id: 'pref', label: 'Preferir', value: 'preferir X a Y (não "do que")', tone: 'warn' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Verbo / Nome Regente', sublabel: 'obedecer, visar, alusão', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Preposição Exigida', sublabel: 'a, de, em, com, por', pos: POS.b, tone: 'amber', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Relativo / Termo Regido', sublabel: 'a que / ao qual / à norma', pos: POS.c, tone: 'violet', status: 'healthy' }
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
      shortLabel: 'Crase',
      title: '3. Crase: Preposição "a" + Artigo "a" (ou "aquele")',
      summary: [
        'Ocorre crase quando o termo regente exige preposição "a" e o termo regido feminino aceita artigo "a(s)" (ou com demonstrativos "aquele/aquela/aquilo").',
        'Proibida antes de masculino, verbo, pronome indefinido/pessoal e "a" no singular + palavra no plural.'
      ],
      metrics: [
        { id: 'test', label: 'Teste Prático', value: 'Trocar por masc. -> "ao"', tone: 'good' },
        { id: 'proib', label: 'Proibida', value: 'a + plural | antes de verbo', tone: 'bad' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Regente (Prep. "a")', sublabel: 'refere-se / acesso / visando', pos: POS.a, tone: 'blue', status: 'healthy' },
        { id: 'b', kind: 'gateway', label: 'Fusão (a + a = à)', sublabel: 'Teste: masc. dá "ao"?', pos: POS.b, tone: 'teal', status: 'healthy' },
        { id: 'c', kind: 'server', label: 'Regido Feminino', sublabel: 'à norma / àquela regra', pos: POS.c, tone: 'green', status: 'healthy' }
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
      title: '4. Sandbox: Concordância com o Pronome "SE"',
      summary: [
        'Alterne a presença de preposição e o número do termo seguinte para verificar se o verbo vai para o plural ou fica no singular.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Compare VTD + SE (concorda) com VTI + SE (sempre 3ª pessoa do singular).',
    controls: [
      { id: 'preposicao', kind: 'toggle', label: 'Objeto com Preposição (VTI)', defaultValue: false },
      { id: 'plural', kind: 'toggle', label: 'Termo Seguinte no Plural', defaultValue: true }
    ],
    initialState: { preposicao: false, plural: true },
    computeScene: computeConcSandbox
  }
};
