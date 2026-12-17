import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Wrapper Decorator Explícito vs Spring AOP (@Retryable / @Timed)',
      strengths:
        'Decorators explícitos são 100% transparentes em testes unitários de Java puro e imunes a bugs de self-invocation em proxies do Spring.',
      weaknesses:
        'Exigem um pouco mais de wiring manual de beans em @Configuration em comparação a anotações.',
      bestFor:
        'Ports centrais onde a ordem de execução (ex.: Métricas por fora de Retry por fora de CircuitBreaker) precisa ser garantida.'
    },
    {
      approach: 'Eventos Spring In-Process vs Observer com Outbox + Kafka',
      strengths:
        'ApplicationEventPublisher in-process tem latência quase zero e compartilha a mesma JVM.',
      weaknesses:
        'Eventos somem em caso de queda da JVM se não forem persistidos; não atravessam fronteiras de microsserviços.',
      bestFor:
        'Use @TransactionalEventListener para fronteiras de monólito modular; use Outbox + Kafka para durabilidade entre serviços.'
    }
  ],
  failureModes: [
    {
      name: 'Bypass de Self-Invocation no Spring AOP',
      symptom:
        'Chamar this.chargeWithRetry() a partir de outro método no mesmo @Service ignora completamente os proxies de @Retryable e @Transactional.',
      mitigation:
        'Extraia a preocupação transversal para um Decorator explícito ou para um bean colaborador separado.'
    },
    {
      name: 'Latência Oculta em Observer Síncrono',
      symptom:
        'Adicionar um listener lento de CRM de terceiros no ApplicationEventPublisher acrescenta silenciosamente 600 ms em toda resposta de checkout.',
      mitigation:
        'Mantenha listeners síncronos estritamente rápidos ou execute-os com @Async / via Outbox + Kafka.'
    }
  ],
  codeExample: {
    title: 'Java 21 — Pilha Explícita e Componível de Decorators (Métricas + Retry sobre Strategy)',
    summary:
      'Envolve qualquer strategy PaymentGateway com decorators ordenados de Métricas e Retry — zero surpresas de proxy AOP e trivial de testar.'
  },
  quiz: {
    'dp-q1': {
      question:
        'Você quer adicionar medição com Micrometer e retries com backoff exponencial aos gateways de Pix, Cartão e Boleto sem duplicar código nem criar combinações de subclasses. Qual padrão resolve isso?',
      options: [
        'Decorator — envolva qualquer implementação de PaymentGateway com TimedPaymentGateway e RetryingPaymentGateway implementando a mesma interface.',
        'Singleton — compartilhe uma única instância estática de gateway entre todos os meios.',
        'Prototype — clone objetos de gateway a cada requisição.',
        'Herança abstrata — crie TimedRetryingPixGateway e TimedRetryingCardGateway.'
      ],
      explanation:
        'Decorators implementam a mesma interface do componente que envolvem, permitindo empilhar comportamentos transversais independentes em qualquer ordem.'
    },
    'dp-q2': {
      question: 'Qual é a principal diferença entre os padrões Adapter e Decorator?',
      options: [
        'Adapter transforma uma interface incompatível (como um SDK de parceiro) na interface que o seu domínio espera; Decorator preserva exatamente a mesma interface enquanto adiciona comportamento.',
        'Decorator funciona apenas com bancos de dados, enquanto Adapter funciona apenas com HTTP.',
        'Adapter adiciona retries, enquanto Decorator converte XML para JSON.',
        'Não há diferença; são sinônimos.'
      ],
      explanation:
        'Adapter traduz entre duas interfaces diferentes; Decorator envolve um objeto mantendo a mesma interface para adicionar responsabilidades em camadas.'
    },
    'dp-q3': {
      question:
        'Por que anotações do Spring AOP como @Retryable ou @Transactional podem falhar silenciosamente quando um método chama outro método em `this` dentro da mesma classe?',
      options: [
        'O Spring implementa AOP via um proxy dinâmico externo (um Decorator); chamadas internas `this.foo()` contornam o proxy completamente.',
        'Java 21 proíbe anotações em métodos privados e públicos.',
        'O Spring desabilita AOP sempre que injeção por construtor é usada.',
        'Proxies executam apenas em métodos estáticos.'
      ],
      explanation:
        'O Spring envolve beans em um proxy. Apenas chamadas que entram pelo proxy interceptam anotações; self-invocation via `this` passa direto sem passar pelo proxy.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como a ordem dos Decorators importa ao combinar Timeout, Retry, Circuit Breaker e Métricas?',
      strongAnswerHint:
        'Coloque Métricas na camada mais externa para medir a experiência real do chamador, Retry fora de Timeout (para que cada tentativa tenha seu próprio timeout) e Circuit Breaker dentro de Retry (curto-circuita imediatamente quando aberto) ou fora, dependendo se os retries devem contar como uma única falha.'
    },
    {
      prompt:
        'Quando o padrão Observer (listeners orientados a eventos) se torna um antipadrão?',
      strongAnswerHint:
        'Quando times encadeiam 6 ou mais listeners implícitos que mutam estado compartilhado ou disparam eventos em cascata, tornando o fluxo impossível de rastrear ou depurar — nesse ponto, mude para um orquestrador explícito.'
    }
  ],
  furtherReadingNotes: [
    'Catálogo visual claro dos trade-offs de Strategy, Decorator, Adapter, Factory, Observer e Chain of Responsibility.',
    'Como o Spring conecta strategies, factories e decorators baseados em proxy de forma limpa.'
  ]
};
