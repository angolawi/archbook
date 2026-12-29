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
  bia: { gx: -4.2, gy: 0.4 },
  controls: { gx: -1.4, gy: -1.4 },
  scrm: { gx: -1.4, gy: 1.6 },
  backup: { gx: 1.4, gy: 0.4 },
  drSite: { gx: 3.8, gy: 0.4 }
};

function computeBcmSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const replicationMode = String(state.replicationMode ?? 'warm-standby');
  const immutableBackup = Boolean(state.immutableBackup ?? true);
  const testedDrp = Boolean(state.testedDrp ?? true);

  const rto = replicationMode === 'active-active' ? '< 5 min' : replicationMode === 'warm-standby' ? '30 min' : '24 horas';
  const rpo = replicationMode === 'active-active' ? '≈ 0 (Síncrono)' : replicationMode === 'warm-standby' ? '5 min' : '24 horas';
  const ransomRes = immutableBackup && testedDrp ? 'Alta (3-2-1-1-0)' : immutableBackup ? 'Média (DR sem teste)' : 'Crítica (Backup cifrável)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'bia', kind: 'gateway', label: 'BIA (Impacto)', sublabel: 'Define RTO / RPO / MTD', pos: POS.bia, tone: 'blue', status: 'healthy' },
    { id: 'controls', kind: 'orchestrator', label: 'Controles (800-53 r5)', sublabel: 'Prev / Detect / Resp', pos: POS.controls, tone: 'violet', status: 'healthy' },
    { id: 'scrm', kind: 'database', label: 'C-SCRM (800-161)', sublabel: 'Risco de fornecedores', pos: POS.scrm, tone: 'amber', status: 'healthy' },
    { id: 'backup', kind: 'cache', label: 'Backup Imutável', sublabel: immutableBackup ? 'WORM / Air-gap ativo' : 'Sem imutabilidade', pos: POS.backup, tone: 'teal', status: immutableBackup ? 'healthy' : 'overloaded' },
    { id: 'drSite', kind: 'server', label: `DRP (${replicationMode})`, sublabel: testedDrp ? 'Testado via Tabletop/Failover' : 'Plano nunca testado!', pos: POS.drSite, tone: 'green', status: testedDrp ? 'healthy' : 'warning' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-b-c', from: 'bia', to: 'controls', style: 'solid' },
    { id: 'e-b-s', from: 'bia', to: 'scrm', style: 'dashed' },
    { id: 'e-c-bk', from: 'controls', to: 'backup', style: 'solid' },
    { id: 'e-bk-dr', from: 'backup', to: 'drSite', style: testedDrp ? 'solid' : 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-bcm', edgeIds: ['e-b-c', 'e-c-bk', 'e-bk-dr'], kind: immutableBackup && testedDrp ? 'health' : 'fail', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'rto', label: 'RTO Real', value: rto, tone: replicationMode === 'cold-backup' ? 'warn' : 'good' },
    { id: 'rpo', label: 'RPO (Perda Máx.)', value: rpo, tone: replicationMode === 'cold-backup' ? 'warn' : 'good' },
    { id: 'res', label: 'Resiliência Ransomware', value: ransomRes, tone: immutableBackup && testedDrp ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const SECURITY_ARCHITECTURE_BCM_DR_DIAGRAM: LessonDiagramSpec = {
  slug: 'security-architecture-bcm-dr',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'NIST 800-53',
      title: '1. Arquitetura de Controles: Preventivos, Detectivos & Responsivos (800-53 r5)',
      summary: [
        'O NIST SP 800-53 r5 cataloga controles de segurança e privacidade em 20 famílias (AC, AU, CM, CP, IR, SC, SR, PT, etc.).',
        'Controles Preventivos bloqueiam (MFA, WAF), Detectivos identificam (SIEM, IDS) e Responsivos/Corretivos contêm e restauram (SOAR, DRP).'
      ],
      metrics: [
        { id: 'fam', label: 'NIST 800-53 r5', value: '20 Famílias (Incl. Privacidade)', tone: 'good' },
        { id: 'cui', label: 'NIST 800-171 r3', value: 'Proteção de CUI', tone: 'neutral' }
      ],
      nodes: [
        { id: 'bia', kind: 'gateway', label: 'Preventivos', sublabel: 'MFA / Firewall / RBAC', pos: POS.bia, tone: 'blue', status: 'healthy' },
        { id: 'controls', kind: 'orchestrator', label: 'Detectivos', sublabel: 'SIEM / EDR / NDR', pos: POS.backup, tone: 'amber', status: 'healthy' },
        { id: 'drSite', kind: 'server', label: 'Responsivos & Corretivos', sublabel: 'SOAR / Patch / DRP', pos: POS.drSite, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'bia', to: 'controls', style: 'solid' },
        { id: 'e2', from: 'controls', to: 'drSite', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 2,
      badge: 'TECHNIQUE',
      shortLabel: 'C-SCRM 800-161',
      title: '2. Riscos na Cadeia de Suprimentos (NIST SP 800-161 r1 — C-SCRM)',
      summary: [
        'Ataques à cadeia de suprimentos (ex.: SolarWinds, dependências OSS, terceiros) exigem C-SCRM: avaliação de fornecedores, cláusulas contratuais, SBOM e monitoramento contínuo.'
      ],
      metrics: [
        { id: 'scrm', label: 'NIST 800-161 r1', value: 'C-SCRM Corporativo', tone: 'good' },
        { id: 'art', label: 'Exigência', value: 'SBOM + Auditoria Terceiros', tone: 'neutral' }
      ],
      nodes: [
        { id: 'scrm', kind: 'database', label: 'Fornecedores & OSS', sublabel: 'Terceiros / SaaS / SDKs', pos: POS.bia, tone: 'amber', status: 'healthy' },
        { id: 'controls', kind: 'orchestrator', label: 'Avaliação C-SCRM', sublabel: 'Tiering + SBOM + SLA', pos: POS.backup, tone: 'violet', status: 'healthy' },
        { id: 'drSite', kind: 'server', label: 'Ambiente Protegido', sublabel: 'Menor privilégio a terceiros', pos: POS.drSite, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'scrm', to: 'controls', style: 'solid' },
        { id: 'e2', from: 'controls', to: 'drSite', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 3,
      badge: 'SOLUTION',
      shortLabel: 'BIA/RTO/RPO',
      title: '3. Continuidade de Negócios (NIST SP 800-34 r1): BIA, RTO, RPO & MTD',
      summary: [
        'A BIA (Business Impact Analysis) identifica processos críticos e define: RPO (perda máxima aceitável de dados no tempo), RTO (tempo máximo para restaurar o sistema) e MTD (Maximum Tolerable Downtime).'
      ],
      callout: {
        kind: 'insight',
        label: 'Relação Clássica',
        text: 'RTO deve ser sempre MENOR ou igual ao MTD (RTO ≤ MTD). RPO olha para trás (dados); RTO olha para frente (tempo de retomada).'
      },
      metrics: [
        { id: 'rpo', label: 'RPO', value: 'Perda Máx. de Dados', tone: 'neutral' },
        { id: 'rto', label: 'RTO', value: 'Tempo Máx. de Retomada', tone: 'good' }
      ],
      nodes: [
        { id: 'bia', kind: 'gateway', label: 'BIA (Impacto)', sublabel: 'Processos + Dependências', pos: POS.bia, tone: 'blue', status: 'healthy' },
        { id: 'backup', kind: 'cache', label: 'RPO (Último Backup)', sublabel: 'Ex.: 15 min atrás', pos: POS.backup, tone: 'teal', status: 'healthy' },
        { id: 'drSite', kind: 'server', label: 'RTO (Volta ao Ar)', sublabel: 'Ex.: 1 hora (≤ MTD)', pos: POS.drSite, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'bia', to: 'backup', style: 'solid' },
        { id: 'e2', from: 'backup', to: 'drSite', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      badge: 'SOLUTION',
      shortLabel: 'Backup & DRP',
      title: '4. Estratégias de Backup (3-2-1-1-0) & Testes de Recuperação',
      summary: [
        'Regra 3-2-1-1-0: 3 cópias, 2 mídias distintas, 1 fora do site, 1 imutável/air-gapped (contra ransomware) e 0 erros verificados em testes periódicos de restauração.'
      ],
      metrics: [
        { id: 'bkp', label: 'Regra Moderna', value: '3-2-1-1-0 (Imutável)', tone: 'good' },
        { id: 'test', label: 'Testes DRP', value: 'Tabletop / Simulado Real', tone: 'good' }
      ],
      nodes: [
        { id: 'controls', kind: 'server', label: 'Produção', sublabel: 'Dados primários', pos: POS.bia, tone: 'blue', status: 'healthy' },
        { id: 'backup', kind: 'database', label: 'Cofre Imutável (WORM)', sublabel: 'Air-gap lógico/físico', pos: POS.backup, tone: 'teal', status: 'healthy' },
        { id: 'drSite', kind: 'orchestrator', label: 'Teste de Restore', sublabel: 'Valida integridade e RTO', pos: POS.drSite, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'controls', to: 'backup', style: 'solid' },
        { id: 'e2', from: 'backup', to: 'drSite', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 5,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '5. Sandbox: Arquitetura de DRP, RTO/RPO & Imutabilidade',
      summary: [
        'Alterne o modelo de replicação, a imutabilidade do backup e a execução de testes de DRP para avaliar RTO, RPO e resiliência contra ransomware.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Combine replicação adequada ao RTO/RPO, backup imutável (3-2-1-1-0) e testes periódicos de DRP.',
    controls: [
      {
        id: 'replicationMode',
        kind: 'select',
        label: 'Arquitetura de Recuperação',
        options: [
          { value: 'active-active', label: 'Ativo-Ativo Multi-Região' },
          { value: 'warm-standby', label: 'Warm Standby' },
          { value: 'cold-backup', label: 'Cold Backup apenas' }
        ],
        defaultValue: 'warm-standby'
      },
      { id: 'immutableBackup', kind: 'toggle', label: 'Backup Imutável / Air-Gapped (WORM)', defaultValue: true },
      { id: 'testedDrp', kind: 'toggle', label: 'Testes Periódicos de DRP / Restore', defaultValue: true }
    ],
    initialState: {
      replicationMode: 'warm-standby',
      immutableBackup: true,
      testedDrp: true
    },
    computeScene: computeBcmSandbox
  }
};
