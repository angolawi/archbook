import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Pico síncrono',
      title: 'Acoplamento HTTP síncrono colapsa em um pico de Black Friday',
      summary: [
        'A Checkout API chama o Gerador de Nota Fiscal PDF sincronamente via HTTP em cada pedido. Durante um pico de Black Friday, os workers de PDF batem 100% de CPU.',
        'A geração lenta de notas trava as threads do Checkout, explodindo o p95 para 4,8 s e inundando compradores com timeouts 504!'
      ],
      callout: {
        label: 'Acoplamento temporal',
        text: 'Quando o Serviço A bloqueia esperando o Serviço B via HTTP, seu checkout só é tão rápido e disponível quanto sua tarefa em segundo plano mais lenta.'
      },
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '4,8 s (504)' },
        'replay-cap': { label: 'ACOPLAMENTO', value: 'Forte (Sínc.)' },
        'consumer-coupling': { label: 'CPU WORKER', value: '99% no topo' },
        'broker-depth': { label: 'BUFFER', value: 'Nenhum' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          badge: 'p95: 4,8 s · 504!',
          bottomPill: 'threads travadas'
        },
        'pdf-1': {
          label: 'Worker\nPDF 1',
          badge: 'CPU saturada',
          bottomPill: 'HTTP síncrono'
        },
        'pdf-2': {
          label: 'Worker\nPDF 2',
          badge: 'timeout 504',
          bottomPill: 'HTTP síncrono'
        }
      },
      edges: {
        'co-p1': 'HTTP sínc.'
      }
    },
    2: {
      shortLabel: 'Fila trabalho',
      title: 'Uma fila de trabalho absorve picos e retorna 202 Accepted em 12 ms',
      summary: [
        'Insira uma Fila de Trabalho (RabbitMQ ou Amazon SQS) entre o Checkout e a frota de PDF. O Checkout enfileira o job em 12 ms e retorna 202 Accepted imediatamente.',
        'Workers competidores puxam tarefas no próprio ritmo sustentável, suavizando o pico de 5× em uso estável de CPU (load leveling).'
      ],
      callout: {
        label: 'Nivelamento de carga',
        text: 'Desacoplar o ingresso do produtor da vazão dos workers permite dimensionar workers para carga média em vez de picos de Black Friday.'
      },
      changes: [
        'Fila de Trabalho (RabbitMQ / SQS) amortecendo jobs de nota fiscal',
        'Latência p95 do Checkout: 4,8 s (504) → 12 ms (202 Accepted)',
        'CPU dos Workers PDF estabilizada em ~71% com consumo constante'
      ],
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '12 ms (202)' },
        'replay-cap': { label: 'ACOPLAMENTO', value: 'Buffer assínc.' },
        'consumer-coupling': { label: 'CPU WORKER', value: '71% estável' },
        'broker-depth': { label: 'FILA ATUAL', value: '4.200 jobs' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          badge: '202 · 12 ms',
          bottomPill: 'pico 5× seguro'
        },
        'work-queue': {
          label: 'Fila de\nTrabalho',
          badge: '4.200 na fila',
          bottomPill: 'RabbitMQ / SQS'
        },
        'pdf-1': {
          label: 'Worker\nPDF 1',
          badge: 'puxa no ritmo',
          bottomPill: 'competidor'
        },
        'pdf-2': {
          label: 'Worker\nPDF 2',
          badge: 'puxa no ritmo',
          bottomPill: 'competidor'
        }
      },
      edges: {
        'co-q': 'enfileira'
      }
    },
    3: {
      shortLabel: 'ACK e timeout',
      title: 'ACK manual e visibility timeout evitam perda de tarefas em crashes',
      summary: [
        'Cada worker oculta o job assumido por um visibility timeout e envia um ACK explícito somente após o PDF ser persistido.',
        'Quando o Worker 2 cai no meio do job (#42), nenhum ACK chega — ao expirar o timeout, o broker reentrega #42 automaticamente ao Worker 1 com zero tarefas perdidas.'
      ],
      callout: {
        label: 'Idempotência obrigatória',
        text: 'Reentrega garante execução at-least-once: se um worker lento terminar após o visibility timeout, o job #42 pode rodar duas vezes se o handler não for idempotente.'
      },
      changes: [
        'ACK manual somente após concluir a geração do PDF',
        'Visibility timeout de 30 s reentrega #42 sem ACK ao Worker 1'
      ],
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '12 ms' },
        'replay-cap': { label: 'ENTREGA', value: 'At-least-once' },
        'consumer-coupling': { label: 'JOBS PERDIDOS', value: '0 (reentregue)' },
        'broker-depth': { label: 'VIS. TIMEOUT', value: '30 s' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          badge: '202 Accepted',
          bottomPill: 'segue enfileirando'
        },
        'work-queue': {
          label: 'Fila de\nTrabalho',
          badge: 'vis. timeout 30s',
          bottomPill: 'reentrega #42'
        },
        'pdf-1': {
          label: 'Worker\nPDF 1',
          badge: 'roda #42 → ACK ✓',
          bottomPill: 'assumiu seguro'
        },
        'pdf-2': {
          label: 'Worker\nPDF 2',
          badge: 'caiu no #42',
          bottomPill: 'sem ACK'
        }
      },
      edges: {
        'q-p1': 'reentrega + ACK'
      }
    },
    4: {
      shortLabel: 'Pop apaga',
      title: 'Quando Cobrança envia ACK na fila, a mensagem é apagada para sempre',
      summary: [
        'Agora os times de Fraude e Analytics também precisam de todo evento OrderPlaced. Apontar os três serviços para a mesma fila quebra o fan-out.',
        'Em uma fila ponto a ponto, a mensagem é entregue a exatamente um consumidor — quando Cobrança dá ACK e consome #42, ela some para todos os outros.'
      ],
      callout: {
        label: 'Leituras destrutivas',
        text: 'Filas tratam mensagens como tarefas transitórias consumidas uma vez e apagadas — não como fatos duráveis de domínio compartilhados entre times.'
      },
      changes: [
        'Times de Fraude e Analytics assinam OrderPlaced',
        'ACK de Cobrança apaga #42 — Fraude e Analytics perdem 66% dos eventos'
      ],
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '12 ms' },
        'replay-cap': { label: 'RETENÇÃO', value: '0 s (apagado)' },
        'consumer-coupling': { label: 'FAN-OUT', value: 'Quebrado (só 1)' },
        'broker-depth': { label: 'EVENTOS PERDIDOS', value: '66% perdidos' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          badge: 'OrderPlaced #42',
          bottomPill: '1 produtor'
        },
        'work-queue': {
          label: 'Fila de\nTrabalho',
          badge: 'ACK → apagado!',
          bottomPill: 'pop destrói msg'
        },
        billing: {
          label: 'Serviço\nCobrança',
          badge: 'consumiu #42 ✓',
          bottomPill: 'recebeu evento'
        },
        fraud: {
          label: 'Serviço\nFraude',
          badge: 'perdeu #42!',
          bottomPill: 'sem eventos'
        },
        analytics: {
          label: 'Serviço\nAnalytics',
          badge: 'perdeu #42!',
          bottomPill: 'sem eventos'
        }
      },
      edges: {
        'q-bill': 'consumido'
      }
    },
    5: {
      shortLabel: 'Fan-out tópico',
      title: 'Pub/Sub fan-out copia para N filas — mas ainda não reprocessa histórico',
      summary: [
        'Adicionar um tópico Pub/Sub (SNS → SQS ou fanout exchange no RabbitMQ) duplica cada OrderPlaced para N filas dedicadas, entregando uma cópia a cada serviço ao vivo.',
        'Porém cada fila ainda apaga mensagens no ACK — quando um bugfix precisa dos eventos de ontem ou um novo serviço nasce no próximo mês, o histórico já sumiu!'
      ],
      callout: {
        label: 'Sem viagem no tempo',
        text: 'Fan-out SNS → SQS é ótimo para consumidores ao vivo independentes, mas só entrega eventos publicados DEPOIS que a fila foi inscrita.'
      },
      changes: [
        'Tópico / Exchange Fanout duplicando eventos em 3 filas',
        'Fan-out ao vivo corrigido (Cobrança, Fraude, Analytics)',
        'Replay histórico após bugfix continua impossível'
      ],
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '14 ms' },
        'replay-cap': { label: 'REPLAY', value: 'Impossível' },
        'consumer-coupling': { label: 'FAN-OUT', value: '3 filas (OK)' },
        'broker-depth': { label: 'ARMAZENAMENTO', value: 'N× cópias' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          bottomPill: '1 publicação'
        },
        exchange: {
          label: 'Tópico\nFanout',
          badge: 'SNS / Exchange',
          bottomPill: 'copia × 3'
        },
        'q-bill': {
          label: 'Fila\nCobrança',
          badge: 'ACK → sumiu'
        },
        'q-fraud': {
          label: 'Fila\nFraude',
          badge: 'ACK → sumiu'
        },
        'q-ana': {
          label: 'Fila\nAnalytics',
          badge: 'vazia! sem replay'
        },
        billing: {
          label: 'Serviço\nCobrança',
          bottomPill: 'cópia ao vivo'
        },
        fraud: {
          label: 'Serviço\nFraude',
          bottomPill: 'cópia ao vivo'
        },
        analytics: {
          label: 'Analytics\n(Bugfix)',
          badge: 'sem histórico!',
          bottomPill: 'sem replay'
        }
      }
    },
    6: {
      shortLabel: 'Log append',
      title: 'Um log append-only retém registros imutáveis por offset',
      summary: [
        'Troque para um Log Append-Only (Apache Kafka ou RabbitMQ Streams): produtores anexam registros imutáveis sequencialmente (offset 0, 1, 2...).',
        'Ler um registro nunca o apaga — os eventos permanecem em disco por dias ou semanas (pela política de retenção), não importa quantos serviços os leiam.'
      ],
      callout: {
        label: 'Leituras não destrutivas',
        text: 'Appends sequenciais em disco somados ao page cache do SO permitem ao Kafka sustentar milhões de eventos/s retendo histórico completo a baixo custo.'
      },
      changes: [
        'Log Append-Only (Kafka / RabbitMQ Streams) com retenção de 7 dias',
        'Offsets monotônicos (#0, #1, ..., #420) gravados uma vez em disco',
        'Leituras não apagam mais mensagens após o consumo'
      ],
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '6 ms (append)' },
        'replay-cap': { label: 'RETENÇÃO', value: '7 dias (log)' },
        'consumer-coupling': { label: 'LEITURA APAGA', value: 'Nunca' },
        'broker-depth': { label: 'TOPO DO LOG', value: 'offset #420' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          badge: 'append O(1) · 6 ms',
          bottomPill: 'grava uma vez'
        },
        'event-log': {
          label: 'Log Evento\n(Kafka)',
          badge: 'offsets #0 → #420',
          bottomPill: 'retenção 7 dias'
        },
        billing: {
          label: 'Serviço\nCobrança',
          badge: 'lê #420',
          bottomPill: '#420 fica no log'
        },
        'log-card': {
          label: 'Log Imutável em Disco',
          cardLines: [
            '#418  OrderPlaced  ($89)',
            '#419  OrderPlaced ($120)',
            '#420  OrderPlaced  ($45)',
            'Leituras nunca apagam registros!'
          ]
        }
      },
      edges: {
        'co-log': 'append #420',
        'log-bill': 'lê (mantém!)'
      }
    },
    7: {
      shortLabel: 'Offset próprio',
      title: 'Cada consumer group rastreia o próprio offset — permitindo replay total',
      summary: [
        'Cobrança (offset 420), Fraude (offset 418) e um novo serviço de Analytics começando do offset 0 leem o mesmo log em velocidades independentes.',
        'Um consumidor atrasar ou reprocessar a semana passada após um bugfix tem zero impacto no produtor ou nos consumidores irmãos.'
      ],
      callout: {
        label: 'Depuração no tempo',
        text: 'Precisa reconstruir um read model corrompido ou alimentar um novo pipeline de ML? Resete o offset desse consumer group para 0 — sem alterar o produtor.'
      },
      changes: [
        'Offsets independentes por consumer group (Cobrança #420, Fraude #418)',
        'Analytics começa no offset #0 para replay histórico completo',
        'Armazenamento reduzido de N cópias para 1 log imutável compartilhado'
      ],
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '6 ms' },
        'replay-cap': { label: 'REPLAY', value: 'Total (offset 0)' },
        'consumer-coupling': { label: 'ACOPLAMENTO', value: 'Zero (3 offsets)' },
        'broker-depth': { label: 'ARMAZENAMENTO', value: '1× log único' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          badge: 'grava #421',
          bottomPill: 'escrita única'
        },
        'event-log': {
          label: 'Log Evento\n(Kafka)',
          badge: 'offsets #0 → #420',
          bottomPill: '1 log comum'
        },
        billing: {
          label: 'Grupo\nCobrança',
          badge: 'offset #420 (vivo)',
          bottomPill: 'lag: 0'
        },
        fraud: {
          label: 'Grupo\nFraude',
          badge: 'offset #418',
          bottomPill: 'lag: 2'
        },
        analytics: {
          label: 'Analytics\n(Novo!)',
          badge: 'offset #0 → #420',
          bottomPill: 'reprocessando'
        }
      }
    },
    8: {
      shortLabel: 'Fila vs Log',
      title: 'Escolha o broker pelo padrão de acesso — um não substitui o outro',
      summary: [
        'Filas de Trabalho (RabbitMQ, SQS) brilham em jobs em segundo plano com ACK/NACK por mensagem, filas de prioridade/atraso, roteamento complexo e milhares de workers competidores.',
        'Logs Append-Only (Kafka, RabbitMQ Streams) brilham em fan-out para múltiplos consumidores, replay histórico, ordenação por chave e streaming de alta vazão.'
      ],
      callout: {
        label: 'Comandos vs Fatos',
        text: 'Use Fila de Trabalho para comandos ("GerarNotaPDF") executados uma vez; use Log Append-Only para fatos imutáveis ("OrderPlaced") consumidos por muitos.'
      },
      metrics: {
        'checkout-p95': { label: 'FILAS TRABALHO', value: 'SQS · RabbitMQ' },
        'replay-cap': { label: 'LOGS EVENTO', value: 'Kafka · Streams' },
        'consumer-coupling': { label: 'MODELO ACK', value: 'Por msg vs Offset' },
        'broker-depth': { label: 'HEURÍSTICA', value: 'Comandos vs Fatos' }
      },
      nodes: {
        'icon-queue': {
          label: 'Fila de\nTrabalho',
          badge: 'RabbitMQ · SQS'
        },
        'card-queue': {
          label: 'Fila de Trabalho — Melhor Para',
          cardLines: [
            'ACK / NACK por mensagem e DLQ',
            'Workers competidores (milhares)',
            'Filas com prioridade e atraso',
            'Roteamento complexo tópico/header',
            'Trade-off: pop apaga, sem replay'
          ]
        },
        'icon-log': {
          label: 'Log\nAppend',
          badge: 'Kafka · RMQ Streams'
        },
        'card-log': {
          label: 'Log Append-Only — Melhor Para',
          cardLines: [
            'Fan-out multiconsumidor + replay',
            'Ordem estrita por chave partição',
            'Offsets independentes por grupo',
            'Streaming de eventos alta vazão',
            'Trade-off: sem NACK/prio por msg'
          ]
        }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Pratique: teste Fila de Trabalho vs Log Append-Only sob carga e replay',
      summary: [
        'Comece em Fila de Trabalho com 2 serviços para ver pops competidores privarem Fraude — depois troque para Log Append-Only e veja offsets independentes restaurarem o fan-out.',
        'Ative Replay Pós-Bugfix e Pico 5× Black Friday para comparar absorção de carga e recuperação histórica lado a lado.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Buffers assíncronos isolam picos · Filas brilham em jobs com ACK/retry por mensagem · Logs Append-Only habilitam fan-out multiconsumidor e replay histórico.'
      },
      metrics: {
        'checkout-p95': { label: 'P95 CHECKOUT', value: '12 ms (202)' },
        'replay-cap': { label: 'REPLAY', value: 'Nenhum (pop)' },
        'consumer-coupling': { label: 'CONSUMIDORES', value: '2 disputando!' },
        'broker-depth': { label: 'BUFFER BROKER', value: '320 na fila' }
      },
      nodes: {
        checkout: {
          label: 'Checkout\nAPI',
          badge: '202 · 12 ms',
          bottomPill: '1k pedidos/s'
        },
        'broker-node': {
          label: 'Fila de\nTrabalho',
          badge: 'ACK → apagado',
          bottomPill: 'pop competidor'
        },
        billing: {
          label: 'Serviço\nCobrança',
          badge: 'ACK → apagado',
          bottomPill: 'rouba eventos'
        },
        fraud: {
          label: 'Serviço\nFraude',
          badge: 'perde eventos!',
          bottomPill: 'precisa fan-out'
        }
      }
    }
  },
  sandbox: {
    hint: 'Alterne entre Fila de Trabalho e Log Append-Only, escale os serviços downstream de 1 a 3, dispare um replay pós-bugfix e injete um pico 5× de Black Friday.',
    controls: {
      broker: {
        label: 'Modelo de Broker',
        options: {
          'work-queue': 'Fila de Trabalho (SQS/RMQ)',
          'append-log': 'Log Append-Only (Kafka)'
        }
      },
      consumers: {
        label: 'Serviços Downstream'
      },
      replayBugfix: {
        label: 'Replay Pós-Bugfix'
      },
      trafficSpike: {
        label: 'Pico 5× Black Friday'
      }
    },
    metricLabels: {
      'checkout-p95': 'P95 CHECKOUT',
      'replay-cap': 'REPLAY',
      'consumer-coupling': 'CONSUMIDORES',
      'broker-depth': 'BUFFER BROKER'
    },
    textMap: {
      'Checkout\nAPI': 'Checkout\nAPI',
      'Append\nLog': 'Log\nAppend',
      'Work\nQueue': 'Fila de\nTrabalho',
      'Billing\nSvc': 'Serviço\nCobrança',
      'Fraud\nSvc': 'Serviço\nFraude',
      'Analytics\nSvc': 'Serviço\nAnalytics',
      '5× spike buffered': 'pico 5× em fila',
      'append · 6 ms': 'append · 6 ms',
      '202 · 12 ms': '202 · 12 ms',
      '5k orders/s': '5k pedidos/s',
      '1k orders/s': '1k pedidos/s',
      'offset 0 → 420': 'offset 0 → 420',
      'offset #0 → #2400': 'offset #0 → #2400',
      '7-day retention': 'retenção 7 dias',
      'ACK → deleted!': 'ACK → apagado!',
      '18,500 queued': '18.500 na fila',
      'ACK → deleted': 'ACK → apagado',
      'competing pop': 'pop competidor',
      'point-to-point': 'ponto a ponto',
      'Replaying from #0': 'Replay desde #0',
      'bugfix rebuild': 'rebuild bugfix',
      'Replay impossible!': 'Replay impossível!',
      'misses events!': 'perde eventos!',
      'pulls @ max pace': 'puxa no máximo',
      'history deleted': 'histórico apagado',
      'needs fan-out': 'precisa fan-out',
      'steals events': 'rouba eventos',
      'steady pull': 'consumo estável',
      '9 ms (5× burst)': '9 ms (pico 5×)',
      '6 ms (append)': '6 ms (append)',
      '18 ms (5× burst)': '18 ms (pico 5×)',
      '12 ms (202)': '12 ms (202)',
      'Active (#0→head)': 'Ativo (#0→topo)',
      'Ready (7d log)': 'Pronto (log 7d)',
      'Impossible!': 'Impossível!',
      'None (popped)': 'Nenhum (pop)',
      '1 independent': '1 independente',
      '2 independent': '2 independentes',
      '3 independent': '3 independentes',
      '1 worker pool': '1 pool workers',
      '2 fighting!': '2 disputando!',
      '3 fighting!': '3 disputando!',
      '2,400 recs (1×)': '2.400 reg (1×)',
      '420 recs (1×)': '420 reg (1×)',
      '320 queued': '320 na fila'
    }
  }
};
