import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Maturidade por CIS IG1 Primeiro vs Todos os Controles Simultaneamente',
      strengths: 'IG1 entrega redução imediata de risco com menor custo.',
      weaknesses: 'Não atende sozinho requisitos avançados (IG2/IG3).',
      bestFor: 'Evolução em ondas alinhada ao diagnóstico do PPSI.'
    }
  ],
  failureModes: [
    {
      name: 'Diagnóstico de Maturidade Sem Plano de Ação',
      symptom: 'Questionário do PPSI preenchido sem fechar lacunas.',
      mitigation: 'Vincular lacunas a metas trimestrais, KRIs e comitê (CSF GOVERN).'
    }
  ],
  codeExample: {
    title: 'Perfil Alvo NIST CSF 2.0 & Plano de Evolução PPSI (YAML)',
    summary: 'Mapeamento integrado entre as 6 funções do CSF 2.0, CIS Controls e práticas ITIL 4.'
  },
  quiz: {
    'gov-fgv-1': {
      question: 'Ao atualizar o programa de governança cibernética de uma instituição para o NIST Cybersecurity Framework (CSF) 2.0, um auditor destaca a inclusão de uma sexta função transversal posicionada no centro do framework para conectar estratégia organizacional, papéis, políticas e gestão de cadeia de suprimentos às operações técnicas. Essa função é:',
      options: ['Identify (ID)', 'Govern (GV)', 'Protect (PR)', 'Respond (RS)', 'Sanitize (SN)'],
      explanation: 'O NIST CSF 2.0 (CSWP 29) adicionou a função GOVERN (GV) como núcleo que orienta as demais cinco funções.'
    },
    'gov-fgv-2': {
      question: 'Um órgão federal participante do SISP precisa mensurar sua evolução em privacidade e segurança da informação utilizando os instrumentos oficiais da Secretaria de Governo Digital (SGD/MGI), identificando lacunas e estruturando planos de trabalho com indicadores. O programa federal que consolida essas diretrizes e instrumentos é:',
      options: [
        'PPSI (Programa de Privacidade e Segurança da Informação)',
        'Protocolo BGP',
        'OWASP CLASP',
        'NIST FIPS 205',
        'RFC 6598 (CGNAT)'
      ],
      explanation: 'O PPSI (SGD/MGI) fornece estrutura, guias e ferramentas de avaliação de maturidade em Privacidade e SI.'
    },
    'gov-fgv-3': {
      question: 'Durante a operação de um serviço bancário crítico sob ITIL 4, ocorre uma queda recorrente toda sexta-feira às 18h. A equipe de N1 aplica um reinício rápido (workaround) para restabelecer o atendimento em 5 minutos, enquanto a equipe de N3 investiga os logs para descobrir o vazamento de memória que causa a falha. Na ITIL 4, essas duas atuações correspondem, respectivamente, às práticas de:',
      options: [
        'Gerenciamento de Mudanças e Catálogo de Serviços',
        'Gerenciamento de Incidentes e Gerenciamento de Problemas',
        'Gerenciamento de Problemas e Gerenciamento de Incidentes',
        'Central de Serviços e Gestão de Fornecedores',
        'Disponibilidade e Capacidade apenas'
      ],
      explanation: 'Restaurar o serviço rapidamente é Gerenciamento de Incidentes; investigar a causa raiz é Gerenciamento de Problemas.'
    },
    'gov-fgv-4': {
      question: 'Uma instituição com recursos limitados decide adotar os CIS Controls v8 de forma gradual, priorizando inicialmente inventário de ativos, controle básico de contas, backup e patching essencial antes de investir em ferramentas avançadas de caça a ameaças. Nos CIS Controls v8, essa linha de base prioritária corresponde ao:',
      options: [
        'Implementation Group 1 (IG1 — Higiene Cibernética Essencial)',
        'Tier 4 Adaptativo exclusivo',
        'Grupo FIPS 204',
        'Modo Promíscuo',
        'Modelo Classful'
      ],
      explanation: 'O IG1 reúne as salvaguardas básicas essenciais recomendadas como primeiro degrau.'
    },
    'gov-fgv-5': {
      question: 'No contexto das normas e políticas federais brasileiras de segurança cibernética, assinale a associação correta entre o instrumento normativo e seu objeto:',
      options: [
        'O Decreto nº 11.856/2023 instituiu a Política Nacional de Cibersegurança (PNCiber) e o Comitê Nacional de Cibersegurança (CNCiber)',
        'A PNSI (Decreto nº 9.637/2018) aplica-se exclusivamente a bancos privados estrangeiros',
        'A E-Ciber proíbe cooperação internacional em resposta a incidentes',
        'A PNCiber revogou integralmente a LGPD',
        'O PPSI substitui a Constituição Federal em matéria de dados'
      ],
      explanation: 'O Decreto nº 11.856/2023 instituiu a PNCiber e o CNCiber, somando-se à PNSI (Decreto nº 9.637/2018) e à E-Ciber.'
    },
    'gov-ceb-1': {
      question: '[CEBRASPE] O NIST Cybersecurity Framework (CSF) 2.0 é estruturado em seis funções: Govern, Identify, Protect, Detect, Respond e Recover.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. A função Govern foi adicionada na versão 2.0 às cinco funções já existentes na v1.1.'
    },
    'gov-ceb-2': {
      question: '[CEBRASPE] No NIST CSF 2.0, o conceito de Perfil (Profile) permite à organização comparar seu estado atual de cibersegurança com o estado alvo desejado para priorizar melhorias.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. A análise de lacunas entre Perfil Atual e Perfil Alvo orienta o plano de ação.'
    },
    'gov-ceb-3': {
      question: '[CEBRASPE] O Programa de Privacidade e Segurança da Informação (PPSI) da SGD/MGI restringe-se exclusivamente à adequação jurídica à LGPD, não contemplando controles técnicos de segurança cibernética.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O PPSI integra explicitamente Privacidade (LGPD) e Segurança da Informação.'
    },
    'gov-ceb-4': {
      question: '[CEBRASPE] Na ITIL 4, o Sistema de Valor de Serviço (SVS) inclui quatro dimensões de gerenciamento: Organizações e Pessoas, Informação e Tecnologia, Parceiros e Fornecedores, e Fluxos de Valor e Processos.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Essas 4 dimensões garantem visão holística na entrega de valor.'
    },
    'gov-ceb-5': {
      question: '[CEBRASPE] Na ITIL 4, a prática de Habilitação de Mudança (Change Enablement) tem como foco avaliar riscos, autorizar e gerenciar alterações em produção de forma segura.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Change Enablement equilibra agilidade com controle de risco nas mudanças.'
    },
    'gov-ceb-6': {
      question: '[CEBRASPE] A Política Nacional de Segurança da Informação (PNSI), instituída pelo Decreto nº 9.637/2018, abrange apenas a segurança lógica de redes, excluindo segurança física e defesa cibernética.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. A PNSI abrange segurança cibernética, defesa cibernética, segurança física e proteção de dados organizacionais.'
    },
    'gov-ceb-7': {
      question: '[CEBRASPE] Nos CIS Controls v8, a implementação dos controles do Grupo 1 (IG1) é recomendada como ponto de partida de higiene cibernética básica antes da adoção de controles mais complexos de IG2 e IG3.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. IG1 prioriza salvaguardas fundamentais de alto retorno.'
    },
    'gov-ceb-8': {
      question: '[CEBRASPE] No NIST CSF 2.0, toda organização é obrigada a atingir o Tier 4 (Adaptativo) em todas as subcategorias antes de poder operar sistemas em produção.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Os Tiers não são níveis de certificação obrigatórios; escolhe-se o Tier adequado ao risco e recursos.'
    },
    'gov-ceb-9': {
      question: '[CEBRASPE] A avaliação periódica de maturidade em privacidade e segurança da informação permite identificar lacunas, priorizar investimentos e acompanhar a evolução da capacidade institucional de prevenção, detecção, resposta e recuperação.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Esse é o propósito dos instrumentos de maturidade como PPSI e CSF 2.0.'
    },
    'gov-ceb-10': {
      question: '[CEBRASPE] Na ITIL 4, um "Erro Conhecido" (Known Error) é um problema que já foi analisado, mas que ainda não possui nenhuma causa raiz identificada nem solução de contorno documentada.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Um Erro Conhecido é justamente um problema cuja causa raiz já foi analisada (ou possui workaround documentado).'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Como alinhar o diagnóstico do PPSI (MGI) ao NIST CSF 2.0 e à ITIL 4 em uma autarquia federal?',
      strongAnswerHint: 'CSF 2.0 GOVERN para patrocínio, diagnóstico PPSI/CIS para lacunas e práticas ITIL 4 para operação contínua.'
    }
  ],
  furtherReadingNotes: [
    'Documentação oficial do Cybersecurity Framework 2.0.',
    'Guias e instrumentos de maturidade do Governo Federal.'
  ]
};
