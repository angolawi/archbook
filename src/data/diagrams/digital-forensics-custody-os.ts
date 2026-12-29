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
  scene: { gx: -4.2, gy: 0.4 },
  volatile: { gx: -1.4, gy: -1.4 },
  disk: { gx: -1.4, gy: 1.6 },
  custody: { gx: 1.4, gy: 0.4 },
  report: { gx: 3.8, gy: 0.4 }
};

function computeForensicsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const volatilityOrder = Boolean(state.volatilityOrder ?? true);
  const writeBlocker = Boolean(state.writeBlocker ?? true);
  const hashCustody = Boolean(state.hashCustody ?? true);

  const admissibility = volatilityOrder && writeBlocker && hashCustody ? 'Íntegra (Admissível)' : 'Risco de Nulidade';
  const evidenceState = writeBlocker ? 'Bit-stream Imutável' : 'Metadados alterados!';

  const nodes: DiagramNodeSpec[] = [
    { id: 'scene', kind: 'client', label: 'Dispositivo / Nuvem', sublabel: 'Win/Linux/Mobile/AWS', pos: POS.scene, tone: 'blue', status: 'healthy' },
    { id: 'volatile', kind: 'cache', label: 'Memória RAM & Rede', sublabel: volatilityOrder ? 'Coletada 1º (RFC 3227)' : 'Perdida no desligamento!', pos: POS.volatile, tone: 'amber', status: volatilityOrder ? 'healthy' : 'down' },
    { id: 'disk', kind: 'database', label: 'Disco / Sistemas Arq.', sublabel: evidenceState, pos: POS.disk, tone: 'teal', status: writeBlocker ? 'healthy' : 'overloaded' },
    { id: 'custody', kind: 'gateway', label: 'Cadeia de Custódia', sublabel: hashCustody ? 'SHA-256 + Lacre + Registro' : 'Sem hash verificável', pos: POS.custody, tone: 'violet', status: hashCustody ? 'healthy' : 'down' },
    { id: 'report', kind: 'server', label: 'Laudo (NIST 800-86)', sublabel: admissibility, pos: POS.report, tone: 'green', status: admissibility.startsWith('Íntegra') ? 'healthy' : 'warning' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-s-v', from: 'scene', to: 'volatile', style: volatilityOrder ? 'solid' : 'severed' },
    { id: 'e-s-d', from: 'scene', to: 'disk', style: 'solid' },
    { id: 'e-v-c', from: 'volatile', to: 'custody', style: volatilityOrder ? 'solid' : 'dashed' },
    { id: 'e-d-c', from: 'disk', to: 'custody', style: 'solid' },
    { id: 'e-c-r', from: 'custody', to: 'report', style: hashCustody ? 'solid' : 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f-for',
      edgeIds: ['e-s-d', 'e-d-c', 'e-c-r'],
      kind: admissibility.startsWith('Íntegra') ? 'health' : 'fail',
      ratePerSec: 1.4
    }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'adm', label: 'Valor Probatório', value: admissibility, tone: admissibility.startsWith('Íntegra') ? 'good' : 'bad' },
    { id: 'img', label: 'Aquisição Disco', value: evidenceState, tone: writeBlocker ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const DIGITAL_FORENSICS_CUSTODY_OS_DIAGRAM: LessonDiagramSpec = {
  slug: 'digital-forensics-custody-os',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Custódia & 800-86',
      title: '1. Cadeia de Custódia, Ordem de Volatilidade & NIST SP 800-86',
      summary: [
        'O NIST SP 800-86 define 4 fases forenses: Coleta, Exame, Análise e Relatório.',
        'Coleta segue a Ordem de Volatilidade (RFC 3227): registradores/cache -> memória RAM -> conexões/processos -> disco -> backups. Cadeia de custódia exige bloqueador de escrita (write-blocker) e hash SHA-256.'
      ],
      metrics: [
        { id: 'fases', label: 'NIST 800-86', value: 'Coleta/Exame/Análise/Relat.', tone: 'neutral' },
        { id: 'vol', label: '1º Coletar', value: 'RAM & Estado de Rede', tone: 'warn' }
      ],
      nodes: [
        { id: 'scene', kind: 'client', label: 'Alvo Vivo', sublabel: 'RAM + Conexões + Disco', pos: POS.scene, tone: 'blue', status: 'healthy' },
        { id: 'custody', kind: 'gateway', label: 'Write-Blocker + SHA-256', sublabel: 'Cópia bit-a-bit (dd/FTK)', pos: POS.custody, tone: 'violet', status: 'healthy' },
        { id: 'report', kind: 'server', label: 'Cadeia de Custódia', sublabel: 'Quem, quando, onde, hash', pos: POS.report, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'scene', to: 'custody', style: 'solid' },
        { id: 'e2', from: 'custody', to: 'report', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'TECHNIQUE',
      shortLabel: 'Sistemas Arq.',
      title: '2. Sistemas de Arquivos & Recuperação de Dados',
      summary: [
        'FAT32/exFAT: tabela simples sem journaling (FAT32 limita arquivo a 4 GB). NTFS: usa MFT (Master File Table), ACLs, ADS e journaling ($LogFile).',
        'Linux: EXT3/EXT4 (inodes + journaling) e XFS (alta escala, alocação dinâmica de inodes). Apagar arquivo apenas marca entrada/inode como livre — recuperação lê blocos não sobrescritos (file carving).'
      ],
      metrics: [
        { id: 'ntfs', label: 'NTFS', value: 'MFT + Journaling + ACL', tone: 'neutral' },
        { id: 'ext4', label: 'EXT4 / XFS', value: 'Inodes + Journaling', tone: 'neutral' }
      ],
      nodes: [
        { id: 'disk', kind: 'database', label: 'MFT (NTFS) / Inodes (EXT4)', sublabel: 'Metadados MACB (Timestamps)', pos: POS.scene, tone: 'teal', status: 'healthy' },
        { id: 'custody', kind: 'orchestrator', label: 'Espaço Não Alocado', sublabel: 'Blocos intactos após DELETE', pos: POS.custody, tone: 'amber', status: 'healthy' },
        { id: 'report', kind: 'server', label: 'File Carving / Cloud', sublabel: 'Snapshots EBS / Blob / GCS', pos: POS.report, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'disk', to: 'custody', style: 'solid' },
        { id: 'e2', from: 'custody', to: 'report', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'Mobile & 800-88',
      title: '3. Forense Mobile (800-101 r1), OSINT, Esteganografia & Sanitização (800-88)',
      summary: [
        'NIST SP 800-101 r1 (Mobile Forensics): isolamento de rede (gaiola de Faraday/modo avião) para evitar remote wipe; Android/iOS usam sandboxing por app e criptografia baseada em hardware.',
        'NIST SP 800-88 r1 (Sanitização): Clear (sobrescrita lógica), Purge (comandos ATA Secure Erase / crypto-erase em SSDs) e Destroy (desmagnetização/trituração). OSINT coleta fontes abertas; Esteganografia oculta dados dentro de imagens/áudio.'
      ],
      callout: {
        kind: 'warn',
        label: 'SSDs & 800-88',
        text: 'Em SSDs (wear leveling), sobrescrita simples (Clear) pode deixar blocos residuais; prefira Purge (Crypto-Erase / NVMe Format).'
      },
      metrics: [
        { id: 'san', label: 'NIST 800-88', value: 'Clear / Purge / Destroy', tone: 'good' },
        { id: 'mob', label: 'Mobile (800-101)', value: 'Evitar Remote Wipe', tone: 'warn' }
      ],
      nodes: [
        { id: 'scene', kind: 'client', label: 'Android / iOS', sublabel: 'Sandbox + FBE + Faraday', pos: POS.scene, tone: 'blue', status: 'healthy' },
        { id: 'custody', kind: 'gateway', label: 'OSINT & Estego', sublabel: 'Fontes abertas + LSB', pos: POS.custody, tone: 'violet', status: 'healthy' },
        { id: 'report', kind: 'database', label: 'Sanitização 800-88', sublabel: 'Clear / Purge / Destroy', pos: POS.report, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'scene', to: 'custody', style: 'solid' },
        { id: 'e2', from: 'custody', to: 'report', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Valide a Cadeia de Custódia & Aquisição Forense',
      summary: [
        'Teste o efeito de pular a coleta volátil (RAM), omitir o bloqueador de escrita ou falhar no hash criptográfico da evidência.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Mantenha ordem de volatilidade, write-blocker e hash SHA-256 para garantir admissibilidade da prova.',
    controls: [
      { id: 'volatilityOrder', kind: 'toggle', label: 'Coletar RAM antes de desligar (Volatilidade)', defaultValue: true },
      { id: 'writeBlocker', kind: 'toggle', label: 'Bloqueador de Escrita (Write-Blocker)', defaultValue: true },
      { id: 'hashCustody', kind: 'toggle', label: 'Hash SHA-256 & Lacre de Custódia', defaultValue: true }
    ],
    initialState: {
      volatilityOrder: true,
      writeBlocker: true,
      hashCustody: true
    },
    computeScene: computeForensicsSandbox
  }
};
