import type { LessonDiagramSpec } from '@/engine/types';
import { REQUIREMENTS_CONSTRAINTS_DIAGRAM } from '@/data/diagrams/requirements-constraints';
import { LATENCY_THROUGHPUT_DIAGRAM } from '@/data/diagrams/latency-throughput';
import { ESTIMATION_DIAGRAM } from '@/data/diagrams/estimation';
import { SLI_SLO_DIAGRAM } from '@/data/diagrams/sli-slo';
import { LOAD_BALANCING_DIAGRAM } from '@/data/diagrams/load-balancing';
import { RATE_LIMITING_DIAGRAM } from '@/data/diagrams/rate-limiting';
import { SOLID_DIAGRAM } from '@/data/diagrams/solid-principles';
import { DESIGN_PATTERNS_DIAGRAM } from '@/data/diagrams/design-patterns';
import { CLEAN_HEXAGONAL_DIAGRAM } from '@/data/diagrams/clean-hexagonal';
import { DDD_DIAGRAM } from '@/data/diagrams/ddd';
import { INDEXING_DIAGRAM } from '@/data/diagrams/indexing';
import { TRANSACTIONS_ISOLATION_DIAGRAM } from '@/data/diagrams/transactions-isolation';
import { REPLICATION_DIAGRAM } from '@/data/diagrams/replication';
import { SHARDING_DIAGRAM } from '@/data/diagrams/sharding';
import { CACHING_DIAGRAM } from '@/data/diagrams/caching';
import { RELATIONAL_MODELING_ER_DIAGRAM } from '@/data/diagrams/relational-modeling-er';
import { NORMALIZATION_DIAGRAM } from '@/data/diagrams/normalization';
import { SQL_FUNDAMENTALS_JOINS_DIAGRAM } from '@/data/diagrams/sql-fundamentals-joins';
import { SQL_ADVANCED_ANALYTICS_DIAGRAM } from '@/data/diagrams/sql-advanced-analytics';
import { DIMENSIONAL_MODELING_DW_DIAGRAM } from '@/data/diagrams/dimensional-modeling-dw';
import { DATA_LAKE_LAKEHOUSE_DIAGRAM } from '@/data/diagrams/data-lake-lakehouse';
import { DATA_PIPELINES_ARCHITECTURES_DIAGRAM } from '@/data/diagrams/data-pipelines-architectures';
import { CAP_PACELC_DIAGRAM } from '@/data/diagrams/cap-pacelc';
import { CONSISTENCY_MODELS_DIAGRAM } from '@/data/diagrams/consistency-models';
import { IDEMPOTENCY_DIAGRAM } from '@/data/diagrams/idempotency';
import { CONSENSUS_DIAGRAM } from '@/data/diagrams/consensus';
import { DISTRIBUTED_LOCKS_DIAGRAM } from '@/data/diagrams/distributed-locks';
import { QUEUES_VS_LOGS_DIAGRAM } from '@/data/diagrams/queues-vs-logs';
import { KAFKA_INTERNALS_DIAGRAM } from '@/data/diagrams/kafka-internals';
import { DELIVERY_GUARANTEES_DIAGRAM } from '@/data/diagrams/delivery-guarantees';
import { OUTBOX_PATTERN_DIAGRAM } from '@/data/diagrams/outbox-pattern';
import { SAGA_DIAGRAM } from '@/data/diagrams/saga';
import { CQRS_EVENT_SOURCING_DIAGRAM } from '@/data/diagrams/cqrs-event-sourcing';
import { RETRIES_JITTER_DIAGRAM } from '@/data/diagrams/retries-jitter';
import { CIRCUIT_BREAKER_DIAGRAM } from '@/data/diagrams/circuit-breaker';
import { BULKHEAD_DIAGRAM } from '@/data/diagrams/bulkhead';
import { OBSERVABILITY_DIAGRAM } from '@/data/diagrams/observability';
import { OAUTH2_OIDC_DIAGRAM } from '@/data/diagrams/oauth2-oidc';
import { JWT_SECURITY_DIAGRAM } from '@/data/diagrams/jwt-security';
import { TLS_MTLS_DIAGRAM } from '@/data/diagrams/tls-mtls';
import { API_SECURITY_DIAGRAM } from '@/data/diagrams/api-security';
import { NETWORK_DEFENSE_SOC_DIAGRAM } from '@/data/diagrams/network-defense-soc';
import { NETWORK_EMAIL_SECURITY_PROTOCOLS_DIAGRAM } from '@/data/diagrams/network-email-security-protocols';
import { WIRELESS_SECURITY_DIAGRAM } from '@/data/diagrams/wireless-security';
import { NETWORK_APP_ATTACKS_DIAGRAM } from '@/data/diagrams/network-app-attacks';
import { OSI_TCPIP_ARCHITECTURES_DIAGRAM } from '@/data/diagrams/osi-tcpip-architectures';
import { CORE_IP_TRANSPORT_ROUTING_DIAGRAM } from '@/data/diagrams/core-ip-transport-routing';
import { APPLICATION_TRANSFER_PROTOCOLS_DIAGRAM } from '@/data/diagrams/application-transfer-protocols';
import { CEBRASPE_IPV4_IPV6_SUBNETTING_DIAGRAM } from '@/data/diagrams/cebraspe-ipv4-ipv6-subnetting';
import { CEBRASPE_L1_L2_SWITCHING_VLANS_DIAGRAM } from '@/data/diagrams/cebraspe-l1-l2-switching-vlans';
import { CEBRASPE_TCP_IP_HEADERS_QOS_DIAGRAM } from '@/data/diagrams/cebraspe-tcp-ip-headers-qos';
import { CEBRASPE_SDN_MPLS_FORENSICS_DIAGRAM } from '@/data/diagrams/cebraspe-sdn-mpls-forensics';
import { PHYSICAL_SIGNALS_MULTIPLEXING_SWITCHING_DIAGRAM } from '@/data/diagrams/physical-signals-multiplexing-switching';
import { DATALINK_ERROR_CONTROL_ARQ_DIAGRAM } from '@/data/diagrams/datalink-error-control-arq';
import { MULTIPLE_ACCESS_WIRELESS_LANS_DIAGRAM } from '@/data/diagrams/multiple-access-wireless-lans';
import { ROUTING_ALGORITHMS_MULTICAST_DIAGRAM } from '@/data/diagrams/routing-algorithms-multicast';
import { NETWORK_MANAGEMENT_MULTIMEDIA_DIAGRAM } from '@/data/diagrams/network-management-multimedia';
import { DEVOPS_CICD_DIAGRAM } from '@/data/diagrams/devops-cicd';
import { CONTAINERS_KUBERNETES_DIAGRAM } from '@/data/diagrams/containers-kubernetes';
import { DEVSECOPS_SUPPLY_CHAIN_DIAGRAM } from '@/data/diagrams/devsecops-supply-chain';
import { MLOPS_LIFECYCLE_DIAGRAM } from '@/data/diagrams/mlops-lifecycle';
import { CASE_URL_SHORTENER_DIAGRAM } from '@/data/diagrams/case-url-shortener';
import { CASE_CHAT_SYSTEM_DIAGRAM } from '@/data/diagrams/case-chat-system';
import { CASE_NEWS_FEED_DIAGRAM } from '@/data/diagrams/case-news-feed';
import { CASE_INSTANT_PAYMENTS_DIAGRAM } from '@/data/diagrams/case-instant-payments';
import { CASE_MEDICAL_APPOINTMENTS_DIAGRAM } from '@/data/diagrams/case-medical-appointments';
import { RISK_VULNERABILITY_PATCH_DIAGRAM } from '@/data/diagrams/risk-vulnerability-patch';
import { CTI_PURPLE_INCIDENT_RESPONSE_DIAGRAM } from '@/data/diagrams/cti-purple-incident-response';
import { APPSEC_DEVSECOPS_AI_SECURITY_DIAGRAM } from '@/data/diagrams/appsec-devsecops-ai-security';
import { CLOUD_CONTAINERS_OPENSHIFT_DIAGRAM } from '@/data/diagrams/cloud-containers-openshift';
import { ZERO_TRUST_IAM_AD_HARDENING_DIAGRAM } from '@/data/diagrams/zero-trust-iam-ad-hardening';
import { CRYPTO_CLASSIC_PKI_SIGNAL_DIAGRAM } from '@/data/diagrams/crypto-classic-pki-signal';
import { POST_QUANTUM_HSM_PAM_DIAGRAM } from '@/data/diagrams/post-quantum-hsm-pam';
import { MALWARE_REVERSE_ENGINEERING_DIAGRAM } from '@/data/diagrams/malware-reverse-engineering';
import { DIGITAL_FORENSICS_CUSTODY_OS_DIAGRAM } from '@/data/diagrams/digital-forensics-custody-os';
import { SECURITY_ARCHITECTURE_BCM_DR_DIAGRAM } from '@/data/diagrams/security-architecture-bcm-dr';
import { GOVERNANCE_PPSI_CSF_ITIL_DIAGRAM } from '@/data/diagrams/governance-ppsi-csf-itil';
import { LGPD_ANPD_MARCO_CIVIL_ECA_DIAGRAM } from '@/data/diagrams/lgpd-anpd-marco-civil-eca';
import { WEB_APIS_LANGUAGES_TRANSLATORS_DIAGRAM } from '@/data/diagrams/web-apis-languages-translators';
import { DATABASES_SQLITE_LOGS_NOSQL_DIAGRAM } from '@/data/diagrams/databases-sqlite-logs-nosql';
import { AI_ML_DL_NLP_LLMS_DIAGRAM } from '@/data/diagrams/ai-ml-dl-nlp-llms';
import { TOR_ANONYMITY_NETWORK_SECURITY_DIAGRAM } from '@/data/diagrams/tor-anonymity-network-security';
import { COESAO_CONECTORES_RELACOES_LOGICAS_DIAGRAM } from '@/data/diagrams/coesao-conectores-relacoes-logicas';
import { ORTOGRAFIA_CLASSES_ESTRUTURA_FRASE_DIAGRAM } from '@/data/diagrams/ortografia-classes-estrutura-frase';
import { PERIODO_COMPOSTO_COORDENACAO_SUBORDINACAO_PARALELISMO_DIAGRAM } from '@/data/diagrams/periodo-composto-coordenacao-subordinacao-paralelismo';
import { PONTUACAO_TEMPOS_MODOS_COLOCACAO_DIAGRAM } from '@/data/diagrams/pontuacao-tempos-modos-colocacao';
import { CONCORDANCIA_REGENCIA_CRASE_DIAGRAM } from '@/data/diagrams/concordancia-regencia-crase';
import { SEMANTICA_FIGURAS_REESCRITA_FGV_DIAGRAM } from '@/data/diagrams/semantica-figuras-reescrita-fgv';
import { TIPOLOGIA_GENEROS_LOGICA_INTERPRETACAO_FGV_DIAGRAM } from '@/data/diagrams/tipologia-generos-logica-interpretacao-fgv';

