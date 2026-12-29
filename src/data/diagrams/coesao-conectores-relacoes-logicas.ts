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
  ref: { gx: -3.5, gy: -1.3 },
  ant: { gx: -3.5, gy: 1.4 },
  con: { gx: 0.0, gy: 0.0 },
  ora1: { gx: 3.4, gy: -1.3 },
  ora2: { gx: 3.4, gy: 1.4 }
};

function computeCoesaoSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const subordinacao = Boolean(state.subordinacao ?? true);
  const oposicao = Boolean(state.oposicao ?? true);

  const relacao = oposicao
    ? subordinacao
      ? 'Concessão (Embora)'
      : 'Adversidade (Mas)'
    : subordinacao
      ? 'Causa (Porque / Já que)'
      : 'Explicação (Pois / Que)';

  const modo = oposicao && subordinacao ? 'Subjuntivo' : 'Indicativo';
  const foco = subordinacao ? 'Oração Principal' : 'Oração Coordenada Final';

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'ora1',
      kind: 'users',
      label: 'Oração 1 (Fato / Tese)',
      sublabel: oposicao ? 'A taxa subiu' : 'A auditoria agiu',
      pos: POS.ref,
      tone: 'blue',
      status: 'healthy'
    },
    {
      id: 'con',
      kind: 'gateway',
      label: 'Conector Lógico',
      sublabel: relacao,
      pos: POS.con,
      tone: oposicao ? 'amber' : 'teal',
      status: 'healthy'
    },
    {
      id: 'ora2',
      kind: 'server',
      label: 'Oração 2 (Argumento)',
      sublabel: `Modo: ${modo}`,
      pos: POS.ora1,
      tone: 'violet',
      status: 'healthy'
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'ora1', to: 'con', style: 'solid' },
    { id: 'e2', from: 'con', to: 'ora2', style: subordinacao ? 'dashed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'rel', label: 'Relação', value: relacao, tone: 'good' },
    { id: 'modo', label: 'Modo Verbal', value: modo, tone: modo === 'Subjuntivo' ? 'warn' : 'good' },
    { id: 'foco', label: 'Ênfase Argumentativa', value: foco, tone: 'neutral' }
  ];

  return { nodes, edges, flows, metrics };
}

export const COESAO_CONECTORES_RELACOES_LOGICAS_DIAGRAM: LessonDiagramSpec = {
  slug: 'coesao-conectores-relacoes-logicas',
  legend: ['request', 'health', 'fail'],
  steps: [
    {
      step: 1,
      badge: 'TECHNIQUE',
      shortLabel: 'Referenciação',
      title: '1. Coesão Referencial: Anáfora, Catáfora, Dêixis e Elipse',
      summary: [
        'Anáfora retoma termo já citado (esse, o qual, ele, elipse); Catáfora antecipa termo posterior (este, o seguinte).',
        'A troca inadequada de referente gera ambiguidade — falha clássica cobrada em reescrita na FGV.'
      ],
      metrics: [
        { id: 'ana', label: 'Anáfora', value: 'Retoma (esse / o qual)', tone: 'good' },
        { id: 'cat', label: 'Catáfora', value: 'Antecipa (este / dois pontos)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'ant', kind: 'database', label: 'Antecedente', sublabel: 'O relatório de risco', pos: POS.ant, tone: 'blue', status: 'healthy' },
        { id: 'con', kind: 'gateway', label: 'Mecanismo Anafórico', sublabel: 'Esse / O qual / Elipse', pos: POS.con, tone: 'teal', status: 'healthy' },
        { id: 'ora1', kind: 'server', label: 'Retomada Coesa', sublabel: 'Mantém unidade sem repetir', pos: POS.ora1, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ant', to: 'con', style: 'solid' },
        { id: 'e2', from: 'con', to: 'ora1', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 }]
    },
    {
      step: 2,
      badge: 'PROBLEM',
      shortLabel: 'Causa × Expl.',
      title: '2. Causa × Explicação e Consequência × Conclusão',
      summary: [
        'Causa indica o motivo real anterior ao fato (Já que choveu, a rua molhou); Explicação justifica a fala/ordem (Feche a janela, pois está chovendo).',
        'Consequência decorre fisicamente da causa (tão... que); Conclusão deduz logicamente (Penso, logo existo).'
      ],
      metrics: [
        { id: 'ce', label: 'Causa × Explicação', value: 'Fato real × Justificativa', tone: 'warn' },
        { id: 'cc', label: 'Conseq. × Conclusão', value: 'Efeito × Dedução lógica', tone: 'good' }
      ],
      nodes: [
        { id: 'ref', kind: 'users', label: 'Fato / Premissa', sublabel: 'Causa ou Evidência', pos: POS.ref, tone: 'blue', status: 'healthy' },
        { id: 'con', kind: 'gateway', label: 'Nexo Lógico', sublabel: 'Porque / Pois / Logo', pos: POS.con, tone: 'amber', status: 'healthy' },
        { id: 'ora2', kind: 'server', label: 'Efeito / Tese', sublabel: 'Consequência ou Conclusão', pos: POS.ora2, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ref', to: 'con', style: 'solid' },
        { id: 'e2', from: 'con', to: 'ora2', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 3,
      badge: 'TECHNIQUE',
      shortLabel: 'Concessão × Adv.',
      title: '3. Oposição: Adversidade (Coordenação) × Concessão (Subordinação)',
      summary: [
        'Adversidade (mas, porém, contudo) coordena orações e destaca o segundo argumento (modo indicativo).',
        'Concessão (embora, conquanto, ainda que) subordina o obstáculo e exige modo subjuntivo, mantendo ênfase na oração principal.'
      ],
      metrics: [
        { id: 'adv', label: 'Adversativa', value: 'Mas / Porém (Indicativo)', tone: 'neutral' },
        { id: 'conc', label: 'Concessiva', value: 'Embora / Conquanto (Subjuntivo)', tone: 'warn' }
      ],
      nodes: [
        { id: 'ref', kind: 'users', label: 'Adversidade', sublabel: 'A + MAS + B (ênfase em B)', pos: POS.ref, tone: 'amber', status: 'healthy' },
        { id: 'con', kind: 'gateway', label: 'Comutação FGV', sublabel: 'Troca exige ajuste verbal!', pos: POS.con, tone: 'rose', status: 'warning' },
        { id: 'ora2', kind: 'server', label: 'Concessão', sublabel: 'EMBORA + A, B (ênfase em B)', pos: POS.ora2, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ref', to: 'con', style: 'solid' },
        { id: 'e2', from: 'con', to: 'ora2', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.3 }]
    },
    {
      step: 4,
      badge: 'PLAYGROUND',
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Comutação de Conectores e Efeito no Modo Verbal',
      summary: [
        'Alterne entre Subordinação vs Coordenação e Oposição vs Causalidade para observar a mudança no conector, modo verbal e ênfase.'
      ],
      sandboxEnabled: true,
      metrics: [],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Combine Subordinação/Coordenação e Oposição/Causalidade para ver a relação lógica resultante.',
    controls: [
      { id: 'subordinacao', kind: 'toggle', label: 'Subordinação (vs Coordenação)', defaultValue: true },
      { id: 'oposicao', kind: 'toggle', label: 'Relação de Oposição (vs Causal/Explicativa)', defaultValue: true }
    ],
    initialState: {
      subordinacao: true,
      oposicao: true
    },
    computeScene: computeCoesaoSandbox
  }
};
