import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

const POS = {
  subject: { gx: -4.2, gy: 0.4 },
  pep: { gx: -1.4, gy: 0.4 },
  pdp: { gx: 0.8, gy: -1.8 },
  ad: { gx: 0.8, gy: 1.8 },
  resource: { gx: 3.8, gy: 0.4 }
};

function computeZeroTrustSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mfaFido = Boolean(state.mfaFido ?? true);
  const devicePosture = Boolean(state.devicePosture ?? true);
  const adHardening = Boolean(state.adHardening ?? true);

  const aalLevel = mfaFido ? 'AAL3 (FIDO2/Hardware)' : 'AAL1 (Senha)';
  const accessDecision = mfaFido && devicePosture ? 'Permitido (Micro-sessão)' : 'Bloqueado / Step-up';
  const lateralRisk = adHardening ? 'Mitigado (Tiering + LAPS)' : 'Exposto (Kerberoasting/PtH)';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'subject',
      kind: 'client',
      label: 'Usuário & Endpoint',
      sublabel: devicePosture ? 'Win11/RHEL Hardened' : 'Sem conformidade',
      pos: POS.subject,
      tone: 'blue',
      status: devicePosture ? 'healthy' : 'warning'
    },
    {
      id: 'pep',
      kind: 'gateway',
      label: 'PEP (Proxy / ZTNA)',
      sublabel: accessDecision,
      pos: POS.pep,
      tone: 'teal',
      status: mfaFido && devicePosture ? 'healthy' : 'overloaded'
    },
    {
      id: 'pdp',
      kind: 'orchestrator',
      label: 'PDP (Policy Engine)',
      sublabel: aalLevel,
      pos: POS.pdp,
      tone: 'violet',
      status: mfaFido ? 'healthy' : 'warning'
    },
    {
      id: 'ad',
      kind: 'database',
      label: 'Active Directory',
      sublabel: adHardening ? 'Tier 0 + Protected Users' : 'DCs sem hardening',
      pos: POS.ad,
      tone: 'amber',
      status: adHardening ? 'healthy' : 'down'
    },
    {
      id: 'resource',
      kind: 'server',
      label: 'Recurso Crítico',
      sublabel: 'Acesso por requisição',
      pos: POS.resource,
      tone: 'green',
      status: 'healthy'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-s-pep', from: 'subject', to: 'pep', style: 'solid' },
    { id: 'e-pep-pdp', from: 'pep', to: 'pdp', style: 'solid', bidirectional: true },
    { id: 'e-pdp-ad', from: 'pdp', to: 'ad', style: 'solid' },
    { id: 'e-pep-res', from: 'pep', to: 'resource', style: mfaFido && devicePosture ? 'solid' : 'severed' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-zt',
      edgeIds: ['e-s-pep', 'e-pep-pdp', 'e-pep-res'],
      kind: mfaFido && devicePosture && adHardening ? 'health' : 'fail',
      ratePerSec: 1.4
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'aal', label: 'Nível NIST 800-63', value: aalLevel, tone: mfaFido ? 'good' : 'bad' },
    { id: 'pep', label: 'Decisão PEP', value: accessDecision, tone: mfaFido && devicePosture ? 'good' : 'warn' },
    { id: 'ad', label: 'Risco Active Directory', value: lateralRisk, tone: adHardening ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const ZERO_TRUST_IAM_AD_HARDENING_DIAGRAM: LessonDiagramSpec = {
  slug: 'zero-trust-iam-ad-hardening',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Zero Trust',
      title: '1. Arquitetura Zero Trust (NIST SP 800-207)',
      summary: [
        'Zero Trust elimina confiança implícita baseada em localização de rede ("Nunca confie, sempre verifique").',
        'O Policy Decision Point (PDP = Policy Engine + Policy Administrator) decide; o Policy Enforcement Point (PEP) aplica.'
      ],
      metrics: [
        { id: 'zt', label: 'Princípio', value: 'Nunca confiar, sempre verificar', tone: 'good' },
        { id: 'comps', label: 'Componentes', value: 'PDP (PE+PA) & PEP', tone: 'neutral' }
      ],
      nodes: [
        { id: 'subject', kind: 'client', label: 'Sujeito + Dispositivo', sublabel: 'Identidade + Telemetria', pos: POS.subject, tone: 'blue', status: 'healthy' },
        { id: 'pep', kind: 'gateway', label: 'PEP (Enforcement)', sublabel: 'Abre/fecha túnel por sessão', pos: POS.pep, tone: 'teal', status: 'healthy' },
        { id: 'pdp', kind: 'orchestrator', label: 'PDP (PE + PA)', sublabel: 'Avalia contexto e risco', pos: POS.pdp, tone: 'violet', status: 'healthy' },
        { id: 'resource', kind: 'server', label: 'Recurso Corporativo', sublabel: 'Microperímetro', pos: POS.resource, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'subject', to: 'pep', style: 'solid' },
        { id: 'e2', from: 'pep', to: 'pdp', style: 'solid', bidirectional: true },
        { id: 'e3', from: 'pep', to: 'resource', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e3'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: '800-63-4',
      title: '2. Identidade Digital (NIST SP 800-63-3/4), SAML & FIDO2',
      summary: [
        'O NIST SP 800-63-4 separa garantia em IAL (prova de identidade), AAL (autenticação: AAL3 exige MFA resistente a phishing por hardware) e FAL (federação SAML/OIDC).'
      ],
      metrics: [
        { id: 'aal3', label: 'AAL3', value: 'FIDO2 / WebAuthn', tone: 'good' },
        { id: 'fed', label: 'Federação (FAL)', value: 'SAML 2.0 / OIDC', tone: 'neutral' }
      ],
      nodes: [
        { id: 'subject', kind: 'client', label: 'Chave FIDO2 / Biometria', sublabel: 'Assinatura vinculada à origem', pos: POS.subject, tone: 'blue', status: 'healthy' },
        { id: 'pdp', kind: 'orchestrator', label: 'IdP (SAML / OIDC)', sublabel: 'IAL / AAL / FAL', pos: POS.pep, tone: 'violet', status: 'healthy' },
        { id: 'resource', kind: 'server', label: 'Service Provider (SP)', sublabel: 'Valida asserção assinada', pos: POS.resource, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'subject', to: 'pdp', style: 'solid' },
        { id: 'e2', from: 'pdp', to: 'resource', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'PROBLEM',
      shortLabel: 'Ataques AD',
      title: '3. Active Directory: Ameaças Clássicas & Hardening de DCs',
      summary: [
        'Sem hardening, atacantes exploram Kerberoasting (SPNs com RC4), Pass-the-Hash (NTLM), Golden Ticket (roubo do hash KRBTGT) e delegação irrestrita para dominar o domínio.'
      ],
      callout: {
        kind: 'warn',
        label: 'Alvo Crítico',
        text: 'O comprometimento da conta KRBTGT permite forjar Golden Tickets válidos para qualquer usuário do domínio.'
      },
      metrics: [
        { id: 'ad', label: 'Defesa AD', value: 'Tiering + Protected Users', tone: 'good' },
        { id: 'laps', label: 'Senhas Locais', value: 'Windows LAPS', tone: 'good' }
      ],
      nodes: [
        { id: 'subject', kind: 'users', label: 'Movimento Lateral', sublabel: 'PtH / Kerberoasting', pos: POS.subject, tone: 'rose', status: 'warning' },
        { id: 'ad', kind: 'database', label: 'Domain Controller', sublabel: 'Tier 0 isolado + AES Kerberos', pos: POS.pep, tone: 'amber', status: 'healthy' },
        { id: 'resource', kind: 'server', label: 'GPO & Auditoria', sublabel: 'Desabilitar NTLM/SMBv1', pos: POS.resource, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'subject', to: 'ad', style: 'dashed' },
        { id: 'e2', from: 'ad', to: 'resource', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'fail', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'TECHNIQUE',
      shortLabel: 'Win & RHEL',
      title: '4. Hardening de Windows 11/Server & Red Hat Enterprise Linux',
      summary: [
        'Windows 11/Server: BitLocker + TPM 2.0, Credential Guard (VBS), AppLocker/WDAC e CIS Benchmarks. RHEL: SELinux em modo Enforcing, firewalld, fapolicyd, PAM e auditd.'
      ],
      metrics: [
        { id: 'win', label: 'Windows 11/Srv', value: 'TPM 2.0 + Credential Guard', tone: 'good' },
        { id: 'rhel', label: 'RHEL', value: 'SELinux Enforcing + auditd', tone: 'good' }
      ],
      nodes: [
        { id: 'subject', kind: 'client', label: 'Windows 11 / Server', sublabel: 'BitLocker + WDAC + LAPS', pos: POS.subject, tone: 'blue', status: 'healthy' },
        { id: 'pep', kind: 'server', label: 'RHEL Server', sublabel: 'SELinux Enforcing + PAM', pos: POS.pep, tone: 'teal', status: 'healthy' },
        { id: 'resource', kind: 'database', label: 'Auditoria Central', sublabel: 'Event Forwarding + auditd', pos: POS.resource, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'subject', to: 'resource', style: 'solid' },
        { id: 'e2', from: 'pep', to: 'resource', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 5,
      badge: 'SOLUTION',
      shortLabel: 'Firewalls 800-41',
      title: '5. Segmentação & Firewalls (NIST SP 800-41 r1)',
      summary: [
        'O NIST SP 800-41 r1 recomenda arquitetura em camadas (DMZ, zonas internas), política Default-Deny (permitir apenas por exceção), inspeção stateful/aplicação e revisão periódica de regras.'
      ],
      metrics: [
        { id: 'fw', label: 'Política Base', value: 'Default-Deny', tone: 'good' },
        { id: 'seg', label: 'Zonas', value: 'DMZ + Microsegmentação', tone: 'good' }
      ],
      nodes: [
        { id: 'subject', kind: 'users', label: 'Internet / Não Confiável', sublabel: 'Tráfego externo', pos: POS.subject, tone: 'rose', status: 'warning' },
        { id: 'pep', kind: 'load-balancer', label: 'Firewall NGFW + DMZ', sublabel: 'Default-Deny + DPI', pos: POS.pep, tone: 'teal', status: 'healthy' },
        { id: 'resource', kind: 'server', label: 'Rede Interna Segmentada', sublabel: 'VLANs + ACLs L3/L7', pos: POS.resource, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'subject', to: 'pep', style: 'solid' },
        { id: 'e2', from: 'pep', to: 'resource', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '6. Sandbox: Simule Zero Trust, FIDO2 & Hardening do AD',
      summary: [
        'Alterne MFA FIDO2, conformidade do endpoint e hardening do Active Directory para observar o impacto na decisão do PEP e no risco de movimento lateral.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Combine FIDO2 (AAL3), postura do dispositivo e hardening do AD para aplicar Zero Trust efetivo.',
    controls: [
      { id: 'mfaFido', kind: 'toggle', label: 'MFA FIDO2 / WebAuthn (AAL3)', defaultValue: true },
      { id: 'devicePosture', kind: 'toggle', label: 'Endpoint Hardened (TPM + SELinux/WDAC)', defaultValue: true },
      { id: 'adHardening', kind: 'toggle', label: 'AD Hardening (Tiering + Protected Users)', defaultValue: true }
    ],
    initialState: {
      mfaFido: true,
      devicePosture: true,
      adHardening: true
    },
    computeScene: computeZeroTrustSandbox
  }
};
