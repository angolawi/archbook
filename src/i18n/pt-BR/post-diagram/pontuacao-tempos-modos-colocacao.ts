import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Mais-que-perfeito Simples ('fizera') vs Composto ('tinha/havia feito')",
      "strengths": "Ambos expressam anterioridade a outro passado; a forma composta é mais clara em textos técnicos modernos.",
      "weaknesses": "Confundir mais-que-perfeito simples ('fizera') com futuro do presente ('fará') por semelhança gráfica.",
      "bestFor": "Usar forma composta em pareceres e reconhecer ambas em provas de leitura FGV."
    }
  ],
  "failureModes": [
    {
      "name": "Usar Mesóclise Após Palavra Negativa",
      "symptom": "Escrever 'Nunca aplicar-se-á tal penalidade' achando que o futuro exige mesóclise.",
      "mitigation": "Lembrar que a próclise atrativa ('nunca', 'não', 'que') sempre prevalece sobre a mesóclise: 'Nunca se aplicará'."
    }
  ],
  "codeExample": {
    "title": "Checklist Rápido — Pontuação, Correlação & Colocação",
    "summary": "Regras de verificação imediata para questões FGV."
  },
  "quiz": {
    "pon-fgv-1": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa cuja pontuação está integralmente correta segundo a norma culta.",
      "options": [
        "Os analistas do setor de segurança, revisaram os logs durante a madrugada.",
        "Os analistas do setor de segurança revisaram, os logs durante a madrugada.",
        "Os analistas do setor de segurança, após o alerta, revisaram os logs durante a madrugada.",
        "Os analistas do setor de segurança após o alerta, revisaram os logs durante a madrugada.",
        "Revisaram os logs durante a madrugada, os analistas do setor de segurança."
      ],
      "explanation": "(A) Errada: vírgula única separa sujeito de verbo. (B) Errada: vírgula separa verbo de objeto direto. (C) Correta: o adjunto adverbial intercalado ('após o alerta') está devidamente isolado por duas vírgulas. (D) Errada: falta a primeira vírgula da intercalação. (E) Errada: separa o sujeito posposto do verbo por vírgula."
    },
    "pon-fgv-2": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Se a instituição implementasse a segmentação de rede, evitaria a propagação do incidente.' Mantendo a correlação verbal culta, a forma correta ao passar a condição para o futuro do subjuntivo é:",
      "options": [
        "Se a instituição implementar a segmentação de rede, evitará a propagação do incidente.",
        "Se a instituição implementar a segmentação de rede, evitaria a propagação do incidente.",
        "Se a instituição implementasse a segmentação de rede, evitará a propagação do incidente.",
        "Se a instituição implementa a segmentação de rede, evitara a propagação do incidente.",
        "Caso a instituição implementar a segmentação de rede, evitará a propagação do incidente."
      ],
      "explanation": "(A) Correta: futuro do subjuntivo ('implementar') correlaciona-se com futuro do presente do indicativo ('evitará') (Celso Cunha, Cap. 13, p. 488). (B) e (C) Erradas: misturam eixos temporais distintos. (D) Errada: mistura presente com mais-que-perfeito. (E) Errada: 'caso' exige presente/imperfeito do subjuntivo ('implemente'), não futuro."
    },
    "pon-fgv-3": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que a colocação do pronome oblíquo átono atende rigorosamente à norma culta.",
      "options": [
        "Se exige dos bancos maior transparência nos relatórios.",
        "Não aplicou-se a penalidade prevista no regulamento.",
        "A norma que publicou-se ontem entra em vigor hoje.",
        "Em hipótese alguma aceitar-se-ão justificativas sem prova.",
        "Publicar-se-ão amanhã as novas diretrizes de auditoria."
      ],
      "explanation": "(A) Errada: proibido iniciar período com pronome átono. (B) Errada: palavra negativa ('Não') exige próclise ('Não se aplicou'). (C) Errada: pronome relativo ('que') exige próclise ('que se publicou'). (D) Errada: locução adverbial negativa anteposta exige próclise ('se aceitarão'). (E) Correta: verbo no futuro do presente em início de oração sem atrativo pede mesóclise (Celso Cunha, Cap. 11, p. 327)."
    },
    "pon-fgv-5": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Hoje, analisam-se os riscos com rigor; ontem, ignorava-se a prevenção.' A ênclise ocorre nos dois verbos da frase porque:",
      "options": [
        "os verbos estão no futuro do presente do indicativo",
        "os advérbios 'Hoje' e 'ontem' exigem obrigatoriamente a posposição do pronome",
        "a vírgula após os advérbios antepostos bloqueia a próclise e pede ênclise",
        "os sujeitos estão antepostos e concordam no singular",
        "os dois verbos estão no modo imperativo afirmativo"
      ],
      "explanation": "(A) Errada: os verbos estão no presente e pretérito imperfeito. (B) Errada: sem vírgula, os advérbios atrairiam próclise ('Hoje se analisam'). (C) Correta: a pausa marcada pela vírgula após o advérbio anteposto impede a próclise e torna obrigatória a ênclise. (D) e (E) Erradas: 'riscos' está no plural e o modo é indicativo."
    },
    "pon-fgv-7": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que há erro de colocação pronominal segundo a norma culta.",
      "options": [
        "Tudo se resolveu durante a reunião técnica.",
        "Alguém me informou sobre o novo prazo.",
        "Embora se dedicasse muito, não concluiu a tempo.",
        "Nunca me esqueça dos compromissos assumidos!",
        "Jamais entregaria-lhe um documento sem assinatura."
      ],
      "explanation": "(A), (B), (C) e (D) Corretas: 'Tudo', 'Alguém', 'Embora' e 'Nunca' são palavras atrativas que exigem próclise. (E) Incorreta (gabarito): o advérbio negativo 'Jamais' exige próclise ('Jamais lhe entregaria'), sendo incorreta a ênclise e até mesmo a mesóclise nesse contexto."
    },
    "pon-fgv-8": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Os sistemas críticos devem manter-se atualizados; os secundários, porém, podem aguardar a janela mensal.' O ponto e vírgula foi empregado adequadamente para:",
      "options": [
        "separar o sujeito 'Os sistemas críticos' do verbo 'devem'",
        "substituir o ponto de interrogação em frase exclamativa",
        "separar duas orações coordenadas, uma das quais já contém vírgulas internas",
        "introduzir uma oração subordinada adjetiva restritiva",
        "marcar a elipse do pronome relativo 'cujo'"
      ],
      "explanation": "(A), (B), (D) e (E) Erradas: não correspondem às funções do ponto e vírgula. (C) Correta: quando uma das orações coordenadas já possui vírgula interna (como a que isola 'porém'), o ponto e vírgula garante clareza estrutural (Celso Cunha, Cap. 21, p. 666)."
    },
    "pon-fgv-11": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O comitê revisou — após intenso debate técnico — as exigências de liquidez.' Os travessões duplos foram empregados para:",
      "options": [
        "separar o sujeito do verbo por erro de pontuação",
        "isolar uma circunstância intercalada com destaque expressivo",
        "indicar fala direta de um personagem em diálogo",
        "substituir o ponto final de uma oração coordenada",
        "introduzir uma oração subordinada adjetiva restritiva"
      ],
      "explanation": "(A) Errada: o par de travessões preserva a integridade sintática, assim como duas vírgulas. (B) Correta: travessões duplos isolam elementos intercalados dando-lhes maior relevo que a vírgula (Celso Cunha, Cap. 21, p. 682). (C), (D) e (E) Erradas: não há diálogo, encerramento nem adjetiva restritiva."
    },
    "pon-fgv-12": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que a colocação pronominal em locução verbal está em DESACORDO com a norma culta.",
      "options": [
        "Deve-se revisar o contrato antes da assinatura.",
        "Deve revisar-se o contrato antes da assinatura.",
        "Não se deve revisar o contrato sem parecer jurídico.",
        "Os auditores estavam analisando-o com rigor.",
        "Não deve-se revisar o contrato sem autorização prévia."
      ],
      "explanation": "(A), (B), (C) e (D) Corretas: sem atrativo, aceita-se ênclise ao auxiliar ou ao principal; com 'Não', exige-se próclise ao auxiliar ('Não se deve revisar'). (E) Incorreta (gabarito): a palavra negativa 'Não' proíbe a ênclise ao verbo auxiliar ('Não deve-se'), exigindo próclise ('Não se deve')."
    },
    "pon-fgv-off-1": {
      "question": "[OFICIAL FGV — MP-AL, Analista – Administrador de Redes, 2018 / Ebook 1 Q24] “Numa democracia, (1) é livre a expressão, estão garantidos o direito de reunião e de greve, (2) entre outros, obedecidas leis e regras, (3) lastreadas na Constituição. Em um regime de liberdades, (4) há sempre o risco de excessos, (5) a serem devidamente contidos e seus responsáveis, punidos, conforme estabelecido na legislação.” Nesse segmento, a vírgula que tem caráter optativo é a indicada pelo número:",
      "options": [
        "(1).",
        "(2).",
        "(3).",
        "(4).",
        "(5)."
      ],
      "explanation": "(A) Correta: 'Numa democracia' é adjunto adverbial anteposto de curta extensão, tornando a vírgula (1) facultativa. (B) Separa expressão enumerativa sem conectivo ('entre outros'). (C) Isola oração adjetiva explicativa/reduzida. (D) 'Em um regime de liberdades' é adjunto adverbial anteposto longo, exigindo vírgula obrigatória. (E) A retirada da vírgula (5) alteraria o sentido de explicativo para restritivo."
    },
    "pon-fgv-off-2": {
      "question": "[OFICIAL FGV — CM Salvador/BA, Gestão de Pessoas I, 2017 / Ebook 1 Q38] “Nos primeiros anos da conquista, os espanhóis resistiram a comer produtos nativos americanos, por isso trouxeram consigo plantas e animais de sua terra natal.” Na reescritura desse segmento, a pontuação está INADEQUADA em relação às regras de pontuação em:",
      "options": [
        "Os espanhóis, nos primeiros anos de conquista, resistiram a comer produtos nativos americanos, por isso trouxeram consigo plantas e animais de sua terra natal;",
        "Nos primeiros anos da conquista, os espanhóis resistiram a comer produtos nativos americanos e, por isso, trouxeram consigo plantas e animais de sua terra natal;",
        "Nos primeiros anos da conquista os espanhóis resistiram a comer produtos nativos americanos, por isso trouxeram consigo plantas e animais de sua terra natal;",
        "Os espanhóis resistiram a comer produtos nativos americanos, nos primeiros anos de conquista; trouxeram consigo, por isso, plantas e animais de sua terra natal;",
        "Nos primeiros anos da conquista, os espanhóis resistiram a comer produtos nativos americanos, e, por isso trouxeram consigo plantas e animais de sua terra natal."
      ],
      "explanation": "(E) Correta (inadequada): a locução conjuntiva intercalada 'por isso' veio isolada apenas antes, faltando a segunda vírgula obrigatória ('..., e, por isso, trouxeram...'). (A), (B), (C) e (D) seguem a norma culta (em C, o adjunto anteposto sem vírgula ainda é aceito pela extensão limítrofe pela banca)."
    },
    "pon-fgv-off-3": {
      "question": "[OFICIAL FGV — TJ-RO, Analista Judiciário – Médico do Trabalho / Ebook 2 Q14] Em todas as frases abaixo foram empregadas formas do tempo verbal do imperfeito (indicativo ou subjuntivo); a frase em que essa forma verbal tem o valor de ação passada dentro da qual ocorre outra é:",
      "options": [
        "Minha filha tinha uma postura muito elegante.",
        "Enquanto dormia, roubaram o relógio dela.",
        "Eles pensavam visitar o centro na segunda-feira.",
        "Se tivesse dinheiro, comprava esse carro.",
        "Olha só onde estava o meu relógio."
      ],
      "explanation": "(B) Correta: 'dormia' (pretérito imperfeito do indicativo) expressa uma ação durativa em curso no passado dentro da qual irrompe o evento pontual 'roubaram'. (A) Descreve estado contínuo único. (C) Pensamento anterior a uma intenção. (D) Hipótese condicional ('tivesse' / 'comprava'). (E) Estado anterior ao ato presente de olhar."
    },
    "pon-fgv-off-4": {
      "question": "[OFICIAL FGV — IMBEL, 2021, Set 1, Q15] “Diz-se da melhor companhia: sua conversa é instrutiva; seu silêncio, formativo.” O emprego da vírgula é justificado na frase acima pela mesma razão em que ocorre na seguinte frase:",
      "options": [
        "“A imaginação não faz castelos no ar, mas transforma cabanas em castelos no ar.”",
        "“O homem ama a companhia, mesmo que seja apenas a de uma vela que queima.”",
        "“Para o desesperado, a partida não parece menos impossível do que o retorno.”",
        "“Ai de quem é só, pois se cai não tem quem o levante.”",
        "“Beber pouco é bom. Não beber, trágico.”"
      ],
      "explanation": "(E) Correta: em 'Não beber, [é] trágico', a vírgula marca a elipse (zeugma) do verbo 'é', exatamente como em 'seu silêncio, [é] formativo'. (A) Separa oração coordenada adversativa. (B) Separa oração adverbial concessiva. (C) Isola adjunto adverbial anteposto. (D) Separa oração coordenada explicativa."
    },
    "pon-fgv-off-5": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Professor de Português, 2019 / comentadas.md Q77] “Oscar tinha um sítio. Um dia Oscar resolveu levar na camioneta um pouco de esterco do sítio, que era no interior de Minas, para o jardim de sua casa na capital. Na barreira foi interpelado pelo guarda: - O que é que o senhor está levando aí nesse saco? - Esterco – respondeu Oscar, farejando aborrecimento...” (Fernando Sabino) Considerando-se que um texto narrativo supõe a sequência cronológica de ações ou acontecimentos, as formas verbais que documentam uma sequência temporal são:",
      "options": [
        "tinha / resolveu levar.",
        "era / foi interpelado.",
        "foi interpelado / está levando.",
        "está levando / farejando.",
        "farejando / sabia."
      ],
      "explanation": "(C) Correta: primeiro o guarda interpelou ('foi interpelado') e, em seguida, perguntou o que ele 'está levando', configurando sucessão cronológica de ações. (A) e (B) 'tinha' e 'era' estão no pretérito imperfeito com valor descritivo/ambientação, não ação anterior em cadeia. (D) 'farejando' indica simultaneidade com 'respondeu'. (E) Não há relação sequencial direta entre 'farejando' e 'sabia'."
    },
    "pon-fgv-off-6": {
      "question": "[OFICIAL FGV — TJ-AL, Técnico Judiciário, 2018 / comentadas.md Q80] “Tenho comentado aqui na Folha em diversas crônicas, os usos da internet, que se ressente ainda da falta de uma legislação específica...” O tempo verbal destacado em “Tenho comentado aqui na Folha” indica uma ação que:",
      "options": [
        "se iniciou e terminou no passado;",
        "mostra início indeterminado e continuidade no presente;",
        "indica repetição sem determinação de tempo;",
        "se iniciou no passado e termina no presente;",
        "se localiza antes de outra ação também passada."
      ],
      "explanation": "(B) Correta: o pretérito perfeito composto do indicativo ('tenho comentado') expressa ação iniciada em ponto indeterminado do passado que se repete/continua até o momento presente. (A) Corresponde ao pretérito perfeito simples. (C) Desconsidera o vínculo com o presente. (D) 'termina no presente' contradiz a continuidade em aberto. (E) Corresponde ao pretérito mais-que-perfeito."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Por que 'Nunca publicar-se-á o edital' está incorreto na norma culta?",
      "strongAnswerHint": "Porque a palavra negativa 'Nunca' é fator obrigatório de próclise, prevalecendo sobre a regra de mesóclise do futuro do presente; a forma correta é 'Nunca se publicará o edital'."
    }
  ],
  "furtherReadingNotes": [
    "Capítulos 11 (Colocação, pp. 323–332), 13 (Verbo, pp. 462–495) e 21 (Pontuação, pp. 657–684)."
  ],
  "theory": [
    {
      "title": "1. O Problema de Leitura e Escrita que o Tema Resolve",
      "summary": "Na FGV, pontuação, tempos verbais e colocação pronominal não são cobrados como decoreba isolada, mas pela mudança de sentido (vírgula deslocando foco), quebra de correlação temporal e inadequações à norma culta em reescritas.",
      "keyPoints": [
        "Problema na pontuação: inserir uma única vírgula entre o sujeito e o verbo (ou entre o verbo e o objeto) invalida uma reescrita aparentemente perfeita.",
        "Problema verbal e pronominal: misturar pretérito imperfeito do subjuntivo com futuro do presente ('Se analisasse, evitará') quebra a correlação verbal, e iniciar frases com 'Se aplica...' viola a colocação pronominal culta."
      ]
    },
    {
      "title": "2. Teoria Passo a Passo: Pontuação (Vírgula, Ponto e Vírgula, Dois-Pontos)",
      "summary": "Emprego sintático e melódico dos sinais de pontuação segundo Celso Cunha (Cap. 21, pp. 657–684).",
      "keyPoints": [
        "Vírgula proibida: NUNCA se usa uma única vírgula separando sujeito de verbo, verbo de complemento (OD/OI) ou nome de complemento nominal. Se houver intercalação no meio, usam-se DUAS vírgulas ('O auditor, após a análise, assinou o termo').",
        "Vírgula obrigatória: isola vocativo ('Senhores, atenção'), aposto explicativo ('O Bacen, autarquia federal, publicou...'), orações intercaladas, conjunções deslocadas ('porém', 'portanto'), orações adjetivas explicativas e adverbiais antepostas.",
        "Adjunto adverbial deslocado: quando longo (3 ou mais palavras) e anteposto ou intercalado, isola-se por vírgula ('No último trimestre de 2025, os ataques cresceram'); quando curto ('Hoje choveu'), a vírgula é facultativa — salvo para evitar ambiguidade.",
        "Ponto e vírgula (;) e Dois-pontos (:): ponto e vírgula separa orações coordenadas extensas ou que já contenham vírgulas internas, além de itens enumerados; dois-pontos anunciam citação, enumeração ou esclarecimento.",
        "Vírgula facultativa × obrigatória em adjunto adverbial anteposto e intercalação de 'por isso' (FGV — MP-AL 2018 & CM Salvador 2017): adjunto adverbial anteposto curto ('Numa democracia,') tem vírgula facultativa; longo ('Em um regime de liberdades,') tem vírgula obrigatória. Locuções conjuntivas intercaladas ('..., e, por isso, trouxeram...') exigem obrigatoriamente AMBAS as vírgulas.",
        "Vírgula por zeugma/elipse verbal e colchetes editorial: a vírgula marca a supressão de verbo já citado ('sua conversa é instrutiva; seu silêncio, formativo' / 'Beber pouco é bom. Não beber, trágico'). Em citações, colchetes '[...]' sinalizam acréscimo ou ajuste editorial externo ao autor original."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Tempos, Modos Verbais e Correlação",
      "summary": "Valores semânticos de Indicativo, Subjuntivo e Imperativo e harmonia entre tempos verbais (Celso Cunha, Cap. 13, pp. 462–495).",
      "keyPoints": [
        "Modo Indicativo (fato/certeza): Presente (atualidade, verdade universal ou hábito); Pretérito Perfeito (fato concluído no passado); Pretérito Imperfeito (fato contínuo/habitual no passado ou cortesia: 'Queria pedir...'); Pretérito Mais-que-perfeito (passado anterior a outro passado: 'Quando cheguei, já saíra / tinha saído').",
        "Modo Subjuntivo (hipótese/dúvida/desejo): Presente ('Espero que faça'); Pretérito Imperfeito ('Se fizesse'); Futuro ('Quando fizer').",
        "Correlação Verbal clássica: (1) Futuro do Subjuntivo + Futuro do Presente ('Se o banco investir, reduzirá falhas'); (2) Pretérito Imperfeito do Subjuntivo + Futuro do Pretérito ('Se o banco investisse, reduziria falhas').",
        "Modo Imperativo: forma-se do Presente do Indicativo (2ªs pessoas sem '-s') e do Presente do Subjuntivo (demais pessoas). Não misturar 'tu' com 'você' no mesmo enunciado.",
        "Valores aspectuais e sequência cronológica cobrados pela FGV: (1) Pretérito perfeito composto ('Tenho comentado') indica início indeterminado no passado com continuidade/repetição até o presente; (2) Pretérito mais-que-perfeito simples equivale ao composto ('brotara' = 'havia brotado'); (3) Pretérito imperfeito marca ação durativa interrompida por outra ('Enquanto dormia, roubaram...') ou ambientação estática (que NÃO marca progressão cronológica numa narrativa — apenas verbos de ação marcam sequência); (4) Presente histórico confere dinamismo a fatos passados; (5) Atenção a irregularidades verbais clássicas ('Se você fizer, eu também farei', nunca 'fazerei'; 'prover -> provejo', não 'provo')."
      ]
    },
    {
      "title": "4. Teoria Passo a Passo: Colocação dos Pronomes Átonos",
      "summary": "Regras de próclise, mesóclise e ênclise dos pronomes oblíquos átonos ('o, a, lhe, me, te, se, nos') (Celso Cunha, Cap. 11, pp. 323–332).",
      "keyPoints": [
        "Próclise (pronome ANTES do verbo): obrigatória diante de palavras atrativas — negativas ('não, nunca, jamais'), advérbios sem pausa ('sempre, já, talvez'), pronomes relativos ('que, o qual, onde'), pronomes indefinidos/interrogativos ('tudo, alguém, quem') e conjunções subordinativas ('embora, quando, se, porque').",
        "Bloqueio da próclise: NUNCA se inicia período com pronome átono na norma culta ('Entregou-se o relatório', nunca 'Se entregou'); vírgula após advérbio ou sujeito também neutraliza a atração e pede ênclise ('Ontem, entregou-se o relatório').",
        "Mesóclise (pronome NO MEIO do verbo): ocorre apenas com verbos no Futuro do Presente ou Futuro do Pretérito, quando NÃO houver palavra atrativa nem início proibido ('Realizar-se-á a auditoria'; mas com 'Não', volta à próclise: 'Não se realizará').",
        "Ênclise (pronome DEPOIS do verbo): padrão em início de frase, após pausa/vírgula, no imperativo afirmativo ('Faça-o') e com gerúndio sem palavra atrativa ('enviando-lhe')."
      ]
    },
    {
      "title": "5. Como a FGV Cobra Pontuação, Verbos e Colocação",
      "summary": "Padrão observado nos materiais BACEN (Resumos 01 e 02): a banca testa vírgula por troca de sentido, correlação verbal em condicionais e atração proclítica em períodos com 'que' ou 'não' [VERIFICAR distribuição estatística].",
      "keyPoints": [
        "Em locuções verbais sem palavra atrativa, o pronome pode ficar após o auxiliar ('Deve-se fazer') ou após o verbo principal no infinitivo/gerúndio ('Deve fazer-se'), nunca solto sem hífen.",
        "Pontuação expressiva (travessão/parênteses) e locuções verbais: travessões duplos e parênteses isolam comentários ou retificações do enunciador; em locuções verbais sem palavra atrativa, admite-se ênclise ao auxiliar ('Deve-se revisar') ou ao infinitivo/gerúndio ('Deve revisar-se')."
      ]
    }
  ]
};
