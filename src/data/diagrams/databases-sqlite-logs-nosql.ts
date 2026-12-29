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
  app: { gx: -4.2, gy: 0.4 },
  engine: { gx: -1.4, gy: 0.4 },
  wal: { gx: 1.4, gy: -1.4 },
  storage: { gx: 1.4, gy: 1.6 },
  olap: { gx: 3.8, gy: 0.4 }
};

function computeDbSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const dbKind = String(state.dbKind ?? 'sqlite-wal');
  const walEnabled = Boolean(state.walEnabled ?? true);

  const durability = walEnabled ? 'ACID / WAL (Redo/Undo)' : 'Risco de corrupção em crash!';
  const modelLabel =
    dbKind === 'sqlite-wal'
      ? 'Relacional Embarcado (SQLite)'
      : dbKind === 'nosql'
        ? 'NoSQL (Doc/KV/Col/Grafo)'
        : 'Multidimensional (OLAP Cubo)';

  const nodes: DiagramNodeSpec[] = [
    { id: 'app', kind: 'client', label: 'Aplicação / Forense', sublabel: 'SQL / API / Análise Logs', pos: POS.app, tone: 'blue', status: 'healthy' },
    { id: 'engine', kind: 'orchestrator', label: 'Motor SGBD', sublabel: modelLabel, pos: POS.engine, tone: 'violet', status: 'healthy' },
    { id: 'wal', kind: 'queue', label: 'Log de Transação', sublabel: durability, pos: POS.wal, tone: 'amber', status: walEnabled ? 'healthy' : 'down' },
    { id: 'storage', kind: 'database', label: 'Representação Física', sublabel: dbKind === 'sqlite-wal' ? 'Arquivo único B-Tree' : 'Partições / Colunas', pos: POS.storage, tone: 'teal', status: 'healthy' },
    { id: 'olap', kind: 'server', label: 'Consulta / Auditoria', sublabel: walEnabled ? 'Recuperável após falha' : 'Perda transacional', pos: POS.olap, tone: 'green', status: walEnabled ? 'healthy' : 'warning' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e-a-e', from: 'app', to: 'engine', style: 'solid' },
    { id: 'e-e-w', from: 'engine', to: 'wal', style: walEnabled ? 'solid' : 'severed' },
    { id: 'e-e-s', from: 'engine', to: 'storage', style: 'solid' },
    { id: 'e-w-o', from: 'wal', to: 'olap', style: walEnabled ? 'solid' : 'dashed' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f-db', edgeIds: ['e-a-e', 'e-e-s'], kind: walEnabled ? 'health' : 'fail', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'mod', label: 'Modelo SGBD', value: modelLabel, tone: 'neutral' },
    { id: 'dur', label: 'Logs & ACID', value: durability, tone: walEnabled ? 'good' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const DATABASES_SQLITE_LOGS_NOSQL_DIAGRAM: LessonDiagramSpec = {
  slug: 'databases-sqlite-logs-nosql',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Arq. & SQLite',
      title: '1. Arquitetura, Modelos Lógicos, Representação Física & SQLite',
      summary: [
        'Arquitetura ANSI/SPARC separa níveis Externo (visões), Conceitual/Lógico (tabelas/chaves) e Interno/Físico (páginas em disco, B-Trees, heap files).',
        'SQLite é um SGBD relacional embarcado serverless (biblioteca C ligada à aplicação) que armazena todo o banco em um único arquivo multiplataforma (onipresente em Android/iOS/navegadores — alvo crítico da forense ANPD).'
      ],
      metrics: [
        { id: 'sparc', label: 'Níveis', value: 'Externo / Lógico / Físico', tone: 'neutral' },
        { id: 'sql', label: 'SQLite', value: 'Serverless + Arquivo Único', tone: 'good' }
      ],
      nodes: [
        { id: 'app', kind: 'client', label: 'App / Navegador / Mobile', sublabel: 'Biblioteca embarcada', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'engine', kind: 'orchestrator', label: 'Motor SQLite (ACID)', sublabel: 'Sem servidor separado', pos: POS.engine, tone: 'violet', status: 'healthy' },
        { id: 'storage', kind: 'database', label: 'Arquivo `.db` + `-wal`', sublabel: 'Páginas B-Tree em disco', pos: POS.olap, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'engine', style: 'solid' },
        { id: 'e2', from: 'engine', to: 'storage', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'SOLUTION',
      shortLabel: 'Logs ACID',
      title: '2. Transações ACID & Análise de Logs (WAL, Redo & Undo)',
      summary: [
        'O Write-Ahead Logging (WAL) garante que toda alteração seja gravada no log sequencial ANTES de atualizar as páginas de dados.',
        'Em crash recovery (ARIES): Undo desfaz transações não confirmadas (atomicidade); Redo reaplica transações confirmadas ainda não persistidas nas páginas (durabilidade). Forense analisa `-wal` e logs para reconstruir registros apagados.'
      ],
      metrics: [
        { id: 'wal', label: 'WAL', value: 'Log antes do dado', tone: 'good' },
        { id: 'rec', label: 'Recovery', value: 'Redo (Commit) / Undo (Abort)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'engine', kind: 'orchestrator', label: 'Transação (ACID)', sublabel: 'BEGIN -> UPDATE -> COMMIT', pos: POS.app, tone: 'violet', status: 'healthy' },
        { id: 'wal', kind: 'queue', label: 'Log WAL (Redo/Undo)', sublabel: 'Append-only sequencial', pos: POS.engine, tone: 'amber', status: 'healthy' },
        { id: 'storage', kind: 'database', label: 'Checkpoint em Disco', sublabel: 'Páginas consistentes', pos: POS.olap, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'engine', to: 'wal', style: 'solid' },
        { id: 'e2', from: 'wal', to: 'storage', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'NoSQL & OLAP',
      title: '3. Bancos NoSQL & Bancos Multidimensionais (OLAP)',
      summary: [
        'NoSQL divide-se em 4 famílias: Chave-Valor (Redis), Documentos (MongoDB), Colunar/Wide-Column (Cassandra) e Grafos (Neo4j — ideal para fraudes e relações).',
        'Bancos Multidimensionais organizam dados em Cubos OLAP (Fatos com métricas + Dimensões com hierarquias) suportando operações Slice, Dice, Roll-up, Drill-down e Pivot.'
      ],
      metrics: [
        { id: 'nosql', label: 'NoSQL', value: 'KV / Doc / Colunar / Grafo', tone: 'neutral' },
        { id: 'olap', label: 'OLAP', value: 'Slice / Dice / Roll-up / Drill', tone: 'good' }
      ],
      nodes: [
        { id: 'app', kind: 'client', label: 'Consultas / Analytics', sublabel: 'Baixa latência ou BI', pos: POS.app, tone: 'blue', status: 'healthy' },
        { id: 'engine', kind: 'database', label: 'NoSQL (4 Famílias)', sublabel: 'Escala horizontal / BASE', pos: POS.engine, tone: 'teal', status: 'healthy' },
        { id: 'olap', kind: 'server', label: 'Cubo Multidimensional', sublabel: 'Fatos × Dimensões (OLAP)', pos: POS.olap, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'app', to: 'engine', style: 'solid' },
        { id: 'e2', from: 'app', to: 'olap', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Modelos de SGBD & Durabilidade por WAL',
      summary: [
        'Alterne entre SQLite embarcado, NoSQL e Multidimensional (OLAP) e teste o impacto de desabilitar o log WAL.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Compare modelos de banco de dados e verifique o papel do Write-Ahead Logging (WAL) na integridade.',
    controls: [
      {
        id: 'dbKind',
        kind: 'select',
        label: 'Tipo de Banco',
        options: [
          { value: 'sqlite-wal', label: 'SQLite Embarcado (Relacional)' },
          { value: 'nosql', label: 'NoSQL (Doc/KV/Col/Grafo)' },
          { value: 'olap', label: 'Multidimensional (OLAP)' }
        ],
        defaultValue: 'sqlite-wal'
      },
      { id: 'walEnabled', kind: 'toggle', label: 'Write-Ahead Logging (WAL) Ativo', defaultValue: true }
    ],
    initialState: {
      dbKind: 'sqlite-wal',
      walEnabled: true
    },
    computeScene: computeDbSandbox
  }
};
