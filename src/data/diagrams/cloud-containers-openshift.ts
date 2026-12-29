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
  entra: { gx: -4.2, gy: -1.4 },
  registry: { gx: -1.4, gy: -1.8 },
  cluster: { gx: 0.8, gy: 0.4 },
  netpol: { gx: -1.4, gy: 1.6 },
  runtime: { gx: 3.8, gy: 0.4 }
};

function computeCloudSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const signedImages = Boolean(state.signedImages ?? true);
  const networkPolicies = Boolean(state.networkPolicies ?? true);
  const runtimeProtection = Boolean(state.runtimeProtection ?? true);

  const supplyRisk = signedImages ? 'Baixo' : 'Imagem não verificada';
  const lateralMove = networkPolicies ? 'Bloqueado (Zero Trust)' : 'Permitido entre Namespaces';
  const runtimeStatus = runtimeProtection ? 'eBPF / Falco Ativo' : 'Sem detecção em execução';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'entra',
      kind: 'gateway',
      label: 'Microsoft Entra ID',
      sublabel: 'RBAC + Conditional Access',
      pos: POS.entra,
      tone: 'blue',
      status: 'healthy'
    },
    {
      id: 'registry',
      kind: 'database',
      label: 'Registry & Imagens',
      sublabel: signedImages ? 'Assinadas + Scan CVE' : 'Latest sem scan',
      pos: POS.registry,
      tone: 'amber',
      status: signedImages ? 'healthy' : 'warning'
    },
    {
      id: 'cluster',
      kind: 'orchestrator',
      label: 'K8s / OpenShift',
      sublabel: 'SCC / PodSecurity + Secrets',
      pos: POS.cluster,
      tone: 'violet',
      status: signedImages && networkPolicies ? 'healthy' : 'warning'
    },
    {
      id: 'netpol',
      kind: 'load-balancer',
      label: 'NetworkPolicies',
      sublabel: networkPolicies ? 'Default-Deny ativo' : 'Rede plana',
      pos: POS.netpol,
      tone: 'teal',
      status: networkPolicies ? 'healthy' : 'down'
    },
    {
      id: 'runtime',
      kind: 'server',
      label: 'Runtime Security',
      sublabel: runtimeStatus,
      pos: POS.runtime,
      tone: 'green',
      status: runtimeProtection ? 'healthy' : 'down'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-e-c', from: 'entra', to: 'cluster', style: 'solid' },
    { id: 'e-r-c', from: 'registry', to: 'cluster', style: signedImages ? 'solid' : 'dashed' },
    { id: 'e-n-c', from: 'netpol', to: 'cluster', style: networkPolicies ? 'solid' : 'severed' },
    { id: 'e-c-rt', from: 'cluster', to: 'runtime', style: runtimeProtection ? 'solid' : 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-k8s',
      edgeIds: ['e-r-c', 'e-c-rt'],
      kind: signedImages && networkPolicies && runtimeProtection ? 'health' : 'fail',
      ratePerSec: 1.4
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'supply', label: 'Supply Chain', value: supplyRisk, tone: signedImages ? 'good' : 'bad' },
    { id: 'lateral', label: 'Movimento Lateral', value: lateralMove, tone: networkPolicies ? 'good' : 'bad' },
    { id: 'runtime', label: 'Runtime', value: runtimeStatus, tone: runtimeProtection ? 'good' : 'warn' }
  ];

  return { nodes, edges, flows, metrics };
}

