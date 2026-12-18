import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'NOT EXISTS / Anti-Join (LEFT JOIN ... IS NULL)',
      strengths:
        'Completamente imune a valores NULL dentro da subconsulta porque EXISTS retorna estritamente TRUE ou FALSE; otimizadores modernos traduzem ambos em Hash ou Merge Anti-Joins eficientes com curto-circuito.',
      weaknesses:
        'Um pouco mais verboso que NOT IN; LEFT JOIN ... IS NULL exige filtrar uma coluna NOT NULL (ou a chave de junção) da tabela direita para não confundir linhas sem par com NULLs genuínos.',
      bestFor:
        'Toda query de exclusão em produção (ex.: usuários não banidos, pedidos sem envio), especialmente quando a coluna da subconsulta aceita NULL.'
    },
    {
      approach: 'UNION ALL vs UNION',
      strengths:
        'UNION ALL transmite e concatena linhas em O(N) sem custo de ordenação ou hash; UNION garante linhas distintas na saída e elimina NULLs duplicados automaticamente.',
      weaknesses:
        'UNION impõe um Sort/HashAggregate potencialmente caro sobre todo o conjunto combinado; UNION ALL retém duplicatas silenciosamente se as entradas se sobrepuserem.',
      bestFor:
        'Prefira UNION ALL por padrão quando as fontes forem sabidamente disjuntas ou duplicatas importarem; use UNION apenas quando a deduplicação for estritamente necessária.'
    },
    {
      approach: 'CTE (WITH) — NOT MATERIALIZED vs MATERIALIZED',
      strengths:
        'Transforma subconsultas profundamente aninhadas em estágios legíveis; expandir inline (NOT MATERIALIZED, padrão no PG 12+ para CTEs referenciadas 1 vez) permite pushdown de predicados e uso de índices, enquanto MATERIALIZED avalia cálculos caros ou voláteis exatamente uma vez.',
      weaknesses:
        'Forçar MATERIALIZED impede empurrar filtros WHERE externos para dentro da CTE (barreira de otimização) e pode despejar buffers temporários em disco em conjuntos intermediários enormes.',
      bestFor:
        'Consultas analíticas em múltiplos passos, filtragem Top-N por grupo após funções de janela e isolamento de sub-resultados voláteis ou muito reutilizados.'
    },
    {
      approach: 'VIEW vs MATERIALIZED VIEW',
      strengths:
        'Uma VIEW comum não ocupa espaço extra em disco e reflete sempre os dados ao vivo; uma MATERIALIZED VIEW armazena os resultados pré-calculados em disco e pode receber índices para leituras analíticas em milissegundos.',
      weaknesses:
        'Views comuns reexecutam seus joins e agregações a cada consulta; views materializadas ficam defasadas até rodar REFRESH MATERIALIZED VIEW (e CONCURRENTLY exige um índice UNIQUE).',
      bestFor:
        'Views comuns para segurança e abstração sobre queries rápidas; views materializadas para dashboards caros, consolidações de relatórios e agregações pesadas de leitura.'
    }
  ],
  failureModes: [
    {
      name: 'A Armadilha Fatal de NOT IN + NULL',
      symptom:
        'Uma query como WHERE user_id NOT IN (SELECT user_id FROM banned) passa subitamente a retornar 0 linhas depois que uma única linha com user_id NULL entra na tabela banned.',
      mitigation:
        'Substitua NOT IN por NOT EXISTS (preferencial) ou LEFT JOIN ... WHERE b.user_id IS NULL, ou no mínimo imponha restrição NOT NULL e adicione WHERE user_id IS NOT NULL dentro da subconsulta.'
    },
    {
      name: 'Frame Padrão Quebrando LAST_VALUE() e Totais Acumulados',
      symptom:
        'LAST_VALUE(price) OVER (PARTITION BY dept ORDER BY dt) retorna o preço da linha atual em vez do último preço do departamento; SUM(amount) OVER (ORDER BY dt) soma datas empatadas juntas.',
      mitigation:
        'Escreva explicitamente ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING para LAST_VALUE/NTH_VALUE, e use ROWS (não o padrão RANGE) para totais acumulados determinísticos linha a linha.'
    },
    {
      name: 'Filtrar Funções de Janela Diretamente no WHERE',
      symptom:
        'SELECT * FROM sales WHERE ROW_NUMBER() OVER (PARTITION BY region ORDER BY rev DESC) <= 3 falha com erro (funções de janela não são permitidas no WHERE).',
      mitigation:
        'Calcule a função de janela dentro de uma CTE ou tabela derivada e filtre o alias gerado no WHERE externo (ou use QUALIFY em bancos que o suportam).'
    },
    {
      name: 'Loop Infinito em WITH RECURSIVE com Dados Cíclicos',
      symptom:
        'Uma CTE recursiva de organograma ou grafo de dependências roda indefinidamente usando UNION ALL, saturando CPU e disco temporário até estourar statement_timeout porque A aponta para B e B aponta de volta para A.',
      mitigation:
        'Rastreie IDs visitados em um array de caminho (WHERE NOT (e.id = ANY(path))), limite a profundidade máxima (WHERE depth < 50) ou use a cláusula padrão SQL CYCLE id SET is_cycle USING path (PostgreSQL 14+).'
    }
  ],
  codeExample: {
    title: 'Cola Completa PostgreSQL — Subconsultas, CTEs, Window Functions, MERGE e Objetos',
    summary:
      'Referência SQL abrangente e anotada cobrindo subconsultas correlacionadas, armadilha de NOT IN com NULL, ANY/ALL, operadores de conjunto, CTEs recursivas com guarda de ciclo, funções de janela e frames, MERGE, views, triggers e rotinas.'
  },
  quiz: {
    'sqla-q1': {
      question:
        'A tabela users contém os IDs (1, 2, 3) e a tabela banned contém os user_ids (2, NULL). Quantas linhas retorna SELECT id FROM users WHERE id NOT IN (SELECT user_id FROM banned)?',
      options: [
        '2 linhas (1 e 3)',
        '1 linha (apenas 1)',
        '0 linhas',
        '3 linhas (1, 2 e 3)'
      ],
      explanation:
        'NOT IN (2, NULL) expande para id <> 2 AND id <> NULL. Para id = 1 e id = 3, TRUE AND UNKNOWN resulta em UNKNOWN; para id = 2, FALSE AND UNKNOWN resulta em FALSE. Como o WHERE mantém apenas linhas TRUE, 0 linhas são retornadas. Use NOT EXISTS ou LEFT JOIN ... IS NULL.'
    },
    'sqla-q2': {
      question:
        'Dada uma partição com pontuações (100, 100, 80, 60) ordenadas em DESC, quais são as saídas de RANK() e DENSE_RANK(), respectivamente?',
      options: [
        'RANK: 1, 2, 3, 4 | DENSE_RANK: 1, 1, 3, 4',
        'RANK: 1, 1, 3, 4 | DENSE_RANK: 1, 1, 2, 3',
        'RANK: 1, 1, 2, 3 | DENSE_RANK: 1, 1, 3, 4',
        'RANK: 1, 1, 2, 3 | DENSE_RANK: 1, 2, 3, 4'
      ],
      explanation:
        'Quando duas linhas empatam em 1º, RANK() deixa uma lacuna e atribui 3º à pontuação 80 (1, 1, 3, 4). DENSE_RANK() não deixa lacunas e atribui 2º à pontuação 80 (1, 1, 2, 3). ROW_NUMBER() gera números únicos 1, 2, 3, 4.'
    },
    'sqla-q3': {
      question:
        'Por que LAST_VALUE(price) OVER (PARTITION BY dept ORDER BY dt) retorna o preço da linha atual em vez do último preço do departamento?',
      options: [
        'Porque LAST_VALUE só funciona quando ORDER BY é omitido.',
        'Porque o frame padrão com ORDER BY termina em CURRENT ROW (RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW), e não em UNBOUNDED FOLLOWING.',
        'Porque LAST_VALUE exige GROUP BY dept na mesma query.',
        'Porque o PostgreSQL trata LAST_VALUE como sinônimo de FIRST_VALUE.'
      ],
      explanation:
        'No SQL padrão, sempre que uma especificação de janela inclui ORDER BY sem frame explícito, o frame padrão é RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW. Portanto a última linha do frame é a própria linha atual, salvo se você adicionar AND UNBOUNDED FOLLOWING.'
    },
    'sqla-q4': {
      question:
        'Qual afirmação sobre operadores de conjunto SQL (UNION, UNION ALL, INTERSECT, EXCEPT) é FALSA?',
      options: [
        'Todos os SELECTs participantes devem retornar o mesmo número de colunas com tipos compatíveis.',
        'UNION remove linhas duplicadas, enquanto UNION ALL as mantém e evita o custo de deduplicação.',
        'UNION e INTERSECT tratam dois valores NULL como distintos, mantendo todas as linhas NULL duplicadas.',
        'Os nomes das colunas de saída vêm do primeiro SELECT, e o Oracle chama EXCEPT de MINUS.'
      ],
      explanation:
        'Diferente do operador = no WHERE (onde NULL = NULL é UNKNOWN), operadores de conjunto (UNION, INTERSECT, EXCEPT) tratam NULLs como NÃO DISTINTOS (iguais) para deduplicação e casamento, logo linhas NULL duplicadas são colapsadas pelo UNION.'
    },
    'sqla-q5': {
      question:
        'No PostgreSQL, qual é um requisito obrigatório para executar REFRESH MATERIALIZED VIEW CONCURRENTLY sem bloquear consultas SELECT concorrentes?',
      options: [
        'A view materializada deve possuir ao menos um índice UNIQUE cobrindo todas as linhas (sem cláusula WHERE e não sobre expressões).',
        'A view materializada deve ser criada com WITH RECURSIVE.',
        'Todas as tabelas referenciadas pela view devem ser convertidas em tabelas TEMPORARY.',
        'O autovacuum deve estar desabilitado durante o refresh.'
      ],
      explanation:
        'REFRESH MATERIALIZED VIEW CONCURRENTLY calcula a diferença entre o snapshot antigo e o novo para não bloquear leitores. O PostgreSQL exige um índice UNIQUE não parcial sobre nomes de colunas simples na view materializada para parear linhas unicamente durante esse diff.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você encontraria os 3 funcionários mais bem pagos por departamento lidando corretamente com empates salariais, e por que não pode colocar a função de ranking direto no WHERE?',
      strongAnswerHint:
        'Calcule DENSE_RANK() OVER (PARTITION BY dept_id ORDER BY salary DESC) (ou RANK()/ROW_NUMBER() conforme a regra de negócio para empates) dentro de uma CTE ou tabela derivada, e então filtre WHERE rnk <= 3 na query externa. Funções de janela executam logicamente após WHERE, GROUP BY e HAVING, por isso o motor as rejeita dentro do WHERE.'
    },
    {
      prompt:
        'Quando um desenvolvedor usa uma CTE (WITH ...) no PostgreSQL, ela é sempre materializada em tabela temporária? Quando vale escrever explicitamente AS MATERIALIZED ou AS NOT MATERIALIZED?',
      strongAnswerHint:
        'Antes do PostgreSQL 12, CTEs eram sempre barreiras de otimização (materializadas). A partir do PG 12, CTEs não recursivas e sem efeitos colaterais referenciadas uma vez são expandidas inline (NOT MATERIALIZED) por padrão para empurrar filtros WHERE externos aos índices; CTEs referenciadas várias vezes são materializadas. Use AS MATERIALIZED para evitar reexecutar cálculos caros/voláteis e AS NOT MATERIALIZED para forçar inline quando múltiplas referências se beneficiam de filtros externos distintos.'
    },
    {
      prompt:
        'Compare FUNCTION e PROCEDURE no PostgreSQL (e no SQL padrão), e explique quando preferir MERGE em vez de SELECT seguido de INSERT/UPDATE na aplicação.',
      strongAnswerHint:
        'Functions retornam valor (ou conjunto), podem ser chamadas em expressões SELECT/WHERE e não podem executar COMMIT/ROLLBACK. Procedures são invocadas via CALL, retornam valores apenas por parâmetros OUT/INOUT e PODEM gerenciar transações (COMMIT/ROLLBACK). MERGE executa INSERT/UPDATE/DELETE condicional em uma única viagem de rede contra um conjunto fonte, simplificando ETL/upserts em lote (embora sob alta concorrência de inserções na mesma chave, INSERT ... ON CONFLICT DO UPDATE no PostgreSQL ofereça garantias mais fortes de conflito por chave única).'
    }
  ],
  furtherReadingNotes: [
    'Guia oficial sobre CTEs, comportamento MATERIALIZED vs NOT MATERIALIZED do planejador, WITH RECURSIVE e cláusulas SEARCH/CYCLE.',
    'Tutorial claro sobre PARTITION BY, ORDER BY, funções de ranking, LAG/LEAD e frames de janela ROWS vs RANGE.',
    'Regras exatas da lógica de 3 valores para EXISTS, IN, NOT IN, ANY/SOME e ALL — incluindo comportamento com NULL e conjunto vazio.',
    'Sintaxe e semântica para INSERT, UPDATE e DELETE condicionais em uma única instrução SQL.'
  ]
};
