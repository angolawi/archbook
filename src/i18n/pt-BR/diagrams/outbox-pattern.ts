import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Dual write #1',
      title: 'Commitar no Postgres e publicar no Kafka — e perder o evento na queda',
      summary: [
        'O Serviço de Pedidos commita INSERT INTO orders no Postgres e depois chama kafkaTemplate.send("order.paid").',
        'Se o Kafka der timeout — ou o pod JVM sofrer OOM-kill logo após o commit no banco — o pedido fica PAID no Postgres enquanto Cobrança e Envio nunca ficam sabendo!'
      ],
      callout: {
        label: 'Bug de escrita dupla (dual-write)',
        text: 'Postgres e Kafka não compartilham uma transação ACID local: qualquer queda ou oscilação de rede entre as duas chamadas deixa o sistema permanentemente dessincronizado.'
      },
      metrics: {
        atomicity: { label: 'ATOMICIDADE', value: 'Quebrada!' },
        'pub-lat': { label: 'ESTADO DB', value: 'PAGO ✓' },
        'db-overhead': { label: 'EVENTO KAFKA', value: 'Perdido!' },
        downstream: { label: 'COBR. / ENVIO', value: 'Sem aviso' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: 'queda / timeout!',
          bottomPill: 'pós-commit DB'
        },
        postgres: {
          label: 'Postgres\nPedidos',
          badge: 'pedido #81 PAGO',
          bottomPill: 'commitado'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: '0 eventos!',
          bottomPill: 'envio falhou'
        },
        consumer: {
          label: 'Cobrança\ne Envio',
          badge: 'cego ao #81',
          bottomPill: 'pedido travado'
        }
      },
      edges: {
        'order-pg': '1. COMMIT ✓',
        'order-kafka': '2. envio FALHOU'
      }
    },
    2: {
      shortLabel: 'Dual write #2',
      title: 'Inverter a ordem — publicar antes, commitar depois — emite eventos fantasma',
      summary: [
        'E se chamarmos kafkaTemplate.send() primeiro e commitarmos no Postgres depois? Assim que o Kafka aceita a mensagem, não é possível fazer rollback.',
        'Se o Postgres falhar por unique constraint ou deadlock no commit, Cobrança e Envio processam um pedido fantasma que não existe no banco de dados!'
      ],
      callout: {
        label: 'Nenhuma ordem é segura',
        text: 'Inverter a ordem das chamadas só troca eventos perdidos por eventos fantasma — duas escritas separadas em rede nunca serão atômicas sem uma fonte única da verdade.'
      },
      changes: [
        'Execução invertida: 1. Kafka send() → 2. Postgres COMMIT',
        'Postgres faz rollback por erro de constraint após ACK do Kafka'
      ],
      metrics: {
        atomicity: { label: 'ATOMICIDADE', value: 'Quebrada!' },
        'pub-lat': { label: 'ESTADO DB', value: 'Revertido' },
        'db-overhead': { label: 'EVENTO KAFKA', value: 'Fantasma!' },
        downstream: { label: 'COBR. / ENVIO', value: 'Envia fantasma!' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: 'rollback DB!',
          bottomPill: 'sem desfazer'
        },
        postgres: {
          label: 'Postgres\nPedidos',
          badge: 'ROLLBACK ✗',
          bottomPill: 'pedido #81 sumiu'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: 'order.paid fant.',
          bottomPill: 'já confirmado'
        },
        consumer: {
          label: 'Cobrança\ne Envio',
          badge: 'envia fant. #81!',
          bottomPill: 'estado corrupto'
        }
      },
      edges: {
        'order-kafka': '1. send() ✓',
        'order-pg': '2. ROLLBACK'
      }
    },
    3: {
      shortLabel: 'Tabela outbox',
      title: 'Grave orders e outbox_events em uma única transação ACID local no Postgres',
      summary: [
        'Pare de chamar o Kafka no caminho da requisição. Crie uma tabela outbox_events dentro exatamente do mesmo banco Postgres da tabela orders.',
        'O Serviço de Pedidos insere ambas as linhas em um único bloco @Transactional — ou ambas commitam juntas ou ambas sofrem rollback juntas. Atomicidade 100% garantida!'
      ],
      callout: {
        label: 'Ideia central',
        text: 'O banco de dados vira o único ponto de commit: você nunca tem um pedido sem evento na outbox, nem evento na outbox sem pedido.'
      },
      changes: [
        'Tabela outbox_events adicionada ao banco Postgres de Pedidos',
        'Chamada direta kafkaTemplate.send() removida do Serviço de Pedidos',
        'orders + outbox_events commitados em 1 TX ACID local'
      ],
      metrics: {
        atomicity: { label: 'ATOMICIDADE', value: 'Atômica ✓' },
        'pub-lat': { label: 'ESCOPO COMMIT', value: '1 TX local' },
        'db-overhead': { label: 'CHAMADAS KAFKA', value: '0 na request' },
        downstream: { label: 'PRÓXIMO PASSO', value: 'Relê outbox' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: '@Transactional',
          bottomPill: 'commit único DB'
        },
        postgres: {
          label: 'Postgres\n+ Outbox',
          badge: 'ambas atômicas ✓',
          bottomPill: 'orders + outbox'
        },
        'tx-card': {
          label: 'Única Transação ACID Local',
          cardLines: [
            'BEGIN;',
            'INSERT INTO orders (id=81, PAID);',
            'INSERT INTO outbox_events (order.paid);',
            'COMMIT; -- Tudo ou nada!'
          ]
        }
      },
      edges: {
        'order-pg': '1 TX ACID'
      }
    },
    4: {
      shortLabel: 'Relay polling',
      title: 'Envie linhas não publicadas ao Kafka com um Relay por Polling',
      summary: [
        'Um Outbox Relay leve em segundo plano consulta o Postgres a cada 500 ms usando SELECT ... WHERE published_at IS NULL FOR UPDATE SKIP LOCKED.',
        'Ele publica cada linha no Kafka, aguarda o ACK do broker e marca published_at = NOW() — simples de operar sem nenhuma infraestrutura extra!'
      ],
      callout: {
        label: 'Por que SKIP LOCKED?',
        text: 'FOR UPDATE SKIP LOCKED permite que vários pods do relay peguem lotes disjuntos sem se bloquear — embora ordem estrita por agregado ainda exija particionamento cuidadoso.'
      },
      changes: [
        'Outbox Relay em background fazendo polling no Postgres a cada 500 ms',
        'Marca published_at = NOW() apenas após o ACK do broker Kafka'
      ],
      metrics: {
        atomicity: { label: 'ATOMICIDADE', value: 'Atômica ✓' },
        'pub-lat': { label: 'LATÊNCIA PUB.', value: '250–500 ms' },
        'db-overhead': { label: 'INFRA EXTRA', value: 'Zero (job SQL)' },
        downstream: { label: 'DESTINO', value: 'Consistente ✓' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: '1 TX ACID',
          bottomPill: 'checkout rápido'
        },
        postgres: {
          label: 'Postgres\n+ Outbox',
          badge: 'orders + outbox',
          bottomPill: 'SKIP LOCKED'
        },
        relay: {
          label: 'Relay\nOutbox',
          badge: 'poll a 500 ms',
          bottomPill: 'SET published_at'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: 'order.paid ✓',
          bottomPill: 'ACK do broker'
        },
        consumer: {
          label: 'Cobrança\ne Envio',
          badge: 'notificado ✓',
          bottomPill: 'fluxo confiável'
        }
      },
      edges: {
        'pg-relay': 'poll 500 ms',
        'relay-kafka': 'publica'
      }
    },
    5: {
      shortLabel: 'Limites poll',
      title: 'A 5k tx/s, polling adiciona latência, IOPS e inchaço de VACUUM no Postgres',
      summary: [
        'Sob alto volume de escritas, cada evento custa um SELECT extra, um lock de linha e um UPDATE published_at (ou DELETE) contra o banco primário.',
        'Isso queima IOPS do primário, gera milhões de tuplas mortas de MVCC para o autovacuum e ainda impõe atraso de 200–500 ms de polling.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Reduzir o intervalo de polling para 10 ms só corta latência martelando o Postgres com 100 queries vazias/s por pod — piorando contenção de locks e CPU.'
      },
      changes: [
        'Carga de escrita escalada para 5.000 tx/s no Postgres primário',
        'IOPS extras de SELECT + UPDATE causam inchaço de tuplas mortas MVCC'
      ],
      metrics: {
        atomicity: { label: 'VAZÃO', value: '5k tx/s' },
        'pub-lat': { label: 'LATÊNCIA PUB.', value: '200–500 ms' },
        'db-overhead': { label: 'CARGA NO DB', value: 'Alta (VACUUM)' },
        downstream: { label: 'TUPLAS MORTAS', value: 'Inchando!' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: '5k tx/s',
          bottomPill: 'escritas altas'
        },
        postgres: {
          label: 'Postgres\n+ Outbox',
          badge: 'inchaço VACUUM!',
          bottomPill: 'SELECT + UPDATE',
          meterDisplay: '88% IOPS'
        },
        relay: {
          label: 'Relay\nOutbox',
          badge: 'atraso 200–500ms',
          bottomPill: 'loops de poll'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: 'lotes em rajada',
          bottomPill: 'atrasado'
        },
        consumer: {
          label: 'Cobrança\ne Envio',
          badge: '500 ms defasado',
          bottomPill: 'atraso de poll'
        }
      },
      edges: {
        'pg-relay': 'poll pesado'
      }
    },
    6: {
      shortLabel: 'Debezium CDC',
      title: 'Leia o WAL do Postgres com Debezium CDC — < 20 ms e carga quase zero no DB',
      summary: [
        'Substitua o polling SQL por Change Data Capture baseado em log (Debezium) lendo o Write-Ahead Log do Postgres via slot de replicação lógica pgoutput.',
        'Todo INSERT commitado na outbox flui direto para o Kafka em menos de 20 ms sem queries SELECT/UPDATE — você pode até dar DELETE na linha da outbox na mesma TX!'
      ],
      callout: {
        label: 'Por que ler o WAL é quase grátis',
        text: 'O Postgres já grava todo commit sequencialmente no WAL para recuperação de falhas — o Debezium apenas consome esse fluxo sequencial de forma assíncrona.'
      },
      changes: [
        'Job de polling SQL aposentado (zero loops SELECT/UPDATE)',
        'Debezium CDC conectado ao slot lógico de replicação pgoutput',
        'Latência de publicação: 200–500 ms → < 20 ms'
      ],
      metrics: {
        atomicity: { label: 'ATOMICIDADE', value: 'Atômica ✓' },
        'pub-lat': { label: 'LATÊNCIA PUB.', value: '< 20 ms' },
        'db-overhead': { label: 'CARGA NO DB', value: 'Baixa (WAL)' },
        downstream: { label: 'DESTINO', value: 'Tempo real ✓' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: '5k tx/s suave',
          bottomPill: '1 TX ACID'
        },
        postgres: {
          label: 'Postgres\n+ Outbox',
          badge: 'WAL pgoutput ✓',
          bottomPill: 'zero polling',
          meterDisplay: '32% IOPS'
        },
        relay: {
          label: 'Debezium\nCDC',
          badge: 'stream < 20 ms',
          bottomPill: 'slot replicação'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: 'contínuo ✓',
          bottomPill: 'fluxo ordenado'
        },
        consumer: {
          label: 'Cobrança\ne Envio',
          badge: 'sub-20 ms ✓',
          bottomPill: 'eventos ao vivo'
        }
      }
    },
    7: {
      shortLabel: 'Outbox SMT',
      title: 'EventRouter SMT do Debezium desembrulha linhas da outbox em eventos limpos',
      summary: [
        'Eventos CDC brutos expõem envelopes internos do banco (before, after, op). A SMT Outbox EventRouter do Debezium transforma cada linha da outbox em voo.',
        'Ela roteia por aggregatetype para outbox.event.Order, define a chave Kafka = aggregateid (preservando ordem por pedido!) e copia event_id para os headers do Kafka.'
      ],
      callout: {
        label: 'Contrato de schema',
        text: 'Mantenha consumidores downstream desacoplados das tabelas do Postgres: o EventRouter emite apenas seu payload JSON/Avro limpo, nunca wrappers CDC brutos.'
      },
      changes: [
        'EventRouter SMT configurado no worker do Debezium Connect',
        'Chave Kafka definida como aggregateid → ordem estrita por pedido'
      ],
      metrics: {
        atomicity: { label: 'ROTA TÓPICO', value: 'orders.events' },
        'pub-lat': { label: 'CHAVE KAFKA', value: 'aggregateid' },
        'db-overhead': { label: 'HEADER', value: 'id (event_id)' },
        downstream: { label: 'PAYLOAD', value: 'Domínio limpo' }
      },
      nodes: {
        postgres: {
          label: 'Postgres\n+ Outbox',
          badge: 'outbox_events',
          bottomPill: 'linha WAL bruta'
        },
        relay: {
          label: 'Debezium\n+ SMT',
          badge: 'EventRouter SMT',
          bottomPill: 'desembrulha msg'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: 'key = ord-81 ✓',
          bottomPill: 'header: event_id'
        },
        'smt-card': {
          label: 'Mapeamento EventRouter SMT',
          cardLines: [
            'aggregatetype -> tópico: orders.events',
            'aggregateid   -> chave Kafka (ordem!)',
            'id            -> header: event_id',
            'payload       -> valor JSON limpo'
          ]
        }
      },
      edges: {
        'pg-relay': 'envelope WAL',
        'relay-kafka': 'evento limpo'
      }
    },
    8: {
      shortLabel: 'At-least-once',
      title: 'Outbox garante at-least-once — quedas ainda podem emitir duplicatas!',
      summary: [
        'Suponha que o Debezium (ou relay por polling) publique order.paid, receba o ACK do Kafka e caia milissegundos antes de salvar seu offset LSN no WAL (ou published_at).',
        'Ao reiniciar, ele relê a partir do último offset salvo, publicando exatamente o mesmo event_id uma segunda vez. Sem proteção, Cobrança debita o cliente duas vezes!'
      ],
      callout: {
        label: 'Pegadinha clássica de entrevista',
        text: 'Nunca afirme que Transactional Outbox dá entrega "exactly-once" sozinho — a outbox garante publicação AT-LEAST-ONCE, logo consumidores PRECISAM ser idempotentes.'
      },
      changes: [
        'Relay / Debezium reinicia após ACK do Kafka antes de gravar offset',
        'Mesmo event_id entregue duas vezes → risco de cobrança dupla!'
      ],
      metrics: {
        atomicity: { label: 'ENTREGA', value: 'At-least-once' },
        'pub-lat': { label: 'OFFSET LSN', value: 'Não salvo!' },
        'db-overhead': { label: 'MSG KAFKA', value: '2× evt-991' },
        downstream: { label: 'COBRANÇA', value: 'Duplicado!' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: '1 pedido salvo',
          bottomPill: 'tudo certo'
        },
        postgres: {
          label: 'Postgres\n+ Outbox',
          badge: 'LSN não salvo',
          bottomPill: '1 linha evt-991'
        },
        relay: {
          label: 'Debezium\nCDC',
          badge: 'reiniciou · replay',
          bottomPill: 'relê o LSN'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: '2× evt-991!',
          bottomPill: 'msg duplicada'
        },
        consumer: {
          label: 'Cobrança\ne Envio',
          badge: 'cobrou 2x!',
          bottomPill: 'não idempotente'
        }
      },
      edges: {
        'pg-relay': 'replay LSN',
        'relay-kafka': '2× evt-991'
      }
    },
    9: {
      shortLabel: 'Idempotente',
      title: 'Combine Outbox com Consumidor Idempotente (Inbox / processed_events)',
      summary: [
        'O serviço de Cobrança grava event_id em uma tabela local processed_events (UNIQUE PK) dentro da mesma transação de banco que cria a fatura.',
        'Quando o duplicado evt-991 chega, INSERT ... ON CONFLICT DO NOTHING detecta-o atomicamente e pula a recobrança — atingindo processamento efetivamente-once de ponta a ponta!'
      ],
      callout: {
        label: 'Fórmula do efetivamente-once',
        text: 'Transactional Outbox (publicação at-least-once) + Consumidor Idempotente (deduplicação atômica) = zero eventos perdidos e zero efeitos colaterais duplicados.'
      },
      changes: [
        'Tabela processed_events(event_id PK) criada no banco de Cobrança',
        'Fatura + chave dedup gravadas em 1 transação local do consumidor',
        'Duplicata evt-991 ignorada com segurança → Consistente ✓'
      ],
      metrics: {
        atomicity: { label: 'PONTA A PONTA', value: 'Efetiv.-once' },
        'pub-lat': { label: '1º EVT-991', value: 'Processado ✓' },
        'db-overhead': { label: '2º EVT-991', value: 'Ignorado ✓' },
        downstream: { label: 'COBRANÇA', value: 'Consistente ✓' }
      },
      nodes: {
        kafka: {
          label: 'Kafka\npedidos',
          badge: '2× evt-991',
          bottomPill: 'at-least-once'
        },
        consumer: {
          label: 'Consum.\nCobrança',
          badge: 'dedup na TX ✓',
          bottomPill: '1º ok · 2º pula'
        },
        'consumer-db': {
          label: 'DB\nCobrança',
          badge: 'evt-991 PK ✓',
          bottomPill: 'faturas + dedup'
        },
        'dedup-card': {
          label: 'TX ACID Local do Consumidor',
          cardLines: [
            'INSERT INTO processed_events(id)',
            '  ON CONFLICT DO NOTHING;',
            'Se rows == 0 -> pula duplicata!',
            'Senão INSERT fatura e COMMIT;'
          ]
        }
      },
      edges: {
        'kafka-cons': 'evt-991 (×2)',
        'cons-db': '1 TX ACID'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: quebre o Dual Write e compare Polling vs Debezium CDC ao vivo',
      summary: [
        'Injete uma Queda de Pod Após Commit ou Queda do Kafka para ver o Dual Write ingênuo perder pedidos enquanto os modos Outbox preservam a atomicidade.',
        'Dispare um Reinício do Relay no Meio do ACK e alterne Consumidor Idempotente desligado vs ligado para ver cobranças duplas surgirem — e desaparecerem.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Grave estado + outbox em 1 TX ACID local · comece com polling SKIP LOCKED ou escale com Debezium WAL CDC · desembrulhe via EventRouter SMT · sempre deduplicar nos consumidores.'
      },
      metrics: {
        atomicity: { label: 'ATOMICIDADE', value: 'Atômica ✓' },
        'pub-lat': { label: 'LATÊNCIA PUB.', value: '< 20 ms' },
        'db-overhead': { label: 'CARGA NO DB', value: 'Baixa (WAL)' },
        downstream: { label: 'ESTADO DESTINO', value: 'Consistente ✓' }
      },
      nodes: {
        'order-svc': {
          label: 'Serviço\nPedidos',
          badge: '1 TX ACID local',
          bottomPill: 'sem chamada Kafka'
        },
        postgres: {
          label: 'Postgres\n+ Outbox',
          badge: 'pedidos + outbox ✓',
          bottomPill: 'WAL pgoutput'
        },
        relay: {
          label: 'Debezium\nCDC',
          badge: '< 20 ms via WAL',
          bottomPill: 'EventRouter SMT'
        },
        kafka: {
          label: 'Kafka\npedidos',
          badge: 'order.paid ✓',
          bottomPill: 'chave = order_id'
        },
        consumer: {
          label: 'Cobrança\ne Envio',
          badge: 'processado ✓',
          bottomPill: 'processed_events'
        }
      },
      edges: {
        'pg-relay': 'stream WAL'
      }
    }
  },
  sandbox: {
    hint: 'Compare Dual Write, Outbox Polling e Debezium CDC sob quedas de pod, indisponibilidade do Kafka e reinícios do relay — depois alterne a Idempotência do Consumidor.',
    controls: {
      publishMode: {
        label: 'Estratégia de Publicação',
        options: {
          'dual-write': 'Dual Write Ingênuo',
          'outbox-polling': 'Outbox + Polling',
          'outbox-cdc': 'Outbox + Debezium CDC'
        }
      },
      injectFault: {
        label: 'Injetar Falha',
        options: {
          none: 'Saudável (Sem Falha)',
          'pod-crash-after-db': 'Queda do Pod Após Commit DB',
          'kafka-outage': 'Queda do Kafka (30s)',
          'relay-restart': 'Reinício Relay / CDC Pré-ACK'
        }
      },
      idempotentConsumer: {
        label: 'Consumidor Idempotente'
      }
    },
    metricLabels: {
      atomicity: 'ATOMICIDADE',
      'pub-lat': 'LATÊNCIA PUB.',
      'db-overhead': 'CARGA NO DB',
      downstream: 'ESTADO DESTINO'
    },
    textMap: {
      'Order\nService': 'Serviço\nPedidos',
      'Postgres\nOrders': 'Postgres\nPedidos',
      'Kafka\norders': 'Kafka\npedidos',
      'Billing &\nShipping': 'Cobrança\ne Envio',
      'Postgres\n+ Outbox': 'Postgres\n+ Outbox',
      'Debezium\nCDC': 'Debezium\nCDC',
      'Outbox\nRelay': 'Relay\nOutbox',
      'Broken!': 'Quebrada!',
      'Never sent': 'Nunca enviado',
      'None (1 write)': 'Nenhuma (1 gr.)',
      'Lost Event!': 'Evento Perdido!',
      'Consistent ✓': 'Consistente ✓',
      'Atomic ✓': 'Atômica ✓',
      'WAL buffered': 'Buffer no WAL',
      'Buffered (30s)': 'Em fila (30s)',
      'Low (WAL tail)': 'Baixa (WAL)',
      'High (poll+VACUUM)': 'Alta (poll+VACUUM)',
      'Duplicate!': 'Duplicado!',
      'Delayed · Safe': 'Atrasado · OK',
      'crashed post-DB!': 'caiu pós-DB!',
      'Kafka timeout!': 'timeout Kafka!',
      '2 separate calls': '2 chamadas sep.',
      'pod killed': 'pod morto',
      'dual write': 'escrita dupla',
      'order = PAID ✓': 'pedido = PAGO ✓',
      committed: 'commitado',
      'broker down': 'broker fora',
      'never received!': 'nunca chegou!',
      '0 events': '0 eventos',
      delivered: 'entregue',
      'blind to order!': 'cego ao pedido!',
      'processed ✓': 'processado ✓',
      'never shipped!': 'nunca enviado!',
      'in sync': 'sincronizado',
      '2. send FAILED': '2. envio FALHOU',
      'crashed post-TX': 'caiu pós-TX',
      '1 local ACID TX': '1 TX ACID local',
      'TX already saved': 'TX já salva',
      'no Kafka call': 'sem chamada Kafka',
      'WAL retained': 'WAL retido',
      'rows queued': 'linhas na fila',
      'orders + outbox ✓': 'pedidos + outbox ✓',
      'pgoutput WAL': 'WAL pgoutput',
      'restarted · replays': 'reiniciou · replay',
      'paused · retrying': 'pausado · retenta',
      '< 20 ms WAL tail': '< 20 ms via WAL',
      'polls 500 ms': 'poll a 500 ms',
      'relay buffers': 'relay retém',
      'key = order_id': 'chave = order_id',
      'double charged!': 'cobrou 2x!',
      'dup ignored ✓': 'dup ignorada ✓',
      'waiting safely': 'aguarda seguro',
      'no dedup table!': 'sem tab. dedup!',
      'WAL stream': 'stream WAL'
    }
  }
};
