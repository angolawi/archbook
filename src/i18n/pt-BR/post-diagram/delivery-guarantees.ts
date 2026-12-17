import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'At-Most-Once (Auto-Commit no Poll)',
      strengths:
        'Menor latência e código de consumidor mais simples — offsets avançam imediatamente ao buscar o lote, sem tabelas de deduplicação nem coordenação de retries.',
      weaknesses:
        'Qualquer queda de pod, OOM kill ou exceção não tratada após o poll() descarta permanentemente mensagens em voo sem emitir alerta.',
      bestFor:
        'Telemetria de alto volume tolerante a perdas como clickstreams, impressões de interface ou métricas operacionais em tempo real onde perder 0,01% é inofensivo.'
    },
    {
      approach: 'At-Least-Once + Consumidor Idempotente',
      strengths:
        'Zero perda de mensagens e efeitos de negócio efetivamente-once em qualquer banco externo (Postgres, MySQL, DynamoDB) ou API HTTP ao combinar ACKs manuais pós-commit com uma chave primária atômica em processed_events.',
      weaknesses:
        'Exige manter uma tabela de deduplicação (com poda por TTL/partições) e projetar todo handler de consumidor para tolerar entregas duplicadas.',
      bestFor:
        'Microsserviços em produção lidando com pagamentos, pedidos, estoque e lançamentos contábeis — o padrão-ouro da indústria para confiabilidade ponta a ponta.'
    },
    {
      approach: 'Transações Kafka EOS (Kafka → Kafka)',
      strengths:
        'Semântica exactly-once real imposta pelo broker em pipelines ler-processar-escrever: offsets de entrada e registros no tópico de saída commitam atomicamente sob isolamento read_committed.',
      weaknesses:
        'Adiciona ~15–25% de overhead de latência e vazão pelos marcadores de transação em duas fases, e para estritamente na fronteira do Kafka — bancos externos e APIs HTTP ainda precisam de idempotência.',
      bestFor:
        'Topologias puras de Kafka Streams ou Flink transformando, enriquecendo ou agregando dados exclusivamente entre tópicos Kafka.'
    },
    {
      approach: '@RetryableTopic Não Bloqueante + DLT vs Seek-Retry Bloqueante',
      strengths:
        'Tópicos de retry não bloqueantes commitam o offset falho e deslocam retries (5s → 30s → 5m) mais uma Dead Letter Topic, eliminando head-of-line blocking para tráfego saudável. Seek-retry bloqueante preserva a ordem estrita por chave na partição.',
      weaknesses:
        'Retries não bloqueantes quebram a ordenação estrita da chave afetada enquanto ela aguarda de lado e criam tópicos extras para monitorar. Retries bloqueantes travam a partição inteira e arriscam loops de rebalanceamento em poison pills.',
      bestFor:
        'Use @RetryableTopic não bloqueante + DLT em fluxos independentes de alta vazão; reserve retries bloqueantes curtos e limitados apenas quando sequência estrita por chave for obrigatória.'
    }
  ],
  failureModes: [
    {
      name: 'Bloqueio Head-of-Line por uma Única Poison Pill',
      symptom:
        'Um único payload malformado ou erro de desserialização falha deterministicamente em toda tentativa; um loop bloqueante de seek-e-retry recusa-se a avançar o offset, paralisando milhares de registros saudáveis atrás dele e disparando tempestades de rebalanceamento via max.poll.interval.ms.',
      mitigation:
        'Roteie exceções não retentáveis (DeserializationException, falhas de validação) direto para um Dead Letter Topic (DLT) via ErrorHandlingDeserializer e @RetryableTopic não bloqueante com backoff exponencial limitado.'
    },
    {
      name: 'Violação de Ordem sob Tópicos de Retry Não Bloqueantes',
      symptom:
        'OrderCreated (#51) falha transitoriamente e vai para orders-retry-5s enquanto OrderCancelled (#52) do mesmo orderId processa na hora no tópico principal — 5 segundos depois #51 passa e ressuscita um pedido cancelado.',
      mitigation:
        'Inclua uma versão monotônica de entidade ou guarda de máquina de estados no Postgres (ex.: rejeitar transições saindo de CANCELLED ou exigir event_version > current_version), ou use retries bloqueantes limitados quando ordem estrita por chave for inegociável.'
    },
    {
      name: 'DLT Não Monitorada Acumulando Pagamentos Falhos em Silêncio',
      symptom:
        'Um deploy com bug envia 4.000 eventos de pagamento válidos para orders-dlt durante o fim de semana, mas como ninguém monitora a profundidade da DLT, os clientes não recebem os pedidos e os eventos expiram após a retenção da DLT.',
      mitigation:
        'Trate profundidade DLT > 0 como alerta de plantão, configure retenção estendida (30+ dias) nos tópicos DLT, inspecione headers de stack trace, suba a correção e rode um job de replay com limite de taxa em consumidores idempotentes.'
    },
    {
      name: 'Expiração de Retenção Descartando Registros Atrasados Não Consumidos',
      symptom:
        'Uma promoção relâmpago envia 8.000 msg/s enquanto consumidores limitam-se a 3.000 msg/s; o lag cresce sem controle até que os segmentos mais antigos ultrapassem retention.ms ou retention.bytes, levando os brokers Kafka a remover mensagens permanentemente.',
      mitigation:
        'Alerte sobre taxa de crescimento do lag e tempo até expiração (lag / taxa de consumo vs retenção), use batching JDBC e backpressure pull via pause()/resume(), e escale workers automaticamente com KEDA até o número pré-dimensionado de partições.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Spring Kafka — @RetryableTopic Não Bloqueante, @DltHandler e Idempotência no Postgres',
    summary:
      'Combina semântica de commit manual pós-DB, tópicos exponenciais de retry não bloqueante (5s → 30s → 5m), handler DLT com headers de exceção e guarda atômica processed_events no Postgres para processar pagamentos efetivamente-once.'
  },
  quiz: {
    'del-q1': {
      question:
        'Um consumidor Kafka de pagamentos deixa enable.auto.commit=true e cai com erro OOM logo após poll() retornar o Pagamento #50, antes de gravar no Postgres. O que acontece quando o pod reinicia?',
      options: [
        'O Kafka detecta a queda da JVM e faz rollback automático do offset 50 para o pod reler o Pagamento #50.',
        'O Postgres reconstrói o Pagamento #50 a partir do log __consumer_offsets do consumer group.',
        'O Spring Kafka move automaticamente o Pagamento #50 para o Dead Letter Topic antes de desligar.',
        'Como o offset já foi auto-commitado, o pod reiniciado retoma no offset 51 e o Pagamento #50 é perdido silenciosamente para sempre.'
      ],
      explanation:
        'Auto-commitar antes de concluir o processamento produz entrega at-most-once. Se o worker morre após o commit do offset e antes do commit no banco, o broker considera o registro concluído e nunca o reentrega.'
    },
    'del-q2': {
      question:
        'Você muda para commits manuais de offset após o Postgres commitar, e um pod cai após o COMMIT no Postgres, mas antes de commitSync() no Kafka concluir. Como evitar cobrar o cliente duas vezes?',
      options: [
        'Habilitar Transações Kafka (isolation.level=read_committed) no consumidor para o Kafka desfazer a transação do Postgres.',
        'Inserir event_id em uma tabela processed_events (PRIMARY KEY) com ON CONFLICT DO NOTHING dentro da mesma transação do Postgres que aplica o débito no ledger.',
        'Reduzir max.poll.records para 1 para que quedas não ocorram entre Postgres e Kafka.',
        'Voltar para enable.auto.commit=true com um auto.commit.interval.ms menor.'
      ],
      explanation:
        'O EOS do Kafka não engloba bancos externos como o Postgres. Combinar entrega at-least-once com checagem atômica de deduplicação (PK em processed_events na mesma transação do DB) garante que reentregas façam no-op seguro, alcançando semântica efetivamente-once.'
    },
    'del-q3': {
      question:
        'Uma única mensagem JSON corrompida (#51) entra na partição 0 de orders, e seu consumidor usa um loop bloqueante e ilimitado de seek-e-retry. Qual é o impacto operacional?',
      options: [
        'Bloqueio head-of-line paralisa todas as mensagens válidas atrás de #51 na partição 0 (#52..#9000), elevando o lag e arriscando loops de rebalanceamento se max.poll.interval.ms expirar.',
        'O Kafka pula #51 automaticamente após 3 segundos e entrega #52 a outro consumidor do grupo.',
        'Apenas mensagens com o mesmo orderId de #51 pausam; pedidos não relacionados na partição 0 seguem normalmente.',
        'O produtor recebe um erro HTTP 400 síncrono e remove #51 da partição.'
      ],
      explanation:
        'Partições Kafka avançam um único offset sequencial por consumer group. Bloquear indefinidamente em uma poison pill trava todo registro seguinte da partição até a mensagem ser isolada em um tópico de retry ou DLT.'
    },
    'del-q4': {
      question:
        'Durante uma promoção relâmpago, produtores escrevem 8.000 msg/s em um tópico Kafka de 6 partições enquanto cada pod consumidor aguenta no máximo 3.000 msg/s. Você ativa autoscaling KEDA por lag e escala para 12 pods. O que acontece de fato?',
      options: [
        'Todos os 12 pods dividem as 6 partições igualmente, atingindo 36.000 msg/s de imediato.',
        'O Kafka divide automaticamente as 6 partições em 12 partições para acompanhar as réplicas do KEDA.',
        'Apenas 6 pods consomem ativamente (1 por partição) enquanto 6 pods ficam ociosos — para superar a vazão de 6 pods você também precisa otimizar a vazão por pod (ex.: batching JDBC) ou pré-dimensionar mais partições.',
        'O KEDA rejeita a escala e pausa os produtores via backpressure TCP.'
      ],
      explanation:
        'Em um consumer group Kafka, no máximo uma instância de consumidor recebe cada partição. Escalar pods além do número de partições deixa pods extras ociosos; combine número adequado de partições com gravações em lote e backpressure pull.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Você consegue alcançar processamento de pagamentos "exactly-once" real entre Kafka e Postgres apenas ligando Transações Kafka (EOS)? Explique por que sim ou não.',
      strongAnswerHint:
        'Não. O EOS nativo do Kafka (produtores idempotentes + transactional.id + read_committed) é atômico estritamente entre tópicos Kafka (Kafka-para-Kafka). Ele não consegue incluir Postgres ou Stripe na mesma transação 2PC. Para estado externo, use entrega At-Least-Once (commit manual pós-DB) somada a um consumidor idempotente gravando event_id em processed_events (PK) na mesma transação Postgres.'
    },
    {
      prompt:
        'Compare retries bloqueantes no lugar com @RetryableTopic não bloqueante + DLT no Kafka. Quando o retry não bloqueante introduz um bug sutil?',
      strongAnswerHint:
        'Retries bloqueantes preservam ordem estrita por chave na partição, mas arriscam head-of-line blocking e tempestades de rebalanceamento em poison pills. Tópicos de retry não bloqueantes mantêm a partição principal fluindo, mas quebram a ordem estrita da chave enquanto o evento falho espera no retry — ex.: OrderCreated atrasado 30s pode rodar após OrderCancelled. Mitigue com número de versão da entidade ou guardas de máquina de estados no banco.'
    },
    {
      prompt:
        'Seu alerta de lag de consumidor Kafka dispara em 2 milhões de mensagens no horário de pico. Como você diagnostica se é poison pill, gargalo no banco ou sub-particionamento — e como se recupera com segurança?',
      strongAnswerHint:
        'Verifique a distribuição de lag por partição: lag travado em 1 partição com taxa de commit zerada aponta poison pill/head-of-line; lag subindo em todas as partições com HikariCP/CPU do banco saturados aponta gargalo downstream. Mitigue conferindo pods <= partições, ativando inserts em lote JDBC, pausando partições ou baixando max.poll.records para proteger o pool do DB, checando se retention.ms não vai apagar dados atrasados e isolando poison pills na DLT para replay idempotente pós-correção.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do Kafka explicando at-most-once, at-least-once, produtores idempotentes e semântica transacional exactly-once Kafka-para-Kafka.',
    'Referência completa para configurar cadeias exponenciais de @RetryableTopic, estratégias de nomes de tópicos, listas de exclusão e recuperação via @DltHandler.',
    'Cobre DefaultErrorHandler, ErrorHandlingDeserializer para poison pills de desserialização, DeadLetterPublishingRecoverer e comportamento bloqueante vs não bloqueante.',
    'Guia prático de limites maxReceiveCount, fluxos de redrive/replay de DLQ e boas práticas de alerta aplicáveis a qualquer broker.'
  ]
};
