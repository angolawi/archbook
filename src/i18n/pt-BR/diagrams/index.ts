import type { DiagramTranslationOverlay } from '@/i18n/types';
import { overlay as requirementsConstraints } from './requirements-constraints';
import { overlay as latencyThroughput } from './latency-throughput';
import { overlay as estimation } from './estimation';
import { overlay as sliSlo } from './sli-slo';
import { overlay as loadBalancing } from './load-balancing';
import { overlay as rateLimiting } from './rate-limiting';
import { overlay as solidPrinciples } from './solid-principles';
import { overlay as designPatterns } from './design-patterns';
import { overlay as cleanHexagonal } from './clean-hexagonal';
import { overlay as ddd } from './ddd';
import { overlay as indexing } from './indexing';
import { overlay as transactionsIsolation } from './transactions-isolation';
import { overlay as replication } from './replication';
import { overlay as sharding } from './sharding';
import { overlay as caching } from './caching';
import { overlay as relationalModelingEr } from './relational-modeling-er';
import { overlay as normalization } from './normalization';
import { overlay as sqlFundamentalsJoins } from './sql-fundamentals-joins';
import { overlay as sqlAdvancedAnalytics } from './sql-advanced-analytics';
import { overlay as dimensionalModelingDw } from './dimensional-modeling-dw';
import { overlay as dataLakeLakehouse } from './data-lake-lakehouse';
import { overlay as dataPipelinesArchitectures } from './data-pipelines-architectures';
import { overlay as capPacelc } from './cap-pacelc';
import { overlay as consistencyModels } from './consistency-models';
import { overlay as idempotency } from './idempotency';
import { overlay as consensus } from './consensus';
import { overlay as distributedLocks } from './distributed-locks';
import { overlay as queuesVsLogs } from './queues-vs-logs';
import { overlay as kafkaInternals } from './kafka-internals';
import { overlay as deliveryGuarantees } from './delivery-guarantees';
import { overlay as outboxPattern } from './outbox-pattern';
import { overlay as saga } from './saga';
import { overlay as cqrsEventSourcing } from './cqrs-event-sourcing';
import { overlay as retriesJitter } from './retries-jitter';
import { overlay as circuitBreaker } from './circuit-breaker';
import { overlay as bulkhead } from './bulkhead';
import { overlay as observability } from './observability';
import { overlay as oauth2Oidc } from './oauth2-oidc';
import { overlay as jwtSecurity } from './jwt-security';
import { overlay as tlsMtls } from './tls-mtls';
import { overlay as apiSecurity } from './api-security';
import { overlay as networkDefenseSoc } from './network-defense-soc';
import { overlay as networkEmailSecurityProtocols } from './network-email-security-protocols';
import { overlay as wirelessSecurity } from './wireless-security';
import { overlay as networkAppAttacks } from './network-app-attacks';
import { overlay as osiTcpipArchitectures } from './osi-tcpip-architectures';
import { overlay as coreIpTransportRouting } from './core-ip-transport-routing';
import { overlay as applicationTransferProtocols } from './application-transfer-protocols';
import { overlay as cebraspeIpv4Ipv6Subnetting } from './cebraspe-ipv4-ipv6-subnetting';
import { overlay as cebraspeL1L2SwitchingVlans } from './cebraspe-l1-l2-switching-vlans';
import { overlay as cebraspeTcpIpHeadersQos } from './cebraspe-tcp-ip-headers-qos';
import { overlay as cebraspeSdnMplsForensics } from './cebraspe-sdn-mpls-forensics';
import { overlay as physicalSignalsMultiplexingSwitching } from './physical-signals-multiplexing-switching';
import { overlay as datalinkErrorControlArq } from './datalink-error-control-arq';
import { overlay as multipleAccessWirelessLans } from './multiple-access-wireless-lans';
import { overlay as routingAlgorithmsMulticast } from './routing-algorithms-multicast';
import { overlay as networkManagementMultimedia } from './network-management-multimedia';
import { overlay as devopsCicd } from './devops-cicd';
import { overlay as containersKubernetes } from './containers-kubernetes';
import { overlay as devsecopsSupplyChain } from './devsecops-supply-chain';
import { overlay as mlopsLifecycle } from './mlops-lifecycle';
import { overlay as caseUrlShortener } from './case-url-shortener';
import { overlay as caseChatSystem } from './case-chat-system';
import { overlay as caseNewsFeed } from './case-news-feed';
import { overlay as caseInstantPayments } from './case-instant-payments';
import { overlay as caseMedicalAppointments } from './case-medical-appointments';
import { overlay as riskVulnerabilityPatch } from './risk-vulnerability-patch';
import { overlay as ctiPurpleIncidentResponse } from './cti-purple-incident-response';
import { overlay as appsecDevsecopsAiSecurity } from './appsec-devsecops-ai-security';
import { overlay as cloudContainersOpenshift } from './cloud-containers-openshift';
import { overlay as zeroTrustIamAdHardening } from './zero-trust-iam-ad-hardening';
import { overlay as cryptoClassicPkiSignal } from './crypto-classic-pki-signal';
import { overlay as postQuantumHsmPam } from './post-quantum-hsm-pam';
import { overlay as malwareReverseEngineering } from './malware-reverse-engineering';
import { overlay as digitalForensicsCustodyOs } from './digital-forensics-custody-os';
import { overlay as securityArchitectureBcmDr } from './security-architecture-bcm-dr';
import { overlay as governancePpsiCsfItil } from './governance-ppsi-csf-itil';
import { overlay as lgpdAnpdMarcoCivilEca } from './lgpd-anpd-marco-civil-eca';
import { overlay as webApisLanguagesTranslators } from './web-apis-languages-translators';
import { overlay as databasesSqliteLogsNosql } from './databases-sqlite-logs-nosql';
import { overlay as aiMlDlNlpLlms } from './ai-ml-dl-nlp-llms';
import { overlay as torAnonymityNetworkSecurity } from './tor-anonymity-network-security';
import { overlay as coesaoConectoresRelacoesLogicas } from './coesao-conectores-relacoes-logicas';
import { overlay as ortografiaClassesEstruturaFrase } from './ortografia-classes-estrutura-frase';
import { overlay as periodoCompostoCoordenacaoSubordinacaoParalelismo } from './periodo-composto-coordenacao-subordinacao-paralelismo';
import { overlay as pontuacaoTemposModosColocacao } from './pontuacao-tempos-modos-colocacao';
import { overlay as concordanciaRegenciaCrase } from './concordancia-regencia-crase';
import { overlay as semanticaFigurasReescritaFgv } from './semantica-figuras-reescrita-fgv';
import { overlay as tipologiaGenerosLogicaInterpretacaoFgv } from './tipologia-generos-logica-interpretacao-fgv';

