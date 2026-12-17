import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

// Coordinates project into DiagramStage viewBox="-415 -220 830 440"
// via isoToScreen: x = (gx - gy) * 44, y = (gx + gy) * 23.
// Every simultaneous pair is spaced > 2.2 grid units apart with generous badge/pill margins.
const POS = {
  // Core 5-hop microservice checkout topology (Steps 1, 5, 6)
  gateway: { gx: -4.1, gy: 2.3 }, // (-281.6, -41.4)
  checkout: { gx: -1.8, gy: 0.4 }, // (-96.8, -32.2)
  redis: { gx: -1.7, gy: -3.0 }, // (+57.2, -108.1)
  kafka: { gx: 1.5, gy: -0.5 }, // (+88.0, +23.0)
  billingDb: { gx: 4.3, gy: -1.9 }, // (+272.8, +55.2)
  bottomCard: { gx: 0.4, gy: 4.3 }, // (-171.6, +108.1)

  // Step 2: RED & USE metrics architecture
  mLeftTop: { gx: -4.0, gy: 0.6 }, // (-202.4, -78.2)
  mLeftBot: { gx: -0.6, gy: 4.0 }, // (-202.4, +78.2)
  mCenter: { gx: 0.2, gy: 0.2 }, // (0, +9.2)
  mRightTop: { gx: 0.6, gy: -4.0 }, // (+202.4, -78.2)
  mRightBot: { gx: 4.0, gy: -0.6 }, // (+202.4, +78.2)

  // Step 3: Cardinality bomb
  cUsers: { gx: -3.8, gy: 2.2 }, // (-264.0, -36.8)
  cApp: { gx: -1.0, gy: 0.6 }, // (-70.4, -9.2)
  cProm: { gx: 2.6, gy: -1.6 }, // (+184.8, +23.0)
  cCard: { gx: -1.4, gy: -3.6 }, // (+96.8, -115.0)

  // Step 4: Low-cardinality split
  sApp: { gx: -3.4, gy: 2.4 }, // (-255.2, -23.0)
  sRouter: { gx: -0.6, gy: 0.6 }, // (-52.8, 0)
  sProm: { gx: 1.0, gy: -3.6 }, // (+202.4, -59.8)
  sLoki: { gx: 3.8, gy: -0.4 }, // (+184.8, +78.2)

  // Step 7: Exemplars -> Trace -> MDC JSON Logs drill-down
  dProm: { gx: -4.1, gy: 1.5 }, // (-246.4, -59.8)
  dTempo: { gx: -0.9, gy: -0.9 }, // (0, -41.4)
  dLoki: { gx: 2.3, gy: -3.3 }, // (+246.4, -23.0)
  dApp: { gx: -0.5, gy: 3.7 }, // (-184.8, +73.6)
  dCard: { gx: 3.5, gy: 0.9 }, // (+114.4, +101.2)

  // Step 8: Head vs Tail sampling comparison
  tTraffic: { gx: -3.1, gy: 3.1 }, // (-272.8, 0)
  tHead: { gx: -1.7, gy: -1.7 }, // (0, -78.2)
  tTail: { gx: 1.7, gy: 1.7 }, // (0, +78.2)
  tHeadOut: { gx: 1.0, gy: -4.4 }, // (+237.6, -78.2)
  tTailOut: { gx: 4.4, gy: -1.0 }, // (+237.6, +78.2)

  // Step 9: OTel Collector pipeline
  oApps: { gx: -3.5, gy: 2.7 }, // (-272.8, -18.4)
  oCollector: { gx: -0.4, gy: 0.4 }, // (-35.2, 0)
  oProm: { gx: -0.2, gy: -4.4 }, // (+184.8, -105.8)
  oTempo: { gx: 3.1, gy: -3.1 }, // (+272.8, 0)
  oLoki: { gx: 4.4, gy: 0.2 }, // (+184.8, +105.8)

  // Step 10: Interactive Sandbox Lab
  sbCheckout: { gx: -4.0, gy: 1.0 }, // (-220.0, -69.0)
  sbKafka: { gx: -0.6, gy: -1.6 }, // (+44.0, -50.6)
  sbBilling: { gx: 2.4, gy: -3.6 }, // (+264.0, -27.6)
  sbProm: { gx: -0.1, gy: 4.7 }, // (-211.2, +105.8)
  sbOtel: { gx: 3.4, gy: 1.0 } // (+105.6, +101.2)
};

function computeObservabilitySandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const sampling = String(state.sampling ?? 'tail-smart');
  const metricLabels = String(state.metricLabels ?? 'bounded-route');
  const kafkaContextProp = Boolean(state.kafkaContextProp ?? true);
  const injectSlowError = Boolean(state.injectSlowError ?? true);

  const highCard = metricLabels === 'high-card-userid';
  const tracingOn = sampling !== 'none';
  const traceBroken = tracingOn && !kafkaContextProp;

  // 1. Prometheus RAM metric
  const promRamMetric: MetricCardSpec = highCard
    ? { id: 'prom-ram', label: 'PROMETHEUS RAM', value: 'OOM 64 GB!', tone: 'bad' }
    : { id: 'prom-ram', label: 'PROMETHEUS RAM', value: 'Healthy 2 GB', tone: 'good' };

  // 2. Ingest Cost metric
  let ingestValue: string;
  let ingestTone: MetricCardSpec['tone'];
  if (highCard) {
    if (sampling === 'all-100pct') {
      ingestValue = '$42k/mo (Extreme)';
      ingestTone = 'bad';
    } else {
      ingestValue = '$14k/mo (TSDB!)';
      ingestTone = 'bad';
    }
  } else if (sampling === 'none') {
    ingestValue = '$400/mo (Minimal)';
    ingestTone = 'neutral';
  } else if (sampling === 'head-1pct') {
    ingestValue = '$1.2k/mo (Low)';
    ingestTone = 'good';
  } else if (sampling === 'tail-smart') {
    ingestValue = '$2.1k/mo (Optimal)';
    ingestTone = 'good';
  } else {
    ingestValue = '$28k/mo (Huge!)';
    ingestTone = 'bad';
  }
  const ingestCostMetric: MetricCardSpec = {
    id: 'ingest-cost',
    label: 'INGEST COST',
    value: ingestValue,
    tone: ingestTone
  };

  // 3. Error Capture metric
  let captureValue: string;
  let captureTone: MetricCardSpec['tone'];
  if (!injectSlowError) {
    if (!tracingOn) {
      captureValue = 'Tracing OFF';
      captureTone = 'warn';
    } else if (traceBroken) {
      captureValue = 'Broken Trace!';
      captureTone = 'warn';
    } else if (sampling === 'head-1pct') {
      captureValue = '1% Healthy Only';
      captureTone = 'neutral';
    } else if (sampling === 'tail-smart') {
      captureValue = 'Ready (Tail ✓)';
      captureTone = 'good';
    } else {
      captureValue = '100% Stored';
      captureTone = 'warn';
    }
  } else if (!tracingOn) {
    captureValue = '0% Blind!';
    captureTone = 'bad';
  } else if (traceBroken) {
    captureValue = 'Broken Trace!';
    captureTone = 'bad';
  } else if (sampling === 'head-1pct') {
    captureValue = '~1% Missed!';
    captureTone = 'bad';
  } else {
    captureValue = '100% Caught ✓';
    captureTone = 'good';
  }
  const errorCaptureMetric: MetricCardSpec = {
    id: 'error-capture',
    label: 'ERROR CAPTURE',
    value: captureValue,
    tone: captureTone
  };

  // 4. MTTR / Diagnosis metric
  let mttrValue: string;
  let mttrTone: MetricCardSpec['tone'];
  if (!injectSlowError) {
    if (highCard) {
      mttrValue = 'Monitoring Down!';
      mttrTone = 'bad';
    } else {
      mttrValue = 'No Incident ✓';
      mttrTone = 'good';
    }
  } else if (highCard && !tracingOn) {
    mttrValue = '4+ hrs (Blind)';
    mttrTone = 'bad';
  } else if (!tracingOn) {
    mttrValue = '3 hrs (grep)';
    mttrTone = 'bad';
  } else if (traceBroken) {
    mttrValue = '90 min (Split)';
    mttrTone = 'bad';
  } else if (sampling === 'head-1pct') {
    mttrValue = '2 hrs (Missed)';
    mttrTone = 'bad';
  } else if (highCard) {
    mttrValue = '45 sec (No Prom)';
    mttrTone = 'warn';
  } else {
    mttrValue = '15 sec (Found ✓)';
    mttrTone = 'good';
  }
  const mttrMetric: MetricCardSpec = {
    id: 'mttr',
    label: 'MTTR / DIAGNOSIS',
    value: mttrValue,
    tone: mttrTone
  };

  // Build dynamic nodes
  const checkoutNode: DiagramNodeSpec = {
    id: 'sb-checkout',
    kind: 'server',
    label: 'Checkout\nPods',
    pos: POS.sbCheckout,
    tone: highCard ? 'amber' : 'blue',
    status: highCard ? 'warning' : 'healthy',
    badge: {
      text: highCard ? 'tag(user_id)!' : 'bounded tags ✓',
      tone: highCard ? 'danger' : 'ok'
    },
    bottomPill: tracingOn ? 'OTLP + MDC' : 'logs only'
  };

  const kafkaNode: DiagramNodeSpec = {
    id: 'sb-kafka',
    kind: 'queue',
    label: 'Kafka\nTopic',
    pos: POS.sbKafka,
    tone: !tracingOn ? 'stone' : kafkaContextProp ? 'teal' : 'rose',
    status: traceBroken ? 'warning' : 'healthy',
    badge: {
      text: !tracingOn
        ? 'no trace ctx'
        : kafkaContextProp
          ? 'traceparent ✓'
          : 'header dropped!',
      tone: !tracingOn ? 'neutral' : kafkaContextProp ? 'ok' : 'danger'
    },
    bottomPill: !tracingOn ? 'events only' : kafkaContextProp ? 'context linked' : 'trace breaks'
  };

  const billingNode: DiagramNodeSpec = {
    id: 'sb-billing',
    kind: 'database',
    label: 'Billing\nDB',
    pos: POS.sbBilling,
    tone: injectSlowError ? 'rose' : 'green',
    status: injectSlowError ? 'overloaded' : 'healthy',
    meter: injectSlowError
      ? { value: 94, display: '3.8s · 500!' }
      : { value: 22, display: '12 ms OK' },
    badge: {
      text: injectSlowError ? '0.2% slow 500!' : 'healthy 12 ms',
      tone: injectSlowError ? 'danger' : 'ok'
    },
    bottomPill: injectSlowError
      ? traceBroken
        ? 'orphan span!'
        : 'missing index'
      : '200 OK'
  };

  const promNode: DiagramNodeSpec = {
    id: 'sb-prom',
    kind: 'database',
    label: 'Prometheus\nTSDB',
    pos: POS.sbProm,
    tone: highCard ? 'rose' : 'green',
    status: highCard ? 'overloaded' : 'healthy',
    meter: highCard ? { value: 99, display: '64 GB OOM!' } : { value: 18, display: '2 GB RAM' },
    badge: {
      text: highCard ? 'OOMKilled!' : 'RED + USE ✓',
      tone: highCard ? 'danger' : 'ok'
    },
    bottomPill: highCard ? '5M user_id tags' : '~120 series'
  };

  let otelTone: DiagramNodeSpec['tone'] = 'teal';
  let otelStatus: DiagramNodeSpec['status'] = 'healthy';
  let otelBadgeText = 'Tail: 100% err';
  let otelBadgeTone: NonNullable<DiagramNodeSpec['badge']>['tone'] = 'ok';
  let otelPill = 'keeps >1s + 5xx';

  if (sampling === 'none') {
    otelTone = 'stone';
    otelStatus = 'idle';
    otelBadgeText = 'Tracing OFF';
    otelBadgeTone = 'warn';
    otelPill = 'spans disabled';
  } else if (sampling === 'head-1pct') {
    otelTone = injectSlowError ? 'amber' : 'teal';
    otelStatus = injectSlowError ? 'warning' : 'healthy';
    otelBadgeText = injectSlowError ? '1% drops 500!' : 'Head 1% sample';
    otelBadgeTone = injectSlowError ? 'danger' : 'warn';
    otelPill = 'decides at entry';
  } else if (sampling === 'all-100pct') {
    otelTone = 'amber';
    otelStatus = 'warning';
    otelBadgeText = '100% $$$ cost!';
    otelBadgeTone = 'warn';
    otelPill = 'stores all spans';
  } else if (traceBroken) {
    otelTone = 'amber';
    otelStatus = 'warning';
    otelBadgeText = '2 orphan traces';
    otelBadgeTone = 'danger';
    otelPill = 'no Kafka link';
  }

  const otelNode: DiagramNodeSpec = {
    id: 'sb-otel',
    kind: 'orchestrator',
    label: 'OTel\nCollector',
    pos: POS.sbOtel,
    tone: otelTone,
    status: otelStatus,
    badge: { text: otelBadgeText, tone: otelBadgeTone },
    bottomPill: otelPill
  };

  const nodes: DiagramNodeSpec[] = [checkoutNode, kafkaNode, billingNode, promNode, otelNode];

  const edges: DiagramEdgeSpec[] = [
    { id: 'sb-co-kf', from: 'sb-checkout', to: 'sb-kafka' },
    { id: 'sb-kf-db', from: 'sb-kafka', to: 'sb-billing' },
    {
      id: 'sb-co-prom',
      from: 'sb-checkout',
      to: 'sb-prom',
      style: highCard ? 'solid' : 'dashed'
    },
    {
      id: 'sb-co-otel',
      from: 'sb-checkout',
      to: 'sb-otel',
      style: tracingOn ? 'solid' : 'severed',
      label: tracingOn ? 'OTLP spans' : 'disabled'
    },
    {
      id: 'sb-db-otel',
      from: 'sb-billing',
      to: 'sb-otel',
      style: !tracingOn ? 'severed' : traceBroken ? 'dashed' : 'solid'
    }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'sb-biz',
      edgeIds: ['sb-co-kf', 'sb-kf-db'],
      kind: injectSlowError ? 'heavy' : 'request',
      ratePerSec: 0.85
    },
    {
      id: 'sb-prom-flow',
      edgeIds: ['sb-co-prom'],
      kind: highCard ? 'fail' : 'health',
      ratePerSec: highCard ? 1.15 : 0.75,
      failAtProgress: highCard ? 0.88 : undefined,
      phaseOffset: 0.25
    }
  ];

  if (tracingOn) {
    flows.push({
      id: 'sb-span-co',
      edgeIds: ['sb-co-otel'],
      kind: sampling === 'head-1pct' && injectSlowError ? 'fail' : 'event',
      ratePerSec: sampling === 'all-100pct' ? 1.35 : 0.8,
      failAtProgress: sampling === 'head-1pct' && injectSlowError ? 0.82 : undefined,
      phaseOffset: 0.45
    });

    flows.push({
      id: 'sb-span-db',
      edgeIds: ['sb-db-otel'],
      kind: traceBroken
        ? 'compensate'
        : sampling === 'head-1pct' && injectSlowError
          ? 'fail'
          : 'response',
      ratePerSec: sampling === 'all-100pct' ? 1.35 : 0.75,
      failAtProgress: sampling === 'head-1pct' && injectSlowError ? 0.82 : undefined,
      phaseOffset: 0.65
    });
  }

  return {
    nodes,
    edges,
    flows,
    metrics: [mttrMetric, errorCaptureMetric, promRamMetric, ingestCostMetric]
  };
}

