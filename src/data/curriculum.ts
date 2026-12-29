export type LessonStatus = 'published' | 'coming-soon';
export type Difficulty = 'Intermediate' | 'Advanced';

export interface ModuleMeta {
  id: string;
  number: string;
  title: string;
  shortTitle: string;
  color: string;
  description: string;
}

export interface LessonMeta {
  slug: string;
  moduleId: string;
  order: number;
  title: string;
  subtitle: string;
  duration: string;
  difficulty: Difficulty;
  stepCount: number;
  status: LessonStatus;
  objectives: string[];
  tags: string[];
}

export const MODULES: ModuleMeta[] = [
  {
    id: 'foundations',
    number: '01',
    title: 'Foundations & Traffic',
    shortTitle: 'Foundations',
    color: '#c9934a',
    description: 'Requirements, latency percentiles, estimation, SLIs/SLOs, load balancing, and traffic protection.'
  },
  {
    id: 'code-design',
    number: '02',
    title: 'Code Design',
    shortTitle: 'Code Design',
    color: '#3e9e56',
    description: 'SOLID in production Java, tactical design patterns, clean/hexagonal boundaries, and DDD.'
  },
  {
    id: 'data-storage',
    number: '03',
    title: 'Data & Storage',
    shortTitle: 'Data',
    color: '#7c63d0',
    description: 'B-Trees vs LSM, transactions and isolation, replication, sharding, consistent hashing, and Redis caching.'
  },
  {
    id: 'databases-analytics',
    number: '04',
    title: 'Databases & Data Architectures',
    shortTitle: 'Databases',
    color: '#5b7cfa',
    description: 'ER/EER modeling, normalization (1NF–5NF), deep-dive SQL, dimensional DW/OLAP, Data Lake & Lakehouse, ETL/ELT, Lambda, Kappa, and Medallion.'
  },
  {
    id: 'distributed-systems',
    number: '05',
    title: 'Distributed Systems',
    shortTitle: 'Distributed',
    color: '#d97736',
    description: 'CAP & PACELC, consistency models, idempotency, Raft consensus, and distributed locks with fencing.'
  },
  {
    id: 'messaging',
    number: '06',
    title: 'Messaging & Events',
    shortTitle: 'Messaging',
    color: '#2d88cc',
    description: 'Queues vs Kafka logs, delivery guarantees, transactional outbox, sagas with Zeebe/Kafka, CQRS, and event sourcing.'
  },
  {
    id: 'resilience',
    number: '07',
    title: 'Resilience & Operations',
    shortTitle: 'Resilience',
    color: '#259485',
    description: 'Timeouts, retries with jitter, circuit breakers, bulkheads, and production observability.'
  },
  {
    id: 'security',
    number: '08',
    title: 'Security',
    shortTitle: 'Security',
    color: '#c94c76',
    description: 'OAuth 2.0 & OIDC, JWT lifecycle security, TLS/mTLS, and API security hardening.'
  },
  {
    id: 'devops-mlops',
    number: '09',
    title: 'DevOps, DevSecOps & MLOps',
    shortTitle: 'DevOps & MLOps',
    color: '#0ea5e9',
    description: 'CI/CD & GitOps, Kubernetes scheduling & autoscaling, supply-chain security, and end-to-end ML model lifecycle.'
  },
  {
    id: 'case-studies',
    number: '10',
    title: 'Case Studies',
    shortTitle: 'Case Studies',
    color: '#637187',
    description: 'End-to-end interview architectures: URL shortener, chat, news feed, instant payments, and medical scheduling.'
  },
  {
    id: 'networking',
    number: '11',
    title: 'Redes & Protocolos',
    shortTitle: 'Redes',
    color: '#0d9488',
    description: 'Modelos OSI e TCP/IP, arquiteturas cliente-servidor e P2P, protocolos de transporte, roteamento e aplicação.'
  },
  {
    id: 'cyber-defense-ops',
    number: '12',
    title: 'Riscos, Defesa Cibernética & Incidentes',
    shortTitle: 'Defesa Cibernética',
    color: '#dc2626',
    description: 'GAV, NIST 800-30/40/61/150/218, MITRE ATT&CK, CTI, NDR, AppSec/IA (AI RMF) e Cloud/OpenShift.'
  },
  {
    id: 'identity-crypto-pqc',
    number: '13',
    title: 'Identidades, Zero Trust, Criptografia & PQC',
    shortTitle: 'Zero Trust & PQC',
    color: '#9333ea',
    description: 'Zero Trust (NIST 800-207), Active Directory, Hardening Windows/RHEL, Criptografia Clássica, PQC (FIPS 203-205), HSM e PAM.'
  },
  {
    id: 'forensics-malware-os',
    number: '14',
    title: 'Forense Digital, Malware & Sistemas Operacionais',
    shortTitle: 'Forense & Malware',
    color: '#d97706',
    description: 'Análise de malware, engenharia reversa, cadeia de custódia, NIST 800-86/88/101, sistemas de arquivos e recuperação.'
  },
  {
    id: 'governance-lgpd-ppsi',
    number: '15',
    title: 'Governança, Continuidade, PPSI & LGPD',
    shortTitle: 'Governança & LGPD',
    color: '#0284c7',
    description: 'NIST 800-53/34/161, CSF 2.0, PPSI/MGI, ITIL 4, LGPD, Resoluções ANPD, Marco Civil e ECA Digital.'
  },
  {
    id: 'anpd-core-foundations',
    number: '16',
    title: 'Software, Bancos de Dados, IA & Anonimato (ANPD)',
    shortTitle: 'Software, IA & TOR',
    color: '#4f46e5',
    description: 'Dev Web/APIs, C/Java/JS/Python, Tradutores, SQLite/Logs/NoSQL/OLAP, ML/DL/PLN/LLMs e Redes TOR.'
  },
  {
    id: 'fgv-portuguese',
    number: '17',
    title: 'Língua Portuguesa (BACEN 2026 — Banca FGV)',
    shortTitle: 'Português FGV',
    color: '#0d9488',
    description: 'Coesão, conectores lógicos, semântica, reescrita, norma culta (Celso Cunha) e argumentação/interpretação FGV (Othon M. Garcia).'
  }
];

