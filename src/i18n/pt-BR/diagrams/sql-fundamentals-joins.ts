import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Sublinguagens',
      title: 'SQL divide comandos em cinco sublinguagens distintas',
      summary: [
        'Todo comando SQL pertence a um escopo: definição de esquema (DDL), manipulação de linhas (DML), consulta (DQL), permissões (DCL) ou transações (TCL).',
        'Classificar com precisão importa em provas e na operação — por exemplo, TRUNCATE é DDL (não DML), enquanto SELECT é classificado como DQL na maioria das bancas.'
      ],
      callout: {
        label: 'Clássico de prova',
        text: 'TRUNCATE é DDL (SQL:2008). A maioria dos autores agrupa SELECT em DQL, embora algumas referências ANSI o listem dentro de DML.'
      },
      metrics: {
        groups: { label: 'SUBLINGUAGENS', value: '5 grupos' },
        'ddl-scope': { label: 'ESCOPO DDL', value: 'Esquema' },
        'dml-scope': { label: 'ESCOPO DML', value: 'Linhas' },
        truncate: { label: 'TRUNCATE', value: 'DDL' }
      },
      nodes: {
        engine: { label: 'Motor\nSQL', badge: 'parser e catálogo' },
        ddl: { label: 'DDL\nDefinição', badge: 'objetos do esquema' },
        dml: { label: 'DML / DQL\nDados', badge: 'linhas e consultas' },
        dcl: { label: 'DCL\nControle', badge: 'privilégios' },
        tcl: { label: 'TCL\nTransações', badge: 'unidades ACID' }
      },
      edges: {
        'ddl-e': 'estrutura',
        'dml-e': 'tuplas',
        'dcl-e': 'acesso',
        'tcl-e': 'fronteiras'
      }
    },
    2: {
      shortLabel: 'Ordem lógica',
      title: 'SQL executa FROM primeiro — muito antes dos aliases do SELECT existirem',
      summary: [
        'Você escreve SELECT no topo da query, mas o motor avalia FROM e JOIN primeiro, depois WHERE, GROUP BY, HAVING e só então SELECT.',
        'Como SELECT roda no passo 5, referenciar um alias no WHERE gera erro de coluna inexistente; já ORDER BY enxerga aliases porque roda após SELECT.'
      ],
      callout: {
        label: 'Por que WHERE falha com alias',
        text: 'SELECT price * 1.1 AS gross FROM items WHERE gross > 100 falha! Repita a expressão no WHERE ou envolva em subconsulta/CTE.'
      },
      changes: [
        'Pipeline lógico: FROM/JOIN -> WHERE -> GROUP BY -> HAVING',
        'SELECT roda em 5º, seguido por DISTINCT, ORDER BY e LIMIT'
      ],
      metrics: {
        first: { label: '1º AVALIADO', value: 'FROM / JOIN' },
        'select-pos': { label: 'PASSO SELECT', value: '5º de 8' },
        'where-alias': { label: 'ALIAS NO WHERE', value: 'Erro' },
        'order-alias': { label: 'ALIAS NO ORDER BY', value: 'Permitido' }
      },
      nodes: {
        'from-join': { badge: 'conjunto base' },
        where: { badge: 'filtra linhas' },
        'group-having': { badge: 'agrupa e filtra' },
        'select-dist': { badge: 'aliases criados' },
        'order-by': { badge: 'vê aliases' },
        limit: { badge: 'recorte final' }
      }
    },
    3: {
      shortLabel: 'DEL/TRUNC/DROP',
      title: 'DELETE, TRUNCATE e DROP removem dados em três camadas diferentes',
      summary: [
        'DELETE é DML: remove linhas selecionadas com WHERE, dispara triggers de linha, registra cada linha no WAL e mantém sequências IDENTITY intactas.',
        'TRUNCATE é DDL: esvazia todas as páginas de uma vez com log mínimo, ignora triggers ON DELETE FOR EACH ROW e pode reiniciar IDENTITY. DROP destrói toda a definição da tabela, índices e restrições.'
      ],
      callout: {
        label: 'Rollback: PostgreSQL vs Oracle/MySQL',
        text: 'No PostgreSQL, TRUNCATE e DROP são transacionais e PODEM sofrer ROLLBACK em BEGIN...ROLLBACK. No Oracle e MySQL, DDL dispara COMMIT implícito.'
      },
      changes: [
        'DELETE: DML, aceita WHERE, triggers de linha e locks de linha',
        'TRUNCATE: DDL, limpa tabela toda, lock ACCESS EXCLUSIVE',
        'DROP: DDL, apaga linhas mais esquema, índices e permissões'
      ],
      metrics: {
        delete: { label: 'DELETE', value: 'DML · WHERE' },
        truncate: { label: 'TRUNCATE', value: 'DDL · tudo' },
        drop: { label: 'DROP', value: 'DDL · esquema' },
        'pg-rollback': { label: 'ROLLBACK PG', value: 'Os 3 na TX' }
      },
      nodes: {
        'del-node': { badge: 'linha a linha', bottomPill: 'WHERE · lock de linha' },
        'trunc-node': { badge: 'limpa páginas' },
        'drop-node': { badge: 'tabela removida' },
        'cmp-card': {
          label: 'DELETE vs TRUNCATE vs DROP',
          cardLines: [
            'DELETE: WHERE sim | trigger linha',
            'TRUNCATE: sem WHERE | trigger stmt',
            'TRUNCATE: mantém esquema da tabela',
            'DROP: apaga esquema e índices'
          ]
        }
      }
    },
    4: {
      shortLabel: 'NULL e 3VL',
      title: 'NULL significa desconhecido — transformando booleanos em lógica de 3 valores',
      summary: [
        'Em SQL, NULL não é zero nem string vazia; representa valor ausente ou desconhecido. Qualquer comparação como col = NULL ou col <> NULL retorna UNKNOWN, nunca TRUE.',
        'WHERE e HAVING mantêm APENAS linhas onde o predicado é TRUE, descartando FALSE e UNKNOWN. Use IS [NOT] NULL, IS DISTINCT FROM, COALESCE e NULLIF.'
      ],
      callout: {
        label: 'Surpresa clássica de 3VL',
        text: "WHERE status <> 'PAID' esconde silenciosamente linhas onde status IS NULL! Use IS DISTINCT FROM 'PAID' (ou status <> 'PAID' OR status IS NULL)."
      },
      changes: [
        'col = NULL e col <> NULL retornam UNKNOWN',
        'IS NULL, IS DISTINCT FROM, COALESCE e NULLIF'
      ],
      metrics: {
        'eq-null': { label: 'NULL = NULL', value: 'UNKNOWN' },
        'not-unk': { label: 'NOT UNKNOWN', value: 'UNKNOWN' },
        'where-rule': { label: 'WHERE MANTÉM', value: 'Só TRUE' },
        'safe-op': { label: 'TESTE SEGURO', value: 'IS NULL' }
      },
      nodes: {
        input: { label: 'Valor Linha\n(NULL)', badge: 'desconhecido', bottomPill: 'não é 0 · nem ""' },
        eval: { label: 'Avaliador\n3VL', badge: 'T / F / UNK' },
        filter: { label: 'Portão\nWHERE', badge: 'descarta UNK', bottomPill: 'mantém só TRUE' },
        'vl-card': {
          label: 'Kit Seguro para NULL e Tabela-Verdade',
          cardLines: [
            'TRUE OR UNKNOWN   -> TRUE',
            'FALSE AND UNKNOWN -> FALSE',
            'TRUE AND UNKNOWN  -> UNKNOWN',
            'COALESCE(a, b) | NULLIF(x, 0)'
          ]
        }
      }
    },
    5: {
      shortLabel: 'INNER e CROSS',
      title: 'INNER JOIN mantém só correspondências; CROSS JOIN multiplica todos os pares',
      summary: [
        'INNER JOIN emite uma linha apenas quando o predicado ON avalia para TRUE — linhas sem par e chaves NULL são descartadas de ambos os lados.',
        'CROSS JOIN gera o produto cartesiano completo (|A| x |B| linhas) sem cláusula ON; esquecer o filtro em joins com vírgula cria um por acidente e explode a memória.'
      ],
      callout: {
        label: 'Conferência exata de cardinalidade',
        text: 'Com 4 pedidos (o1,o2->c1, o3->c2, o4->NULL) e 3 clientes (c1,c2,c3): INNER gera 3 linhas, enquanto CROSS gera 4 x 3 = 12 linhas.'
      },
      changes: [
        'INNER JOIN: interseção via ON (3 linhas casadas)',
        'CROSS JOIN: produto cartesiano |A| x |B| (12 linhas)'
      ],
      metrics: {
        orders: { label: 'ORDERS |A|', value: '4 linhas' },
        customers: { label: 'CUSTOMERS |B|', value: '3 linhas' },
        'inner-out': { label: 'SAÍDA INNER', value: '3 linhas' },
        'cross-out': { label: 'SAÍDA CROSS', value: '12 linhas' }
      },
      nodes: {
        'tbl-a': { label: 'orders\n(4 linhas)' },
        'tbl-b': { label: 'customers\n(3 linhas)', badge: 'c3 sem pedidos' },
        inner: { badge: '3 linhas saída' },
        cross: { badge: '12 linhas (4x3)', bottomPill: 'sem cláusula ON' }
      },
      edges: {
        'a-in': 'casa ON',
        'b-cr': 'todos pares'
      }
    },
    6: {
      shortLabel: 'OUTER e ON/WHERE',
      title: 'Filtrar a tabela direita no WHERE quebra silenciosamente um LEFT JOIN',
      summary: [
        'LEFT JOIN preserva todas as linhas da esquerda e preenche colunas direitas sem par com NULL; RIGHT preserva a direita e FULL OUTER preserva ambos os lados.',
        'Se você colocar AND c.active = true no WHERE em vez do ON, o WHERE roda após o join e descarta todas as linhas preenchidas com NULL — virando um INNER JOIN.'
      ],
      callout: {
        label: 'A pegadinha nº 1 de JOIN em provas',
        text: 'LEFT JOIN customers c ON o.cid = c.id AND c.active = true retorna 4 linhas. Mover c.active = true para o WHERE descarta o3 e o4 e retorna só 2 linhas!'
      },
      changes: [
        'Filtro no ON: avaliado no casamento, preserva linhas da esquerda',
        'Filtro no WHERE: descarta linhas com NULL -> vira INNER JOIN'
      ],
      metrics: {
        'left-none': { label: 'LEFT (SEM FILTRO)', value: '4 linhas' },
        'left-on': { label: 'FILTRO NO ON', value: '4 linhas' },
        'left-where': { label: 'FILTRO NO WHERE', value: '2 linhas' },
        'full-none': { label: 'FULL OUTER', value: '5 linhas' }
      },
      nodes: {
        'left-join': { label: 'LEFT JOIN\n4 linhas' },
        'on-path': { label: 'Filtro no ON\nc.active = true', badge: 'mantém o3, o4' },
        'where-path': { label: 'Filtro no WHERE\nc.active = true', badge: 'NULL -> removido' },
        'ok-out': { label: 'LEFT real\n4 linhas', badge: 'o3,o4 com NULL' },
        'trap-out': { label: 'INNER oculto\n2 linhas', badge: 'só o1, o2' }
      },
      edges: {
        'lj-on': 'durante match',
        'lj-wh': 'após join',
        'on-ok': '4 linhas',
        'wh-tr': '2 linhas'
      }
    },
    7: {
      shortLabel: 'SELF e NATURAL',
      title: 'SELF JOIN modela hierarquias; evite NATURAL JOIN em produção',
      summary: [
        'Um SELF JOIN liga uma tabela a ela mesma usando dois aliases distintos (ex.: employees e LEFT JOIN employees m ON e.manager_id = m.id) para parear funcionário e gestor.',
        'USING (dept_id) une explicitamente por uma coluna comum e a exibe uma vez. NATURAL JOIN une implicitamente TODAS as colunas de mesmo nome — adicionar updated_at muda resultados sem aviso.'
      ],
      callout: {
        label: 'Quebra silenciosa do NATURAL JOIN',
        text: 'Se alguém adicionar created_at em orders e customers, SELECT * FROM orders NATURAL JOIN customers passa a exigir timestamps iguais e retorna 0 linhas!'
      },
      changes: [
        'SELF JOIN: mesma tabela com dois aliases obrigatórios',
        'USING (col): chave comum explícita, 1 coluna na saída',
        'NATURAL JOIN: casamento implícito em todas colunas homônimas'
      ],
      metrics: {
        'self-alias': { label: 'SELF JOIN', value: '2 aliases' },
        'using-col': { label: 'USING (id)', value: '1 col saída' },
        'natural-risk': { label: 'NATURAL JOIN', value: 'Risco esquema' },
        'best-prod': { label: 'PRODUÇÃO', value: 'ON explícito' }
      },
      nodes: {
        'emp-e': { label: 'employees e\n(subordinado)' },
        'emp-m': { label: 'employees m\n(gestor)' },
        'self-card': {
          label: 'SELF JOIN e USING',
          cardLines: [
            'FROM emp e LEFT JOIN emp m',
            '  ON e.manager_id = m.id',
            'JOIN dept USING (dept_id)',
            '-> explícito e seguro'
          ]
        },
        'nat-card': {
          label: 'Perigo do NATURAL JOIN',
          cardLines: [
            'Une TODAS colunas homônimas',
            'Não aceita ON nem USING',
            'Nova col updated_at -> 0 linhas!',
            'Evite em queries de produção'
          ]
        }
      }
    },
    8: {
      shortLabel: 'Agregações',
      title: 'Funções de agregação ignoram NULL — exceto COUNT(*)',
      summary: [
        'Com valores de bonus (100, 100, NULL, 200), COUNT(*) conta todas as 4 linhas, COUNT(bonus) conta só as 3 não nulas e COUNT(DISTINCT bonus) conta 2 valores distintos não nulos.',
        'SUM, AVG, MIN e MAX também ignoram NULL — logo AVG(bonus) é (100+100+200)/3 = 133,33, e NÃO 400/4 = 100. Use COALESCE(bonus, 0) quando NULL dever valer zero.'
      ],
      callout: {
        label: 'Regra de conjunto vazio',
        text: 'Em 0 linhas (ou todas NULL), COUNT(*) e COUNT(col) retornam 0, enquanto SUM, AVG, MIN e MAX retornam NULL!'
      },
      changes: [
        'COUNT(*) inclui NULL (4); COUNT(col) ignora NULL (3)',
        'AVG divide pelos não nulos (3), não pelo total de linhas (4)'
      ],
      metrics: {
        'cnt-star': { label: 'COUNT(*)', value: '4' },
        'cnt-col': { label: 'COUNT(bonus)', value: '3' },
        'cnt-dist': { label: 'COUNT(DISTINCT)', value: '2' },
        'avg-val': { label: 'AVG(bonus)', value: '133,33' }
      },
      nodes: {
        src: { label: 'coluna bonus\n(4 linhas)' },
        agg: { label: 'Motor de\nAgregação', badge: 'ignora NULLs' },
        out: { label: 'Linha Única\nde Resumo' },
        'agg-card': {
          label: 'bonus = [100, 100, NULL, 200]',
          cardLines: [
            'COUNT(*) = 4  | COUNT(b) = 3',
            'COUNT(DISTINCT b) = 2',
            'AVG(b) = 400 / 3 = 133,33',
            'AVG(COALESCE(b,0)) = 400/4 = 100'
          ]
        }
      },
      edges: {
        'src-agg': '4 valores',
        'agg-out': '1 linha'
      }
    },
    9: {
      shortLabel: 'GROUP e ROLLUP',
      title: 'WHERE filtra linhas; HAVING filtra grupos; ROLLUP gera subtotais',
      summary: [
        'WHERE remove linhas individuais antes do agrupamento e não aceita funções de agregação. HAVING roda após GROUP BY e filtra grupos inteiros (ex.: HAVING SUM(total) > 1000).',
        'Toda coluna não agregada no SELECT deve estar no GROUP BY (SQL padrão). Extensões como GROUPING SETS, ROLLUP (subtotais hierárquicos) e CUBE (todas as 2^n combinações) emitem subtotais em uma passagem.'
      ],
      callout: {
        label: 'Quantos conjuntos de agrupamento?',
        text: 'Para n colunas: ROLLUP(a,b) gera n+1 = 3 conjuntos: (a,b), (a), (). CUBE(a,b) gera 2^n = 4 conjuntos: (a,b), (a), (b), ().'
      },
      changes: [
        'WHERE (pré-grupo) vs HAVING (pós-grupo com agregações)',
        'ROLLUP (n+1), CUBE (2^n) e GROUPING SETS (personalizado)'
      ],
      metrics: {
        'where-agg': { label: 'WHERE + SUM()', value: 'Proibido' },
        'having-agg': { label: 'HAVING + SUM()', value: 'Permitido' },
        'rollup-n': { label: 'ROLLUP(a,b)', value: '3 (n+1)' },
        'cube-n': { label: 'CUBE(a,b)', value: '4 (2^n)' }
      },
      nodes: {
        where: { badge: 'pré-grupo' },
        groupby: { badge: 'monta grupos' },
        having: { badge: 'pós-grupo' },
        'olap-card': {
          label: 'Extensões OLAP de GROUP BY (a, b)',
          cardLines: [
            'ROLLUP(a,b): (a,b), (a), ()',
            'CUBE(a,b): (a,b),(a),(b),()',
            'GROUPING SETS: lista exata',
            'GROUPING(col)=1 -> NULL subtotal'
          ]
        }
      },
      edges: {
        'w-g': 'linhas mantidas',
        'g-h': 'grupos'
      }
    },
    10: {
      shortLabel: 'DCL e TCL',
      title: 'DCL define quem pode agir; TCL define quando mudanças viram finais',
      summary: [
        'GRANT concede privilégios (SELECT, INSERT, UPDATE) e WITH GRANT OPTION permite delegá-los. REVOKE revoga — RESTRICT (padrão) falha se houver dependentes, enquanto CASCADE revoga em cadeia.',
        'TCL delimita trabalho atômico com BEGIN, COMMIT (durável) e ROLLBACK (desfaz tudo). SAVEPOINT cria um marcador para ROLLBACK TO sp1 desfazer só parte da transação sem abortá-la.'
      ],
      callout: {
        label: 'Pegadinha de SAVEPOINT',
        text: 'ROLLBACK TO SAVEPOINT sp1 mantém a transação aberta e mantém sp1 vivo (você pode voltar a ele de novo), descartando apenas savepoints criados após sp1.'
      },
      changes: [
        'DCL: GRANT ... WITH GRANT OPTION, REVOKE CASCADE/RESTRICT',
        'TCL: BEGIN, SAVEPOINT, ROLLBACK TO, COMMIT / ROLLBACK'
      ],
      metrics: {
        delegate: { label: 'DELEGAR PRIV.', value: 'GRANT OPTION' },
        'revoke-def': { label: 'PADRÃO REVOKE', value: 'RESTRICT' },
        'partial-undo': { label: 'DESFAZ PARCIAL', value: 'ROLLBACK TO' },
        durability: { label: 'TORNAR DURÁVEL', value: 'COMMIT' }
      },
      nodes: {
        'dcl-node': { label: 'DCL\nPermissões' },
        'tcl-node': { label: 'TCL\nTransações', badge: 'controle ACID' },
        'dcl-card': {
          label: 'Delegação de Privilégios (DCL)',
          cardLines: [
            'GRANT SELECT ON t TO ana',
            '  WITH GRANT OPTION;',
            'REVOKE ... RESTRICT (falha)',
            'REVOKE ... CASCADE (cadeia)'
          ]
        },
        'tcl-card': {
          label: 'Controle de Transação (TCL)',
          cardLines: [
            'BEGIN; INSERT ...;',
            'SAVEPOINT sp1; UPDATE ...;',
            'ROLLBACK TO sp1; (parcial)',
            'COMMIT; (ou ROLLBACK;)'
          ]
        }
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Experimente: tipos de JOIN, chaves NULL e pegadinhas ON vs WHERE',
      summary: [
        'Teste cada tipo de JOIN com 4 pedidos (incluindo o4 com customer_id NULL) e 3 clientes (c1 ativo, c2 inativo, c3 ativo sem pedidos).',
        'Mova o filtro c.active = true de ON para WHERE em LEFT e FULL OUTER JOIN e veja as linhas preenchidas com NULL sumirem e quebrarem o outer join.'
      ],
      callout: {
        label: 'Teste estes experimentos',
        text: '1) LEFT + NULL ligado + WHERE -> cai de 4 para 2 linhas (armadilha INNER!) · 2) FULL + ON -> 6 linhas (o3 e c2 se separam!) · 3) FULL + WHERE -> vira RIGHT (3 linhas).'
      },
      metrics: {
        'rows-out': { label: 'LINHAS SAÍDA', value: '4 linhas' },
        'left-rows': { label: 'ESQ. (ORDERS)', value: '4 linhas' },
        'right-rows': { label: 'DIR. (CUSTOMERS)', value: '3 linhas' },
        'effective-join': { label: 'JOIN EFETIVO', value: 'LEFT JOIN' }
      },
      nodes: {
        orders: { label: 'orders\n(tabela esq.)', badge: '4 linhas' },
        customers: { label: 'customers\n(tabela dir.)', badge: '3 linhas' },
        'join-op': { badge: 'sem filtro' },
        result: { label: 'Resultado\nSaída', badge: '4 linhas' },
        'out-card': {
          label: 'Pares Emitidos na Saída',
          cardLines: [
            '(o1,c1) (o2,c1) (o3,c2)',
            '(o4,NULL)',
            'o4.cid é NULL (nunca = c.id)'
          ]
        }
      },
      edges: {
        'o-join': '4 esq.',
        'c-join': '3 dir.',
        'join-res': 'emite linhas'
      }
    }
  },
  sandbox: {
    hint: 'Troque o tipo de JOIN, alterne o pedido com FK NULL (o4) e mova o filtro da tabela direita entre ON e WHERE.',
    controls: {
      joinType: {
        label: 'Tipo de JOIN',
        options: {
          inner: 'INNER JOIN',
          left: 'LEFT JOIN',
          right: 'RIGHT JOIN',
          full: 'FULL OUTER JOIN',
          cross: 'CROSS JOIN'
        }
      },
      nullPresent: {
        label: 'Incluir pedido com FK NULL'
      },
      filterPlacement: {
        label: 'Filtro tabela direita (c.active)',
        options: {
          none: 'Nenhum',
          on: 'ON ... AND c.active',
          where: 'WHERE c.active = true'
        }
      }
    },
    metricLabels: {
      'rows-out': 'LINHAS SAÍDA',
      'left-rows': 'ESQ. (ORDERS)',
      'right-rows': 'DIR. (CUSTOMERS)',
      'effective-join': 'JOIN EFETIVO'
    },
    textMap: {
      'o4.cid is NULL (never = c.id)': 'o4.cid é NULL (nunca = c.id)',
      'WHERE drops NULL right rows!': 'WHERE descarta NULLs à dir.!',
      'WHERE drops unmatched left!': 'WHERE descarta esq. sem par!',
      'All orders have non-NULL FK': 'Todos pedidos têm FK não nula',
      'ON preserves o3/o4 as NULL': 'ON preserva o3/o4 como NULL',
      'o3 & c2 fail ON -> separate': 'o3 e c2 falham ON -> separam',
      'ON keeps c2 with NULL left': 'ON mantém c2 com esq. NULL',
      'customers\n(right table)': 'customers\n(tabela dir.)',
      'CROSS has no ON clause': 'CROSS não tem cláusula ON',
      'orders\n(left table)': 'orders\n(tabela esq.)',
      'orders x 3 customers': 'pedidos x 3 clientes',
      'Matched Output Pairs': 'Pares Emitidos na Saída',
      'RIGHT (c filtered)': 'RIGHT (c filtrado)',
      'Cartesian product:': 'Produto cartesiano:',
      'Result Set\nOutput': 'Resultado\nSaída',
      'LEFT (NULL right)': 'LEFT (dir. NULL)',
      'RIGHT (NULL left)': 'RIGHT (esq. NULL)',
      'FULL (unmatched)': 'FULL (sem par)',
      'filter in WHERE': 'filtro no WHERE',
      'RIGHT (trap!)': 'RIGHT (armadilha!)',
      'INNER (trap!)': 'INNER (armadilha!)',
      'INNER (same)': 'INNER (igual)',
      'CROSS (no ON)': 'CROSS (sem ON)',
      'CROSS (L x R)': 'CROSS (E x D)',
      'filter in ON': 'filtro no ON',
      'outer broken': 'outer quebrado',
      'ON ignored': 'ON ignorado',
      'no filter': 'sem filtro',
      'emit rows': 'emite linhas',
      'Input: ': 'Entrada: ',
      ' right': ' dir.',
      ' left': ' esq.',
      ' rows': ' linhas',
      ' row': ' linha'
    }
  }
};
