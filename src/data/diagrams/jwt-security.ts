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
// Every simultaneous pair is spaced >= 2.2 grid units apart with generous badge/pill margins.
const POS = {
  // Step 1: Central opaque-session lookup across microservices
  s1Client: { gx: -3.2, gy: 3.2 }, // (-281.6, 0)
  s1Orders: { gx: -2.6, gy: -2.0 }, // (-26.4, -105.8)
  s1Billing: { gx: -0.4, gy: 0.4 }, // (-35.2, 0)
  s1Users: { gx: 2.0, gy: 2.6 }, // (-26.4, +105.8)
  s1AuthDb: { gx: 2.9, gy: -2.9 }, // (+255.2, 0)

  // Step 2: Stateless RS256 signed JWT + structure callout card
  s2Idp: { gx: -4.3, gy: 0.7 }, // (-220.0, -82.8)
  s2Client: { gx: -1.0, gy: 3.8 }, // (-211.2, +64.4)
  s2Card: { gx: -2.2, gy: -2.2 }, // (0, -101.2)
  s2Orders: { gx: 1.1, gy: -3.7 }, // (+211.2, -59.8)
  s2Billing: { gx: 4.1, gy: -0.7 }, // (+211.2, +78.2)

  // Step 3 & Step 5: 5-node top-bar + dual-service topology
  s3Idp: { gx: -4.4, gy: 0.6 }, // (-220.0, -87.4)
  s3Jwks: { gx: -1.9, gy: -1.9 }, // (0, -87.4)
  s3Client: { gx: -0.8, gy: 4.2 }, // (-220.0, +78.2)
  s3Orders: { gx: 0.9, gy: -4.1 }, // (+220.0, -73.6)
  s3Billing: { gx: 4.1, gy: -0.9 }, // (+220.0, +73.6)

  // Step 4: Claim validation traps (alg:none, RS256->HS256, missing aud)
  s4Attacker: { gx: -3.2, gy: 3.2 }, // (-281.6, 0)
  s4Gateway: { gx: -0.4, gy: 0.4 }, // (-35.2, 0)
  s4Card: { gx: -2.6, gy: -2.6 }, // (0, -119.6)
  s4Orders: { gx: 1.0, gy: -4.2 }, // (+228.8, -73.6)
  s4Admin: { gx: 4.2, gy: -1.0 }, // (+228.8, +73.6)

  // Step 6: Short-lived Access Token + Stateful Refresh Token
  s6Client: { gx: -3.1, gy: 3.1 }, // (-272.8, 0)
  s6Idp: { gx: -1.9, gy: -1.9 }, // (0, -87.4)
  s6AuthDb: { gx: 1.0, gy: -4.4 }, // (+237.6, -78.2)
  s6Api: { gx: 4.2, gy: -1.2 }, // (+237.6, +69.0)

  // Step 7: Refresh Token Rotation + Reuse Detection
  s7Legit: { gx: -4.3, gy: 0.7 }, // (-220.0, -82.8)
  s7Thief: { gx: -0.7, gy: 4.3 }, // (-220.0, +82.8)
  s7Idp: { gx: 0, gy: 0 }, // (0, 0)
  s7Db: { gx: 2.7, gy: -2.7 }, // (+237.6, 0)

  // Step 8 & Sandbox: Gateway + IdP + Redis JTI Denylist + API
  sbClient: { gx: -3.2, gy: 3.2 }, // (-281.6, 0)
  sbIdp: { gx: -4.2, gy: -0.4 }, // (-167.2, -105.8)
  sbGateway: { gx: -0.4, gy: 0.4 }, // (-35.2, 0)
  sbRedis: { gx: 0.9, gy: -4.1 }, // (+220.0, -73.6)
  sbApi: { gx: 4.1, gy: -0.9 } // (+220.0, +73.6)
};

function computeJwtSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const signingAlg = String(state.signingAlg ?? 'rs256-jwks');
  const accessTtl = String(state.accessTtl ?? '10m');
  const refreshRotation = Boolean(state.refreshRotation ?? true);
  const jtiDenylist = Boolean(state.jtiDenylist ?? true);
  const incident = String(state.incident ?? 'none');

  const isRs256 = signingAlg === 'rs256-jwks';
  const isShortTtl = accessTtl === '10m';

  // 1. Blast Radius metric
  let blastValue: string;
  let blastTone: MetricCardSpec['tone'];
  if (!isRs256) {
    blastValue = isShortTtl ? 'All APIs (Shared)' : 'All APIs · 24h!';
    blastTone = 'bad';
  } else if (!isShortTtl) {
    blastValue = jtiDenylist ? 'Single Svc (Deny)' : 'Single Svc · 24h';
    blastTone = jtiDenylist ? 'warn' : 'bad';
  } else {
    blastValue = 'Scoped · ≤ 10m';
    blastTone = 'good';
  }

  // 2. Revocation Speed metric
  const revokeMetric: MetricCardSpec = jtiDenylist
    ? { id: 'revoke-speed', label: 'REVOCATION SPEED', value: 'Instant (~1 ms)', tone: 'good' }
    : isShortTtl
      ? { id: 'revoke-speed', label: 'REVOCATION SPEED', value: '≤ 10m (TTL)', tone: 'warn' }
      : { id: 'revoke-speed', label: 'REVOCATION SPEED', value: '24h Wait!', tone: 'bad' };

  // 3. Verification p95 metric
  const verifyValue = isRs256
    ? jtiDenylist
      ? '1.6 ms (+Redis)'
      : '0.4 ms (local)'
    : jtiDenylist
      ? '1.4 ms (+Redis)'
      : '0.2 ms (local)';
  const verifyTone: MetricCardSpec['tone'] = isRs256 ? 'good' : 'neutral';

  // 4. Incident Result metric + live diagram state
  let resultValue: string;
  let resultTone: MetricCardSpec['tone'];

  let clientNode: DiagramNodeSpec;
  let idpNode: DiagramNodeSpec;
  let gatewayNode: DiagramNodeSpec;
  let redisNode: DiagramNodeSpec;
  let apiNode: DiagramNodeSpec;
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];

  if (incident === 'key-rotation') {
    if (isRs256) {
      resultValue = 'Zero-Downtime ✓';
      resultTone = 'good';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Client\nApp',
        pos: POS.sbClient,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'JWT kid: k2', tone: 'ok' },
        bottomPill: '200 OK'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nJWKS',
        pos: POS.sbIdp,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'keys: [k1, k2]', tone: 'ok' },
        bottomPill: 'rotated k1→k2'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'API\nGateway',
        pos: POS.sbGateway,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'fetches k2 ✓', tone: 'ok' },
        bottomPill: 'RS256 verified'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: jtiDenylist ? 'teal' : 'stone',
        status: jtiDenylist ? 'healthy' : 'idle',
        badge: { text: jtiDenylist ? 'JTI clean ✓' : 'disabled', tone: jtiDenylist ? 'ok' : 'neutral' },
        bottomPill: jtiDenylist ? 'TTL ≤ 10m' : 'no denylist'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Orders\nAPI',
        pos: POS.sbApi,
        tone: 'green',
        status: 'healthy',
        badge: { text: '200 OK ✓', tone: 'ok' },
        bottomPill: 'zero restarts'
      };
      edges = [
        { id: 'e-idp-gw', from: 'sb-idp', to: 'sb-gateway', style: 'dashed', label: 'JWKS k1+k2' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway', label: 'kid: k2' },
        { id: 'e-gw-redis', from: 'sb-gateway', to: 'sb-redis', style: 'dashed' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api' }
      ];
      flows = [
        { id: 'f-jwks', edgeIds: ['e-idp-gw'], kind: 'health', ratePerSec: 0.7 },
        { id: 'f-req', edgeIds: ['e-c-gw', 'e-gw-api'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.2 },
        ...(jtiDenylist
          ? [{ id: 'f-redis', edgeIds: ['e-gw-redis'], kind: 'cache-hit' as const, ratePerSec: 0.85, phaseOffset: 0.5 }]
          : [])
      ];
    } else {
      resultValue = '401 Outage!';
      resultTone = 'bad';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Client\nApp',
        pos: POS.sbClient,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: '401 Invalid!', tone: 'danger' },
        bottomPill: 'new HMAC key'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nHS256',
        pos: POS.sbIdp,
        tone: 'amber',
        status: 'warning',
        badge: { text: 'rotated secret', tone: 'warn' },
        bottomPill: 'no JWKS'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'API\nGateway',
        pos: POS.sbGateway,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'old secret!', tone: 'danger' },
        bottomPill: 'restart needed'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: jtiDenylist ? 'teal' : 'stone',
        status: 'idle',
        badge: { text: jtiDenylist ? 'not reached' : 'disabled', tone: 'neutral' },
        bottomPill: jtiDenylist ? '401 before check' : 'no denylist'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Orders\nAPI',
        pos: POS.sbApi,
        tone: 'stone',
        status: 'draining',
        badge: { text: '0% traffic', tone: 'danger' },
        bottomPill: 'key mismatch'
      };
      edges = [
        { id: 'e-idp-gw', from: 'sb-idp', to: 'sb-gateway', style: 'severed', label: 'no sync!' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway', label: 'HS256 v2' },
        { id: 'e-gw-redis', from: 'sb-gateway', to: 'sb-redis', style: 'dashed' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api', style: 'severed' }
      ];
      flows = [
        { id: 'f-fail', edgeIds: ['e-c-gw'], kind: 'fail', ratePerSec: 0.95, failAtProgress: 0.88 }
      ];
    }
  } else if (incident === 'stolen-refresh') {
    if (refreshRotation) {
      resultValue = 'Family Revoked ✓';
      resultTone = 'good';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Thief\nReplay',
        pos: POS.sbClient,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: '401 Blocked!', tone: 'ok' },
        bottomPill: 'replays RT-1'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nDetector',
        pos: POS.sbIdp,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'reuse caught ✓', tone: 'ok' },
        bottomPill: 'kills RT family'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'API\nGateway',
        pos: POS.sbGateway,
        tone: 'green',
        status: 'healthy',
        badge: { text: jtiDenylist ? 'AT revoked ✓' : 'no new ATs', tone: 'ok' },
        bottomPill: isRs256 ? 'RS256 active' : 'HS256 active'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: jtiDenylist ? 'teal' : 'stone',
        status: jtiDenylist ? 'healthy' : 'idle',
        badge: { text: jtiDenylist ? 'jti banned ✓' : 'disabled', tone: jtiDenylist ? 'ok' : 'warn' },
        bottomPill: jtiDenylist ? 'instant cut' : 'AT waits exp'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Orders\nAPI',
        pos: POS.sbApi,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'protected ✓', tone: 'ok' },
        bottomPill: 'family dead'
      };
      edges = [
        { id: 'e-c-idp', from: 'sb-client', to: 'sb-idp', style: 'dashed', label: 'RT-1 replay' },
        { id: 'e-idp-redis', from: 'sb-idp', to: 'sb-redis', style: jtiDenylist ? 'solid' : 'dashed' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway', style: 'dashed' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api', style: 'severed' }
      ];
      flows = [
        { id: 'f-replay', edgeIds: ['e-c-idp'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.85 },
        ...(jtiDenylist
          ? [{ id: 'f-ban', edgeIds: ['e-idp-redis'], kind: 'compensate' as const, ratePerSec: 0.8, phaseOffset: 0.3 }]
          : [])
      ];
    } else {
      resultValue = 'Silent Takeover!';
      resultTone = 'bad';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Thief\nReplay',
        pos: POS.sbClient,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'mints new AT!', tone: 'danger' },
        bottomPill: 'reuses static RT'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nAuth',
        pos: POS.sbIdp,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'no reuse check!', tone: 'danger' },
        bottomPill: 'issues fresh AT'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'API\nGateway',
        pos: POS.sbGateway,
        tone: 'amber',
        status: 'warning',
        badge: { text: 'fresh AT valid!', tone: 'danger' },
        bottomPill: 'cannot tell thief'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: jtiDenylist ? 'amber' : 'stone',
        status: jtiDenylist ? 'warning' : 'idle',
        badge: { text: jtiDenylist ? 'new jti clean!' : 'disabled', tone: 'warn' },
        bottomPill: jtiDenylist ? 'bypassed by RT' : 'no denylist'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Orders\nAPI',
        pos: POS.sbApi,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'BREACHED!', tone: 'danger' },
        bottomPill: 'unlimited access'
      };
      edges = [
        { id: 'e-c-idp', from: 'sb-client', to: 'sb-idp', bidirectional: true, label: 'RT → new AT' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway' },
        { id: 'e-gw-redis', from: 'sb-gateway', to: 'sb-redis', style: 'dashed' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api' }
      ];
      flows = [
        { id: 'f-mint', edgeIds: ['e-c-idp'], kind: 'heavy', ratePerSec: 0.75 },
        { id: 'f-breach', edgeIds: ['e-c-gw', 'e-gw-api'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.25 }
      ];
    }
  } else if (incident === 'urgent-logout') {
    if (jtiDenylist) {
      resultValue = 'Blocked ✓';
      resultTone = 'good';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Stolen\nLaptop',
        pos: POS.sbClient,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: '401 Revoked ✓', tone: 'ok' },
        bottomPill: 'jti: rev-99'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nLogout',
        pos: POS.sbIdp,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'pushes jti', tone: 'ok' },
        bottomPill: 'instant ban'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'API\nGateway',
        pos: POS.sbGateway,
        tone: 'green',
        status: 'healthy',
        badge: { text: '401 Denied ✓', tone: 'ok' },
        bottomPill: 'denylist hit'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: 'teal',
        status: 'healthy',
        badge: { text: 'HIT: rev-99 ✓', tone: 'ok' },
        bottomPill: isShortTtl ? 'TTL 10m (tiny)' : 'TTL 24h (large)'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Orders\nAPI',
        pos: POS.sbApi,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'protected ✓', tone: 'ok' },
        bottomPill: 'never hit!'
      };
      edges = [
        { id: 'e-idp-redis', from: 'sb-idp', to: 'sb-redis', label: 'SET jti' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway', label: 'Bearer jti' },
        { id: 'e-gw-redis', from: 'sb-gateway', to: 'sb-redis', style: 'dashed' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api', style: 'severed' }
      ];
      flows = [
        { id: 'f-push', edgeIds: ['e-idp-redis'], kind: 'event', ratePerSec: 0.7 },
        { id: 'f-block', edgeIds: ['e-c-gw'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88, phaseOffset: 0.2 },
        { id: 'f-hit', edgeIds: ['e-gw-redis'], kind: 'cache-hit', ratePerSec: 0.9, phaseOffset: 0.45 }
      ];
    } else {
      resultValue = isShortTtl ? '10m Exposure' : '24h Exposure!';
      resultTone = isShortTtl ? 'warn' : 'bad';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Stolen\nLaptop',
        pos: POS.sbClient,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: isShortTtl ? 'valid 10m!' : 'valid 24h!', tone: 'danger' },
        bottomPill: 'replays JWT'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nLogout',
        pos: POS.sbIdp,
        tone: 'stone',
        status: 'warning',
        badge: { text: 'cannot un-sign!', tone: 'warn' },
        bottomPill: 'no denylist'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'API\nGateway',
        pos: POS.sbGateway,
        tone: isShortTtl ? 'amber' : 'rose',
        status: isShortTtl ? 'warning' : 'overloaded',
        badge: { text: 'sig valid → 200!', tone: 'danger' },
        bottomPill: 'blind to logout'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: 'stone',
        status: 'idle',
        badge: { text: 'disabled', tone: 'neutral' },
        bottomPill: 'no check'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Orders\nAPI',
        pos: POS.sbApi,
        tone: isShortTtl ? 'amber' : 'rose',
        status: isShortTtl ? 'warning' : 'overloaded',
        badge: { text: isShortTtl ? '200 (≤10m!)' : '200 (24h!)', tone: 'danger' },
        bottomPill: 'exposed!'
      };
      edges = [
        { id: 'e-idp-gw', from: 'sb-idp', to: 'sb-gateway', style: 'severed', label: 'no revoke!' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api' }
      ];
      flows = [
        { id: 'f-leak', edgeIds: ['e-c-gw', 'e-gw-api'], kind: 'heavy', ratePerSec: 0.9 }
      ];
    }
  } else if (incident === 'wrong-audience') {
    if (isRs256) {
      resultValue = 'Blocked ✓';
      resultTone = 'good';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Rogue\nCaller',
        pos: POS.sbClient,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'aud: orders', tone: 'danger' },
        bottomPill: 'targets Admin'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nRS256',
        pos: POS.sbIdp,
        tone: 'violet',
        status: 'healthy',
        badge: { text: 'private key safe', tone: 'ok' },
        bottomPill: 'unforgeable ✓'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'Admin\nVerifier',
        pos: POS.sbGateway,
        tone: 'green',
        status: 'healthy',
        badge: { text: '403 aud fail ✓', tone: 'ok' },
        bottomPill: 'RS256 + aud'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: jtiDenylist ? 'teal' : 'stone',
        status: jtiDenylist ? 'healthy' : 'idle',
        badge: { text: jtiDenylist ? 'active' : 'disabled', tone: 'neutral' },
        bottomPill: jtiDenylist ? 'defense layer 2' : 'no denylist'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Admin\nAPI',
        pos: POS.sbApi,
        tone: 'green',
        status: 'healthy',
        badge: { text: 'protected ✓', tone: 'ok' },
        bottomPill: 'never hit!'
      };
      edges = [
        { id: 'e-idp-gw', from: 'sb-idp', to: 'sb-gateway', style: 'dashed' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway', label: 'aud: orders' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api', style: 'severed', label: '403 Blocked' }
      ];
      flows = [
        { id: 'f-aud', edgeIds: ['e-c-gw'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88 }
      ];
    } else {
      resultValue = 'Forged Admin!';
      resultTone = 'bad';
      clientNode = {
        id: 'sb-client',
        kind: 'client',
        label: 'Rogue\nService',
        pos: POS.sbClient,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'forges aud:admin!', tone: 'danger' },
        bottomPill: 'has shared secret'
      };
      idpNode = {
        id: 'sb-idp',
        kind: 'orchestrator',
        label: 'IdP\nHS256',
        pos: POS.sbIdp,
        tone: 'amber',
        status: 'warning',
        badge: { text: 'shared secret', tone: 'danger' },
        bottomPill: 'any svc can sign'
      };
      gatewayNode = {
        id: 'sb-gateway',
        kind: 'gateway',
        label: 'Admin\nVerifier',
        pos: POS.sbGateway,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'HMAC valid!', tone: 'danger' },
        bottomPill: 'fooled by forgery'
      };
      redisNode = {
        id: 'sb-redis',
        kind: 'cache',
        label: 'Redis\nJTI Deny',
        pos: POS.sbRedis,
        tone: jtiDenylist ? 'amber' : 'stone',
        status: jtiDenylist ? 'warning' : 'idle',
        badge: { text: jtiDenylist ? 'random jti!' : 'disabled', tone: 'warn' },
        bottomPill: jtiDenylist ? 'forged jti clean' : 'no denylist'
      };
      apiNode = {
        id: 'sb-api',
        kind: 'server',
        label: 'Admin\nAPI',
        pos: POS.sbApi,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'PWNED 200 OK!', tone: 'danger' },
        bottomPill: 'full compromise'
      };
      edges = [
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway', label: 'forged HS256' },
        { id: 'e-gw-redis', from: 'sb-gateway', to: 'sb-redis', style: 'dashed' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api' }
      ];
      flows = [
        { id: 'f-pwn', edgeIds: ['e-c-gw', 'e-gw-api'], kind: 'fail', ratePerSec: 0.95 }
      ];
    }
  } else {
    // incident === 'none'
    const hardened = isRs256 && isShortTtl && refreshRotation && jtiDenylist;
    resultValue = hardened
      ? 'Hardened ✓'
      : !isRs256
        ? 'Shared Secret Risk'
        : !isShortTtl && !jtiDenylist
          ? 'Long TTL Risk'
          : 'Healthy';
    resultTone = hardened ? 'good' : !isRs256 || (!isShortTtl && !jtiDenylist) ? 'warn' : 'good';

    clientNode = {
      id: 'sb-client',
      kind: 'client',
      label: 'Client\nApp',
      pos: POS.sbClient,
      tone: 'blue',
      status: 'healthy',
      badge: { text: isShortTtl ? 'AT 10m' : 'AT 24h', tone: isShortTtl ? 'ok' : 'warn' },
      bottomPill: refreshRotation ? 'RT rotates ✓' : 'static RT'
    };
    idpNode = {
      id: 'sb-idp',
      kind: 'orchestrator',
      label: isRs256 ? 'IdP\nJWKS' : 'IdP\nHS256',
      pos: POS.sbIdp,
      tone: isRs256 ? 'violet' : 'amber',
      status: isRs256 ? 'healthy' : 'warning',
      badge: { text: isRs256 ? 'RS256 private' : 'shared secret', tone: isRs256 ? 'ok' : 'warn' },
      bottomPill: isRs256 ? 'pub via JWKS' : 'copied to all'
    };
    gatewayNode = {
      id: 'sb-gateway',
      kind: 'gateway',
      label: 'API\nGateway',
      pos: POS.sbGateway,
      tone: isRs256 ? 'green' : 'amber',
      status: 'healthy',
      badge: { text: isRs256 ? 'RS256 + aud ✓' : 'HS256 local', tone: isRs256 ? 'ok' : 'warn' },
      bottomPill: jtiDenylist ? '+ Redis JTI' : 'stateless only'
    };
    redisNode = {
      id: 'sb-redis',
      kind: 'cache',
      label: 'Redis\nJTI Deny',
      pos: POS.sbRedis,
      tone: jtiDenylist ? 'teal' : 'stone',
      status: jtiDenylist ? 'healthy' : 'idle',
      badge: { text: jtiDenylist ? 'ready (~1ms)' : 'disabled', tone: jtiDenylist ? 'ok' : 'neutral' },
      bottomPill: jtiDenylist ? 'instant revoke' : 'no denylist'
    };
    apiNode = {
      id: 'sb-api',
      kind: 'server',
      label: 'Orders\nAPI',
      pos: POS.sbApi,
      tone: 'green',
      status: 'healthy',
      badge: { text: '200 OK ✓', tone: 'ok' },
      bottomPill: 'verified claims'
    };
    edges = [
      { id: 'e-idp-gw', from: 'sb-idp', to: 'sb-gateway', style: 'dashed', label: isRs256 ? 'JWKS' : 'shared key' },
      { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway' },
      { id: 'e-gw-redis', from: 'sb-gateway', to: 'sb-redis', style: 'dashed' },
      { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api' }
    ];
    flows = [
      { id: 'f-req', edgeIds: ['e-c-gw', 'e-gw-api'], kind: 'request', ratePerSec: 0.9 },
      ...(isRs256 ? [{ id: 'f-jwks', edgeIds: ['e-idp-gw'], kind: 'health' as const, ratePerSec: 0.45, phaseOffset: 0.3 }] : []),
      ...(jtiDenylist ? [{ id: 'f-redis', edgeIds: ['e-gw-redis'], kind: 'cache-hit' as const, ratePerSec: 0.85, phaseOffset: 0.55 }] : [])
    ];
  }

  const metrics: MetricCardSpec[] = [
    { id: 'blast-radius', label: 'BLAST RADIUS', value: blastValue, tone: blastTone },
    revokeMetric,
    { id: 'verify-p95', label: 'VERIFICATION P95', value: verifyValue, tone: verifyTone },
    { id: 'incident-result', label: 'INCIDENT RESULT', value: resultValue, tone: resultTone }
  ];

  return {
    nodes: [clientNode, idpNode, gatewayNode, redisNode, apiNode],
    edges,
    flows,
    metrics
  };
}

export const JWT_SECURITY_DIAGRAM: LessonDiagramSpec = {
  slug: 'jwt-security',
  legend: ['request', 'heavy', 'response', 'health', 'cache-hit', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch signing algorithm, Access Token TTL, Refresh Rotation, and Redis JTI Denylist — then trigger live security incidents!',
    initialState: {
      signingAlg: 'rs256-jwks',
      accessTtl: '10m',
      refreshRotation: true,
      jtiDenylist: true,
      incident: 'none'
    },
    controls: [
      {
        id: 'signingAlg',
        kind: 'select',
        label: 'Signing Algorithm',
        options: [
          { value: 'hs256-shared', label: 'HS256 (Shared Secret)' },
          { value: 'rs256-jwks', label: 'RS256 + JWKS' }
        ],
        defaultValue: 'rs256-jwks'
      },
      {
        id: 'accessTtl',
        kind: 'select',
        label: 'Access Token TTL',
        options: [
          { value: '24h', label: '24 hours' },
          { value: '10m', label: '10 minutes' }
        ],
        defaultValue: '10m'
      },
      {
        id: 'refreshRotation',
        kind: 'toggle',
        label: 'Refresh Rotation',
        defaultValue: true
      },
      {
        id: 'jtiDenylist',
        kind: 'toggle',
        label: 'Redis JTI Denylist',
        defaultValue: true
      },
      {
        id: 'incident',
        kind: 'select',
        label: 'Security Incident',
        options: [
          { value: 'none', label: 'None (Normal Traffic)' },
          { value: 'key-rotation', label: 'Key Rotation (k1 → k2)' },
          { value: 'stolen-refresh', label: 'Stolen Refresh Replay' },
          { value: 'urgent-logout', label: 'Urgent Account Logout' },
          { value: 'wrong-audience', label: 'Cross-Service Replay' }
        ],
        defaultValue: 'none'
      }
    ],
    computeScene: computeJwtSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Central lookup
    {
      step: 1,
      shortLabel: 'Central lookup',
      badge: 'PROBLEM',
      title: 'Central opaque-token lookups turn the Auth DB into a SPOF',
      summary: [
        'Every single API call across 12 microservices must query the central Auth DB to validate an opaque session ID — adding a network hop to every request.',
        'When traffic spikes or the Auth DB slows down, every downstream microservice stalls together behind one shared bottleneck.'
      ],
      callout: {
        kind: 'warn',
        label: 'Hidden bottleneck',
        text: 'At 20k req/s across 12 services, central session lookups generate a massive fan-in storm against one database — one slow query fails the whole platform.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'blast-radius', label: 'AUTH DB QPS', value: '20k/s (Hot!)', tone: 'bad' },
        { id: 'revoke-speed', label: 'REVOCATION', value: 'Instant (DB)', tone: 'good' },
        { id: 'verify-p95', label: 'VERIFY P95', value: '35 ms (Hop!)', tone: 'bad' },
        { id: 'incident-result', label: 'SPOF RISK', value: 'Critical!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 's1-client',
          kind: 'users',
          label: 'Clients',
          pos: POS.s1Client,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'opaque sid=9f8a', tone: 'neutral' },
          bottomPill: '20k req/s'
        },
        {
          id: 's1-orders',
          kind: 'server',
          label: 'Orders\nAPI',
          pos: POS.s1Orders,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'waits on Auth DB', tone: 'warn' },
          bottomPill: 'svc 1 of 12'
        },
        {
          id: 's1-billing',
          kind: 'server',
          label: 'Billing\nAPI',
          pos: POS.s1Billing,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'waits on Auth DB', tone: 'warn' },
          bottomPill: 'svc 2 of 12'
        },
        {
          id: 's1-users',
          kind: 'server',
          label: 'Users\nAPI',
          pos: POS.s1Users,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'waits on Auth DB', tone: 'warn' },
          bottomPill: 'svc 12 of 12'
        },
        {
          id: 's1-authdb',
          kind: 'database',
          label: 'Auth DB',
          pos: POS.s1AuthDb,
          tone: 'rose',
          status: 'overloaded',
          meter: { value: 94, display: '94% CPU' },
          badge: { text: 'SPOF Bottleneck!', tone: 'danger' },
          bottomPill: 'every API hits DB'
        }
      ],
      edges: [
        { id: 'e1-c-ord', from: 's1-client', to: 's1-orders' },
        { id: 'e1-c-bil', from: 's1-client', to: 's1-billing' },
        { id: 'e1-c-usr', from: 's1-client', to: 's1-users' },
        { id: 'e1-ord-db', from: 's1-orders', to: 's1-authdb', bidirectional: true },
        { id: 'e1-bil-db', from: 's1-billing', to: 's1-authdb', bidirectional: true, label: 'SELECT session' },
        { id: 'e1-usr-db', from: 's1-users', to: 's1-authdb', bidirectional: true }
      ],
      flows: [
        { id: 'f1-ord', edgeIds: ['e1-c-ord', 'e1-ord-db'], kind: 'heavy', ratePerSec: 0.7 },
        { id: 'f1-bil', edgeIds: ['e1-c-bil', 'e1-bil-db'], kind: 'heavy', ratePerSec: 0.8, phaseOffset: 0.33 },
        { id: 'f1-usr', edgeIds: ['e1-c-usr', 'e1-usr-db'], kind: 'heavy', ratePerSec: 0.7, phaseOffset: 0.66 }
      ]
    },

    // STEP 2 — SOLUTION: Signed JWT
    {
      step: 2,
      shortLabel: 'Signed JWT',
      badge: 'SOLUTION',
      title: 'Asymmetric signed JWTs verify locally in < 0.5 ms with zero DB hops',
      summary: [
        'The Identity Provider (IdP) signs a stateless JWT (Header.Payload.Signature) with its private RS256/ES256 key. Any microservice verifies the signature locally using the cached public key.',
        'Critical reminder: the JWT payload is Base64Url-encoded, NOT encrypted — anyone holding the token can decode every claim in plain JSON.'
      ],
      callout: {
        kind: 'insight',
        label: 'Signed ≠ Encrypted',
        text: 'A JWS signature guarantees integrity and authenticity (nobody tampered with claims), NOT confidentiality — never place passwords, secrets, or sensitive PII inside a JWT.'
      },
      changes: [
        { op: '+', text: 'IdP signs stateless JWTs with asymmetric private key (RS256 / ES256)' },
        { op: '-', text: 'Per-request Auth DB lookup eliminated across all microservices' },
        { op: '~', text: 'Verification p95: 35 ms network hop → < 0.5 ms local CPU' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'blast-radius', label: 'AUTH DB QPS', value: '0/s (Local!)', tone: 'good' },
        { id: 'revoke-speed', label: 'PAYLOAD', value: 'Plain Base64Url', tone: 'warn' },
        { id: 'verify-p95', label: 'VERIFY P95', value: '< 0.5 ms', tone: 'good' },
        { id: 'incident-result', label: 'CRYPTO', value: 'RS256 / ES256', tone: 'good' }
      ],
      nodes: [
        {
          id: 's2-idp',
          kind: 'orchestrator',
          label: 'IdP\n(Private)',
          pos: POS.s2Idp,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'signs RS256', tone: 'ok' },
          bottomPill: 'only signer'
        },
        {
          id: 's2-client',
          kind: 'client',
          label: 'Client\nApp',
          pos: POS.s2Client,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'holds JWT', tone: 'neutral' },
          bottomPill: 'Bearer token'
        },
        {
          id: 's2-card',
          kind: 'callout-card',
          label: 'JWT (Not Encrypted!)',
          pos: POS.s2Card,
          cardLines: [
            { text: 'Header: {"alg":"RS256","kid":"k1"}' },
            { text: 'Payload: Base64Url (readable!)', highlight: true },
            { text: 'Sig: RSA-SHA256(privateKey) ✓' }
          ]
        },
        {
          id: 's2-orders',
          kind: 'server',
          label: 'Orders\nAPI',
          pos: POS.s2Orders,
          tone: 'green',
          status: 'healthy',
          badge: { text: '< 0.5 ms ✓', tone: 'ok' },
          bottomPill: 'public key only'
        },
        {
          id: 's2-billing',
          kind: 'server',
          label: 'Billing\nAPI',
          pos: POS.s2Billing,
          tone: 'green',
          status: 'healthy',
          badge: { text: '< 0.5 ms ✓', tone: 'ok' },
          bottomPill: '0 DB hops'
        }
      ],
      edges: [
        { id: 'e2-idp-c', from: 's2-idp', to: 's2-client', label: 'issues JWT' },
        { id: 'e2-c-ord', from: 's2-client', to: 's2-orders' },
        { id: 'e2-c-bil', from: 's2-client', to: 's2-billing', label: 'local verify ✓' }
      ],
      flows: [
        { id: 'f2-issue', edgeIds: ['e2-idp-c'], kind: 'event', ratePerSec: 0.55 },
        { id: 'f2-ord', edgeIds: ['e2-c-ord'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.25 },
        { id: 'f2-bil', edgeIds: ['e2-c-bil'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.6 }
      ]
    },

    // STEP 3 — TECHNIQUE: JWKS rotation
    {
      step: 3,
      shortLabel: 'JWKS rotation',
      badge: 'TECHNIQUE',
      title: 'Publish public keys at /.well-known/jwks.json for zero-downtime rotation',
      summary: [
        'Instead of hardcoding static PEM certificates in every microservice, Resource Servers fetch public keys dynamically from the IdP’s JWKS endpoint matched by the JWT header kid.',
        'During key rotation, the IdP publishes both k1 and k2 while signing new tokens with k2 — existing k1 tokens keep verifying cleanly with zero restarts or downtime.'
      ],
      callout: {
        kind: 'tip',
        label: 'Graceful rotation window',
        text: 'Keep the old public key (k1) in jwks.json until at least max(Access Token TTL) after switching signing to k2, and cache JWKS with rate-limited refresh on unknown kid.'
      },
      changes: [
        { op: '+', text: 'JWKS endpoint (/.well-known/jwks.json) publishing active key set [k1, k2]' },
        { op: '+', text: 'Key lookup by JWT header kid with local cache refresh' },
        { op: '~', text: 'Signing key rotation: coordinated fleet restart → zero downtime' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'blast-radius', label: 'ACTIVE KEYS', value: 'k1 + k2 (JWKS)', tone: 'good' },
        { id: 'revoke-speed', label: 'KEY ROTATION', value: 'Zero downtime', tone: 'good' },
        { id: 'verify-p95', label: 'VERIFY P95', value: '0.4 ms (cached)', tone: 'good' },
        { id: 'incident-result', label: 'KEY MATCH', value: 'Header kid', tone: 'good' }
      ],
      nodes: [
        {
          id: 's3-idp',
          kind: 'orchestrator',
          label: 'IdP\nSigner',
          pos: POS.s3Idp,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'signs kid: k2', tone: 'ok' },
          bottomPill: 'rotated k1→k2'
        },
        {
          id: 's3-jwks',
          kind: 'cache',
          label: 'JWKS\nEndpoint',
          pos: POS.s3Jwks,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'keys: [k1, k2]', tone: 'ok' },
          bottomPill: '.well-known/jwks'
        },
        {
          id: 's3-client',
          kind: 'client',
          label: 'Client\nApp',
          pos: POS.s3Client,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'JWT kid: k2', tone: 'ok' },
          bottomPill: 'zero 401s'
        },
        {
          id: 's3-orders',
          kind: 'server',
          label: 'Orders\nAPI',
          pos: POS.s3Orders,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'fetches k2 ✓', tone: 'ok' },
          bottomPill: 'caches JWKS'
        },
        {
          id: 's3-billing',
          kind: 'server',
          label: 'Billing\nAPI',
          pos: POS.s3Billing,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'k1 & k2 valid ✓', tone: 'ok' },
          bottomPill: 'zero restarts'
        }
      ],
      edges: [
        { id: 'e3-idp-jwks', from: 's3-idp', to: 's3-jwks', label: 'publishes k1+k2' },
        { id: 'e3-idp-c', from: 's3-idp', to: 's3-client' },
        { id: 'e3-jwks-ord', from: 's3-jwks', to: 's3-orders', style: 'dashed', label: 'GET jwks' },
        { id: 'e3-jwks-bil', from: 's3-jwks', to: 's3-billing', style: 'dashed' },
        { id: 'e3-c-ord', from: 's3-client', to: 's3-orders' },
        { id: 'e3-c-bil', from: 's3-client', to: 's3-billing' }
      ],
      flows: [
        { id: 'f3-pub', edgeIds: ['e3-idp-jwks'], kind: 'event', ratePerSec: 0.55 },
        { id: 'f3-fetch', edgeIds: ['e3-jwks-ord'], kind: 'health', ratePerSec: 0.65, phaseOffset: 0.25 },
        { id: 'f3-ord', edgeIds: ['e3-c-ord'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.5 },
        { id: 'f3-bil', edgeIds: ['e3-c-bil'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.75 }
      ]
    },

    // STEP 4 — PROBLEM: Claim traps
    {
      step: 4,
      shortLabel: 'Claim traps',
      badge: 'PROBLEM',
      title: 'Checking only the signature invites alg confusion and token replay',
      summary: [
        'Accepting alg: none, trusting the token header to switch RS256 into HS256 (signing with the public key!), or skipping iss and aud checks lets an attacker forge or replay tokens across services.',
        'A legitimate token issued for Orders API (aud: orders) becomes an instant admin key if Admin API validates only the cryptographic signature.'
      ],
      callout: {
        kind: 'warn',
        label: 'RFC 8725 rule',
        text: 'Never let the incoming JWT header choose the verification algorithm — pin an explicit allowlist (e.g., RS256/ES256 only) and strictly assert iss, aud, exp, and nbf on every request.'
      },
      changes: [
        { op: '-', text: 'Missing alg allowlist + missing aud/iss checks expose Admin API' },
        { op: '~', text: 'Valid Orders token replayed directly into Admin endpoint → 200 OK!' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'blast-radius', label: 'ALG CHECK', value: 'Trusts Header!', tone: 'bad' },
        { id: 'revoke-speed', label: 'AUD CHECK', value: 'Skipped!', tone: 'bad' },
        { id: 'verify-p95', label: 'ADMIN API', value: 'Forged 200!', tone: 'bad' },
        { id: 'incident-result', label: 'FIX', value: 'Pin alg+iss+aud', tone: 'warn' }
      ],
      nodes: [
        {
          id: 's4-attacker',
          kind: 'client',
          label: 'Attacker\nClient',
          pos: POS.s4Attacker,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'aud: orders', tone: 'danger' },
          bottomPill: 'replays to Admin'
        },
        {
          id: 's4-gateway',
          kind: 'gateway',
          label: 'Naive\nVerifier',
          pos: POS.s4Gateway,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'sig-only check!', tone: 'danger' },
          bottomPill: 'no alg/aud pin'
        },
        {
          id: 's4-card',
          kind: 'callout-card',
          label: '3 Classic JWT Traps',
          pos: POS.s4Card,
          cardLines: [
            { text: '1. alg: none bypasses signature' },
            { text: '2. RS256→HS256 signs w/ pub key' },
            { text: '3. Missing aud replays across APIs', highlight: true }
          ]
        },
        {
          id: 's4-orders',
          kind: 'server',
          label: 'Orders\nAPI',
          pos: POS.s4Orders,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'aud: orders', tone: 'ok' },
          bottomPill: 'intended API'
        },
        {
          id: 's4-admin',
          kind: 'server',
          label: 'Admin\nAPI',
          pos: POS.s4Admin,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'PWNED 200 OK!', tone: 'danger' },
          bottomPill: 'aud mismatch!'
        }
      ],
      edges: [
        { id: 'e4-att-gw', from: 's4-attacker', to: 's4-gateway', label: 'aud: orders' },
        { id: 'e4-gw-ord', from: 's4-gateway', to: 's4-orders', style: 'dashed' },
        { id: 'e4-gw-adm', from: 's4-gateway', to: 's4-admin', label: 'no aud check!' }
      ],
      flows: [
        { id: 'f4-pwn', edgeIds: ['e4-att-gw', 'e4-gw-adm'], kind: 'fail', ratePerSec: 0.95 }
      ]
    },

    // STEP 5 — PROBLEM: Can't logout
    {
      step: 5,
      shortLabel: 'Can’t logout',
      badge: 'PROBLEM',
      title: 'Stateless 24-hour JWTs cannot be deleted on logout or theft',
      summary: [
        'A user clicks "Log out all devices" after their laptop is stolen, and the browser drops its copy — yet the stolen 24-hour JWT still passes cryptographic verification on every microservice.',
        'Because verification is purely stateless, the IdP has no way to un-sign a live token until exp finally expires.'
      ],
      callout: {
        kind: 'warn',
        label: 'The stateless trap',
        text: 'Long-lived stateless JWTs trade away emergency control: password resets, account bans, and role downgrades do not take effect until the token expires.'
      },
      changes: [
        { op: '+', text: 'User triggers urgent logout after device theft' },
        { op: '-', text: 'No revocation path from IdP to stateless microservices' },
        { op: '~', text: 'Stolen JWT remains accepted for up to 24 hours!' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'blast-radius', label: 'EXPOSURE', value: '24h Window!', tone: 'bad' },
        { id: 'revoke-speed', label: 'REVOCATION', value: 'Impossible!', tone: 'bad' },
        { id: 'verify-p95', label: 'STOLEN JWT', value: '200 OK!', tone: 'bad' },
        { id: 'incident-result', label: 'ROOT CAUSE', value: '24h exp TTL', tone: 'bad' }
      ],
      nodes: [
        {
          id: 's5-user',
          kind: 'client',
          label: 'User\nLogout',
          pos: POS.s3Idp,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'clicks Logout', tone: 'warn' },
          bottomPill: 'clears local app'
        },
        {
          id: 's5-idp',
          kind: 'orchestrator',
          label: 'IdP\nServer',
          pos: POS.s3Jwks,
          tone: 'stone',
          status: 'warning',
          badge: { text: 'cannot un-sign!', tone: 'danger' },
          bottomPill: 'stateless JWT'
        },
        {
          id: 's5-thief',
          kind: 'client',
          label: 'Stolen\nLaptop',
          pos: POS.s3Client,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'replays 24h JWT', tone: 'danger' },
          bottomPill: 'still valid!'
        },
        {
          id: 's5-orders',
          kind: 'server',
          label: 'Orders\nAPI',
          pos: POS.s3Orders,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '200 OK (23h left!)', tone: 'danger' },
          bottomPill: 'sig still valid'
        },
        {
          id: 's5-billing',
          kind: 'server',
          label: 'Billing\nAPI',
          pos: POS.s3Billing,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '200 OK (23h left!)', tone: 'danger' },
          bottomPill: 'exp not reached'
        }
      ],
      edges: [
        { id: 'e5-u-idp', from: 's5-user', to: 's5-idp', label: 'POST /logout' },
        { id: 'e5-idp-ord', from: 's5-idp', to: 's5-orders', style: 'severed', label: 'no revoke!' },
        { id: 'e5-th-ord', from: 's5-thief', to: 's5-orders' },
        { id: 'e5-th-bil', from: 's5-thief', to: 's5-billing' }
      ],
      flows: [
        { id: 'f5-logout', edgeIds: ['e5-u-idp'], kind: 'event', ratePerSec: 0.6 },
        { id: 'f5-cut', edgeIds: ['e5-idp-ord'], kind: 'fail', ratePerSec: 0.5, failAtProgress: 0.5, phaseOffset: 0.25 },
        { id: 'f5-th-ord', edgeIds: ['e5-th-ord'], kind: 'heavy', ratePerSec: 0.9, phaseOffset: 0.4 },
        { id: 'f5-th-bil', edgeIds: ['e5-th-bil'], kind: 'heavy', ratePerSec: 0.9, phaseOffset: 0.7 }
      ]
    },

    // STEP 6 — SOLUTION: Short + Refresh
    {
      step: 6,
      shortLabel: 'Short + Refresh',
      badge: 'SOLUTION',
      title: 'Pair a 5–15 min Access Token with a hashed stateful Refresh Token',
      summary: [
        'Shrink the stateless Access Token TTL to 5–15 minutes so high-QPS API traffic stays fast and DB-free, while pairing it with a long-lived stateful Refresh Token stored hashed in the Auth DB.',
        'On logout or role change, deleting the Refresh Token row blocks all future renewals and caps stolen-token exposure to minutes instead of days.'
      ],
      callout: {
        kind: 'tip',
        label: 'Hash refresh tokens at rest',
        text: 'Store SHA-256(refresh_token) in the Auth DB — never plaintext — and deliver refresh tokens to browsers in HttpOnly, Secure, SameSite cookies (or via a BFF).'
      },
      changes: [
        { op: '~', text: 'Access Token TTL shrunk: 24 hours → 10 minutes' },
        { op: '+', text: 'Stateful Refresh Token stored hashed (SHA-256) in Auth DB' },
        { op: '~', text: 'Worst-case exposure without denylist: 24h → ≤ 10 min' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'blast-radius', label: 'ACCESS TTL', value: '10 min', tone: 'good' },
        { id: 'revoke-speed', label: 'REFRESH REVOKE', value: 'DB Delete ✓', tone: 'good' },
        { id: 'verify-p95', label: 'API VERIFY P95', value: '0.4 ms (local)', tone: 'good' },
        { id: 'incident-result', label: 'DB TRAFFIC', value: '1x / 10 min', tone: 'good' }
      ],
      nodes: [
        {
          id: 's6-client',
          kind: 'client',
          label: 'Client\nApp',
          pos: POS.s6Client,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'AT 10m + RT 7d', tone: 'ok' },
          bottomPill: 'HttpOnly RT'
        },
        {
          id: 's6-idp',
          kind: 'orchestrator',
          label: 'IdP\nAuth',
          pos: POS.s6Idp,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'mints 10m AT', tone: 'ok' },
          bottomPill: 'checks RT hash'
        },
        {
          id: 's6-authdb',
          kind: 'database',
          label: 'Auth DB',
          pos: POS.s6AuthDb,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'SHA-256(RT)', tone: 'ok' },
          bottomPill: 'revocable ✓'
        },
        {
          id: 's6-api',
          kind: 'server',
          label: 'Resource\nAPIs',
          pos: POS.s6Api,
          tone: 'green',
          status: 'healthy',
          badge: { text: '0.4 ms local ✓', tone: 'ok' },
          bottomPill: '≤ 10m window'
        }
      ],
      edges: [
        { id: 'e6-c-idp', from: 's6-client', to: 's6-idp', bidirectional: true, label: 'refresh / 10m' },
        { id: 'e6-idp-db', from: 's6-idp', to: 's6-authdb', bidirectional: true, label: 'verify hash' },
        { id: 'e6-c-api', from: 's6-client', to: 's6-api', label: 'Bearer AT (10m)' }
      ],
      flows: [
        { id: 'f6-refresh', edgeIds: ['e6-c-idp', 'e6-idp-db'], kind: 'event', ratePerSec: 0.45 },
        { id: 'f6-api', edgeIds: ['e6-c-api'], kind: 'response', ratePerSec: 1.05, phaseOffset: 0.3 }
      ]
    },

    // STEP 7 — TECHNIQUE: Token rotation
    {
      step: 7,
      shortLabel: 'Token rotation',
      badge: 'TECHNIQUE',
      title: 'Refresh Token Rotation + Reuse Detection kills stolen token families',
      summary: [
        'Every refresh exchanges single-use RT-1 for a brand-new RT-2 and marks RT-1 as spent inside the same token family.',
        'If an attacker later replays stolen RT-1 after the legitimate client already rotated to RT-2, the IdP detects the reuse alarm and immediately revokes the entire token family!'
      ],
      callout: {
        kind: 'insight',
        label: 'Why family revocation works',
        text: 'Either the thief or the legitimate user will hit a spent RT first — the instant a spent token is presented, both RT-1 and RT-2 die and the user is forced through a safe re-login.'
      },
      changes: [
        { op: '+', text: 'Single-use Refresh Token Rotation (RT-1 → RT-2) per refresh' },
        { op: '+', text: 'Reuse Detection revoking the entire token family on replay' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'blast-radius', label: 'STOLEN RT', value: 'Caught on Use!', tone: 'good' },
        { id: 'revoke-speed', label: 'FAMILY KILL', value: 'Immediate ✓', tone: 'good' },
        { id: 'verify-p95', label: 'REPLAY RESP', value: '401 + Alert', tone: 'good' },
        { id: 'incident-result', label: 'RESULT', value: 'Family Revoked ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 's7-legit',
          kind: 'client',
          label: 'Legit\nClient',
          pos: POS.s7Legit,
          tone: 'green',
          status: 'healthy',
          badge: { text: '1. RT-1 → RT-2', tone: 'ok' },
          bottomPill: 'rotated first'
        },
        {
          id: 's7-thief',
          kind: 'client',
          label: 'Thief\nReplay',
          pos: POS.s7Thief,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '2. replays RT-1!', tone: 'danger' },
          bottomPill: '401 + alarm!'
        },
        {
          id: 's7-idp',
          kind: 'orchestrator',
          label: 'IdP\nDetector',
          pos: POS.s7Idp,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'REUSE ALARM!', tone: 'danger' },
          bottomPill: 'kills family'
        },
        {
          id: 's7-db',
          kind: 'database',
          label: 'Family\nStore',
          pos: POS.s7Db,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'RT-1 & RT-2 dead', tone: 'ok' },
          bottomPill: 'forced re-login'
        }
      ],
      edges: [
        { id: 'e7-leg-idp', from: 's7-legit', to: 's7-idp', label: '1. RT-1 → RT-2' },
        { id: 'e7-th-idp', from: 's7-thief', to: 's7-idp', style: 'dashed', label: '2. replay RT-1!' },
        { id: 'e7-idp-db', from: 's7-idp', to: 's7-db', label: '3. REVOKE all' }
      ],
      flows: [
        { id: 'f7-leg', edgeIds: ['e7-leg-idp'], kind: 'response', ratePerSec: 0.65 },
        { id: 'f7-th', edgeIds: ['e7-th-idp'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.86, phaseOffset: 0.35 },
        { id: 'f7-kill', edgeIds: ['e7-idp-db'], kind: 'compensate', ratePerSec: 0.8, phaseOffset: 0.65 }
      ]
    },

    // STEP 8 — TECHNIQUE: Instant revoke
    {
      step: 8,
      shortLabel: 'Instant revoke',
      badge: 'TECHNIQUE',
      title: 'Add a tiny Redis JTI denylist (or Phantom Token) for instant bans',
      summary: [
        'For urgent revocations (password reset, account takeover, admin ban), write only the revoked token’s jti to Redis with a TTL matching its remaining short exp (≤ 10 min) — keeping RAM tiny.',
        'Alternatively, the Phantom Token pattern hands clients an opaque reference token that the API Gateway swaps for an internal JWT via cached introspection, never exposing claims externally.'
      ],
      callout: {
        kind: 'tip',
        label: 'Why the denylist stays tiny',
        text: 'You only store explicitly revoked jtis — and each entry auto-expires within 10 minutes. Even 50,000 logouts/hour uses just a few megabytes of Redis RAM.'
      },
      changes: [
        { op: '+', text: 'Redis JTI denylist storing revoked jtis with TTL ≤ 10 min' },
        { op: '+', text: 'API Gateway blocks revoked jtis in ~1 ms before hitting services' },
        { op: '~', text: 'Emergency logout delay: ≤ 10 min → instant (~1 ms)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'blast-radius', label: 'REDIS SIZE', value: 'Tiny (≤10m TTL)', tone: 'good' },
        { id: 'revoke-speed', label: 'REVOCATION', value: 'Instant (~1 ms)', tone: 'good' },
        { id: 'verify-p95', label: 'VERIFY P95', value: '1.6 ms (+Redis)', tone: 'good' },
        { id: 'incident-result', label: 'ALT PATTERN', value: 'Phantom Token', tone: 'neutral' }
      ],
      nodes: [
        {
          id: 's8-client',
          kind: 'client',
          label: 'Banned\nClient',
          pos: POS.sbClient,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'jti: rev-99', tone: 'danger' },
          bottomPill: '401 instant!'
        },
        {
          id: 's8-idp',
          kind: 'orchestrator',
          label: 'IdP\nRevoker',
          pos: POS.sbIdp,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'ban / logout', tone: 'ok' },
          bottomPill: 'writes jti key'
        },
        {
          id: 's8-gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.sbGateway,
          tone: 'green',
          status: 'healthy',
          badge: { text: '401 Denied ✓', tone: 'ok' },
          bottomPill: 'JTI / Phantom'
        },
        {
          id: 's8-redis',
          kind: 'cache',
          label: 'Redis\nJTI Deny',
          pos: POS.sbRedis,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'HIT: rev-99 ✓', tone: 'ok' },
          bottomPill: 'EX 600s (~1ms)'
        },
        {
          id: 's8-api',
          kind: 'server',
          label: 'Backend\nAPIs',
          pos: POS.sbApi,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'protected ✓', tone: 'ok' },
          bottomPill: 'never hit!'
        }
      ],
      edges: [
        { id: 'e8-idp-red', from: 's8-idp', to: 's8-redis', label: 'SET jti EX 600' },
        { id: 'e8-c-gw', from: 's8-client', to: 's8-gateway', label: 'Bearer jti:99' },
        { id: 'e8-gw-red', from: 's8-gateway', to: 's8-redis', style: 'dashed', label: 'EXISTS jti' },
        { id: 'e8-gw-api', from: 's8-gateway', to: 's8-api', style: 'severed', label: '401 Blocked!' }
      ],
      flows: [
        { id: 'f8-set', edgeIds: ['e8-idp-red'], kind: 'event', ratePerSec: 0.65 },
        { id: 'f8-req', edgeIds: ['e8-c-gw'], kind: 'fail', ratePerSec: 0.9, failAtProgress: 0.88, phaseOffset: 0.2 },
        { id: 'f8-hit', edgeIds: ['e8-gw-red'], kind: 'cache-hit', ratePerSec: 0.9, phaseOffset: 0.5 }
      ]
    },

    // STEP 9 — PLAYGROUND: Interactive JWT Lifecycle & Attack Lab
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Interactive Lab: test JWT crypto, TTLs, rotation, and live attacks',
      summary: [
        'Trigger real incidents — Key Rotation, Stolen Refresh Replay, Urgent Logout, and Cross-Service Replay — while toggling RS256+JWKS vs HS256, Access TTL, Refresh Rotation, and the Redis JTI Denylist.',
        'Watch how each defense layer narrows Blast Radius, cuts Revocation Speed, and blocks attacks without breaking p95 verification latency.'
      ],
      callout: {
        kind: 'tip',
        label: 'Production checklist',
        text: 'RS256/ES256 via JWKS · strict alg + iss + aud + exp validation · 5–15 min Access Tokens · hashed Refresh Tokens with Rotation + Reuse Detection · Redis JTI denylist for instant bans.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'blast-radius', label: 'BLAST RADIUS', value: 'Scoped · ≤ 10m', tone: 'good' },
        { id: 'revoke-speed', label: 'REVOCATION SPEED', value: 'Instant (~1 ms)', tone: 'good' },
        { id: 'verify-p95', label: 'VERIFICATION P95', value: '1.6 ms (+Redis)', tone: 'good' },
        { id: 'incident-result', label: 'INCIDENT RESULT', value: 'Hardened ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sb-client',
          kind: 'client',
          label: 'Client\nApp',
          pos: POS.sbClient,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'AT 10m', tone: 'ok' },
          bottomPill: 'RT rotates ✓'
        },
        {
          id: 'sb-idp',
          kind: 'orchestrator',
          label: 'IdP\nJWKS',
          pos: POS.sbIdp,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'RS256 private', tone: 'ok' },
          bottomPill: 'pub via JWKS'
        },
        {
          id: 'sb-gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.sbGateway,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'RS256 + aud ✓', tone: 'ok' },
          bottomPill: '+ Redis JTI'
        },
        {
          id: 'sb-redis',
          kind: 'cache',
          label: 'Redis\nJTI Deny',
          pos: POS.sbRedis,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'ready (~1ms)', tone: 'ok' },
          bottomPill: 'instant revoke'
        },
        {
          id: 'sb-api',
          kind: 'server',
          label: 'Orders\nAPI',
          pos: POS.sbApi,
          tone: 'green',
          status: 'healthy',
          badge: { text: '200 OK ✓', tone: 'ok' },
          bottomPill: 'verified claims'
        }
      ],
      edges: [
        { id: 'e-idp-gw', from: 'sb-idp', to: 'sb-gateway', style: 'dashed', label: 'JWKS' },
        { id: 'e-c-gw', from: 'sb-client', to: 'sb-gateway' },
        { id: 'e-gw-redis', from: 'sb-gateway', to: 'sb-redis', style: 'dashed' },
        { id: 'e-gw-api', from: 'sb-gateway', to: 'sb-api' }
      ],
      flows: [
        { id: 'f-req', edgeIds: ['e-c-gw', 'e-gw-api'], kind: 'request', ratePerSec: 0.9 },
        { id: 'f-jwks', edgeIds: ['e-idp-gw'], kind: 'health', ratePerSec: 0.45, phaseOffset: 0.3 },
        { id: 'f-redis', edgeIds: ['e-gw-redis'], kind: 'cache-hit', ratePerSec: 0.85, phaseOffset: 0.55 }
      ]
    }
  ]
};
