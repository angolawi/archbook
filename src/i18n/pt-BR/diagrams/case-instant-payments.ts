import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'SLOs do Pix',
      title: 'Pagamentos instantâneos exigem 24×7, zero dinheiro perdido e auditabilidade',
      summary: [
        'Um trilho instantâneo estilo Pix liquida transferências entre bancos 24×7 com p99 abaixo de 2,5 segundos e disponibilidade de 99,99%.',
        'Diferente de feeds sociais, você nunca pode perder, inventar ou cobrar em duplicidade um único centavo — todo movimento precisa ser exact-once e auditável pelo regulador.'
      ],
      callout: {
        label: 'Abertura de entrevista',
        text: 'Esclareça os invariantes primeiro: unidades mínimas inteiras (centavos), consistência CP no dinheiro, SLOs rígidos no clearing e conciliação T+0.'
      },
      metrics: {
        invariant: { label: 'EFEITO FINANC.', value: 'Exact-once' },
        settlement: { label: 'DISPONIBIL.', value: '99,99% (24×7)' },
        latency: { label: 'SLO E2E (P99)', value: '< 2,5 s' },
        audit: { label: 'TRILHA AUDITORIA', value: 'Nível Bacen' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'Paga R$120,00', bottomPill: 'UX instantânea' },
        api: { label: 'API PSP\nPagador', badge: 'Java / Spring', bottomPill: 'ledger CP' },
        spi: { label: 'SPI\nBacen', badge: 'ISO 20022', bottomPill: 'liquidação real' },
        payee: { label: 'Banco\ndo Bob', badge: '+R$120,00 ✓', bottomPill: 'crédito <2,5s' },
        'slo-card': {
          label: 'Restrições Pix / FedNow',
          cardLines: [
            'p99 < 2,5 s · 99,99% uptime · 24×7×365',
            'Zero centavos perdidos ou duplicados',
            'Trilha imutável + conciliação com Bacen'
          ]
        }
      }
    },
    2: {
      shortLabel: 'Float mutável',
      title: 'UPDATE saldo = saldo - 120.50 corrompe valores e apaga o histórico',
      summary: [
        'Guardar saldo em coluna mutável de ponto flutuante sobrescreve o valor anterior a cada transferência — erros de arredondamento se acumulam e débitos concorrentes disputam a linha.',
        'Pior: quando um auditor ou cliente pergunta por que o saldo caiu, um único número sobrescrito não reconstrói a sequência de lançamentos.'
      ],
      callout: {
        label: 'Nunca use float para dinheiro',
        text: 'Floats binários IEEE-754 não representam 0,10 ou 120,50 com exatidão — desvios de centavos em milhões de Pix quebram os livros contábeis.'
      },
      changes: [
        'Coluna mutável única sobrescreve estado anterior',
        'Escritas concorrentes arriscam lost update e erro de float'
      ],
      metrics: {
        invariant: { label: 'INVARIANTE LEDGER', value: 'Erro de Float!' },
        settlement: { label: 'CONCORRÊNCIA', value: 'Race lost-update' },
        latency: { label: 'ESCRITA', value: 'UPDATE na linha' },
        audit: { label: 'TRILHA AUDITORIA', value: 'Sobrescrita!' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: '-R$120,50', bottomPill: '2 toques juntos' },
        api: { label: 'API\nPix', badge: 'conta em float!', bottomPill: 'read-modify-write' },
        ledger: { label: 'Tabela\nContas', badge: 'saldo = 79.4999!', bottomPill: 'histórico apagado' },
        'bug-card': {
          label: 'Antipadrão Linha Mutável',
          cardLines: [
            'UPDATE contas SET saldo = saldo - 120.50',
            '0.1 + 0.2 = 0.30000000000000004 (desvio!)',
            'Sem histórico imutável — auditoria cega!'
          ]
        }
      },
      edges: {
        'api-led': 'UPDATE saldo'
      }
    },
    3: {
      shortLabel: 'Partida dobrada',
      title: 'Use um Ledger Append-Only de Partidas Dobradas em centavos inteiros',
      summary: [
        'Substitua sobrescritas de saldo por um ledger imutável append-only de partidas dobradas usando inteiros em centavos (Java long / SQL BIGINT).',
        'Cada transferência grava um lançamento balanceado em que débitos e créditos somam zero (SUM = 0) na mesma transação ACID do PostgreSQL.'
      ],
      callout: {
        label: 'Superpoder contábil',
        text: 'Como dinheiro nunca é criado nem destruído no ledger, todo centavo debitado da Alice tem um crédito espelhado na conta de Liquidação.'
      },
      changes: [
        'Tabela append-only ledger_entries em centavos inteiros (BIGINT)',
        'Invariante soma zero (DÉBITO -12000 + CRÉDITO +12000 = 0)',
        'Trilha de auditoria: Sobrescrita → Diário contábil imutável'
      ],
      metrics: {
        invariant: { label: 'INVARIANTE LEDGER', value: 'Fechado (Σ=0) ✓' },
        settlement: { label: 'UNIDADE MONET.', value: 'long (centavos)' },
        latency: { label: 'COMMIT TX', value: '~8 ms ACID' },
        audit: { label: 'TRILHA AUDITORIA', value: 'Imutável ✓' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: '12000 centavos', bottomPill: 'inteiro exato' },
        api: { label: 'API\nPix', badge: 'checa SUM = 0', bottomPill: 'tx balanceada' },
        ledger: { label: 'Ledger\nPostgres', badge: 'append-only ✓', bottomPill: 'BIGINT centavos' },
        'journal-card': {
          label: 'Diário Partida Dobrada (Σ = 0)',
          cardLines: [
            'DÉBITO   Alice         -12000 ¢',
            'CRÉDITO  Liquidação    +12000 ¢',
            'Invariante: SUM(lançamentos) == 0 ✓'
          ]
        }
      },
      edges: {
        'api-led': 'INSERT diário'
      }
    },
    4: {
      shortLabel: 'Diretório DICT',
      title: 'Resolva chaves Pix (DICT) em < 15 ms com cache Redis de TTL curto',
      summary: [
        'Antes de mover fundos, a API resolve a chave (alice@pix.br, telefone ou CPF) no ISPB e conta destino via Diretório de Chaves do Banco Central (DICT).',
        'Cachear chaves quentes brevemente no Redis com TTL estrito e invalidação por revogação derruba a consulta abaixo de 15 ms sem rotear para contas antigas.'
      ],
      callout: {
        label: 'Perigo de chave defasada',
        text: 'Se um cliente fizer portabilidade da chave Pix para outro banco, eventos de revogação precisam invalidar o Redis de imediato — valide sempre a versão no SPI.'
      },
      changes: [
        'Cache Redis do DICT com TTL curto + invalidação por revogação',
        'Fallback para o DICT Central em caso de cache miss',
        'Latência de resolução da chave: ~120 ms → < 15 ms'
      ],
      metrics: {
        invariant: { label: 'CONSULTA DICT', value: '< 15 ms (Redis)' },
        settlement: { label: 'TTL DO CACHE', value: 'Curto + Revog.' },
        latency: { label: 'FALLBACK MISS', value: 'DICT Bacen' },
        audit: { label: 'POSSE DA CHAVE', value: 'Validada no SPI' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'bob@pix.br', bottomPill: 'chave informada' },
        api: { label: 'API\nPix', badge: 'resolve chave', bottomPill: 'busca < 15 ms' },
        'dict-cache': { label: 'DICT\nRedis', badge: 'HIT: 4 ms ✓', bottomPill: 'TTL + revog.' },
        'dict-spi': { label: 'DICT\nBacen', badge: 'fonte oficial', bottomPill: 'ISPB + conta' },
        ledger: { label: 'Ledger\nPostgres', badge: 'próx: débito', bottomPill: 'aguarda rota' }
      },
      edges: {
        'api-dict': 'busca chave',
        'dict-central': 'miss / revog.'
      }
    },
    5: {
      shortLabel: 'Retry duplo',
      title: 'Queda no 4G dispara retry do app — Alice paga R$ 240 em vez de R$ 120',
      summary: [
        'Alice toca em Pagar no 4G instável; o servidor commita o Pix de R$ 120, mas o HTTP 200 cai antes de chegar ao celular.',
        'O app reenvia POST /pix/transfers — sem Idempotency-Key e endToEndId (E2EID) atômicos na mesma transação Postgres, a API debita uma segunda vez!'
      ],
      callout: {
        label: 'Por que dedup só em Redis falha',
        text: 'Checar uma chave separada no Redis antes do Postgres abre janela de crash: se a JVM ou o Redis cair entre checagem e commit, o dinheiro sai duplicado.'
      },
      changes: [
        'ACK HTTP 200 perdido na rede móvel 4G',
        'POST duplicado executa um segundo débito de R$ 120 (R$ 240 total!)'
      ],
      metrics: {
        invariant: { label: 'COBRADO ALICE', value: 'R$ 240 (×2!)' },
        settlement: { label: 'PRETENDIDO', value: 'R$ 120 (×1)' },
        latency: { label: 'CAUSA RETRY', value: 'Queda ACK 4G' },
        audit: { label: 'GUARDA DEDUP', value: 'Ausente!' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'retry 4G ×2!', bottomPill: 'ACK deu timeout' },
        api: { label: 'API\nPix', badge: 'sem guarda E2EID!', bottomPill: 'roda tx 2 vezes' },
        ledger: { label: 'Ledger\nPostgres', badge: '-R$240 debitado!', bottomPill: 'lançam. duplo' },
        'dup-card': {
          label: 'Falha de Cobrança Dupla',
          cardLines: [
            'Tentativa 1: commit -R$120, 4G perde ACK',
            'Tentativa 2: retry sem trava de E2EID',
            'Resultado: Alice paga R$240 em vez de R$120!'
          ]
        }
      },
      edges: {
        'p-api': 'retry ×2',
        'api-led': '2× INSERT!'
      }
    },
    6: {
      shortLabel: 'E2EID atômico',
      title: 'Amarre UNIQUE(endToEndId) + Reserva Pendente na mesma transação ACID',
      summary: [
        'Cada Pix carrega um endToEndId (E2EID) globalmente único pareado à Idempotency-Key sob uma restrição UNIQUE no PostgreSQL.',
        'Inserir a transferência e a Reserva Pendente (Pending Hold) na mesma transação ACID garante que qualquer retry 4G bata na constraint e devolva o status original com segurança.'
      ],
      callout: {
        label: 'Proteção ponta a ponta',
        text: 'O mesmo E2EID viaja até o SPI do Banco Central — deduplicando tanto retries entre celular e API quanto retries entre API e SPI.'
      },
      changes: [
        'UNIQUE(end_to_end_id, idempotency_key) no Postgres',
        'Reserva Pendente gravada atomicamente na mesma tx ACID',
        'Impacto do retry duplo: Débito R$ 240 → Replay seguro do status'
      ],
      metrics: {
        invariant: { label: 'INVARIANTE LEDGER', value: 'Fechado (Σ=0) ✓' },
        settlement: { label: 'EFEITO RETRY', value: 'Replay (R$120)' },
        latency: { label: 'CUSTO DEDUP', value: '1 índice UNIQUE' },
        audit: { label: 'IDEMPOTÊNCIA', value: 'ACID atômica ✓' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'retry 4G seguro ✓', bottomPill: 'mesmo E2EID' },
        api: { label: 'API\nPix', badge: 'replay 200 OK', bottomPill: 'ON CONFLICT' },
        ledger: { label: 'Ledger\nPostgres', badge: '1× hold (-R$120)', bottomPill: 'UNIQUE E2EID' },
        'e2e-card': {
          label: 'Transação ACID Única',
          cardLines: [
            '1. INSERT transfers (UNIQUE end_to_end_id)',
            '2. INSERT pending hold (-12000 / +12000 ¢)',
            'Retry bate na UNIQUE → devolve estado ✓'
          ]
        }
      },
      edges: {
        'api-led': '1 tx ACID'
      }
    },
    7: {
      shortLabel: 'Fraude e lim.',
      title: 'Proteja cada Pix com limites em Redis (< 40 ms) e lock de saldo na linha',
      summary: [
        'Antes de gravar a Reserva Pendente, avalie Fraude e Limites de Velocidade no Redis (contadores deslizantes < 40 ms para teto noturno do Pix e score de anomalia).',
        'Em seguida, adquira SELECT ... FOR UPDATE na linha da conta de Alice no Postgres para validar saldo disponível atomicamente e eliminar corridas de cheque especial.'
      ],
      callout: {
        label: 'Duas barreiras complementares',
        text: 'O Redis cuida da velocidade em janela deslizante (ex.: limite noturno de R$ 1.000), enquanto o FOR UPDATE no Postgres serializa o saldo real.'
      },
      changes: [
        'Fraude e Limites de Velocidade em tempo real no Redis (< 40 ms)',
        'Validação atômica de saldo com SELECT ... FOR UPDATE no Postgres'
      ],
      metrics: {
        invariant: { label: 'RISCO NEGATIVO', value: 'Zero (travado)' },
        settlement: { label: 'MOTOR FRAUDE', value: '< 40 ms Redis' },
        latency: { label: 'LIMITE NOTURNO', value: 'Janela desliz.' },
        audit: { label: 'LOCK DE SALDO', value: 'FOR UPDATE ✓' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: '23:15 · R$120', bottomPill: 'dentro do teto' },
        api: { label: 'API\nPix', badge: 'pré-checagem ok', bottomPill: 'portão fail-fast' },
        fraud: { label: 'Fraude e\nLimites', badge: 'score 0,04 · 18ms', bottomPill: 'contadores Redis' },
        ledger: { label: 'Ledger\nPostgres', badge: 'FOR UPDATE ✓', bottomPill: 'saldo >= 12000 ¢' },
        'risk-card': {
          label: 'Portões Pré-Transferência',
          cardLines: [
            '1. Redis: teto noturno + risco (< 40 ms)',
            '2. Postgres: SELECT ... FOR UPDATE saldo',
            'Bloqueia fraude e saldo negativo concorrente!'
          ]
        }
      },
      edges: {
        'api-fraud': '< 40 ms',
        'api-led': 'FOR UPDATE'
      }
    },
    8: {
      shortLabel: 'Saga no Zeebe',
      title: 'Orquestre a liquidação ISO 20022 com uma Saga durável no Camunda/Zeebe',
      summary: [
        'A liquidação entre bancos não pode usar locks 2PC. O Camunda/Zeebe (motor durável baseado em Raft) conduz cada Pix por uma máquina de estados determinística.',
        'O Zeebe orquestra: 1) Reserva Pendente → 2) Enviar ISO 20022 pacs.008 ao SPI → 3) Aguardar ACK pacs.002 → 4) Efetivar Débito (ou Compensar Reserva se rejeitado).'
      ],
      callout: {
        label: 'Por que Zeebe em vez de threads soltas',
        text: 'Se um pod Spring Boot reiniciar no meio do Pix, o log Raft do Zeebe preserva o estado exato, timers e correlação do E2EID — zero reservas órfãs.'
      },
      changes: [
        'Orquestrador de Saga durável Camunda/Zeebe (Raft)',
        'Envio ISO 20022 pacs.008 + correlação de pacs.002',
        'Compensação automática da reserva em rejeição explícita do SPI'
      ],
      metrics: {
        invariant: { label: 'INVARIANTE LEDGER', value: 'Fechado (Σ=0) ✓' },
        settlement: { label: 'ORQUESTRAÇÃO', value: 'Zeebe (Raft)' },
        latency: { label: 'LIQUIDAÇÃO E2E', value: '~0,85 s p95' },
        audit: { label: 'PROTOCOLO', value: 'pacs.008 / 002' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'liquidado 0,85s ✓', bottomPill: '202 → 200 OK' },
        api: { label: 'API\nPix', badge: 'inicia saga', bottomPill: 'envia E2EID' },
        zeebe: { label: 'Saga\nZeebe', badge: '4/4 passos ✓', bottomPill: 'Raft durável' },
        spi: { label: 'SPI\nBacen', badge: 'pacs.002 OK', bottomPill: 'Bob creditado' },
        ledger: { label: 'Ledger\nPostgres', badge: 'hold → final ✓', bottomPill: 'SUM = 0' },
        'saga-card': {
          label: 'Saga de Liquidação Zeebe',
          cardLines: [
            '1. Grava Reserva Pendente (Ledger Postgres)',
            '2. Envia pacs.008 → Aguarda ACK pacs.002',
            '3. Efetiva Débito (ou Compensa se RJCT)'
          ]
        }
      },
      edges: {
        'z-spi': 'pacs.008 / 002',
        'z-led': 'efetiva'
      }
    },
    9: {
      shortLabel: 'Timeout no SPI',
      title: 'SPI deu timeout após pacs.008 — NUNCA estorne no escuro em timeout!',
      summary: [
        'Após enviar pacs.008, a rede cai antes do retorno do pacs.002. Você NÃO sabe se o Banco Central rejeitou o Pix ou o liquidou 100 ms depois!',
        'Se a saga estornar cegamente e liberar os R$ 120 da Alice enquanto o SPI creditou Bob, seu banco perde R$ 120 de graça em um prejuízo irrecuperável.'
      ],
      callout: {
        label: 'Regra de ouro de pagamentos',
        text: 'Timeout NÃO é rejeição. Nunca libere ou estorne uma reserva pendente até a câmara de liquidação confirmar um veredito REJECTED definitivo.'
      },
      changes: [
        'ACK de liquidação pacs.002 perdido / expirou',
        'Estorno cego criaria prejuízo irrecuperável de R$ 120'
      ],
      metrics: {
        invariant: { label: 'ESTADO FINAL', value: 'Desconhecido!' },
        settlement: { label: 'ESTORNO CEGO', value: 'Perda Dupla!' },
        latency: { label: 'RESPOSTA SPI', value: 'Deu timeout!' },
        audit: { label: 'AÇÃO NA RESERVA', value: 'Manter Presa!' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'processando...', bottomPill: 'aguarda final' },
        api: { label: 'API\nPix', badge: 'em trânsito', bottomPill: 'E2EID ativo' },
        zeebe: { label: 'Saga\nZeebe', badge: 'timeout ACK!', bottomPill: 'NÃO ESTORNAR' },
        spi: { label: 'SPI\nBacen', badge: 'talvez liquidou?', bottomPill: 'ACK caiu na rede' },
        ledger: { label: 'Ledger\nPostgres', badge: 'hold mantido!', bottomPill: 'não liberado' },
        'timeout-card': {
          label: 'Por Que Estorno Cego É Fatal',
          cardLines: [
            'SPI pode ter creditado Bob 100 ms depois',
            'Auto-estorno devolve R$ 120 à Alice também',
            'Timeout = DESCONHECIDO, nunca REJEITADO!'
          ]
        }
      },
      edges: {
        'z-spi': 'timeout pacs.002!',
        'z-led': 'hold mantido'
      }
    },
    10: {
      shortLabel: 'Consulta E2EID',
      title: 'Timer de borda do Zeebe consulta GetTransactionStatus(e2eId) até definir',
      summary: [
        'Um boundary timer no Zeebe captura a ausência do pacs.002 e coloca o fluxo em um loop durável de Timeout Incerto.',
        'Os workers consultam GetTransactionStatus(e2eId) no SPI com backoff exponencial + jitter até receber SETTLED definitivo (efetiva débito) ou REJECTED (libera reserva).'
      ],
      callout: {
        label: 'Zero dinheiro ambíguo',
        text: 'Como o E2EID é imutável ponta a ponta, consultar o SPI é 100% idempotente — o Zeebe só efetiva ou compensa com um veredito criptográfico oficial.'
      },
      changes: [
        'Boundary timer de Timeout Incerto no Zeebe + backoff + jitter',
        'Consulta idempotente GetTransactionStatus(e2eId) no SPI',
        'Desfecho de timeout: Prejuízo ambíguo → Conciliação definitiva'
      ],
      metrics: {
        invariant: { label: 'INVARIANTE LEDGER', value: 'Fechado (Σ=0) ✓' },
        settlement: { label: 'RECUPERAÇÃO', value: 'Consulta → OK' },
        latency: { label: 'BACKOFF POLL', value: 'Exp + Jitter' },
        audit: { label: 'DEFINITIVIDADE', value: 'Veredito SPI ✓' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'liquidado ✓', bottomPill: 'recibo push' },
        api: { label: 'API\nPix', badge: 'status sincron.', bottomPill: 'estado exato' },
        zeebe: { label: 'Saga\nZeebe', badge: 'timer → poll ✓', bottomPill: 'backoff + jitter' },
        spi: { label: 'SPI\nBacen', badge: 'veredito: SETTLED', bottomPill: 'GetTxStatus' },
        ledger: { label: 'Ledger\nPostgres', badge: 'débito final ✓', bottomPill: 'hold encerrado' },
        'poll-card': {
          label: 'Loop de Resolução Definitiva',
          cardLines: [
            'Consulta GetTransactionStatus(e2eId)',
            'SETTLED  → Efetiva lançamento de débito',
            'REJECTED → Compensa reserva com segurança ✓'
          ]
        }
      },
      edges: {
        'z-spi': 'GetTxStatus(e2eId)',
        'z-led': 'efetiva débito'
      }
    },
    11: {
      shortLabel: 'Outbox + Conc.',
      title: 'Publique via Outbox Transacional e confira cada centavo com Conciliação',
      summary: [
        'Grave PaymentSettled na tabela de outbox dentro da mesma transação Postgres do débito final, encaminhando ao Kafka para notificações push, recibos e extratos.',
        'Em paralelo, um Motor de Conciliação contínuo T+0 / T+1 compara os totais do Ledger interno contra os extratos do SPI para detectar qualquer diferença de 1 centavo.'
      ],
      callout: {
        label: 'Defesa em profundidade',
        text: 'Mesmo com ledger ACID e sagas no Zeebe, a conciliação automatizada é a rede de segurança inegociável — ela prova que seus livros batem com o Banco Central.'
      },
      changes: [
        'Outbox Transacional → Kafka para recibos e alertas push',
        'Conciliação automatizada contínua T+0 / T+1 contra o SPI'
      ],
      metrics: {
        invariant: { label: 'LEDGER vs SPI', value: '0 ¢ dif. ✓' },
        settlement: { label: 'ENVIO EVENTOS', value: 'Outbox → Kafka' },
        latency: { label: 'CONCILIAÇÃO', value: 'T+0 e T+1' },
        audit: { label: 'BUG DUAL-WRITE', value: 'Eliminado ✓' }
      },
      nodes: {
        api: { label: 'API\nPix', badge: 'commita final', bottomPill: '1 tx ACID' },
        ledger: { label: 'Ledger\nPostgres', badge: 'ledger + outbox', bottomPill: 'SUM = 0 ✓' },
        kafka: { label: 'Outbox\nKafka', badge: 'PaymentSettled', bottomPill: 'CDC relay' },
        notify: { label: 'Push e\nRecibos', badge: 'recibo na hora', bottomPill: 'extratos' },
        recon: { label: 'Motor\nConcil.', badge: '0 ¢ desvio ✓', bottomPill: 'T+0 / T+1' },
        spi: { label: 'SPI\nBacen', badge: 'extrato SPI', bottomPill: 'totais clearing' }
      },
      edges: {
        'led-kafka': 'CDC outbox',
        'kafka-notify': 'eventos',
        'led-recon': 'soma interna',
        'spi-recon': 'totais SPI'
      }
    },
    12: {
      shortLabel: 'Sandbox',
      title: 'Pratique: quebre e blinde um fluxo de pagamentos instantâneos ao vivo',
      summary: [
        'Injete um retry 4G com Guarda E2EID Atômica desligada para ver débitos duplicados ocorrerem, e depois teste Timeout no SPI comparando Estorno Cego contra Consulta no Zeebe.',
        'Alterne entre Linha Float Mutável e Partida Dobrada (Centavos) para observar invariante do ledger, liquidação e conciliação reagindo ao vivo.'
      ],
      callout: {
        label: 'Checklist de entrevista',
        text: 'Partida dobrada append-only em centavos (Σ=0) · UNIQUE E2EID na mesma tx ACID · fraude/limites < 40 ms no Redis · Saga Zeebe + consulta em timeout · Outbox + conciliação T+0/T+1.'
      },
      metrics: {
        invariant: { label: 'INVARIANTE LEDGER', value: 'Fechado (Σ=0) ✓' },
        settlement: { label: 'ESTADO LIQUID.', value: 'Liquidado (pacs.002)' },
        latency: { label: 'E2E P95', value: '0,85 s' },
        audit: { label: 'AUDITORIA', value: 'Imutável ✓' }
      },
      nodes: {
        payer: { label: 'Alice\nApp Pix', badge: 'pagou R$120 ✓', bottomPill: '1× POST /pix' },
        api: { label: 'API\nPix', badge: 'E2EID travado ✓', bottomPill: 'UNIQUE E2EID' },
        zeebe: { label: 'Saga\nZeebe', badge: '4/4 passos ok', bottomPill: 'pacs.008 → 002' },
        spi: { label: 'SPI\nBacen', badge: 'pacs.002 OK', bottomPill: 'clearing na hora' },
        ledger: { label: 'Ledger\nPostgres', badge: 'SUM = 0 ✓', bottomPill: 'append-only ¢' },
        kafka: { label: 'Outbox &\nConcil.', badge: 'T+0 batido ✓', bottomPill: 'outbox + concil.' }
      },
      edges: {
        'zeebe-spi': 'pacs.008/002'
      }
    }
  },
  sandbox: {
    hint: 'Alterne o modelo de ledger, injete um retry 4G com ou sem E2EID atômico e teste timeouts no SPI comparando estorno cego versus consulta no Zeebe.',
    controls: {
      ledgerMode: {
        label: 'Modelo de Ledger',
        options: {
          'double-entry': 'Partida Dobrada (Centavos)',
          'mutable-row': 'Linha Float Mutável'
        }
      },
      idempotency: {
        label: 'Guarda E2EID Atômica'
      },
      clearingOutcome: {
        label: 'Desfecho no SPI',
        options: {
          'settled-ok': 'SPI Liquidado (pacs.002)',
          'rejected-insuff': 'SPI Rejeitado',
          'spi-timeout': 'Timeout SPI (Incerto)'
        }
      },
      timeoutPolicy: {
        label: 'Política de Timeout',
        options: {
          'zeebe-reconcile': 'Consulta Status Zeebe',
          'blind-refund': 'Auto-Estorno Cego'
        }
      },
      clientRetry: {
        label: 'Injetar Retry 4G (×2)'
      }
    },
    metricLabels: {
      invariant: 'INVARIANTE LEDGER',
      settlement: 'ESTADO LIQUID.',
      latency: 'E2E P95',
      audit: 'AUDITORIA'
    },
    textMap: {
      // Metrics
      'Dup Debit ($240)!': 'Débito Duplo (R$240)!',
      'Free-Money Loss!': 'Perda Dupla (R$120)!',
      'Float Drift (No Σ=0)': 'Erro Float (Sem Σ=0)',
      'Balanced (Σ=0) ✓': 'Fechado (Σ=0) ✓',
      'Settled ×2!': 'Liquidado ×2!',
      'Settled (pacs.002)': 'Liquidado (pacs.002)',
      'Retry Race!': 'Corrida de Retry!',
      'Hold Released ✓': 'Reserva Liberada ✓',
      'Double Loss!': 'Prejuízo Duplo!',
      'Reconciled ✓': 'Conciliado ✓',
      '1.35 s': '1,35 s',
      '0.85 s': '0,85 s',
      '0.92 s': '0,92 s',
      '0.58 s': '0,58 s',
      '3.10 s (timeout)': '3,10 s (timeout)',
      '2.20 s (polled)': '2,20 s (consulta)',
      'Recon Alert!': 'Alerta Concil.!',
      'History Lost!': 'Histórico Perdido!',
      'Immutable ✓': 'Imutável ✓',
      // Node labels
      'Alice\nPix App': 'Alice\nApp Pix',
      'Pix\nAPI': 'API\nPix',
      'Zeebe\nSaga': 'Saga\nZeebe',
      'Central\nSPI': 'SPI\nBacen',
      'Ledger\nPostgres': 'Ledger\nPostgres',
      'Outbox &\nRecon': 'Outbox &\nConcil.',
      // Node badges
      'charged $240!': 'cobrou R$240!',
      'refunded + paid!': 'estornou + pagou!',
      'retry deduped ✓': 'retry dedupado ✓',
      'rejected ($0)': 'rejeitado (R$0)',
      'settled after poll': 'liquidou pós-poll',
      'paid $120 ✓': 'pagou R$120 ✓',
      'no E2EID check!': 'sem checar E2EID!',
      'E2EID replayed ✓': 'E2EID devolvido ✓',
      'E2EID locked ✓': 'E2EID travado ✓',
      'no E2EID guard': 'sem guarda E2EID',
      '2 sagas ran!': '2 sagas rodaram!',
      '4/4 steps ok': '4/4 passos ok',
      'hold compensated': 'hold compensado',
      'blind refund!': 'estorno cego!',
      'polled status ✓': 'status consultado ✓',
      'settled ×2!': 'liquidou ×2!',
      'pacs.002 OK': 'pacs.002 OK',
      'pacs.002 RJCT': 'pacs.002 RJCT',
      'timeout (settled!)': 'timeout (liquidou!)',
      '-$240 debited!': '-R$240 debitado!',
      '-$120 leaked!': '-R$120 vazou!',
      'UPDATE float!': 'UPDATE float!',
      'hold released ✓': 'hold liberado ✓',
      'SUM = 0 ✓': 'SUM = 0 ✓',
      'drift alert!': 'alerta desvio!',
      'audit gap!': 'falha auditoria!',
      'T+0 matched ✓': 'T+0 batido ✓',
      // Node bottomPills
      '4G retry ×2': 'retry 4G ×2',
      '1× POST /pix': '1× POST /pix',
      'UNIQUE E2EID': 'UNIQUE E2EID',
      unprotected: 'desprotegido',
      'auto-undo bug': 'bug auto-estorno',
      'GetTxStatus()': 'GetTxStatus()',
      'safe rollback': 'estorno seguro',
      'pacs.008 → 002': 'pacs.008 → 002',
      'instant clear': 'clearing na hora',
      'rejected at SPI': 'rejeitado no SPI',
      'ACK lost on wire': 'ACK caiu na rede',
      'append-only ¢': 'append-only ¢',
      'mutable row': 'linha mutável',
      'SPI mismatch!': 'desvio no SPI!',
      'outbox + recon': 'outbox + concil.',
      // Edge labels
      'timeout!': 'timeout!',
      'poll E2EID': 'consulta E2EID',
      'pacs.008/002': 'pacs.008/002'
    }
  }
};
