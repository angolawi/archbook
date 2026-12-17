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
// Every simultaneous pair is spaced >= 3.1 grid units apart with safe badge/pill margins.
const POS = {
  // Step 1: Clinic scope & scale overview
  s1Users: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s1Platform: { gx: -0.6, gy: 0.6 }, // (-53, 0)
  s1Db: { gx: 3.2, gy: -0.8 }, // (+176, +55)
  s1Card: { gx: 0.2, gy: -4.4 }, // (+202, -97)

  // Step 2 & Step 3: Concurrent booking race vs GiST exclusion
  racePatA: { gx: -4.6, gy: 1.4 }, // (-264, -74)
  racePatB: { gx: -1.4, gy: 4.6 }, // (-264, +74)
  raceApi: { gx: -0.3, gy: 0.3 }, // (-26, 0)
  raceDb: { gx: 3.2, gy: -3.2 }, // (+282, 0)
  raceCard: { gx: -2.4, gy: -2.4 }, // (0, -110)

  // Step 4, Step 7, Step 9: Left -> Mid -> Top-Right / Bottom-Right diamond
  dLeft: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  dMid: { gx: -0.5, gy: 0.5 }, // (-44, 0)
  dTopRight: { gx: 0.3, gy: -4.1 }, // (+194, -87)
  dBotRight: { gx: 4.1, gy: -0.3 }, // (+194, +87)

  // Step 5: Availability search read model + Outbox projector
  s5Search: { gx: -4.8, gy: 1.2 }, // (-264, -83)
  s5Redis: { gx: -1.6, gy: -1.6 }, // (0, -74)
  s5Api: { gx: -1.2, gy: 4.4 }, // (-246, +74)
  s5Db: { gx: 1.8, gy: 1.8 }, // (0, +83)
  s5Proj: { gx: 3.1, gy: -3.1 }, // (+273, 0)

  // Step 6: DST UTC-only bug
  s6Pat: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s6Api: { gx: -0.2, gy: 0.2 }, // (-18, 0)
  s6Db: { gx: 3.2, gy: -3.2 }, // (+282, 0)
  s6Card: { gx: -2.4, gy: -2.4 }, // (0, -110)

  // Step 8: Waitlist & Reminders fan-out
  s8Db: { gx: -3.2, gy: 3.2 }, // (-282, 0)
  s8Kafka: { gx: -0.6, gy: 0.6 }, // (-53, 0)
  s8Waitlist: { gx: 0.1, gy: -4.1 }, // (+185, -92)
  s8Zeebe: { gx: 4.1, gy: -0.1 }, // (+185, +92)
  s8NextPat: { gx: 3.3, gy: -3.3 }, // (+290, 0)

  // Step 10: Zero-Trust PHI boundaries & HIPAA Audit Log
  s10Caller: { gx: -4.8, gy: 1.2 }, // (-264, -83)
  s10Gw: { gx: -1.4, gy: 1.4 }, // (-123, 0)
  s10Api: { gx: 0.8, gy: -0.8 }, // (+70, 0)
  s10Db: { gx: 1.6, gy: -4.8 }, // (+282, -74)
  s10Audit: { gx: 4.8, gy: -1.6 }, // (+282, +74)

  // Step 11 (Sandbox): 6-node Medical Scheduling Concurrency & Compliance Lab
  sbPatA: { gx: -5.0, gy: 0.8 }, // (-255, -97)
  sbPatB: { gx: -1.4, gy: 4.4 }, // (-255, +69)
  sbApi: { gx: -0.4, gy: 0.4 }, // (-35, 0)
  sbDb: { gx: 0.8, gy: -4.2 }, // (+220, -78)
  sbTimers: { gx: 4.2, gy: -0.8 }, // (+220, +78)
  sbAudit: { gx: -2.6, gy: -2.6 } // (0, -120)
};

function computeMedicalSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const overlapGuard = String(state.overlapGuard ?? 'gist-exclusion');
  const holdWorkflow = Boolean(state.holdWorkflow ?? true);
  const timezoneStorage = String(state.timezoneStorage ?? 'local-plus-iana');
  const scenario = String(state.scenario ?? 'concurrent-book');

  const isGist = overlapGuard === 'gist-exclusion';
  const isIana = timezoneStorage === 'local-plus-iana';

  const doubleBookMetric: MetricCardSpec = isGist
    ? {
        id: 'double-book',
        label: 'DOUBLE-BOOK RISK',
        value: '0% Mathematically Safe ✓',
        tone: 'good'
      }
    : scenario === 'concurrent-book'
      ? {
          id: 'double-book',
          label: 'DOUBLE-BOOK RISK',
          value: 'DOUBLE BOOKED!',
          tone: 'bad'
        }
      : {
          id: 'double-book',
          label: 'DOUBLE-BOOK RISK',
          value: 'High (Write Skew)',
          tone: 'bad'
        };

  const utilizationMetric: MetricCardSpec =
    scenario === 'abandoned-form'
      ? holdWorkflow
        ? {
            id: 'utilization',
            label: 'SLOT UTILIZATION',
            value: '94% (5m TTL freed)',
            tone: 'good'
          }
        : {
            id: 'utilization',
            label: 'SLOT UTILIZATION',
            value: '62% (form race!)',
            tone: 'warn'
          }
      : scenario === 'cancel-waitlist'
        ? {
            id: 'utilization',
            label: 'SLOT UTILIZATION',
            value: '97% (waitlist fill)',
            tone: 'good'
          }
        : !isGist && scenario === 'concurrent-book'
          ? {
              id: 'utilization',
              label: 'SLOT UTILIZATION',
              value: '200% (Overbooked!)',
              tone: 'bad'
            }
          : holdWorkflow
            ? {
                id: 'utilization',
                label: 'SLOT UTILIZATION',
                value: '95% (2-phase hold)',
                tone: 'good'
              }
            : {
                id: 'utilization',
                label: 'SLOT UTILIZATION',
                value: '78% (checkout race)',
                tone: 'warn'
              };

  const accuracyMetric: MetricCardSpec =
    scenario === 'dst-rule-change'
      ? isIana
        ? {
            id: 'accuracy',
            label: 'SCHEDULE ACCURACY',
            value: '100% (09:00 local ✓)',
            tone: 'good'
          }
        : {
            id: 'accuracy',
            label: 'SCHEDULE ACCURACY',
            value: 'DRIFTED (+1h DST!)',
            tone: 'bad'
          }
      : isIana
        ? {
            id: 'accuracy',
            label: 'SCHEDULE ACCURACY',
            value: '100% (IANA safe)',
            tone: 'good'
          }
        : {
            id: 'accuracy',
            label: 'SCHEDULE ACCURACY',
            value: 'DST-fragile (UTC)',
            tone: 'warn'
          };

  const auditMetric: MetricCardSpec =
    !isGist && scenario === 'concurrent-book'
      ? {
          id: 'audit',
          label: 'AUDIT & PHI',
          value: 'WORM · Conflict logged',
          tone: 'warn'
        }
      : scenario === 'dst-rule-change' && !isIana
        ? {
            id: 'audit',
            label: 'AUDIT & PHI',
            value: 'WORM · Shift incident',
            tone: 'warn'
          }
        : {
            id: 'audit',
            label: 'AUDIT & PHI',
            value: 'HIPAA WORM + KMS ✓',
            tone: 'good'
          };

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];

  if (scenario === 'concurrent-book') {
    nodes = [
      {
        id: 'pat-a',
        kind: 'client',
        label: 'Patient A',
        pos: POS.sbPatA,
        tone: isGist ? 'green' : 'rose',
        status: isGist ? 'healthy' : 'overloaded',
        badge: { text: isGist ? '201 Created' : '201 Created!', tone: isGist ? 'ok' : 'danger' },
        bottomPill: holdWorkflow ? 'holds 10:00' : 'books 10:00'
      },
      {
        id: 'pat-b',
        kind: 'client',
        label: 'Patient B',
        pos: POS.sbPatB,
        tone: isGist ? 'amber' : 'rose',
        status: isGist ? 'warning' : 'overloaded',
        badge: { text: isGist ? '409 Conflict' : 'DOUBLE BOOKED!', tone: isGist ? 'warn' : 'danger' },
        bottomPill: isGist ? '23P01 blocked' : 'also 10:00!'
      },
      {
        id: 'book-api',
        kind: 'server',
        label: 'Booking\nAPI',
        pos: POS.sbApi,
        tone: isGist ? 'blue' : 'rose',
        status: isGist ? 'healthy' : 'warning',
        badge: { text: isGist ? 'BOLA + GiST' : 'SELECT count=0', tone: isGist ? 'ok' : 'danger' },
        bottomPill: isIana ? 'Local + IANA' : 'UTC only'
      },
      {
        id: 'pg-db',
        kind: 'database',
        label: isGist ? 'Postgres\nGiST DB' : 'Postgres\nNo Guard',
        pos: POS.sbDb,
        tone: isGist ? 'violet' : 'rose',
        status: isGist ? 'healthy' : 'overloaded',
        badge: { text: isGist ? 'tstzrange && ✓' : '2 rows overlap!', tone: isGist ? 'ok' : 'danger' },
        bottomPill: holdWorkflow ? 'HELD + CONFIRMED' : 'no hold lock'
      },
      {
        id: 'timers',
        kind: 'orchestrator',
        label: 'Timers &\nWaitlist',
        pos: POS.sbTimers,
        tone: 'teal',
        status: 'healthy',
        badge: { text: holdWorkflow ? '5m hold TTL' : '24h/2h alerts', tone: 'ok' },
        bottomPill: 'Zeebe ready'
      },
      {
        id: 'audit-log',
        kind: 'database',
        label: 'HIPAA\nAudit Log',
        pos: POS.sbAudit,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'WORM + KMS ✓', tone: 'ok' },
        bottomPill: 'IDs only'
      }
    ];

    edges = [
      { id: 'a-api', from: 'pat-a', to: 'book-api', bidirectional: true },
      { id: 'b-api', from: 'pat-b', to: 'book-api', style: isGist ? 'dashed' : 'solid', bidirectional: !isGist },
      { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
      { id: 'api-audit', from: 'book-api', to: 'audit-log' },
      { id: 'db-timers', from: 'pg-db', to: 'timers', style: 'dashed' }
    ];

    flows = [
      { id: 'sb-a', edgeIds: ['a-api', 'api-db'], kind: isGist ? 'response' : 'heavy', ratePerSec: 0.9 },
      {
        id: 'sb-b',
        edgeIds: isGist ? ['b-api'] : ['b-api', 'api-db'],
        kind: isGist ? 'fail' : 'heavy',
        ratePerSec: 0.85,
        failAtProgress: isGist ? 0.84 : undefined,
        phaseOffset: 0.3
      },
      { id: 'sb-aud', edgeIds: ['api-audit'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.5 },
      { id: 'sb-tmr', edgeIds: ['db-timers'], kind: 'event', ratePerSec: 0.5, phaseOffset: 0.7 }
    ];
  } else if (scenario === 'dst-rule-change') {
    nodes = [
      {
        id: 'pat-a',
        kind: 'client',
        label: 'Patient\nClinic SP',
        pos: POS.sbPatA,
        tone: isIana ? 'green' : 'rose',
        status: isIana ? 'healthy' : 'overloaded',
        badge: { text: isIana ? '09:00 local ✓' : 'shows 10:00!', tone: isIana ? 'ok' : 'danger' },
        bottomPill: 'America/SP'
      },
      {
        id: 'pat-b',
        kind: 'client',
        label: 'Dr. Silva\nSchedule',
        pos: POS.sbPatB,
        tone: isIana ? 'blue' : 'amber',
        status: isIana ? 'healthy' : 'warning',
        badge: { text: isIana ? '09:00 local ✓' : '+1h DST drift!', tone: isIana ? 'ok' : 'danger' },
        bottomPill: isIana ? 'zero drift' : 'patient late!'
      },
      {
        id: 'book-api',
        kind: 'server',
        label: 'Booking\nAPI',
        pos: POS.sbApi,
        tone: isIana ? 'blue' : 'amber',
        status: isIana ? 'healthy' : 'warning',
        badge: { text: isIana ? 'Local + ZoneId' : 'raw UTC read', tone: isIana ? 'ok' : 'warn' },
        bottomPill: isGist ? 'GiST active' : 'no GiST!'
      },
      {
        id: 'pg-db',
        kind: 'database',
        label: isIana ? 'Postgres\nDual Store' : 'Postgres\nUTC Only',
        pos: POS.sbDb,
        tone: isIana ? 'violet' : 'rose',
        status: isIana ? 'healthy' : 'overloaded',
        badge: { text: isIana ? 'local + IANA ✓' : 'UTC frozen!', tone: isIana ? 'ok' : 'danger' },
        bottomPill: isIana ? 'UTC recomputed' : 'no zone saved'
      },
      {
        id: 'timers',
        kind: 'orchestrator',
        label: 'Tzdata\nRecompute',
        pos: POS.sbTimers,
        tone: isIana ? 'teal' : 'stone',
        status: isIana ? 'healthy' : 'warning',
        badge: { text: isIana ? 'UTC rebuilt ✓' : 'no IANA zone!', tone: isIana ? 'ok' : 'danger' },
        bottomPill: 'DST rule change'
      },
      {
        id: 'audit-log',
        kind: 'database',
        label: 'HIPAA\nAudit Log',
        pos: POS.sbAudit,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'WORM + KMS ✓', tone: 'ok' },
        bottomPill: 'recalc logged'
      }
    ];

    edges = [
      { id: 'a-api', from: 'pat-a', to: 'book-api', bidirectional: true },
      { id: 'b-api', from: 'pat-b', to: 'book-api', bidirectional: true },
      { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
      { id: 'api-audit', from: 'book-api', to: 'audit-log' },
      { id: 'db-timers', from: 'timers', to: 'pg-db', style: isIana ? 'solid' : 'severed' }
    ];

    flows = [
      { id: 'sb-tz', edgeIds: ['db-timers'], kind: isIana ? 'event' : 'fail', ratePerSec: 0.75, failAtProgress: isIana ? undefined : 0.5 },
      { id: 'sb-a', edgeIds: ['a-api', 'api-db'], kind: isIana ? 'response' : 'heavy', ratePerSec: 0.85, phaseOffset: 0.25 },
      { id: 'sb-b', edgeIds: ['b-api'], kind: isIana ? 'response' : 'compensate', ratePerSec: 0.75, phaseOffset: 0.55 },
      { id: 'sb-aud', edgeIds: ['api-audit'], kind: 'event', ratePerSec: 0.55, phaseOffset: 0.75 }
    ];
  } else if (scenario === 'cancel-waitlist') {
    nodes = [
      {
        id: 'pat-a',
        kind: 'client',
        label: 'Patient A',
        pos: POS.sbPatA,
        tone: 'amber',
        status: 'draining',
        badge: { text: 'CANCELLED', tone: 'warn' },
        bottomPill: 'frees 10:00'
      },
      {
        id: 'pat-b',
        kind: 'client',
        label: 'Waitlist\nPatient',
        pos: POS.sbPatB,
        tone: 'green',
        status: 'healthy',
        badge: { text: '15m offer won ✓', tone: 'ok' },
        bottomPill: 'claims 10:00'
      },
      {
        id: 'book-api',
        kind: 'server',
        label: 'Booking\nAPI',
        pos: POS.sbApi,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'Outbox tx ✓', tone: 'ok' },
        bottomPill: isGist ? 'GiST atomic' : 'no GiST!'
      },
      {
        id: 'pg-db',
        kind: 'database',
        label: 'Postgres\n+ Outbox',
        pos: POS.sbDb,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'Outbox → Kafka', tone: 'ok' },
        bottomPill: isIana ? 'Local + IANA' : 'UTC only'
      },
      {
        id: 'timers',
        kind: 'orchestrator',
        label: 'Waitlist\n& Zeebe',
        pos: POS.sbTimers,
        tone: 'teal',
        status: 'healthy',
        badge: { text: '15m TTL + 24h', tone: 'ok' },
        bottomPill: 'FIFO offer'
      },
      {
        id: 'audit-log',
        kind: 'database',
        label: 'HIPAA\nAudit Log',
        pos: POS.sbAudit,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'WORM + KMS ✓', tone: 'ok' },
        bottomPill: 'cancel + book'
      }
    ];

    edges = [
      { id: 'a-api', from: 'pat-a', to: 'book-api' },
      { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
      { id: 'db-timers', from: 'pg-db', to: 'timers' },
      { id: 'timers-b', from: 'timers', to: 'pat-b', via: [{ gx: 2.2, gy: 3.0 }] },
      { id: 'b-api', from: 'pat-b', to: 'book-api', style: 'dashed' },
      { id: 'api-audit', from: 'book-api', to: 'audit-log' }
    ];

    flows = [
      { id: 'sb-cancel', edgeIds: ['a-api', 'api-db', 'db-timers'], kind: 'event', ratePerSec: 0.7 },
      { id: 'sb-offer', edgeIds: ['timers-b'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.35 },
      { id: 'sb-claim', edgeIds: ['b-api', 'api-db'], kind: 'request', ratePerSec: 0.75, phaseOffset: 0.6 },
      { id: 'sb-aud', edgeIds: ['api-audit'], kind: 'event', ratePerSec: 0.55, phaseOffset: 0.8 }
    ];
  } else {
    // scenario === 'abandoned-form'
    nodes = [
      {
        id: 'pat-a',
        kind: 'client',
        label: 'Patient A',
        pos: POS.sbPatA,
        tone: holdWorkflow ? 'stone' : 'rose',
        status: holdWorkflow ? 'draining' : 'overloaded',
        badge: { text: holdWorkflow ? 'form abandoned' : 'lost on submit!', tone: holdWorkflow ? 'warn' : 'danger' },
        bottomPill: holdWorkflow ? '5m hold TTL' : 'no hold guard'
      },
      {
        id: 'pat-b',
        kind: 'client',
        label: 'Patient B',
        pos: POS.sbPatB,
        tone: holdWorkflow ? 'green' : 'amber',
        status: 'healthy',
        badge: { text: holdWorkflow ? 'slot freed ✓' : 'sniped slot!', tone: holdWorkflow ? 'ok' : 'warn' },
        bottomPill: holdWorkflow ? 'books at +5m' : 'mid-form race'
      },
      {
        id: 'book-api',
        kind: 'server',
        label: 'Booking\nAPI',
        pos: POS.sbApi,
        tone: holdWorkflow ? 'blue' : 'amber',
        status: holdWorkflow ? 'healthy' : 'warning',
        badge: { text: holdWorkflow ? '2-phase hold' : '1-phase submit', tone: holdWorkflow ? 'ok' : 'warn' },
        bottomPill: isGist ? 'GiST active' : 'no GiST!'
      },
      {
        id: 'pg-db',
        kind: 'database',
        label: isGist ? 'Postgres\nGiST DB' : 'Postgres\nNo Guard',
        pos: POS.sbDb,
        tone: isGist ? 'violet' : 'rose',
        status: isGist ? 'healthy' : 'warning',
        badge: { text: holdWorkflow ? 'HELD→EXPIRED' : 'no HELD state', tone: holdWorkflow ? 'ok' : 'warn' },
        bottomPill: isIana ? 'Local + IANA' : 'UTC only'
      },
      {
        id: 'timers',
        kind: 'orchestrator',
        label: 'Expiry\nTimer',
        pos: POS.sbTimers,
        tone: holdWorkflow ? 'teal' : 'stone',
        status: holdWorkflow ? 'healthy' : 'idle',
        badge: { text: holdWorkflow ? '5m TTL expired' : 'hold disabled', tone: holdWorkflow ? 'ok' : 'neutral' },
        bottomPill: holdWorkflow ? 'auto-release' : 'unused'
      },
      {
        id: 'audit-log',
        kind: 'database',
        label: 'HIPAA\nAudit Log',
        pos: POS.sbAudit,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'WORM + KMS ✓', tone: 'ok' },
        bottomPill: 'IDs only'
      }
    ];

    edges = [
      { id: 'a-api', from: 'pat-a', to: 'book-api', style: 'dashed' },
      { id: 'b-api', from: 'pat-b', to: 'book-api', bidirectional: true },
      { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
      { id: 'db-timers', from: 'timers', to: 'pg-db', style: holdWorkflow ? 'solid' : 'dashed' },
      { id: 'api-audit', from: 'book-api', to: 'audit-log' }
    ];

    flows = [
      {
        id: 'sb-a',
        edgeIds: ['a-api'],
        kind: 'fail',
        ratePerSec: 0.65,
        failAtProgress: 0.65
      },
      {
        id: 'sb-exp',
        edgeIds: ['db-timers'],
        kind: holdWorkflow ? 'compensate' : 'health',
        ratePerSec: holdWorkflow ? 0.8 : 0.3,
        phaseOffset: 0.25
      },
      {
        id: 'sb-b',
        edgeIds: ['b-api', 'api-db'],
        kind: holdWorkflow ? 'response' : 'heavy',
        ratePerSec: 0.85,
        phaseOffset: 0.55
      },
      { id: 'sb-aud', edgeIds: ['api-audit'], kind: 'event', ratePerSec: 0.55, phaseOffset: 0.75 }
    ];
  }

  return {
    nodes,
    edges,
    flows,
    metrics: [doubleBookMetric, utilizationMetric, accuracyMetric, auditMetric]
  };
}

