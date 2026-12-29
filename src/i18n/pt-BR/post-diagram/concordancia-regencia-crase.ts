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
    "crc-fgv-1": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que a concordância verbal respeita integralmente a norma culta.",
      "options": [
        "Houveram diversas falhas na transmissão dos dados.",
        "Tratam-se de diretrizes essenciais para a estabilidade.",
        "Analisam-se, trimestralmente, os indicadores de liquidez.",
        "Fazem cinco anos que o sistema entrou em produção.",
        "Precisam-se de novos auditores especializados em nuvem."
      ],
      "explanation": "(A) Errada: 'haver' (= existir) é impessoal ('Houve'). (B) Errada: 'tratar de' é VTI + IIS ('Trata-se'). (C) Correta: 'analisar' é VTD + partícula apassivadora 'se', logo concorda com o sujeito paciente plural 'os indicadores' (Celso Cunha, Cap. 13, p. 517). (D) Errada: 'fazer' temporal é impessoal ('Faz'). (E) Errada: 'precisar de' é VTI + IIS ('Precisa-se')."
    },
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
    "crc-fgv-3": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que o uso do acento indicativo de crase está integralmente correto.",
      "options": [
        "O comitê referiu-se àquele relatório técnico divulgado em março.",
        "A medida aplica-se à todas as instituições financeiras.",
        "O sistema começou à operar após a manutenção programada.",
        "O acesso foi restrito à usuários com autenticação multifator.",
        "A equipe encaminhou as recomendações à Vossa Senhoria."
      ],
      "explanation": "(A) Correta: 'referir-se' exige preposição 'a', que se funde ao demonstrativo 'aquele' ('àquele') (Celso Cunha, Cap. 15, p. 576). (B) Errada: crase proibida antes de pronome indefinido ('todas'). (C) Errada: crase proibida antes de verbo. (D) Errada: 'a' no singular antes de plural ('usuários') não leva crase. (E) Errada: crase proibida antes de pronome de tratamento."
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
    "crc-fgv-6": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a frase em que a crase é FACULTATIVA segundo a gramática normativa.",
      "options": [
        "O banco aderiu à nova política de segurança.",
        "As diretrizes aplicam-se às operações internacionais.",
        "A auditoria foi entregue à sua coordenadora.",
        "À medida que os riscos crescem, aumentam os controles.",
        "O parecer refere-se àquela instrução normativa."
      ],
      "explanation": "(A), (B), (D) e (E) Erradas: em todas, a crase é obrigatória. (C) Correta: antes de pronome possessivo feminino adjetivo no singular ('sua coordenadora'), o uso do artigo é facultativo, tornando a crase facultativa."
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
    "crc-fgv-9": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Mais de um servidor apresentou falha após a atualização.' Sobre a concordância do verbo 'apresentou', é correto afirmar que:",
      "options": [
        "deveria ir obrigatoriamente para o plural por causa da ideia de quantidade",
        "está incorreto porque 'Mais de um' exige sempre verbo no plural",
        "está correto no singular, concordando com o numeral 'um' (só iria ao plural se houvesse reciprocidade ou repetição da expressão)",
        "trata-se de verbo impessoal sem sujeito determinado",
        "concorda com 'falha' por atração sintática"
      ],
      "explanation": "(A) e (B) Erradas: a regra geral com 'Mais de um' pede singular. (C) Correta: 'Mais de um' concorda com 'um' no singular, salvo indicação de reciprocidade ('Mais de um colega se abraçaram') ou repetição ('Mais de um... mais de um') (Celso Cunha, Cap. 13, p. 514). (D) e (E) Erradas: 'apresentar' é pessoal."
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
        "Concordância nominal: adjetivo posposto a substantivos de gêneros diferentes vai para o masculino plural ou concorda com o mais próximo ('relatório e ata aprovados' / 'aprovada'); adjetivo anteposto concorda com o mais próximo ('novas metas e planos'). 'Anexo', 'incluso', 'obrigado' concordam normalmente; 'em anexo' e 'alerta' são invariáveis."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Regência Verbal, Nominal e Relativos",
      "summary": "Relação de dependência entre o termo regente (verbo ou nome) e seu complemento preposicionado ou direto (Celso Cunha, Cap. 13, pp. 530–550; Resumo 03).",
      "keyPoints": [
        "Verbos com mudança de sentido pela regência: 'assistir' (= ver/presenciar -> VTI com 'a': 'assistir ao debate'; = ajudar -> VTD: 'assistir o cliente'); 'visar' (= ter por objetivo -> VTI com 'a': 'visar à eficiência'; = dar visto/mirar -> VTD); 'aspirar' (= desejar -> VTI com 'a'; = inalar -> VTD).",
        "Outros verbos FGV: 'obedecer / desobedecer' (sempre VTI com 'a'); 'pagar / perdoar' (coisa = OD, pessoa = OI com 'a'); 'preferir' (preferir X a Y, nunca 'do que' nem 'mais'); 'esquecer / lembrar' (sem pronome = VTD: 'Esqueci o prazo'; com pronome 'se' = VTI com 'de': 'Esqueci-me do prazo').",
        "Regência com pronomes relativos: a preposição exigida pelo verbo/nome da oração adjetiva desloca-se para ANTES do pronome relativo ('A norma a que obedecemos'; 'O cargo a que aspiro'; 'A lei de que tratamos')."
      ]
    },
    {
      "title": "4. Teoria Passo a Passo: Emprego da Crase",
      "summary": "Crase é a fusão da preposição 'a' com o artigo definido 'a(s)' ou com o 'a' inicial dos demonstrativos 'aquele(s), aquela(s), aquilo' (Celso Cunha, Cap. 15, p. 576; Resumo 03).",
      "keyPoints": [
        "Teste da substituição: troque a palavra feminina por uma masculina equivalente. Se aparecer 'ao', há crase ('Refiro-me à norma' -> 'Refiro-me ao regulamento').",
        "Casos proibidos: antes de verbo ('disposto a colaborar'), antes de palavra masculina ('a prazo'), antes de pronomes pessoais/indefinidos/tratamento em geral ('a ela', 'a cada', 'a Vossa Senhoria'), entre palavras repetidas ('cara a cara') e quando um 'a' no singular precede substantivo no plural ('refiro-me a normas').",
        "Casos facultativos (3 clássicos): (1) antes de nome próprio feminino de pessoa ('Entreguei a/à Maria'); (2) antes de pronome possessivo feminino adjetivo no singular ('Refiro-me a/à sua meta'); (3) após a preposição 'até' ('Fui até a/à sede').",
        "Locuções adverbiais, prepositivas e conjuntivas femininas: levam crase ('à noite', 'às vezes', 'à medida que', 'à proporção que', 'à procura de'). Com 'casa' (lar próprio) e 'terra' (chão firme) sem determinante, não há crase; com determinante, há ('Voltei à casa dos meus pais')."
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
