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
// Every simultaneous node pair is spaced >= 3.9 grid units apart with clean badge/pill margins.
const POS = {
  // 3-node horizontal line (Step 1, Step 7, Step 8, Step 9)
  leftMid: { gx: -2.9, gy: 2.9 }, // (-255.2, 0)
  center: { gx: 0, gy: 0 }, // (0, 0)
  rightMid: { gx: 2.9, gy: -2.9 }, // (+255.2, 0)

  // Symmetric 4-role quad (Steps 2, 3, 4, 5, 6, 10)
  topLeft: { gx: -4.5, gy: 0.3 }, // (-211.2, -96.6)
  topRight: { gx: 0.3, gy: -4.5 }, // (+211.2, -96.6)
  botLeft: { gx: -0.3, gy: 4.5 }, // (-211.2, +96.6)
  botRight: { gx: 4.5, gy: -0.3 }, // (+211.2, +96.6)

  // Centered top/bottom callouts and diamond apexes
  topApex: { gx: -2.3, gy: -2.3 }, // (0, -105.8)
  topCallout: { gx: -2.8, gy: -2.8 }, // (0, -128.8)
  botCallout: { gx: 2.3, gy: 2.3 } // (0, +105.8)
};

function makeOwner(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'owner',
    kind: 'users',
    label: 'User',
    pos: POS.topLeft,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeIdp(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'idp',
    kind: 'gateway',
    label: 'Auth\nServer',
    pos: POS.topRight,
    tone: 'violet',
    status: 'healthy',
    ...overrides
  };
}

function makeClient(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'client',
    kind: 'client',
    label: 'Client\nApp',
    pos: POS.botLeft,
    tone: 'blue',
    status: 'healthy',
    ...overrides
  };
}

function makeApi(overrides: Partial<DiagramNodeSpec> = {}): DiagramNodeSpec {
  return {
    id: 'resource-api',
    kind: 'server',
    label: 'Resource\nAPI',
    pos: POS.botRight,
    tone: 'teal',
    status: 'healthy',
    ...overrides
  };
}

function computeOAuthSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const flow = String(state.flow ?? 'auth-code-pkce');
  const pkceEnabled = Boolean(state.pkceEnabled ?? true);
  const attack = String(state.attack ?? 'none');

  let nodes: DiagramNodeSpec[];
  let edges: DiagramEdgeSpec[];
  let flows: PacketFlowSpec[];
  let metrics: MetricCardSpec[];

  // 1. CLIENT CREDENTIALS (M2M — no browser, no redirect, no ID token)
  if (flow === 'client-credentials') {
    const outcomeText =
      attack === 'code-interception'
        ? 'N/A (No Redirect)'
        : attack === 'xss-token-theft'
          ? 'N/A (No Browser)'
          : attack === 'id-token-misuse'
            ? 'N/A (No ID Token)'
            : 'No Active Attack';

    nodes = [
      {
        id: 'worker',
        kind: 'orchestrator',
        label: 'Zeebe\nWorker',
        pos: POS.leftMid,
        tone: 'blue',
        status: 'healthy',
        badge: { text: 'M2M client', tone: 'ok' },
        bottomPill: 'no end-user'
      },
      makeIdp({
        pos: POS.topApex,
        badge: { text: 'issues M2M JWT', tone: 'ok' },
        bottomPill: 'billing:write'
      }),
      makeApi({
        label: 'Billing\nAPI',
        pos: POS.rightMid,
        badge: { text: '200 OK', tone: 'ok' },
        bottomPill: 'aud + scope ✓'
      })
    ];

    edges = [
      { id: 'w-idp', from: 'worker', to: 'idp', bidirectional: true, label: 'client_credentials' },
      { id: 'w-api', from: 'worker', to: 'resource-api', bidirectional: true, label: 'Bearer (scoped)' },
      { id: 'idp-api', from: 'idp', to: 'resource-api', style: 'dashed', label: 'JWKS trust' }
    ];

    flows = [
      { id: 'sb-m2m-tok', edgeIds: ['w-idp'], kind: 'request', ratePerSec: 0.7 },
      { id: 'sb-m2m-api', edgeIds: ['w-api'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.35 }
    ];

    metrics = [
      { id: 'posture', label: 'SECURITY POSTURE', value: 'Protected ✓', tone: 'good' },
      { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Server-Only ✓', tone: 'good' },
      { id: 'boundary', label: 'AUTH BOUNDARY', value: 'M2M Scoped', tone: 'good' },
      { id: 'outcome', label: 'ATTACK OUTCOME', value: outcomeText, tone: 'good' }
    ];

    return { nodes, edges, flows, metrics };
  }

  // 2. BFF + HTTPONLY COOKIE (tokens kept server-side; browser only gets HttpOnly cookie)
  if (flow === 'bff-cookie') {
    const isCodeAttack = attack === 'code-interception';
    const isXssAttack = attack === 'xss-token-theft';
    const isIdMisuse = attack === 'id-token-misuse';

    const outcomeText = isCodeAttack
      ? pkceEnabled
        ? '400 Secret + PKCE'
        : '401 Secret Needed'
      : isXssAttack
        ? 'XSS Token Blocked ✓'
        : isIdMisuse
          ? 'BFF Enforces Token'
          : 'No Active Attack';

    nodes = [
      makeClient({
        pos: POS.leftMid,
        tone: isXssAttack ? 'amber' : 'blue',
        status: isXssAttack ? 'warning' : 'healthy',
        badge: { text: isXssAttack ? 'XSS: 0 tokens ✓' : '0 tokens in JS ✓', tone: 'ok' },
        bottomPill: 'HttpOnly Cookie'
      }),
      {
        id: 'bff',
        kind: 'gateway',
        label: 'Web\nBFF',
        pos: POS.center,
        tone: 'green',
        status: 'healthy',
        badge: { text: isIdMisuse ? 'sends Access only' : 'token vault', tone: 'ok' },
        bottomPill: 'SameSite=Lax'
      },
      makeIdp({
        pos: POS.topRight,
        badge: {
          text: isCodeAttack ? (pkceEnabled ? 'secret + PKCE ✓' : 'secret checked ✓') : 'confidential BFF',
          tone: 'ok'
        },
        bottomPill: pkceEnabled ? 'Auth Code + PKCE' : 'Auth Code + Secret'
      }),
      makeApi({
        pos: POS.botRight,
        badge: { text: '200 OK', tone: 'ok' },
        bottomPill: 'Bearer from BFF'
      })
    ];

    edges = [
      { id: 'br-bff', from: 'client', to: 'bff', bidirectional: true, label: 'HttpOnly cookie' },
      { id: 'bff-idp', from: 'bff', to: 'idp', bidirectional: true, label: 'back-channel TLS' },
      { id: 'bff-api', from: 'bff', to: 'resource-api', bidirectional: true, label: 'Access Token' }
    ];

    flows = [
      { id: 'sb-bff-in', edgeIds: ['br-bff', 'bff-api'], kind: 'response', ratePerSec: 0.9 },
      { id: 'sb-bff-idp', edgeIds: ['bff-idp'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0.4 }
    ];

    metrics = [
      { id: 'posture', label: 'SECURITY POSTURE', value: 'Protected ✓', tone: 'good' },
      { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Server-Only ✓', tone: 'good' },
      { id: 'boundary', label: 'AUTH BOUNDARY', value: 'BFF + HttpOnly', tone: 'good' },
      { id: 'outcome', label: 'ATTACK OUTCOME', value: outcomeText, tone: 'good' }
    ];

    return { nodes, edges, flows, metrics };
  }

  // 3. IMPLICIT LEGACY (token leaked directly in browser URL #fragment)
  if (flow === 'implicit-legacy') {
    if (attack === 'xss-token-theft') {
      nodes = [
        makeClient({
          pos: POS.topLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: '#access_token=...', tone: 'danger' },
          bottomPill: 'SPA (URL leak)'
        }),
        makeIdp({
          pos: POS.topRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'implicit grant!', tone: 'danger' },
          bottomPill: 'deprecated!'
        }),
        {
          id: 'attacker',
          kind: 'server',
          label: 'XSS\nScript',
          pos: POS.botLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'reads URL/DOM!', tone: 'danger' },
          bottomPill: 'exfiltrates token'
        },
        makeApi({
          pos: POS.botRight,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'breached!', tone: 'danger' },
          bottomPill: 'stolen bearer'
        })
      ];

      edges = [
        { id: 'idp-spa', from: 'idp', to: 'client', label: '302 #access_token' },
        { id: 'spa-att', from: 'client', to: 'attacker', style: 'dashed', label: 'XSS read!' },
        { id: 'att-api', from: 'attacker', to: 'resource-api', label: 'replayed token' }
      ];

      flows = [
        { id: 'sb-imp-1', edgeIds: ['idp-spa'], kind: 'heavy', ratePerSec: 0.8 },
        { id: 'sb-imp-2', edgeIds: ['spa-att', 'att-api'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.3 }
      ];

      metrics = [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Compromised!', tone: 'bad' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'URL Leak!', tone: 'bad' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'URL #fragment', tone: 'bad' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Token Exfiltrated!', tone: 'bad' }
      ];

      return { nodes, edges, flows, metrics };
    }

    if (attack === 'code-interception') {
      nodes = [
        makeClient({
          pos: POS.topLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'raw token in URL!', tone: 'danger' },
          bottomPill: 'SPA / Mobile'
        }),
        makeIdp({
          pos: POS.topRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no code step!', tone: 'danger' },
          bottomPill: 'deprecated!'
        }),
        makeApi({
          pos: POS.botLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'breached!', tone: 'danger' },
          bottomPill: 'accepts theft'
        }),
        {
          id: 'attacker',
          kind: 'server',
          label: 'Rogue\nApp',
          pos: POS.botRight,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'sniffs #token!', tone: 'danger' },
          bottomPill: 'instant access'
        }
      ];

      edges = [
        { id: 'idp-spa', from: 'idp', to: 'client', label: '302 #access_token' },
        { id: 'idp-att', from: 'idp', to: 'attacker', style: 'dashed', label: 'redirect sniffed!' },
        { id: 'att-api', from: 'attacker', to: 'resource-api', label: 'stolen bearer' }
      ];

      flows = [
        { id: 'sb-imp-c1', edgeIds: ['idp-spa'], kind: 'heavy', ratePerSec: 0.7 },
        { id: 'sb-imp-c2', edgeIds: ['idp-att', 'att-api'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.25 }
      ];

      metrics = [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Compromised!', tone: 'bad' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'URL Leak!', tone: 'bad' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'URL #fragment', tone: 'bad' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Token in Redirect!', tone: 'bad' }
      ];

      return { nodes, edges, flows, metrics };
    }

    if (attack === 'id-token-misuse') {
      nodes = [
        makeClient({
          pos: POS.leftMid,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'sends ID Token!', tone: 'danger' },
          bottomPill: 'SPA (URL leak)'
        }),
        makeIdp({
          pos: POS.topApex,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'implicit grant!', tone: 'danger' },
          bottomPill: 'deprecated!'
        }),
        makeApi({
          pos: POS.rightMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: '401 Wrong aud!', tone: 'danger' },
          bottomPill: 'rejects ID Token'
        })
      ];

      edges = [
        { id: 'idp-spa', from: 'idp', to: 'client', label: '302 #id_token' },
        { id: 'spa-api', from: 'client', to: 'resource-api', style: 'dashed', label: 'Bearer id_token → 401' }
      ];

      flows = [
        { id: 'sb-imp-id1', edgeIds: ['idp-spa'], kind: 'heavy', ratePerSec: 0.75 },
        { id: 'sb-imp-id2', edgeIds: ['spa-api'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.86, phaseOffset: 0.35 }
      ];

      metrics = [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Compromised!', tone: 'bad' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'URL Leak!', tone: 'bad' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'URL #fragment', tone: 'bad' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'URL Leak + 401', tone: 'bad' }
      ];

      return { nodes, edges, flows, metrics };
    }

    // Implicit + None (still deprecated and leaks into browser history/Referrer)
    nodes = [
      makeOwner({
        tone: 'amber',
        status: 'warning',
        badge: { text: '#access_token=...', tone: 'danger' },
        bottomPill: 'Browser History'
      }),
      makeIdp({
        tone: 'amber',
        status: 'warning',
        badge: { text: 'response_type=token', tone: 'danger' },
        bottomPill: 'deprecated!'
      }),
      makeClient({
        tone: 'amber',
        status: 'warning',
        badge: { text: 'token in URL!', tone: 'danger' },
        bottomPill: 'SPA Client'
      }),
      makeApi({
        badge: { text: 'accepts bearer', tone: 'warn' },
        bottomPill: 'no proof of client'
      })
    ];

    edges = [
      { id: 'idp-owner', from: 'idp', to: 'owner', label: '302 #access_token' },
      { id: 'owner-spa', from: 'owner', to: 'client' },
      { id: 'spa-api', from: 'client', to: 'resource-api', bidirectional: true, label: 'Bearer token' }
    ];

    flows = [
      { id: 'sb-imp-n1', edgeIds: ['idp-owner', 'owner-spa'], kind: 'heavy', ratePerSec: 0.8 },
      { id: 'sb-imp-n2', edgeIds: ['spa-api'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.4 }
    ];

    metrics = [
      { id: 'posture', label: 'SECURITY POSTURE', value: 'Deprecated!', tone: 'bad' },
      { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'URL Leak!', tone: 'bad' },
      { id: 'boundary', label: 'AUTH BOUNDARY', value: 'URL #fragment', tone: 'bad' },
      { id: 'outcome', label: 'ATTACK OUTCOME', value: 'URL History Risk', tone: 'warn' }
    ];

    return { nodes, edges, flows, metrics };
  }

  // 4. AUTH CODE (SPA / Mobile) — PKCE toggle directly controls Code Interception outcome!
  if (attack === 'code-interception') {
    if (pkceEnabled) {
      nodes = [
        makeClient({
          pos: POS.topLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'keeps verifier ✓', tone: 'ok' },
          bottomPill: 'SPA / Mobile'
        }),
        makeIdp({
          pos: POS.topRight,
          badge: { text: 'SHA256(v) == ch ✓', tone: 'ok' },
          bottomPill: 'RFC 7636 PKCE'
        }),
        makeApi({
          pos: POS.botLeft,
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'valid bearer only'
        }),
        {
          id: 'attacker',
          kind: 'server',
          label: 'Rogue\nApp',
          pos: POS.botRight,
          tone: 'stone',
          status: 'down',
          badge: { text: '400 Rejected!', tone: 'ok' },
          bottomPill: 'no verifier'
        }
      ];

      edges = [
        { id: 'spa-idp', from: 'client', to: 'idp', bidirectional: true, label: 'code + verifier' },
        { id: 'spa-api', from: 'client', to: 'resource-api', bidirectional: true, label: 'Access Token' },
        { id: 'att-idp', from: 'attacker', to: 'idp', style: 'severed', label: 'stolen code (400)' }
      ];

      flows = [
        { id: 'sb-ac-ok1', edgeIds: ['spa-idp'], kind: 'response', ratePerSec: 0.85 },
        { id: 'sb-ac-ok2', edgeIds: ['spa-api'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 'sb-ac-blk', edgeIds: ['att-idp'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.8, phaseOffset: 0.55 }
      ];

      metrics = [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Protected ✓', tone: 'good' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'warn' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'Code + PKCE', tone: 'good' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: '400 Blocked (PKCE)', tone: 'good' }
      ];
    } else {
      nodes = [
        makeClient({
          pos: POS.topLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no PKCE!', tone: 'danger' },
          bottomPill: 'SPA / Mobile'
        }),
        makeIdp({
          pos: POS.topRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'issues to thief!', tone: 'danger' },
          bottomPill: 'unbound code'
        }),
        makeApi({
          pos: POS.botLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'breached!', tone: 'danger' },
          bottomPill: 'stolen bearer'
        }),
        {
          id: 'attacker',
          kind: 'server',
          label: 'Rogue\nApp',
          pos: POS.botRight,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'exchanges code!', tone: 'danger' },
          bottomPill: 'wins Access Token'
        }
      ];

      edges = [
        { id: 'spa-idp', from: 'client', to: 'idp', style: 'dashed', label: 'redirect ?code' },
        { id: 'att-idp', from: 'attacker', to: 'idp', bidirectional: true, label: 'hijacked code → token' },
        { id: 'att-api', from: 'attacker', to: 'resource-api', label: 'replayed token' }
      ];

      flows = [
        { id: 'sb-ac-bad1', edgeIds: ['spa-idp'], kind: 'heavy', ratePerSec: 0.65 },
        { id: 'sb-ac-bad2', edgeIds: ['att-idp'], kind: 'fail', ratePerSec: 0.85, phaseOffset: 0.25 },
        { id: 'sb-ac-bad3', edgeIds: ['att-api'], kind: 'fail', ratePerSec: 0.85, phaseOffset: 0.55 }
      ];

      metrics = [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Compromised!', tone: 'bad' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'warn' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'Code (No PKCE!)', tone: 'bad' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Code Hijacked!', tone: 'bad' }
      ];
    }

    return { nodes, edges, flows, metrics };
  }

  if (attack === 'xss-token-theft') {
    nodes = [
      makeClient({
        pos: POS.topLeft,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'token in JS!', tone: 'danger' },
        bottomPill: 'Browser SPA'
      }),
      makeIdp({
        pos: POS.topRight,
        badge: { text: pkceEnabled ? 'PKCE ok' : 'no PKCE', tone: pkceEnabled ? 'ok' : 'warn' },
        bottomPill: 'cannot stop XSS'
      }),
      {
        id: 'attacker',
        kind: 'server',
        label: 'XSS\nScript',
        pos: POS.botLeft,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'steals JS token!', tone: 'danger' },
        bottomPill: 'needs BFF cookie'
      },
      makeApi({
        pos: POS.botRight,
        tone: 'rose',
        status: 'overloaded',
        badge: { text: 'breached!', tone: 'danger' },
        bottomPill: 'stolen bearer'
      })
    ];

    edges = [
      { id: 'spa-idp', from: 'client', to: 'idp', bidirectional: true, label: pkceEnabled ? 'code + PKCE' : 'code exchange' },
      { id: 'spa-att', from: 'client', to: 'attacker', style: 'dashed', label: 'XSS read!' },
      { id: 'att-api', from: 'attacker', to: 'resource-api', label: 'replayed token' }
    ];

    flows = [
      { id: 'sb-xss-1', edgeIds: ['spa-idp'], kind: 'request', ratePerSec: 0.7 },
      { id: 'sb-xss-2', edgeIds: ['spa-att', 'att-api'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.3 }
    ];

    metrics = [
      { id: 'posture', label: 'SECURITY POSTURE', value: 'Compromised!', tone: 'bad' },
      { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'bad' },
      { id: 'boundary', label: 'AUTH BOUNDARY', value: pkceEnabled ? 'Code + PKCE' : 'Code (No PKCE!)', tone: 'warn' },
      { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Token Exfiltrated!', tone: 'bad' }
    ];

    return { nodes, edges, flows, metrics };
  }

  if (attack === 'id-token-misuse') {
    nodes = [
      makeClient({
        pos: POS.leftMid,
        tone: 'amber',
        status: 'warning',
        badge: { text: 'sends ID Token!', tone: 'warn' },
        bottomPill: 'misconfigured SPA'
      }),
      makeIdp({
        pos: POS.topApex,
        badge: { text: 'aud = client_id', tone: 'ok' },
        bottomPill: 'OIDC IdP'
      }),
      makeApi({
        pos: POS.rightMid,
        tone: 'green',
        status: 'healthy',
        badge: { text: '401 Wrong aud!', tone: 'ok' },
        bottomPill: 'demands Access Token'
      })
    ];

    edges = [
      { id: 'spa-idp', from: 'client', to: 'idp', bidirectional: true, label: pkceEnabled ? 'OIDC + PKCE' : 'OIDC flow' },
      { id: 'spa-api', from: 'client', to: 'resource-api', style: 'dashed', label: 'Bearer id_token → 401' }
    ];

    flows = [
      { id: 'sb-id-1', edgeIds: ['spa-idp'], kind: 'request', ratePerSec: 0.75 },
      { id: 'sb-id-2', edgeIds: ['spa-api'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.86, phaseOffset: 0.35 }
    ];

    metrics = [
      { id: 'posture', label: 'SECURITY POSTURE', value: 'Rejected (401)', tone: 'warn' },
      { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'warn' },
      { id: 'boundary', label: 'AUTH BOUNDARY', value: pkceEnabled ? 'Code + PKCE' : 'Code (No PKCE!)', tone: pkceEnabled ? 'good' : 'warn' },
      { id: 'outcome', label: 'ATTACK OUTCOME', value: '401 Blocked (aud)', tone: 'warn' }
    ];

    return { nodes, edges, flows, metrics };
  }

  // Auth Code + None
  nodes = [
    makeOwner({
      badge: { text: pkceEnabled ? 'sends challenge' : 'no challenge!', tone: pkceEnabled ? 'ok' : 'warn' },
      bottomPill: 'User / Browser'
    }),
    makeIdp({
      badge: { text: pkceEnabled ? 'SHA256(v) == ch ✓' : 'PKCE disabled!', tone: pkceEnabled ? 'ok' : 'warn' },
      bottomPill: pkceEnabled ? 'RFC 7636 PKCE' : 'unbound code'
    }),
    makeClient({
      tone: pkceEnabled ? 'green' : 'amber',
      status: pkceEnabled ? 'healthy' : 'warning',
      badge: { text: pkceEnabled ? 'holds verifier ✓' : 'no verifier!', tone: pkceEnabled ? 'ok' : 'warn' },
      bottomPill: 'SPA / Mobile'
    }),
    makeApi({
      badge: { text: '200 OK', tone: 'ok' },
      bottomPill: 'aud + scope ✓'
    })
  ];

  edges = [
    { id: 'owner-idp', from: 'owner', to: 'idp', bidirectional: true, label: pkceEnabled ? 'code_challenge' : 'redirect ?code' },
    { id: 'owner-spa', from: 'owner', to: 'client' },
    { id: 'spa-idp', from: 'client', to: 'idp', bidirectional: true, label: pkceEnabled ? 'code + verifier' : 'code only!' },
    { id: 'spa-api', from: 'client', to: 'resource-api', bidirectional: true, label: 'Access Token' }
  ];

  flows = [
    { id: 'sb-n-1', edgeIds: ['owner-idp'], kind: 'request', ratePerSec: 0.75 },
    { id: 'sb-n-2', edgeIds: ['spa-idp'], kind: 'response', ratePerSec: 0.75, phaseOffset: 0.3 },
    { id: 'sb-n-3', edgeIds: ['spa-api'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.6 }
  ];

  metrics = [
    { id: 'posture', label: 'SECURITY POSTURE', value: pkceEnabled ? 'Protected ✓' : 'Vulnerable!', tone: pkceEnabled ? 'good' : 'warn' },
    { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'warn' },
    { id: 'boundary', label: 'AUTH BOUNDARY', value: pkceEnabled ? 'Code + PKCE' : 'Code (No PKCE!)', tone: pkceEnabled ? 'good' : 'bad' },
    { id: 'outcome', label: 'ATTACK OUTCOME', value: pkceEnabled ? 'No Active Attack' : 'No PKCE Binding', tone: pkceEnabled ? 'good' : 'warn' }
  ];

  return { nodes, edges, flows, metrics };
}

export const OAUTH2_OIDC_DIAGRAM: LessonDiagramSpec = {
  slug: 'oauth2-oidc',
  legend: ['request', 'heavy', 'response', 'fail'],
  sandbox: {
    hint: 'Compare OAuth 2.0 flows under live attacks: toggle PKCE on Auth Code, test XSS against SPA vs BFF, and try sending an ID Token to an API.',
    initialState: {
      flow: 'auth-code-pkce',
      pkceEnabled: true,
      attack: 'none'
    },
    controls: [
      {
        id: 'flow',
        kind: 'select',
        label: 'OAuth 2.0 Flow',
        options: [
          { value: 'implicit-legacy', label: 'Implicit (Legacy)' },
          { value: 'auth-code-pkce', label: 'Auth Code (SPA / Mobile)' },
          { value: 'bff-cookie', label: 'BFF + HttpOnly Cookie' },
          { value: 'client-credentials', label: 'Client Credentials (M2M)' }
        ],
        defaultValue: 'auth-code-pkce'
      },
      {
        id: 'pkceEnabled',
        kind: 'toggle',
        label: 'PKCE (RFC 7636)',
        defaultValue: true
      },
      {
        id: 'attack',
        kind: 'select',
        label: 'Simulated Attack',
        options: [
          { value: 'none', label: 'None (Normal Traffic)' },
          { value: 'code-interception', label: 'Auth Code Interception' },
          { value: 'xss-token-theft', label: 'XSS Token Theft' },
          { value: 'id-token-misuse', label: 'ID Token Sent to API' }
        ],
        defaultValue: 'none'
      }
    ],
    computeScene: computeOAuthSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Shared credentials
    {
      step: 1,
      shortLabel: 'Shared creds',
      badge: 'PROBLEM',
      title: 'Asking apps for raw passwords breaks least privilege',
      summary: [
        'A legacy budgeting app asks users for their bank password directly (or every service shares one static admin API key).',
        'There is zero scoping — the app gets full transfer rights, cannot be revoked per app, and one breach exposes every user account!'
      ],
      callout: {
        kind: 'warn',
        label: 'Anti-pattern',
        text: 'Never collect a user’s password in a third-party app (or reuse broad static keys across services) — blast radius is 100%.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Exposed!', tone: 'bad' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Raw Password', tone: 'bad' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'None (Full)', tone: 'bad' },
        { id: 'outcome', label: 'BREACH BLAST', value: 'All Accounts', tone: 'bad' }
      ],
      nodes: [
        makeOwner({
          pos: POS.leftMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'shares password!', tone: 'danger' },
          bottomPill: 'Resource Owner'
        }),
        {
          id: 'client',
          kind: 'server',
          label: 'Budget\nApp',
          pos: POS.center,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'stores bank pwd!', tone: 'danger' },
          bottomPill: 'full account rights'
        },
        {
          id: 'resource-api',
          kind: 'database',
          label: 'Bank\nAPI',
          pos: POS.rightMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no scopes!', tone: 'warn' },
          bottomPill: 'all or nothing'
        },
        {
          id: 'blast-card',
          kind: 'callout-card',
          label: 'Credential Sharing Risk',
          pos: POS.topCallout,
          cardLines: [
            { text: 'App can read AND wire money' },
            { text: 'No per-app revocation without reset' },
            { text: 'One app leak = total compromise!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'owner-client', from: 'owner', to: 'client', label: 'raw password!' },
        { id: 'client-api', from: 'client', to: 'resource-api', label: 'static creds' }
      ],
      flows: [
        { id: 's1-pwd', edgeIds: ['owner-client', 'client-api'], kind: 'heavy', ratePerSec: 0.75 },
        { id: 's1-breach', edgeIds: ['client-api'], kind: 'fail', ratePerSec: 0.55, failAtProgress: 0.55, phaseOffset: 0.4 }
      ]
    },

    // STEP 2 — SOLUTION: OAuth 2.0 roles
    {
      step: 2,
      shortLabel: 'OAuth2 roles',
      badge: 'SOLUTION',
      title: 'OAuth 2.0 separates four roles for delegated access',
      summary: [
        'OAuth 2.0 splits responsibilities across the Resource Owner (User), Client App, Authorization Server (IdP), and Resource Server (API).',
        'The user authenticates only with the IdP and consents to narrow scopes (e.g., read:balance) — the Client App never sees the password.'
      ],
      callout: {
        kind: 'insight',
        label: 'Valet key analogy',
        text: 'An OAuth 2.0 Access Token is a hotel valet key: it opens the door for limited actions and expires automatically without handing over your master key.'
      },
      changes: [
        { op: '+', text: 'Authorization Server (IdP) isolates login and consent' },
        { op: '+', text: 'Scoped Access Tokens grant least-privilege API access' },
        { op: '-', text: 'Client App never handles raw user passwords' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Delegated ✓', tone: 'good' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Zero Passwords', tone: 'good' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: '4 OAuth Roles', tone: 'good' },
        { id: 'outcome', label: 'REVOCATION', value: 'Per-App Scope', tone: 'good' }
      ],
      nodes: [
        makeOwner({
          badge: { text: 'consents scopes', tone: 'ok' },
          bottomPill: 'Resource Owner'
        }),
        makeIdp({
          badge: { text: 'verifies login', tone: 'ok' },
          bottomPill: 'Auth Server (IdP)'
        }),
        makeClient({
          tone: 'green',
          badge: { text: 'zero passwords ✓', tone: 'ok' },
          bottomPill: 'Client App'
        }),
        makeApi({
          badge: { text: 'checks scope', tone: 'ok' },
          bottomPill: 'read:balance'
        })
      ],
      edges: [
        { id: 'owner-idp', from: 'owner', to: 'idp', bidirectional: true, label: 'login & consent' },
        { id: 'owner-client', from: 'owner', to: 'client' },
        { id: 'idp-client', from: 'idp', to: 'client', style: 'dashed', label: 'scoped grant' },
        { id: 'client-api', from: 'client', to: 'resource-api', bidirectional: true, label: 'Access Token' }
      ],
      flows: [
        { id: 's2-login', edgeIds: ['owner-idp'], kind: 'request', ratePerSec: 0.7 },
        { id: 's2-grant', edgeIds: ['idp-client'], kind: 'response', ratePerSec: 0.7, phaseOffset: 0.3 },
        { id: 's2-api', edgeIds: ['client-api'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.55 }
      ]
    },

    // STEP 3 — PROBLEM: Implicit Grant leak
    {
      step: 3,
      shortLabel: 'Implicit leak',
      badge: 'PROBLEM',
      title: 'Legacy Implicit Grant leaks Access Tokens in the URL',
      summary: [
        'Early SPAs used the Implicit Grant (response_type=token), which returned the raw Access Token directly inside the browser redirect URL #fragment.',
        'Tokens in URLs leak into browser history, referrer headers, proxy logs, and XSS scripts — which is why OAuth 2.1 deprecates Implicit completely.'
      ],
      callout: {
        kind: 'warn',
        label: 'Deprecated in OAuth 2.1',
        text: 'Never return Access Tokens in browser redirects: any script or browser history reader immediately gains bearer access with zero verification.'
      },
      changes: [
        { op: '~', text: 'IdP returns raw #access_token directly in browser redirect' },
        { op: '+', text: 'XSS / browser history exfiltrates bearer token to API' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Compromised!', tone: 'bad' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'URL Leak!', tone: 'bad' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'URL #fragment', tone: 'bad' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Token Stolen!', tone: 'bad' }
      ],
      nodes: [
        makeClient({
          pos: POS.topLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: '#access_token=...', tone: 'danger' },
          bottomPill: 'Browser URL'
        }),
        makeIdp({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'response_type=token', tone: 'danger' },
          bottomPill: 'deprecated!'
        }),
        {
          id: 'attacker',
          kind: 'server',
          label: 'XSS /\nHistory',
          pos: POS.botLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'steals #token!', tone: 'danger' },
          bottomPill: 'leak vector'
        },
        makeApi({
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'accepts theft!', tone: 'danger' },
          bottomPill: 'bearer token'
        })
      ],
      edges: [
        { id: 'idp-browser', from: 'idp', to: 'client', label: '302 #access_token' },
        { id: 'browser-att', from: 'client', to: 'attacker', style: 'dashed', label: 'history / XSS' },
        { id: 'att-api', from: 'attacker', to: 'resource-api', label: 'replayed bearer' }
      ],
      flows: [
        { id: 's3-redir', edgeIds: ['idp-browser'], kind: 'heavy', ratePerSec: 0.75 },
        { id: 's3-theft', edgeIds: ['browser-att', 'att-api'], kind: 'fail', ratePerSec: 0.9, phaseOffset: 0.3 }
      ]
    },

    // STEP 4 — SOLUTION: Authorization Code Flow
    {
      step: 4,
      shortLabel: 'Auth Code',
      badge: 'SOLUTION',
      title: 'Authorization Code moves token exchange to a private back-channel',
      summary: [
        'Instead of returning tokens in the browser, the IdP redirects with a short-lived, single-use authorization code (?code=x9k2).',
        'The web backend then calls /token over a private server-to-server TLS channel with code + client_secret, keeping tokens out of the URL.'
      ],
      callout: {
        kind: 'tip',
        label: 'Two-channel split',
        text: 'Front-channel (browser redirect) carries only an opaque, single-use code; back-channel (TLS POST /token) delivers the real tokens.'
      },
      changes: [
        { op: '+', text: 'Front-channel redirect returns short-lived 1x ?code only' },
        { op: '+', text: 'Back-channel TLS POST /token exchanges code + client_secret' },
        { op: '-', text: 'Raw Access Tokens removed from browser URLs' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Protected ✓', tone: 'good' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Server-Only ✓', tone: 'good' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'Code + Secret', tone: 'good' },
        { id: 'outcome', label: 'URL EXPOSURE', value: '1x Code Only', tone: 'good' }
      ],
      nodes: [
        makeOwner({
          badge: { text: '?code=x9k2 (1x)', tone: 'ok' },
          bottomPill: 'Browser Redirect'
        }),
        makeIdp({
          badge: { text: 'checks secret ✓', tone: 'ok' },
          bottomPill: '/authorize + /token'
        }),
        {
          id: 'backend',
          kind: 'server',
          label: 'Web App\nBackend',
          pos: POS.botLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'holds client_secret', tone: 'ok' },
          bottomPill: 'confidential client'
        },
        makeApi({
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'scoped API'
        })
      ],
      edges: [
        { id: 'owner-idp', from: 'owner', to: 'idp', bidirectional: true, label: 'front: ?code=x9k2' },
        { id: 'owner-be', from: 'owner', to: 'backend' },
        { id: 'be-idp', from: 'backend', to: 'idp', bidirectional: true, label: 'TLS: code + secret' },
        { id: 'be-api', from: 'backend', to: 'resource-api', bidirectional: true, label: 'Bearer Access Token' }
      ],
      flows: [
        { id: 's4-front', edgeIds: ['owner-idp', 'owner-be'], kind: 'request', ratePerSec: 0.7 },
        { id: 's4-back', edgeIds: ['be-idp'], kind: 'response', ratePerSec: 0.8, phaseOffset: 0.35 },
        { id: 's4-api', edgeIds: ['be-api'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.6 }
      ]
    },

    // STEP 5 — PROBLEM: Code hijack on public clients
    {
      step: 5,
      shortLabel: 'Code hijack',
      badge: 'PROBLEM',
      title: 'Public clients cannot hide a secret — rogue apps hijack the code',
      summary: [
        'A mobile app or browser SPA is a public client: anyone can inspect its JS bundle or APK, so it cannot safely store a client_secret.',
        'If a malicious app on the same device registers the same custom URI scheme (myapp://callback), it intercepts ?code and redeems it at /token!'
      ],
      callout: {
        kind: 'warn',
        label: 'Watch out',
        text: 'Never embed a static client_secret inside a React SPA or mobile binary — extractors recover it in seconds, leaving /token wide open.'
      },
      changes: [
        { op: '-', text: 'Public SPA / mobile client has no confidential client_secret' },
        { op: '+', text: 'Rogue app intercepts custom-URI redirect ?code and redeems token' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Compromised!', tone: 'bad' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'bad' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'Code (No PKCE!)', tone: 'bad' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'Code Hijacked!', tone: 'bad' }
      ],
      nodes: [
        makeClient({
          pos: POS.topLeft,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no client_secret', tone: 'warn' },
          bottomPill: 'SPA / Mobile'
        }),
        makeIdp({
          tone: 'amber',
          status: 'warning',
          badge: { text: 'cannot verify caller!', tone: 'danger' },
          bottomPill: 'unbound ?code'
        }),
        makeApi({
          pos: POS.botLeft,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'breached!', tone: 'danger' },
          bottomPill: 'stolen bearer'
        }),
        {
          id: 'attacker',
          kind: 'server',
          label: 'Rogue\nApp',
          pos: POS.botRight,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'hijacks ?code!', tone: 'danger' },
          bottomPill: 'same URI scheme'
        }
      ],
      edges: [
        { id: 'spa-idp', from: 'client', to: 'idp', style: 'dashed', label: 'myapp://cb?code=' },
        { id: 'att-idp', from: 'attacker', to: 'idp', bidirectional: true, label: 'stolen code → token' },
        { id: 'att-api', from: 'attacker', to: 'resource-api', label: 'replayed token' }
      ],
      flows: [
        { id: 's5-code', edgeIds: ['spa-idp'], kind: 'heavy', ratePerSec: 0.7 },
        { id: 's5-steal', edgeIds: ['att-idp'], kind: 'fail', ratePerSec: 0.85, phaseOffset: 0.25 },
        { id: 's5-abuse', edgeIds: ['att-api'], kind: 'fail', ratePerSec: 0.85, phaseOffset: 0.55 }
      ]
    },

    // STEP 6 — SOLUTION: Add PKCE (RFC 7636)
    {
      step: 6,
      shortLabel: 'Add PKCE',
      badge: 'SOLUTION',
      title: 'PKCE binds the authorization code to the original client via SHA-256',
      summary: [
        'Before redirecting, the client generates a random code_verifier and sends code_challenge = BASE64URL(SHA256(verifier)) to /authorize.',
        'On /token, the client proves possession by sending code_verifier — even if a rogue app steals ?code, it lacks the verifier and gets HTTP 400!'
      ],
      callout: {
        kind: 'tip',
        label: 'OAuth 2.1 baseline',
        text: 'Use PKCE (S256) on EVERY Authorization Code client — public and confidential alike — as defense-in-depth against code injection and interception.'
      },
      changes: [
        { op: '+', text: 'Client generates per-login random code_verifier + S256 challenge' },
        { op: '+', text: 'IdP verifies SHA256(code_verifier) == stored code_challenge' },
        { op: '-', text: 'Stolen authorization code rejected with HTTP 400' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Protected ✓', tone: 'good' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'warn' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'Code + PKCE', tone: 'good' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: '400 Blocked (PKCE)', tone: 'good' }
      ],
      nodes: [
        makeClient({
          pos: POS.topLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'keeps verifier ✓', tone: 'ok' },
          bottomPill: 'SPA / Mobile'
        }),
        makeIdp({
          badge: { text: 'SHA256(v) == ch ✓', tone: 'ok' },
          bottomPill: 'RFC 7636 PKCE'
        }),
        makeApi({
          pos: POS.botLeft,
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'valid bearer only'
        }),
        {
          id: 'attacker',
          kind: 'server',
          label: 'Rogue\nApp',
          pos: POS.botRight,
          tone: 'stone',
          status: 'down',
          badge: { text: '400 Rejected!', tone: 'ok' },
          bottomPill: 'missing verifier'
        }
      ],
      edges: [
        { id: 'spa-idp', from: 'client', to: 'idp', bidirectional: true, label: 'code + verifier → token' },
        { id: 'spa-api', from: 'client', to: 'resource-api', bidirectional: true, label: 'Access Token' },
        { id: 'att-idp', from: 'attacker', to: 'idp', style: 'severed', label: 'stolen code (400!)' }
      ],
      flows: [
        { id: 's6-pkce', edgeIds: ['spa-idp'], kind: 'response', ratePerSec: 0.85 },
        { id: 's6-api', edgeIds: ['spa-api'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.3 },
        { id: 's6-block', edgeIds: ['att-idp'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.8, phaseOffset: 0.55 }
      ]
    },

    // STEP 7 — INSIGHT: OIDC vs OAuth 2.0
    {
      step: 7,
      shortLabel: 'OIDC vs OAuth2',
      badge: 'INSIGHT',
      title: 'OIDC proves who you are (ID Token); OAuth 2.0 grants API access',
      summary: [
        'OAuth 2.0 is strictly authorization: it issues an Access Token scoped for a Resource API (aud = api://payments).',
        'OpenID Connect (OIDC) layers authentication on top via scope=openid, returning a signed ID Token (sub, email, nonce, aud = client_id) strictly for the Client App — never send an ID Token as a Bearer token to backend APIs!'
      ],
      callout: {
        kind: 'insight',
        label: 'Golden boundary rule',
        text: 'ID Token = Authentication for the Client (passport shown at login). Access Token = Authorization for the API (scoped badge validated via aud + scope).'
      },
      changes: [
        { op: '+', text: 'OIDC scope=openid adds signed ID Token (sub, email, nonce)' },
        { op: '+', text: 'Strict audience split: aud=client_id vs aud=resource-api' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'posture', label: 'ID TOKEN', value: 'AuthN (Client)', tone: 'good' },
        { id: 'exposure', label: 'ACCESS TOKEN', value: 'AuthZ (API)', tone: 'good' },
        { id: 'boundary', label: 'API AUDIENCE', value: 'aud = api://...', tone: 'good' },
        { id: 'outcome', label: 'ID TO API?', value: 'Never! (401)', tone: 'warn' }
      ],
      nodes: [
        makeIdp({
          label: 'OIDC\nIdP',
          pos: POS.leftMid,
          badge: { text: 'issues 2 tokens', tone: 'ok' },
          bottomPill: 'scope: openid'
        }),
        {
          id: 'client',
          kind: 'server',
          label: 'Client\nApp',
          pos: POS.center,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'verifies nonce/aud', tone: 'ok' },
          bottomPill: 'splits tokens'
        },
        {
          id: 'ui-session',
          kind: 'client',
          label: 'User\nProfile',
          pos: POS.topRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'AuthN: Who am I?', tone: 'ok' },
          bottomPill: 'ID Token (sub)'
        },
        makeApi({
          pos: POS.botRight,
          badge: { text: 'AuthZ: What scope?', tone: 'ok' },
          bottomPill: 'Access Token only!'
        })
      ],
      edges: [
        { id: 'idp-client', from: 'idp', to: 'client', label: 'ID + Access Token' },
        { id: 'client-ui', from: 'client', to: 'ui-session', label: 'ID Token (Client)' },
        { id: 'client-api', from: 'client', to: 'resource-api', label: 'Access Token (API)' }
      ],
      flows: [
        { id: 's7-authn', edgeIds: ['idp-client', 'client-ui'], kind: 'response', ratePerSec: 0.8 },
        { id: 's7-authz', edgeIds: ['idp-client', 'client-api'], kind: 'request', ratePerSec: 0.85, phaseOffset: 0.4 }
      ]
    },

    // STEP 8 — TECHNIQUE: Client Credentials (M2M)
    {
      step: 8,
      shortLabel: 'Client Creds',
      badge: 'TECHNIQUE',
      title: 'Client Credentials secures machine-to-machine microservice calls',
      summary: [
        'When a background Zeebe worker calls the Billing API with no human user present, there is no browser redirect or consent screen.',
        'The worker authenticates directly to /token using grant_type=client_credentials, caches a short-lived JWT scoped strictly to billing:write, and attaches it as a Bearer token.'
      ],
      callout: {
        kind: 'tip',
        label: 'Production practice',
        text: 'Cache the M2M access token until ~30 seconds before exp (Spring Security’s OAuth2AuthorizedClientManager does this automatically) so you never hammer the IdP on every request.'
      },
      changes: [
        { op: '+', text: 'grant_type=client_credentials for non-interactive M2M calls' },
        { op: '+', text: 'Narrow service scope (billing:write) + short token TTL' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'posture', label: 'GRANT TYPE', value: 'client_credentials', tone: 'good' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Server-Only ✓', tone: 'good' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'billing:write', tone: 'good' },
        { id: 'outcome', label: 'TOKEN CACHE', value: '5–15 min TTL', tone: 'good' }
      ],
      nodes: [
        {
          id: 'worker',
          kind: 'orchestrator',
          label: 'Zeebe\nWorker',
          pos: POS.leftMid,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'no end-user', tone: 'neutral' },
          bottomPill: 'M2M client'
        },
        makeIdp({
          pos: POS.topApex,
          badge: { text: 'issues M2M JWT', tone: 'ok' },
          bottomPill: 'scope: billing:write'
        }),
        makeApi({
          label: 'Billing\nAPI',
          pos: POS.rightMid,
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'verifies aud + scope'
        }),
        {
          id: 'm2m-card',
          kind: 'callout-card',
          label: 'M2M Token Contract',
          pos: POS.botCallout,
          cardLines: [
            { text: 'grant_type=client_credentials' },
            { text: 'scope=billing:write · aud=billing-api', highlight: true },
            { text: 'Zero user login · cached until exp' }
          ]
        }
      ],
      edges: [
        { id: 'w-idp', from: 'worker', to: 'idp', bidirectional: true, label: 'client_credentials' },
        { id: 'w-api', from: 'worker', to: 'resource-api', bidirectional: true, label: 'Bearer (billing:write)' },
        { id: 'idp-api', from: 'idp', to: 'resource-api', style: 'dashed', label: 'JWKS keys' }
      ],
      flows: [
        { id: 's8-tok', edgeIds: ['w-idp'], kind: 'request', ratePerSec: 0.7 },
        { id: 's8-api', edgeIds: ['w-api'], kind: 'response', ratePerSec: 0.95, phaseOffset: 0.35 }
      ]
    },

    // STEP 9 — TECHNIQUE: Backend-for-Frontend (BFF)
    {
      step: 9,
      shortLabel: 'BFF pattern',
      badge: 'TECHNIQUE',
      title: 'A Backend-for-Frontend eliminates browser XSS token theft',
      summary: [
        'Even with PKCE, any Access or Refresh Token stored in browser JavaScript (memory or localStorage) can be exfiltrated if a single XSS bug lands.',
        'For banking and healthcare SPAs, a Backend-for-Frontend (BFF) executes OAuth server-side, stores tokens in an encrypted session vault, and talks to the browser via HttpOnly; Secure; SameSite=Lax cookies.'
      ],
      callout: {
        kind: 'insight',
        label: 'IETF BCP recommendation',
        text: 'The OAuth 2.0 for Browser-Based Applications BCP recommends BFF for high-assurance SPAs: JavaScript cannot read HttpOnly cookies, closing the token-exfiltration path.'
      },
      changes: [
        { op: '+', text: 'Confidential BFF handles Auth Code + PKCE + refresh rotation' },
        { op: '+', text: 'Browser uses HttpOnly; Secure; SameSite=Lax session cookie' },
        { op: '-', text: 'Zero OAuth tokens exposed to browser JavaScript or localStorage' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Protected ✓', tone: 'good' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Server-Only ✓', tone: 'good' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'BFF + HttpOnly', tone: 'good' },
        { id: 'outcome', label: 'XSS TOKEN THEFT', value: 'Blocked ✓', tone: 'good' }
      ],
      nodes: [
        makeClient({
          pos: POS.leftMid,
          badge: { text: '0 tokens in JS ✓', tone: 'ok' },
          bottomPill: 'HttpOnly Cookie'
        }),
        {
          id: 'bff',
          kind: 'gateway',
          label: 'Web\nBFF',
          pos: POS.center,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'token vault', tone: 'ok' },
          bottomPill: 'SameSite=Lax'
        },
        makeIdp({
          badge: { text: 'Auth Code + PKCE', tone: 'ok' },
          bottomPill: 'confidential BFF'
        }),
        makeApi({
          badge: { text: 'Bearer from BFF', tone: 'ok' },
          bottomPill: '200 OK'
        })
      ],
      edges: [
        { id: 'br-bff', from: 'client', to: 'bff', bidirectional: true, label: 'HttpOnly cookie' },
        { id: 'bff-idp', from: 'bff', to: 'idp', bidirectional: true, label: 'code + secret + PKCE' },
        { id: 'bff-api', from: 'bff', to: 'resource-api', bidirectional: true, label: 'Bearer Access Token' }
      ],
      flows: [
        { id: 's9-web', edgeIds: ['br-bff', 'bff-api'], kind: 'response', ratePerSec: 0.9 },
        { id: 's9-idp', edgeIds: ['bff-idp'], kind: 'request', ratePerSec: 0.65, phaseOffset: 0.4 }
      ]
    },

    // STEP 10 — PLAYGROUND: Interactive OAuth 2.0 / OIDC Security Lab
    {
      step: 10,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: test OAuth 2.0 & OIDC flows against live attacks',
      summary: [
        'Run Auth Code Interception with PKCE toggled off vs on to watch HTTP 400 block the rogue app, then switch to XSS Token Theft to see why BFF beats in-browser tokens.',
        'Try ID Token Sent to API to verify strict audience checks, and compare M2M Client Credentials for background workers.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Retire Implicit/ROPC · require Auth Code + PKCE (S256) everywhere · keep ID Tokens on the Client and Access Tokens on APIs · use BFF cookies for sensitive SPAs and Client Credentials for M2M.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'posture', label: 'SECURITY POSTURE', value: 'Protected ✓', tone: 'good' },
        { id: 'exposure', label: 'TOKEN EXPOSURE', value: 'Browser Memory', tone: 'warn' },
        { id: 'boundary', label: 'AUTH BOUNDARY', value: 'Code + PKCE', tone: 'good' },
        { id: 'outcome', label: 'ATTACK OUTCOME', value: 'No Active Attack', tone: 'good' }
      ],
      nodes: [
        makeOwner({
          badge: { text: 'sends challenge', tone: 'ok' },
          bottomPill: 'User / Browser'
        }),
        makeIdp({
          badge: { text: 'SHA256(v) == ch ✓', tone: 'ok' },
          bottomPill: 'RFC 7636 PKCE'
        }),
        makeClient({
          tone: 'green',
          badge: { text: 'holds verifier ✓', tone: 'ok' },
          bottomPill: 'SPA / Mobile'
        }),
        makeApi({
          badge: { text: '200 OK', tone: 'ok' },
          bottomPill: 'aud + scope ✓'
        })
      ],
      edges: [
        { id: 'owner-idp', from: 'owner', to: 'idp', bidirectional: true, label: 'code_challenge' },
        { id: 'owner-spa', from: 'owner', to: 'client' },
        { id: 'spa-idp', from: 'client', to: 'idp', bidirectional: true, label: 'code + verifier' },
        { id: 'spa-api', from: 'client', to: 'resource-api', bidirectional: true, label: 'Access Token' }
      ],
      flows: [
        { id: 'sb-n-1', edgeIds: ['owner-idp'], kind: 'request', ratePerSec: 0.75 },
        { id: 'sb-n-2', edgeIds: ['spa-idp'], kind: 'response', ratePerSec: 0.75, phaseOffset: 0.3 },
        { id: 'sb-n-3', edgeIds: ['spa-api'], kind: 'request', ratePerSec: 0.9, phaseOffset: 0.6 }
      ]
    }
  ]
};
