import type { GlossaryTermTranslation } from '@/i18n/types';

export const PT_BR_GLOSSARY: Record<string, GlossaryTermTranslation> = {
  'l4-vs-l7-load-balancing': {
    term: 'Load Balancing L4 vs L7',
    summary:
      'Encaminhamento de pacotes na camada de transporte (TCP/UDP) versus roteamento sensível ao conteúdo na camada de aplicação (HTTP/gRPC).',
    details:
      'Balancers L4 inspecionam apenas tuplas de IP e porta, encaminhando pacotes com mínimo custo de CPU. Balancers L7 terminam TLS e leem paths, headers e cookies HTTP, habilitando roteamento por rota, canários e retries por endpoint.'
  },
  'least-connections': {
    term: 'Least Connections',
    summary:
      'Estratégia de roteamento que envia cada nova requisição ao backend saudável com menos requisições em voo.',
    details:
      'Diferente do round robin, least connections se adapta automaticamente quando requisições têm durações muito diferentes (ex.: leituras de 5 ms vs exportações de PDF de 4 s) ou servidores com capacidade heterogênea.'
  },
  'connection-draining': {
    term: 'Connection Draining (Graceful Shutdown)',
    summary:
      'Retirar um servidor da rotação de tráfego novo enquanto permite que requisições já em andamento terminem com segurança.',
    details:
      'Durante deploys rolling, a instância falha primeiro sua readiness probe, aguarda o load balancer parar de enviar conexões novas, conclui requisições ativas até o timeout de dreno e só então encerra.'
  },
  'active-health-check': {
    term: 'Active Health Check',
    summary:
      'Sonda sintética periódica (ex.: GET /actuator/health/readiness) enviada pelo load balancer para verificar prontidão do backend.',
    details:
      'Após N falhas consecutivas, o alvo é removido do pool sem esperar tráfego de usuários falhar. Readiness checks devem evitar pings frágeis a dependências externas que possam ejetar toda a frota em cascata.'
  },
  'vrrp-failover': {
    term: 'Failover Ativo-Passivo (VRRP / IP Flutuante)',
    summary:
      'Um load balancer standby monitora o primário via heartbeats e assume o IP virtual em segundos se o primário cair.',
    details:
      'Elimina o load balancer como ponto único de falha. Em escalas maiores, topologias ativo-ativo combinam DNS/Anycast/ECMP com vários balancers na borda.'
  },
  'tail-latency': {
    term: 'Tail Latency (p95 / p99)',
    summary:
      'A latência sentida pelos 5% ou 1% de requisições mais lentas — frequentemente invisível nas médias.',
    details:
      'Em fan-out de microsserviços, se uma página chama 20 serviços downstream com 1% de chance de lentidão cada, quase 18% dos usuários sofrem a latência de cauda.'
  },
  'cache-aside': {
    term: 'Cache-Aside (Lazy Loading)',
    summary:
      'A aplicação consulta o cache primeiro; em um miss, lê do banco de dados e popula o cache com um TTL.',
    details:
      'Mantém o cache preenchido apenas com chaves realmente acessadas e isola quedas do cache de forma elegante, ao custo da penalidade de miss e de leve defasagem temporária.'
  },
  'cache-stampede': {
    term: 'Cache Stampede (Thundering Herd)',
    summary:
      'A expiração simultânea de uma chave quente faz centenas de requisições concorrentes martelarem o banco de dados ao mesmo tempo.',
    details:
      'Mitigado com coalescência de requisições via single-flight/mutex, expiração probabilística antecipada ou refresh em background antes do TTL vencer.'
  },
  'bloom-filter': {
    term: 'Bloom Filter',
    summary:
      'Vetor compacto de bits probabilístico que responde "definitivamente ausente" ou "possivelmente presente" em tempo O(k).',
    details:
      'Usado na frente de caches e SSTables de LSM-Trees para barrar queries de cache penetration sobre chaves inexistentes antes que cheguem ao disco.'
  },
  'consistent-hashing': {
    term: 'Consistent Hashing',
    summary:
      'Esquema de particionamento em anel de hash onde adicionar ou remover um nó remapeia apenas ~1/N das chaves.',
    details:
      'Nós virtuais (vnodes) distribuem cada servidor físico em vários pontos do anel para suavizar a distribuição de chaves e evitar hotspots.'
  },
  'b-tree-vs-lsm': {
    term: 'B-Tree vs LSM-Tree',
    summary:
      'Atualizações in-place em páginas fixas (leituras OLTP previsíveis) versus MemTable append-only + SSTables ordenadas (alta vazão de escrita sequencial).',
    details:
      'PostgreSQL e MySQL InnoDB usam B-Trees para leituras O(log N) previsíveis e locks de linha limpos. RocksDB, Cassandra e state stores do Kafka Streams usam LSM-Trees para converter escritas aleatórias em flushes sequenciais, pagando o custo de compaction em background.'
  },
  mvcc: {
    term: 'MVCC (Controle de Concorrência Multiversão)',
    summary:
      'Armazena múltiplas versões de cada linha para que leitores vejam um snapshot consistente sem bloquear escritores concorrentes.',
    details:
      'No PostgreSQL, cada tupla carrega IDs de transação xmin/xmax; o autovacuum recolhe tuplas mortas quando nenhum snapshot ativo ainda consegue enxergá-las.'
  },
  'write-skew': {
    term: 'Write Skew',
    summary:
      'Anomalia de concorrência sob Snapshot Isolation onde duas transações leem dados sobrepostos e atualizam linhas diferentes, quebrando uma invariante multi-linha.',
    details:
      'Prevenida com Serializable Snapshot Isolation (SSI, refazendo SQLSTATE 40001), SELECT ... FOR UPDATE em uma linha pai compartilhada ou exclusion constraints do Postgres.'
  },
  'replication-lag': {
    term: 'Replication Lag',
    summary:
      'O atraso entre uma transação commitar no Primary e o stream de WAL ser aplicado em uma Read Replica assíncrona.',
    details:
      'Causa anomalias de read-your-own-writes e leituras não monotônicas, a menos que escritores recentes sejam roteados ao Primary ou a réplica aguarde o LSN do commit.'
  },
  'idempotency-key': {
    term: 'Idempotency Key',
    summary:
      'Token único gerado pelo cliente e salvo junto ao resultado da operação para que retries devolvam o desfecho original sem duplicar efeitos colaterais.',
    details:
      'Essencial para mutações de pagamento e consumidores Kafka at-least-once, onde timeouts de rede deixam o chamador sem saber se o servidor efetivou o commit.'
  },
  'fencing-token': {
    term: 'Fencing Token',
    summary:
      'Número monotonicamente crescente emitido junto a um lock distribuído para que o storage rejeite escritas atrasadas de detentores pausados.',
    details:
      'Impede que uma JVM sofrendo longa pausa de GC corrompa estado compartilhado depois que seu lease expirou e outro worker assumiu o lock.'
  },
  pacelc: {
    term: 'Teorema PACELC',
    summary:
      'Extensão do CAP: durante uma Partição escolha Disponibilidade ou Consistência; Senão (Else) escolha Latência ou Consistência.',
    details:
      'Captura trade-offs cotidianos de produção, como replicação síncrona vs assíncrona quando a rede está completamente saudável.'
  },
  linearizability: {
    term: 'Linearizabilidade (Consistência Forte)',
    summary:
      'Garante que um armazenamento distribuído se comporte como se houvesse uma única cópia atualizada dos dados em tempo real.',
    details:
      'Assim que qualquer escrita termina no instante t, toda leitura subsequente em qualquer nó deve observar essa escrita ou uma mais nova — obtida com quóruns de consenso e ReadIndex/leases do líder.'
  },
  'quorum-rw': {
    term: 'Quórum de Leitura/Escrita (W + R > N)',
    summary:
      'Regra de replicação sem líder que garante sobreposição de pelo menos um nó com a versão mais recente entre escrita e leitura.',
    details:
      'Com N = 3, W = 2, R = 2 tolera 1 nó fora do ar mantendo interseção nas leituras. Ainda exige read repair e reconciliação de versões para evitar leituras defasadas sob escritas concorrentes ou sloppy quorums.'
  },
  'raft-consensus': {
    term: 'Consenso Raft',
    summary:
      'Algoritmo de consenso baseado em líder usando termos monotônicos, timeouts aleatórios de eleição e replicação por maioria.',
    details:
      'Alimenta etcd, Camunda Zeebe, CockroachDB e Kafka KRaft. Exige 2f + 1 nós para tolerar f falhas e impede líderes obsoletos de commitar graças aos quóruns de maioria.'
  },
  'transactional-outbox': {
    term: 'Transactional Outbox',
    summary:
      'Grava o estado de domínio e uma linha de evento de saída na mesma transação local do banco, depois retransmite essas linhas ao Kafka de forma assíncrona.',
    details:
      'Elimina falhas de dual-write onde o banco faz commit mas a publicação no Kafka falha (ou vice-versa), geralmente combinado com Debezium CDC.'
  },
  'saga-pattern': {
    term: 'Saga Pattern',
    summary:
      'Sequência de transações locais por serviço pareadas com ações compensatórias para reverter progresso parcial em caso de falha.',
    details:
      'Evita locks distribuídos 2PC entre microsserviços. Implementado via orquestração (ex.: Camunda/Zeebe) ou coreografia de eventos (ex.: Kafka).'
  },
  'kafka-isr': {
    term: 'In-Sync Replicas (ISR) & acks=all',
    summary:
      'Conjunto de réplicas de partição Kafka sincronizadas com o líder; combinar acks=all com min.insync.replicas=2 impede perda de dados na queda de um broker.',
    details:
      'Com replication.factor=3 e min.insync.replicas=2, escritas falham em vez de perder dados silenciosamente se dois brokers caírem, e sobrevivem à perda de qualquer broker com RPO = 0.'
  },
  'dead-letter-topic': {
    term: 'Dead Letter Queue / Topic (DLQ / DLT)',
    summary:
      'Destino de quarentena para onde vão mensagens poison-pill após tentativas limitadas, evitando travar a partição principal.',
    details:
      'No Spring Kafka, @RetryableTopic roteia registros com falha por tópicos de retry não bloqueantes antes de estacioná-los na DLT para alerta, correção e replay idempotente.'
  },
  cqrs: {
    term: 'CQRS (Segregação de Comando e Consulta)',
    summary:
      'Separa o modelo de escrita (invariantes de domínio) de um ou mais modelos de leitura (projeções desnormalizadas otimizadas para queries).',
    details:
      'CQRS não exige Event Sourcing — você pode gravar tabelas no Postgres no lado de escrita e projetar mudanças via Outbox/Kafka para views no Redis ou Elasticsearch.'
  },
  'event-sourcing': {
    term: 'Event Sourcing',
    summary:
      'Persiste cada mudança de estado como uma sequência imutável de eventos de domínio em vez de sobrescrever linhas no banco.',
    details:
      'O estado atual do aggregate é reconstruído aplicando os eventos em ordem (ou a partir de um snapshot periódico + eventos recentes), entregando trilha completa de auditoria e replay.'
  },
  'circuit-breaker': {
    term: 'Circuit Breaker',
    summary:
      'Máquina de estados (Closed → Open → Half-Open) que curto-circuita chamadas a uma dependência em falha para evitar exaustão de threads.',
    details:
      'No Spring Boot, bibliotecas como Resilience4j acompanham janelas deslizantes de falhas/lentidão e liberam sondas periódicas no estado Half-Open.'
  },
  bulkhead: {
    term: 'Bulkhead Pattern',
    summary:
      'Particionamento de threads, semáforos ou connection pools por dependência para que um serviço lento não afunde toda a aplicação.',
    details:
      'Inspirado em compartimentos estanques de navios: uma inundação no pool do parceiro de cobrança deixa os pools de checkout e autenticação intactos.'
  },
  'exponential-backoff-jitter': {
    term: 'Backoff Exponencial & Full Jitter',
    summary:
      'Dobrar o atraso entre retries enquanto randomiza a espera em [0, teto] para quebrar manadas sincronizadas (thundering herds).',
    details:
      'Sem jitter, milhares de clientes que falham no mesmo segundo refazem chamadas em ondas sincronizadas, derrubando repetidamente o serviço em recuperação.'
  },
  'retry-budget': {
    term: 'Retry Budget (Orçamento de Retries)',
    summary:
      'Teto por serviço limitando retries totais a uma pequena fração (ex.: 10%) do tráfego normal para evitar auto-DDoS durante quedas.',
    details:
      'Recomendado pelo Google SRE e AWS Builders’ Library: se um downstream cai de vez, o retry budget freia retries automaticamente sem impedir recuperação de falhas pontuais.'
  },
  'w3c-trace-context': {
    term: 'W3C Trace Context (traceparent)',
    summary:
      'Header padrão HTTP/mensageria carregando trace-id e parent-span-id para o OpenTelemetry costurar saltos entre serviços e Kafka em um único trace.',
    details:
      'Combinado com MDC no SLF4J e Exemplars no Prometheus, conecta um alerta de p99 direto à cascata de spans e ao log exato de erro no pod.'
  },
  pkce: {
    term: 'OAuth 2.0 + PKCE',
    summary:
      'Proof Key for Code Exchange vincula o authorization code ao cliente que iniciou o fluxo usando um code challenge SHA-256.',
    details:
      'Previne ataques de interceptação de authorization code tanto em clientes públicos quanto confidenciais e é obrigatório no OAuth 2.1.'
  },
  'jwks-key-rotation': {
    term: 'JWKS & Rotação Assimétrica de Chaves',
    summary:
      'JSON Web Key Set (/.well-known/jwks.json) publica chaves públicas indexadas por kid para microsserviços validarem JWTs localmente com rotação sem downtime.',
    details:
      'Resource servers mantêm cache do JWKS e atualizam automaticamente ao receber um novo kid, eliminando segredos HMAC compartilhados entre serviços.'
  },
  mtls: {
    term: 'Mutual TLS (mTLS)',
    summary:
      'Autenticação TLS bidirecional onde tanto o servidor quanto o cliente apresentam certificados X.509 assinados por uma CA interna confiável.',
    details:
      'Bloqueia movimentação lateral de pods comprometidos no cluster; normalmente automatizado via SPIFFE/Istio ou cert-manager recarregado com Spring Boot SSL Bundles.'
  },
  'bola-idor': {
    term: 'BOLA / IDOR (Quebra de Autorização em Objeto)',
    summary:
      'Vulnerabilidade #1 da OWASP API Security onde um usuário autenticado acessa dados de terceiros apenas trocando o ID na URL ou payload.',
    details:
      'Prevenida impondo checagem de tenant e dono direto nos serviços de domínio e queries do repositório em toda leitura ou mutação — nunca confiando apenas na validade do JWT.'
  },
  'hexagonal-architecture': {
    term: 'Arquitetura Hexagonal (Ports & Adapters)',
    summary:
      'Estilo arquitetural que isola lógica pura de domínio atrás de interfaces de portas de entrada (driving) e saída (driven).',
    details:
      'Todas as dependências de código apontam para dentro. Controllers REST, consumidores Kafka e workers Zeebe chamam portas de entrada; JPA Postgres e clientes HTTP implementam portas de saída.'
  },
  'bounded-context': {
    term: 'Bounded Context',
    summary:
      'Fronteira semântica explícita na qual um modelo de domínio e sua Linguagem Ubíqua têm um único significado consistente.',
    details:
      'Evita schemas gigantes compartilhados dando a cada contexto (ex.: Vendas vs Faturamento vs Logística) tabelas privadas e integração via APIs ou Domain Events.'
  },
  'aggregate-root': {
    term: 'Aggregate Root',
    summary:
      'Entidade única de entrada que protege invariantes transacionais de um pequeno conjunto de objetos de domínio.',
    details:
      'Mantenha aggregates pequenos (altere um aggregate por transação) e referencie outros aggregates apenas por ID tipado para evitar contenção de locks.'
  },
  'anti-corruption-layer': {
    term: 'Anti-Corruption Layer (ACL)',
    summary:
      'Camada de tradução que blinda um modelo de domínio limpo contra schemas legados ou de parceiros externos.',
    details:
      'Converte DTOs de fornecedores, códigos XML e terminologia externa na Linguagem Ubíqua do seu domínio para que mudanças externas nunca vazem para dentro.'
  },
  'hybrid-fanout': {
    term: 'Fan-Out Híbrido (Push + Pull)',
    summary:
      'Pré-calcula timelines no Redis na escrita para contas comuns enquanto busca e mescla posts de celebridades na leitura.',
    details:
      'Elimina tempestades de 40 milhões de escritas de celebridades mantendo leituras de feed abaixo de 20 ms para usuários comuns.'
  },
  'double-entry-ledger': {
    term: 'Ledger Imutável de Partidas Dobradas',
    summary:
      'Razão contábil append-only onde cada transferência grava débitos e créditos balanceados em centavos inteiros somando estritamente zero.',
    details:
      'Elimina erros de ponto flutuante, preserva trilha completa de auditoria regulatória e permite reconciliação contínua T+0/T+1 com câmaras de compensação.'
  },
  'gist-exclusion-constraint': {
    term: 'Exclusion Constraint GiST no PostgreSQL',
    summary:
      'Restrição imposta pelo banco usando sobreposição de tstzrange (&&) para que duas reservas concorrentes do mesmo recurso jamais se sobreponham.',
    details:
      'Elimina write skew de agendamento duplo com durações variáveis direto no Postgres (retornando SQLSTATE 23P01) sem depender de locks frágeis na aplicação.'
  }
};
