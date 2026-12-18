import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: '0FN Plana',
      title: 'Uma planilha 0FN empacota grupos repetitivos em uma tabela monolítica',
      summary: [
        'Em uma tabela não normalizada (0FN), cada linha de pedido junta dados de cliente, produto e uma lista de itens separada por vírgula na mesma célula.',
        'Até consultas SQL simples como "total vendido do SKU-42" exigem parsing frágil de string, e índices não alcançam itens enterrados dentro de texto.'
      ],
      callout: {
        label: 'Nem é uma relação verdadeira',
        text: 'A teoria relacional (Codd) exige que toda tabela esteja ao menos na 1FN. Uma tabela 0FN com grupos repetitivos ou arrays aninhados quebra o modelo relacional básico.'
      },
      metrics: {
        form: { label: 'FORMA NORMAL', value: '0FN (FNN)' },
        tables: { label: 'TABELAS', value: '1 plana' },
        redundancy: { label: 'REDUNDÂNCIA', value: '78%' },
        anomalies: { label: 'ANOMALIAS', value: '3 ativas' }
      },
      nodes: {
        app: { label: 'App Pedidos', bottomPill: 'faz parse de CSV' },
        'raw-tbl': {
          label: 'raw_orders\n(0FN)',
          badge: 'grupos repetitivos!',
          bottomPill: 'cliente + pedido + itens'
        },
        'raw-card': {
          label: 'Exemplo de Linha 0FN',
          cardLines: [
            'order_id: 101 | cli: Ana',
            'cidade: Recife | id: C7',
            'itens: "Mouse x2, Pad x1"',
            'precos: "50.00, 30.00"'
          ]
        }
      }
    },
    2: {
      shortLabel: '3 Anomalias',
      title: 'Misturar vários fatos na mesma tabela gera três anomalias clássicas',
      summary: [
        'Como fatos de cliente, produto e pedido vivem juntos na mesma linha, cada dado se repete por centenas de registros.',
        'Essa redundância dispara três anomalias: Inserção (não dá para cadastrar produto novo sem pedido), Atualização (renomear produto exige editar todas as linhas) e Exclusão (cancelar o único pedido apaga o cliente).'
      ],
      callout: {
        label: 'Por que normalizar existe',
        text: 'Economizar disco é bônus secundário. O verdadeiro objetivo da normalização é eliminar anomalias de inserção, atualização e exclusão armazenando cada fato independente em um único lugar.'
      },
      changes: [
        'Anomalia de inserção: bloqueada sem um fato não relacionado',
        'Anomalia de atualização: edição parcial cria linhas contraditórias',
        'Anomalia de exclusão: remover 1 fato destrói outro'
      ],
      metrics: {
        ins: { label: 'INSERÇÃO', value: 'Bloqueada' },
        upd: { label: 'ATUALIZAÇÃO', value: 'Inconsistente' },
        del: { label: 'EXCLUSÃO', value: 'Perda de dados' },
        root: { label: 'CAUSA RAIZ', value: 'Redundância' }
      },
      nodes: {
        'ins-node': { label: 'Anomalia de\nInserção', badge: 'exige pedido falso' },
        'upd-node': { label: 'Anomalia de\nAtualização', badge: '2 cidades p/ Ana' },
        'del-node': { label: 'Anomalia de\nExclusão', badge: 'perde último reg.' },
        'ins-card': {
          label: 'Não Insere Sozinho',
          cardLines: [
            'Novo produto "Webcam"',
            'PK exige order_id',
            'Sem pedido -> PK NULL!',
            'Rejeitado pela integridade'
          ]
        },
        'upd-card': {
          label: 'Atualização Parcial',
          cardLines: [
            'Ana muda para Olinda',
            'Linha 101 -> Olinda',
            'Linha 102 fica -> Recife',
            'Qual cidade é a certa?'
          ]
        },
        'del-card': {
          label: 'Perda Colateral',
          cardLines: [
            'Exclui pedido #105',
            'Única linha do cli "Leo"',
            'Leo some do banco junto',
            'Perda indevida de entidade'
          ]
        }
      }
    },
    3: {
      shortLabel: 'Dep. Func.',
      title: 'Dependências funcionais (X → Y) fundamentam cada forma normal',
      summary: [
        'X → Y significa que conhecer o determinante X fixa de forma única o valor de Y (se duas linhas têm o mesmo X, devem ter o mesmo Y).',
        'A normalização classifica quatro tipos: trivial (Y ⊆ X), total/plena (depende de TODA a chave composta), parcial (depende de só PARTE da chave composta — viola 2FN) e transitiva (X → Z → Y via não-chave — viola 3FN).'
      ],
      callout: {
        label: 'Semântica, não dados de amostra!',
        text: 'Você NUNCA prova uma dependência funcional olhando uma foto da tabela — ela vem das regras de negócio. Duas linhas só servem para REFUTAR uma DF candidata.'
      },
      changes: [
        'DF plena: (order_id, prod_id) → qty',
        'DF parcial: prod_id → prod_name (quebra 2FN)',
        'DF transitiva: order_id → cust_id → city (quebra 3FN)'
      ],
      metrics: {
        det: { label: 'DETERMINANTE', value: 'Lado esq. (X)' },
        partial: { label: 'DF PARCIAL', value: 'Quebra 2FN' },
        trans: { label: 'DF TRANSITIVA', value: 'Quebra 3FN' },
        triv: { label: 'DF TRIVIAL', value: 'Y ⊆ X' }
      },
      nodes: {
        'key-x': { label: 'PK Composta\n(order, prod)', badge: 'determinante X' },
        'fd-full': { label: 'DF Plena\nqty', badge: 'precisa das 2 cols' },
        'fd-part': { label: 'DF Parcial\nprod_name', badge: 'só prod_id!' },
        'fd-trans': { label: 'DF Transitiva\ncust_city', badge: 'via cust_id!' },
        'fd-card': {
          label: 'Resumo de DFs',
          cardLines: [
            'Trivial: (A, B) -> A (sempre)',
            'Plena: (A, B) -> C, não A->C',
            'Parcial: (A, B) -> D e A->D',
            'Transitiva: A -> B -> C',
            'Armstrong: Refl, Aum, Trans'
          ]
        }
      },
      edges: {
        'k-f': 'plena',
        'k-p': 'parcial (2FN)',
        'k-t': 'transitiva (3FN)'
      }
    },
    4: {
      shortLabel: '1FN',
      title: '1FN exige valores atômicos e elimina grupos repetitivos',
      summary: [
        'Na Primeira Forma Normal (1FN), toda coluna guarda um único valor indivisível (atômico), sem listas separadas por vírgula, tabelas aninhadas ou colunas numeradas como item1, item2, item3.',
        'Explodimos o pedido #101 em uma linha por produto com PK composta (order_id, prod_id) — agora o SQL filtra e indexa itens, mas nomes de cliente e produto ainda se repetem.'
      ],
      callout: {
        label: 'Checklist da 1FN',
        text: 'Uma relação está na 1FN se e somente se: (1) toda célula é atômica, (2) não há grupos repetitivos nem atributos multivalorados e (3) toda linha é identificada por uma chave primária.'
      },
      changes: [
        'Removido grupo repetitivo CSV items: "Mouse x2, Pad x1"',
        'Explodido em 1 linha atômica por (order_id, prod_id)',
        'Definida PK composta (order_id, prod_id)'
      ],
      metrics: {
        form: { label: 'FORMA NORMAL', value: '1FN' },
        atomic: { label: 'ATÔMICOS', value: 'Sim' },
        redundancy: { label: 'REDUNDÂNCIA', value: '64%' },
        anomalies: { label: 'ANOMALIAS', value: '3 restantes' }
      },
      nodes: {
        app: { label: 'App Pedidos', bottomPill: 'WHERE SQL padrão' },
        'tbl-1nf': {
          label: 'order_lines\n(1FN)',
          bottomPill: '1 item por linha'
        },
        'card-1nf': {
          label: 'Linhas 1FN Explodidas',
          cardLines: [
            '(101, P1) Ana | Recife | Mouse',
            '(101, P2) Ana | Recife | Pad',
            '+ Atômico e indexável em SQL',
            '- Ana/Recife repete por linha'
          ]
        }
      }
    },
    5: {
      shortLabel: '2FN',
      title: '2FN remove dependências parciais em chave primária composta',
      summary: [
        'Uma tabela está na 2FN se está na 1FN e todo atributo não-chave depende funcionalmente e de forma PLENA de toda a chave primária — nunca de apenas parte dela.',
        'Como prod_name depende só de prod_id e cust_id/cust_city dependem só de order_id, extraímos products e orders, deixando apenas (order_id, prod_id, qty) em order_items.'
      ],
      callout: {
        label: 'Atalho favorito de prova',
        text: 'Se uma tabela está na 1FN e toda chave candidata tem apenas UMA coluna (sem chave composta), ela está AUTOMATICAMENTE na 2FN! Só existe dependência parcial em chave composta.'
      },
      changes: [
        'Extraída products(prod_id, prod_name)',
        'Extraída orders(order_id, cust_id, cust_city)',
        'order_items mantém apenas atributos de DF plena (qty)'
      ],
      metrics: {
        form: { label: 'FORMA NORMAL', value: '2FN' },
        tables: { label: 'TABELAS', value: '3 tabelas' },
        redundancy: { label: 'REDUNDÂNCIA', value: '28%' },
        anomalies: { label: 'ANOMALIAS', value: '1 (3FN)' }
      },
      nodes: {
        'orders-2': { badge: 'tem cust_city!' },
        'items-2': { bottomPill: 'qty (DF plena)' },
        'prods-2': { bottomPill: 'prod_name (1 lugar)' },
        'card-2nf': {
          label: 'O que a 2FN Corrigiu',
          cardLines: [
            '+ Insere Webcam sem pedido',
            '+ Renomeia Mouse em 1 linha',
            '- orders ainda traz cust_city',
            'order -> cust_id -> cust_city'
          ]
        }
      }
    },
    6: {
      shortLabel: '3FN',
      title: '3FN elimina dependências transitivas entre colunas não-chave',
      summary: [
        'Em orders(order_id, cust_id, cust_city), cust_city depende de cust_id (não-chave), que por sua vez depende de order_id — uma dependência transitiva.',
        'Extrair customers(cust_id, cust_city) atinge a 3FN: todo atributo não-chave depende "da chave, de toda a chave e nada além da chave" — zerando as três anomalias.'
      ],
      callout: {
        label: 'Definição formal da 3FN (atributo primo)',
        text: 'Para toda DF não trivial X → A, ou X é superchave OU A é atributo primo (parte de alguma chave candidata). Essa segunda cláusula é exatamente a brecha fechada pela BCNF!'
      },
      changes: [
        'Extraída customers(cust_id, cust_name, cust_city)',
        'Removida cust_city de orders (mantida FK cust_id)',
        'Redundância 28% → 0%, anomalias 1 → 0'
      ],
      metrics: {
        form: { label: 'FORMA NORMAL', value: '3FN' },
        tables: { label: 'TABELAS', value: '4 tabelas' },
        redundancy: { label: 'REDUNDÂNCIA', value: '0%' },
        anomalies: { label: 'ANOMALIAS', value: '0' }
      },
      nodes: {
        'card-3nf': {
          label: 'Ponto Ideal (3FN)',
          cardLines: [
            '1. A chave (1FN)',
            '2. Toda a chave (2FN)',
            '3. Nada além da chave (3FN)',
            'Alvo padrão em bancos OLTP'
          ]
        }
      }
    },
    7: {
      shortLabel: 'BCNF',
      title: 'BCNF: todo determinante não trivial deve ser uma superchave',
      summary: [
        'Considere matricula(aluno, disciplina, professor) onde cada aluno faz uma disciplina com um professor ((aluno, disciplina) → professor) e cada professor leciona APENAS UMA disciplina (professor → disciplina).',
        'Há chaves candidatas sobrepostas (aluno, disciplina) e (aluno, professor), então disciplina é primo — válido na 3FN! Porém professor → disciplina viola a BCNF porque professor NÃO é superchave.'
      ],
      callout: {
        label: 'O maior trade-off da BCNF',
        text: 'A decomposição BCNF é sempre sem perda (lossless-join), mas NEM sempre preserva dependências! Dividir em (professor, disciplina) e (aluno, professor) perde a checagem direta em tabela única de (aluno, disciplina) → professor.'
      },
      changes: [
        'Separada prof_subjects(professor, subject) — PK: professor',
        'Separada student_profs(student, professor)',
        'Todo determinante agora é superchave (BCNF real)'
      ],
      metrics: {
        form: { label: 'FORMA NORMAL', value: 'BCNF (3.5FN)' },
        lossless: { label: 'SEM PERDA', value: 'Sempre sim' },
        'dep-pres': { label: 'PRESERVA DFs', value: 'Nem sempre!' },
        trap: { label: 'GATILHO', value: 'CKs sobrep.' }
      },
      nodes: {
        'before-bcnf': {
          label: 'matricula\n(3FN, NÃO BCNF)',
          badge: 'prof -> disciplina!',
          bottomPill: '(aluno, disc, prof)'
        },
        'bcnf-ps': { bottomPill: 'prof -> disciplina' },
        'bcnf-sp': { badge: 'PK: (aluno, prof)' },
        'bcnf-card': {
          label: 'Por que 3FN ≠ BCNF',
          cardLines: [
            'CK1: (aluno, disciplina)',
            'CK2: (aluno, professor)',
            'prof -> disc: disc é primo',
            '3FN aceita; BCNF proíbe!'
          ]
        }
      }
    },
    8: {
      shortLabel: '4FN e 5FN',
      title: '4FN remove dependências multivaloradas; 5FN remove dependências de junção',
      summary: [
        'Na 4FN, a tabela está na BCNF sem dependências multivaloradas não triviais (X ↠ Y), salvo se X for superchave. Se um curso lista independentemente professores (curso ↠ professor) e livros (curso ↠ livro), juntar os 3 gera produto cartesiano.',
        'A 5FN (PJNF) trata dependências de junção irredutíveis: a tabela não pode ser dividida em projeções menores que se juntem novamente sem perda e sem tuplas espúrias.'
      ],
      callout: {
        label: '4FN vs 1FN',
        text: 'A 1FN remove vários valores dentro de UMA célula. A 4FN atua quando todas as células já são atômicas, mas dois conjuntos 1:N independentes multiplicam linhas (3 profs × 4 livros = 12 linhas em vez de 3 + 4 = 7).'
      },
      changes: [
        'Quebrada tabela cartesiana (curso, professor, livro)',
        'Divisão 4FN: course_profs + course_books (DMVs independentes)',
        '5FN garante junção sem perda e sem tuplas espúrias'
      ],
      metrics: {
        mvd: { label: 'ALVO 4FN', value: 'DMVs (X ↠ Y)' },
        jd: { label: 'ALVO 5FN', value: 'Dep. Junção' },
        rows: { label: '3 PROF x 4 LIVRO', value: '12 → 7 linhas' },
        hierarchy: { label: 'HIERARQUIA', value: '5FN⊂4FN⊂BCNF' }
      },
      nodes: {
        'c-bad': {
          label: 'course_all\n(BCNF, NÃO 4FN)',
          badge: '12 linhas cruzadas',
          bottomPill: 'c ↠ prof, c ↠ livro'
        },
        'c-prof': { badge: '3 linhas · 4FN' },
        'c-book': { badge: '4 linhas · 4FN', bottomPill: 'PK: (curso, livro)' },
        'nf45-card': {
          label: 'Resumo 4FN e 5FN',
          cardLines: [
            '4FN: X ↠ Y e X ↠ Z indep.',
            'Evita explosão P x B linhas',
            '5FN (PJNF): dep. de junção',
            'Rejunção deve ser sem perda!'
          ]
        }
      },
      edges: {
        'cb-cp': 'projeção π(c,p)',
        'cb-ck': 'projeção π(c,b)'
      }
    },
    9: {
      shortLabel: 'Desnorm.',
      title: 'Normalize até doer; desnormalize de forma seletiva e protegida',
      summary: [
        'Cada forma normal elimina anomalias de escrita ao custo de JOINs extras na leitura. A desnormalização controlada reintroduz redundância APÓS partir de um modelo 3FN limpo e medir um gargalo real.',
        'Casos válidos incluem snapshots históricos (congelar unit_price no checkout para edições de catálogo não alterarem notas antigas), agregados em cache (orders.total_cents) e relatórios OLAP/star schema.'
      ],
      callout: {
        label: 'Agora a sincronização é sua',
        text: 'Sempre que duplicar uma coluna mutável (como total do pedido ou nome do cliente), você assume o risco de anomalia de atualização. Proteja com triggers, transações ou views materializadas.'
      },
      changes: [
        'Snapshot unit_price em order_items (histórico imutável)',
        'Cache total_cents em orders (evita SUM com JOIN)',
        'Mecanismo documentado: transação ou trigger'
      ],
      metrics: {
        read: { label: 'LEITURA', value: 'Mais rápida' },
        write: { label: 'CUSTO ESCRITA', value: 'Maior sync' },
        snap: { label: 'SNAPSHOT PREÇO', value: 'Fato domínio' },
        rule: { label: 'QUANDO USAR', value: 'Após 3FN' }
      },
      nodes: {
        'oltp-3nf': { label: '3FN Limpa\nFonte de Verdade', badge: '0 anomalias' },
        'sync-guard': { label: 'Tx / Trigger /\nView Mat.', badge: 'mantém cópia nova' },
        'read-model': {
          label: 'Colunas de Leitura\nDesnormalizadas',
          badge: 'menos JOINs',
          bottomPill: 'total_cents, resumo'
        },
        'denorm-card': {
          label: 'Desnorm. Segura',
          cardLines: [
            '+ Snapshots históricos preço',
            '+ Totais pré-agregados',
            '+ Views materializadas',
            '- Nunca pule 3NF por pressa'
          ]
        }
      },
      edges: {
        'o-sg': 'na escrita',
        'sg-rm': 'atualiza / sync'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Experimente: 0FN até BCNF e Desnormalização Controlada',
      summary: [
        'Escolha uma forma normal alvo (0FN, 1FN, 2FN, 3FN, BCNF ou Desnorm. Controlada) e alterne entre carga de Escrita Intensa (OLTP) e Leitura Intensa (Relatórios).',
        'Compare quantidade de tabelas, anomalias ativas, redundância, número de JOINs e latência p95 ao longo de todo o espectro.'
      ],
      callout: {
        label: 'Teste estes cenários',
        text: '1) Compare 0FN vs 3FN em Escrita Intensa (3 anomalias → 0) · 2) Mude para Leitura Intensa na 3FN/BCNF vs Desnorm. Controlada · 3) Inspecione a 2FN para ver a DF transitiva restante.'
      },
      metrics: {
        tables: { label: 'TABELAS', value: '4 tabelas' },
        anomalies: { label: 'ANOMALIAS', value: '0' },
        redundancy: { label: 'REDUNDÂNCIA', value: 'Mínima (0%)' },
        joins: { label: 'JOINS', value: '3 joins' },
        latency: { label: 'LATÊNCIA P95', value: '6 ms' }
      },
      nodes: {
        'sb-card': {
          label: 'Status 3FN',
          cardLines: [
            'Chave, toda chave, só chave',
            '1 fato salvo em 1 lugar',
            'UPDATEs rápidos em 1 linha',
            '3 JOINs no recibo completo'
          ]
        }
      }
    }
  },
  sandbox: {
    hint: 'Percorra 0FN → BCNF → Desnormalização Controlada e alterne entre escrita intensa e leitura intensa para observar anomalias, joins e latência.',
    controls: {
      targetNf: {
        label: 'Forma Normal Alvo',
        options: {
          '0nf': '0FN (Não normalizada)',
          '1nf': '1FN (Atômica)',
          '2nf': '2FN (Sem DF parcial)',
          '3nf': '3FN (Sem DF transitiva)',
          bcnf: 'BCNF (Estrita)',
          denorm: 'Desnorm. Controlada'
        }
      },
      workload: {
        label: 'Padrão de Carga',
        options: {
          'write-heavy': 'Escrita Intensa (OLTP)',
          'read-heavy': 'Leitura Intensa (Relatório)'
        }
      }
    },
    metricLabels: {
      tables: 'TABELAS',
      anomalies: 'ANOMALIAS',
      redundancy: 'REDUNDÂNCIA',
      joins: 'JOINS',
      latency: 'LATÊNCIA P95'
    },
    textMap: {
      'Insert: blocked without order': 'Inserção: bloqueada sem pedido',
      'Transitive FD still active': 'DF transitiva ainda ativa',
      'Update: edit N copied rows': 'Atualiz.: editar N cópias',
      'Delete: loses customer info': 'Exclusão: perde dados do cli',
      'Repeating groups in 1 cell': 'Grupos repetitivos em 1 célula',
      'Starts from clean 3NF first': 'Parte de uma 3FN limpa antes',
      'Freezes unit_price snapshot': 'Congela snapshot unit_price',
      'Caches total_cents on order': 'Faz cache de total_cents',
      'Sync via tx/trigger required': 'Exige sync via tx/trigger',
      'Atomic cells, 1 item / row': 'Células atômicas, 1 item/linha',
      'No repeating groups left': 'Sem grupos repetitivos',
      'Still repeats prod_name': 'Ainda repete prod_name',
      'Still repeats cust_city': 'Ainda repete cust_city',
      'Key, whole key, only key': 'Chave, toda chave, só chave',
      'Fast single-row UPDATEs': 'UPDATEs rápidos em 1 linha',
      '3 JOINs on full receipt': '3 JOINs no recibo completo',
      '1 fact stored in 1 place': '1 fato salvo em 1 lugar',
      'partial + transitive FD': 'DF parcial + transitiva',
      'products split cleanly': 'products separado limpo',
      'raw_orders\n(0NF flat)': 'raw_orders\n(0FN plana)',
      'order_lines\n(1NF atomic)': 'order_lines\n(1FN atômica)',
      '3 anomalies active': '3 anomalias ativas',
      'Partial FDs removed': 'DFs parciais removidas',
      'transitive FD left': 'DF transitiva restante',
      '0 join for header': '0 join no cabeçalho',
      'frozen at checkout': 'congelado no checkout',
      'Controlled Denorm': 'Desnorm. Controlada',
      'cust_city inside!': 'cust_city dentro!',
      'Very high (78%)': 'Muito alta (78%)',
      'Low (snapshots)': 'Baixa (snapshots)',
      'fan-out rewrite': 'reescrita fan-out',
      'source of truth': 'fonte de verdade',
      'cached summary': 'resumo em cache',
      'immutable snap': 'snapshot imutável',
      'None (strict)': 'Nenhuma (estrita)',
      'Medium (28%)': 'Média (28%)',
      'Minimal (0%)': 'Mínima (0%)',
      'async/tx sync': 'sync async/tx',
      'High (64%)': 'Alta (64%)',
      'atomic rows': 'linhas atômicas',
      '0NF Status': 'Status 0FN',
      '1NF Status': 'Status 1FN',
      '2NF Status': 'Status 2FN',
      '3NF Status': 'Status 3FN',
      'BCNF split': 'divisão BCNF',
      '1 guarded': '1 protegida',
      'Order App': 'App Pedidos',
      '3 active': '3 ativas',
      '1 active': '1 ativa',
      ' tables': ' tabelas',
      ' table': ' tabela'
    }
  }
};
