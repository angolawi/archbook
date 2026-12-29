import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Árvores / Regressão (Interpretáveis) vs Deep Learning / LLMs (Caixa-Preta)",
      "strengths": "Árvores e modelos lineares facilitam explicabilidade (LGPD Art. 20); Deep Learning captura padrões não estruturados (texto, imagem).",
      "weaknesses": "Modelos simples perdem acurácia em texto/imagem; redes profundas exigem muitos dados, GPU e ferramentas de explicabilidade.",
      "bestFor": "Modelos tabulares/árvores para crédito/decisões reguladas; Transformers/DL para PLN e visão."
    }
  ],
  "failureModes": [
    {
      "name": "Data Leakage entre Treino e Teste",
      "symptom": "Acurácia artificialmente alta em validação que desaba em produção.",
      "mitigation": "Separar treino/teste antes de qualquer normalização, imputação ou balanceamento."
    },
    {
      "name": "Memorização de Dados Pessoais em LLMs",
      "symptom": "Modelo reproduz CPF ou texto sigiloso presente no dataset de ajuste fino.",
      "mitigation": "Sanitizar PII antes do treino, usar RAG com ACLs e aplicar privacidade diferencial."
    }
  ],
  "codeExample": {
    "title": "Pipeline Supervisionado (Classificação Preditiva) & Avaliação Anti-Overfitting (Python)",
    "summary": "Fluxo conceitual em scikit-learn separando treino e teste para medir generalização sem data leakage."
  },
  "quiz": {
    "ai-fgv-1": {
      "question": "Uma equipe de dados precisa agrupar milhões de acessos de usuários em perfis comportamentais semelhantes para detectar anomalias, porém o conjunto de dados não possui nenhum rótulo prévio indicando quais registros são normais ou anômalos. Qual paradigma de Aprendizado de Máquina é adequado a esse cenário?",
      "options": [
        "Aprendizado Supervisionado por Regressão Linear",
        "Aprendizado Não Supervisionado (como algoritmos de Clustering K-Means/DBSCAN ou detecção de anomalias)",
        "Compilação estática em linguagem C",
        "Normalização relacional até a 5FN",
        "Regressão Linear simples sem camada oculta"
      ],
      "explanation": "Quando não há variável alvo/rótulos prévios, utiliza-se Aprendizado Não Supervisionado para descobrir agrupamentos ou anomalias."
    },
    "ai-fgv-2": {
      "question": "Ao avaliar um modelo de análise preditiva de risco, o cientista de dados observa que a acurácia no conjunto de treinamento atingiu 99,8%, mas no conjunto de teste inédito caiu para 54%. Esse fenômeno clássico e uma de suas contramedidas são, respectivamente:",
      "options": [
        "Underfitting; aumentar o número de épocas indefinidamente",
        "Data Leakage; remover a camada de embeddings",
        "Underfitting; aumentar o número de épocas sem regularização",
        "Overfitting (sobreajuste); aplicar regularização, validação cruzada, redução de complexidade ou mais dados de treino",
        "Drill-down; executar VACUUM"
      ],
      "explanation": "Desempenho altíssimo no treino e ruim no teste indica Overfitting (o modelo memorizou ruído do treino e não generaliza)."
    },
    "ai-fgv-3": {
      "question": "Qual inovação arquitetural introduzida pela arquitetura Transformer permitiu o salto de escala e paralelismo nos Grandes Modelos de Linguagem (LLMs) modernos em comparação às RNNs sequenciais tradicionais?",
      "options": [
        "Mecanismo de Autoatenção (Self-Attention), que pondera relações entre todos os tokens da sequência em paralelo",
        "Substituição de GPUs por disquetes magnéticos",
        "Eliminação completa de pesos sinápticos e embeddings",
        "Uso exclusivo de árvores binárias sem funções de ativação",
        "Cifragem determinística em modo ECB"
      ],
      "explanation": "O mecanismo de Self-Attention permite capturar dependências de longo alcance em paralelo sem o gargalo sequencial das RNNs."
    },
    "ai-fgv-4": {
      "question": "No alinhamento de Modelos de Linguagem (LLMs) para torná-los mais úteis, seguros e alinhados a instruções humanas após o pré-treinamento não supervisionado em texto bruto, emprega-se frequentemente a técnica RLHF, que combina ajuste fino supervisionado com:",
      "options": [
        "Fragmentação de pacotes IPv4",
        "Treinamento de CNN do zero sem dados tabulares",
        "Roteamento Onion em 3 saltos",
        "Descompilação em Assembly",
        "Aprendizado por Reforço (Reinforcement Learning) guiado por modelo de recompensa baseado em preferências humanas"
      ],
      "explanation": "RLHF (Reinforcement Learning from Human Feedback) usa Aprendizado por Reforço para otimizar as respostas do LLM segundo preferências humanas."
    },
    "ai-fgv-5": {
      "question": "Uma seguradora utiliza uma Rede Neural Profunda para negar automaticamente pedidos de cobertura sem intervenção humana. Um titular solicita explicação e revisão da negativa. Sob a LGPD (Art. 20), a organização deve:",
      "options": [
        "Recusar qualquer informação alegando que redes neurais não possuem explicação",
        "Publicar os pesos completos e o código-fonte em diário oficial",
        "Assegurar o direito de revisão da decisão automatizada e fornecer informações claras e adequadas sobre os critérios e procedimentos utilizados (resguardados segredos comercial e industrial)",
        "Excluir o modelo de Machine Learning em 24 horas",
        "Converter o modelo para clustering não supervisionado sem revisar a decisão"
      ],
      "explanation": "O Art. 20 da LGPD garante ao titular o direito de solicitar revisão de decisões automatizadas e transparência sobre os critérios."
    },
    "ai-ceb-1": {
      "question": "[CEBRASPE] No Aprendizado Supervisionado, o algoritmo é treinado com exemplos rotulados contendo tanto os atributos de entrada quanto a resposta esperada (classe ou valor contínuo).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Classificação e Regressão utilizam pares rotulados `(X, y)`."
    },
    "ai-ceb-2": {
      "question": "[CEBRASPE] O Aprendizado Semi-Supervisionado exige obrigatoriamente que 100% dos registros de treinamento sejam rotulados manualmente antes do início do modelo.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O Aprendizado Semi-Supervisionado combina uma pequena parcela de dados rotulados com um grande volume de dados não rotulados."
    },
    "ai-ceb-3": {
      "question": "[CEBRASPE] No Aprendizado por Reforço, um agente aprende uma política de ação interagindo com um ambiente por tentativa e erro com base em sinais de recompensa.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Agente, Ambiente, Estado, Ação, Política e Recompensa compõem o RL."
    },
    "ai-ceb-4": {
      "question": "[CEBRASPE] O algoritmo de Backpropagation em Redes Neurais Artificiais calcula os gradientes da função de perda em relação aos pesos para ajustá-los durante a fase de treinamento.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Backpropagation propaga o erro da saída para as camadas anteriores via regra da cadeia."
    },
    "ai-ceb-5": {
      "question": "[CEBRASPE] Redes Neurais Convolucionais (CNNs) foram projetadas exclusivamente para traduzir consultas SQL, sendo incapazes de processar imagens ou grades espaciais.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. CNNs são especializadas justamente no processamento de dados em grade espacial, como imagens e visão computacional."
    },
    "ai-ceb-6": {
      "question": "[CEBRASPE] Em Processamento de Linguagem Natural (PLN), Word Embeddings representam palavras ou tokens como vetores numéricos densos em que termos semanticamente próximos ficam próximos no espaço vetorial.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Embeddings capturam relações semânticas e sintáticas em vetores contínuos."
    },
    "ai-ceb-7": {
      "question": "[CEBRASPE] O fenômeno de Underfitting ocorre quando o modelo decora perfeitamente os ruídos do conjunto de treinamento, alcançando erro próximo de zero no treino e erro elevado no teste.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Decorar o treino e falhar no teste é OVERFITTING; Underfitting falha já no próprio treino."
    },
    "ai-ceb-8": {
      "question": "[CEBRASPE] A análise preditiva em ciência de dados limita-se a listar eventos passados já ocorridos, não realizando estimativas sobre comportamentos futuros.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Quem descreve o passado é a análise descritiva; a análise preditiva utiliza modelos estatísticos/ML para estimar probabilidades e eventos futuros."
    },
    "ai-ceb-9": {
      "question": "[CEBRASPE] Modelos de IA Generativa e LLMs são imunes a alucinações factuais porque consultam sempre um banco relacional normalizado antes de gerar cada palavra.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. LLMs geram tokens probabilisticamente e podem produzir alucinações; grounding exige RAG/ferramentas externas."
    },
    "ai-ceb-10": {
      "question": "[CEBRASPE] O princípio da não discriminação previsto na LGPD é relevante na governança de modelos de Machine Learning, pois conjuntos de dados enviesados podem reproduzir discriminação ilícita ou abusiva.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Art. 6º, inciso IX da LGPD veda o tratamento para fins discriminatórios ilícitos ou abusivos."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Diferencie os 4 paradigmas de Machine Learning e explique por que Transformers revolucionaram PLN e LLMs.",
      "strongAnswerHint": "Supervisionado (rótulos), Não-sup. (sem rótulos/clusters), Semi-sup. (misto), Reforço (agente/recompensa). Transformers usam Self-Attention paralelo em vez de processamento sequencial de RNNs."
    }
  ],
  "furtherReadingNotes": [
    "Governança, transparência, explicabilidade e mitigação de viés em IA."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "A Inteligência Artificial e o Aprendizado de Máquina (Machine Learning) resolvem problemas em que regras programadas manualmente são inviáveis ou frágeis — como detecção de fraudes, análise preditiva, visão computacional e compreensão/geração de linguagem natural — aprendendo padrões diretamente a partir de dados.",
      "keyPoints": [
        "Hierarquia conceitual: Inteligência Artificial (campo amplo) -> Machine Learning (algoritmos que aprendem padrões de dados) -> Deep Learning (redes neurais profundas com múltiplas camadas) -> IA Generativa / LLMs (modelos profundos capazes de gerar conteúdo novo como texto, código e imagem).",
        "Relevância na ANPD: sistemas de IA/ML processam grandes volumes de dados pessoais para perfilamento e decisões automatizadas (Art. 20 da LGPD), exigindo explicabilidade, minimização e prevenção a vieses discriminatórios (Art. 6º, IX)."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: Paradigmas de ML, Redes Neurais, PLN & LLMs",
      "summary": "Como cada paradigma de aprendizado treina modelos, como redes neurais ajustam pesos e como Transformers sustentam LLMs modernos.",
      "keyPoints": [
        "Aprendizado Supervisionado: treina com pares `(X, y)` rotulados para aprender uma função `f(X) -> y`. Divide-se em Classificação (saída discreta/categórica, ex.: fraude vs legítimo — Regressão Logística, Árvores de Decisão, Random Forest, SVM) e Regressão (saída contínua, ex.: previsão de risco/valor — Regressão Linear, Gradient Boosting). Base da Análise Preditiva.",
        "Aprendizado Não Supervisionado: recebe apenas entradas `X` sem rótulos (`y`) para descobrir estruturas ocultas: Clustering/Agrupamento (K-Means, DBSCAN), Redução de Dimensionalidade (PCA) e Detecção de Anomalias (Isolation Forest).",
        "Aprendizado Semi-Supervisionado: combina pequena quantidade de dados rotulados com grande volume de dados não rotulados (comum quando rotular é caro, como triagem médica ou moderação de conteúdo).",
        "Aprendizado por Reforço (Reinforcement Learning — RL): um Agente interage com um Ambiente escolhendo Ações segundo uma Política para maximizar uma Recompensa acumulada (ex.: Q-Learning, controle autônomo e ajuste fino de LLMs via RLHF).",
        "Avaliação & Generalização: Overfitting (modelo memoriza ruído do treino e falha em dados novos — mitigado com regularização, dropout, validação cruzada e mais dados) vs Underfitting (modelo simples demais que não captura o padrão). Separação obrigatória em Treino, Validação e Teste (evitar data leakage).",
        "Redes Neurais Artificiais & Deep Learning: inspiradas em neurônios biológicos (Perceptron calcula soma ponderada `w·x + b` seguida de função de ativação não linear como ReLU, Sigmoid ou Softmax). Redes profundas (MLP) aprendem via Forward Pass -> Cálculo da Perda (Loss) -> Backpropagation (regra da cadeia calculando gradientes) -> Otimização por Gradiente Descendente (SGD/Adam). Arquiteturas especializadas: CNNs (Redes Convolucionais para imagens), RNNs/LSTMs (dados sequenciais) e Transformers.",
        "PLN (Processamento de Linguagem Natural), LLMs & IA Generativa: PLN clássico usava tokenização, stemming/lematização e Bag-of-Words/TF-IDF; a era moderna usa Word Embeddings (vetores densos semânticos) e a arquitetura Transformer (mecanismo de Self-Attention, que pondera a relação entre todos os tokens da janela de contexto em paralelo). LLMs (GPT, Gemini, Llama, Claude) são pré-treinados por auto-supervisão para prever o próximo token e alinhados por SFT + RLHF (Reinforcement Learning from Human Feedback), formando a base da IA Generativa."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'O Aprendizado Não Supervisionado utiliza exclusivamente conjuntos de dados previamente rotulados por especialistas humanos para treinar classificadores binários.' -> ERRADO! Dados rotulados caracterizam o aprendizado SUPERVISIONADO; o não supervisionado trabalha sem rótulos.",
        "INVERTIDA DE BANCA: 'Overfitting ocorre quando um modelo possui baixa complexidade e não consegue ajustar nem mesmo os dados de treinamento.' -> ERRADO! Incapacidade de ajustar o treino é UNDERFITTING (alto viés); OVERFITTING (alta variância) é ajustar demais o treino/ruído e perder generalização no teste.",
        "INVERTIDA DE BANCA: 'No treinamento de Redes Neurais Profundas, o algoritmo de Backpropagation é utilizado apenas durante a inferência em produção para gerar novas palavras em LLMs.' -> ERRADO! Backpropagation é usado exclusivamente durante o TREINAMENTO para propagar o erro da saída de volta às camadas ocultas e atualizar os pesos."
      ]
    },
    {
      "title": "3. Limitações, Riscos de Privacidade (LGPD) & Contramedidas",
      "summary": "Desafios técnicos e regulatórios ao aplicar ML e IA Generativa sobre dados pessoais.",
      "keyPoints": [
        "Alucinações em LLMs: geração de afirmações plausíveis porém falsas. Contramedida: RAG (Retrieval-Augmented Generation) com citações verificáveis e avaliação humana.",
        "Memorização & Model Inversion / Membership Inference: modelos treinados com dados pessoais podem vazar trechos memorizados ou revelar se um titular esteve no dataset de treino. Contramedida: minimização, anonimização antes do treino e Privacidade Diferencial (Differential Privacy).",
        "Viés Algorítmico & Opacidade (Art. 6º IX e Art. 20 da LGPD): modelos caixa-preta podem discriminar grupos protegidos. Contramedida: auditoria de fairness, explicabilidade (SHAP/LIME) e revisão humana de decisões automatizadas."
      ]
    }
  ]
};
