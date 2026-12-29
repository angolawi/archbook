import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Coordenação (mas, logo, pois) vs Subordinação (embora, porque, visto que)",
      "strengths": "Coordenação dá ritmo ágil e paralelismo; subordinação explicita hierarquia lógica entre tese principal e circunstância.",
      "weaknesses": "Excesso de coordenação com 'e' empobrece o nexo lógico (falsa coordenação); excesso de subordinação gera frases labirínticas.",
      "bestFor": "Usar subordinação para hierarquizar causa/concessão e coordenação para conclusões e contrastes diretos."
    },
    {
      "approach": "Retomada por Pronome vs Substituição por Hiperônimo",
      "strengths": "Pronomes são econômicos; hiperônimos eliminam ambiguidade quando há dois ou mais antecedentes possíveis.",
      "weaknesses": "Pronomes mal posicionados ('ele', 'seu') criam duplo sentido.",
      "bestFor": "Preferir hiperônimo ou 'este/aquele' sempre que houver mais de um referente no período anterior."
    }
  ],
  "failureModes": [
    {
      "name": "Inversão de Tese ao Trocar Concessiva por Adversativa",
      "symptom": "O candidato mantém a ordem original das orações ao trocar 'embora' por 'mas', invertendo qual ideia prevalece.",
      "mitigation": "Identificar qual oração é a principal (tese vencedora) e mantê-la após o conector adversativo."
    },
    {
      "name": "Uso Indevido de 'onde' sem Antecedente Espacial",
      "symptom": "Empregar 'onde' para retomar tempo, documento abstrato ou situação ('a época onde...').",
      "mitigation": "Substituir por 'em que', 'no qual / na qual' ou 'quando' (para tempo)."
    }
  ],
  "codeExample": {
    "title": "Quadro Rápido de Comutação Segura (Reescrita FGV)",
    "summary": "Padrões seguros de transformação sintática preservando sentido e correção gramatical."
  },
  "quiz": {
    "port-fgv-1": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O comitê manteve a taxa básica de juros inalterada, pois os indicadores de inflação ainda não convergiram para a meta.' No período acima, o conector 'pois' introduz uma:",
      "options": [
        "Consequência material decorrente da estabilidade monetária",
        "Explicação ou justificativa que fundamenta a decisão anunciada na oração anterior",
        "Conclusão lógica equivalente a 'portanto' posposto ao verbo",
        "Concessão de um obstáculo superado pelo comitê",
        "Condição indispensável para futuras reuniões de política monetária"
      ],
      "explanation": "(A) Errada: manter a taxa não causou a não convergência. (B) Correta: 'pois' anteposto ao verbo ('não convergiram') introduz justificativa/explicação da decisão anterior (Celso Cunha, Cap. 16, p. 596). (C) Errada: 'pois' só é conclusivo quando posposto ao verbo e isolado por vírgulas. (D) Errada: não há ideia de oposição. (E) Errada: não expressa hipótese condicional."
    },
    "port-fgv-2": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Embora o sistema bancário brasileiro conte com camadas robustas de autenticação, ainda ocorrem fraudes baseadas em engenharia social.' Assinale a reescrita que preserva integralmente o sentido original e a correção gramatical.",
      "options": [
        "Ocorrem fraudes baseadas em engenharia social, mas o sistema bancário brasileiro conta com camadas robustas de autenticação.",
        "Como o sistema bancário brasileiro conta com camadas robustas de autenticação, ainda ocorrem fraudes baseadas em engenharia social.",
        "O sistema bancário brasileiro conta com camadas robustas de autenticação; portanto, ainda ocorrem fraudes baseadas em engenharia social.",
        "O sistema bancário brasileiro conta com camadas robustas de autenticação, contudo ainda ocorrem fraudes baseadas em engenharia social.",
        "Caso o sistema bancário brasileiro conte com camadas robustas de autenticação, ocorrerão fraudes baseadas em engenharia social."
      ],
      "explanation": "(A) Errada: inverte a ênfase argumentativa para a robustez do sistema. (B) Errada: transforma concessão em causa. (C) Errada: transforma concessão em conclusão ilógica. (D) Correta: mantém a concessão ('camadas robustas') como obstáculo superado e a tese principal ('ainda ocorrem fraudes') após o conector adversativo 'contudo', ajustando o subjuntivo 'conte' para o indicativo 'conta'. (E) Errada: transforma fato atual em hipótese condicional."
    },
    "port-fgv-3": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'A diretoria analisou duas medidas urgentes: a revisão das senhas e a segmentação da rede. Esta exigirá mudanças de roteamento; aquela será concluída ainda hoje.' Os pronomes 'Esta' e 'aquela' retomam, respectivamente:",
      "options": [
        "a segmentação da rede e a revisão das senhas",
        "a revisão das senhas e a segmentação da rede",
        "duas medidas urgentes e a diretoria",
        "mudanças de roteamento e a segmentação da rede",
        "a diretoria e a revisão das senhas"
      ],
      "explanation": "(A) Correta: em referenciação anafórica com dois antecedentes, 'esta' retoma o elemento mais próximo ('a segmentação da rede') e 'aquela' retoma o mais distante ('a revisão das senhas') (Celso Cunha, Cap. 11, p. 348). (B) Errada: inverte a ordem. (C), (D) e (E) Erradas: associam os demonstrativos a termos que não integram o par coordenado."
    },
    "port-fgv-4": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'A equipe de auditoria solicitou apenas isto ao setor de tecnologia: o envio imediato dos registros de acesso.' O termo 'isto' desempenha papel coesivo de:",
      "options": [
        "Anáfora, retomando a solicitação já feita pela equipe de auditoria",
        "Dêixis temporal, situando a solicitação no momento da fala",
        "Elipse, omitindo o sujeito da oração subordinada seguinte",
        "Hiperonímia, substituindo um termo específico por categoria ampla",
        "Catáfora, antecipando a expressão explicativa apresentada após os dois-pontos"
      ],
      "explanation": "(A) Errada: anáfora aponta para trás; aqui a explicação vem depois. (B) Errada: não indica tempo nem espaço extralinguístico. (C) Errada: não há omissão de termo. (D) Errada: não há substituição por vocábulo mais genérico. (E) Correta: 'isto' antecipa o conteúdo anunciado depois dos dois-pontos (catáfora)."
    },
    "port-fgv-5": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Os servidores antigos apresentavam latência elevada; os novos módulos, porém, responderam em poucos milissegundos.' A conjunção 'porém' pode ser substituída, sem alteração de sentido nem prejuízo gramatical, mantendo-se a mesma posição na frase, por:",
      "options": [
        "mas",
        "portanto",
        "entretanto",
        "porque",
        "conquanto"
      ],
      "explanation": "(A) Errada: 'mas' deve vir no início da oração, não deslocado entre vírgulas após o sujeito. (B) Errada: 'portanto' é conclusivo, mudando a relação lógica. (C) Correta: 'entretanto' é adversativo e admite deslocamento entre vírgulas na mesma posição (Celso Cunha, Cap. 16, p. 595). (D) Errada: 'porque' indica causa/explicação. (E) Errada: 'conquanto' é subordinativo concessivo e exigiria subjuntivo."
    },
    "port-fgv-6": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'Como o prazo regulamentar terminava na sexta-feira, a equipe protocolou o relatório na quinta.' Na frase, o conector 'Como' tem o mesmo valor semântico que:",
      "options": [
        "conforme",
        "visto que",
        "ainda que",
        "assim como",
        "a fim de que"
      ],
      "explanation": "(A) Errada: 'conforme' indica conformidade, não motivo. (B) Correta: anteposto à oração principal, 'Como' expressa causa, equivalendo a 'visto que' ou 'já que' (Othon M. Garcia, 1. Fr., Cap. I, 1.6.3). (C) Errada: 'ainda que' é concessivo. (D) Errada: 'assim como' indica comparação. (E) Errada: 'a fim de que' indica finalidade."
    },
    "port-fgv-7": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O regulamento entrou em vigor em janeiro; algumas empresas, contudo, ainda não adaptaram seus processos.' Da leitura do período, é correto inferir e pressupor, respectivamente, que:",
      "options": [
        "Todas as empresas descumpriram a lei; a norma foi revogada antes de janeiro",
        "O regulamento exige adaptação imediata apenas de bancos; nenhuma empresa se adaptou",
        "A adaptação é facultativa; o regulamento só vale para empresas recém-criadas",
        "O regulamento já está vigente; esperava-se que as empresas tivessem se adaptado após a vigência",
        "Nenhuma empresa possuía processos anteriores; a norma ainda entrará em vigor"
      ],
      "explanation": "(A) Errada: o texto diz 'algumas empresas', não todas, e não menciona revogação. (B) Errada: não restringe a bancos nem afirma que nenhuma se adaptou. (C) Errada: o uso de 'contudo' + 'ainda não' pressupõe expectativa de adaptação. (D) Correta: 'entrou em vigor' sustenta a vigência e 'contudo, ainda não' cria o pressuposto de que a adaptação era esperada. (E) Errada: contraria o texto explícito."
    },
    "port-fgv-8": {
      "question": "[INÉDITA — ESTILO FGV] Assinale a alternativa em que o emprego do pronome relativo respeita integralmente a norma culta e evita ambiguidade referencial.",
      "options": [
        "O banco publicou uma instrução normativa cujos critérios orientam as auditorias externas.",
        "O banco publicou uma instrução normativa onde os critérios orientam as auditorias externas.",
        "O banco publicou uma instrução normativa cujos os critérios orientam as auditorias externas.",
        "O banco publicou uma instrução normativa que os critérios dela orientam as auditorias externas.",
        "O banco publicou uma instrução normativa aonde os critérios orientam as auditorias externas."
      ],
      "explanation": "(A) Correta: 'cujos' indica posse ('os critérios da instrução'), concorda com 'critérios' e dispensa artigo (Celso Cunha, Cap. 11, p. 364). (B) Errada: 'onde' exige antecedente de lugar físico. (C) Errada: não se usa artigo após 'cujo'. (D) Errada: construção coloquial redundante ('que... dela'). (E) Errada: 'aonde' exige verbo de movimento com preposição 'a' e lugar físico."
    },
    "port-fgv-9": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O sistema voltou a operar normalmente após a atualização de emergência.' Considerando o conceito de pressuposto na interpretação FGV, a marca linguística 'voltou a' permite concluir que:",
      "options": [
        "O sistema jamais apresentou instabilidade antes da atualização",
        "A atualização foi cancelada antes de ser aplicada em produção",
        "O sistema havia parado ou operado de forma anormal antes da atualização",
        "Novas paradas de emergência ocorrerão obrigatoriamente na próxima semana",
        "Nenhum usuário percebeu a mudança de comportamento do sistema"
      ],
      "explanation": "(A) Errada: contradiz o pressuposto de interrupção anterior. (B) Errada: contraria 'após a atualização'. (C) Correta: a perífrase aspectual 'voltou a' pressupõe semanticamente um estado anterior distinto (parada ou falha). (D) Errada: extrapolação sem base textual. (E) Errada: o texto não trata da percepção dos usuários."
    },
    "port-fgv-10": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'A auditoria identificou falhas de registro; é necessário, pois, reforçar a validação dos logs.' Comparando esse período com 'Reforce a validação dos logs, pois houve falhas de registro', o valor de 'pois' nos dois casos é, respectivamente:",
      "options": [
        "Causal e concessivo",
        "Explicativo e conclusivo",
        "Adversativo e explicativo",
        "Conclusivo e explicativo",
        "Condicional e conclusivo"
      ],
      "explanation": "(A), (B), (C) e (E) Erradas: trocam ou inventam valores não correspondentes à posição sintática de 'pois'. (D) Correta: no primeiro período, 'pois' vem posposto ao verbo ('é necessário, pois,') e entre vírgulas, tendo valor conclusivo (= 'portanto'); no segundo, precede o verbo da oração coordenada, tendo valor explicativo (= 'porque') (Othon M. Garcia, 1. Fr., Cap. I, 1.6.3.3–1.6.4)."
    },
    "port-fgv-11": {
      "question": "[ADAPTADA FGV — AFRFB 2023, Q5] Texto: 'O surgimento de normas prudenciais sofisticadas ocorreu relativamente tarde no sistema financeiro. A instituição de um controle real exige um modelo contábil que possa ser auditado e monitorado.' A relação lógico-semântica entre o segundo período e o primeiro é de:",
      "options": [
        "consequência material do atraso normativo",
        "concessão diante de uma tese contrária",
        "explicação/ampliação que fundamenta por que o surgimento ocorreu tarde",
        "condição hipotética irrealizável no passado",
        "comparação entre dois modelos contábeis opostos"
      ],
      "explanation": "(A) Errada: a exigência de modelo auditável não é efeito do atraso, mas sua razão/explicação. (B) Errada: não há oposição. (C) Correta: sem usar conector explícito, o segundo período explica e amplia a razão pela qual o fenômeno citado no primeiro ocorreu tardiamente. (D) e (E) Erradas: não há hipótese nem comparação."
    },
    "port-fgv-12": {
      "question": "[INÉDITA — ESTILO FGV] Texto: 'O Banco Central determinou a segregação de contas e a auditoria contínua dos logs. Essa exigência entrou em vigor imediatamente.' O termo 'Essa exigência' exemplifica o mecanismo coesivo de:",
      "options": [
        "catáfora antecipatória",
        "dêixis espacial",
        "encapsulamento anafórico por nominalização",
        "zeugma verbal",
        "polissíndeto coordenativo"
      ],
      "explanation": "(A) Errada: aponta para trás, não para frente. (B) Errada: retoma conteúdo textual, não espaço físico. (C) Correta: um sintagma nominal abstrato ('Essa exigência') resume/encapsula toda a proposição anterior. (D) e (E) Erradas: são figuras de sintaxe não presentes."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Qual é o erro mais comum em questões FGV de reescrita ao substituir 'embora' por 'mas'?",
      "strongAnswerHint": "Manter a ordem original das orações: a concessiva traz o obstáculo (em subjuntivo) e a principal traz a tese vencedora; ao trocar por 'mas', a tese vencedora deve vir após o 'mas' (em indicativo), senão o sentido argumentativo se inverte."
    }
  ],
  "furtherReadingNotes": [
    "Capítulos 11 (Pronomes), 15 (Preposição), 16 (Conjunção) e 18 (Período Composto).",
    "Primeira Parte (1. Fr., Cap. I, 1.4–1.6) e Terceira Parte (3. Par., Cap. IV, 4.4.4)."
  ],
  "theory": [
    {
      "title": "1. O Problema de Leitura e Escrita que o Tema Resolve",
      "summary": "Um texto pode ter frases gramaticalmente corretas e, ainda assim, ser incompreensível ou ambíguo se faltar ligação explícita entre as partes (coesão) ou se o leitor não identificar qual ideia causa, explica, opõe ou conclui outra.",
      "keyPoints": [
        "Problema na leitura (provas FGV): o candidato lê um período longo e confunde se um conector ('porque', 'pois', 'como', 'embora', 'mas', 'logo') expressa motivo real, justificativa de uma afirmação, oposição vencida ou dedução lógica — errando questões de reescrita e inferência.",
        "Problema na escrita (discursivas e pareceres): repetir substantivos em excesso deixa o texto pesado, enquanto usar pronomes sem antecedente claro ('o auditor entregou o parecer ao diretor porque ele pediu') cria ambiguidade referencial.",
        "Regra de ouro (Othon M. Garcia, 3. Par., Cap. IV, 4.4.4): partículas de transição e palavras de referência funcionam como engrenagens que tornam explícita a ordem lógica do pensamento."
      ]
    },
    {
      "title": "2. Teoria Passo a Passo: Coesão Referencial (Retomada e Antecipação)",
      "summary": "Coesão é a ligação formal e semântica entre os elementos da superfície do texto (Resumo 04, p. 4). Na coesão referencial, um termo remete a outro elemento dentro ou fora do texto.",
      "keyPoints": [
        "Anáfora (retomada): ocorre quando um termo retoma elemento já mencionado antes no texto. Exemplo: 'O Banco Central divulgou a ata; nela, o comitê detalhou os riscos.'",
        "Catáfora (antecipação): ocorre quando um termo anuncia elemento que só aparecerá depois no texto. Exemplo: 'O auditor recomendou apenas isto: revisar os controles de acesso.'",
        "Uso normativo de 'este' vs 'esse' na referenciação (Celso Cunha, Cap. 11, pp. 348–349): 'este(a)/isto' aponta para o que ainda vai ser dito (catáfora) ou, entre dois termos já citados, para o mais próximo; 'esse(a)/isso' retoma o que já foi dito (anáfora); 'aquele(a)/aquilo' retoma o termo mais distante.",
        "Dêixis (referência situacional): ocorre quando a expressão aponta para o contexto extralinguístico de tempo, espaço ou pessoa da enunciação ('hoje', 'aqui', 'nós'), sem depender de antecedente escrito.",
        "Elipse (omissão recuperável): supressão de termo facilmente identificado pelo contexto ou pela desinência verbal, evitando repetição. Exemplo: 'Os analistas revisaram o código e [os analistas] corrigiram as falhas.'",
        "Substituição lexical, sinonímia e hiperonímia: troca de um termo por sinônimo, expressão equivalente ou termo mais abrangente (hiperônimo). Exemplo: retomar 'servidores de aplicação' por 'esses equipamentos' ou 'a infraestrutura'.",
        "Pronomes relativos ('que', 'o qual', 'cujo', 'onde'): ligam orações retomando um antecedente (Celso Cunha, Cap. 11, pp. 356–365). Atenção FGV: 'onde' só retoma lugar físico ou espaço delimitado (não tempo nem situação); 'cujo' indica posse e concorda com o termo seguinte, sem artigo depois ('cujo relatório', nunca 'cujo o relatório')."
      ]
    },
    {
      "title": "3. Teoria Passo a Passo: Coesão Sequencial e Conectores Lógicos",
      "summary": "Na coesão sequencial, conectores (conjunções, locuções conjuntivas e preposições) fazem o texto progredir estabelecendo relações lógicas entre orações (Celso Cunha, Cap. 16, pp. 593–604; Othon M. Garcia, 1. Fr., Cap. I, 1.6.0–1.6.7).",
      "keyPoints": [
        "Adição: soma ideias (e, nem, não só... mas também, bem como). Atenção: o 'e' pode ganhar valor adversativo ('Estudou muito, e não passou') quando equivale a 'mas'.",
        "Alternância / Disjunção: indica escolha ou exclusão (ou, ou... ou, ora... ora, quer... quer).",
        "Causa vs Explicação (Othon M. Garcia, 1. Fr., Cap. I, 1.6.3.3; Celso Cunha, Cap. 16, p. 596): Causa é o motivo real, anterior no tempo, que produz um efeito ('A rede caiu porque houve sobrecarga'); Explicação é a justificativa de uma afirmação, hipótese ou ordem já expressa na fala ('Saia agora, pois o alarme disparou').",
        "Consequência vs Conclusão (Othon M. Garcia, 1. Fr., Cap. I, 1.6.4): Consequência é o resultado efetivo de uma causa ('A falha foi tão grave que paralisou o sistema'); Conclusão é uma dedução lógica extraída de premissas ('Os logs falharam; logo, não há trilha confiável').",
        "Adversidade vs Concessão (Othon M. Garcia, 1. Fr., Cap. I, 1.6.7): ambas expressam oposição, mas a Adversidade (mas, porém, contudo, todavia, entretanto, no entanto) coordena orações e dá destaque ao segundo termo, usando verbo no indicativo ('O sistema é rápido, mas tem falhas'). A Concessão (embora, conquanto, ainda que, posto que, mesmo que, apesar de) subordina um obstáculo vencido, exige subjuntivo (na forma desenvolvida) e mantém a ênfase na oração principal ('Embora seja rápido, o sistema tem falhas').",
        "Condição: estabelece hipótese necessária para a realização da principal (se, caso, contanto que, desde que, a menos que, salvo se).",
        "Finalidade: indica objetivo ou propósito (para que, a fim de que, para + infinitivo).",
        "Proporção e Conformidade (Celso Cunha, Cap. 16, p. 603): Proporção indica variação simultânea (à medida que, à proporção que, quanto mais... mais); Conformidade indica acordo com regra ou fonte (conforme, segundo, consoante, como).",
        "Polissemia conjuncional (Celso Cunha, Cap. 16, p. 604): o mesmo conector muda de sentido conforme o contexto. Exemplos críticos na FGV: 'como' (causa, comparação ou conformidade); 'desde que' (tempo ou condição); 'se' (condição, causa ou integrante); 'posto que' (na norma culta tradicional, concessão = 'embora', embora apareça no uso coloquial como causa)."
      ]
    },
    {
      "title": "4. Como a FGV Cobra: Inferência, Pressuposto, Reescrita e Argumento",
      "summary": "Padrão observado em provas analisadas da FGV (Provas/rfb.md, tcu.md e Resumos 04, 07 e 08): a banca evita decoreba isolada de nomenclatura e testa o valor lógico-semântico no contexto.",
      "keyPoints": [
        "Reescrita com manutenção de sentido: a FGV pede para substituir 'mas' por 'embora' (ou vice-versa). Regra prática: não basta trocar a conjunção — é preciso inverter a posição da ênfase ou ajustar o modo verbal (indicativo ↔ subjuntivo) e os termos internos para não inverter a tese.",
        "Pressuposto vs Subentendido (Resumo 08): Pressuposto é uma informação implícita ancorada em marcas linguísticas explícitas ('O banco voltou a operar' pressupõe que antes havia parado); Subentendido é uma insinuação dependente do contexto, não presa a uma palavra específica.",
        "Inferência lógica: conclusão válida que o leitor extrai necessariamente das relações explícitas de causa, condição ou contraste do texto, sem extrapolar além do que os dados sustentam.",
        "Tipo de argumento e valor semântico [VERIFICAR generalização estatística entre todas as provas FGV]: em textos dissertativos e jornalísticos, a FGV solicita identificar se uma oração introduzida por conector funciona como justificativa/prova (explicativa/causal), restrição (concessiva/adversativa) ou consequência prática de uma premissa.",
        "Relação lógico-semântica implícita entre períodos sem conector (RFB 2023, Q5) e encapsulamento por nominalização: mesmo sem 'porque' ou 'mas', períodos vizinhos mantêm relação de especificação, ampliação, causa ou concessão; na coesão referencial, a FGV cobra a retomada de uma oração inteira por um substantivo abstrato ('essa iniciativa', 'tal medida')."
      ]
    }
  ]
};
