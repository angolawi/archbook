import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Oração Reduzida vs Oração Desenvolvida",
      "strengths": "Reduzidas dão concisão; desenvolvidas explicitam o conector lógico sem ambiguidade.",
      "weaknesses": "Reduzida de gerúndio mal posicionada pode gerar ambiguidade entre causa, tempo e condição.",
      "bestFor": "Usar desenvolvida quando for crucial deixar claro se a relação é causal, temporal ou condicional."
    }
  ],
  "failureModes": [
    {
      "name": "Quebra de Paralelismo em Enumerações de Relatório",
      "symptom": "Misturar substantivos, orações com 'que' e verbos no infinitivo após o mesmo verbo regente.",
      "mitigation": "Uniformizar todos os elementos coordenados na mesma classe/estrutura."
    }
  ],
  "codeExample": {
    "title": "Guia de Teste Rápido — Subordinação & Paralelismo",
    "summary": "Heurísticas para resolver questões FGV em segundos."
  },
  "quiz": {
    "per-fgv-1": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Os sistemas de pagamento, que passaram por auditoria independente, receberam certificação.' Ao retirar as duas vírgulas da frase original, ocorre a seguinte alteração de sentido:",
      "options": [
        "Passa-se a afirmar que todos os sistemas de pagamento receberam certificação sem auditoria",
        "Restringe-se a certificação apenas aos sistemas de pagamento que passaram por auditoria independente",
        "Transforma-se o pronome relativo 'que' em conjunção integrante explicativa",
        "Anula-se a concordância verbal entre 'sistemas' e 'receberam'",
        "Inverte-se a ordem lógica transformando a frase em oração sem sujeito"
      ],
      "explanation": "(A) Errada: a auditoria continua sendo critério. (B) Correta: sem vírgulas, a oração adjetiva deixa de ser explicativa (todos passaram por auditoria) e torna-se restritiva (apenas os que passaram) (Celso Cunha, Cap. 18, pp. 615–617). (C) Errada: continua pronome relativo. (D) e (E) Erradas: a sintaxe do sujeito permanece intacta."
    },
    "per-fgv-2": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que o período respeita integralmente o paralelismo sintático e semântico.",
      "options": [
        "A norma exige o registro dos acessos, que as senhas sejam trocadas e auditoria semestral.",
        "O comitê decidiu ampliar a fiscalização e pela redução imediata das tarifas.",
        "O plano busca não só garantir a transparência, mas também fortalecer a confiança.",
        "Comparou-se o relatório deste trimestre com o departamento financeiro do ano passado.",
        "O sistema precisa de atualização contínua e que os usuários façam backup."
      ],
      "explanation": "(A) Errada: mistura sintagma nominal com oração desenvolvida. (B) Errada: mistura infinitivo ('ampliar') com sintagma preposicionado ('pela redução'). (C) Correta: mantém infinitivos simétricos ('garantir... e fortalecer...'). (D) Errada: quebra paralelismo semântico ao comparar relatório com departamento. (E) Errada: mistura substantivo com oração."
    },
    "per-fgv-4": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'É fundamental que as instituições mantenham reservas adequadas.' A oração subordinada 'que as instituições mantenham reservas adequadas' classifica-se como:",
      "options": [
        "subordinada substantiva subjetiva",
        "subordinada adjetiva restritiva",
        "subordinada adverbial consecutiva",
        "coordenada sindética explicativa",
        "subordinada substantiva objetiva indireta"
      ],
      "explanation": "(A) Correta: substitui-se por 'ISSO' ('É fundamental ISSO' -> 'ISSO é fundamental'), exercendo papel de sujeito da oração principal (Celso Cunha, Cap. 18, p. 614). (B) Errada: não há antecedente nominal. (C), (D) e (E) Erradas: não há verbo transitivo indireto nem valor consecutivo/explicativo."
    },
    "per-fgv-6": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a frase em que a palavra 'que' NÃO atua como pronome relativo.",
      "options": [
        "O documento que protocolamos ontem já foi analisado.",
        "A equipe percebeu que o servidor apresentava instabilidade.",
        "A norma que entrou em vigor exige maior transparência.",
        "O sistema que monitoramos registrou pico de acessos.",
        "A cláusula que revisamos trata da proteção de dados."
      ],
      "explanation": "(A), (C), (D) e (E) Erradas: em todas, 'que' retoma um substantivo anterior e equivale a 'o qual / a qual'. (B) Correta: 'percebeu ISSO' — 'que' é conjunção integrante introduzindo oração subordinada substantiva objetiva direta."
    },
    "per-fgv-7": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O regulador editou a norma, e as instituições ajustaram seus sistemas.' Do ponto de vista sintático-estilístico (Othon M. Garcia), ao transformar essa coordenação em subordinação para dar relevância ao ajuste dos sistemas, obtém-se:",
      "options": [
        "Quando o regulador editou a norma, as instituições ajustaram seus sistemas.",
        "As instituições ajustaram seus sistemas, mas o regulador editou a norma.",
        "O regulador editou a norma, logo as instituições não ajustaram seus sistemas.",
        "Embora o regulador editasse a norma, as instituições não se ajustaram.",
        "O regulador editou a norma ou as instituições ajustaram seus sistemas."
      ],
      "explanation": "(A) Correta: transforma o primeiro fato em oração subordinada adverbial temporal e mantém 'as instituições ajustaram seus sistemas' como oração principal em destaque (Othon M. Garcia, 1. Fr., Cap. I, 1.5.2). (B), (C), (D) e (E) Erradas: mantêm coordenação ou alteram o sentido para oposição/alternância."
    },
    "per-fgv-10": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O sistema falhou; os dados, porém, permaneceram íntegros.' A oração destacada classifica-se como:",
      "options": [
        "coordenada assindética",
        "subordinada adverbial concessiva",
        "subordinada substantiva apositiva",
        "coordenada sindética adversativa",
        "subordinada adverbial conformativa"
      ],
      "explanation": "(A) Errada: possui conjunção ('porém'), logo é sindética. (B) Errada: 'porém' é coordenativo adversativo com verbo no indicativo. (C) e (E) Erradas: não explica termo nominal nem indica conformidade. (D) Correta: oração coordenada ligada pela conjunção adversativa 'porém' deslocada entre vírgulas."
    },
    "per-fgv-11": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O analista enviou o parecer ao diretor, esperando aprovação imediata.' Do ponto de vista sintático-semântico (Othon M. Garcia), a oração reduzida 'esperando aprovação imediata' pode gerar ambiguidade porque:",
      "options": [
        "o gerúndio pode estar ligado tanto ao sujeito 'O analista' quanto, em leitura descuidada, ao diretor, além de permitir leitura temporal ou causal",
        "o verbo 'esperar' é impessoal e exige sujeito inexistente",
        "a oração principal está no modo subjuntivo",
        "falta uma vírgula separando o sujeito 'O analista' do verbo 'enviou'",
        "o termo 'aprovação' é um pronome relativo"
      ],
      "explanation": "(A) Correta: orações reduzidas de gerúndio pospostas sem sujeito expresso exigem atenção para não gerar dupla referência nem indeterminação lógica. (B), (C), (D) e (E) Erradas: descrevem regras falsas ou inexistentes na frase."
    },
    "per-fgv-12": {
      "question": "[ADAPTADA FGV — AFRFB 2023, Q6] Assinale a reescrita em que a modificação feita na segunda frase está corretamente descrita.",
      "options": [
        "'Para enriquecer os objetos' / 'Para o enriquecimento dos objetos' = transformação de reduzida em desenvolvida",
        "'Não basta fugir, é preciso fugir bem' / 'Não basta fugir, é preciso fazê-lo bem' = substituição por sinônimo",
        "'Não há exceções à regra' / 'Não há exceções a ela' = substituição por hiperônimo",
        "'O arquiteto deseja realizar o projeto e o pagamento' / 'O arquiteto deseja realizar o projeto e receber o pagamento' = restabelecimento de paralelismo",
        "'Errar é humano. Culpar o sistema é fácil.' / 'Errar é humano, embora culpar o sistema seja fácil.' = manutenção exata sem conector"
      ],
      "explanation": "(A) Errada: houve nominalização ('enriquecimento' é substantivo), não oração desenvolvida. (B) Errada: 'fazê-lo' é verbo vicário + pronome, não sinônimo. (C) Errada: 'ela' é pronome pessoal, não hiperônimo. (D) Correta: na frase inicial 'realizar o pagamento' quebrava o sentido/paralelismo; inseriu-se 'receber' para restabelecer simetria. (E) Errada: a inserção de 'embora' cria concessão ausente no original."
    },
    "per-fgv-off-1": {
      "question": "[OFICIAL FGV — MPE-BA, Analista Técnico – Letras Vernáculas, 2017 / Ebook 1 Q1] No período “O Governo optou por transformar o Carnaval em um evento privado”, a oração reduzida sublinhada pode ser reescrita em forma de oração desenvolvida adequada ao sentido global do texto do seguinte modo:",
      "options": [
        "Por que transformasse o Carnaval em evento privado;",
        "Pela transformação do Carnaval em um evento privado;",
        "Para que se transformasse o Carnaval em evento privado;",
        "Por transformarem o Carnaval em evento privado;",
        "Por que transforme o Carnaval em evento privado."
      ],
      "explanation": "(A) Correta: 'optar por' exige a preposição 'por', seguida da conjunção integrante 'que' (escritas separadas: 'por que') e do pretérito imperfeito do subjuntivo 'transformasse', em perfeita correlação com o pretérito perfeito 'optou'. (B) É nominalização, não oração desenvolvida. (C) Troca o complemento verbal por finalidade ('para que'). (D) Infinitivo flexionado continua sendo oração reduzida e indetermina o sujeito. (E) 'transforme' (presente do subjuntivo) quebra a correlação temporal com 'optou'."
    },
    "per-fgv-off-2": {
      "question": "[OFICIAL FGV — Pref. Angra dos Reis/RJ, Especialista em Desportos, 2019 / Ebook 1 Q20] “A saúde é o estado no qual as funções necessárias se cumprem insensivelmente ou com prazer.” Se, nessa frase, empregássemos o paralelismo no segmento destacado e mantivéssemos o sentido original, a forma adequada seria:",
      "options": [
        "sem sensibilidade ou com prazer.",
        "insensivelmente ou prazeirosamente.",
        "insensivelmente ou desprazerosamente.",
        "com insensibilidade ou com prazer.",
        "sem sensibilidade ou sem prazer."
      ],
      "explanation": "(D) Correta: 'com insensibilidade ou com prazer' cria paralelismo perfeito entre duas locuções adverbiais de modo ('com + substantivo'), preservando o sentido original. (A) 'sem sensibilidade ou com prazer' opõe preposições distintas ('sem' × 'com'). (B) 'prazeirosamente' está grafado com erro ortográfico (correto: 'prazerosamente'). (C) e (E) Alteram o sentido original de 'com prazer'."
    },
    "per-fgv-off-3": {
      "question": "[OFICIAL FGV — FUNSAÚDE, Assistente Administrativo, 2021, Q8] “Deve-se rezar para se ter mente sã em corpo são.” A segunda oração desse pensamento é chamada de reduzida, com o verbo (ter) no infinitivo. Assinale a opção que apresenta a forma adequada para transformar essa oração em desenvolvida.",
      "options": [
        "Para uma mente sã em corpo são.",
        "Para que se tenha mente sã em corpo são.",
        "Para que se tivesse mente sã em corpo são.",
        "A fim de que se tivesse mente sã em corpo são.",
        "A fim de ter-se mente são em corpo são."
      ],
      "explanation": "(B) Correta: introduz a locução conjuntiva final 'para que' e conjuga o verbo no presente do subjuntivo ('se tenha'), mantendo coerência temporal com 'Deve-se rezar'. (A) Não possui verbo (não é oração). (C) e (D) Empregam pretérito imperfeito do subjuntivo ('tivesse'), quebrando a correlação com o presente. (E) Continua reduzida de infinitivo e comete erro de concordância ('mente são')."
    },
    "per-fgv-off-4": {
      "question": "[OFICIAL FGV — DPE-RJ, Técnico Superior Especializado, 2019 / comentadas.md Q89] “Os modelos pedagógicos de nossas escolas ainda são muito mais direcionados ao ensino teórico para passar no funil do vestibular, obrigando os alunos a decorar fórmulas matemáticas...”; o gerúndio “obrigando” poderia ser adequadamente substituído pela seguinte forma desenvolvida:",
      "options": [
        "e obrigam;",
        "e para obrigar;",
        "mesmo que obriguem;",
        "quando obrigam;",
        "à medida que obrigam."
      ],
      "explanation": "(A) Correta: a oração reduzida de gerúndio expressa efeito/consequência do direcionamento teórico, valor que se desenvolve adequadamente pela coordenada com 'e' (= 'e por isso obrigam'). (B) 'para' indica finalidade e mantém infinitivo. (C) 'mesmo que' indica concessão. (D) 'quando' indica tempo. (E) 'à medida que' indica proporção."
    },
    "per-fgv-off-5": {
      "question": "[OFICIAL FGV — Pref. Salvador/BA, Analista Arquitetura, 2019 / comentadas.md Q95] “Drogas apelidadas de smart drugs por supostamente aumentarem a inteligência ganham cada vez mais adeptos, apesar de pesquisas desmentirem seus efeitos.” A substituição de um conectivo que está corretamente realizada é:",
      "options": [
        "“por supostamente aumentarem” / já que supostamente aumentassem;",
        "“por supostamente aumentarem” / visto que supostamente aumentavam;",
        "“apesar de pesquisas desmentirem” / embora pesquisas desmentissem;",
        "“apesar de pesquisas desmentirem” / ainda que pesquisas desmintam;",
        "“apesar de pesquisas desmentirem” / mesmo que pesquisas desmentem."
      ],
      "explanation": "(D) Correta: mantém o valor concessivo com 'ainda que' e emprega o presente do subjuntivo ('desmintam'), em perfeita correlação com 'ganham' (presente do indicativo). (A) e (C) Empregam imperfeito do subjuntivo incompatível com 'ganham'. (B) Usa pretérito imperfeito do indicativo alterando o tempo da hipótese. (E) 'mesmo que' exige subjuntivo ('desmintam'), não indicativo ('desmentem')."
    },
    "per-fgv-off-6": {
      "question": "[OFICIAL FGV — IBGE, 2020, Q4] “Há pessoas que fazem as coisas acontecerem; há pessoas que observam as coisas acontecerem; há pessoas que comentam as coisas que acontecem.” Esse pensamento é formulado com uma forma de oração chamada reduzida (“as coisas acontecerem”); se substituíssemos essa oração por uma forma desenvolvida, a opção correta seria:",
      "options": [
        "com que as coisas aconteçam;",
        "que as coisas acontecem;",
        "para que as coisas aconteçam;",
        "o acontecimento das coisas;",
        "que as coisas acontecessem."
      ],
      "explanation": "(A) Correta: com o verbo causativo 'fazer' no presente ('fazem'), o desenvolvimento da subordinada objetiva direta reduzida de infinitivo faz-se com 'com que' + presente do subjuntivo ('aconteçam'). (B) O modo indicativo não expressa a causação/hipótese exigida por 'fazer'. (C) 'para que' mudaria a relação para finalidade. (D) É nominalização, não oração desenvolvida. (E) 'acontecessem' quebra a correlação temporal com 'fazem'."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Como identificar se 'que' introduz uma oração substantiva ou adjetiva em períodos longos?",
      "strongAnswerHint": "Se a oração inteira puder ser substituída por 'ISSO', 'que' é conjunção integrante (substantiva); se 'que' retomar um nome anterior e puder ser trocado por 'o qual / a qual', é pronome relativo (adjetiva)."
    }
  ],
  "furtherReadingNotes": [
    "Capítulo 18 — O Período e sua Construção (pp. 607–632)."
  ],
  "theory": [
    {
      "title": "1. O Problema de Leitura e Escrita que o Tema Resolve",
      "summary": "A FGV constrói grande parte de suas questões de sintaxe e reescrita sobre períodos longos: quem não distingue uma oração que restringe de uma que explica, ou não percebe uma quebra de paralelismo, escolhe alternativas gramaticalmente defeituosas ou com sentido alterado.",
      "keyPoints": [
        "Problema na leitura: uma única vírgula antes de uma oração adjetiva ('os bancos, que aderiram...') muda o sentido de 'apenas alguns bancos' para 'todos os bancos'.",
        "Problema na escrita (Othon M. Garcia, 1. Fr., Cap. I, 1.4.1–1.4.5): usar apenas coordenação ('falsa coordenação') deixa no mesmo plano ideias principais e secundárias, enquanto quebrar o paralelismo ('gosto de ler e que escrevam') produz frases truncadas."
      ]
    },
    {
      "title": "2. Teoria Passo a Passo: Coordenação × Subordinação",
      "summary": "Classificação das orações no período composto conforme a dependência sintática (Celso Cunha, Cap. 18, pp. 607–632; Othon M. Garcia, 1. Fr., Cap. I, 1.4.1).",
      "keyPoints": [
        "Período composto por coordenação: reúne orações sintaticamente independentes. Podem ser assindéticas (sem conjunção, ligadas por pausa/pontuação) ou sindéticas (com conjunção: aditiva, adversativa, alternativa, conclusiva ou explicativa).",
        "Período composto por subordinação: uma oração (subordinada) exerce função sintática dentro de outra (oração principal), funcionando como substantivo, adjetivo ou advérbio.",
        "Subordinadas Substantivas (Celso Cunha, Cap. 18, p. 614): iniciadas geralmente pelas conjunções integrantes 'que' ou 'se' (testáveis pela substituição por 'ISSO'). Exercem função de sujeito (subjetiva: 'Convém que revise'), objeto direto (objetiva direta: 'Espero que revise'), objeto indireto, complemento nominal, predicativo ou aposto.",
        "Subordinadas Adjetivas (Celso Cunha, Cap. 18, pp. 615–617): iniciadas por pronome relativo ('que', 'o qual', 'cujo', 'onde'). Dividem-se em Restritivas (sem vírgulas — delimitam parte do conjunto) e Explicativas (entre vírgulas — atribuem qualidade a todo o conjunto).",
        "Subordinadas Adverbiais (Celso Cunha, Cap. 18, pp. 618–622): funcionam como adjunto adverbial da principal, expressando causa, consequência, condição, concessão, comparação, conformidade, finalidade, proporção ou tempo."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Orações Reduzidas e Paralelismo",
      "summary": "Transformação de orações reduzidas em desenvolvidas e simetria formal/semântica na coordenação (Othon M. Garcia, 1. Fr., Cap. I, 1.4.5; 3. Par., Cap. IV, 4.4.5.2; Resumo 07).",
      "keyPoints": [
        "Orações Reduzidas (Celso Cunha, Cap. 18, pp. 623–632): não têm conector e trazem o verbo numa forma nominal (infinitivo, gerúndio ou particípio). Exemplo: 'Terminada a auditoria, publicou-se a ata' (= 'Quando/Depois que terminou a auditoria...'). Na FGV, desdobrá-las exige escolher o conector lógico exato e o modo verbal adequado.",
        "Paralelismo Sintático: termos coordenados devem manter a mesma estrutura gramatical. Errado: 'O plano visa à eficiência e reduzir custos' (substantivo + verbo no infinitivo). Correto: 'O plano visa à eficiência e à redução de custos' (ou 'visa ser eficiente e reduzir custos').",
        "Paralelismo Semântico: além da forma, as ideias coordenadas devem pertencer a categorias lógicas compatíveis, evitando comparações assimétricas ('Comparou a inflação de 2025 com o Banco Central' em vez de '...com a de 2024').",
        "Desdobramento rigoroso de orações reduzidas (FGV — MPE-BA 2017 & FUNSAÚDE 2021): transformar reduzida em desenvolvida exige SIMULTANEAMENTE (1) conector subordinativo explícito ('que') preservando eventual preposição regida ('optou por transformar' -> 'optou por que transformasse') e (2) correlação tempo-modo fiel ao verbo principal ('optou' no pretérito perfeito exige imperfeito do subjuntivo 'transformasse'; 'deve-se rezar' no presente exige presente do subjuntivo 'para que se tenha'). Apenas flexionar o infinitivo ('por transformarem') NÃO desenvolve a oração.",
        "Gerúndio consecutivo/resultativo × simultâneo e verbos causativos/sensitivos: o gerúndio pode equivaler a oração coordenada com valor de resultado ('..., obrigando os alunos' = 'e obrigam', não 'para obrigar' nem 'mesmo que obriguem'). Já verbos causativos e sensitivos ('deixar', 'mandar', 'fazer', 'ver', 'ouvir', 'sentir') seguidos de infinitivo com sujeito próprio NÃO formam locução verbal única ('Deixe entrar a vida' = 2 orações).",
        "Paralelismo em construções mistas (advérbio × locução adverbial): a FGV cobra uniformidade entre advérbio terminado em '-mente' e locução adverbial equivalente ('cumprem insensivelmente ou com prazer' -> 'com insensibilidade ou com prazer')."
      ]
    },
    {
      "title": "4. Como a FGV Cobra Período Composto e Paralelismo",
      "summary": "A banca combina reconhecimento de valor semântico em orações reduzidas, distinção restritiva × explicativa e identificação de quebra de paralelismo em itens de correção gramatical [VERIFICAR frequência estatística].",
      "keyPoints": [
        "O teste do 'ISSO' separa conjunção integrante ('Espero que venha' -> 'Espero ISSO') de pronome relativo ('O relatório que veio' -> 'O relatório o qual veio').",
        "Reduzidas de gerúndio frequentemente mascaram valor temporal, causal, condicional ou concessivo — a FGV pede para identificar esse valor.",
        "Falsa coordenação e ambiguidade de reduzidas: como aponta Othon M. Garcia (1. Fr., Cap. I, 1.4.2), coordenar ideias que têm relação de causa ou consequência empobrece o nexo; na FGV, orações reduzidas mal posicionadas geram ambiguidade de sujeito ou de valor lógico."
      ]
    }
  ]
};
