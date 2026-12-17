import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Scan completo',
      title: 'Sem índice, o banco lê 420.000 páginas em sequência',
      summary: [
        "Toda query WHERE tenant_id = 42 AND status = 'PAID' varre página por página a tabela heap de 50 milhões de pedidos.",
        'Ler 420.000 páginas de disco crava os IOPS em 98% e empurra a latência p95 para 2,4 s.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Uma query instantânea com 10 mil linhas em dev vira um incidente O(N) assim que a tabela passa de dezenas de milhões de registros.'
      },
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '2,4 s' },
        pages: { label: 'PÁGINAS LIDAS', value: '420.000' },
        'disk-io': { label: 'IOPS DISCO', value: '98%' },
        'scan-type': { label: 'PLANO', value: 'Seq Scan' }
      },
      nodes: {
        client: { label: 'API Pedidos', bottomPill: "tenant=42 · status='PAID'" },
        heap: { label: 'Tabela Heap\n50M linhas', badge: 'Seq Scan · 420k págs' },
        'scan-card': {
          label: 'EXPLAIN ANALYZE',
          cardLines: [
            'Seq Scan em orders  (O(N))',
            'Linhas descartadas: 49.998.400',
            'Shared Buffers lidos: 420k'
          ]
        }
      },
      edges: {
        'c-heap': 'scan completo'
      }
    },
    2: {
      shortLabel: 'Índice B-Tree',
      title: 'Uma B-Tree salta direto para a linha em 3 páginas',
      summary: [
        'Uma B-Tree balanceada guarda chaves ordenadas em páginas de 8 KB com alto fator de ramificação (~500 filhos por nó).',
        'Mesmo com 50 milhões de linhas, Raiz → Ramo → Folha leva apenas 3 saltos de página (O(log N)), derrubando o p95 de 2,4 s para 6 ms.'
      ],
      callout: {
        label: 'Por que tão rasa?',
        text: 'Com fator de ramificação ~500, uma B-Tree de 3 níveis já indexa até 500³ = 125 milhões de chaves, e raiz + ramos ficam quentes na RAM.'
      },
      changes: [
        'Índice B-Tree (Raiz → Ramo → Folha)',
        'Páginas lidas 420.000 → 4 (3 na árvore + 1 no heap)',
        'Latência p95 2,4 s → 6 ms, IOPS 98% → 16%'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '6 ms' },
        pages: { label: 'PÁGINAS LIDAS', value: '4 páginas' },
        'disk-io': { label: 'IOPS DISCO', value: '16%' },
        'scan-type': { label: 'PLANO', value: 'Index Scan' }
      },
      nodes: {
        client: { label: 'API Pedidos', bottomPill: 'tenant_id = 42' },
        btree: {
          label: 'Índice\nB-Tree',
          badge: '3 saltos · O(log N)',
          bottomPill: 'Raiz → Ramo → Folha'
        },
        heap: { label: 'Tabela Heap\n50M linhas', badge: '1 busca por TID' }
      },
      edges: {
        'bt-heap': 'ponteiro TID'
      }
    },
    3: {
      shortLabel: 'Custo escrita',
      title: 'Oito índices redundantes multiplicam cada escrita',
      summary: [
        'Times vão criando índices de coluna única e sobrepostos para cada endpoint lento até a tabela quente de pedidos acumular 8 B-Trees.',
        'Cada INSERT ou UPDATE agora atualiza heap, WAL e todas as 8 árvores — disparando splits de página e multiplicando a latência de escrita por 5×.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Índices nunca são grátis: cada B-Tree extra aumenta amplificação de escrita, volume de WAL, trabalho do vacuum e disputa por RAM em shared_buffers.'
      },
      changes: [
        '8 índices B-Tree sobrepostos em orders',
        'Latência de escrita 8 ms → 41 ms (5× mais lenta)',
        'Amplificação de escrita 1,8× → 7,4×'
      ],
      metrics: {
        'write-p95': { label: 'ESCRITA P95', value: '41 ms' },
        indexes: { label: 'ÍNDICES', value: '8 B-Trees' },
        'disk-io': { label: 'IOPS DISCO', value: '89%' },
        'write-amp': { label: 'AMPLIF. ESCRITA', value: '7,4×' }
      },
      nodes: {
        client: { label: 'API Escrita', bottomPill: 'INSERT / UPDATE' },
        'heap-mid': { label: 'Heap +\nWAL', badge: 'fan-out 8× índices' },
        'idx-a': { label: 'B-Tree\n#1–#3', badge: 'splits de página' },
        'idx-b': { label: 'B-Tree\n#4–#6', badge: 'páginas sujas' },
        'idx-c': { label: 'B-Tree\n#7–#8', badge: 'chaves redundantes' }
      }
    },
    4: {
      shortLabel: 'Ordem composta',
      title: 'Ordene chaves compostas: igualdade antes, faixa por último',
      summary: [
        'Um único índice composto em (tenant_id, status, created_at) substitui várias árvores de coluna única ordenando chaves da esquerda para a direita.',
        'Filtros de igualdade estreitam direto para uma fatia pequena antes da faixa de created_at — mas filtrar só status quebra o prefixo à esquerda e pula o índice.'
      ],
      callout: {
        label: 'Regra do prefixo à esquerda',
        text: 'Um índice em (A, B, C) acelera filtros por (A), (A, B) ou (A, B, C) — nunca por (B) ou (C) isoladamente.'
      },
      changes: [
        'Remove índices redundantes de coluna única',
        'Índice composto (tenant_id, status, created_at)',
        'Amplificação 7,4× → 2,2×, escrita p95 → 10 ms'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '5 ms' },
        'write-p95': { label: 'ESCRITA P95', value: '10 ms' },
        'write-amp': { label: 'AMPLIF. ESCRITA', value: '2,2×' },
        'scan-type': { label: 'PREFIXO', value: 'Igual → Faixa' }
      },
      nodes: {
        client: { label: 'API Pedidos', bottomPill: 'tenant=42 · PAID · >= Mai' },
        btree: {
          label: 'B-Tree\nComposta',
          badge: '(tenant, status, created_at)',
          bottomPill: 'igualdade antes · faixa fim'
        },
        heap: { label: 'Tabela Heap\n50M linhas', badge: 'fatia estreita' },
        'prefix-card': {
          label: 'Prefixo à Esquerda',
          cardLines: [
            '✓ tenant_id + status + created_at',
            '✓ tenant_id + status',
            '✗ só status → pula o índice!'
          ]
        }
      },
      edges: {
        'bt-heap': 'TIDs casados'
      }
    },
    5: {
      shortLabel: 'Índice coberto',
      title: 'Responda direto das folhas do índice com INCLUDE',
      summary: [
        'Adicionar INCLUDE (total_cents) guarda a coluna projetada nas próprias folhas da B-Tree sem inflar os nós internos de ramificação.',
        'O Postgres muda para Index-Only Scan e elimina buscas aleatórias na tabela heap, reduzindo o p95 de leitura para 2 ms.'
      ],
      callout: {
        label: 'Visibility map do Postgres',
        text: 'Index-Only Scans pulam o heap só quando o autovacuum mantém o visibility map atualizado — verifique Heap Fetches no EXPLAIN (ANALYZE, BUFFERS).'
      },
      changes: [
        'INCLUDE (total_cents) no índice composto',
        'Plano: Index Scan → Index-Only Scan (0 idas ao heap)',
        'Leitura p95 5 ms → 2 ms'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '2 ms' },
        'heap-hops': { label: 'IDAS AO HEAP', value: '0' },
        'disk-io': { label: 'IOPS DISCO', value: '7%' },
        'scan-type': { label: 'PLANO', value: 'Index-Only' }
      },
      nodes: {
        client: { label: 'API Pedidos', bottomPill: 'SELECT total_cents' },
        btree: {
          label: 'B-Tree\nCoberta',
          badge: 'INCLUDE (total_cents)',
          bottomPill: 'Index-Only Scan · 2 ms'
        },
        heap: { label: 'Tabela Heap\n50M linhas', badge: '0 idas ao heap' },
        'cover-card': {
          label: 'Payload na Página Folha',
          cardLines: [
            'Chaves: (tenant_id, status, created_at)',
            'Payload: INCLUDE (total_cents)',
            'I/O aleatório no heap eliminado'
          ]
        }
      },
      edges: {
        'bt-heap': 'pulado'
      }
    },
    6: {
      shortLabel: 'Muro de escrita',
      title: '45k eventos/s batem no muro de I/O aleatório da B-Tree',
      summary: [
        'Mude para um fluxo intenso de telemetria gravando 45.000 chaves aleatórias por segundo em um motor B-Tree.',
        'Atualizar páginas folha de 8 KB espalhadas no disco mais fsyncs de WAL satura os IOPS em 96% e trava a escrita em 185 ms.'
      ],
      callout: {
        label: 'Por que B-Trees travam aqui',
        text: 'Chaves aleatórias (UUIDs ou dispositivos) espalham escritas por milhares de páginas, forçando read-modify-write caro e splits constantes.'
      },
      changes: [
        'Fluxo de ingestão de 45.000 escritas/s',
        'IOPS de disco 7% → 96% (escritas aleatórias)',
        'Escrita p95 salta para 185 ms'
      ],
      metrics: {
        'write-rps': { label: 'ESCRITAS / S', value: '45.000' },
        'write-p95': { label: 'ESCRITA P95', value: '185 ms' },
        'disk-io': { label: 'IOPS DISCO', value: '96%' },
        'io-pattern': { label: 'PADRÃO DISCO', value: 'Aleatório 8KB' }
      },
      nodes: {
        client: { label: 'Ingestão\nTelemetria', bottomPill: '45k eventos/s' },
        wal: { label: 'Log\nWAL', badge: 'fila sync WAL' },
        'btree-disk': { label: 'Páginas\nB-Tree Disco', badge: 'splits aleatórios' },
        'wall-card': {
          label: 'Custo de Update In-Place',
          cardLines: [
            'Gravar 120 B → suja página de 8 KB',
            'Buscas aleatórias em 100k+ páginas',
            'IOPS cravado em 96%'
          ]
        }
      },
      edges: {
        'c-btd': 'I/O aleatório 8KB'
      }
    },
    7: {
      shortLabel: 'LSM-Tree',
      title: 'LSM-Trees convertem escritas aleatórias em I/O sequencial',
      summary: [
        'Motores como RocksDB e Cassandra anexam cada escrita em um WAL sequencial e inserem em uma MemTable ordenada na RAM.',
        'Quando a MemTable enche, ela descarrega sequencialmente em arquivos SSTable imutáveis no disco — cortando a escrita p95 de 185 ms para 4 ms.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Nunca sobrescreva páginas no local: appends sequenciais aproveitam toda a banda de SSD/NVMe e eliminam splits de página.'
      },
      changes: [
        'MemTable em RAM + WAL sequencial',
        'Flushes imutáveis para SSTables (L0 → L1)',
        'Escrita p95 185 ms → 4 ms, IOPS 96% → 38%'
      ],
      metrics: {
        'write-rps': { label: 'ESCRITAS / S', value: '45.000' },
        'write-p95': { label: 'ESCRITA P95', value: '4 ms' },
        'disk-io': { label: 'IOPS DISCO', value: '38%' },
        'io-pattern': { label: 'PADRÃO DISCO', value: 'Sequencial' }
      },
      nodes: {
        client: { label: 'Ingestão\nTelemetria', bottomPill: '45k eventos/s' },
        wal: { label: 'WAL\nAppend', badge: 'somente append' },
        memtable: { label: 'MemTable\n(RAM)', badge: 'ordenada na RAM' },
        sst0: { label: 'SSTable L0\n(Disco)', badge: 'flush imutável' },
        sst1: { label: 'SSTable L1\n(Disco)', badge: 'faixas ordenadas' }
      },
      edges: {
        'mem-sst0': 'flush seq.',
        'sst0-sst1': 'mescla'
      }
    },
    8: {
      shortLabel: 'Compactação',
      title: 'Escritas rápidas transferem a conta para leituras e compactação',
      summary: [
        'Como atualizações são anexadas em vez de sobrescritas, uma leitura pontual pode checar a MemTable e vários níveis de SSTable — pior ainda para chaves ausentes (p95 = 38 ms).',
        'Enquanto isso, a compactação em segundo plano mescla e deduplica SSTables continuamente, consumindo CPU e banda de disco.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Se as escritas superarem a compactação em background, arquivos L0 acumulam e disparam compaction stall, freando escritas em primeiro plano.'
      },
      changes: [
        'Leituras pontuais checam MemTable + L0 + L1 + L2',
        'Compactação consome 68% de I/O, leitura p95 → 38 ms'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '38 ms' },
        'write-p95': { label: 'ESCRITA P95', value: '5 ms' },
        'disk-io': { label: 'I/O COMPACT.', value: '68%' },
        'read-amp': { label: 'AMPLIF. LEIT.', value: '4 níveis' }
      },
      nodes: {
        client: { label: 'Query\nLeitura', bottomPill: 'GET key=ausente_99' },
        memtable: { label: 'MemTable\n(RAM)', badge: '1. miss na RAM' },
        compactor: { label: 'Worker\nCompactação', badge: 'mesclando L0→L2' },
        sst0: { label: 'SSTable\nL0', badge: '2. checa L0' },
        sst1: { label: 'SSTable\nL1', badge: '3. checa L1' },
        sst2: { label: 'SSTable\nL2', badge: '4. miss no disco' }
      }
    },
    9: {
      shortLabel: 'Bloom filters',
      title: 'Bloom filters por SSTable evitam buscas em disco em O(k)',
      summary: [
        'Cada SSTable mantém um Bloom filter compacto de bits na RAM (~10 bits por chave para ~1% de falsos positivos).',
        'Chaves inexistentes são descartadas em memória com zero falsos negativos, reduzindo o p95 de misses de 38 ms para 4 ms.'
      ],
      callout: {
        label: 'Por que 10 bits/chave funciona tão bem',
        text: 'Com 10 bits por chave, 99% das leituras desnecessárias de SSTables somem na RAM — embora range scans (BETWEEN) ainda ignorem Bloom filters.'
      },
      changes: [
        'Bloom filter em memória por SSTable',
        'Leitura p95 em chaves ausentes 38 ms → 4 ms',
        'Amplificação de leitura 4 níveis → 0 buscas em disco'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '4 ms' },
        'write-p95': { label: 'ESCRITA P95', value: '5 ms' },
        'disk-io': { label: 'BUSCAS DISCO', value: '0 buscas' },
        'fp-rate': { label: 'FALSO POS.', value: '~1%' }
      },
      nodes: {
        client: { label: 'Query\nLeitura', bottomPill: 'GET key=ausente_99' },
        bloom: {
          label: 'Filtros\nBloom',
          badge: '10 bits/chave · O(k)',
          bottomPill: 'fora de L0 e L1 → 404'
        },
        memtable: { label: 'MemTable\n(RAM)', badge: 'checa RAM' },
        sst0: { label: 'SSTable\nL0', badge: 'pulado' },
        sst1: { label: 'SSTable\nL1–L2', badge: 'pulado' }
      },
      edges: {
        'bl-s0': '0 buscas',
        'bl-s1': '0 buscas'
      }
    },
    10: {
      shortLabel: 'B-Tree vs LSM',
      title: 'Escolha o motor de armazenamento pelo perfil leitura/escrita',
      summary: [
        'B-Trees brilham em leituras OLTP previsíveis, range scans e travamento transacional rigoroso (PostgreSQL, MySQL InnoDB).',
        'LSM-Trees vencem em ingestão pesada sustentada, séries temporais e state stores embarcados (RocksDB, Cassandra, Kafka Streams).'
      ],
      callout: {
        label: 'Heurística de decisão',
        text: 'Comece com B-Trees do Postgres para OLTP relacional; adote motores LSM quando vazão sustentada de escritas aleatórias ou compressão virar gargalo.'
      },
      metrics: {
        'btree-fit': { label: 'B-TREE VENCE', value: 'Leitura OLTP' },
        'lsm-fit': { label: 'LSM VENCE', value: 'Ingestão Alta' },
        'btree-risk': { label: 'RISCO B-TREE', value: 'Page Splits' },
        'lsm-risk': { label: 'RISCO LSM', value: 'Compactação' }
      },
      nodes: {
        'cmp-btree': { label: 'B-Tree\nPostgres', badge: 'páginas 8KB in-place' },
        'cmp-btree-card': {
          label: 'Forças e Trade-offs da B-Tree',
          cardLines: [
            '+ Leituras p95 e faixas previsíveis',
            '+ 1 cópia por chave (locks simples)',
            '- I/O aleatório e splits na escrita',
            'Uso: Postgres, MySQL, APIs OLTP'
          ]
        },
        'cmp-lsm': { label: 'LSM-Tree\nRocksDB', badge: 'SSTables sequenciais' },
        'cmp-lsm-card': {
          label: 'Forças e Trade-offs da LSM-Tree',
          cardLines: [
            '+ Alta vazão de escrita sequencial',
            '+ Melhor taxa de compressão em disco',
            '- I/O de compactação e leitura multinível',
            'Uso: RocksDB, Cassandra, Kafka state'
          ]
        }
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Pratique: B-Tree vs LSM-Tree sob cargas ao vivo',
      summary: [
        'Alterne entre B-Tree e LSM-Tree, suba os índices secundários até 6 em carga intensa de escrita ou ligue/desligue Bloom filters e índice coberto.',
        'Veja leitura p95, escrita p95, IOPS de disco e amplificação responderem em tempo real no diagrama.'
      ],
      callout: {
        label: 'Experimente estes cenários',
        text: '1) Escrita intensa + 6 índices em B-Tree vs LSM · 2) Busca de chave ausente na LSM com Bloom OFF vs ON · 3) Leitura intensa na B-Tree com Índice Coberto ON.'
      },
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '7 ms' },
        'write-p95': { label: 'ESCRITA P95', value: '9 ms' },
        'disk-io': { label: 'IOPS DISCO', value: '40%' },
        'storage-amp': { label: 'AMPLIFICAÇÃO', value: '2,6× escrita' }
      },
      nodes: {
        client: { label: 'Tráfego\nApp', bottomPill: '20k leituras/s' },
        btree: {
          label: 'Índices\nB-Tree',
          badge: '2 índices B-Tree',
          bottomPill: 'Raiz → Ramo → Folha'
        },
        wal: { label: 'Journal\nWAL', badge: 'append no WAL' },
        heap: { label: 'Heap\n(Disco)', badge: 'busca de linha' }
      },
      edges: {
        'bt-heap': 'busca linha'
      }
    }
  },
  sandbox: {
    hint: 'Compare B-Tree vs LSM-Tree em cargas de leitura intensa, escrita intensa e chaves ausentes.',
    controls: {
      engine: {
        label: 'Motor de Storage',
        options: {
          btree: 'B-Tree (Postgres)',
          lsm: 'LSM-Tree (RocksDB)'
        }
      },
      workload: {
        label: 'Carga de Trabalho',
        options: {
          'read-heavy': 'OLTP Leitura Intensa',
          'write-heavy': 'Ingestão Escrita Intensa',
          'point-miss': 'Busca de Chave Ausente'
        }
      },
      secondaryIndexes: {
        label: 'Índices Secundários'
      },
      bloomEnabled: {
        label: 'Bloom Filters (LSM)'
      },
      coveringIndex: {
        label: 'Índice Coberto (B-Tree)'
      }
    },
    metricLabels: {
      'read-p95': 'LEITURA P95',
      'write-p95': 'ESCRITA P95',
      'disk-io': 'IOPS DISCO',
      'storage-amp': 'AMPLIFICAÇÃO'
    },
    textMap: {
      'App\nTraffic': 'Tráfego\nApp',
      'B-Tree\nIndexes': 'Índices\nB-Tree',
      'WAL\nJournal': 'Journal\nWAL',
      'Heap Table\n(Disk)': 'Heap\n(Disco)',
      'Bloom\nFilters': 'Filtros\nBloom',
      'SSTable L0\n(Disk)': 'SSTable L0\n(Disco)',
      'SSTable L1–L2\nCompacted': 'SSTable L1–L2\nCompactada',
      '45k writes/s': '45k escritas/s',
      'missing-key lookup': 'busca chave ausente',
      '20k reads/s': '20k leituras/s',
      'index-only scan': 'varredura só índice',
      'INCLUDE cols': 'colunas INCLUDE',
      'Root → Branch → Leaf': 'Raiz → Ramo → Folha',
      'fsync + page log': 'fsync + log páginas',
      'append WAL': 'append no WAL',
      '0 heap fetches': '0 idas ao heap',
      'random 8KB writes': 'escritas aleatórias 8KB',
      'row lookup': 'busca de linha',
      'sequential RAM write': 'escrita seq. em RAM',
      'RAM lookup first': 'busca em RAM antes',
      'Bloom off': 'Bloom desligado',
      'skips 99% disk reads': 'pula 99% dos discos',
      'O(k) SSTable guard': 'guarda O(k) SSTable',
      'sequential flush': 'flush sequencial',
      'skipped by Bloom': 'pulado pelo Bloom',
      'level scan': 'scan por níveis',
      'bg compaction': 'compactação em bg',
      '0 disk seeks': '0 buscas em disco',
      'multi-level read': 'leitura multinível',
      skipped: 'pulado',
      'fetch row': 'busca linha',
      'seq flush': 'flush seq.',
      'merge L0→L1': 'mescla L0→L1',
      '1 B-Tree index': '1 índice B-Tree',
      ' trees · page splits': ' árvores · splits',
      ' B-Tree indexes': ' índices B-Tree',
      '× updates': '× atualiz.',
      '× write': '× escrita',
      '× compact': '× comp.'
    }
  }
};
