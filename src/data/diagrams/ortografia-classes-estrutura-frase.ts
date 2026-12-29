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
  suj: { gx: -3.5, gy: -1.1 },
  vrb: { gx: 0.0, gy: 0.0 },
  comp: { gx: 3.5, gy: -1.1 },
  acess: { gx: 0.0, gy: 1.9 }
};

function computeOrtoSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const prefixoIgual = Boolean(state.prefixoIgual ?? false);
  const posAcordo = Boolean(state.posAcordo ?? true);

  const regraHifen = prefixoIgual
    ? 'Letras iguais -> COM hífen (micro-ondas)'
    : 'Vogais diferentes -> SEM hífen (autoestima)';
  const trema = posAcordo ? 'Sem trema (linguiça) e sem acento em ditongo aberto paroxítono (ideia)' : 'Pré-Acordo (obsoleto)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'suj', kind: 'users', label: 'Prefixo + Radical', sublabel: prefixoIgual ? 'micro + ondas' : 'auto + estima', pos: POS.suj, tone: 'blue', status: 'healthy' },
    { id: 'vrb', kind: 'gateway', label: 'Acordo Ortográfico', sublabel: posAcordo ? 'Vigente (2009)' : 'Antigo', pos: POS.vrb, tone: 'teal', status: posAcordo ? 'healthy' : 'warning' },
    { id: 'comp', kind: 'server', label: 'Grafia Resultante', sublabel: prefixoIgual ? 'micro-ondas' : 'autoestima', pos: POS.comp, tone: 'green', status: 'healthy' }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'suj', to: 'vrb', style: 'solid' },
    { id: 'e2', from: 'vrb', to: 'comp', style: 'solid' }
  ];
  const flows: PacketFlowSpec[] = [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }];
  const metrics: MetricCardSpec[] = [
    { id: 'hif', label: 'Hífen', value: regraHifen, tone: 'good' },
    { id: 'ac', label: 'Acentuação', value: trema, tone: posAcordo ? 'good' : 'warn' }
  ];
  return { nodes, edges, flows, metrics };
}

export const ORTOGRAFIA_CLASSES_ESTRUTURA_FRASE_DIAGRAM: LessonDiagramSpec = {
  slug: 'ortografia-classes-estrutura-frase',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Ortografia',
      title: '1. Acordo Ortográfico: Acentuação, Hífen e Porquês',
      summary: [
        'O Acordo Ortográfico vigente eliminou o acento de ditongos abertos em paroxítonas (ideia, assembleia) e de hiatos repetidos (creem, voo).',
        'No hífen: letras iguais separam (micro-ondas); vogais diferentes juntam (autoestima); vogal + r/s dobra a consoante (minissaia).'
      ],
      metrics: [
        { id: 'ac', label: 'Paroxítonas', value: 'Sem éi/ói (ideia)', tone: 'good' },
        { id: 'hf', label: 'Hífen', value: 'Iguais separam', tone: 'neutral' }
      ],
      nodes: [
        { id: 'suj', kind: 'users', label: 'Acentuação', sublabel: 'Proparoxítonas sempre', pos: POS.suj, tone: 'blue', status: 'healthy' },
        { id: 'vrb', kind: 'gateway', label: 'Hífen (Base XV–XVI)', sublabel: 'Vogais iguais: micro-ondas', pos: POS.vrb, tone: 'teal', status: 'healthy' },
        { id: 'comp', kind: 'server', label: 'Porquês & Homônimos', sublabel: 'a fim / afim · mas / mais', pos: POS.comp, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'suj', to: 'vrb', style: 'solid' },
        { id: 'e2', from: 'vrb', to: 'comp', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'TECHNIQUE',
      shortLabel: 'Classes',
      title: '2. Classes de Palavras: Variáveis × Invariáveis',
      summary: [
        'Variáveis (substantivo, adjetivo, artigo, numeral, pronome, verbo) flexionam; invariáveis (advérbio, preposição, conjunção, interjeição) não flexionam.',
        'A mesma palavra pode mudar de classe conforme o contexto (ex.: "meio" adjetivo variável vs "meio" advérbio invariável).'
      ],
      metrics: [
        { id: 'var', label: 'Variáveis (6)', value: 'Flexionam (gênero/nº)', tone: 'good' },
        { id: 'inv', label: 'Invariáveis (4)', value: 'Adv., Prep., Conj., Interj.', tone: 'neutral' }
      ],
      nodes: [
        { id: 'suj', kind: 'users', label: 'Núcleo Nominal', sublabel: 'Substantivo + Determinantes', pos: POS.suj, tone: 'blue', status: 'healthy' },
        { id: 'vrb', kind: 'gateway', label: 'Núcleo Verbal', sublabel: 'Verbo + Advérbio', pos: POS.vrb, tone: 'violet', status: 'healthy' },
        { id: 'comp', kind: 'server', label: 'Conectivos', sublabel: 'Preposição & Conjunção', pos: POS.comp, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'suj', to: 'vrb', style: 'solid' },
        { id: 'e2', from: 'vrb', to: 'comp', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'Sintaxe Simples',
      title: '3. Estrutura da Frase: Termos Essenciais, Integrantes e Acessórios',
      summary: [
        'Essenciais: Sujeito e Predicado. Integrantes: Complementos verbais (OD/OI), Complemento Nominal e Agente da Passiva.',
        'Acessórios: Adjunto Adnominal, Adjunto Adverbial e Aposto (além do Vocativo, termo independente).'
      ],
      metrics: [
        { id: 'cn', label: 'CN vs AA', value: 'CN = paciente (nome abstrato)', tone: 'warn' },
        { id: 'suj', label: 'Ordem Direta', value: 'Sujeito + Verbo + Compl.', tone: 'good' }
      ],
      nodes: [
        { id: 'suj', kind: 'users', label: 'Sujeito', sublabel: 'Simples, Composto, Oculto, Indet.', pos: POS.suj, tone: 'blue', status: 'healthy' },
        { id: 'vrb', kind: 'gateway', label: 'Predicado', sublabel: 'Verbal, Nominal, Verbo-Nominal', pos: POS.vrb, tone: 'teal', status: 'healthy' },
        { id: 'comp', kind: 'server', label: 'Integrantes', sublabel: 'OD, OI, CN, Ag. Passiva', pos: POS.comp, tone: 'green', status: 'healthy' },
        { id: 'acess', kind: 'database', label: 'Acessórios', sublabel: 'Adj. Adnominal / Adverbial / Aposto', pos: POS.acess, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'suj', to: 'vrb', style: 'solid' },
        { id: 'e2', from: 'vrb', to: 'comp', style: 'solid' },
        { id: 'e3', from: 'vrb', to: 'acess', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Regras de Hífen e Acordo Ortográfico',
      summary: [
        'Alterne entre letras iguais/diferentes no encontro de prefixo + radical para observar a regra vigente do hífen.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Teste a regra do hífen com vogais iguais vs vogais diferentes no Acordo Ortográfico.',
    controls: [
      { id: 'prefixoIgual', kind: 'toggle', label: 'Letras Iguais (micro + ondas)', defaultValue: false },
      { id: 'posAcordo', kind: 'toggle', label: 'Acordo Ortográfico Vigente', defaultValue: true }
    ],
    initialState: { prefixoIgual: false, posAcordo: true },
    computeScene: computeOrtoSandbox
  }
};
