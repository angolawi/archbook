import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  sandbox: {
    hint: 'Leve a utilização acima de 85%, aumente o fan-out e ative Hedged Requests ou offload assíncrono no Kafka.',
    controls: {
      utilization: { label: 'Utilização do Servidor', unit: '%' },
      fanout: { label: 'Fan-out Paralelo', unit: 'chamadas' },
      hedged: { label: 'Hedged Requests' },
      asyncOffload: { label: 'Offload para Kafka' }
    },
    metricLabels: {
      util: 'UTILIZAÇÃO',
      p50: 'MEDIANA P50',
      p95: 'LATÊNCIA P95',
      p99: 'CAUDA P99',
      'tail-hit': 'FAN-OUT LENTO'
    },
    textMap: {
      Users: 'Usuários',
      'API Callers': 'Clientes API',
      ' queued': ' na fila',
      'hedged retries': 'retries hedged',
      Pricing: 'Preços',
      Inventory: 'Estoque',
      '1% GC pause': '1% pausa GC',
      Promos: 'Promoções',
      'Kafka\nAsync': 'Kafka\nAssínc.',
      'offloaded work': 'trabalho assínc.'
    }
  },
  steps: {
    1: {
      shortLabel: 'Linha de base',
      title: 'Latência vs throughput: velocidade vs volume',
      summary: [
        'Latência é quanto tempo leva uma única requisição (ms); throughput é quantas requisições o sistema conclui por segundo (QPS).',
        'Adicionar servidores eleva o throughput (mais faixas na rodovia), mas não faz uma requisição isolada sem congestionamento terminar mais rápido.'
      ],
      callout: {
        label: 'Distinção-chave',
        text: 'Melhore latência removendo hops ou usando cache; melhore throughput paralelizando em mais workers.'
      },
      metrics: {
        qps: { label: 'THROUGHPUT', value: '1.200 / s' },
        p50: { label: 'LATÊNCIA P50', value: '32 ms' },
        p99: { label: 'LATÊNCIA P99', value: '68 ms' },
        util: { label: 'UTILIZAÇÃO', value: '40%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { label: 'API de\nPedidos' },
        'svc-b': { label: 'Postgres' }
      }
    },
    2: {
      shortLabel: 'Médias enganam',
      title: 'Médias escondem uma tail latency terrível',
      summary: [
        'Seu dashboard mostra uma média saudável de 45 ms, mas clientes VIP com carrinhos grandes esperam 1,4 segundo.',
        'Como 95% das requisições são rápidas, uma cauda lenta de 5% mal mexe na média — acompanhe sempre os percentis p95 e p99.'
      ],
      callout: {
        label: 'Atenção',
        text: 'O 1% mais lento das requisições costuma pertencer aos seus usuários mais pesados e valiosos.'
      },
      changes: [
        '5% de queries lentas em carrinhos grandes',
        'Média parece calma (45 ms), p99 salta para 1,4 s'
      ],
      metrics: {
        qps: { label: 'MÉDIA (AVG)', value: '45 ms' },
        p50: { label: 'MEDIANA P50', value: '30 ms' },
        p99: { label: 'CAUDA P99', value: '1,4 s' },
        util: { label: 'UTILIZAÇÃO', value: '55%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { label: 'API de\nPedidos' },
        'svc-b': { label: 'Postgres', badge: 'p99 = 1,4 s' },
        'pct-card': {
          label: 'Percentis de Latência',
          cardLines: [
            'p50 (mediana):  30 ms',
            'p95 (1 em 20): 190 ms',
            'p99 (1 em 100): 1,4 s'
          ]
        }
      }
    },
    3: {
      shortLabel: 'Abismo da fila',
      title: 'Acima de 80% de utilização, a fila vira um precipício',
      summary: [
        'A latência não cresce linearmente com o tráfego: quando CPU ou thread pools passam de ~80%, as requisições começam a empilhar em fila de espera.',
        'A 95% de utilização, o tempo de fila domina o tempo de serviço e a latência p99 explode exponencialmente.'
      ],
      callout: {
        label: 'Regra da teoria das filas',
        text: 'Em filas M/M/1, a espera escala com 1 / (1 − ρ). Ir de 50% para 95% de utilização multiplica a espera na fila por 10×.'
      },
      changes: [
        'Utilização: 55% → 95%',
        'Fila de espera dispara (64 na fila), p99 → 2,6 s'
      ],
      metrics: {
        qps: { label: 'THROUGHPUT', value: '2.800 / s' },
        p50: { label: 'LATÊNCIA P50', value: '240 ms' },
        p99: { label: 'LATÊNCIA P99', value: '2,6 s' },
        util: { label: 'UTILIZAÇÃO', value: '95%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { label: 'API de\nPedidos', badge: '64 na fila' },
        'svc-b': { label: 'Postgres' }
      }
    },
    4: {
      shortLabel: 'Lei de Little',
      title: 'Dimensione concorrência com a Lei de Little (L = λ × W)',
      summary: [
        'A Lei de Little conecta concorrência (L), taxa de chegada (λ) e latência (W): a 2.000 req/s e 100 ms, há 200 requisições simultâneas em voo.',
        'Se uma dependência triplica a latência para 300 ms, a concorrência triplica para 600 — esgotando na hora um pool Tomcat de 200 threads!'
      ],
      callout: {
        label: 'Dimensionamento JVM',
        text: 'Dependências lentas matam o throughput prendendo threads como reféns — imponha timeouts estritos e limites no HikariCP.'
      },
      changes: [
        'Cálculo de concorrência pela Lei de Little'
      ],
      metrics: {
        qps: { label: 'CHEGADA (λ)', value: '2.000 / s' },
        p50: { label: 'LATÊNCIA (W)', value: '100 ms' },
        p99: { label: 'EM VOO (L)', value: '200 reqs' },
        util: { label: 'SE W → 300ms', value: '600 reqs!' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { label: 'API de\nPedidos', bottomPill: '200 threads' },
        'svc-b': { label: 'Postgres' },
        'little-card': {
          label: 'Lei de Little: L = λ × W',
          cardLines: [
            '2.000/s × 0,1s = 200 ativas',
            '2.000/s × 0,3s = 600 ativas!',
            'Pool de 200 → 400 na fila'
          ]
        }
      }
    },
    5: {
      shortLabel: 'Cauda em fan-out',
      title: 'Fan-out de microsserviços amplifica a tail latency',
      summary: [
        'Uma página chama 10 microsserviços em paralelo; ela só pode ser renderizada quando o mais lento dos 10 responder.',
        'Mesmo que cada serviço seja rápido 99% do tempo, a chance de pegar ao menos uma chamada lenta salta para 1 − 0,99¹⁰ ≈ 9,6%!'
      ],
      callout: {
        label: 'The Tail at Scale',
        text: 'Com 50 chamadas em fan-out, um backend 99% rápido faz ~40% das páginas carregarem com resposta lenta de cauda.'
      },
      changes: [
        'Fan-out paralelo entre microsserviços',
        'Pausa de GC em 1% do Estoque atrasa toda a resposta'
      ],
      metrics: {
        qps: { label: 'FAN-OUT', value: '10 chamadas' },
        p50: { label: 'P99 POR SVC', value: '1% lento' },
        p99: { label: 'LENTO GERAL', value: '9,6%' },
        util: { label: 'P99 PÁGINA', value: '980 ms' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { bottomPill: 'espera o mais lento' },
        'svc-a': { label: 'Preços' },
        'svc-b': { label: 'Estoque', badge: 'pausa GC 940 ms' },
        'svc-c': { label: 'Promoções' }
      }
    },
    6: {
      shortLabel: 'Hedged calls',
      title: 'Controle picos de cauda com hedged requests',
      summary: [
        'Em leituras seguras e idempotentes, aguarde a duração p95 normal (~40 ms); se a 1ª réplica não respondeu, dispare uma chamada reserva a uma 2ª réplica e use quem terminar primeiro.',
        'Hedged requests adicionam apenas ~5% de carga extra enquanto reduzem a tail latency p99 em mais da metade.'
      ],
      callout: {
        label: 'Requisito de segurança',
        text: 'Faça hedge apenas em leituras idempotentes — nunca em escritas não idempotentes — e use um retry budget para evitar amplificar sobrecarga.'
      },
      changes: [
        'Leitura hedged disparada após o tempo p95',
        'Latência p99 da página: 980 ms → 145 ms'
      ],
      metrics: {
        qps: { label: 'CARGA EXTRA', value: '+5%' },
        p50: { label: 'LATÊNCIA P50', value: '35 ms' },
        p99: { label: 'P99 PÁGINA', value: '145 ms' },
        util: { label: 'MODO', value: 'leituras hedged' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { bottomPill: '1ª resposta vence' },
        'svc-a': { label: 'Est. #1', badge: 'pausa GC' },
        'svc-b': { label: 'Est. #2', badge: 'venceu em 22 ms!' }
      },
      edges: {
        'gw-a': 'req #1 (lenta)',
        'gw-b': 'hedge @ 40 ms'
      }
    },
    7: {
      shortLabel: 'Fluxo assínc.',
      title: 'Encurte o caminho crítico com Kafka',
      summary: [
        'Cada dependência síncrona soma sua latência e seu risco de falha à requisição do usuário.',
        'Publicar OrderPlaced no Kafka leva ~3 ms e tira e-mails, antifraude e analytics do caminho crítico do usuário.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'A chamada de rede mais rápida é aquela que você não faz enquanto o usuário está esperando.'
      },
      changes: [
        'Tópico Kafka para efeitos colaterais assíncronos',
        'Hops no caminho crítico reduzidos de 4 → 2'
      ],
      metrics: {
        qps: { label: 'HOPS SÍNCRONOS', value: '2 hops' },
        p50: { label: 'LATÊNCIA P50', value: '28 ms' },
        p99: { label: 'LATÊNCIA P99', value: '95 ms' },
        util: { label: 'TRABALHO ASSÍNC.', value: 'Kafka' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { label: 'API de\nPedidos' },
        'svc-b': { label: 'DB Pedidos' },
        kafka: { label: 'Eventos\nKafka', badge: 'e-mail + BI assínc.' }
      },
      edges: {
        'gw-b': '12 ms',
        'gw-k': 'emite em 3 ms'
      }
    },
    8: {
      shortLabel: 'Deadlines',
      title: 'Propague deadlines ponta a ponta, não timeouts cegos',
      summary: [
        'Se o usuário desiste após 2 segundos, deixar uma query SQL rodar por 30 segundos desperdiça CPU em uma resposta morta.',
        'Propague um cabeçalho de deadline restante (como gRPC Deadline) para que cada hop cancele prontamente ao estourar o orçamento.'
      ],
      callout: {
        label: 'Regra de orçamento',
        text: 'Cada hop subtrai o tempo já gasto antes de chamar o próximo — nunca exceda o tempo restante do chamador.'
      },
      metrics: {
        qps: { label: 'DEADLINE', value: '500 ms' },
        p50: { label: 'DESPERDÍCIO', value: '0%' },
        p99: { label: 'QUERIES VELHAS', value: 'canceladas' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { badge: 'budget: 500 ms' },
        'svc-b': { label: 'Pedidos', badge: 'restam: 410 ms' },
        'svc-c': { label: 'Postgres', badge: 'statement_timeout' }
      },
      edges: {
        'gw-b': '410 ms rest.',
        'b-c': '350 ms rest.'
      }
    },
    9: {
      shortLabel: 'Medir p99',
      title: 'Instrumente histogramas (não médias) com Micrometer',
      summary: [
        'Nunca faça a média de percentis pré-calculados entre pods — a média dos p99s é matematicamente sem sentido.',
        'Emita buckets de histograma Prometheus/OpenTelemetry pelo Micrometer no Spring Boot para agregar p95 e p99 globais com precisão.'
      ],
      callout: {
        label: 'Bug comum',
        text: 'Tirar a média do p99 local de 10 pods esconde completamente um único pod degradado.'
      },
      metrics: {
        qps: { label: 'TIPO MÉTRICA', value: 'histograma' },
        p50: { label: 'AGREGAÇÃO', value: 'p99 global' },
        p99: { label: 'PONTOS CEGOS', value: 'nenhum' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        gateway: { label: 'Pods\nSpring', bottomPill: 'buckets Micrometer' },
        'svc-b': { label: 'Prometheus', badge: 'histogram_quantile()' }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: aumente utilização e fan-out e veja o p99 disparar',
      summary: [
        'Arraste a Utilização acima de 85% e suba o Fan-out Paralelo para 16+ chamadas para ver a tail latency p99 disparar enquanto o p50 parece calmo.',
        'Depois ative Hedged Requests e Offload para Kafka para ver o p99 voltar para dentro do SLO.'
      ],
      callout: {
        label: 'Resumo',
        text: 'Meça p95/p99 com histogramas · mantenha utilização abaixo de ~75% · use hedge em leituras fan-out idempotentes · mova trabalho não crítico ao Kafka.'
      },
      metrics: {
        util: { label: 'UTILIZAÇÃO', value: '70%' },
        p50: { label: 'MEDIANA P50', value: '23 ms' },
        p95: { label: 'LATÊNCIA P95', value: '88 ms' },
        p99: { label: 'CAUDA P99', value: '185 ms' },
        'tail-hit': { label: 'FAN-OUT LENTO', value: '15%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        'svc-a': { label: 'Preços' },
        'svc-b': { label: 'Estoque' },
        'svc-c': { label: 'Promoções' }
      }
    }
  }
};
