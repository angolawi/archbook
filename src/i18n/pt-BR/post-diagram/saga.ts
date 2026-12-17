import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Orquestração (Camunda / Zeebe, Temporal)',
      strengths:
        'Fonte única e visual da verdade para estado, retries, timers, SLAs e ordem de compensação; zero dependências cíclicas entre eventos.',
      weaknesses:
        'Adiciona um cluster de orquestração para operar; risco de concentrar lógica pesada de domínio no workflow em vez dos serviços.',
      bestFor:
        'Workflows complexos de 4+ etapas, liquidação financeira (Pix), auditoria regulada e etapas longas com humanos ou timers.'
    },
    {
      approach: 'Coreografia (Eventos Kafka / RabbitMQ)',
      strengths:
        'Sem engine central de workflow; times fazem deploy de consumidores de eventos independentes com infraestrutura compartilhada mínima.',
      weaknesses:
        'Fluxo implícito espalhado entre repositórios; difícil depurar pedidos travados, adicionar timeouts ou evitar loops cíclicos de eventos.',
      bestFor:
        'Workflows pequenos de 2–3 etapas onde Bounded Contexts reagem naturalmente a Domain Events imutáveis.'
    },
    {
      approach: 'Two-Phase Commit (2PC / XA)',
      strengths:
        'Atomicidade e isolamento ACID estritos, sem estados intermediários sujos visíveis para leitores.',
      weaknesses:
        'Coordenador bloqueante (SPOF), locks longos entre bancos de serviços, latência ruim em escala e inviável com APIs HTTP externas.',
      bestFor:
        'Engines de armazenamento internos fortemente acoplados dentro de um mesmo cluster — raramente entre microsserviços.'
    }
  ],
  failureModes: [
    {
      name: 'Compensação Fora de Ordem Antes da Ação Direta',
      symptom:
        'Uma mensagem atrasada na rede faz CancelReservation chegar ao Estoque antes de ReserveStock, deixando a reserva posterior presa permanentemente.',
      mitigation:
        'Registre linhas de máquina de estados por pedido (ex.: tombstone CANCELLED) para que um ReserveStock atrasado veja o cancelamento e faça no-op com segurança.'
    },
    {
      name: 'Bug de Dual-Write em Coreografia',
      symptom:
        'Pagamentos commita o débito no Postgres e cai antes de publicar PaymentCharged no Kafka — travando o checkout inteiro para sempre.',
      mitigation:
        'Combine sempre escritas locais no banco com o padrão Transactional Outbox + Debezium CDC (ou deixe o Zeebe acionar workers idempotentes).'
    },
    {
      name: 'Cobrança Dupla em Retry Não Idempotente',
      symptom:
        'Um job worker do Zeebe cobra na Stripe e dá timeout antes de enviar CompleteJobCommand; o Zeebe retenta e cobra o cartão duas vezes.',
      mitigation:
        'Envie uma chave de idempotência determinística (ex.: processInstanceKey + stepId) para toda API downstream e garanta constraint única localmente.'
    },
    {
      name: 'Leituras Sujas Durante Saga em Voo',
      symptom:
        'O cliente vê o saldo reduzido ou pedido marcado como pago enquanto o Estoque falha e o estorno ainda está pendente.',
      mitigation:
        'Use locks semânticos (status PENDING / COMPENSATING) e deixe etapas irreversíveis (como enviar dinheiro para fora) apenas após a etapa pivô.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Camunda Zeebe — Worker de Saga Idempotente e Handler de Compensação',
    summary:
      'Worker direto de cobrança e worker reverso de estorno usando chaves de idempotência determinísticas e propagação de erro BPMN.'
  },
  quiz: {
    'saga-q1': {
      question:
        'Por que arquiteturas de microsserviços distribuídos normalmente substituem Two-Phase Commit (2PC) pelo padrão Saga?',
      options: [
        'O 2PC segura locks de banco durante chamadas de rede e bloqueia todos os participantes se o coordenador cair, além de APIs externas não participarem de transações XA.',
        'O 2PC não consegue garantir atomicidade nem quando todos os nós estão saudáveis.',
        'Sagas oferecem isolamento Serializable estrito entre todos os bancos de microsserviços.',
        'PostgreSQL e Kafka não suportam transações ACID locais.'
      ],
      explanation:
        '2PC é um protocolo bloqueante que acopla disponibilidade e segura locks de linha entre serviços remotos. Sagas trocam isolamento estrito por alta disponibilidade e zero locks entre serviços.'
    },
    'saga-q2': {
      question:
        'Em uma saga de checkout orquestrada, a chamada a CreateShipment dá timeout após 3 segundos. O que o orquestrador deve fazer em seguida?',
      options: [
        'Tratar o resultado como Desconhecido: retentar ou consultar Envio com a mesma chave de idempotência antes de decidir se avança ou compensa.',
        'Disparar imediatamente RefundPayment e ReleaseStock porque timeout prova que Envio falhou.',
        'Marcar o pedido como Enviado sem contatar Envio novamente.',
        'Reiniciar toda a saga da Etapa 1 com um novo ID de pedido.'
      ],
      explanation:
        'Um timeout de rede não diz se o servidor remoto commitou antes de a resposta se perder. Compensar às cegas pode estornar um pedido que realmente foi enviado; sempre resolva Desconhecido via retry idempotente ou consulta de status.'
    },
    'saga-q3': {
      question:
        'O que é um “lock semântico” em uma Saga e qual problema ele mitiga?',
      options: [
        'Uma flag explícita de estado em nível de aplicação (como PENDING ou COMPENSATING) que impede edições concorrentes conflitantes enquanto a saga está em voo, compensando a falta de isolamento no banco.',
        'Um lock SELECT FOR UPDATE do Postgres mantido da Etapa 1 até a Etapa 5 concluir.',
        'Uma chave Redis SETNX que desativa o rebalanceamento de consumer groups do Kafka.',
        'Um certificado TLS fixado entre o orquestrador e os pods workers.'
      ],
      explanation:
        'Sagas oferecem ACD (sem Isolamento entre serviços). Locks semânticos sinalizam registros ainda em andamento para que operações concorrentes não os alterem nem os tratem como finalizados.'
    },
    'saga-q4': {
      question:
        'Em um @JobWorker Spring Boot do Camunda/Zeebe, quando você deve lançar ZeebeBpmnError em vez de uma runtime exception comum?',
      options: [
        'Para falhas determinísticas de negócio (como INSUFFICIENT_FUNDS ou CARD_DECLINED) que devem acionar compensação imediatamente em vez de desperdiçar retries.',
        'Para timeouts transitórios de rede, para que o Zeebe retente com backoff exponencial.',
        'Sempre que a CPU do Postgres passar de 70%.',
        'Apenas dentro de handlers de compensação para o Zeebe cancelar o estorno.'
      ],
      explanation:
        'Exceções técnicas comuns disparam retries de job no Zeebe (ideal para 503s/timeouts transitórios). Lançar ZeebeBpmnError sinaliza uma falha de negócio conhecida que roteia imediatamente para o fluxo BPMN de erro/compensação.'
    },
    'saga-q5': {
      question:
        'Por que toda ação compensatória em uma Saga precisa ser idempotente e retentada até ter sucesso?',
      options: [
        'Porque commits diretos parciais já ocorreram; abandonar uma compensação com falha deixa os dados permanentemente inconsistentes, e os retries exigem idempotência para evitar estornos duplos.',
        'Porque o Kafka apaga tópicos de compensação após 100 milissegundos.',
        'Porque o Zeebe executa compensações apenas em memória sem registro em log.',
        'Porque constraints de banco proíbem rodar estornos mais de uma vez por dia.'
      ],
      explanation:
        'Quando uma saga entra em modo de compensação, não existe “rollback do rollback”. Retentar compensações idempotentes (escalando para DLQ/alerta em falhas persistentes) garante consistência eventual.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Quando você escolheria orquestração com Camunda/Zeebe em vez de coreografia pura de eventos no Kafka para um workflow distribuído?',
      strongAnswerHint:
        'Recomende orquestração quando o workflow passar de ~3 etapas, exigir SLAs com timers/escalonamentos, ramificações complexas ou auditoria centralizada (ex.: liquidação Pix, aprovação de crédito). Escolha coreografia Kafka para reações desacopladas simples de 2–3 etapas.'
    },
    {
      prompt:
        'Como evitar que uma mensagem direta atrasada execute DEPOIS que sua compensação já rodou?',
      strongAnswerHint:
        'Armazene um registro durável de estado por saga em cada serviço participante. Se CancelOrder chegar primeiro, grave uma linha tombstone CANCELLED; quando ReserveStock atrasado chegar depois, ele consulta a linha, vê CANCELLED e faz no-op com segurança.'
    },
    {
      prompt: 'Como combinar o padrão Transactional Outbox com uma Saga?',
      strongAnswerHint:
        'Na coreografia, cada serviço atualiza sua tabela de domínio e insere uma linha de evento na tabela outbox dentro da mesma transação local de banco, permitindo que Debezium/relay publique no Kafka atomicamente sem perda por dual-write.'
    }
  ],
  furtherReadingNotes: [
    'Análise canônica de Chris Richardson sobre coreografia, orquestração, transações pivô e locks semânticos.',
    'Comparação clara de transações compensáveis, pivô e retentáveis com trade-offs de produção.',
    'Como a engine durável do Zeebe executa instâncias distribuídas de processos, retries e compensações.',
    'Guia oficial do Kafka sobre entrega at-least-once, produtores idempotentes e semântica transacional.'
  ]
};
