import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Ordem Direta (Sujeito + Verbo + Complementos) vs Ordem Inversa",
      "strengths": "Ordem direta reduz ambiguidade e evita erros de vírgula e concordância; ordem inversa traz ênfase estilística.",
      "weaknesses": "Inversões longas induzem o candidato a separar o sujeito posposto do verbo por vírgula indevida.",
      "bestFor": "Preferir ordem direta em textos técnicos e pareceres do BACEN (Othon M. Garcia, 1. Fr., Cap. I)."
    }
  ],
  "failureModes": [
    {
      "name": "Flexionar Advérbio como se Fosse Adjetivo ('Bastantes' / 'Meio')",
      "symptom": "Escrever 'Elas estão meias cansadas' ou 'Houveram bastantes erros'.",
      "mitigation": "Testar se o termo modifica verbo/adjetivo/advérbio (invariável: 'meio cansadas') ou substantivo (variável: 'bastantes erros')."
    }
  ],
  "codeExample": {
    "title": "Checklist de Ortografia Pós-Acordo & Termos da Oração",
    "summary": "Guia rápido de conferência para revisão de textos e questões FGV."
  },
  "quiz": {
    "ort-fgv-1": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'A equipe apresentou uma ideia inovadora para a infraestrutura de pagamentos, evitando contratempos na assembleia.' Todas as palavras sublinhadas seguem o Acordo Ortográfico vigente em:",
      "options": [
        "idéia, infra-estrutura, assembléia",
        "ideia, infraestrutura, assembleia",
        "ideia, infra-estrutura, assembleia",
        "idéia, infraestrutura, assembléia",
        "ideia, infraestrutura, assembléia"
      ],
      "explanation": "(A), (C), (D) e (E) Erradas: mantêm acento pré-Acordo em ditongo aberto paroxítono ('idéia', 'assembléia') ou hífen indevido entre vogais diferentes ('infra-estrutura'). (B) Correta: 'ideia', 'infraestrutura' e 'assembleia' atendem integralmente ao Acordo Ortográfico vigente (Celso Cunha, Cap. 4, pp. 80–86)."
    },
    "ort-fgv-3": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'A auditoria questionou o porquê da demora, porque os registros não foram enviados a tempo.' Os termos 'porquê' e 'porque' classificam-se morfologicamente, respectivamente, como:",
      "options": [
        "substantivo e conjunção",
        "preposição e advérbio",
        "pronome relativo e interjeição",
        "adjetivo e preposição",
        "substantivo e pronome indefinido"
      ],
      "explanation": "(A) Correta: 'o porquê' (antecedido de artigo) é substantivo; 'porque' (introduzindo justificativa/causa) é conjunção. (B), (C), (D) e (E) Erradas: atribuem classes incompatíveis com o papel sintático dos termos."
    },
    "ort-fgv-5": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'A fiscalização do Banco Central exigiu a correção imediata do relatório.' Nos termos 'do Banco Central' e 'do relatório', as funções sintáticas são, respectivamente:",
      "options": [
        "complemento nominal e adjunto adnominal",
        "objeto indireto e sujeito paciente",
        "adjunto adnominal e complemento nominal",
        "aposto explicativo e objeto direto",
        "agente da passiva e vocativo"
      ],
      "explanation": "(A) Errada: inverte os papéis ativo e passivo. (B), (D) e (E) Erradas: confundem termos ligados a nomes com termos ligados a verbos ou vocativo. (C) Correta: 'do Banco Central' pratica a ação de fiscalizar (agente -> adjunto adnominal); 'do relatório' sofre a ação de ser corrigido (paciente de substantivo abstrato -> complemento nominal) (Celso Cunha, Cap. 7, pp. 153–164)."
    },
    "ort-fgv-6": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que a oração apresenta sujeito inexistente (oração sem sujeito) segundo a norma culta.",
      "options": [
        "Existem diversas pendências no processo de auditoria.",
        "Havia diversas pendências no processo de auditoria.",
        "Ocorreram diversas pendências no processo de auditoria.",
        "Surgiram diversas pendências no processo de auditoria.",
        "Restaram diversas pendências no processo de auditoria."
      ],
      "explanation": "(A), (C), (D) e (E) Erradas: 'existir', 'ocorrer', 'surgir' e 'restar' são verbos pessoais cujo sujeito é 'diversas pendências'. (B) Correta: 'haver' com sentido de 'existir' é impessoal, formando oração sem sujeito na 3ª pessoa do singular (Celso Cunha, Cap. 13, p. 551)."
    },
    "ort-fgv-8": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que o acento gráfico justifica-se pela mesma regra de 'público' e 'déficit', respectivamente.",
      "options": [
        "código e revés",
        "análise e caráter",
        "lúcido e país",
        "tênue e saúde",
        "fácil e bônus"
      ],
      "explanation": "(A) Errada: 'revés' é oxítona. (B) Correta: 'análise' e 'público' são proparoxítonas; 'caráter' e 'déficit' são paroxítonas terminadas em consoante ('r' e 't'). (C) Errada: 'país' leva acento pela regra do hiato. (D) Errada: 'tênue' é paroxítona em ditongo e 'saúde' é hiato. (E) Errada: 'fácil' é paroxítona."
    },
    "ort-fgv-9": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Os diretores têm convicção de que o órgão mantém o controle e vem ampliando a transparência.' Assinale a justificativa correta para a acentuação dos verbos destacados.",
      "options": [
        "'têm' leva circunflexo por concordar com sujeito plural e 'mantém' leva agudo por estar no singular",
        "'têm' e 'mantém' levam acento por serem proparoxítonos",
        "'vem' deveria levar circunflexo por concordar com 'o órgão'",
        "'têm' está no singular e 'mantém' está no plural",
        "nenhum dos três verbos admite acento após o Acordo Ortográfico"
      ],
      "explanation": "(A) Correta: 'têm' marca a 3ª pessoa do plural de 'ter'; 'mantém' marca a 3ª pessoa do singular de derivado de 'ter' (oxítono terminado em 'em'). (B) Errada: são monossílabo/oxítono. (C) Errada: 'vem' está no singular ('o órgão'). (D) Errada: inverte os números. (E) Errada: os acentos diferenciais de número em 'têm/mantêm' permanecem vigentes."
    },
    "ort-fgv-11": {
      "question": "[ADAPTADA FGV — AFRFB 2023, Q3] Texto: 'No Brasil, a história dos tributos divide-se em três momentos, sendo: colonial, imperial e republicano, respectivamente nessa ordem.' A falha de organização linguística presente no segmento é:",
      "options": [
        "emprego incorreto de dois-pontos antes de enumeração",
        "redundância semântica na expressão 'respectivamente nessa ordem', pois 'respectivamente' já indica a ordem mencionada",
        "concordância indevida do verbo 'divide-se' no singular",
        "ausência de crase antes de 'colonial'",
        "uso de adjetivos pátrios no lugar de substantivos"
      ],
      "explanation": "(A) Errada: dois-pontos introduzem enumeração. (B) Correta (baseada em AFRFB 2023, Q3): 'respectivamente' já significa 'na mesma ordem', tornando 'nessa ordem' pleonasmo vicioso. (C) Errada: 'a história' está no singular. (D) e (E) Erradas: não há preposição 'a' nem erro de classe."
    },
    "ort-fgv-12": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O saber acumulado pela auditoria orientou o novo protocolo, mas o imprevisto exigiu revisão imediata.' As palavras 'saber' e 'imprevisto' atuam no texto, por derivação imprópria, como:",
      "options": [
        "verbo e adjetivo",
        "advérbio e conjunção",
        "substantivos, por estarem antecedidos de artigo definido",
        "particípio e preposição",
        "pronomes relativos"
      ],
      "explanation": "(A), (B), (D) e (E) Erradas: ignoram a função determinante do artigo. (C) Correta: o artigo definido 'o' substantiva o verbo 'saber' e o adjetivo/particípio 'imprevisto' (Celso Cunha, Cap. 6, p. 118)."
    },
    "ort-fgv-off-1": {
      "question": "[OFICIAL FGV — TJ-RS, Oficial de Justiça, 2020, Q14] Na redação de um texto, pode ocorrer uma série de dificuldades com vocábulos da língua portuguesa; as palavras abaixo que estão graficamente corretas são:",
      "options": [
        "advogado / metereologia;",
        "bicabornato / astigmatismo;",
        "babadouro / beneficência;",
        "reinvindicação / bugigangas;",
        "jaboticaba / cabelereiro."
      ],
      "explanation": "(C) Correta: 'babadouro' (constante no VOLP, sinônimo de babador) e 'beneficência' (sem 'i' após 'c') estão grafadas corretamente. (A) 'metereologia' é erro de ortoépia: o correto é 'meteorologia'. (B) 'bicabornato' é incorreto: a grafia padrão é 'bicarbonato'. (D) 'reinvindicação' tem 'n' indevido: o correto é 'reivindicação'. (E) 'cabelereiro' omite o 'i' do sufixo: o correto é 'cabeleireiro'."
    },
    "ort-fgv-off-2": {
      "question": "[OFICIAL FGV — ALE-RO, Analista Legislativo, 2018, Q4] A frase abaixo em que os dois vocábulos sublinhados pertencem à mesma classe gramatical é:",
      "options": [
        "“Com o bom [1º sublinhado] sou bom [2º sublinhado], mas mesmo com quem não é bom, sou bom, pois boa é a virtude.”",
        "“Mais vale um cachorro [1º] amigo que um amigo [2º] cachorro.”",
        "“O muito [1º] torna-se pouco quando se deseja um pouco [2º] mais.”",
        "“Conheceríamos muito melhor [1º] muitas coisas se não quiséssemos identificá-las com melhor [2º] precisão.”",
        "“O mal [1º] menor é aquele que te faz menos mal [2º].”"
      ],
      "explanation": "(E) Correta: tanto 'O mal menor' quanto 'menos mal' (modificado pelo pronome indefinido 'menos' na função de núcleo do objeto direto) exercem papel de substantivo. (A) 1º 'bom' é substantivo ('o bom'); 2º 'bom' é adjetivo. (B) 1º 'cachorro' é substantivo; 2º 'amigo' é substantivo, porém a questão original contrastava 'cachorro' (subst.) e 'cachorro' (adj.) ou 'amigo' (adj.) e 'amigo' (subst.) — classes distintas. (C) 1º 'muito' é substantivo; 2º 'pouco' funciona como substantivo/pronome indefinido em relação distinta (ou advérbio/pronome). (D) 1º 'melhor' é advérbio (modifica adjetivo/verbo); 2º 'melhor' é adjetivo (modifica 'precisão')."
    },
    "ort-fgv-off-3": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Agente de Fiscalização Municipal, 2019, Q8] “Muito se tem falado de conservação do meio ambiente, mas não se criou ainda a consciência de que o planeta precisa urgentemente de nossos cuidados.” Assinale a opção que indica os termos que, nesse segmento do texto, desempenham a mesma função sintática.",
      "options": [
        "de conservação / do meio ambiente",
        "de que o planeta precisa urgentemente / de nossos cuidados",
        "de conservação / de nossos cuidados",
        "de que o planeta precisa urgentemente de nossos cuidados / do meio ambiente",
        "de conservação / de que o planeta precisa"
      ],
      "explanation": "(D) Correta: 'de que o planeta precisa urgentemente de nossos cuidados' é oração subordinada substantiva completiva nominal de 'consciência' (substantivo abstrato, alvo paciente), e 'do meio ambiente' é complemento nominal de 'conservação' (substantivo abstrato, alvo paciente — 'conservar o meio ambiente'). (A), (C), (E) Erradas: 'de conservação' (= sobre conservação) é adjunto adverbial de assunto ligado ao verbo intransitivo 'falar'. (B) Errada: 'de nossos cuidados' é objeto indireto de 'precisar'."
    },
    "ort-fgv-off-4": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Professor de Português, 2019, Q52] “O conceito de direitos humanos está sendo transformado num palavrão.” (Boris Casoy) Nessa frase, o vocábulo “palavrão”, formado com o sufixo -ão, perdeu o valor de aumentativo, passando a significar “palavra chula”. A opção abaixo em que esse caso NÃO está representado por nenhum dos termos é:",
      "options": [
        "cartão – homenzarrão – garrafão.",
        "caixão – portão – colherão.",
        "papelão – facão – jarrão.",
        "casarão – panelão – pratão.",
        "pezão – cabeção – fardão."
      ],
      "explanation": "(D) Correta: 'casarão' (casa grande), 'panelão' (panela grande) e 'pratão' (prato grande) mantêm integralmente o valor aumentativo. (A) 'cartão' lexicalizou-se (pedaço retangular de papel/plástico). (B) 'caixão' lexicalizou-se (urna funerária). (C) 'papelão' perdeu o sentido aumentativo ao significar 'atitude vexatória'. (E) 'cabeção' (pessoa muito inteligente/teimosa) e 'fardão' (uniforme de gala) também assumiram sentidos lexicalizados."
    },
    "ort-fgv-off-5": {
      "question": "[OFICIAL FGV — IBGE, Recenseador, 2017 / comentadas.md Q75] No texto “Animais, nossos irmãos” (Eurípedes Kuhl), constam os pares sublinhados a seguir. O par que muda de sentido se for invertida a posição de seus dois elementos é:",
      "options": [
        "vários motivos;",
        "grande porte;",
        "animais menores;",
        "grandes áreas;",
        "cruel desalojamento."
      ],
      "explanation": "(A) Correta: anteposto ('vários motivos'), 'vários' é pronome indefinido (= diversos, quantidade indeterminada); posposto ('motivos vários'), passa a adjetivo (= variados, múltiplos). (B) e (D) 'porte' e 'áreas' são substantivos concretos dimensionais, de modo que 'grande' mantém sentido físico em ambas as posições. (C) 'animais menores' / 'menores animais' preservam a ideia de menor tamanho. (E) 'cruel desalojamento' / 'desalojamento cruel' mantêm o mesmo valor qualificativo."
    },
    "ort-fgv-off-6": {
      "question": "[OFICIAL FGV — TJ-CE, Técnico Judiciário, 2019, Q49] “O fim das penas não é atormentar, perseguir e afligir um ser sensível... Seu fim é apenas impedir que o réu cause novos danos aos seus concidadãos e dissuadir os outros de fazerem o mesmo.” Se quiséssemos nominalizar todas as ações sublinhadas, trocando os verbos por substantivos, a substituição inadequada seria:",
      "options": [
        "atormentar um ser sensível / atormentação de um ser sensível;",
        "perseguir um ser sensível / perseguição de um ser sensível;",
        "afligir um ser sensível / aflição de um ser sensível;",
        "impedir que o réu cause novos danos / impedimento de o réu causar novos danos;",
        "dissuadir os outros / dissuasão dos outros."
      ],
      "explanation": "(C) Correta (inadequada): 'aflição' exprime o estado/sentimento passivo de quem sofre, não o ato ativo de afligir outro ser; a nominalização fiel à ação transitiva é 'afligimento'. (A), (B), (D) e (E) preservam fielmente a ação verbal nominalizada ('atormentação', 'perseguição', 'impedimento', 'dissuasão')."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Qual é a diferença sintática e semântica entre Adjunto Adnominal e Complemento Nominal junto a um substantivo abstrato?",
      "strongAnswerHint": "Quando ligado a substantivo abstrato com preposição 'de', o Adjunto Adnominal indica o agente/possuidor (sentido ativo), enquanto o Complemento Nominal indica o paciente/alvo da ação (sentido passivo)."
    }
  ],
  "furtherReadingNotes": [
    "Capítulos 4 (Ortografia), 5 (Estrutura das palavras) e 7 (Frase, oração e período)."
  ],
  "theory": [
    {
      "title": "1. O Problema de Leitura e Escrita que o Tema Resolve",
      "summary": "Erros de acentuação, hífen, confusão entre classes de palavras (ex.: 'que' pronome vs conjunção) ou troca de função sintática (sujeito vs objeto) comprometem tanto a norma culta na discursiva quanto questões objetivas de morfologia e análise sintática na FGV.",
      "keyPoints": [
        "Na escrita oficial e em pareceres do BACEN, desvios do Acordo Ortográfico de 2009 (como manter trema ou acentuar ditongos abertos paroxítonos) reduzem a nota de domínio da modalidade escrita formal.",
        "Na leitura, confundir um Complemento Nominal (alvo paciente de um nome) com um Adjunto Adnominal (posse/agente) ou errar a classe gramatical de uma palavra polivalente impede resolver questões de substituição e reescrita."
      ]
    },
    {
      "title": "2. Teoria Passo a Passo: Ortografia Oficial (Acordo Ortográfico Vigente)",
      "summary": "Aplicação das regras vigentes de acentuação gráfica, emprego do hífen e grafia de vocábulos homônimos/parônimos (Celso Cunha, Cap. 4, pp. 77–88; Resumo 01).",
      "keyPoints": [
        "Acentuação gráfica: todas as proparoxítonas são acentuadas ('público', 'déficit'). Paroxítonas terminadas em ditongo crescente ('história', 'série'), r, l, n, x, ps, ã/ão, um/uns, i/is, us levam acento; NÃO se acentuam mais ditongos abertos 'ei' e 'oi' em paroxítonas ('ideia', 'assembleia', 'jiboia') nem 'i'/'u' tônicos após ditongo em paroxítonas ('feiura', 'bocaiuva').",
        "Hiatos e acento diferencial: caiu o acento em 'oo' e 'ee' ('voo', 'enjoo', 'creem', 'leem'). Mantém-se o acento diferencial obrigatório em 'pôde' (pretérito) × 'pode' (presente) e 'pôr' (verbo) × 'por' (preposição), além de 'têm/vêm' (plural) × 'tem/vem' (singular).",
        "Hífen (Celso Cunha, Cap. 4, pp. 79–82): com prefixos, usa-se hífen diante de 'h' ('anti-higiênico') e quando o prefixo termina com a mesma letra que inicia a palavra seguinte ('micro-ondas', 'inter-regional'). Se forem letras diferentes, junta sem hífen ('autoestima', 'infraestrutura'); se o prefixo terminar em vogal e a palavra começar por 'r' ou 's', dobra-se a consoante ('minissaia', 'contrarregra').",
        "Emprego dos porquês e pares críticos: 'por que' (pergunta ou = pelo qual); 'por quê' (antes de pausa/ponto); 'porque' (resposta/causa/explicação); 'porquê' (substantivo = o motivo). Outros pares FGV: 'a fim de' (finalidade) × 'afim' (semelhante); 'mas' (oposição) × 'mais' (intensidade); 'onde' (lugar estático) × 'aonde' (movimento com 'a'); 'ao encontro de' (a favor) × 'de encontro a' (contra).",
        "Sub-regras distintas dentro das paroxítonas (FGV): a banca separa paroxítonas terminadas em '-l' ('responsável') das terminadas em ditongo crescente ('média'); ao pedir 'mesma regra de acentuação', exija identidade exata (ex.: duas proparoxítonas como 'cóclea' e 'células'). Além disso, diferencia hífen em adjetivo composto ('político-econômico') de prefixação ('inter-relacionamento').",
        "Ortoépia e prosódia cobradas na grafia (FGV — TJ-RS 2020): desvios de pronúncia geram erros ortográficos como 'metereologia' (correto: 'meteorologia'), 'bicabornato' (correto: 'bicarbonato'), 'reinvindicação' (correto: 'reivindicação') e 'cabelereiro' (correto: 'cabeleireiro'); atenção a vocábulos legítimos do VOLP como 'babadouro' e 'beneficência'."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Classes de Palavras e Estrutura da Frase",
      "summary": "Identificação das 10 classes gramaticais (6 variáveis e 4 invariáveis) e dos termos essenciais, integrantes e acessórios da oração (Celso Cunha, Cap. 5, p. 91; Cap. 7, pp. 133–175; Othon M. Garcia, 1. Fr., Cap. I, 1.0–1.3).",
      "keyPoints": [
        "Classes variáveis (flexionam): Substantivo (nomeia seres/conceitos), Adjetivo (caracteriza), Artigo (determina), Numeral (quantifica/ordena), Pronome (substitui ou acompanha nome) e Verbo (indica ação, estado ou fenômeno no tempo).",
        "Classes invariáveis (não flexionam): Advérbio (modifica verbo, adjetivo ou advérbio), Preposição (liga termos subordinando), Conjunção (liga orações/termos coordenados ou subordinados) e Interjeição (emoção/apelo).",
        "Termos Essenciais: Sujeito (simples, composto, oculto/desinencial, indeterminado ou oração sem sujeito com verbos impessoais como 'haver' = existir e 'fazer' indicando tempo) e Predicado (verbal, nominal com verbo de ligação + predicativo, ou verbo-nominal).",
        "Termos Integrantes: Objeto Direto (OD — complemento sem preposição obrigatória), Objeto Indireto (OI — com preposição exigida pelo verbo), Complemento Nominal (CN — completa nome abstrato, adjetivo ou advérbio com sentido paciente) e Agente da Passiva.",
        "Termos Acessórios e Vocativo: Adjunto Adnominal (AA — determina/caracteriza substantivo, agente ou possuidor), Adjunto Adverbial (circunstância), Aposto (explica/enumera termo anterior) e Vocativo (chamamento isolado, fora da estrutura sujeito-predicado).",
        "Formação de palavras, lexicalização de '-ão' e nominalização fiel: sufixos em '-mente' combinam justaposição ('real + mente') ou aglutinação com queda de vogal ('imediato + mente -> imediatamente'). O sufixo '-ão' pode lexicalizar-se e perder o valor aumentativo ('cartão', 'caixão', 'papelão', 'palavrão'), ao contrário de 'casarão', 'panelão' e 'pratão'. Na nominalização, preserve a voz ativa do verbo ('afligir um ser' -> 'afligimento', não 'aflição'; 'mudar' -> 'mudança', não 'mutação'; 'manter' -> 'manutenção').",
        "Entidade emoldurada, 'todo' × 'todo o' e 'falar de': na 1ª menção de parte pressuposta por um todo já citado, usa-se artigo definido ('Um carro entrava com os pneus furados'). 'Em toda separação' (= qualquer) dispensa artigo; 'toda a vida' (= inteira) exige artigo. Em 'Muito se tem falado de conservação', 'de conservação' (= sobre conservação) é Adjunto Adverbial de Assunto, não OI nem CN."
      ]
    },
    {
      "title": "4. Como a FGV Cobra Ortografia, Morfologia e Sintaxe",
      "summary": "A FGV raramente pede regras isoladas sem contexto; costuma testar mudança de classe gramatical pela posição/artigo, distinção entre CN e AA e ortografia em enunciados de reescrita [VERIFICAR frequência estatística].",
      "keyPoints": [
        "Transposição de classe (derivação imprópria): um adjetivo ou verbo antecedido de artigo vira substantivo ('o saber', 'o necessário'); 'meio' concorda se for numeral/adjetivo ('meia xícara'), mas fica invariável se for advérbio ('meio cansada').",
        "Complemento Nominal (CN) × Adjunto Adnominal (AA): diante de substantivo abstrato + 'de' + termo, se o termo pratica a ação é AA ('a decisão do juiz'); se sofre a ação é CN ('a demissão do gerente').",
        "Verbo 'haver' no sentido de 'existir': é impessoal (oração sem sujeito) e permanece na 3ª pessoa do singular ('Havia muitos erros', nunca 'Haviam').",
        "Derivação imprópria e valor semântico de afixos em textos FGV: além da troca de classe pelo artigo, a banca cobra o sentido de prefixos ('des-', 'in-', 're-') e sufixos ('-ável', '-dade'), bem como redundâncias lexicais como 'respectivamente nessa ordem' (RFB 2023, Q3).",
        "Adjetivos de relação e inversão posicional (classe + sentido): adjetivos de relação ('nuclear', 'iraniano', 'mensal', 'estudantil') são objetivos, não aceitam superlativo e ficam pospostos (o mais específico precede: 'perigo nuclear iraniano'). Na inversão, pares como 'barbeiro turco' (subst. + adj.) × 'turco barbeiro' (subst. + adj. = mau motorista) e 'vários motivos' (pronome indefinido) × 'motivos vários' (adjetivo = variados) mudam classe e/ou sentido; já 'grande porte' e 'grandes áreas' (nomes concretos dimensionais) mantêm sentido."
      ]
    }
  ]
};
