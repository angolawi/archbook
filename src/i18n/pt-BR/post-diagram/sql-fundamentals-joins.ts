import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'DELETE (DML)',
      strengths:
        'Aceita filtro WHERE, dispara triggers de linha ON DELETE, adquire locks em nível de linha (permitindo leituras e escritas concorrentes em linhas não tocadas) e é totalmente registrado e reversível via ROLLBACK em qualquer banco ACID.',
      weaknesses:
        'Lento em milhões de linhas devido ao registro linha a linha no WAL, atualização de índices e tuplas mortas (exigindo VACUUM no PostgreSQL); não reinicia sequências IDENTITY automaticamente.',
      bestFor:
        'Remoção seletiva de registros, exclusões auditadas por triggers e tabelas em produção que exigem acesso concorrente contínuo.'
    },
    {
      approach: 'TRUNCATE (DDL)',
      strengths:
        'Desaloca páginas de dados quase instantaneamente com log mínimo no WAL, ignora triggers ON DELETE por linha e suporta RESTART IDENTITY e CASCADE para chaves estrangeiras dependentes.',
      weaknesses:
        'Não aceita cláusula WHERE, adquire lock ACCESS EXCLUSIVE bloqueando até SELECTs no PostgreSQL e dispara COMMIT implícito (sem rollback) no Oracle e no MySQL.',
      bestFor:
        'Limpar tabelas inteiras de staging/ETL ou resetar massas de teste em janelas controladas.'
    },
    {
      approach: 'JOIN ... ON / USING explícito',
      strengths:
        'Separa predicados de junção de filtros de linha, deixa a semântica de outer joins inequívoca, resiste com segurança à evolução do esquema e permite condições compostas ou não equivalentes (ON).',
      weaknesses:
        'Um pouco mais verboso que NATURAL JOIN ou junções com vírgula; exige lembrar de colocar filtros do lado preservado no WHERE e filtros do lado anulável no ON.',
      bestFor:
        'Todas as queries de aplicação em produção, pipelines de relatórios e outer joins entre múltiplas tabelas.'
    },
    {
      approach: 'ROLLUP / CUBE / GROUPING SETS',
      strengths:
        'Calcula subtotais hierárquicos, tabulações cruzadas e totais gerais em uma única varredura da tabela, em vez de encadear vários GROUP BY com UNION ALL.',
      weaknesses:
        'CUBE cresce exponencialmente (2^n conjuntos de agrupamento), então combinar muitas colunas eleva o custo de memória e ordenação; linhas sintéticas de subtotal usam NULL salvo quando inspecionadas com GROUPING().',
      bestFor:
        'Resumos financeiros, tabelas de relatórios OLAP e saídas multidimensionais tipo tabela dinâmica.'
    }
  ],
  failureModes: [
    {
      name: 'Filtrar a Tabela Direita no WHERE em um LEFT JOIN',
      symptom:
        'Um LEFT JOIN orders o -> customers c adiciona WHERE c.active = true e descarta silenciosamente todo pedido sem cliente ou ligado a cliente inativo, retornando menos linhas que orders.',
      mitigation:
        'Mova predicados do lado anulável (direito) para a cláusula ON (ON o.cid = c.id AND c.active = true), ou permita NULL explicitamente no WHERE quando for intencional.'
    },
    {
      name: 'Comparações de Igualdade e Desigualdade com NULL (3VL)',
      symptom:
        "WHERE discount = NULL retorna zero linhas, e WHERE status <> 'PAID' omite silenciosamente linhas cujo status é NULL porque ambos avaliam para UNKNOWN.",
      mitigation:
        'Sempre teste nulidade com IS NULL / IS NOT NULL, use IS DISTINCT FROM para desigualdade segura com NULL e normalize padrões com COALESCE.'
    },
    {
      name: 'Quebra Silenciosa do NATURAL JOIN na Evolução do Esquema',
      symptom:
        'Uma query com NATURAL JOIN funciona normalmente até uma migração adicionar updated_at ou created_at em ambas as tabelas, fazendo a junção exigir timestamps idênticos e retornar 0 linhas.',
      mitigation:
        'Proíba NATURAL JOIN em code reviews e linters; escreva sempre JOIN ... ON explícito (ou USING para chaves substitutas imutáveis).'
    },
    {
      name: 'Interpretar Mal AVG() e COUNT(col) com NULLs',
      symptom:
        'Um relatório executivo calcula AVG(bonus) sobre [100, 100, NULL, 200] e exibe 133,33 em vez de 100,00 porque NULLs são excluídos tanto do numerador quanto do denominador.',
      mitigation:
        'Use COUNT(*) para contar linhas, COUNT(col) para contar valores preenchidos e AVG(COALESCE(col, 0)) sempre que ausências precisarem valer zero.'
    }
  ],
  codeExample: {
    title: 'Cola Completa PostgreSQL — DDL/DML, 3VL, JOINs, Agregações, ROLLUP, DCL e TCL',
    summary:
      'Referência SQL anotada cobrindo sublinguagens, ordem lógica de execução, DELETE vs TRUNCATE vs DROP, pegadinhas de 3VL, todos os tipos de JOIN, agregações seguras com NULL, agrupamentos OLAP, DCL e TCL.'
  },
  quiz: {
    'sqlf-q1': {
      question:
        'Uma tabela orders tem 4 linhas (o1->c1, o2->c1, o3->c2, o4->NULL) e customers tem 3 linhas (c1 active=true, c2 active=false, c3 active=true). Quantas linhas retorna SELECT o.id FROM orders o LEFT JOIN customers c ON o.customer_id = c.id WHERE c.active = true?',
      options: ['4 linhas', '3 linhas', '2 linhas', '5 linhas'],
      explanation:
        'O LEFT JOIN produz primeiro 4 linhas: (o1,c1), (o2,c1), (o3,c2) e (o4,NULL). O WHERE executa depois: c2 tem active=false e o4 tem c.active=NULL (UNKNOWN), então ambos são descartados — restando apenas o1 e o2 (2 linhas). Mover c.active = true para o ON preserva todas as 4 linhas.'
    },
    'sqlf-q2': {
      question:
        'A coluna bonus de uma tabela com 4 linhas contém os valores (100, 100, NULL, 200). Quais são os resultados exatos de COUNT(*), COUNT(bonus), COUNT(DISTINCT bonus) e AVG(bonus)?',
      options: [
        '4, 4, 3 e 100',
        '4, 3, 2 e 133,33',
        '3, 3, 2 e 133,33',
        '4, 3, 2 e NULL'
      ],
      explanation:
        'COUNT(*) conta todas as linhas (4). COUNT(bonus) ignora NULL (3). COUNT(DISTINCT bonus) ignora NULL e conta os valores distintos 100 e 200 (2). AVG(bonus) ignora NULL tanto na soma quanto no divisor: (100 + 100 + 200) / 3 = 133,33 (e não 400 / 4 = 100).'
    },
    'sqlf-q3': {
      question:
        'Segundo a ordem lógica de execução do SQL padrão, por que SELECT price * 1.1 AS gross FROM products WHERE gross > 50 falha com erro, enquanto ORDER BY gross funciona?',
      options: [
        'Porque WHERE não consegue avaliar expressões numéricas nem desigualdades.',
        'Porque aliases só são permitidos quando há cláusula GROUP BY.',
        'Porque WHERE executa antes de SELECT (logo o alias gross ainda não existe), enquanto ORDER BY executa depois de SELECT.',
        'Porque ORDER BY reescreve automaticamente a query em um CROSS JOIN.'
      ],
      explanation:
        'A ordem lógica é FROM/JOIN -> WHERE -> GROUP BY -> HAVING -> SELECT -> DISTINCT -> ORDER BY -> LIMIT/OFFSET. Como SELECT roda no passo 5, aliases definidos nele são invisíveis no WHERE (passo 2) e no HAVING (passo 4 no SQL padrão), mas visíveis no ORDER BY (passo 7).'
    },
    'sqlf-q4': {
      question:
        'Qual afirmação compara corretamente DELETE, TRUNCATE e DROP TABLE em SQL?',
      options: [
        'TRUNCATE é um comando DML que aceita cláusula WHERE e dispara triggers ON DELETE FOR EACH ROW.',
        'DELETE é DML e aceita WHERE; TRUNCATE é DDL, remove todas as linhas sem WHERE mantendo o esquema da tabela; DROP remove tanto as linhas quanto o esquema.',
        'DELETE reinicia sequências IDENTITY automaticamente, enquanto TRUNCATE nunca consegue reiniciá-las.',
        'DROP TABLE remove apenas as linhas e mantém índices, restrições e definições de colunas intactos.'
      ],
      explanation:
        'DELETE (DML) aceita WHERE, dispara triggers de linha e mantém sequências intactas. TRUNCATE (DDL) limpa todas as linhas sem WHERE, preserva a estrutura da tabela e permite reiniciar IDENTITY. DROP (DDL) remove a definição da tabela, linhas, índices e restrições.'
    },
    'sqlf-q5': {
      question:
        "Na lógica de 3 valores do SQL, uma tabela possui 5 linhas com status 'PAID', 'OPEN', 'OPEN', NULL e NULL. Quantas linhas são retornadas por SELECT * FROM orders WHERE status <> 'PAID'?",
      options: ['4 linhas', '2 linhas', '0 linhas', '3 linhas'],
      explanation:
        "Para as duas linhas NULL, NULL <> 'PAID' avalia para UNKNOWN, não para TRUE. Como o WHERE retém apenas linhas que avaliam para TRUE, somente as duas linhas 'OPEN' retornam. Para incluir NULLs, escreva status IS DISTINCT FROM 'PAID' ou (status <> 'PAID' OR status IS NULL)."
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Explique a diferença entre colocar um predicado na tabela direita na cláusula ON versus na cláusula WHERE de um LEFT JOIN, e também em um INNER JOIN.',
      strongAnswerHint:
        'No INNER JOIN, ON e WHERE geram resultados idênticos porque linhas sem correspondência são descartadas de qualquer forma. No LEFT JOIN, ON restringe quais linhas da direita podem casar mantendo todas as linhas da esquerda (preenchidas com NULL). O WHERE roda após o join e elimina qualquer linha cuja coluna direita seja NULL, convertendo silenciosamente o LEFT JOIN em INNER JOIN.'
    },
    {
      prompt:
        'Um desenvolvedor reclama que TRUNCATE está falhando no PostgreSQL ou causando bloqueios em produção. Como TRUNCATE difere operacionalmente de DELETE, e como funciona o rollback no PostgreSQL versus MySQL/Oracle?',
      strongAnswerHint:
        'TRUNCATE é DDL, limpa páginas inteiras com WAL mínimo, ignora triggers ON DELETE FOR EACH ROW, falha se houver FK referenciando sem CASCADE (ou truncando ambas as tabelas) e adquire lock ACCESS EXCLUSIVE que bloqueia até SELECTs. No PostgreSQL, TRUNCATE é seguro com MVCC e PODE sofrer rollback dentro de uma transação; no Oracle e MySQL, DDL faz COMMIT implícito e não pode ser desfeito.'
    },
    {
      prompt:
        'Como ROLLUP(a, b, c) e CUBE(a, b, c) diferem na quantidade de conjuntos de agrupamento gerados, e como distinguir um NULL real dos dados de um NULL de subtotal gerado pelo ROLLUP?',
      strongAnswerHint:
        'ROLLUP(a, b, c) gera n+1 = 4 conjuntos hierárquicos: (a,b,c), (a,b), (a) e (). CUBE(a, b, c) gera 2^n = 8 conjuntos cobrindo todo subconjunto possível. Para diferenciar um NULL genuíno de um NULL sintético de subtotal, use GROUPING(col) — retorna 1 quando a coluna foi agregada em subtotal e 0 quando é um valor real do grupo.'
    }
  ],
  furtherReadingNotes: [
    'Sintaxe completa e ordem exata de processamento de SELECT, WHERE, GROUP BY, HAVING, GROUPING SETS, ROLLUP, CUBE, ORDER BY e LIMIT.',
    'Semântica oficial de INNER, LEFT, RIGHT, FULL OUTER, CROSS, NATURAL, USING e a diferença entre ON e WHERE.',
    'Regras oficiais da lógica de 3 valores, IS NULL, IS DISTINCT FROM e operadores de comparação seguros para NULL.',
    'Tipos de privilégio, cadeias de delegação com WITH GRANT OPTION e o comportamento de REVOKE RESTRICT vs CASCADE.'
  ]
};