export const LESSONS: LessonMeta[] = [
  // 01. Foundations & Traffic
  {
    slug: 'requirements-constraints',
    moduleId: 'foundations',
    order: 1,
    title: 'Requirements & Constraints',
    subtitle: 'Translate vague product prompts into concrete functional and non-functional targets.',
    duration: '10 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Separate functional scope from non-functional constraints', 'Spot hidden consistency and latency drivers early'],
    tags: ['interview', 'requirements', 'nfr']
  },
  {
    slug: 'latency-throughput',
    moduleId: 'foundations',
    order: 2,
    title: 'Latency, Throughput & Percentiles',
    subtitle: 'Why averages lie, how queuing bends tail latency, and Little’s Law in practice.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Read p50, p95, and p99 tail latency curves', 'Understand fan-out tail amplification'],
    tags: ['p99', 'throughput', 'queuing']
  },
  {
    slug: 'estimation',
    moduleId: 'foundations',
    order: 3,
    title: 'Back-of-Envelope Estimation',
    subtitle: 'Turn DAU and payload sizes into QPS, storage, bandwidth, and fleet estimates in two minutes.',
    duration: '10 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Convert peak traffic and read/write ratios to server counts', 'Size memory caches and disk retention quickly'],
    tags: ['qps', 'capacity', 'math']
  },
  {
    slug: 'sli-slo',
    moduleId: 'foundations',
    order: 4,
    title: 'SLIs, SLOs & Error Budgets',
    subtitle: 'Measure reliability the way users experience it and pace releases with error budgets.',
    duration: '10 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Define actionable SLIs from request logs', 'Calculate composite availability across dependencies'],
    tags: ['sre', 'availability', 'slo']
  },
  {
    slug: 'load-balancing',
    moduleId: 'foundations',
    order: 5,
    title: 'Load Balancing',
    subtitle: 'One front door for a fleet of servers — routing rules, health checks, failover, and zero-downtime deploys.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 12,
    status: 'published',
    objectives: [
      'Why horizontal scaling fails without a traffic distributor',
      'Round robin vs least connections under uneven workloads',
      'Active health checks that isolate dead nodes automatically',
      'Eliminating the load balancer as a single point of failure',
      'L7 path routing and zero-downtime connection draining'
    ],
    tags: ['load-balancer', 'l4', 'l7', 'health-check', 'failover', 'spring-boot']
  },
  {
    slug: 'rate-limiting',
    moduleId: 'foundations',
    order: 6,
    title: 'Rate Limiting & Load Shedding',
    subtitle: 'Protect downstream capacity with token buckets, sliding windows in Redis, and priority shedding.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Compare token bucket, leaky bucket, and sliding window counters', 'Enforce distributed limits atomically in Redis'],
    tags: ['redis', 'rate-limit', 'throttling']
  },

  // 02. Code Design
  {
    slug: 'solid-principles',
    moduleId: 'code-design',
    order: 1,
    title: 'SOLID in Production Java',
    subtitle: 'Preventing brittle service layers and god classes in evolving Spring Boot codebases.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Spot OCP and DIP violations in service orchestration', 'Design narrow cohesive ports'],
    tags: ['java', 'solid', 'refactoring']
  },
  {
    slug: 'design-patterns',
    moduleId: 'code-design',
    order: 2,
    title: 'Tactical Design Patterns',
    subtitle: 'Strategy, Decorator, Factory, and Observer patterns applied to payment routing and middleware.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Replace sprawling conditionals with composable strategies', 'Layer cross-cutting resilience with decorators'],
    tags: ['patterns', 'java', 'spring']
  },
  {
    slug: 'clean-hexagonal',
    moduleId: 'code-design',
    order: 3,
    title: 'Clean & Hexagonal Architecture',
    subtitle: 'Isolate domain rules from Spring, JPA, Kafka, and HTTP adapters using ports and adapters.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Invert infrastructure dependencies cleanly', 'Keep unit tests fast without booting the Spring context'],
    tags: ['hexagonal', 'ports-adapters', 'spring-boot']
  },
  {
    slug: 'ddd',
    moduleId: 'code-design',
    order: 4,
    title: 'Domain-Driven Design',
    subtitle: 'Draw bounded contexts, enforce invariants inside aggregates, and integrate via domain events.',
    duration: '14 min',
    difficulty: 'Advanced',
    stepCount: 10,
    status: 'published',
    objectives: ['Size aggregates around true transactional invariants', 'Protect contexts with anti-corruption layers'],
    tags: ['ddd', 'aggregates', 'bounded-context']
  },

  // 03. Data & Storage
  {
    slug: 'indexing',
    moduleId: 'data-storage',
    order: 1,
    title: 'Storage Engines & Indexing',
    subtitle: 'How B-Trees, LSM-Trees, composite indexes, and covering scans decide query latency.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 11,
    status: 'published',
    objectives: ['Compare B-Tree read predictability vs LSM write throughput', 'Design leftmost-prefix composite indexes'],
    tags: ['postgres', 'btree', 'lsm', 'indexes']
  },
  {
    slug: 'transactions-isolation',
    moduleId: 'data-storage',
    order: 2,
    title: 'Transactions & Isolation Levels',
    subtitle: 'Dirty reads, phantom reads, write skew, MVCC snapshots, and optimistic vs pessimistic locking.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: ['Trace anomalies across Read Committed, Repeatable Read, and Serializable', 'Prevent double-spend write skew'],
    tags: ['acid', 'mvcc', 'isolation', 'locks']
  },
  {
    slug: 'replication',
    moduleId: 'data-storage',
    order: 3,
    title: 'Replication & Failover',
    subtitle: 'Single-leader sync vs async replication, replication lag anomalies, and split-brain failover.',
    duration: '13 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Handle read-your-own-writes under replica lag', 'Understand leader promotion and stale leader fencing'],
    tags: ['replication', 'postgres', 'failover']
  },
  {
    slug: 'sharding',
    moduleId: 'data-storage',
    order: 4,
    title: 'Sharding & Consistent Hashing',
    subtitle: 'Split datasets across nodes without hot shards, painful resharding, or cross-shard joins.',
    duration: '14 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: ['Choose shard keys that avoid celebrity hotspots', 'Rebalance partitions with virtual nodes on a hash ring'],
    tags: ['sharding', 'partitioning', 'consistent-hashing']
  },
  {
    slug: 'caching',
    moduleId: 'data-storage',
    order: 5,
    title: 'Caching & Redis Patterns',
    subtitle: 'Cache-aside, hit-rate math, invalidation, eviction, stampede protection, and Bloom filters.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 12,
    status: 'published',
    objectives: [
      'Quantify hit-rate impact on tail latency and DB CPU',
      'Compare cache-aside, invalidation, and eviction trade-offs',
      'Prevent cache stampedes and missing-key penetration'
    ],
    tags: ['redis', 'caching', 'stampede', 'bloom-filter']
  },

  // 04. Databases & Data Architectures
  {
    slug: 'relational-modeling-er',
    moduleId: 'databases-analytics',
    order: 1,
    title: 'Relational Model & ER/EER Modeling',
    subtitle: 'ANSI/SPARC three-schema levels, entities, attributes, cardinalities, EER specialization, keys, ER-to-relational mapping, and integrity rules.',
    duration: '15 min',
    difficulty: 'Intermediate',
    stepCount: 11,
    status: 'published',
    objectives: [
      'Distinguish strong vs weak entities, attribute kinds, cardinality, and participation',
      'Apply ER/EER-to-relational mapping rules including N:M tables and inheritance strategies',
      'Enforce domain, entity, and referential integrity actions and read relational algebra operators'
    ],
    tags: ['er-model', 'eer', 'relational', 'keys', 'integrity', 'algebra']
  },
  {
    slug: 'normalization',
    moduleId: 'databases-analytics',
    order: 2,
    title: 'Normalization & Normal Forms (1NF–5NF)',
    subtitle: 'Eliminate insertion, update, and deletion anomalies using functional dependencies, 1NF through 5NF/BCNF, and controlled denormalization.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: [
      'Spot partial, transitive, and multivalued functional dependencies that cause anomalies',
      'Decompose tables cleanly through 1NF, 2NF, 3NF, BCNF, 4NF, and 5NF',
      'Weigh write-anomaly elimination against join cost and controlled denormalization'
    ],
    tags: ['normalization', '1nf', '2nf', '3nf', 'bcnf', 'functional-dependency']
  },
  {
    slug: 'sql-fundamentals-joins',
    moduleId: 'databases-analytics',
    order: 3,
    title: 'SQL: DDL, DML, JOINs & 3-Valued Logic',
    subtitle: 'Logical execution order, DELETE vs TRUNCATE vs DROP, NULL 3VL traps, every JOIN type, GROUP BY/HAVING/ROLLUP/CUBE, DCL, and TCL.',
    duration: '16 min',
    difficulty: 'Intermediate',
    stepCount: 11,
    status: 'published',
    objectives: [
      'Trace SQL logical execution order and avoid WHERE vs ON traps on OUTER JOINs',
      'Reason accurately about NULL and three-valued logic in filters and aggregations',
      'Use ROLLUP, CUBE, GROUPING SETS, DCL grants, and TCL savepoints safely'
    ],
    tags: ['sql', 'ddl', 'dml', 'joins', 'null', '3vl', 'aggregations']
  },
  {
    slug: 'sql-advanced-analytics',
    moduleId: 'databases-analytics',
    order: 4,
    title: 'Advanced SQL: Subqueries, CTEs & Windows',
    subtitle: 'Correlated subqueries, NOT IN with NULL traps, set operators, recursive CTEs, window functions, frames, MERGE, views, and triggers.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: [
      'Replace fragile NOT IN (NULL) subqueries with NOT EXISTS or anti-joins',
      'Write recursive CTEs for hierarchies and compare UNION, INTERSECT, and EXCEPT',
      'Build rankings and running metrics with window functions, partitions, and ROWS/RANGE frames'
    ],
    tags: ['sql', 'cte', 'window-functions', 'subqueries', 'set-ops', 'views']
  },
  {
    slug: 'dimensional-modeling-dw',
    moduleId: 'databases-analytics',
    order: 5,
    title: 'Multidimensional Modeling & Data Warehouse',
    subtitle: 'OLTP vs OLAP, Inmon vs Kimball, facts & dimensions, Star/Snowflake/Galaxy schemas, SCD types 0–6, OLAP cube operations, and ROLAP/MOLAP/HOLAP.',
    duration: '16 min',
    difficulty: 'Intermediate',
    stepCount: 11,
    status: 'published',
    objectives: [
      'Contrast OLTP vs OLAP and Inmon top-down vs Kimball bottom-up architectures',
      'Choose fact granularity, additive kinds, dimension roles, and Star/Snowflake/Galaxy schemas',
      'Track historical changes with SCD types 0–6 and apply OLAP slice, dice, roll-up, drill-down, and pivot'
    ],
    tags: ['dw', 'olap', 'star-schema', 'snowflake', 'scd', 'kimball', 'inmon']
  },
  {
    slug: 'data-lake-lakehouse',
    moduleId: 'databases-analytics',
    order: 6,
    title: 'Data Warehouse, Data Lake & Lakehouse',
    subtitle: 'Schema-on-write vs schema-on-read, preventing data swamps, Parquet/ORC, and open table formats (Delta Lake, Iceberg, Hudi) plus Data Mesh/Fabric.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: [
      'Compare Data Warehouse, Data Lake, and Lakehouse across schema, governance, cost, and workloads',
      'Explain how Parquet/ORC and Delta Lake/Iceberg/Hudi add ACID and time travel over object storage',
      'Prevent data swamps and contrast Data Mesh and Data Fabric organizational patterns'
    ],
    tags: ['data-lake', 'lakehouse', 'delta-lake', 'iceberg', 'parquet', 'data-mesh']
  },
  {
    slug: 'data-pipelines-architectures',
    moduleId: 'databases-analytics',
    order: 7,
    title: 'ETL vs ELT, Lambda, Kappa & Medallion',
    subtitle: 'Batch, micro-batch, CDC, and streaming pipelines — contrasting ETL/ELT, Lambda vs Kappa reprocessing, and Bronze/Silver/Gold layers.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 12,
    status: 'published',
    objectives: [
      'Decide between ETL, ELT, CDC, and Reverse ETL based on compliance, compute, and freshness',
      'Compare Lambda (Batch + Speed + Serving) against Kappa (single stream + log replay)',
      'Design Bronze, Silver, and Gold medallion layers with quality gates, idempotency, and lineage'
    ],
    tags: ['etl', 'elt', 'lambda', 'kappa', 'medallion', 'bronze-silver-gold', 'cdc']
  },

  // 05. Distributed Systems
  {
    slug: 'cap-pacelc',
    moduleId: 'distributed-systems',
    order: 1,
    title: 'CAP & PACELC Theorems',
    subtitle: 'What really happens during a network partition — and the latency vs consistency trade-off in normal operation.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Frame CAP around concrete network splits', 'Use PACELC to evaluate steady-state latency trade-offs'],
    tags: ['cap', 'pacelc', 'partitions']
  },
  {
    slug: 'consistency-models',
    moduleId: 'distributed-systems',
    order: 2,
    title: 'Consistency Models',
    subtitle: 'From linearizability and causal consistency to eventual consistency and quorum reads/writes.',
    duration: '14 min',
    difficulty: 'Advanced',
    stepCount: 10,
    status: 'published',
    objectives: ['Distinguish linearizable vs sequential vs causal guarantees', 'Reason about W + R > N quorums'],
    tags: ['linearizability', 'quorum', 'eventual']
  },
  {
    slug: 'idempotency',
    moduleId: 'distributed-systems',
    order: 3,
    title: 'Idempotency & Deduplication',
    subtitle: 'Make retries safe across payment APIs and Kafka consumers using idempotency keys and state machines.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Implement atomic idempotency keys in Postgres/Redis', 'Handle concurrent duplicate requests in flight'],
    tags: ['idempotency', 'payments', 'retries']
  },
  {
    slug: 'consensus',
    moduleId: 'distributed-systems',
    order: 4,
    title: 'Consensus & Leader Election',
    subtitle: 'How Raft elects leaders, replicates logs, and survives split votes and network partitions.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: ['Walk through Raft terms, heartbeats, and majority quorums', 'Understand why consensus requires 2f + 1 nodes'],
    tags: ['raft', 'consensus', 'leader-election']
  },
  {
    slug: 'distributed-locks',
    moduleId: 'distributed-systems',
    order: 5,
    title: 'Distributed Locks & Fencing Tokens',
    subtitle: 'Why naive Redis SETNX locks fail under GC pauses — and how monotonic fencing tokens protect storage.',
    duration: '13 min',
    difficulty: 'Advanced',
    stepCount: 10,
    status: 'published',
    objectives: ['Spot TTL expiry and GC pause race conditions', 'Enforce fencing tokens on the backing datastore'],
    tags: ['redis', 'locks', 'fencing']
  },

  // 06. Messaging & Events
  {
    slug: 'queues-vs-logs',
    moduleId: 'messaging',
    order: 1,
    title: 'Queues vs Append-Only Logs',
    subtitle: 'Point-to-point competing consumers versus replayable partitioned event streams.',
    duration: '11 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Pick between work queues and event logs', 'Understand consumer decoupling and replay'],
    tags: ['queues', 'pubsub', 'async']
  },
  {
    slug: 'kafka-internals',
    moduleId: 'messaging',
    order: 2,
    title: 'Apache Kafka Internals',
    subtitle: 'Partitions, ordering keys, consumer groups, rebalances, ISR replication, and offset commits.',
    duration: '15 min',
    difficulty: 'Intermediate',
    stepCount: 12,
    status: 'published',
    objectives: ['Map partition keys to ordering and parallelism', 'Tune acks=all, min.insync.replicas, and consumer commits'],
    tags: ['kafka', 'partitions', 'spring-kafka']
  },
  {
    slug: 'delivery-guarantees',
    moduleId: 'messaging',
    order: 3,
    title: 'Delivery Guarantees & Backpressure',
    subtitle: 'At-most-once, at-least-once, effective exactly-once, poison pills, DLQs, and consumer lag.',
    duration: '13 min',
    difficulty: 'Advanced',
    stepCount: 10,
    status: 'published',
    objectives: ['Combine at-least-once delivery with idempotent consumers', 'Isolate poison messages with non-blocking retry topics'],
    tags: ['kafka', 'dlq', 'exactly-once']
  },
  {
    slug: 'outbox-pattern',
    moduleId: 'messaging',
    order: 4,
    title: 'Transactional Outbox Pattern',
    subtitle: 'Eliminate dual-write bugs between Postgres and Kafka using an outbox table and Debezium CDC.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['See why DB commit + Kafka publish breaks atomicity', 'Compare polling publisher vs log-based CDC'],
    tags: ['outbox', 'cdc', 'kafka', 'postgres']
  },
  {
    slug: 'saga',
    moduleId: 'messaging',
    order: 5,
    title: 'Saga Pattern & Distributed Workflows',
    subtitle: 'Coordinate multi-service transactions with compensations — comparing Camunda/Zeebe orchestration and Kafka choreography.',
    duration: '14 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: [
      'Why 2PC blocks across microservices',
      'Orchestration (Zeebe/Camunda) vs Choreography (Kafka)',
      'Compensating actions, semantic locks, and unknown timeout recovery'
    ],
    tags: ['saga', 'camunda', 'zeebe', 'kafka', 'distributed-tx']
  },
  {
    slug: 'cqrs-event-sourcing',
    moduleId: 'messaging',
    order: 6,
    title: 'CQRS & Event Sourcing',
    subtitle: 'Separate write invariants from read projections and rebuild state from immutable event streams.',
    duration: '14 min',
    difficulty: 'Advanced',
    stepCount: 10,
    status: 'published',
    objectives: ['Decouple read models with asynchronous projections', 'Manage snapshots, schema evolution, and eventual UI consistency'],
    tags: ['cqrs', 'event-sourcing', 'projections']
  },

  // 07. Resilience & Operations
  {
    slug: 'retries-jitter',
    moduleId: 'resilience',
    order: 1,
    title: 'Timeouts, Retries & Jitter',
    subtitle: 'Stop retry storms from turning minor brownouts into full cascading outages.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Budget end-to-end deadlines across service hops', 'Break synchronized retry spikes with full jitter'],
    tags: ['retries', 'timeouts', 'jitter']
  },
  {
    slug: 'circuit-breaker',
    moduleId: 'resilience',
    order: 2,
    title: 'Circuit Breaker Pattern',
    subtitle: 'Fail fast when a dependency degrades, probe recovery in half-open state, and serve graceful fallbacks.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Trace Closed → Open → Half-Open transitions', 'Configure Resilience4j sliding windows safely'],
    tags: ['circuit-breaker', 'resilience4j', 'spring-boot']
  },
  {
    slug: 'bulkhead',
    moduleId: 'resilience',
    order: 3,
    title: 'Bulkhead & Fault Isolation',
    subtitle: 'Partition thread pools, connection pools, and queues so one slow partner cannot starve the whole JVM.',
    duration: '11 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Isolate slow downstream calls with bounded thread/semaphore pools', 'Prevent HikariCP pool exhaustion'],
    tags: ['bulkhead', 'jvm', 'isolation']
  },
  {
    slug: 'observability',
    moduleId: 'resilience',
    order: 4,
    title: 'Observability: Logs, Metrics & Traces',
    subtitle: 'Correlate Spring Boot requests across Kafka and Redis with OpenTelemetry trace context and RED metrics.',
    duration: '13 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Propagate W3C traceparent across HTTP and Kafka headers', 'Avoid high-cardinality metric explosions'],
    tags: ['opentelemetry', 'tracing', 'metrics']
  },

  // 08. Security
  {
    slug: 'oauth2-oidc',
    moduleId: 'security',
    order: 1,
    title: 'OAuth 2.0 & OIDC Flows',
    subtitle: 'Authorization Code + PKCE, client credentials for service-to-service calls, and token boundaries.',
    duration: '13 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: ['Trace Authorization Code with PKCE step by step', 'Separate authentication (ID token) from authorization (Access token)'],
    tags: ['oauth2', 'oidc', 'pkce', 'security']
  },
  {
    slug: 'jwt-security',
    moduleId: 'security',
    order: 2,
    title: 'JWT & Token Lifecycle Security',
    subtitle: 'Asymmetric JWKS verification, short-lived access tokens, refresh token rotation, and revocation.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Validate iss, aud, exp, and key rotation via JWKS', 'Handle instant logout and compromised refresh tokens'],
    tags: ['jwt', 'jwks', 'spring-security']
  },
  {
    slug: 'tls-mtls',
    moduleId: 'security',
    order: 3,
    title: 'TLS, mTLS & Transport Security',
    subtitle: 'TLS 1.3 handshake costs, certificate chains, TLS termination vs re-encryption, and mutual TLS.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Follow a TLS 1.3 1-RTT handshake', 'Authenticate microservices mutually with mTLS'],
    tags: ['tls', 'mtls', 'certificates']
  },
  {
    slug: 'api-security',
    moduleId: 'security',
    order: 4,
    title: 'API Security & Zero Trust',
    subtitle: 'Gateway defense-in-depth, BOLA/IDOR prevention, webhook HMAC signatures, and secrets rotation.',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Enforce object-level authorization inside domain services', 'Verify inbound webhooks with constant-time HMAC'],
    tags: ['api-security', 'owasp', 'hmac']
  },
  {
    slug: 'network-defense-soc',
    moduleId: 'security',
    order: 5,
    title: 'Mecanismos e Soluções de Defesa (SOC)',
    subtitle: 'Firewall, IDS e IPS, antivírus, EDR, XDR, SIEM, SOAR, NAT, proxy e VPN em defesa em profundidade.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: [
      'Diferenciar perímetro e rede (Firewall, IDS/IPS, NAT, Proxy, VPN) de proteção de endpoint (AV, EDR, XDR)',
      'Correlacionar eventos e automatizar resposta a incidentes com SIEM e SOAR'
    ],
    tags: ['firewall', 'ids-ips', 'edr', 'xdr', 'siem', 'soar', 'nat', 'proxy', 'vpn']
  },
  {
    slug: 'network-email-security-protocols',
    moduleId: 'security',
    order: 6,
    title: 'Protocolos de Segurança em Redes e E-mail',
    subtitle: 'IPsec (AH, ESP, IKE), DNSSEC para integridade de zonas e tríade anti-spoofing SPF, DKIM e DMARC.',
    duration: '13 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Comparar modos Transporte e Túnel no IPsec e validar cadeias de confiança no DNSSEC',
      'Combinar SPF, DKIM e DMARC para bloquear phishing e spoofing de domínio'
    ],
    tags: ['ipsec', 'dnssec', 'spf', 'dkim', 'dmarc']
  },
  {
    slug: 'wireless-security',
    moduleId: 'security',
    order: 7,
    title: 'Segurança de Redes Sem Fio (Wi-Fi & 802.1X)',
    subtitle: 'Evolução WEP, WPA, WPA2 e WPA3 (SAE), controle de acesso 802.1X/EAP e autenticação baseada em contexto.',
    duration: '13 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Entender por que WEP e WPA/TKIP falharam e como WPA2-AES e WPA3-SAE protegem o enlace',
      'Arquitetar autenticação corporativa com 802.1X, EAP/RADIUS e sinais de contexto'
    ],
    tags: ['wifi', 'wpa3', 'wpa2', 'wep', '802.1x', 'eap', 'radius']
  },
  {
    slug: 'network-app-attacks',
    moduleId: 'security',
    order: 8,
    title: 'Ataques a Redes e Aplicações',
    subtitle: 'DoS/DDoS, botnets, Ping da Morte, UDP/MAC flood, IP/ARP spoofing, DNS poisoning, buffer overflow, SQLi, XSS, phishing e zero-day.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: [
      'Classificar ataques por camada: volumétricos/L2-L4 (DDoS, spoofing, flooding) vs aplicação/memória (SQLi, XSS, buffer overflow)',
      'Mapear controles de mitigação para phishing, DNS poisoning e exploits zero-day'
    ],
    tags: ['ddos', 'botnet', 'spoofing', 'sqli', 'xss', 'buffer-overflow', 'phishing', 'zero-day']
  },

  // 09. DevOps, DevSecOps & MLOps
  {
    slug: 'devops-cicd',
    moduleId: 'devops-mlops',
    order: 1,
    title: 'DevOps, CI/CD & GitOps',
    subtitle: 'Immutable artifacts, GitOps reconciliation, Terraform IaC, Canary vs Blue-Green rollouts, and DORA metrics.',
    duration: '13 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Promote immutable build artifacts through GitOps pull-based reconciliation', 'Compare Rolling, Blue-Green, and Canary rollouts with automated rollback'],
    tags: ['devops', 'cicd', 'gitops', 'canary', 'terraform']
  },
  {
    slug: 'containers-kubernetes',
    moduleId: 'devops-mlops',
    order: 2,
    title: 'Containers, Kubernetes & Autoscaling',
    subtitle: 'Namespaces and cgroups, Pod scheduling, readiness vs liveness probes, HPA/VPA, and zero-downtime draining.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: ['Separate liveness, readiness, and startup probes to avoid cascading restarts', 'Scale workloads safely with HPA, PDBs, and graceful termination'],
    tags: ['kubernetes', 'containers', 'docker', 'hpa', 'probes']
  },
  {
    slug: 'devsecops-supply-chain',
    moduleId: 'devops-mlops',
    order: 3,
    title: 'DevSecOps & Supply Chain Security',
    subtitle: 'Shift-left SAST/SCA, SBOMs, cryptographic image signing (Cosign/SLSA), and admission control with OPA/Kyverno.',
    duration: '13 min',
    difficulty: 'Advanced',
    stepCount: 9,
    status: 'published',
    objectives: ['Enforce provenance with SBOM generation and Cosign signatures', 'Block unsigned or vulnerable images at the cluster boundary via Admission Controllers'],
    tags: ['devsecops', 'sbom', 'slsa', 'cosign', 'opa']
  },
  {
    slug: 'mlops-lifecycle',
    moduleId: 'devops-mlops',
    order: 4,
    title: 'MLOps: Feature Stores, Serving & Drift',
    subtitle: 'Reproducible training pipelines, Model Registry, online vs batch inference, shadow/canary rollouts, and drift detection.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 9,
    status: 'published',
    objectives: ['Prevent training-serving skew with a unified Feature Store', 'Monitor data and concept drift to trigger safe shadow deployments and retraining'],
    tags: ['mlops', 'feature-store', 'model-registry', 'drift', 'inference']
  },

  // 10. Case Studies
  {
    slug: 'case-url-shortener',
    moduleId: 'case-studies',
    order: 1,
    title: 'Design a URL Shortener',
    subtitle: 'Read-heavy redirect architecture, collision-free ID encoding, Redis hot-key caching, and analytics.',
    duration: '15 min',
    difficulty: 'Intermediate',
    stepCount: 11,
    status: 'published',
    objectives: ['Size 100:1 read/write workloads and Base62 key ranges', 'Cache redirects safely and ingest clicks asynchronously'],
    tags: ['case-study', 'url-shortener', 'redis']
  },
  {
    slug: 'case-chat-system',
    moduleId: 'case-studies',
    order: 2,
    title: 'Design a Real-Time Chat System',
    subtitle: 'Stateful WebSocket gateways, presence heartbeats, message ordering, fan-out, and offline sync.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 12,
    status: 'published',
    objectives: ['Route messages across stateful WebSocket servers via Redis/Kafka', 'Handle multi-device read receipts and reconnection gaps'],
    tags: ['case-study', 'websockets', 'chat']
  },
  {
    slug: 'case-news-feed',
    moduleId: 'case-studies',
    order: 3,
    title: 'Design a News Feed',
    subtitle: 'Hybrid fan-out on write vs fan-out on read for celebrity accounts, Redis timelines, and ranking.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: ['Eliminate celebrity write amplification with hybrid fan-out', 'Paginate timelines with stable cursors'],
    tags: ['case-study', 'feed', 'fan-out']
  },
  {
    slug: 'case-instant-payments',
    moduleId: 'case-studies',
    order: 4,
    title: 'Design Instant Payments (Pix-like)',
    subtitle: 'Double-entry ledger, idempotency, Zeebe/Saga settlement, fraud checks, and strict reconciliation.',
    duration: '18 min',
    difficulty: 'Advanced',
    stepCount: 12,
    status: 'published',
    objectives: ['Guarantee zero lost or duplicated money with append-only double-entry ledgers', 'Coordinate clearing house settlement under strict latency SLOs'],
    tags: ['case-study', 'payments', 'pix', 'ledger', 'zeebe']
  },
  {
    slug: 'case-medical-appointments',
    moduleId: 'case-studies',
    order: 5,
    title: 'Design Medical Appointment Scheduling',
    subtitle: 'Preventing double-booked slots, timezone/DST rules, waitlist notifications, and HIPAA-grade auditing.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 11,
    status: 'published',
    objectives: ['Enforce zero double-booking with exclusion constraints and slot reservations', 'Orchestrate reminders, cancellations, and audit trails'],
    tags: ['case-study', 'scheduling', 'postgres', 'locking']
  },

  // 11. Redes & Protocolos
  {
    slug: 'osi-tcpip-architectures',
    moduleId: 'networking',
    order: 1,
    title: 'Arquiteturas e Modelos de Referência',
    subtitle: 'Modelo OSI (7 camadas), arquitetura TCP/IP, encapsulamento de PDUs, modelo cliente-servidor e redes peer-to-peer (P2P).',
    duration: '12 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Mapear as 7 camadas do modelo OSI para as 4 camadas da arquitetura TCP/IP e seus PDUs',
      'Contrastar arquiteturas cliente-servidor centralizadas com redes P2P puras e híbridas'
    ],
    tags: ['osi', 'tcp-ip', 'client-server', 'p2p', 'encapsulation']
  },
  {
    slug: 'core-ip-transport-routing',
    moduleId: 'networking',
    order: 2,
    title: 'Protocolos de Rede, Roteamento e Transporte',
    subtitle: 'IP, ARP, ICMP, DHCP, roteamento OSPF e BGP, e protocolos de transporte TCP, UDP e SCTP.',
    duration: '15 min',
    difficulty: 'Intermediate',
    stepCount: 10,
    status: 'published',
    objectives: [
      'Tracejar resolução de endereços e controle (ARP, DHCP, ICMP, IP) junto ao roteamento OSPF e BGP',
      'Escolher entre TCP, UDP e SCTP considerando confiabilidade, ordenação e multi-homing'
    ],
    tags: ['ip', 'tcp', 'udp', 'sctp', 'arp', 'icmp', 'dhcp', 'ospf', 'bgp']
  },
  {
    slug: 'application-transfer-protocols',
    moduleId: 'networking',
    order: 3,
    title: 'Protocolos de Aplicação, Transferência e E-mail',
    subtitle: 'DNS, HTTP/HTTPS, SSL vs TLS, SSH, FTP vs SFTP e a pilha de correio eletrônico SMTP, IMAP e POP3.',
    duration: '14 min',
    difficulty: 'Intermediate',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Diferenciar transferência segura (HTTPS/TLS, SSH, SFTP) de protocolos legados em texto claro (HTTP, FTP)',
      'Explicar o fluxo completo de envio e leitura de e-mails com SMTP, IMAP e POP3'
    ],
    tags: ['dns', 'http', 'https', 'ssl', 'tls', 'ssh', 'ftp', 'sftp', 'smtp', 'imap', 'pop3']
  },
  {
    slug: 'cebraspe-ipv4-ipv6-subnetting',
    moduleId: 'networking',
    order: 4,
    title: 'Endereçamento IPv4, IPv6, CIDR & Sub-redes (Teoria CEBRASPE)',
    subtitle: 'VLSM, CIDR, cálculo de rede/broadcast/hosts, faixas reservadas, CGNAT, escopos IPv6, SLAAC e NDP.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Calcular sub-redes IPv4 com CIDR/VLSM (rede, broadcast, hosts válidos) e identificar faixas reservadas',
      'Dominar escopos IPv6 (Global, Link-Local, ULA, Multicast), compressão, SLAAC e NDP no padrão CEBRASPE'
    ],
    tags: ['cebraspe', 'ipv4', 'ipv6', 'cidr', 'vlsm', 'ndp', 'slaac', 'cgnat']
  },
  {
    slug: 'cebraspe-l1-l2-switching-vlans',
    moduleId: 'networking',
    order: 5,
    title: 'Camada Física, Enlace, Ethernet, VLANs & STP (Teoria CEBRASPE)',
    subtitle: 'Meios físicos, domínios de colisão/broadcast, Ethernet 802.3, CSMA/CD vs CA, VLAN 802.1Q, STP e LACP.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Separar domínios de colisão e broadcast entre Hub, Switch L2 e Roteador L3',
      'Compreender tagueamento 802.1Q (Access/Trunk), prevenção de loops via STP/RSTP e agregação LACP'
    ],
    tags: ['cebraspe', 'ethernet', '802.1q', 'vlan', 'stp', 'lacp', 'csma']
  },
  {
    slug: 'cebraspe-tcp-ip-headers-qos',
    moduleId: 'networking',
    order: 6,
    title: 'Cabeçalhos IPv4/IPv6, Mecanismos TCP & QoS (Teoria CEBRASPE)',
    subtitle: 'Campos IPv4 vs IPv6, fragmentação DF/MF, flags TCP, TIME_WAIT, RWND/CWND, Slow Start, IntServ vs DiffServ.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Comparar campos críticos dos cabeçalhos IPv4 e IPv6 (checksum, fragmentação, TTL/Hop Limit)',
      'Analisar flags TCP, controle de fluxo/congestionamento e modelos de QoS (IntServ, DiffServ, Shaping, Policing)'
    ],
    tags: ['cebraspe', 'tcp-flags', 'cwnd', 'slow-start', 'ipv4-header', 'ipv6-header', 'qos', 'diffserv']
  },
  {
    slug: 'cebraspe-sdn-mpls-forensics',
    moduleId: 'networking',
    order: 7,
    title: 'SDN, MPLS, NAT/CGNAT & Perícia em Redes (Teoria CEBRASPE)',
    subtitle: 'Rótulos MPLS (L2.5), SDN/OpenFlow, NFV, NAT/PAT/CGNAT e investigação forense com PCAP e NetFlow.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 9,
    status: 'published',
    objectives: [
      'Explicar encaminhamento por rótulos MPLS e separação Control/Data Plane em SDN e NFV',
      'Aplicar correlação forense de logs atrás de CGNAT (IP+Porta+UTC) e distinguir PCAP de NetFlow'
    ],
    tags: ['cebraspe', 'sdn', 'openflow', 'mpls', 'nfv', 'cgnat', 'forensics', 'pcap', 'netflow']
  },
  {
    slug: 'physical-signals-multiplexing-switching',
    moduleId: 'networking',
    order: 8,
    title: 'Camada Física: Sinais, Modulação, Multiplexação & Comutação',
    subtitle: 'Nyquist e Shannon, codificação de linha, PCM, modulação digital/analógica, FDM/WDM/TDM/Espalhamento e comutação de circuitos vs pacotes.',
    duration: '18 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Calcular limites de canal usando Nyquist e Shannon e distinguir taxa de bits de taxa de bauds',
      'Comparar esquemas de codificação de linha, modulação, multiplexação (FDM/WDM/TDM) e paradigmas de comutação'
    ],
    tags: ['nyquist', 'shannon', 'modulation', 'multiplexing', 'pcm', 'switching']
  },
  {
    slug: 'datalink-error-control-arq',
    moduleId: 'networking',
    order: 9,
    title: 'Enlace: Detecção/Correção de Erros, ARQ, HDLC & PPP',
    subtitle: 'Distância de Hamming, códigos lineares, CRC polinomial, Checksum, Framing (Byte/Bit Stuffing), Stop-and-Wait, Go-Back-N, Selective Repeat, HDLC e PPP.',
    duration: '18 min',
    difficulty: 'Advanced',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Aplicar distância mínima de Hamming (detecção s+1 vs correção 2t+1), CRC polinomial e Checksum',
      'Diferenciar janelas deslizantes (Stop-and-Wait, Go-Back-N, Selective Repeat) e protocolos HDLC e PPP'
    ],
    tags: ['hamming', 'crc', 'checksum', 'arq', 'go-back-n', 'selective-repeat', 'hdlc', 'ppp']
  },
  {
    slug: 'multiple-access-wireless-lans',
    moduleId: 'networking',
    order: 10,
    title: 'Acesso Múltiplo (ALOHA, CSMA, CDMA) & Redes Sem Fio (802.11, Bluetooth)',
    subtitle: 'Acesso randômico (ALOHA, CSMA/CD, CSMA/CA), acesso controlado (Polling, Token), canalização (FDMA, TDMA, CDMA), Wi-Fi IEEE 802.11 e Bluetooth.',
    duration: '18 min',
    difficulty: 'Advanced',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Contrastar acesso randômico (ALOHA, CSMA/CD, CSMA/CA), acesso controlado (Polling/Token) e canalização (FDMA/TDMA/CDMA)',
      'Explicar a arquitetura IEEE 802.11 (terminal oculto, RTS/CTS), Bluetooth (Piconet) e órbitas de satélites (GEO/MEO/LEO)'
    ],
    tags: ['aloha', 'csma-cd', 'csma-ca', 'cdma', '802.11', 'bluetooth', 'wireless']
  },
  {
    slug: 'routing-algorithms-multicast',
    moduleId: 'networking',
    order: 11,
    title: 'Algoritmos de Roteamento Unicast (RIP, OSPF, BGP) & Multicast (IGMP, PIM)',
    subtitle: 'Bellman-Ford e contagem ao infinito, Dijkstra/LSDB/áreas OSPF, Path-Vector BGP, entrega direta/indireta, Longest Prefix Match e roteamento Multicast (RPF, DVMRP, MOSPF, PIM).',
    duration: '18 min',
    difficulty: 'Advanced',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Analisar algoritmos de roteamento Distance-Vector (Bellman-Ford/RIP), Link-State (Dijkstra/OSPF) e Path-Vector (BGP)',
      'Explicar encaminhamento multicast com Reverse Path Forwarding (RPF), IGMP e protocolos DVMRP/MOSPF/PIM'
    ],
    tags: ['rip', 'ospf', 'bgp', 'bellman-ford', 'dijkstra', 'multicast', 'rpf', 'pim']
  },
  {
    slug: 'network-management-multimedia',
    moduleId: 'networking',
    order: 12,
    title: 'Gerenciamento de Redes (SNMP, SMI, MIB) & Multimídia (RTP, RTCP, SIP)',
    subtitle: 'Arquitetura Gerente/Agente, ASN.1/SMI, árvore MIB/OID, SNMPv1/v2c/v3, streaming, Jitter Buffer, RTP/RTCP e sinalização VoIP com SIP e SDP.',
    duration: '16 min',
    difficulty: 'Intermediate',
    stepCount: 3,
    status: 'published',
    objectives: [
      'Descrever a arquitetura de gerenciamento FCAPS/SNMP (SMI, MIB, PDUs Get/Set/Trap/Inform e segurança SNMPv3)',
      'Explicar transporte multimídia em tempo real (Jitter Buffer, RTP/RTCP) e sinalização VoIP com SIP/SDP'
    ],
    tags: ['snmp', 'mib', 'smi', 'rtp', 'rtcp', 'sip', 'voip', 'multimedia']
  },

  // 12. Riscos, Defesa Cibernética & Incidentes
  {
    slug: 'risk-vulnerability-patch',
    moduleId: 'cyber-defense-ops',
    order: 1,
    title: 'Gestão de Riscos, Ameaças, Vulnerabilidades & Patching',
    subtitle: 'NIST SP 800-30 r1, NIST SP 800-40 r4, GAV, risco residual, KRIs, redução da superfície de ataque e ISO/IEC 27001/27002.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 7,
    status: 'published',
    objectives: [
      'Aplicar avaliação de riscos (ameaça, vulnerabilidade, impacto, probabilidade e risco residual) conforme NIST SP 800-30 r1',
      'Estruturar Gestão de Ameaças e Vulnerabilidades (GAV) e ciclo corporativo de Patch Management (NIST SP 800-40 r4)'
    ],
    tags: ['nist-800-30', 'nist-800-40', 'gav', 'risk-management', 'iso-27001', 'patch-management']
  },
  {
    slug: 'cti-purple-incident-response',
    moduleId: 'cyber-defense-ops',
    order: 2,
    title: 'CTI, Purple Team, MITRE ATT&CK, NDR & Resposta a Incidentes',
    subtitle: 'Red/Blue/Purple Team, IoCs, TTPs, STIX/TAXII (NIST SP 800-150), NDR, ciclo de resposta NIST SP 800-61 r3 e gestão de logs (800-92).',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 6,
    status: 'published',
    objectives: [
      'Integrar Cyber Threat Intelligence (STIX/TAXII, IoCs, MITRE ATT&CK) e exercícios Purple Team ao SOC',
      'Executar o ciclo de resposta a incidentes do NIST SP 800-61 r3 apoiado por NDR e gestão centralizada de logs (NIST SP 800-92)'
    ],
    tags: ['cti', 'mitre-attack', 'nist-800-61', 'nist-800-150', 'nist-800-92', 'ndr', 'purple-team']
  },
  {
    slug: 'appsec-devsecops-ai-security',
    moduleId: 'cyber-defense-ops',
    order: 3,
    title: 'AppSec (SDL/CLASP/OWASP), SSDF & Segurança de IA Generativa',
    subtitle: 'NIST SP 800-218 (SSDF v1.1), 800-218A (GenAI), SAST (SonarQube, CodeQL, GitHub Enterprise), OWASP Top 10 & LLM Top 10, NIST AI RMF.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 6,
    status: 'published',
    objectives: [
      'Integrar SDL, CLASP, SAST (SonarQube/CodeQL) e práticas SSDF (NIST 800-218) ao ciclo DevSecOps',
      'Mitigar ameaças a LLMs e IA Generativa aplicando NIST AI 100-1 (AI RMF) e NIST SP 800-218A'
    ],
    tags: ['appsec', 'ssdf', 'nist-800-218', 'ai-rmf', 'owasp', 'sonarqube', 'codeql', 'genai']
  },
  {
    slug: 'cloud-containers-openshift',
    moduleId: 'cyber-defense-ops',
    order: 4,
    title: 'Segurança em Nuvem (Entra ID/Multicloud) & Contêineres/OpenShift',
    subtitle: 'NIST SP 800-145, responsabilidade compartilhada, IAM em nuvem (Microsoft Entra ID), NIST SP 800-190, Kubernetes, OpenShift e runtime security.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 6,
    status: 'published',
    objectives: [
      'Delimitar responsabilidades de segurança em IaaS/PaaS/SaaS (NIST 800-145) e governar identidades com Entra ID',
      'Endurecer imagens, registros, Network Policies e runtime de contêineres no Kubernetes/OpenShift (NIST 800-190)'
    ],
    tags: ['cloud-security', 'entra-id', 'nist-800-145', 'nist-800-190', 'openshift', 'kubernetes']
  },

  // 13. Identidades, Zero Trust, Criptografia & PQC
  {
    slug: 'zero-trust-iam-ad-hardening',
    moduleId: 'identity-crypto-pqc',
    order: 1,
    title: 'Zero Trust (800-207), IAM (800-63), Active Directory & Hardening',
    subtitle: 'PDP/PEP no NIST 800-207, NIST 800-63-3/4 (IAL/AAL/FAL), SAML, FIDO2/WebAuthn, Biometria, hardening de AD, Windows 11/Server, RHEL e Firewalls (800-41).',
    duration: '18 min',
    difficulty: 'Advanced',
    stepCount: 6,
    status: 'published',
    objectives: [
      'Arquitetar controle de acesso contextual Zero Trust (PDP/PEP) e níveis de garantia digital (NIST SP 800-63-4)',
      'Aplicar hardening em Active Directory, controladores de domínio, Windows 11/Server e Red Hat Enterprise Linux'
    ],
    tags: ['zero-trust', 'nist-800-207', 'nist-800-63', 'active-directory', 'hardening', 'fido2', 'saml']
  },
  {
    slug: 'crypto-classic-pki-signal',
    moduleId: 'identity-crypto-pqc',
    order: 2,
    title: 'Criptografia Clássica, Hashes, PKI, Signal & Blockchain',
    subtitle: 'AES, RSA, ECC, 3DES, Blowfish, Twofish, IDEA, RC4, modos de operação, Diffie-Hellman, Protocolo Signal, MD5/SHA-1/2/3, ataques e Blockchain.',
    duration: '16 min',
    difficulty: 'Intermediate',
    stepCount: 5,
    status: 'published',
    objectives: [
      'Comparar cifras simétricas, assimétricas, modos de operação, funções hash e vulnerabilidades clássicas',
      'Explicar troca de chaves (Diffie-Hellman, Signal), certificação digital (PKI) e registros distribuídos (Blockchain)'
    ],
    tags: ['cryptography', 'aes', 'rsa', 'ecc', 'sha3', 'signal', 'pki', 'blockchain']
  },
  {
    slug: 'post-quantum-hsm-pam',
    moduleId: 'identity-crypto-pqc',
    order: 3,
    title: 'Criptografia Pós-Quântica (PQC), HSMs & Gestão de Privilégios (PAM)',
    subtitle: 'Impacto quântico (Shor/Grover), padrões NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA), HSMs e arquitetura PAM.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 6,
    status: 'published',
    objectives: [
      'Avaliar o impacto de algoritmos quânticos e planejar migração para FIPS 203 (ML-KEM), 204 (ML-DSA) e 205 (SLH-DSA)',
      'Integrar HSMs para ciclo de vida de chaves e cofres PAM com MFA, menor privilégio e gravação de sessões'
    ],
    tags: ['pqc', 'fips-203', 'fips-204', 'fips-205', 'hsm', 'pam', 'quantum']
  },

  // 14. Forense Digital, Malware & Sistemas Operacionais
  {
    slug: 'malware-reverse-engineering',
    moduleId: 'forensics-malware-os',
    order: 1,
    title: 'Análise de Código Malicioso & Engenharia Reversa',
    subtitle: 'Taxonomia de malware (ransomware, rootkit, fileless, polimórfico, etc.), análise estática/dinâmica, sandboxing, packers, debuggers e Assembly.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 5,
    status: 'published',
    objectives: [
      'Classificar tipos de malware (vírus, worm, trojan, rootkit, fileless, ransomware, polimórfico) e seus vetores',
      'Diferenciar análise estática e dinâmica, técnicas de ofuscação/packers, descompilação e debuggers em Assembly'
    ],
    tags: ['malware', 'reverse-engineering', 'ransomware', 'fileless', 'sandbox', 'assembly']
  },
  {
    slug: 'digital-forensics-custody-os',
    moduleId: 'forensics-malware-os',
    order: 2,
    title: 'Forense Digital, Cadeia de Custódia, Sistemas de Arquivos & Nuvem',
    subtitle: 'NIST SP 800-86, 800-101 r1 (Mobile), 800-88 r1 (Sanitização), OSINT, esteganografia, NTFS/FAT32/exFAT/EXT3/EXT4/XFS e recuperação em nuvem.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Aplicar preservação da cadeia de custódia, forense computacional/mobile (NIST 800-86/101) e sanitização (800-88)',
      'Comparar organização e metadados de sistemas de arquivos (NTFS, EXT4, XFS) e segurança em Windows, Linux, Android e iOS'
    ],
    tags: ['forensics', 'nist-800-86', 'nist-800-88', 'nist-800-101', 'filesystems', 'custody', 'osint']
  },

  // 15. Governança, Continuidade, PPSI & Proteção de Dados
  {
    slug: 'security-architecture-bcm-dr',
    moduleId: 'governance-lgpd-ppsi',
    order: 1,
    title: 'Arquitetura de Controles, C-SCRM, Continuidade (BCM) & DRP',
    subtitle: 'NIST SP 800-53 r5, 800-171 r3, 800-161 r1 (C-SCRM), 800-34 r1 (Contingency Planning), BIA, RTO/RPO, backups e testes de recuperação.',
    duration: '16 min',
    difficulty: 'Advanced',
    stepCount: 5,
    status: 'published',
    objectives: [
      'Integrar controles preventivos, detectivos e responsivos (NIST 800-53 r5) e riscos na cadeia de suprimentos (800-161 r1)',
      'Estruturar BIA, métricas RTO/RPO/MTD, planos de continuidade/DR (NIST 800-34 r1) e estratégias de backup resiliente'
    ],
    tags: ['nist-800-53', 'nist-800-34', 'nist-800-161', 'bcm', 'drp', 'rto-rpo', 'bia']
  },
  {
    slug: 'governance-ppsi-csf-itil',
    moduleId: 'governance-lgpd-ppsi',
    order: 2,
    title: 'Governança de SI/TI, NIST CSF 2.0, PPSI (MGI), CIS & ITIL 4',
    subtitle: 'NIST CSWP 29 (CSF 2.0), PPSI/SGD/MGI, maturidade, PNSI, PNCiber, E-Ciber, CIS Controls, ISO/IEC 27001/27002:2022 e ITIL 4.',
    duration: '15 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Dominar funções e governança do NIST CSF 2.0, CIS Controls e estrutura do PPSI/MGI na Administração Pública',
      'Relacionar PNSI, PNCiber, E-Ciber e gerenciamento de serviços ITIL 4 à evolução da maturidade cibernética'
    ],
    tags: ['ppsi', 'csf-2.0', 'cis-controls', 'pnciber', 'pnsi', 'itil-4', 'governance']
  },
  {
    slug: 'lgpd-anpd-marco-civil-eca',
    moduleId: 'governance-lgpd-ppsi',
    order: 3,
    title: 'LGPD, Resoluções ANPD, Marco Civil & ECA Digital',
    subtitle: 'Lei 13.709/2018, Res. CD/ANPD 15/2024, 18/2024 e 36/2026, Marco Civil (Lei 12.965/2014 + Decretos 12.975/12.976 de 2026) e Lei 15.211/2025.',
    duration: '18 min',
    difficulty: 'Advanced',
    stepCount: 5,
    status: 'published',
    objectives: [
      'Aplicar bases legais, direitos dos titulares, papel do Encarregado (Res. 18/2024) e comunicação de incidentes (Res. 15/2024)',
      'Compreender obrigações de plataformas, Marco Civil (Decretos 12.975 e 12.976/2026) e proteção infantojuvenil (Lei 15.211/2025)'
    ],
    tags: ['lgpd', 'anpd', 'res-15-2024', 'res-18-2024', 'marco-civil', 'eca-digital', 'privacidade']
  },

  // 16. Software, Bancos de Dados, IA & Anonimato (ANPD)
  {
    slug: 'web-apis-languages-translators',
    moduleId: 'anpd-core-foundations',
    order: 1,
    title: 'Desenvolvimento Web, APIs, Linguagens (C/Java/JS/Python) & Tradutores',
    subtitle: 'HTML, XML, JSON, REST, GraphQL, C/Java/JS/Python, POO vs Procedural, controle de fluxo, montadores, compiladores, ligadores, interpretadores e SonarQube.',
    duration: '16 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Diferenciar formatos de interoperabilidade (HTML, XML, JSON) e paradigmas de APIs (REST vs GraphQL)',
      'Comparar linguagens (C, Java, JS, Python), POO vs procedural e o papel de montadores, compiladores, ligadores e interpretadores'
    ],
    tags: ['html', 'xml', 'json', 'rest', 'graphql', 'c', 'java', 'javascript', 'python', 'compilers']
  },
  {
    slug: 'databases-sqlite-logs-nosql',
    moduleId: 'anpd-core-foundations',
    order: 2,
    title: 'Bancos de Dados: SQLite, Logs de Transação, NoSQL & Multidimensional',
    subtitle: 'Arquitetura, modelos lógicos, representação física, SGBDs relacionais e embarcados (SQLite), SQL, transações/logs (WAL/Redo/Undo), NoSQL e OLAP.',
    duration: '16 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Explicar arquitetura de SGBDs, representação física, SQLite embarcado e análise forense/ACID de logs de transação',
      'Contrastar modelos relacionais, NoSQL (chave-valor, documento, colunar, grafo) e bancos multidimensionais (OLAP)'
    ],
    tags: ['sqlite', 'sql', 'wal', 'transactions', 'nosql', 'olap', 'multidimensional']
  },
  {
    slug: 'ai-ml-dl-nlp-llms',
    moduleId: 'anpd-core-foundations',
    order: 3,
    title: 'Inteligência Artificial, Aprendizado de Máquina, Deep Learning & LLMs',
    subtitle: 'ML supervisionado, não supervisionado, semi-supervisionado, reforço, análise preditiva, Redes Neurais, Deep Learning, PLN, LLMs e IA Generativa.',
    duration: '16 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Distinguir paradigmas de Machine Learning (supervisionado, não supervisionado, semi-supervisionado e reforço) e análise preditiva',
      'Explicar arquiteturas de Redes Neurais, Deep Learning, PLN, Transformers/LLMs e IA Generativa sob a ótica da LGPD'
    ],
    tags: ['machine-learning', 'deep-learning', 'nlp', 'llm', 'genai', 'ai']
  },
  {
    slug: 'tor-anonymity-network-security',
    moduleId: 'anpd-core-foundations',
    order: 4,
    title: 'Redes de Anonimato (TOR), Sniffers, Traffic Shaping & Protocolos Seguros',
    subtitle: 'Roteamento Cebola (Redes TOR, Guard/Middle/Exit, .onion), sniffers, traffic shaping, IPsec/DNSSEC/SPF/DKIM/DMARC e Wi-Fi 802.1X/WPA3.',
    duration: '15 min',
    difficulty: 'Advanced',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Descrever o funcionamento interno das Redes TOR (circuitos em 3 saltos, criptografia em camadas e serviços .onion)',
      'Relacionar sniffers, traffic shaping, IPsec/DNSSEC/e-mail seguro e 802.1X/WPA3 à proteção de dados e perícia'
    ],
    tags: ['tor', 'onion-routing', 'anonymity', 'sniffers', 'traffic-shaping', 'ipsec', 'dnssec']
  },

  // 17. Língua Portuguesa (BACEN 2026 — Banca FGV)
  {
    slug: 'ortografia-classes-estrutura-frase',
    moduleId: 'fgv-portuguese',
    order: 1,
    title: 'Ortografia Oficial, Classes de Palavras e Estrutura da Frase',
    subtitle: 'Acordo Ortográfico (acentuação, hífen, porquês, homônimos), classes variáveis e invariáveis e termos da oração (Celso Cunha & Othon M. Garcia).',
    duration: '18 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Aplicar as regras do Acordo Ortográfico vigente (acentuação, hífen e grafia de homônimos/parônimos)',
      'Identificar classes de palavras e funções sintáticas essenciais, integrantes e acessórias na frase'
    ],
    tags: ['portugues-fgv', 'ortografia', 'morfologia', 'sintaxe', 'bacen']
  },
  {
    slug: 'periodo-composto-coordenacao-subordinacao-paralelismo',
    moduleId: 'fgv-portuguese',
    order: 2,
    title: 'Período Composto: Coordenação, Subordinação e Paralelismo',
    subtitle: 'Encadeamento e hierarquização, orações substantivas, adjetivas (restritivas × explicativas), adverbiais, reduzidas e paralelismo sintático-semântico.',
    duration: '19 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Distinguir coordenação de subordinação e diferenciar orações adjetivas restritivas de explicativas',
      'Corrigir quebras de paralelismo sintático e semântico e desdobrar orações reduzidas em reescritas FGV'
    ],
    tags: ['portugues-fgv', 'periodo-composto', 'subordinacao', 'paralelismo', 'bacen']
  },
  {
    slug: 'coesao-conectores-relacoes-logicas',
    moduleId: 'fgv-portuguese',
    order: 3,
    title: 'Coesão, Conectores e Relações Lógicas',
    subtitle: 'Referenciação (anáfora, catáfora, dêixis), sequenciação, conectores coordenativos e subordinativos, contrastes (causa × explicação, concessão × adversidade) e reescrita FGV.',
    duration: '20 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Distinguir referenciação anafórica, catafórica, dêitica, elipse e substituição lexical sem gerar ambiguidade',
      'Diferenciar relações lógicas próximas (causa × explicação, concessão × adversidade, consequência × conclusão) na troca de conectores e pontuação'
    ],
    tags: ['portugues-fgv', 'coesao', 'conectores', 'relacoes-logicas', 'reescrita', 'bacen']
  },
  {
    slug: 'pontuacao-tempos-modos-colocacao',
    moduleId: 'fgv-portuguese',
    order: 4,
    title: 'Pontuação, Tempos/Modos Verbais e Colocação Pronominal',
    subtitle: 'Vírgula sintática e melódica, ponto e vírgula, dois-pontos, valores do indicativo/subjuntivo/imperativo e próclise, mesóclise e ênclise.',
    duration: '20 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Aplicar regras de pontuação sem separar sujeito-verbo-complemento e identificar alterações de sentido pela vírgula',
      'Empregar tempos e modos verbais (correlação verbal) e colocação de pronomes átonos segundo a norma culta'
    ],
    tags: ['portugues-fgv', 'pontuacao', 'verbos', 'colocacao-pronominal', 'bacen']
  },
  {
    slug: 'concordancia-regencia-crase',
    moduleId: 'fgv-portuguese',
    order: 5,
    title: 'Concordância, Regência e Emprego da Crase',
    subtitle: 'Concordância verbal e nominal (se apassivador × indeterminador, verbos impessoais), regência verbal/nominal com relativos e crase (Celso Cunha).',
    duration: '20 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Distinguir partícula apassivadora de índice de indeterminação do sujeito na concordância verbal',
      'Aplicar regência culta com pronomes relativos e dominar casos obrigatórios, proibidos e facultativos da crase'
    ],
    tags: ['portugues-fgv', 'concordancia', 'regencia', 'crase', 'bacen']
  },
  {
    slug: 'semantica-figuras-reescrita-fgv',
    moduleId: 'fgv-portuguese',
    order: 6,
    title: 'Semântica Vocabular, Figuras e Reescrita FGV',
    subtitle: 'Denotação × conotação, polissemia, figuras de linguagem e sintaxe, vícios, níveis de formalidade e reescrita com manutenção de sentido.',
    duration: '20 min',
    difficulty: 'Intermediate',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Diferenciar sentido denotativo, conotativo, polissemia e principais figuras de linguagem e sintaxe',
      'Avaliar reescritas e substituições lexicais preservando sentido original, clareza e correção gramatical'
    ],
    tags: ['portugues-fgv', 'semantica', 'figuras', 'reescrita', 'bacen']
  },
  {
    slug: 'tipologia-generos-logica-interpretacao-fgv',
    moduleId: 'fgv-portuguese',
    order: 7,
    title: 'Tipologia, Gêneros, Lógica Argumentativa e Interpretação FGV',
    subtitle: 'Tipos e gêneros textuais, dedução × indução, silogismo, consistência de argumentos, falácias e estratégias de interpretação FGV (Othon M. Garcia).',
    duration: '22 min',
    difficulty: 'Advanced',
    stepCount: 4,
    status: 'published',
    objectives: [
      'Distinguir tipologia textual (narração, descrição, dissertação, injunção) e gêneros cobrados pela FGV',
      'Identificar dedução, indução, falácias argumentativas, pressupostos e inferências válidas sem extrapolação'
    ],
    tags: ['portugues-fgv', 'tipologia', 'argumentacao', 'falacias', 'interpretacao', 'bacen']
  }
];

export function getModuleById(moduleId: string): ModuleMeta | undefined {
  return MODULES.find((m) => m.id === moduleId);
}

export function getLessonsForModule(moduleId: string): LessonMeta[] {
  return LESSONS.filter((l) => l.moduleId === moduleId).sort((a, b) => a.order - b.order);
}

export function getLessonBySlug(slug: string): LessonMeta | undefined {
  return LESSONS.find((l) => l.slug === slug);
}

export function getAdjacentLessons(slug: string): { prev?: LessonMeta; next?: LessonMeta } {
  const idx = LESSONS.findIndex((l) => l.slug === slug);
  if (idx === -1) return {};
  return {
    prev: idx > 0 ? LESSONS[idx - 1] : undefined,
    next: idx < LESSONS.length - 1 ? LESSONS[idx + 1] : undefined
  };
}
