import type { PostDiagramTranslation } from '@/i18n/types';
import { postDiagramPtBr as requirementsConstraints } from './requirements-constraints';
import { postDiagramPtBr as latencyThroughput } from './latency-throughput';
import { postDiagramPtBr as estimation } from './estimation';
import { postDiagramPtBr as sliSlo } from './sli-slo';
import { postDiagramPtBr as loadBalancing } from './load-balancing';
import { postDiagramPtBr as rateLimiting } from './rate-limiting';
import { postDiagramPtBr as solidPrinciples } from './solid-principles';
import { postDiagramPtBr as designPatterns } from './design-patterns';
import { postDiagramPtBr as cleanHexagonal } from './clean-hexagonal';
import { postDiagramPtBr as ddd } from './ddd';
import { postDiagramPtBr as indexing } from './indexing';
import { postDiagramPtBr as transactionsIsolation } from './transactions-isolation';
import { postDiagramPtBr as replication } from './replication';
import { postDiagramPtBr as sharding } from './sharding';
import { postDiagramPtBr as caching } from './caching';
import { postDiagramPtBr as relationalModelingEr } from './relational-modeling-er';
import { postDiagramPtBr as normalization } from './normalization';
import { postDiagramPtBr as sqlFundamentalsJoins } from './sql-fundamentals-joins';
import { postDiagramPtBr as sqlAdvancedAnalytics } from './sql-advanced-analytics';
import { postDiagramPtBr as dimensionalModelingDw } from './dimensional-modeling-dw';
import { postDiagramPtBr as dataLakeLakehouse } from './data-lake-lakehouse';
import { postDiagramPtBr as dataPipelinesArchitectures } from './data-pipelines-architectures';
import { postDiagramPtBr as capPacelc } from './cap-pacelc';
import { postDiagramPtBr as consistencyModels } from './consistency-models';
import { postDiagramPtBr as idempotency } from './idempotency';
import { postDiagramPtBr as consensus } from './consensus';
import { postDiagramPtBr as distributedLocks } from './distributed-locks';
import { postDiagramPtBr as queuesVsLogs } from './queues-vs-logs';
import { postDiagramPtBr as kafkaInternals } from './kafka-internals';
import { postDiagramPtBr as deliveryGuarantees } from './delivery-guarantees';
import { postDiagramPtBr as outboxPattern } from './outbox-pattern';
import { postDiagramPtBr as saga } from './saga';
import { postDiagramPtBr as cqrsEventSourcing } from './cqrs-event-sourcing';
import { postDiagramPtBr as retriesJitter } from './retries-jitter';
import { postDiagramPtBr as circuitBreaker } from './circuit-breaker';
import { postDiagramPtBr as bulkhead } from './bulkhead';
import { postDiagramPtBr as observability } from './observability';
import { postDiagramPtBr as oauth2Oidc } from './oauth2-oidc';
import { postDiagramPtBr as jwtSecurity } from './jwt-security';
import { postDiagramPtBr as tlsMtls } from './tls-mtls';
import { postDiagramPtBr as apiSecurity } from './api-security';
import { postDiagramPtBr as networkDefenseSoc } from './network-defense-soc';
import { postDiagramPtBr as networkEmailSecurityProtocols } from './network-email-security-protocols';
import { postDiagramPtBr as wirelessSecurity } from './wireless-security';
import { postDiagramPtBr as networkAppAttacks } from './network-app-attacks';
import { postDiagramPtBr as osiTcpipArchitectures } from './osi-tcpip-architectures';
import { postDiagramPtBr as coreIpTransportRouting } from './core-ip-transport-routing';
import { postDiagramPtBr as applicationTransferProtocols } from './application-transfer-protocols';
import { postDiagramPtBr as cebraspeIpv4Ipv6Subnetting } from './cebraspe-ipv4-ipv6-subnetting';
import { postDiagramPtBr as cebraspeL1L2SwitchingVlans } from './cebraspe-l1-l2-switching-vlans';
import { postDiagramPtBr as cebraspeTcpIpHeadersQos } from './cebraspe-tcp-ip-headers-qos';
import { postDiagramPtBr as cebraspeSdnMplsForensics } from './cebraspe-sdn-mpls-forensics';
import { postDiagramPtBr as physicalSignalsMultiplexingSwitching } from './physical-signals-multiplexing-switching';
import { postDiagramPtBr as datalinkErrorControlArq } from './datalink-error-control-arq';
import { postDiagramPtBr as multipleAccessWirelessLans } from './multiple-access-wireless-lans';
import { postDiagramPtBr as routingAlgorithmsMulticast } from './routing-algorithms-multicast';
import { postDiagramPtBr as networkManagementMultimedia } from './network-management-multimedia';
import { postDiagramPtBr as devopsCicd } from './devops-cicd';
import { postDiagramPtBr as containersKubernetes } from './containers-kubernetes';
import { postDiagramPtBr as devsecopsSupplyChain } from './devsecops-supply-chain';
import { postDiagramPtBr as mlopsLifecycle } from './mlops-lifecycle';
import { postDiagramPtBr as caseUrlShortener } from './case-url-shortener';
import { postDiagramPtBr as caseChatSystem } from './case-chat-system';
import { postDiagramPtBr as caseNewsFeed } from './case-news-feed';
import { postDiagramPtBr as caseInstantPayments } from './case-instant-payments';
import { postDiagramPtBr as caseMedicalAppointments } from './case-medical-appointments';
import { postDiagramPtBr as riskVulnerabilityPatch } from './risk-vulnerability-patch';
import { postDiagramPtBr as ctiPurpleIncidentResponse } from './cti-purple-incident-response';
import { postDiagramPtBr as appsecDevsecopsAiSecurity } from './appsec-devsecops-ai-security';
import { postDiagramPtBr as cloudContainersOpenshift } from './cloud-containers-openshift';
import { postDiagramPtBr as zeroTrustIamAdHardening } from './zero-trust-iam-ad-hardening';
import { postDiagramPtBr as cryptoClassicPkiSignal } from './crypto-classic-pki-signal';
import { postDiagramPtBr as postQuantumHsmPam } from './post-quantum-hsm-pam';
import { postDiagramPtBr as malwareReverseEngineering } from './malware-reverse-engineering';
import { postDiagramPtBr as digitalForensicsCustodyOs } from './digital-forensics-custody-os';
import { postDiagramPtBr as securityArchitectureBcmDr } from './security-architecture-bcm-dr';
import { postDiagramPtBr as governancePpsiCsfItil } from './governance-ppsi-csf-itil';
import { postDiagramPtBr as lgpdAnpdMarcoCivilEca } from './lgpd-anpd-marco-civil-eca';
import { postDiagramPtBr as webApisLanguagesTranslators } from './web-apis-languages-translators';
import { postDiagramPtBr as databasesSqliteLogsNosql } from './databases-sqlite-logs-nosql';
import { postDiagramPtBr as aiMlDlNlpLlms } from './ai-ml-dl-nlp-llms';
import { postDiagramPtBr as torAnonymityNetworkSecurity } from './tor-anonymity-network-security';
import { postDiagramPtBr as coesaoConectoresRelacoesLogicas } from './coesao-conectores-relacoes-logicas';
import { postDiagramPtBr as ortografiaClassesEstruturaFrase } from './ortografia-classes-estrutura-frase';
import { postDiagramPtBr as periodoCompostoCoordenacaoSubordinacaoParalelismo } from './periodo-composto-coordenacao-subordinacao-paralelismo';
import { postDiagramPtBr as pontuacaoTemposModosColocacao } from './pontuacao-tempos-modos-colocacao';
import { postDiagramPtBr as concordanciaRegenciaCrase } from './concordancia-regencia-crase';
import { postDiagramPtBr as semanticaFigurasReescritaFgv } from './semantica-figuras-reescrita-fgv';
import { postDiagramPtBr as tipologiaGenerosLogicaInterpretacaoFgv } from './tipologia-generos-logica-interpretacao-fgv';

export const PT_BR_POST_DIAGRAM: Record<string, PostDiagramTranslation> = {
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
