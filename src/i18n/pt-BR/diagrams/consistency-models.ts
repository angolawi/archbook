import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Lag eventual',
      title: 'Consistência eventual deixa uma janela real de leituras obsoletas',
      summary: [
        'Alice atualiza uma feature flag de v1 para v2 na Réplica 1 e recebe um 200 OK instantâneo.',
        '80 ms depois, Bob lê a Réplica 3 e ainda enxerga v1 — as réplicas convergem eventualmente, mas janelas de staleness quebram premissas.'
      ],
      callout: {
        label: 'Atenção',
        text: 'A consistência eventual só promete convergência se as escritas pararem — ela não dá nenhum limite de tempo para quão velho um dado lido pode estar.'
      },
      metrics: {
        model: { label: 'MODELO', value: 'Eventual' },
        staleness: { label: 'JANELA STALE', value: '120 ms' },
        latency: { label: 'LATÊNCIA P95', value: '8 ms' },
        availability: { label: 'DISPONIB.', value: '99,99%' }
      },
      nodes: {
        alice: { label: 'Alice\nEscritora', badge: 'grava v2', bottomPill: 't = 0 ms' },
        bob: { label: 'Bob\nLeitor', badge: 'lê v1!', bottomPill: 't = 80 ms' },
        r1: { label: 'Réplica 1', badge: 'flag = v2', bottomPill: 'gossip assínc.' },
        r2: { label: 'Réplica 2', badge: 'flag = v2', bottomPill: 'sinc. 40 ms' },
        r3: { label: 'Réplica 3', badge: 'obsoleto: v1!', bottomPill: 'lag: 120 ms' }
      },
      edges: {
        'alice-r1': 'SET v2',
        'bob-r3': 'GET → v1'
      }
    },
    2: {
      shortLabel: 'Linearizável',
      title: 'Linearizabilidade cria a ilusão de uma única cópia dos dados',
      summary: [
        'Linearizabilidade (consistência forte) impõe uma barreira de recência em tempo real em todos os nós do cluster.',
        'Assim que a escrita v2 de Alice termina no instante t1, toda leitura iniciada em t2 > t1 DEVE retornar v2 ou mais recente — nunca v1.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Linearizabilidade é uma garantia de tempo real em objeto único (usada por Raft, etcd e ZooKeeper), distinta da serializabilidade ACID multi-linha.'
      },
      changes: [
        'Líder Raft commitando escritas em quórum de maioria',
        'Janela obsoleta: 120 ms → 0 ms (recência de cópia única)'
      ],
      metrics: {
        model: { label: 'MODELO', value: 'Linearizável' },
        staleness: { label: 'JANELA STALE', value: '0 ms' },
        latency: { label: 'LATÊNCIA P95', value: '38 ms' },
        availability: { label: 'DISPONIB.', value: 'Exige quórum' }
      },
      nodes: {
        alice: { label: 'Alice\nEscritora', badge: 'ACK v2 @ t1', bottomPill: 'linearizada' },
        bob: { label: 'Bob\nLeitor', badge: 'lê v2 ✓', bottomPill: 't2 > t1' },
        leader: { label: 'Líder\nRaft', badge: 'commit quórum', bottomPill: 'visão única' },
        r1: { label: 'Réplica 1', badge: 'v2 commitado' },
        r2: { label: 'Réplica 2', badge: 'v2 commitado' },
        'lin-card': {
          label: 'Regra de Linearização',
          cardLines: [
            't1: Alice grava v2 → ACK',
            't2 > t1: Bob lê v2 ✓',
            'Estado nunca volta para v1'
          ]
        }
      },
      edges: {
        'alice-l': 'grava v2',
        'bob-l': 'lê v2'
      }
    },
    3: {
      shortLabel: 'Custo lineariz.',
      title: 'Leituras linearizáveis pagam RTT de quórum e travam na partição',
      summary: [
        'Para evitar que um líder deposto sirva dados obsoletos, até leituras precisam de checagem ReadIndex ou lease em quórum, subindo o p95.',
        'Quando uma partição isola uma réplica na minoria, esse lado precisa rejeitar leituras e escritas (503) para não quebrar a recência.'
      ],
      callout: {
        label: 'PACELC na prática',
        text: 'Você paga a taxa de latência da linearizabilidade em toda requisição normal (RTT de quórum) — e paga com indisponibilidade quando há partição.'
      },
      changes: [
        'Round-trip de ReadIndex / lease de líder nas leituras',
        'Réplica EU particionada precisa rejeitar requisições (503)'
      ],
      metrics: {
        model: { label: 'MODELO', value: 'Linearizável' },
        staleness: { label: 'JANELA STALE', value: '0 ms' },
        latency: { label: 'LATÊNCIA P95', value: '75 ms' },
        availability: { label: 'LADO MINORIA', value: 'Indisponível' }
      },
      nodes: {
        alice: { label: 'Cliente\nEUA', badge: 'RTT ReadIndex', bottomPill: 'p95: 75 ms' },
        bob: { label: 'Cliente\nEU', badge: '503 Bloqueado', bottomPill: 'sem quórum' },
        leader: { label: 'Líder\nPrimário', badge: 'checa lease', bottomPill: 'quórum 2 / 3' },
        r1: { label: 'Nó\nUS-East', badge: 'ACK quórum' },
        r2: { label: 'Nó\nEU-West', badge: 'particionado', bottomPill: 'não pode servir' }
      },
      edges: {
        'alice-l': 'ReadIndex',
        'l-r1': 'RTT quórum',
        'l-r2': 'partição',
        'bob-r2': '503'
      }
    },
    4: {
      shortLabel: 'Sequencial',
      title: 'Consistência sequencial mantém ordem global sem relógio real',
      summary: [
        'A consistência sequencial garante que todos os nós observem as escritas na mesma sequência global, preservando a ordem de programa de cada cliente.',
        'Como abre mão do relógio de parede, Bob lê a réplica local rápido (vendo v1 depois v2) desde que a ordem nunca se quebre.'
      ],
      callout: {
        label: 'Linearizável vs Sequencial',
        text: 'Sequencial = ordem global única + ordem do programa. Linearizável = Sequencial + recência em tempo real (leituras padrão do ZooKeeper são sequenciais; sync() torna linearizável).'
      },
      changes: [
        'Log de ordem total replicado em sequência (#1 → #2)',
        'Leituras em réplica local liberadas → p95 cai de 75 ms → 12 ms'
      ],
      metrics: {
        model: { label: 'MODELO', value: 'Sequencial' },
        staleness: { label: 'ORDENAÇÃO', value: 'Ordem global' },
        latency: { label: 'LATÊNCIA P95', value: '12 ms' },
        availability: { label: 'TEMPO REAL', value: 'Relaxado' }
      },
      nodes: {
        alice: { label: 'Alice\nEscritora', badge: 'W(v1), W(v2)', bottomPill: 'ordem programa' },
        bob: { label: 'Bob\nLeitor', badge: 'vê v1 → v2 ✓', bottomPill: 'leitura local' },
        log: { label: 'Log\nOrdenado', badge: 'seq #1 → #2', bottomPill: 'sequência global' },
        r1: { label: 'Réplica 1', badge: 'em seq #2', bottomPill: 'flag = v2' },
        r2: { label: 'Réplica 2', badge: 'seq #1 → #2', bottomPill: 'lag em ordem' }
      },
      edges: {
        'alice-log': 'grava #1,#2',
        'bob-r2': 'leitura local'
      }
    },
    5: {
      shortLabel: 'Bug causal',
      title: 'Consistência eventual pode entregar a resposta antes da pergunta',
      summary: [
        'Alice pergunta “Fazemos deploy?” na réplica US; Bob lê e responde “Sim!” — um evento causalmente dependente.',
        'Sem ordenação causal, a réplica EU de Carol recebe a resposta de Bob antes da pergunta de Alice — exibindo o efeito antes da causa!'
      ],
      callout: {
        label: 'Atenção',
        text: 'Bugs de causalidade surgem em produção como respostas sem post pai, eventos de envio antes da criação do pedido e trilhas de auditoria invertidas.'
      },
      changes: [
        'Escritas multi-região com dependência causal causa → efeito',
        'Réplica EU entrega resposta de Bob antes da pergunta de Alice'
      ],
      metrics: {
        model: { label: 'MODELO', value: 'Eventual' },
        staleness: { label: 'CAUSALIDADE', value: 'Violada!' },
        latency: { label: 'LATÊNCIA P95', value: '10 ms' },
        availability: { label: 'COORDENAÇÃO', value: 'Nenhuma' }
      },
      nodes: {
        alice: { label: 'Alice', badge: '"Deploy?"', bottomPill: 'causa (t1)' },
        bob: { label: 'Bob', badge: '"Sim!"', bottomPill: 'efeito (t2)' },
        r1: { label: 'Réplica\nUS', badge: 'P depois R', bottomPill: 'link lento p/ EU' },
        r2: { label: 'Réplica\nEU', badge: '"Sim!" antes!', bottomPill: 'falta a pergunta' },
        carol: { label: 'Carol\nLeitora', badge: 'Efeito < Causa!', bottomPill: 'só vê "Sim!"' },
        'causal-card': {
          label: 'Feed da Carol (Quebrado)',
          cardLines: [
            '1. Bob: "Sim!" (chegou antes)',
            '2. Alice: "Deploy?" (atrasou)',
            'Efeito exibido antes da causa!'
          ]
        }
      },
      edges: {
        'a-r1': 'P',
        'b-r2': 'R (rápido)',
        'r2-c': 'só R!'
      }
    },
    6: {
      shortLabel: 'Causal + Clocks',
      title: 'Vector clocks retêm respostas até as dependências causais chegarem',
      summary: [
        'Cada escrita carrega um carimbo de Lamport / Vector Clock: a pergunta de Alice leva [A:1] e a resposta de Bob leva [A:1, B:1].',
        'Quando a réplica EU recebe [A:1, B:1] antes de ver A:1, ela segura a resposta em buffer até A:1 chegar — preservando causa → efeito sem locks globais!'
      ],
      callout: {
        label: 'Modelo AP mais forte',
        text: 'Consistência causal é o modelo mais forte alcançável mantendo 100% de disponibilidade sob partições de rede (AP).'
      },
      changes: [
        'Metadados de Lamport / Vector Clock ([A:1], [A:1, B:1])',
        'Buffer de retenção de dependência causal na réplica EU',
        'Causalidade: violada → preservada com zero locks globais'
      ],
      metrics: {
        model: { label: 'MODELO', value: 'Causal+' },
        staleness: { label: 'CAUSALIDADE', value: 'Preservada ✓' },
        latency: { label: 'LATÊNCIA P95', value: '14 ms' },
        availability: { label: 'PARTIÇÃO', value: 'Disponível (AP)' }
      },
      nodes: {
        alice: { label: 'Alice', badge: 'msg [A:1]', bottomPill: '"Deploy?"' },
        bob: { label: 'Bob', badge: 'msg [A:1,B:1]', bottomPill: '"Sim!"' },
        r1: { label: 'Réplica\nUS', badge: 'carimba [A:1]', bottomPill: 'rastreia deps' },
        r2: { label: 'EU +\nBuffer', badge: 'espera A:1', bottomPill: 'entrega P → R' },
        carol: { label: 'Carol\nLeitora', badge: 'P depois R ✓', bottomPill: 'ordem causal' },
        'causal-card': {
          label: 'Portão Vector Clock',
          cardLines: [
            'Recebe [A:1, B:1] → retém (falta A:1)',
            'Recebe [A:1] → libera P depois R ✓',
            'Zero coordenação global de líder'
          ]
        }
      },
      edges: {
        'a-r1': '[A:1]',
        'b-r2': '[A:1,B:1]',
        'r2-c': 'P → R ✓'
      }
    },
    7: {
      shortLabel: 'Regras sessão',
      title: 'Garantias de sessão fazem bancos eventuais parecerem consistentes',
      summary: [
        'A maioria dos apps não precisa de linearizabilidade global — precisa de Read-Your-Writes, Leituras Monotônicas e Escritas Monotônicas.',
        'Passar um token leve de watermark LSN na sessão faz o roteador pular réplicas atrasadas para o usuário nunca ver sua própria edição sumir.'
      ],
      callout: {
        label: 'Padrão de produção',
        text: 'MongoDB Causal Sessions, tokens de sessão no DynamoDB e roteamento por cookie LSN no Postgres aplicam essas três garantias com latência mínima.'
      },
      changes: [
        'Token de watermark da sessão (LSN 42) enviado nas requisições',
        'Roteador pula a Réplica 2 atrasada (LSN 39) para este usuário'
      ],
      metrics: {
        model: { label: 'MODELO', value: 'Sessão (RYW)' },
        staleness: { label: 'VOLTA NO TEMPO', value: 'Bloqueada ✓' },
        latency: { label: 'LATÊNCIA P95', value: '11 ms' },
        availability: { label: 'CUSTO EXTRA', value: 'Só token' }
      },
      nodes: {
        alice: { label: 'Sessão\ndo App', badge: 'token: LSN 42', bottomPill: 'RYW + Monotôn.' },
        router: { label: 'Roteador\nSessão', badge: 'exige LSN ≥ 42', bottomPill: 'checa watermark' },
        r1: { label: 'Réplica 1', badge: 'LSN 42 ✓', bottomPill: 'atende sessão' },
        r2: { label: 'Réplica 2', badge: 'LSN 39 (lag)', bottomPill: 'pulada' },
        'session-card': {
          label: '3 Garantias de Sessão',
          cardLines: [
            'Read-Your-Writes: vê suas edições',
            'Monotonic Reads: nunca volta atrás',
            'Monotonic Writes: mantém ordem'
          ]
        }
      },
      edges: {
        'a-rt': 'LSN 42',
        'rt-r1': 'atual ✓',
        'rt-r2': 'pula lag'
      }
    },
    8: {
      shortLabel: 'W + R > N',
      title: 'Quóruns ajustáveis (W + R > N) garantem ao menos um nó atualizado',
      summary: [
        'Em bancos sem líder estilo Dynamo (Cassandra, DynamoDB), uma escrita aguarda W ACKs e uma leitura consulta R réplicas escolhendo a maior versão.',
        'Com N = 3, W = 2 e R = 2, W + R = 4 > 3 obriga ao menos um nó a estar nos DOIS conjuntos — o leitor vê v2 tolerando 1 nó fora!'
      ],
      callout: {
        label: 'Princípio da casa dos pombos',
        text: 'Dois subconjuntos de tamanhos W e R dentre N réplicas SEMPRE se cruzam em ao menos (W + R − N) nós — ajuste W e R por endpoint para balancear leitura e escrita.'
      },
      changes: [
        'Coordenador de quórum sem líder (N = 3, W = 2, R = 2)',
        'Sobreposição no Nó 2 garante leitura da versão v2'
      ],
      metrics: {
        model: { label: 'QUÓRUM', value: 'N=3 W=2 R=2' },
        staleness: { label: 'SOBREPOSIÇÃO', value: 'W+R=4 > 3 ✓' },
        latency: { label: 'LATÊNCIA P95', value: '22 ms' },
        availability: { label: 'TOL. FALHAS', value: '1 nó fora' }
      },
      nodes: {
        alice: { label: 'Escritor\nW = 2', badge: 'grava v2', bottomPill: '2 / 3 ACKs' },
        bob: { label: 'Leitor\nR = 2', badge: 'escolhe v2 ✓', bottomPill: 'max(v2, v1)' },
        coord: { label: 'Coord.\nQuórum', badge: 'W+R=4 > N=3', bottomPill: '1+ sobreposição' },
        r1: { label: 'Nó 1', badge: 'ACK v2 (W)' },
        r2: { label: 'Nó 2', badge: 'v2 (W ∩ R) ✓', bottomPill: 'nó comum' },
        r3: { label: 'Nó 3', badge: 'v1 (R obsoleto)' }
      },
      edges: {
        'a-c': 'W=2',
        'b-c': 'R=2'
      }
    },
    9: {
      shortLabel: 'Quórum sloppy',
      title: 'W + R > N sozinho não garante linearizabilidade estrita',
      summary: [
        'Armadilha clássica de entrevista sênior: quóruns sloppy (gravando em nó reserva na partição), skew de relógio ou escritas parciais ainda quebram linearizabilidade.',
        'Sem read repair síncrono, Cliente A pode ler v2 do Nó 2 enquanto Cliente B lê v1 do Nó 3 instantes depois!'
      ],
      callout: {
        label: 'Armadilha de entrevista',
        text: 'Mesmo com W + R > N, a leitura precisa reparar réplicas obsoletas ANTES de responder (read repair) e usar versões — ou usar consenso Raft/Paxos para linearizabilidade real.'
      },
      changes: [
        'Nó 1 inacessível → escrita sloppy desviada para nó reserva',
        'Read repair desligado → Cliente B regride para v1 obsoleto!'
      ],
      metrics: {
        model: { label: 'QUÓRUM', value: 'Sloppy W+R>N' },
        staleness: { label: 'LINEARIZÁVEL', value: 'Não (v1!)' },
        latency: { label: 'READ REPAIR', value: 'Desligado' },
        availability: { label: 'SOLUÇÃO', value: 'Reparo + Ver.' }
      },
      nodes: {
        alice: { label: 'Cliente A\nLeitor 1', badge: 'lê v2', bottomPill: 't1: cai no Nó 2' },
        bob: { label: 'Cliente B\nLeitor 2', badge: 'lê v1!', bottomPill: 't2 > t1 regrediu!' },
        coord: { label: 'Coord.\nSloppy', badge: 'sem read repair!', bottomPill: 'hinted handoff' },
        r1: { label: 'Nó 1', badge: 'inacessível', bottomPill: 'desvio sloppy' },
        r2: { label: 'Nó 2', badge: 'v2 (parcial)' },
        r3: { label: 'Nó 3', badge: 'v1 obsoleto!', bottomPill: 'nunca reparado' },
        'trap-card': {
          label: 'Por que W + R > N Vaza',
          cardLines: [
            'Quórum sloppy grava fora do anel',
            'Clock skew apaga escritas LWW',
            'Sem read repair → A:v2, B:v1!'
          ]
        }
      },
      edges: {
        'a-c': 'vê v2',
        'b-c': 'vê v1!'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: laboratório de quórum (N, W, R) e consistência',
      summary: [
        'Ajuste o número de réplicas N (3–5), quórum de escrita W e leitura R para testar sobreposição W + R > N, latência e risco de staleness.',
        'Ative/desative o Read Repair e derrube 1 réplica para testar a tolerância N − W — experimente W = 3, R = 1, N = 3 com 1 nó fora!'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Use Linearizabilidade (Raft/LWT) para locks e saldos · Causal + tokens de sessão para feeds e UX · Quórum (W + R > N) + Read Repair para armazenamento ajustável em escala.'
      },
      metrics: {
        quorum: { label: 'REGRA QUÓRUM', value: 'W+R=4 > 3 ✓' },
        availability: { label: 'DISPONIB.', value: 'Tol. 1 queda' },
        staleness: { label: 'RISCO STALE', value: 'Baixo (Reparo)' },
        latency: { label: 'LATÊNCIA W / R', value: '14 / 16 ms' }
      },
      nodes: {
        writer: { label: 'Escritor\nW = 2', badge: 'grava v2 ✓', bottomPill: '2/3 ACKs' },
        reader: { label: 'Leitor\nR = 2', badge: 'lê v2 ✓', bottomPill: 'reparo ON' },
        coord: { label: 'Coord.\nQuórum', badge: 'sobreposição ✓', bottomPill: '3/3 ativos' },
        'node-1': { label: 'Nó 1', badge: 'ACK v2' },
        'node-2': { label: 'Nó 2', badge: 'ACK v2' },
        'node-3': { label: 'Nó 3', badge: 'Reparado' }
      }
    }
  },
  sandbox: {
    hint: 'Ajuste N, W e R, alterne o Read Repair e derrube uma réplica para observar sobreposição de quórum, tolerância a falhas e dados obsoletos.',
    controls: {
      nReplicas: { label: 'Réplicas (N)' },
      writeQuorum: { label: 'Quórum Escrita (W)' },
      readQuorum: { label: 'Quórum Leitura (R)' },
      readRepair: { label: 'Read Repair' },
      nodeDown: { label: 'Derrubar 1 Nó' }
    },
    metricLabels: {
      quorum: 'REGRA QUÓRUM',
      availability: 'DISPONIB.',
      staleness: 'RISCO STALE',
      latency: 'LATÊNCIA W / R'
    },
    textMap: {
      // Exact metric values (longest first)
      'W & R Blocked!': 'W e R Bloq.!',
      'Write Blocked!': 'Escrita Bloq.!',
      'Read Blocked!': 'Leitura Bloq.!',
      '1 Down OK ✓': '1 Fora OK ✓',
      'Tol. 0 down': 'Tol. 0 queda',
      'Tol. 1 down': 'Tol. 1 queda',
      'Tol. 2 down': 'Tol. 2 quedas',
      'Tol. 3 down': 'Tol. 3 quedas',
      'Tol. 4 down': 'Tol. 4 quedas',
      'Low (Repaired)': 'Baixo (Reparo)',
      'Med (No RR)': 'Médio (Sem RR)',
      'High (Stale!)': 'Alto (Obsol.!)',
      'Op Rejected': 'Op. Rejeitada',
      Blocked: 'Bloqueado',
      // Exact badges & bottomPills
      '503 No Quorum': '503 Sem Quórum',
      'Read-repaired': 'Reparado',
      'quorum lost!': 'quórum perdido!',
      'no overlap!': 'sem sobrepos.!',
      'overlap ✓': 'sobreposição ✓',
      'writes v2 ✓': 'grava v2 ✓',
      'reads v2 ✓': 'lê v2 ✓',
      'stale v1!': 'v1 obsoleto!',
      'Stale v1': 'v1 obsoleto',
      'repair ON': 'reparo ON',
      'repair OFF': 'reparo OFF',
      // Exact multi-line node labels
      'Quorum\nCoord': 'Coord.\nQuórum',
      // Prefix / suffix fragments
      'Writer\nW = ': 'Escritor\nW = ',
      'Reader\nR = ': 'Leitor\nR = ',
      'Node ': 'Nó ',
      ' alive': ' ativos',
      'need ': 'precisa '
    }
  }
};
