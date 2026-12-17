import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Bulkhead por Semáforo',
      strengths:
        'Zero overhead de troca de contexto e uso mínimo de memória porque a execução permanece na thread chamadora; ideal para Java 21 Virtual Threads e pipelines reativos/WebFlux.',
      weaknesses:
        'Não consegue interromper ou cancelar sozinho uma chamada I/O bloqueante travada — precisa ser combinado com timeouts estritos de HTTP/socket para liberar permissões.',
      bestFor:
        'Serviços de alta vazão usando Virtual Threads, clientes reativos ou I/O não bloqueante que precisam de teto estrito de concorrência com latência mínima.'
    },
    {
      approach: 'Bulkhead por Thread-Pool',
      strengths:
        'Executa chamadas downstream em um pool limitado + fila isolada e compõe diretamente com TimeLimiter para cancelar chamadas lentas e retornar fallback antes de travar chamadores.',
      weaknesses:
        'Adiciona latência de troca de contexto, memória de stack extra por pool e exige propagação explícita de ThreadLocal/MDC/SecurityContext entre threads.',
      bestFor:
        'Encapsular SDKs bloqueantes legados, parceiros HTTP imprevisíveis ou tarefas pesadas de CPU onde cancelamento por timeout e isolamento de thread são obrigatórios.'
    },
    {
      approach: 'Pools HikariCP Separados / Réplica de Leitura',
      strengths:
        'Impede que queries analíticas lentas ou exportações em lote exauram transações OLTP de checkout, desviando scans pesados do primário para uma réplica de leitura.',
      weaknesses:
        'Exige gerenciar múltiplos beans DataSource/TransactionManager, manter a soma de conexões de todos os pods dentro do max_connections do Postgres e lidar com lag de réplica.',
      bestFor:
        'Serviços que atendem tanto tráfego OLTP sensível à latência quanto relatórios lentos, exportações CSV ou reconciliações em bancos relacionais.'
    },
    {
      approach: 'Bulkheads de Serviço / Arquitetura em Células',
      strengths:
        'Contenção total do raio de impacto em CPU, memória, consumer groups Kafka, bancos e deploys ruins — um tenant barulhento ou bug afeta apenas 1/N do tráfego.',
      weaknesses:
        'Maior custo operacional e de infraestrutura: deployments duplicados, roteamento de células no gateway, folga de capacidade por célula e tooling para migrar tenants.',
      bestFor:
        'Plataformas SaaS multi-tenant com SLAs rígidos para Tier-1, clientes enterprise barulhentos e infraestrutura crítica em larga escala (AWS, Stripe).'
    }
  ],
  failureModes: [
    {
      name: 'Fila Ilimitada no Thread-Pool Escondendo Latência Até OOM',
      symptom:
        'O time configura um Bulkhead Thread-Pool com queueCapacity = 10.000 (ou LinkedBlockingQueue sem limite); quando o parceiro PDF fica lento, requisições se acumulam silenciosamente no heap por minutos até pausas de GC e OutOfMemoryError derrubarem o pod.',
      mitigation:
        'Mantenha filas de bulkhead minúsculas (ex.: queueCapacity de 0 a 10) e maxWaitDuration próximo de 0 ms para rejeitar excesso rápido com HTTP 429 / BulkheadFullException em vez de acumular trabalho obsoleto.'
    },
    {
      name: 'Superdimensionar Conexões HikariCP Além das CPUs do Banco Degradando o Postgres',
      symptom:
        'Para "resolver" erros de timeout no DB, engenheiros sobem maximumPoolSize do HikariCP de 20 para 200 em 10 pods (2.000 conexões); o Postgres passa a gastar a maior parte da CPU trocando contexto e disputando locks, piorando o p95 em 5×.',
      mitigation:
        'Siga a fórmula do HikariCP (~2× núcleos de CPU do banco + discos efetivos por banco, dividido entre pods), coloque PgBouncer na frente com muitos pods e corte carga excedente no bulkhead da aplicação.'
    },
    {
      name: 'Perda de Contexto ThreadLocal/MDC ao Cruzar Bulkhead Thread-Pool',
      symptom:
        'Trocar de Bulkhead Semáforo para Thread-Pool faz trace IDs do OpenTelemetry, tenant/request IDs do SLF4J MDC e o Spring SecurityContext sumirem em logs e validações downstream.',
      mitigation:
        'Use Micrometer Context-Propagation (ContextSnapshotFactory) ou ContextPropagator do Resilience4j (ou prefira Bulkheads Semáforo em Virtual Threads, onde o contexto da thread chamadora segue intacto).'
    },
    {
      name: 'Esquecer Bulkheads no Pool de Conexões Protegendo Apenas Threads HTTP',
      symptom:
        'Todos os endpoints HTTP têm bulkheads Resilience4j limpos, mas uma exportação CSV administrativa segura 18 das 20 conexões compartilhadas do HikariCP por 25 segundos — derrubando o Checkout com SQLTransientConnectionException (503) enquanto 160 threads do Tomcat ficam ociosas.',
      mitigation:
        'Aplique bulkheads em cada recurso compartilhado: separe DataSources OLTP críticos de pools analíticos/relatórios com connectionTimeout curto (2–3 s) e roteie leituras pesadas para uma réplica de leitura.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 (Java 21) — @Bulkhead Resilience4j (Semáforo & ThreadPool) + Split de Pools HikariCP OLTP vs Relatórios',
    summary:
      'Combina bulkheads Semáforo e Thread-Pool do Resilience4j (com espera zero e fallback 429 rápido) junto a DataSources HikariCP isolados para OLTP e Réplica de Leitura, impedindo que parceiros lentos ou relatórios SQL exauram o checkout.'
  },
  quiz: {
    'blk-q1': {
      question:
        'Um serviço Spring Boot compartilha um único pool Tomcat de 200 threads entre Auth, Checkout e um Parceiro de Faturas PDF. Quando o Parceiro PDF trava por 8 segundos, por que Auth e Checkout começam a retornar HTTP 503 mesmo com seus próprios bancos saudáveis?',
      options: [
        'Porque requisições lentas de PDF ocupam rapidamente todas as 200 threads compartilhadas do Tomcat aguardando I/O de socket, deixando zero threads livres para aceitar ou processar Auth e Checkout.',
        'Porque o Tomcat desativa automaticamente endpoints de Auth sempre que qualquer chamada HTTP externa passa de 1 segundo.',
        'Porque o Postgres derruba todas as conexões de Auth quando um cliente REST não relacionado trava.',
        'Porque o garbage collector do Java pausa apenas threads de Auth e Checkout durante geração de PDF.'
      ],
      explanation:
        'Com um único pool de threads servlet compartilhado, qualquer dependência lenta pode prender todos os workers. Quando todas as 200 threads travam esperando o parceiro PDF, requisições saudáveis de Auth e Checkout ficam na fila até o ingress dar timeout com 503.'
    },
    'blk-q2': {
      question:
        'Você protege a chamada de Faturas PDF com um Bulkhead Semáforo do Resilience4j (maxConcurrentCalls = 20). Como configurar maxWaitDuration para que a 21ª requisição de PDF não volte a exaurir as threads chamadoras?',
      options: [
        '30 segundos, para que todo chamador de PDF aguarde educadamente na fila até abrir uma vaga.',
        'Igual ao pior tempo de travamento de 8 segundos do parceiro.',
        '0 ms (ou limite mínimo como < 50 ms) para que requisições excedentes falhem rápido com BulkheadFullException (HTTP 429 / fallback) em menos de 1 ms em vez de estacionar threads do Tomcat.',
        'Infinito (-1), pois permissões de semáforo nunca sofrem contenção.'
      ],
      explanation:
        'Permitir que chamadores bloqueiem por segundos esperando permissão do bulkhead anula o isolamento de falhas — threads do Tomcat continuam acumulando na espera. Falhar rápido com maxWaitDuration = 0 ms libera a thread chamadora na hora.'
    },
    'blk-q3': {
      question:
        'Quando escolher um Bulkhead Thread-Pool em vez de um Bulkhead Semáforo em um serviço Spring Boot / Java 21?',
      options: [
        'Sempre — Bulkheads Thread-Pool têm custo zero de memória e preservam ThreadLocal/MDC automaticamente sem configuração.',
        'Ao encapsular um cliente bloqueante legado que exige interrupção/cancelamento isolado de thread via TimeLimiter, aceitando o trade-off de troca de contexto e propagação explícita de MDC/traces.',
        'Sempre que usar WebFlux ou Virtual Threads, pois Bulkheads Semáforo não limitam concorrência.',
        'Apenas quando você quiser uma fila ilimitada para que requisições nunca sejam rejeitadas.'
      ],
      explanation:
        'Bulkheads Semáforo executam na thread chamadora com custo zero de troca de contexto (ótimos para Virtual Threads/WebFlux com timeouts de socket), mas não interrompem I/O bloqueante sozinhos. Bulkheads Thread-Pool combinam com TimeLimiter para cancelar chamadas bloqueantes presas em threads isoladas, ao custo de memória, troca de contexto e propagação de contexto.'
    },
    'blk-q4': {
      question:
        'Após adicionar Bulkheads HTTP em todos os endpoints, um pico de relatórios da Exportação Admin ainda faz o Checkout falhar com HTTP 503 (SQLTransientConnectionException). Qual camada de bulkhead está faltando?',
      options: [
        'Aumentar maxThreads do Tomcat de 200 para 2.000.',
        'Remover todos os índices da tabela de pedidos no banco.',
        'Desativar métricas do Resilience4j no Micrometer.',
        'Um Bulkhead de Pool de Conexões de Banco: separar tráfego OLTP crítico (pool HikariCP-OLTP dedicado ao Primário) do tráfego lento de relatórios (pool pequeno HikariCP-Relatórios apontado para Réplica de Leitura).'
      ],
      explanation:
        'Bulkheads de threads HTTP protegem apenas a camada servlet. Se todos os endpoints compartilham um único pool HikariCP de 20 conexões, relatórios lentos prendem 18+ conexões e derrubam o Checkout OLTP. Separar DataSources e rotear relatórios para um pool limitado na réplica contém o impacto até o Postgres.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Um parceiro externo não crítico de faturas PDF desacelera de 120 ms para 8 s e derruba toda a sua API de checkout em Spring Boot. Descreva exatamente quais camadas de bulkhead você adicionaria e como as dimensionaria.',
      strongAnswerHint:
        'Primeiro, limite a concorrência ao parceiro PDF com um Bulkhead Resilience4j (ex.: maxConcurrent = 20, maxWaitDuration = 0 ms) mais timeouts curtos de connect/read HTTP e um Circuit Breaker para que o excesso falhe rápido (< 1 ms) em um fallback assíncrono por fila/e-mail. Segundo, avalie se a chamada roda em Virtual Threads/WebFlux (Bulkhead Semáforo) ou SDK bloqueante legado (Bulkhead Thread-Pool + TimeLimiter com fila limitada e propagação de MDC). Terceiro, isole recursos downstream compartilhados como pools HikariCP e consumidores Kafka para que nenhum pool oculto vire o próximo gargalo.'
    },
    {
      prompt:
        'Seu time colocou bulkheads Resilience4j em todos os controllers REST, mas uma exportação financeira mensal ainda derruba o Checkout com 503 toda sexta à tarde. Como diagnosticar e resolver definitivamente?',
      strongAnswerHint:
        'Inspecione métricas de conexões ativas/pendentes do HikariCP e pg_stat_activity no Postgres: você provavelmente verá um único DataSource compartilhado esgotado por queries analíticas longas enquanto threads do Tomcat aguardam conexões DB. Resolva com DataSources separados (HikariCP-OLTP dedicado dimensionado em ~2× núcleos do banco com connectionTimeout de 2 s, e um pequeno HikariCP-Relatórios limitado a 2–4 conexões apontado para Réplica de Leitura com statement_timeout) — ou mova exportações pesadas para um worker assíncrono separado.'
    },
    {
      prompt:
        'Como o padrão Bulkhead evolui de uma única JVM até uma plataforma multi-tenant atendendo grandes contas Enterprise e milhares de clientes do plano Free?',
      strongAnswerHint:
        'Evolua de bulkheads em processo (semáforos, thread pools, pools HikariCP) para bulkheads macro de infraestrutura: deployments Kubernetes e consumer groups Kafka separados por tier ou criticidade, chegando à Arquitetura Baseada em Células onde um roteador de borda direciona tenants a células autossuficientes (computação + fila + DB). Assim, um pico de vizinho barulhento, poison pill ou deploy ruim na célula Free fica fisicamente incapaz de degradar o SLA da célula Tier-1.'
    }
  ],
  furtherReadingNotes: [
    'Referência arquitetural clara cobrindo analogia do casco de navio, isolamento de pools de threads/conexões, particionamento multi-tenant e trade-offs de dimensionamento.',
    'Documentação oficial detalhando SemaphoreBulkhead vs FixedThreadPoolBulkhead, maxWaitDuration, queueCapacity e integração com Spring Boot.',
    'Prova empírica clássica mostrando por que pools de conexões de banco superdimensionados pioram a vazão e como dimensionar o HikariCP pelos núcleos de CPU e I/O de disco.'
  ]
};
