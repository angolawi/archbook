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
  client: { gx: -4.2, gy: 0.4 },
  api: { gx: -1.4, gy: 0.4 },
  compiler: { gx: 1.4, gy: -1.4 },
  sonar: { gx: 1.4, gy: 1.6 },
  runtime: { gx: 3.8, gy: 0.4 }
};

function computeWebSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const apiStyle = String(state.apiStyle ?? 'rest-json');
  const execModel = String(state.execModel ?? 'compiled');
  const sonarGate = Boolean(state.sonarGate ?? true);

  const payloadEff = apiStyle === 'rest-json' || apiStyle === 'graphql' ? 'Compacto (JSON)' : 'Verboso (XML)';
  const execSpeed = execModel === 'compiled' ? 'Nativa (C/Binário)' : execModel === 'bytecode' ? 'JIT (Java/JVM)' : 'Interpretada (Python/JS)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'client', kind: 'client', label: 'Cliente Web / App', sublabel: apiStyle.toUpperCase(), pos: POS.client, tone: 'blue', status: 'healthy' },
    { id: 'api', kind: 'gateway', label: apiStyle === 'graphql' ? 'Endpoint GraphQL' : 'API REST', sublabel: payloadEff, pos: POS.api, tone: 'teal', status: 'healthy' },
    { id: 'compiler', kind: 'orchestrator', label: 'Tradutor / Build', sublabel: execSpeed, pos: POS.compiler, tone: 'violet', status: 'healthy' },
    { id: 'sonar', kind: 'database', label: 'SonarQube (SAST)', sublabel: sonarGate ? 'Quality Gate ativo' : 'Sem análise estática', pos: POS.sonar, tone: 'amber', status: sonarGate ? 'healthy' : 'warning' },
    { id: 'runtime', kind: 'server', label: 'Execução / CPU', sublabel: sonarGate ? 'Código validado' : 'Risco de defeito/SQLi', pos: POS.runtime, tone: 'green', status: sonarGate ? 'healthy' : 'overloaded' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-c-a', from: 'client', to: 'api', style: 'solid' },
    { id: 'e-a-cp', from: 'api', to: 'compiler', style: 'solid' },
    { id: 'e-a-s', from: 'api', to: 'sonar', style: sonarGate ? 'solid' : 'severed' },
    { id: 'e-cp-r', from: 'compiler', to: 'runtime', style: 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-web', edgeIds: ['e-c-a', 'e-a-cp', 'e-cp-r'], kind: sonarGate ? 'health' : 'fail', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'pay', label: 'Interoperabilidade', value: payloadEff, tone: payloadEff.startsWith('Compacto') ? 'good' : 'warn' },
    { id: 'exe', label: 'Modelo Execução', value: execSpeed, tone: 'neutral' },
    { id: 'sq', label: 'Qualidade SonarQube', value: sonarGate ? 'Aprovado' : 'Ignorado', tone: sonarGate ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const WEB_APIS_LANGUAGES_TRANSLATORS_DIAGRAM: LessonDiagramSpec = {
  slug: 'web-apis-languages-translators',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Web & APIs',
      title: '1. Interoperabilidade Web: HTML, XML, JSON, REST & GraphQL',
      summary: [
        'HTML estrutura apresentação na Web; XML e JSON serializam dados para integração entre sistemas.',
        'REST usa recursos (URIs) e verbos HTTP (GET/POST/PUT/DELETE); GraphQL expõe endpoint único com schema tipado onde o cliente especifica exatamente os campos desejados.'
      ],
      metrics: [
        { id: 'fmt', label: 'JSON vs XML', value: 'Leve vs Schema XSD', tone: 'neutral' },
        { id: 'api', label: 'REST vs GraphQL', value: 'Multi-endpoint vs Query única', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Browser / Mobile', sublabel: 'HTML + JSON / GraphQL', pos: POS.client, tone: 'blue', status: 'healthy' },
        { id: 'api', kind: 'gateway', label: 'REST / GraphQL', sublabel: 'Stateless HTTP/HTTPS', pos: POS.api, tone: 'teal', status: 'healthy' },
        { id: 'runtime', kind: 'server', label: 'Serviço Backend', sublabel: 'Serialização XML/JSON', pos: POS.runtime, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'api', style: 'solid' },
        { id: 'e2', from: 'api', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'TECHNIQUE',
      shortLabel: 'Paradigmas',
      title: '2. Linguagens (C, Java, JS, Python) & Paradigmas (POO vs Procedural)',
      summary: [
        'Programação Procedural (C) organiza código em funções, tipos elementares/estruturados e ponteiros; POO (Java, Python, JS) encapsula estado e comportamento em classes/objetos com herança, polimorfismo e sobrecarga.'
      ],
      metrics: [
        { id: 'proc', label: 'Procedural (C)', value: 'Funções + Ponteiros', tone: 'neutral' },
        { id: 'poo', label: 'POO (Java/Py/JS)', value: 'Encaps./Herança/Polimorf.', tone: 'good' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Procedural (C)', sublabel: 'Structs + Controle de Fluxo', pos: POS.client, tone: 'amber', status: 'healthy' },
        { id: 'api', kind: 'orchestrator', label: 'POO (Java/Python/JS)', sublabel: 'Classes + Polimorfismo', pos: POS.api, tone: 'violet', status: 'healthy' },
        { id: 'runtime', kind: 'server', label: 'Qualidade (SonarQube)', sublabel: 'Análise Estática + Hotspots', pos: POS.runtime, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'runtime', style: 'solid' },
        { id: 'e2', from: 'api', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'Tradutores',
      title: '3. Tradutores: Montadores, Compiladores, Ligadores & Interpretadores',
      summary: [
        'Montador (Assembler) traduz Assembly para código objeto; Compilador traduz linguagem de alto nível para código de máquina/bytecode; Ligador (Linker) resolve símbolos externos e une objetos/bibliotecas em executável; Interpretador executa instruções diretamente (ou via VM/JIT).'
      ],
      metrics: [
        { id: 'comp', label: 'Compilador + Linker', value: 'Código Objeto -> Executável', tone: 'good' },
        { id: 'interp', label: 'Interpretador / JIT', value: 'Execução Dinâmica / VM', tone: 'neutral' }
      ],
      nodes: [
        { id: 'client', kind: 'client', label: 'Código-Fonte', sublabel: 'C / Java / Python', pos: POS.client, tone: 'blue', status: 'healthy' },
        { id: 'compiler', kind: 'orchestrator', label: 'Compilador / Montador', sublabel: 'Léxica -> Sintática -> Objeto', pos: POS.api, tone: 'violet', status: 'healthy' },
        { id: 'runtime', kind: 'server', label: 'Linker / Interpretador', sublabel: 'Binário ligado ou VM/JIT', pos: POS.runtime, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'client', to: 'compiler', style: 'solid' },
        { id: 'e2', from: 'compiler', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Estilo de API, Modelo de Tradução & SonarQube',
      summary: [
        'Alterne o estilo de API (REST/GraphQL/XML), o modelo de tradução (compilado, bytecode JVM ou interpretado) e o Quality Gate do SonarQube.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Compare REST/GraphQL/XML, modelos de tradução e análise estática com SonarQube.',
    controls: [
      {
        id: 'apiStyle',
        kind: 'select',
        label: 'Formato / API',
        options: [
          { value: 'rest-json', label: 'REST + JSON' },
          { value: 'graphql', label: 'GraphQL + JSON' },
          { value: 'soap-xml', label: 'XML / SOAP' }
        ],
        defaultValue: 'rest-json'
      },
      {
        id: 'execModel',
        kind: 'select',
        label: 'Execução / Tradutor',
        options: [
          { value: 'compiled', label: 'Compilado + Linker (C)' },
          { value: 'bytecode', label: 'Bytecode + JIT (Java)' },
          { value: 'interpreted', label: 'Interpretado (Python/JS)' }
        ],
        defaultValue: 'compiled'
      },
      { id: 'sonarGate', kind: 'toggle', label: 'SonarQube Quality Gate Ativo', defaultValue: true }
    ],
    initialState: {
      apiStyle: 'rest-json',
      execModel: 'compiled',
      sonarGate: true
    },
    computeScene: computeWebSandbox
  }
};
