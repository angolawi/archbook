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
// Every simultaneous pair is spaced >= 3.0 grid units apart with safe margins.
const POS = {
  // 4-stage horizontal pipeline (Steps 2, 3, 4, 5, 6, 9)
  caller: { gx: -3.0, gy: 3.4 }, // (-281.6, +9.2)
  gateway: { gx: -1.3, gy: 0.9 }, // (-96.8, -9.2)
  service: { gx: 1.3, gy: -0.9 }, // (+96.8, +9.2)
  store: { gx: 3.0, gy: -3.4 }, // (+281.6, -9.2)
  calloutTop: { gx: -2.9, gy: -2.9 }, // (0, -133.4)

  // Step 1: Castle & Moat perimeter breach + lateral movement
  attackerLeft: { gx: -3.2, gy: 3.2 }, // (-281.6, 0)
  perimeterMid: { gx: -0.8, gy: 0.8 }, // (-70.4, 0)
  vpcTop: { gx: 0.8, gy: -4.2 }, // (+220, -78.2)
  vpcBot: { gx: 4.2, gy: -0.8 }, // (+220, +78.2)

  // Step 7: Webhook HMAC verification (3 wide hops + top card)
  pspLeft: { gx: -3.0, gy: 3.4 }, // (-281.6, +9.2)
  verifierMid: { gx: -0.2, gy: 0.2 }, // (-17.6, 0)
  orderRight: { gx: 2.8, gy: -2.8 }, // (+246.4, 0)

  // Step 8: Secrets Manager & dual-key zero-downtime rotation
  vaultTop: { gx: -2.6, gy: -2.6 }, // (0, -119.6)
  webhookLeft: { gx: -2.3, gy: 3.3 }, // (-246.4, +23.0)
  apiMid: { gx: 0.6, gy: 0.6 }, // (0, +27.6)
  dbRight: { gx: 3.3, gy: -2.3 } // (+246.4, +23.0)
};

function computeApiSecuritySandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const objectAuthz = Boolean(state.objectAuthz ?? true);
  const strictDtos = Boolean(state.strictDtos ?? true);
  const webhookHmac = String(state.webhookHmac ?? 'hmac-ts-const');
  const attack = String(state.attack ?? 'bola-idor');

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];
  let metrics: MetricCardSpec[];

  if (attack === 'bola-idor') {
    if (objectAuthz) {
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'User 101\nAttacker',
          pos: POS.caller,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'GET /inv/9042', tone: 'warn' },
          bottomPill: '403 Forbidden'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'JWT valid ✓', tone: 'ok' },
          bottomPill: 'passes sub=101'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Domain\nService',
          pos: POS.service,
          tone: 'green',
          status: 'healthy',
          badge: { text: '403 Blocked ✓', tone: 'ok' },
          bottomPill: 'tenant+owner'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '0 rows match', tone: 'ok' },
          bottomPill: 'RLS scoped'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', style: 'dashed' }
      ];
      flows = [
        {
          id: 'sb-bola-block',
          edgeIds: ['c-gw', 'gw-svc'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.92
        }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Blocked 403 ✓', tone: 'good' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'API1 · BOLA', tone: 'good' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'None (0 B)', tone: 'good' },
        { id: 'zt-layer', label: 'ZERO-TRUST LAYER', value: 'Domain + Repo', tone: 'good' }
      ];
    } else {
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'User 101\nAttacker',
          pos: POS.caller,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '200 LEAK!', tone: 'danger' },
          bottomPill: 'stole #9042'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'JWT valid ✓', tone: 'warn' },
          bottomPill: 'authn only'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Domain\nService',
          pos: POS.service,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'no owner check!', tone: 'danger' },
          bottomPill: 'findById(9042)'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'owner: u-888!', tone: 'danger' },
          bottomPill: 'leaks row'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', bidirectional: true }
      ];
      flows = [
        { id: 'sb-bola-req', edgeIds: ['c-gw', 'gw-svc', 'svc-db'], kind: 'heavy', ratePerSec: 0.8 },
        { id: 'sb-bola-leak', edgeIds: ['svc-db'], kind: 'fail', ratePerSec: 0.7, phaseOffset: 0.5 }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'BREACH! 200', tone: 'bad' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'API1 · BOLA', tone: 'bad' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'User 888 PII!', tone: 'bad' },
        { id: 'zt-layer', label: 'ZERO-TRUST LAYER', value: 'Gateway only', tone: 'bad' }
      ];
    }
  } else if (attack === 'mass-assign') {
    if (strictDtos) {
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'Attacker\nPATCH',
          pos: POS.caller,
          tone: 'rose',
          status: 'warning',
          badge: { text: '+ role:ADMIN', tone: 'warn' },
          bottomPill: '400 Bad Req'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'JWT valid ✓', tone: 'ok' },
          bottomPill: 'forwards JSON'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Domain\nService',
          pos: POS.service,
          tone: 'green',
          status: 'healthy',
          badge: { text: '400 Rejected ✓', tone: 'ok' },
          bottomPill: '@Valid Record'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'role intact ✓', tone: 'ok' },
          bottomPill: 'entity safe'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', style: 'dashed' }
      ];
      flows = [
        {
          id: 'sb-mass-block',
          edgeIds: ['c-gw', 'gw-svc'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.92
        }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Blocked 400 ✓', tone: 'good' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'API3 · BOPLA', tone: 'good' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'None (DTO)', tone: 'good' },
        { id: 'zt-layer', label: 'ZERO-TRUST LAYER', value: 'DTO Allowlist', tone: 'good' }
      ];
    } else {
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'Attacker\nPATCH',
          pos: POS.caller,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '200 ADMIN!', tone: 'danger' },
          bottomPill: 'got hash too'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'valid JSON', tone: 'warn' },
          bottomPill: 'passes body'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Domain\nService',
          pos: POS.service,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'binds @Entity!', tone: 'danger' },
          bottomPill: 'overwrites role'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'ADMIN saved!', tone: 'danger' },
          bottomPill: 'leaks hash'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', bidirectional: true }
      ];
      flows = [
        { id: 'sb-mass-req', edgeIds: ['c-gw', 'gw-svc', 'svc-db'], kind: 'heavy', ratePerSec: 0.8 },
        { id: 'sb-mass-leak', edgeIds: ['svc-db'], kind: 'fail', ratePerSec: 0.7, phaseOffset: 0.5 }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'BREACH! ADMIN', tone: 'bad' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'API3 · BOPLA', tone: 'bad' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'role + hash!', tone: 'bad' },
        { id: 'zt-layer', label: 'ZERO-TRUST LAYER', value: 'Raw @Entity!', tone: 'bad' }
      ];
    }
  } else if (attack === 'forged-webhook') {
    if (webhookHmac === 'none') {
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'Forged\nWebhook',
          pos: POS.caller,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'fake paid evt', tone: 'danger' },
          bottomPill: 'no secret'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'Webhook\nEdge',
          pos: POS.gateway,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'no HMAC check!', tone: 'danger' },
          bottomPill: 'public route'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Payments\nService',
          pos: POS.service,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'credits order!', tone: 'danger' },
          bottomPill: 'blind trust'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'FRAUD saved!', tone: 'danger' },
          bottomPill: 'fake paid'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store' }
      ];
      flows = [
        { id: 'sb-wh-breach', edgeIds: ['c-gw', 'gw-svc', 'svc-db'], kind: 'heavy', ratePerSec: 0.85 }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'BREACH! Paid', tone: 'bad' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'API2 · Authn', tone: 'bad' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'Fake credit!', tone: 'bad' },
        { id: 'zt-layer', label: 'ZERO-TRUST LAYER', value: 'Unverified!', tone: 'bad' }
      ];
    } else {
      const fullHmac = webhookHmac === 'hmac-ts-const';
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'Forged\nWebhook',
          pos: POS.caller,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'bad signature', tone: 'warn' },
          bottomPill: '401 Unauth'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'Webhook\nVerifier',
          pos: POS.gateway,
          tone: fullHmac ? 'green' : 'amber',
          status: fullHmac ? 'healthy' : 'warning',
          badge: { text: '401 Rejected ✓', tone: 'ok' },
          bottomPill: fullHmac ? 'isEqual() ✓' : 'no replay chk'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Payments\nService',
          pos: POS.service,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'protected ✓', tone: 'ok' },
          bottomPill: 'not reached'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'ledger safe ✓', tone: 'ok' },
          bottomPill: 'unchanged'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service', style: 'dashed' },
        { id: 'svc-db', from: 'service', to: 'store', style: 'dashed' }
      ];
      flows = [
        {
          id: 'sb-wh-block',
          edgeIds: ['c-gw'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.9
        }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Blocked 401 ✓', tone: 'good' },
        {
          id: 'owasp',
          label: 'OWASP CATEGORY',
          value: fullHmac ? 'API2 · Fixed' : 'API2 · Authn',
          tone: fullHmac ? 'good' : 'warn'
        },
        {
          id: 'exposure',
          label: 'DATA EXPOSURE',
          value: fullHmac ? 'None (0 B)' : 'None (bad sig)',
          tone: 'good'
        },
        {
          id: 'zt-layer',
          label: 'ZERO-TRUST LAYER',
          value: fullHmac ? 'Const HMAC+5m' : 'HMAC (no ts!)',
          tone: fullHmac ? 'good' : 'warn'
        }
      ];
    }
  } else {
    // attack === 'replay-webhook'
    if (webhookHmac === 'hmac-ts-const') {
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'Replayed\nWebhook',
          pos: POS.caller,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'valid sig -20m', tone: 'warn' },
          bottomPill: '401 Expired'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'Webhook\nVerifier',
          pos: POS.gateway,
          tone: 'green',
          status: 'healthy',
          badge: { text: '401 Stale t ✓', tone: 'ok' },
          bottomPill: '> 5 min window'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Payments\nService',
          pos: POS.service,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'protected ✓', tone: 'ok' },
          bottomPill: 'no double-pay'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'ledger safe ✓', tone: 'ok' },
          bottomPill: 'unchanged'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service', style: 'dashed' },
        { id: 'svc-db', from: 'service', to: 'store', style: 'dashed' }
      ];
      flows = [
        {
          id: 'sb-replay-block',
          edgeIds: ['c-gw'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.9
        }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Blocked 401 ✓', tone: 'good' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'Replay Guard', tone: 'good' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'None (stale t)', tone: 'good' },
        { id: 'zt-layer', label: 'ZERO-TRUST LAYER', value: 'Const HMAC+5m', tone: 'good' }
      ];
    } else {
      const noHmac = webhookHmac === 'none';
      nodes = [
        {
          id: 'caller',
          kind: 'client',
          label: 'Replayed\nWebhook',
          pos: POS.caller,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'replayed -20m', tone: 'danger' },
          bottomPill: '200 Accepted!'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'Webhook\nVerifier',
          pos: POS.gateway,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: noHmac ? 'no HMAC check!' : 'HMAC ok (old!)', tone: 'danger' },
          bottomPill: 'no ts window!'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Payments\nService',
          pos: POS.service,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 're-processes!', tone: 'danger' },
          bottomPill: 'double credit'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'DUP CREDIT!', tone: 'danger' },
          bottomPill: 'corrupted'
        }
      ];
      edges = [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store' }
      ];
      flows = [
        { id: 'sb-replay-hit', edgeIds: ['c-gw', 'gw-svc', 'svc-db'], kind: 'heavy', ratePerSec: 0.85 }
      ];
      metrics = [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'BREACH! Replay', tone: 'bad' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'Replay Attack', tone: 'bad' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'Double credit!', tone: 'bad' },
        {
          id: 'zt-layer',
          label: 'ZERO-TRUST LAYER',
          value: noHmac ? 'Unverified!' : 'No ts window!',
          tone: 'bad'
        }
      ];
    }
  }

  return { nodes, edges, flows, metrics };
}

