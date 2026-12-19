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
  pr: { gx: -3.2, gy: 3.2 },
  ci: { gx: -1.1, gy: 1.1 },
  registry: { gx: 1.1, gy: -1.1 },
  admission: { gx: 2.3, gy: -3.5 },
  prod: { gx: 3.5, gy: -2.3 },
  calloutTop: { gx: -2.7, gy: -2.7 }
};

function computeDevSecOpsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const cosign = Boolean(state.cosign ?? true);
  const admission = Boolean(state.admission ?? true);
  const rogueImage = Boolean(state.rogueImage ?? false);

  const blocked = rogueImage && admission;
  const breached = rogueImage && !admission;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'ci',
      kind: 'orchestrator',
      label: rogueImage ? 'Rogue Laptop\nPush' : 'CI + OIDC\nSAST/SCA',
      pos: POS.pr,
      tone: rogueImage ? 'rose' : 'blue',
      status: rogueImage ? 'warning' : 'healthy',
      badge: { text: rogueImage ? 'Bypassed CI!' : cosign ? 'Cosign Signed ✓' : 'Unsigned', tone: rogueImage ? 'danger' : cosign ? 'ok' : 'warn' }
    },
    {
      id: 'reg',
      kind: 'database',
      label: 'OCI Registry\n+ SBOM',
      pos: POS.ci,
      tone: 'violet',
      status: 'healthy',
      badge: { text: rogueImage ? 'No Signature' : cosign ? 'SLSA + SBOM' : 'No SBOM', tone: rogueImage || !cosign ? 'warn' : 'ok' }
    },
    {
      id: 'adm',
      kind: 'gateway',
      label: admission ? 'Kyverno / OPA\nAdmission' : 'No Admission\nWebhook',
      pos: POS.registry,
      tone: admission ? 'teal' : 'amber',
      status: admission ? 'healthy' : 'warning',
      badge: { text: blocked ? 'BLOCKED 403 ✓' : admission ? 'Verify Sig ✓' : 'Bypassed!', tone: blocked ? 'ok' : admission ? 'ok' : 'danger' }
    },
    {
      id: 'prod',
      kind: 'server',
      label: 'K8s Prod\nWorkloads',
      pos: POS.prod,
      tone: breached ? 'rose' : 'green',
      status: breached ? 'overloaded' : 'healthy',
      badge: { text: breached ? 'COMPROMISED!' : 'Non-Root Safe ✓', tone: breached ? 'danger' : 'ok' }
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'ci', to: 'reg' },
    { id: 'e2', from: 'reg', to: 'adm' },
    { id: 'e3', from: 'adm', to: 'prod', style: blocked ? 'severed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1', 'e2'], kind: rogueImage ? 'fail' : 'event', ratePerSec: 0.9, failAtProgress: blocked ? 0.95 : undefined },
    ...(blocked ? [] : [{ id: 'f2', edgeIds: ['e3'], kind: (breached ? 'fail' : 'request') as 'fail' | 'request', ratePerSec: 0.9 }])
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'gate', label: 'CLUSTER GATE', value: blocked ? 'Blocked ✓' : breached ? 'BREACHED!' : 'Verified ✓', tone: breached ? 'bad' : 'good' },
    { id: 'sig', label: 'PROVENANCE', value: rogueImage ? 'Unsigned!' : cosign ? 'Cosign + SLSA' : 'Unsigned', tone: rogueImage || !cosign ? 'warn' : 'good' },
    { id: 'sbom', label: 'SBOM TRACE', value: cosign ? '< 5s Query' : 'Missing', tone: cosign ? 'good' : 'warn' },
    { id: 'runtime', label: 'PRIVILEGE', value: breached ? 'Root Shell!' : 'Non-Root ✓', tone: breached ? 'bad' : 'good' }
  ];

  return { nodes, edges, flows, metrics };
}

