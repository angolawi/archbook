import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Meio pedido',
      title: 'Um checkout, três bancos de dados separados',
      summary: [
        'Um cliente faz o Pedido #81: Pagamentos cobra $120 e commita, Estoque reserva o item e commita, mas Envio rejeita o endereço.',
        'Como cada microsserviço é dono do próprio banco, não existe um único SQL ROLLBACK — o cliente foi cobrado por um pedido que nunca será enviado.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Transações ACID locais param na fronteira de uma única instância de banco de dados.'
      },
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'quebrado' },
        locks: { label: 'LOCKS ATIVOS', value: 'nenhum' },
        'coord-mode': { label: 'COORDENAÇÃO', value: 'nenhuma' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        payments: { label: 'Pagamentos', badge: 'cobrou $120' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: 'reservado' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: 'rejeitado!' },
        'db-ship': { label: 'DB\nEnvio' }
      }
    },
    2: {
      shortLabel: '2PC',
      title: 'Two-phase commit trava todos os bancos antes',
      summary: [
        'O Two-Phase Commit (2PC / XA) adiciona um coordenador que envia PREPARE primeiro aos três serviços; cada um adquire locks de linha e promete que pode commitar.',
        'Somente depois que todos os participantes votam YES o coordenador envia COMMIT para os três bancos.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'O 2PC entrega atomicidade estrita de tudo ou nada, mas transforma três serviços independentes em uma única unidade acoplada sincronamente.'
      },
      changes: [
        'Coordenador 2PC (prepare → commit)',
        'Locks de linha mantidos durante RTTs de rede'
      ],
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'estrito' },
        locks: { label: 'LOCKS ATIVOS', value: 'durante commit' },
        'coord-mode': { label: 'COORDENAÇÃO', value: '2PC / XA' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Coord.\n2PC', bottomPill: 'fase 1: prepare' },
        payments: { label: 'Pagamentos', badge: 'preparado (lock)' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: 'preparado (lock)' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: 'preparado (lock)' },
        'db-ship': { label: 'DB\nEnvio' }
      }
    },
    3: {
      shortLabel: 'Bloqueado',
      title: 'Quando o coordenador 2PC cai, todo mundo trava',
      summary: [
        'Se o coordenador cair logo após os participantes votarem YES, Pagamentos, Estoque e Envio não podem commitar nem abortar sozinhos com segurança.',
        'Os três bancos ficam congelados segurando locks de linha até o coordenador voltar — paralisando outros checkouts não relacionados.'
      ],
      callout: {
        label: 'Por que microsserviços evitam 2PC',
        text: '2PC é um protocolo bloqueante, e APIs SaaS externas (Stripe, transportadoras, Pix) nem sequer conseguem participar de locks XA.'
      },
      changes: [
        'Coordenador 2PC caiu no meio do protocolo',
        'Os 3 bancos ficaram travados segurando locks'
      ],
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'bloqueado' },
        locks: { label: 'LOCKS ATIVOS', value: '3 DBs travados' },
        'coord-mode': { label: 'COORDENAÇÃO', value: '2PC (fora)' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Coord.\n2PC', badge: 'caiu!' },
        payments: { label: 'Pagamentos', badge: 'lock · aguardando' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: 'lock · aguardando' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: 'lock · aguardando' },
        'db-ship': { label: 'DB\nEnvio' }
      }
    },
    4: {
      shortLabel: 'Compensação',
      title: 'Saga: commita localmente, compensa em caso de falha',
      summary: [
        'Uma Saga quebra uma transação distribuída em uma sequência de commits locais, mantendo zero locks entre serviços.',
        'Quando Envio falha, a saga dispara ações semânticas de compensação em ordem inversa: Estoque executa ReleaseStock e Pagamentos executa RefundPayment.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Uma ação compensatória é uma nova transação de negócio para frente (como emitir um estorno), não um rollback de banco.'
      },
      changes: [
        'Ações compensatórias (ReleaseStock → Refund)',
        'Locks entre bancos: 3 travados → nenhum'
      ],
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'eventual' },
        locks: { label: 'LOCKS ATIVOS', value: 'nenhum' },
        'coord-mode': { label: 'COORDENAÇÃO', value: 'saga' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Fluxo\nSaga', bottomPill: 'executando undo' },
        payments: { label: 'Pagamentos', badge: '2. estorna $120' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: '1. libera estoque' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: 'falhou' },
        'db-ship': { label: 'DB\nEnvio' }
      }
    },
    5: {
      shortLabel: 'Orq. Zeebe',
      title: 'Orquestração: Zeebe conduz a máquina de estados',
      summary: [
        'Em uma saga orquestrada, uma engine de workflow como Camunda / Zeebe detém a definição BPMN do processo e aciona cada worker Spring Boot em sequência.',
        'Todo o caminho feliz, retries, timeouts e handlers de compensação vivem em um único workflow visível e versionado.'
      ],
      callout: {
        label: 'Quando a orquestração brilha',
        text: 'Ideal para workflows de 4+ etapas (checkout, liquidação Pix, análise de crédito) onde visibilidade, SLAs e auditoria importam.'
      },
      changes: [
        'Orquestrador durável Camunda / Zeebe',
        'Fluxo explícito de comandos: cobrar → reservar → enviar'
      ],
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'eventual' },
        locks: { label: 'LOCKS ATIVOS', value: 'nenhum' },
        'coord-mode': { label: 'COORDENAÇÃO', value: 'Orq. Zeebe' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Engine\nZeebe', bottomPill: 'máquina BPMN' },
        payments: { label: 'Pagamentos', badge: '1. job cobrar' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: '2. job reservar' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: '3. job enviar' },
        'db-ship': { label: 'DB\nEnvio' }
      },
      edges: {
        'coord-pay': 'cmd 1',
        'coord-inv': 'cmd 2',
        'coord-ship': 'cmd 3'
      }
    },
    6: {
      shortLabel: 'Coreo. Kafka',
      title: 'Coreografia: serviços reagem a eventos no Kafka',
      summary: [
        'Em uma saga coreografada não há engine central: Pagamentos publica PaymentCharged no Kafka, Estoque reage e emite StockReserved, e Envio consome esse evento.',
        'Os serviços ficam fracamente acoplados, mas conforme as etapas crescem, descobrir por que um pedido travou exige juntar peças de vários consumidores espalhados.'
      ],
      callout: {
        label: 'Trade-off',
        text: 'Coreografia encaixa bem em fluxos simples de 2–3 etapas; acima de 4 etapas ou ramificações complexas, orquestração evita espaguete cíclico.'
      },
      changes: [
        'Remoção do orquestrador central',
        'Barramento de eventos Kafka (domain events)'
      ],
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'eventual' },
        locks: { label: 'LOCKS ATIVOS', value: 'nenhum' },
        'coord-mode': { label: 'COORDENAÇÃO', value: 'Eventos Kafka' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Barramento\nKafka', bottomPill: 'tópicos pub/sub' },
        payments: { label: 'Pagamentos', badge: '→ PaymentCharged' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: '→ StockReserved' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: '→ OrderShipped' },
        'db-ship': { label: 'DB\nEnvio' }
      }
    },
    7: {
      shortLabel: 'Sem isolamento',
      title: 'A pegadinha: sagas abrem mão de Isolamento (ACD, não ACID)',
      summary: [
        'Como Pagamentos commita antes de Envio terminar, outra requisição pode enxergar o pedido em um estado intermediário antes de um estorno acontecer.',
        'Proteja invariantes com locks semânticos: marque linhas como PENDING_CONFIRMATION durante a saga e rejeite mutações conflitantes até CONFIRMED ou CANCELLED.'
      ],
      callout: {
        label: 'Padrão de design',
        text: 'Coloque a etapa mais arriscada ou irreversível como Transação Pivô — tudo depois dela é retentado para frente, nunca desfeito.'
      },
      changes: ['Lock semântico: status = PENDING'],
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'eventual' },
        locks: { label: 'ISOLAMENTO', value: 'lock semântico' },
        'coord-mode': { label: 'COORDENAÇÃO', value: 'Orq. Zeebe' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Engine\nZeebe', bottomPill: 'estado em voo' },
        payments: { label: 'Pagamentos', badge: 'status: PENDING' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: 'reserva: PENDING' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: 'aguardando…' },
        'db-ship': { label: 'DB\nEnvio' },
        'iso-card': {
          label: 'Contramedidas em Sagas',
          cardLines: [
            'Lock semântico: flag PENDING',
            'Etapa pivô: ponto sem retorno',
            'Updates comutativos quando seguro'
          ]
        }
      }
    },
    8: {
      shortLabel: 'Retomada',
      title: 'Caso: o orquestrador reinicia no meio da saga',
      summary: [
        'Cada etapa concluída é persistida no log replicado via Raft do Zeebe antes do disparo do próximo comando.',
        'Se um nó cair após o Estoque concluir, o broker substituto lê o log durável e retoma direto da Etapa 3 (Envio).'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Nunca mantenha estado de saga apenas na heap da JVM — logs de eventos duráveis tornam reinícios do orquestrador entediantes.'
      },
      changes: [
        'Log durável da saga (etapas 1 e 2 persistidas)',
        'Retomada limpa na etapa 3 (Envio)'
      ],
      metrics: {
        atomic: { label: 'TUDO OU NADA', value: 'eventual' },
        locks: { label: 'LOG DA SAGA', value: 'durável' },
        'coord-mode': { label: 'COORDENAÇÃO', value: 'retomado #3' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Engine\nZeebe', badge: 'reiniciou · retomou' },
        payments: { label: 'Pagamentos', badge: '✓ feito (no log)' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: '✓ feito (no log)' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: '▶ executando #3' },
        'db-ship': { label: 'DB\nEnvio' },
        'log-card': {
          label: 'Log Durável da Saga',
          cardLines: [
            '1. PaymentCharged   ✓',
            '2. StockReserved    ✓',
            '3. CreateShipment   ▶'
          ]
        }
      }
    },
    9: {
      shortLabel: 'Undo falha',
      title: 'Caso: a própria compensação falha',
      summary: [
        'O Envio falhou e o Estoque foi liberado, mas RefundPayment recebe um erro 503 transitório do provedor de pagamentos.',
        'Como não se pode abandonar uma saga meio compensada, compensações devem ser idempotentes e retentadas com backoff exponencial até passar — escalando para DLQ/incidente só após esgotar tentativas.'
      ],
      callout: {
        label: 'Regra de produção',
        text: 'Ações compensatórias precisam ter garantia semântica de sucesso eventual — torne-as idempotentes e continue retentando.'
      },
      changes: [
        'RefundPayment retornou 503 transitório',
        'Loop de retry com chave de idempotência + alerta DLQ'
      ],
      metrics: {
        atomic: { label: 'STATUS UNDO', value: 'retentando' },
        locks: { label: 'LOCKS ATIVOS', value: 'nenhum' },
        'coord-mode': { label: 'RETRIES', value: 'backoff + DLQ' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Engine\nZeebe', bottomPill: 'retry #3 · backoff' },
        payments: { label: 'Pagamentos', badge: 'estorno 503 → retry' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: '✓ estoque liberado' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: 'falhou' },
        'db-ship': { label: 'DB\nEnvio' }
      },
      edges: {
        'coord-pay': 'retentar estorno'
      }
    },
    10: {
      shortLabel: 'Timeout',
      title: 'Caso: timeout significa “desconhecido”, não “falhou”',
      summary: [
        'A chamada a CreateShipment dá timeout após 3 segundos — o serviço de Envio pode ter commitado logo antes de o pacote TCP se perder.',
        'Nunca dispare estorno às cegas após timeout; retente ou consulte Envio usando exatamente a mesma chave de idempotência (order-81-ship) para descobrir o resultado real.'
      ],
      callout: {
        label: 'Regra dos 3 estados',
        text: 'Toda etapa remota de uma saga tem três resultados: Sucesso, Falha ou Desconhecido. Resolva Desconhecido via retry idempotente antes de compensar.'
      },
      changes: [
        'Envio deu timeout → status DESCONHECIDO',
        'Retry idempotente com chave order-81-ship → confirmado!'
      ],
      metrics: {
        atomic: { label: 'RESULTADO', value: 'reconciliado' },
        locks: { label: 'LOCKS ATIVOS', value: 'nenhum' },
        'coord-mode': { label: 'IDEMPOTÊNCIA', value: 'order-81-ship' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Engine\nZeebe', bottomPill: 'retry key 81-ship' },
        payments: { label: 'Pagamentos', badge: '✓ cobrou $120' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: '✓ reservado' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: '81-ship já ok' },
        'db-ship': { label: 'DB\nEnvio' }
      },
      edges: {
        'coord-ship': 'chave: 81-ship'
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Pratique: Orquestração vs Coreografia e falhas',
      summary: [
        'Alterne acima entre orquestração Camunda/Zeebe e coreografia Kafka, injete falhas em etapas diferentes e desligue as chaves de idempotência para ver o que quebra.',
        'Veja como as compensações correm de trás para frente em rejeições — e por que timeouts viram um perigo sem idempotência.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Evite 2PC entre serviços · commite localmente e compense na falha · use Zeebe para fluxos complexos ou Kafka para fluxos curtos · garanta idempotência e locks semânticos.'
      },
      metrics: {
        atomic: { label: 'RESULTADO', value: 'compensado' },
        locks: { label: 'LOCKS NO BANCO', value: 'nenhum' },
        'coord-mode': { label: 'COORDENAÇÃO', value: 'Orq. Zeebe' },
        idem: { label: 'IDEMPOTÊNCIA', value: 'ativa' }
      },
      nodes: {
        client: { bottomPill: 'Pedido #81' },
        coord: { label: 'Saga\nZeebe', bottomPill: 'compensando' },
        payments: { label: 'Pagamentos', badge: 'estornou $120' },
        'db-pay': { label: 'DB\nPagto' },
        inventory: { label: 'Estoque', badge: 'estoque liberado' },
        'db-inv': { label: 'DB\nEstoque' },
        shipping: { label: 'Envio', badge: 'recusado transp.' },
        'db-ship': { label: 'DB\nEnvio' }
      }
    }
  },
  sandbox: {
    hint: 'Alterne entre Orquestração com Zeebe e Coreografia com Kafka, injete falhas e ligue/desligue chaves de idempotência.',
    controls: {
      mode: {
        label: 'Coordenação',
        options: {
          orchestration: 'Orquestração (Camunda/Zeebe)',
          choreography: 'Coreografia (Eventos Kafka)'
        }
      },
      failure: {
        label: 'Cenário',
        options: {
          none: 'Caminho Feliz (Tudo OK)',
          'inventory-fail': 'Estoque Esgotado',
          'shipping-fail': 'Envio Rejeitado',
          'refund-retry': 'Gateway de Estorno Instável',
          'timeout-unknown': 'Timeout no Envio (Desconhecido)'
        }
      },
      idempotency: {
        label: 'Chaves de Idempotência'
      }
    },
    metricLabels: {
      atomic: 'RESULTADO',
      locks: 'LOCKS NO BANCO',
      'coord-mode': 'COORDENAÇÃO',
      idem: 'IDEMPOTÊNCIA'
    },
    textMap: {
      'Order #81': 'Pedido #81',
      'Zeebe\nSaga': 'Saga\nZeebe',
      'Kafka\nEvents': 'Eventos\nKafka',
      Payments: 'Pagamentos',
      'Pay DB': 'DB\nPagto',
      Inventory: 'Estoque',
      'Stock DB': 'DB\nEstoque',
      Shipping: 'Envio',
      'Ship DB': 'DB\nEnvio',
      '3/3 steps done': '3/3 etapas ok',
      'query key 81-ship': 'consulta 81-ship',
      'blind undo risk!': 'risco undo cego!',
      compensating: 'compensando',
      'event topics': 'tópicos de evento',
      'undo events': 'eventos de undo',
      'charged $120': 'cobrou $120',
      reserved: 'reservado',
      'label created': 'etiqueta gerada',
      'refunded $120': 'estornou $120',
      'out of stock': 'sem estoque',
      'never called': 'não chamado',
      'stock released': 'estoque liberado',
      'carrier rejected': 'recusado transp.',
      'retrying refund safely': 'retentando estorno ok',
      'duplicate refund risk!': 'risco estorno duplo!',
      'key 81-ship → ok': 'chave 81-ship → ok',
      'timed out (double ship!)': 'timeout (envio duplo!)',
      committed: 'confirmado',
      reconciled: 'reconciliado',
      'corrupted!': 'corrompido!',
      'retrying undo': 'retentando undo',
      'double refund!': 'estorno duplo!',
      compensated: 'compensado',
      none: 'nenhum',
      'Zeebe orch.': 'Orq. Zeebe',
      'Kafka events': 'Eventos Kafka',
      enforced: 'ativa',
      off: 'desligada'
    }
  }
};
