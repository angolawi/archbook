import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "SAST Bloqueante no PR vs Informativo",
      "strengths": "Gate bloqueante impede que falhas críticas cheguem à main; informativo evita travar entregas por falsos positivos.",
      "weaknesses": "Regras mal calibradas em modo bloqueante geram bypass.",
      "bestFor": "Bloquear severidade Crítica/Alta de alta confiança e alertar o restante."
    },
    {
      "approach": "LLM Corporativo Isolado vs API Pública",
      "strengths": "Tenant privado com zero-data-retention protege dados institucionais.",
      "weaknesses": "Custo e operação maiores que SaaS público.",
      "bestFor": "Obrigatório para dados sensíveis e código proprietário."
    }
  ],
  "failureModes": [
    {
      "name": "Exposição via Shadow AI",
      "symptom": "Servidores colam dados sigilosos em chatbots públicos.",
      "mitigation": "Disponibilizar LLM corporativo, aplicar DLP e treinar equipes."
    },
    {
      "name": "Excessive Agency em Agentes",
      "symptom": "Agente manipulado por prompt injection executa ação destrutiva.",
      "mitigation": "Menor privilégio em tools e confirmação humana para ações críticas."
    }
  ],
  "codeExample": {
    "title": "GitHub Actions com CodeQL SAST & Validador de Guardrail RAG (Python/YAML)",
    "summary": "Pipeline CodeQL no GitHub Enterprise (SSDF PW.7) com bloqueio de merge em vulnerabilidades críticas."
  },
  "quiz": {
    "appsec-fgv-1": {
      "question": "Em um banco, um desenvolvedor criou um endpoint REST `/api/v1/extratos/{idConta}` que valida apenas se o token JWT é autêntico, sem verificar se a conta solicitada pertence ao usuário autenticado. Um atacante altera o parâmetro `idConta` e acessa extratos de terceiros. No OWASP Top 10 (2021), essa falha clássica enquadra-se em:",
      "options": [
        "A10 — Server-Side Request Forgery (SSRF)",
        "A01 — Broken Access Control (IDOR/BOLA)",
        "A06 — Vulnerable and Outdated Components",
        "A02 — Cryptographic Failures",
        "A09 — Security Logging and Monitoring Failures"
      ],
      "explanation": "Permitir que um usuário autenticado acesse recursos de outro alterando o identificador (IDOR/BOLA) é o exemplo clássico de Broken Access Control (A01)."
    },
    "appsec-fgv-2": {
      "question": "Ao configurar o GitHub Enterprise para elevar a maturidade de AppSec conforme o NIST SP 800-218 (SSDF), a equipe habilita uma ferramenta que transforma o código-fonte em um banco de dados relacional consultável para rastrear fluxos de dados não sanitizados (taint analysis) desde a requisição HTTP até a query SQL. Essa ferramenta e técnica correspondem, respectivamente, a:",
      "options": [
        "CodeQL e SAST (análise estática semântica sobre AST, CFG e DFG)",
        "OWASP ZAP e DAST (análise dinâmica sobre a aplicação em execução)",
        "Dependabot e SCA (inventário exclusivo de bibliotecas de terceiros)",
        "WAF em produção (filtragem reativa de requisições HTTP na borda)",
        "Secret Scanning (varredura de credenciais literais no histórico Git)"
      ],
      "explanation": "O CodeQL realiza análise estática semântica (SAST) modelando o código como dados para rastrear fluxos entre sources e sinks."
    },
    "appsec-fgv-3": {
      "question": "Uma instituição financeira implantou um assistente baseado em IA Generativa conectado via RAG a uma base de e-mails recebidos de clientes externos e integrado a uma API interna de abertura de chamados. Um cliente envia um e-mail contendo instruções ocultas em texto branco que induzem o modelo a consultar dados de outros clientes e enviá-los na resposta. Esse ataque caracteriza:",
      "options": [
        "Model Denial of Service por consumo excessivo de tokens em janela longa",
        "Training Data Poisoning exclusivo na etapa de pré-treino do modelo base",
        "Insecure Output Handling sem conexão com ferramentas ou permissões",
        "Indirect Prompt Injection combinada com falha de controle de acesso e Excessive Agency",
        "Supply Chain Vulnerability por uso de biblioteca open-source desatualizada"
      ],
      "explanation": "Instruções maliciosas embutidas em documentos recuperados pelo RAG configuram Indirect Prompt Injection (OWASP LLM01)."
    },
    "appsec-fgv-4": {
      "question": "Um comitê técnico adota o NIST AI 100-1 (AI RMF) para governar modelos de IA utilizados na análise de crédito e prevenção à fraude. A atividade de executar red teaming no modelo para quantificar robustez contra prompts adversariais, viés e risco de vazamento de dados de treino enquadra-se primariamente na função:",
      "options": [
        "GOVERN — definição inicial de políticas e papéis de responsabilidade",
        "MAP — identificação de contexto de uso, partes interessadas e riscos potenciais",
        "MEASURE — avaliação, benchmarking e monitoramento quantitativo de métricas e vieses",
        "MANAGE — priorização e execução de planos de tratamento após a medição",
        "PROTECT — implementação técnica de controles criptográficos no perímetro"
      ],
      "explanation": "No AI RMF, GOVERN define políticas/papéis, MAP contextualiza riscos, MEASURE avalia/testa métricas quantitativas e qualitativas e MANAGE aplica mitigações."
    },
    "appsec-fgv-5": {
      "question": "Para evitar que desenvolvedores enviem acidentalmente chaves de API ou tokens privados para repositórios no GitHub Enterprise, qual mecanismo atua preventivamente no momento do `git push`, bloqueando o envio antes que o segredo seja persistido no histórico?",
      "options": [
        "DAST agendado semanalmente após a implantação em ambiente de produção",
        "SAST tradicional executado somente na etapa de homologação (QA)",
        "SCA com geração de SBOM para bibliotecas open-source externas",
        "Quality Gate de cobertura de testes unitários no SonarQube",
        "Secret Scanning com Push Protection integrado ao repositório Git"
      ],
      "explanation": "O Push Protection do Secret Scanning intercepta segredos detectados no momento do push antes de entrarem no repositório."
    },
    "appsec-ceb-1": {
      "question": "[CEBRASPE] Ferramentas SAST (Static Application Security Testing), como SonarQube e CodeQL, analisam o código-fonte de forma estática sem exigir a execução da aplicação em runtime.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. SAST é análise estática (caixa branca) sobre código-fonte/bytecode, diferente de DAST."
    },
    "appsec-ceb-2": {
      "question": "[CEBRASPE] O modelo OWASP CLASP distingue-se do Microsoft SDL por impedir a participação de arquitetos e engenheiros de segurança nas etapas de requisitos e codificação.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O OWASP CLASP organiza atividades práticas e baseadas em papéis (incluindo arquitetos, desenvolvedores e testadores) ao longo de todo o ciclo de desenvolvimento."
    },
    "appsec-ceb-3": {
      "question": "[CEBRASPE] No Microsoft SDL (Security Development Lifecycle), a modelagem de ameaças (Threat Modeling) é executada exclusivamente após a publicação do sistema em produção.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. A modelagem de ameaças ocorre na fase de Design (antes da codificação) para corrigir falhas arquiteturais cedo."
    },
    "appsec-ceb-4": {
      "question": "[CEBRASPE] O NIST SP 800-218 (SSDF v1.1) estrutura suas práticas em quatro grupos: Prepare the Organization (PO), Protect the Software (PS), Produce Well-Secured Software (PW) e Respond to Vulnerabilities (RV).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Esses são exatamente os 4 grupos de práticas do SSDF."
    },
    "appsec-ceb-5": {
      "question": "[CEBRASPE] O NIST SP 800-218A estende o SSDF com práticas específicas para o desenvolvimento e uso seguro de modelos fundacionais e sistemas de IA Generativa.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. O 800-218A adapta o SSDF aos riscos de dados de treino, alinhamento e avaliação de GenAI."
    },
    "appsec-ceb-6": {
      "question": "[CEBRASPE] As quatro funções centrais do NIST AI Risk Management Framework (NIST AI 100-1) são Govern, Map, Measure e Manage.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Essas 4 funções formam o núcleo contínuo do AI RMF 1.0."
    },
    "appsec-ceb-7": {
      "question": "[CEBRASPE] A utilização de RAG (Retrieval-Augmented Generation) elimina por completo a necessidade de controle de acesso sobre documentos indexados, pois o LLM filtra automaticamente informações confidenciais.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O índice vetorial do RAG deve respeitar as ACLs do usuário solicitante; caso contrário, o LLM pode expor documentos restritos."
    },
    "appsec-ceb-8": {
      "question": "[CEBRASPE] O risco de Excessive Agency em agentes de IA é mitigado aplicando o princípio do menor privilégio às ferramentas (tools) integradas e exigindo confirmação humana para ações críticas.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Restringir escopo de tools e usar human-in-the-loop impede que manipulações de prompt executem ações destrutivas."
    },
    "appsec-ceb-9": {
      "question": "[CEBRASPE] Quality Gates no SonarQube garantem por si sós a detecção de falhas lógicas de autorização em tempo de execução sem necessidade de testes dinâmicos (DAST) ou revisão de regras de negócio.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Quality Gates do SonarQube automatizam critérios estáticos (SAST/cobertura/dívida), mas não substituem DAST nem testes de lógica de negócio/autorização."
    },
    "appsec-ceb-10": {
      "question": "[CEBRASPE] Enviar minutas contratuais sigilosas ou dados pessoais de clientes para chatbots públicos gratuitos sem contrato de zero retenção é prática segura desde que o acesso ocorra via HTTPS.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. HTTPS protege apenas o trânsito; o provedor público pode reter e usar os prompts para treinamento, configurando vazamento de dados (Shadow AI)."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Um órgão público deseja adotar um assistente baseado em LLM conectado a documentos internos (RAG). Quais controles você exigiria com base no NIST AI RMF e SSDF?",
      "strongAnswerHint": "Governança e classificação de dados (Govern/Map), tenant privado sem retenção para treino, ACLs propagadas no índice vetorial (evitar vazamento cross-user), sanitização contra indirect prompt injection, DLP na saída, menor privilégio em tools e monitoramento/red teaming contínuo (Measure/Manage)."
    }
  ],
  "furtherReadingNotes": [
    "Práticas PO, PS, PW e RV para software seguro.",
    "Framework de governança e gestão de riscos de IA."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "AppSec (Segurança de Aplicações), DevSecOps e Segurança de IA resolvem a falha estrutural de testar segurança apenas após o sistema ir para produção, incorporando verificações automatizadas no ciclo de desenvolvimento (Shift-Left) e governando ameaças inéditas de Grandes Modelos de Linguagem (LLMs) e IA Generativa.",
      "keyPoints": [
        "Custo da correção tardia: corrigir uma falha de design ou acesso em produção custa ordens de grandeza mais caro (e envolve risco de incidente) do que detectá-la na modelagem de ameaças ou no Pull Request.",
        "Desenvolvimento Seguro & DevSecOps: integra requisitos de segurança, análise de código (SAST), composição de dependências (SCA), segredos e testes dinâmicos (DAST) como gates contínuos do pipeline CI/CD.",
        "Segurança de IA / GenAI: protege modelos, pipelines de treino/fine-tuning, bases vetoriais (RAG) e dados institucionais contra manipulação de prompts, envenenamento e vazamento de informações."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: SDL, CLASP, SAST/CodeQL, SSDF & AI RMF",
      "summary": "Como ferramentas estáticas analisam grafos de fluxo de dados (AST/taint analysis) e como os frameworks do NIST estruturam o desenvolvimento seguro e a governança de IA.",
      "keyPoints": [
        "Microsoft SDL (Security Development Lifecycle): processo prescritivo em 7 etapas (Treinamento, Requisitos, Design com Threat Modeling STRIDE e redução de superfície, Implementação com funções seguras, Verificação com SAST/DAST/fuzzing, Release com plano de resposta e Response).",
        "OWASP CLASP (Comprehensive, Lightweight Application Security Process): conjunto modular e leve de 24 atividades de segurança organizadas por papéis (Arquiteto, Desenvolvedor, QA, Gerente de Projeto), facilitando adoção incremental.",
        "OWASP Top 10 (2021): A01 Broken Access Control (#1 — falha de autorização vertical/horizontal como IDOR/BOLA), A02 Cryptographic Failures, A03 Injection (SQLi, XSS, Command Injection), A04 Insecure Design, A05 Security Misconfiguration, A06 Vulnerable and Outdated Components, A07 Identification and Authentication Failures, A08 Software and Data Integrity Failures, A09 Security Logging and Monitoring Failures, A10 SSRF (Server-Side Request Forgery).",
        "SAST (Static Application Security Testing): analisa código-fonte ou bytecode sem executá-lo (caixa branca). Constrói a Árvore Sintática Abstrata (AST) e o Grafo de Fluxo de Controle/Dados (CFG/DFG) executando Taint Analysis: rastreia se uma entrada não confiável (Source, ex.: request HTTP) alcança uma função perigosa (Sink, ex.: query SQL ou exec) sem passar por sanitizador/validador (Sanitizer).",
        "Ferramentas no Edital BACEN: SonarQube (Quality Gates com métricas de Bugs, Vulnerabilities, Security Hotspots e cobertura), GitHub Enterprise / GitHub Advanced Security (Secret Scanning + Push Protection contra tokens vazados + Dependabot para SCA) e CodeQL (motor semântico que transforma o código em banco de dados relacional consultável via queries QL para rastrear dataflow complexo).",
        "NIST SP 800-218 (SSDF v1.1) & NIST SP 800-218A (GenAI): organiza práticas em 4 grupos — PO (Prepare the Organization), PS (Protect the Software — proteger repositórios, builds e artefatos), PW (Produce Well-Secured Software — design, SAST, SBOM, defaults seguros) e RV (Respond to Vulnerabilities). O 800-218A acrescenta práticas para modelos fundacionais e GenAI (curadoria/proveniência de dados de treino, avaliação de alinhamento e red teaming do modelo).",
        "NIST AI 100-1 (AI RMF 1.0): estrutura a gestão de riscos de IA em 4 funções contínuas: GOVERN (políticas, papéis, cultura), MAP (contexto de uso, classificação de riscos e impactos), MEASURE (testes quantitativos/qualitativos de robustez, privacidade, viés e segurança) e MANAGE (tratamento de riscos, guardrails e monitoramento pós-implantação)."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'Ferramentas SAST, como CodeQL e SonarQube, executam a aplicação em ambiente de staging e disparam payloads HTTP maliciosos para identificar falhas em tempo de execução.' -> ERRADO! Isso descreve DAST (Dynamic AST, caixa preta); SAST faz análise estática (caixa branca) sobre código-fonte/bytecode sem executar o sistema.",
        "INVERTIDA DE BANCA: 'O uso de RAG (Retrieval-Augmented Generation) conectado apenas a documentos internos elimina completamente o risco de Prompt Injection.' -> ERRADO! Documentos indexados (e-mails, chamados, PDFs recebidos de terceiros) podem conter instruções ocultas que executam Indirect Prompt Injection quando recuperados no contexto do LLM.",
        "INVERTIDA DE BANCA: 'No OWASP Top 10 (2021), ataques de Injection permanecem na primeira posição (A01), acima de Broken Access Control.' -> ERRADO! Desde a edição 2021, Broken Access Control assumiu o 1º lugar (A01), enquanto Injection passou para A03."
      ]
    },
    {
      "title": "3. Ameaças Específicas a IA Generativa (OWASP LLM Top 10) & Proteção de Dados Institucionais",
      "summary": "Vetores exclusivos de sistemas baseados em LLMs e controles arquiteturais para impedir vazamento de informações sigilosas.",
      "keyPoints": [
        "Prompt Injection (LLM01): Direta (usuário tenta sobrepor system prompt) e Indireta (conteúdo externo em web/RAG/e-mail manipula o modelo). Contramedida: delimitação clara de contexto, validação determinística fora do LLM e nunca confiar na saída do modelo como comando privilegiado.",
        "Sensitive Information Disclosure (LLM02): vazamento de dados de treino, PII ou segredos institucionais nas respostas; ou envio indevido de dados corporativos para APIs públicas (Shadow AI). Contramedida: tenants corporativos isolados com cláusula zero-data-retention, DLP na entrada/saída, e propagação de ACLs do usuário nas buscas RAG.",
        "Data & Model Poisoning (LLM03): corrupção de dados de treino/fine-tuning ou embeddings para induzir backdoors ou vieses. Contramedida: proveniência de datasets (SSDF 800-218A) e assinatura de artefatos/modelos.",
        "Excessive Agency (LLM08): conceder permissões amplas a plugins/tools/MCPs chamados pelo agente. Contramedida: menor privilégio por tool, allowlist de parâmetros e confirmação humana (human-in-the-loop) para ações destrutivas ou financeiras."
      ]
    }
  ]
};
