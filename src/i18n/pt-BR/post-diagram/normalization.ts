import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Terceira Forma Normal (3FN)',
      strengths:
        'Elimina grupos repetitivos, dependências parciais e dependências transitivas não-chave, garantindo sempre decomposições sem perda (lossless-join) e com preservação de dependências.',
      weaknesses:
        'Exige JOINs entre várias tabelas para montar visões completas e ainda permite uma anomalia rara quando chaves candidatas sobrepostas compartilham determinante que não é superchave.',
      bestFor: 'Alvo padrão de modelagem para bancos relacionais transacionais OLTP.'
    },
    {
      approach: 'Forma Normal de Boyce-Codd (BCNF)',
      strengths:
        'Estritamente mais forte que a 3FN: todo determinante não trivial precisa ser uma superchave, fechando inclusive a anomalia de chaves candidatas sobrepostas.',
      weaknesses:
        'Embora sempre sem perda, a BCNF NEM sempre preserva dependências — impor uma DF entre tabelas pode exigir triggers, assertions ou JOIN extra.',
      bestFor:
        'Esquemas de alta integridade com chaves candidatas sobrepostas onde não há perda de dependência ou ela está explicitamente protegida.'
    },
    {
      approach: '4FN e 5FN (PJNF)',
      strengths:
        'Elimina a explosão cartesiana de linhas causada por dependências multivaloradas independentes (4FN) e dependências de junção irredutíveis (5FN).',
      weaknesses:
        'Divide entidades em muitas tabelas associativas estreitas, aumentando verbosidade de SQL e quantidade de JOINs.',
      bestFor:
        'Catálogos, grades horárias e sistemas acadêmicos com vários atributos muitos-para-muitos independentes ligados à mesma chave.'
    },
    {
      approach: 'Desnormalização Controlada',
      strengths:
        'Reduz latência de leitura e evita JOINs caros ou agregações ao vivo armazenando totais pré-calculados, snapshots ou views materializadas.',
      weaknesses:
        'Reintroduz redundância na escrita e complexidade de sincronização — dados ficam obsoletos se não forem protegidos por transações, triggers ou pipelines de refresh.',
      bestFor:
        'Dashboards de leitura intensa, snapshots históricos imutáveis (ex.: unit_price no checkout) e esquemas estrela OLAP.'
    }
  ],
  failureModes: [
    {
      name: 'Inferir Dependências Funcionais a Partir de Dados de Amostra',
      symptom:
        'Um analista vê que não há nomes repetidos em um CSV de 20 linhas, declara first_name → email e quebra produção assim que surge a segunda "Maria".',
      mitigation:
        'Extraia dependências funcionais estritamente das regras de negócio. Linhas de amostra só podem refutar uma DF candidata, nunca prová-la.'
    },
    {
      name: 'Decomposição com Perda (Tuplas Espúrias)',
      symptom:
        'Dividir uma tabela sem manter uma chave/superchave em comum entre os fragmentos gera linhas fantasmas sempre que as duas tabelas sofrem JOIN.',
      mitigation:
        'Aplique o teorema de Heath: dividir R(A, B, C) em R1(A, B) e R2(A, C) só é sem perda se o atributo comum A for superchave de R1 ou R2 (A → B ou A → C).'
    },
    {
      name: 'Esquecer Snapshot de Preço Histórico na 3FN Estrita',
      symptom:
        'order_items guarda só product_id e busca o preço via JOIN em products; quando o marketing reajusta o preço no mês seguinte, todas as faturas antigas mudam de valor.',
      mitigation:
        'Reconheça unit_price_at_sale como fato histórico independente de (order_id, product_id), não cópia redundante do preço atual — armazene-o direto em order_items.'
    },
    {
      name: 'Desnormalização Prematura sem Proteção de Sincronização',
      symptom:
        'O time replica customer_city e order_total em orders sem triggers nem transações; após edições em lote ou estornos parciais, os relatórios divergem dos itens.',
      mitigation:
        'Sempre modele na 3FN primeiro, valide performance com EXPLAIN (ANALYZE, BUFFERS) e índices, e proteja qualquer coluna desnormalizada com transações, triggers ou views materializadas.'
    }
  ],
  codeExample: {
    title: 'DDL PostgreSQL — Normalização Passo a Passo (0FN → 3FN, BCNF, 4FN) e Snapshot de Preço',
    summary:
      'Mostra uma tabela 0FN decomposta até a 3FN limpa, além do contraexemplo clássico 3FN vs BCNF (aluno, disciplina, professor) e uma divisão 4FN para dependência multivalorada.'
  },
  quiz: {
    'norm-q1': {
      question:
        'Uma tabela está na Primeira Forma Normal (1FN) e sua ÚNICA chave candidata é um atributo simples (id). O que se conclui sobre a Segunda Forma Normal (2FN)?',
      options: [
        'Não pode estar na 2FN até receber uma chave primária composta.',
        'Está automaticamente na 2FN, pois uma chave de atributo único não possui subconjunto próprio não vazio para gerar dependência parcial.',
        'Está automaticamente na 3FN e na BCNF também.',
        'Só está na 2FN se não contiver chaves estrangeiras.'
      ],
      explanation:
        'Dependência parcial exige atributo não-chave dependendo de parte de uma chave candidata composta. Quando toda chave candidata tem apenas uma coluna, estar na 1FN garante automaticamente a 2FN (mas NÃO a 3FN).'
    },
    'norm-q2': {
      question:
        'Na tabela orders(order_id, customer_id, customer_city), a PK é order_id, customer_id NÃO é chave candidata e customer_id → customer_city. Qual forma normal é violada diretamente?',
      options: [
        '1FN, porque customer_city é um atributo multivalorado.',
        '2FN, porque customer_city depende parcialmente de order_id.',
        '3FN, porque customer_city depende transitivamente de order_id via o atributo não-chave customer_id.',
        '4FN, porque contém dependência multivalorada.'
      ],
      explanation:
        'A cadeia order_id → customer_id → customer_city é uma dependência transitiva clássica via atributo não-chave. A tabela está na 1FN e 2FN (PK simples) e viola diretamente a 3FN.'
    },
    'norm-q3': {
      question:
        'Considere R(aluno, disciplina, professor) com DFs (aluno, disciplina) → professor e professor → disciplina. Por que R está na 3FN, mas NÃO na BCNF?',
      options: [
        'Porque R tem grupos repetitivos dentro da coluna aluno.',
        'Porque professor não é superchave (violando a BCNF), mas disciplina é atributo primo pertencente à chave candidata (aluno, disciplina) (o que a 3FN permite).',
        'Porque R não possui nenhuma chave candidata.',
        'Porque a BCNF proíbe tabelas com três colunas.'
      ],
      explanation:
        'Contraexemplo clássico 3FN vs BCNF! A 3FN aceita X → A se X for superchave OU A for primo (aqui disciplina é primo). A BCNF elimina a exceção "A é primo", exigindo que todo determinante não trivial seja superchave.'
    },
    'norm-q4': {
      question:
        'A tabela course_catalog(curso, professor, livro) está na BCNF, tem as três colunas como PK e cada curso associa independentemente vários professores e vários livros (curso ↠ professor e curso ↠ livro). Qual forma normal resolve essa explosão cartesiana?',
      options: ['1FN', '2FN', '3FN', '4FN'],
      explanation:
        'A Quarta Forma Normal (4FN) elimina dependências multivaloradas (DMVs) não triviais cujo determinante não seja superchave. Separar em (curso, professor) e (curso, livro) elimina a explosão P × B de linhas.'
    },
    'norm-q5': {
      question: 'Qual afirmação comparando as garantias de decomposição da 3FN e da BCNF é VERDADEIRA?',
      options: [
        'Tanto 3FN quanto BCNF são sempre sem perda E sempre preservam todas as dependências.',
        'A 3FN sempre garante junção sem perda e preservação de dependências; a BCNF sempre garante junção sem perda, mas NEM sempre preserva todas as dependências funcionais.',
        'A BCNF preserva todas as dependências funcionais, enquanto a 3FN pode perder dados no JOIN.',
        'Nem 3FN nem BCNF garantem decomposição sem perda.'
      ],
      explanation:
        'Distinção clássica de prova: a síntese 3FN sempre preserva tanto junção sem perda quanto todas as DFs. A decomposição BCNF sempre é sem perda, mas pode sacrificar preservação de dependências com chaves candidatas sobrepostas.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Um time de e-commerce guarda unit_price direto em order_items em vez de sempre fazer JOIN com products.price. Isso viola a 3FN? Por quê?',
      strongAnswerHint:
        'Não — quando representa o preço histórico pago no checkout (unit_price_at_sale), depende funcionalmente de (order_id, prod_id), NÃO apenas de prod_id. Removê-lo quebraria faturas passadas quando o catálogo muda. Só seria violação de 2FN/redundância se a coluna devesse espelhar o preço atual ao vivo.'
    },
    {
      prompt:
        'Apresente uma tabela que está na 3FN mas falha na BCNF, e explique o trade-off exato ao decompô-la para BCNF.',
      strongAnswerHint:
        'Use matricula(aluno, disciplina, professor) com (aluno, disciplina) → professor e professor → disciplina. As chaves candidatas se sobrepõem: (aluno, disciplina) e (aluno, professor). Passa na 3FN porque disciplina é primo, mas falha na BCNF porque professor não é superchave. Separar em prof_subjects(professor, disciplina) e student_profs(aluno, professor) remove anomalias e é sem perda, mas perde a checagem em tabela única de (aluno, disciplina) → professor.'
    },
    {
      prompt:
        'Seu esquema 3FN ficou lento em um dashboard com JOIN em 6 tabelas de 100M de linhas. Quais passos você toma antes de desnormalizar as tabelas centrais?',
      strongAnswerHint:
        'Primeiro analise EXPLAIN (ANALYZE, BUFFERS) e revise índices (compostos, cobertos, índices em FKs) e predicados. Depois considere uma view materializada atualizada com CONCURRENTLY (ou réplica de leitura / store OLAP) mantendo a fonte OLTP 3FN livre de anomalias. Só desnormalize direto nas tabelas OLTP em último caso, com sincronização explícita via transação ou trigger.'
    }
  ],
  furtherReadingNotes: [
    'Visão abrangente da 1FN à 5FN, anomalias, dependências funcionais e decomposição com junção sem perda.',
    'Explicação detalhada da BCNF, contraexemplos válidos na 3FN com chaves candidatas sobrepostas e preservação de dependências.',
    'Como PRIMARY KEY, UNIQUE e FOREIGN KEY impõem esquemas normalizados no PostgreSQL.',
    'Guia oficial para definir tabelas, tipos atômicos de coluna e estrutura DDL relacional.'
  ]
};
