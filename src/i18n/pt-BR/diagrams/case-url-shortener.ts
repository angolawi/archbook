import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Escopo e conta',
      title: 'Dimensionamento rápido: leituras 100:1 e 3,5 trilhões de chaves Base62',
      summary: [
        'Comece toda entrevista de encurtador pelas contas: 100M de URLs/mês dá apenas ~40 escritas/s, enquanto uma proporção 100:1 gera ~4.000 redirecionamentos/s na média e 20k+ QPS em picos virais.',
        'Usar 7 caracteres Base62 (0–9, a–z, A–Z) produz 62⁷ = 3,52 trilhões de códigos únicos — quase 2.900 anos de folga a 100M de links/mês.'
      ],
      callout: {
        label: 'Abertura de entrevista',
        text: 'É um sistema extremamente orientado a leituras pontuais (~500 bytes/linha → ~3 TB em 5 anos). Projete geração rápida na escrita e redirecionamentos em cache abaixo de 10 ms.'
      },
      metrics: {
        writes: { label: 'ESCRITAS / SEG', value: '~40 / s' },
        reads: { label: 'LEITURAS (PICO)', value: '4k (20k pico)' },
        keyspace: { label: 'BASE62 (7 CH)', value: '3,52T chaves' },
        runway: { label: 'FOLGA CHAVES', value: '~2.900 anos' }
      },
      nodes: {
        'card-traffic': {
          label: 'Carga (100:1 L/E)',
          cardLines: [
            'Escritas: 100M/mês ≈ 40 req/s',
            'Leituras: 4.000/s méd. · 20k+ pico',
            'Dados 5 anos: 6B linhas ≈ 3 TB'
          ]
        },
        'card-base62': {
          label: 'Espaço Base62 (7 ch)',
          cardLines: [
            'Alfabeto: [0-9a-zA-Z] = 62 símbolos',
            '62⁷ = 3.521.614.606.208 chaves',
            'Folga: ~2.900 anos @ 100M/mês'
          ]
        },
        users: { label: 'Usuários', badge: '100:1 leituras', bottomPill: 'criar + clicar' },
        api: { label: 'API\nEncurt.', badge: 'código 7 ch', bottomPill: 'POST / GET' },
        db: { label: 'Banco\nURLs', badge: '~3 TB / 5 anos', bottomPill: 'code → long_url' }
      }
    },
    2: {
      shortLabel: 'MVP banco único',
      title: 'IDs SERIAL no Postgres vazam volume e jogam todo redirect no banco',
      summary: [
        'Nosso primeiro MVP usa uma API e uma tabela Postgres com IDs SERIAL convertidos em Base62 (/b, /c, /d). Fica pronto em uma hora, mas tem duas falhas graves.',
        'IDs sequenciais deixam concorrentes medirem seu volume diário e varrerem links privados — além de 100% dos redirecionamentos baterem num único banco primário.'
      ],
      callout: {
        label: 'Vazamento de negócio e segurança',
        text: 'Criar dois links com 24 h de diferença e subtrair seus IDs Base62 revela o volume exato da empresa — e permite enumerar links privados em sequência.'
      },
      changes: [
        'API única + chave primária SERIAL no Postgres',
        'Códigos sequenciais previsíveis (/a, /b, /c) vazam crescimento'
      ],
      metrics: {
        writes: { label: 'ESTILO CÓDIGO', value: 'Sequencial!' },
        reads: { label: 'ENUMERAÇÃO', value: 'Trivial' },
        keyspace: { label: 'REDIRECTS DB', value: '100% hits' },
        runway: { label: 'COLISÕES', value: '0%' }
      },
      nodes: {
        'card-leak': {
          label: 'Vazamento do SERIAL',
          cardLines: [
            'ID 1 → /b · ID 2 → /c · ID 3 → /d',
            'Concorrente subtrai IDs → volume diário!',
            'Links privados varridos em sequência'
          ]
        },
        users: { label: 'Usuários', badge: 'GET /b, /c, /d', bottomPill: 'IDs varríveis' },
        api: { label: 'API\nEncurt.', badge: 'Base62(SERIAL)', bottomPill: 'camada única' },
        db: { label: 'Postgres\nPrimário', badge: '100% tráfego', bottomPill: 'lock SERIAL' }
      }
    },
    3: {
      shortLabel: 'Colisão hash',
      title: 'Hashes MD5/SHA-256 truncados geram colisões e round-trips extras no DB',
      summary: [
        'Para esconder IDs sequenciais, times tentam aplicar SHA-256 na URL longa e pegar os 7 primeiros caracteres Base62. Isso quebra a previsibilidade, mas truncar hashes gera colisões.',
        'Toda escrita passa a exigir consulta prévia ou captura de erro UNIQUE, anexando um salt aleatório e repetindo a ida ao banco até achar uma chave livre.'
      ],
      callout: {
        label: 'Imposto do paradoxo do aniversário',
        text: 'Mesmo antes das colisões crescerem, truncar hash impõe um probe de índice extra ou loop de retry na escrita — e quebra quando dois usuários querem analytics próprios para a mesma URL.'
      },
      changes: [
        'SHA-256(longUrl) truncado para 7 caracteres Base62',
        'Checagens de colisão forçam lookup extra + retry com salt'
      ],
      metrics: {
        writes: { label: 'CAMINHO ESCR.', value: 'Lookup + Retry' },
        reads: { label: 'COLISÕES', value: 'Possíveis!' },
        keyspace: { label: 'PREVISÍVEL', value: 'Não (hash)' },
        runway: { label: 'QUERIES DB/W', value: '2–3x' }
      },
      nodes: {
        'card-collide': {
          label: 'Loop de Retry por Colisão',
          cardLines: [
            '1. SHA-256(url)[:7] → /a7K9m2P',
            '2. Conflito UNIQUE em código existente!',
            '3. Anexa salt e repete escrita no DB'
          ]
        },
        users: { label: 'Usuários', badge: 'POST /shorten', bottomPill: 'cauda p95 maior' },
        api: { label: 'API\nEncurt.', badge: 'SHA-256[:7]', bottomPill: 'loop retry salt' },
        db: { label: 'Postgres\nPrimário', badge: 'Conflito UNIQUE!', bottomPill: 'ler antes de gravar' }
      },
      edges: {
        'api-db': 'checa + retry'
      }
    },
    4: {
      shortLabel: 'Blocos+Base62',
      title: 'Blocos Hi-Lo + embaralhamento Feistel → Base62: zero colisões e zero locks',
      summary: [
        'Cada pod da API aluga um bloco disjunto de 10.000 IDs em RAM de um Alocador de Blocos (ex.: SEQUENCE do Postgres com INCREMENT BY 10000 ou etcd/ZooKeeper).',
        'Antes de codificar em Base62, o pod embaralha o inteiro com uma cifra Feistel/permutação reversível de 42 bits — garantindo zero colisões, zero locks entre pods e códigos opacos!'
      ],
      callout: {
        label: 'Por que entrevistadores adoram isso',
        text: 'Uma chamada ao alocador atende 10.000 criações em RAM (~100 ns). Se um pod cair no meio do bloco, perder alguns milhares de IDs entre 3,52 trilhões é totalmente irrelevante.'
      },
      changes: [
        'Alocador de Blocos entrega faixas de 10.000 IDs por pod',
        'Permutação Feistel reversível antes da codificação Base62',
        'Colisões: possíveis → 0% · round-trips de escrita no DB: 2–3x → 1'
      ],
      metrics: {
        writes: { label: 'ALOC. ID', value: 'RAM (bloco 10k)' },
        reads: { label: 'COLISÕES', value: '0% (bijetiva)' },
        keyspace: { label: 'PREVISÍVEL', value: 'Não (Feistel)' },
        runway: { label: 'QUERIES DB/W', value: '1 INSERT' }
      },
      nodes: {
        users: { label: 'Usuários', badge: 'POST /shorten', bottomPill: '40–200 escr./s' },
        'pod-a': { label: 'Pod API A', badge: 'RAM 10k..19,9k', bottomPill: 'Feistel → Base62' },
        'pod-b': { label: 'Pod API B', badge: 'RAM 20k..29,9k', bottomPill: '0 locks entre pods' },
        alloc: { label: 'Alocador\nBlocos', badge: 'blocos 10k IDs', bottomPill: '1 chamada / 10k' },
        db: { label: 'Postgres\nPrimário', badge: '0 colisões ✓', bottomPill: 'INSERT simples' }
      }
    },
    5: {
      shortLabel: 'Muro leituras',
      title: 'Um link viral bate 25.000 cliques/seg — CPU do Postgres trava em 98%',
      summary: [
        'A geração na escrita está resolvida, mas um único link de celebridade viraliza e dispara 25.000 GET /g7K2x9A por segundo direto no Postgres.',
        'Como 99% do tráfego são leituras nas mesmas chaves quentes, a CPU do banco satura em 98%, o pool HikariCP esgota e o p95 do redirect dispara para 900 ms.'
      ],
      callout: {
        label: 'Chaves quentes (Zipf)',
        text: 'O tráfego de encurtadores segue uma lei de potência extrema: o top 1–5% dos links ativos costuma concentrar mais de 80% de todos os redirecionamentos.'
      },
      changes: [
        'Pico viral: 4.000 → 25.000 redirecionamentos/s em links quentes',
        'CPU do Postgres travada em 98% · p95 de redirect → 900 ms'
      ],
      metrics: {
        p95: { label: 'P95 REDIRECT', value: '900 ms' },
        'db-load': { label: 'CPU POSTGRES', value: '98%' },
        reads: { label: 'TRÁFEGO', value: '25k / s' },
        hit: { label: 'ACER. CACHE', value: '0%' }
      },
      nodes: {
        users: { label: 'Tráfego\nViral', badge: '25k cliques/s!', bottomPill: '99% leituras' },
        api: { label: 'API\nRedirect', badge: 'esperando pool', bottomPill: 'p95: 900 ms' },
        db: { label: 'Postgres\nPrimário', badge: 'CPU travada!', bottomPill: '25k SELECT/s' }
      },
      edges: {
        'u-api': '25k/s GET',
        'api-db': '25k SELECT/s'
      }
    },
    6: {
      shortLabel: 'Redis + 301/302',
      title: 'Redis cache-aside derruba p95 para 6 ms — escolha HTTP 301 vs 302',
      summary: [
        'Colocar um Cluster Redis à frente do Postgres sharded absorve 97% dos redirecionamentos virais em < 1 ms — derrubando a CPU do DB de 98% para 12% e o p95 para 6 ms.',
        'Na camada HTTP, escolha conscientemente: 301 Moved Permanently cacheia no navegador para sempre (menor custo, cego para analytics), enquanto 302 Found volta ao servidor sempre (permite rastreio e edição).'
      ],
      callout: {
        label: 'Clássico de entrevista: 301 vs 302',
        text: 'Use 302 Found (ou 307) por padrão quando analytics, testes A/B ou revogação importam; reserve 301 apenas para links imutáveis onde economizar banda supera contar cliques.'
      },
      changes: [
        'Redis Cache-Aside (LRU) servindo 97% dos redirects em < 1 ms',
        'Postgres sharded recebe apenas 3% de misses frios (~750 req/s)',
        'p95 de redirect: 900 ms → 6 ms · CPU do DB: 98% → 12%'
      ],
      metrics: {
        p95: { label: 'P95 REDIRECT', value: '6 ms' },
        'db-load': { label: 'CPU POSTGRES', value: '12%' },
        hit: { label: 'HIT REDIS', value: '97%' },
        status: { label: 'STATUS HTTP', value: '302 vs 301' }
      },
      nodes: {
        users: { label: 'Browsers', badge: '302 rast. / 301 cache', bottomPill: '25k cliques/s' },
        api: { label: 'API\nRedirect', badge: 'p95: 6 ms ✓', bottomPill: 'cache-aside' },
        redis: { label: 'Cluster\nRedis', badge: '97% acerto ✓', bottomPill: '< 1 ms GET' },
        db: { label: 'Postgres\nSharded', badge: '3% misses', bottomPill: 'só 750 req/s' }
      },
      edges: {
        'api-redis': '97% hits',
        'api-db': '3% miss'
      }
    },
    7: {
      shortLabel: 'Enxurrada 404',
      title: 'Bots varrem códigos aleatórios de 7 chars — penetração de cache esmaga o DB',
      summary: [
        'Scrapers disparam 15.000 req/s buscando códigos inexistentes (/x9zQ1pA). Como nenhum deles existe no Redis, toda sonda gera cache miss.',
        'Todas as 15.000 consultas vazias atravessam o Redis e acertam o Postgres (cache penetration), jogando a CPU de volta a 95% e sufocando usuários reais.'
      ],
      callout: {
        label: 'Penetração de cache',
        text: 'Cache comum só acelera chaves que existem — um atacante varrendo códigos aleatórios transforma o Redis num túnel transparente direto para o banco de dados.'
      },
      changes: [
        'Scanner de bots sondando 15k/s códigos inexistentes',
        '100% de miss atravessa o Redis → CPU do Postgres dispara para 95%'
      ],
      metrics: {
        p95: { label: 'P95 REDIRECT', value: '540 ms' },
        'db-load': { label: 'CPU POSTGRES', value: '95%' },
        bots: { label: 'SONDAS 404', value: '15k / s' },
        shield: { label: 'ESCUDO BORDA', value: 'Nenhum!' }
      },
      nodes: {
        bots: { label: 'Scanner\nde Bots', badge: '15k/s aleat.!', bottomPill: '/x9zQ1pA → 404' },
        users: { label: 'Usuários\nReais', badge: '4k/s válidos', bottomPill: 'ficam lentos' },
        api: { label: 'API\nRedirect', badge: 'tempest. miss!', bottomPill: 'encaminha ao DB' },
        redis: { label: 'Cluster\nRedis', badge: '100% miss bots', bottomPill: 'chave ausente' },
        db: { label: 'Postgres\nSharded', badge: 'Penetração!', bottomPill: '15k SELECT vazio' }
      }
    },
    8: {
      shortLabel: 'Bloom + Limite',
      title: 'Filtro de Bloom + Token-Bucket barram 99% das sondas inválidas na borda',
      summary: [
        'Colocamos um Filtro de Bloom compacto (ou cache negativo de TTL curto) junto a um Rate Limiter Token-Bucket em Redis direto na Borda de Redirect.',
        'Se o Filtro de Bloom diz que o código de 7 caracteres nunca foi criado, a borda devolve HTTP 404 em < 1 ms sem tocar no Postgres; IPs abusivos levam HTTP 429.'
      ],
      callout: {
        label: 'Eficiência de memória',
        text: 'Um Filtro de Bloom para 1 bilhão de códigos curtos com 1% de falso positivo ocupa só ~1,2 GB de RAM (zero falsos negativos — links válidos nunca são bloqueados).'
      },
      changes: [
        'Filtro de Bloom na borda rejeita códigos inexistentes em < 1 ms',
        'Token-Bucket em Redis limita IPs de scanners abusivos (429)',
        'CPU Postgres: 95% → 11% · p95 de redirect: 540 ms → 5 ms'
      ],
      metrics: {
        p95: { label: 'P95 REDIRECT', value: '5 ms' },
        'db-load': { label: 'CPU POSTGRES', value: '11%' },
        bots: { label: 'BOTS BARRADOS', value: '99% (<1 ms)' },
        shield: { label: 'ESCUDO BORDA', value: 'Bloom + 429' }
      },
      nodes: {
        bots: { label: 'Scanner\nde Bots', badge: '404 / 429', bottomPill: 'barrado na borda' },
        users: { label: 'Usuários\nReais', badge: '5 ms rápido ✓', bottomPill: 'protegidos' },
        edge: { label: 'Escudo\nde Borda', badge: 'Bloom + 429', bottomPill: 'barra 99% <1ms' },
        redis: { label: 'Cluster\nRedis', badge: '97% hit válido', bottomPill: 'cache limpo' },
        db: { label: 'Postgres\nSharded', badge: 'Protegido ✓', bottomPill: 'só ~1% FP' }
      }
    },
    9: {
      shortLabel: 'Cliques sínc.',
      title: 'UPDATE clicks = clicks + 1 síncrono causa fila de row-lock em links virais',
      summary: [
        'Produto pede contagem de cliques, então uma implementação ingênua executa UPDATE urls SET clicks = clicks + 1 dentro do handler antes de devolver HTTP 302.',
        'Mesmo com o Redis resolvendo a URL em 1 ms, 25.000 redirecionamentos concorrentes brigam pelo mesmo row lock no Postgres — destruindo o p95 para 780 ms!'
      ],
      callout: {
        label: 'Nunca grave na rota quente de leitura',
        text: 'Colocar uma escrita síncrona no banco dentro de um redirect O(1) em cache transforma a leitura numa fila serializada de lock na mesma linha.'
      },
      changes: [
        'UPDATE urls SET clicks = clicks + 1 síncrono dentro do GET /:code',
        'Fila de row-lock na linha quente joga o p95 de redirect para 780 ms'
      ],
      metrics: {
        p95: { label: 'P95 REDIRECT', value: '780 ms' },
        'db-load': { label: 'CPU POSTGRES', value: '96%' },
        locks: { label: 'ROW LOCKS', value: 'Serializado!' },
        analytics: { label: 'ANALYTICS', value: '100% (lento)' }
      },
      nodes: {
        users: { label: 'Cliques\nVirais', badge: '25k/s mesma chave', bottomPill: '/g7K2x9A' },
        api: { label: 'API\nRedirect', badge: 'preso no LOCK!', bottomPill: 'p95: 780 ms' },
        redis: { label: 'Cluster\nRedis', badge: 'leitura 1 ms ✓', bottomPill: 'lookup rápido' },
        db: { label: 'Postgres\nPrimário', badge: 'Fila Row Lock!', bottomPill: 'UPDATE clicks+1' }
      },
      edges: {
        'api-redis': '1 ms GET',
        'api-db': 'UPDATE sínc.!'
      }
    },
    10: {
      shortLabel: 'Kafka cliques',
      title: 'Desacople cliques com Kafka: HTTP 302 em 4 ms + agregação em lote a cada 10 s',
      summary: [
        'Devolva HTTP 302 ao navegador em 4 ms via Redis e dispare um ClickEvent não bloqueante (código, timestamp, referrer, geo) para um tópico Kafka particionado por código.',
        'Um agregador de stream (Flink / Kafka Streams) consolida 250.000 cliques brutos num único incremento em lote por link a cada 10 segundos no ClickHouse/Postgres — zero row locks!'
      ],
      callout: {
        label: 'Analytics eventual vence',
        text: 'Usuários nunca notam 10 segundos de atraso num painel de cliques, mas desacoplar escritas elimina 99,9% da contenção de row-lock no caminho crítico do redirect.'
      },
      changes: [
        'Emissão não bloqueante de ClickEvent para tópico Kafka',
        'Agregador de stream grava lotes de 10 s no ClickHouse',
        'p95 de redirect: 780 ms → 4 ms · CPU do Postgres: 96% → 11%'
      ],
      metrics: {
        p95: { label: 'P95 REDIRECT', value: '4 ms' },
        'db-load': { label: 'CARGA DB', value: '11%' },
        analytics: { label: 'ANALYTICS', value: '99,9% (Assínc.)' },
        shield: { label: 'ESCUDO BORDA', value: 'Bloom Armado' }
      },
      nodes: {
        users: { label: 'Usuários', badge: '302 em 4 ms ✓', bottomPill: '25k cliques/s' },
        edge: { label: 'Borda\nRedirect', badge: 'Bloom + Limite', bottomPill: 'fire-and-forget' },
        redis: { label: 'Cluster\nRedis', badge: '97% acerto ✓', bottomPill: '< 1 ms GET' },
        db: { label: 'Postgres\nSharded', badge: 'Zero locks ✓', bottomPill: '750/s leit.' },
        kafka: { label: 'Kafka\nCliques', badge: 'não bloqueante', bottomPill: 'ClickEvent' },
        analytics: { label: 'Analytics\nem Lote', badge: 'lote 10s ✓', bottomPill: 'ClickHouse' }
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Simule escala do encurtador, 301 vs 302, ataque de bots e cliques assíncronos',
      summary: [
        'Teste cada trade-off ao vivo: alterne 302 vs 301 para ver o cache do navegador trocar precisão de analytics por menor QPS na origem, ou desligue Kafka assíncrono para provocar row-lock viral.',
        'Ative o Scanner 404 de 15k/s e ligue/desligue o Escudo Bloom + Limite para ver a penetração de cache derrubar o Postgres e se recuperar na hora.'
      ],
      callout: {
        label: 'Resumo para entrevista',
        text: 'Blocos Hi-Lo + Feistel Base62 para escritas sem colisão · Redis cache-aside + 302 para leituras rastreadas · Bloom + rate limit contra varreduras 404 · Kafka em lote para cliques.'
      },
      metrics: {
        p95: { label: 'P95 REDIRECT', value: '4 ms' },
        'db-load': { label: 'CARGA DB', value: '11%' },
        analytics: { label: 'PRECISÃO ANALYTICS', value: '99,9% (Assínc.)' },
        shield: { label: 'PROTEÇÃO BORDA', value: 'Bloom Armado' }
      },
      nodes: {
        users: { label: 'Usuários', badge: '302 cliques rast.', bottomPill: '25k/s origem' },
        edge: { label: 'Borda\nRedirect', badge: 'Bloom + Limite ON', bottomPill: 'p95: 4 ms' },
        redis: { label: 'Cluster\nRedis', badge: '97% acerto ✓', bottomPill: '< 1 ms GET' },
        db: { label: 'Postgres\nSharded', badge: 'Saudável ✓', bottomPill: '750/s leit.' },
        kafka: { label: 'Kafka\nCliques', badge: 'não bloqueante', bottomPill: 'ClickEvent' },
        analytics: { label: 'Analytics\nem Lote', badge: 'lote 10s ✓', bottomPill: 'ClickHouse' }
      }
    }
  },
  sandbox: {
    hint: 'Compare redirects 302 vs 301, alterne Redis e analytics assíncrono no Kafka, e dispare um ataque 404 de 15k/s com ou sem filtro de Bloom.',
    controls: {
      redirectCode: {
        label: 'Status Redirect',
        options: {
          '302-tracked': '302 Found (Rastreado)',
          '301-cached': '301 Permanente (Cache Browser)'
        }
      },
      cacheEnabled: {
        label: 'Redis Cache-Aside'
      },
      asyncAnalytics: {
        label: 'Cliques Assínc. Kafka'
      },
      botAttack: {
        label: 'Ataque 404 Bots (15k/s)'
      },
      bloomEnabled: {
        label: 'Escudo Bloom + Limite'
      }
    },
    metricLabels: {
      p95: 'P95 REDIRECT',
      'db-load': 'CARGA DB',
      analytics: 'PRECISÃO ANALYTICS',
      shield: 'PROTEÇÃO BORDA'
    },
    textMap: {
      // Metric values
      '~28% (301 blind)': '~28% (301 cego)',
      'Degraded (5xx)': 'Degradado (5xx)',
      '99.9% (Async)': '99,9% (Assínc.)',
      'Drops (Lock)': 'Perdas (Lock)',
      '100% (Locking)': '100% (Travado)',
      '99% Blocked': '99% Bloqueado',
      'Penetrated!': 'Penetrado!',
      'Bloom Armed': 'Bloom Armado',
      Unprotected: 'Desprotegido',
      // Node labels
      Users: 'Usuários',
      'Bot\nScanner': 'Scanner\nde Bots',
      'Redirect\nEdge': 'Borda\nRedirect',
      'Redis\nCluster': 'Cluster\nRedis',
      'Sharded\nPostgres': 'Postgres\nSharded',
      'Kafka\nClicks': 'Kafka\nCliques',
      'Batch\nAnalytics': 'Analytics\nem Lote',
      // Node badges
      '301 browser cache': 'cache 301 browser',
      '302 tracked clicks': '302 cliques rast.',
      '404/429 blocked': '404/429 bloqueado',
      '15k/s 404 flood!': '15k/s enxur. 404!',
      'Bloom + Rate ON': 'Bloom + Limite ON',
      'No Edge Filter': 'Sem Filtro Borda',
      'Cache OFF': 'Cache DESLIG.',
      '15k/s bot miss!': '15k/s miss bots!',
      '97% hit ✓': '97% acerto ✓',
      'Row Lock Queue!': 'Fila Row Lock!',
      'Penetration!': 'Penetração!',
      'Read Flood!': 'Enxurrada Leit.!',
      'Healthy ✓': 'Saudável ✓',
      'Async OFF': 'Assínc. DESLIG.',
      '72% clicks blind': '72% cliques cegos',
      'non-blocking': 'não bloqueante',
      Paused: 'Pausado',
      'Partial counts': 'Contagem parcial',
      '10s batch ✓': 'lote 10s ✓',
      // Node bottomPills
      '7.5k/s origin': '7,5k/s origem',
      '25k/s origin': '25k/s origem',
      'random 7-char': '7 chars aleat.',
      bypassed: 'ignorado',
      'sync clicks+1': 'sínc. clicks+1',
      unused: 'não usado',
      'sync in DB': 'sínc. no DB',
      // Dynamic fragment
      '/s reads': '/s leit.'
    }
  }
};
