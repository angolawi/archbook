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
    title: 'Payload de Comunicação de Incidente (Res. CD/ANPD nº 15/2024)',
    summary: 'Estrutura técnica mínima para notificação preliminar à ANPD dentro do prazo legal de 3 dias úteis.'
  },
  quiz: {
    'lgpd-fgv-1': {
      question: 'Um banco sofreu um ataque de exfiltração que comprometeu dados cadastrais e informações biométricas de 80 mil clientes na terça-feira às 10h, momento em que a equipe tomou ciência inequívoca do ocorrido. Nos termos da Resolução CD/ANPD nº 15/2024 (regra geral), qual é o prazo para comunicar o incidente à ANPD e aos titulares afetados?',
      options: [
        '24 horas corridas, sem possibilidade de complementação',
        '3 dias úteis contados do conhecimento do incidente, com possibilidade de complementação fundamentada em até 20 dias úteis',
        '15 dias corridos após o término completo da perícia forense',
        '30 dias úteis apenas para a ANPD, dispensando aviso aos titulares',
        'Apenas no relatório anual de impacto à proteção de dados'
      ],
      explanation: 'A Res. CD/ANPD nº 15/2024 fixa prazo geral de 3 dias úteis do conhecimento (6 para pequeno porte), com complementação em até 20 dias úteis.'
    },
    'lgpd-fgv-2': {
      question: 'Uma fintech pretende treinar um modelo antifraude utilizando dados biométricos faciais dos usuários. A diretoria propõe fundamentar o tratamento na base legal do "legítimo interesse do controlador". À luz da LGPD (Lei nº 13.709/2018), essa proposta é:',
      options: [
        'Válida, pois o legítimo interesse aplica-se irrestritamente a qualquer dado pessoal',
        'Inválida, pois dados biométricos vinculados a pessoa natural são dados pessoais sensíveis (Art. 5º, II), e o Art. 11 não prevê o legítimo interesse como hipótese legal',
        'Válida apenas se os dados forem armazenados em servidor no exterior',
        'Desnecessária, pois biometria facial é dado anonimizado por natureza',
        'Válida mediante guarda de logs por 30 dias'
      ],
      explanation: 'Biometria é dado pessoal sensível (Art. 5º, II); o Art. 11 não contempla o legítimo interesse.'
    },
    'lgpd-fgv-3': {
      question: 'Na governança de privacidade de uma organização, o diretor de TI acumula informalmente a função de Encarregado (DPO) sem ato formal de indicação e decide sozinho quais incidentes não devem ser reportados à ANPD para evitar impacto comercial. À luz da Resolução CD/ANPD nº 18/2024, essa prática viola diretamente os requisitos de:',
      options: [
        'Criptografia pós-quântica ML-KEM',
        'Indicação por ato formal, autonomia técnica, acesso direto à alta gestão e ausência de conflito de interesses',
        'Guarda de registros de conexão por 1 ano',
        'Uso de DNSSEC na zona raiz',
        'Sub-redes CIDR /31'
      ],
      explanation: 'A Res. CD/ANPD nº 18/2024 exige indicação formal, recursos adequados, autonomia e prevenção de conflito de interesses.'
    },
    'lgpd-fgv-4': {
      question: 'Durante uma investigação judicial de fraude eletrônica, a autoridade requisita registros de conexão ao provedor de Internet (ISP) e registros de acesso à aplicação ao provedor de aplicativo de mensagens. Conforme o Marco Civil da Internet (Lei nº 12.965/2014), os prazos legais mínimos de guarda exigidos de cada provedor são, respectivamente:',
      options: [
        '6 meses e 6 meses',
        '1 ano (conexão) e 6 meses (acesso a aplicações)',
        '6 meses (conexão) e 1 ano (acesso a aplicações)',
        '5 anos e 1 ano',
        '30 dias e 90 dias'
      ],
      explanation: 'Art. 13: conexão por 1 ano; Art. 15: acesso a aplicações por 6 meses.'
    },
    'lgpd-fgv-5': {
      question: 'Uma plataforma de jogos eletrônicos de acesso provável por crianças e adolescentes pretende adotar por padrão perfilamento comportamental para publicidade direcionada e caixas de recompensa (loot boxes) sem supervisão parental. À luz da Lei nº 15.211/2025 e do princípio do melhor interesse, essa configuração padrão:',
      options: [
        'É obrigatória para monetização de lojas de aplicações',
        'Viola o dever de prevenção e configurações padrão mais protetivas, exigindo aferição de idade, supervisão parental e restrições a perfilamento/uso compulsivo',
        'É permitida mediante simples aviso em letras pequenas no rodapé',
        'Dispensa canais de denúncia e remoção de conteúdo',
        'Aplica-se apenas a serviços governamentais'
      ],
      explanation: 'A Lei nº 15.211/2025 exige proteção integral, configurações padrão mais protetivas, aferição de idade e supervisão parental.'
    },
    'lgpd-ceb-1': {
      question: '[CEBRASPE] A Emenda Constitucional nº 115/2022 incluiu expressamente a proteção dos dados pessoais, inclusive nos meios digitais, entre os direitos e garantias fundamentais da Constituição Federal.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Art. 5º, inciso LXXIX da CF/88, inserido pela EC 115/2022.'
    },
    'lgpd-ceb-2': {
      question: '[CEBRASPE] Na LGPD, dados pseudonimizados permanecem sujeitos à lei porque a associação ao titular continua possível mediante o uso de informação adicional mantida separadamente pelo controlador.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Art. 13, § 4º da LGPD diferencia pseudonimização (dado pessoal) de anonimização irreversível.'
    },
    'lgpd-ceb-3': {
      question: '[CEBRASPE] De acordo com a LGPD, o tratamento de dados pessoais sensíveis pode ser fundamentado na hipótese de legítimo interesse do controlador.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O legítimo interesse (Art. 7º, IX) não integra o rol de hipóteses do Art. 11.'
    },
    'lgpd-ceb-4': {
      question: '[CEBRASPE] Pela Resolução CD/ANPD nº 15/2024, o prazo geral para comunicação de incidente de segurança com risco ou dano relevante é de 3 dias úteis contados do conhecimento pelo controlador.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Prazo geral de 3 dias úteis (6 para agente de pequeno porte).'
    },
    'lgpd-ceb-5': {
      question: '[CEBRASPE] A Resolução CD/ANPD nº 15/2024 dispensa o controlador de manter registro interno de incidentes de segurança que não tenham sido comunicados à ANPD por ausência de risco relevante.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O controlador deve manter registro de todos os incidentes por no mínimo 5 anos.'
    },
    'lgpd-ceb-6': {
      question: '[CEBRASPE] Conforme a Resolução CD/ANPD nº 18/2024, a identidade e as informações de contato do Encarregado pelo tratamento de dados pessoais devem ser divulgadas publicamente, de forma clara e objetiva.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Previsão expressa na LGPD e detalhada na Res. CD/ANPD nº 18/2024.'
    },
    'lgpd-ceb-7': {
      question: '[CEBRASPE] O Marco Civil da Internet autoriza o provedor de conexão à Internet a guardar os registros de acesso a aplicações dos seus assinantes pelo prazo de 1 ano para fins comerciais.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O Art. 13, § 1º do Marco Civil veda ao provedor de conexão guardar registros de acesso a aplicações.'
    },
    'lgpd-ceb-8': {
      question: '[CEBRASPE] Entre os direitos do titular previstos no Art. 18 da LGPD inclui-se o direito de solicitar a revisão de decisões tomadas unicamente com base em tratamento automatizado de dados pessoais que afetem seus interesses.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Art. 20 da LGPD assegura o direito de revisão de decisões automatizadas.'
    },
    'lgpd-ceb-9': {
      question: '[CEBRASPE] Produtos e serviços digitais de acesso provável por crianças e adolescentes devem adotar configurações padrão mais protetivas e mecanismos de aferição de idade nos termos da Lei nº 15.211/2025.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Deveres de prevenção e proteção integral previstos na Lei nº 15.211/2025.'
    },
    'lgpd-ceb-10': {
      question: '[CEBRASPE] A transferência internacional de dados pessoais prevista na LGPD só é permitida mediante consentimento específico de cada titular, não existindo hipóteses como cláusulas-padrão contratuais ou países com nível de proteção adequado.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O Art. 33 da LGPD prevê decisão de adequação, cláusulas-padrão contratuais e normas corporativas globais.'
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
