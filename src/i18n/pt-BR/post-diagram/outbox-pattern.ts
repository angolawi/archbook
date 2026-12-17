import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Dual Write Ingênuo (Commit DB + Publicação Direta no Kafka)',
      strengths:
        'Zero tabelas extras, workers de relay ou conectores CDC; implementação inicial mais simples com menor latência no caminho feliz (~8 ms).',
      weaknesses:
        'Fundamentalmente não atômico: cair após o commit no banco perde eventos em silêncio, enquanto publicar antes do commit emite eventos fantasma em caso de rollback.',
      bestFor:
        'Pings de analytics não críticos ou invalidações de cache best-effort onde eventos ocasionais perdidos ou fantasma são aceitáveis.'
    },
    {
      approach: 'Outbox + Relay por Polling (SELECT ... FOR UPDATE SKIP LOCKED)',
      strengths:
        'Commit ACID local 100% atômico sem nenhuma infraestrutura extra além do Postgres e um worker agendado leve — fácil de entregar e depurar.',
      weaknesses:
        'Adiciona 200–500 ms de latência de polling, queima IOPS do banco primário em loops repetidos de SELECT/UPDATE, gera inchaço de tuplas mortas (VACUUM) e complica ordenação estrita por agregado com múltiplos pollers.',
      bestFor:
        'Serviços de vazão baixa a média (< 500–1.000 eventos/s) ou times que ainda não operam Kafka Connect / Debezium.'
    },
    {
      approach: 'Outbox + Debezium CDC Baseado em Log',
      strengths:
        'Latência sub-20 ms com carga quase zero de queries no Postgres ao ler o WAL sequencial via pgoutput; EventRouter SMT desembrulha eventos de domínio limpos e preserva a ordem exata de commit por agregado.',
      weaknesses:
        'Adiciona superfície operacional de Kafka Connect + Debezium e exige monitoramento rigoroso dos slots de replicação lógica do PostgreSQL para que conectores parados não encham o disco com WAL.',
      bestFor:
        'Microsserviços de produção com alta vazão e sensíveis a latência (pagamentos, pedidos, ledger) que precisam de atomicidade sólida e propagação sub-segundo.'
    },
    {
      approach: 'Listen-to-Yourself via Kafka Primeiro (Event Sourcing / Log como Fonte da Verdade)',
      strengths:
        'Elimina o dual write tornando o Kafka o único ponto de commit; o serviço consome o próprio tópico para projetar estado no Postgres.',
      weaknesses:
        'Impõe consistência eventual nos caminhos de escrita (sem validação síncrona imediata de constraints como e-mails únicos ou saldo antes de aceitar o comando) e adiciona complexidade de UX para read-your-own-writes.',
      bestFor:
        'Domínios nativos de streaming ou event sourcing onde velocidade de ingestão append-only importa mais do que invariantes relacionais síncronas.'
    }
  ],
  failureModes: [
    {
      name: 'Slot de Replicação Lógica Abandonado Enchendo o Disco do PostgreSQL com WAL',
      symptom:
        'Um conector Debezium é pausado, mal configurado ou removido sem dropar seu slot pgoutput; o Postgres retém todos os segmentos WAL subsequentes indefinidamente até o volume primário atingir 100% de disco e derrubar o banco.',
      mitigation:
        'Configure max_slot_wal_keep_size no PostgreSQL para limitar retenção de WAL, crie alertas urgentes para lag em bytes e slots inativos em pg_replication_slots, e configure heartbeat.interval.ms no Debezium para avançar LSNs em bancos de baixo tráfego.'
    },
    {
      name: 'Inchaço da Tabela Outbox Sem Drop de Partição / Limpeza',
      symptom:
        'Milhões de linhas publicadas se acumulam na outbox ao longo de semanas (ou são apagadas linha a linha continuamente), inflando o tamanho da tabela, degradando scans de índice e disparando picos agressivos de CPU no autovacuum.',
      mitigation:
        'Com Debezium CDC, dê DELETE na linha da outbox dentro da mesma transação logo após o INSERT (o WAL ainda captura o INSERT!) ou particione outbox_events por dia/hora e faça DROP de partições antigas instantaneamente em vez de DELETE linha a linha.'
    },
    {
      name: 'Falta de Idempotência Downstream Transformando Reinícios do Relay em Cobranças Duplas',
      symptom:
        'O Debezium ou relay por polling publica order.paid, recebe o ACK do Kafka e reinicia milissegundos antes de salvar seu offset LSN do WAL ou timestamp published_at — reenviando exatamente o mesmo event_id e cobrando clientes duas vezes.',
      mitigation:
        'Lembre que Transactional Outbox garante publicação AT-LEAST-ONCE, nunca exactly-once sozinho: combine-o com uma tabela downstream processed_events(event_id PK) atualizada dentro da transação ACID local do consumidor.'
    },
    {
      name: 'Publicação Fora de Ordem sob Polling com Múltiplos Workers',
      symptom:
        'Dois pods de relay executam FOR UPDATE SKIP LOCKED em paralelo; Worker A pega OrderCreated e pausa por GC enquanto Worker B pega e publica OrderCancelled para o mesmo orderId primeiro, invertendo a ordem dos eventos no Kafka.',
      mitigation:
        'Prefira leitura de WAL em fluxo único via Debezium CDC (que lê commits na ordem exata de LSN) ou, se fizer polling com múltiplos workers, particione faixas de polling deterministicamente por hash(aggregateid) para que um único worker cuide de cada agregado.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Postgres + Debezium EventRouter — Insert Atômico de Pedido e Outbox',
    summary:
      'Persiste a entidade Order e uma linha outbox_events compatível com Debezium EventRouter dentro de um único commit @Transactional local no Postgres, eliminando chamadas diretas ao Kafka no caminho da requisição.'
  },
  quiz: {
    'obx-q1': {
      question:
        'O Serviço de Pedidos tenta evitar perda de eventos chamando kafkaTemplate.send("order.paid") PRIMEIRO e commitando no Postgres DEPOIS. Por que isso ainda falha em produção?',
      options: [
        'O Kafka rejeita mensagens a menos que o Postgres já tenha liberado todos os locks de linha.',
        'Assim que o Kafka confirma (ACK) a mensagem, não dá para fazer rollback — se o Postgres falhar em uma constraint ou deadlock e reverter, serviços downstream processam um pedido fantasma que não existe no Postgres.',
        'O @Transactional do Spring pausa automaticamente produtores Kafka até o HTTP 200 retornar.',
        'Chamar o Kafka antes dobra a quantidade de segmentos WAL gravados pelo PostgreSQL por transação.'
      ],
      explanation:
        'Inverter a ordem do dual write apenas troca eventos perdidos (DB antes, Kafka falha) por eventos fantasma (Kafka antes, DB reverte). Só um ponto único de commit atômico — como gravar estado e outbox na mesma transação ACID local — elimina bugs de dual-write.'
    },
    'obx-q2': {
      question:
        'A 5.000 tx/s, por que times de alta vazão normalmente substituem um relay de polling SELECT ... FOR UPDATE SKIP LOCKED por Debezium CDC baseado em log?',
      options: [
        'Porque o Debezium elimina a necessidade de ter uma tabela outbox_events no Postgres.',
        'Porque o Postgres não suporta FOR UPDATE SKIP LOCKED acima de 1.000 tx/s.',
        'Porque o Debezium lê o Write-Ahead Log sequencial (pgoutput) de forma assíncrona, reduzindo a latência de publicação de 200–500 ms para < 20 ms enquanto elimina IOPS extras de polling SELECT/UPDATE e inchaço MVCC de VACUUM.',
        'Porque o Debezium garante processamento downstream exactly-once sem precisar de consumidores idempotentes.'
      ],
      explanation:
        'O Postgres já escreve todo commit sequencialmente no WAL por durabilidade. Ler esse WAL via decodificação lógica evita martelar o primário com queries de polling e atualizações gerando tuplas mortas, entregando latência abaixo de 20 ms.'
    },
    'obx-q3': {
      question:
        'O que a SMT Outbox EventRouter do Debezium faz com a coluna aggregateid de uma linha em outbox_events?',
      options: [
        'Mapeia aggregateid para a chave da mensagem no Kafka para que todos os eventos do mesmo pedido caiam na mesma partição em ordem estrita de commit, enquanto desembrulha o payload em um evento de domínio limpo.',
        'Usa aggregateid como senha do slot de replicação lógica do PostgreSQL.',
        'Descarta qualquer evento cujo aggregateid não seja um inteiro sequencial válido.',
        'Dispara um callback HTTP síncrono para o Serviço de Pedidos após o ACK do Kafka.'
      ],
      explanation:
        'A SMT EventRouter define o tópico via aggregatetype, usa aggregateid como chave da mensagem Kafka (garantindo ordem por agregado na partição), copia id para os headers Kafka para deduplicação e emite o payload limpo sem o envelope bruto de CDC.'
    },
    'obx-q4': {
      question:
        'Você adota Transactional Outbox + Debezium CDC. Durante um deploy, o Debezium publica o evento evt-991, recebe o ACK do Kafka e cai antes de gravar seu offset LSN do WAL. O que acontece em seguida?',
      options: [
        'O Debezium detecta o ACK do Kafka na heap da JVM e nunca mais publica evt-991.',
        'O Postgres reverte automaticamente o pedido #81 já commitado para manter consistência.',
        'O Kafka apaga evt-991 porque o slot de replicação do Debezium desconectou.',
        'O Debezium relê a partir do último LSN salvo e publica evt-991 uma segunda vez — logo consumidores downstream AINDA precisam deduplicar event_id atomicamente (at-least-once + consumidor idempotente = efetivamente-once).'
      ],
      explanation:
        'Transactional Outbox garante publicação at-least-once, não exactly-once sozinho. Como o relay ou conector CDC pode cair entre o ACK do Kafka e o checkpoint do offset, consumidores downstream precisam continuar idempotentes via checagem de PK em processed_events.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Explique como o padrão Transactional Outbox elimina bugs de dual-write — e por que ele sozinho NÃO entrega semântica "exactly-once" de ponta a ponta.',
      strongAnswerHint:
        'Explique as duas direções de falha do dual-write (DB primeiro → eventos perdidos em queda; Kafka primeiro → eventos fantasma em rollback). A outbox grava estado de domínio + outbox_events em 1 TX ACID local no Postgres para que o banco seja o único ponto de commit. Depois destaque a distinção sênior: o relay/Debezium pode cair após o ACK do Kafka antes de salvar o offset/published_at, então outbox garante publicação AT-LEAST-ONCE; combiná-lo com consumidor idempotente (PK em processed_events na TX local do consumidor) alcança efetivamente-once.'
    },
    {
      prompt:
        'Como você operaria Debezium Outbox CDC com segurança em produção no PostgreSQL? Cite os dois maiores riscos operacionais e como preveni-los.',
      strongAnswerHint:
        'Risco 1: Um slot de replicação lógica abandonado ou travado retém segmentos WAL em disco até derrubar o Postgres por disco cheio — mitigue com max_slot_wal_keep_size, alertas de lag de slot e heartbeat.interval.ms. Risco 2: Inchaço da tabela outbox — mitigue apagando a linha na mesma TX logo após o INSERT (o WAL ainda emite o INSERT ao Debezium!) ou usando tabelas particionadas por tempo com DROP PARTITION.'
    },
    {
      prompt:
        'Por que um time começaria com um relay de polling SKIP LOCKED em vez de Debezium CDC, e qual bug sutil de ordenação aparece ao escalar relays de polling para vários pods?',
      strongAnswerHint:
        'Polling exige zero infra extra (sem cluster Kafka Connect nem privilégios de replicação lógica), sendo ótimo abaixo de ~1k eventos/s quando latência de 250–500 ms é aceitável. Porém, rodar múltiplos workers com FOR UPDATE SKIP LOCKED permite que Worker B publique o evento #2 do Pedido X enquanto Worker A pausou com o evento #1, quebrando ordem por agregado. Resolva migrando para WAL CDC em stream único ou shardeando workers de polling por hash(aggregateid).'
    }
  ],
  furtherReadingNotes: [
    'Referência canônica de Chris Richardson cobrindo o problema do dual-write, polling publisher vs leitura do log de transações e trade-offs arquiteturais.',
    'Guia oficial das convenções de schema da outbox (id, aggregatetype, aggregateid, payload), roteamento de tópicos, mapeamento de headers e delete-after-insert sem inchaço.',
    'Explica como o PostgreSQL decodifica o Write-Ahead Log via slots de replicação e pgoutput, incluindo retenção de WAL e salvaguardas operacionais.'
  ]
};
