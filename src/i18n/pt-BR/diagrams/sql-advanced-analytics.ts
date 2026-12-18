import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Subconsultas',
      title: 'Subconsultas aninham queries — cuidado com laços correlacionados',
      summary: [
        'Uma subconsulta pode retornar um escalar (1x1 em SELECT/WHERE), uma linha/coluna ou uma tabela derivada (no FROM, exigindo alias).',
        'Uma subconsulta não correlacionada roda uma única vez de forma independente. Já a correlacionada referencia uma coluna externa e executa conceitualmente uma vez por linha externa (salvo se o otimizador a reescrever como join).'
      ],
      callout: {
        label: 'Regra de alias na tabela derivada',
        text: 'Toda subconsulta no FROM (tabela derivada / inline view) DEVE ter um alias no PostgreSQL e no MySQL: FROM (SELECT ...) AS sub.'
      },
      metrics: {
        scalar: { label: 'ESCALAR', value: '1 linha x 1 col' },
        'non-corr': { label: 'NÃO CORREL.', value: 'Roda 1 vez' },
        corr: { label: 'CORRELACIONADA', value: 'Por linha ext.' },
        derived: { label: 'FROM SUBQUERY', value: 'Exige alias' }
      },
      nodes: {
        outer: { label: 'Query Externa\n(N linhas)', badge: 'lê alias e' },
        'non-corr': { label: 'Subconsulta\nNão Correl.', badge: '1 execução' },
        corr: { label: 'Subconsulta\nCorrelacionada', badge: 'usa e.dept', bottomPill: 'conceitualmente N execs' },
        'sub-card': {
          label: 'Formatos de Subconsulta',
          cardLines: [
            'Escalar: 1x1 (>1 linha -> erro!)',
            'Linha: (a, b) = (SELECT x, y)',
            'Derivada: FROM (SELECT ...) s',
            'LATERAL: FROM vê tabela à esquerda'
          ]
        }
      },
      edges: {
        'o-nc': '1 vez',
        'o-c': 'por linha (e.dept)'
      }
    },
    2: {
      shortLabel: 'Armadilha NOT IN',
      title: 'Um único NULL dentro de NOT IN faz toda a query retornar 0 linhas',
      summary: [
        'x NOT IN (2, NULL) expande para x <> 2 AND x <> NULL. Como x <> NULL é UNKNOWN, o AND inteiro vira UNKNOWN (ou FALSE quando x = 2), então o WHERE rejeita todas as linhas!',
        'Use NOT EXISTS ou LEFT JOIN ... WHERE right.id IS NULL. EXISTS apenas verifica se existe ao menos uma linha correspondente, retornando estritamente TRUE ou FALSE — nunca UNKNOWN.'
      ],
      callout: {
        label: 'Clássico que derruba em concursos',
        text: 'Se banned contiver UM ÚNICO NULL, SELECT id FROM users WHERE id NOT IN (SELECT uid FROM banned) retorna 0 linhas — mesmo para usuários claramente não banidos!'
      },
      changes: [
        'NOT IN + NULL -> x <> NULL é UNKNOWN -> retorna 0 linhas',
        'NOT EXISTS / LEFT JOIN IS NULL -> estritamente seguro com NULL'
      ],
      metrics: {
        'not-in': { label: 'NOT IN (2,NULL)', value: '0 linhas' },
        'not-exists': { label: 'NOT EXISTS', value: '2 linhas' },
        'anti-join': { label: 'LEFT JOIN NULL', value: '2 linhas' },
        'exists-ret': { label: 'EXISTS RETORNA', value: 'TRUE / FALSE' }
      },
      nodes: {
        'not-in': { badge: 'armadilha 3VL!' },
        'not-exists': { badge: 'seguro p/ NULL' },
        'bad-out': { label: 'Saída\n0 linhas', badge: 'tudo descartado' },
        'good-out': { label: 'Saída\n[1, 3]', badge: '2 linhas' }
      },
      edges: {
        'ne-g': '2 linhas'
      }
    },
    3: {
      shortLabel: 'ANY e ALL',
      title: 'ANY/SOME significa ao menos um; ALL significa todos os valores',
      summary: [
        'ANY e SOME são sinônimos exatos em SQL. Em subconsultas sem NULL, x > ANY (S) equivale a x > MIN(S), enquanto x > ALL (S) equivale a x > MAX(S).',
        'Da mesma forma, x = ANY (S) é idêntico a x IN (S), e x <> ALL (S) é idêntico a x NOT IN (S) — portanto <> ALL herda a mesma armadilha de 0 linhas com NULL! Em subconsulta vazia, ALL é TRUE (vacuamente) e ANY é FALSE.'
      ],
      callout: {
        label: 'Caso de borda: subconsulta vazia',
        text: 'Se S for vazio: x > ALL (vazio) avalia para TRUE (não há contraexemplo), enquanto x > ANY (vazio) avalia para FALSE!'
      },
      changes: [
        '= ANY <=> IN  |  <> ALL <=> NOT IN (mesma armadilha de NULL)',
        '> ANY <=> > MIN  |  > ALL <=> > MAX (quando não há NULLs)'
      ],
      metrics: {
        'eq-any': { label: '= ANY (S)', value: 'Igual a IN' },
        'neq-all': { label: '<> ALL (S)', value: 'Igual NOT IN' },
        'all-empty': { label: 'ALL (VAZIO)', value: 'TRUE' },
        'any-empty': { label: 'ANY (VAZIO)', value: 'FALSE' }
      },
      nodes: {
        'any-node': { label: 'ANY / SOME\n(cadeia OR)', badge: 'ao menos 1' },
        'all-node': { label: 'ALL\n(cadeia AND)', badge: 'todos itens' },
        'any-card': {
          label: 'Equivalências de ANY / SOME',
          cardLines: [
            'x = ANY(S)  <=>  x IN (S)',
            'x > ANY(S)  <=>  x > MIN(S)',
            'x < ANY(S)  <=>  x < MAX(S)',
            'Conjunto vazio -> FALSE'
          ]
        },
        'all-card': {
          label: 'Equivalências de ALL',
          cardLines: [
            'x <> ALL(S) <=>  x NOT IN (S)',
            'x > ALL(S)  <=>  x > MAX(S)',
            'x < ALL(S)  <=>  x < MIN(S)',
            'Conjunto vazio -> TRUE (vácuo)'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Conjuntos',
      title: 'UNION remove duplicatas com sort/hash; UNION ALL apenas concatena',
      summary: [
        'Operadores de conjunto combinam linhas verticalmente: UNION (união distinta), UNION ALL (mantém duplicatas, mais rápido), INTERSECT (linhas em ambos) e EXCEPT (chamado MINUS no Oracle — linhas em A fora de B).',
        'Ambos os SELECTs devem retornar o mesmo número de colunas com tipos compatíveis. Os nomes das colunas vêm do PRIMEIRO SELECT, e um único ORDER BY final ordena o resultado combinado.'
      ],
      callout: {
        label: 'Igualdade de NULL em conjuntos',
        text: 'Diferente do WHERE (=), UNION, INTERSECT e EXCEPT tratam dois NULLs como IGUAIS (não distintos) — logo linhas NULL duplicadas são eliminadas pelo UNION!'
      },
      changes: [
        'UNION ALL preserva duplicatas sem custo de sort/hash',
        'UNION, INTERSECT e EXCEPT deduplicam e tratam NULL = NULL'
      ],
      metrics: {
        'union-all': { label: 'UNION ALL', value: 'Mantém dups' },
        union: { label: 'UNION', value: 'Dedup + sort' },
        intersect: { label: 'INTERSECT', value: 'A e B' },
        except: { label: 'EXCEPT / MINUS', value: 'A menos B' }
      },
      nodes: {
        q1: { badge: 'define nomes' },
        q2: { badge: 'mesmo nº cols' },
        'set-op': { label: 'Operador de\nConjunto', badge: 'combina vertical' },
        'set-card': {
          label: 'A={A, B}  vs  B={B, C}',
          cardLines: [
            'UNION ALL -> {A, B, B, C} (4)',
            'UNION     -> {A, B, C}    (3)',
            'INTERSECT -> {B}          (1)',
            'EXCEPT    -> {A}          (1)'
          ]
        }
      },
      edges: {
        'q1-s': 'compatível',
        'q2-s': 'tipos'
      }
    },
    5: {
      shortLabel: 'CTEs (WITH)',
      title: 'CTEs substituem subconsultas aninhadas por estágios legíveis e reutilizáveis',
      summary: [
        'Uma Common Table Expression (WITH cte AS (...)) define um conjunto temporário nomeado válido apenas para uma instrução — incluindo SELECT, INSERT, UPDATE e DELETE.',
        'Desde o PostgreSQL 12, CTEs não recursivas referenciadas uma vez são expandidas inline (NOT MATERIALIZED) por padrão para empurrar filtros WHERE para dentro. Use AS MATERIALIZED para forçar avaliação única.'
      ],
      callout: {
        label: 'MATERIALIZED vs NOT MATERIALIZED',
        text: 'Padrão no PG 12+: inline se referenciada 1 vez (predicate pushdown); materializada se referenciada 2+ vezes. Force explicitamente com WITH c AS MATERIALIZED (...).'
      },
      changes: [
        'Cláusula WITH limita estágios nomeados a uma única instrução',
        'PG 12+: NOT MATERIALIZED faz inline; MATERIALIZED calcula 1 vez'
      ],
      metrics: {
        scope: { label: 'ESCOPO CTE', value: '1 instrução' },
        inline: { label: 'REF 1X (PG12+)', value: 'Inline' },
        mat: { label: 'MATERIALIZED', value: 'Avalia 1 vez' },
        pushdown: { label: 'PUSHDOWN WHERE', value: 'Quando inline' }
      },
      nodes: {
        cte1: { badge: 'estágio WITH' },
        cte2: { badge: 'lê CTE 1' },
        'main-q': { badge: 'saída limpa' },
        'cte-card': {
          label: 'Dicas de Planejador (PG 12+)',
          cardLines: [
            'NOT MATERIALIZED: empurra WHERE',
            'MATERIALIZED: guarda temp 1 vez',
            'Ótimo p/ chamadas caras/voláteis',
            'Descartada ao fim da query'
          ]
        }
      },
      edges: {
        'c1-c2': 'conjunto',
        'c2-m': 'reutilizável'
      }
    },
    6: {
      shortLabel: 'CTE Recursiva',
      title: 'WITH RECURSIVE percorre árvores e grafos até não haver novas linhas',
      summary: [
        'Uma CTE recursiva tem duas partes ligadas por UNION ALL (ou UNION para deduplicar): um membro âncora (base) que semeia a tabela de trabalho e um membro recursivo que referencia a própria CTE.',
        'Em grafos cíclicos, UNION ALL entra em loop infinito salvo se você guardar um array de caminho visitado, limitar profundidade (WHERE depth < 20) ou usar CYCLE id SET is_cycle USING path (PG 14+).'
      ],
      callout: {
        label: 'Proteja sempre contra ciclos',
        text: 'Use UNION ALL quando os dados forem árvore/DAG (muito mais rápido) e adicione limite de profundidade ou cláusula CYCLE sempre que dados ruins puderem criar A -> B -> A.'
      },
      changes: [
        'Membro âncora semeia raízes (ex.: manager_id IS NULL)',
        'Membro recursivo itera até a tabela de trabalho ficar vazia'
      ],
      metrics: {
        parts: { label: 'ESTRUTURA', value: 'Âncora + Rec' },
        joiner: { label: 'COMBINA COM', value: 'UNION ALL' },
        stop: { label: 'PARADA', value: '0 novas linhas' },
        cycle: { label: 'GUARDA CICLO', value: 'CYCLE / path' }
      },
      nodes: {
        anchor: { label: 'Membro\nÂncora', badge: 'CEO (depth=0)' },
        work: { label: 'Tabela de\nTrabalho', badge: 'fronteira' },
        rec: { label: 'Membro\nRecursivo', badge: 'une employees' },
        'rec-card': {
          label: 'Padrão de Organograma',
          cardLines: [
            '1. Base: manager_id IS NULL',
            '2. UNION ALL (mantém caminhos)',
            '3. JOIN emp ON e.mgr = org.id',
            '4. Para quando fronteira esvazia'
          ]
        }
      },
      edges: {
        'an-w': 'semeia',
        'w-r': 'próximo nível',
        'r-w': 'novos filhos'
      }
    },
    7: {
      shortLabel: 'Window funcs',
      title: 'Funções de janela calculam agregações sem colapsar as linhas',
      summary: [
        'GROUP BY colapsa 6 linhas de funcionários em 2 linhas de resumo por departamento. Uma window function (OVER (PARTITION BY dept ORDER BY salary DESC)) mantém as 6 linhas anexando a média ou ranking do departamento a cada uma.',
        'Funções de janela rodam APÓS WHERE, GROUP BY e HAVING — logo antes de DISTINCT, ORDER BY e LIMIT. Por isso você não pode filtrar uma window function direto no WHERE (envolva em CTE ou use QUALIFY onde existir).'
      ],
      callout: {
        label: 'Window function no WHERE falha',
        text: 'WHERE ROW_NUMBER() OVER (...) = 1 gera erro! Envolva em CTE: WITH r AS (SELECT ..., ROW_NUMBER() OVER (...) AS rn ...) SELECT * FROM r WHERE rn = 1.'
      },
      changes: [
        'GROUP BY: colapsa N linhas em K linhas de grupo',
        'OVER (PARTITION BY ...): mantém todas as N linhas + métricas'
      ],
      metrics: {
        'groupby-out': { label: 'SAÍDA GROUP BY', value: '2 linhas' },
        'win-out': { label: 'SAÍDA WINDOW', value: '6 mantidas' },
        'in-where': { label: 'NO WHERE?', value: 'Não (use CTE)' },
        clause: { label: 'CLÁUSULA-CHAVE', value: 'OVER (...)' }
      },
      nodes: {
        emp: { label: 'employees\n(6 linhas)', badge: '2 deptos' },
        gb: { badge: 'colapsa -> 2', bottomPill: 'detalhe perdido' },
        win: { badge: 'mantém as 6', bottomPill: 'detalhe + média' }
      }
    },
    8: {
      shortLabel: 'Ranking empates',
      title: 'ROW_NUMBER, RANK e DENSE_RANK só divergem quando há empate',
      summary: [
        'Para notas distintas, todas emitem 1, 2, 3, 4. Para [100, 100, 80, 60], ROW_NUMBER gera 1, 2, 3, 4 (desempate arbitrário sem critério extra), RANK gera 1, 1, 3, 4 (pula o 2) e DENSE_RANK gera 1, 1, 2, 3 (sem lacunas).',
        'NTILE(n) divide a partição ordenada em n baldes aproximadamente iguais (ideal para quartis e percentis).'
      ],
      callout: {
        label: 'Receita de Top-N por grupo',
        text: 'Use ROW_NUMBER() para exatamente 1 vencedor por grupo (com desempate determinístico como id), ou DENSE_RANK() para incluir todos os empatados sem pular posições.'
      },
      changes: [
        'ROW_NUMBER: 1, 2, 3, 4 (único, precisa de desempate)',
        'RANK: 1, 1, 3, 4 (lacuna)  |  DENSE_RANK: 1, 1, 2, 3 (sem lacuna)'
      ],
      metrics: {
        rn: { label: 'ROW_NUMBER', value: '1, 2, 3, 4' },
        rk: { label: 'RANK', value: '1, 1, 3, 4' },
        dr: { label: 'DENSE_RANK', value: '1, 1, 2, 3' },
        ntile: { label: 'NTILE(4)', value: '4 baldes' }
      },
      nodes: {
        'rn-n': { bottomPill: 'quebra empates' },
        'rk-n': { bottomPill: 'pula #2 (lacuna)' },
        'dr-n': { bottomPill: 'sem lacunas' },
        'rk-card': {
          label: 'Entrada: [100, 100, 80, 60] DESC',
          cardLines: [
            '100 -> RN=1  RANK=1  DENSE=1',
            '100 -> RN=2  RANK=1  DENSE=1',
            ' 80 -> RN=3  RANK=3  DENSE=2',
            ' 60 -> RN=4  RANK=4  DENSE=3'
          ]
        }
      }
    },
    9: {
      shortLabel: 'Frames e LAG',
      title: 'LAST_VALUE falha silenciosamente se você não estender o frame padrão',
      summary: [
        'LAG(col, 1) lê a linha anterior e LEAD(col, 1) lê a próxima — perfeito para variações dia a dia sem self-join. FIRST_VALUE e LAST_VALUE leem as extremidades do frame.',
        'Quando há ORDER BY, o frame padrão é RANGE BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW — NÃO o fim da partição! Por isso LAST_VALUE retorna a linha atual salvo se você especificar ... AND UNBOUNDED FOLLOWING.'
      ],
      callout: {
        label: 'ROWS vs RANGE com empates',
        text: 'ROWS conta linhas físicas (acumulado determinístico). RANGE agrupa valores iguais do ORDER BY — logo SUM(x) OVER (ORDER BY day) soma datas empatadas de uma vez!'
      },
      changes: [
        'LAG / LEAD substituem self-joins para ler linha anterior/próxima',
        'Frame padrão para em CURRENT ROW -> quebra LAST_VALUE'
      ],
      metrics: {
        prev: { label: 'LINHA ANT.', value: 'LAG(x, 1)' },
        next: { label: 'PRÓX. LINHA', value: 'LEAD(x, 1)' },
        'def-frame': { label: 'FRAME PADRÃO', value: 'RANGE..CURRENT' },
        'fix-last': { label: 'FIX LAST_VALUE', value: 'UNBOUNDED FOL.' }
      },
      nodes: {
        lag: { badge: 'sem self-join' },
        frame: { label: 'Frame de Janela\nROWS vs RANGE', badge: 'para na atual' },
        moving: { label: 'Total Acumulado\ne Média Móvel', badge: 'passagem O(N)' },
        'fr-card': {
          label: 'Cláusulas de Frame Comuns',
          cardLines: [
            'Acum.: ROWS UNBOUNDED PRECEDING',
            'Média 7d: ROWS BETWEEN 6 PRECEDING',
            '          AND CURRENT ROW',
            'Total: ... AND UNBOUNDED FOLLOWING'
          ]
        }
      }
    },
    10: {
      shortLabel: 'MERGE e Objetos',
      title: 'MERGE, views, triggers e rotinas empacotam lógica dentro do banco',
      summary: [
        'MERGE (padrão SQL, PG 15+) executa INSERT/UPDATE/DELETE condicional (UPSERT) em uma instrução com WHEN MATCHED / WHEN NOT MATCHED. Uma VIEW comum guarda só a query (sempre fresca); uma MATERIALIZED VIEW guarda linhas físicas e exige REFRESH (use CONCURRENTLY + índice único para não bloquear leituras).',
        'Triggers rodam BEFORE ou AFTER DML (FOR EACH ROW vs FOR EACH STATEMENT). Functions retornam valor e rodam em SELECT (não fazem COMMIT/ROLLBACK); Procedures são chamadas com CALL e PODEM controlar transações.'
      ],
      callout: {
        label: 'FUNCTION vs PROCEDURE no PostgreSQL',
        text: 'Functions retornam valor, rodam em SELECT e não podem executar COMMIT/ROLLBACK. Procedures usam CALL proc(), não têm retorno direto (usam OUT) e aceitam COMMIT/ROLLBACK.'
      },
      changes: [
        'MERGE: INSERT / UPDATE / DELETE condicional em um comando',
        'VIEW (virtual) vs MATERIALIZED VIEW (cache, exige REFRESH)',
        'TRIGGER (BEFORE/AFTER) | FUNCTION (SELECT) vs PROCEDURE (CALL)'
      ],
      metrics: {
        merge: { label: 'MERGE (UPSERT)', value: 'PG 15+ / ANSI' },
        'mat-view': { label: 'MAT. VIEW', value: 'Exige REFRESH' },
        func: { label: 'FUNCTION', value: 'Retorna valor' },
        proc: { label: 'PROCEDURE', value: 'CALL · ctrl TX' }
      },
      nodes: {
        'view-n': { badge: 'virtual vs disco' },
        'trig-card': {
          label: 'Triggers e Rotinas',
          cardLines: [
            'BEFORE trigger: altera NEW',
            'AFTER trigger: auditoria / efeito',
            'FUNCTION: em SELECT, sem COMMIT',
            'PROCEDURE: CALL, aceita COMMIT'
          ]
        },
        'view-card': {
          label: 'MERGE e Materialized Views',
          cardLines: [
            'WHEN MATCHED -> UPDATE / DELETE',
            'WHEN NOT MATCHED -> INSERT',
            'REFRESH MATERIALIZED VIEW',
            '  CONCURRENTLY (exige idx UNIQUE)'
          ]
        }
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Experimente: armadilhas NOT IN, empates de ranking e conjuntos',
      summary: [
        'Escolha um dos três modos — Anti-Join, Ranking ou Conjuntos — e alterne NULLs, notas empatadas ou duplicatas para ver as saídas exatas.',
        'Comece em Anti-Join com NOT IN e NULL ligado para ver tudo cair para 0 linhas, depois mude para NOT EXISTS ou LEFT JOIN IS NULL para recuperar as 2 linhas válidas.'
      ],
      callout: {
        label: 'Teste estes experimentos',
        text: '1) Anti-Join: Trap (NOT IN) + NULL -> 0 linhas! Troque p/ Safe (NOT EXISTS) -> 2 linhas · 2) Ranking + Empates: RANK (1,1,3,4) vs DENSE_RANK (1,1,2,3) · 3) Conjuntos + Dups: UNION ALL (5) vs UNION (3).'
      },
      metrics: {
        operator: { label: 'OPERADOR', value: 'NOT IN' },
        'rows-out': { label: 'LINHAS SAÍDA', value: '0 linhas' },
        behavior: { label: 'COMPORTAMENTO', value: 'tudo UNKNOWN' },
        status: { label: 'STATUS', value: 'armadilha 3VL!' }
      },
      nodes: {
        'left-src': { label: 'users\n(3 linhas)' },
        'right-src': { label: 'banned\nsubconsulta' },
        'op-node': { badge: 'armadilha 3VL!' },
        'out-node': { label: 'Saída\nda Query', badge: '0 linhas', bottomPill: 'vazio!' },
        'trace-card': {
          label: 'Rastro da Avaliação Anti-Join',
          cardLines: [
            '1 NOT IN (2, NULL):',
            '1<>2 AND 1<>NULL -> UNKNOWN',
            '3 NOT IN (2, NULL) -> UNKNOWN',
            'Saída: [] (0 linhas!)'
          ]
        }
      },
      edges: {
        'l-op': '3 usuários',
        'r-op': 'contém NULL',
        'op-out': '0 linhas'
      }
    }
  },
  sandbox: {
    hint: 'Anti-join: trap=NOT IN, safe=NOT EXISTS, alt=LEFT JOIN IS NULL · Ranking: trap=RANK, safe=DENSE_RANK, alt=ROW_NUMBER · Conjuntos: safe=UNION ALL, trap=UNION, alt=INTERSECT.',
    controls: {
      mode: {
        label: 'Modo',
        options: {
          'anti-join': 'Anti-Join (NOT IN vs EXISTS)',
          ranking: 'Ranking (RANK vs DENSE vs ROW)',
          'set-ops': 'Conjuntos (UNION / INTERSECT)'
        }
      },
      variant: {
        label: 'Operador / Variante',
        options: {
          trap: 'Armadilha (NOT IN / RANK / UNION)',
          safe: 'Seguro (NOT EXISTS / DENSE / UNION ALL)',
          alt: 'Alt (LEFT JOIN / ROW_NUM / INTERSECT)'
        }
      },
      includeNull: {
        label: 'Incluir NULL / Empates / Dups'
      }
    },
    metricLabels: {
      operator: 'OPERADOR',
      'rows-out': 'LINHAS SAÍDA',
      behavior: 'COMPORTAMENTO',
      status: 'STATUS'
    },
    textMap: {
      'Implicit DISTINCT costs sort/hash': 'DISTINCT implícito exige sort/hash',
      'All 3 functions match (no ties)': 'As 3 funções coincidem (sem empate)',
      'Deduplicates overlapping rows': 'Remove linhas repetidas comuns',
      'LEFT JOIN pads u1,u3 -> NULL': 'LEFT JOIN preenche u1,u3 -> NULL',
      'No sort/hash dedup overhead': 'Sem custo de sort/hash de dedup',
      'WHERE b.uid IS NULL keeps 2': 'WHERE b.uid IS NULL mantém 2',
      'No gap: #2 follows tied #1': 'Sem lacuna: #2 segue #1 empatado',
      'NULL=1 is UNK (no match row)': 'NULL=1 é UNK (sem linha casada)',
      'b.uid=NULL never matches u.id': 'b.uid=NULL nunca casa com u.id',
      'Anti-Join Evaluation Trace': 'Rastro da Avaliação Anti-Join',
      'Add 1 NULL -> breaks to 0!': 'Adicione 1 NULL -> cai para 0!',
      'Arbitrary order on tie!': 'Ordem arbitrária no empate!',
      'Rank #2 skipped after tie!': 'Posição #2 pulada após empate!',
      'Score -> Assigned Rank': 'Nota -> Posição Atribuída',
      'Out: {A, B, C} (distinct)': 'Saída: {A, B, C} (distintos)',
      'Out: {B} (in both sets)': 'Saída: {B} (em ambos)',
      'no ties (identical)': 'sem empates (iguais)',
      'Set Operator Output': 'Saída do Operador de Conjunto',
      'fragile (no NULL)': 'frágil (sem NULL)',
      'keeps dups · O(N)': 'mantém dups · O(N)',
      'skips rank (gap)': 'pula pos. (lacuna)',
      'banned\nsubquery': 'banned\nsubconsulta',
      'Combined\nResult': 'Resultado\nCombinado',
      'fast (no sort)': 'rápido (sem sort)',
      'common + dedup': 'comuns + dedup',
      '2 dups dropped': '2 dups removidas',
      '1 dup dropped': '1 dup removida',
      'NULL-safe semi': 'semi seguro NULL',
      'NULL-safe anti': 'anti seguro NULL',
      'contains NULL': 'contém NULL',
      'dedups + sort': 'dedup + sort',
      'Query\nOutput': 'Saída\nda Query',
      'Ranked\nOutput': 'Saída\nRanqueada',
      'no NULLs yet': 'sem NULL ainda',
      'all UNKNOWN': 'tudo UNKNOWN',
      '4 rows kept': '4 mantidas',
      'breaks ties': 'quebra empates',
      'clean list': 'lista limpa',
      '3VL trap!': 'armadilha 3VL!',
      '3 users': '3 usuários',
      'has ties': 'com empates',
      'distinct': 'distintas',
      'no gaps': 'sem lacunas',
      'Output:': 'Saída:',
      '2 only': 'só 2',
      'only B': 'apenas B',
      'empty!': 'vazio!',
      'score ': 'nota ',
      'Out: ': 'Saída: ',
      ' rows': ' linhas',
      ' row': ' linha',
      'safe': 'seguro'
    }
  }
};
