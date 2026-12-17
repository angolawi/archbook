import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Escala do feed',
      title: '100M DAU e proporção 100:1 leitura/escrita ditam a arquitetura',
      summary: [
        'Cada um dos 100M de usuários ativos diários segue ~300 contas e abre o feed 10× por dia — cerca de 12k leituras/s na média e 60k leituras/s no pico.',
        'Como o feed é 100:1 voltado à leitura com SLO < 150 ms no p95, a decisão central é quando montar a timeline: na leitura ou na escrita.'
      ],
      callout: {
        label: 'Abertura de entrevista',
        text: 'Sempre declare a proporção leitura/escrita (100:1) e a assimetria de seguidores (normal 300 vs celebridade 40M) nos primeiros 3 minutos — eles guiam toda a arquitetura.'
      },
      metrics: {
        'read-p95': { label: 'ALVO P95', value: '< 150 ms' },
        'write-ops': { label: 'PICO LEITURAS', value: '60k req/s' },
        'redis-mem': { label: 'LEIT. : ESCR.', value: '100 : 1' },
        'page-ux': { label: 'MÉDIA SEGUIDOS', value: '300 contas' }
      },
      nodes: {
        'users-100m': {
          label: '100M DAU\nUsuários',
          badge: '10 abert./dia',
          bottomPill: '300 seguidos'
        },
        'feed-gw': {
          label: 'Gateway\nde Feed',
          badge: '60k pico/s',
          bottomPill: 'SLO < 150 ms'
        },
        'core-db': {
          label: 'DB Posts\n& Grafo',
          badge: 'razão 100:1',
          bottomPill: 'posts + arestas'
        },
        'scale-card': {
          label: 'Estimativa de Escala',
          cardLines: [
            '100M DAU × 10 aberturas = 1B leituras/dia (~12k/s)',
            'Pico noturno 5× → 60k leituras de feed/s',
            'Leitura 100:1 → otimize leituras < 150 ms!'
          ]
        }
      },
      edges: {
        'e-u-gw': '60k/s',
        'e-gw-db': '100:1 L/E'
      }
    },
    2: {
      shortLabel: 'Muro SQL JOIN',
      title: 'Fan-out na Leitura (Pull) derrete o Postgres a 60k leituras/s',
      summary: [
        'A abordagem ingênua roda SELECT posts WHERE author_id IN (300 seguidos) ORDER BY created_at DESC LIMIT 20 toda vez que alguém abre o app.',
        'Ordenar e mesclar 300 timelines por requisição explode I/O aleatório e CPU — empurrando a latência p95 do feed para 2,1 segundos no pico.'
      ],
      callout: {
        label: 'Por que Pull falha em escala',
        text: 'Você repete o mesmo sort-merge de 300 autores 60.000 vezes por segundo mesmo quando nenhum deles publicou nada novo.'
      },
      changes: [
        'Toda abertura de feed dispara um sort-merge SQL IN() de 300 autores',
        'CPU do Postgres satura em 98% → p95 do feed sobe para 2,1 s'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '2.100 ms!' },
        'write-ops': { label: 'CUSTO ESCRITA', value: '1 INSERT' },
        'redis-mem': { label: 'CPU DO BANCO', value: '98% saturada' },
        'page-ux': { label: 'VARRED./LEIT.', value: '300 timelines' }
      },
      nodes: {
        'reader-pull': {
          label: 'App do\nLeitor',
          badge: 'espera 2,1 s!',
          bottomPill: 'SLO violado'
        },
        'feed-svc-pull': {
          label: 'Serviço\nde Feed',
          badge: 'IN() 300 autores',
          bottomPill: 'pull na leitura'
        },
        'pg-pull': {
          label: 'Postgres\nDB Posts',
          meterDisplay: 'CPU 98%',
          badge: 'gargalo sort',
          bottomPill: '60k JOINs/s'
        },
        'sql-card': {
          label: 'Query Pull Cara (Por Abertura)',
          cardLines: [
            'SELECT * FROM posts WHERE author_id IN (...300 IDs)',
            'ORDER BY created_at DESC LIMIT 20',
            '60k/s × 300 timelines → Postgres derrete (2,1 s p95)!'
          ]
        }
      },
      edges: {
        'e-svc-pg': 'JOIN 300 IDs'
      }
    },
    3: {
      shortLabel: 'Fan-out escrita',
      title: 'Fan-out na Escrita (Push) pré-computa timelines no Redis',
      summary: [
        'Quando Bob (300 seguidores) publica um post, um Worker assíncrono do Kafka envia seu post_id para os Redis Sorted Sets de todos os 300 seguidores via ZADD feed:{uid} timestamp post_id.',
        'Abrir o feed agora faz zero SQL JOINs — apenas um ZREVRANGE O(log N) no Redis que responde em 12 ms!'
      ],
      callout: {
        label: 'Por que Sorted Sets (ZSET)?',
        text: 'O ZSET do Redis mantém os post_ids ordenados automaticamente por timestamp (ou Snowflake ID), entregando inserções O(log N) e leitura da página inicial em O(log N + 20).'
      },
      changes: [
        'Worker assíncrono no Kafka envia post_id aos 300 seguidores',
        'Timeline pré-computada em Redis Sorted Set por usuário (ZADD / ZREVRANGE)',
        'Latência de leitura do feed cai de 2.100 ms → 12 ms p95'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '12 ms!' },
        'write-ops': { label: 'FAN-OUT ESCR.', value: '300 ZADDs' },
        'redis-mem': { label: 'COMPLEX. LEIT.', value: 'O(log N)' },
        'page-ux': { label: 'SQL JOINS', value: '0 por leitura' }
      },
      nodes: {
        'bob-author': {
          label: 'Bob\n(300 seg)',
          badge: 'posta foto',
          bottomPill: 'usuário normal'
        },
        'kafka-push': {
          label: 'Kafka\nFan-out',
          meterDisplay: '300 ops',
          badge: 'worker assínc.',
          bottomPill: 'desacoplado'
        },
        'redis-zset': {
          label: 'Timelines\nRedis',
          badge: 'ZADD feed:{uid}',
          bottomPill: 'Sorted Set'
        },
        'follower-app': {
          label: 'App do\nSeguidor',
          badge: '12 ms p95 ✓',
          bottomPill: 'carga imediata'
        },
        'feed-svc-push': {
          label: 'Serviço\nde Feed',
          badge: 'ZREVRANGE 0 19',
          bottomPill: '0 SQL JOINs'
        }
      },
      edges: {
        'e-bob-kafka': 'evento post',
        'e-kafka-redis': '300 ZADDs',
        'e-svc-redis': 'ZREVRANGE 20'
      }
    },
    4: {
      shortLabel: 'Só guardar IDs',
      title: 'Guarde apenas (post_id, score) nas timelines e hidrate via MGET',
      summary: [
        'Nunca duplique o JSON completo, legendas ou mídias nas timelines de 300 seguidores — isso infla a RAM em 10× e deixa edições defasadas em todo lugar.',
        'Armazene só tuplas compactas de 16 bytes (post_id, score) limitadas aos 800 itens mais recentes via ZREMRANGEBYRANK, e hidrate os 20 IDs retornados num único MGET em lote.'
      ],
      callout: {
        label: 'Conta de memória',
        text: '800 IDs × ~24 B ≈ 19 KB por usuário ativo em vez de 2+ MB de JSON duplicado — e edições ou exclusões passam a valer na hora da hidratação.'
      },
      changes: [
        'Redis ZSET guarda apenas (post_id, timestamp), limitado a 800 itens',
        'MGET em lote hidrata corpos dos posts e perfis de autores na leitura'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '18 ms' },
        'write-ops': { label: 'TAMANHO ITEM', value: '16 B (só ID)' },
        'redis-mem': { label: 'LIMITE TIMELINE', value: '800 IDs máx.' },
        'page-ux': { label: 'HIDRATAÇÃO', value: '1× MGET (20)' }
      },
      nodes: {
        'bob-s4': {
          label: 'Bob\n(300 seg)',
          badge: 'salva 1× corpo',
          bottomPill: 'sem duplicação'
        },
        'kafka-s4': {
          label: 'Kafka\nFan-out',
          badge: 'apenas IDs',
          bottomPill: 'ZREMRANGEBYRANK'
        },
        'redis-ids': {
          label: 'Sets IDs\nRedis',
          meterDisplay: '19 KB',
          badge: 'limite 800 IDs',
          bottomPill: '(post_id, ts)'
        },
        'reader-s4': {
          label: 'App do\nSeguidor',
          badge: '18 ms p95 ✓',
          bottomPill: 'edições novas'
        },
        'svc-s4': {
          label: 'Serviço\nde Feed',
          badge: 'hidrata MGET',
          bottomPill: '20 IDs → JSON'
        },
        'post-cache': {
          label: 'Cache Post\n& Perfil',
          badge: '1× cópia JSON',
          bottomPill: 'MGET em lote'
        }
      },
      edges: {
        'e-s4-kr': 'ID + poda 800',
        'e-s4-sr': '20 IDs',
        'e-s4-sp': 'MGET 20'
      }
    },
    5: {
      shortLabel: 'Efeito celeb.',
      title: 'Um post de celebridade (40M seguidores) gera tempestade de escrita',
      summary: [
        'O Fan-out na Escrita puro colapsa no instante em que uma mega-conta com 40 milhões de seguidores publica uma única foto.',
        'Enfileirar 40 milhões de ZADDs no Redis satura os workers do Kafka por 12 minutos — atrasando os posts de todos os usuários comuns atrás de uma única hotkey!'
      ],
      callout: {
        label: 'O problema da hotkey',
        text: 'Grafos sociais seguem lei de potência severa: 0,01% das contas geram a maioria das escritas de fan-out e sufocam toda a frota de workers.'
      },
      changes: [
        '1 post de celebridade explode em 40.000.000 de ZADDs no Redis',
        'Lag do Kafka sobe para 12 minutos — posts normais ficam presos'
      ],
      metrics: {
        'read-p95': { label: 'ATRASO ENTREGA', value: '12 min!' },
        'write-ops': { label: 'FAN-OUT ESCR.', value: '40M ZADDs!' },
        'redis-mem': { label: 'WORKERS KAFKA', value: '99% travados' },
        'page-ux': { label: 'POSTS NORMAIS', value: 'Sufocados!' }
      },
      nodes: {
        'celeb-s5': {
          label: 'Celebrid.\n(40M seg)',
          badge: '1 foto nova!',
          bottomPill: '40M seguidores'
        },
        'kafka-s5': {
          label: 'Kafka\nFan-out',
          meterDisplay: '12m lag',
          badge: '40M na fila!',
          bottomPill: 'workers travados'
        },
        'redis-s5': {
          label: 'Timelines\nRedis',
          meterDisplay: '98%',
          badge: '40M ZADDs!',
          bottomPill: 'enxurrada hotkey'
        },
        'normal-s5': {
          label: 'Usuários\nNormais',
          badge: 'posts presos!',
          bottomPill: 'espera 12m'
        },
        'svc-s5': {
          label: 'Serviço\nde Feed',
          badge: 'feeds atrasados',
          bottomPill: 'fila entupida'
        }
      },
      edges: {
        'e-s5-ck': '1 → 40M',
        'e-s5-kr': '40M ZADDs!',
        'e-s5-nk': 'bloqueado'
      }
    },
    6: {
      shortLabel: 'Fan-out híbrido',
      title: 'Fan-out Híbrido: push para normais, pull + merge para celebridades',
      summary: [
        'Twitter e Instagram resolvem a bomba de hotkey com Fan-out Híbrido: contas abaixo de ~50k seguidores continuam com push na escrita nas timelines Redis.',
        'Mega-contas recebem a flag celebridade (0 escritas de fan-out); seus posts recentes ficam num pequeno bucket em cache e são mesclados na leitura em ~38 ms!'
      ],
      callout: {
        label: 'O melhor dos dois mundos',
        text: 'A maioria dos usuários segue apenas 5–15 celebridades; buscar 10 listas pequenas em cache e fazer k-way merge com a timeline Redis pré-computada custa < 15 ms.'
      },
      changes: [
        'Limiar de celebridade (> 50k seguidores) pula fan-out na escrita',
        'Bucket de Celebridade em cache recebe apenas 1 escrita por post',
        'Feed Merger combina Redis pré-enviado + pull de celebridades na leitura'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '38 ms' },
        'write-ops': { label: 'ESCRITA CELEB.', value: '1 escrita só!' },
        'redis-mem': { label: 'LAG DO KAFKA', value: '< 100 ms ✓' },
        'page-ux': { label: 'ESTRATÉGIA', value: 'Híbrido P+P' }
      },
      nodes: {
        'normal-s6': {
          label: 'Normal\n(<50k seg)',
          badge: 'via push',
          bottomPill: '300 ZADDs'
        },
        'kafka-s6': {
          label: 'Kafka\nFan-out',
          meterDisplay: '<100ms',
          badge: 'pula celebs. ✓',
          bottomPill: 'zero tempest.'
        },
        'redis-s6': {
          label: 'Timelines\nRedis',
          badge: 'IDs enviados',
          bottomPill: 'posts normais'
        },
        'celeb-s6': {
          label: 'Celebrid.\n(40M seg)',
          badge: '1 escrita só!',
          bottomPill: 'sem fan-out'
        },
        'celeb-bucket-s6': {
          label: 'Bucket\nCeleb.',
          badge: 'set quente curto',
          bottomPill: 'pull na leitura'
        },
        'merger-s6': {
          label: 'Merger\nde Feed',
          badge: '38 ms p95 ✓',
          bottomPill: 'push + pull'
        }
      },
      edges: {
        'e-s6-kr': 'push',
        'e-s6-cb': '1 escrita',
        'e-s6-rm': 'IDs enviados',
        'e-s6-bm': 'pull celeb.'
      }
    },
    7: {
      shortLabel: 'Ranqueamento',
      title: 'Mescle 200 candidatos, filtre bloqueios e ranqueie top 20 com ML',
      summary: [
        'O merge cronológico é só a etapa 1. Feeds modernos reúnem ~200 post_ids candidatos (pré-enviados + celebridades seguidas) e removem silenciados, bloqueados e já vistos.',
        'Um Serviço de Ranqueamento ML leve pontua esses 200 candidatos por afinidade, recência e engajamento — devolvendo o top 20 dentro do orçamento < 150 ms.'
      ],
      callout: {
        label: 'Por que 200 → 20?',
        text: 'Rodar ML em 100k posts por requisição é inviável; limitar a 200 candidatos frescos mantém a inferência abaixo de 25 ms com fallback cronológico elegante em caso de timeout.'
      },
      changes: [
        'Filtro de Candidatos remove IDs silenciados, bloqueados e vistos (pool 200)',
        'Serviço de Ranqueamento ML pontua 200 → devolve top 20 (~62 ms totais)'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA TOTAL', value: '62 ms' },
        'write-ops': { label: 'CANDIDATOS', value: '200 → 20' },
        'redis-mem': { label: 'ORÇAMENTO ML', value: '24 ms p95' },
        'page-ux': { label: 'FALLBACK', value: 'Cronológico' }
      },
      nodes: {
        'redis-s7': {
          label: 'Timelines\nRedis',
          badge: '150 IDs push',
          bottomPill: 'pool normal'
        },
        'celeb-s7': {
          label: 'Bucket\nCeleb.',
          badge: '50 IDs pull',
          bottomPill: 'pool celeb.'
        },
        'filter-s7': {
          label: 'Filtro de\nCandid.',
          badge: '200 IDs limpos',
          bottomPill: 'mutes/bloqueios'
        },
        'ml-rank': {
          label: 'Serviço\nML Rank',
          meterDisplay: '24 ms',
          badge: 'pontua 200',
          bottomPill: 'afinid. + idade'
        },
        'reader-s7': {
          label: 'App do\nLeitor',
          badge: 'top 20 feed ✓',
          bottomPill: '62 ms totais'
        }
      },
      edges: {
        'e-s7-fm': '200 IDs',
        'e-s7-mr': 'top 20'
      }
    },
    8: {
      shortLabel: 'Deriva OFFSET',
      title: 'Paginação com OFFSET duplica posts e degrada em scroll profundo',
      summary: [
        'Paginar um feed vivo com LIMIT 20 OFFSET 20 quebra na hora: se 3 novos posts chegarem no topo enquanto você lê a página 1, a página 2 desloca e repete 3 posts já vistos!',
        'Pior: descer até OFFSET 5000 força Postgres ou Redis a varrer e descartar 5.000 registros antes de devolver 20.'
      ],
      callout: {
        label: 'Nunca use OFFSET em stream vivo',
        text: 'OFFSET conta linhas a partir do topo móvel do feed — toda inserção desloca as páginas seguintes e transforma scroll profundo em trabalho O(N) desperdiçado.'
      },
      changes: [
        '3 posts novos chegam no topo → OFFSET 20 repete 3 itens já vistos',
        'OFFSET 5000 profundo varre 5.020 entradas (desperdício O(N) de CPU)'
      ],
      metrics: {
        'read-p95': { label: 'OFFSET 5000', value: 'Varred. O(N)!' },
        'write-ops': { label: 'BUG PÁGINA 2', value: '3 duplicados!' },
        'redis-mem': { label: 'DESCARTADAS', value: '5.000 linhas' },
        'page-ux': { label: 'UX DE SCROLL', value: 'Quebrada!' }
      },
      nodes: {
        'reader-s8': {
          label: 'Leitor em\nScroll',
          badge: '3 dupes vistos!',
          bottomPill: 'OFFSET 20'
        },
        'api-s8': {
          label: 'API de\nFeed',
          badge: 'página desloc.',
          bottomPill: 'topo móvel'
        },
        'store-s8': {
          label: 'Armazen.\nTimeline',
          meterDisplay: '88%',
          badge: 'varre 5020 lin.',
          bottomPill: 'pulo O(N)'
        },
        'drift-card': {
          label: 'Por que OFFSET Quebra Feeds Vivos',
          cardLines: [
            'Página 1 lê posts [#1..#20] durante o scroll',
            '+3 posts chegam no topo → #18..#20 descem p/ 21..23',
            'Página 2 (OFFSET 20) repete #18, #19 e #20!'
          ]
        }
      },
      edges: {
        'e-s8-as': 'OFFSET 5000'
      }
    },
    9: {
      shortLabel: 'Cursor estável',
      title: 'Paginação por Cursor / Keyset mantém O(log N) com zero deriva',
      summary: [
        'Envie o timestamp ou Snowflake ID do último post visto como cursor opaco: WHERE post_id < :lastCursor LIMIT 20 no SQL, ou ZREVRANGEBYSCORE feed:{uid} (lastScore -inf LIMIT 0 20 no Redis.',
        'O índice salta direto para a âncora do cursor em O(log N) — zero itens duplicados ou pulados mesmo com milhares de novos posts chegando no topo!'
      ],
      callout: {
        label: 'Desempate importa',
        text: 'Codifique (timestamp, post_id) juntos — ou use um Snowflake ID de 64 bits ordenado no tempo — para que dois posts no mesmo milissegundo nunca sejam pulados.'
      },
      changes: [
        'Removida paginação por OFFSET em feeds ao vivo',
        'Busca por cursor/keyset (ZREVRANGEBYSCORE / WHERE post_id < :cursor)',
        'Scroll profundo cai de varredura O(N) → busca em índice O(log N)'
      ],
      metrics: {
        'read-p95': { label: 'SCROLL PROF.', value: 'Busca O(log N)' },
        'write-ops': { label: 'DUPLICADOS', value: '0 itens ✓' },
        'redis-mem': { label: 'LINHAS PERD.', value: '0 varridas' },
        'page-ux': { label: 'UX DE SCROLL', value: 'Cursor exato ✓' }
      },
      nodes: {
        'reader-s9': {
          label: 'Leitor em\nScroll',
          badge: '0 dupes ✓',
          bottomPill: 'cursor=p891'
        },
        'api-s9': {
          label: 'API de\nFeed',
          badge: 'busca keyset',
          bottomPill: 'âncora estável'
        },
        'store-s9': {
          label: 'Índice\nRedis / DB',
          meterDisplay: '14%',
          badge: 'ZREVRANGEBYSCORE',
          bottomPill: '0 varred. inútil'
        },
        'cursor-card': {
          label: 'Paginação por Cursor / Keyset',
          cardLines: [
            'SQL: WHERE post_id < :lastCursor ORDER BY post_id DESC LIMIT 20',
            'Redis: ZREVRANGEBYSCORE feed:{uid} (score -inf LIMIT 0 20',
            'Zero duplicados ou pulos sob escritas ao vivo ✓'
          ]
        }
      },
      edges: {
        'e-s9-ra': 'cursor=p891',
        'e-s9-as': 'score < cursor'
      }
    },
    10: {
      shortLabel: 'Poda inativos',
      title: 'Pule usuários inativos no fan-out e reconstrua sob demanda',
      summary: [
        'Em grandes redes sociais, 50–65% das contas cadastradas não abrem o app há mais de 30 dias. Empurrar timelines Redis para contas dormentes desperdiça terabytes de RAM e CPU.',
        'Os workers consultam um filtro compacto de ativos (last_seen < 30d) e pulam inativos; se um usuário dormente voltar, o Backfill Loader reconstrói seu feed sob demanda.'
      ],
      callout: {
        label: 'Alavanca real de custo',
        text: 'Combinar limite de 800 IDs + poda de inativos > 30 dias + TTLs no Redis costuma cortar a conta de RAM do cluster de timelines em 60–70% sem afetar usuários ativos.'
      },
      changes: [
        'Filtro de usuários ativos (last_seen < 30d) controla escritas do Kafka',
        'Backfill Loader aquece o cache sob demanda se um inativo retornar',
        'RAM de timelines no Redis cai ~60% (3,0 TB → 1,2 TB)'
      ],
      metrics: {
        'read-p95': { label: 'LEITURA ATIVO', value: '38 ms' },
        'write-ops': { label: 'FAN-OUT POUP.', value: '-60% escritas' },
        'redis-mem': { label: 'RAM DO REDIS', value: '1,2 TB (-60%)' },
        'page-ux': { label: 'RETORNO INAT.', value: '1× backfill' }
      },
      nodes: {
        'kafka-s10': {
          label: 'Kafka\nFan-out',
          badge: 'checa ativos',
          bottomPill: 'filtro 30d'
        },
        'active-s10': {
          label: 'Filtro\nAtivos',
          badge: 'last_seen < 30d',
          bottomPill: '40% ativos'
        },
        'redis-s10': {
          label: 'Timelines\nRedis',
          meterDisplay: '1,2 TB',
          badge: 'só ativos ✓',
          bottomPill: 'TTL 30 dias'
        },
        'dormant-s10': {
          label: 'Dormente\n(>30d)',
          badge: 'pulado na escr.',
          bottomPill: '0 RAM Redis'
        },
        'backfill-s10': {
          label: 'Loader\nBackfill',
          badge: 'sob demanda',
          bottomPill: 'reconstrói 1×'
        },
        'postdb-s10': {
          label: 'DB Posts\n& Grafo',
          badge: 'fonte de verdade',
          bottomPill: 'pull frio'
        }
      },
      edges: {
        'e-s10-ar': 'ativo → ZADD',
        'e-s10-db': 'retorna',
        'e-s10-bp': 'pull 1×',
        'e-s10-br': 'aquece cache'
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Simule fan-out Pull, Push e Híbrido sob carga de celebridades',
      summary: [
        'Alterne entre Pull-Only, Push-Only e Híbrido para um usuário normal (300 seguidores) vs celebridade (40M) e veja lag do Kafka, RAM do Redis e p95 reagirem ao vivo.',
        'Teste paginação OFFSET vs Cursor e a poda de inativos (>30d) para visualizar lado a lado todos os trade-offs de uma entrevista sênior de news feed.'
      ],
      callout: {
        label: 'Checklist de entrevista',
        text: '100:1 leitura/escrita → Fan-out híbrido (push normal, pull celeb.) · guarde só IDs (cap 800) + hidrata MGET · ML rank 200 → 20 · cursor estável · pode inativos >30d.'
      },
      metrics: {
        'read-p95': { label: 'LEITURA P95', value: '38 ms' },
        'write-ops': { label: 'OPS FAN-OUT', value: '1 escrita bucket' },
        'redis-mem': { label: 'MEMÓRIA REDIS', value: '1,2 TB (podado)' },
        'page-ux': { label: 'UX PAGINAÇÃO', value: 'O(log N) exato ✓' }
      },
      nodes: {
        'sb-author': {
          label: 'Celebrid.\n(40M seg)',
          badge: 'sem fan-out ✓',
          bottomPill: 'flag pull'
        },
        'sb-kafka': {
          label: 'Kafka\nFan-out',
          meterDisplay: '14%',
          badge: '0 ops celeb.',
          bottomPill: 'pula >30d'
        },
        'sb-redis': {
          label: 'Timelines\nRedis',
          meterDisplay: '1,2 TB',
          badge: 'IDs enviados',
          bottomPill: 'limite 800 IDs'
        },
        'sb-reader': {
          label: 'Leitores\ndo Feed',
          badge: '38 ms p95 ✓',
          bottomPill: 'busca cursor'
        },
        'sb-api': {
          label: 'Serviço\nde Feed',
          badge: 'merge push+pull',
          bottomPill: 'ZREVRANGEBYSCORE'
        },
        'sb-storage': {
          label: 'Bucket\nCeleb.',
          badge: 'lido sob demanda',
          bottomPill: 'set quente curto'
        }
      },
      edges: {
        'e-author-celeb': '1 escrita bucket',
        'e-api-redis': 'IDs enviados',
        'e-api-celeb': 'pull celeb.'
      }
    }
  },
  sandbox: {
    hint: 'Compare fan-out Pull-Only, Push-Only e Híbrido para um usuário normal vs celebridade de 40M, além de paginação Cursor vs OFFSET e poda de inativos.',
    controls: {
      fanoutModel: {
        label: 'Modelo Fan-out',
        options: {
          'pull-only': 'Apenas Pull (Leitura)',
          'push-only': 'Apenas Push (Escrita)',
          hybrid: 'Híbrido (Push + Pull)'
        }
      },
      authorType: {
        label: 'Conta do Autor',
        options: {
          'normal-300': 'Normal (300 seguidores)',
          'celeb-40m': 'Celebridade (40M seguidores)'
        }
      },
      pagination: {
        label: 'Paginação',
        options: {
          offset: 'OFFSET (Legado)',
          cursor: 'Cursor / Keyset'
        }
      },
      skipInactive: {
        label: 'Pular Inativos (>30d)'
      }
    },
    metricLabels: {
      'read-p95': 'LEITURA P95',
      'write-ops': 'OPS FAN-OUT',
      'redis-mem': 'MEMÓRIA REDIS',
      'page-ux': 'UX PAGINAÇÃO'
    },
    textMap: {
      // Node labels
      'Celebrity\n(40M flw)': 'Celebrid.\n(40M seg)',
      'Normal\n(300 flw)': 'Normal\n(300 seg)',
      'Redis\nTimelines': 'Timelines\nRedis',
      'Feed\nReaders': 'Leitores\ndo Feed',
      'Feed\nService': 'Serviço\nde Feed',
      'Postgres\nPosts DB': 'Postgres\nDB Posts',
      'Post &\nUser DB': 'DB Posts\n& Perfis',
      'Celeb\nBucket': 'Bucket\nCeleb.',
      // Metric values
      '2,100 ms': '2.100 ms',
      '1,650 ms': '1.650 ms',
      '1 DB write': '1 escrita DB',
      'Dupes + slow': 'Dupes + lento',
      'Stable (DB slow)': 'Estável (DB lento)',
      '1.2 TB (trimmed)': '1,2 TB (podado)',
      '3.0 TB (all users)': '3,0 TB (todos)',
      '68 ms (lagged)': '68 ms (atrasado)',
      '16 ms (stale!)': '16 ms (defasado!)',
      'Dupes + lag': 'Dupes + atraso',
      'Stable (lagged)': 'Estável (atraso)',
      'Dupes on insert': 'Dupes em inserção',
      'O(log N) exact ✓': 'O(log N) exato ✓',
      '1 bucket write': '1 escrita bucket',
      // Badges, pills, meters & edge labels
      'fast write': 'escrita rápida',
      bypassed: 'ignorado',
      'no push': 'sem push',
      unused: 'sem uso',
      'dupes + 2.1s!': 'dupes + 2,1s!',
      '1.65s wait!': 'espera 1,65s!',
      'OFFSET scan': 'varredura OFFSET',
      'cursor seek': 'busca cursor',
      '300-way IN()': 'IN() 300 autores',
      'pull on read': 'pull na leitura',
      '1.2 TB': '1,2 TB',
      '3.0 TB': '3,0 TB',
      '60k reads/s': '60k leituras/s',
      '300-ID JOIN': 'JOIN 300 IDs',
      'hotkey bomb!': 'bomba hotkey!',
      'posts photo': 'posta foto',
      '40M push': 'push 40M',
      'push all': 'push p/ todos',
      '5m lag': 'lag 5m',
      '12m lag': 'lag 12m',
      'active only': 'só ativos',
      'all users': 'todos usuários',
      'skips >30d': 'pula >30d',
      'pushes idle': 'envia inativos',
      'write storm': 'temp. escrita',
      '60% RAM saved': '1,2 TB',
      'idle bloat': 'inchaço inativos',
      'cap 800 IDs': 'limite 800 IDs',
      'page 2 dupes!': 'dupes pág. 2!',
      'feed delayed!': 'feed atrasado!',
      'OFFSET drift': 'deriva OFFSET',
      'MGET hydrate': 'hidrata MGET',
      '1× JSON copy': '1× cópia JSON',
      'no fan-out ✓': 'sem fan-out ✓',
      'push path ✓': 'via push ✓',
      'pull flag': 'flag pull',
      '< 50k flw': '< 50k seg.',
      'celeb skipped': 'celeb. pulada',
      '0 celeb ops': '0 ops celeb.',
      'pushed IDs': 'IDs enviados',
      'push+pull merge': 'merge push+pull',
      'pulled on read': 'lido sob demanda',
      'small hot set': 'set quente curto',
      'pull celeb': 'pull celeb.',
      'merge celebs': 'merge celebs.'
    }
  }
};
