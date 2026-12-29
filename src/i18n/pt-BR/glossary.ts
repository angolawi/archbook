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
  },
  'er-eer-modeling': {
    term: 'Modelagem ER / EER',
    summary:
      'Modelagem conceitual de dados representando entidades, atributos, relacionamentos, cardinalidades e hierarquias EER de generalização/especialização.',
    details:
      'Separa a semântica de negócio do armazenamento físico (nível conceitual ANSI/SPARC). O ER Estendido adiciona restrições de superclasse/subclasse: completude (total/parcial) e disjunção (disjunta/sobreposta).'
  },
  'referential-integrity': {
    term: 'Integridade Referencial',
    summary:
      'Restrição que garante que todo valor não nulo de chave estrangeira corresponda a uma chave primária ou única existente na tabela referenciada.',
    details:
      'Evita registros órfãos. Ao atualizar ou excluir o registro pai, o SQL aplica ações referenciais explícitas: RESTRICT / NO ACTION, CASCADE, SET NULL ou SET DEFAULT.'
  },
  'relational-algebra': {
    term: 'Álgebra Relacional',
    summary:
      'Linguagem formal procedural que define operadores algébricos sobre relações (conjuntos de tuplas), servindo de base para otimizadores SQL.',
    details:
      'Os operadores centrais incluem seleção (σ), projeção (π), produto cartesiano (×), junção (⋈), união (∪), diferença (−), interseção (∩), divisão (÷) e renomeação (ρ).'
  },
  'functional-dependency': {
    term: 'Dependência Funcional (X → Y)',
    summary:
      'Restrição em que conhecer o valor do determinante X identifica de forma única o valor do atributo dependente Y.',
    details:
      'Classificada como total, parcial (depende apenas de parte de uma chave composta), transitiva (X → Y → Z) ou trivial (Y ⊆ X). É o fundamento da normalização da 1FN até a BCNF.'
  },
  'normal-forms': {
    term: 'Formas Normais (1FN–5FN)',
    summary:
      'Critérios progressivos de projeto relacional que reduzem redundância e eliminam anomalias de inserção, atualização e exclusão.',
    details:
      '1FN exige valores atômicos; 2FN remove dependências parciais; 3FN remove dependências transitivas em atributos não-chave; 4FN remove dependências multivaloradas; 5FN remove dependências de junção.'
  },
  bcnf: {
    term: 'Forma Normal de Boyce-Codd (BCNF)',
    summary:
      'Versão mais restrita da 3FN exigindo que, para toda dependência funcional não trivial X → Y, X seja uma superchave.',
    details:
      'Captura anomalias sutis permitidas pela 3FN quando uma tabela possui duas ou mais chaves candidatas compostas sobrepostas e um atributo determina um atributo primo.'
  },
  'three-valued-logic': {
    term: 'Lógica Trivalorada (3VL / NULL)',
    summary:
      'Sistema lógico do SQL com TRUE, FALSE e UNKNOWN produzido sempre que uma comparação envolve NULL.',
    details:
      'Como NULL significa desconhecido/ausente, NULL = NULL resulta em UNKNOWN (não TRUE), e o WHERE descarta linhas UNKNOWN. Use IS NULL, IS DISTINCT FROM, COALESCE ou NULLIF explicitamente.'
  },
  'window-functions': {
    term: 'Window Functions (Funções de Janela)',
    summary:
      'Funções analíticas calculadas sobre uma janela de linhas relacionadas à linha atual sem colapsar registros como o GROUP BY.',
    details:
      'Definidas com OVER (PARTITION BY ... ORDER BY ... ROWS/RANGE ...). Cobrem ranking (ROW_NUMBER, RANK, DENSE_RANK), deslocamento (LAG, LEAD, FIRST_VALUE) e agregações acumuladas/móveis.'
  },
  'recursive-cte': {
    term: 'CTE Recursiva (WITH RECURSIVE)',
    summary:
      'Conjunto de resultados temporário nomeado que referencia a si mesmo para percorrer árvores, hierarquias, organogramas ou estruturas de produto em SQL.',
    details:
      'Combina um termo âncora (linhas base) com um termo recursivo unido por UNION ALL (ou UNION), encerrando quando uma iteração não produz novas linhas.'
  },
  'oltp-vs-olap': {
    term: 'OLTP vs OLAP',
    summary:
      'Cargas transacionais curtas, concorrentes e normalizadas (OLTP) versus cargas analíticas amplas, históricas e intensivas em leitura (OLAP).',
    details:
      'OLTP otimiza escritas pontuais, integridade ACID e estado atual (3FN). OLAP otimiza agregações plurianuais, ingestão em lote/stream e varreduras dimensionais desnormalizadas.'
  },
  'star-vs-snowflake': {
    term: 'Esquema Estrela vs Floco de Neve',
    summary:
      'Layouts de modelagem dimensional: dimensões desnormalizadas em um salto (Star) versus subdimensões hierárquicas normalizadas (Snowflake).',
    details:
      'Star reduz saltos de JOIN e simplifica consultas BI com redundância controlada. Snowflake economiza espaço e evita anomalias nas dimensões, mas adiciona JOINs extras.'
  },
  'slowly-changing-dimensions': {
    term: 'Slowly Changing Dimensions (SCD)',
    summary:
      'Técnicas para gerenciar mudanças de atributos em tabelas de dimensão ao longo do tempo (Tipos 0, 1, 2, 3, 4 e 6).',
    details:
      'Tipo 1 sobrescreve o histórico; Tipo 2 insere nova linha versionada com valid_from, valid_to e is_current (histórico completo); Tipo 3 mantém uma única coluna com o valor anterior.'
  },
  'olap-operations': {
    term: 'Operações OLAP no Cubo',
    summary:
      'Transformações analíticas interativas sobre dados multidimensionais: roll-up, drill-down, slice, dice, pivot, drill-across e drill-through.',
    details:
      'Roll-up agrega subindo na hierarquia; drill-down aumenta o detalhe; slice fixa uma dimensão; dice filtra múltiplas dimensões formando um subcubo; pivot rotaciona os eixos.'
  },
  'data-lakehouse': {
    term: 'Data Lakehouse',
    summary:
      'Arquitetura aberta que une o object storage barato e multimodal do Data Lake às transações ACID e governança do Data Warehouse.',
    details:
      'Baseada em arquivos colunares abertos (Parquet/ORC) e uma camada transacional de metadados (Delta Lake, Apache Iceberg ou Apache Hudi), atendendo BI e ML a partir de uma única cópia.'
  },
  'open-table-formats': {
    term: 'Formatos Abertos de Tabela (Delta / Iceberg / Hudi)',
    summary:
      'Camadas de metadados e log de transações sobre object storage que habilitam escritas ACID, time travel e evolução de schema sem lock-in.',
    details:
      'Rastreiam snapshots de arquivos Parquet/ORC imutáveis para que leitores e escritores concorrentes tenham isolamento por snapshot, rollback histórico, compactação e poda de partições.'
  },
  'etl-vs-elt': {
    term: 'ETL vs ELT',
    summary:
      'Transformar dados em motor externo antes de carregar (ETL) versus carregar o dado bruto primeiro e transformar dentro do warehouse/lakehouse (ELT).',
    details:
      'ETL é ideal para mascaramento rígido pré-carga (LGPD/PII) e destinos com pouco compute. ELT aproveita compute elástico em nuvem, SQL/dbt/Spark e preserva o dado bruto para reprocessamento.'
  },
  'lambda-vs-kappa': {
    term: 'Arquitetura Lambda vs Kappa',
    summary:
      'Pipelines duplos Batch + Speed + Serving (Lambda) versus um único pipeline de streaming apoiado em um log reprocessável (Kappa).',
    details:
      'Lambda troca manutenção de duas bases de código e merge de visões pela exatidão do batch. Kappa simplifica para uma única base, reprocessando o histórico com replay do log a partir do offset 0.'
  },
  'medallion-architecture': {
    term: 'Arquitetura Medallion (Bronze / Silver / Gold)',
    summary:
      'Organização em camadas no lakehouse que refina progressivamente a qualidade dos dados: Bronze (bruto), Silver (limpo) e Gold (curado).',
    details:
      'Bronze guarda registros brutos append-only para auditoria/replay; Silver deduplica, valida e conforma schemas; Gold entrega esquemas estrela, KPIs agregados e feature tables para ML.'
  },
  'gitops': {
    term: 'GitOps',
    summary:
      'Modelo operacional onde o Git é a fonte única de verdade para infraestrutura e estado declarativo das aplicações, reconciliado continuamente por um agente no cluster.',
    details:
      'Em vez de o CI rodar kubectl apply com credenciais amplas no cluster, um controller pull-based (ArgoCD ou Flux) observa o Git, detecta desvios entre o estado desejado e o real e converge automaticamente com auditoria completa.'
  },
  'canary-vs-blue-green': {
    term: 'Deploy Canary vs Blue-Green',
    summary:
      'Desvio progressivo de tráfego para uma pequena fração de usuários (Canary) versus manter dois ambientes idênticos e virar o roteador de uma vez (Blue-Green).',
    details:
      'Canary limita o raio de impacto (ex.: 5% -> 25% -> 100%) validando taxa de erro e latência p99 automaticamente. Blue-Green oferece virada e rollback instantâneos ao custo de dobrar temporariamente a capacidade computacional.'
  },
  'readiness-vs-liveness-probe': {
    term: 'Readiness vs Liveness Probe',
    summary:
      'Checagens de saúde no Kubernetes que controlam o roteamento de tráfego do Service (readiness) versus o reinício do container (liveness).',
    details:
      'Falhar na readiness remove o IP do Pod dos Endpoints do Service para que nenhum tráfego chegue durante aquecimento ou sobrecarga. Falhar na liveness mata e reinicia o container — nunca aponte liveness para bancos externos.'
  },
  'sbom-slsa': {
    term: 'SBOM & Proveniência SLSA',
    summary:
      'Inventário legível por máquina de todos os pacotes dentro de um artefato (SBOM) combinado com atestação criptográfica de build (SLSA).',
    details:
      'Software Bills of Materials (SPDX/CycloneDX) permitem localizar serviços afetados em minutos após um novo CVE. A proveniência SLSA assinada com Cosign prova que a imagem foi construída a partir de um commit específico em um runner confiável.'
  },
  'admission-controller': {
    term: 'Admission Controller no Kubernetes (OPA / Kyverno)',
    summary:
      'Webhook na fronteira do cluster que intercepta requisições da API antes da persistência para impor políticas de segurança, assinatura e conformidade.',
    details:
      'Valida ou modifica specs de Pod antes de gravar no etcd, rejeitando imagens não assinadas, containers privilegiados ou ausência de limites de recursos mesmo se alguém contornar o CI.'
  },
  'feature-store': {
    term: 'Feature Store',
    summary:
      'Camada dupla de armazenamento (warehouse offline + store online de baixa latência) que serve features consistentes para treino e inferência em tempo real.',
    details:
      'Elimina o training-serving skew ao calcular transformações uma única vez e materializar snapshots históricos point-in-time para treino junto a leituras chave-valor em <10 ms (Redis/DynamoDB) em produção.'
  },
  'model-registry': {
    term: 'Model Registry',
    summary:
      'Catálogo centralizado que versiona binários de modelos de ML, datasets de treino, hiperparâmetros, métricas de avaliação e estágios de ciclo de vida.',
    details:
      'Garante linhagem das predições em produção até o commit exato de código, snapshot de features e métricas de validação, habilitando promoção segura (Staging -> Production) e rollback instantâneo.'
  },
  'data-vs-concept-drift': {
    term: 'Data Drift vs Concept Drift',
    summary:
      'Mudanças na distribuição das features de entrada P(X) (data drift) versus alterações na relação real entre entrada e alvo P(y|X) (concept drift).',
    details:
      'Data drift pode ser detectado imediatamente nas entradas de inferência (via PSI ou KL-divergence) antes da chegada dos rótulos. Concept drift degrada a acurácia mesmo com entradas familiares e exige feedback de verdade-terrestre para acionar retreino.'
  },
  'ids-vs-ips': {
    term: 'IDS vs IPS',
    summary: 'Detecção passiva de intrusões (IDS) em cópia de tráfego versus bloqueio ativo inline em tempo real (IPS).',
    details:
      'O IDS opera fora da linha principal (SPAN/TAP) gerando alertas sem introduzir latência ou risco de bloqueio falso. O IPS fica inline no caminho do pacote, descartando conexões maliciosas imediatamente mediante assinaturas e anomalias.'
  },
  'edr-vs-xdr': {
    term: 'EDR vs XDR',
    summary: 'Telemetria e resposta comportamental em endpoints (EDR) versus correlação estendida entre endpoint, rede, nuvem e e-mail (XDR).',
    details:
      'Enquanto o antivírus tradicional depende de assinaturas de arquivos, o EDR monitora processos, árvore de execução e memória para isolar hosts comprometidos. O XDR unifica sinais de EDR, firewall, identidade e SaaS em uma única linha do tempo de ataque.'
  },
  'siem-vs-soar': {
    term: 'SIEM vs SOAR',
    summary: 'Centralização e correlação de logs/alertas (SIEM) combinada com orquestração automatizada de playbooks de resposta (SOAR).',
    details:
      'O SIEM ingere eventos de toda a infraestrutura e aplica regras de detecção para gerar incidentes priorizados. O SOAR executa playbooks automáticos (enriquecer IP, revogar sessão, bloquear regra no firewall) reduzindo o MTTR do SOC.'
  },
  'ipsec-ah-esp': {
    term: 'IPsec (AH & ESP)',
    summary: 'Suíte de segurança na camada de rede (L3) que autentica e criptografa pacotes IP em modo Transporte ou Túnel.',
    details:
      'O cabeçalho AH garante integridade e autenticação sem criptografia; o ESP oferece confidencialidade, integridade e proteção contra replay. O modo Túnel encapsula o pacote IP inteiro entre gateways VPN site-to-site.'
  },
  'spf-dkim-dmarc': {
    term: 'SPF, DKIM & DMARC',
    summary: 'Tríade de autenticação de e-mail via DNS que valida IPs autorizados (SPF), assinatura criptográfica (DKIM) e política de alinhamento (DMARC).',
    details:
      'O SPF lista servidores autorizados a enviar pelo domínio no registro TXT; o DKIM assina cabeçalhos e corpo com chave privada; o DMARC exige alinhamento do domínio From e instrui o receptor a monitorar, colocar em quarentena ou rejeitar.'
  },
  dnssec: {
    term: 'DNSSEC',
    summary: 'Extensões de segurança do DNS que assinam registros de zona criptograficamente para impedir falsificação e cache poisoning.',
    details:
      'Registros RRSIG são verificados por chaves públicas DNSKEY e encadeados até a zona raiz por registros DS. O DNSSEC garante autenticidade e integridade da resposta, embora não criptografe a consulta (papel do DoH/DoT).'
  },
  '802-1x-eap': {
    term: '802.1X & EAP',
    summary: 'Controle de acesso à rede baseado em porta (802.1X) usando o framework EAP para autenticar dispositivos antes de liberar tráfego IP.',
    details:
      'Envolve Suplicante (cliente), Autenticador (AP/switch) e Servidor de Autenticação (RADIUS). Métodos como EAP-TLS usam certificados mútuos, eliminando senhas compartilhadas vulneráveis a ataques offline.'
  },
  'wpa3-sae': {
    term: 'WPA3 (SAE / Dragonfly)',
    summary: 'Padrão moderno de segurança Wi-Fi que substitui o PSK de 4 vias do WPA2 por Simultaneous Authentication of Equals (SAE).',
    details:
      'O handshake Dragonfly impede ataques de dicionário offline a partir de capturas passivas e garante Forward Secrecy por sessão, além de tornar obrigatório o Protected Management Frames (PMF).'
  },
  'arp-dns-spoofing': {
    term: 'ARP Spoofing & DNS Poisoning',
    summary: 'Ataques de falsificação que redirecionam tráfego na LAN (ARP) ou na resolução de nomes (DNS) para interceptação MitM.',
    details:
      'No ARP spoofing, respostas gratuitas associam o IP do gateway ao MAC do atacante na rede local. No DNS poisoning, registros forjados contaminam o cache do resolvedor; mitigações incluem DAI, portas confiáveis e DNSSEC.'
  },
  'osi-vs-tcpip': {
    term: 'Modelo OSI vs Arquitetura TCP/IP',
    summary: 'Modelo conceitual de 7 camadas (OSI) comparado à pilha prática de 4 camadas da Internet (TCP/IP).',
    details:
      'O OSI separa Sessão, Apresentação e Aplicação, úteis para diagnóstico didático de protocolos e equipamentos (L2 switch, L3 roteador, L7 proxy). A arquitetura TCP/IP consolida essas camadas superiores em Aplicação e foca na interoperabilidade fim a fim.'
  },
  'ospf-vs-bgp': {
    term: 'OSPF vs BGP',
    summary: 'Protocolo de roteamento interno link-state (OSPF) versus protocolo de roteamento externo path-vector entre Sistemas Autônomos (BGP).',
    details:
      'O OSPF calcula caminhos mais curtos (Dijkstra) dentro de um mesmo AS com convergência rápida baseada em custo de enlace. O BGP troca prefixos entre operadoras e provedores na Internet guiado por políticas de AS-PATH.'
  },
  'sctp-protocol': {
    term: 'SCTP (Stream Control Transmission Protocol)',
    summary: 'Protocolo de transporte orientado a mensagens que combina confiabilidade do TCP com multi-streaming e multi-homing nativos.',
    details:
      'Diferente do TCP, evita head-of-line blocking entre fluxos independentes dentro da mesma associação e permite failover automático entre múltiplos endereços IP do mesmo host, sendo comum em sinalização de telecom.'
  },
  'smtp-imap-pop3': {
    term: 'SMTP, IMAP & POP3',
    summary: 'Protocolos clássicos de correio eletrônico: envio/encaminhamento (SMTP) e acesso à caixa postal com sincronização (IMAP) ou download local (POP3).',
    details:
      'O SMTP opera no transporte de mensagens entre clientes e servidores MTA (portas 25/465/587). O IMAP mantém pastas e status sincronizados no servidor para múltiplos dispositivos, enquanto o POP3 baixa e tradicionalmente remove mensagens.'
  },
  'cidr-vlsm': {
    term: 'CIDR & VLSM',
    summary: 'Alocação de endereços IP sem classes rígidas (CIDR) e subdivisão com máscaras de tamanho variável (VLSM).',
    details:
      'O CIDR substituiu as classes A/B/C por prefixos `/n`, permitindo agregação de rotas (supernetting). O VLSM permite fatiar um bloco em sub-redes de tamanhos diferentes conforme a demanda real de hosts (`2^h - 2`).'
  },
  'ipv6-ndp-slaac': {
    term: 'IPv6 NDP & SLAAC',
    summary: 'Descoberta de vizinhos (NDP sobre ICMPv6) substituindo o ARP, e autoconfiguração sem estado (SLAAC).',
    details:
      'No IPv6 não existe broadcast nem ARP; o NDP usa mensagens ICMPv6 Multicast (NS/NA/RS/RA) para resolver MACs e descobrir roteadores. Com SLAAC, o host gera seu próprio endereço `/64` a partir do prefixo anunciado pelo roteador.'
  },
  'vlan-8021q-stp': {
    term: 'VLAN (802.1Q) & Spanning Tree (STP)',
    summary: 'Segmentação lógica de domínios de broadcast na camada 2 (802.1Q) e bloqueio de loops físicos via STP (802.1D/1w).',
    details:
      'O padrão IEEE 802.1Q insere uma tag de 4 bytes (VID de 12 bits) em enlaces Trunk para transportar múltiplas VLANs. O STP elege um Root Bridge e coloca portas redundantes em estado Blocking para evitar tempestades de broadcast.'
  },
  'sdn-mpls-cgnat': {
    term: 'SDN, MPLS & CGNAT (Perícia)',
    summary: 'Separação entre planos de controle e dados (SDN), comutação por rótulos (MPLS) e compartilhamento de IPv4 público (CGNAT).',
    details:
      'O SDN centraliza decisões em um controlador programável (OpenFlow). O MPLS encaminha pacotes por rótulos L2.5 sem consultar tabela IP completa. No CGNAT (`100.64.0.0/10`), a perícia exige IP + Porta de Origem + Timestamp UTC para identificar o assinante.'
  },
  'pqc-ml-kem-dsa': {
    term: 'PQC (ML-KEM, ML-DSA, SLH-DSA)',
    summary: 'Padrões NIST FIPS 203, 204 e 205 de criptografia pós-quântica resistentes ao algoritmo de Shor.',
    details:
      'FIPS 203 (ML-KEM / Kyber) realiza encapsulamento de chaves; FIPS 204 (ML-DSA / Dilithium) e FIPS 205 (SLH-DSA / SPHINCS+) proveem assinaturas digitais resistentes à computação quântica.'
  },
  'hsm-pam': {
    term: 'HSM & PAM',
    summary: 'Custódia física de chaves em hardware (HSM FIPS 140-3) e cofre/proxy de acessos privilegiados Just-in-Time (PAM).',
    details:
      'O HSM gera e protege chaves em hardware tamper-responsive sem expô-las em texto claro. O PAM elimina senhas compartilhadas, aplicando MFA, aprovação JIT e gravação de sessões.'
  },
  'zero-trust-pdp-pep': {
    term: 'Zero Trust (NIST SP 800-207)',
    summary: 'Modelo sem confiança implícita na rede, baseado em verificação contínua via PDP (Policy Engine/Admin) e PEP.',
    details:
      'Cada requisição é avaliada por identidade, postura do dispositivo e contexto antes do PEP liberar o acesso ao recurso específico.'
  },
  'mitre-attack-cti': {
    term: 'MITRE ATT&CK & CTI (STIX/TAXII)',
    summary: 'Matriz de táticas e técnicas adversárias (TTPs) e padrões de troca de inteligência de ameaças (NIST SP 800-150).',
    details:
      'Enquanto IoCs (hashes/IPs) mudam rapidamente, mapear TTPs no MITRE ATT&CK e compartilhar via STIX/TAXII eleva a detecção resiliente no SOC/NDR.'
  },
  'nist-csf-2-ppsi': {
    term: 'NIST CSF 2.0 & PPSI (MGI)',
    summary: 'Framework de cibersegurança em 6 funções (Govern no centro) e Programa de Privacidade e SI da SGD/MGI.',
    details:
      'O CSF 2.0 adicionou a função GOVERN às funções Identify, Protect, Detect, Respond e Recover. O PPSI estrutura diagnóstico e maturidade em órgãos do SISP.'
  },
  'rto-rpo-bia': {
    term: 'BIA, RTO, RPO & MTD',
    summary: 'Métricas de continuidade de negócios (NIST SP 800-34 r1) para perda aceitável de dados (RPO) e tempo de retomada (RTO).',
    details:
      'A BIA identifica processos críticos. O RPO define a janela máxima de perda de dados; o RTO define o tempo máximo de restauração (sempre ≤ MTD).'
  },
  'lgpd-res-15-anpd': {
    term: 'LGPD & Res. CD/ANPD nº 15/2024',
    summary: 'Lei Geral de Proteção de Dados (13.709/2018) e regulamento de comunicação de incidentes à ANPD em 3 dias úteis.',
    details:
      'Estabelece bases legais (Art. 7º e 11), direitos dos titulares, papel do Encarregado (Res. 18/2024) e comunicação de incidentes com risco relevante em até 3 dias úteis.'
  },
  'red-blue-purple-team': {
    term: 'Red Team, Blue Team & Purple Team',
    summary: 'Simulação ofensiva (Red), defesa operacional 24x7 (Blue) e colaboração ataque-defesa em ciclo fechado (Purple).',
    details:
      'O Red Team emula adversários reais para testar pessoas, processos e tecnologia; o Blue Team monitora, detecta e contém no SOC/CSIRT; o Purple Team une ambos em tempo real para validar e calibrar regras de detecção.'
  },
  'bas-breach-simulation': {
    term: 'BAS (Breach and Attack Simulation)',
    summary: 'Simulação automatizada e contínua de ataques e TTPs para testar se alertas de SIEM, EDR e NDR continuam funcionando.',
    details:
      'Plataformas de BAS executam cenários seguros inspirados no MITRE ATT&CK em produção/homologação para detectar regressões de telemetria após mudanças de rede ou regras.'
  },
  'ioc-vs-ttp': {
    term: 'IoC vs TTP (Pirâmide da Dor)',
    summary: 'IoCs são artefatos estáticos (hashes, IPs, domínios) na base da Pirâmide da Dor; TTPs são comportamentos adversários no topo.',
    details:
      'Na Pirâmide da Dor (David Bianco), alterar hashes MD5 ou IPs custa quase nada ao atacante, enquanto mudar TTPs (Tactics, Techniques, and Procedures) impõe alto custo operacional.'
  },
  'ndr-network-detection': {
    term: 'NDR (Network Detection and Response)',
    summary: 'Análise comportamental de tráfego de rede (Leste-Oeste e Norte-Sul) para detectar C2, beaconing e movimento lateral sem agente.',
    details:
      'Recebe cópias de tráfego via SPAN/TAP ou fluxos e identifica anomalias mesmo em ativos legados ou IoT onde não é possível instalar EDR.'
  },
  'csirt-soc': {
    term: 'CSIRT & SOC',
    summary: 'SOC realiza monitoramento contínuo 24x7; CSIRT (Computer Security Incident Response Team) conduz investigação, contenção e recuperação.',
    details:
      'O SOC tria alertas e correlaciona eventos no SIEM; quando um alerta escala para incidente confirmado, o CSIRT assume contenção, coleta forense, erradicação e lições aprendidas.'
  },
  'mttd-mttr': {
    term: 'MTTD & MTTR',
    summary: 'MTTD mede o tempo médio para detectar um comprometimento; MTTR mede o tempo médio para conter e responder ao incidente.',
    details:
      'Exercícios Purple Team e NDR reduzem o MTTD (Mean Time to Detect); playbooks SOAR bem calibrados e CSIRT treinado reduzem o MTTR (Mean Time to Respond).'
  },
  'c2-beaconing': {
    term: 'C2 (Command and Control) & Beaconing',
    summary: 'Canal pelo qual o atacante controla máquinas comprometidas (C2) e sinais periódicos enviados pelo malware ao servidor remoto (beaconing).',
    details:
      'O beaconing ocorre em intervalos regulares (com ou sem jitter) via HTTP/HTTPS ou DNS e é detectado por sensores NDR e logs de proxy/DNS.'
  },
  'apt-threat': {
    term: 'APT (Advanced Persistent Threat)',
    summary: 'Adversário sofisticado e persistente com recursos elevados que mantém acesso furtivo prolongado a alvos estratégicos.',
    details:
      'Campanhas APT combinam engenharia social direcionada, técnicas fileless, movimentação lateral e exfiltração lenta para evadir controles baseados apenas em assinaturas.'
  },
  'isac-tlp': {
    term: 'ISAC & TLP (Traffic Light Protocol)',
    summary: 'ISACs são centros setoriais de troca de CTI (ex.: FS-ISAC); TLP classifica com quem a inteligência pode ser compartilhada.',
    details:
      'O TLP (RED, AMBER+STRICT, AMBER, GREEN, CLEAR) define os limites de distribuição ao compartilhar informações de ameaças conforme o NIST SP 800-150 (2016), após sanitização de PII.'
  },
  'worm-ntp-utc': {
    term: 'WORM, NTP & UTC (NIST SP 800-92)',
    summary: 'Armazenamento imutável (WORM) e sincronização de relógios via NTP em UTC para preservar integridade e cronologia de logs.',
    details:
      'O NIST SP 800-92 (set/2006) recomenda centralizar logs com proteção em trânsito (TLS), sincronização via NTP em UTC e guarda íntegra (assinatura ou mídia WORM — Write Once Read Many).'
  },
  'ja3-ja4': {
    term: 'JA3 / JA4 (TLS Fingerprinting)',
    summary: 'Impressões digitais extraídas dos parâmetros do ClientHello/ServerHello TLS para identificar clientes e malwares mesmo em tráfego cifrado.',
    details:
      'Sem descriptografar o payload, sensores NDR calculam hashes JA3/JA4 a partir de versão TLS, cipher suites e extensões, revelando ferramentas de C2 conhecidas.'
  },
  'nist-sp-800-61-r3': {
    term: 'NIST SP 800-61 Rev. 3 (2025)',
    summary: 'Revisão 3 do guia de resposta a incidentes do NIST (abr/2025), estruturada como Perfil Comunitário das 6 funções do CSF 2.0.',
    details:
      'Substitui a visão isolada de 4 fases da Rev. 2 (2012) integrando Govern, Identify, Protect, Detect, Respond e Recover ao ciclo contínuo de gestão de riscos.'
  },
  'nist-sp-800-150': {
    term: 'NIST SP 800-150 (2016)',
    summary: 'Guia do NIST (out/2016) para compartilhamento de Cyber Threat Intelligence, governança, confiança entre pares e sanitização.',
    details:
      'Define objetivos, papéis, sanitização de dados sensíveis e modelos de troca em redes como ISACs; na prática atual, é combinado com padrões OASIS STIX 2.1 e TAXII 2.1 (jun/2021).'
  },
  'nist-sp-800-92': {
    term: 'NIST SP 800-92 (2006)',
    summary: 'Guia do NIST (set/2006) para gestão segura de logs: geração, transmissão cifrada, sincronização temporal e retenção.',
    details:
      'Estabelece controles para evitar perda ou adulteração de trilhas de auditoria usadas por SIEM, NDR e equipes forenses.'
  },
  'misp-platform': {
    term: 'MISP (Malware Information Sharing Platform)',
    summary: 'Plataforma open-source para coleta, correlação e compartilhamento de IoCs, eventos de ameaça e feeds STIX/TAXII.',
    details:
      'Permite que SOCs e CSIRTs recebam feeds de ISACs, apliquem TLP e exportem indicadores estruturados para SIEM, NDR e firewalls.'
  },
  'dns-sinkhole-rpz': {
    term: 'DNS Sinkhole & RPZ (Response Policy Zone)',
    summary: 'Técnica que redireciona consultas DNS para domínios maliciosos (sinkhole) usando regras de política no resolvedor (RPZ).',
    details:
      'Interrompe canais de C2 baseados em DNS e identifica imediatamente quais hosts internos tentaram resolver o domínio comprometido.'
  },
  'smb-wmi-lateral': {
    term: 'SMB & WMI (Movimento Lateral)',
    summary: 'Protocolos administrativos Windows (SMB para compartilhamentos e WMI para execução remota) frequentemente abusados em movimento lateral.',
    details:
      'Mapeados no MITRE ATT&CK (T1021.002 SMB e T1047 WMI), permitem que atacantes com credenciais válidas executem comandos entre estações e servidores.'
  },
  'krbtgt-tier-0': {
    term: 'KRBTGT & Tier 0 (Active Directory)',
    summary: 'Tier 0 reúne ativos críticos de identidade (Domain Controllers); KRBTGT é a conta cujo segredo assina tickets TGT do Kerberos.',
    details:
      'Se o hash da conta KRBTGT for comprometido (Golden Ticket), exige rotação dupla da senha durante a erradicação para invalidar tickets forjados.'
  },
  'kri-key-risk-indicator': {
    term: 'KRI (Key Risk Indicator)',
    summary: 'Indicador-Chave de Risco usado para alertar a governança quando a exposição a risco se aproxima do limite tolerado.',
    details:
      'Exemplo em Defesa Cibernética: percentual de servidores críticos sem envio de logs ao SIEM ou tempo médio de correção acima da meta definida.'
  },
  'cve-cvss-epss-kev': {
    term: 'CVE, CVSS, EPSS & CISA KEV',
    summary: 'Identificador único de falha (CVE), gravidade técnica (CVSS), probabilidade de exploração em 30 dias (EPSS) e catálogo de falhas já exploradas (CISA KEV).',
    details:
      'Priorização baseada em risco (GAV) combina CVSS com EPSS e CISA KEV para corrigir primeiro o que está sendo ativamente explorado em ativos críticos.'
  },
  'patch-sla-cmdb-cspm': {
    term: 'CMDB, SLA, CSPM & PDCA/SGSI',
    summary: 'Inventário de ativos (CMDB), prazo de remediação (SLA), postura em nuvem (CSPM) e ciclo de melhoria contínua (PDCA) no SGSI.',
    details:
      'O NIST SP 800-40 Rev. 4 (abr/2022) e a ISO/IEC 27001:2022 integram inventário (CMDB), avaliação de risco (NIST SP 800-30 Rev. 1, set/2012) e SLAs de patching.'
  },
  'sast-dast-sca-sbom': {
    term: 'SAST, DAST, SCA & SBOM (DevSecOps)',
    summary: 'Análise estática de código (SAST), teste dinâmico em execução (DAST), composição de dependências (SCA) e inventário de software (SBOM).',
    details:
      'SAST analisa AST/CFG/DFG no código-fonte (ex.: CodeQL, SonarQube); DAST testa a aplicação rodando (ex.: OWASP ZAP); SCA e SBOM rastreiam bibliotecas de terceiros.'
  },
  'nist-ssdf-ai-rmf': {
    term: 'NIST SSDF (800-218 / 800-218A) & AI RMF (AI 100-1)',
    summary: 'Práticas de desenvolvimento seguro (SSDF v1.1, fev/2022; GenAI 800-218A, jul/2024) e gestão de risco de IA (AI RMF 1.0, jan/2023).',
    details:
      'O SSDF organiza práticas em PO, PS, PW e RV; o AI RMF estrutura a governança de IA nas funções GOVERN, MAP, MEASURE e MANAGE frente a riscos de LLM/RAG e OWASP LLM Top 10.'
  },
  'cloud-shared-resp-entra': {
    term: 'NIST 800-145, IaaS/PaaS/SaaS, Entra ID & PIM',
    summary: 'Modelos de serviço em nuvem (IaaS, PaaS, SaaS) com responsabilidade compartilhada e IAM corporativo (SSO, OIDC, SAML, PIM, IMDSv2).',
    details:
      'Em IaaS, PaaS e SaaS, dados e identidades (IAM) permanecem responsabilidade do cliente. Entra ID aplica Conditional Access e elevação Just-in-Time (PIM).'
  },
  'k8s-openshift-scc-ebpf': {
    term: 'NIST 800-190, OpenShift SCC, RBAC, KMS & eBPF',
    summary: 'Segurança de contêineres nas 5 camadas do NIST 800-190 (set/2017): SCC, SELinux, RBAC, Admission Controllers (OPA), KMS no etcd e eBPF (ACS).',
    details:
      'O OpenShift impõe SCC (restricted-v2), RHCOS imutável com SELinux Enforcing, imagens mínimas UBI, controle OPA/Kyverno e detecção de syscalls em runtime via eBPF/ACS.'
  },
  'zero-trust-ad-hardening-terms': {
    term: 'Zero Trust (PDP/PEP/ZTNA) & AD Hardening',
    summary: 'Arquitetura Zero Trust (NIST SP 800-207, ago/2020) com PDP/PEP e endurecimento de AD (NTLM, SPN, TGS, LAPS, WDAC, VBS, TPM, UEFI).',
    details:
      'Inclui níveis de identidade NIST SP 800-63 (IAL, AAL, FAL), defesa contra Kerberoasting (SPN/TGS/RC4) e AS-REP Roasting, além de LAPS, WDAC e VBS/TPM.'
  },
  'crypto-modes-hash-mac': {
    term: 'Cifras Simétricas, Modos (ECB/CBC/CTR/GCM) & HMAC',
    summary: 'AES, TDEA, IDEA, RC4, modos de operação (ECB, CBC, CTR, GCM/GMAC/GHASH/AAD/SIV), padding oracle (POODLE), HMAC e KDF.',
    details:
      'AES-GCM provê AEAD (autenticidade + confidencialidade) com nonce/IV único. ECB vaza padrões (não é IND-CPA). HMAC-SHA e X3DH garantem integridade e sigilo no Signal.'
  },
  'pki-x509-icp-brasil': {
    term: 'PKI, X.509, CRL/OCSP & ICP-Brasil',
    summary: 'Infraestrutura de Chaves Públicas (AC, AR, EE, CN, SAN), revogação (CRL/LCR, OCSP), RSA (OAEP/PSS), ECC (ECDHE/ECDSA/ES256) e ICP-Brasil.',
    details:
      'Regida no Brasil pela MP 2.200-2/2001 e pelo ITI (ICP-Brasil), seguindo perfis X.509 da RFC 5280 e OCSP da RFC 6960.'
  },
  'pqc-fips-203-204-205': {
    term: 'Criptografia Pós-Quântica (ML-KEM, ML-DSA, SLH-DSA)',
    summary: 'Padrões NIST FIPS 203, 204 e 205 (13 ago/2024) contra ameaça CRQC/Shor/HNDL: reticulados (MLWE/LWE) e hashes stateless (FORS/WOTS/XMSS/LMS).',
    details:
      'Inclui troca híbrida (X25519MLKEM768), inventário CBOM, mecanismos KEM (RSA-KEM, ML-KEM) e contexto quântico (QFT, BHT, OTS).'
  },
  'hsm-fips-140-3-pam': {
    term: 'HSM (FIPS 140-3), KMIP & Cofres PAM',
    summary: 'Módulos de segurança de hardware (FIPS 140-3, mar/2019; TRNG, NVRAM, JCE, PKCS#11, KMIP) e gestão de acesso privilegiado (PAM, RDP, SSH, DBA).',
    details:
      'HSMs protegem chaves raiz contra adulteração física; plataformas PAM aplicam cofre de senhas, rotação automática, acesso JIT e gravação de sessões.'
  },
  'malware-re-terms': {
    term: 'Análise de Malware, Packers (UPX), YARA & Assembly',
    summary: 'Análise estática/dinâmica (PE, ELF, IAT, OEP, UPX, YARA, SSDEEP, CAPE, AMSI) e engenharia reversa (x86/x64: EAX/RAX, EIP/RIP, ESP/RSP, GDB, IDA).',
    details:
      'Inclui detecção de evasão anti-VM (CPUID), assinatura YARA, fuzzy hashing SSDEEP e instruções Assembly (MOV, CALL, JMP) para localizar o OEP.'
  },
  'forensics-custody-fs': {
    term: 'Forense Digital, Cadeia de Custódia & Sistemas de Arquivos',
    summary: 'NIST SP 800-86 (ago/2006), CPP Arts. 158-A–158-F (Lei 13.964/2019), MFT/ADS/MACB (NTFS/FAT32/EXT4/XFS), Registro (HKCU/HKLM), FBE/TEE e OSINT/LSB.',
    details:
      'Cobre aquisição com write-blocker, preservação de memória volátil e nuvem (EBS/EFS/S3/GCS), esteganografia LSB, sanitização (800-88) e dispositivos móveis (800-101).'
  },
  'ppsi-itil-cis': {
    term: 'PPSI, PNSI, ITIL 4 (SVS/SVC) & CIS Controls',
    summary: 'Programa de Privacidade e SI (PPSI — SGD/MGI/SISP), PNSI (Dec. 9.637/2018), ITIL 4 (SVS, SVC) e CIS Controls v8 (IG1, IG2, IG3).',
    details:
      'Estrutura governança federal (PPSI/PNSI/PNCiber, TCU, BCB), cadeia de valor de serviços (ITIL 4) e grupos de implementação progressiva (IG1 a IG3).'
  },
  'web-apis-compilers': {
    term: 'Web APIs (REST/GraphQL/SOAP), XML/XXE & Tradutores',
    summary: 'HTTP/REST (RFC 9110, GET/POST/PUT/DELETE/HEAD), GraphQL, SOAP/XML/XSD/DTD (XXE), POO/DOM e tradutores (GCC, NASM, GAS, JVM, PVM, V8).',
    details:
      'Cobre semântica HTTP, riscos OWASP API (API1/API4/API8), execução em VMs (JVM/PVM/V8 JIT), linguagens (JS/POO/CRUD) e etapas de compilação/ligação.'
  },
  'db-sqlite-wal-olap': {
    term: 'SGBD, SQLite (WAL/PRAGMA), ARIES & OLAP',
    summary: 'Arquitetura ANSI/SPARC, SQL (DDL/DML/DCL/TCL), ACID/MVCC/BASE, SQLite embarcado (WAL, PRAGMA, VACUUM), ARIES (REDO/UNDO) e OLAP (ROLAP/MOLAP/HOLAP).',
    details:
      'Logs de transação (REDO/UNDO) e modo WAL do SQLite garantem commit atômico e trilha forense; bancos NoSQL usam BASE/BSON e DWs usam OLAP.'
  },
  'ai-ml-dl-pln': {
    term: 'ML, Deep Learning (CNN/RNN/LSTM), PLN/LLMs & XAI',
    summary: 'Aprendizado Supervisionado/Reforço (RL/PPO/RLHF/SFT), CNN/RNN/LSTM/MLP/SVM/PCA/DBSCAN/TF-IDF, explicabilidade (SHAP/LIME) e GPU.',
    details:
      'Inclui métricas e algoritmos clássicos de ML/DL/PLN, ajuste fino (SFT/RLHF) de modelos GPT/LLM e explicabilidade para revisão de decisões (LGPD Art. 20).'
  },
  'tor-onion-routing': {
    term: 'Rede TOR, Onion Routing (.onion v3) & SOCKS5',
    summary: 'Roteamento em cebola em 3 saltos (Guard, Middle, Exit), Hidden Services v3, proxy SOCKS5, E2E, HSTS, PCAP e correlação de tráfego.',
    details:
      'No TOR, cada salto conhece apenas o anterior e o próximo; o Exit Node enxerga tráfego não cifrado (exigindo HTTPS/HSTS E2E), e fluxos WAN/PCAP podem sofrer correlação temporal.'
  },
  'net-def-soc-terms': {
    term: 'NGFW, IDPS (NIDS/NIPS), EPP, PAT & ZTNA',
    summary: 'Firewalls de próxima geração (NGFW/DPI), detecção/prevenção de intrusões (IDPS/NIDS/NIPS), antivírus (EPP/AV), PAT e ZTNA.',
    details:
      'Inclui tradução de portas (PAT), proxies (HTTP/SOCKS), camadas OSI (L3/L4/L4-L7/L7), monitoramento de memória (AMSI) e proteção de perímetro.'
  },
  'net-app-attacks-terms': {
    term: 'Ataques L2/L3/L7: CAM, DAI, BCP 38, CSP, CORS & RPKI',
    summary: 'Tabela CAM, Dynamic ARP Inspection (DAI), Ingress Filtering (BCP 38/uRPF), Content-Security-Policy (CSP), CORS, ORM, RPKI e CDN.',
    details:
      'Cobre defesas contra MAC Flooding (CAM), ARP Spoofing (DAI), IP Spoofing (BCP 38), XSS (CSP), SQLi (ORM) e DDoS (Anycast/CDN).'
  },
  'net-email-ipsec-terms': {
    term: 'IPsec (AH/ESP/NAT-T), DNSSEC (KSK/ZSK/NSEC3) & DMARC',
    summary: 'Protocolos IPsec (AH/ESP/NAT-T/IKE), registros DNSSEC (KSK/ZSK/NSEC/NSEC3/DS/TXT/MX/PTR/CNAME) e relatórios DMARC (RUA/SMTP/S/MIME/PGP).',
    details:
      'Diferencia confidencialidade (ESP/PGP/MIME) de integridade/autenticidade (AH/DNSSEC/DKIM/DMARC), além de portas e limites (10 lookups SPF).'
  },
  'wifi-8021x-terms': {
    term: 'Wi-Fi (WEP/WPA/WPA2/WPA3), 802.1X, EAP-TLS/PEAP & NAC',
    summary: 'Evolução Wi-Fi (WEP RC4/CRC-32/ICV/FMS/PTW, TKIP/MIC, WPA2 AES-CCMP, WPA3 SAE/GCMP-256/PMF/OWE), 802.1X (AP/RADIUS/FQDN) e NAC.',
    details:
      'Cobre métodos EAP (EAP-TLS, PEAP, EAP-TTLS), ocultação de SSID, proteção de quadros de gerenciamento (PMF) e controle contextual (NAC/BYOD).'
  },
  'coesao-referencial-fgv': {
    term: 'Coesão Referencial (Anáfora, Catáfora, Dêixis & Elipse)',
    summary: 'Mecanismos de retomada (anáfora), antecipação (catáfora), referência situacional (dêixis), omissão recuperável (elipse) e hiperonímia.',
    details:
      'Garantem continuidade semântica sem ambiguidade ou repetição excessiva: esse retoma (anáfora), este antecipa (catáfora) ou aponta o mais próximo, e aquele aponta o mais distante.'
  },
  'conectores-logicos-fgv': {
    term: 'Conectores Lógicos (Causa × Explicação / Concessão × Adversidade)',
    summary: 'Relações lógicas entre orações coordenadas e subordinadas e regras de comutação com manutenção de sentido na FGV.',
    details:
      'Distingue causa (motivo real) de explicação (justificativa da fala), consequência (efeito) de conclusão (dedução) e adversidade (indicativo) de concessão (subjuntivo).'
  },
  'ortografia-termos-oracao': {
    term: 'Acordo Ortográfico & Termos da Oração (OD, OI, CN, AA)',
    summary: 'Regras de acentuação e hífen vigentes, classes de palavras e distinção entre Objeto Direto/Indireto, Complemento Nominal (CN) e Adjunto Adnominal (AA).',
    details:
      'CN completa nome abstrato com sentido paciente; AA determina ou age junto ao substantivo. O verbo haver (= existir) é impessoal no singular.'
  },
  'periodo-composto-paralelismo': {
    term: 'Período Composto, Adjetivas & Paralelismo (ISSO / o qual)',
    summary: 'Coordenação vs subordinação (substantivas, adjetivas restritivas/explicativas, adverbiais), orações reduzidas e paralelismo sintático.',
    details:
      'Adjetiva sem vírgula restringe parte do conjunto; com vírgulas explica todo o conjunto. Paralelismo exige simetria formal nos termos coordenados.'
  },
  'pontuacao-verbos-colocacao': {
    term: 'Pontuação, Correlação Verbal & Colocação Pronominal',
    summary: 'Vírgula sintática, correlação entre tempos do subjuntivo e indicativo e regras de próclise, mesóclise e ênclise.',
    details:
      'Nunca se separa sujeito de verbo por vírgula única. Palavras atrativas exigem próclise, mas vírgula após advérbio anteposto pede ênclise.'
  },
  'concordancia-regencia-crase-fgv': {
    term: 'Concordância (PA × IIS), Regência & Crase',
    summary: 'Distinção entre Partícula Apassivadora (VTD + SE) e Índice de Indeterminação (VTI/VI/VL + SE), regência com relativos e crase.',
    details:
      'VTD + SE concorda com o sujeito paciente; VTI/VI + SE fica sempre na 3ª pessoa do singular. Crase funde preposição a + artigo a(s) ou aquele(a).'
  },
  'semantica-figuras-reescrita-fgv': {
    term: 'Semântica Vocabular, Figuras & Reescrita FGV',
    summary: 'Denotação vs conotação, polissemia, parônimos (ratificar/retificar), figuras (metáfora, metonímia, zeugma, silepse) e reescrita.',
    details:
      'Avalia equivalência semântica em voz passiva, discurso indireto e eliminação de ambiguidade e pleonasmos viciosos.'
  },
  'tipologia-falacias-fgv': {
    term: 'Tipologia Textual, Lógica Argumentativa & Falácias',
    summary: 'Tipos (narração, descrição, dissertação, injunção), dedução vs indução, silogismo, entimema e falácias (falsa causa, falso dilema, ad hominem).',
    details:
      'Orienta a leitura crítica FGV evitando erros de extrapolação, redução e contradição frente ao texto-base.'
  }
};
