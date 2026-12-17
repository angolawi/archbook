import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Fila de Trabalho Ponto a Ponto (RabbitMQ / Amazon SQS)',
      strengths:
        'ACK/NACK por mensagem, visibility timeouts, dead-letter queues, jobs com atraso/prioridade e escala horizontal simples com centenas ou milhares de workers competidores.',
      weaknesses:
        'Leituras destrutivas apagam cada mensagem no ACK — sem fan-out nativo para múltiplos consumidores na mesma fila e zero replay histórico após o consumo.',
      bestFor:
        'Execução de comandos em segundo plano (geração de PDF, e-mails, redimensionamento de imagens, retentativas de webhook) onde cada tarefa roda uma vez e o tempo de processamento varia bastante.'
    },
    {
      approach: 'Pub/Sub Fanout (SNS → SQS / RabbitMQ Fanout Exchange)',
      strengths:
        'Desacopla um produtor de N filas downstream ao vivo com contrapressão por assinante, DLQs independentes e regras flexíveis de roteamento/filtragem.',
      weaknesses:
        'Duplica payloads N vezes entre as filas e ainda apaga mensagens no ACK — serviços recém-lançados ou backfills pós-bugfix não conseguem reprocessar eventos passados.',
      bestFor:
        'Fan-out moderado (2–15 serviços) quando o time já opera SQS/RabbitMQ e precisa apenas de entrega ao vivo com semântica de retry por mensagem.'
    },
    {
      approach: 'Log Append-Only Particionado (Apache Kafka / RabbitMQ Streams)',
      strengths:
        'Leituras não destrutivas com retenção configurável, offsets independentes por consumer group, replay completo no tempo, ordenação estrita por chave de partição e altíssima vazão sequencial.',
      weaknesses:
        'Concorrência por consumer group é limitada pelo número de partições; sem NACK nativo por mensagem, atraso arbitrário ou ACK seletivo fora de ordem sem tópicos extras de retry.',
      bestFor:
        'Arquiteturas orientadas a eventos, trilhas de auditoria, streams de CDC, pipelines de analytics, projeções CQRS e qualquer fato de domínio lido por múltiplos serviços independentes.'
    },
    {
      approach: 'HTTP / gRPC Síncrono Direto',
      strengths:
        'Modelo mental mais simples com confirmação ponta a ponta imediata, correlação trivial de requisição/resposta e zero infraestrutura de broker para operar.',
      weaknesses:
        'Acoplamento temporal forte: lentidão ou indisponibilidade downstream infla diretamente o p95 do chamador e dispara 504 timeouts em cascata durante picos de tráfego.',
      bestFor:
        'Leituras interativas de baixa latência e mutações em que o chamador realmente precisa do resultado downstream agora para continuar a requisição do usuário.'
    }
  ],
  failureModes: [
    {
      name: 'Profundidade de Fila Sem Limite Causando OOM / Disco Cheio',
      symptom:
        'Uma queda downstream ou deploy ruim trava consumidores enquanto produtores continuam enviando no pico — o backlog cresce para milhões de mensagens, esgotando alarmes de RAM/disco no RabbitMQ e bloqueando todos os publicadores no broker.',
      mitigation:
        'Defina limites explícitos de max-length / TTL e políticas de overflow, habilite lazy/quorum queues no RabbitMQ, alerte cedo sobre idade da fila e crescimento de consumer lag, e aplique rate-limit ou descarte controlado em produtores não críticos antes de atingir o limite do broker.'
    },
    {
      name: 'Falta de Ajuste no Visibility Timeout Causando Processamento Duplicado',
      symptom:
        'Um job pesado de nota fiscal PDF leva 45 segundos enquanto o visibility timeout do SQS ficou no padrão de 30 segundos — o SQS assume que o worker morreu e entrega o mesmo job a um segundo worker, causando cobranças duplicadas ou e-mails em dobro.',
      mitigation:
        'Configure o visibility timeout para pelo menos 6× a duração p99 do job (ou estenda dinamicamente com chamadas heartbeat ChangeMessageVisibility), mantenha handlers idempotentes por ID único do job e limite maxReceiveCount com envio para DLQ.'
    },
    {
      name: 'Escolher Kafka para Filas de Tarefas com Atraso Arbitrário ou Prioridade por Mensagem',
      symptom:
        'Um time força o Kafka a rodar retries de webhook com atrasos variáveis (5 s, 2 min, 1 h) e jobs VIP prioritários — head-of-line blocking trava partições inteiras atrás de uma única tarefa lenta, e a concorrência dos workers bate no teto de partições.',
      mitigation:
        'Use uma fila de trabalho dedicada (RabbitMQ, SQS ou Temporal/Zeebe) quando precisar de ACK/NACK por mensagem, atrasos arbitrários, agendamento por prioridade ou mais workers concorrentes do que partições.'
    },
    {
      name: 'Usar Fila Quando Serviços Downstream Precisam de Replay Histórico',
      symptom:
        'Um bug no Analytics descarta silenciosamente campos de desconto por 48 horas; após corrigir o código, o time percebe que o SQS apagou cada evento OrderPlaced no ACK, forçando backfills manuais dolorosos via SQL direto no banco OLTP de produção.',
      mitigation:
        'Publique fatos centrais de domínio (OrderPlaced, PaymentSettled) em um log append-only (Kafka / RabbitMQ Streams) com retenção de vários dias ou tópicos compactados, além de arquivamento frio em S3/Iceberg para replays de longo prazo.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 (Java 21) — Fila de Trabalho RabbitMQ vs Consumer Group Replayable no Spring Kafka',
    summary:
      'Compara um listener RabbitMQ de consumidores competidores (ACK manual + prefetch limitado para nivelamento de carga) com um consumer group Spring Kafka rastreando seus próprios offsets de forma independente para que Analytics possa reprocessar desde o offset 0.'
  },
  quiz: {
    'ql-q1': {
      question:
        'Durante um pico de Black Friday, o Checkout chama o serviço de Nota Fiscal PDF sincronamente via HTTP e o p95 do checkout dispara para 4,8 segundos com timeouts 504. Como introduzir uma Fila de Trabalho (SQS / RabbitMQ) resolve isso?',
      options: [
        'Ela torna a geração de PDF 100× mais rápida compilando as notas dentro do broker.',
        'Ela desacopla o ingresso do Checkout da vazão dos workers: o Checkout enfileira o job em ~12 ms (202 Accepted) enquanto workers competidores consomem a fila no próprio ritmo sustentável.',
        'Ela troca HTTP por UDP automaticamente para o Checkout nunca esperar handshakes TCP.',
        'Ela apaga pedidos excedentes sempre que a CPU dos workers ultrapassa 80%.'
      ],
      explanation:
        'Uma fila de trabalho absorve picos de tráfego (load leveling). O Checkout deixa de bloquear na geração lenta de PDF, retornando 202 Accepted em milissegundos enquanto os workers drenam o backlog de forma estável sem saturar.'
    },
    'ql-q2': {
      question:
        'O Worker 2 puxa o job #42 de uma fila Amazon SQS e cai no meio do processamento antes de enviar um ACK. O que acontece com o job #42?',
      options: [
        'O job #42 é perdido para sempre porque o SQS apaga mensagens assim que são puxadas.',
        'O SQS paralisa toda a fila até o Worker 2 reiniciar e terminar o job #42.',
        'O Checkout recebe um callback HTTP 500 automático 30 segundos depois.',
        'O job #42 fica oculto apenas até o visibility timeout expirar, quando o SQS o torna visível novamente e o reentrega para outro worker saudável.'
      ],
      explanation:
        'Filas de trabalho com visibility timeout (ou entregas não confirmadas em canal no RabbitMQ) mantêm a mensagem em voo sem apagar até o ACK explícito. Se o worker morrer, o timeout expira e outro worker competidor assume.'
    },
    'ql-q3': {
      question:
        'Faturamento, Fraude e um novo serviço de Analytics precisam de todos os eventos OrderPlaced — e o Analytics também precisa reprocessar os últimos 7 dias de pedidos após um bugfix. Qual modelo de broker se encaixa melhor?',
      options: [
        'Um Log Append-Only (Apache Kafka ou RabbitMQ Streams) com 7+ dias de retenção, onde Faturamento, Fraude e Analytics mantêm offsets independentes por consumer group e o Analytics começa do offset 0.',
        'Uma única fila de trabalho SQS ponto a ponto compartilhada por Faturamento, Fraude e Analytics.',
        'Uma topologia fan-out SNS → SQS configurada com 0 segundos de retenção após o ACK.',
        'Fan-out HTTP síncrono direto do Checkout para os três serviços dentro da transação de pagamento.'
      ],
      explanation:
        'Filas ponto a ponto destroem mensagens no ACK e mesmo o fan-out SNS → SQS não consegue entregar mensagens históricas já confirmadas antes de um bugfix ou antes de um novo serviço existir. Um log append-only retém registros imutáveis para cada consumer group ler no próprio offset e reprocessar a partir do offset 0.'
    },
    'ql-q4': {
      question:
        'Você precisa processar 50.000 tarefas heterogêneas em segundo plano (algumas levam 100 ms, outras 20 s) com prioridade por mensagem, atrasos arbitrários de retry e auto-scaling de 10 para 500 workers. Por que uma Fila de Trabalho costuma ser melhor que Apache Kafka?',
      options: [
        'Porque o Kafka não consegue persistir mensagens em disco.',
        'Porque o Kafka não suporta clientes Java ou Spring Boot.',
        'Porque uma Fila de Trabalho oferece ACK/NACK por mensagem, agendamento por prioridade/atraso e escala além de um número fixo de partições sem head-of-line blocking atrás de um único job de 20 segundos.',
        'Porque Filas de Trabalho garantem ordenação FIFO global estrita entre 500 workers concorrentes.'
      ],
      explanation:
        'No Kafka, o paralelismo dentro de um consumer group é limitado pelo número de partições e os offsets avançam sequencialmente por partição, fazendo uma tarefa de 20 s travar as seguintes naquela partição. Filas de trabalho lidam nativamente com ACK/NACK por mensagem, atrasos, prioridades e centenas de workers competidores.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Quando você escolheria RabbitMQ ou Amazon SQS em vez de Apache Kafka em uma entrevista de system design — e vice-versa?',
      strongAnswerHint:
        'Enquadre em Comandos vs Fatos de Domínio. Escolha Filas de Trabalho (SQS/RabbitMQ) para tarefas transitórias que precisam de ACK/NACK por mensagem, tempos de processamento variáveis, prioridade ou execução atrasada, roteamento complexo e escala de workers além de partições fixas. Escolha Logs Append-Only (Kafka/RabbitMQ Streams) para streams imutáveis de eventos que exigem fan-out para múltiplos consumidores, offsets independentes, ordenação por chave e replay histórico.'
    },
    {
      prompt:
        'Seu time já usa fan-out SNS → SQS para eventos OrderPlaced. Por que ainda faria sentido migrar para Kafka (ou adicionar um arquivo de eventos) conforme a organização cresce?',
      strongAnswerHint:
        'SNS → SQS resolve fan-out ao vivo para vários consumidores, mas cada fila continua apagando mensagens no ACK. Integrar um novo serviço (ex.: índice de busca ou feature store de ML) ou corrigir um bug de projeção exige replay histórico — algo que SNS → SQS não entrega nativamente sem acoplar um pipeline de arquivamento EventBridge/S3. O Kafka entrega retenção embutida, armazenamento em cópia única e reset de offset de fábrica.'
    },
    {
      prompt:
        'Um consumidor Kafka processando eventos OrderPlaced encontra uma chamada lenta a uma API externa (15 s) em 1% das mensagens, causando picos de lag em toda a partição. Como evitar head-of-line blocking?',
      strongAnswerHint:
        'Explique que o Kafka rastreia offsets linearmente por partição, então bloquear a thread de poll trava todos os registros atrás do lento. Mitigações: desacoplar efeitos colaterais lentos para uma fila de trabalho dedicada (ou tópico de retry não bloqueante com backoff exponencial), aumentar partições se a cardinalidade da chave permitir, isolar chamadas externas lentas com timeouts estritos + circuit breakers ou rotear poison pills para uma DLQ.'
    }
  ],
  furtherReadingNotes: [
    'Guia prático oficial cobrindo distribuição round-robin, confirmações manuais de mensagem, durabilidade e distribuição justa via prefetch basicQos.',
    'Visão geral da arquitetura central do Kafka: tópicos, partições, commit logs append-only, políticas de retenção e consumer groups.',
    'Referência AWS sobre filas de trabalho gerenciadas standard e FIFO, visibility timeouts, dead-letter queues e padrões de fan-out SNS-para-SQS.',
    'Mostra como o próprio RabbitMQ adicionou Streams append-only não destrutivos com rastreamento de offset ao lado das filas clássicas — evidenciando por que ambos os paradigmas coexistem.'
  ]
};
