import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  sandbox: {
    hint: 'Suba o tráfego acima da capacidade, desligue o rate limiter ou ative o descarte por prioridade para o checkout.',
    controls: {
      limiterEnabled: {
        label: 'Rate Limiter Ativo'
      },
      incomingRps: {
        label: 'Tráfego de Entrada',
        unit: 'req/s'
      },
      limitRps: {
        label: 'Limite de Cota',
        unit: 'req/s'
      },
      algorithm: {
        label: 'Algoritmo',
        options: {
          'token-bucket': 'Token Bucket (aceita rajadas)',
          'sliding-window': 'Sliding Window Counter',
          'leaky-bucket': 'Leaky Bucket (saída constante)'
        }
      },
      priorityShed: {
        label: 'Descarte Prioritário'
      }
    },
    metricLabels: {
      allow: 'PERMITIDAS / S',
      rej: '429 DESC. / S',
      p95: 'P95 DA API',
      cpu: 'CPU BACKEND',
      pri: 'CHECKOUT'
    },
    textMap: {
      Clients: 'Clientes',
      'Redis\nCounters': 'Contadores\nRedis',
      'Orders\nAPI': 'API\nPedidos',
      'limiter OFF': 'sem limiter',
      'within quota': 'dentro da cota',
      'atomic Lua': 'Lua atômico',
      bypassed: 'ignorado',
      'threads maxed!': 'threads no limite!',
      'pass-through': 'direto (sem limite)',
      ' + priority': ' + prioridade',
      'degraded!': 'degradado!',
      'mixed 429': '429 misto'
    }
  },
  steps: {
    1: {
      shortLabel: 'Tenant ruidoso',
      title: 'Um cliente com bug derruba todo mundo',
      summary: [
        'Um loop de retry de um parceiro dispara 6.000 req/s no seu cluster Spring Boot, travando a CPU em 100% e esgotando as conexões do Postgres.',
        'Sem Rate Limiting na borda, um único tenant ruidoso sufoca todos os clientes bem-comportados.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Autoscaling leva minutos para subir novos pods — um loop de retry apertado satura seu banco de dados em segundos.'
      },
      metrics: {
        allow: { label: 'ENTRADA', value: '6.000 / s' },
        rej: { label: 'HTTP 429', value: '0' },
        cpu: { label: 'CPU DA API', value: '100%' },
        p95: { label: 'LATÊNCIA P95', value: '2,4 s' }
      },
      nodes: {
        users: { label: 'Clientes', bottomPill: '1 tenant abusivo' },
        app: { label: 'API\nPedidos', badge: '85 na fila' },
        db: { label: 'Postgres' }
      }
    },
    2: {
      shortLabel: 'Portão na borda',
      title: 'Rejeite tráfego excedente barato no API Gateway',
      summary: [
        'Coloque um rate limiter no API Gateway retornando HTTP 429 Too Many Requests junto com o header Retry-After.',
        'Descartar uma requisição abusiva no gateway custa microssegundos em vez de queimar threads JVM e locks no SQL.'
      ],
      changes: [
        'API Gateway aplicando cota por tenant',
        'CPU do backend: 100% → 58%, p95 → 75 ms'
      ],
      metrics: {
        allow: { label: 'PERMITIDAS / S', value: '2.000' },
        rej: { label: 'HTTP 429 / S', value: '4.000' },
        cpu: { label: 'CPU DA API', value: '58%' },
        p95: { label: 'LATÊNCIA P95', value: '75 ms' }
      },
      nodes: {
        users: { label: 'Clientes', bottomPill: '6.000 req/s' },
        gateway: { label: 'API\nGateway', badge: '429 + Retry-After' },
        app: { label: 'API\nPedidos' },
        db: { label: 'Postgres' }
      },
      edges: {
        'gw-app': '2k/s'
      }
    },
    3: {
      shortLabel: 'Token bucket',
      title: 'Token bucket permite rajadas curtas controladas',
      summary: [
        'Cada tenant recebe um balde recarregado em taxa constante R (ex.: 100 tokens/s) até a capacidade B (ex.: 250).',
        'Cada requisição consome um token — tenants ociosos acumulam tokens para absorver rajadas curtas legítimas sem sofrer bloqueio.'
      ],
      callout: {
        label: 'Por que Stripe e AWS adotam Token Bucket',
        text: 'Exige apenas dois números por chave (tokens + last_refill_ts) e lida naturalmente com interações humanas em rajada.'
      },
      metrics: {
        allow: { label: 'TAXA RECARGA', value: '100 / s' },
        rej: { label: 'CAP. RAJADA', value: '250 tokens' },
        cpu: { label: 'ESTADO / CHAVE', value: '2 números' }
      },
      nodes: {
        users: { label: 'Clientes' },
        gateway: { label: 'API\nGateway', bottomPill: 'token bucket' },
        app: { label: 'API\nPedidos' },
        'tb-card': {
          label: 'Token Bucket',
          cardLines: [
            'Recarga: +R tokens / seg',
            'Capacidade: B (permite rajadas)',
            'tokens == 0 → HTTP 429'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Borda de janela',
      title: 'Rajadas de janela fixa vs sliding window counter',
      summary: [
        'Um contador de Janela Fixa zera em :00, permitindo que um cliente envie 100 requisições às 12:00:59 e mais 100 às 12:01:01 — dobrando a taxa na virada.',
        'O Sliding Window Counter pondera a contagem da janela anterior pela fração de sobreposição, suavizando picos de borda com pouquíssima memória.'
      ],
      callout: {
        label: 'Alternativa Leaky Bucket',
        text: 'Use Leaky Bucket (fila FIFO drenada em taxa constante) quando o downstream exige tráfego estritamente plano, sem rajadas.'
      },
      metrics: {
        allow: { label: 'BORDA FIXA', value: 'pico 2×' },
        rej: { label: 'SLIDING WINDOW', value: 'suave' },
        cpu: { label: 'MEMÓRIA', value: 'O(1) / chave' }
      },
      nodes: {
        users: { label: 'Clientes' },
        gateway: { label: 'API\nGateway', bottomPill: 'sliding window' },
        app: { label: 'API\nPedidos' },
        'sw-card': {
          label: 'Trade-off de Algoritmos',
          cardLines: [
            'Fixed Window: pico 2× na borda',
            'Sliding Log: exato, alta RAM',
            'Sliding Counter: O(1) + suave'
          ]
        }
      }
    },
    5: {
      shortLabel: 'Multi-gateway',
      title: 'Limites em memória local quebram com múltiplos gateways',
      summary: [
        'Com 4 pods de gateway mantendo cada um um contador em memória de 100 req/s, um tenant consegue enviar 400 req/s pela frota.',
        'Pior ainda: atualizações ingênuas GET-depois-SET em um banco compartilhado sofrem race conditions sob alta concorrência.'
      ],
      callout: {
        label: 'Race condition',
        text: 'Dois pods lendo tokens=1 simultaneamente vão ambos liberar a requisição e gravar tokens=0.'
      },
      metrics: {
        allow: { label: 'PODS GATEWAY', value: '4 pods' },
        rej: { label: 'LIMITE REAL', value: 'vaza 4×!' },
        cpu: { label: 'ESTADO COMP.', value: 'nenhum' }
      },
      nodes: {
        users: { label: 'Clientes' },
        gateway: { label: '4 Pods\nGateway', badge: 'sem coordenação!' },
        app: { label: 'API\nPedidos' }
      },
      edges: {
        'gw-app': 'vaza 4×'
      }
    },
    6: {
      shortLabel: 'Redis Lua',
      title: 'Limites distribuídos atômicos com Redis + script Lua',
      summary: [
        'Armazene o balde de cada tenant no Redis e execute a recarga + decremento dentro de um único script Lua (EVALSHA).',
        'Como o Redis executa scripts Lua atomicamente em seu event loop single-threaded, gateways concorrentes nunca disputam estado — com overhead abaixo de 1 ms.'
      ],
      callout: {
        label: 'Política de falha',
        text: 'Decida antes: se o Redis ficar indisponível, faça fail-open (libera tráfego) em APIs de negócio ou fail-closed em login e pagamentos sensíveis.'
      },
      changes: [
        'Redis centralizado com Lua EVALSHA atômico',
        'Limite global do cluster aplicado com precisão (<1 ms)'
      ],
      metrics: {
        allow: { label: 'PRECISÃO', value: 'atômico' },
        rej: { label: 'RTT REDIS', value: '0,8 ms' },
        cpu: { label: 'CPU DA API', value: '55%' }
      },
      nodes: {
        users: { label: 'Clientes' },
        gateway: { label: '4 Pods\nGateway', bottomPill: 'EVALSHA' },
        redis: { label: 'Buckets\nRedis', badge: 'Lua atômico' },
        app: { label: 'API\nPedidos' }
      }
    },
    7: {
      shortLabel: 'Pico global',
      title: 'Quando todo usuário respeita a cota, mas o tráfego ainda sobrecarrega',
      summary: [
        'Na Black Friday, 100.000 compradores legítimos fazem apenas 2 req/s cada — ninguém estoura a cota individual, mas a carga total chega a 3× a capacidade do backend.',
        'Rate Limiting por usuário não basta; você precisa de Load Shedding global.'
      ],
      callout: {
        label: 'Rate limiting vs Load shedding',
        text: 'Rate limiting garante justiça por cliente; load shedding protege a sobrevivência do servidor com base na saturação real do backend.'
      },
      metrics: {
        allow: { label: 'COTA / USUÁRIO', value: 'todos OK' },
        rej: { label: 'CARGA TOTAL', value: '3× capacidade' },
        cpu: { label: 'CPU DA API', value: '100%' }
      },
      nodes: {
        users: { label: 'Clientes', bottomPill: 'Black Friday' },
        gateway: { label: 'API\nGateway', badge: 'todos na cota' },
        app: { label: 'API\nPedidos', badge: 'colapsando!' },
        db: { label: 'Postgres' }
      }
    },
    8: {
      shortLabel: 'Prioridade',
      title: 'Load shedding por prioridade protege a receita sob sobrecarga',
      summary: [
        'Classifique requisições em tiers de prioridade: Tier 0 (checkout e pagamentos), Tier 1 (navegação/busca), Tier 2 (recomendações e analytics).',
        'Quando a fila ou latência do backend dispara, descarte primeiro Tier 2 e depois Tier 1 com HTTP 503 — mantendo o checkout Tier 0 com 100% de sucesso.'
      ],
      changes: [
        'Load shedding por prioridade (Tier 2 → Tier 1 → Tier 0)',
        'Checkout segue 100% saudável com 76% de CPU'
      ],
      metrics: {
        allow: { label: 'TIER 0 PAG.', value: '100% OK' },
        rej: { label: 'TIER 2 RECOM.', value: 'descarte 503' },
        cpu: { label: 'CPU DA API', value: '76%' }
      },
      nodes: {
        users: { label: 'Clientes', bottomPill: 'tiers mistos' },
        gateway: { label: 'API\nGateway', badge: 'descarta Tier 2' },
        app: { label: 'API\nPedidos' },
        db: { label: 'Postgres' }
      },
      edges: {
        'gw-app': 'Tier 0 + 1'
      }
    },
    9: {
      shortLabel: 'Adaptativo',
      title: 'Limites adaptativos de concorrência (AIMD / CoDel)',
      summary: [
        'Limites estáticos ficam defasados sempre que uma query desacelera ou os pods escalam. Limiters adaptativos (como Netflix Concurrency Limits) ajustam dinamicamente a concorrência máxima usando o p95 em tempo real.',
        'Eles aumentam o limite suavemente enquanto a latência segue estável e cortam rápido no instante em que surge fila.'
      ],
      metrics: {
        allow: { label: 'CONCORRÊNCIA', value: 'auto-ajustada' },
        rej: { label: 'ENFILEIRAMENTO', value: 'limitado' },
        cpu: { label: 'GOODPUT', value: 'máximo' }
      },
      nodes: {
        users: { label: 'Clientes' },
        gateway: { label: 'Limiter\nAdaptativo', bottomPill: 'feedback AIMD' },
        app: { label: 'API\nPedidos' },
        db: { label: 'Postgres' }
      },
      edges: {
        'gw-app': 'sinal RTT'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Explore: ajuste cota, desligue o limiter e teste prioridades',
      summary: [
        'Arraste o Tráfego de Entrada acima de 4.000 req/s e desligue o Rate Limiter para ver o Postgres e a API derreterem — depois reative e compare Token Bucket vs Sliding Window.',
        'Alterne o Descarte Prioritário para ver como proteger o checkout Tier 0 mantém a receita fluindo mesmo sob enxurradas de 2× a 3× a capacidade.'
      ],
      callout: {
        label: 'Resumo',
        text: 'Aplique cotas por tenant atomicamente no Redis (Lua) · escolha Token Bucket para rajadas · devolva 429 + Retry-After · combine com load shedding por prioridade.'
      },
      metrics: {
        allow: { label: 'PERMITIDAS / S', value: '2.800' },
        rej: { label: '429 DESC. / S', value: '1.700' },
        p95: { label: 'P95 DA API', value: '100 ms' },
        cpu: { label: 'CPU BACKEND', value: '93%' },
        pri: { label: 'CHECKOUT', value: '100% OK' }
      },
      nodes: {
        users: { label: 'Clientes', bottomPill: '4.500 req/s' },
        gateway: {
          label: 'API\nGateway',
          badge: '1.700/s → 429',
          bottomPill: 'token-bucket + prioridade'
        },
        redis: { label: 'Contadores\nRedis', badge: 'Lua atômico' },
        app: { label: 'API\nPedidos' },
        db: { label: 'Postgres' }
      },
      edges: {
        'gw-app': '2.800/s'
      }
    }
  }
};
