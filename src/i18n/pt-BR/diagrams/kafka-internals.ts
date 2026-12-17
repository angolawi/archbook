import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: '1 partição',
      title: 'Uma partição em um broker limita tanto escritas quanto consumidores',
      summary: [
        'Todos os eventos de pedidos caem em uma única partição append-only (P0) no Broker 1, limitando a vazão de escrita a um único disco e uma única placa de rede.',
        'Pior: o Kafka permite apenas UM consumidor por grupo lendo P0 por vez — adicionar pods não consegue drenar o lag crescente.'
      ],
      callout: {
        label: 'Teto de partição única',
        text: 'Um tópico com 1 partição não escala horizontalmente nem nas escritas dos brokers nem nas leituras de um consumer group.'
      },
      metrics: {
        throughput: { label: 'VAZÃO', value: '30k evt/s' },
        parallelism: { label: 'MÁX CONSUMID.', value: '1 pod máx' },
        durability: { label: 'PARTIÇÕES', value: '1 (só P0)' },
        state: { label: 'CONSUMER LAG', value: '45k ↑' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '90k evt/s entra',
          bottomPill: 'tópico: orders'
        },
        b1: {
          label: 'Broker 1\nLog P0',
          badge: 'teto de 1 disco!',
          bottomPill: 'líder único'
        },
        c1: {
          label: 'Pod C1\nCobrança',
          badge: 'lag de 45k',
          bottomPill: 'só 1 leitor'
        }
      },
      edges: {
        'prod-b1': 'todos pedidos',
        'b1-c1': 'máx 1 leitor'
      }
    },
    2: {
      shortLabel: 'Partições',
      title: 'Divida o tópico em 3 partições distribuídas em 3 brokers',
      summary: [
        'Dividir orders em P0, P1 e P2 entre três brokers espalha as escritas de líder e o I/O de disco horizontalmente, triplicando a vazão de imediato.',
        'Appends sequenciais nos segmentos de log ficam quentes no page cache do SO e fluem para consumidores via sendfile() zero-copy, sem passar pela heap da JVM.'
      ],
      callout: {
        label: 'Por que o Kafka é rápido',
        text: 'I/O sequencial em disco + page cache do SO + sendfile() zero-copy permitem que um único broker comum sature uma NIC de 10 Gbps.'
      },
      changes: [
        'Tópico orders dividido em 3 partições (P0, P1, P2)',
        'Líderes das partições distribuídos nos Brokers 1, 2 e 3',
        'Vazão agregada de escrita: 30k → 90k evt/s (3×)'
      ],
      metrics: {
        throughput: { label: 'VAZÃO', value: '90k evt/s' },
        parallelism: { label: 'PARTIÇÕES', value: '3 (P0–P2)' },
        durability: { label: 'CAMINHO LEIT.', value: 'Zero-copy' },
        state: { label: 'I/O DE DISCO', value: 'Sequencial' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '90k evt/s',
          bottomPill: 'escala 3× escrita'
        },
        b1: {
          label: 'Broker 1\nLog P0',
          badge: 'page cache',
          bottomPill: 'sendfile()'
        },
        b2: {
          label: 'Broker 2\nLog P1',
          badge: 'page cache',
          bottomPill: 'sendfile()'
        },
        b3: {
          label: 'Broker 3\nLog P2',
          badge: 'page cache',
          bottomPill: 'sendfile()'
        },
        c1: {
          label: 'Serviço\nCobrança',
          badge: 'lê P0–P2',
          bottomPill: 'SO zero-copy'
        }
      }
    },
    3: {
      shortLabel: 'Fora de ordem',
      title: 'Com key = null, eventos relacionados se espalham e chegam fora de ordem',
      summary: [
        'O produtor publica OrderCreated e OrderCancelled do Pedido #42 com key = null, então o particionamento sticky/round-robin envia um para P0 e outro para P2.',
        'Como cada partição avança de forma independente, OrderCancelled em P2 pode ser consumido ANTES de OrderCreated em P0 — corrompendo o estado do pedido!'
      ],
      callout: {
        label: 'Regra de ordenação do Kafka',
        text: 'O Kafka garante ordem FIFO estrita APENAS dentro de uma única partição — nunca entre partições diferentes.'
      },
      changes: [
        'Produtor publica com key = null (sticky / round-robin)',
        'Eventos do Pedido #42 divididos: Created → P0, Cancelled → P2'
      ],
      metrics: {
        throughput: { label: 'VAZÃO', value: '90k evt/s' },
        parallelism: { label: 'CHAVE REG.', value: 'null (RR)' },
        durability: { label: 'ORDENAÇÃO', value: 'Quebrada!' },
        state: { label: 'PEDIDO #42', value: 'Cancel < Create' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'chave = null',
          bottomPill: 'sticky / RR'
        },
        b1: {
          label: 'Broker 1\nP0',
          badge: 'Created #42',
          bottomPill: 'lag atrasado'
        },
        b2: {
          label: 'Broker 2\nP1',
          bottomPill: 'outros pedidos'
        },
        b3: {
          label: 'Broker 3\nP2',
          badge: 'Cancel #42!',
          bottomPill: 'chega 1º!'
        },
        c1: {
          label: 'Consum.\nCobrança',
          badge: 'Cancel < Create!',
          bottomPill: 'estado corrompido'
        }
      },
      edges: {
        'prod-b1': 'Created',
        'prod-b3': 'Cancelled'
      }
    },
    4: {
      shortLabel: 'Chave ordem',
      title: 'Use hash key = orderId para cada pedido cair sempre na mesma partição',
      summary: [
        'Definir key = orderId roteia cada evento via murmur2(key) % partições, fixando Created, Paid e Cancelled do Pedido #42 em P0 na ordem exata.',
        'Pedidos diferentes são distribuídos entre P0, P1 e P2 — entregando ordenação FIFO estrita por entidade sem perder escala horizontal.'
      ],
      callout: {
        label: 'Escolha chaves de alta cardinalidade',
        text: 'Use IDs de entidade como orderId ou accountId; chaves de baixa cardinalidade como country=BR concentram o tráfego em uma única hot partition.'
      },
      changes: [
        'Produtor define key = orderId (murmur2 % 3)',
        'Todos os eventos do Pedido #42 fixados em ordem FIFO em P0'
      ],
      metrics: {
        throughput: { label: 'VAZÃO', value: '90k evt/s' },
        parallelism: { label: 'CHAVE REG.', value: 'orderId' },
        durability: { label: 'ORDENAÇÃO', value: 'FIFO por chave' },
        state: { label: 'REGRA HASH', value: 'murmur2 % 3' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'chave = orderId',
          bottomPill: 'murmur2 % 3'
        },
        b1: {
          label: 'Broker 1\nP0',
          badge: '#42: 1→2→3 ✓',
          bottomPill: 'FIFO estrito'
        },
        b2: {
          label: 'Broker 2\nP1',
          badge: '#88: 1→2 ✓',
          bottomPill: 'FIFO estrito'
        },
        b3: {
          label: 'Broker 3\nP2',
          badge: '#91: 1→2 ✓',
          bottomPill: 'FIFO estrito'
        },
        c1: {
          label: 'Consum.\nCobrança',
          badge: 'em ordem ✓',
          bottomPill: 'FIFO por pedido'
        }
      }
    },
    5: {
      shortLabel: 'Grupo consum.',
      title: 'Escale um Consumer Group para cada pod assumir uma partição exclusiva',
      summary: [
        'Escalar o billing-svc de 1 para 3 pods com o mesmo group.id atribui uma partição exclusiva por pod (C1→P0, C2→P1, C3→P2).',
        'A velocidade de consumo triplica de forma limpa sem duplicidade dentro do grupo — enquanto outro grupo (ex.: analytics) pode ler o mesmo stream de forma independente.'
      ],
      callout: {
        label: 'Mesmo grupo vs novo grupo',
        text: 'Pods que compartilham group.id dividem partições para trabalho paralelo; um segundo group.id recebe sua própria cópia independente de cada evento.'
      },
      changes: [
        'Consumer Group billing-svc escalado de 1 → 3 pods',
        'Mapa exclusivo de partições: C1→P0, C2→P1, C3→P2'
      ],
      metrics: {
        throughput: { label: 'TAXA CONSUMO', value: '90k evt/s' },
        parallelism: { label: 'PODS ATIVOS', value: '3 / 3 P' },
        durability: { label: 'PODS OCIOSOS', value: '0 ociosos' },
        state: { label: 'GROUP ID', value: 'billing-svc' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'chave = orderId',
          bottomPill: '90k evt/s'
        },
        b1: {
          label: 'Broker 1\nP0',
          badge: 'Líder P0',
          bottomPill: '→ Pod C1'
        },
        b2: {
          label: 'Broker 2\nP1',
          badge: 'Líder P1',
          bottomPill: '→ Pod C2'
        },
        b3: {
          label: 'Broker 3\nP2',
          badge: 'Líder P2',
          bottomPill: '→ Pod C3'
        },
        c1: {
          label: 'Pod C1\ncobrança',
          badge: 'dono P0',
          bottomPill: '30k evt/s'
        },
        c2: {
          label: 'Pod C2\ncobrança',
          badge: 'dono P1',
          bottomPill: '30k evt/s'
        },
        c3: {
          label: 'Pod C3\ncobrança',
          badge: 'dono P2',
          bottomPill: '30k evt/s'
        }
      }
    },
    6: {
      shortLabel: 'Teto paralelo',
      title: 'Adicione um 4º consumidor a 3 partições — o Pod C4 fica totalmente ocioso',
      summary: [
        'Fazer autoscale do billing-svc para 4 pods em um tópico de 3 partições atribui P0, P1 e P2 a C1–C3 enquanto o Pod C4 recebe zero partições.',
        'Como apenas um consumidor por grupo pode possuir uma partição por vez, o número de partições é o teto rígido de paralelismo de consumo.'
      ],
      callout: {
        label: 'Dimensione partições para o pico',
        text: 'Aumentar partições depois altera o mapeamento murmur2(key) % N e quebra temporariamente a ordenação por chave — escolha uma contagem generosa de início (ex.: 12 ou 24).'
      },
      changes: [
        'Grupo billing-svc escalado para 4 pods',
        'Pod C4 recebe 0 partições (ocioso até failover)'
      ],
      metrics: {
        throughput: { label: 'TAXA CONSUMO', value: '90k (no teto)' },
        parallelism: { label: 'PODS ATIVOS', value: '3 / 4 pods' },
        durability: { label: 'PODS OCIOSOS', value: '1 ocioso (C4)' },
        state: { label: 'TETO', value: '3 partições' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: '3 partições',
          bottomPill: 'teto rígido'
        },
        b1: {
          label: 'Broker 1\nP0',
          badge: 'Líder P0',
          bottomPill: 'máx 1 leitor'
        },
        b2: {
          label: 'Broker 2\nP1',
          badge: 'Líder P1',
          bottomPill: 'máx 1 leitor'
        },
        b3: {
          label: 'Broker 3\nP2',
          badge: 'Líder P2',
          bottomPill: 'máx 1 leitor'
        },
        c1: {
          label: 'Pod C1',
          badge: 'dono P0',
          bottomPill: 'ativo'
        },
        c2: {
          label: 'Pod C2',
          badge: 'dono P1',
          bottomPill: 'ativo'
        },
        c3: {
          label: 'Pod C3',
          badge: 'dono P2',
          bottomPill: 'ativo'
        },
        c4: {
          label: 'Pod C4',
          badge: 'Ocioso!',
          bottomPill: '0 partições'
        }
      }
    },
    7: {
      shortLabel: 'Rebalance',
      title: 'Pausa de GC dispara rebalance — use CooperativeStickyAssignor',
      summary: [
        'O Pod C2 trava em uma pausa de GC maior que max.poll.interval.ms; no rebalance eager legado, o coordenador revoga TODAS as partições de C1 e C3 também (pico de lag stop-the-world!).',
        'Trocar para CooperativeStickyAssignor isola o impacto: C1 mantém P0 e C3 mantém P2 sem pausa enquanto apenas a P1 órfã migra.'
      ],
      callout: {
        label: 'Evite tempestades de rebalance',
        text: 'Defina sempre partition.assignment.strategy=CooperativeStickyAssignor e limite max.poll.records para os lotes terminarem com folga dentro de max.poll.interval.ms.'
      },
      changes: [
        'Pod C2 expulso após exceder max.poll.interval.ms',
        'CooperativeStickyAssignor migra só P1 → C3 (sem pausa global)'
      ],
      metrics: {
        throughput: { label: 'PAUSA EAGER', value: 'Todas 3 P param!' },
        parallelism: { label: 'COOP STICKY', value: 'Só P1 move' },
        durability: { label: 'GATILHO', value: 'timeout poll' },
        state: { label: 'P0 & P2', value: 'Zero pausa ✓' }
      },
      nodes: {
        coord: {
          label: 'Coord.\nGrupo',
          badge: 'coop sticky',
          bottomPill: 'move só P1'
        },
        b1: {
          label: 'Broker 1\nP0',
          badge: 'fica no C1',
          bottomPill: 'zero pausa'
        },
        b2: {
          label: 'Broker 2\nP1',
          badge: 'reatribui P1',
          bottomPill: 'migra → C3'
        },
        b3: {
          label: 'Broker 3\nP2',
          badge: 'fica no C3',
          bottomPill: 'zero pausa'
        },
        c1: {
          label: 'Pod C1',
          badge: 'mantém P0 ✓',
          bottomPill: 'sem parada!'
        },
        c2: {
          label: 'Pod C2',
          badge: 'trava GC!',
          bottomPill: 'expulso'
        },
        c3: {
          label: 'Pod C3',
          badge: 'P2 + pega P1',
          bottomPill: 'absorve P1'
        }
      },
      edges: {
        'coord-b2': 'revoga P1'
      }
    },
    8: {
      shortLabel: 'Broker cai',
      title: 'Broker 1 cai — com RF=1, a Partição P0 desaparece',
      summary: [
        'O Broker 1 (único líder de P0) morre por falha de host ou disco enquanto replication.factor = 1.',
        'Todas as escritas mapeadas para P0 falham imediatamente e todo registro não consumido armazenado no Broker 1 é perdido para sempre.'
      ],
      callout: {
        label: 'Nunca rode RF=1 em produção',
        text: 'Com replication.factor = 1, qualquer reinício de broker ou perda de disco apaga 1/N do tópico e paralisa todas as chaves mapeadas para lá.'
      },
      changes: [
        'Broker 1 caiu — Partição P0 totalmente fora do ar',
        'Zero réplicas disponíveis para failover automático'
      ],
      metrics: {
        throughput: { label: 'DISPONIBILID.', value: '66% (P0 fora)' },
        parallelism: { label: 'FATOR REPL.', value: 'RF = 1' },
        durability: { label: 'PERDA DADOS', value: 'P0 perdida!' },
        state: { label: 'BROKER 1', value: 'Broker Fora' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'escrita P0 falha',
          bottomPill: 'RF = 1'
        },
        b1: {
          label: 'Broker 1\nP0',
          badge: 'Broker Fora',
          bottomPill: 'dados perdidos!'
        },
        b2: {
          label: 'Broker 2\nP1',
          badge: 'Líder P1',
          bottomPill: 'online'
        },
        b3: {
          label: 'Broker 3\nP2',
          badge: 'Líder P2',
          bottomPill: 'online'
        },
        c1: {
          label: 'Grupo\nCobrança',
          badge: '1/3 fora do ar',
          bottomPill: 'P0 indisponível'
        }
      }
    },
    9: {
      shortLabel: 'ISR + acks=all',
      title: 'RF=3, min.insync.replicas=2 e acks=all sobrevivem a quedas com RPO=0',
      summary: [
        'Com replication.factor = 3, o Broker 1 lidera P0 enquanto os Brokers 2 e 3 mantêm réplicas em sincronia (ISR).',
        'Com acks=all e min.insync.replicas=2, o líder espera ao menos um seguidor ISR gravar o lote antes de confirmar — sobrevivendo à queda de qualquer broker sem perder commits.'
      ],
      callout: {
        label: 'Configuração ouro de durabilidade',
        text: 'Combine RF=3, min.insync.replicas=2, acks=all e enable.idempotence=true (+ unclean.leader.election.enable=false) para RPO=0.'
      },
      changes: [
        'Habilitado replication.factor = 3 com seguidores ISR em B2 e B3',
        'Definido produtor acks=all + tópico min.insync.replicas=2',
        'Recuperação de queda: perda de dados → RPO = 0'
      ],
      metrics: {
        throughput: { label: 'FATOR REPL.', value: 'RF = 3' },
        parallelism: { label: 'MIN ISR', value: '2 réplicas' },
        durability: { label: 'DURABILID. / RPO', value: 'RPO = 0 ✓' },
        state: { label: 'ACKS PRODUTOR', value: 'acks = all' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'acks = all',
          bottomPill: 'idempotente ✓'
        },
        b1: {
          label: 'Broker 1\nLíder P0',
          badge: 'Líder P0',
          bottomPill: 'espera ACK ISR'
        },
        b2: {
          label: 'Broker 2\nISR P0',
          badge: 'ISR OK',
          bottomPill: 'cópia em dia'
        },
        b3: {
          label: 'Broker 3\nISR P0',
          badge: 'ISR OK',
          bottomPill: 'cópia em dia'
        },
        c1: {
          label: 'Grupo\nCobrança',
          badge: 'só commitados',
          bottomPill: 'RPO = 0'
        }
      },
      edges: {
        'prod-b1': 'acks=all',
        'b1-c1': 'high watermark'
      }
    },
    10: {
      shortLabel: 'Commit offset',
      title: 'Commite offsets manualmente SOMENTE após o processamento terminar',
      summary: [
        'Com enable.auto.commit = true, o cliente commita offsets a cada 5 s — se um pod cair logo após o auto-commit mas antes de salvar no Postgres, esses eventos somem silenciosamente.',
        'Desativar auto-commit e commitar em __consumer_offsets somente APÓS o commit no banco garante processamento at-least-once (seguro com consumidor idempotente).'
      ],
      callout: {
        label: 'At-least-once + idempotência',
        text: 'Se um pod cair entre o commit no banco e o commit do offset, o Kafka reentrega o offset 420 — uma chave de idempotência deduplica com segurança.'
      },
      changes: [
        'Desativado enable.auto.commit (sem perda por timer)',
        'Commit manual em __consumer_offsets após transação no DB'
      ],
      metrics: {
        throughput: { label: 'AUTO COMMIT', value: 'false' },
        parallelism: { label: 'MODO ACK', value: 'MANUAL_IMM.' },
        durability: { label: 'PERDA SILENC.', value: 'Prevenida ✓' },
        state: { label: 'SEMÂNTICA', value: 'At-least-once' }
      },
      nodes: {
        broker: {
          label: 'Broker 1\nP0 Log',
          badge: 'offset 420',
          bottomPill: 'orders P0'
        },
        c1: {
          label: 'Pod C1\nCobrança',
          badge: 'ack manual',
          bottomPill: 'auto.commit=false'
        },
        db: {
          label: 'DB\nPedidos',
          badge: '1. commit DB ✓',
          bottomPill: 'idempotente'
        },
        offsets: {
          label: 'Tópico\nOffsets',
          badge: '2. commit 421',
          bottomPill: '__consumer_offsets'
        }
      },
      edges: {
        'b-c1': 'poll #420',
        'c1-db': '1. persiste',
        'c1-off': '2. commit 421'
      }
    },
    11: {
      shortLabel: 'Metadado KRaft',
      title: 'KRaft substitui o ZooKeeper por consenso nativo Raft para metadados',
      summary: [
        'O Kafka legado dependia de um cluster ZooKeeper externo para eleição de controller e metadados, somando custo operacional e failovers lentos com muitas partições.',
        'O Kafka moderno roda KRaft: um quórum interno Raft de controllers replica o estado do cluster no log __cluster_metadata, viabilizando failover em sub-segundo e milhões de partições.'
      ],
      callout: {
        label: 'Cluster mais simples e rápido',
        text: 'O Kafka 4.0+ é somente KRaft — um único sistema distribuído para monitorar, standby quente instantâneo de controller e sem deriva de metadados do ZooKeeper.'
      },
      changes: [
        'Removida a dependência externa do ZooKeeper',
        'Quórum Raft do KRaft gerencia __cluster_metadata nativamente'
      ],
      metrics: {
        throughput: { label: 'CONSENSO', value: 'KRaft (Raft)' },
        parallelism: { label: 'ZOOKEEPER', value: 'Removido ✓' },
        durability: { label: 'FAILOVER', value: 'Sub-segundo' },
        state: { label: 'LIMITE ESCALA', value: 'Milhões P' }
      },
      nodes: {
        ctrl1: {
          label: 'KRaft\nCtrl 1',
          badge: 'Líder Raft',
          bottomPill: 'ctrl ativo'
        },
        ctrl2: {
          label: 'KRaft\nCtrl 2',
          badge: 'Votante Raft',
          bottomPill: 'standby quente'
        },
        meta: {
          label: 'Log\nMetadados',
          badge: 'quórum Raft',
          bottomPill: '__cluster_metadata'
        },
        b1: {
          label: 'Broker 1\nP0..Pn',
          badge: 'failover rápido',
          bottomPill: 'puxa metadados'
        },
        b2: {
          label: 'Broker 2\nP0..Pn',
          badge: 'milhões de P',
          bottomPill: 'puxa metadados'
        },
        'kraft-card': {
          label: 'KRaft vs ZooKeeper',
          cardLines: [
            'Sem cluster ZooKeeper externo',
            'Um único log Raft de metadados',
            'Failover de controller sub-segundo'
          ]
        }
      },
      edges: {
        'c1-c2': 'Raft',
        'c1-meta': 'grava',
        'meta-b1': 'sincroniza'
      }
    },
    12: {
      shortLabel: 'Sandbox',
      title: 'Sandbox: teste partições, paralelismo de consumidores e quedas de ISR',
      summary: [
        'Suba Consumidores acima de Partições para ver pods extras ficarem ociosos imediatamente, ou reduza Consumidores para ver um pod absorver várias partições.',
        'Ative Queda do Broker 1 enquanto alterna acks (0, 1, all) e min.insync.replicas (1 vs 2) para verificar por que acks=all + minISR=2 entrega RPO=0.'
      ],
      callout: {
        label: 'Checklist de produção',
        text: 'Hash por chave de alta cardinalidade · dimensione partições para o pico · CooperativeStickyAssignor · RF=3 + minISR=2 + acks=all · commit manual após DB.'
      },
      metrics: {
        'active-consumers': { label: 'CONSUM. ATIVOS', value: '3 / 3 P' },
        'idle-pods': { label: 'PODS OCIOSOS', value: '0 ociosos' },
        durability: { label: 'DURABILID. / RPO', value: 'RPO = 0 (ISR 3/3)' },
        throughput: { label: 'VAZÃO', value: '84k evt/s' }
      },
      nodes: {
        producer: {
          label: 'Produtor\nPedidos',
          badge: 'acks=all · minISR=2',
          bottomPill: 'chave = orderId'
        },
        p0: {
          label: 'Broker 1\nP0',
          badge: 'Líder P0',
          bottomPill: 'ISR OK'
        },
        p1: {
          label: 'Broker 2\nP1',
          badge: 'Líder P1',
          bottomPill: 'ISR OK'
        },
        p2: {
          label: 'Broker 3\nP2',
          badge: 'Líder P2',
          bottomPill: 'ISR OK'
        },
        c1: {
          label: 'Pod C1',
          badge: 'dono P0',
          bottomPill: 'ativo'
        },
        c2: {
          label: 'Pod C2',
          badge: 'dono P1',
          bottomPill: 'ativo'
        },
        c3: {
          label: 'Pod C3',
          badge: 'dono P2',
          bottomPill: 'ativo'
        }
      }
    }
  },
  sandbox: {
    hint: 'Escale partições e consumidores para ver pods ociosos surgirem, simule a queda de um broker e ajuste acks + min.insync.replicas para RPO = 0.',
    controls: {
      partitions: {
        label: 'Partições'
      },
      consumers: {
        label: 'Consumidores'
      },
      acks: {
        label: 'acks do Produtor',
        options: {
          '0': 'acks=0 (Dispara e Esquece)',
          '1': 'acks=1 (Somente Líder)',
          all: 'acks=all (ISR Completa)'
        }
      },
      minIsr: {
        label: 'min.insync.replicas',
        options: {
          '1': 'minISR = 1',
          '2': 'minISR = 2'
        }
      },
      brokerDown: {
        label: 'Queda do Broker 1'
      }
    },
    metricLabels: {
      'active-consumers': 'CONSUM. ATIVOS',
      'idle-pods': 'PODS OCIOSOS',
      durability: 'DURABILID. / RPO',
      throughput: 'VAZÃO'
    },
    textMap: {
      'Order\nProducer': 'Produtor\nPedidos',
      'key = orderId': 'chave = orderId',
      'acks=all · ISR OK': 'acks=all · ISR OK',
      'acks=all · ISR≥1': 'acks=all · ISR≥1',
      'acks=1 · data loss': 'acks=1 · perde dados',
      'acks=0 · dropped!': 'acks=0 · descartado!',
      'acks=all · minISR=2': 'acks=all · minISR=2',
      'acks=all · minISR=1': 'acks=all · minISR=1',
      'acks=1 (leader)': 'acks=1 (líder)',
      'acks=0 (unsafe)': 'acks=0 (inseguro)',
      'Broker Down': 'Broker Fora',
      'Under-replicated': 'Sub-replicado',
      'Leader P0': 'Líder P0',
      'Leader P1': 'Líder P1',
      'Leader P2': 'Líder P2',
      'Leader P3': 'Líder P3',
      'ISR failover ✓': 'failover ISR ✓',
      '1-copy risk': 'risco 1 cópia',
      'unreplicated lost': 'não replic. perdido',
      'silent drop!': 'perda silenciosa!',
      'ISR OK': 'ISR OK',
      'ISR 2/3': 'ISR 2/3',
      'async followers': 'seguidores assínc.',
      'fire & forget': 'dispara e esquece',
      'Idle!': 'Ocioso!',
      '0 partitions': '0 partições',
      active: 'ativo',
      '0 idle': '0 ociosos',
      '1 idle!': '1 ocioso!',
      '2 idle!': '2 ociosos!',
      '3 idle!': '3 ociosos!',
      'RPO = 0 (ISR 2/3)': 'RPO = 0 (ISR 2/3)',
      'Fragile (minISR=1)': 'Frágil (minISR=1)',
      'Lost tail (acks=1)': 'Cauda perdida (acks=1)',
      'Silent loss (acks=0)': 'Perda silenc. (acks=0)',
      'RPO = 0 (ISR 3/3)': 'RPO = 0 (ISR 3/3)',
      'Weak (minISR=1)': 'Fraco (minISR=1)',
      'Leader only (RPO>0)': 'Só líder (RPO>0)',
      'No ACK (acks=0)': 'Sem ACK (acks=0)',
      'owns ': 'dono '
    }
  }
};
