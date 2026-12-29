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
    title: 'Mapeamento de Perfil Alvo CSF 2.0 & Plano PPSI (YAML)',
    summary: 'Perfil alvo (NIST CSF 2.0) integrado a metas do PPSI/MGI e práticas ITIL 4.'
  },
  quiz: {
    'gov-csf-2-govern': {
      question: 'Qual nova função foi adicionada ao núcleo do NIST Cybersecurity Framework (CSF) na versão 2.0?',
      options: ['Prevent (PV)', 'Govern (GV)', 'Sanitize (SN)', 'Encrypt (EN)'],
      explanation: 'O CSF 2.0 adicionou a função GOVERN (GV) no centro das cinco funções anteriores.'
    },
    'gov-ppsi-mgi': {
      question: 'O Programa de Privacidade e Segurança da Informação (PPSI), conduzido pela SGD/MGI, tem como finalidade principal:',
      options: [
        'Substituir o protocolo TCP/IP nos órgãos federais',
        'Elevar a maturidade e a conformidade dos órgãos e entidades do SISP em privacidade (LGPD) e segurança da informação por meio de diagnóstico e planos de adequação',
        'Regular taxas de juros do Sistema Financeiro Nacional',
        'Proibir o uso de computação em nuvem no setor público'
      ],
      explanation: 'O PPSI fornece instrumentos de diagnóstico e guias para estruturar SI e privacidade no SISP.'
    },
    'gov-pnciber-decree': {
      question: 'Qual instrumento normativo instituiu a Política Nacional de Cibersegurança (PNCiber) e o Comitê Nacional de Cibersegurança (CNCiber)?',
      options: [
        'Decreto nº 11.856/2023',
        'Lei nº 8.112/1990',
        'Resolução CD/ANPD nº 15/2024',
        'NIST FIPS 203'
      ],
      explanation: 'A PNCiber foi instituída pelo Decreto nº 11.856/2023.'
    },
    'gov-itil4-incident-problem': {
      question: 'Na ITIL 4, qual é a distinção correta entre as práticas de Gerenciamento de Incidentes e Gerenciamento de Problemas?',
      options: [
        'Incidentes buscam restaurar a operação normal do serviço o mais rápido possível; Problemas investigam a causa raiz de um ou mais incidentes para evitar recorrências',
        'Problemas são tratados apenas pelo usuário final e Incidentes apenas por fornecedores',
        'Gerenciamento de Problemas substitui completamente o Gerenciamento de Mudanças',
        'Não há diferença entre incidente e problema na ITIL 4'
      ],
      explanation: 'Incidente foca na restauração rápida; Problema foca na causa raiz.'
    },
    'gov-cis-ig1': {
      question: 'Nos CIS Controls v8, o Grupo de Implementação 1 (IG1) representa:',
      options: [
        'Controles exclusivos para agências espaciais',
        'A higiene cibernética básica e essencial que toda organização deve implementar como linha de base prioritária',
        'Apenas controles físicos de data centers',
        'Algoritmos de criptografia pós-quântica'
      ],
      explanation: 'O IG1 reúne as salvaguardas fundamentais de maior retorno na redução de ataques comuns.'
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
