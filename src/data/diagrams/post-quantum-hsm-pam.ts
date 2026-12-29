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
  admin: { gx: -4.2, gy: 0.4 },
  pam: { gx: -1.4, gy: -1.4 },
  hsm: { gx: -1.4, gy: 1.6 },
  pqc: { gx: 1.4, gy: 0.4 },
  vault: { gx: 3.8, gy: 0.4 }
};

function computePqcSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const cryptoSuite = String(state.cryptoSuite ?? 'pqc-hybrid');
  const useHsm = Boolean(state.useHsm ?? true);
  const usePam = Boolean(state.usePam ?? true);

  const quantumRes =
    cryptoSuite === 'pqc-hybrid'
      ? 'Resistente (ML-KEM + ML-DSA)'
      : 'Quebrado por Shor (RSA/ECC)';
  const keyProtection = useHsm ? 'Hardware FIPS 140-3' : 'Chave em disco/SO';
  const privAccess = usePam ? 'JIT + MFA + Gravação' : 'Senha estática compartilhada';

  const nodes: DiagramNodeSpec[] = [
    { id: 'admin', kind: 'users', label: 'Admin / Aplicação', sublabel: 'Solicita acesso ou chave', pos: POS.admin, tone: 'blue', status: 'healthy' },
    { id: 'pam', kind: 'gateway', label: 'Cofre PAM', sublabel: privAccess, pos: POS.pam, tone: 'amber', status: usePam ? 'healthy' : 'down' },
    { id: 'hsm', kind: 'database', label: 'HSM (Hardware)', sublabel: keyProtection, pos: POS.hsm, tone: 'teal', status: useHsm ? 'healthy' : 'warning' },
    { id: 'pqc', kind: 'orchestrator', label: 'Camada Criptográfica', sublabel: quantumRes, pos: POS.pqc, tone: 'violet', status: cryptoSuite === 'pqc-hybrid' ? 'healthy' : 'overloaded' },
    { id: 'vault', kind: 'server', label: 'Serviço Core / SFN', sublabel: 'Dados protegidos (HNDL)', pos: POS.vault, tone: 'green', status: cryptoSuite === 'pqc-hybrid' && useHsm && usePam ? 'healthy' : 'warning' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-a-p', from: 'admin', to: 'pam', style: usePam ? 'solid' : 'dashed' },
    { id: 'e-p-pq', from: 'pam', to: 'pqc', style: 'solid' },
    { id: 'e-h-pq', from: 'hsm', to: 'pqc', style: useHsm ? 'solid' : 'dashed' },
    { id: 'e-pq-v', from: 'pqc', to: 'vault', style: 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-pqc',
      edgeIds: ['e-a-p', 'e-p-pq', 'e-pq-v'],
      kind: cryptoSuite === 'pqc-hybrid' && useHsm && usePam ? 'health' : 'fail',
      ratePerSec: 1.4
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'qres', label: 'Ameaça Quântica', value: quantumRes, tone: cryptoSuite === 'pqc-hybrid' ? 'good' : 'bad' },
    { id: 'hsm', label: 'Custódia de Chaves', value: keyProtection, tone: useHsm ? 'good' : 'warn' },
    { id: 'pam', label: 'Acesso Privilegiado', value: privAccess, tone: usePam ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const POST_QUANTUM_HSM_PAM_DIAGRAM: LessonDiagramSpec = {
  slug: 'post-quantum-hsm-pam',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'PROBLEM',
      shortLabel: 'Shor & HNDL',
      title: '1. Impacto da Computação Quântica (Shor, Grover & HNDL)',
      summary: [
        'O algoritmo de Shor quebra toda a criptografia assimétrica clássica atual (RSA, ECC, Diffie-Hellman) em tempo polinomial.',
        'O algoritmo de Grover reduz pela metade a força efetiva de chaves simétricas (ex.: AES-128 cai para 64 bits efetivos — por isso recomenda-se AES-256). Risco imediato: Harvest Now, Decrypt Later (HNDL).'
      ],
      callout: {
        kind: 'warn',
        label: 'Atenção',
        text: 'Shor quebra RSA/ECC completamente; Grover apenas reduz pela metade o espaço de busca de AES/SHA (solução: dobrar o tamanho da chave, ex.: AES-256).'
      },
      metrics: [
        { id: 'shor', label: 'Alg. de Shor', value: 'Quebra RSA / ECC / DH', tone: 'bad' },
        { id: 'grover', label: 'Alg. de Grover', value: 'AES-256 continua seguro', tone: 'warn' }
      ],
      nodes: [
        { id: 'admin', kind: 'users', label: 'Adversário (HNDL)', sublabel: 'Captura tráfego hoje', pos: POS.admin, tone: 'rose', status: 'warning' },
        { id: 'pqc', kind: 'orchestrator', label: 'RSA-2048 / ECDSA', sublabel: 'Vulnerável ao Alg. Shor', pos: POS.pqc, tone: 'rose', status: 'down' },
        { id: 'vault', kind: 'database', label: 'Segredos Longa Vida', sublabel: 'Decifrados no futuro', pos: POS.vault, tone: 'amber', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'admin', to: 'pqc', style: 'dashed' },
        { id: 'e2', from: 'pqc', to: 'vault', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'fail', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: 'FIPS 203-205',
      title: '2. Padrões NIST PQC: FIPS 203, FIPS 204 & FIPS 205',
      summary: [
        'Em 2024 o NIST publicou os primeiros padrões PQC: FIPS 203 (ML-KEM, antigo CRYSTALS-Kyber, para encapsulamento de chaves baseado em reticulados); FIPS 204 (ML-DSA, antigo Dilithium, assinatura em reticulados); e FIPS 205 (SLH-DSA, antigo SPHINCS+, assinatura stateless baseada em hash).'
      ],
      metrics: [
        { id: 'f203', label: 'FIPS 203', value: 'ML-KEM (Troca Chaves)', tone: 'good' },
        { id: 'f204', label: 'FIPS 204 / 205', value: 'ML-DSA & SLH-DSA (Assin.)', tone: 'good' }
      ],
      nodes: [
        { id: 'pam', kind: 'gateway', label: 'FIPS 203: ML-KEM', sublabel: 'Lattice (KEM)', pos: POS.admin, tone: 'violet', status: 'healthy' },
        { id: 'pqc', kind: 'orchestrator', label: 'FIPS 204: ML-DSA', sublabel: 'Lattice (Assinatura)', pos: POS.pqc, tone: 'teal', status: 'healthy' },
        { id: 'vault', kind: 'server', label: 'FIPS 205: SLH-DSA', sublabel: 'Hash-based (Backup)', pos: POS.vault, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'pam', to: 'pqc', style: 'solid' },
        { id: 'e2', from: 'pqc', to: 'vault', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'Migração',
      title: '3. Planejamento de Migração PQC & Criptoagilidade',
      summary: [
        'A migração exige inventário criptográfico (CBOM — Cryptographic Bill of Materials), priorização de dados com longa vida útil, adoção de criptoagilidade e esquemas híbridos (clássico + PQC).'
      ],
      metrics: [
        { id: 'cbom', label: 'Inventário', value: 'CBOM + Priorização HNDL', tone: 'good' },
        { id: 'hyb', label: 'Transição', value: 'Modo Híbrido (X25519+ML-KEM)', tone: 'good' }
      ],
      nodes: [
        { id: 'admin', kind: 'client', label: 'Inventário CBOM', sublabel: 'Descobrir RSA/ECC/Certs', pos: POS.admin, tone: 'blue', status: 'healthy' },
        { id: 'pqc', kind: 'orchestrator', label: 'Camada Criptoágil', sublabel: 'Híbrido Clássico + PQC', pos: POS.pqc, tone: 'violet', status: 'healthy' },
        { id: 'vault', kind: 'server', label: 'TLS 1.3 / PKI PQC', sublabel: 'Troca sem reescrever app', pos: POS.vault, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'admin', to: 'pqc', style: 'solid' },
        { id: 'e2', from: 'pqc', to: 'vault', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'SOLUTION',
      shortLabel: 'HSM',
      title: '4. HSM (Hardware Security Module) & Ciclo de Vida de Chaves',
      summary: [
        'HSMs são dispositivos físicos dedicados (certificados FIPS 140-2/140-3) com proteção contra adulteração (tamper-resistant/responsive) onde chaves privadas nunca saem em texto claro.',
        'Integram-se via PKCS#11, KMIP ou APIs REST para geração (TRNG), rotação, uso criptográfico e destruição segura.'
      ],
      metrics: [
        { id: 'hsm', label: 'Garantia', value: 'Chave nunca sai do HW', tone: 'good' },
        { id: 'apis', label: 'Padrões', value: 'PKCS#11 / KMIP / JCE', tone: 'neutral' }
      ],
      nodes: [
        { id: 'pqc', kind: 'server', label: 'Aplicação / AC / Pix', sublabel: 'Envia hash para assinar', pos: POS.admin, tone: 'blue', status: 'healthy' },
        { id: 'hsm', kind: 'database', label: 'HSM (FIPS 140-3)', sublabel: 'TRNG + Zeroization on Tamper', pos: POS.pqc, tone: 'teal', status: 'healthy' },
        { id: 'vault', kind: 'gateway', label: 'Ciclo de Vida', sublabel: 'Geração -> Uso -> Rotação -> Destruição', pos: POS.vault, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'pqc', to: 'hsm', style: 'solid', bidirectional: true },
        { id: 'e2', from: 'hsm', to: 'vault', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 5,
      badge: 'SOLUTION',
      shortLabel: 'PAM',
      title: '5. Gestão de Acessos Privilegiados (PAM)',
      summary: [
        'Soluções PAM eliminam senhas compartilhadas de root/Administrator: armazenam credenciais em cofre, aplicam rotação automática, exigem MFA + aprovação Just-in-Time (JIT) e gravam sessões SSH/RDP em vídeo.'
      ],
      metrics: [
        { id: 'pam', label: 'Modelo', value: 'Zero Standing Privileges', tone: 'good' },
        { id: 'audit', label: 'Sessão', value: 'Proxy + Gravação + MFA', tone: 'good' }
      ],
      nodes: [
        { id: 'admin', kind: 'users', label: 'Operador / DBA', sublabel: 'Autentica com MFA', pos: POS.admin, tone: 'blue', status: 'healthy' },
        { id: 'pam', kind: 'gateway', label: 'Cofre & Proxy PAM', sublabel: 'Checkout JIT + Sem senha visível', pos: POS.pqc, tone: 'amber', status: 'healthy' },
        { id: 'vault', kind: 'server', label: 'Servidor / BD Crítico', sublabel: 'Sessão gravada e auditada', pos: POS.vault, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'admin', to: 'pam', style: 'solid' },
        { id: 'e2', from: 'pam', to: 'vault', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 6,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '6. Sandbox: Migração PQC, HSM & Controle PAM',
      summary: [
        'Alterne entre criptografia clássica e PQC híbrida, uso de HSM e cofre PAM para avaliar a resiliência contra ataques quânticos e abuso de privilégios.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Ative PQC híbrida (ML-KEM/ML-DSA), HSM FIPS 140-3 e cofre PAM para máxima proteção.',
    controls: [
      {
        id: 'cryptoSuite',
        kind: 'select',
        label: 'Suíte Criptográfica',
        options: [
          { value: 'pqc-hybrid', label: 'PQC Híbrida (ML-KEM + ML-DSA)' },
          { value: 'classic', label: 'Clássica apenas (RSA / ECC)' }
        ],
        defaultValue: 'pqc-hybrid'
      },
      { id: 'useHsm', kind: 'toggle', label: 'Custódia em HSM (FIPS 140-3)', defaultValue: true },
      { id: 'usePam', kind: 'toggle', label: 'Cofre PAM (JIT + Gravação)', defaultValue: true }
    ],
    initialState: {
      cryptoSuite: 'pqc-hybrid',
      useHsm: true,
      usePam: true
    },
    computeScene: computePqcSandbox
  }
};
