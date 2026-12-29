import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Argumentação por Dados Estatísticos vs Testemunho Autorizado",
      "strengths": "Dados quantificam a extensão do problema; testemunho autorizado traz respaldo técnico/científico.",
      "weaknesses": "Estatística sem contexto amostral induz erro; autoridade fora de sua área gera falácia de falsa autoridade.",
      "bestFor": "Combinar evidência empírica verificável com fundamentação normativa/técnica."
    }
  ],
  "failureModes": [
    {
      "name": "Escolher Alternativa Verdadeira no Mundo Real, mas Ausente do Texto",
      "symptom": "Em questão de compreensão ('segundo o texto'), marcar conhecimento prévio do edital que o autor não mencionou.",
      "mitigation": "Sublinhar no texto-base exatamente qual frase sustenta a alternativa escolhida."
    }
  ],
  "codeExample": {
    "title": "Checklist FGV — Interpretação & Lógica Argumentativa",
    "summary": "Quatro perguntas rápidas para validar qualquer resposta de interpretação."
  },
  "quiz": {
    "tip-fgv-1": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Ou a instituição proíbe integralmente o uso de ferramentas de inteligência artificial ou perderá o controle sobre todos os seus dados sigilosos.' O argumento apresentado incorre na falácia denominada:",
      "options": [
        "argumentum ad hominem",
        "falso dilema",
        "petição de princípio",
        "falsa analogia",
        "silogismo dedutivo válido"
      ],
      "explanation": "(A) Errada: não ataca a pessoa do interlocutor. (B) Correta: reduz um problema complexo a apenas duas opções extremas, ignorando controles intermediários de governança e DLP (Othon M. Garcia, 4. Com., Cap. II; Resumo 04, p. 3). (C), (D) e (E) Erradas: não há circularidade, comparação nem dedução válida."
    },
    "tip-fgv-2": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Em coluna não assinada publicada na página de opinião de um jornal de grande circulação, o veículo defende a ampliação da educação financeira nas escolas como medida urgente para reduzir o endividamento.' Esse texto pertence ao gênero e à tipologia, respectivamente:",
      "options": [
        "notícia / injuntivo",
        "crônica / descritivo",
        "editorial / dissertativo-argumentativo",
        "manual técnico / narrativo",
        "relatório administrativo / injuntivo"
      ],
      "explanation": "(A), (B), (D) e (E) Erradas: misturam gêneros informativos, literários ou instrucionais com texto opinativo institucional. (C) Correta: o editorial expressa a posição opinativa institucional do veículo, sem assinatura, em estrutura dissertativo-argumentativa (Resumo 06)."
    },
    "tip-fgv-3": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Em uma amostra representativa de 200 instituições analisadas, 84% reduziram incidentes após adotar autenticação multifator; portanto, essa prática tende a elevar a proteção operacional.' O raciocínio empregado é predominantemente:",
      "options": [
        "indutivo, partindo de dados particulares observados para uma tendência geral",
        "dedutivo, partindo de axioma universal sem apoio empírico",
        "ad hominem, desqualificando instituições sem multifator",
        "petição de princípio, repetindo a tese sem evidências",
        "descritivo literário, focado em impressões subjetivas"
      ],
      "explanation": "(A) Correta: o método indutivo parte da observação empírica de casos particulares/amostra para formular conclusão geral provável ('tende a') (Othon M. Garcia, 4. Com., Cap. I, 1.5.1). (B), (C), (D) e (E) Erradas: não correspondem ao percurso dos dados para a conclusão."
    },
    "tip-fgv-4": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Depois que a empresa mudou a cor do logotipo do aplicativo, as transações instantâneas cresceram 30%; logo, a nova cor motivou o aumento das transferências.' A falha argumentativa presente no trecho é:",
      "options": [
        "falsa analogia",
        "falsa causa (post hoc)",
        "generalização excessiva de testemunho autorizado",
        "silogismo categórico válido",
        "eufemismo sintático"
      ],
      "explanation": "(A) Errada: não compara dois objetos distintos. (B) Correta: confunde mera sucessão temporal (B ocorreu após A) com relação de causa e efeito (Othon M. Garcia, 4. Com., Cap. II, 2.2.5). (C), (D) e (E) Erradas: não há testemunho, dedução válida nem figura de suavização."
    },
    "tip-fgv-5": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Diversos bancos vêm ampliando investimentos em cibersegurança, embora ainda enfrentem desafios na retenção de especialistas.' Assinale a afirmação que NÃO incorre em extrapolação, redução ou contradição em relação ao texto.",
      "options": [
        "Todos os bancos já resolveram seus desafios de retenção de pessoal.",
        "Nenhum banco investe em cibersegurança antes de contratar especialistas.",
        "Apenas bancos públicos enfrentam dificuldades para reter especialistas.",
        "O avanço nos investimentos em cibersegurança convive com obstáculos na retenção de profissionais.",
        "A retenção de especialistas é o único desafio enfrentado pelos bancos."
      ],
      "explanation": "(A) Errada: contradição com 'ainda enfrentem desafios'. (B) Errada: extrapolação sem base textual. (C) Errada: redução ('Diversos bancos' -> 'Apenas bancos públicos'). (D) Correta: parafraseia fielmente a relação concessiva entre investimento e desafio. (E) Errada: extrapolação ('único')."
    },
    "tip-fgv-6": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Desconecte o equipamento da rede, preserve os registros voláteis e comunique imediatamente a equipe de resposta.' A sequência textual predominante e o modo verbal característico desse trecho são:",
      "options": [
        "narração / pretérito perfeito",
        "injunção / imperativo",
        "descrição / pretérito imperfeito",
        "dissertação expositiva / futuro do pretérito",
        "crônica / mais-que-perfeito"
      ],
      "explanation": "(A), (C), (D) e (E) Erradas: atribuem tipos e tempos verbais inexistentes no trecho. (B) Correta: os verbos no imperativo ('Desconecte', 'preserve', 'comunique') orientam ações passo a passo, marca clássica do tipo injuntivo/instrucional (Resumo 06)."
    },
    "tip-fgv-7": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Esse sistema é confiável porque suas operações inspiram confiança.' Esse raciocínio ilustra a falácia conhecida como:",
      "options": [
        "petição de princípio (raciocínio circular)",
        "argumento de autoridade técnica",
        "indução estatística representativa",
        "falso dilema condicional",
        "antítese argumentativa"
      ],
      "explanation": "(A) Correta: a premissa ('suas operações inspiram confiança') apenas repete com outras palavras a conclusão ('é confiável'), sem apresentar prova independente (Othon M. Garcia, 4. Com., Cap. II, 2.2.3). (B), (C), (D) e (E) Erradas: não há autoridade, estatística, dilema nem oposição."
    },
    "tip-fgv-8": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Como toda operação sujeita ao controle prudencial exige trilha auditável, e este serviço integra o arranjo regulado, ele demanda trilha auditável.' O trecho estrutura-se como:",
      "options": [
        "entimema com premissa oculta",
        "falácia de falsa analogia",
        "silogismo dedutivo completo",
        "indução por enumeração simples",
        "narração cronológica"
      ],
      "explanation": "(A) Errada: todas as premissas estão explícitas. (B), (D) e (E) Erradas: não há analogia, indução nem relato temporal. (C) Correta: apresenta premissa maior geral, premissa menor particular e conclusão necessária — silogismo dedutivo completo (Othon M. Garcia, 4. Com., Cap. I, 1.5.2.1)."
    },
    "tip-fgv-9": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'A proposta do auditor não merece crédito, pois ele ingressou na instituição há apenas seis meses.' O trecho contém uma falha lógica clássica porque:",
      "options": [
        "ataca uma característica pessoal do proponente em vez de analisar o mérito técnico da proposta (ad hominem)",
        "compara dois cenários regulatórios distintos (falsa analogia)",
        "exige escolha entre duas alternativas extremas (falso dilema)",
        "confunde consequência física com conclusão dedutiva",
        "apresenta dados estatísticos insuficientes sobre seis meses"
      ],
      "explanation": "(A) Correta: desqualificar o argumento atacando quem o enuncia (tempo de casa) sem examinar as razões técnicas é argumentum ad hominem (Resumo 04, p. 2). (B), (C), (D) e (E) Erradas: descrevem outras falácias não presentes no trecho."
    },
    "tip-fgv-10": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Ao entrar na sala de controle, viam-se painéis luminosos nas paredes cinzentas, monitores silenciosos alinhados sobre a bancada e a luz fria refletida no vidro.' Nesse fragmento, predomina a sequência textual:",
      "options": [
        "injuntiva, pois instrui o leitor a entrar na sala",
        "argumentativa, pois defende a compra de monitores",
        "narrativa, pois encadeia conflito e clímax dramático",
        "descritiva, pois retrata simultaneamente detalhes físicos do ambiente",
        "expositiva, pois explica a história da computação"
      ],
      "explanation": "(A), (B), (C) e (E) Erradas: não há ordem, tese, sucessão de ações dramáticas nem explicação conceitual. (D) Correta: o trecho detalha simultaneamente elementos visuais de um ambiente (adjetivos e verbo no pretérito imperfeito 'viam-se') — descrição de ambiente (Othon M. Garcia, 3. Par., Cap. III, 3.1.6)."
    },
    "tip-fgv-11": {
      "question": "[ADAPTADA FGV — AFRFB 2023, Q2] Texto: 'Os controles digitais são essenciais para a confiança econômica; sua origem acompanha a própria necessidade humana de registrar trocas. Com o tempo, segundo historiadores da economia, a complexidade dos mercados exigiu auditorias independentes.' Sobre informações e opiniões no trecho, é correto afirmar que:",
      "options": [
        "o autor atribui todas as afirmações exclusivamente à própria opinião pessoal, sem citar fontes",
        "o autor apresenta uma avaliação valorativa ('são essenciais') combinada com informações atribuídas a terceiros ('segundo historiadores')",
        "o texto é puramente descritivo e não contém nenhum juízo de valor",
        "o enunciador refuta integralmente os historiadores da economia",
        "a expressão 'segundo historiadores' indica falácia ad hominem"
      ],
      "explanation": "(A) Errada: cita 'segundo historiadores da economia'. (B) Correta (baseada em AFRFB 2023, Q2): o autor combina juízo próprio ('são essenciais') com informação atribuída a fonte externa. (C), (D) e (E) Erradas."
    },
    "tip-fgv-12": {
      "question": "[ADAPTADA FGV — CGU 2022, Q1] Texto: 'Diz-se que a automação elimina o pensamento crítico, mas nunca se produziu tanta análise técnica quanto hoje; aliás, ferramentas digitais bem empregadas ampliam o acesso a dados, como ocorreu no monitoramento em tempo real do Pix.' O segmento 'como ocorreu no monitoramento em tempo real do Pix' funciona argumentativamente como:",
      "options": [
        "refutação pessoal contra quem critica a automação (ad hominem)",
        "falso dilema entre automação e trabalho humano",
        "exemplificação concreta apresentada para sustentar a tese defendida",
        "petição de princípio sem relação com ferramentas digitais",
        "paradoxo lógico que invalida o início do parágrafo"
      ],
      "explanation": "(A), (B), (D) e (E) Erradas: não há ataque pessoal, dilema falso, circularidade nem paradoxo. (C) Correta (baseada em CGU 2022, Q1): cita um caso particular concreto a serviço da tese de que ferramentas bem empregadas ampliam o acesso a dados."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Qual é a diferença entre Pressuposto, Subentendido e Extrapolação em questões de interpretação da FGV?",
      "strongAnswerHint": "Pressuposto é implícito ancorado em marca linguística explícita ('voltou a'); Subentendido é insinuação dependente do contexto; Extrapolação é erro do candidato ao afirmar algo além do que o texto autoriza (ex.: trocar 'muitos' por 'todos')."
    }
  ],
  "furtherReadingNotes": [
    "Quarta Parte (4. Com., Cap. I–II — Eficácia e Falácias) e Sétima Parte (7. Pl., Cap. I–IV — Planejamento e Argumentação)."
  ],
  "theory": [
    {
      "title": "1. O Problema de Leitura e Escrita que o Tema Resolve",
      "summary": "Mais da metade das questões de Português da FGV exige compreender o propósito comunicativo do texto, distinguir fato de opinião, reconhecer falácias argumentativas e inferir conclusões sem extrapolar o texto-base.",
      "keyPoints": [
        "Problema na leitura: o candidato confunde 'o que o texto diz' com 'o que eu acho sobre o tema' (extrapolação) ou escolhe alternativa verdadeira no mundo real, mas sem respaldo no texto.",
        "Problema na argumentação (Othon M. Garcia, 4. Com., Cap. I, 1.1): 'aprender a escrever é aprender a pensar' — sem distinguir evidência de opinião nem evitar falácias, o argumento desmorona."
      ]
    },
    {
      "title": "2. Teoria Passo a Passo: Tipologia Textual × Gêneros Textuais",
      "summary": "Classificação das sequências textuais estruturais e das realizações sociocomunicativas concretas (Othon M. Garcia, 7. Pl., Cap. I–IV; Resumo 06).",
      "keyPoints": [
        "Narração: relata fatos/ações desenvolvidos no tempo por personagens em determinado espaço; predominam verbos de ação no pretérito.",
        "Descrição: caracteriza seres, objetos, ambientes ou processos em simultaneidade; predominam substantivos, adjetivos e verbos de estado.",
        "Dissertação Expositiva: apresenta conceitos, dados e explicações de forma informativa e impessoal, sem defender tese opinativa.",
        "Dissertação Argumentativa: defende um ponto de vista (tese) sustentado por argumentos (evidências, exemplos, dados, autoridade) visando persuadir o leitor.",
        "Injunção (ou Instrução): orienta ou ordena comportamentos passo a passo (manuais, editais, receitas); predominam verbos no imperativo ou infinitivo.",
        "Gêneros textuais frequentes na FGV: Notícia (narrativo-informativa), Editorial (opinião institucional do jornal sem assinatura), Artigo de Opinião (argumentativo assinado), Crônica (narração/reflexão breve sobre o cotidiano) e Relatório Técnico (expositivo-descritivo formal)."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Lógica Argumentativa (Othon M. Garcia)",
      "summary": "Validade das declarações, métodos dedutivo e indutivo, silogismo e consistência das provas (Othon M. Garcia, 4. Com., Cap. I, 1.2–1.5; 7. Pl., Cap. IV, 4.1–4.3).",
      "keyPoints": [
        "Fatos vs Indícios / Opiniões (Othon M. Garcia, 4. Com., Cap. I, 1.3): fato é dado verificável; inferência é a conclusão extraída a partir de fatos e indícios.",
        "Método Dedutivo: parte de uma premissa geral aceita para chegar a uma conclusão particular necessária. Estrutura clássica: Silogismo (premissa maior + premissa menor -> conclusão) e Entimema (silogismo do cotidiano em que uma premissa fica subentendida: 'É banco regulado, logo precisa de auditoria').",
        "Método Indutivo: parte da observação repetida de casos particulares (exemplos, estatísticas) para formular uma regra geral provável (exige amostra representativa).",
        "Consistência dos argumentos (Othon M. Garcia, 7. Pl., Cap. IV, 4.2.1): sustenta-se em evidências reais — fatos comprováveis, exemplos pertinentes, dados estatísticos e testemunho autorizado."
      ]
    },
    {
      "title": "4. Teoria Passo a Passo: Falácias Argumentativas",
      "summary": "Argumentos que aparentam validade lógica, mas contêm falha de raciocínio (Othon M. Garcia, 4. Com., Cap. II, 2.0–2.2; Resumo 04, pp. 2–3).",
      "keyPoints": [
        "Falsa Causa (post hoc): assumir que, porque B ocorreu depois de A, A causou B (sem nexo causal comprovado).",
        "Generalização Excessiva (Erro de Acidente): tirar regra absoluta para todo um grupo a partir de poucos casos isolados.",
        "Petição de Princípio (raciocínio circular): usar como prova aquilo mesmo que ainda se pretende provar.",
        "Falso Dilema: apresentar apenas duas opções extremas como se fossem as únicas possíveis, ignorando alternativas intermediárias.",
        "Argumentum ad Hominem: atacar a pessoa do oponente em vez de refutar o argumento apresentado.",
        "Falsa Analogia: comparar duas situações que diferem justamente no ponto essencial discutido."
      ]
    },
    {
      "title": "5. Como a FGV Cobra Compreensão e Interpretação de Textos",
      "summary": "Padrão consolidado em provas FGV (Resumo 08 e Provas/rfb.md, tcu.md): distinguir compreensão explícita de inferência autorizada e eliminar distratores por extrapolação, redução ou contradição.",
      "keyPoints": [
        "Compreensão ('segundo o texto', 'o autor afirma'): a resposta está parafraseada no texto.",
        "Interpretação / Inferência ('infere-se', 'depreende-se', 'conclui-se'): exige cruzar pistas do texto para chegar a uma conclusão logicamente sustentada, sem ir além dele.",
        "Os 3 erros clássicos de distratores na FGV (Resumo 08): (1) Extrapolação (afirma algo além do que o texto autoriza, usando 'sempre', 'todos', 'nunca'); (2) Redução (restringe o alcance de uma ideia geral do texto); (3) Contradição (diz o oposto do texto).",
        "Posicionamento do enunciador (RFB 2023, Q2), leitor presumido (RFB 2023, Q3) e recursos argumentativos (CGU 2022, Q1): a banca distingue fatos verificáveis de opinião pessoal (ou opinião apresentada como consenso geral) e cobra o reconhecimento de analogia, alusão histórica/literária e refutação de tese adversa."
      ]
    }
  ]
};