export const DIAGRAM_REGISTRY: Record<string, LessonDiagramSpec> = {
  'requirements-constraints': REQUIREMENTS_CONSTRAINTS_DIAGRAM,
  'latency-throughput': LATENCY_THROUGHPUT_DIAGRAM,
  estimation: ESTIMATION_DIAGRAM,
  'sli-slo': SLI_SLO_DIAGRAM,
  'load-balancing': LOAD_BALANCING_DIAGRAM,
  'rate-limiting': RATE_LIMITING_DIAGRAM,
  'solid-principles': SOLID_DIAGRAM,
  'design-patterns': DESIGN_PATTERNS_DIAGRAM,
  'clean-hexagonal': CLEAN_HEXAGONAL_DIAGRAM,
  ddd: DDD_DIAGRAM,
  indexing: INDEXING_DIAGRAM,
  'transactions-isolation': TRANSACTIONS_ISOLATION_DIAGRAM,
  replication: REPLICATION_DIAGRAM,
  sharding: SHARDING_DIAGRAM,
  caching: CACHING_DIAGRAM,
  'relational-modeling-er': RELATIONAL_MODELING_ER_DIAGRAM,
  normalization: NORMALIZATION_DIAGRAM,
  'sql-fundamentals-joins': SQL_FUNDAMENTALS_JOINS_DIAGRAM,
  'sql-advanced-analytics': SQL_ADVANCED_ANALYTICS_DIAGRAM,
  'dimensional-modeling-dw': DIMENSIONAL_MODELING_DW_DIAGRAM,
  'data-lake-lakehouse': DATA_LAKE_LAKEHOUSE_DIAGRAM,
  'data-pipelines-architectures': DATA_PIPELINES_ARCHITECTURES_DIAGRAM,
  'cap-pacelc': CAP_PACELC_DIAGRAM,
  'consistency-models': CONSISTENCY_MODELS_DIAGRAM,
  idempotency: IDEMPOTENCY_DIAGRAM,
  consensus: CONSENSUS_DIAGRAM,
  'distributed-locks': DISTRIBUTED_LOCKS_DIAGRAM,
  'queues-vs-logs': QUEUES_VS_LOGS_DIAGRAM,
  'kafka-internals': KAFKA_INTERNALS_DIAGRAM,
  'delivery-guarantees': DELIVERY_GUARANTEES_DIAGRAM,
  'outbox-pattern': OUTBOX_PATTERN_DIAGRAM,
  saga: SAGA_DIAGRAM,
  'cqrs-event-sourcing': CQRS_EVENT_SOURCING_DIAGRAM,
  'retries-jitter': RETRIES_JITTER_DIAGRAM,
  'circuit-breaker': CIRCUIT_BREAKER_DIAGRAM,
  bulkhead: BULKHEAD_DIAGRAM,
  observability: OBSERVABILITY_DIAGRAM,
  'oauth2-oidc': OAUTH2_OIDC_DIAGRAM,
  'jwt-security': JWT_SECURITY_DIAGRAM,
  'tls-mtls': TLS_MTLS_DIAGRAM,
  'api-security': API_SECURITY_DIAGRAM,
  'network-defense-soc': NETWORK_DEFENSE_SOC_DIAGRAM,
  'network-email-security-protocols': NETWORK_EMAIL_SECURITY_PROTOCOLS_DIAGRAM,
  'wireless-security': WIRELESS_SECURITY_DIAGRAM,
  'network-app-attacks': NETWORK_APP_ATTACKS_DIAGRAM,
  'osi-tcpip-architectures': OSI_TCPIP_ARCHITECTURES_DIAGRAM,
  'core-ip-transport-routing': CORE_IP_TRANSPORT_ROUTING_DIAGRAM,
  'application-transfer-protocols': APPLICATION_TRANSFER_PROTOCOLS_DIAGRAM,
  'cebraspe-ipv4-ipv6-subnetting': CEBRASPE_IPV4_IPV6_SUBNETTING_DIAGRAM,
  'cebraspe-l1-l2-switching-vlans': CEBRASPE_L1_L2_SWITCHING_VLANS_DIAGRAM,
  'cebraspe-tcp-ip-headers-qos': CEBRASPE_TCP_IP_HEADERS_QOS_DIAGRAM,
  'cebraspe-sdn-mpls-forensics': CEBRASPE_SDN_MPLS_FORENSICS_DIAGRAM,
  'physical-signals-multiplexing-switching': PHYSICAL_SIGNALS_MULTIPLEXING_SWITCHING_DIAGRAM,
  'datalink-error-control-arq': DATALINK_ERROR_CONTROL_ARQ_DIAGRAM,
  'multiple-access-wireless-lans': MULTIPLE_ACCESS_WIRELESS_LANS_DIAGRAM,
  'routing-algorithms-multicast': ROUTING_ALGORITHMS_MULTICAST_DIAGRAM,
  'network-management-multimedia': NETWORK_MANAGEMENT_MULTIMEDIA_DIAGRAM,
  'devops-cicd': DEVOPS_CICD_DIAGRAM,
  'containers-kubernetes': CONTAINERS_KUBERNETES_DIAGRAM,
  'devsecops-supply-chain': DEVSECOPS_SUPPLY_CHAIN_DIAGRAM,
  'mlops-lifecycle': MLOPS_LIFECYCLE_DIAGRAM,
  'case-url-shortener': CASE_URL_SHORTENER_DIAGRAM,
  'case-chat-system': CASE_CHAT_SYSTEM_DIAGRAM,
  'case-news-feed': CASE_NEWS_FEED_DIAGRAM,
  'case-instant-payments': CASE_INSTANT_PAYMENTS_DIAGRAM,
  'case-medical-appointments': CASE_MEDICAL_APPOINTMENTS_DIAGRAM,
  'risk-vulnerability-patch': RISK_VULNERABILITY_PATCH_DIAGRAM,
  'cti-purple-incident-response': CTI_PURPLE_INCIDENT_RESPONSE_DIAGRAM,
  'appsec-devsecops-ai-security': APPSEC_DEVSECOPS_AI_SECURITY_DIAGRAM,
  'cloud-containers-openshift': CLOUD_CONTAINERS_OPENSHIFT_DIAGRAM,
  'zero-trust-iam-ad-hardening': ZERO_TRUST_IAM_AD_HARDENING_DIAGRAM,
  'crypto-classic-pki-signal': CRYPTO_CLASSIC_PKI_SIGNAL_DIAGRAM,
  'post-quantum-hsm-pam': POST_QUANTUM_HSM_PAM_DIAGRAM,
  'malware-reverse-engineering': MALWARE_REVERSE_ENGINEERING_DIAGRAM,
  'digital-forensics-custody-os': DIGITAL_FORENSICS_CUSTODY_OS_DIAGRAM,
  'security-architecture-bcm-dr': SECURITY_ARCHITECTURE_BCM_DR_DIAGRAM,
  'governance-ppsi-csf-itil': GOVERNANCE_PPSI_CSF_ITIL_DIAGRAM,
  'lgpd-anpd-marco-civil-eca': LGPD_ANPD_MARCO_CIVIL_ECA_DIAGRAM,
  'web-apis-languages-translators': WEB_APIS_LANGUAGES_TRANSLATORS_DIAGRAM,
  'databases-sqlite-logs-nosql': DATABASES_SQLITE_LOGS_NOSQL_DIAGRAM,
  'ai-ml-dl-nlp-llms': AI_ML_DL_NLP_LLMS_DIAGRAM,
  'tor-anonymity-network-security': TOR_ANONYMITY_NETWORK_SECURITY_DIAGRAM,
  'coesao-conectores-relacoes-logicas': COESAO_CONECTORES_RELACOES_LOGICAS_DIAGRAM,
  'ortografia-classes-estrutura-frase': ORTOGRAFIA_CLASSES_ESTRUTURA_FRASE_DIAGRAM,
  'periodo-composto-coordenacao-subordinacao-paralelismo': PERIODO_COMPOSTO_COORDENACAO_SUBORDINACAO_PARALELISMO_DIAGRAM,
  'pontuacao-tempos-modos-colocacao': PONTUACAO_TEMPOS_MODOS_COLOCACAO_DIAGRAM,
  'concordancia-regencia-crase': CONCORDANCIA_REGENCIA_CRASE_DIAGRAM,
  'semantica-figuras-reescrita-fgv': SEMANTICA_FIGURAS_REESCRITA_FGV_DIAGRAM,
  'tipologia-generos-logica-interpretacao-fgv': TIPOLOGIA_GENEROS_LOGICA_INTERPRETACAO_FGV_DIAGRAM
};

export function getDiagramForLesson(slug: string): LessonDiagramSpec | undefined {
  return DIAGRAM_REGISTRY[slug];
}
