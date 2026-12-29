import type { LessonMetaTranslation, ModuleTranslation } from '@/i18n/types';

export const PT_BR_MODULES: Record<string, ModuleTranslation> = {
  foundations: {
    title: 'Fundamentos & Tráfego',
    shortTitle: 'Fundamentos',
    description:
      'Requisitos, percentis de latência, estimativas, SLIs/SLOs, load balancing e proteção de tráfego.'
  },
  'code-design': {
    title: 'Design de Código',
    shortTitle: 'Design de Código',
    description:
      'SOLID em Java de produção, design patterns táticos, arquitetura limpa/hexagonal e DDD.'
  },
  'data-storage': {
    title: 'Dados & Armazenamento',
    shortTitle: 'Dados',
    description:
      'B-Trees vs LSM, transações e isolamento, replicação, sharding, consistent hashing e caching com Redis.'
  },
  'databases-analytics': {
    title: 'Bancos de Dados & Arquiteturas de Dados',
    shortTitle: 'Bancos de Dados',
    description:
      'Modelagem ER/EER, normalização (1FN–5FN), SQL detalhado, DW/OLAP dimensional, Data Lake & Lakehouse, ETL/ELT, Lambda, Kappa e Medallion.'
  },
  'distributed-systems': {
    title: 'Sistemas Distribuídos',
    shortTitle: 'Distribuídos',
    description:
      'CAP & PACELC, modelos de consistência, idempotência, consenso Raft e locks distribuídos com fencing.'
  },
  messaging: {
    title: 'Mensageria & Eventos',
    shortTitle: 'Mensageria',
    description:
      'Filas vs logs do Kafka, garantias de entrega, transactional outbox, sagas com Zeebe/Kafka, CQRS e event sourcing.'
  },
  resilience: {
    title: 'Resiliência & Operações',
    shortTitle: 'Resiliência',
    description:
      'Timeouts, retries com jitter, circuit breakers, bulkheads e observabilidade em produção.'
  },
  security: {
    title: 'Segurança',
    shortTitle: 'Segurança',
    description:
      'OAuth 2.0 & OIDC, ciclo de vida seguro de JWT, TLS/mTLS e endurecimento de APIs.'
  },
  'devops-mlops': {
    title: 'DevOps, DevSecOps & MLOps',
    shortTitle: 'DevOps & MLOps',
    description:
      'CI/CD & GitOps, scheduling e autoscaling no Kubernetes, segurança da supply chain e ciclo de vida de modelos de ML.'
  },
  'case-studies': {
    title: 'Estudos de Caso',
    shortTitle: 'Estudos de Caso',
    description:
      'Arquiteturas completas de entrevista: encurtador de URL, chat, news feed, pagamentos instantâneos (Pix) e agendamento médico.'
  },
  networking: {
    title: 'Redes & Protocolos',
    shortTitle: 'Redes',
    description:
      'Modelos OSI e TCP/IP, arquiteturas cliente-servidor e P2P, protocolos de transporte, roteamento e aplicação.'
  },
  'cyber-defense-ops': {
    title: 'Riscos, Defesa Cibernética & Incidentes',
    shortTitle: 'Defesa Cibernética',
    description:
      'GAV, NIST 800-30/40/61/150/218, MITRE ATT&CK, CTI, NDR, AppSec/IA (AI RMF) e Cloud/OpenShift.'
  },
  'identity-crypto-pqc': {
    title: 'Identidades, Zero Trust, Criptografia & PQC',
    shortTitle: 'Zero Trust & PQC',
    description:
      'Zero Trust (NIST 800-207), Active Directory, Hardening Windows/RHEL, Criptografia Clássica, PQC (FIPS 203-205), HSM e PAM.'
  },
  'forensics-malware-os': {
    title: 'Forense Digital, Malware & Sistemas Operacionais',
    shortTitle: 'Forense & Malware',
    description:
      'Análise de malware, engenharia reversa, cadeia de custódia, NIST 800-86/88/101, sistemas de arquivos e recuperação.'
  },
  'governance-lgpd-ppsi': {
    title: 'Governança, Continuidade, PPSI & LGPD',
    shortTitle: 'Governança & LGPD',
    description:
      'NIST 800-53/34/161, CSF 2.0, PPSI/MGI, ITIL 4, LGPD, Resoluções ANPD, Marco Civil e ECA Digital.'
  },
  'anpd-core-foundations': {
    title: 'Software, Bancos de Dados, IA & Anonimato (ANPD)',
    shortTitle: 'Software, IA & TOR',
    description:
      'Dev Web/APIs, C/Java/JS/Python, Tradutores, SQLite/Logs/NoSQL/OLAP, ML/DL/PLN/LLMs e Redes TOR.'
  },
  'fgv-portuguese': {
    title: 'Língua Portuguesa (BACEN 2026 — Banca FGV)',
    shortTitle: 'Português FGV',
    description:
      'Coesão, conectores lógicos, semântica, reescrita, norma culta (Celso Cunha) e argumentação/interpretação FGV (Othon M. Garcia).'
  }
};

