import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Anonimização Irreversível vs Pseudonimização",
      "strengths": "Anonimização sai do escopo da LGPD; pseudonimização mantém utilidade analítica.",
      "weaknesses": "Anonimização forte reduz utilidade; pseudonimização exige proteção da chave de reidentificação.",
      "bestFor": "Anonimização para dados abertos; pseudonimização para analytics interno."
    }
  ],
  "failureModes": [
    {
      "name": "Atraso na Comunicação de Incidente Além de 3 Dias Úteis",
      "symptom": "Agravamento de sanções por intempestividade.",
      "mitigation": "Enviar comunicação preliminar em até 3 dias úteis e complementar em até 20 dias úteis."
    }
  ],
  "codeExample": {
    "title": "Payload de Comunicação de Incidente (Res. CD/ANPD nº 15/2024)",
    "summary": "Estrutura técnica mínima para notificação preliminar à ANPD dentro do prazo legal de 3 dias úteis."
  },
  "quiz": {
    "lgpd-fgv-1": {
      "question": "Um banco sofreu um ataque de exfiltração que comprometeu dados cadastrais e informações biométricas de 80 mil clientes na terça-feira às 10h, momento em que a equipe tomou ciência inequívoca do ocorrido. Nos termos da Resolução CD/ANPD nº 15/2024 (regra geral), qual é o prazo para comunicar o incidente à ANPD e aos titulares afetados?",
      "options": [
        "24 horas corridas, sem possibilidade de complementação",
        "3 dias úteis contados do conhecimento do incidente, com possibilidade de complementação fundamentada em até 20 dias úteis",
        "15 dias corridos após o término completo da perícia forense",
        "30 dias úteis apenas para a ANPD, dispensando aviso aos titulares",
        "Apenas no relatório anual de impacto à proteção de dados"
      ],
      "explanation": "A Res. CD/ANPD nº 15/2024 fixa prazo geral de 3 dias úteis do conhecimento (6 dias úteis para agente de pequeno porte), com complementação em até 20 dias úteis."
    },
    "lgpd-fgv-2": {
      "question": "Uma fintech pretende treinar um modelo antifraude utilizando dados biométricos faciais dos usuários. A diretoria propõe fundamentar o tratamento na base legal do 'legítimo interesse do controlador'. À luz da LGPD (Lei nº 13.709/2018), essa proposta é:",
      "options": [
        "Válida, pois o legítimo interesse aplica-se irrestritamente a qualquer dado pessoal",
        "Desnecessária, pois biometria facial é dado anonimizado por natureza",
        "Válida apenas se os dados forem armazenados em servidor no exterior",
        "Inválida, pois dados biométricos vinculados a pessoa natural são dados pessoais sensíveis (Art. 5º, II), e o Art. 11 não prevê o legítimo interesse como hipótese legal",
        "Válida mediante guarda de logs por 30 dias"
      ],
      "explanation": "Biometria é dado pessoal sensível (Art. 5º, II); o Art. 11 não contempla o legítimo interesse (devendo-se usar outra hipótese do Art. 11, como prevenção à fraude/segurança com garantias)."
    },
    "lgpd-fgv-3": {
      "question": "Na governança de privacidade de uma organização, o diretor de TI acumula informalmente a função de Encarregado (DPO) sem ato formal de indicação e decide sozinho quais incidentes não devem ser reportados à ANPD para evitar impacto comercial. À luz da Resolução CD/ANPD nº 18/2024, essa prática viola diretamente os requisitos de:",
      "options": [
        "Indicação por ato formal, autonomia técnica, acesso direto à alta gestão e ausência de conflito de interesses",
        "Criptografia pós-quântica ML-KEM",
        "Guarda de registros de conexão por 1 ano",
        "Uso de DNSSEC na zona raiz",
        "Sub-redes CIDR /31"
      ],
      "explanation": "A Res. CD/ANPD nº 18/2024 exige indicação formal, meios/recursos adequados, autonomia e prevenção de conflito de interesses na atuação do Encarregado."
    },
    "lgpd-fgv-4": {
      "question": "Durante uma investigação judicial de fraude eletrônica, a autoridade requisita registros de conexão ao provedor de Internet (ISP) e registros de acesso à aplicação ao provedor de aplicativo de mensagens. Conforme o Marco Civil da Internet (Lei nº 12.965/2014), os prazos legais mínimos de guarda exigidos de cada provedor são, respectivamente:",
      "options": [
        "6 meses e 6 meses",
        "30 dias e 90 dias",
        "6 meses (conexão) e 1 ano (acesso a aplicações)",
        "5 anos e 1 ano",
        "1 ano (conexão) e 6 meses (acesso a aplicações)"
      ],
      "explanation": "Art. 13 do Marco Civil: provedor de conexão guarda registros de conexão por 1 ano; Art. 15: provedor de aplicação guarda registros de acesso por 6 meses."
    },
    "lgpd-fgv-5": {
      "question": "Uma plataforma de jogos eletrônicos de acesso provável por crianças e adolescentes pretende adotar por padrão perfilamento comportamental para publicidade direcionada e caixas de recompensa (loot boxes) sem supervisão parental. À luz da Lei nº 15.211/2025 e do princípio do melhor interesse, essa configuração padrão:",
      "options": [
        "É obrigatória para monetização de lojas de aplicações",
        "É permitida mediante simples aviso em letras pequenas no rodapé",
        "Viola o dever de prevenção e configurações padrão mais protetivas, exigindo aferição de idade, supervisão parental e restrições a perfilamento/uso compulsivo",
        "Dispensa canais de denúncia e remoção de conteúdo",
        "Aplica-se apenas a serviços governamentais"
      ],
      "explanation": "A Lei nº 15.211/2025 exige proteção integral, configurações padrão mais protetivas, aferição de idade, supervisão parental e mitigação de riscos a crianças e adolescentes."
    },
    "lgpd-ceb-1": {
      "question": "[CEBRASPE] A Emenda Constitucional nº 115/2022 incluiu expressamente a proteção dos dados pessoais, inclusive nos meios digitais, entre os direitos e garantias fundamentais da Constituição Federal.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Art. 5º, inciso LXXIX da CF/88, inserido pela EC 115/2022."
    },
    "lgpd-ceb-2": {
      "question": "[CEBRASPE] Na LGPD, dados pseudonimizados permanecem sujeitos à lei porque a associação ao titular continua possível mediante o uso de informação adicional mantida separadamente pelo controlador.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Art. 13, § 4º da LGPD diferencia pseudonimização (dado pessoal) de anonimização irreversível (Art. 12)."
    },
    "lgpd-ceb-3": {
      "question": "[CEBRASPE] De acordo com a LGPD, o tratamento de dados pessoais sensíveis pode ser fundamentado na hipótese de legítimo interesse do controlador.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O legítimo interesse (Art. 7º, IX) não integra o rol de hipóteses do Art. 11 para dados pessoais sensíveis."
    },
    "lgpd-ceb-4": {
      "question": "[CEBRASPE] Pela Resolução CD/ANPD nº 15/2024, o prazo geral para comunicação de incidente de segurança com risco ou dano relevante é de 3 dias úteis contados do conhecimento pelo controlador.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Prazo geral de 3 dias úteis (6 dias úteis para agentes de pequeno porte)."
    },
    "lgpd-ceb-5": {
      "question": "[CEBRASPE] A Resolução CD/ANPD nº 15/2024 dispensa o controlador de manter registro interno de incidentes de segurança que não tenham sido comunicados à ANPD por ausência de risco relevante.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O controlador deve manter registro de TODOS os incidentes de segurança (comunicados ou não) por no mínimo 5 anos."
    },
    "lgpd-ceb-6": {
      "question": "[CEBRASPE] Conforme a Resolução CD/ANPD nº 18/2024, a identidade e as informações de contato do Encarregado pelo tratamento de dados pessoais devem ser divulgadas publicamente, de forma clara e objetiva.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Previsão expressa no Art. 41, § 1º da LGPD e detalhada na Res. CD/ANPD nº 18/2024."
    },
    "lgpd-ceb-7": {
      "question": "[CEBRASPE] O Marco Civil da Internet autoriza o provedor de conexão à Internet a guardar os registros de acesso a aplicações dos seus assinantes pelo prazo de 1 ano para fins comerciais.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O Art. 13, § 1º do Marco Civil VEDA expressamente ao provedor de conexão guardar registros de acesso a aplicações."
    },
    "lgpd-ceb-8": {
      "question": "[CEBRASPE] Nos termos do Art. 18 da LGPD, o titular possui o direito de acessar e corrigir seus dados, mas não pode solicitar a revogação do consentimento anteriormente fornecido.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O Art. 18, IX da LGPD assegura expressamente ao titular o direito de revogar o consentimento mediante manifestação gratuita e facilitada."
    },
    "lgpd-ceb-9": {
      "question": "[CEBRASPE] Produtos e serviços digitais de acesso provável por crianças e adolescentes devem adotar configurações padrão mais protetivas e mecanismos de aferição de idade nos termos da Lei nº 15.211/2025.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Deveres de prevenção e proteção integral previstos na Lei nº 15.211/2025."
    },
    "lgpd-ceb-10": {
      "question": "[CEBRASPE] A transferência internacional de dados pessoais prevista na LGPD só é permitida mediante consentimento específico de cada titular, não existindo hipóteses como cláusulas-padrão contratuais ou países com nível de proteção adequado.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O Art. 33 da LGPD prevê múltiplas hipóteses, incluindo decisão de adequação, cláusulas-padrão contratuais (Res. CD/ANPD nº 19/2024) e normas corporativas globais."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Um vazamento de banco de dados expôs CPFs e senhas em hash MD5 de 50 mil clientes. Quais ações técnicas e regulatórias devem ocorrer nas primeiras 72 horas?",
      "strongAnswerHint": "Contenção/forense (isolar, rotacionar segredos, preservar cadeia de custódia), avaliação de risco relevante (MD5 é fraco -> alto risco), acionamento do Encarregado (Res. 18/2024), comunicação à ANPD e aos titulares em até 3 dias úteis (Res. 15/2024) e registro de medidas mitigadoras."
    }
  ],
  "furtherReadingNotes": [
    "Texto oficial atualizado da Lei Geral de Proteção de Dados.",
    "Resoluções CD/ANPD nº 15/2024, 18/2024 e 36/2026."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "O arcabouço regulatório brasileiro de proteção de dados e plataformas digitais (LGPD, Marco Civil da Internet e Lei nº 15.211/2025) resolve a assimetria de poder entre titulares/usuários — inclusive crianças, adolescentes e mulheres — e agentes econômicos ou públicos que coletam, perfilam e monetizam dados em escala.",
      "keyPoints": [
        "Proteção de dados como direito fundamental autônomo (EC nº 115/2022 — Art. 5º, LXXIX da CF/88).",
        "Regime de responsabilização e transparência: exige finalidade legítima, minimização, segurança técnica/administrativa, guarda controlada de logs e atuação regulatória/fiscalizatória da ANPD."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: LGPD, Resoluções ANPD, Marco Civil & Lei 15.211/2025",
      "summary": "Regras operacionais, prazos de notificação, bases legais, guarda de registros e deveres de prevenção das plataformas digitais.",
      "keyPoints": [
        "LGPD (Lei nº 13.709/2018) — Conceitos e Hipóteses: Dado Pessoal (identificado ou identificável), Dado Sensível (Art. 5º, II: origem racial/étnica, convicção religiosa, opinião política, filiação sindical/religiosa/filosófica/política, saúde, vida sexual, genético/biométrico), Dado Anonimizado (Art. 12: fora da LGPD se irreversível com meios técnicos razoáveis) vs Pseudonimização (Art. 13, § 4º: É dado pessoal, pois permite associação com informação adicional mantida separadamente).",
        "10 Princípios (Art. 6º) + Boa-fé: finalidade, adequação, necessidade, livre acesso, qualidade dos dados, transparência, segurança, prevenção, não discriminação, responsabilização e prestação de contas.",
        "Bases Legais: Art. 7º (10 hipóteses para dados pessoais comuns, incluindo legítimo interesse no inciso IX) vs Art. 11 (dados pessoais sensíveis — rol taxativo SEM legítimo interesse!). Tratamento pelo Poder Público (Arts. 23–30): finalidade pública, indicação de encarregado, interoperabilidade e compartilhamento restrito.",
        "Agentes & Encarregado (Res. CD/ANPD nº 18/2024): Controlador (decide) e Operador (trata em nome do controlador). O Encarregado (DPO) deve ser indicado por ato formal, possuir autonomia técnica, acesso direto à alta gestão, identidade e contato divulgados publicamente e atuar sem conflito de interesses.",
        "Comunicação de Incidentes (Res. CD/ANPD nº 15/2024): obrigatória à ANPD e aos titulares quando o incidente puder acarretar risco ou dano relevante (ex.: dados sensíveis, financeiros, de crianças/adolescentes, larga escala ou acesso não autorizado). Prazo geral: 3 dias úteis do conhecimento (dobrado para 6 dias úteis para agentes de pequeno porte conforme Res. CD/ANPD nº 2/2022), com complementação fundamentada em até 20 dias úteis.",
        "Marco Civil da Internet (Lei nº 12.965/2014): Art. 13 impõe ao provedor de conexão guardar registros de conexão por 1 ANO (vedada a guarda dos registros de acesso a aplicações pelo provedor de conexão); Art. 15 impõe ao provedor de aplicação (pessoa jurídica com fins lucrativos/escala) guardar registros de acesso a aplicações por 6 MESES, sob sigilo e entrega apenas por ordem judicial. Decretos nº 12.975/2026 e 12.976/2026 e interpretação do STF sobre responsabilidade por conteúdo de terceiros ampliam deveres de transparência, canais de denúncia, gestão de riscos sistêmicos e proteção de mulheres no ambiente digital [VERIFICAR texto integral dos Decretos de 2026].",
        "Proteção de Crianças e Adolescentes no Ambiente Digital (Lei nº 15.211/2025 e Decreto nº 12.880/2026): fundamentada na doutrina da proteção integral e melhor interesse. Aplica-se a produtos/serviços direcionados ou de acesso provável por crianças/adolescentes, exigindo configurações padrão mais protetivas (privacy/safety by default), mecanismos de aferição de idade, supervisão parental, prevenção ao uso compulsivo, restrições a perfilamento publicitário e caixas de recompensa (loot boxes), além de canais ágeis de notificação/remoção de violações graves [VERIFICAR detalhamento de artigos do Decreto 12.880/2026].",
        "ANPD: competências regulatórias e fiscalizatórias em proteção de dados, proteção infantojuvenil digital e obrigações de plataformas digitais; Regimento Interno atualizado pela Resolução CD/ANPD nº 36/2026 [VERIFICAR estrutura regimental interna da Res. 36/2026]."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'O legítimo interesse do controlador constitui base legal válida para o tratamento de dados pessoais sensíveis nos termos do Art. 11 da LGPD.' -> ERRADO! O legítimo interesse (Art. 7º, IX) NÃO existe no Art. 11 para dados sensíveis.",
        "INVERTIDA DE BANCA: 'Nos termos da Resolução CD/ANPD nº 15/2024, o controlador dispõe de 15 dias úteis para comunicar à ANPD incidentes com risco relevante aos titulares.' -> ERRADO! O prazo geral é de 3 dias úteis (6 dias úteis para agentes de pequeno porte), com até 20 dias úteis para complementação.",
        "INVERTIDA DE BANCA: 'Dados pseudonimizados, por substituírem o nome do titular por um identificador, são equiparados a dados anonimizados e ficam fora da incidência da LGPD.' -> ERRADO! Na pseudonimização a reidentificação é possível com informação adicional mantida separadamente (Art. 13, § 4º); portanto, continuam sendo dados pessoais.",
        "INVERTIDA DE BANCA: 'Pelo Marco Civil da Internet, o provedor de conexão à Internet deve guardar por 6 meses os registros de acesso a aplicações web visitadas pelos assinantes.' -> ERRADO! O provedor de conexão guarda apenas registros de CONEXÃO por 1 ano (sendo-lhe vedado guardar registros de acesso a aplicações); quem guarda acesso a aplicações por 6 meses é o provedor de APLICAÇÃO."
      ]
    },
    {
      "title": "3. Limitações, Falhas Comuns & Contramedidas",
      "summary": "Erros recorrentes de conformidade técnica em sistemas digitais regulados pela ANPD.",
      "keyPoints": [
        "Tratar consentimento como única base legal da LGPD: gera fadiga de banners e bloqueio operacional quando o titular revoga consentimento em processos baseados em obrigação legal ou execução de contrato.",
        "Aguardar investigação forense completa antes de avisar a ANPD: viola o prazo de 3 dias úteis da Res. 15/2024. Contramedida: comunicação preliminar dentro dos 3 dias úteis e complementação em até 20 dias úteis.",
        "Aferição de idade frágil por autodeclaração simples em plataformas de acesso provável por crianças/adolescentes: contramedida são mecanismos proporcionais de verificação sem coleta excessiva (minimização)."
      ]
    }
  ]
};
