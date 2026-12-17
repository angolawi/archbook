import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Um só modelo',
      title: 'Um único schema normalizado disputa escritas estritas e JOINs de 5 tabelas',
      summary: [
        'Um único schema normalizado no Postgres tenta atender tanto débitos ACID de checkout quanto consultas complexas de dashboard com JOINs em 5 tabelas.',
        'Varreduras pesadas de relatório saturam o buffer pool compartilhado e disputam travas de linha, derrubando a latência p95 do checkout no pico.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Otimizar um único layout de tabelas para invariantes estritas de escrita e leituras ad-hoc com múltiplos JOINs força concessões dolorosas em índices, locks e taxa de acerto do cache.'
      },
      metrics: {
        'write-p95': { label: 'CHECKOUT P95', value: '185 ms' },
        'read-p95': { label: 'RELATÓRIO P95', value: '640 ms' },
        'audit-trail': { label: 'CPU DO BD', value: '94% (quente)' },
        'ui-freshness': { label: 'MODELO', value: '1 BD único' }
      },
      nodes: {
        'checkout-client': {
          label: 'Cliente\nCheckout',
          badge: '185 ms p95!',
          bottomPill: 'POST /pay'
        },
        'report-client': {
          label: 'Cliente\nRelatórios',
          badge: 'JOINs 5 tab.',
          bottomPill: 'GET /search'
        },
        'mono-api': {
          label: 'API\nMonólito',
          badge: '1 modelo ORM',
          bottomPill: 'leit. + escrita'
        },
        'single-db': {
          label: 'Postgres\nÚnico',
          meterDisplay: '94% CPU',
          badge: 'trava 5-JOIN!',
          bottomPill: 'buffer disputa'
        }
      }
    },
    2: {
      shortLabel: 'CQRS separado',
      title: 'Separe modelos de Comando (Escrita) e Consulta (Leitura) — sem exigir ES',
      summary: [
        'CQRS separa o Modelo de Escrita normalizado (que impõe invariantes sem carga de relatórios) de um Modelo de Leitura desnormalizado moldado exatamente para a UI.',
        'Ponto crucial: você pode adotar CQRS com tabelas relacionais CRUD comuns — não precisa de Event Sourcing apenas para separar leituras de escritas.'
      ],
      callout: {
        label: 'Distinção-chave',
        text: 'CQRS é um padrão arquitetural para separar responsabilidades de mutação e consulta; Event Sourcing é uma escolha independente de armazenamento.'
      },
      changes: [
        'API de Comandos dedicada + Postgres de Escrita normalizado',
        'API de Consultas dedicada + Visões de Leitura desnormalizadas',
        'Checkout p95: 185 ms → 14 ms · Relatório p95: 640 ms → 8 ms'
      ],
      metrics: {
        'write-p95': { label: 'CHECKOUT P95', value: '14 ms' },
        'read-p95': { label: 'RELATÓRIO P95', value: '8 ms' },
        'audit-trail': { label: 'EVENT SOURCING', value: 'Opcional' },
        'ui-freshness': { label: 'SYNC LEITURA', value: 'Visão assínc.' }
      },
      nodes: {
        'checkout-client': {
          label: 'Cliente\nCheckout',
          badge: '14 ms escrita ✓',
          bottomPill: 'POST /pay'
        },
        'report-client': {
          label: 'Cliente\nRelatórios',
          badge: '8 ms leitura ✓',
          bottomPill: 'GET /search'
        },
        'cmd-api': {
          label: 'API de\nComandos',
          badge: 'impõe regras',
          bottomPill: 'modelo escrita'
        },
        'query-api': {
          label: 'API de\nConsultas',
          badge: 'zero JOINs',
          bottomPill: 'modelo leitura'
        },
        'write-db': {
          label: 'Postgres\nEscrita',
          badge: 'normalizado',
          bottomPill: 'CRUD comum'
        },
        'read-db': {
          label: 'Visões de\nLeitura',
          badge: 'pré-unido ✓',
          bottomPill: 'otimizado p/ UI'
        }
      },
      edges: {
        'wdb-rdb': 'sync assínc.'
      }
    },
    3: {
      shortLabel: 'Projeções',
      title: 'Projete eventos de domínio de forma assíncrona em bancos de leitura dedicados',
      summary: [
        'O lado de escrita commita eventos de domínio atomicamente via Transactional Outbox e os transmite para o Kafka.',
        'Workers projetores independentes consomem esse único stream para popular resumos no Postgres, saldos quentes no Redis e índices full-text no Elasticsearch.'
      ],
      callout: {
        label: 'Poder de leitura poliglota',
        text: 'Como cada projetor é um consumer group independente, você pode adicionar uma nova visão no Elasticsearch amanhã sem tocar no caminho de escrita do checkout.'
      },
      changes: [
        'Transactional Outbox → stream de eventos no Kafka',
        'Workers projetores distribuindo para Postgres, Redis e Elastic'
      ],
      metrics: {
        'write-p95': { label: 'TX OUTBOX', value: 'Atômica ✓' },
        'read-p95': { label: 'LEITURA REDIS', value: '< 2 ms' },
        'audit-trail': { label: 'LEITURA BUSCA', value: '12 ms (ES)' },
        'ui-freshness': { label: 'BANCOS LEIT.', value: '3 dedicados' }
      },
      nodes: {
        'write-outbox': {
          label: 'BD Escrita\n+ Outbox',
          badge: '1 commit ACID',
          bottomPill: 'emite eventos'
        },
        'kafka-bus': {
          label: 'Eventos\nKafka',
          badge: 'tópico ordenado',
          bottomPill: 'chave = acctId'
        },
        projector: {
          label: 'Workers\nProjetores',
          badge: 'idempotente',
          bottomPill: 'fan-out assínc.'
        },
        'read-pg': {
          label: 'Resumo\nPostgres',
          badge: 'painel SQL'
        },
        'read-redis': {
          label: 'Saldo\nRedis',
          badge: '< 2 ms quente'
        },
        'read-es': {
          label: 'Busca\nElastic',
          bottomPill: 'índice texto'
        }
      }
    },
    4: {
      shortLabel: 'Amnésia CRUD',
      title: 'UPDATE de CRUD padrão sobrescreve o histórico — compliance bate na parede',
      summary: [
        'Em um banco de escrita CRUD, UPDATE accounts SET balance = 350 destrói o valor anterior para sempre.',
        'Quando compliance pergunta "Qual era o saldo na terça às 14:00 e quais transações o causaram?", o banco não tem resposta alguma.'
      ],
      callout: {
        label: 'Perda silenciosa de dados',
        text: 'Instruções UPDATE mutáveis guardam apenas a foto mais recente do estado — toda transição intermediária e motivo de negócio desaparecem no commit.'
      },
      changes: [
        'Estado anterior sobrescrito no local por SQL UPDATE',
        'Consulta temporal de auditoria ("Ter 14:00?") impossível'
      ],
      metrics: {
        'write-p95': { label: 'ESCRITA SQL', value: 'UPDATE linha' },
        'read-p95': { label: 'SALDO ATUAL', value: '$350' },
        'audit-trail': { label: 'AUDITORIA', value: 'Perdida!' },
        'ui-freshness': { label: 'TER 14:00?', value: 'Desconhecido' }
      },
      nodes: {
        auditor: {
          label: 'Auditoria\n/ App',
          badge: 'saldo ter 14h?',
          bottomPill: 'req. auditoria'
        },
        'account-api': {
          label: 'API de\nContas',
          badge: 'sem histórico!',
          bottomPill: 'só linha atual'
        },
        'crud-db': {
          label: 'Postgres\nContas',
          badge: 'UPDATE sobrescr.',
          bottomPill: 'saldo = $350'
        },
        'amnesia-card': {
          label: 'Amnésia do CRUD',
          cardLines: [
            'A linha agora tem: { id: 42, bal: 350 }',
            'Foi +500 -150, ou +1000 -650?',
            'Transições passadas destruídas p/ sempre!'
          ]
        }
      }
    },
    5: {
      shortLabel: 'Log de eventos',
      title: 'Event Sourcing: grave fatos imutáveis e reconstrua o estado sob demanda',
      summary: [
        'Em vez de mutar uma linha no local, Event Sourcing acrescenta cada transição como um evento imutável (AccountOpened +500, Debited -150, Credited +40).',
        'O saldo atual é uma função pura reduce(events), enquanto UNIQUE(aggregate_id, version) garante concorrência otimista (expected_version = 3).'
      ],
      callout: {
        label: 'Auditoria com viagem no tempo',
        text: 'Precisa do saldo exato na terça às 14:00? Reprocesse apenas os eventos até as 14:00 — o log de eventos É o livro-razão oficial.'
      },
      changes: [
        'Event Store append-only com UNIQUE(aggregate_id, version)',
        'Fold puro reduce(events) + guarda de concorrência otimista',
        'Trilha de auditoria: Perdida → histórico 100% imutável'
      ],
      metrics: {
        'write-p95': { label: 'MODO ESCRITA', value: 'Append-only' },
        'read-p95': { label: 'CONCORRÊNCIA', value: 'expected_ver=3' },
        'audit-trail': { label: 'AUDITORIA', value: '100% Exata ✓' },
        'ui-freshness': { label: 'FOLD ESTADO', value: 'reduce(evts)' }
      },
      nodes: {
        'cmd-user': {
          label: 'Cliente\nCheckout',
          badge: 'Crédito +$40',
          bottomPill: 'POST /credit'
        },
        'cmd-api': {
          label: 'Agregado\nConta',
          badge: 'reduce(eventos)',
          bottomPill: 'expected_ver = 3'
        },
        'event-store': {
          label: 'Banco de\nEventos',
          badge: 'append-only ✓',
          bottomPill: 'UNIQUE(id, ver)'
        },
        'log-card': {
          label: 'Stream: acct-42 (fold puro)',
          cardLines: [
            'v1: AccountOpened (+500) → $500',
            'v2: Debited (-150) → $350',
            'v3: Credited (+40) → $390 ✓'
          ]
        }
      }
    },
    6: {
      shortLabel: 'Replay longo',
      title: '120.000 eventos após 5 anos — reprocessar desde v1 trava em 1,8 s',
      summary: [
        'Uma conta ativa de lojista acumula 120.000 eventos em 5 anos. Carregar o agregado a partir da versão 1 a cada comando desserializa todas as 120 mil linhas.',
        'Cada única escrita agora queima heap da JVM e gasta 1.800 ms dobrando histórico antigo antes de validar uma única invariante!'
      ],
      callout: {
        label: 'Armadilha do stream sem limite',
        text: 'Agregados de longa duração sem snapshots ou fechamento de stream (ex.: períodos contábeis mensais) transformam escritas O(1) em tempestades de replay O(N).'
      },
      changes: [
        'Stream do lojista cresce para 120.000 eventos em 5 anos',
        'Carga do agregado p95 dispara: 12 ms → 1.800 ms (94% heap)'
      ],
      metrics: {
        'write-p95': { label: 'CARGA P95', value: '1.800 ms!' },
        'read-p95': { label: 'TAM. STREAM', value: '120k evts' },
        'audit-trail': { label: 'HEAP JVM', value: '94% queima GC' },
        'ui-freshness': { label: 'CUSTO REPLAY', value: 'O(N) completo' }
      },
      nodes: {
        'cmd-user': {
          label: 'Cliente\nCheckout',
          badge: 'timeout 1,8 s!',
          bottomPill: 'todo comando'
        },
        'cmd-api': {
          label: 'Agregado\nConta',
          meterDisplay: '94% heap',
          badge: 'lendo 120k!',
          bottomPill: 'risco pausa GC'
        },
        'event-store': {
          label: 'Banco de\nEventos',
          badge: 'v1 → v120.000',
          bottomPill: '5 anos histórico'
        },
        'replay-card': {
          label: 'Gargalo de Replay Frio',
          cardLines: [
            'SELECT * FROM events WHERE id = m-9',
            '120.000 linhas JSON desserializadas na JVM',
            '1,8 s gastos antes de 1 única escrita!'
          ]
        }
      }
    },
    7: {
      shortLabel: 'Snapshots',
      title: 'Snapshots + eventos de cauda derrubam a carga do agregado de 1,8 s para 6 ms',
      summary: [
        'A cada N eventos (ex.: a cada 1.000), persista um checkpoint Snapshot como versão 120.000: saldo = $9.420.',
        'Para processar um novo comando, o agregado carrega o último snapshot mais apenas a pequena cauda de eventos após a versão 120.000 — reduzindo a carga p95 para 6 ms!'
      ],
      callout: {
        label: 'Cache descartável',
        text: 'Snapshots são puramente uma otimização de desempenho — se você apagá-los ou alterar a lógica do agregado, sempre pode reconstruí-los a partir do log imutável.'
      },
      changes: [
        'Banco de Snapshots periódico (checkpoint a cada 1.000 eventos)',
        'Carga lê 1 snapshot + 3 eventos de cauda em vez de 120.000',
        'Carga do agregado p95: 1.800 ms → 6 ms (heap 94% → 18%)'
      ],
      metrics: {
        'write-p95': { label: 'CARGA P95', value: '6 ms ✓' },
        'read-p95': { label: 'LINHAS LIDAS', value: '1 snap + 3 evts' },
        'audit-trail': { label: 'HEAP JVM', value: '18% estável' },
        'ui-freshness': { label: 'GANHO', value: '300× mais rápido' }
      },
      nodes: {
        'cmd-user': {
          label: 'Cliente\nCheckout',
          badge: '6 ms carga ✓',
          bottomPill: 'comando rápido'
        },
        'cmd-api': {
          label: 'Agregado\nConta',
          meterDisplay: '18% heap',
          badge: 'snap + cauda',
          bottomPill: 'O(1) limitado'
        },
        'snapshot-store': {
          label: 'Banco de\nSnapshots',
          badge: 'v120k: $9.420',
          bottomPill: 'a cada 1k evts'
        },
        'event-store': {
          label: 'Banco de\nEventos',
          badge: 'só 3 evts cauda',
          bottomPill: 'v120.001..03'
        }
      },
      edges: {
        'agg-snap': '1. lê v120k',
        'agg-es': '2. cauda > 120k'
      }
    },
    8: {
      shortLabel: 'UI eventual',
      title: 'Leitura defasada após escrita: UI recarrega em 15 ms e usuário paga 2×!',
      summary: [
        'O usuário envia um pagamento de $150 e recebe 202 Accepted quando a versão 4 é gravada no Banco de Eventos.',
        'Quinze milissegundos depois, a UI recarrega do Modelo de Leitura enquanto o Kafka ainda tem 120 ms de atraso — o usuário vê o saldo antigo de $500 e clica em Pagar de novo!'
      ],
      callout: {
        label: 'Zona de perigo na UX',
        text: 'A consistência eventual parece invisível em slides de arquitetura até um cliente achar que o pagamento falhou e disparar uma cobrança duplicada.'
      },
      changes: [
        'Escrita grava v4 ($350) enquanto Visão de Leitura atrasa em v3 ($500)',
        'Refresh imediato da UI quebra leitura da própria escrita (read-your-own-writes)'
      ],
      metrics: {
        'write-p95': { label: 'BANCO EVENTOS', value: 'v4 ($350)' },
        'read-p95': { label: 'MODELO LEIT.', value: 'v3 ($500!)' },
        'audit-trail': { label: 'LAG KAFKA', value: '120 ms' },
        'ui-freshness': { label: 'AÇÃO USUÁRIO', value: 'Clica Pagar 2×!' }
      },
      nodes: {
        'ui-client': {
          label: 'UI Web /\nApp',
          badge: 'clica Pagar 2×!',
          bottomPill: 'vê $500 antigo'
        },
        'cmd-api': {
          label: 'API de\nComandos',
          badge: '202 Accepted',
          bottomPill: 'gravou v4'
        },
        'event-store': {
          label: 'Banco de\nEventos',
          badge: 'v4: $350 ✓',
          bottomPill: 'fonte da verdade'
        },
        'kafka-proj': {
          label: 'Kafka +\nProjetor',
          badge: 'atraso 120 ms',
          bottomPill: 'em trânsito...'
        },
        'read-db': {
          label: 'Visões de\nLeitura',
          badge: 'v3 velha ($500)',
          bottomPill: 'atrasada'
        },
        'query-api': {
          label: 'API de\nConsultas',
          badge: 'serve $500!',
          bottomPill: 'reload em 15 ms'
        }
      }
    },
    9: {
      shortLabel: 'UI e Upcasters',
      title: 'UI com versão para frescor e Upcasters para evolução de schema',
      summary: [
        'Devolva o novo aggregateVersion (v4) na resposta do comando para a UI renderizar de forma otimista ou aguardar a Visão de Leitura atingir v4 — sempre combinado com chaves de idempotência.',
        'Quando payloads de eventos evoluírem ao longo do tempo, nunca reescreva linhas históricas: acople Upcasters que traduzem eventos v1 para v2 em memória durante o replay.'
      ],
      callout: {
        label: 'Duas regras de ouro',
        text: '1) Retorne aggregateVersion para fechar a lacuna de UX pós-escrita. 2) Trate eventos gravados como fatos sagrados — evolua schemas com campos aditivos e Upcasters.'
      },
      changes: [
        'API de Comandos retorna aggregateVersion: 4 + UI otimista',
        'Portão de versão na API de Consultas (espera ou fallback se visão < v4)',
        'Pipeline de Upcaster em memória convertendo v1 → v2 na leitura'
      ],
      metrics: {
        'write-p95': { label: 'RESP. COMANDO', value: 'ver: 4 + saldo' },
        'read-p95': { label: 'PORTÃO LEIT.', value: 'minVersion=4' },
        'audit-trail': { label: 'EVTS ANTIGOS', value: 'Imutáveis ✓' },
        'ui-freshness': { label: 'EVOL. SCHEMA', value: 'Upcaster v1→v2' }
      },
      nodes: {
        'ui-client': {
          label: 'UI Web /\nApp',
          badge: 'otimista $350',
          bottomPill: 'exige ver ≥ 4'
        },
        'cmd-api': {
          label: 'API de\nComandos',
          badge: 'retorna ver: 4',
          bottomPill: 'Upcaster v1→v2'
        },
        'event-store': {
          label: 'Banco de\nEventos',
          badge: 'v1 intacto ✓',
          bottomPill: 'nunca mutar!'
        },
        'kafka-proj': {
          label: 'Kafka +\nProjetor',
          badge: 'upcast na leit.',
          bottomPill: 'schema v1 → v2'
        },
        'read-db': {
          label: 'Visões de\nLeitura',
          badge: 'ver: 4 em dia ✓',
          bottomPill: 'rastreia versão'
        },
        'query-api': {
          label: 'API de\nConsultas',
          badge: 'portão: ver ≥ 4',
          bottomPill: '$350 atual ✓'
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Laboratório CQRS & Event Sourcing: snapshots, custo de replay e lag do projetor',
      summary: [
        'Alterne entre CRUD Único, Somente CQRS e CQRS + Event Sourcing para sentir exatamente os trade-offs de latência, auditoria e frescor.',
        'Desligue Snapshots com 10k–50k eventos para ver a latência de replay explodir, ou aumente o Lag do Projetor para observar o risco de leitura obsoleta na UI.'
      ],
      callout: {
        label: 'Checklist prático',
        text: 'Use CQRS sem ES quando precisar só escalar leituras · adicione ES para domínios de auditoria/ledger · planeje sempre snapshots, UI com versão e Upcasters.'
      },
      metrics: {
        'write-p95': { label: 'ESCRITA / CARGA P95', value: '10 ms' },
        'read-p95': { label: 'CONSULTA LEIT. P95', value: '7 ms' },
        'audit-trail': { label: 'AUDITORIA', value: 'Completa (10k evts)' },
        'ui-freshness': { label: 'FRESCOR DA UI', value: 'Eventual (60 ms)' }
      },
      nodes: {
        'ui-client': {
          label: 'UI Web /\nApp',
          badge: 'UI c/ versão',
          bottomPill: 'atraso 60 ms'
        },
        'cmd-api': {
          label: 'API de\nComandos',
          badge: '10 ms carga ✓',
          bottomPill: 'snap + replay'
        },
        'event-store': {
          label: 'Banco de\nEventos',
          badge: 'Snapshot @v9900',
          bottomPill: '+100 evts cauda'
        },
        'kafka-proj': {
          label: 'Kafka +\nProjetor',
          badge: 'Atraso 60 ms',
          bottomPill: 'projetor assínc.'
        },
        'read-db': {
          label: 'Visões de\nLeitura',
          badge: 'pré-unido ✓',
          bottomPill: 'reconstruível ✓'
        },
        'query-api': {
          label: 'API de\nConsultas',
          badge: '7 ms consulta ✓',
          bottomPill: 'zero JOINs'
        }
      }
    }
  },
  sandbox: {
    hint: 'Compare CRUD Único, Somente CQRS e CQRS + Event Sourcing — ative ou desative snapshots, escale o histórico de eventos e injete atraso no projetor.',
    controls: {
      architecture: {
        label: 'Arquitetura',
        options: {
          'single-crud': 'CRUD Único',
          'cqrs-only': 'Somente CQRS',
          'cqrs-es': 'CQRS + Event Sourcing'
        }
      },
      eventsCount: {
        label: 'Eventos do Agregado',
        unit: 'evts'
      },
      snapshotsEnabled: {
        label: 'Snapshots Ativados'
      },
      projectorLagMs: {
        label: 'Lag do Projetor',
        unit: 'ms'
      }
    },
    metricLabels: {
      'write-p95': 'ESCRITA / CARGA P95',
      'read-p95': 'CONSULTA LEIT. P95',
      'audit-trail': 'AUDITORIA',
      'ui-freshness': 'FRESCOR DA UI'
    },
    textMap: {
      // Exact metric values
      'None (UPDATE)': 'Nenhuma (UPDATE)',
      'None (CRUD)': 'Nenhuma (CRUD)',
      'Immediate (0 ms)': 'Imediata (0 ms)',
      // Exact node labels
      'Checkout\nClient': 'Cliente\nCheckout',
      'Reports\nClient': 'Cliente\nRelatórios',
      'Monolith\nAPI': 'API\nMonólito',
      'Single\nPostgres': 'Postgres\nÚnico',
      'Web / App\nUI': 'UI Web /\nApp',
      'Command\nAPI': 'API de\nComandos',
      'Write\nPostgres': 'Postgres\nEscrita',
      'Read\nViews': 'Visões de\nLeitura',
      'Query\nAPI': 'API de\nConsultas',
      'Event\nStore': 'Banco de\nEventos',
      'Kafka +\nProjector': 'Kafka +\nProjetor',
      // Exact badges & bottomPills
      '185 ms write!': '185 ms escrita!',
      '640 ms JOIN': 'JOIN 640 ms',
      '5-table search': 'busca 5 tabelas',
      'shared model': 'modelo único',
      'writes + reports': 'escrita + relat.',
      '5-JOIN lock!': 'trava 5-JOIN!',
      'buffer contention': 'disputa de buffer',
      'stale read risk': 'risco leitura velha',
      'fast UI reads': 'leituras UI rápidas',
      '14 ms write ✓': '14 ms escrita ✓',
      'invariants only': 'só invariantes',
      'normalized CRUD': 'CRUD normalizado',
      'no JOIN lock ✓': 'sem trava JOIN ✓',
      'async projector': 'projetor assínc.',
      'pre-joined ✓': 'pré-unido ✓',
      'tuned for UI': 'otimizado p/ UI',
      '8 ms query ✓': '8 ms consulta ✓',
      '7 ms query ✓': '7 ms consulta ✓',
      'ver-gated UI': 'UI c/ versão',
      'snap + fold': 'snap + replay',
      'JVM heap spike': 'pico heap JVM',
      'linear replay': 'replay linear',
      'replays from v1': 'reprocessa de v1',
      'rebuildable ✓': 'reconstruível ✓',
      // Dynamic substring templates
      ' ms load ✓': ' ms carga ✓',
      ' ms fold!': ' ms replay!',
      'Full fold ': 'Replay total ',
      ' tail evts': ' evts cauda',
      'Full (': 'Completa (',
      'Lag ': 'Atraso ',
      'lag ': 'atraso '
    }
  }
};
