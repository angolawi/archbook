import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Voz Passiva Analítica ('foram revisados') vs Sintética ('revisaram-se')",
      "strengths": "A analítica deixa explícito o sujeito paciente antes do verbo; a sintética é mais concisa em textos normativos.",
      "weaknesses": "Na sintética com sujeito posposto no plural, muitos esquecem de flexionar o verbo.",
      "bestFor": "Usar passiva sintética apenas conferindo a ausência de preposição e a flexão correta."
    }
  ],
  "failureModes": [
    {
      "name": "Flexionar Verbo Impessoal ('Houveram' / 'Fazem dez anos')",
      "symptom": "Concordar 'haver' (= existir) ou 'fazer' (tempo) com o termo seguinte no plural.",
      "mitigation": "Trocar mentalmente 'haver' por 'existir': só 'existir' vai para o plural ('Existiam falhas' / 'Havia falhas')."
    }
  ],
  "codeExample": {
    "title": "Checklist Rápido — Concordância, Regência & Crase",
    "summary": "Testes imediatos para resolver questões FGV sem hesitação."
  },
  "quiz": {
    "crc-fgv-2": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a frase em que a regência verbal e o emprego do pronome relativo estão de acordo com a norma culta.",
      "options": [
        "A resolução que nos referimos foi publicada ontem.",
        "O protocolo que obedecemos garante a integridade dos logs.",
        "O cargo que o analista aspira exige dedicação integral.",
        "A reunião que assistimos durou três horas.",
        "A norma a que os bancos se submeteram já está vigente."
      ],
      "explanation": "(A) Errada: 'referir-se' exige 'a' ('a que nos referimos'). (B) Errada: 'obedecer' exige 'a' ('a que obedecemos'). (C) Errada: 'aspirar' (= almejar) exige 'a' ('a que o analista aspira'). (D) Errada: 'assistir' (= presenciar) exige 'a' ('a que assistimos'). (E) Correta: 'submeter-se a' deslocou corretamente a preposição 'a' para antes de 'que' (Celso Cunha, Cap. 13, p. 531)."
    },
    "crc-fgv-4": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Os comprovantes seguem _____ e a planilha vai _____ ao processo.' Os termos que preenchem corretamente as lacunas são:",
      "options": [
        "anexo / anexas",
        "anexos / anexa",
        "anexas / anexo",
        "anexa / anexos",
        "em anexo / anexos"
      ],
      "explanation": "(A), (C), (D) e (E) Erradas: não respeitam a concordância nominal de 'anexo' com os respectivos sujeitos. (B) Correta: 'anexos' concorda no masculino plural com 'Os comprovantes', e 'anexa' concorda no feminino singular com 'a planilha' (Celso Cunha, Cap. 10, p. 285)."
    },
    "crc-fgv-5": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O regulador prefere a prevenção contínua _____ medidas meramente punitivas.' Mantendo a regência culta do verbo 'preferir', a lacuna preenche-se corretamente com:",
      "options": [
        "do que",
        "mais do que",
        "a",
        "que",
        "perante"
      ],
      "explanation": "(A) e (B) Erradas: a norma culta rejeita 'preferir... do que / mais do que'. (C) Correta: o verbo 'preferir' rege a preposição 'a' ('preferir X a Y') (Celso Cunha, Cap. 13, p. 545). (D) e (E) Erradas: não atendem à regência do verbo."
    },
    "crc-fgv-7": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Esqueci _____ o prazo regulamentar, mas lembrei-me _____ compromisso na hora.' As lacunas preenchem-se corretamente com:",
      "options": [
        "do / o",
        "o / do",
        "ao / ao",
        "do / do",
        "o / o"
      ],
      "explanation": "(A), (C), (D) e (E) Erradas: misturam as formas pronominal e não pronominal. (B) Correta: sem pronome ('Esqueci'), o verbo é VTD ('Esqueci o prazo'); com pronome 'me' ('lembrei-me'), exige preposição 'de' ('lembrei-me do compromisso') (Celso Cunha, Cap. 13, p. 539)."
    },
    "crc-fgv-8": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Os relatórios devem permanecer _____ e os auditores precisam ficar _____ durante a inspeção.' Preenchem corretamente as lacunas:",
      "options": [
        "em anexo / alerta",
        "em anexos / alertas",
        "anexo / alertas",
        "em anexo / alertos",
        "anexas / alerta"
      ],
      "explanation": "(A) Correta: a locução 'em anexo' e o advérbio 'alerta' (= atentamente) são invariáveis. (B), (C), (D) e (E) Erradas: flexionam indevidamente termos invariáveis ou erram gênero/número de 'relatórios'."
    },
    "crc-fgv-10": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que a troca de 'a' por 'à' ALTERA o sentido ou viola a correção gramatical.",
      "options": [
        "Entreguei o relatório a Ana. / Entreguei o relatório à Ana.",
        "Caminhei até a sala de reuniões. / Caminhei até à sala de reuniões.",
        "Obedeço a minha diretoria. / Obedeço à minha diretoria.",
        "O auditor cheirava a prova documental. / O auditor cheirava à prova.",
        "Devolvi o acesso a sua equipe. / Devolvi o acesso à sua equipe."
      ],
      "explanation": "(A), (B), (C) e (E) Erradas: em todas, a crase é facultativa (nome próprio feminino, após 'até', possessivo feminino singular) sem alterar o sentido. (D) Correta: sem crase ('a prova'), 'prova' é objeto direto; 'cheirar à prova' (com crase) mudaria para sentido figurado/intransitivo impróprio ou erro de regência."
    },
    "crc-fgv-11": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O atendimento funcionará de segunda _____ sexta, mas a análise presencial ocorrerá da primeira _____ última semana do mês.' As lacunas preenchem-se corretamente com:",
      "options": [
        "à / a",
        "a / à",
        "à / à",
        "a / a",
        "para / à"
      ],
      "explanation": "(A), (C), (D) e (E) Erradas: quebram o paralelismo entre 'de... a...' (sem artigo) e 'da... à...' (com artigo). (B) Correta: 'de segunda a sexta' não admite artigo em 'de', logo não há crase em 'a'; já 'da primeira à última' traz artigo em 'da' ('de+a'), exigindo crase em 'à' ('a+a')."
    },
    "crc-fgv-12": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Apenas 15% da equipe técnica _____ o novo procedimento na primeira rodada.' Considerando as regras cultas de concordância com porcentagem, é correto afirmar que:",
      "options": [
        "apenas a forma plural 'aprovaram' é aceita pela norma culta",
        "apenas o singular 'aprovou' é aceito porque todo numeral percentual é invariável",
        "o verbo deve ficar no singular ('aprovou'), concordando com o especificador singular 'da equipe técnica'",
        "trata-se de oração sem sujeito com verbo impessoal",
        "a concordância depende do advérbio 'Apenas'"
      ],
      "explanation": "(A) e (B) Erradas: com porcentagem + especificador singular ('da equipe'), o verbo fica no singular ('aprovou'). (C) Correta: segundo Celso Cunha (Cap. 13, p. 516), com frações/porcentagens, o verbo concorda com o determinante/especificador singular. (D) e (E) Erradas."
    },
    "crc-fgv-off-1": {
      "question": "[OFICIAL FGV — ALERJ, Especialista Legislativo – Registro de Debates, 2016 / Ebook 1 Q51] Assinale a frase em que a concordância verbal está realizada corretamente:",
      "options": [
        "Havia acontecido outros acidentes no mesmo local;",
        "Para o bolo, deve bastar duas xícaras de farinha;",
        "Vão terminar ocorrendo novos desabamentos;",
        "Acho que no inverno farão dias menos frios;",
        "Embora se tratem de resultados bons, é necessário estudar mais."
      ],
      "explanation": "(C) Correta: em 'Vão terminar ocorrendo novos desabamentos', o sujeito plural 'novos desabamentos' leva o auxiliar da locução ('vão') ao plural. (A) 'Haver' aqui é auxiliar de 'acontecido' (verbo pessoal), logo deveria concordar com 'outros acidentes' ('Haviam acontecido'). (B) Sujeito 'duas xícaras' exige 'devem bastar'. (D) 'Fazer' indicando clima/tempo é impessoal ('fará'). (E) 'Tratar-se de' exige 3ª pessoa do singular ('Embora se trate de resultados bons')."
    },
    "crc-fgv-off-2": {
      "question": "[OFICIAL FGV — TJ-AL, Técnico Judiciário, 2017 / Ebook 1 Q37] “No fundo, é um problema técnico que os avanços da informática mais cedo ou mais tarde colocarão à disposição dos usuários e das autoridades.” O acento grave indicativo da crase empregado nesse segmento é devido ao mesmo fator da seguinte frase:",
      "options": [
        "À noite, todos os gatos são pardos;",
        "Pagar à vista é coisa rara hoje em dia;",
        "Entregou o livro à aluna;",
        "Saiu à procura da namorada;",
        "Ficava contente à proporção que superava os obstáculos."
      ],
      "explanation": "(D) Correta: tanto 'à disposição de' quanto 'à procura de' são locuções prepositivas femininas (nucleadas por substantivo feminino e encerradas por preposição 'de'). (A) e (B) São locuções adverbiais femininas. (C) Resulta de regência verbal + artigo definido. (E) É locução conjuntiva proporcional."
    },
    "crc-fgv-off-3": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Agente de Fiscalização Municipal, 2019 / Ebook 1 Q98] Nas opções a seguir, a primeira oração foi reescrita de modo a dar-se a ela um caráter genérico, com a utilização da partícula 'se'. Assinale a opção em que isso foi feito de forma gramaticalmente incorreta.",
      "options": [
        "Todo mundo viu a morte de perto. / Viu-se a morte de perto.",
        "As pessoas reclamam de tudo. / Reclama-se de tudo.",
        "Muita gente pensa o contrário de todos. / Pensa-se o contrário de todos.",
        "Muitas pessoas não respeitam os horários. / Desrespeitam-se os horários.",
        "Todos cometem as mesmas falhas. / Comete-se as mesmas falhas."
      ],
      "explanation": "(E) Correta (incorreta gramaticalmente): 'cometer' é VTD, portanto o 'se' é pronome apassivador e o verbo deve concordar com o sujeito paciente plural 'as mesmas falhas' ('Cometem-se as mesmas falhas'). (A) e (D) Concordam corretamente com o sujeito paciente. (B) e (C) Têm VTI/VI com IIS na 3ª pessoa do singular."
    },
    "crc-fgv-off-4": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Analista Engenharia Civil, 2019 / comentadas.md Q97] Assinale a opção em que a frase mostra erro de concordância nas expressões percentuais.",
      "options": [
        "No Brasil, apenas 1% têm tudo.",
        "Apenas 10% das prostitutas caem na vida.",
        "Mais valem 10% de mil do que 100% de dez.",
        "O Brasil é o único país do mundo com 110% de corrupção.",
        "Havia 50% de bons ladrões no tempo de Cristo."
      ],
      "explanation": "(A) Correta (erro de concordância): sem determinante plural, '1%' leva o verbo obrigatoriamente ao singular ('apenas 1% tem tudo'). (B) e (C) Tanto o numeral plural quanto o especificador plural justificam o verbo no plural. (D) Concorda com 'O Brasil'. (E) 'Haver' impessoal (= existir) permanece no singular."
    },
    "crc-fgv-off-5": {
      "question": "[OFICIAL FGV — MPE-RJ, Analista, 2016 / comentadas.md Q104] “...que vise à promoção de políticas de controle”; nesse segmento emprega-se corretamente a regência do verbo 'visar', que muda de sentido conforme seja transitivo direto ou transitivo indireto. O verbo abaixo em que NÃO ocorre a mesma possibilidade de dupla regência e duplo sentido é:",
      "options": [
        "aspirar;",
        "assistir;",
        "carecer;",
        "chamar;",
        "precisar."
      ],
      "explanation": "(C) Correta: 'carecer' (= precisar/necessitar) é exclusivamente transitivo indireto ('carecer de'), não alternando sentido entre VTD e VTI. (A) 'aspirar' (inalar VTD × almejar VTI). (B) 'assistir' (ajudar VTD/VTI × presenciar VTI). (D) 'chamar' (convocar VTD × qualificar VTD/VTI). (E) 'precisar' (indicar com exatidão VTD × necessitar VTI)."
    },
    "crc-fgv-off-6": {
      "question": "[OFICIAL FGV — IMBEL, 2021, Set 1, Q7] “A história é um pesadelo do qual estou tentando acordar.” Nesta frase emprega-se corretamente a expressão “do qual” em função de ter sido empregado o verbo “acordar”. Assinale a opção em que o termo sublinhado está empregado corretamente.",
      "options": [
        "“A cultura histórica tem o objetivo de manter viva a consciência de que a sociedade humana tem do próprio passado.”",
        "“A história é uma galeria de quadros de onde há poucos originais e muitas cópias.”",
        "“Compra não o que consideras oportuno, mas no que te falta.”",
        "“A maior parte das coisas de que dizemos e fazemos não é necessária.”",
        "“Esses são os problemas de que devemos falar na reunião.”"
      ],
      "explanation": "(E) Correta: o verbo 'falar' (no sentido de tratar/discorrer) rege a preposição 'de' ('falar dos problemas'), justificando 'de que' antes do pronome relativo. (A) 'Ter consciência' já traz 'do próprio passado', sobrando 'de' antes de 'que'. (B) 'Há' não pede 'de onde' (seria 'em que/onde'). (C) 'Faltar' não rege 'em' ('mas o que te falta'). (D) 'Dizer e fazer' são VTDs ('as coisas que dizemos e fazemos')."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Como distinguir rapidamente quando usar singular ou plural diante de verbo + 'se'?",
      "strongAnswerHint": "Verifique a transitividade e a presença de preposição: sem preposição (VTD), o termo é sujeito paciente e o verbo concorda com ele ('Publicaram-se as normas'); com preposição (VTI), o 'se' indetermina o sujeito e o verbo fica na 3ª pessoa do singular ('Precisa-se de normas')."
    }
  ],
  "furtherReadingNotes": [
    "Capítulos 10 (Concordância nominal), 13 (Concordância e Regência verbal) e 15 (Crase)."
  ],
  "theory": [
    {
      "title": "1. O Problema de Leitura e Escrita que o Tema Resolve",
      "summary": "Erros de concordância com 'se' ou verbos impessoais, omissão de preposição antes de pronomes relativos e uso indevido do acento grave (crase) são os desvios mais penalizados em provas objetivas e discursivas da FGV.",
      "keyPoints": [
        "Na concordância, o erro clássico ocorre quando o sujeito está posposto ao verbo ('Falta recursos' em vez de 'Faltam recursos') ou quando se confunde partícula apassivadora com índice de indeterminação do sujeito.",
        "Na regência, usar 'assistir o jogo' no sentido de presenciar ou omitir o 'a' antes de 'que' ('o filme que assisti') viola a norma culta cobrada pela FGV."
      ]
    },
    {
      "title": "2. Teoria Passo a Passo: Concordância Verbal e Nominal",
      "summary": "Harmonia flexional entre verbo e sujeito, e entre substantivo e seus determinantes (Celso Cunha, Cap. 10, pp. 284–288; Cap. 13, pp. 510–529; Resumo 03).",
      "keyPoints": [
        "Regra geral verbal: o verbo concorda em número e pessoa com o núcleo do sujeito, esteja ele antes ou depois do verbo ('Publicaram-se ontem as normas').",
        "Pronome 'se' (Celso Cunha, Cap. 11, pp. 319–321; Cap. 13, p. 517): com VTD (Verbo Transitivo Direto — sem preposição), o 'se' é Partícula Apassivadora (PA), o termo seguinte é sujeito paciente e o verbo concorda com ele ('Analisam-se os dados' = Os dados são analisados). Com VTI (Verbo Transitivo Indireto — com preposição) ou VI, o 'se' é Índice de Indeterminação do Sujeito (IIS) e o verbo fica obrigatoriamente na 3ª pessoa do singular ('Precisa-se de analistas').",
        "Verbos impessoais: 'haver' (= existir/ocorrer/tempo decorrido) e 'fazer' (= tempo decorrido) são impessoais e ficam sempre na 3ª pessoa do singular ('Havia dúvidas'; 'Faz dez anos'). Já 'existir', 'ocorrer' e 'acontecer' são pessoais e concordam normalmente ('Existiam dúvidas').",
        "Expressões partitivas ('a maioria de', 'grande parte de') + plural: admitem concordância no singular (com o núcleo) ou no plural (atrativa com o especificador).",
        "Concordância nominal: adjetivo posposto a substantivos de gêneros diferentes vai para o masculino plural ou concorda com o mais próximo ('relatório e ata aprovados' / 'aprovada'); adjetivo anteposto concorda com o mais próximo ('novas metas e planos'). 'Anexo', 'incluso', 'obrigado' concordam normalmente; 'em anexo' e 'alerta' são invariáveis.",
        "Auxiliar de verbo impessoal × 'haver' como auxiliar de verbo pessoal (FGV — ALERJ 2016): quando 'haver' (= existir/ocorrer) é principal, transmite impessoalidade ao auxiliar ('devia haver erros'); MAS quando 'haver' é AUXILIAR de um verbo principal pessoal ('Haviam acontecido outros acidentes' ou 'Havia acontecido' — na ALERJ 2016 a FGV exigiu flexão plural do auxiliar 'Haviam acontecido' diante de 'outros acidentes'), ele concorda com o sujeito. 'Existir' sempre concorda ('deviam existir'). 'Tratar-se de' (VTI + IIS) fica sempre na 3ª pessoa do singular ('Embora se trate de resultados bons').",
        "Verbos intransitivos não admitem passiva e 'se' expletivo: 'Um homem acorda' não pode ser reescrito como 'Um homem é acordado'; em 'foi-se embora', o 'se' é partícula expletiva/de realce."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Regência Verbal, Nominal e Relativos",
      "summary": "Relação de dependência entre o termo regente (verbo ou nome) e seu complemento preposicionado ou direto (Celso Cunha, Cap. 13, pp. 530–550; Resumo 03).",
      "keyPoints": [
        "Verbos com mudança de sentido pela regência: 'assistir' (= ver/presenciar -> VTI com 'a': 'assistir ao debate'; = ajudar -> VTD: 'assistir o cliente'); 'visar' (= ter por objetivo -> VTI com 'a': 'visar à eficiência'; = dar visto/mirar -> VTD); 'aspirar' (= desejar -> VTI com 'a'; = inalar -> VTD).",
        "Outros verbos FGV: 'obedecer / desobedecer' (sempre VTI com 'a'); 'pagar / perdoar' (coisa = OD, pessoa = OI com 'a'); 'preferir' (preferir X a Y, nunca 'do que' nem 'mais'); 'esquecer / lembrar' (sem pronome = VTD: 'Esqueci o prazo'; com pronome 'se' = VTI com 'de': 'Esqueci-me do prazo').",
        "Regência com pronomes relativos: a preposição exigida pelo verbo/nome da oração adjetiva desloca-se para ANTES do pronome relativo ('A norma a que obedecemos'; 'O cargo a que aspiro'; 'A lei de que tratamos').",
        "Dupla regência com mudança de sentido e restrições de 'onde'/'aonde': 'visar', 'aspirar', 'assistir', 'chamar' e 'precisar' mudam sentido entre VTD e VTI (a FGV aceita 'assistir' = ajudar como VTD ou VTI); já 'carecer' é exclusivamente VTI ('carecer de'). 'Onde' é proibido para retomar pessoas/conceitos não espaciais ('aos ingleses, onde...' = erro) e deve virar 'aonde' com verbos de movimento que regem 'a' ('chegar aonde', 'ir aonde')."
      ]
    },
    {
      "title": "4. Teoria Passo a Passo: Emprego da Crase",
      "summary": "Crase é a fusão da preposição 'a' com o artigo definido 'a(s)' ou com o 'a' inicial dos demonstrativos 'aquele(s), aquela(s), aquilo' (Celso Cunha, Cap. 15, p. 576; Resumo 03).",
      "keyPoints": [
        "Teste da substituição: troque a palavra feminina por uma masculina equivalente. Se aparecer 'ao', há crase ('Refiro-me à norma' -> 'Refiro-me ao regulamento').",
        "Casos proibidos: antes de verbo ('disposto a colaborar'), antes de palavra masculina ('a prazo'), antes de pronomes pessoais/indefinidos/tratamento em geral ('a ela', 'a cada', 'a Vossa Senhoria'), entre palavras repetidas ('cara a cara') e quando um 'a' no singular precede substantivo no plural ('refiro-me a normas').",
        "Casos facultativos (3 clássicos): (1) antes de nome próprio feminino de pessoa ('Entreguei a/à Maria'); (2) antes de pronome possessivo feminino adjetivo no singular ('Refiro-me a/à sua meta'); (3) após a preposição 'até' ('Fui até a/à sede').",
        "Locuções adverbiais, prepositivas e conjuntivas femininas: levam crase ('à noite', 'às vezes', 'à medida que', 'à proporção que', 'à procura de'). Com 'casa' (lar próprio) e 'terra' (chão firme) sem determinante, não há crase; com determinante, há ('Voltei à casa dos meus pais').",
        "Casos de borda da crase na FGV: (1) Paralelismo comparativo sem crase quando o termo é sujeito de verbo elíptico ('tão tentadora quanto a mais bonita sobremesa [é]'); (2) Dupla preposição proíbe crase ('trouxe para a América'); (3) Classificação do fator motivador da crase: distinguir locução prepositiva ('à disposição de', 'à procura de') de locução adverbial ('à noite', 'à vista'), locução conjuntiva ('à proporção que') e regência + artigo ('à aluna', 'à qual')."
      ]
    },
    {
      "title": "5. Como a FGV Cobra Concordância, Regência e Crase",
      "summary": "Padrão observado nos materiais BACEN (Resumo 03): a banca testa voz passiva sintética ('se' + plural), preposição antes de 'que/qual' e crase em paralelismo e locuções [VERIFICAR distribuição estatística].",
      "keyPoints": [
        "Erro recorrente FGV: colocar crase em 'a' singular diante de plural ('atendimento à pessoas') ou esquecer a crase em 'àquele' após verbo transitivo indireto ('refiro-me àquele caso').",
        "Porcentagens e crase em paralelismo: com porcentagem seguida de determinante ('25% dos bancos'), o verbo concorda com o numeral ou com o especificador ('aprovaram' / 'aprovou'); no paralelismo com 'de... a...' sem artigo, não há crase ('de segunda a sexta'), mas com artigo definido em ambos há crase ('da segunda à sexta')."
      ]
    }
  ]
};