export const DEVSECOPS_SUPPLY_CHAIN_DIAGRAM: LessonDiagramSpec = {
  slug: 'devsecops-supply-chain',
  legend: ['request', 'event', 'health', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Supply Attack',
      badge: 'PROBLEM',
      title: 'Unverified dependencies and CI bypasses compromise production',
      summary: [
        'Attackers target the build pipeline itself: typosquatted packages steal static CI tokens, or engineers push unverified local images straight to prod.',
        'Without cryptographic provenance, Kubernetes cannot tell a trusted CI build from a tampered container.'
      ],
      callout: { kind: 'warn', label: 'Supply-chain risk', text: 'If you only scan in CI, anyone with registry push access or kubectl can bypass your security checks.' },
      metrics: [
        { id: 'gate', label: 'CLUSTER GATE', value: 'None!', tone: 'bad' },
        { id: 'sig', label: 'PROVENANCE', value: 'Unsigned', tone: 'bad' },
        { id: 'sbom', label: 'CVE TRACE', value: 'Days of grep', tone: 'bad' },
        { id: 'runtime', label: 'CI SECRETS', value: 'Static Keys!', tone: 'bad' }
      ],
      nodes: [
        { id: 'rogue', kind: 'client', label: 'Compromised\nDep / Push', pos: POS.pr, tone: 'rose', status: 'warning', badge: { text: 'Malicious pkg', tone: 'danger' } },
        { id: 'reg', kind: 'database', label: 'OCI\nRegistry', pos: POS.ci, tone: 'amber', status: 'warning', badge: { text: 'No signature', tone: 'warn' } },
        { id: 'prod', kind: 'server', label: 'K8s Prod\nCluster', pos: POS.registry, tone: 'rose', status: 'overloaded', badge: { text: 'Root Pod!', tone: 'danger' } }
      ],
      edges: [
        { id: 'e1', from: 'rogue', to: 'reg' },
        { id: 'e2', from: 'reg', to: 'prod' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'fail', ratePerSec: 1.0 }]
    },
    {
      step: 2,
      shortLabel: 'Shift-Left PR',
      badge: 'TECHNIQUE',
      title: 'Shift-left checks catch secrets and SAST/SCA bugs on the PR',
      summary: [
        'Pre-commit and PR pipelines run secret scanning (Gitleaks), static analysis (Semgrep), and dependency SCA before code ever merges.',
        'Catching vulnerabilities at the PR stage is 10x cheaper than patching production.'
      ],
      metrics: [
        { id: 'gate', label: 'PR GATE', value: 'SAST + SCA', tone: 'good' },
        { id: 'sig', label: 'SECRETS', value: 'Gitleaks ✓', tone: 'good' },
        { id: 'sbom', label: 'LOCKFILE', value: 'Pinned SHAs', tone: 'good' },
        { id: 'runtime', label: 'FEEDBACK', value: '< 2 min', tone: 'good' }
      ],
      nodes: [
        { id: 'pr', kind: 'client', label: 'Developer\nPull Request', pos: POS.pr, tone: 'blue', status: 'healthy', badge: { text: 'git push', tone: 'ok' } },
        { id: 'scan', kind: 'orchestrator', label: 'SAST + SCA\n+ Secrets', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: '0 Critical ✓', tone: 'ok' } },
        { id: 'main', kind: 'gateway', label: 'Protected\nMain Branch', pos: POS.registry, tone: 'green', status: 'healthy', badge: { text: 'Merged ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'pr', to: 'scan' },
        { id: 'e2', from: 'scan', to: 'main' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'event', ratePerSec: 0.9 }]
    },
    {
      step: 3,
      shortLabel: 'OIDC Runners',
      badge: 'TECHNIQUE',
      title: 'Ephemeral OIDC runners eliminate static cloud credentials',
      summary: [
        'Instead of storing long-lived AWS/GCP keys in CI secrets, the runner exchanges a short-lived GitHub OIDC token for scoped temporary IAM credentials.',
        'Even if a build log leaks, the token expires in minutes and cannot be reused from outside.'
      ],
      metrics: [
        { id: 'gate', label: 'CI AUTH', value: 'OIDC Federation', tone: 'good' },
        { id: 'sig', label: 'STATIC KEYS', value: '0 Stored ✓', tone: 'good' },
        { id: 'sbom', label: 'TTL', value: '15 min', tone: 'good' },
        { id: 'runtime', label: 'BLAST RADIUS', value: '1 Repo/Branch', tone: 'good' }
      ],
      nodes: [
        { id: 'ci', kind: 'orchestrator', label: 'Ephemeral\nCI Runner', pos: POS.pr, tone: 'blue', status: 'healthy', badge: { text: 'OIDC JWT', tone: 'ok' } },
        { id: 'sts', kind: 'gateway', label: 'Cloud STS\nIAM Role', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: 'Short-lived ✓', tone: 'ok' } },
        { id: 'reg', kind: 'database', label: 'Artifact\nRegistry', pos: POS.registry, tone: 'violet', status: 'healthy', badge: { text: 'Scoped Push', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'ci', to: 'sts' },
        { id: 'e2', from: 'sts', to: 'reg' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 0.9 }]
    },
    {
      step: 4,
      shortLabel: 'Distroless',
      badge: 'TECHNIQUE',
      title: 'Distroless base images strip shells and cut OS CVEs by 80%+',
      summary: [
        'Multi-stage Docker builds compile in a full SDK image, then copy only the binary/JAR into a minimal Distroless image.',
        'With no bash, curl, or apt inside the container, attackers who exploit an app bug have no shell tools to pivot.'
      ],
      metrics: [
        { id: 'gate', label: 'BASE IMAGE', value: 'Distroless', tone: 'good' },
        { id: 'sig', label: 'OS CVES', value: '-85% Surface', tone: 'good' },
        { id: 'sbom', label: 'SHELL/CURL', value: 'Removed ✓', tone: 'good' },
        { id: 'runtime', label: 'IMAGE SIZE', value: '45 MB', tone: 'good' }
      ],
      nodes: [
        { id: 'build', kind: 'orchestrator', label: 'Stage 1\nSDK Builder', pos: POS.pr, tone: 'amber', status: 'healthy', bottomPill: 'compiles binary' },
        { id: 'dist', kind: 'server', label: 'Stage 2\nDistroless', pos: POS.ci, tone: 'green', status: 'healthy', badge: { text: 'No sh / apt ✓', tone: 'ok' } }
      ],
      edges: [{ id: 'e1', from: 'build', to: 'dist', label: 'COPY binary' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 0.9 }]
    },
    {
      step: 5,
      shortLabel: 'SBOM & Trivy',
      badge: 'TECHNIQUE',
      title: 'Generate CycloneDX SBOMs and scan images before push',
      summary: [
        'Trivy/Syft inspects every OS and language package inside the final image, emitting a machine-readable SBOM alongside the sha256 digest.',
        'When a new zero-day CVE drops, security queries the SBOM catalog to find affected services in seconds.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'gate', label: 'TRIVY SCAN', value: '0 Critical ✓', tone: 'good' },
        { id: 'sig', label: 'SBOM FORMAT', value: 'CycloneDX', tone: 'good' },
        { id: 'sbom', label: 'ZERO-DAY QUERY', value: '< 5 seconds ✓', tone: 'good' },
        { id: 'runtime', label: 'ATTESTATION', value: 'Attached', tone: 'good' }
      ],
      nodes: [
        { id: 'ci', kind: 'orchestrator', label: 'Trivy / Syft\nScanner', pos: POS.pr, tone: 'teal', status: 'healthy', badge: { text: 'KEV + Critical', tone: 'ok' } },
        { id: 'reg', kind: 'database', label: 'OCI Registry\n+ SBOM', pos: POS.ci, tone: 'violet', status: 'healthy', badge: { text: 'sbom.json ✓', tone: 'ok' } }
      ],
      edges: [{ id: 'e1', from: 'ci', to: 'reg' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 0.9 }]
    },
    {
      step: 6,
      shortLabel: 'Cosign & SLSA',
      badge: 'TECHNIQUE',
      title: 'Cosign signs images and SLSA provenance cryptographically',
      summary: [
        'After passing all scans, CI signs the image digest with Cosign (Sigstore keyless OIDC) and records the signature in the transparency log.',
        'Any single bit changed after the build invalidates the signature immediately.'
      ],
      metrics: [
        { id: 'gate', label: 'SIGNATURE', value: 'Cosign Keyless', tone: 'good' },
        { id: 'sig', label: 'SLSA LEVEL', value: 'Provenance v1', tone: 'good' },
        { id: 'sbom', label: 'TRANSPARENCY', value: 'Rekor Log ✓', tone: 'good' },
        { id: 'runtime', label: 'TAMPER PROOF', value: 'sha256 bound', tone: 'good' }
      ],
      nodes: [
        { id: 'ci', kind: 'orchestrator', label: 'Cosign\nSign Digest', pos: POS.pr, tone: 'blue', status: 'healthy', badge: { text: 'OIDC Sigstore', tone: 'ok' } },
        { id: 'reg', kind: 'database', label: 'OCI Registry\n.sig + .att', pos: POS.ci, tone: 'violet', status: 'healthy', badge: { text: 'Signed ✓', tone: 'ok' } }
      ],
      edges: [{ id: 'e1', from: 'ci', to: 'reg' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 0.9 }]
    },
    {
      step: 7,
      shortLabel: 'Admission Gate',
      badge: 'SOLUTION',
      title: 'Kyverno/OPA Admission Controllers block unsigned pods at the cluster',
      summary: [
        'Before etcd persists any Pod, the Admission webhook verifies its Cosign signature and enforces runAsNonRoot + dropped Linux capabilities.',
        'Even a rogue engineer with kubectl access cannot deploy an unsigned or privileged container.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'gate', label: 'ADMISSION', value: 'Kyverno Enforce', tone: 'good' },
        { id: 'sig', label: 'UNSIGNED POD', value: 'Rejected 403 ✓', tone: 'good' },
        { id: 'sbom', label: 'SECURITY CTX', value: 'Non-Root ✓', tone: 'good' },
        { id: 'runtime', label: 'CAPABILITIES', value: 'Drop ALL ✓', tone: 'good' }
      ],
      nodes: [
        { id: 'reg', kind: 'database', label: 'OCI Registry\n(Signed)', pos: POS.pr, tone: 'violet', status: 'healthy' },
        { id: 'adm', kind: 'gateway', label: 'Kyverno\nAdmission', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: 'Sig + NonRoot ✓', tone: 'ok' } },
        { id: 'prod', kind: 'server', label: 'Prod Pods\nHardened', pos: POS.registry, tone: 'green', status: 'healthy', badge: { text: 'Verified ✓', tone: 'ok' } }
      ],
      edges: [
        { id: 'e1', from: 'reg', to: 'adm' },
        { id: 'e2', from: 'adm', to: 'prod' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.0 }]
    },
    {
      step: 8,
      shortLabel: 'Runtime & Vault',
      badge: 'INSIGHT',
      title: 'Short-lived Vault secrets and runtime alerts complete defense-in-depth',
      summary: [
        'External Secrets Operator injects short-lived Vault leases into Pods rather than static Secrets in Git.',
        'Runtime eBPF monitors (Falco/Tetragon) alert immediately if a container ever attempts an unexpected shell or outbound connection.'
      ],
      metrics: [
        { id: 'gate', label: 'SECRETS', value: 'Vault Dynamic', tone: 'good' },
        { id: 'sig', label: 'RUNTIME', value: 'eBPF Monitor', tone: 'good' },
        { id: 'sbom', label: 'CHAIN', value: 'PR -> Pod ✓', tone: 'good' },
        { id: 'runtime', label: 'LEAST PRIV', value: 'Enforced ✓', tone: 'good' }
      ],
      nodes: [
        { id: 'card', kind: 'callout-card', label: 'Supply Chain\nZero Trust', pos: POS.calloutTop, tone: 'teal', cardLines: [{ text: 'PR Scan -> SBOM -> Cosign', highlight: true }, { text: 'Kyverno Gate -> Vault + eBPF' }] },
        { id: 'vault', kind: 'gateway', label: 'Vault /\nExt Secrets', pos: POS.ci, tone: 'teal', status: 'healthy', badge: { text: '1h DB Lease', tone: 'ok' } },
        { id: 'prod', kind: 'server', label: 'Hardened\nProd Pod', pos: POS.registry, tone: 'green', status: 'healthy', badge: { text: 'eBPF Watched', tone: 'ok' } }
      ],
      edges: [{ id: 'e1', from: 'vault', to: 'prod' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 0.9 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Test Cosign signing and Admission Control against rogue image pushes',
      summary: [
        'Simulate a rogue unsigned push with Admission Control enabled vs disabled to see how cluster-boundary enforcement stops bypasses.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'gate', label: 'CLUSTER GATE', value: 'Verified ✓', tone: 'good' },
        { id: 'sig', label: 'PROVENANCE', value: 'Cosign + SLSA', tone: 'good' },
        { id: 'sbom', label: 'SBOM TRACE', value: '< 5s Query', tone: 'good' },
        { id: 'runtime', label: 'PRIVILEGE', value: 'Non-Root ✓', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Push a rogue unsigned image and toggle Kyverno/OPA Admission Control.',
    controls: [
      { id: 'cosign', kind: 'toggle', label: 'Cosign Signing + SBOM in CI', defaultValue: true },
      { id: 'admission', kind: 'toggle', label: 'Kyverno / OPA Admission Gate', defaultValue: true },
      { id: 'rogueImage', kind: 'toggle', label: 'Simulate Rogue Unsigned Push', defaultValue: false }
    ],
    initialState: { cosign: true, admission: true, rogueImage: false },
    computeScene: computeDevSecOpsSandbox
  }
};
