import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'SAST Bloqueante no PR vs Informativo',
      strengths: 'Gate bloqueante impede que falhas críticas cheguem à main; informativo evita travar entregas por falsos positivos.',
      weaknesses: 'Regras mal calibradas em modo bloqueante geram bypass.',
      bestFor: 'Bloquear severidade Crítica/Alta de alta confiança e alertar o restante.'
    },
    {
      approach: 'LLM Corporativo Isolado vs API Pública',
      strengths: 'Tenant privado com zero-data-retention protege dados institucionais.',
      weaknesses: 'Custo e operação maiores que SaaS público.',
      bestFor: 'Obrigatório para dados sensíveis e código proprietário.'
    }
  ],
  failureModes: [
    {
      name: 'Exposição via Shadow AI',
      symptom: 'Servidores colam dados sigilosos em chatbots públicos.',
      mitigation: 'Disponibilizar LLM corporativo, aplicar DLP e treinar equipes.'
    },
    {
      name: 'Excessive Agency em Agentes',
      symptom: 'Agente manipulado por prompt injection executa ação destrutiva.',
      mitigation: 'Menor privilégio em tools e confirmação humana para ações críticas.'
    }
  ],
  codeExample: {
    title: 'Workflow GitHub Actions com CodeQL SAST & Política de Guardrail IA',
    summary: 'Pipeline DevSecOps integrando análise semântica CodeQL (SSDF PW.7).'
  },
  quiz: {
    'appsec-sast-codeql': {
      question: 'Sobre ferramentas SAST como SonarQube e CodeQL em pipelines DevSecOps, é correto afirmar que:',
      options: [
        'Operam exclusivamente em tempo de execução simulando ataques HTTP (caixa preta)',
        'Analisam código-fonte de forma estática sem executar a aplicação, identificando fluxos de dados vulneráveis ainda no Pull Request',
        'Substituem completamente testes de penetração e controle de acesso em nuvem',
        'Funcionam apenas para linguagens não compiladas como HTML'
      ],
      explanation: 'SAST realiza análise estática (caixa branca) sobre o código-fonte sem executá-lo.'
    },
    'appsec-ssdf-groups': {
      question: 'No NIST SP 800-218 (SSDF v1.1), as práticas de desenvolvimento seguro de software são organizadas em quatro grupos principais:',
      options: [
        'Plan, Do, Check, Act',
        'Prepare the Organization (PO), Protect the Software (PS), Produce Well-Secured Software (PW) e Respond to Vulnerabilities (RV)',
        'Identify, Protect, Detect, Respond',
        'Confidentiality, Integrity, Availability, Non-repudiation'
      ],
      explanation: 'Os 4 grupos do SSDF são PO, PS, PW e RV; o 800-218A estende para GenAI.'
    },
    'appsec-ai-rmf-functions': {
      question: 'Quais são as quatro funções centrais do NIST AI Risk Management Framework (AI RMF 1.0 — NIST AI 100-1)?',
      options: [
        'Govern, Map, Measure e Manage',
        'Train, Deploy, Retrain e Retire',
        'Prevent, Detect, Contain e Recover',
        'Prompt, Fine-tune, Quantize e Serve'
      ],
      explanation: 'O AI RMF estrutura a gestão de riscos de IA em Govern, Map, Measure e Manage.'
    },
    'appsec-llm-prompt-injection': {
      question: 'Qual técnica mitiga o risco de "Excessive Agency" quando um LLM tem acesso a ferramentas (tools/APIs) internas?',
      options: [
        'Conceder permissão de administrador ao agente para evitar erros de autorização',
        'Aplicar princípio do menor privilégio nas tools, validação determinística de entradas/saídas e confirmação humana para ações críticas',
        'Desabilitar logs de auditoria para melhorar a latência do modelo',
        'Permitir que o usuário escreva SQL diretamente no prompt'
      ],
      explanation: 'Restringir escopo das tools e exigir aprovação humana evita danos por prompt injection.'
    },
    'appsec-sdl-clasp': {
      question: 'Qual é a principal característica do OWASP CLASP em relação a modelos tradicionais pesados de ciclo de vida?',
      options: [
        'É um conjunto leve de atividades de segurança centradas em papéis (roles) integráveis a diferentes processos de desenvolvimento',
        'É um protocolo criptográfico pós-quântico para troca de chaves',
        'Exige que apenas a equipe de infraestrutura realize testes de segurança após o deploy',
        'Aplica-se exclusivamente a bancos de dados NoSQL'
      ],
      explanation: 'CLASP fornece atividades práticas mapeadas por papéis fáceis de adotar incrementalmente.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Um órgão público deseja adotar um assistente baseado em LLM conectado a documentos internos (RAG). Quais controles você exigiria com base no NIST AI RMF e SSDF?',
      strongAnswerHint: 'Govern/Map, tenant privado, ACLs no índice vetorial, sanitização contra indirect prompt injection, DLP, menor privilégio em tools e red teaming.'
    }
  ],
  furtherReadingNotes: [
    'Práticas PO, PS, PW e RV para software seguro.',
    'Framework de governança e gestão de riscos de IA.'
  ]
};