export const PT_BR_LESSONS: Record<string, LessonMetaTranslation> = {
  // 01. Fundamentos & Tráfego
  'requirements-constraints': {
    title: 'Requisitos & Restrições',
    subtitle:
      'Transforme enunciados vagos de produto em metas funcionais e não funcionais concretas.',
    objectives: [
      'Separar escopo funcional de restrições não funcionais',
      'Identificar cedo gargalos ocultos de consistência e latência'
    ]
  },
  'latency-throughput': {
    title: 'Latência, Vazão & Percentis',
    subtitle:
      'Por que médias enganam, como filas distorcem a tail latency e a Lei de Little na prática.',
    objectives: [
      'Ler curvas de p50, p95 e p99 de tail latency',
      'Entender a amplificação de cauda em fan-out'
    ]
  },
  estimation: {
    title: 'Estimativas Rápidas (Back-of-Envelope)',
    subtitle:
      'Converta DAU e tamanhos de payload em QPS, armazenamento, banda e tamanho da frota em dois minutos.',
    objectives: [
      'Converter tráfego de pico e razão leitura/escrita em número de servidores',
      'Dimensionar caches em memória e retenção em disco rapidamente'
    ]
  },
  'sli-slo': {
    title: 'SLIs, SLOs & Error Budgets',
    subtitle:
      'Meça confiabilidade como o usuário realmente sente e controle o ritmo de deploys com error budgets.',
    objectives: [
      'Definir SLIs acionáveis a partir dos logs de requisição',
      'Calcular disponibilidade composta entre dependências'
    ]
  },
  'load-balancing': {
    title: 'Load Balancing',
    subtitle:
      'Uma porta de entrada para a frota — regras de roteamento, health checks, failover e deploys sem downtime.',
    objectives: [
      'Por que escalar horizontalmente falha sem um distribuidor de tráfego',
      'Round robin vs least connections sob cargas desiguais',
      'Health checks ativos que isolam nós mortos automaticamente',
      'Eliminando o load balancer como ponto único de falha',
      'Roteamento L7 por path e connection draining sem downtime'
    ]
  },
  'rate-limiting': {
    title: 'Rate Limiting & Load Shedding',
    subtitle:
      'Proteja a capacidade downstream com token buckets, janelas deslizantes no Redis e descarte por prioridade.',
    objectives: [
      'Comparar token bucket, leaky bucket e contadores de janela deslizante',
      'Aplicar limites distribuídos atomicamente no Redis'
    ]
  },

  // 02. Design de Código
  'solid-principles': {
    title: 'SOLID em Java de Produção',
    subtitle:
      'Evite camadas de serviço frágeis e classes Deus em codebases Spring Boot que evoluem rápido.',
    objectives: [
      'Identificar violações de OCP e DIP na orquestração de serviços',
      'Projetar ports estreitos e coesos'
    ]
  },
  'design-patterns': {
    title: 'Design Patterns Táticos',
    subtitle:
      'Strategy, Decorator, Factory e Observer aplicados a roteamento de pagamentos e middlewares.',
    objectives: [
      'Substituir condicionais gigantes por strategies componíveis',
      'Empilhar resiliência transversal com decorators'
    ]
  },
  'clean-hexagonal': {
    title: 'Arquitetura Limpa & Hexagonal',
    subtitle:
      'Isole regras de domínio de Spring, JPA, Kafka e adaptadores HTTP usando ports & adapters.',
    objectives: [
      'Inverter dependências de infraestrutura de forma limpa',
      'Manter testes unitários rápidos sem subir o contexto Spring'
    ]
  },
  ddd: {
    title: 'Domain-Driven Design (DDD)',
    subtitle:
      'Desenhe bounded contexts, proteja invariantes dentro de aggregates e integre via domain events.',
    objectives: [
      'Dimensionar aggregates em torno de invariantes transacionais reais',
      'Proteger contextos com Anti-Corruption Layers (ACL)'
    ]
  },

  // 03. Dados & Armazenamento
  indexing: {
    title: 'Storage Engines & Índices',
    subtitle:
      'Como B-Trees, LSM-Trees, índices compostos e covering scans decidem a latência das queries.',
    objectives: [
      'Comparar previsibilidade de leitura de B-Trees vs vazão de escrita de LSM-Trees',
      'Projetar índices compostos respeitando o prefixo mais à esquerda'
    ]
  },
  'transactions-isolation': {
    title: 'Transações & Níveis de Isolamento',
    subtitle:
      'Dirty reads, phantom reads, write skew, snapshots MVCC e locking otimista vs pessimista.',
    objectives: [
      'Rastrear anomalias em Read Committed, Repeatable Read e Serializable',
      'Evitar write skew de gasto duplo'
    ]
  },
  replication: {
    title: 'Replicação & Failover',
    subtitle:
      'Replicação síncrona vs assíncrona em líder único, anomalias de replication lag e split-brain.',
    objectives: [
      'Tratar read-your-own-writes sob lag de réplica',
      'Entender promoção de líder e fencing de líder obsoleto'
    ]
  },
  sharding: {
    title: 'Sharding & Consistent Hashing',
    subtitle:
      'Divida datasets entre nós sem hot shards, resharding doloroso ou joins entre shards.',
    objectives: [
      'Escolher shard keys que evitem hotspots de celebridades',
      'Rebalancear partições com nós virtuais em um anel de hash'
    ]
  },
  caching: {
    title: 'Caching & Padrões com Redis',
    subtitle:
      'Cache-aside, matemática de hit-rate, invalidação, eviction, proteção contra stampede e Bloom filters.',
    objectives: [
      'Quantificar o impacto do hit-rate na tail latency e CPU do banco',
      'Comparar trade-offs de cache-aside, invalidação e eviction',
      'Prevenir cache stampedes e penetração de chaves inexistentes'
    ]
  },

  // 04. Bancos de Dados & Arquiteturas de Dados
  'relational-modeling-er': {
    title: 'Modelo Relacional & Modelagem ER/EER',
    subtitle:
      'Níveis ANSI/SPARC, entidades, atributos, cardinalidades, especialização EER, chaves, mapeamento ER→Relacional e regras de integridade.',
    objectives: [
      'Distinguir entidades fortes vs fracas, tipos de atributos, cardinalidade e participação',
      'Aplicar regras de mapeamento ER/EER para relacional incluindo tabelas N:M e estratégias de herança',
      'Aplicar integridade de domínio, entidade e referencial e ler operadores da álgebra relacional'
    ]
  },
  normalization: {
    title: 'Normalização & Formas Normais (1FN–5FN)',
    subtitle:
      'Elimine anomalias de inserção, atualização e exclusão usando dependências funcionais, 1FN a 5FN/BCNF e desnormalização controlada.',
    objectives: [
      'Identificar dependências funcionais parciais, transitivas e multivaloradas que geram anomalias',
      'Decompor tabelas de forma limpa pela 1FN, 2FN, 3FN, BCNF, 4FN e 5FN',
      'Ponderar eliminação de anomalias de escrita versus custo de JOIN e desnormalização controlada'
    ]
  },
  'sql-fundamentals-joins': {
    title: 'SQL: DDL, DML, JOINs & Lógica 3VL',
    subtitle:
      'Ordem lógica de execução, DELETE vs TRUNCATE vs DROP, pegadinhas de NULL/3VL, todos os JOINs, GROUP BY/HAVING/ROLLUP/CUBE, DCL e TCL.',
    objectives: [
      'Rastrear a ordem lógica de execução SQL e evitar armadilhas de WHERE vs ON em OUTER JOINs',
      'Raciocinar com precisão sobre NULL e lógica trivalorada em filtros e agregações',
      'Usar ROLLUP, CUBE, GROUPING SETS, permissões DCL e savepoints TCL com segurança'
    ]
  },
  'sql-advanced-analytics': {
    title: 'SQL Avançado: Subqueries, CTEs & Windows',
    subtitle:
      'Subqueries correlacionadas, pegadinha de NOT IN com NULL, operações de conjunto, CTEs recursivas, window functions, frames, MERGE, views e triggers.',
    objectives: [
      'Substituir subqueries frágeis de NOT IN (NULL) por NOT EXISTS ou anti-joins',
      'Escrever CTEs recursivas para hierarquias e comparar UNION, INTERSECT e EXCEPT',
      'Construir rankings e acumulados com window functions, partições e frames ROWS/RANGE'
    ]
  },
  'dimensional-modeling-dw': {
    title: 'Modelagem Multidimensional & Data Warehouse',
    subtitle:
      'OLTP vs OLAP, Inmon vs Kimball, fatos e dimensões, esquemas Star/Snowflake/Galaxy, SCD tipos 0–6, operações OLAP e ROLAP/MOLAP/HOLAP.',
    objectives: [
      'Contrastar OLTP vs OLAP e as arquiteturas Inmon (top-down) vs Kimball (bottom-up)',
      'Escolher granularidade, tipos de fatos, papéis de dimensão e esquemas Star/Snowflake/Galaxy',
      'Rastrear histórico com SCD tipos 0–6 e aplicar slice, dice, roll-up, drill-down e pivot'
    ]
  },
  'data-lake-lakehouse': {
    title: 'Data Warehouse, Data Lake & Lakehouse',
    subtitle:
      'Schema-on-write vs schema-on-read, prevenção de data swamps, Parquet/ORC e formatos abertos de tabela (Delta Lake, Iceberg, Hudi) + Data Mesh/Fabric.',
    objectives: [
      'Comparar Data Warehouse, Data Lake e Lakehouse em schema, governança, custo e cargas de trabalho',
      'Explicar como Parquet/ORC e Delta Lake/Iceberg/Hudi adicionam ACID e time travel sobre object storage',
      'Evitar data swamps e contrastar os padrões organizacionais Data Mesh e Data Fabric'
    ]
  },
  'data-pipelines-architectures': {
    title: 'ETL vs ELT, Lambda, Kappa & Medallion',
    subtitle:
      'Pipelines batch, micro-batch, CDC e streaming — contrastando ETL/ELT, Lambda vs Kappa e camadas Bronze, Silver e Gold.',
    objectives: [
      'Decidir entre ETL, ELT, CDC e Reverse ETL conforme conformidade, compute e frescor',
      'Comparar Lambda (Batch + Speed + Serving) contra Kappa (stream único + replay de log)',
      'Projetar camadas Bronze, Silver e Gold com gates de qualidade, idempotência e linhagem'
    ]
  },

  // 05. Sistemas Distribuídos
  'cap-pacelc': {
    title: 'Teoremas CAP & PACELC',
    subtitle:
      'O que realmente acontece durante uma partição de rede — e o trade-off latência vs consistência em operação normal.',
    objectives: [
      'Enquadrar o CAP em partições concretas de rede',
      'Usar PACELC para avaliar trade-offs de latência no estado normal'
    ]
  },
  'consistency-models': {
    title: 'Modelos de Consistência',
    subtitle:
      'De linearizabilidade e consistência causal até consistência eventual e quorums de leitura/escrita.',
    objectives: [
      'Distinguir garantias linearizáveis, sequenciais e causais',
      'Raciocinar sobre quorums W + R > N'
    ]
  },
  idempotency: {
    title: 'Idempotência & Deduplicação',
    subtitle:
      'Torne retries seguros em APIs de pagamento e consumidores Kafka usando idempotency keys e máquinas de estado.',
    objectives: [
      'Implementar idempotency keys atômicas em Postgres/Redis',
      'Lidar com requisições duplicadas concorrentes em voo'
    ]
  },
  consensus: {
    title: 'Consenso & Eleição de Líder',
    subtitle:
      'Como o Raft elege líderes, replica logs e sobrevive a votos divididos e partições de rede.',
    objectives: [
      'Percorrer termos do Raft, heartbeats e quorums de maioria',
      'Entender por que consenso exige 2f + 1 nós'
    ]
  },
  'distributed-locks': {
    title: 'Locks Distribuídos & Fencing Tokens',
    subtitle:
      'Por que locks ingênuos com Redis SETNX falham em pausas de GC — e como fencing tokens protegem o banco.',
    objectives: [
      'Detectar condições de corrida de expiração de TTL e pausa de GC',
      'Validar fencing tokens no armazenamento de destino'
    ]
  },

  // 06. Mensageria & Eventos
  'queues-vs-logs': {
    title: 'Filas vs Logs Append-Only',
    subtitle:
      'Consumidores concorrentes ponto a ponto versus streams particionados de eventos reprocessáveis.',
    objectives: [
      'Escolher entre work queues e event logs',
      'Entender desacoplamento de consumidores e replay'
    ]
  },
  'kafka-internals': {
    title: 'Internals do Apache Kafka',
    subtitle:
      'Partições, chaves de ordenação, consumer groups, rebalances, replicação ISR e commits de offset.',
    objectives: [
      'Mapear partition keys para ordenação e paralelismo',
      'Ajustar acks=all, min.insync.replicas e commits de consumidor'
    ]
  },
  'delivery-guarantees': {
    title: 'Garantias de Entrega & Backpressure',
    subtitle:
      'At-most-once, at-least-once, exactly-once efetivo, poison pills, DLQs e consumer lag.',
    objectives: [
      'Combinar entrega at-least-once com consumidores idempotentes',
      'Isolar poison messages com tópicos de retry não bloqueantes'
    ]
  },
  'outbox-pattern': {
    title: 'Transactional Outbox Pattern',
    subtitle:
      'Elimine bugs de dual-write entre Postgres e Kafka com tabela de outbox e Debezium CDC.',
    objectives: [
      'Ver por que commit no banco + publicação no Kafka quebra atomicidade',
      'Comparar polling publisher vs CDC baseado em log'
    ]
  },
  saga: {
    title: 'Saga Pattern & Workflows Distribuídos',
    subtitle:
      'Coordene transações entre microsserviços com compensações — comparando orquestração Camunda/Zeebe e coreografia Kafka.',
    objectives: [
      'Por que 2PC bloqueia entre microsserviços',
      'Orquestração (Zeebe/Camunda) vs Coreografia (Kafka)',
      'Ações compensatórias, locks semânticos e recuperação de timeouts incertos'
    ]
  },
  'cqrs-event-sourcing': {
    title: 'CQRS & Event Sourcing',
    subtitle:
      'Separe invariantes de escrita de projeções de leitura e reconstrua estado a partir de streams imutáveis.',
    objectives: [
      'Desacoplar modelos de leitura com projeções assíncronas',
      'Gerenciar snapshots, evolução de schema e consistência eventual na UI'
    ]
  },

  // 07. Resiliência & Operações
  'retries-jitter': {
    title: 'Timeouts, Retries & Jitter',
    subtitle:
      'Evite que tempestades de retry transformem lentidões menores em quedas em cascata.',
    objectives: [
      'Orçar deadlines ponta a ponta entre saltos de serviços',
      'Quebrar picos sincronizados de retry com full jitter'
    ]
  },
  'circuit-breaker': {
    title: 'Circuit Breaker Pattern',
    subtitle:
      'Falhe rápido quando uma dependência degrada, sonde recuperação em half-open e sirva fallbacks elegantes.',
    objectives: [
      'Acompanhar transições Closed → Open → Half-Open',
      'Configurar janelas deslizantes do Resilience4j com segurança'
    ]
  },
  bulkhead: {
    title: 'Bulkhead & Isolamento de Falhas',
    subtitle:
      'Particione thread pools, connection pools e filas para que um parceiro lento não derrube a JVM inteira.',
    objectives: [
      'Isolar chamadas downstream lentas com pools limitados de threads/semáforos',
      'Evitar exaustão do pool HikariCP'
    ]
  },
  observability: {
    title: 'Observabilidade: Logs, Métricas & Traces',
    subtitle:
      'Correlacione requisições Spring Boot entre Kafka e Redis com OpenTelemetry e métricas RED.',
    objectives: [
      'Propagar traceparent W3C em headers HTTP e Kafka',
      'Evitar explosões de alta cardinalidade em métricas'
    ]
  },

  // 08. Segurança
  'oauth2-oidc': {
    title: 'Fluxos OAuth 2.0 & OIDC',
    subtitle:
      'Authorization Code + PKCE, client credentials para chamadas serviço-a-serviço e fronteiras de tokens.',
    objectives: [
      'Rastrear Authorization Code com PKCE passo a passo',
      'Separar autenticação (ID token) de autorização (Access token)'
    ]
  },
  'jwt-security': {
    title: 'Segurança de JWT & Ciclo de Vida',
    subtitle:
      'Verificação assimétrica via JWKS, access tokens curtos, rotação de refresh tokens e revogação.',
    objectives: [
      'Validar iss, aud, exp e rotação de chaves via JWKS',
      'Tratar logout instantâneo e refresh tokens comprometidos'
    ]
  },
  'tls-mtls': {
    title: 'TLS, mTLS & Segurança de Transporte',
    subtitle:
      'Custos do handshake TLS 1.3, cadeias de certificados, terminação TLS vs re-criptografia e mTLS.',
    objectives: [
      'Acompanhar um handshake TLS 1.3 em 1-RTT',
      'Autenticar microsserviços mutuamente com mTLS'
    ]
  },
  'api-security': {
    title: 'Segurança de APIs & Zero Trust',
    subtitle:
      'Defesa em profundidade no gateway, prevenção de BOLA/IDOR, assinaturas HMAC em webhooks e rotação de segredos.',
    objectives: [
      'Aplicar autorização em nível de objeto dentro dos serviços de domínio',
      'Verificar webhooks recebidos com HMAC em tempo constante'
    ]
  },
  'network-defense-soc': {
    title: 'Mecanismos e Soluções de Defesa (SOC)',
    subtitle:
      'Firewall, IDS e IPS, antivírus, EDR, XDR, SIEM, SOAR, NAT, proxy e VPN em defesa em profundidade.',
    objectives: [
      'Diferenciar perímetro e rede (Firewall, IDS/IPS, NAT, Proxy, VPN) de proteção de endpoint (AV, EDR, XDR)',
      'Correlacionar eventos e automatizar resposta a incidentes com SIEM e SOAR'
    ]
  },
  'network-email-security-protocols': {
    title: 'Protocolos de Segurança em Redes e E-mail',
    subtitle:
      'IPsec (AH, ESP, IKE), DNSSEC para integridade de zonas e tríade anti-spoofing SPF, DKIM e DMARC.',
    objectives: [
      'Comparar modos Transporte e Túnel no IPsec e validar cadeias de confiança no DNSSEC',
      'Combinar SPF, DKIM e DMARC para bloquear phishing e spoofing de domínio'
    ]
  },
  'wireless-security': {
    title: 'Segurança de Redes Sem Fio (Wi-Fi & 802.1X)',
    subtitle:
      'Evolução WEP, WPA, WPA2 e WPA3 (SAE), controle de acesso 802.1X/EAP e autenticação baseada em contexto.',
    objectives: [
      'Entender por que WEP e WPA/TKIP falharam e como WPA2-AES e WPA3-SAE protegem o enlace',
      'Arquitetar autenticação corporativa com 802.1X, EAP/RADIUS e sinais de contexto'
    ]
  },
  'network-app-attacks': {
    title: 'Ataques a Redes e Aplicações',
    subtitle:
      'DoS/DDoS, botnets, Ping da Morte, UDP/MAC flood, IP/ARP spoofing, DNS poisoning, buffer overflow, SQLi, XSS, phishing e zero-day.',
    objectives: [
      'Classificar ataques por camada: volumétricos/L2-L4 (DDoS, spoofing, flooding) vs aplicação/memória (SQLi, XSS, buffer overflow)',
      'Mapear controles de mitigação para phishing, DNS poisoning e exploits zero-day'
    ]
  },

  // 09. DevOps, DevSecOps & MLOps
  'devops-cicd': {
    title: 'DevOps, CI/CD & GitOps',
    subtitle:
      'Artefatos imutáveis, reconciliação GitOps, IaC com Terraform, rollouts Canary vs Blue-Green e métricas DORA.',
    objectives: [
      'Promover artefatos imutáveis de build via reconciliação pull-based em GitOps',
      'Comparar rollouts Rolling, Blue-Green e Canary com rollback automático'
    ]
  },
  'containers-kubernetes': {
    title: 'Containers, Kubernetes & Autoscaling',
    subtitle:
      'Namespaces e cgroups, scheduling de Pods, probes de readiness vs liveness, HPA/VPA e drenagem sem downtime.',
    objectives: [
      'Separar liveness, readiness e startup probes para evitar reinícios em cascata',
      'Escalar cargas com segurança usando HPA, PDBs e graceful termination'
    ]
  },
  'devsecops-supply-chain': {
    title: 'DevSecOps & Segurança da Supply Chain',
    subtitle:
      'SAST/SCA shift-left, SBOMs, assinatura criptográfica de imagens (Cosign/SLSA) e controle de admissão com OPA/Kyverno.',
    objectives: [
      'Garantir proveniência com geração de SBOM e assinaturas Cosign',
      'Bloquear imagens não assinadas ou vulneráveis na borda do cluster via Admission Controllers'
    ]
  },
  'mlops-lifecycle': {
    title: 'MLOps: Feature Stores, Serving & Drift',
    subtitle:
      'Pipelines reprodutíveis de treino, Model Registry, inferência online vs batch, rollouts Shadow/Canary e detecção de drift.',
    objectives: [
      'Evitar training-serving skew com uma Feature Store unificada',
      'Monitorar data e concept drift para acionar deploys shadow e retreino seguro'
    ]
  },

  // 10. Estudos de Caso
  'case-url-shortener': {
    title: 'Projetando um Encurtador de URL',
    subtitle:
      'Arquitetura de redirecionamento read-heavy, codificação de IDs sem colisão, cache de hot keys no Redis e analytics.',
    objectives: [
      'Dimensionar cargas 100:1 leitura/escrita e faixas de chaves Base62',
      'Cachear redirecionamentos com segurança e ingerir cliques de forma assíncrona'
    ]
  },
  'case-chat-system': {
    title: 'Projetando um Chat em Tempo Real',
    subtitle:
      'Gateways WebSocket stateful, heartbeats de presença, ordenação de mensagens, fan-out e sincronização offline.',
    objectives: [
      'Rotear mensagens entre servidores WebSocket stateful via Redis/Kafka',
      'Tratar recibos de leitura multi-dispositivo e lacunas de reconexão'
    ]
  },
  'case-news-feed': {
    title: 'Projetando um News Feed',
    subtitle:
      'Fan-out híbrido na escrita vs leitura para contas celebridade, timelines no Redis e ranqueamento.',
    objectives: [
      'Eliminar amplificação de escrita de celebridades com fan-out híbrido',
      'Paginar timelines com cursores estáveis'
    ]
  },
  'case-instant-payments': {
    title: 'Projetando Pagamentos Instantâneos (estilo Pix)',
    subtitle:
      'Ledger de partidas dobradas, idempotência, liquidação via Zeebe/Saga, antifraude e reconciliação rigorosa.',
    objectives: [
      'Garantir zero dinheiro perdido ou duplicado com ledgers append-only de partidas dobradas',
      'Coordenar liquidação com a câmara de compensação sob SLOs rígidos de latência'
    ]
  },
  'case-medical-appointments': {
    title: 'Projetando Agendamento Médico',
    subtitle:
      'Evitando horários duplicados, regras de fuso/horário de verão, fila de espera e auditoria padrão HIPAA.',
    objectives: [
      'Garantir zero agendamento duplo com exclusion constraints e reservas de slot',
      'Orquestrar lembretes, cancelamentos e trilhas de auditoria'
    ]
  },

  // 11. Redes & Protocolos
  'osi-tcpip-architectures': {
    title: 'Arquiteturas e Modelos de Referência',
    subtitle:
      'Modelo OSI (7 camadas), arquitetura TCP/IP, encapsulamento de PDUs, modelo cliente-servidor e redes peer-to-peer (P2P).',
    objectives: [
      'Mapear as 7 camadas do modelo OSI para as 4 camadas da arquitetura TCP/IP e seus PDUs',
      'Contrastar arquiteturas cliente-servidor centralizadas com redes P2P puras e híbridas'
    ]
  },
  'core-ip-transport-routing': {
    title: 'Protocolos de Rede, Roteamento e Transporte',
    subtitle:
      'IP, ARP, ICMP, DHCP, roteamento OSPF e BGP, e protocolos de transporte TCP, UDP e SCTP.',
    objectives: [
      'Tracejar resolução de endereços e controle (ARP, DHCP, ICMP, IP) junto ao roteamento OSPF e BGP',
      'Escolher entre TCP, UDP e SCTP considerando confiabilidade, ordenação e multi-homing'
    ]
  },
  'application-transfer-protocols': {
    title: 'Protocolos de Aplicação, Transferência e E-mail',
    subtitle:
      'DNS, HTTP/HTTPS, SSL vs TLS, SSH, FTP vs SFTP e a pilha de correio eletrônico SMTP, IMAP e POP3.',
    objectives: [
      'Diferenciar transferência segura (HTTPS/TLS, SSH, SFTP) de protocolos legados em texto claro (HTTP, FTP)',
      'Explicar o fluxo completo de envio e leitura de e-mails com SMTP, IMAP e POP3'
    ]
  },
  'cebraspe-ipv4-ipv6-subnetting': {
    title: 'Endereçamento IPv4, IPv6, CIDR & Sub-redes (Teoria CEBRASPE)',
    subtitle:
      'VLSM, CIDR, cálculo de rede/broadcast/hosts, faixas reservadas, CGNAT, escopos IPv6, SLAAC e NDP.',
    objectives: [
      'Calcular sub-redes IPv4 com CIDR/VLSM (rede, broadcast, hosts válidos) e identificar faixas reservadas',
      'Dominar escopos IPv6 (Global, Link-Local, ULA, Multicast), compressão, SLAAC e NDP no padrão CEBRASPE'
    ]
  },
  'cebraspe-l1-l2-switching-vlans': {
    title: 'Camada Física, Enlace, Ethernet, VLANs & STP (Teoria CEBRASPE)',
    subtitle:
      'Meios físicos, domínios de colisão/broadcast, Ethernet 802.3, CSMA/CD vs CA, VLAN 802.1Q, STP e LACP.',
    objectives: [
      'Separar domínios de colisão e broadcast entre Hub, Switch L2 e Roteador L3',
      'Compreender tagueamento 802.1Q (Access/Trunk), prevenção de loops via STP/RSTP e agregação LACP'
    ]
  },
  'cebraspe-tcp-ip-headers-qos': {
    title: 'Cabeçalhos IPv4/IPv6, Mecanismos TCP & QoS (Teoria CEBRASPE)',
    subtitle:
      'Campos IPv4 vs IPv6, fragmentação DF/MF, flags TCP, TIME_WAIT, RWND/CWND, Slow Start, IntServ vs DiffServ.',
    objectives: [
      'Comparar campos críticos dos cabeçalhos IPv4 e IPv6 (checksum, fragmentação, TTL/Hop Limit)',
      'Analisar flags TCP, controle de fluxo/congestionamento e modelos de QoS (IntServ, DiffServ, Shaping, Policing)'
    ]
  },
  'cebraspe-sdn-mpls-forensics': {
    title: 'SDN, MPLS, NAT/CGNAT & Perícia em Redes (Teoria CEBRASPE)',
    subtitle:
      'Rótulos MPLS (L2.5), SDN/OpenFlow, NFV, NAT/PAT/CGNAT e investigação forense com PCAP e NetFlow.',
    objectives: [
      'Explicar encaminhamento por rótulos MPLS e separação Control/Data Plane em SDN e NFV',
      'Aplicar correlação forense de logs atrás de CGNAT (IP+Porta+UTC) e distinguir PCAP de NetFlow'
    ]
  },
  'physical-signals-multiplexing-switching': {
    title: 'Camada Física: Sinais, Modulação, Multiplexação & Comutação',
    subtitle:
      'Nyquist e Shannon, codificação de linha, PCM, modulação digital/analógica, FDM/WDM/TDM/Espalhamento e comutação de circuitos vs pacotes.',
    objectives: [
      'Calcular limites de canal usando Nyquist e Shannon e distinguir taxa de bits de taxa de bauds',
      'Comparar esquemas de codificação de linha, modulação, multiplexação (FDM/WDM/TDM) e paradigmas de comutação'
    ]
  },
  'datalink-error-control-arq': {
    title: 'Enlace: Detecção/Correção de Erros, ARQ, HDLC & PPP',
    subtitle:
      'Distância de Hamming, códigos lineares, CRC polinomial, Checksum, Framing (Byte/Bit Stuffing), Stop-and-Wait, Go-Back-N, Selective Repeat, HDLC e PPP.',
    objectives: [
      'Aplicar distância mínima de Hamming (detecção s+1 vs correção 2t+1), CRC polinomial e Checksum',
      'Diferenciar janelas deslizantes (Stop-and-Wait, Go-Back-N, Selective Repeat) e protocolos HDLC e PPP'
    ]
  },
  'multiple-access-wireless-lans': {
    title: 'Acesso Múltiplo (ALOHA, CSMA, CDMA) & Redes Sem Fio (802.11, Bluetooth)',
    subtitle:
      'Acesso randômico (ALOHA, CSMA/CD, CSMA/CA), acesso controlado (Polling, Token), canalização (FDMA, TDMA, CDMA), Wi-Fi IEEE 802.11 e Bluetooth.',
    objectives: [
      'Contrastar acesso randômico (ALOHA, CSMA/CD, CSMA/CA), acesso controlado (Polling/Token) e canalização (FDMA/TDMA/CDMA)',
      'Explicar a arquitetura IEEE 802.11 (terminal oculto, RTS/CTS), Bluetooth (Piconet) e órbitas de satélites (GEO/MEO/LEO)'
    ]
  },
  'routing-algorithms-multicast': {
    title: 'Algoritmos de Roteamento Unicast (RIP, OSPF, BGP) & Multicast (IGMP, PIM)',
    subtitle:
      'Bellman-Ford e contagem ao infinito, Dijkstra/LSDB/áreas OSPF, Path-Vector BGP, entrega direta/indireta, Longest Prefix Match e roteamento Multicast (RPF, DVMRP, MOSPF, PIM).',
    objectives: [
      'Analisar algoritmos de roteamento Distance-Vector (Bellman-Ford/RIP), Link-State (Dijkstra/OSPF) e Path-Vector (BGP)',
      'Explicar encaminhamento multicast com Reverse Path Forwarding (RPF), IGMP e protocolos DVMRP/MOSPF/PIM'
    ]
  },
  'network-management-multimedia': {
    title: 'Gerenciamento de Redes (SNMP, SMI, MIB) & Multimídia (RTP, RTCP, SIP)',
    subtitle:
      'Arquitetura Gerente/Agente, ASN.1/SMI, árvore MIB/OID, SNMPv1/v2c/v3, streaming, Jitter Buffer, RTP/RTCP e sinalização VoIP com SIP e SDP.',
    objectives: [
      'Descrever a arquitetura de gerenciamento FCAPS/SNMP (SMI, MIB, PDUs Get/Set/Trap/Inform e segurança SNMPv3)',
      'Explicar transporte multimídia em tempo real (Jitter Buffer, RTP/RTCP) e sinalização VoIP com SIP/SDP'
    ]
  },

  // 12. Riscos, Defesa Cibernética & Incidentes
  'risk-vulnerability-patch': {
    title: 'Gestão de Riscos, Ameaças, Vulnerabilidades & Patching',
    subtitle:
      'NIST SP 800-30 r1, NIST SP 800-40 r4, GAV, risco residual, KRIs, redução da superfície de ataque e ISO/IEC 27001/27002.',
    objectives: [
      'Aplicar avaliação de riscos (ameaça, vulnerabilidade, impacto, probabilidade e risco residual) conforme NIST SP 800-30 r1',
      'Estruturar Gestão de Ameaças e Vulnerabilidades (GAV) e ciclo corporativo de Patch Management (NIST SP 800-40 r4)'
    ]
  },
  'cti-purple-incident-response': {
    title: 'CTI, Purple Team, MITRE ATT&CK, NDR & Resposta a Incidentes',
    subtitle:
      'Red/Blue/Purple Team, IoCs, TTPs, STIX/TAXII (NIST SP 800-150), NDR, ciclo de resposta NIST SP 800-61 r3 e gestão de logs (800-92).',
    objectives: [
      'Integrar Cyber Threat Intelligence (STIX/TAXII, IoCs, MITRE ATT&CK) e exercícios Purple Team ao SOC',
      'Executar o ciclo de resposta a incidentes do NIST SP 800-61 r3 apoiado por NDR e gestão centralizada de logs (NIST SP 800-92)'
    ]
  },
  'appsec-devsecops-ai-security': {
    title: 'AppSec (SDL/CLASP/OWASP), SSDF & Segurança de IA Generativa',
    subtitle:
      'NIST SP 800-218 (SSDF v1.1), 800-218A (GenAI), SAST (SonarQube, CodeQL, GitHub Enterprise), OWASP Top 10 & LLM Top 10, NIST AI RMF.',
    objectives: [
      'Integrar SDL, CLASP, SAST (SonarQube/CodeQL) e práticas SSDF (NIST 800-218) ao ciclo DevSecOps',
      'Mitigar ameaças a LLMs e IA Generativa aplicando NIST AI 100-1 (AI RMF) e NIST SP 800-218A'
    ]
  },
  'cloud-containers-openshift': {
    title: 'Segurança em Nuvem (Entra ID/Multicloud) & Contêineres/OpenShift',
    subtitle:
      'NIST SP 800-145, responsabilidade compartilhada, IAM em nuvem (Microsoft Entra ID), NIST SP 800-190, Kubernetes, OpenShift e runtime security.',
    objectives: [
      'Delimitar responsabilidades de segurança em IaaS/PaaS/SaaS (NIST 800-145) e governar identidades com Entra ID',
      'Endurecer imagens, registros, Network Policies e runtime de contêineres no Kubernetes/OpenShift (NIST 800-190)'
    ]
  },

  // 13. Identidades, Zero Trust, Criptografia & PQC
  'zero-trust-iam-ad-hardening': {
    title: 'Zero Trust (800-207), IAM (800-63), Active Directory & Hardening',
    subtitle:
      'PDP/PEP no NIST 800-207, NIST 800-63-3/4 (IAL/AAL/FAL), SAML, FIDO2/WebAuthn, Biometria, hardening de AD, Windows 11/Server, RHEL e Firewalls (800-41).',
    objectives: [
      'Arquitetar controle de acesso contextual Zero Trust (PDP/PEP) e níveis de garantia digital (NIST SP 800-63-4)',
      'Aplicar hardening em Active Directory, controladores de domínio, Windows 11/Server e Red Hat Enterprise Linux'
    ]
  },
  'crypto-classic-pki-signal': {
    title: 'Criptografia Clássica, Hashes, PKI, Signal & Blockchain',
    subtitle:
      'AES, RSA, ECC, 3DES, Blowfish, Twofish, IDEA, RC4, modos de operação, Diffie-Hellman, Protocolo Signal, MD5/SHA-1/2/3, ataques e Blockchain.',
    objectives: [
      'Comparar cifras simétricas, assimétricas, modos de operação, funções hash e vulnerabilidades clássicas',
      'Explicar troca de chaves (Diffie-Hellman, Signal), certificação digital (PKI) e registros distribuídos (Blockchain)'
    ]
  },
  'post-quantum-hsm-pam': {
    title: 'Criptografia Pós-Quântica (PQC), HSMs & Gestão de Privilégios (PAM)',
    subtitle:
      'Impacto quântico (Shor/Grover), padrões NIST FIPS 203 (ML-KEM), FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA), HSMs e arquitetura PAM.',
    objectives: [
      'Avaliar o impacto de algoritmos quânticos e planejar migração para FIPS 203 (ML-KEM), 204 (ML-DSA) e 205 (SLH-DSA)',
      'Integrar HSMs para ciclo de vida de chaves e cofres PAM com MFA, menor privilégio e gravação de sessões'
    ]
  },

  // 14. Forense Digital, Malware & Sistemas Operacionais
  'malware-reverse-engineering': {
    title: 'Análise de Código Malicioso & Engenharia Reversa',
    subtitle:
      'Taxonomia de malware (ransomware, rootkit, fileless, polimórfico, etc.), análise estática/dinâmica, sandboxing, packers, debuggers e Assembly.',
    objectives: [
      'Classificar tipos de malware (vírus, worm, trojan, rootkit, fileless, ransomware, polimórfico) e seus vetores',
      'Diferenciar análise estática e dinâmica, técnicas de ofuscação/packers, descompilação e debuggers em Assembly'
    ]
  },
  'digital-forensics-custody-os': {
    title: 'Forense Digital, Cadeia de Custódia, Sistemas de Arquivos & Nuvem',
    subtitle:
      'NIST SP 800-86, 800-101 r1 (Mobile), 800-88 r1 (Sanitização), OSINT, esteganografia, NTFS/FAT32/exFAT/EXT3/EXT4/XFS e recuperação em nuvem.',
    objectives: [
      'Aplicar preservação da cadeia de custódia, forense computacional/mobile (NIST 800-86/101) e sanitização (800-88)',
      'Comparar organização e metadados de sistemas de arquivos (NTFS, EXT4, XFS) e segurança em Windows, Linux, Android e iOS'
    ]
  },

  // 15. Governança, Continuidade, PPSI & Proteção de Dados
  'security-architecture-bcm-dr': {
    title: 'Arquitetura de Controles, C-SCRM, Continuidade (BCM) & DRP',
    subtitle:
      'NIST SP 800-53 r5, 800-171 r3, 800-161 r1 (C-SCRM), 800-34 r1 (Contingency Planning), BIA, RTO/RPO, backups e testes de recuperação.',
    objectives: [
      'Integrar controles preventivos, detectivos e responsivos (NIST 800-53 r5) e riscos na cadeia de suprimentos (800-161 r1)',
      'Estruturar BIA, métricas RTO/RPO/MTD, planos de continuidade/DR (NIST 800-34 r1) e estratégias de backup resiliente'
    ]
  },
  'governance-ppsi-csf-itil': {
    title: 'Governança de SI/TI, NIST CSF 2.0, PPSI (MGI), CIS & ITIL 4',
    subtitle:
      'NIST CSWP 29 (CSF 2.0), PPSI/SGD/MGI, maturidade, PNSI, PNCiber, E-Ciber, CIS Controls, ISO/IEC 27001/27002:2022 e ITIL 4.',
    objectives: [
      'Dominar funções e governança do NIST CSF 2.0, CIS Controls e estrutura do PPSI/MGI na Administração Pública',
      'Relacionar PNSI, PNCiber, E-Ciber e gerenciamento de serviços ITIL 4 à evolução da maturidade cibernética'
    ]
  },
  'lgpd-anpd-marco-civil-eca': {
    title: 'LGPD, Resoluções ANPD, Marco Civil & ECA Digital',
    subtitle:
      'Lei 13.709/2018, Res. CD/ANPD 15/2024, 18/2024 e 36/2026, Marco Civil (Lei 12.965/2014 + Decretos 12.975/12.976 de 2026) e Lei 15.211/2025.',
    objectives: [
      'Aplicar bases legais, direitos dos titulares, papel do Encarregado (Res. 18/2024) e comunicação de incidentes (Res. 15/2024)',
      'Compreender obrigações de plataformas, Marco Civil (Decretos 12.975 e 12.976/2026) e proteção infantojuvenil (Lei 15.211/2025)'
    ]
  },

  // 16. Software, Bancos de Dados, IA & Anonimato (ANPD)
  'web-apis-languages-translators': {
    title: 'Desenvolvimento Web, APIs, Linguagens (C/Java/JS/Python) & Tradutores',
    subtitle:
      'HTML, XML, JSON, REST, GraphQL, C/Java/JS/Python, POO vs Procedural, controle de fluxo, montadores, compiladores, ligadores, interpretadores e SonarQube.',
    objectives: [
      'Diferenciar formatos de interoperabilidade (HTML, XML, JSON) e paradigmas de APIs (REST vs GraphQL)',
      'Comparar linguagens (C, Java, JS, Python), POO vs procedural e o papel de montadores, compiladores, ligadores e interpretadores'
    ]
  },
  'databases-sqlite-logs-nosql': {
    title: 'Bancos de Dados: SQLite, Logs de Transação, NoSQL & Multidimensional',
    subtitle:
      'Arquitetura, modelos lógicos, representação física, SGBDs relacionais e embarcados (SQLite), SQL, transações/logs (WAL/Redo/Undo), NoSQL e OLAP.',
    objectives: [
      'Explicar arquitetura de SGBDs, representação física, SQLite embarcado e análise forense/ACID de logs de transação',
      'Contrastar modelos relacionais, NoSQL (chave-valor, documento, colunar, grafo) e bancos multidimensionais (OLAP)'
    ]
  },
  'ai-ml-dl-nlp-llms': {
    title: 'Inteligência Artificial, Aprendizado de Máquina, Deep Learning & LLMs',
    subtitle:
      'ML supervisionado, não supervisionado, semi-supervisionado, reforço, análise preditiva, Redes Neurais, Deep Learning, PLN, LLMs e IA Generativa.',
    objectives: [
      'Distinguir paradigmas de Machine Learning (supervisionado, não supervisionado, semi-supervisionado e reforço) e análise preditiva',
      'Explicar arquiteturas de Redes Neurais, Deep Learning, PLN, Transformers/LLMs e IA Generativa sob a ótica da LGPD'
    ]
  },
  'tor-anonymity-network-security': {
    title: 'Redes de Anonimato (TOR), Sniffers, Traffic Shaping & Protocolos Seguros',
    subtitle:
      'Roteamento Cebola (Redes TOR, Guard/Middle/Exit, .onion), sniffers, traffic shaping, IPsec/DNSSEC/SPF/DKIM/DMARC e Wi-Fi 802.1X/WPA3.',
    objectives: [
      'Descrever o funcionamento interno das Redes TOR (circuitos em 3 saltos, criptografia em camadas e serviços .onion)',
      'Relacionar sniffers, traffic shaping, IPsec/DNSSEC/e-mail seguro e 802.1X/WPA3 à proteção de dados e perícia'
    ]
  },

  // 17. Língua Portuguesa (BACEN 2026 — Banca FGV)
  'ortografia-classes-estrutura-frase': {
    title: 'Ortografia Oficial, Classes de Palavras e Estrutura da Frase',
    subtitle:
      'Acordo Ortográfico (acentuação, hífen, porquês, homônimos), classes variáveis e invariáveis e termos da oração (Celso Cunha & Othon M. Garcia).',
    objectives: [
      'Aplicar as regras do Acordo Ortográfico vigente (acentuação, hífen e grafia de homônimos/parônimos)',
      'Identificar classes de palavras e funções sintáticas essenciais, integrantes e acessórias na frase'
    ]
  },
  'periodo-composto-coordenacao-subordinacao-paralelismo': {
    title: 'Período Composto: Coordenação, Subordinação e Paralelismo',
    subtitle:
      'Encadeamento e hierarquização, orações substantivas, adjetivas (restritivas × explicativas), adverbiais, reduzidas e paralelismo sintático-semântico.',
    objectives: [
      'Distinguir coordenação de subordinação e diferenciar orações adjetivas restritivas de explicativas',
      'Corrigir quebras de paralelismo sintático e semântico e desdobrar orações reduzidas em reescritas FGV'
    ]
  },
  'coesao-conectores-relacoes-logicas': {
    title: 'Coesão, Conectores e Relações Lógicas',
    subtitle:
      'Referenciação (anáfora, catáfora, dêixis), sequenciação, conectores coordenativos e subordinativos, contrastes (causa × explicação, concessão × adversidade) e reescrita FGV.',
    objectives: [
      'Distinguir referenciação anafórica, catafórica, dêitica, elipse e substituição lexical sem gerar ambiguidade',
      'Diferenciar relações lógicas próximas (causa × explicação, concessão × adversidade, consequência × conclusão) na troca de conectores e pontuação'
    ]
  },
  'pontuacao-tempos-modos-colocacao': {
    title: 'Pontuação, Tempos/Modos Verbais e Colocação Pronominal',
    subtitle:
      'Vírgula sintática e melódica, ponto e vírgula, dois-pontos, valores do indicativo/subjuntivo/imperativo e próclise, mesóclise e ênclise.',
    objectives: [
      'Aplicar regras de pontuação sem separar sujeito-verbo-complemento e identificar alterações de sentido pela vírgula',
      'Empregar tempos e modos verbais (correlação verbal) e colocação de pronomes átonos segundo a norma culta'
    ]
  },
  'concordancia-regencia-crase': {
    title: 'Concordância, Regência e Emprego da Crase',
    subtitle:
      'Concordância verbal e nominal (se apassivador × indeterminador, verbos impessoais), regência verbal/nominal com relativos e crase (Celso Cunha).',
    objectives: [
      'Distinguir partícula apassivadora de índice de indeterminação do sujeito na concordância verbal',
      'Aplicar regência culta com pronomes relativos e dominar casos obrigatórios, proibidos e facultativos da crase'
    ]
  },
  'semantica-figuras-reescrita-fgv': {
    title: 'Semântica Vocabular, Figuras e Reescrita FGV',
    subtitle:
      'Denotação × conotação, polissemia, figuras de linguagem e sintaxe, vícios, níveis de formalidade e reescrita com manutenção de sentido.',
    objectives: [
      'Diferenciar sentido denotativo, conotativo, polissemia e principais figuras de linguagem e sintaxe',
      'Avaliar reescritas e substituições lexicais preservando sentido original, clareza e correção gramatical'
    ]
  },
  'tipologia-generos-logica-interpretacao-fgv': {
    title: 'Tipologia, Gêneros, Lógica Argumentativa e Interpretação FGV',
    subtitle:
      'Tipos e gêneros textuais, dedução × indução, silogismo, consistência de argumentos, falácias e estratégias de interpretação FGV (Othon M. Garcia).',
    objectives: [
      'Distinguir tipologia textual (narração, descrição, dissertação, injunção) e gêneros cobrados pela FGV',
      'Identificar dedução, indução, falácias argumentativas, pressupostos e inferências válidas sem extrapolação'
    ]
  }
};
