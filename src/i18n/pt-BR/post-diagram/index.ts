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
import { postDiagramPtBr as caseUrlShortener } from './case-url-shortener';
import { postDiagramPtBr as caseChatSystem } from './case-chat-system';
import { postDiagramPtBr as caseNewsFeed } from './case-news-feed';
import { postDiagramPtBr as caseInstantPayments } from './case-instant-payments';
import { postDiagramPtBr as caseMedicalAppointments } from './case-medical-appointments';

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
  'case-url-shortener': caseUrlShortener,
  'case-chat-system': caseChatSystem,
  'case-news-feed': caseNewsFeed,
  'case-instant-payments': caseInstantPayments,
  'case-medical-appointments': caseMedicalAppointments
};
