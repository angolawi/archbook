export interface GlossaryTerm {
  id: string;
  term: string;
  category:
    | 'Foundations & Traffic'
    | 'Code Design'
    | 'Data & Storage'
    | 'Distributed Systems'
    | 'Messaging & Events'
    | 'Resilience'
    | 'Security';
  summary: string;
  details: string;
  lessonSlug?: string;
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
  }
];