export const PT_BR_DIAGRAMS: Record<string, DiagramTranslationOverlay> = {
  'requirements-constraints': requirementsConstraints,
  'latency-throughput': latencyThroughput,
  estimation,
  'sli-slo': sliSlo,
  'load-balancing': loadBalancing,
  'rate-limiting': rateLimiting,
  'solid-principles': solidPrinciples,
  'design-patterns': designPatterns,
  'clean-hexagonal': cleanHexagonal,
  ddd,
  indexing,
  'transactions-isolation': transactionsIsolation,
  replication,
  sharding,
  caching,
  'relational-modeling-er': relationalModelingEr,
  normalization,
  'sql-fundamentals-joins': sqlFundamentalsJoins,
  'sql-advanced-analytics': sqlAdvancedAnalytics,
  'dimensional-modeling-dw': dimensionalModelingDw,
  'data-lake-lakehouse': dataLakeLakehouse,
  'data-pipelines-architectures': dataPipelinesArchitectures,
  'cap-pacelc': capPacelc,
  'consistency-models': consistencyModels,
  idempotency,
  consensus,
  'distributed-locks': distributedLocks,
  'queues-vs-logs': queuesVsLogs,
  'kafka-internals': kafkaInternals,
  'delivery-guarantees': deliveryGuarantees,
  'outbox-pattern': outboxPattern,
  saga,
  'cqrs-event-sourcing': cqrsEventSourcing,
  'retries-jitter': retriesJitter,
  'circuit-breaker': circuitBreaker,
  bulkhead,
  observability,
  'oauth2-oidc': oauth2Oidc,
  'jwt-security': jwtSecurity,
  'tls-mtls': tlsMtls,
  'api-security': apiSecurity,
  'network-defense-soc': networkDefenseSoc,
  'network-email-security-protocols': networkEmailSecurityProtocols,
  'wireless-security': wirelessSecurity,
  'network-app-attacks': networkAppAttacks,
  'osi-tcpip-architectures': osiTcpipArchitectures,
  'core-ip-transport-routing': coreIpTransportRouting,
  'application-transfer-protocols': applicationTransferProtocols,
  'cebraspe-ipv4-ipv6-subnetting': cebraspeIpv4Ipv6Subnetting,
  'cebraspe-l1-l2-switching-vlans': cebraspeL1L2SwitchingVlans,
  'cebraspe-tcp-ip-headers-qos': cebraspeTcpIpHeadersQos,
  'cebraspe-sdn-mpls-forensics': cebraspeSdnMplsForensics,
  'physical-signals-multiplexing-switching': physicalSignalsMultiplexingSwitching,
  'datalink-error-control-arq': datalinkErrorControlArq,
  'multiple-access-wireless-lans': multipleAccessWirelessLans,
  'routing-algorithms-multicast': routingAlgorithmsMulticast,
  'network-management-multimedia': networkManagementMultimedia,
  'devops-cicd': devopsCicd,
  'containers-kubernetes': containersKubernetes,
  'devsecops-supply-chain': devsecopsSupplyChain,
  'mlops-lifecycle': mlopsLifecycle,
  'case-url-shortener': caseUrlShortener,
  'case-chat-system': caseChatSystem,
  'case-news-feed': caseNewsFeed,
  'case-instant-payments': caseInstantPayments,
  'case-medical-appointments': caseMedicalAppointments,
  'risk-vulnerability-patch': riskVulnerabilityPatch,
  'cti-purple-incident-response': ctiPurpleIncidentResponse,
  'appsec-devsecops-ai-security': appsecDevsecopsAiSecurity,
  'cloud-containers-openshift': cloudContainersOpenshift,
  'zero-trust-iam-ad-hardening': zeroTrustIamAdHardening,
  'crypto-classic-pki-signal': cryptoClassicPkiSignal,
  'post-quantum-hsm-pam': postQuantumHsmPam,
  'malware-reverse-engineering': malwareReverseEngineering,
  'digital-forensics-custody-os': digitalForensicsCustodyOs,
  'security-architecture-bcm-dr': securityArchitectureBcmDr,
  'governance-ppsi-csf-itil': governancePpsiCsfItil,
  'lgpd-anpd-marco-civil-eca': lgpdAnpdMarcoCivilEca,
  'web-apis-languages-translators': webApisLanguagesTranslators,
  'databases-sqlite-logs-nosql': databasesSqliteLogsNosql,
  'ai-ml-dl-nlp-llms': aiMlDlNlpLlms,
  'tor-anonymity-network-security': torAnonymityNetworkSecurity,
  'coesao-conectores-relacoes-logicas': coesaoConectoresRelacoesLogicas,
  'ortografia-classes-estrutura-frase': ortografiaClassesEstruturaFrase,
  'periodo-composto-coordenacao-subordinacao-paralelismo': periodoCompostoCoordenacaoSubordinacaoParalelismo,
  'pontuacao-tempos-modos-colocacao': pontuacaoTemposModosColocacao,
  'concordancia-regencia-crase': concordanciaRegenciaCrase,
  'semantica-figuras-reescrita-fgv': semanticaFigurasReescritaFgv,
  'tipologia-generos-logica-interpretacao-fgv': tipologiaGenerosLogicaInterpretacaoFgv
};
