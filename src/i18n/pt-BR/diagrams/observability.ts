import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Queda às cegas',
      title: 'Checkout leva 4 segundos — grep em 24 pods não revela nada',
      summary: [
        'Usuários reclamam que o checkout trava por 4 segundos, mas rodar grep em logs de texto puro em 24 pods Spring Boot, Redis e Kafka não prova qual salto está lento.',
        'Sem IDs de correlação nem percentis de latência, o plantão perde horas chutando enquanto o Banco de Billing executa em silêncio um table scan de 3,8 segundos.'
      ],
      callout: {
        label: 'Por que logs crus falham',
        text: 'Logs de texto não estruturados mostram linhas isoladas por pod — eles não revelam a latência p99 ponta a ponta nem ligam saltos assíncronos do Kafka.'
      },
      metrics: {
        mttr: { label: 'MTTR', value: '3+ horas' },
        visibility: { label: 'VISIBILIDADE', value: 'Às cegas (grep)' },
        p99: { label: 'P99 CHECKOUT', value: '4.010 ms' },
        pillars: { label: 'TELEMETRIA', value: 'Só logs texto' }
      },
      nodes: {
        gateway: { label: 'Gateway\nBorda', badge: '4.010 ms p99!', bottomPill: 'qual salto?!' },
        checkout: { label: 'Checkout\n24 Pods', badge: 'grep *.log', bottomPill: 'texto puro' },
        redis: { label: 'Cache\nRedis', badge: 'rápido? lento?', bottomPill: 'sem métricas' },
        kafka: { label: 'Kafka\nPedidos', badge: 'lag oculto', bottomPill: 'sem traceId' },
        'billing-db': { label: 'Banco\nBilling', badge: '3,8s ocultos!', bottomPill: 'culpado oculto' },
        'raw-logs': {
          label: 'Logs Crus dos Pods (grep)',
          cardLines: [
            'INFO  pod-14 Checkout iniciado',
            'WARN  pod-07 Requisição lenta',
            'Sem traceId nem tempo por salto!'
          ]
        }
      }
    },
    2: {
      shortLabel: 'RED & USE',
      title: 'Comece por Métricas: RED para APIs e USE para infraestrutura',
      summary: [
        'Métricas são números baratos e agregáveis coletados pelo Prometheus via Micrometer. Instrumente toda API com RED: Rate (taxa), Errors (erros) e Duration (histogramas p50/p95/p99).',
        'Combine RED com USE nos recursos de base — Utilization, Saturation e Errors em CPU do banco, pools HikariCP e lag do Kafka — para disparar alertas em menos de 1 minuto.'
      ],
      callout: {
        label: 'Regra RED vs USE',
        text: 'RED mostra o que o usuário sente (checkout lento); USE mostra qual recurso saturou (HikariCP 20/20, CPU do banco em 94%).'
      },
      changes: [
        'Endpoint Micrometer /actuator/prometheus coletado a cada 15 s',
        'Histogramas RED na API Checkout + gauges USE em DB e Kafka'
      ],
      metrics: {
        mttr: { label: 'DETECÇÃO', value: '< 60 seg ✓' },
        visibility: { label: 'MÉTODO', value: 'RED + USE' },
        p99: { label: 'P99 CHECKOUT', value: '4.010 ms' },
        pillars: { label: 'CAUSA RAIZ', value: 'Mais restrita' }
      },
      nodes: {
        checkout: { label: 'API\nCheckout', badge: 'métricas RED', bottomPill: 'Rate·Err·Dur' },
        infra: { label: 'Recursos\nDB & Kafka', badge: 'métricas USE', bottomPill: 'Util·Sat·Err' },
        prometheus: { label: 'Prometheus\nScraper', badge: 'puxa /metrics', bottomPill: 'Micrometer' },
        'red-card': {
          label: 'RED (Serviços)',
          cardLines: [
            'Rate: 1.240 req/s',
            'Errors: 0,4% HTTP 5xx',
            'Duration: p99 = 4,01 s!'
          ]
        },
        'use-card': {
          label: 'USE (Recursos)',
          cardLines: [
            'Utilization: CPU Banco 94%',
            'Saturation: Hikari 20/20',
            'Errors: lag Kafka 18.400'
          ]
        }
      },
      edges: {
        'co-prom': 'coleta RED',
        'in-prom': 'coleta USE'
      }
    },
    3: {
      shortLabel: 'Cardinalidade',
      title: 'Colocar user_id como label do Prometheus derruba o monitoramento (OOM)',
      summary: [
        'Querendo depurar por cliente, alguém marca métricas com userId ou orderId: http_requests_total{user_id="98421"}.',
        'Cada combinação única cria uma nova série temporal no TSDB do Prometheus — 5 milhões de usuários explodem a cardinalidade, estouram 64 GB de RAM e derrubam o monitoramento por OOM!'
      ],
      callout: {
        label: 'Bomba de cardinalidade',
        text: 'Nunca coloque valores ilimitados (userId, orderId, e-mail, URL crua com UUID) em labels de métrica — o total de séries multiplica entre todos os labels!'
      },
      changes: [
        'Tag ilimitada user_id="..." adicionada ao timer do Micrometer',
        'Índice TSDB do Prometheus explode para 5M+ séries → OOMKilled'
      ],
      metrics: {
        mttr: { label: 'PROMETHEUS', value: 'OOM (Sem RAM)!' },
        visibility: { label: 'SÉRIES TEMP.', value: '5.000.000+' },
        p99: { label: 'RAM TSDB', value: '64 GB OOM' },
        pillars: { label: 'TAG CULPADA', value: 'user_id / UUID' }
      },
      nodes: {
        users: { label: '5M Users\n& Pedidos', badge: 'IDs ilimitados', bottomPill: 'user_id=98421' },
        checkout: { label: 'Checkout\nMicrometer', badge: 'label ruim!', bottomPill: 'tag("user_id")' },
        prometheus: {
          label: 'Prometheus\nTSDB',
          badge: 'OOM (Sem RAM)!',
          bottomPill: '5M séries temp.',
          meterDisplay: '64 GB OOM!'
        },
        'card-bomb': {
          label: 'Conta de Cardinalidade',
          cardLines: [
            'rota(20) × status(5) = 100 séries',
            '× user_id(5.000.000) = 500M!',
            'Índice TSDB esgota RAM → queda'
          ]
        }
      },
      edges: {
        'co-prom': '5M séries!'
      }
    },
    4: {
      shortLabel: 'Baixa card+Logs',
      title: 'Limite labels de métricas — leve IDs para logs estruturados e spans',
      summary: [
        'Mantenha os labels do Prometheus estritamente limitados: template de rota ("/orders/{id}"), classe HTTP ("5xx") e nome do serviço cabem em ~120 séries e 2 GB de RAM.',
        'Envie atributos de alta cardinalidade (orderId, userId, tenantId) para logs JSON estruturados e atributos de span via highCardinalityKeyValue() do Micrometer.'
      ],
      callout: {
        label: 'Separe por cardinalidade',
        text: 'Métricas respondem "quantos e quão lento?" com tags limitadas; logs e spans respondem "para qual usuário e pedido exato?" com campos ilimitados.'
      },
      changes: [
        'Removidos user_id e caminhos UUID crus dos labels do Prometheus',
        'Rota/status limitados em Métricas; IDs em Logs JSON e Spans'
      ],
      metrics: {
        mttr: { label: 'PROMETHEUS', value: 'Saudável 2 GB' },
        visibility: { label: 'SÉRIES TEMP.', value: '~120 limitadas' },
        p99: { label: 'ALTA CARD.', value: 'Logs + Spans' },
        pillars: { label: 'CARDINALIDADE', value: 'Segura ✓' }
      },
      nodes: {
        checkout: { label: 'App\nCheckout', badge: 'Observation API', bottomPill: 'separa tags' },
        router: { label: 'Divisor\nde Tags', badge: 'baixa vs alta', bottomPill: 'por cardinal.' },
        prometheus: {
          label: 'Prometheus\nMétricas',
          badge: '~120 séries ✓',
          bottomPill: 'rota + status',
          meterDisplay: '2 GB RAM'
        },
        loki: { label: 'Logs JSON\n& Spans', badge: 'alta card. OK ✓', bottomPill: 'userId·orderId' }
      },
      edges: {
        'rt-prom': 'tags limitadas',
        'rt-loki': 'JSON + atrib.'
      }
    },
    5: {
      shortLabel: 'W3C traceparent',
      title: 'Propague W3C traceparent em headers HTTP e de registros Kafka',
      summary: [
        'No Gateway de Borda, gere um traceId de 128 bits e injete o header padrão W3C traceparent em cada chamada HTTP para que todo serviço crie um span filho.',
        'Ative observabilidade nos produtores e consumidores Kafka para o traceparent viajar nos headers das mensagens — mantendo workers assíncronos costurados no mesmo trace!'
      ],
      callout: {
        label: 'Nunca perca contexto assíncrono',
        text: 'Esquecer a propagação nos headers do Kafka (ou o TaskDecorator em threads @Async) parte um checkout em traces órfãos desconectados.'
      },
      changes: [
        'Gateway de Borda gera W3C traceparent (traceId + spanId)',
        'Propagado automaticamente em chamadas HTTP e headers do Kafka'
      ],
      metrics: {
        mttr: { label: 'TRACE ID', value: '4bf92f35...' },
        visibility: { label: 'SALTOS HTTP', value: 'Costurados ✓' },
        p99: { label: 'HEADER KAFKA', value: 'Propagado ✓' },
        pillars: { label: 'PADRÃO', value: 'W3C TraceCtx' }
      },
      nodes: {
        gateway: { label: 'Gateway\nBorda', badge: 'inicia traceId', bottomPill: 'span-01' },
        checkout: { label: 'Serviço\nCheckout', badge: 'header HTTP', bottomPill: 'span-02' },
        redis: { label: 'Cache\nRedis', badge: 'span filho', bottomPill: 'span-03' },
        kafka: { label: 'Headers\nKafka', badge: 'traceparent ✓', bottomPill: 'prod→consum.' },
        'billing-db': { label: 'Banco\nBilling', badge: 'mesmo traceId ✓', bottomPill: 'span-05' },
        'w3c-card': {
          label: 'Header W3C traceparent',
          cardLines: [
            '00-4bf92f3577b34da6-00f067aa-01',
            'ver · traceId(128b) · spanId · flag',
            'Viaja nos headers HTTP e Kafka'
          ]
        }
      },
      edges: {
        'co-kf': 'header Kafka'
      }
    },
    6: {
      shortLabel: 'Cascata spans',
      title: 'A cascata de spans isola o SQL de 3.840 ms em 15 segundos',
      summary: [
        'Abrir o trace costurado mostra o tempo exato de cada salto: Gateway (4 ms) → Checkout (12 ms) → Redis (1 ms) → Kafka (8 ms) → Banco Billing (3.840 ms).',
        'Um único índice ausente em invoices(tenant_id, status) responde por 99% da latência do checkout — reduzindo 3 horas de sala de crise para 15 segundos.'
      ],
      callout: {
        label: 'Clareza do caminho crítico',
        text: 'Tracing distribuído encerra a troca de culpas entre times: você vê na hora se o tempo foi gasto em rede, fila, GC ou em uma query SQL.'
      },
      changes: [
        'Cascata ponta a ponta expõe Banco Billing em 3.840 ms (99% do total)',
        'MTTR cai de 3+ horas de grep às cegas para 15 segundos'
      ],
      metrics: {
        mttr: { label: 'MTTR', value: '15 segundos ✓' },
        visibility: { label: 'GARGALO', value: 'Banco Billing' },
        p99: { label: 'SPAN LENTO', value: '3.840 ms (99%)' },
        pillars: { label: 'AÇÃO', value: 'Criar índice SQL' }
      },
      nodes: {
        gateway: { label: 'Gateway\nBorda', badge: '4 ms ✓', bottomPill: 'span-01' },
        checkout: { label: 'Serviço\nCheckout', badge: '12 ms ✓', bottomPill: 'span-02' },
        redis: { label: 'Cache\nRedis', badge: '1 ms ✓', bottomPill: 'span-03' },
        kafka: { label: 'Kafka\nPedidos', badge: '8 ms ✓', bottomPill: 'span-04' },
        'billing-db': {
          label: 'Banco\nBilling',
          badge: 'SEQ SCAN!',
          bottomPill: 'falta índice',
          meterDisplay: '3.840 ms!'
        },
        'waterfall-card': {
          label: 'Cascata do Trace (3.865 ms)',
          cardLines: [
            'GW 4ms · Checkout 12ms · Redis 1ms',
            'Kafka 8ms → SQL Billing 3.840ms',
            'Causa raiz isolada em 15 segundos!'
          ]
        }
      }
    },
    7: {
      shortLabel: 'Link log-trace',
      title: 'Conecte os 3 pilares: Exemplars → Trace → logs JSON com SLF4J MDC',
      summary: [
        'O Micrometer Tracing grava traceId e spanId automaticamente no SLF4J MDC, garantindo que cada linha de log JSON carregue o contexto do trace ativo.',
        'Exemplars do Prometheus anexam um traceId de amostra aos buckets do histograma — permitindo pular em um clique do pico p99 para a cascata e os logs exatos do pod!'
      ],
      callout: {
        label: 'Três pilares em um fluxo',
        text: 'Métricas alertam (o que quebrou) → Exemplar abre o Trace (onde travou) → traceId filtra os Logs JSON (por que aquele pedido falhou).'
      },
      changes: [
        'Exemplars do Prometheus ligam picos de histograma a traceIds reais',
        'SLF4J MDC injeta traceId + spanId em toda linha de log JSON'
      ],
      metrics: {
        mttr: { label: 'FLUXO', value: 'Pulo 1 clique ✓' },
        visibility: { label: 'MÉTRICA→TRACE', value: 'Exemplars' },
        p99: { label: 'TRACE→LOGS', value: 'SLF4J MDC' },
        pillars: { label: '3 PILARES', value: 'Correlac. ✓' }
      },
      nodes: {
        prometheus: { label: 'Prometheus\nMétricas', badge: 'pico p99!', bottomPill: 'ponto Exemplar' },
        tempo: { label: 'Tempo /\nJaeger', badge: 'trace=4bf92f', bottomPill: 'cascata spans' },
        loki: { label: 'Logs JSON\nLoki', badge: 'MDC traceId', bottomPill: 'log exato pod' },
        checkout: { label: 'Spring\nMicrometer', badge: 'MDC auto ✓', bottomPill: 'emite os 3' },
        'mdc-card': {
          label: 'Log JSON via SLF4J MDC',
          cardLines: [
            '{"level":"ERROR","pod":"bill-7f",',
            ' "traceId":"4bf92f35","spanId":"a19c",',
            ' "orderId":"ord-8821","ms":3840}'
          ]
        }
      },
      edges: {
        'prom-tempo': 'clique Exemplar',
        'tempo-loki': 'filtra traceId'
      }
    },
    8: {
      shortLabel: 'Head vs Tail',
      title: 'Head sampling perde 500s raros — Tail sampling retém todo erro',
      summary: [
        'Gravar 100% dos traces a 50.000 req/s custa uma fortuna. Head sampling joga uma moeda de 1% na borda, economizando muito — mas descarta 99% dos erros HTTP 500 raros!',
        'Tail sampling no OpenTelemetry Collector armazena spans em buffer por alguns segundos até o fim do trace, retendo 100% dos erros e lentidões (> 1 s) mais 1% do tráfego saudável.'
      ],
      callout: {
        label: 'Trade-off do Tail sampling',
        text: 'Tail sampling exige roteamento por traceId (load-balancing exporter) para que todos os spans de um trace cheguem ao mesmo pod do Collector antes da decisão.'
      },
      changes: [
        'Head sampling cego de 1% substituído por Tail sampling no OTel',
        'Política: guardar 100% dos erros e traces >1s + 1% saudáveis'
      ],
      metrics: {
        mttr: { label: '100% TRACES', value: '$$$ Muito caro' },
        visibility: { label: 'HEAD (1%)', value: 'Perde 99% 5xx' },
        p99: { label: 'TAIL SMART', value: '100% 5xx + >1s' },
        pillars: { label: 'VOLUME', value: '~2% salvo ✓' }
      },
      nodes: {
        traffic: { label: 'Tráfego\n50k req/s', badge: '0,2% 500 lento', bottomPill: '100% caro demais' },
        head: { label: 'Amostra\nHead 1%', badge: 'moeda 1%', bottomPill: 'decide no início' },
        tail: { label: 'Amostra\nTail OTel', badge: 'buffer ~10 s', bottomPill: 'olha resultado' },
        'head-out': { label: 'Storage\nHead', badge: '99% erros perd.!', bottomPill: 'barato e cego' },
        'tail-out': { label: 'Storage\nTail', badge: '100% erros ✓', bottomPill: '1% saudáveis' }
      },
      edges: {
        'tr-head': 'na entrada',
        'tr-tail': 'todos spans',
        'head-st': '1% cego',
        'tail-st': '5xx + >1s'
      }
    },
    9: {
      shortLabel: 'Pipeline OTel',
      title: 'O OpenTelemetry Collector desacopla seus serviços dos fornecedores',
      summary: [
        'Os serviços Spring Boot emitem OTLP padrão (gRPC/HTTP) uma única vez para o OpenTelemetry Collector: Receivers recebem, Processors agrupam, mascaram PII e fazem tail sampling, e Exporters distribuem.',
        'Trocar Jaeger por Grafana Tempo, ou Datadog por Prometheus + Loki, vira uma mudança no YAML do Collector — zero redeploy das aplicações!'
      ],
      callout: {
        label: 'Defesa em profundidade para PII',
        text: 'Centralizar processadores de redação no OTel Collector mascara cartões, JWTs e e-mails antes da telemetria tocar qualquer banco de logs.'
      },
      changes: [
        'Pipeline do OTel Collector: Receivers → Processors → Exporters',
        'Apps falam OTLP neutro; zero lock-in de SDK de fornecedor'
      ],
      metrics: {
        mttr: { label: 'PROTOCOLO', value: 'OTLP (aberto)' },
        visibility: { label: 'PROCESSORS', value: 'Batch·PII·Tail' },
        p99: { label: 'LOCK-IN', value: 'Zero ✓' },
        pillars: { label: 'BACKENDS', value: 'Prom·Tempo·Loki' }
      },
      nodes: {
        apps: { label: 'Serviços\nSpring', badge: 'OTLP gRPC', bottomPill: 'sem lock-in' },
        otel: { label: 'Coletor\nOTel', badge: 'Recv→Proc→Exp', bottomPill: 'batch·PII·tail' },
        prometheus: { label: 'Prometheus\nMétricas', badge: 'RED & USE', bottomPill: 'Exemplars' },
        tempo: { label: 'Tempo /\nJaeger', badge: 'Traces Tail', bottomPill: 'cascatas' },
        loki: { label: 'Logs\nLoki', badge: 'sem PII ✓', bottomPill: 'JSON MDC' }
      },
      edges: {
        'app-otel': 'OTLP',
        'otel-prom': 'Métricas',
        'otel-tempo': 'Traces',
        'otel-loki': 'Logs'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: ajuste amostragem, cardinalidade e propagação no Kafka',
      summary: [
        'Compare como Head 1%, Tail Smart e 100% equilibram Captura de Erros contra Custo de Ingestão quando um HTTP 500 lento de 0,2% atinge o Banco de Billing.',
        'Mude Labels de Métrica para user_id para disparar um OOM real no Prometheus, ou desligue o header traceparent no Kafka para ver o trace quebrar ao meio.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Métricas RED/USE com labels limitados · W3C traceparent em HTTP e Kafka · SLF4J MDC + Exemplars · OTel Collector com Tail sampling e redação de PII.'
      },
      metrics: {
        mttr: { label: 'MTTR / DIAGNÓSTICO', value: '15 seg (Achou ✓)' },
        'error-capture': { label: 'CAPTURA DE ERROS', value: '100% Capturado ✓' },
        'prom-ram': { label: 'RAM PROMETHEUS', value: 'Saudável 2 GB' },
        'ingest-cost': { label: 'CUSTO INGESTÃO', value: '$2,1k/mês (Ótimo)' }
      },
      nodes: {
        'sb-checkout': { label: 'Pods\nCheckout', badge: 'tags limitadas ✓', bottomPill: 'OTLP + MDC' },
        'sb-kafka': { label: 'Tópico\nKafka', badge: 'traceparent ✓', bottomPill: 'ctx ligado' },
        'sb-billing': {
          label: 'Banco\nBilling',
          badge: '0,2% lento 500!',
          bottomPill: 'falta índice',
          meterDisplay: '3,8s · 500!'
        },
        'sb-prom': {
          label: 'Prometheus\nTSDB',
          badge: 'RED + USE ✓',
          bottomPill: '~120 séries',
          meterDisplay: '2 GB RAM'
        },
        'sb-otel': { label: 'Coletor\nOTel', badge: 'Tail: 100% erro', bottomPill: 'salva >1s + 5xx' }
      },
      edges: {
        'sb-co-prom': 'RED limitado',
        'sb-co-otel': 'spans OTLP',
        'sb-db-otel': 'span ligado'
      }
    }
  },
  sandbox: {
    hint: 'Altere a estratégia de amostragem, quebre a cardinalidade ou a propagação no Kafka e veja MTTR, Captura de Erros e RAM do Prometheus reagirem ao vivo.',
    controls: {
      sampling: {
        label: 'Amostragem de Traces',
        options: {
          none: 'Nenhuma (Tracing OFF)',
          'head-1pct': 'Head Sampling (1%)',
          'tail-smart': 'Tail Smart (Erros + >1s)',
          'all-100pct': 'Todos os Spans (100%)'
        }
      },
      metricLabels: {
        label: 'Labels de Métrica',
        options: {
          'bounded-route': 'Limitados (rota, status)',
          'high-card-userid': 'Alta Card. (user_id!)'
        }
      },
      kafkaContextProp: {
        label: 'Header traceparent no Kafka'
      },
      injectSlowError: {
        label: 'Injetar 0,2% Erro 500 Billing'
      }
    },
    metricLabels: {
      mttr: 'MTTR / DIAGNÓSTICO',
      'error-capture': 'CAPTURA DE ERROS',
      'prom-ram': 'RAM PROMETHEUS',
      'ingest-cost': 'CUSTO INGESTÃO'
    },
    textMap: {
      // Exact metric values
      'OOM 64 GB!': 'OOM 64 GB!',
      'Healthy 2 GB': 'Saudável 2 GB',
      '$42k/mo (Extreme)': '$42k/mês (Extremo)',
      '$14k/mo (TSDB!)': '$14k/mês (TSDB!)',
      '$400/mo (Minimal)': '$400/mês (Mínimo)',
      '$1.2k/mo (Low)': '$1,2k/mês (Baixo)',
      '$2.1k/mo (Optimal)': '$2,1k/mês (Ótimo)',
      '$28k/mo (Huge!)': '$28k/mês (Alto!)',
      'Tracing OFF': 'Tracing Deslig.',
      'Broken Trace!': 'Trace Quebrado!',
      '1% Healthy Only': 'Só 1% Saudável',
      'Ready (Tail ✓)': 'Pronto (Tail ✓)',
      '100% Stored': '100% Gravado',
      '0% Blind!': '0% Às Cegas!',
      '~1% Missed!': '~1% Perdido!',
      '100% Caught ✓': '100% Capturado ✓',
      'Monitoring Down!': 'Monitor. Caído!',
      'No Incident ✓': 'Sem Incidente ✓',
      '4+ hrs (Blind)': '4+ h (Às Cegas)',
      '3 hrs (grep)': '3 h (grep)',
      '90 min (Split)': '90 min (Partido)',
      '2 hrs (Missed)': '2 h (Perdido)',
      '45 sec (No Prom)': '45 seg (Sem Prom)',
      '15 sec (Found ✓)': '15 seg (Achou ✓)',
      // Node labels
      'Checkout\nPods': 'Pods\nCheckout',
      'Kafka\nTopic': 'Tópico\nKafka',
      'Billing\nDB': 'Banco\nBilling',
      'Prometheus\nTSDB': 'Prometheus\nTSDB',
      'OTel\nCollector': 'Coletor\nOTel',
      // Node badges
      'tag(user_id)!': 'tag(user_id)!',
      'bounded tags ✓': 'tags limitadas ✓',
      'no trace ctx': 'sem ctx trace',
      'traceparent ✓': 'traceparent ✓',
      'header dropped!': 'header perdido!',
      '0.2% slow 500!': '0,2% lento 500!',
      'healthy 12 ms': 'saudável 12 ms',
      'OOMKilled!': 'OOM (Sem RAM)!',
      'RED + USE ✓': 'RED + USE ✓',
      'Tail: 100% err': 'Tail: 100% erro',
      '1% drops 500!': '1% perde 500!',
      'Head 1% sample': 'Amostra Head 1%',
      '100% $$$ cost!': '100% custo $$$!',
      '2 orphan traces': '2 traces órfãos',
      // Node bottomPills
      'OTLP + MDC': 'OTLP + MDC',
      'logs only': 'só logs',
      'events only': 'só eventos',
      'context linked': 'ctx ligado',
      'trace breaks': 'trace quebra',
      'orphan span!': 'span órfão!',
      'missing index': 'falta índice',
      '200 OK': '200 OK',
      '5M user_id tags': '5M tags user_id',
      '~120 series': '~120 séries',
      'keeps >1s + 5xx': 'salva >1s + 5xx',
      'spans disabled': 'spans deslig.',
      'decides at entry': 'decide entrada',
      'stores all spans': 'grava todos spans',
      'no Kafka link': 'sem link Kafka',
      // Meter displays
      '3.8s · 500!': '3,8s · 500!',
      '12 ms OK': '12 ms OK',
      '64 GB OOM!': '64 GB OOM!',
      '2 GB RAM': '2 GB RAM',
      // Edge labels
      '5M series!': '5M séries!',
      'bounded RED': 'RED limitado',
      'OTLP spans': 'spans OTLP',
      disabled: 'desligado',
      'no spans': 'sem spans',
      'orphan span': 'span órfão',
      'linked span': 'span ligado'
    }
  }
};
