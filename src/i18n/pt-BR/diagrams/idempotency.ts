import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Resp. perdida',
      title: 'Um 200 OK perdido deixa o cliente no escuro sobre a cobrança',
      summary: [
        'O App Mobile envia POST /payments ($120). A API de Pagto cobra o cartão e commita no Postgres, mas o LTE cai antes de o 200 OK chegar.',
        'A cobrança de $120 já está gravada no Postgres, porém o cliente só vê um timeout de rede e não sabe se o pagamento foi efetivado.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Em redes não confiáveis, um timeout no cliente significa "resultado desconhecido" — nunca "o servidor fez rollback."'
      },
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '1 × $120' },
        http: { label: 'STATUS HTTP', value: 'Timeout!' },
        safety: { label: 'SEGURANÇA', value: 'Estado incerto' },
        latency: { label: 'ESPERA CLIENTE', value: '30.000 ms' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: 'timeout LTE!', bottomPill: 'POST /payments $120' },
        api: { label: 'API de\nPagto', badge: '200 OK perdido', bottomPill: 'cartão cobrado ✓' },
        db: { badge: '1 cobrança ($120)', bottomPill: 'COMMITADO' },
        'lost-card': {
          label: 'Timeout Ambíguo',
          cardLines: [
            '1. API cobra o cartão e commita $120',
            '2. 200 OK se perde no LTE instável',
            '3. Cliente vê timeout — será que pagou?'
          ]
        }
      },
      edges: {
        'c-api': 'POST $120',
        'api-c': '200 OK perdido',
        'api-db': 'COMMIT $120'
      }
    },
    2: {
      shortLabel: 'Cobrança dupla',
      title: 'Retentar um POST sem proteção cobra o cliente duas vezes',
      summary: [
        'Sem saber se a primeira tentativa funcionou, o SDK do cliente reenvia POST /payments ($120) automaticamente.',
        'A API de Pagto trata o retry como um POST novo, executa a cobrança novamente e grava uma segunda linha no Postgres — $240 cobrados por uma compra!'
      ],
      callout: {
        label: 'Atenção',
        text: 'HTTP POST não é naturalmente idempotente. Retentar endpoints de pagamento sem proteção transforma falhas transitórias em cobranças duplicadas.'
      },
      changes: [
        'Retry automático do cliente após timeout no LTE',
        'Cobranças criadas: 1 × $120 → 2 × $120 DUPLA!'
      ],
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '2 × $120 DUPLA!' },
        http: { label: 'STATUS HTTP', value: '200 DUPLICADO!' },
        safety: { label: 'SEGURANÇA', value: 'Cobrança dupla!' },
        latency: { label: 'TOTAL COBRADO', value: '$240' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: 'retenta POST!', bottomPill: 'sem chave idemp.' },
        api: { label: 'API de\nPagto', badge: 'cobra de novo!', bottomPill: 'POST stateless' },
        db: { badge: '2 cobranças ($240)!', bottomPill: '#101 $120 · #102 $120' },
        'dup-card': {
          label: 'Linhas Duplicadas no Ledger',
          cardLines: [
            'Linha #101: user_7, $120 (1ª tentativa)',
            'Linha #102: user_7, $120 (duplicata!)',
            'Cliente cobrado $240 por 1 pedido!'
          ]
        }
      },
      edges: {
        'c-api': 'retry POST',
        'api-db': '2º INSERT'
      }
    },
    3: {
      shortLabel: 'Chave idemp.',
      title: 'Envie uma Idempotency-Key UUIDv4 e replique a resposta salva',
      summary: [
        'O App Mobile gera um cabeçalho UUIDv4 Idempotency-Key uma única vez por intenção de compra e reutiliza a mesma chave em todo retry.',
        'A API de Pagto guarda o resultado sob essa chave — quando o retry chega, ela pula a cobrança e devolve o 200 OK original.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'O cliente deve gerar a chave uma vez por ação lógica (ex.: clicar em "Pagar"), nunca gerar um novo UUID dentro do interceptor de retry.'
      },
      changes: [
        'Header UUIDv4 Idempotency-Key gerado no cliente',
        'Consulta de resposta salva antes de cobrar',
        'Cobranças criadas: 2 × $120 → 1 × $120 (replay seguro)'
      ],
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '1 × $120' },
        http: { label: 'STATUS HTTP', value: '200 Replicado' },
        safety: { label: 'SEGURANÇA', value: 'Replay seguro ✓' },
        latency: { label: 'TEMPO REPLAY', value: '6 ms' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: 'chave: 9f3a…', bottomPill: 'mesmo UUID no retry' },
        api: { label: 'API de\nPagto', badge: 'hit → replay', bottomPill: 'pula cobrança' },
        store: { label: 'Chaves', badge: '9f3a → 200 OK' },
        db: { badge: '1 cobrança ($120)' }
      },
      edges: {
        'c-api': 'Key: 9f3a',
        'api-store': 'cache hit',
        'api-db': 'pulado'
      }
    },
    4: {
      shortLabel: 'Gap dual-write',
      title: 'Separar chaves no Redis e pagamentos no Postgres quebra a atomicidade',
      summary: [
        'Se a API de Pagto commitar a cobrança de $120 no Postgres e cair logo antes de executar SET 9f3a no Redis, os dois bancos divergem.',
        'Quando o App Mobile retenta com a chave 9f3a, o Redis acusa miss e o Postgres insere tranquilamente uma segunda cobrança de $120!'
      ],
      callout: {
        label: 'Atenção',
        text: 'Gravar o estado de negócio no Postgres e a chave de idempotência em um Redis separado abre uma janela irreversível de falha dual-write.'
      },
      changes: [
        'Armazenamento separado de chaves no Redis fora da tx',
        'Queda do pod entre COMMIT no Postgres e SET no Redis',
        'Segurança: Replay seguro → Gap dual-write!'
      ],
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '2 × $120 DUPLA!' },
        http: { label: 'STATUS HTTP', value: '200 DUPLICADO!' },
        safety: { label: 'SEGURANÇA', value: 'Gap dual-write!' },
        latency: { label: 'JANELA QUEDA', value: '~8 ms gap' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: 'retenta 9f3a', bottomPill: 'mesma chave UUID' },
        api: { label: 'API de\nPagto', badge: 'caiu no meio!', bottomPill: 'DB ok, Redis perdeu' },
        redis: { label: 'Chaves\nRedis', badge: 'chave SUMIU!', bottomPill: 'SET nunca rodou' },
        db: { badge: '2 cobranças ($240)!', bottomPill: 'commitado 2x' }
      },
      edges: {
        'c-api': 'retry 9f3a',
        'api-redis': 'SET perdido',
        'api-db': 'COMMIT $120'
      }
    },
    5: {
      shortLabel: 'Chave no DB',
      title: 'Persista a chave UNIQUE dentro da mesma transação no Postgres',
      summary: [
        'Crie a tabela idempotency_keys com constraint UNIQUE no próprio Postgres e insira a chave no mesmo bloco BEGIN ... COMMIT da linha do pagamento.',
        'Ambas as escritas compartilham um único commit no WAL — ou cobrança e chave persistem juntas, ou ambas sofrem rollback na queda.'
      ],
      callout: {
        label: 'Regra de produção',
        text: 'Mantenha o Postgres como fonte atômica da verdade para chaves; se precisar de replay em sub-milissegundo, use Redis só como cache de leitura.'
      },
      changes: [
        'Dual-write separado no Redis removido',
        'Linha UNIQUE idempotency_keys na mesma tx do pagamento',
        'Segurança: Gap dual-write → ACID atômico ✓'
      ],
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '1 × $120' },
        http: { label: 'STATUS HTTP', value: '200 Replicado' },
        safety: { label: 'SEGURANÇA', value: 'ACID atômico ✓' },
        latency: { label: 'LATÊNCIA P95', value: '18 ms' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: 'chave: 9f3a…', bottomPill: 'seguro retentar' },
        api: { label: 'API de\nPagto', badge: '1 tx atômica', bottomPill: 'BEGIN … COMMIT' },
        db: { badge: 'UNIQUE + pagto', bottomPill: 'WAL tudo-ou-nada' },
        'tx-card': {
          label: 'Transação ACID Única',
          cardLines: [
            'BEGIN;',
            'INSERT INTO idempotency_keys(key)…',
            'INSERT INTO payments($120)… COMMIT;'
          ]
        }
      },
      edges: {
        'c-api': 'Key: 9f3a',
        'api-db': '1 tx ACID'
      }
    },
    6: {
      shortLabel: 'Corrida conc.',
      title: 'Dois retries com 5 ms de diferença cobram o cartão em paralelo',
      summary: [
        'Enquanto a Req. 1 aguarda 400 ms pela resposta do Adquirente externo, uma Req. 2 idêntica com a mesma chave chega 5 ms depois.',
        'Sem trava em voo (in-flight lock), ambas passam pela consulta inicial e chamam o Adquirente juntas — cobrando o cartão duas vezes!'
      ],
      callout: {
        label: 'Atenção',
        text: 'O Postgres pode reverter uma linha duplicada depois, mas não desfaz uma cobrança já enviada ao adquirente. Reserve a chave ANTES de chamar APIs externas.'
      },
      changes: [
        'Req. 2 concorrente chegando 5 ms após Req. 1',
        'Chamada externa lenta de 400 ms antes do commit',
        'Cobranças criadas: 1 × $120 → 2 × $120 DUPLA!'
      ],
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '2 × $120 DUPLA!' },
        http: { label: 'STATUS HTTP', value: '200 DUPLICADO!' },
        safety: { label: 'SEGURANÇA', value: 'Corrida em voo!' },
        latency: { label: 'INTERVALO', value: '5 ms' }
      },
      nodes: {
        'req-1': { label: 'Req. 1\n(t = 0ms)', badge: 'miss → cobra', bottomPill: 'chave: 9f3a' },
        'req-2': { label: 'Req. 2\n(t = 5ms)', badge: 'miss → cobra!', bottomPill: 'mesma chave: 9f3a' },
        api: { label: 'API de\nPagto', badge: 'sem trava em voo', bottomPill: 'salva chave tarde' },
        acquirer: { label: 'Adquirente\nCartão', badge: '2 cobranças!', bottomPill: '400 ms externo' },
        db: { badge: 'chave ainda não salva' }
      },
      edges: {
        'api-acq': '2× cobrança',
        'api-db': 'ambos miss'
      }
    },
    7: {
      shortLabel: 'Estado em voo',
      title: 'Reserve IN_PROGRESS antes e rejeite duplicatas concorrentes com 409',
      summary: [
        'Modele a linha da chave como máquina de estados (IN_PROGRESS → COMPLETED | FAILED): Req. 1 reserva a linha UNIQUE como IN_PROGRESS antes de chamar o adquirente.',
        'A Req. 2 concorrente bate no ON CONFLICT, lê IN_PROGRESS e recebe 409 Conflict (com Retry-After) na hora em vez de reexecutar.'
      ],
      callout: {
        label: 'Recuperação por lease',
        text: 'Grave um prazo locked_until (ex.: +60 s) nas linhas IN_PROGRESS para permitir retomada segura caso o pod da Req. 1 caia no meio do processo.'
      },
      changes: [
        'Máquina de estados: IN_PROGRESS → COMPLETED | FAILED',
        'INSERT ... ON CONFLICT atômico antes do adquirente',
        'Req. 2 concorrente: cobrança dupla → 409 Conflict'
      ],
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '1 × $120' },
        http: { label: 'STATUS HTTP', value: '409 Em Voo' },
        safety: { label: 'SEGURANÇA', value: 'Corrida bloqueada ✓' },
        latency: { label: 'RESPOSTA 409', value: '5 ms' }
      },
      nodes: {
        'req-1': { label: 'Req. 1\n(t = 0ms)', badge: 'reserva trava ✓', bottomPill: 'segue p/ cobrar' },
        'req-2': { label: 'Req. 2\n(t = 5ms)', badge: '409 Conflict', bottomPill: 'Retry-After: 2s' },
        api: { label: 'Máquina\nde Estado', badge: 'trava IN_PROGRESS', bottomPill: 'checa ON CONFLICT' },
        acquirer: { label: 'Adquirente\nCartão', badge: '1 cobrança ($120)' },
        db: { badge: '9f3a: IN_PROGRESS', bottomPill: '→ COMPLETED' }
      },
      edges: {
        'api-acq': '1× cobrança',
        'api-db': 'reserva UNIQUE'
      }
    },
    8: {
      shortLabel: 'Hash payload',
      title: 'Compare o hash SHA-256 do corpo para barrar reuso bugado de chave',
      summary: [
        'E se um cliente com bug reutilizar a Idempotency-Key 9f3a para um pedido de $500 após já ter pago $120? Replicar silenciosamente o recibo de $120 esconderia um erro grave.',
        'Salve o hash SHA-256 do payload canônico junto à chave e rejeite qualquer divergência de parâmetros com 422 Unprocessable Entity.'
      ],
      callout: {
        label: 'Padrão IETF & Stripe',
        text: 'Tanto a Stripe quanto o rascunho IETF de Idempotency-Key exigem comparar o fingerprint do payload e falhar com 422 quando uma chave é reusada com outros dados.'
      },
      changes: [
        'Hash SHA-256 canônico do corpo salvo na linha da chave',
        '422 Unprocessable Entity em divergência de fingerprint'
      ],
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '1 × $120' },
        http: { label: 'STATUS HTTP', value: '422 Divergente' },
        safety: { label: 'SEGURANÇA', value: 'Divergência pega ✓' },
        latency: { label: 'TEMPO REJEIÇÃO', value: '4 ms' }
      },
      nodes: {
        client: { label: 'Cliente\ncom Bug', badge: 'reusa 9f3a ($500)', bottomPill: 'hash: e4b2…' },
        api: { label: 'Guarda\nSHA-256', badge: 'a1c9 ≠ e4b2 → 422', bottomPill: 'checa SHA-256' },
        db: { badge: '9f3a: hash a1c9', bottomPill: '$120 intacto' },
        'hash-card': {
          label: 'Comparação de Fingerprint',
          cardLines: [
            'Salvo 9f3a: SHA256($120) = a1c9…',
            'Recebido:   SHA256($500) = e4b2…',
            'Divergente → 422 Unprocessable Entity'
          ]
        }
      },
      edges: {
        'c-api': '9f3a + $500',
        'api-db': 'compara hash'
      }
    },
    9: {
      shortLabel: 'Dedup Kafka',
      title: 'Deduplique consumidores Kafka at-least-once na mesma transação do banco',
      summary: [
        'Consumidores Kafka entregam mensagens at-least-once: um rebalanceamento ou queda antes do commit de offset reentrega o mesmo evento PaymentSettled.',
        'Insira event_id em uma tabela processed_events (PRIMARY KEY) na mesma transação local do Postgres que atualiza o saldo — duplicatas viram no-ops seguros.'
      ],
      callout: {
        label: 'Exatidão ponta a ponta',
        text: 'O EOS do Kafka cobre apenas saltos Kafka→Kafka; quando o consumidor grava no Postgres, a chave primária local em processed_events garante efeito efetivamente único.'
      },
      changes: [
        'Reentrega at-least-once no Kafka após rebalance',
        'processed_events(event_id PK) na mesma tx do banco',
        'Evento duplicado: crédito duplo → no-op seguro'
      ],
      metrics: {
        charges: { label: 'CRÉDITOS LEDGER', value: '1 × $120' },
        http: { label: 'EVT DUPLICADO', value: 'No-op (0 linhas)' },
        safety: { label: 'ENTREGA', value: 'Efetivamente 1×' },
        latency: { label: 'CUSTO DEDUP', value: '2 ms índice PK' }
      },
      nodes: {
        kafka: { label: 'Tópico\nKafka', badge: 'reentrega evt_88', bottomPill: 'at-least-once' },
        consumer: { label: 'Consumidor\nLedger', badge: '0 linhas → pula ✓', bottomPill: 'mesma tx local' },
        db: { badge: 'processed_events', bottomPill: 'PK(evt_88) existe' },
        'kafka-card': {
          label: 'SQL de Consumidor Idempotente',
          cardLines: [
            'INSERT INTO processed_events(id)',
            "VALUES ('evt_88') ON CONFLICT DO NOTHING;",
            'Se linhas = 0 → duplicata, commita offset!'
          ]
        }
      },
      edges: {
        'k-con': 'evt_88 (×2)',
        'con-db': 'dedup PK'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: teste defesas de idempotência contra falhas reais de retry',
      summary: [
        'Alterne entre sem armazenamento, Redis separado e transação atômica no Postgres enquanto liga ou desliga a trava em voo e o hash SHA-256.',
        'Dispare timeouts, corridas de 5 ms, reuso com payload diferente e quedas de pod para ver exatamente qual proteção evita cobranças duplas.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Cliente gera UUIDv4 por ação · grave chave UNIQUE na mesma tx Postgres · reserve IN_PROGRESS antes de APIs externas · valide hash SHA-256 · deduplique Kafka via processed_events.'
      },
      metrics: {
        charges: { label: 'COBRANÇAS CRIADAS', value: '1 × $120' },
        http: { label: 'STATUS HTTP', value: '409 Em Voo' },
        safety: { label: 'SEGURANÇA', value: 'Corrida bloqueada ✓' },
        guard: { label: 'PROTEÇÃO', value: 'DB IN_PROGRESS' }
      },
      nodes: {
        'req-1': { label: 'Cliente 1\n($120)', badge: 'em voo (400ms)', bottomPill: 'chave: 9f3a' },
        'req-2': { label: 'Retry\n($120)', badge: '409 Conflict', bottomPill: 'chega +5ms' },
        api: { label: 'Guarda\nIdemp.', badge: 'DB IN_PROGRESS', bottomPill: 'trava ON · hash ON' },
        acquirer: { label: 'Adquirente\nCartão', badge: '1× $120 cobrado' },
        db: { label: 'Postgres\nLedger', badge: '9f3a: IN_PROGRESS' }
      }
    }
  },
  sandbox: {
    hint: 'Escolha um cenário de falha de retry, defina onde as chaves ficam salvas e ative ou desative a trava em voo e o hash SHA-256.',
    controls: {
      keyStorage: {
        label: 'Armazenamento da Chave',
        options: {
          none: 'Nenhum (POST stateless)',
          'redis-separate': 'Redis (SET separado)',
          'postgres-tx': 'Postgres (UNIQUE na mesma tx)'
        }
      },
      inFlightLock: {
        label: 'Trava em Voo (IN_PROGRESS)'
      },
      payloadCheck: {
        label: 'Validação SHA-256 do Payload'
      },
      retryScenario: {
        label: 'Cenário de Retry',
        options: {
          'timeout-retry': 'Retry após Timeout',
          'concurrent-dup': 'Duplicata Concorrente (5ms)',
          'payload-mismatch': 'Payload Divergente ($120→$500)',
          'pod-crash-gap': 'Queda do Pod (Dual-Write Gap)'
        }
      }
    },
    metricLabels: {
      charges: 'COBRANÇAS CRIADAS',
      http: 'STATUS HTTP',
      safety: 'SEGURANÇA',
      guard: 'PROTEÇÃO'
    },
    textMap: {
      // Exact metric & guard values
      '2 × $120 DOUBLE!': '2 × $120 DUPLA!',
      '200 Replayed': '200 Replicado',
      '200 DUPLICATE!': '200 DUPLICADO!',
      '409 In-Flight': '409 Em Voo',
      '200 Wrong Replay!': '200 Replay Errado!',
      '422 Mismatch': '422 Divergente',
      'Safe replay ✓': 'Replay seguro ✓',
      'Double charged!': 'Cobrança dupla!',
      'In-flight race!': 'Corrida em voo!',
      'Race blocked ✓': 'Corrida bloqueada ✓',
      'Both charged!': 'Ambos cobrados!',
      'Silent bug!': 'Bug silencioso!',
      'Mismatch caught ✓': 'Divergência pega ✓',
      'Dual-write gap!': 'Gap dual-write!',
      'ACID atomic ✓': 'ACID atômico ✓',
      'Redis cache': 'Cache Redis',
      'No key store': 'Sem chave',
      'No IN_PROGRESS': 'Sem IN_PROGRESS',
      'Hash unchecked': 'Hash ignorado',
      'SHA-256 guard': 'Guarda SHA-256',
      'Redis lost key!': 'Redis perdeu chave!',
      // Node labels
      'Client 1\n($120)': 'Cliente 1\n($120)',
      'Payment\nAPI': 'API de\nPagto',
      'Idemp.\nGuard': 'Guarda\nIdemp.',
      'Redis\nKeys': 'Chaves\nRedis',
      'Card\nAcquirer': 'Adquirente\nCartão',
      // Node badges & bottomPills
      'in flight (400ms)': 'em voo (400ms)',
      'initial $120 OK': '$120 inicial OK',
      'charges again!': 'cobra de novo!',
      'wrong $120 replay': 'replay $120 errado',
      '200 Replayed ✓': '200 Replicado ✓',
      'key LOST on crash': 'chave PERDIDA',
      'SET NX lock': 'lock SET NX',
      'hash mismatch': 'hash divergente',
      'race: key empty': 'corrida: vazia',
      'key cached ✓': 'chave em cache ✓',
      '2 charges ($240)!': '2 cobranças ($240)!',
      '1 charge ($120)': '1 cobrança ($120)',
      '2× $120 billed!': '2× $120 cobrados!',
      '1× $120 billed': '1× $120 cobrado',
      'no key table!': 'sem tabela chaves!',
      'no IN_PROGRESS!': 'sem IN_PROGRESS!',
      'key: 9f3a': 'chave: 9f3a',
      'arrives +5ms': 'chega +5ms',
      'reuses key: 9f3a': 'reusa chave: 9f3a',
      'after pod crash': 'após queda do pod',
      'after timeout': 'após timeout',
      'stateless POST': 'POST stateless',
      'lock ON · hash ON': 'trava ON · hash ON',
      'lock ON · hash OFF': 'trava ON · hash OFF',
      'lock OFF · hash ON': 'trava OFF · hash ON',
      'lock OFF · hash OFF': 'trava OFF · hash OFF'
    }
  }
};
