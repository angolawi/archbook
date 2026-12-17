import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Sem transação',
      title: 'Uma queda no meio da transferência destrói $100',
      summary: [
        'A API de Transferência debita $100 da Conta A e cai antes de creditar a Conta B.',
        'Sem uma fronteira de transação, a primeira escrita já é permanente enquanto a segunda nunca roda — $100 somem no caminho.'
      ],
      callout: {
        label: 'Atenção',
        text: 'O auto-commit trata cada comando SQL como uma transação própria, deixando fluxos de múltiplos passos aplicados pela metade em caso de falha.'
      },
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'auto-commit' },
        anomaly: { label: 'ESTADO', value: '$100 sumiram' },
        durability: { label: 'ATOMICIDADE', value: 'quebrada' },
        latency: { label: 'LATÊNCIA P95', value: '12 ms' }
      },
      nodes: {
        app: { label: 'API\nTransf.', badge: 'caiu no meio' },
        'acct-a': { label: 'Conta A', badge: '$500 → $400' },
        'acct-b': { label: 'Conta B', badge: 'ainda $500!' },
        'sum-card': {
          label: 'Conferência do Ledger',
          cardLines: [
            'Antes: $500 + $500 = $1.000',
            'Após queda: $400 + $500 = $900',
            '$100 desapareceram no meio!'
          ]
        }
      },
      edges: {
        'app-a': '-$100 commitado',
        'app-b': '+$100 não rodou'
      }
    },
    2: {
      shortLabel: 'ACID + WAL',
      title: 'Envolva ambas as escritas em uma transação atômica com WAL',
      summary: [
        'BEGIN ... COMMIT agrupa débito e crédito em uma unidade ACID indivisível garantida pelo Write-Ahead Log (WAL).',
        'Cada mudança é anexada sequencialmente ao WAL com fsync antes do COMMIT retornar — se o processo cair antes, o Postgres faz rollback limpo.'
      ],
      callout: {
        label: 'Por que WAL primeiro?',
        text: 'Escritas sequenciais no WAL são ordens de magnitude mais rápidas que escritas aleatórias em páginas B-Tree, garantindo durabilidade em quedas.'
      },
      changes: [
        'Fronteira atômica BEGIN ... COMMIT',
        'Write-Ahead Log (WAL) com fsync antes do commit',
        'Atomicidade: quebrada → tudo-ou-nada'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'tx ACID' },
        anomaly: { label: 'ESTADO', value: 'soma = $1.000' },
        durability: { label: 'ATOMICIDADE', value: 'WAL durável' },
        latency: { label: 'LATÊNCIA P95', value: '18 ms' }
      },
      nodes: {
        app: { label: 'API\nTransf.', bottomPill: 'BEGIN … COMMIT' },
        wal: { label: 'WAL &\nGer. Tx', badge: 'fsync WAL antes', bottomPill: 'tudo-ou-nada' },
        'acct-a': { label: 'Conta A', badge: '$500 → $400' },
        'acct-b': { label: 'Conta B', badge: '$500 → $600' }
      },
      edges: {
        'app-wal': 'unidade atômica',
        'wal-a': '-$100',
        'wal-b': '+$100'
      }
    },
    3: {
      shortLabel: 'Dirty read',
      title: 'Tx B lê dinheiro não commitado antes de Tx A fazer rollback',
      summary: [
        'Em Read Uncommitted, Tx A grava Conta A = $900 sem commitar ainda, e Tx B lê imediatamente esse saldo provisório.',
        'Quando Tx A faz rollback para $500, Tx B já aprovou um saque baseado em dinheiro fantasma que nunca existiu.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Dirty reads vazam estado inacabado entre transações — na prática, o Postgres trata READ UNCOMMITTED como READ COMMITTED para proibi-los.'
      },
      changes: [
        'Tx B concorrente lendo enquanto Tx A ainda está aberta',
        'Isolamento: Read Uncommitted → ocorre dirty read'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'Read Uncomm.' },
        anomaly: { label: 'ANOMALIA', value: 'Dirty read!' },
        durability: { label: 'VALOR LIDO', value: '$900 (falso)' },
        latency: { label: 'LATÊNCIA P95', value: '14 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nEscritor', badge: 'ROLLBACK!', bottomPill: 'grava $900' },
        'tx-b': { label: 'Tx B\nLeitor', badge: 'lê $900!', bottomPill: 'aprova saque' },
        db: { badge: 'não commitado: $900', bottomPill: 'commitado: $500' },
        'dirty-card': {
          label: 'Linha do Tempo — Dirty Read',
          cardLines: [
            't1: Tx A grava saldo = $900 (aberto)',
            't2: Tx B lê $900 e libera saque',
            't3: Tx A dá rollback → saldo é $500'
          ]
        }
      },
      edges: {
        'txa-db': 'não commitado',
        'txb-db': 'dirty read'
      }
    },
    4: {
      shortLabel: 'Read Committed',
      title: 'Read Committed expõe apenas versões MVCC já commitadas',
      summary: [
        'O padrão do Postgres é READ COMMITTED: cada query filtra linhas pelos IDs de transação (xmin/xmax) e só enxerga versões já commitadas.',
        'Como o MVCC mantém a versão antiga commitada ao lado da nova tupla aberta, leitores nunca bloqueiam escritores e vice-versa.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'MVCC oferece leituras sem bloqueio trocando armazenamento extra de versões de linha (limpas depois pelo VACUUM) por concorrência.'
      },
      changes: [
        'Versionamento MVCC por linha (visibilidade xmin / xmax)',
        'Isolamento: Read Uncommitted → Read Committed'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'Read Comm.' },
        anomaly: { label: 'ANOMALIA', value: 'Dirty bloqueado' },
        durability: { label: 'VALOR LIDO', value: '$500 (v1)' },
        latency: { label: 'LATÊNCIA P95', value: '16 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nEscritor', badge: 'v2 não commit.', bottomPill: 'grava $900' },
        'tx-b': { label: 'Tx B\nLeitor', badge: 'lê $500 (v1)', bottomPill: 'zero locks leitura' },
        mvcc: { label: 'Versões\nMVCC', badge: 'filtro xmin / xmax', bottomPill: 'v1: $500 · v2: $900*' },
        db: { badge: 'READ COMMITTED' }
      },
      edges: {
        'txa-mvcc': 'v2 aberta',
        'txb-mvcc': 'vê v1'
      }
    },
    5: {
      shortLabel: 'Não-repetível',
      title: 'Duas leituras na mesma transação discordam entre si',
      summary: [
        'Em Read Committed, cada comando SQL individual tira um novo snapshot dos dados commitados.',
        'Se Tx B lê Conta A ($500), Tx A commita uma transferência de $100 e Tx B lê Conta B ($600), o relatório soma $1.100 em vez de $1.000!'
      ],
      callout: {
        label: 'Atenção',
        text: 'Read Committed evita dirty reads, mas ainda permite leituras não-repetíveis e read skew em relatórios multi-query ou backups.'
      },
      changes: [
        'Tx A commita entre os dois SELECTs de Tx B',
        'Soma do relatório: $1.000 → $1.100 (inconsistente)'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'Read Comm.' },
        anomaly: { label: 'ANOMALIA', value: 'Não-repetível!' },
        durability: { label: 'SOMA RELAT.', value: '$1.100 (!)' },
        latency: { label: 'LATÊNCIA P95', value: '16 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nTransf.', badge: 'commita no meio', bottomPill: 'A:$400, B:$600' },
        'tx-b': { label: 'Tx B\nRelat.', badge: 'soma $1.100!', bottomPill: 'lê A=$500, B=$600' },
        mvcc: { label: 'Snapshot\npor Query', badge: 'novo snap por SQL' },
        db: { badge: 'READ COMMITTED', bottomPill: 'A=$400 · B=$600' }
      },
      edges: {
        'txa-mvcc': 'COMMIT',
        'txb-mvcc': '2 SELECTs'
      }
    },
    6: {
      shortLabel: 'Snapshot MVCC',
      title: 'Repeatable Read congela um único snapshot consistente',
      summary: [
        'REPEATABLE READ (Snapshot Isolation) congela um único snapshot MVCC na primeira query da transação e o reutiliza até o COMMIT.',
        'Mesmo depois de Tx A commitar, Tx B lê A ($500) e B ($500) do mesmo instante — somando $1.000 com zero locks de leitura.'
      ],
      callout: {
        label: 'Bônus do Postgres',
        text: 'No PostgreSQL, REPEATABLE READ também impede phantom reads em consultas por intervalo porque o snapshot fica congelado por toda a transação.'
      },
      changes: [
        'Isolamento: Read Committed → Repeatable Read',
        'Soma do relatório: $1.100 → $1.000 (consistente)'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'Repeat. Read' },
        anomaly: { label: 'ANOMALIA', value: 'Read skew fix' },
        durability: { label: 'SOMA RELAT.', value: '$1.000 ✓' },
        latency: { label: 'LATÊNCIA P95', value: '18 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nTransf.', badge: 'commita v2', bottomPill: 'A:$400, B:$600' },
        'tx-b': { label: 'Tx B\nRelat.', badge: 'soma $1.000 ✓', bottomPill: 'fixo no snap t1' },
        mvcc: { label: 'Snapshot\nMVCC', badge: 'fixo no 1º SQL', bottomPill: 'zero locks leitura' },
        db: { badge: 'REPEATABLE READ', bottomPill: 'v1: $500/$500' }
      },
      edges: {
        'txa-mvcc': 'grava v2',
        'txb-mvcc': 'lê snap t1'
      }
    },
    7: {
      shortLabel: 'Lost update',
      title: 'Dois checkouts simultâneos vendem o último item duas vezes',
      summary: [
        'Em Read Committed, Comprador 1 (Tx A) e Comprador 2 (Tx B) leem estoque = 1, subtraem 1 em Java e enviam UPDATE estoque = 0.',
        'Tx B sobrescreve silenciosamente o decremento de Tx A — ambos retornam 200 OK e você vendeu duas vezes o último item.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Qualquer ciclo read-modify-write no código da aplicação fica vulnerável a lost updates em Read Committed sem locks ou SQL atômico.'
      },
      changes: [
        'Read-modify-write concorrente em estoque = 1',
        'Estoque: 1 unidade disponível → 2 pedidos confirmados!'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'Read Comm.' },
        anomaly: { label: 'ANOMALIA', value: 'Lost update!' },
        durability: { label: 'VENDIDO / EST.', value: '2 / 1 (excesso)' },
        latency: { label: 'LATÊNCIA P95', value: '17 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nCompr. 1', badge: 'lê 1 → grava 0', bottomPill: 'pedido aprovado' },
        'tx-b': { label: 'Tx B\nCompr. 2', badge: 'lê 1 → grava 0!', bottomPill: 'sobrescreve Tx A!' },
        db: { label: 'Banco de\nEstoque', badge: 'estoque = 0 (2x!)', bottomPill: 'sem lock / sem CAS' },
        'lost-card': {
          label: 'Corrida de Lost Update',
          cardLines: [
            'Tx A e Tx B dão SELECT estoque → 1',
            'Tx A: UPDATE SET estoque = 0 (OK)',
            'Tx B: UPDATE SET estoque = 0 (excesso!)'
          ]
        }
      },
      edges: {
        'txa-db': 'SET estoque=0',
        'txb-db': 'sobrescreve!'
      }
    },
    8: {
      shortLabel: 'Lock Opt/Pess',
      title: 'Pare lost updates com locking Otimista ou Pessimista',
      summary: [
        'Lock otimista (@Version / WHERE version = v) detecta escritas obsoletas no UPDATE sem segurar locks — ideal para baixa contenção.',
        'Lock pessimista (SELECT ... FOR UPDATE) enfileira escritores na linha na hora — essencial para SKUs quentes onde retries geram thrashing.'
      ],
      callout: {
        label: 'Regra prática',
        text: 'Use @Version otimista por padrão; migre para SELECT ... FOR UPDATE (ou UPDATE atômico WHERE estoque > 0) quando a contenção passar de ~10–15%.'
      },
      changes: [
        'Checagem CAS @Version ou SELECT ... FOR UPDATE',
        'Vendas: 2 / 1 → 1 / 1 (conflito tratado)'
      ],
      metrics: {
        isolation: { label: 'PROTEÇÃO', value: 'CAS / Lock' },
        anomaly: { label: 'ANOMALIA', value: 'Lost upd. fix' },
        durability: { label: 'VENDIDO / EST.', value: '1 / 1 ✓' },
        latency: { label: 'LATÊNCIA P95', value: '24 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nCompr. 1', badge: 'ver 1→2 commita', bottomPill: 'leva último item' },
        'tx-b': { label: 'Tx B\nCompr. 2', badge: '0 linhas / espera', bottomPill: 'esgotado limpo' },
        'lock-mgr': { label: 'Guarda\nLock / CAS', badge: '@Version ou FOR UPDATE', bottomPill: 'só 1 vencedor' },
        db: { label: 'Banco de\nEstoque', badge: 'estoque = 0 (1x)', bottomPill: 'ver = 2' }
      },
      edges: {
        'txa-lock': 'ver=1 OK',
        'txb-lock': 'conflito'
      }
    },
    9: {
      shortLabel: 'Write skew',
      title: 'Snapshot Isolation permite write skew sutil entre múltiplas linhas',
      summary: [
        'Regra do hospital: pelo menos 1 médico precisa ficar de plantão. Em Repeatable Read, Alice (Tx A) e Bob (Tx B) consultam COUNT(*) = 2.',
        'Cada um atualiza uma linha diferente (Alice sai do plantão, Bob sai do plantão) — nenhum lock de linha colide, então ambos commitam deixando 0 médicos!'
      ],
      callout: {
        label: 'Atenção',
        text: 'Write skew quebra invariantes multi-linha (plantões, saques duplos entre contas, horários duplicados) mesmo sob Snapshot Isolation e @Version.'
      },
      changes: [
        'Duas transações validando COUNT(*) ≥ 2 compartilhado',
        'Escritas em linhas distintas → 0 médicos de plantão!'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'Repeat. Read' },
        anomaly: { label: 'ANOMALIA', value: 'Write skew!' },
        durability: { label: 'NO PLANTÃO', value: '0 médicos!' },
        latency: { label: 'LATÊNCIA P95', value: '19 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nAlice', badge: 'vê 2 → sai', bottomPill: 'atualiza Alice' },
        'tx-b': { label: 'Tx B\nBob', badge: 'vê 2 → sai!', bottomPill: 'atualiza Bob' },
        mvcc: { label: 'Snapshot\nMVCC', badge: 'linhas distintas?', bottomPill: 'REPEATABLE READ' },
        'row-a': { label: 'Linha:\nAlice', badge: 'plantao = false' },
        'row-b': { label: 'Linha:\nBob', badge: 'plantao = false' }
      },
      edges: {
        'mvcc-ra': 'linha A',
        'mvcc-rb': 'linha B'
      }
    },
    10: {
      shortLabel: 'Serializable',
      title: 'Serializable (SSI) detecta o ciclo e aborta Tx B com 40001',
      summary: [
        'O SERIALIZABLE do Postgres usa Serializable Snapshot Isolation (SSI) para rastrear dependências leitura-escrita entre linhas distintas sem travar leitores.',
        'Quando Alice commita, o SSI detecta o ciclo e aborta Bob com SQLSTATE 40001 — a aplicação retenta, vê COUNT(*) = 1 e mantém Bob no plantão.'
      ],
      callout: {
        label: 'Dica de produção',
        text: 'Sempre combine SERIALIZABLE com um loop de retry para SQLSTATE 40001 — ou materialize uma linha pai com FOR UPDATE / exclusion constraint em invariantes quentes.'
      },
      changes: [
        'Isolamento: Repeatable Read → Serializable (SSI)',
        'Erro de serialização 40001 + retry seguro',
        'Invariante de plantão: 0 médicos → 1 médico ✓'
      ],
      metrics: {
        isolation: { label: 'ISOLAMENTO', value: 'Serializable' },
        anomaly: { label: 'ANOMALIA', value: 'Skew bloqueado' },
        durability: { label: 'NO PLANTÃO', value: '1 médico ✓' },
        latency: { label: 'LATÊNCIA P95', value: '31 ms' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nAlice', badge: 'commita ✓', bottomPill: 'Alice fora' },
        'tx-b': { label: 'Tx B\nBob', badge: '40001 → retry', bottomPill: 'vê 1 → fica' },
        ssi: { label: 'Detector\nCiclo SSI', badge: 'lock predicado SIREAD', bottomPill: 'SERIALIZABLE' },
        'row-a': { label: 'Linha:\nAlice', badge: 'plantao = false' },
        'row-b': { label: 'Linha:\nBob', badge: 'plantao = true ✓' }
      },
      edges: {
        'txb-ssi': 'retry 40001'
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Pratique: teste níveis de isolamento e locks contra bugs reais',
      summary: [
        'Combine Read Committed, Repeatable Read ou Serializable com Nenhum, Otimista ou Pessimista contra três anomalias clássicas de concorrência.',
        'Aumente a contenção até 100 tx/s para observar quando as anomalias somem e como esperas de lock ou retries 40001 afetam a latência p95.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Use Read Committed + SQL atômico ou @Version por padrão · use Repeatable Read em relatórios multi-query · use Serializable + retries 40001 ou FOR UPDATE na linha pai para invariantes multi-linha.'
      },
      metrics: {
        anomaly: { label: 'ANOMALIA', value: 'Ocorre!' },
        conflict: { label: 'ABORT / ESPERA', value: '0% retries' },
        latency: { label: 'LATÊNCIA P95', value: '20 ms' },
        guard: { label: 'MECANISMO', value: 'Desprotegido!' }
      },
      nodes: {
        'tx-a': { label: 'Tx A\nAlice', badge: 'commita ✓', bottomPill: 'carga 40 tx/s' },
        'tx-b': { label: 'Tx B\nBob', badge: '0 médicos!', bottomPill: 'sem lock explícito' },
        'tx-mgr': { label: 'Motor\nMVCC', badge: 'Desprotegido!', bottomPill: 'READ COMMITTED' },
        'row-a': { label: 'Linha:\nAlice', badge: 'plantao = false' },
        'row-b': { label: 'Linha:\nBob', badge: 'plantao = false!' }
      }
    }
  },
  sandbox: {
    hint: 'Escolha uma anomalia de concorrência, teste níveis de isolamento e locks e suba a contenção até 100 tx/s.',
    controls: {
      isolation: {
        label: 'Nível de Isolamento',
        options: {
          'read-committed': 'Read Committed',
          'repeatable-read': 'Repeatable Read',
          serializable: 'Serializable (SSI)'
        }
      },
      locking: {
        label: 'Estratégia de Lock',
        options: {
          none: 'Nenhum (só MVCC)',
          optimistic: 'Otimista (@Version)',
          pessimistic: 'Pessimista (FOR UPDATE)'
        }
      },
      scenario: {
        label: 'Bug de Concorrência',
        options: {
          'non-repeatable': 'Leitura Não-Repetível',
          'lost-update': 'Lost Update',
          'write-skew': 'Write Skew'
        }
      },
      contention: {
        label: 'Contenção',
        unit: 'tx/s'
      }
    },
    metricLabels: {
      anomaly: 'ANOMALIA',
      conflict: 'ABORT / ESPERA',
      latency: 'LATÊNCIA P95',
      guard: 'MECANISMO'
    },
    textMap: {
      // Exact metric & guard values
      Prevented: 'Evitada',
      'Occurs!': 'Ocorre!',
      'Unprotected!': 'Desprotegido!',
      'SSI Snapshot': 'Snapshot SSI',
      'MVCC Snapshot': 'Snapshot MVCC',
      'FOR SHARE lock': 'Lock FOR SHARE',
      'Per-query snap': 'Snap por query',
      'FOR UPDATE set': 'FOR UPDATE grupo',
      'First-committer': '1º commit vence',
      'Disjoint rows!': 'Linhas distintas!',
      // Node labels
      'Tx A\nBuyer 1': 'Tx A\nCompr. 1',
      'Tx A\nTransfer': 'Tx A\nTransf.',
      'Tx B\nBuyer 2': 'Tx B\nCompr. 2',
      'Tx B\nReport': 'Tx B\nRelat.',
      'SSI\nEngine': 'Motor\nSSI',
      'Row Lock\nManager': 'Gerente\nde Locks',
      'Version\nCAS Guard': 'Guarda\n@Version',
      'MVCC\nEngine': 'Motor\nMVCC',
      'Row:\nAlice': 'Linha:\nAlice',
      'Row:\nBob': 'Linha:\nBob',
      'Inventory\nDB': 'Banco de\nEstoque',
      'Ledger\nDB': 'Banco\nLedger',
      // Node badges & bottomPills
      'commits ✓': 'commita ✓',
      '0 doctors left!': '0 médicos!',
      'oversells item!': 'vende em excesso!',
      'skewed report!': 'relatório errado!',
      'waits for lock': 'espera pelo lock',
      '40001 / CAS retry': 'retry 40001 / CAS',
      'consistent ✓': 'consistente ✓',
      'on_call = false!': 'plantao = false!',
      'on_call = false': 'plantao = false',
      'on_call = true ✓': 'plantao = true ✓',
      '2 sold (1 left)!': '2 vendidos (1 disp.)!',
      'reads disagree!': 'leituras divergem!',
      '1 sold cleanly': '1 vendido limpo',
      'invariant intact': 'invariante intacta',
      'no explicit lock': 'sem lock explícito',
      // Dynamic suffix fragments
      ' lock wait': ' espera lock',
      ' tx/s load': ' tx/s carga'
    }
  }
};
