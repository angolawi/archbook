export interface GlossaryTerm {
  id: string;
  term: string;
  category:
    | 'Foundations & Traffic'
    | 'Code Design'
    | 'Data & Storage'
    | 'Databases & Analytics'
    | 'Distributed Systems'
    | 'Messaging & Events'
    | 'Resilience'
    | 'Security'
    | 'DevOps, DevSecOps & MLOps'
    | 'Networking & Protocols';
  summary: string;
  details: string;
  lessonSlug?: string;
  aliases?: string[];
}

export const GLOSSARY_TERMS: GlossaryTerm[] = [
  {
    id: 'l4-vs-l7-load-balancing',
    term: 'L4 vs L7 Load Balancing',
    category: 'Foundations & Traffic',
    summary: 'Transport-layer (TCP/UDP) packet forwarding vs application-layer (HTTP/gRPC) content-aware routing.',
    details:
      'L4 balancers inspect only IP and port tuples, forwarding packets with minimal CPU overhead. L7 balancers terminate TLS and parse HTTP paths, headers, and cookies, enabling path-based routing, canary splits, and per-route retries.',
    lessonSlug: 'load-balancing'
  },
  {
    id: 'least-connections',
    term: 'Least Connections',
    category: 'Foundations & Traffic',
    summary: 'Routing strategy that sends each new request to the healthy backend holding the fewest in-flight requests.',
    details:
      'Unlike round robin, least connections adapts automatically when requests have wildly different processing times (e.g., 5 ms health reads vs 4 s PDF exports) or heterogeneous server capacity.',
    lessonSlug: 'load-balancing'
  },
  {
    id: 'connection-draining',
    term: 'Connection Draining (Graceful Shutdown)',
    category: 'Foundations & Traffic',
    summary: 'Removing a server from new traffic rotation while allowing existing in-flight requests to finish cleanly.',
    details:
      'During rolling deploys, the instance fails its readiness probe first, waits for the load balancer to stop sending new connections, completes active requests up to a drain timeout, and only then exits.',
    lessonSlug: 'load-balancing'
  },
  {
    id: 'active-health-check',
    term: 'Active Health Check',
    category: 'Foundations & Traffic',
    summary: 'Periodic synthetic probe (e.g., GET /actuator/health/readiness) sent by the load balancer to verify backend readiness.',
    details:
      'After N consecutive failures, the target is ejected from the pool without waiting for user traffic to fail. Readiness checks should avoid brittle downstream pings that can cascade-eject the entire fleet.',
    lessonSlug: 'load-balancing'
  },
  {
    id: 'vrrp-failover',
    term: 'Active-Passive Failover (VRRP / Floating IP)',
    category: 'Foundations & Traffic',
    summary: 'A standby load balancer monitors the primary via heartbeats and claims its virtual IP within seconds if the primary fails.',
    details:
      'Eliminates the load balancer as a single point of failure. For higher scale, active-active topologies pair DNS/Anycast/ECMP with multiple front-door balancers.',
    lessonSlug: 'load-balancing'
  },
  {
    id: 'tail-latency',
    term: 'Tail Latency (p95 / p99)',
    category: 'Foundations & Traffic',
    summary: 'The latency experienced by the slowest 5% or 1% of requests — often invisible in averages.',
    details:
      'In microservice fan-out, if a page calls 20 downstream services each with a 1% chance of a slow response, nearly 18% of users hit the tail.',
    lessonSlug: 'latency-throughput'
  },
  {
    id: 'cache-aside',
    term: 'Cache-Aside (Lazy Loading)',
    category: 'Data & Storage',
    summary: 'Application checks the cache first; on a miss, reads from the database and populates the cache with a TTL.',
    details:
      'Keeps the cache populated only with actually requested keys and isolates cache outages gracefully, at the cost of a cache-miss penalty and potential brief staleness.',
    lessonSlug: 'caching'
  },
  {
    id: 'cache-stampede',
    term: 'Cache Stampede (Thundering Herd)',
    category: 'Data & Storage',
    summary: 'Simultaneous expiry of a hot cache key causes hundreds of concurrent requests to hammer the database at once.',
    details:
      'Mitigated via single-flight/mutex request coalescing, probabilistic early expiration, or background refresh ahead of TTL expiry.',
    lessonSlug: 'caching'
  },
  {
    id: 'bloom-filter',
    term: 'Bloom Filter',
    category: 'Data & Storage',
    summary: 'Compact probabilistic bit-array that answers "definitely not present" or "possibly present" in O(k) time.',
    details:
      'Used ahead of caches and LSM-Tree SSTables to block cache penetration queries for nonexistent keys before they reach disk.',
    lessonSlug: 'caching'
  },
  {
    id: 'consistent-hashing',
    term: 'Consistent Hashing',
    category: 'Data & Storage',
    summary: 'Hash-ring partitioning scheme where adding or removing a node remaps only ~1/N of keys.',
    details:
      'Virtual nodes (vnodes) spread each physical server across many ring positions to smooth key distribution and avoid hotspots.',
    lessonSlug: 'sharding'
  },
  {
    id: 'b-tree-vs-lsm',
    term: 'B-Tree vs LSM-Tree',
    category: 'Data & Storage',
    summary: 'In-place fixed-size page updates (predictable OLTP reads) versus append-only MemTable + sorted SSTables (high sequential write throughput).',
    details:
      'PostgreSQL and MySQL InnoDB use B-Trees for predictable O(log N) reads and clean row-level locking. RocksDB, Cassandra, and Kafka Streams state stores use LSM-Trees to turn random writes into sequential disk flushes at the cost of background compaction.',
    lessonSlug: 'indexing'
  },
  {
    id: 'mvcc',
    term: 'MVCC (Multi-Version Concurrency Control)',
    category: 'Data & Storage',
    summary: 'Stores multiple timestamped row versions so readers see a consistent snapshot without blocking concurrent writers.',
    details:
      'In PostgreSQL, each tuple carries xmin/xmax transaction IDs; autovacuum later reclaims dead tuples once no active snapshot can see them.',
    lessonSlug: 'transactions-isolation'
  },
  {
    id: 'write-skew',
    term: 'Write Skew',
    category: 'Data & Storage',
    summary: 'Concurrency anomaly under Snapshot Isolation where two transactions read overlapping data and update disjoint rows, breaking a multi-row invariant.',
    details:
      'Prevented by Serializable Snapshot Isolation (SSI, retrying SQLSTATE 40001), explicit SELECT ... FOR UPDATE on a shared parent row, or Postgres exclusion constraints.',
    lessonSlug: 'transactions-isolation'
  },
  {
    id: 'replication-lag',
    term: 'Replication Lag',
    category: 'Data & Storage',
    summary: 'The delay between a transaction committing on the Primary and its WAL stream applying on an asynchronous Read Replica.',
    details:
      'Causes read-your-own-writes and monotonic-read anomalies unless recent writers are pinned to Primary or replicas wait for the session’s commit LSN.',
    lessonSlug: 'replication'
  },
  {
    id: 'idempotency-key',
    term: 'Idempotency Key',
    category: 'Distributed Systems',
    summary: 'Client-generated unique token stored alongside an operation result so retries return the original outcome without duplicating side effects.',
    details:
      'Essential for payment mutations and at-least-once Kafka consumers where network timeouts leave the caller unsure whether the server committed.',
    lessonSlug: 'idempotency'
  },
  {
    id: 'fencing-token',
    term: 'Fencing Token',
    category: 'Distributed Systems',
    summary: 'Monotonically increasing number issued with a distributed lock so storage rejects stale writes from paused lock holders.',
    details:
      'Prevents a JVM experiencing a long GC pause from corrupting shared state after its lease expired and another worker acquired the lock.',
    lessonSlug: 'distributed-locks'
  },
  {
    id: 'pacelc',
    term: 'PACELC Theorem',
    category: 'Distributed Systems',
    summary: 'Extension of CAP: during a Partition choose Availability or Consistency; Else choose Latency or Consistency.',
    details:
      'Captures everyday production trade-offs like synchronous vs asynchronous replication when the network is completely healthy.',
    lessonSlug: 'cap-pacelc'
  },
  {
    id: 'linearizability',
    term: 'Linearizability (Strong Consistency)',
    category: 'Distributed Systems',
    summary: 'Guarantees a distributed store behaves as if there were a single up-to-date copy of the data in real time.',
    details:
      'Once any write completes at real time t, every subsequent read across all nodes must observe that write or a newer one — achieved via consensus quorums and leader ReadIndex/leases.',
    lessonSlug: 'consistency-models'
  },
  {
    id: 'quorum-rw',
    term: 'Quorum Read/Write (W + R > N)',
    category: 'Distributed Systems',
    summary: 'Leaderless replication rule ensuring write and read replica sets overlap by at least one node holding the latest version.',
    details:
      'With N = 3, W = 2, R = 2 tolerates 1 node failure while overlapping on reads. Needs read repair and version reconciliation to prevent stale reads after concurrent writes or sloppy quorums.',
    lessonSlug: 'consistency-models'
  },
  {
    id: 'raft-consensus',
    term: 'Raft Consensus',
    category: 'Distributed Systems',
    summary: 'Leader-based consensus algorithm using monotonic terms, randomized election timeouts, and majority log replication.',
    details:
      'Powers etcd, Camunda Zeebe, CockroachDB, and Kafka KRaft. Requires 2f + 1 nodes to tolerate f failures and prevents stale leaders from committing via majority quorums.',
    lessonSlug: 'consensus'
  },
  {
    id: 'transactional-outbox',
    term: 'Transactional Outbox',
    category: 'Messaging & Events',
    summary: 'Write domain state and an outgoing event row in the same local DB transaction, then relay rows to Kafka asynchronously.',
    details:
      'Eliminates dual-write failures where the database commits but the Kafka publish fails (or vice versa), commonly paired with Debezium CDC.',
    lessonSlug: 'outbox-pattern'
  },
  {
    id: 'saga-pattern',
    term: 'Saga Pattern',
    category: 'Messaging & Events',
    summary: 'Sequence of local service transactions paired with compensating actions to roll back partial progress on failure.',
    details:
      'Avoids distributed 2PC locks across microservices. Implemented via orchestration (e.g., Camunda/Zeebe) or event choreography (e.g., Kafka).',
    lessonSlug: 'saga'
  },
  {
    id: 'kafka-isr',
    term: 'In-Sync Replicas (ISR) & acks=all',
    category: 'Messaging & Events',
    summary: 'Set of Kafka partition replicas fully caught up with the leader; pairing acks=all with min.insync.replicas=2 prevents data loss on single-broker crashes.',
    details:
      'With replication.factor=3 and min.insync.replicas=2, writes block instead of silently losing messages if two brokers go offline, and survive any single-broker crash with zero lost committed offsets.',
    lessonSlug: 'kafka-internals'
  },
  {
    id: 'dead-letter-topic',
    term: 'Dead Letter Queue / Topic (DLQ / DLT)',
    category: 'Messaging & Events',
    summary: 'Quarantine destination where poison-pill messages move after bounded retries so the main partition keeps flowing.',
    details:
      'In Spring Kafka, @RetryableTopic routes failing records through non-blocking delayed retry topics before parking them in a DLT for alerting, bugfixing, and idempotent replay.',
    lessonSlug: 'delivery-guarantees'
  },
  {
    id: 'cqrs',
    term: 'CQRS (Command Query Responsibility Segregation)',
    category: 'Messaging & Events',
    summary: 'Separates the write model (enforcing domain invariants) from one or more read models (denormalized projections optimized for queries).',
    details:
      'CQRS does not require Event Sourcing — you can update Postgres tables on the command side and stream changes via Outbox/Kafka into Redis or Elasticsearch read views.',
    lessonSlug: 'cqrs-event-sourcing'
  },
  {
    id: 'event-sourcing',
    term: 'Event Sourcing',
    category: 'Messaging & Events',
    summary: 'Persists every state change as an immutable sequence of domain events rather than overwriting current rows in place.',
    details:
      'Current aggregate state is derived by folding events from version 1 (or from a periodic snapshot plus tail events), providing a complete audit trail and time-travel replay.',
    lessonSlug: 'cqrs-event-sourcing'
  },
  {
    id: 'circuit-breaker',
    term: 'Circuit Breaker',
    category: 'Resilience',
    summary: 'State machine (Closed → Open → Half-Open) that short-circuits calls to a failing dependency to stop thread-pool exhaustion.',
    details:
      'In Spring Boot, libraries like Resilience4j track sliding failure/slow-call windows and periodically allow probe traffic in Half-Open state.',
    lessonSlug: 'circuit-breaker'
  },
  {
    id: 'bulkhead',
    term: 'Bulkhead Pattern',
    category: 'Resilience',
    summary: 'Partitioning threads, semaphores, or connection pools per dependency so one slow downstream cannot sink the whole service.',
    details:
      'Named after ship hull compartments: a flood in the billing partner pool leaves checkout and auth pools untouched.',
    lessonSlug: 'bulkhead'
  },
  {
    id: 'exponential-backoff-jitter',
    term: 'Exponential Backoff & Full Jitter',
    category: 'Resilience',
    summary: 'Doubling retry delays per attempt while randomizing wait times in [0, cap] to break synchronized thundering herds.',
    details:
      'Without jitter, thousands of clients failing during the same 1-second blip retry in lockstep waves, repeatedly knocking down the recovering service.',
    lessonSlug: 'retries-jitter'
  },
  {
    id: 'retry-budget',
    term: 'Retry Budget',
    category: 'Resilience',
    summary: 'Per-service cap limiting total retries to a small fraction (e.g. 10%) of normal request volume so outages never trigger self-inflicted DDoS.',
    details:
      'Recommended by Google SRE and AWS Builders’ Library: if a downstream is hard-down, a retry budget throttles retries automatically while still allowing transient single-request recovery.',
    lessonSlug: 'retries-jitter'
  },
  {
    id: 'w3c-trace-context',
    term: 'W3C Trace Context (traceparent)',
    category: 'Resilience',
    summary: 'Standard HTTP/messaging header carrying trace-id and parent-span-id so OpenTelemetry stitches hops across services and Kafka into one trace.',
    details:
      'Combined with SLF4J MDC logging and Prometheus Exemplars, traceparent connects a p99 latency alert straight to the exact span waterfall and pod error log.',
    lessonSlug: 'observability'
  },
  {
    id: 'pkce',
    term: 'OAuth 2.0 + PKCE',
    category: 'Security',
    summary: 'Proof Key for Code Exchange binds an authorization code to the client that started the flow using a SHA-256 code challenge.',
    details:
      'Prevents authorization code interception attacks in public and confidential clients alike and is required in OAuth 2.1.',
    lessonSlug: 'oauth2-oidc'
  },
  {
    id: 'jwks-key-rotation',
    term: 'JWKS & Asymmetric Key Rotation',
    category: 'Security',
    summary: 'JSON Web Key Set (/.well-known/jwks.json) publishes public signing keys indexed by kid so microservices verify JWTs locally and rotate keys with zero downtime.',
    details:
      'Resource servers cache JWKS keys and refresh automatically when an unknown kid arrives, avoiding shared HMAC secrets across services.',
    lessonSlug: 'jwt-security'
  },
  {
    id: 'mtls',
    term: 'Mutual TLS (mTLS)',
    category: 'Security',
    summary: 'Two-way TLS authentication where both server and client present X.509 certificates signed by a trusted internal CA.',
    details:
      'Prevents lateral movement by rogue pods inside a cluster; commonly automated with SPIFFE/Istio or short-lived cert-manager certificates loaded via Spring Boot SSL Bundles.',
    lessonSlug: 'tls-mtls'
  },
  {
    id: 'bola-idor',
    term: 'BOLA / IDOR (Broken Object Level Authorization)',
    category: 'Security',
    summary: 'OWASP API #1 vulnerability where an authenticated user accesses another user’s record simply by changing an object ID in the URL or payload.',
    details:
      'Prevented by enforcing tenant and owner ownership checks inside domain services and repository queries on every single read or mutation — never trusting JWT validity alone.',
    lessonSlug: 'api-security'
  },
  {
    id: 'hexagonal-architecture',
    term: 'Hexagonal Architecture (Ports & Adapters)',
    category: 'Code Design',
    summary: 'Architectural style isolating pure domain logic behind inbound (driving) and outbound (driven) port interfaces.',
    details:
      'All source-code dependencies point inward. REST controllers, Kafka consumers, and Zeebe workers invoke inbound ports; Postgres JPA and HTTP clients implement outbound ports.',
    lessonSlug: 'clean-hexagonal'
  },
  {
    id: 'bounded-context',
    term: 'Bounded Context',
    category: 'Code Design',
    summary: 'Explicit semantic boundary within which a domain model and Ubiquitous Language have one consistent meaning.',
    details:
      'Prevents giant shared schemas by giving each context (e.g., Sales vs Billing vs Shipping) its own private tables and integration via APIs or Domain Events.',
    lessonSlug: 'ddd'
  },
  {
    id: 'aggregate-root',
    term: 'Aggregate Root',
    category: 'Code Design',
    summary: 'Single entry-point entity that guards transactional invariants across a small cluster of domain objects.',
    details:
      'Keep aggregates small (modify one aggregate per transaction) and reference peer aggregates by typed ID to avoid optimistic/pessimistic lock contention.',
    lessonSlug: 'ddd'
  },
  {
    id: 'anti-corruption-layer',
    term: 'Anti-Corruption Layer (ACL)',
    category: 'Code Design',
    summary: 'Translation boundary that shields a clean domain model from legacy or external partner schemas.',
    details:
      'Converts vendor DTOs, XML codes, and foreign terminology into your domain’s Ubiquitous Language so external churn never leaks inward.',
    lessonSlug: 'ddd'
  },
  {
    id: 'hybrid-fanout',
    term: 'Hybrid Fan-Out (Push + Pull)',
    category: 'Data & Storage',
    summary: 'Pre-computes Redis timelines on write for normal accounts while pulling and merging mega-celebrity posts at read time.',
    details:
      'Eliminates 40-million-write celebrity amplification storms while preserving sub-20 ms feed reads for everyday users.',
    lessonSlug: 'case-news-feed'
  },
  {
    id: 'double-entry-ledger',
    term: 'Append-Only Double-Entry Ledger',
    category: 'Data & Storage',
    summary: 'Immutable financial journal where every transfer writes balanced debit and credit postings in integer minor units summing strictly to zero.',
    details:
      'Eliminates floating-point drift, preserves a full regulatory audit trail, and enables continuous T+0/T+1 reconciliation against clearing houses.',
    lessonSlug: 'case-instant-payments'
  },
  {
    id: 'gist-exclusion-constraint',
    term: 'PostgreSQL GiST Exclusion Constraint',
    category: 'Data & Storage',
    summary: 'Database-enforced constraint using tstzrange overlap (&&) so two concurrent bookings for the same resource can never overlap.',
    details:
      'Eliminates variable-duration double-booking write skew inside Postgres itself (raising SQLSTATE 23P01) without brittle application-side locks.',
    lessonSlug: 'case-medical-appointments'
  },
  {
    id: 'er-eer-modeling',
    term: 'ER / EER Modeling',
    category: 'Databases & Analytics',
    summary: 'Conceptual data modeling representing entities, attributes, relationships, cardinalities, and EER generalization/specialization hierarchies.',
    details:
      'Separates business semantics from physical storage (ANSI/SPARC conceptual level). Extended ER adds superclass/subclass constraints: completeness (total/partial) and disjointness (disjoint/overlapping).',
    lessonSlug: 'relational-modeling-er'
  },
  {
    id: 'referential-integrity',
    term: 'Referential Integrity',
    category: 'Databases & Analytics',
    summary: 'Constraint ensuring every non-null foreign key value matches an existing primary or unique key in the referenced table.',
    details:
      'Prevents orphan records. On parent update or delete, SQL enforces explicit referential actions: RESTRICT / NO ACTION, CASCADE, SET NULL, or SET DEFAULT.',
    lessonSlug: 'relational-modeling-er'
  },
  {
    id: 'relational-algebra',
    term: 'Relational Algebra',
    category: 'Databases & Analytics',
    summary: 'Formal procedural query language defining algebraic operators over relations (sets of tuples) that underpin SQL optimizers.',
    details:
      'Core operators include selection (σ), projection (π), Cartesian product (×), join (⋈), union (∪), difference (−), intersection (∩), division (÷), and rename (ρ).',
    lessonSlug: 'relational-modeling-er'
  },
  {
    id: 'functional-dependency',
    term: 'Functional Dependency (X → Y)',
    category: 'Databases & Analytics',
    summary: 'A constraint where knowing the value of determinant attribute(s) X uniquely determines the value of dependent attribute(s) Y.',
    details:
      'Classified as full, partial (depends on only part of a composite key), transitive (X → Y → Z), or trivial (Y ⊆ X). Functional dependencies drive normalization from 1NF to BCNF.',
    lessonSlug: 'normalization'
  },
  {
    id: 'normal-forms',
    term: 'Normal Forms (1NF–5NF)',
    category: 'Databases & Analytics',
    summary: 'Progressive relational design criteria that reduce data redundancy and eliminate insertion, update, and deletion anomalies.',
    details:
      '1NF enforces atomic values; 2NF removes partial dependencies; 3NF removes transitive dependencies on non-key attributes; 4NF removes multivalued dependencies; 5NF removes join dependencies.',
    lessonSlug: 'normalization'
  },
  {
    id: 'bcnf',
    term: 'Boyce-Codd Normal Form (BCNF)',
    category: 'Databases & Analytics',
    summary: 'A stricter version of 3NF requiring that for every non-trivial functional dependency X → Y, X must be a superkey.',
    details:
      'Catches subtle anomalies allowed by 3NF when a table has two or more overlapping composite candidate keys and a non-key or prime-part attribute determines a prime attribute.',
    lessonSlug: 'normalization'
  },
  {
    id: 'three-valued-logic',
    term: 'Three-Valued Logic (3VL / NULL)',
    category: 'Databases & Analytics',
    summary: 'SQL truth system with TRUE, FALSE, and UNKNOWN produced whenever a comparison involves NULL.',
    details:
      'Because NULL means unknown/missing, NULL = NULL evaluates to UNKNOWN (not TRUE), and WHERE discards UNKNOWN rows. Use IS NULL, IS DISTINCT FROM, COALESCE, or NULLIF explicitly.',
    lessonSlug: 'sql-fundamentals-joins'
  },
  {
    id: 'window-functions',
    term: 'SQL Window Functions',
    category: 'Databases & Analytics',
    summary: 'Analytical functions computed across a frame of rows related to the current row without collapsing rows like GROUP BY.',
    details:
      'Defined with OVER (PARTITION BY ... ORDER BY ... ROWS/RANGE ...). Covers ranking (ROW_NUMBER, RANK, DENSE_RANK), offset (LAG, LEAD, FIRST_VALUE), and moving/running aggregates.',
    lessonSlug: 'sql-advanced-analytics'
  },
  {
    id: 'recursive-cte',
    term: 'Recursive CTE (WITH RECURSIVE)',
    category: 'Databases & Analytics',
    summary: 'A named temporary result set that references itself to traverse trees, hierarchies, org charts, or bill-of-materials graphs in SQL.',
    details:
      'Combines an anchor member (base rows) with a recursive member joined via UNION ALL (or UNION), terminating when an iteration produces zero new rows.',
    lessonSlug: 'sql-advanced-analytics'
  },
  {
    id: 'oltp-vs-olap',
    term: 'OLTP vs OLAP',
    category: 'Databases & Analytics',
    summary: 'Short, high-concurrency, normalized transactional workloads (OLTP) versus wide, historical, read-heavy analytical workloads (OLAP).',
    details:
      'OLTP optimizes for point writes, ACID integrity, and current state (3NF). OLAP optimizes for multi-year aggregations, batch/stream ingestion, and denormalized dimensional scans.',
    lessonSlug: 'dimensional-modeling-dw'
  },
  {
    id: 'star-vs-snowflake',
    term: 'Star vs Snowflake Schema',
    category: 'Databases & Analytics',
    summary: 'Dimensional modeling layouts: denormalized single-hop dimensions (Star) versus normalized hierarchical sub-dimensions (Snowflake).',
    details:
      'Star schemas minimize JOIN hops and simplify BI queries at the cost of controlled redundancy. Snowflake saves storage and avoids dimension update anomalies but adds extra JOINs.',
    lessonSlug: 'dimensional-modeling-dw'
  },
  {
    id: 'slowly-changing-dimensions',
    term: 'Slowly Changing Dimensions (SCD)',
    category: 'Databases & Analytics',
    summary: 'Techniques for managing attribute changes in dimension tables over time (Types 0, 1, 2, 3, 4, and 6).',
    details:
      'Type 1 overwrites history; Type 2 inserts a new versioned row with valid_from, valid_to, and is_current (preserving full audit history); Type 3 keeps a single previous-value column.',
    lessonSlug: 'dimensional-modeling-dw'
  },
  {
    id: 'olap-operations',
    term: 'OLAP Cube Operations',
    category: 'Databases & Analytics',
    summary: 'Interactive analytical transformations over multidimensional data: roll-up, drill-down, slice, dice, pivot, drill-across, and drill-through.',
    details:
      'Roll-up aggregates upward along a hierarchy; drill-down increases detail; slice fixes one dimension; dice filters multiple dimensions into a subcube; pivot rotates axes.',
    lessonSlug: 'dimensional-modeling-dw'
  },
  {
    id: 'data-lakehouse',
    term: 'Data Lakehouse',
    category: 'Databases & Analytics',
    summary: 'Open data architecture combining the low-cost, multi-modal object storage of a Data Lake with the ACID transactions and governance of a Data Warehouse.',
    details:
      'Built on open columnar files (Parquet/ORC) plus a transactional table metadata layer (Delta Lake, Apache Iceberg, or Apache Hudi), serving BI and ML from a single copy of data.',
    lessonSlug: 'data-lake-lakehouse'
  },
  {
    id: 'open-table-formats',
    term: 'Open Table Formats (Delta / Iceberg / Hudi)',
    category: 'Databases & Analytics',
    summary: 'Metadata and transaction-log layers over object storage files enabling ACID writes, time travel, and schema evolution without vendor lock-in.',
    details:
      'Track snapshots of immutable Parquet/ORC files so concurrent readers and writers achieve snapshot isolation, rollback to historical versions, and run compaction or partition pruning safely.',
    lessonSlug: 'data-lake-lakehouse'
  },
  {
    id: 'etl-vs-elt',
    term: 'ETL vs ELT',
    category: 'Databases & Analytics',
    summary: 'Transforming data in an external engine before loading (ETL) versus loading raw data first and transforming in-place inside the warehouse/lakehouse (ELT).',
    details:
      'ETL suits strict pre-load masking (LGPD/PII) and constrained targets. ELT leverages elastic cloud compute, SQL/dbt/Spark, and preserves raw data for replayable transformations.',
    lessonSlug: 'data-pipelines-architectures'
  },
  {
    id: 'lambda-vs-kappa',
    term: 'Lambda vs Kappa Architecture',
    category: 'Databases & Analytics',
    summary: 'Dual-path Batch + Speed + Serving pipelines (Lambda) versus a single unified streaming pipeline backed by a replayable log (Kappa).',
    details:
      'Lambda trades dual-codebase maintenance and view-merge complexity for batch accuracy. Kappa simplifies operations to one codebase, reprocessing historical data by replaying the immutable log from offset 0.',
    lessonSlug: 'data-pipelines-architectures'
  },
  {
    id: 'medallion-architecture',
    term: 'Medallion Architecture (Bronze / Silver / Gold)',
    category: 'Databases & Analytics',
    summary: 'Multi-hop lakehouse organization that progressively refines data quality from raw Bronze through cleansed Silver to curated Gold.',
    details:
      'Bronze keeps append-only raw records for audit/replay; Silver deduplicates, validates, and conforms schemas; Gold delivers business-ready star schemas, KPI aggregates, and ML feature tables.',
    lessonSlug: 'data-pipelines-architectures'
  },
  {
    id: 'gitops',
    term: 'GitOps',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Operational model where Git is the single source of truth for declarative infrastructure and application state, reconciled continuously by an in-cluster agent.',
    details:
      'Instead of CI pushing kubectl apply with broad cluster credentials, a pull-based controller (ArgoCD or Flux) watches Git, detects drift between desired and live cluster state, and converges automatically with full auditability.',
    lessonSlug: 'devops-cicd'
  },
  {
    id: 'canary-vs-blue-green',
    term: 'Canary vs Blue-Green Deployment',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Progressive traffic shifting to a small subset of users (Canary) versus running two identical full environments and flipping the router (Blue-Green).',
    details:
      'Canary limits blast radius (e.g., 5% -> 25% -> 100%) while validating error rates and p99 latency automatically. Blue-Green provides instant cutover and rollback at the cost of temporarily doubling compute capacity.',
    lessonSlug: 'devops-cicd'
  },
  {
    id: 'readiness-vs-liveness-probe',
    term: 'Readiness vs Liveness Probe',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Kubernetes health checks that control Service traffic routing (readiness) versus container restarts (liveness).',
    details:
      'Failing a readiness probe removes the Pod IP from Service Endpoints so no new traffic arrives while it warms up or is overloaded. Failing a liveness probe kills and restarts the container — never point liveness at external databases.',
    lessonSlug: 'containers-kubernetes'
  },
  {
    id: 'sbom-slsa',
    term: 'SBOM & SLSA Provenance',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'A machine-readable inventory of every package inside an artifact (SBOM) paired with cryptographic build attestation (SLSA).',
    details:
      'Software Bills of Materials (SPDX/CycloneDX) let security teams pinpoint affected services within minutes of a new CVE (like Log4Shell). SLSA provenance signed with Cosign proves the image was built from a specific Git commit on a trusted runner.',
    lessonSlug: 'devsecops-supply-chain'
  },
  {
    id: 'admission-controller',
    term: 'Kubernetes Admission Controller (OPA / Kyverno)',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Cluster-boundary webhook that intercepts API requests before persistence to enforce security, signature, and compliance policies.',
    details:
      'Validates or mutates Pod specs before etcd storage, rejecting unsigned container images, privileged containers, or missing resource limits even if someone bypasses CI.',
    lessonSlug: 'devsecops-supply-chain'
  },
  {
    id: 'feature-store',
    term: 'Feature Store',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Dual-storage layer (offline warehouse + low-latency online store) that serves consistent ML features for both training and real-time inference.',
    details:
      'Eliminates training-serving skew by computing transformations once and materializing point-in-time historical snapshots for training alongside <10 ms key-value lookups (Redis/DynamoDB) for live serving.',
    lessonSlug: 'mlops-lifecycle'
  },
  {
    id: 'model-registry',
    term: 'Model Registry',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Centralized catalog tracking versioned ML model binaries, training datasets, hyperparameters, evaluation metrics, and lifecycle stages.',
    details:
      'Provides lineage from production predictions back to the exact code commit, feature snapshot, and validation metrics, enabling safe promotion (Staging -> Production) and instant rollback.',
    lessonSlug: 'mlops-lifecycle'
  },
  {
    id: 'data-vs-concept-drift',
    term: 'Data Drift vs Concept Drift',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Shifts in incoming input feature distributions P(X) (data drift) versus changes in the underlying relationship P(y|X) (concept drift).',
    details:
      'Data drift can be detected immediately on live inference inputs (via PSI or KL-divergence) before labels arrive. Concept drift degrades accuracy even when inputs look familiar and requires ground-truth feedback loops to trigger retraining.',
    lessonSlug: 'mlops-lifecycle'
  },
  {
    id: 'ids-vs-ips',
    term: 'IDS vs IPS',
    category: 'Security',
    summary: 'Detecção passiva de intrusões (IDS) em cópia de tráfego versus bloqueio ativo inline em tempo real (IPS).',
    details:
      'O IDS opera fora da linha principal (SPAN/TAP) gerando alertas sem introduzir latência ou risco de bloqueio falso. O IPS fica inline no caminho do pacote, descartando conexões maliciosas imediatamente mediante assinaturas e anomalias.',
    lessonSlug: 'network-defense-soc'
  },
  {
    id: 'edr-vs-xdr',
    term: 'EDR vs XDR',
    category: 'Security',
    summary: 'Telemetria e resposta comportamental em endpoints (EDR) versus correlação estendida entre endpoint, rede, nuvem e e-mail (XDR).',
    details:
      'Enquanto o antivírus tradicional depende de assinaturas de arquivos, o EDR monitora processos, árvore de execução e memória para isolar hosts comprometidos. O XDR unifica sinais de EDR, firewall, identidade e SaaS em uma única linha do tempo de ataque.',
    lessonSlug: 'network-defense-soc',
    aliases: ['EDR', 'XDR']
  },
  {
    id: 'siem-vs-soar',
    term: 'SIEM vs SOAR',
    category: 'Security',
    summary: 'Centralização e correlação de logs/alertas (SIEM) combinada com orquestração automatizada de playbooks de resposta (SOAR).',
    details:
      'O SIEM ingere eventos de toda a infraestrutura e aplica regras de detecção para gerar incidentes priorizados. O SOAR executa playbooks automáticos (enriquecer IP, revogar sessão, bloquear regra no firewall) reduzindo o MTTR do SOC.',
    lessonSlug: 'network-defense-soc',
    aliases: ['SIEM', 'SOAR']
  },
  {
    id: 'ipsec-ah-esp',
    term: 'IPsec (AH & ESP)',
    category: 'Security',
    summary: 'Suíte de segurança na camada de rede (L3) que autentica e criptografa pacotes IP em modo Transporte ou Túnel.',
    details:
      'O cabeçalho AH garante integridade e autenticação sem criptografia; o ESP oferece confidencialidade, integridade e proteção contra replay. O modo Túnel encapsula o pacote IP inteiro entre gateways VPN site-to-site.',
    lessonSlug: 'network-email-security-protocols'
  },
  {
    id: 'spf-dkim-dmarc',
    term: 'SPF, DKIM & DMARC',
    category: 'Security',
    summary: 'Tríade de autenticação de e-mail via DNS que valida IPs autorizados (SPF), assinatura criptográfica (DKIM) e política de alinhamento (DMARC).',
    details:
      'O SPF lista servidores autorizados a enviar pelo domínio no registro TXT; o DKIM assina cabeçalhos e corpo com chave privada; o DMARC exige alinhamento do domínio From e instrui o receptor a monitorar, colocar em quarentena ou rejeitar.',
    lessonSlug: 'network-email-security-protocols'
  },
  {
    id: 'dnssec',
    term: 'DNSSEC',
    category: 'Security',
    summary: 'Extensões de segurança do DNS que assinam registros de zona criptograficamente para impedir falsificação e cache poisoning.',
    details:
      'Registros RRSIG são verificados por chaves públicas DNSKEY e encadeados até a zona raiz por registros DS. O DNSSEC garante autenticidade e integridade da resposta, embora não criptografe a consulta (papel do DoH/DoT).',
    lessonSlug: 'network-email-security-protocols'
  },
  {
    id: '802-1x-eap',
    term: '802.1X & EAP',
    category: 'Security',
    summary: 'Controle de acesso à rede baseado em porta (802.1X) usando o framework EAP para autenticar dispositivos antes de liberar tráfego IP.',
    details:
      'Envolve Suplicante (cliente), Autenticador (AP/switch) e Servidor de Autenticação (RADIUS). Métodos como EAP-TLS usam certificados mútuos, eliminando senhas compartilhadas vulneráveis a ataques offline.',
    lessonSlug: 'wireless-security'
  },
  {
    id: 'wpa3-sae',
    term: 'WPA3 (SAE / Dragonfly)',
    category: 'Security',
    summary: 'Padrão moderno de segurança Wi-Fi que substitui o PSK de 4 vias do WPA2 por Simultaneous Authentication of Equals (SAE).',
    details:
      'O handshake Dragonfly impede ataques de dicionário offline a partir de capturas passivas e garante Forward Secrecy por sessão, além de tornar obrigatório o Protected Management Frames (PMF).',
    lessonSlug: 'wireless-security'
  },
  {
    id: 'arp-dns-spoofing',
    term: 'ARP Spoofing & DNS Poisoning',
    category: 'Security',
    summary: 'Ataques de falsificação que redirecionam tráfego na LAN (ARP) ou na resolução de nomes (DNS) para interceptação MitM.',
    details:
      'No ARP spoofing, respostas gratuitas associam o IP do gateway ao MAC do atacante na rede local. No DNS poisoning, registros forjados contaminam o cache do resolvedor; mitigações incluem DAI, portas confiáveis e DNSSEC.',
    lessonSlug: 'network-app-attacks',
    aliases: ['DNSKEY', 'RRSIG']
  },
  {
    id: 'osi-vs-tcpip',
    term: 'Modelo OSI vs Arquitetura TCP/IP',
    category: 'Networking & Protocols',
    summary: 'Modelo conceitual de 7 camadas (OSI) comparado à pilha prática de 4 camadas da Internet (TCP/IP).',
    details:
      'O OSI separa Sessão, Apresentação e Aplicação, úteis para diagnóstico didático de protocolos e equipamentos (L2 switch, L3 roteador, L7 proxy). A arquitetura TCP/IP consolida essas camadas superiores em Aplicação e foca na interoperabilidade fim a fim.',
    lessonSlug: 'osi-tcpip-architectures'
  },
  {
    id: 'ospf-vs-bgp',
    term: 'OSPF vs BGP',
    category: 'Networking & Protocols',
    summary: 'Protocolo de roteamento interno link-state (OSPF) versus protocolo de roteamento externo path-vector entre Sistemas Autônomos (BGP).',
    details:
      'O OSPF calcula caminhos mais curtos (Dijkstra) dentro de um mesmo AS com convergência rápida baseada em custo de enlace. O BGP troca prefixos entre operadoras e provedores na Internet guiado por políticas de AS-PATH.',
    lessonSlug: 'core-ip-transport-routing'
  },
  {
    id: 'sctp-protocol',
    term: 'SCTP (Stream Control Transmission Protocol)',
    category: 'Networking & Protocols',
    summary: 'Protocolo de transporte orientado a mensagens que combina confiabilidade do TCP com multi-streaming e multi-homing nativos.',
    details:
      'Diferente do TCP, evita head-of-line blocking entre fluxos independentes dentro da mesma associação e permite failover automático entre múltiplos endereços IP do mesmo host, sendo comum em sinalização de telecom.',
    lessonSlug: 'core-ip-transport-routing'
  },
  {
    id: 'smtp-imap-pop3',
    term: 'SMTP, IMAP & POP3',
    category: 'Networking & Protocols',
    summary: 'Protocolos clássicos de correio eletrônico: envio/encaminhamento (SMTP) e acesso à caixa postal com sincronização (IMAP) ou download local (POP3).',
    details:
      'O SMTP opera no transporte de mensagens entre clientes e servidores MTA (portas 25/465/587). O IMAP mantém pastas e status sincronizados no servidor para múltiplos dispositivos, enquanto o POP3 baixa e tradicionalmente remove mensagens.',
    lessonSlug: 'application-transfer-protocols'
  },
  {
    id: 'cidr-vlsm',
    term: 'CIDR & VLSM',
    category: 'Networking & Protocols',
    summary: 'Alocação de endereços IP sem classes rígidas (CIDR) e subdivisão com máscaras de tamanho variável (VLSM).',
    details:
      'O CIDR substituiu as classes A/B/C por prefixos `/n`, permitindo agregação de rotas (supernetting). O VLSM permite fatiar um bloco em sub-redes de tamanhos diferentes conforme a demanda real de hosts (`2^h - 2`).',
    lessonSlug: 'cebraspe-ipv4-ipv6-subnetting'
  },
  {
    id: 'ipv6-ndp-slaac',
    term: 'IPv6 NDP & SLAAC',
    category: 'Networking & Protocols',
    summary: 'Descoberta de vizinhos (NDP sobre ICMPv6) substituindo o ARP, e autoconfiguração sem estado (SLAAC).',
    details:
      'No IPv6 não existe broadcast nem ARP; o NDP usa mensagens ICMPv6 Multicast (NS/NA/RS/RA) para resolver MACs e descobrir roteadores. Com SLAAC, o host gera seu próprio endereço `/64` a partir do prefixo anunciado pelo roteador.',
    lessonSlug: 'cebraspe-ipv4-ipv6-subnetting'
  },
  {
    id: 'vlan-8021q-stp',
    term: 'VLAN (802.1Q) & Spanning Tree (STP)',
    category: 'Networking & Protocols',
    summary: 'Segmentação lógica de domínios de broadcast na camada 2 (802.1Q) e bloqueio de loops físicos via STP (802.1D/1w).',
    details:
      'O padrão IEEE 802.1Q insere uma tag de 4 bytes (VID de 12 bits) em enlaces Trunk para transportar múltiplas VLANs. O STP elege um Root Bridge e coloca portas redundantes em estado Blocking para evitar tempestades de broadcast.',
    lessonSlug: 'cebraspe-l1-l2-switching-vlans'
  },
  {
    id: 'sdn-mpls-cgnat',
    term: 'SDN, MPLS & CGNAT (Perícia)',
    category: 'Networking & Protocols',
    summary: 'Separação entre planos de controle e dados (SDN), comutação por rótulos (MPLS) e compartilhamento de IPv4 público (CGNAT).',
    details:
      'O SDN centraliza decisões em um controlador programável (OpenFlow). O MPLS encaminha pacotes por rótulos L2.5 sem consultar tabela IP completa. No CGNAT (`100.64.0.0/10`), a perícia exige IP + Porta de Origem + Timestamp UTC para identificar o assinante.',
    lessonSlug: 'cebraspe-sdn-mpls-forensics'
  },
  {
    id: 'pqc-ml-kem-dsa',
    term: 'PQC (ML-KEM, ML-DSA, SLH-DSA)',
    category: 'Security',
    summary: 'Padrões NIST FIPS 203, 204 e 205 de criptografia pós-quântica resistentes ao algoritmo de Shor.',
    details:
      'FIPS 203 (ML-KEM / Kyber) realiza encapsulamento de chaves; FIPS 204 (ML-DSA / Dilithium) e FIPS 205 (SLH-DSA / SPHINCS+) proveem assinaturas digitais resistentes à computação quântica.',
    lessonSlug: 'post-quantum-hsm-pam'
  },
  {
    id: 'hsm-pam',
    term: 'HSM & PAM',
    category: 'Security',
    summary: 'Custódia física de chaves em hardware (HSM FIPS 140-3) e cofre/proxy de acessos privilegiados Just-in-Time (PAM).',
    details:
      'O HSM gera e protege chaves em hardware tamper-responsive sem expô-las em texto claro. O PAM elimina senhas compartilhadas, aplicando MFA, aprovação JIT e gravação de sessões.',
    lessonSlug: 'post-quantum-hsm-pam'
  },
  {
    id: 'zero-trust-pdp-pep',
    term: 'Zero Trust (NIST SP 800-207)',
    category: 'Security',
    summary: 'Modelo sem confiança implícita na rede, baseado em verificação contínua via PDP (Policy Engine/Admin) e PEP.',
    details:
      'Cada requisição é avaliada por identidade, postura do dispositivo e contexto antes do PEP liberar o acesso ao recurso específico.',
    lessonSlug: 'zero-trust-iam-ad-hardening'
  },
  {
    id: 'mitre-attack-cti',
    term: 'MITRE ATT&CK & CTI (STIX/TAXII)',
    category: 'Security',
    summary: 'Matriz pública de táticas e técnicas adversárias (TTPs) e troca estruturada de inteligência de ameaças (OASIS STIX 2.1 / TAXII 2.1).',
    details:
      'Enquanto IoCs (hashes/IPs) mudam rapidamente, mapear TTPs no MITRE ATT&CK e compartilhar via STIX 2.1 / TAXII 2.1 (2021) seguindo as diretrizes de troca do NIST SP 800-150 (2016) eleva a detecção resiliente no SOC/NDR.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['MITRE ATT&CK', 'ATT&CK', 'CTI', 'STIX', 'TAXII']
  },
  {
    id: 'nist-csf-2-ppsi',
    term: 'NIST CSF 2.0 & PPSI (MGI)',
    category: 'Security',
    summary: 'Framework de cibersegurança em 6 funções (Govern no centro, fev/2024) e Programa de Privacidade e SI da SGD/MGI.',
    details:
      'O CSF 2.0 (2024) adicionou a função GOVERN (GV) às funções Identify (ID), Protect (PR), Detect (DE), Respond (RS) e Recover (RC). O PPSI estrutura diagnóstico e maturidade em órgãos do SISP.',
    lessonSlug: 'governance-ppsi-csf-itil',
    aliases: ['CSF 2.0', 'GV', 'ID', 'PR', 'DE', 'RS', 'RC', 'CSF', 'CSWP', 'GOVERN']
  },
  {
    id: 'rto-rpo-bia',
    term: 'BIA, RTO, RPO & MTD',
    category: 'Security',
    summary: 'Métricas de continuidade de negócios (NIST SP 800-34 r1) para perda aceitável de dados (RPO) e tempo de retomada (RTO).',
    details:
      'A BIA identifica processos críticos. O RPO define a janela máxima de perda de dados; o RTO define o tempo máximo de restauração (sempre ≤ MTD).',
    lessonSlug: 'security-architecture-bcm-dr',
    aliases: ['BIA', 'RTO', 'RPO', 'MTD', 'BCM', 'BCP', 'DR', 'DRP', 'SCRM', 'CUI', 'ROI', 'AU', 'CM', 'CP', 'IR', 'RA', 'SC', 'SR']
  },
  {
    id: 'lgpd-res-15-anpd',
    term: 'LGPD & Res. CD/ANPD nº 15/2024',
    category: 'Security',
    summary: 'Lei Geral de Proteção de Dados (13.709/2018) e regulamento de comunicação de incidentes à ANPD em 3 dias úteis.',
    details:
      'Estabelece bases legais (Art. 7º e 11), direitos dos titulares, papel do Encarregado (Res. 18/2024) e comunicação de incidentes com risco relevante em até 3 dias úteis.',
    lessonSlug: 'lgpd-anpd-marco-civil-eca',
    aliases: ['LGPD', 'ANPD', 'DPO', 'ECA', 'ISP', 'STF', 'CF', 'EC', 'LXXIX']
  },
  {
    id: 'red-blue-purple-team',
    term: 'Red Team, Blue Team & Purple Team',
    category: 'Security',
    summary: 'Simulação ofensiva (Red), defesa operacional 24x7 (Blue) e colaboração ataque-defesa em ciclo fechado (Purple).',
    details:
      'O Red Team emula adversários reais para testar pessoas, processos e tecnologia; o Blue Team monitora, detecta e contém no SOC/CSIRT; o Purple Team une ambos em tempo real para validar e calibrar regras de detecção.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['Red Team', 'Blue Team', 'Purple Team']
  },
  {
    id: 'bas-breach-simulation',
    term: 'BAS (Breach and Attack Simulation)',
    category: 'Security',
    summary: 'Simulação automatizada e contínua de ataques e TTPs para testar se alertas de SIEM, EDR e NDR continuam funcionando.',
    details:
      'Plataformas de BAS executam cenários seguros inspirados no MITRE ATT&CK em produção/homologação para detectar regressões de telemetria após mudanças de rede ou regras.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['BAS']
  },
  {
    id: 'ioc-vs-ttp',
    term: 'IoC vs TTP (Pirâmide da Dor)',
    category: 'Security',
    summary: 'IoCs são artefatos estáticos (hashes, IPs, domínios) na base da Pirâmide da Dor; TTPs são comportamentos adversários no topo.',
    details:
      'Na Pirâmide da Dor (David Bianco), alterar hashes MD5 ou IPs custa quase nada ao atacante, enquanto mudar TTPs (Tactics, Techniques, and Procedures) impõe alto custo operacional.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['IoC', 'IoCs', 'TTP', 'TTPs']
  },
  {
    id: 'ndr-network-detection',
    term: 'NDR (Network Detection and Response)',
    category: 'Security',
    summary: 'Análise comportamental de tráfego de rede (Leste-Oeste e Norte-Sul) para detectar C2, beaconing e movimento lateral sem agente.',
    details:
      'Recebe cópias de tráfego via SPAN/TAP ou fluxos e identifica anomalias mesmo em ativos legados ou IoT onde não é possível instalar EDR.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['NDR', 'SPAN', 'TAP']
  },
  {
    id: 'csirt-soc',
    term: 'CSIRT & SOC',
    category: 'Security',
    summary: 'SOC realiza monitoramento contínuo 24x7; CSIRT (Computer Security Incident Response Team) conduz investigação, contenção e recuperação.',
    details:
      'O SOC tria alertas e correlaciona eventos no SIEM; quando um alerta escala para incidente confirmado, o CSIRT assume contenção, coleta forense, erradicação e lições aprendidas.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['CSIRT', 'SOC']
  },
  {
    id: 'mttd-mttr',
    term: 'MTTD & MTTR',
    category: 'Security',
    summary: 'MTTD mede o tempo médio para detectar um comprometimento; MTTR mede o tempo médio para conter e responder ao incidente.',
    details:
      'Exercícios Purple Team e NDR reduzem o MTTD (Mean Time to Detect); playbooks SOAR bem calibrados e CSIRT treinado reduzem o MTTR (Mean Time to Respond).',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['MTTD', 'MTTR']
  },
  {
    id: 'c2-beaconing',
    term: 'C2 (Command and Control) & Beaconing',
    category: 'Security',
    summary: 'Canal pelo qual o atacante controla máquinas comprometidas (C2) e sinais periódicos enviados pelo malware ao servidor remoto (beaconing).',
    details:
      'O beaconing ocorre em intervalos regulares (com ou sem jitter) via HTTP/HTTPS ou DNS e é detectado por sensores NDR e logs de proxy/DNS.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['C2', 'Beaconing', 'beaconing']
  },
  {
    id: 'apt-threat',
    term: 'APT (Advanced Persistent Threat)',
    category: 'Security',
    summary: 'Adversário sofisticado e persistente com recursos elevados que mantém acesso furtivo prolongado a alvos estratégicos.',
    details:
      'Campanhas APT combinam engenharia social direcionada, técnicas fileless, movimentação lateral e exfiltração lenta para evadir controles baseados apenas em assinaturas.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['APT', 'APTs']
  },
  {
    id: 'isac-tlp',
    term: 'ISAC & TLP (Traffic Light Protocol)',
    category: 'Security',
    summary: 'ISACs são centros setoriais de troca de CTI (ex.: FS-ISAC); TLP classifica com quem a inteligência pode ser compartilhada.',
    details:
      'O TLP (RED, AMBER+STRICT, AMBER, GREEN, CLEAR) define os limites de distribuição ao compartilhar informações de ameaças conforme o NIST SP 800-150 (2016), após sanitização de PII.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['ISAC', 'ISACs', 'FS-ISAC', 'TLP', 'PII']
  },
  {
    id: 'worm-ntp-utc',
    term: 'WORM, NTP & UTC (NIST SP 800-92)',
    category: 'Security',
    summary: 'Armazenamento imutável (WORM) e sincronização de relógios via NTP em UTC para preservar integridade e cronologia de logs.',
    details:
      'O NIST SP 800-92 (set/2006) recomenda centralizar logs com proteção em trânsito (TLS), sincronização via NTP em UTC e guarda íntegra (assinatura ou mídia WORM — Write Once Read Many).',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['WORM', 'NTP', 'UTC']
  },
  {
    id: 'ja3-ja4',
    term: 'JA3 / JA4 (TLS Fingerprinting)',
    category: 'Security',
    summary: 'Impressões digitais extraídas dos parâmetros do ClientHello/ServerHello TLS para identificar clientes e malwares mesmo em tráfego cifrado.',
    details:
      'Sem descriptografar o payload, sensores NDR calculam hashes JA3/JA4 a partir de versão TLS, cipher suites e extensões, revelando ferramentas de C2 conhecidas.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['JA3', 'JA4']
  },
  {
    id: 'nist-sp-800-61-r3',
    term: 'NIST SP 800-61 Rev. 3 (2025)',
    category: 'Security',
    summary: 'Revisão 3 do guia de resposta a incidentes do NIST (abr/2025), estruturada como Perfil Comunitário das 6 funções do CSF 2.0.',
    details:
      'Substitui a visão isolada de 4 fases da Rev. 2 (2012) integrando Govern, Identify, Protect, Detect, Respond e Recover ao ciclo contínuo de gestão de riscos.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['NIST SP 800-61', '800-61 r3', '800-61']
  },
  {
    id: 'nist-sp-800-150',
    term: 'NIST SP 800-150 (2016)',
    category: 'Security',
    summary: 'Guia do NIST (out/2016) para compartilhamento de Cyber Threat Intelligence, governança, confiança entre pares e sanitização.',
    details:
      'Define objetivos, papéis, sanitização de dados sensíveis e modelos de troca em redes como ISACs; na prática atual, é combinado com padrões OASIS STIX 2.1 e TAXII 2.1 (jun/2021).',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['NIST SP 800-150', '800-150']
  },
  {
    id: 'nist-sp-800-92',
    term: 'NIST SP 800-92 (2006)',
    category: 'Security',
    summary: 'Guia do NIST (set/2006) para gestão segura de logs: geração, transmissão cifrada, sincronização temporal e retenção.',
    details:
      'Estabelece controles para evitar perda ou adulteração de trilhas de auditoria usadas por SIEM, NDR e equipes forenses.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['NIST SP 800-92', '800-92']
  },
  {
    id: 'misp-platform',
    term: 'MISP (Malware Information Sharing Platform)',
    category: 'Security',
    summary: 'Plataforma open-source para coleta, correlação e compartilhamento de IoCs, eventos de ameaça e feeds STIX/TAXII.',
    details:
      'Permite que SOCs e CSIRTs recebam feeds de ISACs, apliquem TLP e exportem indicadores estruturados para SIEM, NDR e firewalls.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['MISP']
  },
  {
    id: 'dns-sinkhole-rpz',
    term: 'DNS Sinkhole & RPZ (Response Policy Zone)',
    category: 'Security',
    summary: 'Técnica que redireciona consultas DNS para domínios maliciosos (sinkhole) usando regras de política no resolvedor (RPZ).',
    details:
      'Interrompe canais de C2 baseados em DNS e identifica imediatamente quais hosts internos tentaram resolver o domínio comprometido.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['RPZ', 'sinkhole']
  },
  {
    id: 'smb-wmi-lateral',
    term: 'SMB & WMI (Movimento Lateral)',
    category: 'Security',
    summary: 'Protocolos administrativos Windows (SMB para compartilhamentos e WMI para execução remota) frequentemente abusados em movimento lateral.',
    details:
      'Mapeados no MITRE ATT&CK (T1021.002 SMB e T1047 WMI), permitem que atacantes com credenciais válidas executem comandos entre estações e servidores.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['SMB', 'WMI']
  },
  {
    id: 'krbtgt-tier-0',
    term: 'KRBTGT & Tier 0 (Active Directory)',
    category: 'Security',
    summary: 'Tier 0 reúne ativos críticos de identidade (Domain Controllers); KRBTGT é a conta cujo segredo assina tickets TGT do Kerberos.',
    details:
      'Se o hash da conta KRBTGT for comprometido (Golden Ticket), exige rotação dupla da senha durante a erradicação para invalidar tickets forjados.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['KRBTGT', 'Tier 0', 'TGT']
  },
  {
    id: 'kri-key-risk-indicator',
    term: 'KRI (Key Risk Indicator)',
    category: 'Security',
    summary: 'Indicador-Chave de Risco usado para alertar a governança quando a exposição a risco se aproxima do limite tolerado.',
    details:
      'Exemplo em Defesa Cibernética: percentual de servidores críticos sem envio de logs ao SIEM ou tempo médio de correção acima da meta definida.',
    lessonSlug: 'cti-purple-incident-response',
    aliases: ['KRI', 'KRIs']
  },
  {
    id: 'cve-cvss-epss-kev',
    term: 'CVE, CVSS, EPSS & CISA KEV',
    category: 'Security',
    summary: 'Identificador único de falha (CVE), gravidade técnica (CVSS), probabilidade de exploração em 30 dias (EPSS) e catálogo de falhas já exploradas (CISA KEV).',
    details:
      'Priorização baseada em risco (GAV) combina CVSS com EPSS e CISA KEV para corrigir primeiro o que está sendo ativamente explorado em ativos críticos.',
    lessonSlug: 'risk-vulnerability-patch',
    aliases: ['GAV', 'CVE', 'CVEs', 'CVSS', 'EPSS', 'KEV', 'CISA']
  },
  {
    id: 'patch-sla-cmdb-cspm',
    term: 'CMDB, SLA, CSPM & PDCA/SGSI',
    category: 'Security',
    summary: 'Inventário de ativos (CMDB), prazo de remediação (SLA), postura em nuvem (CSPM) e ciclo de melhoria contínua (PDCA) no SGSI.',
    details:
      'O NIST SP 800-40 Rev. 4 (abr/2022) e a ISO/IEC 27001:2022 integram inventário (CMDB), avaliação de risco (NIST SP 800-30 Rev. 1, set/2012) e SLAs de patching.',
    lessonSlug: 'risk-vulnerability-patch',
    aliases: ['CMDB', 'SLA', 'CSPM', 'PDCA', 'SGSI', 'NBR', 'ISO', 'IEC']
  },
  {
    id: 'sast-dast-sca-sbom',
    term: 'SAST, DAST, SCA & SBOM (DevSecOps)',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Análise estática de código (SAST), teste dinâmico em execução (DAST), composição de dependências (SCA) e inventário de software (SBOM).',
    details:
      'SAST analisa AST/CFG/DFG no código-fonte (ex.: CodeQL, SonarQube); DAST testa a aplicação rodando (ex.: OWASP ZAP); SCA e SBOM rastreiam bibliotecas de terceiros.',
    lessonSlug: 'appsec-devsecops-ai-security',
    aliases: ['SAST', 'DAST', 'SCA', 'SBOM', 'AST', 'CFG', 'DFG', 'QL', 'ZAP', 'IDE', 'SDL', 'SDLC', 'CLASP', 'STRIDE']
  },
  {
    id: 'nist-ssdf-ai-rmf',
    term: 'NIST SSDF (800-218 / 800-218A) & AI RMF (AI 100-1)',
    category: 'Security',
    summary: 'Práticas de desenvolvimento seguro (SSDF v1.1, fev/2022; GenAI 800-218A, jul/2024) e gestão de risco de IA (AI RMF 1.0, jan/2023).',
    details:
      'O SSDF organiza práticas em PO, PS, PW e RV; o AI RMF estrutura a governança de IA nas funções GOVERN, MAP, MEASURE e MANAGE frente a riscos de LLM/RAG e OWASP LLM Top 10.',
    lessonSlug: 'appsec-devsecops-ai-security',
    aliases: ['SSDF', 'PO', 'PS', 'PW', 'RV', 'RMF', 'GOVERN', 'MAP', 'MEASURE', 'MANAGE', 'OWASP', 'LLM', 'RAG', 'BOLA', 'IDOR', 'SSRF', 'DLP']
  },
  {
    id: 'cloud-shared-resp-entra',
    term: 'NIST 800-145, IaaS/PaaS/SaaS, Entra ID & PIM',
    category: 'Security',
    summary: 'Modelos de serviço em nuvem (IaaS, PaaS, SaaS) com responsabilidade compartilhada e IAM corporativo (SSO, OIDC, SAML, PIM, IMDSv2).',
    details:
      'Em IaaS, PaaS e SaaS, dados e identidades (IAM) permanecem responsabilidade do cliente. Entra ID aplica Conditional Access e elevação Just-in-Time (PIM).',
    lessonSlug: 'cloud-containers-openshift',
    aliases: ['PIM', 'JIT', 'IMDSv1', 'IMDSv2', 'IaC', 'SSO', 'OIDC', 'SAML', 'IAM']
  },
  {
    id: 'k8s-openshift-scc-ebpf',
    term: 'NIST 800-190, OpenShift SCC, RBAC, KMS & eBPF',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Segurança de contêineres nas 5 camadas do NIST 800-190 (set/2017): SCC, SELinux, RBAC, Admission Controllers (OPA), KMS no etcd e eBPF (ACS).',
    details:
      'O OpenShift impõe SCC (restricted-v2), RHCOS imutável com SELinux Enforcing, imagens mínimas UBI, controle OPA/Kyverno e detecção de syscalls em runtime via eBPF/ACS.',
    lessonSlug: 'cloud-containers-openshift',
    aliases: ['SCC', 'RHCOS', 'SELinux', 'RBAC', 'OPA', 'KMS', 'ESO', 'ACS', 'UBI', 'UID', 'VM', 'GCM', 'AES-256', 'RCE']
  },
  {
    id: 'zero-trust-ad-hardening-terms',
    term: 'Zero Trust (PDP/PEP/ZTNA) & AD Hardening',
    category: 'Security',
    summary: 'Arquitetura Zero Trust (NIST SP 800-207, ago/2020) com PDP/PEP e endurecimento de AD (NTLM, SPN, TGS, LAPS, WDAC, VBS, TPM, UEFI).',
    details:
      'Inclui níveis de identidade NIST SP 800-63 (IAL, AAL, FAL), defesa contra Kerberoasting (SPN/TGS/RC4) e AS-REP Roasting, além de LAPS, WDAC e VBS/TPM.',
    lessonSlug: 'zero-trust-iam-ad-hardening',
    aliases: ['ZTNA', 'PDP', 'PE', 'PA', 'PEP', 'IAL', 'AAL', 'AAL2', 'AAL3', 'FAL', 'NTLM', 'SPN', 'TGS', 'AS-REP', 'LSASS', 'LAPS', 'WDAC', 'VBS', 'TPM', 'UEFI', 'LDAP', 'RHEL', 'MFA']
  },
  {
    id: 'crypto-modes-hash-mac',
    term: 'Cifras Simétricas, Modos (ECB/CBC/CTR/GCM) & HMAC',
    category: 'Security',
    summary: 'AES, TDEA, IDEA, RC4, modos de operação (ECB, CBC, CTR, GCM/GMAC/GHASH/AAD/SIV), padding oracle (POODLE), HMAC e KDF.',
    details:
      'AES-GCM provê AEAD (autenticidade + confidencialidade) com nonce/IV único. ECB vaza padrões (não é IND-CPA). HMAC-SHA e X3DH garantem integridade e sigilo no Signal.',
    lessonSlug: 'crypto-classic-pki-signal',
    aliases: ['AEAD', 'AES', 'AES-128', 'AES-CBC', 'AES-CTR', 'AES-ECB', 'AES-GCM', 'AES-NI', 'ECB', 'CBC', 'CTR', 'CFB', 'OFB', 'GHASH', 'GMAC', 'AAD', 'SIV', 'TDEA', 'IDEA', 'RC4', 'DES', 'HMAC', 'HMAC-SHA', 'KDF', 'IV', 'XOR', 'IND-CPA', 'CPA', 'KPA', 'SPA', 'DPA', 'POODLE', 'X3DH', 'RBG']
  },
  {
    id: 'pki-x509-icp-brasil',
    term: 'PKI, X.509, CRL/OCSP & ICP-Brasil',
    category: 'Security',
    summary: 'Infraestrutura de Chaves Públicas (AC, AR, EE, CN, SAN), revogação (CRL/LCR, OCSP), RSA (OAEP/PSS), ECC (ECDHE/ECDSA/ES256) e ICP-Brasil.',
    details:
      'Regida no Brasil pela MP 2.200-2/2001 e pelo ITI (ICP-Brasil), seguindo perfis X.509 da RFC 5280 e OCSP da RFC 6960.',
    lessonSlug: 'crypto-classic-pki-signal',
    aliases: ['PKI', 'AC', 'AR', 'EE', 'CN', 'SAN', 'CRL', 'LCR', 'OCSP', 'ITI', 'MP', 'SFN', 'RSA', 'RSA-1024', 'RSA-2048', 'RSA-3072', 'RSA-4096', 'OAEP', 'PSS', 'PKCS', 'ECC', 'ECDH', 'ECDHE', 'ECDLP', 'ECDSA', 'ES256', 'DH', 'MITM', 'SHA-1', 'SHA-2', 'SHA-256', 'SHA-3', 'SHA-384', 'SHA-512']
  },
  {
    id: 'pqc-fips-203-204-205',
    term: 'Criptografia Pós-Quântica (ML-KEM, ML-DSA, SLH-DSA)',
    category: 'Security',
    summary: 'Padrões NIST FIPS 203, 204 e 205 (13 ago/2024) contra ameaça CRQC/Shor/HNDL: reticulados (MLWE/LWE) e hashes stateless (FORS/WOTS/XMSS/LMS).',
    details:
      'Inclui troca híbrida (X25519MLKEM768), inventário CBOM, mecanismos KEM (RSA-KEM, ML-KEM) e contexto quântico (QFT, BHT, OTS).',
    lessonSlug: 'post-quantum-hsm-pam',
    aliases: ['PQC', 'ML-KEM', 'ML-DSA', 'SLH-DSA', 'CRYSTALS', 'SPHINCS', 'X25519', 'X25519MLKEM768', 'CRQC', 'HNDL', 'SHOR', 'QFT', 'BHT', 'CBOM', 'KEM', 'RSA-KEM', 'LWE', 'MLWE', 'FORS', 'WOTS', 'OTS', 'XMSS', 'LMS', 'DSA', 'STATELESS']
  },
  {
    id: 'hsm-fips-140-3-pam',
    term: 'HSM (FIPS 140-3), KMIP & Cofres PAM',
    category: 'Security',
    summary: 'Módulos de segurança de hardware (FIPS 140-3, mar/2019; TRNG, NVRAM, JCE, PKCS#11, KMIP) e gestão de acesso privilegiado (PAM, RDP, SSH, DBA).',
    details:
      'HSMs protegem chaves raiz contra adulteração física; plataformas PAM aplicam cofre de senhas, rotação automática, acesso JIT e gravação de sessões.',
    lessonSlug: 'post-quantum-hsm-pam',
    aliases: ['HSM', 'TRNG', 'NVRAM', 'JCE', 'KMIP', 'PAM', 'DBA', 'RDP', 'SSH', 'SPB', 'SSE-S3', 'QUIC', 'MTU', 'HA']
  },
  {
    id: 'malware-re-terms',
    term: 'Análise de Malware, Packers (UPX), YARA & Assembly',
    category: 'Security',
    summary: 'Análise estática/dinâmica (PE, ELF, IAT, OEP, UPX, YARA, SSDEEP, CAPE, AMSI) e engenharia reversa (x86/x64: EAX/RAX, EIP/RIP, ESP/RSP, GDB, IDA).',
    details:
      'Inclui detecção de evasão anti-VM (CPUID), assinatura YARA, fuzzy hashing SSDEEP e instruções Assembly (MOV, CALL, JMP) para localizar o OEP.',
    lessonSlug: 'malware-reverse-engineering',
    aliases: ['AMSI', 'YARA', 'SSDEEP', 'UPX', 'OEP', 'IAT', 'PE', 'ELF', 'CAPE', 'GDB', 'IDA', 'CPUID', 'EAX', 'EIP', 'ESP', 'RAX', 'RIP', 'RSP', 'MOV', 'CALL', 'JMP', 'ARM', 'ASCII']
  },
  {
    id: 'forensics-custody-fs',
    term: 'Forense Digital, Cadeia de Custódia & Sistemas de Arquivos',
    category: 'Security',
    summary: 'NIST SP 800-86 (ago/2006), CPP Arts. 158-A–158-F (Lei 13.964/2019), MFT/ADS/MACB (NTFS/FAT32/EXT4/XFS), Registro (HKCU/HKLM), FBE/TEE e OSINT/LSB.',
    details:
      'Cobre aquisição com write-blocker, preservação de memória volátil e nuvem (EBS/EFS/S3/GCS), esteganografia LSB, sanitização (800-88) e dispositivos móveis (800-101).',
    lessonSlug: 'digital-forensics-custody-os',
    aliases: ['CPP', 'MFT', 'ADS', 'NTFS', 'FAT', 'FAT12', 'FAT32', 'EXT3', 'EXT4', 'XFS', 'MACB', 'HKCU', 'HKLM', 'FBE', 'TEE', 'LSB', 'OSINT', 'POSIX', 'MDM', 'EBS', 'EFS', 'GCS', 'GCP', 'HDD', 'SSD', 'USB', 'ATA', 'JPEG', 'ZIP', 'NT']
  },
  {
    id: 'ppsi-itil-cis',
    term: 'PPSI, PNSI, ITIL 4 (SVS/SVC) & CIS Controls',
    category: 'Security',
    summary: 'Programa de Privacidade e SI (PPSI — SGD/MGI/SISP), PNSI (Dec. 9.637/2018), ITIL 4 (SVS, SVC) e CIS Controls v8 (IG1, IG2, IG3).',
    details:
      'Estrutura governança federal (PPSI/PNSI/PNCiber, TCU, BCB), cadeia de valor de serviços (ITIL 4) e grupos de implementação progressiva (IG1 a IG3).',
    lessonSlug: 'governance-ppsi-csf-itil',
    aliases: ['PPSI', 'PNSI', 'MGI', 'SGD', 'SISP', 'TCU', 'BCB', 'ITIL', 'SVS', 'SVC', 'IG1', 'IG2', 'IG3', 'IG1-IG2']
  },
  {
    id: 'web-apis-compilers',
    term: 'Web APIs (REST/GraphQL/SOAP), XML/XXE & Tradutores',
    category: 'Foundations & Traffic',
    summary: 'HTTP/REST (RFC 9110, GET/POST/PUT/DELETE/HEAD), GraphQL, SOAP/XML/XSD/DTD (XXE), POO/DOM e tradutores (GCC, NASM, GAS, JVM, PVM, V8).',
    details:
      'Cobre semântica HTTP, riscos OWASP API (API1/API4/API8), execução em VMs (JVM/PVM/V8 JIT), linguagens (JS/POO/CRUD) e etapas de compilação/ligação.',
    lessonSlug: 'web-apis-languages-translators',
    aliases: ['CRUD', 'GET', 'POST', 'PUT', 'HEAD', 'URI', 'UTF-8', 'DOM', 'POO', 'SOAP', 'XML', 'XSD', 'DTD', 'XXE', 'GCC', 'NASM', 'GAS', 'JVM', 'PVM', 'V8', 'JS', 'API1', 'API4', 'API8', 'A01']
  },
  {
    id: 'db-sqlite-wal-olap',
    term: 'SGBD, SQLite (WAL/PRAGMA), ARIES & OLAP',
    category: 'Databases & Analytics',
    summary: 'Arquitetura ANSI/SPARC, SQL (DDL/DML/DCL/TCL), ACID/MVCC/BASE, SQLite embarcado (WAL, PRAGMA, VACUUM), ARIES (REDO/UNDO) e OLAP (ROLAP/MOLAP/HOLAP).',
    details:
      'Logs de transação (REDO/UNDO) e modo WAL do SQLite garantem commit atômico e trilha forense; bancos NoSQL usam BASE/BSON e DWs usam OLAP.',
    lessonSlug: 'databases-sqlite-logs-nosql',
    aliases: ['SGBD', 'ANSI', 'SPARC', 'DDL', 'DML', 'DCL', 'TCL', 'ACID', 'MVCC', 'BASE', 'WAL', 'PRAGMA', 'VACUUM', 'ARIES', 'REDO', 'UNDO', 'BSON', 'OLAP', 'OLTP', 'ROLAP', 'MOLAP', 'HOLAP', 'SCRAM', 'ERP', 'SAVEPOINT', 'ROLLBACK', 'COMMIT']
  },
  {
    id: 'ai-ml-dl-pln',
    term: 'ML, Deep Learning (CNN/RNN/LSTM), PLN/LLMs & XAI',
    category: 'DevOps, DevSecOps & MLOps',
    summary: 'Aprendizado Supervisionado/Reforço (RL/PPO/RLHF/SFT), CNN/RNN/LSTM/MLP/SVM/PCA/DBSCAN/TF-IDF, explicabilidade (SHAP/LIME) e GPU.',
    details:
      'Inclui métricas e algoritmos clássicos de ML/DL/PLN, ajuste fino (SFT/RLHF) de modelos GPT/LLM e explicabilidade para revisão de decisões (LGPD Art. 20).',
    lessonSlug: 'ai-ml-dl-nlp-llms',
    aliases: ['ML', 'DL', 'PLN', 'CNN', 'RNN', 'LSTM', 'MLP', 'SVM', 'PCA', 'DBSCAN', 'TF-IDF', 'RL', 'RLHF', 'PPO', 'SFT', 'GPT', 'GPU', 'SHAP', 'LIME', 'SGD']
  },
  {
    id: 'tor-onion-routing',
    term: 'Rede TOR, Onion Routing (.onion v3) & SOCKS5',
    category: 'Networking & Protocols',
    summary: 'Roteamento em cebola em 3 saltos (Guard, Middle, Exit), Hidden Services v3, proxy SOCKS5, E2E, HSTS, PCAP e correlação de tráfego.',
    details:
      'No TOR, cada salto conhece apenas o anterior e o próximo; o Exit Node enxerga tráfego não cifrado (exigindo HTTPS/HSTS E2E), e fluxos WAN/PCAP podem sofrer correlação temporal.',
    lessonSlug: 'tor-anonymity-network-security',
    aliases: ['TOR', 'SOCKS', 'SOCKS5', 'E2E', 'HSTS', 'PCAP', 'WAN', 'DSCP']
  },
  {
    id: 'net-def-soc-terms',
    term: 'NGFW, IDPS (NIDS/NIPS), EPP, PAT & ZTNA',
    category: 'Security',
    summary: 'Firewalls de próxima geração (NGFW/DPI), detecção/prevenção de intrusões (IDPS/NIDS/NIPS), antivírus (EPP/AV), PAT e ZTNA.',
    details:
      'Inclui tradução de portas (PAT), proxies (HTTP/SOCKS), camadas OSI (L3/L4/L4-L7/L7), monitoramento de memória (AMSI) e proteção de perímetro.',
    lessonSlug: 'network-defense-soc',
    aliases: ['NGFW', 'DPI', 'IDPS', 'NIDS', 'NIPS', 'EPP', 'AV', 'PAT', 'DMZ', 'OSI', 'SSL', 'L4', 'L4-L7', 'URL', 'VPN', 'WAF']
  },
  {
    id: 'net-app-attacks-terms',
    term: 'Ataques L2/L3/L7: CAM, DAI, BCP 38, CSP, CORS & RPKI',
    category: 'Security',
    summary: 'Tabela CAM, Dynamic ARP Inspection (DAI), Ingress Filtering (BCP 38/uRPF), Content-Security-Policy (CSP), CORS, ORM, RPKI e CDN.',
    details:
      'Cobre defesas contra MAC Flooding (CAM), ARP Spoofing (DAI), IP Spoofing (BCP 38), XSS (CSP), SQLi (ORM) e DDoS (Anycast/CDN).',
    lessonSlug: 'network-app-attacks',
    aliases: ['CAM', 'DAI', 'BCP', 'CSP', 'CORS', 'ORM', 'RPKI', 'CDN', 'ICMP', 'TXID', 'AAAA', 'OTP', 'ASLR', 'DEP', 'NX', 'LAN']
  },
  {
    id: 'net-email-ipsec-terms',
    term: 'IPsec (AH/ESP/NAT-T), DNSSEC (KSK/ZSK/NSEC3) & DMARC',
    category: 'Networking & Protocols',
    summary: 'Protocolos IPsec (AH/ESP/NAT-T/IKE), registros DNSSEC (KSK/ZSK/NSEC/NSEC3/DS/TXT/MX/PTR/CNAME) e relatórios DMARC (RUA/SMTP/S/MIME/PGP).',
    details:
      'Diferencia confidencialidade (ESP/PGP/MIME) de integridade/autenticidade (AH/DNSSEC/DKIM/DMARC), além de portas e limites (10 lookups SPF).',
    lessonSlug: 'network-email-security-protocols',
    aliases: ['AH', 'ESP', 'NAT-T', 'IKE', 'KSK', 'ZSK', 'NSEC', 'NSEC3', 'DS', 'TXT', 'MX', 'PTR', 'CNAME', 'RUA', 'SMTP', 'MIME', 'PGP', 'PSK', 'SERVFAIL', 'CRM']
  },
  {
    id: 'wifi-8021x-terms',
    term: 'Wi-Fi (WEP/WPA/WPA2/WPA3), 802.1X, EAP-TLS/PEAP & NAC',
    category: 'Networking & Protocols',
    summary: 'Evolução Wi-Fi (WEP RC4/CRC-32/ICV/FMS/PTW, TKIP/MIC, WPA2 AES-CCMP, WPA3 SAE/GCMP-256/PMF/OWE), 802.1X (AP/RADIUS/FQDN) e NAC.',
    details:
      'Cobre métodos EAP (EAP-TLS, PEAP, EAP-TTLS), ocultação de SSID, proteção de quadros de gerenciamento (PMF) e controle contextual (NAC/BYOD).',
    lessonSlug: 'wireless-security',
    aliases: ['WEP', 'WPA', 'WPA2', 'WPA2-PSK', 'WPA3', 'WPA3-SAE', 'AES-CCMP', 'GCMP-256', 'CBC-MAC', 'CRC-32', 'ICV', 'FMS', 'PTW', 'TKIP', 'MIC', 'SAE', 'PMF', 'OWE', 'EAP', 'EAP-TLS', 'EAP-TTLS', 'PEAP', 'TTLS', 'RADIUS', 'FQDN', 'SSID', 'NAC', 'BYOD', 'AP', 'CA']
  },
  {
    id: 'coesao-referencial-fgv',
    term: 'Coesão Referencial (Anáfora, Catáfora, Dêixis & Elipse)',
    category: 'Foundations & Traffic',
    summary: 'Mecanismos de retomada (anáfora), antecipação (catáfora), referência situacional (dêixis), omissão recuperável (elipse) e hiperonímia.',
    details:
      'Garantem continuidade semântica sem ambiguidade ou repetição excessiva: esse retoma (anáfora), este antecipa (catáfora) ou aponta o mais próximo, e aquele aponta o mais distante.',
    lessonSlug: 'coesao-conectores-relacoes-logicas'
  },
  {
    id: 'conectores-logicos-fgv',
    term: 'Conectores Lógicos (Causa × Explicação / Concessão × Adversidade)',
    category: 'Foundations & Traffic',
    summary: 'Relações lógicas entre orações coordenadas e subordinadas e regras de comutação com manutenção de sentido na FGV.',
    details:
      'Distingue causa (motivo real) de explicação (justificativa da fala), consequência (efeito) de conclusão (dedução) e adversidade (indicativo) de concessão (subjuntivo).',
    lessonSlug: 'coesao-conectores-relacoes-logicas'
  },
  {
    id: 'ortografia-termos-oracao',
    term: 'Acordo Ortográfico & Termos da Oração (OD, OI, CN, AA)',
    category: 'Foundations & Traffic',
    summary: 'Regras de acentuação e hífen vigentes, classes de palavras e distinção entre Objeto Direto/Indireto, Complemento Nominal (CN) e Adjunto Adnominal (AA).',
    details:
      'CN completa nome abstrato com sentido paciente; AA determina ou age junto ao substantivo. O verbo haver (= existir) é impessoal no singular.',
    lessonSlug: 'ortografia-classes-estrutura-frase',
    aliases: ['OD', 'OI', 'CN', 'AA', 'COM', 'SEM']
  },
  {
    id: 'periodo-composto-paralelismo',
    term: 'Período Composto, Adjetivas & Paralelismo (ISSO / o qual)',
    category: 'Foundations & Traffic',
    summary: 'Coordenação vs subordinação (substantivas, adjetivas restritivas/explicativas, adverbiais), orações reduzidas e paralelismo sintático.',
    details:
      'Adjetiva sem vírgula restringe parte do conjunto; com vírgulas explica todo o conjunto. Paralelismo exige simetria formal nos termos coordenados.',
    lessonSlug: 'periodo-composto-coordenacao-subordinacao-paralelismo',
    aliases: ['ISSO', 'TODOS', 'APENAS', 'OS', 'QUE']
  },
  {
    id: 'pontuacao-verbos-colocacao',
    term: 'Pontuação, Correlação Verbal & Colocação Pronominal',
    category: 'Foundations & Traffic',
    summary: 'Vírgula sintática, correlação entre tempos do subjuntivo e indicativo e regras de próclise, mesóclise e ênclise.',
    details:
      'Nunca se separa sujeito de verbo por vírgula única. Palavras atrativas exigem próclise, mas vírgula após advérbio anteposto pede ênclise.',
    lessonSlug: 'pontuacao-tempos-modos-colocacao'
  },
  {
    id: 'concordancia-regencia-crase-fgv',
    term: 'Concordância (PA × IIS), Regência & Crase',
    category: 'Foundations & Traffic',
    summary: 'Distinção entre Partícula Apassivadora (VTD + SE) e Índice de Indeterminação (VTI/VI/VL + SE), regência com relativos e crase.',
    details:
      'VTD + SE concorda com o sujeito paciente; VTI/VI + SE fica sempre na 3ª pessoa do singular. Crase funde preposição a + artigo a(s) ou aquele(a).',
    lessonSlug: 'concordancia-regencia-crase',
    aliases: ['VTD', 'VTI', 'VTDI', 'VI', 'VL', 'IIS', 'FACULTATIVA']
  },
  {
    id: 'semantica-figuras-reescrita-fgv',
    term: 'Semântica Vocabular, Figuras & Reescrita FGV',
    category: 'Foundations & Traffic',
    summary: 'Denotação vs conotação, polissemia, parônimos (ratificar/retificar), figuras (metáfora, metonímia, zeugma, silepse) e reescrita.',
    details:
      'Avalia equivalência semântica em voz passiva, discurso indireto e eliminação de ambiguidade e pleonasmos viciosos.',
    lessonSlug: 'semantica-figuras-reescrita-fgv',
    aliases: ['ALTERA']
  },
  {
    id: 'tipologia-falacias-fgv',
    term: 'Tipologia Textual, Lógica Argumentativa & Falácias',
    category: 'Foundations & Traffic',
    summary: 'Tipos (narração, descrição, dissertação, injunção), dedução vs indução, silogismo, entimema e falácias (falsa causa, falso dilema, ad hominem).',
    details:
      'Orienta a leitura crítica FGV evitando erros de extrapolação, redução e contradição frente ao texto-base.',
    lessonSlug: 'tipologia-generos-logica-interpretacao-fgv',
    aliases: ['NÃO']
  }
];
