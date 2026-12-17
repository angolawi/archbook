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
// Every simultaneous pair is spaced >= 2.8 grid units apart with generous badge/pill margins.
const POS = {
  // 3-node horizontal chain at y = +46 with callout card above at y = -120
  chainLeft: { gx: -2.0, gy: 4.0 }, // (-264, +46)
  chainMid: { gx: 1.0, gy: 1.0 }, // (0, +46)
  chainRight: { gx: 4.0, gy: -2.0 }, // (+264, +46)
  topCard: { gx: -2.6, gy: -2.6 }, // (0, -120)

  // Step 3: U-shaped X.509 certificate verification chain
  certClient: { gx: -4.6, gy: 0.2 }, // (-211, -101)
  certLeaf: { gx: -0.6, gy: 3.2 }, // (-167, +60)
  certInter: { gx: 3.2, gy: -0.6 }, // (+167, +60)
  certRoot: { gx: 0.2, gy: -4.6 }, // (+211, -101)

  // Steps 4, 7, 8: 1-to-1-to-2 split layout
  splitLeft: { gx: -2.9, gy: 2.9 }, // (-255, 0)
  splitMid: { gx: -0.2, gy: 0.2 }, // (-18, 0)
  splitTopRight: { gx: 0.7, gy: -4.3 }, // (+220, -83)
  splitBotRight: { gx: 4.3, gy: -0.7 }, // (+220, +83)

  // Steps 5 & 6: 2 callers on left -> Payments API on right (+ Internal CA above in Step 6)
  callerTop: { gx: -4.2, gy: 0.6 }, // (-211, -83)
  callerBot: { gx: -0.6, gy: 4.2 }, // (-211, +83)
  targetMid: { gx: 2.5, gy: -2.5 }, // (+220, 0)
  targetLow: { gx: 3.6, gy: -1.6 }, // (+229, +46)
  caTop: { gx: -1.0, gy: -3.6 }, // (+114, -106)

  // Step 9: Sandbox 5-node security lab (top row y = -69, bottom row y = +92)
  sbClient: { gx: -4.5, gy: 1.5 }, // (-264, -69)
  sbLb: { gx: -1.5, gy: -1.5 }, // (0, -69)
  sbPod: { gx: 1.5, gy: -4.5 }, // (+264, -69)
  sbRogue: { gx: 0.5, gy: 3.5 }, // (-132, +92)
  sbCa: { gx: 3.5, gy: 0.5 } // (+132, +92)
};

function computeTlsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const transport = String(state.transport ?? 'mtls-mesh');
  const tlsVersion = String(state.tlsVersion ?? 'tls13');
  const autoRotation = Boolean(state.autoRotation ?? true);
  const threat = String(state.threat ?? 'none');

  const isPlain = transport === 'http-plain';
  const isEdgeOnly = transport === 'tls-edge-only';
  const isReenc = transport === 'tls-reencrypt';
  const isMtls = transport === 'mtls-mesh';
  const isTls13 = tlsVersion === 'tls13';

  const mitmActive = threat === 'wifi-mitm';
  const rogueActive = threat === 'rogue-pod';
  const expiryActive = threat === 'cert-expiry';

  const mitmBreach = mitmActive && isPlain;
  const rogueBreach = rogueActive && !isMtls;
  const certOutage = expiryActive && !isPlain && !autoRotation;

  // Handshake metric
  let handshakeValue: string;
  let handshakeTone: MetricCardSpec['tone'];
  if (isPlain) {
    handshakeValue = '0 RTT (HTTP)';
    handshakeTone = 'bad';
  } else if (isTls13) {
    handshakeValue = isEdgeOnly
      ? '1 RTT (Edge)'
      : isReenc
        ? '1 RTT × 2 hops'
        : '1 RTT + mTLS';
    handshakeTone = 'good';
  } else {
    handshakeValue = isEdgeOnly
      ? '2 RTT (TLS 1.2)'
      : isReenc
        ? '2 RTT × 2 hops'
        : '2 RTT + mTLS';
    handshakeTone = 'warn';
  }

  // Data in transit metric
  const transitMap: Record<string, { value: string; tone: MetricCardSpec['tone'] }> = {
    'http-plain': { value: 'Plaintext HTTP', tone: 'bad' },
    'tls-edge-only': { value: 'Edge TLS / VPC Clear', tone: 'warn' },
    'tls-reencrypt': { value: 'End-to-End TLS', tone: 'good' },
    'mtls-mesh': { value: 'End-to-End mTLS', tone: 'good' }
  };
  const transitInfo = transitMap[transport] ?? transitMap['mtls-mesh'];

  // Caller auth metric
  const callerAuthMap: Record<string, { value: string; tone: MetricCardSpec['tone'] }> = {
    'http-plain': { value: 'None', tone: 'bad' },
    'tls-edge-only': { value: 'Server Only (Edge)', tone: 'warn' },
    'tls-reencrypt': { value: 'Server Only (1-Way)', tone: 'warn' },
    'mtls-mesh': { value: 'Mutual X.509 ✓', tone: 'good' }
  };
  const callerAuthInfo = callerAuthMap[transport] ?? callerAuthMap['mtls-mesh'];

  // Threat result metric
  let threatValue: string;
  let threatTone: MetricCardSpec['tone'];
  if (threat === 'none') {
    if (isPlain) {
      threatValue = 'Unencrypted!';
      threatTone = 'bad';
    } else if (!autoRotation) {
      threatValue = 'Manual Expiry Risk';
      threatTone = 'warn';
    } else {
      threatValue = 'Protected ✓';
      threatTone = 'good';
    }
  } else if (mitmActive) {
    threatValue = mitmBreach ? 'Intercepted!' : 'Blocked ✓';
    threatTone = mitmBreach ? 'bad' : 'good';
  } else if (rogueActive) {
    threatValue = rogueBreach ? 'Lateral Breach!' : 'Blocked ✓';
    threatTone = rogueBreach ? 'bad' : 'good';
  } else {
    // cert-expiry
    if (isPlain) {
      threatValue = 'No Cert (HTTP!)';
      threatTone = 'bad';
    } else if (certOutage) {
      threatValue = 'Cert Outage!';
      threatTone = 'bad';
    } else {
      threatValue = 'Blocked ✓';
      threatTone = 'good';
    }
  }

  const verTag = isTls13 ? 'TLS 1.3' : 'TLS 1.2';

  // Client node
  const clientNode: DiagramNodeSpec = {
    id: 'sb-client',
    kind: 'client',
    label: 'External\nClient',
    pos: POS.sbClient,
    tone: mitmBreach || certOutage ? 'rose' : isPlain ? 'amber' : 'blue',
    status: mitmBreach || certOutage ? 'overloaded' : isPlain ? 'warning' : 'healthy',
    badge: certOutage
      ? { text: 'ERR_CERT_EXPIRED', tone: 'danger' }
      : mitmBreach
        ? { text: 'Token Stolen!', tone: 'danger' }
        : mitmActive
          ? { text: 'MITM Blocked ✓', tone: 'ok' }
          : isPlain
            ? { text: 'HTTP :80', tone: 'danger' }
            : { text: `${verTag} ✓`, tone: 'ok' },
    bottomPill: isPlain ? 'plaintext' : isTls13 ? '1-RTT AEAD' : '2-RTT AEAD'
  };

  // Edge LB node
  const lbNode: DiagramNodeSpec = {
    id: 'sb-lb',
    kind: 'load-balancer',
    label: 'Edge\nLB',
    pos: POS.sbLb,
    tone: certOutage ? 'rose' : isPlain ? 'amber' : isEdgeOnly ? 'amber' : 'teal',
    status: certOutage ? 'overloaded' : isPlain || isEdgeOnly ? 'warning' : 'healthy',
    badge: certOutage
      ? { text: '502 Cert Expired!', tone: 'danger' }
      : isPlain
        ? { text: 'no TLS!', tone: 'danger' }
        : isEdgeOnly
          ? { text: 'TLS terminates', tone: 'warn' }
          : isReenc
            ? { text: 're-encrypts ✓', tone: 'ok' }
            : { text: 'mTLS gateway ✓', tone: 'ok' },
    bottomPill: isPlain ? 'clear hop' : isEdgeOnly ? 'HTTP to VPC' : 'TLS to pods'
  };

  // Payments Pod node
  const podNode: DiagramNodeSpec = {
    id: 'sb-pod',
    kind: 'server',
    label: 'Payments\nPod',
    pos: POS.sbPod,
    tone: rogueBreach || certOutage ? 'rose' : isMtls ? 'green' : isReenc ? 'teal' : 'amber',
    status:
      rogueBreach || certOutage
        ? 'overloaded'
        : isPlain || isEdgeOnly
          ? 'warning'
          : 'healthy',
    badge: certOutage
      ? { text: 'TLS Handshake Fail', tone: 'danger' }
      : rogueBreach
        ? { text: 'Breached! 200 OK', tone: 'danger' }
        : rogueActive && isMtls
          ? { text: 'mTLS Blocked ✓', tone: 'ok' }
          : isMtls
            ? { text: 'mTLS NEED ✓', tone: 'ok' }
            : isReenc
              ? { text: '1-way TLS', tone: 'warn' }
              : { text: 'HTTP :8080', tone: 'warn' },
    bottomPill: isMtls ? 'verifies SAN' : 'no client cert'
  };

  // Rogue Pod node
  const rogueNode: DiagramNodeSpec = {
    id: 'sb-rogue',
    kind: 'server',
    label: 'Rogue\nPod',
    pos: POS.sbRogue,
    tone: rogueActive ? 'rose' : 'stone',
    status: rogueActive ? 'overloaded' : 'idle',
    badge: rogueActive
      ? isMtls
        ? { text: 'TLS Alert 42!', tone: 'ok' }
        : { text: 'Calls API directly!', tone: 'danger' }
      : { text: 'dormant in VPC', tone: 'neutral' },
    bottomPill: rogueActive
      ? isMtls
        ? 'no valid cert'
        : 'lateral move!'
      : 'untrusted pod'
  };

  // Cluster CA node
  const caNode: DiagramNodeSpec = {
    id: 'sb-ca',
    kind: 'orchestrator',
    label: 'Cluster\nCA',
    pos: POS.sbCa,
    tone: certOutage ? 'rose' : isPlain ? 'stone' : autoRotation ? 'violet' : 'amber',
    status: certOutage ? 'overloaded' : isPlain ? 'down' : autoRotation ? 'healthy' : 'warning',
    badge: isPlain
      ? { text: 'unused (HTTP)', tone: 'warn' }
      : certOutage
        ? { text: 'CERT EXPIRED!', tone: 'danger' }
        : expiryActive && autoRotation
          ? { text: 'Auto-Rotated ✓', tone: 'ok' }
          : autoRotation
            ? { text: '24h Auto-Rotate ✓', tone: 'ok' }
            : { text: '1y Manual Cert', tone: 'warn' },
    bottomPill: isPlain
      ? 'no certs'
      : autoRotation
        ? 'SSL Bundle reload'
        : certOutage
          ? '3 AM outage!'
          : 'expiry risk'
  };

  const nodes: DiagramNodeSpec[] = [clientNode, lbNode, podNode, rogueNode, caNode];

  // Edges
  const clientLbEdge: DiagramEdgeSpec = {
    id: 'sb-c-lb',
    from: 'sb-client',
    to: 'sb-lb',
    bidirectional: !certOutage && !mitmBreach,
    style: certOutage ? 'severed' : isPlain ? 'dashed' : 'solid',
    label: certOutage
      ? 'expired!'
      : mitmBreach
        ? 'MITM sniff!'
        : isPlain
          ? 'HTTP'
          : verTag
  };

  const lbPodEdge: DiagramEdgeSpec = {
    id: 'sb-lb-pod',
    from: 'sb-lb',
    to: 'sb-pod',
    bidirectional: !certOutage && !isPlain && !isEdgeOnly,
    style: certOutage && (isReenc || isMtls) ? 'severed' : isPlain || isEdgeOnly ? 'dashed' : 'solid',
    label:
      certOutage && (isReenc || isMtls)
        ? 'expired!'
        : isPlain || isEdgeOnly
          ? 'HTTP clear'
          : isMtls
            ? 'mTLS'
            : '1-way TLS'
  };

  const roguePodEdge: DiagramEdgeSpec = {
    id: 'sb-rogue-pod',
    from: 'sb-rogue',
    to: 'sb-pod',
    style: rogueActive ? (isMtls ? 'severed' : 'dashed') : 'dashed',
    label: rogueActive ? (isMtls ? 'bad_cert!' : 'breach!') : undefined
  };

  const caPodEdge: DiagramEdgeSpec = {
    id: 'sb-ca-pod',
    from: 'sb-ca',
    to: 'sb-pod',
    style: certOutage || isPlain ? 'severed' : 'dashed'
  };

  const edges: DiagramEdgeSpec[] = [clientLbEdge, lbPodEdge, roguePodEdge, caPodEdge];

  // Flows
  const flows: PacketFlowSpec[] = [];
  if (certOutage) {
    flows.push({
      id: 'sb-f-exp',
      edgeIds: ['sb-c-lb'],
      kind: 'fail',
      ratePerSec: 0.85,
      failAtProgress: 0.72
    });
  } else if (mitmBreach) {
    flows.push({
      id: 'sb-f-mitm',
      edgeIds: ['sb-c-lb', 'sb-lb-pod'],
      kind: 'fail',
      ratePerSec: 0.9,
      failAtProgress: 0.48
    });
  } else {
    flows.push({
      id: 'sb-f-main',
      edgeIds: ['sb-c-lb', 'sb-lb-pod'],
      kind: isPlain ? 'heavy' : isTls13 ? 'response' : 'request',
      ratePerSec: isTls13 ? 0.95 : 0.65
    });
  }

  if (rogueActive) {
    flows.push(
      isMtls
        ? {
            id: 'sb-f-rogue',
            edgeIds: ['sb-rogue-pod'],
            kind: 'fail',
            ratePerSec: 0.9,
            failAtProgress: 0.78,
            phaseOffset: 0.35
          }
        : {
            id: 'sb-f-rogue',
            edgeIds: ['sb-rogue-pod'],
            kind: 'compensate',
            ratePerSec: 0.95,
            phaseOffset: 0.35
          }
    );
  }

  if (!isPlain && autoRotation) {
    flows.push({
      id: 'sb-f-ca',
      edgeIds: ['sb-ca-pod'],
      kind: 'health',
      ratePerSec: 0.45,
      phaseOffset: 0.6
    });
  }

  const metrics: MetricCardSpec[] = [
    { id: 'handshake', label: 'HANDSHAKE COST', value: handshakeValue, tone: handshakeTone },
    { id: 'transit', label: 'DATA IN TRANSIT', value: transitInfo.value, tone: transitInfo.tone },
    { id: 'caller-auth', label: 'CALLER AUTH', value: callerAuthInfo.value, tone: callerAuthInfo.tone },
    { id: 'security-result', label: 'THREAT RESULT', value: threatValue, tone: threatTone }
  ];

  return { nodes, edges, flows, metrics };
}

