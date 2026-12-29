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
    title: 'GitHub Actions com CodeQL SAST & Validador de Guardrail RAG (Python/YAML)',
    summary: 'Pipeline CodeQL no GitHub Enterprise (SSDF PW.7) com bloqueio de merge em vulnerabilidades críticas.'
  },
  quiz: {
    'appsec-fgv-1': {
      question: 'Em um banco, um desenvolvedor criou um endpoint REST `/api/v1/extratos/{idConta}` que valida apenas se o token JWT é autêntico, sem verificar se a conta solicitada pertence ao usuário autenticado. Um atacante altera o parâmetro `idConta` e acessa extratos de terceiros. No OWASP Top 10 (2021), essa falha clássica enquadra-se em:',
      options: [
        'A10 — Server-Side Request Forgery (SSRF)',
        'A01 — Broken Access Control (IDOR/BOLA)',
        'A06 — Vulnerable and Outdated Components',
        'A02 — Cryptographic Failures',
        'A09 — Security Logging and Monitoring Failures'
      ],
      explanation: 'Permitir que usuário autenticado acesse recursos de outro alterando o identificador (IDOR/BOLA) é Broken Access Control (A01).'
    },
    'appsec-fgv-2': {
      question: 'Ao configurar o GitHub Enterprise para elevar a maturidade de AppSec conforme o NIST SP 800-218 (SSDF), a equipe habilita uma ferramenta que transforma o código-fonte em um banco de dados relacional consultável para rastrear fluxos de dados não sanitizados (taint analysis) desde a requisição HTTP até a query SQL. Essa ferramenta e técnica correspondem, respectivamente, a:',
      options: [
        'OWASP ZAP e DAST (análise dinâmica)',
        'CodeQL e SAST (análise estática)',
        'WAF e virtual patching',
        'NDR e inspeção de pacotes',
        'HSM e geração de chaves'
      ],
      explanation: 'CodeQL realiza análise estática semântica (SAST) modelando o código como dados para rastrear fluxos entre sources e sinks.'
    },
    'appsec-fgv-3': {
      question: 'Uma instituição financeira implantou um assistente baseado em IA Generativa conectado via RAG a uma base de e-mails recebidos de clientes externos e integrado a uma API interna de abertura de chamados. Um cliente envia um e-mail contendo instruções ocultas em texto branco que induzem o modelo a consultar dados de outros clientes e enviá-los na resposta. Esse ataque caracteriza:',
      options: [
        'Buffer Overflow em pilha',
        'Indirect Prompt Injection combinada com falha de controle de acesso / Excessive Agency',
        'ARP Spoofing na camada de enlace',
        'Colisão de hash SHA-3',
        'Ataque de canal lateral por consumo elétrico'
      ],
      explanation: 'Instruções maliciosas embutidas em documentos recuperados pelo RAG configuram Indirect Prompt Injection (OWASP LLM01).'
    },
    'appsec-fgv-4': {
      question: 'Um comitê técnico adota o NIST AI 100-1 (AI RMF) para governar modelos de IA utilizados na análise de crédito e prevenção à fraude. A atividade de executar red teaming no modelo para quantificar robustez contra prompts adversariais, viés e risco de vazamento de dados de treino enquadra-se primariamente na função:',
      options: ['MEASURE', 'GOVERN', 'ARCHIVE', 'DELETE', 'ROUTING'],
      explanation: 'No AI RMF, MEASURE avalia e testa métricas quantitativas/qualitativas (incluindo red teaming).'
    },
    'appsec-fgv-5': {
      question: 'Para evitar que desenvolvedores enviem acidentalmente chaves de API ou tokens privados para repositórios no GitHub Enterprise, qual mecanismo atua preventivamente no momento do `git push`, bloqueando o envio antes que o segredo seja persistido no histórico?',
      options: [
        'Secret Scanning com Push Protection',
        'DAST após o deploy em produção',
        'SNMP Trap',
        'DHCP Snooping',
        'AES-ECB'
      ],
      explanation: 'O Push Protection do Secret Scanning intercepta segredos no momento do push antes de entrarem no repositório.'
    },
    'appsec-ceb-1': {
      question: '[CEBRASPE] Ferramentas SAST (Static Application Security Testing), como SonarQube e CodeQL, analisam o código-fonte de forma estática sem exigir a execução da aplicação em runtime.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. SAST é análise estática (caixa branca), diferente de DAST.'
    },
    'appsec-ceb-2': {
      question: '[CEBRASPE] O modelo OWASP CLASP caracteriza-se por organizar atividades práticas e leves de segurança de software distribuídas por papéis (roles) da equipe de desenvolvimento.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. CLASP é centrado em papéis para facilitar adoção incremental.'
    },
    'appsec-ceb-3': {
      question: '[CEBRASPE] No Microsoft SDL (Security Development Lifecycle), a modelagem de ameaças (Threat Modeling) é executada exclusivamente após a publicação do sistema em produção.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. A modelagem de ameaças ocorre na fase de Design (antes da codificação).'
    },
    'appsec-ceb-4': {
      question: '[CEBRASPE] O NIST SP 800-218 (SSDF v1.1) estrutura suas práticas em quatro grupos: Prepare the Organization (PO), Protect the Software (PS), Produce Well-Secured Software (PW) e Respond to Vulnerabilities (RV).',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Esses são os 4 grupos de práticas do SSDF.'
    },
    'appsec-ceb-5': {
      question: '[CEBRASPE] O NIST SP 800-218A estende o SSDF com práticas específicas para o desenvolvimento e uso seguro de modelos fundacionais e sistemas de IA Generativa.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. O 800-218A adapta o SSDF aos riscos de dados de treino, alinhamento e GenAI.'
    },
    'appsec-ceb-6': {
      question: '[CEBRASPE] As quatro funções centrais do NIST AI Risk Management Framework (NIST AI 100-1) são Govern, Map, Measure e Manage.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Essas 4 funções formam o núcleo contínuo do AI RMF 1.0.'
    },
    'appsec-ceb-7': {
      question: '[CEBRASPE] A utilização de RAG (Retrieval-Augmented Generation) elimina por completo a necessidade de controle de acesso sobre documentos indexados, pois o LLM filtra automaticamente informações confidenciais.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O índice vetorial do RAG deve respeitar as ACLs do usuário solicitante.'
    },
    'appsec-ceb-8': {
      question: '[CEBRASPE] O risco de Excessive Agency em agentes de IA é mitigado aplicando o princípio do menor privilégio às ferramentas (tools) integradas e exigindo confirmação humana para ações críticas.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Restringir escopo de tools e usar human-in-the-loop evita ações destrutivas.'
    },
    'appsec-ceb-9': {
      question: '[CEBRASPE] Quality Gates do SonarQube permitem bloquear automaticamente a integração de código quando novas vulnerabilidades críticas ou falhas de cobertura são introduzidas.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Quality Gates automatizam critérios objetivos no pipeline CI.'
    },
    'appsec-ceb-10': {
      question: '[CEBRASPE] Enviar minutas contratuais sigilosas ou dados pessoais de clientes para chatbots públicos gratuitos sem contrato de zero retenção é prática segura desde que o acesso ocorra via HTTPS.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. HTTPS protege apenas o trânsito; o provedor público pode reter e treinar com os prompts.'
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
