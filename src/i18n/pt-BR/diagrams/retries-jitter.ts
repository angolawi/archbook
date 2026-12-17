import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Sem timeout',
      title: 'Falta de timeout HTTP congela todo o pool de threads do serviço',
      summary: [
        'A API de Checkout chama o Parceiro de Pagamento com cliente HTTP padrão e timeout de leitura infinito. Quando o parceiro trava em uma query lenta no banco, cada chamada fica pendurada indefinidamente.',
        'Em segundos, todas as 200 worker threads do Tomcat ficam presas em sockets travados — o Checkout congela inteiro, inclusive para endpoints saudáveis!'
      ],
      callout: {
        label: 'Assassino silencioso',
        text: 'Timeouts padrão em muitas bibliotecas HTTP são infinitos ou passam de 60 segundos. Um único parceiro lento esgota todo o pool de threads da JVM antes de surgir um único erro no log.'
      },
      metrics: {
        'traffic-amp': { label: 'READ TIMEOUT', value: 'Infinito (∞)' },
        'partner-cpu': { label: 'POOL TOMCAT', value: '200 / 200 ocup.' },
        recovery: { label: 'ESTADO CHECKOUT', value: 'Congelado (504)' },
        'checkout-p95': { label: 'P95 CHECKOUT', value: '> 60 s travado' }
      },
      nodes: {
        clients: {
          label: 'Clientes',
          badge: 'tela travada!',
          bottomPill: '504 Gateway'
        },
        checkout: {
          label: 'API de\nCheckout',
          meterDisplay: '200/200 threads',
          badge: 'pool esgotado!',
          bottomPill: 'readTimeout = ∞'
        },
        partner: {
          label: 'Parceiro\nPgto',
          badge: 'trava no DB!',
          bottomPill: 'nunca responde'
        }
      },
      edges: {
        'co-pt': 'sockets presos (∞)'
      }
    },
    2: {
      shortLabel: 'Timeout duplo',
      title: 'Imponha timeouts explícitos de conexão (500 ms) e leitura (2 s)',
      summary: [
        'Configure tanto um connect timeout curto (500 ms para handshake TCP/TLS) quanto um read timeout limitado (2 s para os bytes de resposta) no RestClient ou WebClient do Spring.',
        'Sockets travados abortam rápido e devolvem threads ao pool de forma limpa, mantendo o Checkout responsivo para o tráfego saudável enquanto falham rapidamente os pagamentos afetados.'
      ],
      callout: {
        label: 'Sempre defina os dois',
        text: 'O connect timeout detecta hosts inacessíveis em milissegundos; o read timeout limita respostas lentas depois que o socket TCP já abriu.'
      },
      changes: [
        'Connect timeout definido em 500 ms no cliente HTTP',
        'Socket read timeout limitado em 2 s',
        'Threads do Tomcat presas: 200/200 → 24/200 saudáveis'
      ],
      metrics: {
        'traffic-amp': { label: 'TIMEOUTS', value: '500ms / 2s' },
        'partner-cpu': { label: 'POOL TOMCAT', value: '24 / 200 ocup.' },
        recovery: { label: 'ESTADO CHECKOUT', value: 'Responsivo ✓' },
        'checkout-p95': { label: 'LIMITE FALHA', value: '≤ 2,0 s' }
      },
      nodes: {
        clients: {
          label: 'Clientes',
          badge: 'retorno rápido',
          bottomPill: 'sem travas ✓'
        },
        checkout: {
          label: 'API de\nCheckout',
          meterDisplay: '24/200 threads',
          badge: 'conn 500ms · read 2s',
          bottomPill: 'threads livres'
        },
        partner: {
          label: 'Parceiro\nPgto',
          badge: 'query lenta',
          bottomPill: 'abortado @ 2s'
        }
      },
      edges: {
        'co-pt': '500ms conn · 2s read'
      }
    },
    3: {
      shortLabel: 'Tempestade 27×',
      title: 'Retries imediatos em várias camadas amplificam o tráfego em 3 × 3 × 3 = 27×',
      summary: [
        'Cada camada adiciona retries "prestativos": Clientes tentam 3×, API Gateway tenta 3× e o Checkout tenta 3× imediatamente sem pausa.',
        'Quando o Parceiro de Pagamento sofre um breve brownout de 20%, os retries se multiplicam entre os saltos em uma enxurrada de 27× — transformando um soluço em queda total em cascata!'
      ],
      callout: {
        label: 'Matemática multiplicativa',
        text: 'Retries se multiplicam pela profundidade da chamada: N camadas com R tentativas geram até R^N chamadas no destino (3^3 = 27×) bem na hora em que ele está mais frágil.'
      },
      changes: [
        'Retries imediatos 3× ingênuos ativados nos 3 saltos',
        'Parceiro de Pagamento afogado sob amplificação de 27×'
      ],
      metrics: {
        'traffic-amp': { label: 'AMPLIFICAÇÃO', value: '27× TEMPEST.!' },
        'partner-cpu': { label: 'CPU PARCEIRO', value: '100% Colapso' },
        recovery: { label: 'RECUPERAÇÃO', value: 'Nunca (Queda)' },
        'checkout-p95': { label: 'P95 CHECKOUT', value: '18,4 s (504)' }
      },
      nodes: {
        clients: {
          label: 'Clientes',
          badge: '3× retries!',
          bottomPill: '1x → 3x'
        },
        gateway: {
          label: 'API\nGateway',
          badge: '3× retries!',
          bottomPill: '3x → 9x'
        },
        checkout: {
          label: 'API de\nCheckout',
          badge: '3× retries!',
          bottomPill: '9x → 27x!'
        },
        partner: {
          label: 'Parceiro\nPgto',
          meterDisplay: '100% CPU',
          badge: 'enxurrada 27×!',
          bottomPill: 'auto-DDoS'
        }
      },
      edges: {
        'c-gw': '3×',
        'gw-co': '9×',
        'co-pt': 'enxurrada 27×!'
      }
    },
    4: {
      shortLabel: 'Backoff expon.',
      title: 'Faça retry em uma única camada com backoff exponencial só em erros seguros',
      summary: [
        'Desative retries nas camadas intermediárias e tente novamente apenas no Checkout usando backoff exponencial (100 ms → 200 ms → 400 ms), dando fôlego ao parceiro.',
        'Reenvie apenas falhas transitórias (503, 429, timeout de socket) em chamadas idempotentes — nunca erros 400/404 ou POSTs não idempotentes sem Idempotency-Key.'
      ],
      callout: {
        label: 'Pré-requisito: idempotência',
        text: 'Um POST de pagamento que deu timeout pode já ter sido gravado no servidor. Sempre anexe um cabeçalho Idempotency-Key antes de reenviar qualquer mutação.'
      },
      changes: [
        'Retries desativados em Clientes e API Gateway (só 1 camada)',
        'Backoff exponencial: 100 ms → 200 ms → 400 ms',
        'Lista permitida: 503 / 429 / Timeout + Idempotency-Key'
      ],
      metrics: {
        'traffic-amp': { label: 'AMPLIFICAÇÃO', value: '≤ 3× (1 camada)' },
        'partner-cpu': { label: 'CPU PARCEIRO', value: '62% Aliviando' },
        recovery: { label: 'BACKOFF', value: '100→200→400ms' },
        'checkout-p95': { label: 'NÃO-REENVIAVEL', value: '400/404 rápido' }
      },
      nodes: {
        clients: {
          label: 'Clientes',
          badge: '1× chamada',
          bottomPill: 'sem loop retry'
        },
        gateway: {
          label: 'API\nGateway',
          badge: 'repasse direto',
          bottomPill: 'sem retries ✓'
        },
        checkout: {
          label: 'API de\nCheckout',
          badge: '100→200→400ms',
          bottomPill: 'Idempotency-Key'
        },
        partner: {
          label: 'Parceiro\nPgto',
          meterDisplay: '62% CPU',
          badge: 'só 503 reenvia',
          bottomPill: '400 falha rápido'
        }
      },
      edges: {
        'co-pt': 'backoff exp. (1 salto)'
      }
    },
    5: {
      shortLabel: 'Efeito manada',
      title: 'Backoff determinístico sincroniza 5.000 retries em ondas de martelada',
      summary: [
        'Suponha que o Parceiro de Pagamento engasgue por 1 segundo. Todos os 5.000 clientes ativos falham juntos em t = 0 e agendam exatamente as mesmas esperas: 100 ms, 300 ms e 700 ms.',
        'Em vez de suavizar a carga, o backoff exponencial fixo marcha todo mundo em uníssono — picos sincronizados continuam derrubando o parceiro repetidamente!'
      ],
      callout: {
        label: 'Ressonância em passo único',
        text: 'Veja os pacotes chegarem em rajadas sincronizadas: quando todos dormem exatamente o mesmo tempo, você só adiou a debandada em 100 ms.'
      },
      changes: [
        '5.000 clientes falham simultaneamente em t = 0 ms',
        'Ondas sincronizadas martelam o parceiro em 100, 300 e 700 ms'
      ],
      metrics: {
        'traffic-amp': { label: 'PADRÃO RETRY', value: 'Picos Sínc.!' },
        'partner-cpu': { label: 'CPU PARCEIRO', value: '96% Martelado' },
        recovery: { label: 'RECUPERAÇÃO', value: '~24 s (Picos)' },
        'checkout-p95': { label: 'TEMPOS ONDA', value: 't=100,300,700' }
      },
      nodes: {
        'cohort-a': { label: 'Grupo A', badge: 'retry @ 100ms' },
        'cohort-b': { label: 'Grupo B', badge: 'retry @ 100ms' },
        'cohort-c': { label: 'Grupo C', badge: 'retry @ 100ms' },
        'sync-timer': {
          label: 'Timer\nSíncrono',
          badge: 'sem jitter!',
          bottomPill: '5.000 sincroniz.'
        },
        partner: {
          label: 'Parceiro\nPgto',
          meterDisplay: '96% CPU',
          badge: 'pico manada!',
          bottomPill: 'cai de novo!'
        }
      },
      edges: {
        'sync-pt': 'onda sincronizada!'
      }
    },
    6: {
      shortLabel: 'Full jitter',
      title: 'Full Jitter quebra a sincronização em um fluxo suave e recuperável',
      summary: [
        'Em vez de dormir uma duração fixa, sorteie uma espera uniforme em [0, min(cap, base × 2^tentativa)] — a fórmula comprovada de Full Jitter da AWS.',
        'Os 5.000 retries se espalham de forma uniforme na janela de backoff, eliminando picos de ressonância para o Parceiro de Pagamento se recuperar em segundos!'
      ],
      callout: {
        label: 'Resultado do AWS Architecture Blog',
        text: 'Nas simulações da AWS, o Full Jitter obtém ao mesmo tempo o menor trabalho total no servidor e a conclusão mais rápida nos clientes em comparação ao backoff puro ou equal jitter.'
      },
      changes: [
        'Full Jitter: espera = random(0, min(cap, base × 2^n))',
        'Picos de CPU no parceiro: 96% martelado → 48% estável',
        'Tempo de recuperação: ~24 s → ~3 s'
      ],
      metrics: {
        'traffic-amp': { label: 'PADRÃO RETRY', value: 'Fluxo Suave' },
        'partner-cpu': { label: 'CPU PARCEIRO', value: '48% Estável' },
        recovery: { label: 'RECUPERAÇÃO', value: '~3 s (Rápido)' },
        'checkout-p95': { label: 'FÓRMULA JITTER', value: 'rand(0, exp)' }
      },
      nodes: {
        'cohort-a': { label: 'Grupo A', badge: 'rand 38ms' },
        'cohort-b': { label: 'Grupo B', badge: 'rand 174ms' },
        'cohort-c': { label: 'Grupo C', badge: 'rand 312ms' },
        'jitter-gate': {
          label: 'Full\nJitter',
          badge: 'rand(0, cap)',
          bottomPill: 'dessincroniz. ✓'
        },
        partner: {
          label: 'Parceiro\nPgto',
          meterDisplay: '48% CPU',
          badge: 'recuperado ✓',
          bottomPill: 'carga plana'
        }
      },
      edges: {
        'jit-pt': 'fluxo uniforme ✓'
      }
    },
    7: {
      shortLabel: 'Cota de retries',
      title: 'Limite retries totais a ≤ 10% com um Retry Budget por serviço',
      summary: [
        'Mesmo retries com jitter em uma camada ainda triplicam a carga (3×) se o parceiro cair por completo. Um Retry Budget usa um token bucket: cada sucesso deposita 1 token, enquanto cada retry custa 10 tokens.',
        'Quando os retries atingem 10% do tráfego normal, tentativas extras são descartadas automaticamente — impedindo sua frota de fazer DDoS na própria recuperação.'
      ],
      callout: {
        label: 'Regra do Google SRE Book',
        text: 'Contadores de retry por requisição não enxergam uma queda global da frota. Uma cota compartilhada de 10% limita a carga extra total a 1,1× mesmo sob 100% de falha no destino.'
      },
      changes: [
        'Token bucket de Retry Budget por cliente (≤ 10% extra)',
        'Amplificação em queda total: 3,0× → máx. 1,1×'
      ],
      metrics: {
        'traffic-amp': { label: 'AMPLIFICAÇÃO', value: '1,1× Cota' },
        'partner-cpu': { label: 'TETO DA COTA', value: '≤ 10% retries' },
        recovery: { label: 'EXCESSO RETRY', value: 'Descartado ✓' },
        'checkout-p95': { label: 'CARGA DESTINO', value: 'Protegida ✓' }
      },
      nodes: {
        clients: {
          label: 'Clientes',
          badge: '1.000 req/s',
          bottomPill: 'entrada estável'
        },
        checkout: {
          label: 'API de\nCheckout',
          badge: 'consulta cota',
          bottomPill: '1x + sondas'
        },
        budget: {
          label: 'Cota de\nRetries',
          meterDisplay: '≤ 10% teto',
          badge: 'máx +100/s',
          bottomPill: 'corta 90% retries'
        },
        partner: {
          label: 'Parceiro\nPgto',
          badge: 'fora do ar!',
          bottomPill: 'carga máx 1,1x'
        }
      },
      edges: {
        'bg-pt': 'limitado ≤ 1,1×'
      }
    },
    8: {
      shortLabel: 'Deadline global',
      title: 'Propague prazos ponta a ponta para nenhum salto fazer trabalho zumbi',
      summary: [
        'Carimbe um prazo absoluto (X-Request-Deadline ou grpc-timeout no gRPC) na borda — por exemplo, 500 ms no total. Cada salto subtrai o tempo gasto antes de chamar o próximo serviço.',
        'Se restarem apenas 40 ms quando o Checkout for chamar o Parceiro de Pagamento (que exige ~120 ms), o Checkout cancela na hora em vez de executar trabalho que o cliente já abandonou!'
      ],
      callout: {
        label: 'Zero requisições zumbi',
        text: 'Sem propagação de deadline, serviços downstream concluem escritas caras no banco e retries muito depois de o app mobile já ter exibido erro de timeout.'
      },
      changes: [
        'Borda carimba cabeçalho de prazo ponta a ponta de 500 ms',
        'Checkout verifica saldo restante (40 ms) → cancela cedo'
      ],
      metrics: {
        'traffic-amp': { label: 'ORÇAMENTO E2E', value: '500 ms total' },
        'partner-cpu': { label: 'NO CHECKOUT', value: '40 ms rest.!' },
        recovery: { label: 'TRABALHO ZUMBI', value: '0% desperdiç. ✓' },
        'checkout-p95': { label: 'DECISÃO', value: 'Cancelar cedo' }
      },
      nodes: {
        mobile: {
          label: 'Cliente\nMobile',
          badge: 'SLO 500 ms',
          bottomPill: 't = 0 ms'
        },
        gateway: {
          label: 'API\nGateway',
          badge: '460 ms rest.',
          bottomPill: 'X-Deadline'
        },
        checkout: {
          label: 'API de\nCheckout',
          badge: '40 ms rest.!',
          bottomPill: 'aborta cedo ✓'
        },
        partner: {
          label: 'Parceiro\nPgto',
          badge: '0 desperdício',
          bottomPill: 'nem chamado'
        }
      },
      edges: {
        'm-gw': '500 ms',
        'gw-co': '460 ms rest.',
        'co-pt': '40ms < mín → pula'
      }
    },
    9: {
      shortLabel: 'Regras de retry',
      title: 'Regras de retry em produção: o que reenviar, como esperar e quando parar',
      summary: [
        'Retries seguros combinam quatro proteções: reenvie apenas operações idempotentes em erros transitórios, limite a 2–3 tentativas com Full Jitter, faça retry em uma única camada e respeite Retry-After.',
        'Combine retries com timeouts explícitos de conexão/leitura, cota de 10% e deadlines propagados para falhas degradarem com suavidade sem cascata.'
      ],
      callout: {
        label: 'Respeite Retry-After',
        text: 'Quando um downstream retorna HTTP 429 ou 503 com o cabeçalho Retry-After, obedeça à janela informada pelo servidor em vez de chutar um backoff menor.'
      },
      metrics: {
        'traffic-amp': { label: 'MÁX TENTATIVAS', value: '2–3 (1 salto)' },
        'partner-cpu': { label: 'FÓRMULA ESPERA', value: 'Full Jitter' },
        recovery: { label: 'TETO DA FROTA', value: '≤ 10% cota' },
        'checkout-p95': { label: 'MUTAÇÕES', value: 'Idemp. Key' }
      },
      nodes: {
        'card-safe': {
          label: 'Seguro para Retry',
          cardLines: [
            'Transitórios: 503, 429, timeout',
            'GET/PUT/DELETE ou Idempotency-Key',
            'Limite estrito de 2–3 tentativas'
          ]
        },
        'card-never': {
          label: 'Nunca Reenvie às Cegas',
          cardLines: [
            'Erros 400, 401, 403, 404, 422',
            'POST não idempotente sem chave',
            'Chamadas com deadline vencido'
          ]
        },
        'card-wait': {
          label: 'Backoff e Jitter',
          cardLines: [
            'random(0, min(cap, base × 2^n))',
            'Obedeça cabeçalho Retry-After',
            'Quebra picos de efeito manada'
          ]
        },
        'card-blast': {
          label: 'Controle de Raio de Impacto',
          cardLines: [
            'Retry em UMA camada (evite 3^N)',
            'Imponha cota ≤ 10% (Retry Budget)',
            'Propague deadlines ponta a ponta'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: injete um brownout e pare uma tempestade de 27× ao vivo',
      summary: [
        'Mude Camadas de Retry para Todas as 3 Camadas (27×), desligue Cota de Retries e escolha Imediato (0 ms) para ver um brownout de 30% derreter o Parceiro em 100% de CPU.',
        'Depois ative Camada Única (3×), Exp + Full Jitter e Cota de Retries (10%) para derrubar a amplificação para 1,1× e recuperar em ~3 segundos.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Defina connect + read timeouts · reenvie só falhas transitórias/idempotentes em 1 camada · randomize com Full Jitter · imponha Cota de 10% e deadlines ponta a ponta.'
      },
      metrics: {
        'traffic-amp': { label: 'AMPLIFICAÇÃO', value: '1,1× Cota' },
        'partner-cpu': { label: 'CPU PARCEIRO', value: '48% Saudável' },
        recovery: { label: 'RECUPERAÇÃO', value: '~3 s (Rápido)' },
        'checkout-p95': { label: 'P95 CHECKOUT', value: '190 ms' }
      },
      nodes: {
        clients: {
          label: 'Clientes',
          badge: 'recupera rápido',
          bottomPill: 'tráfego 1x'
        },
        gateway: {
          label: 'API\nGateway',
          badge: 'sem retries ✓',
          bottomPill: 'cota 10%'
        },
        checkout: {
          label: 'API de\nCheckout',
          badge: 'cota 10% ✓',
          bottomPill: 'full jitter'
        },
        partner: {
          label: 'Parceiro\nPgto',
          meterDisplay: '48% CPU',
          badge: 'recuperando ✓',
          bottomPill: 'folga ok'
        }
      },
      edges: {
        'co-pt': 'limite ≤ 10%'
      }
    }
  },
  sandbox: {
    hint: 'Injete um brownout de 30% e compare retries imediatos, backoff exponencial, full jitter, amplificação em várias camadas e cota de retries.',
    controls: {
      backoff: {
        label: 'Estratégia de Backoff',
        options: {
          immediate: 'Imediato (0 ms)',
          exponential: 'Exponencial (Sem Jitter)',
          'full-jitter': 'Exp + Full Jitter'
        }
      },
      retryHops: {
        label: 'Camadas de Retry',
        options: {
          'all-layers': 'Todas as 3 Camadas (27×)',
          'edge-only': 'Camada Única (3×)'
        }
      },
      retryBudget: {
        label: 'Cota de Retries (10%)'
      },
      brownout: {
        label: 'Brownout 30%'
      }
    },
    metricLabels: {
      'traffic-amp': 'AMPLIFICAÇÃO',
      'partner-cpu': 'CPU PARCEIRO',
      recovery: 'RECUPERAÇÃO',
      'checkout-p95': 'P95 CHECKOUT'
    },
    textMap: {
      // Exact metric values
      '1.0× (Healthy)': '1,0× (Saudável)',
      '0 s (Healthy)': '0 s (Saudável)',
      '27× STORM!': '27× TEMPEST.!',
      '100% Meltdown': '100% Colapso',
      'Never (Outage)': 'Nunca (Queda)',
      '18.4 s (504)': '18,4 s (504)',
      '27× Spikes!': '27× Picos!',
      '99% Spiking': '99% Em picos',
      'Never (Herd)': 'Nunca (Manada)',
      '14.2 s (504)': '14,2 s (504)',
      '27× Overload': '27× Sobrecarga',
      '98% Saturated': '98% Saturado',
      '~90 s (Slow)': '~90 s (Lento)',
      '9.6 s (504)': '9,6 s (504)',
      '1.3× Capped': '1,3× Limitado',
      '84% Pressured': '84% Pressão',
      '~18 s (Choppy)': '~18 s (Instáv.)',
      '1.4 s': '1,4 s',
      '78% Waves': '78% Em ondas',
      '~12 s (Waves)': '~12 s (Ondas)',
      '64% Steady': '64% Estável',
      '3.0× Hammer': '3,0× Martelo',
      '96% Overloaded': '96% Saturado',
      '~45 s (Stalls)': '~45 s (Travas)',
      '3.8 s': '3,8 s',
      '3.0× Herd': '3,0× Manada',
      '91% Herd Spike': '91% Pico manada',
      '~24 s (Spikes)': '~24 s (Picos)',
      '2.1 s': '2,1 s',
      '2.4× Smooth': '2,4× Suave',
      '68% Elevated': '68% Elevado',
      '1.1× Budget': '1,1× Cota',
      '72% Bursty': '72% Rajadas',
      '62% Ripples': '62% Oscilando',
      '48% Healthy': '48% Saudável',
      '~3 s (Fast)': '~3 s (Rápido)',
      // Node labels
      Clients: 'Clientes',
      'Checkout\nAPI': 'API de\nCheckout',
      'Payment\nPartner': 'Parceiro\nPgto',
      // Node badges
      '0% errors': '0% erros',
      '3x armed': '3x armado',
      'single hop': '1 camada',
      'pass-through': 'sem retries',
      'budget capped': 'cota ativa',
      'no retries ✓': 'sem retries ✓',
      '1.3x capped': '1,3x limitado',
      '9x -> 27x!': '9x → 27x!',
      '10% budget ✓': 'cota 10% ✓',
      '504 timeouts!': '504 timeouts!',
      'slow replies': 'respostas lentas',
      'fast recovery': 'recupera rápido',
      '503 storm!': 'tempestade 503!',
      '30% brownout': '30% brownout',
      'recovering ✓': 'recuperando ✓',
      // Node bottomPills
      '1x traffic': 'tráfego 1x',
      '10% budget': 'cota 10%',
      'no budget': 'sem cota',
      'no cap': 'sem limite',
      'full jitter': 'full jitter',
      'exp backoff': 'backoff exp.',
      '0ms retry': 'retry 0ms',
      'sync spikes': 'picos sínc.',
      '0ms immediate': '0ms imediato',
      healthy: 'saudável',
      '3x client': '3x cliente',
      'pinned 100%': 'preso em 100%',
      degraded: 'degradado',
      'headroom ok': 'folga ok',
      // Edge labels
      '27x flood!': 'enxurrada 27x!',
      'capped <=10%': 'limite ≤ 10%'
    }
  }
};
