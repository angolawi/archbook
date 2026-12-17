import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Banco frita',
      title: 'Cada leitura de produto bate direto no Postgres',
      summary: [
        'A 8.000 visualizações de produto por segundo, cada requisição sai do Spring Boot direto para o Postgres.',
        'I/O de disco e planejamento de queries empurram o Postgres para 92% de CPU e elevam a latência p95 para 460 ms.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Escalar a camada stateless da API só aumenta a pressão no pool de conexões do banco de dados atrás dela.'
      },
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '460 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '0%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '92%' },
        freshness: { label: 'ESTADO DADOS', value: 'atualizado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        db: { badge: '41 na fila' }
      }
    },
    2: {
      shortLabel: 'Mesmos dados',
      title: 'Quase todo o tráfego pede as mesmas poucas linhas',
      summary: [
        'Cargas reais de leitura seguem uma distribuição de lei de potência (Zipf): os 10% de itens mais populares absorvem cerca de 85% das queries.',
        'O Postgres executa joins idênticos milhares de vezes por segundo para dados que quase nunca mudam.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Caching compensa sempre que a frequência de leitura supera muito a de escrita em um subconjunto quente de chaves.'
      },
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '460 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '0%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '92%' },
        freshness: { label: 'ESTADO DADOS', value: 'atualizado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        db: { badge: 'mesmos 10% SKUs' },
        'skew-card': {
          label: 'Distribuição de Leituras',
          cardLines: [
            'Top 1% SKUs  → 50% do tráfego',
            'Top 10% SKUs → 85% do tráfego',
            'Cauda longa  → 15% do tráfego'
          ]
        }
      }
    },
    3: {
      shortLabel: 'Add Redis',
      title: 'Adicione Redis com o padrão cache-aside',
      summary: [
        'O Spring Boot consulta o Redis em memória (~1 ms) antes de tocar no Postgres.',
        'Em caso de miss, a API consulta o Postgres, grava o DTO serializado no Redis com um TTL e retorna o resultado — derrubando a CPU do banco de 92% para 24%.'
      ],
      callout: {
        label: 'Por que cache-aside?',
        text: 'Apenas chaves realmente pedidas consomem RAM, e se o Redis reiniciar a aplicação ainda faz fallback para o Postgres em vez de falhar.'
      },
      changes: [
        'Cache Redis em memória',
        'Hit rate 0% → 80%, CPU do banco 92% → 24%',
        'Latência p95 460 ms → 42 ms'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '42 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '80%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '24%' },
        freshness: { label: 'ESTADO DADOS', value: 'atualizado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        app: { bottomPill: 'cache-aside' },
        cache: { badge: '80% hits · 1 ms' }
      },
      edges: {
        'app-db': '20% misses'
      }
    },
    4: {
      shortLabel: 'Hit rate',
      title: 'Pequenos ganhos de hit rate derrubam a carga do banco',
      summary: [
        'Como um miss no banco custa ~20× mais que um hit no Redis, subir o hit rate de 80% para 95% corta o tráfego no banco em 75%.',
        'Dimensionar a memória do Redis para o working set ativo e ajustar TTLs reduz a CPU do banco para 8%.'
      ],
      callout: {
        label: 'Conta rápida',
        text: 'Ir de 80% para 95% reduz a taxa de miss de 20% para 5% — quatro vezes menos queries chegando ao Postgres.'
      },
      changes: [
        'Hit rate 80% → 95%',
        'CPU do banco 24% → 8%, latência p95 → 24 ms'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '24 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '95%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '8%' },
        freshness: { label: 'ESTADO DADOS', value: 'atualizado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        app: { bottomPill: 'cache-aside' },
        cache: { badge: '95% hits' },
        'math-card': {
          label: 'Custo Médio de Leitura',
          cardLines: [
            'Hit Redis ≈ 1 ms · Banco ≈ 20 ms',
            '80% hits: 0,8×1 + 0,2×20 = 4,8 ms',
            '95% hits: 0,95×1 + 0,05×20 = 2,0 ms'
          ]
        }
      },
      edges: {
        'app-db': '5% misses'
      }
    },
    5: {
      shortLabel: 'Dado obsoleto',
      title: 'O preço mudou, mas o Redis não acompanhou',
      summary: [
        'Um lojista atualiza o SKU #42 no Postgres de $49 para $39, mas o Redis continua segurando a entrada em cache com $49.',
        'Até a chave expirar ou ser removida, 95% dos compradores veem o preço errado.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Caching troca consistência estrita por velocidade — você precisa decidir quanto dado obsoleto (staleness) o domínio tolera.'
      },
      changes: [
        'Postgres atualizado para $39, Redis ainda serve $49',
        'Estado dos dados: atualizado → obsoleto'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '24 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '95%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '8%' },
        freshness: { label: 'ESTADO DADOS', value: 'obsoleto' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        cache: { badge: 'sku:42 = $49 (velho)' },
        db: { badge: 'sku:42 = $39' }
      }
    },
    6: {
      shortLabel: 'Invalidar',
      title: 'Delete na escrita e proteja com TTL',
      summary: [
        'Após commitar o novo preço no Postgres, o fluxo de escrita executa DEL sku:42 no Redis (@CacheEvict) em vez de disputar para sobrescrevê-lo.',
        'Toda entrada também carrega um TTL limitado (ex.: 5 minutos + jitter aleatório) como rede de segurança caso algum delete se perca.'
      ],
      callout: {
        label: 'Por que deletar em vez de atualizar?',
        text: 'Duas escritas concorrentes podem sobrescrever o Redis fora de ordem; deletar força o próximo leitor a carregar a linha mais recente de forma limpa.'
      },
      changes: [
        'DEL sku:42 após commit no DB + TTL de 5m',
        'Estado dos dados: obsoleto → atualizado'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '26 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '94%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '9%' },
        freshness: { label: 'ESTADO DADOS', value: 'atualizado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        app: { bottomPill: 'grava DB → DEL chave' },
        cache: { badge: 'DEL sku:42 · TTL 5m' },
        db: { badge: 'sku:42 = $39' }
      },
      edges: {
        'app-cache': 'DEL + recarga'
      }
    },
    7: {
      shortLabel: 'Eviction',
      title: 'Quando a RAM enche, escolha o que descartar',
      summary: [
        'Memória é finita — quando o Redis atinge maxmemory, precisa remover chaves para admitir novas entradas.',
        'LRU descarta as entradas usadas há mais tempo, enquanto LFU rastreia frequência de acesso para que um scan pontual em lote não expulse suas hot keys.'
      ],
      callout: {
        label: 'Configuração Redis',
        text: 'Use allkeys-lfu para caches de leitura desbalanceados e reserve volatile-lru quando houver chaves sem TTL que nunca podem ser removidas.'
      },
      changes: ['Memória do Redis em 94% — eviction ativa (LFU)'],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '30 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '91%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '12%' },
        freshness: { label: 'RAM REDIS', value: '94% (LFU)' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        cache: { badge: 'descartando frias' },
        'evict-card': {
          label: 'Política de Eviction',
          cardLines: [
            'LRU: descarta acesso mais antigo',
            'LFU: mantém hot keys frequentes',
            'noeviction: retorna erro OOM'
          ]
        }
      }
    },
    8: {
      shortLabel: 'Stampede',
      title: 'Caso: o cache stampede (efeito manada)',
      summary: [
        'No pico de uma promoção relâmpago, a chave quente da página inicial expira no Redis no mesmo milissegundo.',
        'Centenas de threads concorrentes sofrem cache miss e bombardeiam o Postgres com queries idênticas, cravando a CPU em 100% e jogando a latência para 1,5 s.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Nunca atribua o mesmo TTL fixo a todas as chaves — expirações sincronizadas criam ondas periódicas de stampede.'
      },
      changes: [
        'Hot key expirou sob carga de pico',
        'CPU do banco 12% → 100% (92 na fila)',
        'Latência p95 30 ms → 1,5 s'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '1,5 s' },
        'hit-rate': { label: 'TAXA DE HIT', value: '38%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '100%' },
        freshness: { label: 'ESTADO DADOS', value: 'atualizado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        app: { badge: '400 misses/s' },
        cache: { badge: 'hot key expirou!' },
        db: { badge: '92 na fila' }
      }
    },
    9: {
      shortLabel: 'Single flight',
      title: 'Deixe apenas uma requisição recarregar o cache',
      summary: [
        'No miss, a primeira thread adquire um mutex curto por chave (ou lock Redis SETNX) e busca a linha no Postgres uma única vez.',
        'As threads em espera coalescem nessa única busca ou servem uma cópia obsoleta breve durante a atualização, mantendo a CPU do banco em 9%.'
      ],
      callout: {
        label: 'Defesa bônus',
        text: 'Adicione jitter aleatório de ±10% a todo TTL e use refresh probabilístico antecipado para hot keys críticas não expirarem a frio.'
      },
      changes: [
        'Lock single-flight por chave + jitter no TTL',
        'CPU do banco 100% → 9%, latência p95 1,5 s → 28 ms'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '28 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '96%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '9%' },
        freshness: { label: 'ESTADO DADOS', value: 'atualizado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        app: { bottomPill: 'lock single-flight' },
        cache: { badge: '1 recarga · 399 esperam' }
      },
      edges: {
        'app-db': '1 query'
      }
    },
    10: {
      shortLabel: 'IDs inválidos',
      title: 'Caso: consultas por IDs que não existem',
      summary: [
        'Um scraper ou cliente com bug dispara GET /products/99999999 com IDs aleatórios inexistentes.',
        'Como resultados nulos nunca entram no cache, cada requisição dá miss no Redis e bate no Postgres — levando a CPU do banco de volta a 86%.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Cache penetration atravessa o cache por completo mesmo quando o Redis tem bastante RAM livre.'
      },
      changes: [
        'Tráfego aleatório de IDs inexistentes',
        'Hit rate 96% → 48%, CPU do banco 9% → 86%'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '540 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '48%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '86%' },
        freshness: { label: 'TIPO DE MISS', value: 'enxurrada 404' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        cache: { badge: 'misses em IDs ruins' },
        db: { badge: 'buscas vazias' }
      },
      edges: {
        'app-db': 'misses 404'
      }
    },
    11: {
      shortLabel: 'Bloom filter',
      title: 'Rejeite chaves impossíveis antes do Postgres',
      summary: [
        'Um Bloom filter compacto no Redis verifica se um ID pode existir em tempo O(k) usando poucos bits por item.',
        'IDs inexistentes são rejeitados imediatamente com 404, e os raros falsos positivos são absorvidos por negative caching com TTL curto (ex.: 30 s).'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Bloom filters têm zero falsos negativos: se ele diz “não existe”, você pode pular o banco com 100% de certeza.'
      },
      changes: [
        'Bloom filter no Redis à frente do Postgres',
        'CPU do banco 86% → 9%, latência p95 540 ms → 26 ms'
      ],
      metrics: {
        latency: { label: 'LATÊNCIA P95', value: '26 ms' },
        'hit-rate': { label: 'FILTRADO + HIT', value: '96%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '9%' },
        freshness: { label: 'TIPO DE MISS', value: 'bloqueado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        cache: { badge: '95% hits' },
        bloom: { badge: 'bloqueia 404s' }
      }
    },
    12: {
      shortLabel: 'Sandbox',
      title: 'Pratique: desligue o Redis ou dispare um stampede',
      summary: [
        'Use os controles ao vivo acima (ou clique direto no Redis) para desligar o cache, simular um cache stampede ou disparar um ataque de IDs inexistentes.',
        'Veja como o lock single-flight e o Bloom filter protegem imediatamente a CPU do Postgres e a latência p95.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Use cache-aside em hot keys de leitura · delete na escrita + TTL com jitter · prefira LFU em cargas desbalanceadas · coalesça stampedes · proteja misses com Bloom filters.'
      },
      metrics: {
        rps: { label: 'LEITURAS / S', value: '8.000' },
        latency: { label: 'LATÊNCIA P95', value: '18 ms' },
        'hit-rate': { label: 'TAXA DE HIT', value: '92%' },
        'db-cpu': { label: 'CPU DO BANCO', value: '27%' },
        'cache-mode': { label: 'REDIS', value: 'ativo' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '25.000 usuários' },
        app: { bottomPill: 'cache-aside' },
        cache: { badge: '92% hits' }
      }
    }
  },
  sandbox: {
    hint: 'Ligue/desligue o Redis, ajuste tráfego e hit rate, dispare um stampede ou teste um Bloom filter.',
    controls: {
      cacheEnabled: { label: 'Cache Redis Ativo' },
      traffic: { label: 'Tráfego de Leitura', unit: 'req/s' },
      hitRate: { label: 'Hit Rate Base', unit: '%' },
      stampede: { label: 'Disparar Stampede' },
      singleFlight: { label: 'Lock Single-Flight' },
      penetration: { label: 'Ataque de IDs Inexistentes' },
      bloomFilter: { label: 'Bloom Filter' }
    },
    metricLabels: {
      rps: 'LEITURAS / S',
      latency: 'LATÊNCIA P95',
      'hit-rate': 'TAXA DE HIT',
      'db-cpu': 'CPU DO BANCO',
      'cache-mode': 'REDIS'
    },
    textMap: {
      Users: 'Usuários',
      'single-flight lock': 'lock single-flight',
      'direct DB': 'direto no DB',
      'cache off': 'cache desligado',
      'hot key expired': 'hot key expirou',
      '1 mutex refill': '1 recarga mutex',
      'blocks missing IDs': 'bloqueia IDs inválidos',
      active: 'ativo',
      off: 'desligado',
      ' users': ' usuários',
      ' queued': ' na fila'
    }
  }
};
