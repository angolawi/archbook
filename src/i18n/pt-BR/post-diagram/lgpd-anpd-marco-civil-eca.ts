import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Anonimização Irreversível vs Pseudonimização',
      strengths: 'Anonimização sai do escopo da LGPD; pseudonimização mantém utilidade analítica.',
      weaknesses: 'Anonimização forte reduz utilidade; pseudonimização exige proteção da chave de reidentificação.',
      bestFor: 'Anonimização para dados abertos; pseudonimização para analytics interno.'
    }
  ],
  failureModes: [
    {
      name: 'Atraso na Comunicação de Incidente Além de 3 Dias Úteis',
      symptom: 'Agravamento de sanções por intempestividade.',
      mitigation: 'Enviar comunicação preliminar em até 3 dias úteis e complementar em até 20 dias úteis.'
    }
  ],
  codeExample: {
    title: 'Checklist Técnico de Comunicação de Incidente (Res. CD/ANPD nº 15/2024)',
    summary: 'Campos mínimos exigidos no formulário de comunicação de incidente à ANPD em até 3 dias úteis.'
  },
  quiz: {
    'lgpd-res15-deadline': {
      question: 'Nos termos da Resolução CD/ANPD nº 15/2024, qual é o prazo geral para o controlador comunicar à ANPD a ocorrência de incidente de segurança que possa acarretar risco ou dano relevante aos titulares?',
      options: [
        '24 horas corridas',
        '3 dias úteis contados da data de conhecimento do incidente (6 dias úteis para agentes de pequeno porte)',
        '30 dias corridos',
        'Apenas no relatório anual de atividades'
      ],
      explanation: 'A Res. CD/ANPD nº 15/2024 fixou o prazo geral em 3 dias úteis (6 para pequeno porte).'
    },
    'lgpd-sensitive-legal-basis': {
      question: 'De acordo com o Art. 11 da LGPD (Lei nº 13.709/2018), qual das bases legais abaixo NÃO pode ser utilizada para justificar o tratamento de dados pessoais sensíveis?',
      options: [
        'Cumprimento de obrigação legal ou regulatória pelo controlador',
        'Legítimo interesse do controlador',
        'Proteção da vida ou da incolumidade física do titular ou de terceiro',
        'Garantia da prevenção à fraude e à segurança do titular'
      ],
      explanation: 'O legítimo interesse (Art. 7º, IX) não consta no rol taxativo do Art. 11.'
    },
    'lgpd-pseudo-vs-anon': {
      question: 'Sobre a distinção entre dado anonimizado e dado pseudonimizado na LGPD, é correto afirmar que:',
      options: [
        'O dado pseudonimizado continua sendo considerado dado pessoal e sujeito à LGPD, pois permite associação ao titular mediante informação adicional',
        'Ambos ficam totalmente fora do escopo de aplicação da LGPD',
        'A anonimização é sempre reversível por definição legal',
        'A pseudonimização dispensa qualquer medida de segurança técnica'
      ],
      explanation: 'Dado pseudonimizado continua sendo dado pessoal (Art. 13, § 4º).'
    },
    'lgpd-marco-civil-logs': {
      question: 'Conforme o Marco Civil da Internet (Lei nº 12.965/2014), quais são os prazos legais de guarda de registros de conexão (provedor de conexão) e de registros de acesso a aplicações (provedor de aplicação), respectivamente?',
      options: ['6 meses e 1 ano', '1 ano e 6 meses', '5 anos e 5 anos', '30 dias e 90 dias'],
      explanation: 'Art. 13 (conexão): 1 ano; Art. 15 (aplicações): 6 meses.'
    },
    'lgpd-lei-15211-criancas': {
      question: 'À luz da Lei nº 15.211/2025 e do Decreto nº 12.880/2026 (proteção de crianças e adolescentes em ambientes digitais), produtos e serviços de acesso provável por esse público devem adotar:',
      options: [
        'Perfilamento publicitário irrestrito e configurações padrão abertas',
        'Configurações padrão mais protetivas, mecanismos de aferição de idade, supervisão parental e prevenção ao uso compulsivo',
        'Eliminação de canais de denúncia para reduzir custos',
        'Coleta obrigatória de biometria facial sem base legal'
      ],
      explanation: 'A proteção integral exige privacy/safety by default, aferição de idade e supervisão parental.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Um vazamento de banco de dados expôs CPFs e senhas em hash MD5 de 50 mil clientes. Quais ações técnicas e regulatórias devem ocorrer nas primeiras 72 horas?',
      strongAnswerHint: 'Contenção/forense, avaliação de risco relevante, acionamento do DPO (Res. 18/2024) e comunicação à ANPD e titulares em até 3 dias úteis (Res. 15/2024).'
    }
  ],
  furtherReadingNotes: [
    'Texto oficial atualizado da Lei Geral de Proteção de Dados.',
    'Resoluções CD/ANPD nº 15/2024, 18/2024 e 36/2026.'
  ]
};
