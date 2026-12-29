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
    },
    "tip-fgv-off-1": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Professor de Português, 2019 / Ebook 1 Q30] Considerando que os chamados gêneros textuais são realizações linguísticas concretas, definidas por propriedades sociocomunicativas, não deve ser incluído(a) entre os gêneros:",
      "options": [
        "cantiga de roda.",
        "bula de remédio.",
        "argumentação.",
        "crônica.",
        "entrevista."
      ],
      "explanation": "(C) Correta: 'argumentação' refere-se à tipologia/finalidade discursiva (dissertar defendendo tese), não a um gênero textual específico e concreto. (A), (B), (D) e (E) são gêneros textuais reais com função e formato sociocomunicativo definidos."
    },
    "tip-fgv-off-2": {
      "question": "[OFICIAL FGV — ALE-RO, Analista Legislativo – Taquigrafia, 2018 / Ebook 1 Q54] “Os turistas visitaram o Corcovado, conheceram a floresta da Tijuca, telefonaram para seus parentes na Suíça, passearam de bondinho no Pão de Açúcar e tomaram caipirinha na beira da praia de Copacabana.” A marca desse segmento textual que faz com que ele não possa ser considerado como narrativo é:",
      "options": [
        "todas as ações são praticadas pelos mesmos personagens.",
        "a inexistência de qualquer conflito entre os personagens.",
        "a ausência de indicações de localização de tempo.",
        "as ações citadas não obedecerem a uma sequência.",
        "a não ocorrência de mudanças de tempos verbais."
      ],
      "explanation": "(D) Correta: embora haja verbos no pretérito perfeito, as ações aparecem apenas listadas sem encadeamento cronológico ou relação de anterioridade/posterioridade, o que impede a progressão narrativa. (A), (B), (C) e (E) não impedem, por si sós, que um texto seja narrativo."
    },
    "tip-fgv-off-3": {
      "question": "[OFICIAL FGV — TCE-AM, Auditor Técnico de Controle Externo – MPC / Ebook 2 Q13] Observemos o raciocínio a seguir: “Todo tribunal de júri contém jurados / Este tribunal contém jurados / Este tribunal é um tribunal de júri”. Este silogismo mostra um problema, que é o de:",
      "options": [
        "possuir mais de três termos.",
        "mostrar uma premissa falsa.",
        "conter uma ambiguidade.",
        "ter uma errada distribuição de termos.",
        "concluir sem ligação lógica com as premissas."
      ],
      "explanation": "(D) Correta: há exatamente três termos ('tribunal de júri', 'jurados', 'este tribunal'), mas o termo médio ('contém jurados') não está distribuído adequadamente entre a premissa maior e a menor para validar a conclusão necessária. (A), (B), (C) e (E) não descrevem a falha formal desse silogismo."
    },
    "tip-fgv-off-4": {
      "question": "[OFICIAL FGV — MP-RJ, Oficial, 2019 / Ebook 1 Q100] “O astrônomo que descobriu o cometa de Halley se chamava Halley. O médico que descobriu a doença de Chagas se chamava Chagas. O cientista que descobriu o complexo de Golgi se chamava Golgi. Puxa vida, são essas coincidências que me fazem acreditar em Deus.” (Eugênio Mohallem) Esse pensamento apresenta um problema de raciocínio que é o de:",
      "options": [
        "trocar o geral pelo particular;",
        "inverter a ordem dos fatos;",
        "confundir causa e consequência;",
        "misturar condição e ação;",
        "tirar conclusão de premissas falsas."
      ],
      "explanation": "(C) Correta: o falante toma como 'coincidência milagrosa' (causa) o que na verdade é consequência da prática científica de batizar descobertas com o sobrenome do descobridor. (A), (B), (D) e (E) não correspondem ao erro lógico explorado na piada."
    },
    "tip-fgv-off-5": {
      "question": "[OFICIAL FGV — TJ-RS, 2020, Q15] Um candidato a prefeito, questionado sobre a legalização do aborto, explicou: “Sou contra a legalização do aborto. A Constituição já prevê os casos de aborto permitido. Como vou defender essa legalização numa cidade em que as pessoas morrem de meningite, morrem de tuberculose? A cidade tem de tratar da vida primeiro, para depois tratar desse tipo de problema”. Nesse caso, o candidato adotou a seguinte estratégia:",
      "options": [
        "generalização excessiva.",
        "argumento autoritário.",
        "círculo vicioso.",
        "fuga do assunto.",
        "relação equivocada entre causa e efeito."
      ],
      "explanation": "(D) Correta: em vez de apresentar argumentos sobre a legalização do aborto, o candidato desvia o debate para meningite e tuberculose ('fuga do assunto'). (A), (B), (C) e (E) não descrevem a manobra retórica de desvio temático."
    },
    "tip-fgv-off-6": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Engenharia Civil, 2019 / comentadas.md Q111] “Evidentemente que não se pode reconstruir as cidades, porém são possíveis e necessárias a formação e a consolidação de novas centralidades urbanas, com a descentralização de equipamentos sociais...” (Ministério das Cidades) Sobre os componentes desse segmento, assinale a afirmativa correta.",
      "options": [
        "O advérbio “Evidentemente” se apoia em pesquisas realizadas sobre o assunto.",
        "A primeira oração do texto se opõe a uma outra colocação argumentativa.",
        "As sugestões dadas para as mudanças abordam as consequências do transporte urbano em moldes atuais.",
        "O texto não sugere mudanças cabíveis no modelo atual, apesar de crítico ao atual modelo de transporte.",
        "O texto mostra fatos já em processo de efetivação, por tratar-se de publicação de órgão oficial."
      ],
      "explanation": "(B) Correta: a primeira oração ('não se pode reconstruir as cidades') contrapõe-se, via 'porém', à colocação seguinte ('são possíveis e necessárias a formação e a consolidação de novas centralidades urbanas'). (A) 'Evidentemente' apoia-se em constatação comum, não necessariamente em pesquisas científicas. (C) As mudanças tratam de soluções/causas estruturais, não de consequências. (D) O texto sugere explicitamente mudanças possíveis e necessárias. (E) 'são possíveis e necessárias' indica proposição futura, não fatos já efetivados."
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
        "Gêneros textuais frequentes na FGV: Notícia (narrativo-informativa), Editorial (opinião institucional do jornal sem assinatura), Artigo de Opinião (argumentativo assinado), Crônica (narração/reflexão breve sobre o cotidiano) e Relatório Técnico (expositivo-descritivo formal).",
        "Critério definidor da narração × descrição (FGV — ALE-RO 2018): não basta haver verbos de ação (ex.: 'visitaram, conheceram, telefonaram, passearam, tomaram'); se as ações não obedecem a uma SEQUÊNCIA CRONOLÓGICA progressiva (nem há fato narrativo inicial que rompa um equilíbrio), o segmento é descritivo (enumeração de quadro), não narrativo. Além disso, 'argumentação' é tipologia/finalidade discursiva, jamais um gênero textual concreto."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Lógica Argumentativa (Othon M. Garcia)",
      "summary": "Validade das declarações, métodos dedutivo e indutivo, silogismo e consistência das provas (Othon M. Garcia, 4. Com., Cap. I, 1.2–1.5; 7. Pl., Cap. IV, 4.1–4.3).",
      "keyPoints": [
        "Fatos vs Indícios / Opiniões (Othon M. Garcia, 4. Com., Cap. I, 1.3): fato é dado verificável; inferência é a conclusão extraída a partir de fatos e indícios.",
        "Método Dedutivo: parte de uma premissa geral aceita para chegar a uma conclusão particular necessária. Estrutura clássica: Silogismo (premissa maior + premissa menor -> conclusão) e Entimema (silogismo do cotidiano em que uma premissa fica subentendida: 'É banco regulado, logo precisa de auditoria').",
        "Método Indutivo: parte da observação repetida de casos particulares (exemplos, estatísticas) para formular uma regra geral provável (exige amostra representativa).",
        "Consistência dos argumentos (Othon M. Garcia, 7. Pl., Cap. IV, 4.2.1): sustenta-se em evidências reais — fatos comprováveis, exemplos pertinentes, dados estatísticos e testemunho autorizado.",
        "Silogismo e distribuição de termos (FGV — TCE-AM MPC): falha formal clássica quando o termo médio aparece como predicado das duas premissas sem distribuir corretamente os termos ('Todo tribunal de júri contém jurados / Este tribunal contém jurados / Logo este tribunal é tribunal de júri')."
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
        "Falsa Analogia: comparar duas situações que diferem justamente no ponto essencial discutido.",
        "Falácias adicionais cobradas pela FGV: confusão entre causa e consequência (ex.: atribuir a coincidência divina o fato de descobridores darem nome às próprias descobertas), fuga do assunto (desviar a pergunta para outro problema emocionalmente forte), generalização a partir de exemplo particular, intimidação pelo medo/vergonha e recurso a fonte de baixa credibilidade (ex.: filme de ficção)."
      ]
    },
    {
      "title": "5. Como a FGV Cobra Compreensão e Interpretação de Textos",
      "summary": "Padrão consolidado em provas FGV (Resumo 08 e Provas/rfb.md, tcu.md): distinguir compreensão explícita de inferência autorizada e eliminar distratores por extrapolação, redução ou contradição.",
      "keyPoints": [
        "Compreensão ('segundo o texto', 'o autor afirma'): a resposta está parafraseada no texto.",
        "Interpretação / Inferência ('infere-se', 'depreende-se', 'conclui-se'): exige cruzar pistas do texto para chegar a uma conclusão logicamente sustentada, sem ir além dele.",
        "Os 3 erros clássicos de distratores na FGV (Resumo 08): (1) Extrapolação (afirma algo além do que o texto autoriza, usando 'sempre', 'todos', 'nunca'); (2) Redução (restringe o alcance de uma ideia geral do texto); (3) Contradição (diz o oposto do texto).",
        "Posicionamento do enunciador (RFB 2023, Q2), leitor presumido (RFB 2023, Q3) e recursos argumentativos (CGU 2022, Q1): a banca distingue fatos verificáveis de opinião pessoal (ou opinião apresentada como consenso geral) e cobra o reconhecimento de analogia, alusão histórica/literária e refutação de tese adversa.",
        "Pressupostos lexicais e marcadores de evidência: 'mesmo' (= inclusive) pressupõe expectativa menor; 'intensificaram-se' pressupõe que a atividade já ocorria antes; 'Evidentemente' apoia-se em constatação de mundo/senso comum, não necessariamente em pesquisa científica; e 'porém' explícito marca oposição a outra colocação argumentativa."
      ]
    }
  ]
};