export const API_SECURITY_DIAGRAM: LessonDiagramSpec = {
  slug: 'api-security',
  legend: ['request', 'heavy', 'response', 'event', 'health', 'fail'],
  sandbox: {
    hint: 'Pick an API attack vector and toggle Object-Level Authz, Strict DTOs, and Webhook HMAC defenses to see which Zero-Trust layer stops the breach.',
    initialState: {
      attack: 'bola-idor',
      objectAuthz: true,
      strictDtos: true,
      webhookHmac: 'hmac-ts-const'
    },
    controls: [
      {
        id: 'attack',
        kind: 'select',
        label: 'Attack Vector',
        options: [
          { value: 'bola-idor', label: 'BOLA / IDOR (Invoice #9042)' },
          { value: 'mass-assign', label: 'Mass Assignment (role: ADMIN)' },
          { value: 'forged-webhook', label: 'Forged Webhook (Bad Sig)' },
          { value: 'replay-webhook', label: 'Replay Webhook (t = -20m)' }
        ],
        defaultValue: 'bola-idor'
      },
      {
        id: 'objectAuthz',
        kind: 'toggle',
        label: 'Object-Level Authz',
        defaultValue: true
      },
      {
        id: 'strictDtos',
        kind: 'toggle',
        label: 'Strict Immutable DTOs',
        defaultValue: true
      },
      {
        id: 'webhookHmac',
        kind: 'select',
        label: 'Webhook HMAC Mode',
        options: [
          { value: 'none', label: 'None (Public Endpoint)' },
          { value: 'hmac-no-ts', label: 'HMAC Only (No Timestamp)' },
          { value: 'hmac-ts-const', label: 'HMAC + 5m + Const-Time' }
        ],
        defaultValue: 'hmac-ts-const'
      }
    ],
    computeScene: computeApiSecuritySandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Castle & moat
    {
      step: 1,
      shortLabel: 'Castle & moat',
      badge: 'PROBLEM',
      title: 'Perimeter-only security fails the moment one pod or token is breached',
      summary: [
        'Putting a single WAF or API Gateway at the edge and blindly trusting every internal VPC call creates a soft interior.',
        'Once an attacker steals one valid credential or compromises a single pod, they pivot freely across every backend API and database.'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Private VPC subnets and IP allowlists are not authorization — lateral movement happens over "trusted" internal east-west traffic.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'outcome', label: 'INTERNAL AUTH', value: 'None (trust)', tone: 'bad' },
        { id: 'owasp', label: 'BLAST RADIUS', value: 'Full VPC!', tone: 'bad' },
        { id: 'exposure', label: 'LATERAL MOVE', value: 'Unblocked', tone: 'bad' },
        { id: 'zt-layer', label: 'MODEL', value: 'Castle & Moat', tone: 'warn' }
      ],
      nodes: [
        {
          id: 'attacker',
          kind: 'client',
          label: 'Attacker\n/ Stolen',
          pos: POS.attackerLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '1 leaked key', tone: 'danger' },
          bottomPill: 'passes edge'
        },
        {
          id: 'waf',
          kind: 'gateway',
          label: 'Edge WAF\nGateway',
          pos: POS.perimeterMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'single check', tone: 'warn' },
          bottomPill: 'only perimeter'
        },
        {
          id: 'svc-a',
          kind: 'server',
          label: 'Orders\nService',
          pos: POS.vpcTop,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'breached pod', tone: 'danger' },
          bottomPill: 'no internal auth'
        },
        {
          id: 'svc-b',
          kind: 'database',
          label: 'Billing &\nAdmin DB',
          pos: POS.vpcBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'OWNED!', tone: 'danger' },
          bottomPill: 'blind VPC trust'
        }
      ],
      edges: [
        { id: 'att-waf', from: 'attacker', to: 'waf' },
        { id: 'waf-svca', from: 'waf', to: 'svc-a' },
        { id: 'svca-svcb', from: 'svc-a', to: 'svc-b', label: 'lateral pivot' }
      ],
      flows: [
        { id: 's1-breach', edgeIds: ['att-waf', 'waf-svca', 'svca-svcb'], kind: 'fail', ratePerSec: 0.75 },
        { id: 's1-exfil', edgeIds: ['svca-svcb'], kind: 'heavy', ratePerSec: 0.6, phaseOffset: 0.45 }
      ]
    },

    // STEP 2 — SOLUTION: Defense depth
    {
      step: 2,
      shortLabel: 'Defense depth',
      badge: 'SOLUTION',
      title: 'Zero Trust verifies identity, authorization, and schema at every hop',
      summary: [
        'Defense-in-Depth replaces blind VPC trust with independent gates at every boundary: WAF + rate limits at the edge, JWT + mTLS at the gateway, and object-level auth inside each service.',
        'If any single layer is misconfigured or bypassed, downstream hops still verify the caller cryptographically before touching data.'
      ],
      callout: {
        kind: 'insight',
        label: 'Key idea',
        text: 'Zero Trust assumes the network is already hostile — never trust a request just because it arrived from an internal IP or passed the WAF.'
      },
      changes: [
        { op: '+', text: 'Edge WAF + per-client rate limits & schema validation' },
        { op: '+', text: 'API Gateway validates JWT signature + service-to-service mTLS' },
        { op: '+', text: 'Domain Service enforces tenant & object-level authorization' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'outcome', label: 'VERIFY HOPS', value: '3 / 3 layers', tone: 'good' },
        { id: 'owasp', label: 'BLAST RADIUS', value: '1 resource', tone: 'good' },
        { id: 'exposure', label: 'LATERAL MOVE', value: 'Blocked ✓', tone: 'good' },
        { id: 'zt-layer', label: 'MODEL', value: 'Zero Trust', tone: 'good' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'client',
          label: 'Client\nApp',
          pos: POS.caller,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'TLS + JWT', tone: 'ok' },
          bottomPill: 'untrusted net'
        },
        {
          id: 'edge-waf',
          kind: 'load-balancer',
          label: 'Edge WAF\n+ Limit',
          pos: POS.gateway,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'Rate + Schema', tone: 'ok' },
          bottomPill: 'hop 1: edge'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.service,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'JWT + mTLS', tone: 'ok' },
          bottomPill: 'hop 2: authn'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Domain\nService',
          pos: POS.store,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'Object Authz', tone: 'ok' },
          bottomPill: 'hop 3: owner'
        }
      ],
      edges: [
        { id: 'c-waf', from: 'caller', to: 'edge-waf' },
        { id: 'waf-gw', from: 'edge-waf', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' }
      ],
      flows: [
        { id: 's2-zt', edgeIds: ['c-waf', 'waf-gw', 'gw-svc'], kind: 'response', ratePerSec: 0.85 }
      ]
    },

    // STEP 3 — PROBLEM: BOLA / IDOR
    {
      step: 3,
      shortLabel: 'BOLA / IDOR',
      badge: 'PROBLEM',
      title: 'OWASP API #1 (BOLA / IDOR): valid JWT, wrong owner’s invoice',
      summary: [
        'User 101 signs in with a completely valid JWT and calls GET /api/invoices/9042 — an invoice belonging to User 888.',
        'The Gateway verifies the JWT signature and lets the request through, then the controller runs findById(9042) without checking ownership and leaks User 888’s invoice!'
      ],
      callout: {
        kind: 'warn',
        label: 'OWASP API1:2023',
        text: 'Authentication proves who you are (User 101) — it never proves you own invoice #9042. Even random UUIDs are not access control once leaked in logs or URLs.'
      },
      changes: [
        { op: '~', text: 'Gateway validates JWT (sub=user-101) and forwards call' },
        { op: '-', text: 'Service queries findById(9042) with zero owner/tenant check' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'outcome', label: 'API RESULT', value: '200 LEAK!', tone: 'bad' },
        { id: 'owasp', label: 'OWASP API', value: 'API1 · BOLA', tone: 'bad' },
        { id: 'exposure', label: 'DATA EXPOSED', value: 'User 888 PII', tone: 'bad' },
        { id: 'zt-layer', label: 'AUTHZ CHECK', value: 'Missing!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'client',
          label: 'User 101\nAttacker',
          pos: POS.caller,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'GET /inv/9042', tone: 'danger' },
          bottomPill: 'valid JWT!'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'JWT valid ✓', tone: 'warn' },
          bottomPill: 'authn only'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Invoice\nAPI',
          pos: POS.service,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'no owner check!', tone: 'danger' },
          bottomPill: 'findById(9042)'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Invoices\nDB',
          pos: POS.store,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'owner: u-888!', tone: 'danger' },
          bottomPill: 'leaks row'
        },
        {
          id: 'bola-card',
          kind: 'callout-card',
          label: 'BOLA / IDOR Leak',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'JWT claim: sub = user-101' },
            { text: 'Row #9042: owner = user-888' },
            { text: '200 OK leaks User 888 invoice!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', bidirectional: true }
      ],
      flows: [
        { id: 's3-req', edgeIds: ['c-gw', 'gw-svc', 'svc-db'], kind: 'heavy', ratePerSec: 0.75 },
        { id: 's3-leak', edgeIds: ['svc-db'], kind: 'fail', ratePerSec: 0.65, phaseOffset: 0.5 }
      ]
    },

    // STEP 4 — SOLUTION: Object authz
    {
      step: 4,
      shortLabel: 'Object authz',
      badge: 'SOLUTION',
      title: 'Enforce tenant + owner scoping inside the domain and repository',
      summary: [
        'Extract tenantId and sub from the verified JWT SecurityContext — never from client parameters — and scope the query: findByIdAndTenantIdAndOwnerId(id, tenant, sub).',
        'Unauthorized IDs never leave the database and fail closed with HTTP 403 or 404, stopping BOLA without relying on unguessable UUIDs.'
      ],
      callout: {
        kind: 'tip',
        label: 'Best practice',
        text: 'Push tenant and owner predicates all the way into your repository query (or Postgres RLS) so a single forgotten controller check cannot leak cross-tenant rows.'
      },
      changes: [
        { op: '+', text: 'Scoped repository query: WHERE id=? AND tenant_id=? AND owner_id=?' },
        { op: '~', text: 'Unauthorized invoice lookup blocked with HTTP 403 / 404' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'outcome', label: 'API RESULT', value: '403 Blocked ✓', tone: 'good' },
        { id: 'owasp', label: 'OWASP API', value: 'API1 · Fixed', tone: 'good' },
        { id: 'exposure', label: 'DATA EXPOSED', value: 'None (0 B)', tone: 'good' },
        { id: 'zt-layer', label: 'AUTHZ CHECK', value: 'Repo + Domain', tone: 'good' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'client',
          label: 'User 101\nAttacker',
          pos: POS.caller,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'GET /inv/9042', tone: 'warn' },
          bottomPill: '403 Forbidden'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'JWT valid ✓', tone: 'ok' },
          bottomPill: 'passes sub=101'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Invoice\nAPI',
          pos: POS.service,
          tone: 'green',
          status: 'healthy',
          badge: { text: '403 Blocked ✓', tone: 'ok' },
          bottomPill: 'tenant+owner'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Invoices\nDB',
          pos: POS.store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '0 rows match', tone: 'ok' },
          bottomPill: 'RLS scoped'
        }
      ],
      edges: [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', style: 'dashed' }
      ],
      flows: [
        {
          id: 's4-block',
          edgeIds: ['c-gw', 'gw-svc'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.92
        }
      ]
    },

    // STEP 5 — PROBLEM: Mass assign
    {
      step: 5,
      shortLabel: 'Mass assign',
      badge: 'PROBLEM',
      title: 'Binding HTTP JSON into JPA entities causes Mass Assignment & leaks',
      summary: [
        'Accepting a JPA @Entity directly as @RequestBody lets an attacker inject extra keys like "role": "ADMIN" or "approved": true straight into the database.',
        'Serializing that same @Entity back out creates Excessive Data Exposure — leaking passwordHash, internal flags, and audit metadata to every caller.'
      ],
      callout: {
        kind: 'warn',
        label: 'OWASP API3:2023',
        text: 'Broken Object Property Level Authorization covers both Mass Assignment on writes and Excessive Data Exposure on reads — never reuse persistence entities as HTTP payloads.'
      },
      changes: [
        { op: '-', text: 'Raw JSON body bound straight into JPA @Entity fields' },
        { op: '-', text: 'Response serializes internal columns (role, passwordHash)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'outcome', label: 'MUTATION', value: 'role=ADMIN!', tone: 'bad' },
        { id: 'owasp', label: 'OWASP API', value: 'API3 · BOPLA', tone: 'bad' },
        { id: 'exposure', label: 'RESPONSE LEAK', value: 'passwordHash!', tone: 'bad' },
        { id: 'zt-layer', label: 'CONTRACT', value: 'Raw @Entity', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'client',
          label: 'Attacker\nPATCH',
          pos: POS.caller,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '+ role:ADMIN', tone: 'danger' },
          bottomPill: 'extra JSON key'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'valid JSON', tone: 'warn' },
          bottomPill: 'passes body'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Users\nAPI',
          pos: POS.service,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'binds @Entity!', tone: 'danger' },
          bottomPill: 'overwrites role'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Users\nDB',
          pos: POS.store,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'ADMIN saved!', tone: 'danger' },
          bottomPill: 'leaks hash'
        },
        {
          id: 'mass-card',
          kind: 'callout-card',
          label: 'Mass Assignment Payload',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'Sent: {"name":"Bob","role":"ADMIN"}' },
            { text: 'JPA @Entity binds both columns!' },
            { text: 'Reply leaks: passwordHash, isStaff', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', bidirectional: true }
      ],
      flows: [
        { id: 's5-bind', edgeIds: ['c-gw', 'gw-svc', 'svc-db'], kind: 'heavy', ratePerSec: 0.75 },
        { id: 's5-leak', edgeIds: ['svc-db'], kind: 'fail', ratePerSec: 0.65, phaseOffset: 0.45 }
      ]
    },

    // STEP 6 — SOLUTION: Strict DTOs
    {
      step: 6,
      shortLabel: 'Strict DTOs',
      badge: 'SOLUTION',
      title: 'Immutable Java Records + Bean Validation enforce strict allowlists',
      summary: [
        'Use explicit Java records (CreateOrderRequest / OrderResponse) annotated with @Valid, @NotBlank, and @Positive so every endpoint only accepts and returns an allowlisted schema.',
        'Unknown properties like "role" fail fast with HTTP 400 at deserialization, completely decoupling HTTP contracts from JPA entities.'
      ],
      callout: {
        kind: 'tip',
        label: 'Strict allowlist',
        text: 'Enable spring.jackson.deserialization.fail-on-unknown-properties=true so injected fields trigger 400 Bad Request immediately instead of being silently dropped.'
      },
      changes: [
        { op: '+', text: 'Immutable Request/Response Java records decoupled from @Entity' },
        { op: '+', text: '@Valid Bean Validation + strict unknown-field rejection (400)' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'outcome', label: 'EXTRA FIELD', value: '400 Rejected ✓', tone: 'good' },
        { id: 'owasp', label: 'OWASP API', value: 'API3 · Fixed', tone: 'good' },
        { id: 'exposure', label: 'RESPONSE LEAK', value: 'None (DTO)', tone: 'good' },
        { id: 'zt-layer', label: 'CONTRACT', value: 'Strict Records', tone: 'good' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'client',
          label: 'Client /\nAttacker',
          pos: POS.caller,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '+ role:ADMIN', tone: 'warn' },
          bottomPill: '400 Bad Req'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'OpenAPI check', tone: 'ok' },
          bottomPill: 'size + schema'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Strict DTO\nMapper',
          pos: POS.service,
          tone: 'green',
          status: 'healthy',
          badge: { text: '400 Rejected ✓', tone: 'ok' },
          bottomPill: '@Valid Record'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Users\nDB',
          pos: POS.store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'role intact ✓', tone: 'ok' },
          bottomPill: 'isolated entity'
        }
      ],
      edges: [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', style: 'dashed' }
      ],
      flows: [
        {
          id: 's6-reject',
          edgeIds: ['c-gw', 'gw-svc'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.9
        }
      ]
    },

    // STEP 7 — TECHNIQUE: Webhook HMAC
    {
      step: 7,
      shortLabel: 'Webhook HMAC',
      badge: 'TECHNIQUE',
      title: 'Verify inbound webhooks with constant-time HMAC-SHA256 + 5m window',
      summary: [
        'Inbound webhooks from Stripe or a Pix PSP arrive over the public internet without a user JWT. Compute HMAC-SHA256 over timestamp + "." + rawBody and compare in constant time with MessageDigest.isEqual.',
        'Reject timestamps older than 5 minutes (plus deduplicate event IDs) so captured valid requests cannot be replayed later to credit an order twice.'
      ],
      callout: {
        kind: 'warn',
        label: 'Never use String.equals()',
        text: 'Standard string equality short-circuits on the first mismatched byte, creating a timing side channel. Always hash the exact raw request bytes before JSON parsing.'
      },
      changes: [
        { op: '+', text: 'Raw-body HMAC-SHA256 verified with MessageDigest.isEqual' },
        { op: '+', text: '±5 min timestamp tolerance + event ID dedup block replays' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'outcome', label: 'FORGED CALL', value: '401 Rejected ✓', tone: 'good' },
        { id: 'owasp', label: 'TIMING LEAK', value: 'Constant-time', tone: 'good' },
        { id: 'exposure', label: 'REPLAY GUARD', value: '≤ 5 min + ID', tone: 'good' },
        { id: 'zt-layer', label: 'AUTH PROOF', value: 'HMAC-SHA256', tone: 'good' }
      ],
      nodes: [
        {
          id: 'psp',
          kind: 'client',
          label: 'Stripe /\nPix PSP',
          pos: POS.pspLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'X-Sig + t=now', tone: 'ok' },
          bottomPill: 'raw bytes'
        },
        {
          id: 'verifier',
          kind: 'gateway',
          label: 'Webhook\nVerifier',
          pos: POS.verifierMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'HMAC + ≤5m ✓', tone: 'ok' },
          bottomPill: 'isEqual()'
        },
        {
          id: 'order-svc',
          kind: 'server',
          label: 'Payments\nLedger',
          pos: POS.orderRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'idempotent ✓', tone: 'ok' },
          bottomPill: 'event dedup'
        },
        {
          id: 'hmac-card',
          kind: 'callout-card',
          label: 'Webhook Verification',
          pos: POS.calloutTop,
          cardLines: [
            { text: 'sig = HMAC_SHA256(secret, t + "." + raw)' },
            { text: 'MessageDigest.isEqual(sig, header)' },
            { text: 'Reject if |now - t| > 300s (replay!)', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'psp-ver', from: 'psp', to: 'verifier', label: 't + rawBody' },
        { id: 'ver-ord', from: 'verifier', to: 'order-svc', label: 'verified event' }
      ],
      flows: [
        { id: 's7-valid', edgeIds: ['psp-ver', 'ver-ord'], kind: 'event', ratePerSec: 0.75 },
        {
          id: 's7-replay',
          edgeIds: ['psp-ver'],
          kind: 'fail',
          ratePerSec: 0.55,
          failAtProgress: 0.9,
          phaseOffset: 0.5
        }
      ]
    },

    // STEP 8 — TECHNIQUE: Secret rotate
    {
      step: 8,
      shortLabel: 'Secret rotate',
      badge: 'TECHNIQUE',
      title: 'Zero-downtime secret rotation with dual keys & short-lived leases',
      summary: [
        'Static DB passwords and webhook secrets in .env files or Git inevitably leak and cause outages when rotated manually.',
        'Store secrets in Vault / AWS Secrets Manager: accept both current + previous webhook keys during rollover and issue dynamic short-lived DB leases.'
      ],
      callout: {
        kind: 'insight',
        label: 'Dual-key grace window',
        text: 'Rotate with zero 401s: (1) load key_v2 alongside key_v1 on your API, (2) switch the PSP to sign with key_v2, (3) expire key_v1 after the grace window.'
      },
      changes: [
        { op: '+', text: 'Secrets Manager (Vault / AWS SM) replaces static .env files' },
        { op: '+', text: 'Dual-key HMAC verification (v1+v2) & dynamic short DB leases' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'outcome', label: 'DOWNTIME', value: '0 ms rollover', tone: 'good' },
        { id: 'owasp', label: 'SECRET TTL', value: 'Dynamic lease', tone: 'good' },
        { id: 'exposure', label: 'GIT / .ENV', value: 'Zero secrets', tone: 'good' },
        { id: 'zt-layer', label: 'ROTATION', value: 'Dual-key v1+v2', tone: 'good' }
      ],
      nodes: [
        {
          id: 'vault',
          kind: 'orchestrator',
          label: 'Vault /\nAWS SM',
          pos: POS.vaultTop,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'auto-rotate ✓', tone: 'ok' },
          bottomPill: 'dynamic TTL'
        },
        {
          id: 'psp',
          kind: 'client',
          label: 'PSP /\nPartner',
          pos: POS.webhookLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'signing v2', tone: 'ok' },
          bottomPill: 'in-flight v1'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Domain\nAPI',
          pos: POS.apiMid,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'accepts v1+v2', tone: 'ok' },
          bottomPill: 'zero 401s'
        },
        {
          id: 'db',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.dbRight,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '1h DB lease', tone: 'ok' },
          bottomPill: 'no static pwd'
        }
      ],
      edges: [
        { id: 'vault-api', from: 'vault', to: 'api', style: 'dashed' },
        { id: 'vault-db', from: 'vault', to: 'db', style: 'dashed', label: 'short lease' },
        { id: 'psp-api', from: 'psp', to: 'api', label: 'HMAC v1/v2' },
        { id: 'api-db', from: 'api', to: 'db', bidirectional: true, label: 'mTLS + lease' }
      ],
      flows: [
        { id: 's8-lease', edgeIds: ['vault-api'], kind: 'health', ratePerSec: 0.65 },
        { id: 's8-db-lease', edgeIds: ['vault-db'], kind: 'health', ratePerSec: 0.65, phaseOffset: 0.35 },
        { id: 's8-req', edgeIds: ['psp-api', 'api-db'], kind: 'response', ratePerSec: 0.85, phaseOffset: 0.2 }
      ]
    },

    // STEP 9 — PLAYGROUND: Sandbox
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: launch live API attacks against your Zero-Trust defenses',
      summary: [
        'Choose an attack vector (BOLA/IDOR, Mass Assignment, Forged Webhook, or Replay Attack) and toggle Object-Level Authz, Strict DTOs, and Webhook HMAC modes.',
        'Watch which exact Zero-Trust layer stops each attack — and see how disabling one domain defense turns a valid gateway request into a breach.'
      ],
      callout: {
        kind: 'tip',
        label: 'Recap checklist',
        text: 'Verify at every hop · scope queries by (id, tenantId, ownerId) · bind immutable DTO records, never JPA @Entities · verify raw-body constant-time HMAC + 5m window · rotate secrets with dual keys.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Blocked 403 ✓', tone: 'good' },
        { id: 'owasp', label: 'OWASP CATEGORY', value: 'API1 · BOLA', tone: 'good' },
        { id: 'exposure', label: 'DATA EXPOSURE', value: 'None (0 B)', tone: 'good' },
        { id: 'zt-layer', label: 'ZERO-TRUST LAYER', value: 'Domain + Repo', tone: 'good' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'client',
          label: 'User 101\nAttacker',
          pos: POS.caller,
          tone: 'rose',
          status: 'warning',
          badge: { text: 'GET /inv/9042', tone: 'warn' },
          bottomPill: '403 Forbidden'
        },
        {
          id: 'gateway',
          kind: 'gateway',
          label: 'API\nGateway',
          pos: POS.gateway,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'JWT valid ✓', tone: 'ok' },
          bottomPill: 'passes sub=101'
        },
        {
          id: 'service',
          kind: 'server',
          label: 'Domain\nService',
          pos: POS.service,
          tone: 'green',
          status: 'healthy',
          badge: { text: '403 Blocked ✓', tone: 'ok' },
          bottomPill: 'tenant+owner'
        },
        {
          id: 'store',
          kind: 'database',
          label: 'Postgres\nDB',
          pos: POS.store,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '0 rows match', tone: 'ok' },
          bottomPill: 'RLS scoped'
        }
      ],
      edges: [
        { id: 'c-gw', from: 'caller', to: 'gateway' },
        { id: 'gw-svc', from: 'gateway', to: 'service' },
        { id: 'svc-db', from: 'service', to: 'store', style: 'dashed' }
      ],
      flows: [
        {
          id: 'sb-bola-block',
          edgeIds: ['c-gw', 'gw-svc'],
          kind: 'fail',
          ratePerSec: 0.85,
          failAtProgress: 0.92
        }
      ]
    }
  ]
};
