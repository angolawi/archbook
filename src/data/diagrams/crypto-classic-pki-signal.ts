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
  alice: { gx: -4.2, gy: 0.4 },
  kex: { gx: -1.4, gy: -1.4 },
  cipher: { gx: 0.8, gy: 0.4 },
  pki: { gx: -1.4, gy: 1.6 },
  bob: { gx: 3.8, gy: 0.4 }
};

function computeCryptoSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const cipher = String(state.cipher ?? 'aes-gcm');
  const hash = String(state.hash ?? 'sha256');
  const pfs = Boolean(state.pfs ?? true);

  const cipherStatus = cipher === 'aes-gcm' ? 'AEAD Seguro (Conf + Int)' : cipher === 'aes-ecb' ? 'Inseguro (Vaza padrões)' : 'Legado/Quebrado';
  const hashStatus = hash === 'sha256' || hash === 'sha3' ? 'Resistente a colisões' : 'Colisão quebrada!';
  const pfsStatus = pfs ? 'ECDHE / Signal Ratchet' : 'Sem Sigilo Perfeito';

  const isSecure = cipher === 'aes-gcm' && (hash === 'sha256' || hash === 'sha3') && pfs;

  const nodes: DiagramNodeSpec[] = [
    { id: 'alice', kind: 'client', label: 'Remetente (Alice)', sublabel: 'Chave de Sessão', pos: POS.alice, tone: 'blue', status: 'healthy' },
    { id: 'kex', kind: 'gateway', label: 'Troca de Chaves', sublabel: pfsStatus, pos: POS.kex, tone: 'violet', status: pfs ? 'healthy' : 'warning' },
    { id: 'cipher', kind: 'orchestrator', label: `Cifra: ${cipher.toUpperCase()}`, sublabel: cipherStatus, pos: POS.cipher, tone: isSecure ? 'teal' : 'rose', status: cipher === 'aes-gcm' ? 'healthy' : 'overloaded' },
    { id: 'pki', kind: 'database', label: `Hash: ${hash.toUpperCase()}`, sublabel: hashStatus, pos: POS.pki, tone: 'amber', status: hash === 'md5' || hash === 'sha1' ? 'down' : 'healthy' },
    { id: 'bob', kind: 'server', label: 'Destinatário (Bob)', sublabel: isSecure ? 'Mensagem íntegra' : 'Vulnerável a ataque', pos: POS.bob, tone: 'green', status: isSecure ? 'healthy' : 'warning' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-a-k', from: 'alice', to: 'kex', style: 'solid' },
    { id: 'e-k-c', from: 'kex', to: 'cipher', style: 'solid' },
    { id: 'e-p-c', from: 'pki', to: 'cipher', style: 'solid' },
    { id: 'e-c-b', from: 'cipher', to: 'bob', style: isSecure ? 'solid' : 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-cry', edgeIds: ['e-a-k', 'e-k-c', 'e-c-b'], kind: isSecure ? 'health' : 'fail', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'cip', label: 'Cifra & Modo', value: cipherStatus, tone: cipher === 'aes-gcm' ? 'good' : 'bad' },
    { id: 'hsh', label: 'Função Hash', value: hashStatus, tone: hash === 'sha256' || hash === 'sha3' ? 'good' : 'bad' },
    { id: 'pfs', label: 'Forward Secrecy', value: pfsStatus, tone: pfs ? 'good' : 'warn' }
  ];

  return { nodes, edges, flows, metrics };
}

export const CRYPTO_CLASSIC_PKI_SIGNAL_DIAGRAM: LessonDiagramSpec = {
  slug: 'crypto-classic-pki-signal',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Simétrica/Modos',
      title: '1. Cifras Simétricas & Modos de Operação',
      summary: [
        'Criptografia simétrica usa a mesma chave para cifrar e decifrar (AES, Twofish, Blowfish, IDEA, 3DES e RC4 — estes dois últimos obsoletos).',
        'Modos de operação importam: ECB repete blocos idênticos (vaza padrões); CBC precisa de IV único; CTR/GCM transformam em cifra de fluxo; GCM é AEAD (confidencialidade + autenticidade).'
      ],
      metrics: [
        { id: 'aes', label: 'Padrão Atual', value: 'AES-GCM (AEAD)', tone: 'good' },
        { id: 'ecb', label: 'Modo Inseguro', value: 'ECB (sem difusão)', tone: 'bad' }
      ],
      nodes: [
        { id: 'alice', kind: 'client', label: 'Texto Claro', sublabel: 'Blocos de 128 bits (AES)', pos: POS.alice, tone: 'blue', status: 'healthy' },
        { id: 'cipher', kind: 'orchestrator', label: 'AES-GCM (AEAD)', sublabel: 'Nonce + Tag de Autenticação', pos: POS.cipher, tone: 'teal', status: 'healthy' },
        { id: 'bob', kind: 'server', label: 'Texto Cifrado + Tag', sublabel: 'Confidencialidade + Integridade', pos: POS.bob, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'alice', to: 'cipher', style: 'solid' },
        { id: 'e2', from: 'cipher', to: 'bob', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'TECHNIQUE',
      shortLabel: 'Assimétrica & DH',
      title: '2. Assimétrica (RSA, ECC), Diffie-Hellman & Protocolo Signal',
      summary: [
        'RSA (fatoração) e ECC (curvas elípticas, chaves menores) permitem assinatura digital e troca de chaves. Diffie-Hellman (ECDHE) garante Sigilo Perfeito (Forward Secrecy).',
        'O Protocolo Signal combina X3DH + Double Ratchet para renovar chaves a cada mensagem (Forward + Post-Compromise Security).'
      ],
      metrics: [
        { id: 'ecc', label: 'ECC 256 bits', value: '≈ RSA 3072 bits', tone: 'good' },
        { id: 'sig', label: 'Signal', value: 'X3DH + Double Ratchet', tone: 'good' }
      ],
      nodes: [
        { id: 'alice', kind: 'client', label: 'Alice (Chave Privada)', sublabel: 'X3DH + Ratchet', pos: POS.alice, tone: 'blue', status: 'healthy' },
        { id: 'kex', kind: 'gateway', label: 'Acordo ECDHE', sublabel: 'Chave efêmera por sessão', pos: POS.cipher, tone: 'violet', status: 'healthy' },
        { id: 'bob', kind: 'server', label: 'Bob (Chave Pública)', sublabel: 'Forward Secrecy ativo', pos: POS.bob, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'alice', to: 'kex', style: 'solid' },
        { id: 'e2', from: 'kex', to: 'bob', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'Hashes & PKI',
      title: '3. Hashes Criptográficos (MD5, SHA-1/2/3) & Certificação Digital',
      summary: [
        'MD5 (128 bits) e SHA-1 (160 bits) sofrem ataques práticos de colisão e estão obsoletos. Use SHA-2 (SHA-256/512) ou SHA-3 (Keccak).',
        'Na PKI (ICP-Brasil), a AC Raiz valida ACs intermediárias que assinam certificados X.509 vinculando chave pública à identidade.'
      ],
      metrics: [
        { id: 'hash', label: 'Seguros', value: 'SHA-2 / SHA-3', tone: 'good' },
        { id: 'pki', label: 'Padrão Cert.', value: 'X.509 + OCSP/CRL', tone: 'neutral' }
      ],
      nodes: [
        { id: 'pki', kind: 'database', label: 'AC Raiz (PKI)', sublabel: 'Cadeia X.509 + CRL/OCSP', pos: POS.alice, tone: 'amber', status: 'healthy' },
        { id: 'cipher', kind: 'orchestrator', label: 'Assinatura Digital', sublabel: 'Hash(SHA-256) + Chave Privada', pos: POS.cipher, tone: 'teal', status: 'healthy' },
        { id: 'bob', kind: 'server', label: 'Verificação', sublabel: 'Integridade + Autenticidade + Não-repúdio', pos: POS.bob, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'pki', to: 'cipher', style: 'solid' },
        { id: 'e2', from: 'cipher', to: 'bob', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'PROBLEM',
      shortLabel: 'Ataques',
      title: '4. Ataques Criptográficos & Blockchain',
      summary: [
        'Além da força bruta e criptoanálise (texto conhecido/escolhido), destacam-se ataques de canal lateral (tempo, consumo elétrico) e MITM sem autenticação.',
        'Blockchain encadeia blocos por hashes criptográficos e assinaturas digitais em registro distribuído imutável.'
      ],
      metrics: [
        { id: 'side', label: 'Canal Lateral', value: 'Timing / Power Analysis', tone: 'warn' },
        { id: 'mitm', label: 'MITM', value: 'Mitigado por PKI/mTLS', tone: 'good' }
      ],
      nodes: [
        { id: 'alice', kind: 'users', label: 'Atacante (MITM / Side-Ch)', sublabel: 'Mede tempo ou intercepta', pos: POS.alice, tone: 'rose', status: 'warning' },
        { id: 'cipher', kind: 'orchestrator', label: 'Implementação Const-Time', sublabel: 'Blinding + Autenticação', pos: POS.cipher, tone: 'violet', status: 'healthy' },
        { id: 'bob', kind: 'database', label: 'Ledger / Blockchain', sublabel: 'Blocos encadeados por Hash', pos: POS.bob, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'alice', to: 'cipher', style: 'dashed' },
        { id: 'e2', from: 'cipher', to: 'bob', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'fail', ratePerSec: 1.2 }]
    },
    {
      step: 5,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '5. Sandbox: Escolha Cifra, Modo, Hash & Forward Secrecy',
      summary: [
        'Compare combinações seguras (AES-GCM + SHA-256/SHA-3 + ECDHE) contra algoritmos legados ou modos inseguros (3DES, ECB, MD5).'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Selecione AES-GCM, SHA-256/SHA-3 e Forward Secrecy para atingir postura criptográfica segura.',
    controls: [
      {
        id: 'cipher',
        kind: 'select',
        label: 'Cifra & Modo',
        options: [
          { value: 'aes-gcm', label: 'AES-256-GCM (AEAD)' },
          { value: 'aes-ecb', label: 'AES-ECB (Sem difusão)' },
          { value: '3des-rc4', label: '3DES / RC4 (Legado)' }
        ],
        defaultValue: 'aes-gcm'
      },
      {
        id: 'hash',
        kind: 'select',
        label: 'Função Hash',
        options: [
          { value: 'sha256', label: 'SHA-256 (SHA-2)' },
          { value: 'sha3', label: 'SHA-3 (Keccak)' },
          { value: 'md5', label: 'MD5 / SHA-1 (Obsoleto)' }
        ],
        defaultValue: 'sha256'
      },
      { id: 'pfs', kind: 'toggle', label: 'Forward Secrecy (ECDHE / Signal)', defaultValue: true }
    ],
    initialState: {
      cipher: 'aes-gcm',
      hash: 'sha256',
      pfs: true
    },
    computeScene: computeCryptoSandbox
  }
};
