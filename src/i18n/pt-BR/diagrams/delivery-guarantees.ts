import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'At-most-once',
      title: 'Auto-commit antes de processar perde o Pagamento #50 em silêncio',
      summary: [
        'Com auto-commit no poll(), o consumidor avança o offset do Kafka para 50 no instante em que busca o lote — antes de gravar qualquer coisa no Postgres.',
        'Quando o pod cai no meio do processamento, o worker reiniciado retoma do offset 51 e o Pagamento #50 desaparece sem alerta nem erro.'
      ],
      callout: {
        label: 'Perda silenciosa de dados',
        text: 'At-most-once serve para métricas efêmeras ou logs de clique, mas é catastrófico para pagamentos, faturas ou atendimento de pedidos.'
      },
      metrics: {
        integrity: { label: 'INTEGRIDADE', value: 'Perdeu #50!' },
        'commit-order': { label: 'ORDEM COMMIT', value: 'Antes do DB' },
        flow: { label: 'GARANTIA', value: 'At-most-once' },
        lag: { label: 'OFFSET KAFKA', value: '51 (pulado)' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'emite #50',
          bottomPill: 'evento pagto'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'offset → 51',
          bottomPill: 'auto-commitado'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: 'Queda OOM!',
          bottomPill: 'caiu pré-DB'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: '#50 sumiu!',
          bottomPill: 'nunca gravado'
        },
        'step1-card': {
          label: 'Linha do Tempo At-Most-Once',
          cardLines: [
            '1. poll() busca #50 e faz auto-commit do offset',
            '2. Pod cai antes do INSERT no Postgres',
            '3. Reinício lê #51 → #50 perdido para sempre!'
          ]
        }
      }
    },
    2: {
      shortLabel: 'At-least-once',
      title: 'Commite offsets SÓ após o Postgres commitar — zero perda, mas duplicatas',
      summary: [
        'Desativamos o auto-commit e enviamos commitSync() ao Kafka somente após o Postgres concluir sua transação. Uma queda antes do commit no DB reprocessa #50 com segurança.',
        'Porém, se o pod cair na pequena janela APÓS o Postgres commitar e ANTES de o Kafka receber o commit do offset, o reinício reentrega #50 e cobra duas vezes!'
      ],
      callout: {
        label: 'A janela de reentrega',
        text: 'At-least-once garante zero mensagens perdidas, mas todo consumidor Kafka precisa assumir que qualquer mensagem pode chegar duas ou mais vezes.'
      },
      changes: [
        'Commit manual de offset após a transação do Postgres concluir',
        'Modo de falha muda: perda silenciosa → entrega duplicada'
      ],
      metrics: {
        integrity: { label: 'INTEGRIDADE', value: '#50 Duplicado!' },
        'commit-order': { label: 'ORDEM COMMIT', value: 'Após o DB' },
        flow: { label: 'GARANTIA', value: 'At-least-once' },
        lag: { label: 'PERDA DE DADOS', value: 'Zero ✓' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'emite #50',
          bottomPill: 'evento pagto'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'reenvia #50',
          bottomPill: 'offset ainda 50'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: 'queda pré-ACK',
          bottomPill: 'pod reiniciado'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: 'cobrou 2x!',
          bottomPill: '#50 + #50 dup'
        },
        'step2-card': {
          label: 'Janela de Duplicidade',
          cardLines: [
            '1. Postgres commita Pagamento #50 ✓',
            '2. Pod cai antes do commitSync() no Kafka',
            '3. Reinício relê #50 → cobrança dupla!'
          ]
        }
      }
    },
    3: {
      shortLabel: 'Idempotente',
      title: 'At-Least-Once + Consumidor Idempotente = Processamento Efetivamente-Once',
      summary: [
        'Dentro da mesma transação do Postgres, inserimos event_id em uma tabela processed_events (PRIMARY KEY) com ON CONFLICT DO NOTHING antes de aplicar o débito no ledger.',
        'Quando o Kafka reentrega #50 após uma queda, a constraint PK detecta a duplicata atomicamente e ignora o efeito colateral — zero perda e zero cobrança dupla!'
      ],
      callout: {
        label: 'O padrão-ouro em produção',
        text: 'Transporte at-least-once somado a uma tabela atômica de deduplicação no banco alcança semântica de negócio efetivamente-once em qualquer banco externo.'
      },
      changes: [
        'Tabela processed_events(event_id PK) na mesma TX do Postgres',
        'Duplicata #50 → ON CONFLICT DO NOTHING (no-op seguro)'
      ],
      metrics: {
        integrity: { label: 'INTEGRIDADE', value: 'Zero Perda ✓' },
        'commit-order': { label: 'GUARDA DEDUP', value: 'PK na mesma TX' },
        flow: { label: 'SEMÂNTICA', value: 'Efetiv.-1x' },
        lag: { label: 'DUPLICATAS', value: 'Bloqueadas ✓' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'event_id: #50',
          bottomPill: 'chave UUID'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'at-least-once',
          bottomPill: 'reentrega ok'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: 'commit pós-DB',
          bottomPill: 'idempotente'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: 'ON CONFLICT ✓',
          bottomPill: 'aplicado 1x ✓'
        },
        'step3-card': {
          label: 'Única TX Atômica no Postgres',
          cardLines: [
            'INSERT INTO processed_events(id) ON CONFLICT DO NOTHING',
            'Se rows == 0 → já processado, pular e dar ACK',
            'Se rows == 1 → debitar ledger + COMMIT ✓'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Kafka EOS',
      title: 'Transações Kafka dão EOS nativo apenas para pipelines Kafka-para-Kafka',
      summary: [
        'Habilitar produtores idempotentes, transactional.id e read_committed permite que um processador de streams commite offsets de entrada e registros de saída atomicamente dentro do Kafka.',
        'O detalhe: transações adicionam ~15–25% de overhead de latência e vazão, e NÃO englobam chamadas HTTP externas nem escritas no Postgres — esses ainda exigem idempotência!'
      ],
      callout: {
        label: 'Distinção de entrevista',
        text: 'Nunca diga "ligue Kafka EOS" para corrigir linhas duplicadas no Postgres ou cobranças na Stripe — o EOS do Kafka termina na fronteira do broker Kafka.'
      },
      changes: [
        'Coordenador de Transações Kafka com commit atômico entrada→saída',
        'Overhead: +15–25% latência · DB externo continua fora da TX'
      ],
      metrics: {
        integrity: { label: 'KAFKA → KAFKA', value: 'EOS Real ✓' },
        'commit-order': { label: 'OVERHEAD EOS', value: '+15–25% lat.' },
        flow: { label: 'ISOLAMENTO', value: 'read_committed' },
        lag: { label: 'DB / API EXT.', value: 'Exige Dedup!' }
      },
      nodes: {
        'eos-in': {
          label: 'Tópico\nPedidos',
          badge: 'tópico entrada',
          bottomPill: 'offsets na TX'
        },
        'eos-proc': {
          label: 'Proc. de\nStream',
          badge: 'Kafka EOS',
          bottomPill: 'read_committed'
        },
        'eos-out': {
          label: 'Tópico\nEnriq.',
          badge: 'escrita atôm. ✓',
          bottomPill: 'EOS no Kafka'
        },
        'eos-tx': {
          label: 'Coord.\nTx',
          badge: 'marcadores 2PC',
          bottomPill: '~20% overhead'
        },
        'eos-ext': {
          label: 'DB / API\nExterno',
          badge: 'fora do EOS!',
          bottomPill: 'ainda pede PK'
        }
      },
      edges: {
        'e-in-proc': 'consome',
        'e-proc-out': 'TX atômica',
        'e-proc-ext': 'fora da TX'
      }
    },
    5: {
      shortLabel: 'Poison pill',
      title: 'Um único registro malformado (#51) trava a partição inteira para sempre',
      summary: [
        'O registro #51 chega com JSON inválido ou um bug de domínio que lança exceção em toda tentativa. Um loop ingênuo de retry bloqueante se recusa a avançar além do offset 51.',
        'Como partições Kafka são consumidas sequencialmente, milhares de pedidos saudáveis (#52..#9000) congelam atrás de #51 — o clássico head-of-line blocking!'
      ],
      callout: {
        label: 'Nunca retente infinitamente no lugar',
        text: 'Um único payload corrompido pode paralisar uma partição crítica por horas e até disparar loops de rebalanceamento se max.poll.interval.ms expirar.'
      },
      changes: [
        'Payload corrompido #51 entra na partição 0',
        'Loop de retry bloqueante congela #52..#9000 atrás de #51'
      ],
      metrics: {
        integrity: { label: 'POISON PILL', value: '#51 (JSON ruim)' },
        flow: { label: 'FLUXO PARTIÇÃO', value: 'Travada!' },
        lag: { label: 'MSGS TRAVADAS', value: '#52..#9000' },
        dlt: { label: 'LOOP RETRY', value: 'Infinito ∞' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '#52..#9000 ok',
          bottomPill: 'tráfego normal'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'preso em #51!',
          bottomPill: 'head-of-line'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: 'retenta #51 ∞',
          bottomPill: 'CPU girando'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: 'ocioso',
          bottomPill: '0 grav./s'
        },
        'step5-card': {
          label: 'Bloqueio Head-of-Line',
          cardLines: [
            '#51 falha no parse JSON → seek(51) → retenta já',
            '#52..#9000 são válidos, mas não podem ser lidos',
            'Partição inteira para por causa de 1 byte ruim!'
          ]
        }
      }
    },
    6: {
      shortLabel: 'Retry + DLQ',
      title: 'Isole poison pills com tópicos de retry não bloqueantes e uma DLT',
      summary: [
        'Em vez de bloquear a partição 0, o @RetryableTopic do Spring Kafka encaminha o #51 com falha para tópicos de retry atrasados (orders-retry-5s → orders-retry-1m) e commita o offset 51.',
        'Registros saudáveis #52..#9000 continuam fluindo em velocidade máxima, enquanto o #51 que persiste falhando cai no Dead Letter Topic (DLT) após 3 tentativas com todos os headers de erro.'
      ],
      callout: {
        label: 'Trade-off de ordenação',
        text: 'Retries não bloqueantes quebram a ordem estrita por chave enquanto #51 está de lado — aceitável na maioria dos fluxos, ou proteja com versão de entidade.'
      },
      changes: [
        'Tópicos de retry não bloqueantes (5s → 30s → 5m) + DLT de Pedidos',
        'Partição principal desbloqueada: #52..#9000 fluem normalmente'
      ],
      metrics: {
        integrity: { label: 'PART. PRINCIPAL', value: 'Fluindo ✓' },
        flow: { label: 'POLÍTICA RETRY', value: '5s → 30s → 5m' },
        lag: { label: 'HEAD-OF-LINE', value: 'Eliminado ✓' },
        dlt: { label: 'DLT PEDIDOS', value: '#51 isolado' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '#52..#9000 ok',
          bottomPill: 'fluxo contínuo'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'offset → 9000',
          bottomPill: 'desbloqueado ✓'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: '@RetryableTopic',
          bottomPill: 'desvia #51'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: 'escritas ok',
          bottomPill: '#52..#9000 ✓'
        },
        'retry-topic': {
          label: 'Tópicos\nRetry',
          badge: '5s → 1m retry',
          bottomPill: '3 tentativas'
        },
        'dlt-topic': {
          label: 'DLT\nPedidos',
          badge: '#51 + trace',
          bottomPill: 'alerta ativo'
        }
      },
      edges: {
        'e-cons-retry': 'falha #51',
        'e-retry-dlt': 'após 3x'
      }
    },
    7: {
      shortLabel: 'Lag consumidor',
      title: 'Quando produtores superam consumidores, o lag sobe rumo à expiração',
      summary: [
        'Em uma promoção relâmpago, produtores sobem para 8.000 msg/s enquanto um único consumidor gravando linha a linha no Postgres limita-se a 3.000 msg/s.',
        'O lag do consumidor cresce +5.000 msg/s a cada segundo — os SLAs estouram e, se o lag ultrapassar a retenção do tópico (ex.: 7 dias), o Kafka apaga mensagens não consumidas para sempre!'
      ],
      callout: {
        label: 'Lag é um relógio correndo',
        text: 'O Kafka absorve picos apenas até retention.ms / retention.bytes — lag sustentado acaba transformando um problema de latência em perda permanente de dados.'
      },
      changes: [
        'Pico de produção: 3.000 → 8.000 msg/s (+166% de rajada)',
        'Lag sem freio cresce a +5.000 msg/s (DB saturado)'
      ],
      metrics: {
        integrity: { label: 'TAXA PRODUÇÃO', value: '8.000 msg/s' },
        flow: { label: 'CAP. CONSUMO', value: '3.000 msg/s' },
        lag: { label: 'CRESC. LAG', value: '+5.000 /s!' },
        dlt: { label: 'RISCO RETENÇÃO', value: 'Alto!' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '8.000 msg/s!',
          bottomPill: 'pico promoção'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'atraso +5k/s',
          bottomPill: 'fila crescendo'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: 'máx 3.000/s',
          bottomPill: '1x por linha'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: 'pool 100%!',
          bottomPill: 'gargalo escrita'
        },
        'step7-card': {
          label: 'Conta do Lag Descontrolado',
          cardLines: [
            'Entrada 8.000/s − Saída 3.000/s = +5.000/s de lag',
            '10 minutos de pico = 3.000.000 eventos na fila',
            'Passou de retention.ms → descarte silencioso!'
          ]
        }
      }
    },
    8: {
      shortLabel: 'Backpressure',
      title: 'Controle a demanda com backpressure pull, batching e escala via KEDA',
      summary: [
        'Consumidores Kafka exercem backpressure pull naturalmente: ajuste max.poll.records, use pause()/resume() nas partições se o HikariCP saturar e grave em lote (500 linhas por ida ao DB).',
        'Combine batching com autoscaling KEDA baseado no lag do Kafka para subir pods extras (até o número de partições do tópico) e superar os 8.000 msg/s.'
      ],
      callout: {
        label: 'Regra do teto de partições',
        text: 'Um consumer group paraleliza no máximo N pods para N partições — dimensione o número de partições antes para dar folga de escala ao KEDA.'
      },
      changes: [
        'KEDA escala workers por lag + batch JDBC (500 linhas/tx)',
        'max.poll.records + pause/resume protegem o pool do DB'
      ],
      metrics: {
        integrity: { label: 'TAXA PRODUÇÃO', value: '8.000 msg/s' },
        flow: { label: 'CAP. CONSUMO', value: '10.000 msg/s' },
        lag: { label: 'LAG CONSUMIDOR', value: 'Drenando ✓' },
        dlt: { label: 'POOL DO DB', value: '62% (Lote)' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '8.000 msg/s',
          bottomPill: 'pico de carga'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: '6 partições',
          bottomPill: 'ritmo pull'
        },
        keda: {
          label: 'Scaler\nKEDA',
          badge: 'lag → escala',
          bottomPill: 'pods ≤ parts'
        },
        'cons-1': {
          label: 'Worker\nPod 1',
          badge: '5.000/s lote',
          bottomPill: 'max.poll ok'
        },
        'cons-2': {
          label: 'Worker\nPod 2',
          badge: '5.000/s lote',
          bottomPill: 'pause/resume'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: 'INSERT em lote',
          bottomPill: 'pool saudável'
        }
      },
      edges: {
        'e-bp-keda': 'métrica lag'
      }
    },
    9: {
      shortLabel: 'Replay DLT',
      title: 'Corrija o bug e faça replay da DLT com segurança em workers idempotentes',
      summary: [
        'Uma DLT é área de recuperação, não cemitério. Alerte quando profundidade DLT > 0, inspecione os headers de exceção em #51 e faça deploy do parser corrigido (v2.4).',
        'Um job de replay com limite de taxa devolve #51 ao Worker de Pagamentos idempotente — irmãos já processados viram no-op seguros, enquanto #51 finalmente commita limpo!'
      ],
      callout: {
        label: 'Por que idempotência destrava o replay',
        text: 'Como a Etapa 3 tornou todo consumidor idempotente, reprocessar uma janela inteira da DLT tem risco zero de cobrar novamente pedidos já concluídos.'
      },
      changes: [
        'Worker corrigido v2.4 + Job de Replay DLT com rate-limit',
        'Profundidade da DLT drena de 1 → 0 com zero pagamentos perdidos'
      ],
      metrics: {
        integrity: { label: 'INTEGRIDADE', value: '100% Recuper.' },
        flow: { label: 'TRÁFEGO VIVO', value: 'Sem paradas' },
        lag: { label: 'FILA DLT', value: '0 (Drenada ✓)' },
        dlt: { label: 'OBSERVABIL.', value: 'Alerta + Audit' }
      },
      nodes: {
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'fluxo ao vivo',
          bottomPill: 'tópico pedidos'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: 'corrigido v2.4',
          bottomPill: 'idempotente ✓'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: '#51 aplicado ✓',
          bottomPill: '0 perd · 0 dup'
        },
        'dlt-topic': {
          label: 'DLT\nPedidos',
          badge: 'drenando #51',
          bottomPill: '1 → 0 msgs'
        },
        replayer: {
          label: 'Job de\nReplay',
          badge: 'taxa limitada',
          bottomPill: 're-injeção ok'
        },
        'step9-card': {
          label: 'Runbook de DLT',
          cardLines: [
            '1. Acione plantão quando DLT > 0',
            '2. Corrija o bug e suba a v2.4',
            '3. Faça replay da DLT (idempotente) ✓'
          ]
        }
      },
      edges: {
        'e-rep-up': 'replay #51'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: quebre commits, injete poison pills e pressione o consumer lag',
      summary: [
        'Ative Queda Antes do Commit nos três modos de entrega para ver At-Most-Once perder mensagens, At-Least-Once duplicar cobranças e Idempotente permanecer exato.',
        'Injete uma Poison Pill em Retry Bloqueante vs Não Bloqueante + DLT, e arraste a Taxa de Produção acima de 3.000 msg/s para observar o lag crescer.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Commite offsets após gravar no DB · deduplicação na mesma transação do DB · isole poison pills em retry/DLT · controle ritmo com backpressure e KEDA.'
      },
      metrics: {
        integrity: { label: 'INTEGRIDADE', value: 'Zero Perda ✓' },
        flow: { label: 'FLUXO PARTIÇÃO', value: 'Saudável' },
        lag: { label: 'LAG CONSUMIDOR', value: '0 msg/s' },
        dlt: { label: 'FILA DLT', value: '0 msgs' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '3000 msg/s',
          bottomPill: 'eventos válidos'
        },
        kafka: {
          label: 'Tópico\nKafka',
          badge: 'atraso 0 ✓',
          bottomPill: 'commit manual'
        },
        consumer: {
          label: 'Worker\nPagtos',
          badge: 'teto 3000/s',
          bottomPill: 'idempotente ✓'
        },
        postgres: {
          label: 'Ledger\nPostgres',
          badge: 'PK dedup ✓',
          bottomPill: 'máx 3000/s'
        },
        'retry-topic': {
          label: 'Tópicos\nRetry',
          badge: 'em espera ✓',
          bottomPill: 'não bloqueante'
        },
        'dlt-topic': {
          label: 'DLT\nPedidos',
          badge: '0 msgs',
          bottomPill: 'mensagens DLT'
        }
      }
    }
  },
  sandbox: {
    hint: 'Combine garantias de entrega, estratégia de poison pill, quedas no meio do voo e picos de tráfego para testar a resiliência de ponta a ponta.',
    controls: {
      deliveryMode: {
        label: 'Modo de Entrega',
        options: {
          'at-most-once': 'At-Most-Once',
          'at-least-once': 'At-Least-Once',
          'at-least-idempotent': 'At-Least-Once + Idempotente'
        }
      },
      poisonHandling: {
        label: 'Estratégia Poison Pill',
        options: {
          'blocking-retry': 'Retry Bloqueante',
          'non-blocking-dlt': 'Não Bloqueante + DLT'
        }
      },
      injectPoison: {
        label: 'Injetar Poison Pill'
      },
      consumerCrash: {
        label: 'Queda Antes do Commit de Offset'
      },
      produceRate: {
        label: 'Taxa de Produção',
        unit: 'msg/s'
      }
    },
    metricLabels: {
      integrity: 'INTEGRIDADE',
      flow: 'FLUXO PARTIÇÃO',
      lag: 'LAG CONSUMIDOR',
      dlt: 'FILA DLT'
    },
    textMap: {
      'Order\nProducer': 'Produtor\nPedidos',
      'Kafka\nTopic': 'Tópico\nKafka',
      'Payment\nWorker': 'Worker\nPagtos',
      'Postgres\nLedger': 'Ledger\nPostgres',
      'Retry\nTopics': 'Tópicos\nRetry',
      'Orders\nDLT': 'DLT\nPedidos',
      'Zero Loss ✓': 'Zero Perda ✓',
      'Lost Msg!': 'Msg Perdida!',
      'Duplicate!': 'Duplicada!',
      'Stalled!': 'Travada!',
      Healthy: 'Saudável',
      '0 (Stuck!)': '0 (Travado!)',
      'sends #51 bad': 'envia #51 ruim',
      'valid events': 'eventos válidos',
      'head-of-line!': 'bloqueio fila!',
      'lag 0 ✓': 'atraso 0 ✓',
      'lag +': 'atraso +',
      'auto-commit': 'commit auto.',
      'manual commit': 'commit manual',
      'retry #51 ∞': 'retenta #51 ∞',
      'partition stuck': 'partição travada',
      'crash → lost!': 'queda → perdeu!',
      'resumes #51': 'retoma #51',
      're-delivers #50': 'reentrega #50',
      'no dedup key': 'sem chave dedup',
      'dedup safe ✓': 'dedup seguro ✓',
      'isolates #51': 'isola #51',
      'main flows ✓': 'fluxo normal ✓',
      'max 3000/s': 'máx 3000/s',
      'pool saturated': 'pool saturado',
      '3000/s cap': 'teto 3000/s',
      'idempotent ✓': 'idempotente ✓',
      processing: 'processando',
      '#50 missing!': '#50 sumiu!',
      'silent loss': 'perda silenc.',
      '2x charged!': 'cobrou 2x!',
      'duplicate row': 'linha duplicada',
      '1x applied ✓': 'aplicado 1x ✓',
      '3000 writes/s': '3000 grav./s',
      'maxed out': 'no limite',
      starved: 'ocioso',
      '0 writes/s': '0 grav./s',
      'dedup PK ✓': 'PK dedup ✓',
      committed: 'commitado',
      '3000/s max': 'máx 3000/s',
      disabled: 'desativado',
      'standby ✓': 'em espera ✓',
      'blocking mode': 'modo bloqueante',
      'non-blocking': 'não bloqueante',
      unreachable: 'inalcançável',
      '#51 parked': '#51 isolado',
      'safe replay': 'replay seguro',
      'dead letters': 'mensagens DLT'
    }
  }
};
