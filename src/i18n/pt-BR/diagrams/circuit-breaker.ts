import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Cascata lenta',
      title: 'Uma dependência lenta esgota todas as threads e derruba o Checkout',
      summary: [
        'Nosso Parceiro de Fraude degrada de 20 ms para timeouts de 3 s. Cada thread do Checkout fica presa por 3 segundos inteiros esperando um parceiro morto.',
        'Em segundos, o Checkout esgota seu pool de 200 threads — seu próprio p95 dispara para 3 s, e até endpoints saudáveis como o Catálogo passam a dar timeout.'
      ],
      callout: {
        label: 'Falha em cascata',
        text: 'Uma dependência lenta é pior que uma queda imediata: sockets travados prendem threads do chamador até derrubar todo o serviço acima.'
      },
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'Nenhum' },
        p95: { label: 'P95 CHECKOUT', value: '3,0 s' },
        threads: { label: 'POOL THREADS', value: '99% (198/200)' },
        ux: { label: 'RESULT. USUÁRIO', value: '504 Cascata!' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: '504 Timeouts!',
          bottomPill: 'checkout + catálogo'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '198/200 presas',
          bottomPill: 'pool esgotado'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: 'timeout 3 s!',
          bottomPill: 'parceiro degradado'
        },
        catalog: {
          label: 'API\nCatálogo',
          badge: 'saudável · travada',
          bottomPill: '0 threads livres'
        }
      },
      edges: {
        'chk-fraud': 'timeout 3 s!',
        'chk-cat': 'sem threads!'
      }
    },
    2: {
      shortLabel: 'Estado Closed',
      title: 'Envolva o cliente do parceiro em um Circuit Breaker (estado CLOSED)',
      summary: [
        'Coloque um proxy de Circuit Breaker logo à frente do cliente HTTP de Fraude. No estado normal CLOSED, o tráfego passa direto com overhead quase zero.',
        'Nos bastidores, uma janela deslizante em ring buffer registra resultado e duração de cada chamada para detectar degradações na hora.'
      ],
      callout: {
        label: 'Analogia elétrica',
        text: 'Como um disjuntor residencial, CLOSED (fechado) significa circuito ligado e corrente fluindo normalmente — ele só abre (OPEN) quando há sobrecarga.'
      },
      changes: [
        'Proxy Circuit Breaker envolvendo o cliente de Fraude',
        'Janela deslizante em ring buffer rastreando erros e lentidão',
        'Baseline saudável: CLOSED · 28 ms p95 · 2% de erro'
      ],
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'FECHADO' },
        p95: { label: 'P95 CHECKOUT', value: '28 ms' },
        threads: { label: 'POOL THREADS', value: '22% (44/200)' },
        ux: { label: 'RESULT. USUÁRIO', value: '200 OK' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: '200 OK',
          bottomPill: '28 ms p95'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '44/200 threads',
          bottomPill: 'pool saudável'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: 'FECHADO · 2% err',
          bottomPill: 'ring buffer: 20'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: '20 ms · 200',
          bottomPill: 'saudável'
        },
        'window-card': {
          label: 'Janela Deslizante (N = 20)',
          cardLines: [
            'Estado: FECHADO (tráfego flui)',
            'Últimas 20: 19 OK · 1 falha',
            'Taxa de erro: 5% (< limiar 50%)'
          ]
        }
      }
    },
    3: {
      shortLabel: 'Limiar disparo',
      title: 'Taxa de falha cruza 50% em 20 chamadas — o disjuntor abre (OPEN)!',
      summary: [
        'O Parceiro de Fraude começa a retornar 503 e timeouts de 3 s. Assim que ao menos minimumNumberOfCalls = 20 chamadas completam, a janela avalia a taxa de falha.',
        'Com 12 chamadas falhas ou lentas em 20 (60% >= limiar de 50%), a máquina de estados transita imediatamente de CLOSED para OPEN.'
      ],
      callout: {
        label: 'Por que minimumNumberOfCalls importa',
        text: 'Exigir ao menos 20 chamadas antes de avaliar impede que um único timeout isolado às 3h da manhã (1/1 = 100%) dispare o disjuntor à toa.'
      },
      changes: [
        'Janela deslizante: 12 / 20 chamadas falhas ou lentas (60% >= 50%)',
        'Transição de estado: CLOSED → OPEN (cooldown de 30 s)'
      ],
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'ABRINDO → OPEN' },
        p95: { label: 'FALHAS JANELA', value: '60% (12/20)' },
        threads: { label: 'POOL THREADS', value: '64% (128/200)' },
        ux: { label: 'LIMIAR', value: '50% excedido!' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: 'erros subindo',
          bottomPill: 'antes do disparo'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '128/200 threads',
          bottomPill: 'pressão subindo'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: '60% >= 50% ABRIU!',
          bottomPill: 'CLOSED → OPEN'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: '503 / trava 3 s',
          bottomPill: 'falhando muito'
        },
        'window-card': {
          label: 'Limiar de Disparo Atingido',
          cardLines: [
            'minimumNumberOfCalls: 20 atingido',
            'Falhas + lentas: 12 / 20 = 60%',
            '60% >= 50% → Abre OPEN (30 s)'
          ]
        }
      },
      edges: {
        'cb-fraud': '60% falhas'
      }
    },
    4: {
      shortLabel: 'Falha rápida',
      title: 'Estado OPEN faz curto-circuito em < 1 ms — zero chamadas de rede ao parceiro',
      summary: [
        'Durante waitDurationInOpenState = 30 s, toda chamada para Fraude é rejeitada em memória em menos de 1 ms sem abrir um único socket TCP.',
        'As threads do Checkout ficam livres na hora (pool cai de 99% para 16%), mantendo endpoints saudáveis verdes enquanto o parceiro ganha 30 s sem carga para se recuperar.'
      ],
      callout: {
        label: 'Dois ganhos simultâneos',
        text: 'Falhar rápido protege OS DOIS lados: o Checkout segue responsivo sem exaustão de threads e o Parceiro de Fraude para de ser esmagado por filas.'
      },
      changes: [
        'Chamadas de saída ao Parceiro de Fraude cortadas por 30 s',
        'Latência do Checkout: trava de 3,0 s → falha rápida < 1 ms',
        'Pressão no pool de threads: 99% → 16% (outros endpoints salvos)'
      ],
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'ABERTO (30 s)' },
        p95: { label: 'P95 CHECKOUT', value: '< 1 ms' },
        threads: { label: 'POOL THREADS', value: '16% (32/200)' },
        ux: { label: 'RESULT. USUÁRIO', value: '503 Falha Rápida' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: '503 Falha Rápida',
          bottomPill: 'resposta < 1 ms'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '32/200 threads',
          bottomPill: 'threads livres ✓'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: 'ABERTO · < 1 ms',
          bottomPill: 'cooldown 30 s'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: '0 req/s carga',
          bottomPill: 'recuperando'
        }
      },
      edges: {
        'cb-fraud': 'ABERTO · corte'
      }
    },
    5: {
      shortLabel: 'Fallback seguro',
      title: 'Combine curto-circuito OPEN com um Fallback seguro ao domínio',
      summary: [
        'Em vez de expor CallNotPermittedException como 503 cru para o cliente, capture a falha rápida e execute um caminho de Fallback local.',
        'Para pedidos de baixo valor, aplique scores em cache ou regras locais de velocidade (200 Degradado) e enfileire revisão assíncrona — mantendo vendas no ar enquanto transferências altas falham fechadas.'
      ],
      callout: {
        label: 'Degradação orientada ao domínio',
        text: 'Nunca use um fallback genérico único: cache ou regras locais funcionam em pedidos pequenos, enquanto transferências de alto valor ainda precisam falhar fechadas.'
      },
      changes: [
        'Regras de Fallback + score em cache ligados ao estado OPEN',
        'Resultado do usuário: 503 Falha Rápida → 200 Degradado (12 ms)'
      ],
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'ABERTO + Fallback' },
        p95: { label: 'P95 CHECKOUT', value: '12 ms' },
        threads: { label: 'POOL THREADS', value: '18% (36/200)' },
        ux: { label: 'RESULT. USUÁRIO', value: '200 Degradado' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: '200 Degradado',
          bottomPill: '12 ms p95'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '36/200 threads',
          bottomPill: 'threads livres ✓'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: 'ABERTO · rota FB',
          bottomPill: 'sem chamar parceiro'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: '0 req/s carga',
          bottomPill: 'blindado'
        },
        fallback: {
          label: 'Fallback\nRegras',
          badge: 'regras locais ✓',
          bottomPill: 'cache + fila assínc.'
        }
      },
      edges: {
        'cb-fraud': 'ABERTO · corte',
        'cb-fb': 'fallback'
      }
    },
    6: {
      shortLabel: 'Sonda Half-Open',
      title: 'Após 30 s de cooldown, HALF-OPEN envia 5 chamadas de sonda controladas',
      summary: [
        'Quando waitDurationInOpenState vence, o disjuntor NÃO despeja 100% do tráfego de volta no parceiro — isso causaria uma segunda queda instantânea.',
        'Ele entra em HALF-OPEN e libera exatamente permittedNumberOfCallsInHalfOpenState = 5 sondas reais enquanto o restante do tráfego continua protegido pelo fallback rápido.'
      ],
      callout: {
        label: 'Sem enxurrada na retomada',
        text: 'Sondas limitadas testam a saúde real em produção sem deixar um pico súbito derrubar um parceiro que acabou de subir.'
      },
      changes: [
        'Cooldown de 30 s expirado: OPEN → HALF-OPEN',
        '5 sondas reais liberadas; tráfego principal segue no Fallback'
      ],
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'MEIO-ABERTO' },
        p95: { label: 'LOTE SONDAS', value: '5 chamadas máx.' },
        threads: { label: 'POOL THREADS', value: '24% (48/200)' },
        ux: { label: 'TRÁFEGO GERAL', value: 'Protegido (FB)' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: '200 OK / FB',
          bottomPill: '18 ms p95'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '48/200 threads',
          bottomPill: 'pool estável'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: 'MEIO-ABERTO',
          bottomPill: 'libera 5 sondas'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: 'sondando 5 req',
          bottomPill: 'testando saúde'
        },
        fallback: {
          label: 'Fallback\nRegras',
          badge: 'tráfego geral',
          bottomPill: 'seguindo blindado'
        }
      },
      edges: {
        'cb-fraud': '5 sondas'
      }
    },
    7: {
      shortLabel: 'Cura ou reabre',
      title: 'Todas as 5 sondas passam → CLOSED! Se falharem → volta direto para OPEN',
      summary: [
        'Se as 5 sondas em HALF-OPEN passarem dentro dos limiares de erro e latência, o disjuntor fecha (CLOSED), reinicia a janela deslizante e retoma 100% do tráfego.',
        'Se ainda falharem ou estiverem lentas, o disjuntor reabre imediatamente para OPEN por mais 30 s — autorrecuperação automática sem deploy manual.'
      ],
      callout: {
        label: 'Alerte nas transições de estado',
        text: 'Emita métricas e alertas em transições (CLOSED → OPEN) — um disjuntor oscilando entre OPEN e HALF-OPEN denuncia um gargalo crônico no parceiro.'
      },
      changes: [
        '5/5 sondas com sucesso (20 ms) → HALF-OPEN → CLOSED',
        'Análise de fraude ao vivo restaurada · Fallback ocioso'
      ],
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'FECHADO (Curado)' },
        p95: { label: 'P95 CHECKOUT', value: '28 ms' },
        threads: { label: 'POOL THREADS', value: '22% (44/200)' },
        ux: { label: 'RESULT. USUÁRIO', value: '200 OK (Total)' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: '200 OK',
          bottomPill: '28 ms p95'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '44/200 threads',
          bottomPill: 'carga normal'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: 'FECHADO ✓',
          bottomPill: '5/5 sondas ok'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: '20 ms · 200',
          bottomPill: 'recuperado'
        },
        'fsm-card': {
          label: 'Saídas da Máquina de Estados',
          cardLines: [
            '5/5 sondas OK → FECHADO ✓',
            'Sondas falhas/lentas → OPEN (30 s)',
            'Ciclo autônomo, zero deploy manual'
          ]
        }
      }
    },
    8: {
      shortLabel: 'Lento vs 4xx',
      title: 'Ignore erros 4xx de cliente, mas SEMPRE dispare em lentidão 200 OK',
      summary: [
        'Um erro clássico em produção é contar HTTP 400/404 de negócio como falha — um app bugado enviando cartões inválidos dispara o disjuntor e derruba o checkout para todos!',
        'Por outro lado, um brownout devolvendo HTTP 200 em 2,5 s mata threads mais rápido que 503 — configure slowCallDurationThreshold (1,5 s) e slowCallRateThreshold (50%) para abrir em lentidão.'
      ],
      callout: {
        label: 'Bug nº 1 no Resilience4j',
        text: 'Sempre liste exceções de domínio/4xx em ignoreExceptions e defina slowCallDurationThreshold abaixo do timeout para que 200 lentos abram o circuito.'
      },
      changes: [
        'ignoreExceptions: erros 400 / 404 de negócio não abrem o circuito',
        'slowCallDurationThreshold = 1,5 s contabiliza 200 OK lentos'
      ],
      metrics: {
        'cb-state': { label: 'ENTRADA 4XX', value: 'Ignorada (0%)' },
        p95: { label: 'LENTO > 1,5 S', value: 'Conta como Falha' },
        threads: { label: '5XX / TIMEOUT', value: 'Conta como Falha' },
        ux: { label: 'RISCO BROWNOUT', value: 'Protegido ✓' }
      },
      nodes: {
        'bad-input': {
          label: 'Entrada\n400 / 404',
          badge: 'erro do usuário',
          bottomPill: 'erro de cliente'
        },
        'slow-req': {
          label: 'Lentidão\n2,5 s 200',
          badge: 'HTTP 200 lento',
          bottomPill: 'prende threads!'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: 'classificador',
          bottomPill: 'gravar vs ignorar'
        },
        'ignore-out': {
          label: 'Regra 4xx\nIgnorada',
          badge: 'segue FECHADO ✓',
          bottomPill: 'ignoreExceptions'
        },
        'slow-out': {
          label: '200 Lento\n> 1,5 s',
          badge: 'abre OPEN!',
          bottomPill: 'slowCallRate'
        }
      },
      edges: {
        'e-bad-cb': '400 / 404',
        'e-slow-cb': '2,5 s lento',
        'e-cb-ign': '0% penalid.',
        'e-cb-slw': 'conta falha'
      }
    },
    9: {
      shortLabel: 'Janela e ordem',
      title: 'Janelas TIME_BASED e ordem dos decorators no Resilience4j',
      summary: [
        'Use janelas deslizantes TIME_BASED (ex.: últimos 60 s) sob tráfego variável para que falhas antigas expirem sozinhas — janelas COUNT_BASED retêm erros velhos indefinidamente na madrugada.',
        'Ordene os decorators com critério: Bulkhead → CircuitBreaker → TimeLimiter → Retry garante falha rápida antes de retentar, enquanto o TimeLimiter alimenta timeouts no disjuntor.'
      ],
      callout: {
        label: 'Atenção à ordem Retry + Breaker',
        text: 'Se o Retry ficar FORA do CircuitBreaker (padrão do Resilience4j), inclua CallNotPermittedException em ignoreExceptions do Retry para nunca retentar um circuito OPEN.'
      },
      changes: [
        'Janela TIME_BASED de 60 s substitui anel COUNT_BASED envelhecido',
        'Pilha de resiliência: Bulkhead → Breaker → Timeout → Retry'
      ],
      metrics: {
        'cb-state': { label: 'TIPO JANELA', value: 'TIME_BASED 60s' },
        p95: { label: 'CAMADA EXT.', value: 'Bulkhead + CB' },
        threads: { label: 'CAMADA INT.', value: 'Timeout + Retry' },
        ux: { label: 'RETRY OPEN?', value: 'Nunca!' }
      },
      nodes: {
        'card-count': {
          label: 'Janela COUNT_BASED',
          cardLines: [
            'Últimas N chamadas (ex.: N = 20)',
            'Baixo QPS guarda erros velhos',
            'Boa só para tráfego alto estável'
          ]
        },
        'card-time': {
          label: 'Janela TIME_BASED',
          cardLines: [
            'Últimos T segundos (ex.: 60 s)',
            'Falhas antigas expiram à noite',
            'Padrão seguro p/ QPS variável ✓'
          ]
        },
        'dec-bulkhead': {
          label: 'Bulkhead\nSlots',
          badge: '1. Limita slots',
          bottomPill: 'isola pool'
        },
        'dec-cb': {
          label: 'Circuit\nBreaker',
          badge: '2. Falha rápida',
          bottomPill: 'abre OPEN'
        },
        'dec-tl': {
          label: 'Time\nLimiter',
          badge: '3. Timeout',
          bottomPill: 'limite 1,5 s'
        },
        'dec-retry': {
          label: 'Retry +\nJitter',
          badge: '4. Limitado',
          bottomPill: 'máx. 2 tent.'
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: teste a máquina de estados do Circuit Breaker ao vivo',
      summary: [
        'Alterne a Saúde do Parceiro entre Saudável, Lentidão (2,5 s 200 OK) e Queda Forte (80% 503) — depois desligue Detecção de Lentidão para ver brownouts enganarem disjuntores ingênuos!',
        'Alterne Fallback e Cooldown 30 s Expirado para acompanhar falhas rápidas em OPEN, sondas em HALF-OPEN e recuperação para CLOSED.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Dispare em 5xx e 200 lentos · ignore erros 4xx de entrada · defina minimumNumberOfCalls contra falsos disparos · combine OPEN com fallbacks seguros ao domínio.'
      },
      metrics: {
        'cb-state': { label: 'ESTADO BREAKER', value: 'ABERTO (Falha Rápida)' },
        p95: { label: 'P95 CHECKOUT', value: '12 ms' },
        threads: { label: 'POOL THREADS', value: '18% (36/200)' },
        ux: { label: 'RESULT. USUÁRIO', value: '200 Degradado' }
      },
      nodes: {
        users: {
          label: 'Usuários\nCheckout',
          badge: '200 Degradado',
          bottomPill: '12 ms p95'
        },
        checkout: {
          label: 'API\nCheckout',
          badge: '36/200 threads',
          bottomPill: 'threads livres ✓'
        },
        breaker: {
          label: 'Circuit\nBreaker',
          badge: 'ABERTO · Rápido',
          bottomPill: 'abriu: 80% 503'
        },
        fraud: {
          label: 'Parceiro\nFraude',
          badge: '80% HTTP 503',
          bottomPill: 'recuperando (0 carga)'
        },
        fallback: {
          label: 'Fallback\nRegras',
          badge: '200 Degradado',
          bottomPill: 'cache + regras'
        }
      },
      edges: {
        'cb-fraud': 'ABERTO · corte'
      }
    }
  },
  sandbox: {
    hint: 'Degrade o Parceiro de Fraude e alterne Circuit Breaker, Detecção de Lentidão, Fallback e Cooldown de 30 s para testar cada transição.',
    controls: {
      partnerHealth: {
        label: 'Saúde do Parceiro',
        options: {
          healthy: 'Saudável (20 ms)',
          'slow-brownout': 'Lentidão (2,5 s 200 OK)',
          'hard-503': 'Queda Forte (80% 503)'
        }
      },
      breakerEnabled: {
        label: 'Circuit Breaker'
      },
      slowCallDetection: {
        label: 'Detecção de Lentidão'
      },
      fallbackEnabled: {
        label: 'Fallback Seguro'
      },
      cooldownElapsed: {
        label: 'Cooldown 30 s Expirado'
      }
    },
    metricLabels: {
      'cb-state': 'ESTADO BREAKER',
      p95: 'P95 CHECKOUT',
      threads: 'POOL THREADS',
      ux: 'RESULT. USUÁRIO'
    },
    textMap: {
      // Exact metric values
      BYPASSED: 'DESATIVADO',
      CLOSED: 'FECHADO',
      'OPEN (Fail-Fast)': 'ABERTO (Falha Rápida)',
      'HALF-OPEN (Probing)': 'MEIO-ABERTO (Sonda)',
      '2.5 s': '2,5 s',
      '1.8 s': '1,8 s',
      '200 Degraded': '200 Degradado',
      '503 Fast Fail': '503 Falha Rápida',
      '504 Thread Exhaustion!': '504 Threads Esgotadas!',
      // Node labels
      'Users\nCheckout': 'Usuários\nCheckout',
      'Checkout\nAPI': 'API\nCheckout',
      'Fraud\nPartner': 'Parceiro\nFraude',
      'Fallback\nRules': 'Fallback\nRegras',
      // Node badges
      '196/200 stuck!': '196/200 presas!',
      '188/200 stuck!': '188/200 presas!',
      '2.5 s · 200 OK': '2,5 s · 200 OK',
      '1.8 s Degraded': '1,8 s Degradado',
      '504 / 503 Storm': 'Tempestade 504/503',
      'late fallback': 'fallback tardio',
      'CLOSED (Healed ✓)': 'FECHADO (Curado ✓)',
      'CLOSED · 0% err': 'FECHADO · 0% err',
      'CLOSED (Blind!)': 'FECHADO (Cego!)',
      '2.5 s · slow': '2,5 s · lento',
      'HALF-OPEN': 'MEIO-ABERTO',
      'OPEN · Fail-Fast': 'ABERTO · Rápido',
      // Node bottomPills
      'healthy pool': 'pool saudável',
      'no protection': 'sem proteção',
      healthy: 'saudável',
      'checkout stalls': 'checkout trava',
      'threads starved': 'threads esgotadas',
      disabled: 'desligado',
      'slow brownout': 'lentidão severa',
      'waited on dead API': 'esperou API morta',
      'full outage': 'queda total',
      'pile-up': 'acúmulo de fila',
      'hammered!': 'sobrecarregado!',
      'after timeout': 'após timeout',
      '5/5 probes ok': '5/5 sondas ok',
      'window healthy': 'janela saudável',
      '2.5 s stalls': 'travas de 2,5 s',
      '0% 5xx · misses 2.5s': '0% 5xx · ignora 2,5s',
      '8 ms fast fail': '8 ms falha rápida',
      'protected ✓': 'protegido ✓',
      '5 probes → re-trips': '5 sondas → reabre',
      'probes failing!': 'sondas falhando!',
      'recovering (0 load)': 'recuperando (0 carga)',
      'shields 99% traffic': 'protege 99% tráfego',
      '< 1 ms fast fail': '< 1 ms falha rápida',
      'threads free ✓': 'threads livres ✓',
      'tripped: slow calls': 'abriu: lentidão',
      'tripped: 80% 503': 'abriu: 80% 503',
      'cached + rules': 'cache + regras',
      // Edge labels
      '2.5 s hang': 'trava 2,5 s',
      'slow 200 OK': '200 OK lento',
      '5 probes': '5 sondas',
      'OPEN · cut': 'ABERTO · corte'
    }
  }
};
