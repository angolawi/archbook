import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Maturidade por CIS IG1 Primeiro vs Todos os Controles Simultaneamente",
      "strengths": "IG1 entrega redução imediata de risco com menor custo.",
      "weaknesses": "Não atende sozinho requisitos avançados (IG2/IG3).",
      "bestFor": "Evolução em ondas alinhada ao diagnóstico do PPSI."
    }
  ],
  "failureModes": [
    {
      "name": "Diagnóstico de Maturidade Sem Plano de Ação",
      "symptom": "Questionário do PPSI preenchido sem fechar lacunas.",
      "mitigation": "Vincular lacunas a metas trimestrais, KRIs e comitê (CSF GOVERN)."
    }
  ],
  "codeExample": {
    "title": "Perfil Alvo NIST CSF 2.0 & Plano de Evolução PPSI (YAML)",
    "summary": "Mapeamento integrado entre as 6 funções do CSF 2.0, CIS Controls e práticas ITIL 4."
  },
  "quiz": {
    "gov-fgv-1": {
      "question": "Ao atualizar o programa de governança cibernética de uma instituição para o NIST Cybersecurity Framework (CSF) 2.0, um auditor destaca a inclusão de uma sexta função transversal posicionada no centro do framework para conectar estratégia organizacional, papéis, políticas e gestão de cadeia de suprimentos às operações técnicas. Essa função é:",
      "options": [
        "Identify (ID)",
        "Govern (GV)",
        "Protect (PR)",
        "Respond (RS)",
        "Sanitize (SN)"
      ],
      "explanation": "O NIST CSF 2.0 (CSWP 29) adicionou a função GOVERN (GV) como núcleo que orienta Identify, Protect, Detect, Respond e Recover."
    },
    "gov-fgv-2": {
      "question": "Um órgão federal participante do SISP precisa mensurar sua evolução em privacidade e segurança da informação utilizando os instrumentos oficiais da Secretaria de Governo Digital (SGD/MGI), identificando lacunas e estruturando planos de trabalho com indicadores. O programa federal que consolida essas diretrizes e instrumentos é:",
      "options": [
        "NIST FIPS 205",
        "Protocolo BGP",
        "OWASP CLASP",
        "PPSI (Programa de Privacidade e Segurança da Informação)",
        "RFC 6598 (CGNAT)"
      ],
      "explanation": "O PPSI (SGD/MGI) fornece estrutura, guias e ferramentas de avaliação de maturidade em Privacidade e SI para o setor público federal."
    },
    "gov-fgv-3": {
      "question": "Durante a operação de um serviço bancário crítico sob ITIL 4, ocorre uma queda recorrente toda sexta-feira às 18h. A equipe de N1 aplica um reinício rápido (workaround) para restabelecer o atendimento em 5 minutos, enquanto a equipe de N3 investiga os logs para descobrir o vazamento de memória que causa a falha. Na ITIL 4, essas duas atuações correspondem, respectivamente, às práticas de:",
      "options": [
        "Gerenciamento de Mudanças e Catálogo de Serviços",
        "Disponibilidade e Capacidade apenas",
        "Gerenciamento de Problemas e Gerenciamento de Incidentes",
        "Central de Serviços e Gestão de Fornecedores",
        "Gerenciamento de Incidentes e Gerenciamento de Problemas"
      ],
      "explanation": "Restaurar o serviço rapidamente (mesmo com workaround) é Gerenciamento de Incidentes; investigar a causa raiz de incidentes recorrentes é Gerenciamento de Problemas."
    },
    "gov-fgv-4": {
      "question": "Uma instituição com recursos limitados decide adotar os CIS Controls v8 de forma gradual, priorizando inicialmente inventário de ativos, controle básico de contas, backup e patching essencial antes de investir em ferramentas avançadas de caça a ameaças. Nos CIS Controls v8, essa linha de base prioritária corresponde ao:",
      "options": [
        "Implementation Group 1 (IG1 — Higiene Cibernética Essencial)",
        "Tier 4 Adaptativo exclusivo",
        "Grupo FIPS 204",
        "Modo Promíscuo",
        "Modelo Classful"
      ],
      "explanation": "O IG1 reúne as salvaguardas básicas essenciais (Essential Cyber Hygiene) recomendadas como primeiro degrau para qualquer organização."
    },
    "gov-fgv-5": {
      "question": "No contexto das normas e políticas federais brasileiras de segurança cibernética, assinale a associação correta entre o instrumento normativo e seu objeto:",
      "options": [
        "A E-Ciber proíbe cooperação internacional em resposta a incidentes",
        "A PNSI (Decreto nº 9.637/2018) aplica-se exclusivamente a bancos privados estrangeiros",
        "O Decreto nº 11.856/2023 instituiu a Política Nacional de Cibersegurança (PNCiber) e o Comitê Nacional de Cibersegurança (CNCiber)",
        "A PNCiber revogou integralmente a LGPD",
        "O PPSI substitui a Constituição Federal em matéria de dados"
      ],
      "explanation": "O Decreto nº 11.856/2023 instituiu a PNCiber e o CNCiber, somando-se à PNSI (Decreto nº 9.637/2018) e à E-Ciber."
    },
    "gov-ceb-1": {
      "question": "[CEBRASPE] O NIST Cybersecurity Framework (CSF) 2.0 é estruturado em seis funções: Govern, Identify, Protect, Detect, Respond e Recover.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. A função Govern foi adicionada na versão 2.0 às cinco funções já existentes na v1.1."
    },
    "gov-ceb-2": {
      "question": "[CEBRASPE] No NIST CSF 2.0, o conceito de Perfil (Profile) permite à organização comparar seu estado atual de cibersegurança com o estado alvo desejado para priorizar melhorias.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. A análise de lacunas (gap analysis) entre Perfil Atual e Perfil Alvo orienta o plano de ação."
    },
    "gov-ceb-3": {
      "question": "[CEBRASPE] O Programa de Privacidade e Segurança da Informação (PPSI) da SGD/MGI restringe-se exclusivamente à adequação jurídica à LGPD, não contemplando controles técnicos de segurança cibernética.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O PPSI integra explicitamente Privacidade (LGPD) e Segurança da Informação (com base em frameworks como CIS Controls e NIST)."
    },
    "gov-ceb-4": {
      "question": "[CEBRASPE] Na ITIL 4, o Sistema de Valor de Serviço (SVS) inclui quatro dimensões de gerenciamento: Organizações e Pessoas, Informação e Tecnologia, Parceiros e Fornecedores, e Fluxos de Valor e Processos.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Essas 4 dimensões garantem visão holística na entrega de valor de serviços."
    },
    "gov-ceb-5": {
      "question": "[CEBRASPE] Na ITIL 4, a prática de Habilitação de Mudança (Change Enablement) tem como foco avaliar riscos, autorizar e gerenciar alterações em produção de forma segura.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Change Enablement equilibra agilidade com controle de risco nas mudanças (padrão, normal e emergencial)."
    },
    "gov-ceb-6": {
      "question": "[CEBRASPE] A Política Nacional de Segurança da Informação (PNSI), instituída pelo Decreto nº 9.637/2018, abrange apenas a segurança lógica de redes, excluindo segurança física e defesa cibernética.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. A PNSI abrange explicitamente segurança cibernética, defesa cibernética, segurança física e proteção de dados organizacionais."
    },
    "gov-ceb-7": {
      "question": "[CEBRASPE] Nos CIS Controls v8, o Grupo de Implementação 1 (IG1) destina-se exclusivamente a grandes corporações multinacionais com equipe dedicada de Red Team, não sendo aplicável a pequenas organizações.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O IG1 representa a higiene cibernética essencial aplicável a toda organização, inclusive pequenas empresas com recursos limitados."
    },
    "gov-ceb-8": {
      "question": "[CEBRASPE] No NIST CSF 2.0, toda organização é obrigada a atingir o Tier 4 (Adaptativo) em todas as subcategorias antes de poder operar sistemas em produção.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Os Tiers não são níveis de certificação obrigatórios; a organização escolhe o Tier adequado ao seu risco e recursos."
    },
    "gov-ceb-9": {
      "question": "[CEBRASPE] A avaliação periódica de maturidade em privacidade e segurança da informação permite identificar lacunas, priorizar investimentos e acompanhar a evolução da capacidade institucional de prevenção, detecção, resposta e recuperação.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Esse é exatamente o propósito dos instrumentos de maturidade (como PPSI e CSF 2.0)."
    },
    "gov-ceb-10": {
      "question": "[CEBRASPE] Na ITIL 4, um 'Erro Conhecido' (Known Error) é um problema que já foi analisado, mas que ainda não possui nenhuma causa raiz identificada nem solução de contorno documentada.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Um Erro Conhecido é justamente um problema cuja causa raiz já foi analisada (ou possui workaround/solução permanente documentada)."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Como alinhar o diagnóstico do PPSI (MGI) ao NIST CSF 2.0 e à ITIL 4 em uma autarquia federal?",
      "strongAnswerHint": "Usar o CSF 2.0 GOVERN para patrocínio e papéis, aplicar o diagnóstico PPSI/CIS IG1-IG2 para mapear lacunas (Perfil Atual vs Alvo), priorizar por risco e operacionalizar via práticas ITIL 4 (Incident, Problem, Change Enablement)."
    }
  ],
  "furtherReadingNotes": [
    "Documentação oficial do Cybersecurity Framework 2.0.",
    "Guias e instrumentos de maturidade do Governo Federal."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "A Governança de Privacidade, Segurança da Informação e Serviços de TI resolve o desalinhamento entre controles técnicos isolados e os objetivos estratégicos/regulatórios da organização, fornecendo modelos de maturidade, métricas de evolução e processos padronizados de operação.",
      "keyPoints": [
        "Governança vs Gestão: Governança define direção, políticas, apetite a risco, papéis e prestação de contas (alta administração); Gestão planeja, executa e monitora atividades alinhadas a essa direção.",
        "Problema no setor público e financeiro: órgãos enfrentam múltiplas exigências (LGPD, TCU, BCB, normativos federais) e precisam de um roteiro mensurável para sair de controles reativos e atingir maturidade institucional."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: NIST CSF 2.0, CIS Controls v8, PPSI & ITIL 4",
      "summary": "Como os principais frameworks internacionais e o programa federal brasileiro (PPSI) se articulam para diagnosticar lacunas e sustentar a evolução contínua.",
      "keyPoints": [
        "NIST CSF 2.0 (CSWP 29 — fevereiro/2024): evoluiu da v1.1 adicionando a 6ª função transversal GOVERN (GV) no centro de Identify (ID), Protect (PR), Detect (DE), Respond (RS) e Recover (RC). Estrutura-se em Perfis (Perfil Atual vs Perfil Alvo para priorizar lacunas) e Tiers de Implementação (Tier 1 Parcial, Tier 2 Informado sobre Riscos, Tier 3 Repetível, Tier 4 Adaptativo).",
        "CIS Controls v8: 18 controles críticos (153 salvaguardas) organizados em 3 Grupos de Implementação (IGs): IG1 (higiene cibernética essencial para toda organização — ex.: inventário de ativos, gestão de contas, backup, patching básico), IG2 (ambientes com maior complexidade e equipe dedicada) e IG3 (organizações maduras sujeitas a adversários sofisticados).",
        "PPSI (Programa de Privacidade e Segurança da Informação — SGD/MGI): iniciativa do Ministério da Gestão e da Inovação em Serviços Públicos para órgãos e entidades do SISP. Funciona em ciclos contínuos de: (1) Instituição de governança e papéis; (2) Diagnóstico de maturidade (iESPP / instrumento de avaliação baseado em controles de SI e Privacidade/LGPD); (3) Identificação de lacunas e elaboração do Plano de Trabalho de Adequação; (4) Monitoramento da evolução.",
        "Normativos Federais de Segurança Cibernética: PNSI (Política Nacional de Segurança da Informação — Decreto nº 9.637/2018, abrange segurança cibernética, defesa cibernética, segurança física e proteção de dados organizacionais); PNCiber (Política Nacional de Cibersegurança — Decreto nº 11.856/2023, institui o Comitê Nacional de Cibersegurança — CNCiber); E-Ciber (Estratégia Nacional de Cibersegurança — desdobramento estratégico com objetivos para infraestrutura crítica, cooperação e capacitação).",
        "ITIL 4 (Gerenciamento de Serviços de TI): substituindo a abordagem rígida em estágios da v3, adota o Sistema de Valor de Serviço (SVS) composto por: Princípios Orientadores (ex.: Foco no valor, Começar de onde está), Governança, Cadeia de Valor de Serviço (SVC — 6 atividades: Plan, Improve, Engage, Design & Transition, Obtain/Build, Deliver & Support), 4 Dimensões (Organizações e Pessoas; Informação e Tecnologia; Parceiros e Fornecedores; Fluxos de Valor e Processos) e 34 Práticas.",
        "Práticas ITIL 4 críticas para SI/Concursos: Gerenciamento de Incidentes (restaurar operação normal o mais rápido possível), Gerenciamento de Problemas (investigar causa raiz e erros conhecidos para evitar recorrência), Habilitação de Mudança / Change Enablement (avaliar riscos de alterações em produção — padrão, normal, emergencial) e Gerenciamento de Segurança da Informação."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'O NIST CSF 2.0 manteve exatamente as cinco funções originais da versão 1.1, sem acrescentar novas funções.' -> ERRADO! A principal mudança estrutural do CSF 2.0 foi a inclusão da 6ª função central: GOVERN (GV).",
        "INVERTIDA DE BANCA: 'Na ITIL 4, o Gerenciamento de Problemas tem como finalidade principal restaurar o serviço afetado no menor tempo possível, mesmo que com solução de contorno.' -> ERRADO! Restaurar rapidamente o serviço é objetivo do Gerenciamento de Incidentes; o Gerenciamento de Problemas busca a causa raiz e erros conhecidos.",
        "INVERTIDA DE BANCA: 'Nos CIS Controls v8, o Grupo de Implementação IG1 reúne apenas controles avançados de red teaming destinados exclusivamente a grandes bancos.' -> ERRADO! O IG1 representa a higiene cibernética básica e essencial recomendada como ponto de partida para qualquer organização."
      ]
    },
    {
      "title": "3. Limitações, Falhas Comuns & Contramedidas",
      "summary": "Por que programas de governança falham quando tratados apenas como preenchimento burocrático de formulários.",
      "keyPoints": [
        "Conformidade de papel (Checkbox Compliance): preencher o diagnóstico PPSI sem alocar orçamento, donos e prazos para as lacunas. Contramedida: vincular metas do plano de trabalho a OKRs/KRIs e acompanhamento mensal do Comitê de SI/Privacidade.",
        "Tiers do CSF interpretados como nota obrigatória de auditoria: Tier 4 não é obrigatório para todo sistema; o NIST recomenda escolher o Tier alvo proporcional ao risco e orçamento."
      ]
    }
  ]
};
