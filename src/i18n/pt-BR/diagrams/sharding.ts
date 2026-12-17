import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Teto de escrita',
      title: 'Réplicas de leitura não escalam as escritas de um único Primário',
      summary: [
        'Com 40 TB de dados e 28.000 escritas/s, as réplicas absorvem SELECTs — mas todo INSERT e UPDATE ainda passa por um único Primário.',
        'Fsyncs do WAL, atualizações de índices B-Tree e IOPS de disco cravam a CPU do Primário em 96% e levam o p95 para 890 ms.'
      ],
      callout: {
        label: 'Teto vertical',
        text: 'Quando o índice ativo ultrapassa a RAM e os IOPS de disco saturam, comprar uma máquina maior traz retornos decrescentes e failovers lentos.'
      },
      metrics: {
        'max-cpu': { label: 'CPU PRIMÁRIO', value: '96%' },
        skew: { label: 'CARGA ESCRITA', value: '100% em 1' },
        remap: { label: 'CHAVES REMAP.', value: '0%' },
        latency: { label: 'P95 DA QUERY', value: '890 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: { label: 'API\nApp', bottomPill: 'escritas → Primário' },
        primary: { label: 'Primário\n40 TB', badge: 'IOPS do WAL no talo!' },
        replica: { label: 'Réplica\nLeitura', badge: 'só leituras' }
      },
      edges: {
        'r-p': '28k escritas/s',
        'p-rep': 'stream WAL'
      }
    },
    2: {
      shortLabel: 'Dividir shards',
      title: 'Particione linhas horizontalmente em shards independentes',
      summary: [
        'Em vez de guardar 40 TB em uma máquina, particione as linhas entre 3 shards independentes atrás de um Roteador de Shards stateless.',
        'Cada shard guarda ~13 TB e processa um terço das escritas — o working set volta a caber na RAM e a latência p95 cai para 18 ms.'
      ],
      callout: {
        label: 'Escala shared-nothing',
        text: 'Cada shard tem sua própria CPU, WAL, buffer pool e IOPS de disco — a vazão de escrita cresce quase linearmente com o número de shards.'
      },
      changes: [
        'Roteador de Shards + 3 shards de banco independentes',
        'CPU máx do banco 96% → 32%, latência p95 890 ms → 18 ms'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '32%' },
        skew: { label: 'DESEQUILÍBRIO', value: '33% igual' },
        remap: { label: 'CHAVES REMAP.', value: 'divisão inicial' },
        latency: { label: 'P95 DA QUERY', value: '18 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: { label: 'Roteador\nShards', bottomPill: 'rota por shard_key' }
      }
    },
    3: {
      shortLabel: 'Por intervalo',
      title: 'Particionamento por intervalo acelera scans, mas gera hotspots',
      summary: [
        'Atribuir faixas contíguas de chaves (A–H, I–P, Q–Z ou por mês) permite que consultas por intervalo atinjam um único shard sem fan-out.',
        'Porém, com IDs ordenados no tempo, toda escrita nova cai na faixa mais recente — cravando o Shard 2 em 94% de CPU enquanto os antigos ficam ociosos.'
      ],
      callout: {
        label: 'Armadilha de chaves monotônicas',
        text: 'Nunca faça sharding de tabelas com muita escrita por timestamp puro ou ID autoincremental — todo o tráfego vivo se acumula no último shard.'
      },
      changes: [
        'Limites de faixa: 2024 | 2025 | 2026 (ao vivo)',
        'Shard 2 dispara para 94% de CPU enquanto Shards 0 e 1 ficam ociosos'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '94%' },
        skew: { label: 'DESEQUILÍBRIO', value: '88% no S2' },
        remap: { label: 'CHAVES REMAP.', value: '0%' },
        latency: { label: 'P95 DA QUERY', value: '420 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: { label: 'Roteador\nShards', bottomPill: 'faixa: created_at' },
        'shard-0': { badge: 'arquivo frio' },
        'shard-1': { badge: 'quase só leitura' },
        'shard-2': { badge: 'hotspot de escrita!' }
      },
      edges: {
        'r-s2': '88% escritas'
      }
    },
    4: {
      shortLabel: 'Hash módulo',
      title: 'Hash módulo espalha escritas uniformemente entre os shards',
      summary: [
        'Rotear com hash(user_id) % 3 quebra a localidade sequencial, distribuindo timestamps e usuários adjacentes igualmente pela frota.',
        'Cada shard estabiliza perto de 32–34% de CPU e armazenamento igual, restaurando 18 ms de p95 ao custo de perder scans ordenados.'
      ],
      callout: {
        label: 'Matemática rápida e determinística',
        text: 'Qualquer roteador stateless calcula o shard exato em nanossegundos sem consultar metadados externos.'
      },
      changes: [
        'Regra de roteamento: hash(user_id) % 3',
        'CPU máx do shard 94% → 34%, latência p95 420 ms → 18 ms'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '34%' },
        skew: { label: 'DESEQUILÍBRIO', value: '33% igual' },
        remap: { label: 'CHAVES REMAP.', value: '0%' },
        latency: { label: 'P95 DA QUERY', value: '18 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: { label: 'Roteador\nShards', bottomPill: 'hash(user_id) % 3' },
        'shard-0': { badge: 'resto = 0' },
        'shard-1': { badge: 'resto = 1' },
        'shard-2': { badge: 'resto = 2' },
        'mod-card': {
          label: 'Roteamento Módulo (N = 3)',
          cardLines: [
            'hash(u_101) % 3 = 0 → S0',
            'hash(u_102) % 3 = 1 → S1',
            'hash(u_103) % 3 = 2 → S2'
          ]
        }
      }
    },
    5: {
      shortLabel: 'Reshard módulo',
      title: 'Adicionar um shard com % N remapeia 75% de todas as chaves',
      summary: [
        'O tráfego cresce, você adiciona o Shard 3 e muda o divisor de % 3 para % 4 — de repente quase todas as chaves mudam de shard.',
        '75% dos 40 TB precisam trafegar pela rede ao mesmo tempo, saturando disco, esvaziando caches e levando o p95 para 1,4 s.'
      ],
      callout: {
        label: 'Por que 75%?',
        text: 'Entre k % 3 e k % 4, apenas chaves com k mod 12 ∈ {0, 1, 2} ficam no lugar (25%); as outras 9 de 12 faixas (75%) precisam migrar.'
      },
      changes: [
        'Adicionado Shard 3 (N: 3 → 4)',
        '75% das chaves remapeadas — tormenta de migração entre shards',
        'CPU máx 34% → 95%, latência p95 18 ms → 1,4 s'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '95%' },
        skew: { label: 'ESTADO CACHE', value: '75% frio' },
        remap: { label: 'CHAVES REMAP.', value: '75% tormenta!' },
        latency: { label: 'P95 DA QUERY', value: '1,4 s' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: {
          label: 'Roteador\nShards',
          badge: '75% chaves movendo!',
          bottomPill: 'hash(k) % 4'
        },
        'shard-0': { badge: 'copiando 75% fora' },
        'shard-1': { badge: 'disco saturado' },
        'shard-3': { label: 'Shard 3\nNOVO', badge: 'enxurrada backfill' }
      },
      edges: {
        'm-0-3': '30 TB movendo'
      }
    },
    6: {
      shortLabel: 'Anel de hash',
      title: 'Consistent hashing move apenas 1/N das chaves ao adicionar shard',
      summary: [
        'Mapeie shards e chaves em um anel circular (0 .. 2³²−1); cada chave caminha no sentido horário até o primeiro shard encontrado.',
        'Inserir o Shard 3 no anel assume apenas a fatia logo antes dele (~25% das chaves vindas do Shard 0) — o resto do cluster nem se mexe.'
      ],
      callout: {
        label: 'Limite de movimentação 1/N',
        text: 'Ao escalar de N−1 para N nós em um anel de hash consistente, apenas ~1/N das chaves se move e somente um vizinho transfere dados.'
      },
      changes: [
        'Anel de hash circular (0 .. 2³²−1) com busca horária',
        'Chaves remapeadas 75% → 25% (somente Shard 0 → Shard 3)',
        'Latência p95 1,4 s → 24 ms'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '38%' },
        skew: { label: 'DESEQUILÍBRIO', value: 'fatia 25%' },
        remap: { label: 'CHAVES REMAP.', value: '25% (1/N)' },
        latency: { label: 'P95 DA QUERY', value: '24 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: {
          label: 'Roteador\nShards',
          badge: 'busca horária',
          bottomPill: 'anel hash 0..2³²'
        },
        'shard-0': { badge: 'cede 1/4' },
        'shard-1': { badge: '0% movido' },
        'shard-2': { badge: '0% movido' },
        'shard-3': { badge: 'assume arco 25%' }
      }
    },
    7: {
      shortLabel: 'Nós virtuais',
      title: 'Nós virtuais suavizam arcos desiguais para < 5% de skew',
      summary: [
        'Com apenas 1 ponto por servidor no anel, hashes aleatórios geram arcos desiguais — e perder um shard joga 100% da carga dele em um único vizinho.',
        'Atribuir 128–256 nós virtuais (vnodes) por shard físico intercala fatias pequenas ao redor do anel, mantendo o desvio abaixo de 5% e dividindo failovers igualmente.'
      ],
      callout: {
        label: 'Bônus: hardware heterogêneo',
        text: 'Dê a uma máquina 2× maior o dobro de vnodes (ex.: 300 vs 150) para que ela receba naturalmente o dobro do espaço de chaves.'
      },
      changes: [
        '150 nós virtuais (vnodes) por shard físico',
        'Skew do anel 22% → < 5%, failover dividido entre todos os pares'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '34%' },
        skew: { label: 'DESEQUILÍBRIO', value: '< 5% skew' },
        remap: { label: 'CHAVES REMAP.', value: '25% suave' },
        latency: { label: 'P95 DA QUERY', value: '19 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: {
          label: 'Roteador\nShards',
          badge: '450 vnodes no total',
          bottomPill: 'TreeMap<Long, Shard>'
        },
        'shard-0': { badge: '150 vnodes' },
        'shard-1': { badge: '150 vnodes' },
        'shard-2': { badge: '150 vnodes' },
        'vnode-card': {
          label: 'Tokens Intercalados no Anel',
          cardLines: [
            'S0#0 · S2#1 · S1#0 · S0#1 ...',
            '150 vnodes/shard → < 5% skew',
            'Nó cai → carga divide em N−1'
          ]
        }
      }
    },
    8: {
      shortLabel: 'Chave viral',
      title: 'Uma única chave viral ainda pode derreter um shard',
      summary: [
        'Consistent hashing equilibra o número de chaves — NÃO o tráfego por chave. Quando tenant=mega_corp lança um evento ao vivo, 60% das escritas caem no Shard 1.',
        'O Shard 1 bate 98% de CPU e descarta escritas enquanto os Shards 0 e 2 ficam em 18% — adicionar mais shards não tira mega_corp do seu único dono.'
      ],
      callout: {
        label: 'O problema da celebridade',
        text: 'Toda função de hash mapeia chaves idênticas para exatamente a mesma partição; nenhum algoritmo de anel divide sozinho uma única chave quente.'
      },
      changes: [
        'tenant=mega_corp dispara para 60% das escritas do cluster',
        'CPU do Shard 1 34% → 98%, latência p95 19 ms → 980 ms'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '98%' },
        skew: { label: 'DESEQUILÍBRIO', value: '60% no S1!' },
        remap: { label: 'CHAVES REMAP.', value: '0%' },
        latency: { label: 'P95 DA QUERY', value: '980 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: {
          label: 'Roteador\nShards',
          badge: '60% → mega_corp',
          bottomPill: 'hash(tenant_id)'
        },
        'shard-1': { badge: 'mega_corp quente!' }
      },
      edges: {
        'r-s1': '60% escritas'
      }
    },
    9: {
      shortLabel: 'Salt na chave',
      title: 'Aplique salt em chaves quentes (ou isole mega-tenants)',
      summary: [
        'Para chaves reconhecidamente quentes, adicione um sufixo de salt limitado (mega_corp#0 .. mega_corp#3) na escrita para espalhar o tráfego entre os shards.',
        'Leituras desse tenant consultam os 4 buckets e consolidam em memória, trocando um pequeno merge (+9 ms) para derrubar o Shard 1 de 98% para 37% de CPU.'
      ],
      callout: {
        label: 'Aplique salt só na lista quente',
        text: 'Mantenha tenants normais sem salt (leitura em 1 shard) e guarde apenas IDs quentes em uma config pequena — ou isole clientes gigantes em shards dedicados.'
      },
      changes: [
        'Sufixo de salt mega_corp#0..#3 na escrita de chave quente',
        'CPU máx 98% → 37%, latência p95 980 ms → 28 ms'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '37%' },
        skew: { label: 'DESEQUILÍBRIO', value: '< 4% uniforme' },
        remap: { label: 'BUCKETS SALT', value: '4 buckets' },
        latency: { label: 'P95 DA QUERY', value: '28 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: {
          label: 'Roteador\nShards',
          badge: 'salt na chave #0..#3',
          bottomPill: 'mega_corp + #rand(4)'
        },
        'salt-card': {
          label: 'Trade-off de Salt em Hot Key',
          cardLines: [
            'Escrita: mega_corp#rand(0..3)',
            'Leitura: busca 4 buckets + merge',
            'Chaves frias: sem salt (1 salto)'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Scatter-gather',
      title: 'Queries sem a chave de shard fazem fan-out para todos os shards',
      summary: [
        'Com a tabela particionada por user_id, uma query WHERE email = ? não sabe qual shard escolher — o roteador dispara para todos (scatter-gather) e espera o mais lento.',
        'JOINs cross-shard e transações ACID entre shards também somem; resolva buscas secundárias quentes com índice global de lookup ou projeção assíncrona.'
      ],
      callout: {
        label: 'Amplificação de latência de cauda',
        text: 'A latência do scatter-gather equivale a max(shard_0, ..., shard_N) — uma única pausa de GC em qualquer shard atrasa toda consulta distribuída.'
      },
      changes: [
        'Query sem shard key: WHERE email = ?',
        'Fan-out 3× em todos os shards, latência p95 28 ms → 340 ms'
      ],
      metrics: {
        'max-cpu': { label: 'CPU MÁX SHARD', value: '68%' },
        skew: { label: 'FAN-OUT QUERY', value: 'todos 3 shards' },
        remap: { label: 'ACID CROSS-SHARD', value: 'quebrado' },
        latency: { label: 'P95 DA QUERY', value: '340 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: {
          label: 'Roteador\nShards',
          badge: 'WHERE email = ?',
          bottomPill: 'scatter-gather + merge'
        },
        'shard-1': { badge: 'mais lento: 320 ms!' },
        'sg-card': {
          label: 'Evite Scatter-Gather',
          cardLines: [
            'Inclua shard_key em todo WHERE',
            'Colocalize filhos na mesma chave',
            'Índice global email → user_id'
          ]
        }
      },
      edges: {
        'r-s0': 'fan-out',
        'r-s1': 'trava o p95'
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Pratique: escale shards, quebre o módulo e dome hotspots',
      summary: [
        'Escale de 3 para 5 shards em Hash Módulo vs Anel Consistente + Vnodes para ver a tormenta de 75–80% de remapeamento cair para 1/N.',
        'Depois ative Hotspot Celebridade para fritar o Shard 1, ligue Salt na Chave para distribuir a carga e teste a amplificação de cauda de Queries Cross-Shard.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Escolha shard key de alta cardinalidade · use consistent hashing + 128–256 vnodes para escalar seguro · aplique salt ou isole chaves celebridade · evite scatter-gather com colocalização ou índices de lookup.'
      },
      metrics: {
        remap: { label: 'CHAVES REMAP.', value: '0% (base)' },
        'max-cpu': { label: 'CPU MÁX SHARD', value: '32%' },
        skew: { label: 'DESEQUILÍBRIO', value: '< 4% uniforme' },
        latency: { label: 'P95 DA QUERY', value: '16 ms' }
      },
      nodes: {
        users: { label: 'Escritores', bottomPill: '28k escritas/s' },
        router: { label: 'Roteador\nShards', bottomPill: 'anel · 150 vnodes' }
      }
    }
  },
  sandbox: {
    hint: 'Escale de 3 a 5 shards para comparar módulo vs anel de hash, dispare um hotspot celebridade, aplique salt nas chaves ou rode uma query cross-shard.',
    controls: {
      strategy: {
        label: 'Estratégia de Partição',
        options: {
          modulo: 'Hash Módulo (% N)',
          'consistent-ring': 'Anel Consistente (1 pt)',
          'ring-vnodes': 'Anel + Nós Virtuais'
        }
      },
      shards: { label: 'Número de Shards' },
      celebrityHotspot: { label: 'Hotspot Celebridade' },
      saltingEnabled: { label: 'Salt na Chave (#0..#3)' },
      crossShardQuery: { label: 'Query Cross-Shard' }
    },
    metricLabels: {
      remap: 'CHAVES REMAP.',
      'max-cpu': 'CPU MÁX SHARD',
      skew: 'DESEQUILÍBRIO',
      latency: 'P95 DA QUERY'
    },
    textMap: {
      Writers: 'Escritores',
      'Shard\nRouter': 'Roteador\nShards',
      '28k writes/s': '28k escritas/s',
      'ring · 150 vnodes': 'anel · 150 vnodes',
      'ring · 1 pt/node': 'anel · 1 pt/nó',
      'salted #0..#3': 'salt #0..#3',
      'scatter ALL shards': 'consulta TODOS shards',
      'key salted #0..#3': 'salt na chave #0..#3',
      'mega_corp hot!': 'mega_corp quente!',
      'reshard storm!': 'tormenta reshard!',
      'wide ring arc': 'arco largo no anel',
      'salted bucket': 'fatia com salt',
      'fan-out scan': 'scan distribuído',
      'new shard': 'novo shard',
      '0% (baseline)': '0% (base)',
      '75% storm!': '75% tormenta!',
      '80% storm!': '80% tormenta!',
      '60% on S1!': '60% no S1!',
      '22% uneven': '22% desigual',
      '< 4% even': '< 4% uniforme',
      ' keys moving!': ' chaves movendo!',
      ' keys moved': ' chaves movidas',
      ' spread': ' variação',
      migration: 'migração',
      scatter: 'fan-out'
    }
  }
};