export const TLS_MTLS_DIAGRAM: LessonDiagramSpec = {
  slug: 'tls-mtls',
  legend: ['request', 'heavy', 'response', 'health', 'event', 'compensate', 'fail'],
  sandbox: {
    hint: 'Switch transport mode, compare TLS 1.2 vs 1.3, toggle 24h auto-rotation, and inject real security threats.',
    initialState: {
      transport: 'mtls-mesh',
      tlsVersion: 'tls13',
      autoRotation: true,
      threat: 'none'
    },
    controls: [
      {
        id: 'transport',
        kind: 'select',
        label: 'Transport Security',
        options: [
          { value: 'http-plain', label: 'Plaintext HTTP' },
          { value: 'tls-edge-only', label: 'Edge TLS Only' },
          { value: 'tls-reencrypt', label: 'TLS Re-Encrypt (1-Way)' },
          { value: 'mtls-mesh', label: 'mTLS Mesh (2-Way)' }
        ],
        defaultValue: 'mtls-mesh'
      },
      {
        id: 'tlsVersion',
        kind: 'select',
        label: 'TLS Version',
        options: [
          { value: 'tls12', label: 'TLS 1.2 (2-RTT)' },
          { value: 'tls13', label: 'TLS 1.3 (1-RTT)' }
        ],
        defaultValue: 'tls13'
      },
      {
        id: 'autoRotation',
        kind: 'toggle',
        label: 'Auto Cert Rotation (24h)',
        defaultValue: true
      },
      {
        id: 'threat',
        kind: 'select',
        label: 'Inject Threat',
        options: [
          { value: 'none', label: 'None (Healthy)' },
          { value: 'wifi-mitm', label: 'Public Wi-Fi MITM' },
          { value: 'rogue-pod', label: 'Rogue Pod in VPC' },
          { value: 'cert-expiry', label: '3 AM Cert Expiry' }
        ],
        defaultValue: 'none'
      }
    ],
    computeScene: computeTlsSandbox
  },
  steps: [
    // STEP 1 — PROBLEM: Plaintext HTTP
    {
      step: 1,
      shortLabel: 'Plaintext HTTP',
      badge: 'PROBLEM',
      title: 'Plaintext HTTP exposes tokens and payloads to every router on the path',
      summary: [
        'A mobile client calls http://api.bank.io over untrusted café Wi-Fi and ISP hops — headers, cookies, and JSON bodies travel in clear ASCII.',
        'Any intermediate router or MITM attacker can steal the Bearer token, hijack the session, or silently rewrite the payment amount in transit.'
      ],
      callout: {
        kind: 'warn',
        label: 'Zero confidentiality or integrity',
        text: 'Without TLS, the network offers neither encryption nor tamper detection — even a passive sniffer captures live credentials instantly.'
      },
      completedObjectives: [],
      metrics: [
        { id: 'handshake', label: 'HANDSHAKE COST', value: '0 RTT (HTTP)', tone: 'neutral' },
        { id: 'transit', label: 'DATA IN TRANSIT', value: 'Plaintext!', tone: 'bad' },
        { id: 'caller-auth', label: 'SERVER AUTH', value: 'None', tone: 'bad' },
        { id: 'security-result', label: 'THREAT RESULT', value: 'Intercepted!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.chainLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'sends Bearer', tone: 'warn' },
          bottomPill: 'http:// :80'
        },
        {
          id: 'wifi',
          kind: 'gateway',
          label: 'Public\nWi-Fi',
          pos: POS.chainMid,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'MITM Sniff!', tone: 'danger' },
          bottomPill: 'reads & edits'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payments\nAPI',
          pos: POS.chainRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'no TLS!', tone: 'danger' },
          bottomPill: 'plaintext HTTP'
        },
        {
          id: 'wire-card',
          kind: 'callout-card',
          label: 'Captured on the Wire',
          pos: POS.topCard,
          cardLines: [
            { text: 'POST http://api.bank.io/pay' },
            { text: 'Authorization: Bearer eyJhbG...' },
            { text: 'amount: 500 → tampered: 5000!', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-wifi', from: 'client', to: 'wifi', style: 'dashed', label: 'clear text' },
        { id: 'wifi-api', from: 'wifi', to: 'api', style: 'dashed', label: 'tampered!' }
      ],
      flows: [
        { id: 's1-req', edgeIds: ['c-wifi'], kind: 'request', ratePerSec: 0.85 },
        { id: 's1-tamper', edgeIds: ['wifi-api'], kind: 'fail', ratePerSec: 0.85, phaseOffset: 0.45 }
      ]
    },

    // STEP 2 — SOLUTION: TLS 1.3 1-RTT
    {
      step: 2,
      shortLabel: 'TLS 1.3 1-RTT',
      badge: 'SOLUTION',
      title: 'TLS 1.3 establishes an AEAD tunnel with Forward Secrecy in 1 RTT',
      summary: [
        'In TLS 1.3, the client sends ClientHello plus its ephemeral ECDHE key share right away; the server replies with ServerHello, its certificate, and Finished in a single round trip.',
        'All traffic is now protected by authenticated encryption (AES-GCM or ChaCha20-Poly1305) with Perfect Forward Secrecy — cutting handshake latency in half compared to TLS 1.2 (2 RTT).'
      ],
      callout: {
        kind: 'insight',
        label: 'Why Forward Secrecy matters',
        text: 'Ephemeral ECDHE session keys are discarded after each connection — even if the server private key leaks years later, recorded traffic stays undecipherable.'
      },
      changes: [
        { op: '+', text: 'Upgraded http:// → https:// with TLS 1.3 (1-RTT handshake)' },
        { op: '+', text: 'AEAD encryption (AES-GCM / ChaCha20) + ECDHE Forward Secrecy' },
        { op: '~', text: 'Wi-Fi MITM visibility: full payload → opaque ciphertext' }
      ],
      completedObjectives: [],
      metrics: [
        { id: 'handshake', label: 'HANDSHAKE COST', value: '1 RTT (TLS 1.3)', tone: 'good' },
        { id: 'transit', label: 'DATA IN TRANSIT', value: 'AEAD Encrypted', tone: 'good' },
        { id: 'caller-auth', label: 'FORWARD SECRECY', value: 'ECDHE (PFS)', tone: 'good' },
        { id: 'security-result', label: 'THREAT RESULT', value: 'Blocked ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.chainLeft,
          tone: 'green',
          status: 'healthy',
          badge: { text: '1-RTT ECDHE', tone: 'ok' },
          bottomPill: 'https:// :443'
        },
        {
          id: 'wifi',
          kind: 'gateway',
          label: 'Public\nWi-Fi',
          pos: POS.chainMid,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'sees ciphertext', tone: 'ok' },
          bottomPill: 'blind router'
        },
        {
          id: 'api',
          kind: 'server',
          label: 'Payments\nAPI',
          pos: POS.chainRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'TLS 1.3 ✓', tone: 'ok' },
          bottomPill: 'AEAD + PFS'
        },
        {
          id: 'hs-card',
          kind: 'callout-card',
          label: 'TLS 1.3 Handshake (1-RTT)',
          pos: POS.topCard,
          cardLines: [
            { text: '1. ClientHello + ECDHE key share →' },
            { text: '2. ← ServerHello + Cert + Finished' },
            { text: 'Encrypted AEAD tunnel ready (1 RTT!)', highlight: true }
          ]
        }
      ],
      edges: [
        { id: 'c-wifi', from: 'client', to: 'wifi', bidirectional: true, label: 'AES-GCM' },
        { id: 'wifi-api', from: 'wifi', to: 'api', bidirectional: true, label: 'encrypted' }
      ],
      flows: [
        { id: 's2-enc', edgeIds: ['c-wifi', 'wifi-api'], kind: 'response', ratePerSec: 0.9 },
        { id: 's2-hs', edgeIds: ['c-wifi', 'wifi-api'], kind: 'health', ratePerSec: 0.45, phaseOffset: 0.5 }
      ]
    },

    // STEP 3 — TECHNIQUE: Cert chain
    {
      step: 3,
      shortLabel: 'Cert chain',
      badge: 'TECHNIQUE',
      title: 'How the client trusts the server key: the X.509 certificate chain',
      summary: [
        'Encryption alone is useless if you encrypt to an attacker’s key. During the handshake, the server presents an X.509 certificate chain signed from a Leaf cert up through an Intermediate CA to a pre-installed Root CA.',
        'The client verifies every cryptographic signature, checks that the requested hostname matches a SAN entry (api.bank.io), and ensures the certificate has not expired (notAfter).'
      ],
      callout: {
        kind: 'warn',
        label: 'Never disable hostname checks',
        text: 'Installing a "TrustAllCerts" manager in Java or curl -k destroys TLS authentication — an active MITM can present any self-signed cert and decrypt everything.'
      },
      changes: [
        { op: '+', text: 'X.509 chain verification: Leaf → Intermediate CA → Root CA' },
        { op: '+', text: 'Strict SAN hostname match (api.bank.io) + notAfter check' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'handshake', label: 'LEAF SAN', value: 'api.bank.io ✓', tone: 'good' },
        { id: 'transit', label: 'CHAIN DEPTH', value: 'Leaf → Int → Root', tone: 'good' },
        { id: 'caller-auth', label: 'TRUST ANCHOR', value: 'OS Trust Store', tone: 'good' },
        { id: 'security-result', label: 'IMPERSONATION', value: 'Blocked ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Mobile\nApp',
          pos: POS.certClient,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'checks SAN + exp', tone: 'ok' },
          bottomPill: 'OS trust store'
        },
        {
          id: 'leaf-cert',
          kind: 'server',
          label: 'Leaf Cert\n(SAN)',
          pos: POS.certLeaf,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'api.bank.io', tone: 'ok' },
          bottomPill: 'notAfter valid'
        },
        {
          id: 'inter-ca',
          kind: 'gateway',
          label: 'Interm.\nCA',
          pos: POS.certInter,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'signs Leaf ✓', tone: 'ok' },
          bottomPill: 'online issuer'
        },
        {
          id: 'root-ca',
          kind: 'orchestrator',
          label: 'Trusted\nRoot CA',
          pos: POS.certRoot,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'offline anchor', tone: 'ok' },
          bottomPill: 'pre-installed'
        }
      ],
      edges: [
        { id: 'c-leaf', from: 'client', to: 'leaf-cert', bidirectional: true },
        { id: 'leaf-inter', from: 'leaf-cert', to: 'inter-ca', label: 'signed by' },
        { id: 'inter-root', from: 'inter-ca', to: 'root-ca' },
        { id: 'c-root', from: 'client', to: 'root-ca', style: 'dashed', label: 'pinned in OS trust store ✓' }
      ],
      flows: [
        { id: 's3-verify', edgeIds: ['c-leaf', 'leaf-inter', 'inter-root'], kind: 'health', ratePerSec: 0.75 },
        { id: 's3-anchor', edgeIds: ['c-root'], kind: 'response', ratePerSec: 0.55, phaseOffset: 0.4 }
      ]
    },

    // STEP 4 — TRADE-OFF: Edge vs Re-enc
    {
      step: 4,
      shortLabel: 'Edge vs Re-enc',
      badge: 'TRADE-OFF',
      title: 'Where does TLS end? Edge termination vs End-to-End re-encryption',
      summary: [
        'Edge Termination decrypts HTTPS at the Load Balancer / WAF and forwards plaintext HTTP inside the VPC — simplifying cert ops and L7 inspection, but leaving east-west traffic readable to anyone inside the network.',
        'End-to-End Re-Encryption opens a second TLS hop from the Load Balancer to every Spring Boot pod, closing internal sniffing gaps at a modest CPU/cert-management cost.'
      ],
      callout: {
        kind: 'tip',
        label: 'Defense in depth',
        text: 'PCI-DSS, HIPAA, and zero-trust architectures forbid plaintext internal hops — always re-encrypt from the edge gateway to application pods for sensitive domains.'
      },
      changes: [
        { op: '~', text: 'Path A (Edge Termination): TLS stops at LB → HTTP :8080 in VPC' },
        { op: '+', text: 'Path B (Re-Encryption): second TLS 1.3 hop to Pod B :8443' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'handshake', label: 'EDGE TERMIN.', value: '1 hop · HTTP VPC', tone: 'warn' },
        { id: 'transit', label: 'RE-ENCRYPT', value: 'TLS end-to-end', tone: 'good' },
        { id: 'caller-auth', label: 'WAF / L7', value: 'Works on both', tone: 'good' },
        { id: 'security-result', label: 'VPC SNIFFING', value: 'Closed on Pod B', tone: 'good' }
      ],
      nodes: [
        {
          id: 'client',
          kind: 'client',
          label: 'Client\nBrowser',
          pos: POS.splitLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'HTTPS :443', tone: 'ok' },
          bottomPill: 'public internet'
        },
        {
          id: 'lb',
          kind: 'load-balancer',
          label: 'Edge\nLB / WAF',
          pos: POS.splitMid,
          tone: 'amber',
          status: 'healthy',
          badge: { text: 'L7 inspects', tone: 'neutral' },
          bottomPill: 're-encrypt?'
        },
        {
          id: 'pod-plain',
          kind: 'server',
          label: 'Pod A\n(HTTP)',
          pos: POS.splitTopRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: 'plaintext VPC!', tone: 'warn' },
          bottomPill: 'fast · exposed'
        },
        {
          id: 'pod-tls',
          kind: 'server',
          label: 'Pod B\n(TLS)',
          pos: POS.splitBotRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 're-encrypted ✓', tone: 'ok' },
          bottomPill: 'e2e TLS'
        }
      ],
      edges: [
        { id: 'c-lb', from: 'client', to: 'lb', bidirectional: true, label: 'TLS 1.3' },
        { id: 'lb-plain', from: 'lb', to: 'pod-plain', style: 'dashed', label: 'HTTP :8080' },
        { id: 'lb-tls', from: 'lb', to: 'pod-tls', bidirectional: true, label: 'TLS :8443' }
      ],
      flows: [
        { id: 's4-plain', edgeIds: ['c-lb', 'lb-plain'], kind: 'heavy', ratePerSec: 0.7 },
        { id: 's4-tls', edgeIds: ['c-lb', 'lb-tls'], kind: 'response', ratePerSec: 0.9, phaseOffset: 0.4 }
      ]
    },

    // STEP 5 — PROBLEM: Rogue pod
    {
      step: 5,
      shortLabel: 'Rogue pod',
      badge: 'PROBLEM',
      title: 'One-way TLS proves the server — NOT who the caller is',
      summary: [
        'Suppose a low-trust marketing pod gets compromised via a dependency vulnerability and calls the internal Payments API directly over HTTPS.',
        'Standard one-way TLS happily succeeds! Because the server never verified a client certificate, any workload inside the VPC can complete the TLS handshake and invoke internal endpoints.'
      ],
      callout: {
        kind: 'warn',
        label: 'Flat VPC perimeter fails',
        text: 'One-way TLS encrypts the pipe, but it leaves caller authentication wide open — lateral movement inside Kubernetes bypasses edge firewalls completely.'
      },
      changes: [
        { op: '+', text: 'Compromised Rogue Pod calls internal Payments API directly' },
        { op: '-', text: 'One-way TLS accepts any caller without verifying workload identity' }
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'handshake', label: 'TLS MODE', value: '1-Way TLS', tone: 'warn' },
        { id: 'transit', label: 'DATA IN TRANSIT', value: 'Encrypted', tone: 'good' },
        { id: 'caller-auth', label: 'CALLER AUTH', value: 'None!', tone: 'bad' },
        { id: 'security-result', label: 'THREAT RESULT', value: 'Lateral Breach!', tone: 'bad' }
      ],
      nodes: [
        {
          id: 'legit-pod',
          kind: 'server',
          label: 'Checkout\nPod',
          pos: POS.callerTop,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'authorized', tone: 'ok' },
          bottomPill: 'verifies server'
        },
        {
          id: 'rogue-pod',
          kind: 'server',
          label: 'Rogue\nPod',
          pos: POS.callerBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'compromised!', tone: 'danger' },
          bottomPill: 'marketing pod'
        },
        {
          id: 'pay-api',
          kind: 'server',
          label: 'Payments\nAPI',
          pos: POS.targetMid,
          tone: 'amber',
          status: 'warning',
          badge: { text: '1-way TLS only!', tone: 'danger' },
          bottomPill: 'no client check'
        }
      ],
      edges: [
        { id: 'legit-pay', from: 'legit-pod', to: 'pay-api', bidirectional: true, label: '1-way TLS ✓' },
        { id: 'rogue-pay', from: 'rogue-pod', to: 'pay-api', style: 'dashed', label: 'TLS passes! 200 OK' }
      ],
      flows: [
        { id: 's5-legit', edgeIds: ['legit-pay'], kind: 'request', ratePerSec: 0.8 },
        { id: 's5-rogue', edgeIds: ['rogue-pay'], kind: 'compensate', ratePerSec: 0.9, phaseOffset: 0.35 }
      ]
    },

    // STEP 6 — SOLUTION: Mutual TLS
    {
      step: 6,
      shortLabel: 'Mutual TLS',
      badge: 'SOLUTION',
      title: 'Mutual TLS (mTLS) authenticates both server and caller at the TLS layer',
      summary: [
        'With Mutual TLS enabled (client-auth: NEED), the Payments API also requests and validates the caller’s X.509 workload certificate signed by the internal CA (SPIFFE / Istio / cert-manager).',
        'Checkout Pod presents its signed SPIFFE identity and connects smoothly, while the Rogue Pod lacks a trusted cert and is rejected during the TLS handshake before a single HTTP byte reaches Spring.'
      ],
      callout: {
        kind: 'insight',
        label: 'Zero-trust service identity',
        text: 'mTLS binds cryptographic identity (e.g., spiffe://prod/ns/checkout/sa/checkout) directly to the transport connection — no static API keys to leak or rotate manually.'
      },
      changes: [
        { op: '+', text: 'Internal CA (SPIRE / Istio) issues signed workload certs' },
        { op: '+', text: 'Payments API enforces client-auth: NEED + SAN check' },
        { op: '-', text: 'Rogue Pod dropped at TLS handshake (bad_certificate)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'handshake', label: 'TLS MODE', value: 'mTLS (2-Way)', tone: 'good' },
        { id: 'transit', label: 'DATA IN TRANSIT', value: 'End-to-End mTLS', tone: 'good' },
        { id: 'caller-auth', label: 'CALLER AUTH', value: 'Mutual X.509 ✓', tone: 'good' },
        { id: 'security-result', label: 'THREAT RESULT', value: 'Blocked ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'legit-pod',
          kind: 'server',
          label: 'Checkout\nPod',
          pos: POS.callerTop,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'SPIFFE cert ✓', tone: 'ok' },
          bottomPill: 'client X.509'
        },
        {
          id: 'rogue-pod',
          kind: 'server',
          label: 'Rogue\nPod',
          pos: POS.callerBot,
          tone: 'rose',
          status: 'overloaded',
          badge: { text: 'TLS Alert 42!', tone: 'danger' },
          bottomPill: 'no valid cert'
        },
        {
          id: 'ca',
          kind: 'orchestrator',
          label: 'Internal\nCA',
          pos: POS.caTop,
          tone: 'violet',
          status: 'healthy',
          badge: { text: 'SPIRE / Istio', tone: 'ok' },
          bottomPill: 'issues X.509'
        },
        {
          id: 'pay-api',
          kind: 'server',
          label: 'Payments\nAPI',
          pos: POS.targetLow,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'mTLS NEED ✓', tone: 'ok' },
          bottomPill: 'verifies SAN'
        }
      ],
      edges: [
        { id: 'ca-legit', from: 'ca', to: 'legit-pod', style: 'dashed' },
        { id: 'ca-pay', from: 'ca', to: 'pay-api', style: 'dashed' },
        { id: 'legit-pay', from: 'legit-pod', to: 'pay-api', bidirectional: true, label: 'mTLS ✓' },
        { id: 'rogue-pay', from: 'rogue-pod', to: 'pay-api', style: 'severed', label: 'bad_cert!' }
      ],
      flows: [
        { id: 's6-ok', edgeIds: ['legit-pay'], kind: 'response', ratePerSec: 0.9 },
        { id: 's6-block', edgeIds: ['rogue-pay'], kind: 'fail', ratePerSec: 0.85, failAtProgress: 0.78, phaseOffset: 0.35 },
        { id: 's6-ca', edgeIds: ['ca-legit'], kind: 'health', ratePerSec: 0.45, phaseOffset: 0.6 }
      ]
    },

    // STEP 7 — TECHNIQUE: Short-lived CA
    {
      step: 7,
      shortLabel: 'Short-lived CA',
      badge: 'TECHNIQUE',
      title: 'Automate short-lived 24h certs and hot-reload with Spring SSL Bundles',
      summary: [
        'Manually renewed 1-year certificates inevitably expire at 3 AM and trigger total cluster outages. Automated CAs (cert-manager, SPIRE, Istio) issue short-lived 24-hour leaf certs and rotate them at ~16 hours.',
        'Spring Boot 3.2+ SSL Bundles watch mounted PEM files and hot-reload both Tomcat and RestClient SSLContexts in memory — zero pod restarts and minimal blast radius if a key leaks.'
      ],
      callout: {
        kind: 'tip',
        label: 'Short TTL beats CRL/OCSP',
        text: 'A 24-hour workload certificate limits stolen-key exposure naturally without relying on brittle Certificate Revocation Lists (CRLs) during an outage.'
      },
      changes: [
        { op: '+', text: 'Automated 24h cert issuance + rotation before expiry' },
        { op: '+', text: 'Spring Boot SSL Bundle reload-on-update: true (0 restarts)' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'handshake', label: 'CERT TTL', value: '24 hours', tone: 'good' },
        { id: 'transit', label: 'ROTATION', value: 'Auto @ 16h', tone: 'good' },
        { id: 'caller-auth', label: 'POD RESTARTS', value: '0 (Hot reload)', tone: 'good' },
        { id: 'security-result', label: '3 AM OUTAGE', value: 'Eliminated ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'ca',
          kind: 'orchestrator',
          label: 'Auto CA\n(SPIRE)',
          pos: POS.splitLeft,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '24h TTL certs', tone: 'ok' },
          bottomPill: 'rotates @ 16h'
        },
        {
          id: 'agent',
          kind: 'gateway',
          label: 'Cert\nAgent',
          pos: POS.splitMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'writes PEM', tone: 'ok' },
          bottomPill: 'atomic mount'
        },
        {
          id: 'pod-1',
          kind: 'server',
          label: 'Spring\nPod 1',
          pos: POS.splitTopRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'hot-reload ✓', tone: 'ok' },
          bottomPill: 'SSL Bundle'
        },
        {
          id: 'pod-2',
          kind: 'server',
          label: 'Spring\nPod 2',
          pos: POS.splitBotRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: '0 restarts ✓', tone: 'ok' },
          bottomPill: 'SSL Bundle'
        }
      ],
      edges: [
        { id: 'ca-agent', from: 'ca', to: 'agent', label: 'sign 24h' },
        { id: 'agent-p1', from: 'agent', to: 'pod-1', style: 'dashed', label: 'hot reload' },
        { id: 'agent-p2', from: 'agent', to: 'pod-2', style: 'dashed', label: 'hot reload' }
      ],
      flows: [
        { id: 's7-p1', edgeIds: ['ca-agent', 'agent-p1'], kind: 'health', ratePerSec: 0.7 },
        { id: 's7-p2', edgeIds: ['ca-agent', 'agent-p2'], kind: 'event', ratePerSec: 0.7, phaseOffset: 0.5 }
      ]
    },

    // STEP 8 — TECHNIQUE: Session reuse
    {
      step: 8,
      shortLabel: 'Session reuse',
      badge: 'TECHNIQUE',
      title: 'Amortize TLS handshakes with HTTP/2 pools — and guard 0-RTT replay',
      summary: [
        'Opening a fresh TCP + mTLS handshake on every microservice call burns 15–60 ms of RTT and asymmetric CPU on every request. Persistent HTTP/1.1 keep-alive or multiplexed HTTP/2 pools amortize one handshake across thousands of calls.',
        'TLS 1.3 session tickets speed up reconnects, but be careful with 0-RTT early data: it lacks replay protection and must NEVER be enabled on non-idempotent POST payment endpoints!'
      ],
      callout: {
        kind: 'warn',
        label: '0-RTT replay hazard',
        text: 'An active network attacker can capture and replay a TLS 1.3 0-RTT packet — only allow 0-RTT on strictly idempotent GETs, or stick to standard 1-RTT + connection pooling.'
      },
      changes: [
        { op: '+', text: 'Persistent HTTP/2 connection pool reuses established mTLS' },
        { op: '~', text: 'Per-request TLS overhead: +45 ms cold → ~1 ms pooled' }
      ],
      completedObjectives: [0, 1],
      metrics: [
        { id: 'handshake', label: 'COLD CONN', value: '+45 ms / req', tone: 'bad' },
        { id: 'transit', label: 'POOLED HTTP/2', value: '~1 ms reuse ✓', tone: 'good' },
        { id: 'caller-auth', label: '0-RTT POST', value: 'Disabled (safe)', tone: 'good' },
        { id: 'security-result', label: 'CPU SAVED', value: '~95% handshake', tone: 'good' }
      ],
      nodes: [
        {
          id: 'caller',
          kind: 'server',
          label: 'Order\nService',
          pos: POS.splitLeft,
          tone: 'blue',
          status: 'healthy',
          badge: { text: '500 req/s', tone: 'neutral' },
          bottomPill: 'RestClient'
        },
        {
          id: 'pool',
          kind: 'cache',
          label: 'HTTP/2\nPool',
          pos: POS.splitMid,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'keep-alive ✓', tone: 'ok' },
          bottomPill: 'reuses mTLS'
        },
        {
          id: 'cold-api',
          kind: 'server',
          label: 'New Conn\nPer Req',
          pos: POS.splitTopRight,
          tone: 'amber',
          status: 'warning',
          badge: { text: '+45 ms CPU!', tone: 'danger' },
          bottomPill: 'full handshake'
        },
        {
          id: 'warm-api',
          kind: 'server',
          label: 'Pooled\nAPI Pod',
          pos: POS.splitBotRight,
          tone: 'green',
          status: 'healthy',
          badge: { text: '~1 ms reuse ✓', tone: 'ok' },
          bottomPill: 'no 0-RTT POST'
        }
      ],
      edges: [
        { id: 'caller-pool', from: 'caller', to: 'pool', bidirectional: true },
        { id: 'pool-cold', from: 'pool', to: 'cold-api', style: 'dashed', label: 'cold: +45ms' },
        { id: 'pool-warm', from: 'pool', to: 'warm-api', bidirectional: true, label: 'pooled: 1ms' }
      ],
      flows: [
        { id: 's8-cold', edgeIds: ['caller-pool', 'pool-cold'], kind: 'heavy', ratePerSec: 0.4 },
        { id: 's8-warm', edgeIds: ['caller-pool', 'pool-warm'], kind: 'response', ratePerSec: 1.15, phaseOffset: 0.3 }
      ]
    },

    // STEP 9 — PLAYGROUND: Sandbox
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Practice: test TLS, mTLS, rotation, and live attack scenarios',
      summary: [
        'Inject Public Wi-Fi MITM, Rogue Pod lateral movement, or a 3 AM Certificate Expiry, then switch between Plaintext HTTP, Edge TLS, Re-Encryption, and mTLS Mesh.',
        'Compare TLS 1.2 (2-RTT) vs TLS 1.3 (1-RTT) and toggle 24h auto-rotation to see how each defense holds up.'
      ],
      callout: {
        kind: 'tip',
        label: 'Summary checklist',
        text: 'Use TLS 1.3 (1-RTT + PFS) everywhere · verify full X.509 chains + SANs · enforce mTLS for east-west services · automate 24h cert rotation · pool connections and avoid 0-RTT on POSTs.'
      },
      completedObjectives: [0, 1],
      sandboxEnabled: true,
      metrics: [
        { id: 'handshake', label: 'HANDSHAKE COST', value: '1 RTT + mTLS', tone: 'good' },
        { id: 'transit', label: 'DATA IN TRANSIT', value: 'End-to-End mTLS', tone: 'good' },
        { id: 'caller-auth', label: 'CALLER AUTH', value: 'Mutual X.509 ✓', tone: 'good' },
        { id: 'security-result', label: 'THREAT RESULT', value: 'Protected ✓', tone: 'good' }
      ],
      nodes: [
        {
          id: 'sb-client',
          kind: 'client',
          label: 'External\nClient',
          pos: POS.sbClient,
          tone: 'blue',
          status: 'healthy',
          badge: { text: 'TLS 1.3 ✓', tone: 'ok' },
          bottomPill: '1-RTT AEAD'
        },
        {
          id: 'sb-lb',
          kind: 'load-balancer',
          label: 'Edge\nLB',
          pos: POS.sbLb,
          tone: 'teal',
          status: 'healthy',
          badge: { text: 'mTLS gateway ✓', tone: 'ok' },
          bottomPill: 'TLS to pods'
        },
        {
          id: 'sb-pod',
          kind: 'server',
          label: 'Payments\nPod',
          pos: POS.sbPod,
          tone: 'green',
          status: 'healthy',
          badge: { text: 'mTLS NEED ✓', tone: 'ok' },
          bottomPill: 'verifies SAN'
        },
        {
          id: 'sb-rogue',
          kind: 'server',
          label: 'Rogue\nPod',
          pos: POS.sbRogue,
          tone: 'stone',
          status: 'idle',
          badge: { text: 'dormant in VPC', tone: 'neutral' },
          bottomPill: 'untrusted pod'
        },
        {
          id: 'sb-ca',
          kind: 'orchestrator',
          label: 'Cluster\nCA',
          pos: POS.sbCa,
          tone: 'violet',
          status: 'healthy',
          badge: { text: '24h Auto-Rotate ✓', tone: 'ok' },
          bottomPill: 'SSL Bundle reload'
        }
      ],
      edges: [
        { id: 'sb-c-lb', from: 'sb-client', to: 'sb-lb', bidirectional: true, label: 'TLS 1.3' },
        { id: 'sb-lb-pod', from: 'sb-lb', to: 'sb-pod', bidirectional: true, label: 'mTLS' },
        { id: 'sb-rogue-pod', from: 'sb-rogue', to: 'sb-pod', style: 'dashed' },
        { id: 'sb-ca-pod', from: 'sb-ca', to: 'sb-pod', style: 'dashed' }
      ],
      flows: [
        { id: 'sb-f-main', edgeIds: ['sb-c-lb', 'sb-lb-pod'], kind: 'response', ratePerSec: 0.95 },
        { id: 'sb-f-ca', edgeIds: ['sb-ca-pod'], kind: 'health', ratePerSec: 0.45, phaseOffset: 0.6 }
      ]
    }
  ]
};
