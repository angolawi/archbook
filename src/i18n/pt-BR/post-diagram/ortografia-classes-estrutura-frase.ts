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
    "ort-fgv-2": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que o emprego do hífen está integralmente correto segundo a norma ortográfica vigente.",
      "options": [
        "microondas, minissaia, anti-higiênico",
        "micro-ondas, mini-saia, antihigiênico",
        "microondas, mini-saia, anti-higiênico",
        "micro-ondas, minissaia, anti-higiênico",
        "micro-ondas, minissaia, antihigiênico"
      ],
      "explanation": "(A), (B), (C) e (E) Erradas: violam ao menos uma regra do hífen com prefixos. (D) Correta: 'micro-ondas' (vogais iguais -> hífen), 'minissaia' (vogal + s -> dobra o s) e 'anti-higiênico' (prefixo + h -> hífen)."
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
    "ort-fgv-4": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'As novas medidas vieram ao encontro das expectativas do mercado, reduzindo dúvidas em área afim.' Considerando o sentido culto dos vocábulos, é correto afirmar que:",
      "options": [
        "'ao encontro das' indica oposição frontal às expectativas do mercado",
        "'afim' pode ser substituído por 'a fim de' sem alteração sintática",
        "'reduzindo' funciona como pronome relativo invariável",
        "'expectativas' exerce a função de sujeito simples de 'vieram'",
        "'ao encontro das' indica concordância/convergência e 'afim' significa correlata"
      ],
      "explanation": "(A) Errada: oposição é 'de encontro a'. (B) Errada: 'a fim de' é locução prepositiva de finalidade, diferente do adjetivo 'afim'. (C) Errada: 'reduzindo' é verbo no gerúndio. (D) Errada: o sujeito de 'vieram' é 'As novas medidas'. (E) Correta: 'ir ao encontro de' significa convergir/estar a favor, e 'afim' equivale a semelhante/correlata."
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
    "ort-fgv-7": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Os analistas ficaram meio apreensivos após a meia hora de indisponibilidade.' Quanto à classe gramatical, as ocorrências de 'meio' e 'meia' são, respectivamente:",
      "options": [
        "adjetivo e advérbio",
        "substantivo e conjunção",
        "pronome e preposição",
        "numeral e advérbio",
        "advérbio e numeral"
      ],
      "explanation": "(A), (B), (C) e (D) Erradas: invertem ou atribuem classes incompatíveis. (E) Correta: 'meio' modifica o adjetivo 'apreensivos' (equivale a 'um pouco' -> advérbio invariável); 'meia' quantifica o substantivo 'hora' (metade -> numeral/adjetivo variável)."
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
    "ort-fgv-10": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Senhores auditores, o relatório final está disponível no portal.' O termo 'Senhores auditores' desempenha na frase a função de:",
      "options": [
        "sujeito composto",
        "aposto especificativo",
        "vocativo",
        "predicativo do sujeito",
        "objeto direto preposicionado"
      ],
      "explanation": "(A) Errada: o sujeito é 'o relatório final'. (B) Errada: não explica um termo anterior na frase. (C) Correta: 'Senhores auditores' é um chamamento dirigido ao interlocutor, isolado por vírgula e independente da relação sujeito-predicado (Celso Cunha, Cap. 7, p. 174). (D) Errada: o predicativo é 'disponível'. (E) Errada: 'estar' é verbo de ligação."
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
        "Emprego dos porquês e pares críticos: 'por que' (pergunta ou = pelo qual); 'por quê' (antes de pausa/ponto); 'porque' (resposta/causa/explicação); 'porquê' (substantivo = o motivo). Outros pares FGV: 'a fim de' (finalidade) × 'afim' (semelhante); 'mas' (oposição) × 'mais' (intensidade); 'onde' (lugar estático) × 'aonde' (movimento com 'a'); 'ao encontro de' (a favor) × 'de encontro a' (contra)."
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
        "Termos Acessórios e Vocativo: Adjunto Adnominal (AA — determina/caracteriza substantivo, agente ou possuidor), Adjunto Adverbial (circunstância), Aposto (explica/enumera termo anterior) e Vocativo (chamamento isolado, fora da estrutura sujeito-predicado)."
      ]
    },
    {
      "title": "4. Como a FGV Cobra Ortografia, Morfologia e Sintaxe",
      "summary": "A FGV raramente pede regras isoladas sem contexto; costuma testar mudança de classe gramatical pela posição/artigo, distinção entre CN e AA e ortografia em enunciados de reescrita [VERIFICAR frequência estatística].",
      "keyPoints": [
        "Transposição de classe (derivação imprópria): um adjetivo ou verbo antecedido de artigo vira substantivo ('o saber', 'o necessário'); 'meio' concorda se for numeral/adjetivo ('meia xícara'), mas fica invariável se for advérbio ('meio cansada').",
        "Complemento Nominal (CN) × Adjunto Adnominal (AA): diante de substantivo abstrato + 'de' + termo, se o termo pratica a ação é AA ('a decisão do juiz'); se sofre a ação é CN ('a demissão do gerente').",
        "Verbo 'haver' no sentido de 'existir': é impessoal (oração sem sujeito) e permanece na 3ª pessoa do singular ('Havia muitos erros', nunca 'Haviam').",
        "Derivação imprópria e valor semântico de afixos em textos FGV: além da troca de classe pelo artigo, a banca cobra o sentido de prefixos ('des-', 'in-', 're-') e sufixos ('-ável', '-dade'), bem como redundâncias lexicais como 'respectivamente nessa ordem' (RFB 2023, Q3)."
      ]
    }
  ]
};