export const CASE_MEDICAL_APPOINTMENTS_DIAGRAM: LessonDiagramSpec = {
  slug: 'case-medical-appointments',
  legend: ['request', 'heavy', 'response', 'cache-hit', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch Overlap Guard, 5-min Hold Workflow, Timezone Storage, and live failure scenarios to test zero double-booking, DST safety, and waitlist fill.',
    initialState: {
      overlapGuard: 'gist-exclusion',
      holdWorkflow: true,
      timezoneStorage: 'local-plus-iana',
      scenario: 'concurrent-book'
    },
    controls: [
      {
        id: 'overlapGuard',
        kind: 'select',
        label: 'Overlap Guard',
        options: [
          { value: 'gist-exclusion', label: 'PostgreSQL GiST Exclusion' },
          { value: 'app-check-only', label: 'App SELECT Check Only' }
        ],
        defaultValue: 'gist-exclusion'
      },
      {
        id: 'holdWorkflow',
        kind: 'toggle',
        label: '5m Temporary Hold',
        defaultValue: true
      },
      {
        id: 'timezoneStorage',
        kind: 'select',
        label: 'Timezone Storage',
        options: [
          { value: 'local-plus-iana', label: 'Wall-Clock + IANA Zone' },
          { value: 'utc-only', label: 'Raw UTC Timestamp Only' }
        ],
        defaultValue: 'local-plus-iana'
      },
      {
        id: 'scenario',
        kind: 'select',
        label: 'Live Scenario',
        options: [
          { value: 'concurrent-book', label: 'Concurrent Double-Click' },
          { value: 'dst-rule-change', label: 'DST Rule Change' },
          { value: 'cancel-waitlist', label: 'Cancel → Waitlist Fill' },
          { value: 'abandoned-form', label: 'Abandoned Intake Form' }
        ],
        defaultValue: 'concurrent-book'
      }
    ],
    computeScene: computeMedicalSandbox
  },
  steps: [
    // STEP 1 — INSIGHT: Clinic scope
    {
      step: 1,
      shortLabel: 'Clinic scope',
      badge: 'INSIGHT',
      title: 'Clarify scope: 50k doctors, variable slots, zero double-booking, HIPAA/LGPD',
      summary: [
        'Start a scheduling interview by nailing the hard invariants: 50,000 doctors across clinics and timezones, variable 15/30/60-min visits, waitlists, and 24h/2h reminders.',
        'Two non-negotiables dominate the design: zero overlapping bookings for the same doctor and strict HIPAA/LGPD auditing of every PHI read or write.'
      ],
      callout: {
        kind: 'insight',
        label: 'Interview framing',
        text: 'Medical scheduling is moderate-QPS (~2k reads/s, ~150 bookings/s) — the real challenge is strict overlap correctness, DST rules, and PHI compliance, not raw throughput.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'doctors', label: 'CLINICIANS', value: '50,000', tone: 'neutral' },
        { id: 'durations', label: 'SLOT SIZES', value: '15 / 30 / 60m', tone: 'neutral' },
        { id: 'invariant', label: 'DOUBLE-BOOK', value: '0% (Hard)', tone: 'good' },
        { id: 'compliance', label: 'COMPLIANCE', value: 'HIPAA / LGPD', tone: 'good' }
      ],
      nodes: [
        {
          id: 'patients',
          kind: 'users',
          label: 'Patients\n& Clinics',
          pos: POS.s1Users,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'multi-timezone', tone: 'neutral' },
          bottomPill: 'web & mobile'
        },
        {
          id: 'platform',
          kind: 'server',
          label: 'Booking\nPlatform',
          pos: POS.s1Platform,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '15/30/60 min', tone: 'ok' },
          bottomPill: 'holds & alerts'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nSchedules',
          pos: POS.s1Db,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'ACID + PHI', tone: 'ok' },
          bottomPill: '50k doctors'
        },
        {
          id: 'scope-card',
          kind: 'callout-card',
          label: 'Core Requirements',
          pos: POS.s1Card,
          cardLines: [
            { text: '50k doctors · variable 15/30/60m' },
            { text: 'Zero overlapping slots (strict!)', highlight: true },
            { text: 'Waitlists, reminders & HIPAA audit' }
          ]
        }
      ],
      edges: [
        { id: 'u-p', from: 'patients', to: 'platform', bidirectional: true },
        { id: 'p-db', from: 'platform', to: 'pg-db', bidirectional: true }
      ],
      flows: [
        { id: 's1-req', edgeIds: ['u-p', 'p-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's1-res', edgeIds: ['p-db', 'u-p'], kind: 'response', ratePerSec: 0.75, phaseOffset: 0.45 }
      ]
    },

    // STEP 2 — PROBLEM: Double book
    {
      step: 2,
      shortLabel: 'Double book',
      badge: 'PROBLEM',
      title: 'Naive SELECT-then-INSERT breaks under concurrency — classic write skew!',
      summary: [
        'Patient A and Patient B click Dr. Silva’s 10:00–10:30 slot at the same millisecond. Both requests run SELECT COUNT(*) ... WHERE overlap and both read 0.',
        'Under READ COMMITTED or even REPEATABLE READ (Snapshot Isolation), both transactions commit their INSERT cleanly — double-booking Dr. Silva!'
      ],
      callout: {
        kind: 'warn',
        label: 'Why UNIQUE(doctor_id, start_time) fails',
        text: 'Even a composite UNIQUE index misses variable durations: a 10:00–10:30 booking and a 10:15–10:45 booking have different start times yet still collide!'
      },
      changes: [
        { op: '+', text: 'Two patients request Dr. Silva 10:00–10:30 simultaneously' },
        { op: '-', text: 'App SELECT overlap check suffers write skew under MVCC' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'double-book', label: 'DOUBLE-BOOK', value: 'DOUBLE BOOKED!', tone: 'bad' },
        { id: 'isolation', label: 'ISOLATION', value: 'MVCC Skew', tone: 'bad' },
        { id: 'guard', label: 'DB GUARD', value: 'App check only', tone: 'bad' },
        { id: 'status', label: 'DR. SILVA 10:00', value: '2 Patients!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'pat-a',
          kind: 'client',
          label: 'Patient A',
          pos: POS.racePatA,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '201 Created!', tone: 'danger' },
          bottomPill: '10:00–10:30'
        },
        {
          id: 'pat-b',
          kind: 'client',
          label: 'Patient B',
          pos: POS.racePatB,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '201 Created!', tone: 'danger' },
          bottomPill: '10:15–10:45'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.raceApi,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'both read 0!', tone: 'danger' },
          bottomPill: 'check-then-act'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nNo Guard',
          pos: POS.raceDb,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '2 rows overlap!', tone: 'danger' },
          bottomPill: 'write skew!'
        },
        {
          id: 'skew-card',
          kind: 'callout-card',
          label: 'Write Skew Race',
          pos: POS.raceCard,
          cardLines: [
            { text: 'Tx A: SELECT overlap → 0 rows' },
            { text: 'Tx B: SELECT overlap → 0 rows' },
            { text: 'Both INSERT & COMMIT → collide!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'a-api', from: 'pat-a', to: 'book-api', bidirectional: true },
        { id: 'b-api', from: 'pat-b', to: 'book-api', bidirectional: true },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true }
      ],
      flows: [
        { id: 's2-a', edgeIds: ['a-api', 'api-db'], kind: 'heavy', ratePerSec: 0.9 },
        { id: 's2-b', edgeIds: ['b-api', 'api-db'], kind: 'heavy', ratePerSec: 0.9, phaseOffset: 0.2 }
      ]
    },

    // STEP 3 — SOLUTION: GiST exclude
    {
      step: 3,
      shortLabel: 'GiST exclude',
      badge: 'SOLUTION',
      title: 'Enforce zero overlap inside PostgreSQL with a GiST Exclusion Constraint',
      summary: [
        'Model each booking as a tstzrange and declare EXCLUDE USING gist (doctor_id WITH =, slot_range WITH &&) WHERE (status <> \'CANCELLED\').',
        'PostgreSQL serializes overlapping range checks inside the GiST index itself — Patient A commits 201 Created while Patient B fails atomically with SQLSTATE 23P01 (mapped to HTTP 409 Conflict).'
      ],
      callout: {
        kind: 'tip',
        label: 'Why GiST beats app locks',
        text: 'It handles arbitrary 15/30/60-min overlaps in one declarative constraint, works across every API pod, and survives crashes or Redis restarts without stale locks.'
      },
      changes: [
        { op: '+', text: 'btree_gist EXCLUDE USING gist (doctor_id WITH =, slot_range WITH &&)' },
        { op: '+', text: 'Map PostgreSQL SQLSTATE 23P01 cleanly to HTTP 409 Conflict' },
        { op: '~', text: 'Double-booking risk: Write skew → 0% mathematically enforced' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'double-book', label: 'DOUBLE-BOOK', value: '0% (GiST ✓)', tone: 'good' },
        { id: 'sqlstate', label: 'CONFLICT CODE', value: '23P01 → 409', tone: 'good' },
        { id: 'durations', label: 'ANY DURATION', value: '15 / 30 / 60m', tone: 'good' },
        { id: 'partial', label: 'CANCELLED', value: 'Excluded', tone: 'good' }
      ],
      nodes: [
        {
          id: 'pat-a',
          kind: 'client',
          label: 'Patient A',
          pos: POS.racePatA,
          tone: 'green',
          status: 'healthy',
          badge: { text: '201 Created ✓', tone: 'ok' },
          bottomPill: 'wins 10:00'
        },
        {
          id: 'pat-b',
          kind: 'client',
          label: 'Patient B',
          pos: POS.racePatB,
          tone: 'amber',
          status: 'warning',
          badge: { text: '409 Conflict', tone: 'warn' },
          bottomPill: 'pick next slot'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.raceApi,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'maps 23P01→409', tone: 'ok' },
          bottomPill: 'stateless pods'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nGiST Guard',
          pos: POS.raceDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '23P01 blocks ✓', tone: 'ok' },
          bottomPill: 'tstzrange &&'
        },
        {
          id: 'gist-card',
          kind: 'callout-card',
          label: 'Exclusion Constraint',
          pos: POS.raceCard,
          cardLines: [
            { text: 'EXCLUDE USING gist (' },
            { text: '  doctor_id WITH =, slot_range WITH &&', highlight: true },
            { text: ") WHERE (status <> 'CANCELLED')" }
          ]
        }
      ],
      edges: [
        { id: 'a-api', from: 'pat-a', to: 'book-api', bidirectional: true },
        { id: 'b-api', from: 'pat-b', to: 'book-api', style: 'dashed' },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true }
      ],
      flows: [
        { id: 's3-a', edgeIds: ['a-api', 'api-db'], kind: 'response', ratePerSec: 0.9 },
        { id: 's3-b', edgeIds: ['b-api'], kind: 'fail', ratePerSec: 0.8, failAtProgress: 0.85, phaseOffset: 0.35 }
      ]
    },

    // STEP 4 — TECHNIQUE: Two-phase hold
    {
      step: 4,
      shortLabel: 'Two-phase hold',
      badge: 'TECHNIQUE',
      title: 'Two-phase booking: 5-minute temporary hold with automatic expiry',
      summary: [
        'Patients need 3–5 minutes to enter insurance details and consent forms. Insert a HELD row (expires_at = NOW() + 5m) guarded by the exact same GiST exclusion constraint.',
        'Submitting the form promotes HELD → CONFIRMED inside one transaction; if the patient abandons checkout, a sweeper or Zeebe timer marks it EXPIRED and frees the slot.'
      ],
      callout: {
        kind: 'insight',
        label: 'Guard against clock drift',
        text: 'The confirm UPDATE must verify WHERE status = \'HELD\' AND expires_at > NOW() so a slow submit after timeout never resurrects an expired hold.'
      },
      changes: [
        { op: '+', text: 'Phase 1: Insert HELD row (5-min TTL) protected by GiST index' },
        { op: '+', text: 'Expiry Timer / Sweeper flips abandoned holds to EXPIRED' },
        { op: '~', text: 'Partial GiST predicate covers status IN (\'HELD\', \'CONFIRMED\')' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'hold-ttl', label: 'HOLD WINDOW', value: '5 min TTL', tone: 'good' },
        { id: 'double-book', label: 'DOUBLE-BOOK', value: '0% (GiST ✓)', tone: 'good' },
        { id: 'abandoned', label: 'ABANDONED', value: 'Auto-freed', tone: 'good' },
        { id: 'ux', label: 'FORM UX', value: 'No sniping', tone: 'good' }
      ],
      nodes: [
        {
          id: 'pat-a',
          kind: 'client',
          label: 'Patient\nIntake',
          pos: POS.dLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '5m TTL hold', tone: 'ok' },
          bottomPill: 'insurance form'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.dMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'HELD→CONFIRMED', tone: 'ok' },
          bottomPill: '2-phase flow'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nGiST Guard',
          pos: POS.dTopRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'status = HELD', tone: 'ok' },
          bottomPill: 'blocks rivals'
        },
        {
          id: 'sweeper',
          kind: 'orchestrator',
          label: 'Expiry\nTimer',
          pos: POS.dBotRight,
          tone: 'amber',
          status: 'healthy',
          badge: { text: '5m timeout', tone: 'warn' },
          bottomPill: 'auto-release'
        }
      ],
      edges: [
        { id: 'p-api', from: 'pat-a', to: 'book-api', bidirectional: true },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
        { id: 'api-tmr', from: 'book-api', to: 'sweeper', style: 'dashed' },
        { id: 'tmr-db', from: 'sweeper', to: 'pg-db', label: 'expire if > 5m' }
      ],
      flows: [
        { id: 's4-hold', edgeIds: ['p-api', 'api-db'], kind: 'request', ratePerSec: 0.85 },
        { id: 's4-arm', edgeIds: ['api-tmr'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.3 },
        { id: 's4-exp', edgeIds: ['tmr-db'], kind: 'compensate', ratePerSec: 0.55, phaseOffset: 0.65 }
      ]
    },

    // STEP 5 — TECHNIQUE: Availability
    {
      step: 5,
      shortLabel: 'Availability',
      badge: 'TECHNIQUE',
      title: 'Pre-compute open slots in a Read Model / Redis cache via Outbox',
      summary: [
        'Searching "Cardiologists open next week" across 50k recurring shift rules (Mon–Fri 08:00–17:00), PTO overrides, and booked rows crushes the primary Postgres with heavy range joins.',
        'Keep Postgres as the write authority, publish booking/schedule changes via Transactional Outbox, and materialize pre-computed open slot windows in Redis for 12 ms search.'
      ],
      callout: {
        kind: 'tip',
        label: 'Stale search is safe!',
        text: 'Even if Redis is 200 ms behind a brand-new booking, clicking that slot still hits PostgreSQL’s GiST Exclusion Constraint — availability is AP/fast while booking stays strictly CP.'
      },
      changes: [
        { op: '+', text: 'Redis Read Model storing pre-computed open slot windows' },
        { op: '+', text: 'Transactional Outbox + Slot Projector invalidates affected doctor-days' },
        { op: '~', text: 'Search p95 latency: 680 ms SQL join → 12 ms Redis lookup' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'search-p95', label: 'SEARCH P95', value: '12 ms', tone: 'good' },
        { id: 'hit-rate', label: 'CACHE HIT', value: '98%', tone: 'good' },
        { id: 'stale-safe', label: 'STALE CLICK', value: 'GiST guards ✓', tone: 'good' },
        { id: 'pattern', label: 'SYNC', value: 'Outbox CQRS', tone: 'good' }
      ],
      nodes: [
        {
          id: 'search-ui',
          kind: 'users',
          label: 'Patient\nSearch',
          pos: POS.s5Search,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '12 ms search', tone: 'ok' },
          bottomPill: 'Cardio next wk'
        },
        {
          id: 'avail-cache',
          kind: 'cache',
          label: 'Redis\nOpen Slots',
          pos: POS.s5Redis,
          tone: 'green',
          status: 'healthy',
          badge: { text: '98% hit rate', tone: 'ok' },
          bottomPill: 'pre-computed'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.s5Api,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'writes + outbox', tone: 'ok' },
          bottomPill: 'bookings & PTO'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.s5Db,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'source of truth', tone: 'ok' },
          bottomPill: 'tx outbox'
        },
        {
          id: 'projector',
          kind: 'orchestrator',
          label: 'Slot\nProjector',
          pos: POS.s5Proj,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'async rebuild', tone: 'ok' },
          bottomPill: 'rules − booked'
        }
      ],
      edges: [
        { id: 's-redis', from: 'search-ui', to: 'avail-cache', bidirectional: true },
        { id: 'api-db', from: 'book-api', to: 'pg-db' },
        { id: 'db-proj', from: 'pg-db', to: 'projector' },
        { id: 'proj-redis', from: 'projector', to: 'avail-cache' }
      ],
      flows: [
        { id: 's5-hit', edgeIds: ['s-redis'], kind: 'cache-hit', ratePerSec: 1.1 },
        { id: 's5-wr', edgeIds: ['api-db', 'db-proj', 'proj-redis'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.35 }
      ]
    },

    // STEP 6 — PROBLEM: DST time bug
    {
      step: 6,
      shortLabel: 'DST time bug',
      badge: 'PROBLEM',
      title: 'Storing future clinic visits as raw UTC breaks when DST rules change!',
      summary: [
        'A patient books Dr. Silva in São Paulo for "09:00 local clinic time" six months ahead, and the backend saves only 12:00Z (UTC-3).',
        'If the government reinstates or shifts Daylight Saving Time (UTC-2) before that date, rendering 12:00Z suddenly shows 10:00 — the patient arrives an hour late!'
      ],
      callout: {
        kind: 'warn',
        label: 'Never store future wall-clock intent as UTC alone',
        text: 'Past events (audit logs, payments) are fixed UTC instants; future human schedules are anchored to local wall-clock time in a specific geographic timezone.'
      },
      changes: [
        { op: '-', text: 'Government updates DST offset (UTC-3 → UTC-2) before visit date' },
        { op: '~', text: 'Frozen 12:00Z renders as 10:00 local (+1 hour silent shift!)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'expected', label: 'CLINIC INTENT', value: '09:00 Local', tone: 'neutral' },
        { id: 'rendered', label: 'SHOWN AFTER DST', value: '10:00 (+1h!)', tone: 'bad' },
        { id: 'storage', label: 'STORED AS', value: 'UTC Only', tone: 'bad' },
        { id: 'accuracy', label: 'ACCURACY', value: 'Drifted!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'patient',
          kind: 'client',
          label: 'Patient\nClinic SP',
          pos: POS.s6Pat,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'expects 09:00', tone: 'warn' },
          bottomPill: 'local clock'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.s6Api,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'renders 10:00!', tone: 'danger' },
          bottomPill: '+1h DST shift'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nUTC Only',
          pos: POS.s6Db,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '12:00Z frozen', tone: 'danger' },
          bottomPill: 'no IANA zone'
        },
        {
          id: 'dst-card',
          kind: 'callout-card',
          label: 'DST Shift Bug!',
          pos: POS.s6Card,
          cardLines: [
            { text: 'Booked: 09:00 (UTC-3) → 12:00Z' },
            { text: 'Law changes zone to UTC-2' },
            { text: '12:00Z now renders 10:00 local!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'p-api', from: 'patient', to: 'book-api', bidirectional: true },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true }
      ],
      flows: [
        { id: 's6-err', edgeIds: ['p-api', 'api-db'], kind: 'heavy', ratePerSec: 0.75 },
        { id: 's6-bad', edgeIds: ['api-db', 'p-api'], kind: 'fail', ratePerSec: 0.65, failAtProgress: 0.88, phaseOffset: 0.45 }
      ]
    },

    // STEP 7 — SOLUTION: Local + IANA
    {
      step: 7,
      shortLabel: 'Local + IANA',
      badge: 'SOLUTION',
      title: 'Store Wall-Clock Local Time + IANA Zone alongside the UTC tstzrange',
      summary: [
        'Persist the clinic’s wall-clock local time and IANA timezone ID (2027-03-20T09:00 + America/Sao_Paulo) together with the derived UTC tstzrange used by the GiST index.',
        'Whenever OS/JVM tzdata publishes a DST rule change, a background job recomputes future UTC ranges from (local_start, duration, clinic_tz) so the appointment stays pinned at 09:00 local.'
      ],
      callout: {
        kind: 'tip',
        label: 'Never store numeric offsets like -03:00',
        text: 'Always persist full IANA identifiers (America/Sao_Paulo, America/New_York) — numeric offsets lose DST transition history and break across spring/fall boundaries.'
      },
      changes: [
        { op: '+', text: 'Persist local_start (TIMESTAMP) + clinic_tz (IANA ID) + slot_range (tstzrange)' },
        { op: '+', text: 'Tzdata Recompute job refreshes future UTC ranges on IANA updates' },
        { op: '~', text: 'Future visit drift after DST change: +1 hour → 0 minutes' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'expected', label: 'CLINIC INTENT', value: '09:00 Local', tone: 'good' },
        { id: 'storage', label: 'STORED AS', value: 'Local + IANA', tone: 'good' },
        { id: 'index', label: 'GIST RANGE', value: 'Derived UTC ✓', tone: 'good' },
        { id: 'accuracy', label: 'DRIFT ON DST', value: '0 min', tone: 'good' }
      ],
      nodes: [
        {
          id: 'patient',
          kind: 'client',
          label: 'Patient\nClinic SP',
          pos: POS.dLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'stays 09:00 ✓', tone: 'ok' },
          bottomPill: 'zero drift'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.dMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'Local + ZoneId', tone: 'ok' },
          bottomPill: 'tzdata aware'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nDual Store',
          pos: POS.dTopRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'local + IANA ✓', tone: 'ok' },
          bottomPill: '+ UTC tstzrange'
        },
        {
          id: 'tz-job',
          kind: 'orchestrator',
          label: 'Tzdata\nRecompute',
          pos: POS.dBotRight,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'on IANA update', tone: 'ok' },
          bottomPill: 'rebuilds UTC'
        }
      ],
      edges: [
        { id: 'p-api', from: 'patient', to: 'book-api', bidirectional: true },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
        { id: 'tz-db', from: 'tz-job', to: 'pg-db', label: 'recompute UTC' }
      ],
      flows: [
        { id: 's7-req', edgeIds: ['p-api', 'api-db'], kind: 'response', ratePerSec: 0.85 },
        { id: 's7-tz', edgeIds: ['tz-db'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.4 }
      ]
    },

    // STEP 8 — TECHNIQUE: Waitlist & REM
    {
      step: 8,
      shortLabel: 'Waitlist & REM',
      badge: 'TECHNIQUE',
      title: 'Outbox → Kafka Waitlist Matcher (15m TTL) & Zeebe 24h/2h Reminders',
      summary: [
        'When a patient cancels, Postgres atomically marks status = CANCELLED and appends AppointmentCancelled to the Outbox table, streaming it to Kafka.',
        'A Waitlist Matcher offers the freed slot in FIFO/priority order with a 15-minute TTL offer (cascading if declined), while Zeebe timers fire reliable 24h and 2h SMS/email reminders.'
      ],
      callout: {
        kind: 'insight',
        label: 'Why 15-min sequential offers beat blasting everyone',
        text: 'Broadcasting a cancelled slot to 50 waitlisted patients causes 49 frustrated 409 errors; sequential 15-min TTL offers (or small waves) keep acceptance smooth and fair.'
      },
      changes: [
        { op: '+', text: 'Transactional Outbox → Kafka AppointmentCancelled event stream' },
        { op: '+', text: 'Waitlist Matcher with 15-min TTL sequential offers' },
        { op: '+', text: 'Zeebe durable timers for 24h & 2h SMS/email reminders (cancel on reschedule)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'fill-rate', label: 'CANCEL FILL', value: '97% reclaimed', tone: 'good' },
        { id: 'offer-ttl', label: 'OFFER TTL', value: '15 min FIFO', tone: 'good' },
        { id: 'reminders', label: 'REMINDERS', value: '24h & 2h Zeebe', tone: 'good' },
        { id: 'delivery', label: 'EVENT SYNC', value: 'Outbox → Kafka', tone: 'good' }
      ],
      nodes: [
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\n+ Outbox',
          pos: POS.s8Db,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'CANCELLED', tone: 'warn' },
          bottomPill: 'tx outbox'
        },
        {
          id: 'kafka',
          kind: 'queue',
          label: 'Kafka\nEvents',
          pos: POS.s8Kafka,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'Cancelled evt', tone: 'ok' },
          bottomPill: 'durable log'
        },
        {
          id: 'waitlist',
          kind: 'server',
          label: 'Waitlist\nMatcher',
          pos: POS.s8Waitlist,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '15m offer TTL', tone: 'ok' },
          bottomPill: 'FIFO / priority'
        },
        {
          id: 'zeebe',
          kind: 'orchestrator',
          label: 'Zeebe\nReminders',
          pos: POS.s8Zeebe,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '24h & 2h timer', tone: 'ok' },
          bottomPill: 'SMS / email'
        },
        {
          id: 'next-pat',
          kind: 'client',
          label: 'Next\nPatient',
          pos: POS.s8NextPat,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'slot claimed ✓', tone: 'ok' },
          bottomPill: 'zero waste'
        }
      ],
      edges: [
        { id: 'db-k', from: 'pg-db', to: 'kafka' },
        { id: 'k-w', from: 'kafka', to: 'waitlist' },
        { id: 'k-z', from: 'kafka', to: 'zeebe' },
        { id: 'w-p', from: 'waitlist', to: 'next-pat' },
        { id: 'z-p', from: 'zeebe', to: 'next-pat', style: 'dashed' }
      ],
      flows: [
        { id: 's8-wl', edgeIds: ['db-k', 'k-w', 'w-p'], kind: 'event', ratePerSec: 0.75 },
        { id: 's8-rem', edgeIds: ['db-k', 'k-z', 'z-p'], kind: 'response', ratePerSec: 0.65, phaseOffset: 0.4 }
      ]
    },

    // STEP 9 — PROBLEM: PHI leak
    {
      step: 9,
      shortLabel: 'PHI leak',
      badge: 'PROBLEM',
      title: 'Missing BOLA checks & plain-text PHI logs violate HIPAA and LGPD',
      summary: [
        'Another authenticated user calls GET /appointments/8821 and reads someone else’s visit notes because the API checked only the JWT signature — not patient/clinic ownership (BOLA).',
        'Worse, printing patient names, CPF/SSN, or diagnoses into standard application logs copies Protected Health Information (PHI) into unencrypted log aggregators.'
      ],
      callout: {
        kind: 'warn',
        label: 'Severe regulatory breach',
        text: 'Under HIPAA and LGPD, unredacted PHI in Datadog/ELK logs or cross-patient BOLA reads trigger mandatory breach disclosure and heavy statutory fines.'
      },
      changes: [
        { op: '-', text: 'No tenant or patient/doctor BOLA authorization check on ID lookup' },
        { op: '-', text: 'Clinical notes & CPF/SSN written raw into plain application logs' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'bola', label: 'BOLA GUARD', value: 'Missing!', tone: 'bad' },
        { id: 'phi-logs', label: 'LOG HYGIENE', value: 'PHI Leaked!', tone: 'bad' },
        { id: 'encryption', label: 'NOTES ENCRYPT', value: 'Plaintext', tone: 'bad' },
        { id: 'compliance', label: 'HIPAA / LGPD', value: 'BREACH!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'attacker',
          kind: 'client',
          label: 'Other\nPatient',
          pos: POS.dLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'GET /appts/8821', tone: 'danger' },
          bottomPill: 'wrong owner!'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.dMid,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'returns PHI!', tone: 'danger' },
          bottomPill: 'logs diagnosis'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nPlain PHI',
          pos: POS.dTopRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'unencrypted', tone: 'danger' },
          bottomPill: 'notes in clear'
        },
        {
          id: 'log-sink',
          kind: 'queue',
          label: 'Plain\nApp Logs',
          pos: POS.dBotRight,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'CPF/SSN leaked', tone: 'danger' },
          bottomPill: 'HIPAA breach!'
        }
      ],
      edges: [
        { id: 'att-api', from: 'attacker', to: 'book-api', bidirectional: true },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
        { id: 'api-logs', from: 'book-api', to: 'log-sink' }
      ],
      flows: [
        { id: 's9-bola', edgeIds: ['att-api', 'api-db'], kind: 'heavy', ratePerSec: 0.85 },
        { id: 's9-leak', edgeIds: ['api-logs'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.9, phaseOffset: 0.35 }
      ]
    },

    // STEP 10 — SOLUTION: HIPAA audit
    {
      step: 10,
      shortLabel: 'HIPAA audit',
      badge: 'SOLUTION',
      title: 'Zero-Trust PHI: BOLA checks, KMS envelope encryption & WORM Audit Log',
      summary: [
        'Enforce tenant + patient/doctor BOLA authorization on every endpoint (returning 403 on mismatch), wrap clinical notes with KMS field-level envelope encryption, and log opaque UUIDs only.',
        'Record every PHI read and write into an append-only, tamper-evident WORM Audit Log capturing actor, tenant, resource ID, timestamp, and access reason (who, when, why).'
      ],
      callout: {
        kind: 'tip',
        label: 'Defense in depth for healthcare',
        text: 'Even if a DBA or backup snapshot leaks, encrypted note ciphertexts stay unreadable without KMS decrypt permissions — and every decrypt call itself leaves an immutable audit trail.'
      },
      changes: [
        { op: '+', text: 'BOLA & Tenant Auth Gateway verifying caller owns patient/doctor record' },
        { op: '+', text: 'KMS AES-GCM field-level envelope encryption for clinical notes' },
        { op: '+', text: 'Append-only WORM Audit Log (who, when, why) + ID-only structured logs' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'bola', label: 'BOLA GUARD', value: '403 Enforced ✓', tone: 'good' },
        { id: 'phi-logs', label: 'LOG HYGIENE', value: 'IDs only ✓', tone: 'good' },
        { id: 'encryption', label: 'NOTES ENCRYPT', value: 'KMS AES-GCM', tone: 'good' },
        { id: 'compliance', label: 'AUDIT TRAIL', value: 'WORM Immutable', tone: 'good' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'client',
          label: 'Patient /\nDoctor',
          pos: POS.s10Caller,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'JWT + tenant', tone: 'ok' },
          bottomPill: 'least privilege'
        },
        {
          id: 'auth-gw',
          kind: 'gateway',
          label: 'BOLA &\nAuth GW',
          pos: POS.s10Gw,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'owner check ✓', tone: 'ok' },
          bottomPill: '403 on mismatch'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.s10Api,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'redacted logs', tone: 'ok' },
          bottomPill: 'KMS envelope'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nEnc. PHI',
          pos: POS.s10Db,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'AES-GCM notes', tone: 'ok' },
          bottomPill: 'KMS wrapped'
        },
        {
          id: 'audit-log',
          kind: 'database',
          label: 'Audit Log\nWORM',
          pos: POS.s10Audit,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'who/when/why', tone: 'ok' },
          bottomPill: 'append-only'
        }
      ],
      edges: [
        { id: 'c-gw', from: 'caller', to: 'auth-gw', bidirectional: true },
        { id: 'gw-api', from: 'auth-gw', to: 'book-api', bidirectional: true },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
        { id: 'api-aud', from: 'book-api', to: 'audit-log' }
      ],
      flows: [
        { id: 's10-req', edgeIds: ['c-gw', 'gw-api', 'api-db'], kind: 'response', ratePerSec: 0.85 },
        { id: 's10-aud', edgeIds: ['api-aud'], kind: 'event', ratePerSec: 0.75, phaseOffset: 0.45 }
      ]
    },

    // STEP 11 — PLAYGROUND: Sandbox
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Experiment: Medical Scheduling Concurrency & Compliance Lab',
      summary: [
        'Toggle PostgreSQL GiST Exclusion vs App Check Only under Concurrent Double-Click, test DST Rule Changes with UTC-only vs Local+IANA, and simulate Abandoned Intake Forms or Cancel → Waitlist fills.',
        'Watch how database invariants, 5-minute temporary holds, IANA zone recomputation, and WORM HIPAA auditing keep clinical schedules airtight.'
      ],
      callout: {
        kind: 'insight',
        label: 'Interview summary checklist',
        text: 'GiST tstzrange exclusion for zero overlap · 5m HELD + expiry timer · Outbox→Redis availability · Wall-clock + IANA zone · Waitlist 15m TTL & Zeebe reminders · BOLA + KMS + WORM audit.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'double-book', label: 'DOUBLE-BOOK RISK', value: '0% Mathematically Safe ✓', tone: 'good' },
        { id: 'utilization', label: 'SLOT UTILIZATION', value: '95% (2-phase hold)', tone: 'good' },
        { id: 'accuracy', label: 'SCHEDULE ACCURACY', value: '100% (IANA safe)', tone: 'good' },
        { id: 'audit', label: 'AUDIT & PHI', value: 'HIPAA WORM + KMS ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'pat-a',
          kind: 'client',
          label: 'Patient A',
          pos: POS.sbPatA,
          tone: 'green',
          status: 'healthy',
          badge: { text: '201 Created', tone: 'ok' },
          bottomPill: 'holds 10:00'
        },
        {
          id: 'pat-b',
          kind: 'client',
          label: 'Patient B',
          pos: POS.sbPatB,
          tone: 'amber',
          status: 'warning',
          badge: { text: '409 Conflict', tone: 'warn' },
          bottomPill: '23P01 blocked'
        },
        {
          id: 'book-api',
          kind: 'server',
          label: 'Booking\nAPI',
          pos: POS.sbApi,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'BOLA + GiST', tone: 'ok' },
          bottomPill: 'Local + IANA'
        },
        {
          id: 'pg-db',
          kind: 'database',
          label: 'Postgres\nGiST DB',
          pos: POS.sbDb,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'tstzrange && ✓', tone: 'ok' },
          bottomPill: 'HELD + CONFIRMED'
        },
        {
          id: 'timers',
          kind: 'orchestrator',
          label: 'Timers &\nWaitlist',
          pos: POS.sbTimers,
          tone: 'teal',
          status: 'healthy',
          badge: { text: '5m hold TTL', tone: 'ok' },
          bottomPill: 'Zeebe ready'
        },
        {
          id: 'audit-log',
          kind: 'database',
          label: 'HIPAA\nAudit Log',
          pos: POS.sbAudit,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'WORM + KMS ✓', tone: 'ok' },
          bottomPill: 'IDs only'
        }
      ],
      edges: [
        { id: 'a-api', from: 'pat-a', to: 'book-api', bidirectional: true },
        { id: 'b-api', from: 'pat-b', to: 'book-api', style: 'dashed' },
        { id: 'api-db', from: 'book-api', to: 'pg-db', bidirectional: true },
        { id: 'api-audit', from: 'book-api', to: 'audit-log' },
        { id: 'db-timers', from: 'pg-db', to: 'timers', style: 'dashed' }
      ],
      flows: [
        { id: 'sb-a', edgeIds: ['a-api', 'api-db'], kind: 'response', ratePerSec: 0.9 },
        { id: 'sb-b', edgeIds: ['b-api'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.84, phaseOffset: 0.3 },
        { id: 'sb-aud', edgeIds: ['api-audit'], kind: 'event', ratePerSec: 0.65, phaseOffset: 0.5 },
        { id: 'sb-tmr', edgeIds: ['db-timers'], kind: 'event', ratePerSec: 0.5, phaseOffset: 0.7 }
      ]
    }
  ]
};