export const CLOUD_CONTAINERS_OPENSHIFT_DIAGRAM: LessonDiagramSpec = {
  slug: 'cloud-containers-openshift',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'NIST 800-145',
      title: '1. Modelos de Nuvem (NIST SP 800-145) & Responsabilidade',
      summary: [
        'O NIST SP 800-145 define IaaS, PaaS e SaaS e os modelos Privada, Comunitária, Pública e Híbrida.',
        'Dados, identidades e configuração sempre permanecem sob responsabilidade do contratante.'
      ],
      metrics: [
        { id: 'client', label: 'Sempre do Cliente', value: 'Dados + IAM + Config', tone: 'warn' },
        { id: 'models', label: 'IaaS vs SaaS', value: 'Controle vs Conveniência', tone: 'neutral' }
      ],
      nodes: [
        { id: 'entra', kind: 'gateway', label: 'Contratante (Cliente)', sublabel: 'Dados, IAM, App, SO (IaaS)', pos: POS.entra, tone: 'blue', status: 'healthy' },
        { id: 'cluster', kind: 'server', label: 'Provedor (CSP)', sublabel: 'Físico, Rede, Hypervisor', pos: POS.cluster, tone: 'teal', status: 'healthy' },
        { id: 'runtime', kind: 'database', label: 'CSPM / Guardrails', sublabel: 'Evita buckets públicos', pos: POS.runtime, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'entra', to: 'cluster', style: 'solid', bidirectional: true },
        { id: 'e2', from: 'cluster', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: 'Entra ID',
      title: '2. IAM em Nuvem & Microsoft Entra ID',
      summary: [
        'Em ambientes híbridos e multicloud, o provedor de identidade (como Microsoft Entra ID) centraliza SSO, Acesso Condicional baseado em risco/dispositivo e PIM (Just-in-Time).'
      ],
      metrics: [
        { id: 'entra', label: 'Entra ID', value: 'SSO + Conditional Access', tone: 'good' },
        { id: 'pim', label: 'PIM', value: 'Just-in-Time Roles', tone: 'good' }
      ],
      nodes: [
        { id: 'entra', kind: 'gateway', label: 'Microsoft Entra ID', sublabel: 'MFA + Risco de Sessão', pos: POS.entra, tone: 'blue', status: 'healthy' },
        { id: 'cluster', kind: 'orchestrator', label: 'Workloads Multicloud', sublabel: 'AWS / Azure / GCP / SaaS', pos: POS.cluster, tone: 'violet', status: 'healthy' },
        { id: 'runtime', kind: 'server', label: 'Auditoria & Logs', sublabel: 'Sign-in + Audit Logs', pos: POS.runtime, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'entra', to: 'cluster', style: 'solid' },
        { id: 'e2', from: 'cluster', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'NIST 800-190',
      title: '3. Segurança de Contêineres (NIST SP 800-190)',
      summary: [
        'O NIST SP 800-190 divide os riscos de contêineres em 5 camadas: Imagem, Registro, Orquestrador, Contêiner e SO Host.'
      ],
      callout: {
        kind: 'warn',
        label: 'Kernel Compartilhado',
        text: 'Contêineres NÃO têm kernel próprio como VMs; um escape de contêiner compromete o kernel compartilhado do nó.'
      },
      metrics: [
        { id: 'layers', label: '5 Camadas 800-190', value: 'Img/Reg/Orq/Cont/Host', tone: 'neutral' },
        { id: 'princ', label: 'Princípio', value: 'Non-root + ReadOnly FS', tone: 'good' }
      ],
      nodes: [
        { id: 'registry', kind: 'database', label: 'Imagem & Registry', sublabel: 'Distroless + Assinatura', pos: POS.registry, tone: 'amber', status: 'healthy' },
        { id: 'cluster', kind: 'orchestrator', label: 'Orquestrador (K8s)', sublabel: 'RBAC + Admission Control', pos: POS.cluster, tone: 'violet', status: 'healthy' },
        { id: 'runtime', kind: 'server', label: 'SO Host Compartilhado', sublabel: 'SELinux / Seccomp / AppArmor', pos: POS.runtime, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'registry', to: 'cluster', style: 'solid' },
        { id: 'e2', from: 'cluster', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'SOLUTION',
      shortLabel: 'OpenShift',
      title: '4. Kubernetes, Red Hat OpenShift & Segredos',
      summary: [
        'O Red Hat OpenShift endurece o Kubernetes via Security Context Constraints (SCC — impede root), SELinux obrigatório e gestão de segredos encriptados em etcd ou cofre externo.'
      ],
      metrics: [
        { id: 'scc', label: 'OpenShift SCC', value: 'Non-root por padrão', tone: 'good' },
        { id: 'sec', label: 'Segredos', value: 'KMS / Vault / ESO', tone: 'good' }
      ],
      nodes: [
        { id: 'cluster', kind: 'orchestrator', label: 'OpenShift Control Plane', sublabel: 'SCC + OPA/Kyverno', pos: POS.cluster, tone: 'violet', status: 'healthy' },
        { id: 'netpol', kind: 'load-balancer', label: 'NetworkPolicies', sublabel: 'Isolamento L3/L4 por Pod', pos: POS.netpol, tone: 'teal', status: 'healthy' },
        { id: 'runtime', kind: 'database', label: 'etcd + KMS / Vault', sublabel: 'Encryption at rest', pos: POS.runtime, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'netpol', to: 'cluster', style: 'solid' },
        { id: 'e2', from: 'cluster', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 5,
      badge: 'INSIGHT',
      shortLabel: 'Runtime',
      title: '5. Runtime Security & Proteção de Pipelines CI/CD',
      summary: [
        'Em execução, ferramentas baseadas em eBPF (como Falco/ACS) detectam syscalls anômalas. No CI/CD, tokens OIDC de curta duração substituem chaves estáticas.'
      ],
      metrics: [
        { id: 'rt', label: 'Runtime', value: 'eBPF Syscall Monitoring', tone: 'good' },
        { id: 'cicd', label: 'CI/CD', value: 'OIDC + Imutabilidade', tone: 'good' }
      ],
      nodes: [
        { id: 'registry', kind: 'orchestrator', label: 'Pipeline CI/CD', sublabel: 'OIDC + Cosign + SBOM', pos: POS.entra, tone: 'amber', status: 'healthy' },
        { id: 'cluster', kind: 'server', label: 'Pod em Execução', sublabel: 'Somente leitura', pos: POS.cluster, tone: 'blue', status: 'healthy' },
        { id: 'runtime', kind: 'gateway', label: 'Sensor eBPF Runtime', sublabel: 'Alerta & Kill de processo', pos: POS.runtime, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'registry', to: 'cluster', style: 'solid' },
        { id: 'e2', from: 'cluster', to: 'runtime', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '6. Sandbox: Hardening de Cluster Kubernetes / OpenShift',
      summary: [
        'Alterne assinatura de imagens, NetworkPolicies e monitoramento Runtime para observar os riscos de supply chain e movimento lateral.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Ative assinatura de imagens, NetworkPolicies e Runtime Security para proteger o cluster.',
    controls: [
      { id: 'signedImages', kind: 'toggle', label: 'Imagens Assinadas & Scan CVE', defaultValue: true },
      { id: 'networkPolicies', kind: 'toggle', label: 'NetworkPolicies (Default-Deny)', defaultValue: true },
      { id: 'runtimeProtection', kind: 'toggle', label: 'Runtime Security (eBPF/Falco)', defaultValue: true }
    ],
    initialState: {
      signedImages: true,
      networkPolicies: true,
      runtimeProtection: true
    },
    computeScene: computeCloudSandbox
  }
};
