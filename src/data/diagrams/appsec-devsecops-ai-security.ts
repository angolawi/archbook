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
  dev: { gx: -4.2, gy: 0.4 },
  sast: { gx: -1.4, gy: -1.4 },
  ssdf: { gx: -1.4, gy: 1.6 },
  llm: { gx: 1.6, gy: 0.4 },
  guardrail: { gx: 4.0, gy: 0.4 }
};

function computeAppSecSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const sastGate = Boolean(state.sastGate ?? true);
  const aiGuardrails = Boolean(state.aiGuardrails ?? true);
  const dataDlp = Boolean(state.dataDlp ?? true);

  const vulnLeak = !sastGate ? 'Alto' : 'Baixo';
  const promptRisk = aiGuardrails ? 'Mitigado' : 'Exposto (LLM01)';
  const piiLeak = dataDlp ? 'Bloqueado' : 'Vazamento (LLM02)';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'dev',
      kind: 'client',
      label: 'Código / GitHub Ent.',
      sublabel: 'PRs + Dependências',
      pos: POS.dev,
      tone: 'blue',
      status: 'healthy'
    },
    {
      id: 'sast',
      kind: 'orchestrator',
      label: 'SAST (CodeQL/Sonar)',
      sublabel: sastGate ? 'Gate bloqueante ativo' : 'Apenas informativo',
      pos: POS.sast,
      tone: 'amber',
      status: sastGate ? 'healthy' : 'warning'
    },
    {
      id: 'ssdf',
      kind: 'database',
      label: 'SSDF (800-218/218A)',
      sublabel: 'PO / PS / PW / RV',
      pos: POS.ssdf,
      tone: 'teal',
      status: 'healthy'
    },
    {
      id: 'llm',
      kind: 'server',
      label: 'Modelo GenAI / RAG',
      sublabel: aiGuardrails ? 'Sandboxed + Least Priv' : 'Acesso irrestrito a tools',
      pos: POS.llm,
      tone: 'violet',
      status: aiGuardrails ? 'healthy' : 'overloaded'
    },
    {
      id: 'guardrail',
      kind: 'gateway',
      label: 'AI Guardrail & DLP',
      sublabel: dataDlp ? 'PII/Segredos redigidos' : 'Sem filtro de saída',
      pos: POS.guardrail,
      tone: 'green',
      status: dataDlp ? 'healthy' : 'down'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-d-s', from: 'dev', to: 'sast', style: 'solid' },
    { id: 'e-d-ss', from: 'dev', to: 'ssdf', style: 'dashed' },
    { id: 'e-s-l', from: 'sast', to: 'llm', style: sastGate ? 'solid' : 'dashed' },
    { id: 'e-l-g', from: 'llm', to: 'guardrail', style: dataDlp ? 'solid' : 'severed' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-sec',
      edgeIds: ['e-d-s', 'e-s-l', 'e-l-g'],
      kind: sastGate && aiGuardrails && dataDlp ? 'health' : 'fail',
      ratePerSec: 1.4
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'appsec', label: 'Risco AppSec', value: vulnLeak, tone: vulnLeak === 'Baixo' ? 'good' : 'bad' },
    { id: 'prompt', label: 'Prompt Injection', value: promptRisk, tone: aiGuardrails ? 'good' : 'bad' },
    { id: 'pii', label: 'Dados Institucionais', value: piiLeak, tone: dataDlp ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const APPSEC_DEVSECOPS_AI_SECURITY_DIAGRAM: LessonDiagramSpec = {
  slug: 'appsec-devsecops-ai-security',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'SDL & CLASP',
      title: '1. Desenvolvimento Seguro: SDL, CLASP & OWASP Top 10',
      summary: [
        'Microsoft SDL e OWASP CLASP antecipam falhas do OWASP Top 10 (Broken Access Control, Injection, Insecure Design) desde o design.'
      ],
      metrics: [
        { id: 'owasp', label: 'OWASP #1 (2021)', value: 'Broken Access Control', tone: 'warn' },
        { id: 'cost', label: 'Custo Correção', value: '10x menor no Design', tone: 'good' }
      ],
      nodes: [
        { id: 'dev', kind: 'client', label: 'Requisitos & Design', sublabel: 'Threat Modeling (STRIDE)', pos: POS.dev, tone: 'blue', status: 'healthy' },
        { id: 'sast', kind: 'orchestrator', label: 'Implementação', sublabel: 'Secure Coding + Code Review', pos: POS.sast, tone: 'amber', status: 'healthy' },
        { id: 'guardrail', kind: 'gateway', label: 'Verificação & Release', sublabel: 'DAST + Pentest + Resposta', pos: POS.guardrail, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'dev', to: 'sast', style: 'solid' },
        { id: 'e2', from: 'sast', to: 'guardrail', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: 'SAST & CodeQL',
      title: '2. SAST: SonarQube, GitHub Enterprise & CodeQL',
      summary: [
        'SAST analisa código-fonte sem executá-lo. SonarQube aplica Quality Gates; GitHub Enterprise integra Secret Scanning, Dependabot e CodeQL (queries sobre AST/dataflow).'
      ],
      metrics: [
        { id: 'sast', label: 'SAST', value: 'Caixa Branca / Estática', tone: 'neutral' },
        { id: 'codeql', label: 'CodeQL', value: 'Código como Dados', tone: 'good' }
      ],
      nodes: [
        { id: 'dev', kind: 'client', label: 'Pull Request', sublabel: 'GitHub Enterprise', pos: POS.dev, tone: 'blue', status: 'healthy' },
        { id: 'sast', kind: 'orchestrator', label: 'CodeQL + SonarQube', sublabel: 'Dataflow + Taint Analysis', pos: POS.sast, tone: 'amber', status: 'healthy' },
        { id: 'guardrail', kind: 'gateway', label: 'Branch Protection', sublabel: 'Bloqueia merge crítico', pos: POS.guardrail, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'dev', to: 'sast', style: 'solid' },
        { id: 'e2', from: 'sast', to: 'guardrail', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'SSDF 800-218',
      title: '3. NIST SP 800-218 (SSDF v1.1) & 800-218A (GenAI)',
      summary: [
        'O SSDF organiza práticas em PO (Prepare), PS (Protect), PW (Produce) e RV (Respond). O 800-218A estende para modelos fundacionais/GenAI.'
      ],
      metrics: [
        { id: 'ssdf', label: 'Grupos SSDF', value: 'PO / PS / PW / RV', tone: 'good' },
        { id: 'genai', label: '800-218A', value: 'GenAI & Foundation Models', tone: 'neutral' }
      ],
      nodes: [
        { id: 'ssdf', kind: 'database', label: 'PO & PS', sublabel: 'Cultura + Proteção Repo/Build', pos: POS.dev, tone: 'teal', status: 'healthy' },
        { id: 'sast', kind: 'orchestrator', label: 'PW (Produce)', sublabel: 'SBOM + Testes + Defaults seguros', pos: POS.sast, tone: 'amber', status: 'healthy' },
        { id: 'guardrail', kind: 'gateway', label: 'RV (Respond)', sublabel: 'Triagem + Causa Raiz', pos: POS.guardrail, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ssdf', to: 'sast', style: 'solid' },
        { id: 'e2', from: 'sast', to: 'guardrail', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'PROBLEM',
      shortLabel: 'Ameaças IA',
      title: '4. Ameaças Específicas a Sistemas de IA & LLMs',
      summary: [
        'LLMs sofrem com Prompt Injection (direta/indireta via RAG), Data Poisoning, vazamento de dados institucionais/PII e Excessive Agency.'
      ],
      callout: {
        kind: 'warn',
        label: 'Atenção RAG',
        text: 'Nunca confie em dados não sanitizados recuperados por RAG: documentos externos podem conter Prompt Injection indireta.'
      },
      metrics: [
        { id: 'llm01', label: 'OWASP LLM01', value: 'Prompt Injection', tone: 'bad' },
        { id: 'leak', label: 'Risco Corporativo', value: 'Vazamento em Prompts', tone: 'bad' }
      ],
      nodes: [
        { id: 'dev', kind: 'users', label: 'Input / Doc RAG', sublabel: 'Instrução maliciosa oculta', pos: POS.dev, tone: 'rose', status: 'warning' },
        { id: 'llm', kind: 'server', label: 'LLM sem Guardrail', sublabel: 'Executa tool privilegiada', pos: POS.llm, tone: 'violet', status: 'overloaded' },
        { id: 'guardrail', kind: 'database', label: 'Dados Sensíveis', sublabel: 'Exfiltração via resposta', pos: POS.guardrail, tone: 'rose', status: 'down' }
      ],
      edges: [
        { id: 'e1', from: 'dev', to: 'llm', style: 'solid' },
        { id: 'e2', from: 'llm', to: 'guardrail', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'fail', ratePerSec: 1.5 }]
    },
    {
      step: 5,
      badge: 'SOLUTION',
      shortLabel: 'AI RMF',
      title: '5. Governança de IA: NIST AI 100-1 (AI RMF)',
      summary: [
        'O NIST AI RMF estrutura a gestão de riscos de IA em 4 funções: GOVERN (políticas), MAP (contexto), MEASURE (métricas/red teaming) e MANAGE (mitigação e monitoramento).'
      ],
      metrics: [
        { id: 'rmf', label: 'AI RMF 1.0', value: 'Govern/Map/Measure/Manage', tone: 'good' },
        { id: 'dlp', label: 'Proteção Dados', value: 'DLP + Tenant Isolado', tone: 'good' }
      ],
      nodes: [
        { id: 'ssdf', kind: 'gateway', label: 'GOVERN & MAP', sublabel: 'Política de uso + Inventário IA', pos: POS.dev, tone: 'teal', status: 'healthy' },
        { id: 'llm', kind: 'orchestrator', label: 'MEASURE', sublabel: 'Red Teaming IA + Eval', pos: POS.llm, tone: 'violet', status: 'healthy' },
        { id: 'guardrail', kind: 'server', label: 'MANAGE', sublabel: 'Guardrails + DLP + Auditoria', pos: POS.guardrail, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ssdf', to: 'llm', style: 'solid' },
        { id: 'e2', from: 'llm', to: 'guardrail', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 6,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '6. Sandbox: Pipeline SAST & Guardrails de IA Generativa',
      summary: [
        'Ative ou desative o gate SAST, os guardrails contra Prompt Injection e o DLP institucional para observar a postura de segurança.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Combine SAST bloqueante, guardrails de agente e DLP para proteger aplicações e IA Generativa.',
    controls: [
      { id: 'sastGate', kind: 'toggle', label: 'Gate SAST Bloqueante (CodeQL/Sonar)', defaultValue: true },
      { id: 'aiGuardrails', kind: 'toggle', label: 'Guardrails Anti-Injection & Least Priv', defaultValue: true },
      { id: 'dataDlp', kind: 'toggle', label: 'DLP para Dados Institucionais', defaultValue: true }
    ],
    initialState: {
      sastGate: true,
      aiGuardrails: true,
      dataDlp: true
    },
    computeScene: computeAppSecSandbox
  }
};