export const OBSERVABILITY_DIAGRAM: LessonDiagramSpec = {
  slug: 'observability',
  legend: ['request', 'heavy', 'response', 'health', 'event', 'cache-hit', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch sampling strategies, break metric cardinality or Kafka trace propagation, and watch MTTR, Error Capture, and Prometheus RAM react live.',
    initialState: {
      sampling: 'tail-smart',
      metricLabels: 'bounded-route',
      kafkaContextProp: true,
      injectSlowError: true
    },
    controls: [
      {
        id: 'sampling',
        kind: 'select',
        label: 'Trace Sampling',
        options: [
          { value: 'none', label: 'None (Tracing OFF)' },
          { value: 'head-1pct', label: 'Head Sampling (1%)' },
          { value: 'tail-smart', label: 'Tail Smart (Errors + >1s)' },
          { value: 'all-100pct', label: 'All Spans (100%)' }
        ],
        defaultValue: 'tail-smart'
      },
      {
        id: 'metricLabels',
        kind: 'select',
        label: 'Metric Labels',
        options: [
          { value: 'bounded-route', label: 'Bounded (route, status)' },
          { value: 'high-card-userid', label: 'High-Card (user_id!)' }
        ],
        defaultValue: 'bounded-route'
      },
      {
        id: 'kafkaContextProp',
        kind: 'toggle',
        label: 'Kafka traceparent Header',
        defaultValue: true
      },
      {
        id: 'injectSlowError',
        kind: 'toggle',
        label: 'Inject 0.2% Billing 500',
        defaultValue: true
      }
    ],
    computeScene: computeObservabilitySandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Blind outage
    {
      step: 1,
      shortLabel: 'Blind outage',
      badge: 'PROBLEM',
      title: 'Checkout takes 4 seconds — grep across 24 pods reveals nothing',
      summary: [
        'Users complain that checkout hangs for 4 seconds, yet grepping plain-text logs across 24 Spring Boot pods, Redis, and Kafka gives zero proof of which hop is slow.',
        'Without shared correlation IDs or latency percentiles, on-call engineers burn hours guessing while Billing DB quietly runs a 3.8-second table scan.'
      ],
      callout: {
        kind: 'warn',
        label: 'Why plain logs fail',
        text: 'Unstructured text logs show isolated lines per pod — they cannot tell you end-to-end p99 latency or stitch async Kafka hops together.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'mttr', label: 'MTTR', value: '3+ hours', tone: 'bad' },
        { id: 'visibility', label: 'VISIBILITY', value: 'Blind (grep)', tone: 'bad' },
        { id: 'p99', label: 'CHECKOUT P99', value: '4,010 ms', tone: 'bad' },
        { id: 'pillars', label: 'TELEMETRY', value: 'Text logs only', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'Edge\nGateway',
          pos: POS.gateway,
          tone: 'amber',
          status: 'warning',
          badge: { text: '4,010 ms p99!', tone: 'danger' },
          bottomPill: 'which hop?!'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\n24 Pods',
          pos: POS.checkout,
          tone: 'blue',
          status: 'warning',
          badge: { text: 'grep *.log', tone: 'warn' },
          bottomPill: 'plain text'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCache',
          pos: POS.redis,
          tone: 'stone',
          status: 'healthy',
          badge: { text: 'fast? slow?', tone: 'neutral' },
          bottomPill: 'no metrics'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nOrders',
          pos: POS.kafka,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'lag unknown', tone: 'warn' },
          bottomPill: 'no traceId'
        },
        {
          id: 'billing-db',
          kind: 'database',
          label: 'Billing\nDB',
          pos: POS.billingDb,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'hidden 3.8s!', tone: 'danger' },
          bottomPill: 'secret culprit'
        },
        {
          id: 'raw-logs',
          kind: 'callout-card',
          label: 'Raw Pod Logs (grep)',
          pos: POS.bottomCard,
          cardLines: [
            { text: 'INFO  pod-14 Checkout started' },
            { text: 'WARN  pod-07 Slow request detected' },
            { text: 'No traceId or per-hop duration!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'gw-co', from: 'gateway', to: 'checkout' },
        { id: 'co-rd', from: 'checkout', to: 'redis', style: 'dashed' },
        { id: 'co-kf', from: 'checkout', to: 'kafka' },
        { id: 'kf-db', from: 'kafka', to: 'billing-db' }
      ],
      flows: [
        { id: 's1-slow', edgeIds: ['gw-co', 'co-kf', 'kf-db'], kind: 'heavy', ratePerSec: 0.65 },
        { id: 's1-rd', edgeIds: ['gw-co', 'co-rd'], kind: 'request', ratePerSec: 0.7, phaseOffset: 0.35 }
      ]
    },

    // STEP 2 — TECHNIQUE: RED & USE
    {
      step: 2,
      shortLabel: 'RED & USE',
      badge: 'TECHNIQUE',
      title: 'Start with Metrics: RED for APIs and USE for infrastructure',
      summary: [
        'Metrics are cheap, aggregatable numbers scraped by Prometheus via Micrometer. Instrument every request-driven API with RED: Rate, Errors, and Duration histograms (p50/p95/p99).',
        'Pair RED with USE for backing resources — Utilization, Saturation, and Errors on DB CPU, HikariCP pools, and Kafka consumer lag — so alerts fire in under a minute.'
      ],
      callout: {
        kind: 'tip',
        label: 'RED vs USE rule',
        text: 'RED tells you what users feel (slow checkout); USE tells you which resource is saturated (HikariCP 20/20, DB CPU 94%).'
      },
      changes: [
        { op: '+', text: 'Micrometer /actuator/prometheus scraped every 15 s' },
        { op: '+', text: 'RED histograms on Checkout API + USE gauges on DB & Kafka' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'mttr', label: 'DETECTION', value: '< 60 sec ✓', tone: 'good' },
        { id: 'visibility', label: 'METHOD', value: 'RED + USE', tone: 'good' },
        { id: 'p99', label: 'CHECKOUT P99', value: '4,010 ms', tone: 'warn' },
        { id: 'pillars', label: 'ROOT CAUSE', value: 'Narrowed down', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nAPI',
          pos: POS.mLeftTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'RED metrics', tone: 'ok' },
          bottomPill: 'Rate·Err·Dur'
        },
        {
          id: 'infra',
          kind: 'database',
          label: 'DB & Kafka\nResources',
          pos: POS.mLeftBot,
          tone: 'violet',
          status: 'warning',
          badge: { text: 'USE metrics', tone: 'warn' },
          bottomPill: 'Util·Sat·Err'
        },
        {
          id: 'prometheus',
          kind: 'orchestrator',
          label: 'Prometheus\nScraper',
          pos: POS.mCenter,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'pulls /metrics', tone: 'ok' },
          bottomPill: 'Micrometer'
        },
        {
          id: 'red-card',
          kind: 'callout-card',
          label: 'RED (Services)',
          pos: POS.mRightTop,
          cardLines: [
            { text: 'Rate: 1,240 req/s' },
            { text: 'Errors: 0.4% HTTP 5xx' },
            { text: 'Duration: p99 = 4.01 s!', highlight: true }
          ]
        },
        {
          id: 'use-card',
          kind: 'callout-card',
          label: 'USE (Resources)',
          pos: POS.mRightBot,
          cardLines: [
            { text: 'Utilization: DB CPU 94%' },
            { text: 'Saturation: Hikari 20/20', highlight: true },
            { text: 'Errors: Kafka lag 18,400' }
          ]
        }
      ],
      edges: [
        { id: 'co-prom', from: 'checkout', to: 'prometheus', label: 'RED scrape' },
        { id: 'in-prom', from: 'infra', to: 'prometheus', label: 'USE scrape' },
        { id: 'prom-red', from: 'prometheus', to: 'red-card', style: 'dashed' },
        { id: 'prom-use', from: 'prometheus', to: 'use-card', style: 'dashed' }
      ],
      flows: [
        { id: 's2-red', edgeIds: ['co-prom'], kind: 'health', ratePerSec: 0.9 },
        { id: 's2-use', edgeIds: ['in-prom'], kind: 'health', ratePerSec: 0.9, phaseOffset: 0.45 }
      ]
    },

    // STEP 3 — PROBLEM: Cardinality bomb
    {
      step: 3,
      shortLabel: 'Label explosion',
      badge: 'PROBLEM',
      title: 'Adding user_id as a Prometheus label OOM-kills monitoring',
      summary: [
        'Eager to debug per customer, someone tags metrics with userId or orderId: http_requests_total{user_id="98421"}.',
        'Every unique combination creates a brand-new time series in Prometheus TSDB — 5 million users explode cardinality, blow past 64 GB RAM, and OOM-kill your monitoring stack!'
      ],
      callout: {
        kind: 'warn',
        label: 'Cardinality bomb',
        text: 'Never put unbounded values (userId, orderId, email, raw URL with UUIDs) into metric labels — series count multiplies across every label!'
      },
      changes: [
        { op: '+', text: 'Unbounded tag user_id="..." added to Micrometer timer' },
        { op: '-', text: 'Prometheus TSDB index explodes to 5M+ series → OOMKilled' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'mttr', label: 'PROMETHEUS', value: 'OOMKilled!', tone: 'bad' },
        { id: 'visibility', label: 'TIME SERIES', value: '5,000,000+', tone: 'bad' },
        { id: 'p99', label: 'TSDB RAM', value: '64 GB OOM', tone: 'bad' },
        { id: 'pillars', label: 'CULPRIT TAG', value: 'user_id / UUID', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'users',
          kind: 'users',
          label: '5M Users\n& Orders',
          pos: POS.cUsers,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'unbounded IDs', tone: 'warn' },
          bottomPill: 'user_id=98421'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nMicrometer',
          pos: POS.cApp,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'bad label!', tone: 'danger' },
          bottomPill: 'tag("user_id")'
        },
        {
          id: 'prometheus',
          kind: 'database',
          label: 'Prometheus\nTSDB',
          pos: POS.cProm,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 99, display: '64 GB OOM!' },
          badge: { text: 'OOMKilled!', tone: 'danger' },
          bottomPill: '5M time series'
        },
        {
          id: 'card-bomb',
          kind: 'callout-card',
          label: 'Cardinality Math',
          pos: POS.cCard,
          cardLines: [
            { text: 'route(20) × status(5) = 100 series' },
            { text: '× user_id(5,000,000) = 500M!', highlight: true },
            { text: 'TSDB index exhausts RAM → crash' }
          ]
        }
      ],
      edges: [
        { id: 'u-co', from: 'users', to: 'checkout' },
        { id: 'co-prom', from: 'checkout', to: 'prometheus', label: '5M series!' }
      ],
      flows: [
        { id: 's3-u', edgeIds: ['u-co'], kind: 'heavy', ratePerSec: 1.0 },
        { id: 's3-oom', edgeIds: ['co-prom'], kind: 'fail', ratePerSec: 1.15, failAtProgress: 0.86, phaseOffset: 0.25 }
      ]
    },

    // STEP 4 — SOLUTION: Low-card + Logs
    {
      step: 4,
      shortLabel: 'Low-card + Logs',
      badge: 'SOLUTION',
      title: 'Bound metric labels — put IDs into structured logs & spans',
      summary: [
        'Keep Prometheus metric labels strictly bounded: route template ("/orders/{id}"), HTTP status class ("5xx"), and service name stay under ~120 series and 2 GB RAM.',
        'Move high-cardinality attributes (orderId, userId, tenantId) to structured JSON logs and distributed trace span attributes via Micrometer highCardinalityKeyValue().'
      ],
      callout: {
        kind: 'insight',
        label: 'Split by cardinality',
        text: 'Metrics answer "how many and how slow?" with low-cardinality tags; logs and spans answer "for which exact user and order?" with unbounded fields.'
      },
      changes: [
        { op: '-', text: 'Removed user_id & raw UUID path from Prometheus labels' },
        { op: '+', text: 'Routed bounded route/status to Metrics; IDs to JSON Logs & Spans' }
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'mttr', label: 'PROMETHEUS', value: 'Healthy 2 GB', tone: 'good' },
        { id: 'visibility', label: 'TIME SERIES', value: '~120 bounded', tone: 'good' },
        { id: 'p99', label: 'HIGH-CARD', value: 'Logs + Spans', tone: 'good' },
        { id: 'pillars', label: 'CARDINALITY', value: 'Safe ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nApp',
          pos: POS.sApp,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Observation API', tone: 'ok' },
          bottomPill: 'splits tags'
        },
        {
          id: 'router',
          kind: 'gateway',
          label: 'Tag\nSplit',
          pos: POS.sRouter,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'low vs high', tone: 'ok' },
          bottomPill: 'by cardinality'
        },
        {
          id: 'prometheus',
          kind: 'database',
          label: 'Prometheus\nMetrics',
          pos: POS.sProm,
          tone: 'green',
          status: 'healthy',
          meter: { value: 18, display: '2 GB RAM' },
          badge: { text: '~120 series ✓', tone: 'ok' },
          bottomPill: 'route + status'
        },
        {
          id: 'loki',
          kind: 'database',
          label: 'JSON Logs\n& Spans',
          pos: POS.sLoki,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'high-card OK ✓', tone: 'ok' },
          bottomPill: 'userId·orderId'
        }
      ],
      edges: [
        { id: 'co-rt', from: 'checkout', to: 'router' },
        { id: 'rt-prom', from: 'router', to: 'prometheus', label: 'bounded tags' },
        { id: 'rt-loki', from: 'router', to: 'loki', label: 'JSON + attrs' }
      ],
      flows: [
        { id: 's4-m', edgeIds: ['co-rt', 'rt-prom'], kind: 'health', ratePerSec: 0.85 },
        { id: 's4-l', edgeIds: ['co-rt', 'rt-loki'], kind: 'event', ratePerSec: 0.9, phaseOffset: 0.4 }
      ]
    },

    // STEP 5 — SOLUTION: W3C traceparent
    {
      step: 5,
      shortLabel: 'W3C traceparent',
      badge: 'SOLUTION',
      title: 'Propagate W3C traceparent across HTTP and Kafka headers',
      summary: [
        'At the Edge Gateway, generate a 128-bit traceId and inject the standard W3C traceparent header on every outbound HTTP call so each service creates a child span.',
        'Enable observation on Kafka producers and consumers so traceparent rides inside Kafka record headers — keeping asynchronous worker spans stitched into the same trace!'
      ],
      callout: {
        kind: 'tip',
        label: 'Never drop async context',
        text: 'Forgetting Kafka header propagation (or Spring async TaskDecorator) splits one checkout into disconnected orphan traces.'
      },
      changes: [
        { op: '+', text: 'Edge Gateway generates W3C traceparent (traceId + spanId)' },
        { op: '+', text: 'Propagated automatically across HTTP calls and Kafka record headers' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'mttr', label: 'TRACE ID', value: '4bf92f35...', tone: 'good' },
        { id: 'visibility', label: 'HTTP HOPS', value: 'Stitched ✓', tone: 'good' },
        { id: 'p99', label: 'KAFKA HEADER', value: 'Propagated ✓', tone: 'good' },
        { id: 'pillars', label: 'STANDARD', value: 'W3C TraceCtx', tone: 'good' }
      ],
      nodes: [
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'Edge\nGateway',
          pos: POS.gateway,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'starts traceId', tone: 'ok' },
          bottomPill: 'span-01'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nService',
          pos: POS.checkout,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'HTTP header', tone: 'ok' },
          bottomPill: 'span-02'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCache',
          pos: POS.redis,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'child span', tone: 'ok' },
          bottomPill: 'span-03'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nHeaders',
          pos: POS.kafka,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'traceparent ✓', tone: 'ok' },
          bottomPill: 'producer→cons'
        },
        {
          id: 'billing-db',
          kind: 'database',
          label: 'Billing\nDB',
          pos: POS.billingDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'same traceId ✓', tone: 'ok' },
          bottomPill: 'span-05'
        },
        {
          id: 'w3c-card',
          kind: 'callout-card',
          label: 'W3C traceparent Header',
          pos: POS.bottomCard,
          cardLines: [
            { text: '00-4bf92f3577b34da6-00f067aa-01', highlight: true },
            { text: 'ver · traceId(128b) · spanId · flag' },
            { text: 'Carried on HTTP & Kafka headers' }
          ]
        }
      ],
      edges: [
        { id: 'gw-co', from: 'gateway', to: 'checkout' },
        { id: 'co-rd', from: 'checkout', to: 'redis', style: 'dashed' },
        { id: 'co-kf', from: 'checkout', to: 'kafka', label: 'Kafka header' },
        { id: 'kf-db', from: 'kafka', to: 'billing-db' }
      ],
      flows: [
        { id: 's5-main', edgeIds: ['gw-co', 'co-kf', 'kf-db'], kind: 'request', ratePerSec: 0.9 },
        { id: 's5-rd', edgeIds: ['gw-co', 'co-rd'], kind: 'cache-hit', ratePerSec: 0.75, phaseOffset: 0.4 }
      ]
    },

    // STEP 6 — TECHNIQUE: Span waterfall
    {
      step: 6,
      shortLabel: 'Span waterfall',
      badge: 'TECHNIQUE',
      title: 'The trace waterfall isolates the 3,840 ms SQL culprit in 15 seconds',
      summary: [
        'Opening the stitched trace reveals exact per-hop timing: Gateway (4 ms) → Checkout (12 ms) → Redis (1 ms) → Kafka (8 ms) → Billing DB (3,840 ms).',
        'A single missing index on invoices(tenant_id, status) accounts for 99% of checkout latency — turning a 3-hour war room into a 15-second diagnosis.'
      ],
      callout: {
        kind: 'insight',
        label: 'Critical path clarity',
        text: 'Distributed tracing eliminates finger-pointing between teams: you immediately see whether time was spent in network, queue lag, GC, or one SQL query.'
      },
      changes: [
        { op: '+', text: 'End-to-end waterfall exposes Billing DB at 3,840 ms (99% of total)' },
        { op: '~', text: 'MTTR drops from 3+ hours of blind grep to 15 seconds' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'mttr', label: 'MTTR', value: '15 seconds ✓', tone: 'good' },
        { id: 'visibility', label: 'BOTTLENECK', value: 'Billing DB', tone: 'bad' },
        { id: 'p99', label: 'SLOW SPAN', value: '3,840 ms (99%)', tone: 'bad' },
        { id: 'pillars', label: 'ACTION', value: 'Add SQL index', tone: 'good' }
      ],
      nodes: [
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'Edge\nGateway',
          pos: POS.gateway,
          tone: 'green',
          status: 'healthy',
          badge: { text: '4 ms ✓', tone: 'ok' },
          bottomPill: 'span-01'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Checkout\nService',
          pos: POS.checkout,
          tone: 'green',
          status: 'healthy',
          badge: { text: '12 ms ✓', tone: 'ok' },
          bottomPill: 'span-02'
        },
        {
          id: 'redis',
          kind: 'cache',
          label: 'Redis\nCache',
          pos: POS.redis,
          tone: 'green',
          status: 'healthy',
          badge: { text: '1 ms ✓', tone: 'ok' },
          bottomPill: 'span-03'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nOrders',
          pos: POS.kafka,
          tone: 'green',
          status: 'healthy',
          badge: { text: '8 ms ✓', tone: 'ok' },
          bottomPill: 'span-04'
        },
        {
          id: 'billing-db',
          kind: 'database',
          label: 'Billing\nDB',
          pos: POS.billingDb,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 96, display: '3,840 ms!' },
          badge: { text: 'SEQ SCAN!', tone: 'danger' },
          bottomPill: 'missing index'
        },
        {
          id: 'waterfall-card',
          kind: 'callout-card',
          label: 'Trace Waterfall (3,865 ms)',
          pos: POS.bottomCard,
          cardLines: [
            { text: 'GW 4ms · Checkout 12ms · Redis 1ms' },
            { text: 'Kafka 8ms → Billing SQL 3,840ms', highlight: true },
            { text: 'Root cause isolated in 15 seconds!' }
          ]
        }
      ],
      edges: [
        { id: 'gw-co', from: 'gateway', to: 'checkout' },
        { id: 'co-rd', from: 'checkout', to: 'redis', style: 'dashed' },
        { id: 'co-kf', from: 'checkout', to: 'kafka' },
        { id: 'kf-db', from: 'kafka', to: 'billing-db' }
      ],
      flows: [
        { id: 's6-fast', edgeIds: ['gw-co', 'co-rd'], kind: 'response', ratePerSec: 0.9 },
        { id: 's6-slow', edgeIds: ['gw-co', 'co-kf', 'kf-db'], kind: 'heavy', ratePerSec: 0.65, phaseOffset: 0.35 }
      ]
    },

    // STEP 7 — TECHNIQUE: Log-trace link
    {
      step: 7,
      shortLabel: 'Log-trace link',
      badge: 'TECHNIQUE',
      title: 'Link all 3 pillars: Exemplars → Trace → SLF4J MDC JSON logs',
      summary: [
        'Micrometer Tracing automatically puts traceId and spanId into SLF4J MDC, so every structured JSON log line carries the active trace context.',
        'Prometheus Exemplars attach a sample traceId directly onto histogram buckets — letting on-call jump in one click from a p99 spike to the exact waterfall and pod error logs!'
      ],
      callout: {
        kind: 'tip',
        label: 'Three pillars as one workflow',
        text: 'Metrics alert you (what broke) → Exemplar opens the Trace (where it stalled) → traceId filters JSON Logs (why that exact order failed).'
      },
      changes: [
        { op: '+', text: 'Prometheus Exemplars link histogram spikes to sample traceIds' },
        { op: '+', text: 'SLF4J MDC injects traceId + spanId into every JSON log line' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'mttr', label: 'WORKFLOW', value: '1-click jump ✓', tone: 'good' },
        { id: 'visibility', label: 'METRICS→TRACE', value: 'Exemplars', tone: 'good' },
        { id: 'p99', label: 'TRACE→LOGS', value: 'SLF4J MDC', tone: 'good' },
        { id: 'pillars', label: '3 PILLARS', value: 'Correlated ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'prometheus',
          kind: 'database',
          label: 'Prometheus\nMetrics',
          pos: POS.dProm,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'p99 spike!', tone: 'warn' },
          bottomPill: 'Exemplar dot'
        },
        {
          id: 'tempo',
          kind: 'orchestrator',
          label: 'Tempo /\nJaeger',
          pos: POS.dTempo,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'trace=4bf92f', tone: 'ok' },
          bottomPill: 'span waterfall'
        },
        {
          id: 'loki',
          kind: 'database',
          label: 'Loki JSON\nLogs',
          pos: POS.dLoki,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'MDC traceId', tone: 'ok' },
          bottomPill: 'exact pod log'
        },
        {
          id: 'checkout',
          kind: 'server',
          label: 'Spring\nMicrometer',
          pos: POS.dApp,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'auto MDC ✓', tone: 'ok' },
          bottomPill: 'emits all 3'
        },
        {
          id: 'mdc-card',
          kind: 'callout-card',
          label: 'SLF4J MDC JSON Log',
          pos: POS.dCard,
          cardLines: [
            { text: '{"level":"ERROR","pod":"bill-7f",' },
            { text: ' "traceId":"4bf92f35","spanId":"a19c",', highlight: true },
            { text: ' "orderId":"ord-8821","ms":3840}' }
          ]
        }
      ],
      edges: [
        { id: 'prom-tempo', from: 'prometheus', to: 'tempo', label: 'Exemplar click' },
        { id: 'tempo-loki', from: 'tempo', to: 'loki', label: 'filter traceId' },
        { id: 'app-prom', from: 'checkout', to: 'prometheus', style: 'dashed' },
        { id: 'app-tempo', from: 'checkout', to: 'tempo', style: 'dashed' }
      ],
      flows: [
        { id: 's7-drill', edgeIds: ['prom-tempo', 'tempo-loki'], kind: 'response', ratePerSec: 0.85 },
        { id: 's7-emit1', edgeIds: ['app-prom'], kind: 'health', ratePerSec: 0.65, phaseOffset: 0.3 },
        { id: 's7-emit2', edgeIds: ['app-tempo'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.6 }
      ]
    },

    // STEP 8 — TRADE-OFF: Head vs Tail
    {
      step: 8,
      shortLabel: 'Head vs Tail',
      badge: 'TRADE-OFF',
      title: 'Head sampling misses rare 500s — Tail sampling keeps every error',
      summary: [
        'Storing 100% of traces at 50,000 req/s costs a fortune. Head sampling flips a 1% coin at the Edge Gateway, which cheaply cuts storage — but silently drops 99% of rare HTTP 500s!',
        'Tail sampling in the OpenTelemetry Collector buffers spans for a few seconds until a trace finishes, keeping 100% of errors and slow traces (> 1 s) plus 1% of healthy traffic.'
      ],
      callout: {
        kind: 'warn',
        label: 'Tail sampling trade-off',
        text: 'Tail sampling requires trace-ID-aware routing (load-balancing exporter) so all spans of a trace land on the same Collector node before the decision.'
      },
      changes: [
        { op: '~', text: 'Replaced blind 1% Head sampling with OTel Tail sampling' },
        { op: '+', text: 'Policy: keep 100% of errors & >1s traces + 1% healthy baseline' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'mttr', label: '100% TRACE', value: '$$$ Too pricey', tone: 'bad' },
        { id: 'visibility', label: 'HEAD (1%)', value: 'Drops 99% 5xx', tone: 'bad' },
        { id: 'p99', label: 'TAIL SMART', value: '100% 5xx + >1s', tone: 'good' },
        { id: 'pillars', label: 'INGEST VOL.', value: '~2% stored ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'traffic',
          kind: 'users',
          label: '50k req/s\nTraffic',
          pos: POS.tTraffic,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '0.2% slow 500', tone: 'warn' },
          bottomPill: '100% too pricey'
        },
        {
          id: 'head',
          kind: 'gateway',
          label: 'Head\nSampler',
          pos: POS.tHead,
          tone: 'amber',
          status: 'warning',
          badge: { text: '1% coin flip', tone: 'warn' },
          bottomPill: 'decides early'
        },
        {
          id: 'tail',
          kind: 'orchestrator',
          label: 'OTel Tail\nSampler',
          pos: POS.tTail,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'buffers ~10 s', tone: 'ok' },
          bottomPill: 'inspects end'
        },
        {
          id: 'head-out',
          kind: 'database',
          label: 'Head\nStorage',
          pos: POS.tHeadOut,
          tone: 'rose',
          status: 'warning',
          badge: { text: '99% errs lost!', tone: 'danger' },
          bottomPill: 'cheap, blind'
        },
        {
          id: 'tail-out',
          kind: 'database',
          label: 'Tail\nStorage',
          pos: POS.tTailOut,
          tone: 'green',
          status: 'healthy',
          badge: { text: '100% errs ✓', tone: 'ok' },
          bottomPill: '1% healthy'
        }
      ],
      edges: [
        { id: 'tr-head', from: 'traffic', to: 'head', style: 'dashed', label: 'at entry' },
        { id: 'tr-tail', from: 'traffic', to: 'tail', label: 'all spans' },
        { id: 'head-st', from: 'head', to: 'head-out', style: 'dashed', label: '1% blind' },
        { id: 'tail-st', from: 'tail', to: 'tail-out', label: '5xx + >1s' }
      ],
      flows: [
        { id: 's8-head', edgeIds: ['tr-head', 'head-st'], kind: 'fail', ratePerSec: 0.75, failAtProgress: 0.68 },
        { id: 's8-tail', edgeIds: ['tr-tail', 'tail-st'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.35 }
      ]
    },

    // STEP 9 — INSIGHT: OTel pipeline
    {
      step: 9,
      shortLabel: 'OTel pipeline',
      badge: 'INSIGHT',
      title: 'OpenTelemetry Collector decouples your services from vendors',
      summary: [
        'Spring Boot services emit standard OTLP (gRPC/HTTP) once to the OpenTelemetry Collector: Receivers ingest signals, Processors batch, redact PII, and tail-sample, and Exporters fan out.',
        'Switching from Jaeger to Grafana Tempo, or from Datadog to Prometheus + Loki, becomes a Collector YAML change — zero application redeploys!'
      ],
      callout: {
        kind: 'insight',
        label: 'Defense in depth for PII',
        text: 'Centralizing redaction processors in the OTel Collector scrubs credit cards, JWTs, and emails before telemetry ever hits storage.'
      },
      changes: [
        { op: '+', text: 'OTel Collector pipeline: Receivers → Processors → Exporters' },
        { op: '+', text: 'Apps speak vendor-neutral OTLP; zero backend SDK lock-in' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'mttr', label: 'PROTOCOL', value: 'OTLP (open)', tone: 'good' },
        { id: 'visibility', label: 'PROCESSORS', value: 'Batch·PII·Tail', tone: 'good' },
        { id: 'p99', label: 'VENDOR LOCK', value: 'Zero ✓', tone: 'good' },
        { id: 'pillars', label: 'BACKENDS', value: 'Prom·Tempo·Loki', tone: 'good' }
      ],
      nodes: [
        {
          id: 'apps',
          kind: 'server',
          label: 'Spring\nServices',
          pos: POS.oApps,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'OTLP gRPC', tone: 'ok' },
          bottomPill: 'vendor-neutral'
        },
        {
          id: 'otel',
          kind: 'orchestrator',
          label: 'OTel\nCollector',
          pos: POS.oCollector,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Recv→Proc→Exp', tone: 'ok' },
          bottomPill: 'batch·PII·tail'
        },
        {
          id: 'prometheus',
          kind: 'database',
          label: 'Prometheus\nMetrics',
          pos: POS.oProm,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'RED & USE', tone: 'ok' },
          bottomPill: 'Exemplars'
        },
        {
          id: 'tempo',
          kind: 'database',
          label: 'Tempo /\nJaeger',
          pos: POS.oTempo,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Tail Traces', tone: 'ok' },
          bottomPill: 'waterfalls'
        },
        {
          id: 'loki',
          kind: 'database',
          label: 'Loki\nLogs',
          pos: POS.oLoki,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'PII-redacted', tone: 'ok' },
          bottomPill: 'MDC JSON'
        }
      ],
      edges: [
        { id: 'app-otel', from: 'apps', to: 'otel', label: 'OTLP' },
        { id: 'otel-prom', from: 'otel', to: 'prometheus', label: 'Metrics' },
        { id: 'otel-tempo', from: 'otel', to: 'tempo', label: 'Traces' },
        { id: 'otel-loki', from: 'otel', to: 'loki', label: 'Logs' }
      ],
      flows: [
        { id: 's9-m', edgeIds: ['app-otel', 'otel-prom'], kind: 'health', ratePerSec: 0.85 },
        { id: 's9-t', edgeIds: ['app-otel', 'otel-tempo'], kind: 'event', ratePerSec: 0.85, phaseOffset: 0.33 },
        { id: 's9-l', edgeIds: ['app-otel', 'otel-loki'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.66 }
      ]
    },

    // STEP 10 — PLAYGROUND: Sandbox
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: tune sampling, metric cardinality & Kafka propagation',
      summary: [
        'Test how Head 1%, Tail Smart, and 100% sampling trade off Error Capture against Ingest Cost when a rare 0.2% slow HTTP 500 hits Billing DB.',
        'Flip Metric Labels to user_id to trigger a live Prometheus OOM crash, or disable Kafka traceparent propagation to see your distributed trace snap in half.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'RED/USE metrics with bounded labels · W3C traceparent over HTTP & Kafka · SLF4J MDC + Exemplars · OTel Collector with Tail sampling & PII redaction.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'mttr', label: 'MTTR / DIAGNOSIS', value: '15 sec (Found ✓)', tone: 'good' },
        { id: 'error-capture', label: 'ERROR CAPTURE', value: '100% Caught ✓', tone: 'good' },
        { id: 'prom-ram', label: 'PROMETHEUS RAM', value: 'Healthy 2 GB', tone: 'good' },
        { id: 'ingest-cost', label: 'INGEST COST', value: '$2.1k/mo (Optimal)', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sb-checkout',
          kind: 'server',
          label: 'Checkout\nPods',
          pos: POS.sbCheckout,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'bounded tags ✓', tone: 'ok' },
          bottomPill: 'OTLP + MDC'
        },
        {
          id: 'sb-kafka',
          kind: 'queue',
          label: 'Kafka\nTopic',
          pos: POS.sbKafka,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'traceparent ✓', tone: 'ok' },
          bottomPill: 'context linked'
        },
        {
          id: 'sb-billing',
          kind: 'database',
          label: 'Billing\nDB',
          pos: POS.sbBilling,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 94, display: '3.8s · 500!' },
          badge: { text: '0.2% slow 500!', tone: 'danger' },
          bottomPill: 'missing index'
        },
        {
          id: 'sb-prom',
          kind: 'database',
          label: 'Prometheus\nTSDB',
          pos: POS.sbProm,
          tone: 'green',
          status: 'healthy',
          meter: { value: 18, display: '2 GB RAM' },
          badge: { text: 'RED + USE ✓', tone: 'ok' },
          bottomPill: '~120 series'
        },
        {
          id: 'sb-otel',
          kind: 'orchestrator',
          label: 'OTel\nCollector',
          pos: POS.sbOtel,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Tail: 100% err', tone: 'ok' },
          bottomPill: 'keeps >1s + 5xx'
        }
      ],
      edges: [
        { id: 'sb-co-kf', from: 'sb-checkout', to: 'sb-kafka' },
        { id: 'sb-kf-db', from: 'sb-kafka', to: 'sb-billing' },
        { id: 'sb-co-prom', from: 'sb-checkout', to: 'sb-prom', style: 'dashed', label: 'bounded RED' },
        { id: 'sb-co-otel', from: 'sb-checkout', to: 'sb-otel', label: 'OTLP spans' },
        { id: 'sb-db-otel', from: 'sb-billing', to: 'sb-otel', label: 'linked span' }
      ],
      flows: [
        { id: 'sb-biz', edgeIds: ['sb-co-kf', 'sb-kf-db'], kind: 'heavy', ratePerSec: 0.85 },
        { id: 'sb-prom-flow', edgeIds: ['sb-co-prom'], kind: 'health', ratePerSec: 0.75, phaseOffset: 0.25 },
        { id: 'sb-span-co', edgeIds: ['sb-co-otel'], kind: 'event', ratePerSec: 0.8, phaseOffset: 0.45 },
        { id: 'sb-span-db', edgeIds: ['sb-db-otel'], kind: 'response', ratePerSec: 0.75, phaseOffset: 0.65 }
      ]
    }
  ]
};
