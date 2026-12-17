import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Quem lidera?',
      title: 'Três nós sobem juntos — sem consenso, ocorre split-brain',
      summary: [
        'Três nós do cluster inicializam ao mesmo tempo sem um protocolo acordado de eleição de líder.',
        'Ou ninguém assume (indisponibilidade total) ou dois nós se declaram líderes e aceitam escritas conflitantes que divergem silenciosamente.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Fixar um primário estático falha no instante em que o host cai ou perde pacotes; clusters exigem eleição automática apoiada por quórum.'
      },
      metrics: {
        term: { label: 'TERMO', value: 'nenhum' },
        leader: { label: 'LÍDER', value: '2 conflitantes!' },
        quorum: { label: 'QUÓRUM', value: 'sem acordo' },
        writes: { label: 'ESCRITAS', value: 'Divergiram!' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Eu sou líder!', bottomPill: 'grava x = 10' },
        n2: { label: 'Nó 2', badge: 'Não, eu lidero!', bottomPill: 'grava x = 99' },
        n3: { label: 'Nó 3', badge: 'Confuso', bottomPill: 'quem lidera?' }
      },
      edges: {
        'n1-n2': 'conflito!'
      }
    },
    2: {
      shortLabel: 'Papéis do Raft',
      title: 'Raft divide cada nó em Líder, Seguidor ou Candidato por Termo',
      summary: [
        'O Raft decompõe o consenso em três papéis — Seguidor, Candidato e Líder — ordenados por Termos crescentes (Termo 1, Termo 2, …).',
        'Todo nó inicia como Seguidor com timer aleatório de eleição; ao ver qualquer Termo maior, o nó imediatamente volta a ser Seguidor.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Termos funcionam como o relógio lógico do Raft: no máximo um Líder pode ser eleito por Termo, pois cada nó vota no máximo uma vez por Termo.'
      },
      changes: [
        'Três papéis do Raft: Seguidor, Candidato, Líder',
        'Números de Termo monotônicos (Termo 1, Termo 2, …)',
        'Estado do cluster: split-brain → todos sobem como Seguidores'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 1' },
        leader: { label: 'LÍDER', value: 'ainda nenhum' },
        quorum: { label: 'QUÓRUM', value: '2 / 3 precisos' },
        writes: { label: 'ESCRITAS', value: 'Aguardando' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Seguidor', bottomPill: 'Termo 1 · 160ms' },
        n2: { label: 'Nó 2', badge: 'Seguidor', bottomPill: 'Termo 1 · 240ms' },
        n3: { label: 'Nó 3', badge: 'Seguidor', bottomPill: 'Termo 1 · 290ms' }
      }
    },
    3: {
      shortLabel: 'Eleição',
      title: 'Primeiro timeout vence: RequestVote reúne maioria 2/3 no Termo 2',
      summary: [
        'O timer aleatório de 160 ms do Nó 1 expira primeiro — ele avança para o Termo 2, vira Candidato, vota em si mesmo e envia RequestVote.',
        'Os Nós 2 e 3 ainda não votaram no Termo 2, então concedem o voto; atingir maioria (2/3) coroa o Nó 1 como Líder!'
      ],
      callout: {
        label: 'Por que auto-voto?',
        text: 'Todo Candidato vota em si mesmo primeiro (1/3), então em um cluster de 3 nós basta um único VoteGranted de um par para fechar o quórum 2/3.'
      },
      changes: [
        'Timeout do Nó 1 dispara em 160 ms → avança para Termo 2',
        'Broadcast de RequestVote + maioria de votos concedidos',
        'Papel do Nó 1: Seguidor → Candidato → Líder'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 2' },
        leader: { label: 'LÍDER', value: 'Nó 1 ✓' },
        quorum: { label: 'VOTOS', value: '3 / 3 (maj 2)' },
        writes: { label: 'ELEIÇÃO', value: '~180 ms' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Candidato → Líder', bottomPill: 'Termo 2 · 3/3 votos' },
        n2: { label: 'Nó 2', badge: 'Voto Concedido', bottomPill: 'votou N1 · T2' },
        n3: { label: 'Nó 3', badge: 'Voto Concedido', bottomPill: 'votou N1 · T2' }
      },
      edges: {
        'n1-n2': 'RequestVote',
        'n1-n3': 'RequestVote'
      }
    },
    4: {
      shortLabel: 'Heartbeats',
      title: 'Heartbeats periódicos AppendEntries mantêm autoridade no Termo 2',
      summary: [
        'O Líder Nó 1 envia heartbeats AppendEntries vazios a cada 50 ms — muito abaixo do timeout de eleição de 150–300 ms.',
        'Cada heartbeat válido reinicia o timer de eleição dos Seguidores para que nenhum nó dispare uma nova eleição enquanto o Líder responder.'
      ],
      callout: {
        label: 'Regra de temporização',
        text: 'O Raft exige broadcastTime ≪ electionTimeout ≪ MTBF — manter heartbeats 3–5× mais curtos que o timeout evita trocas falsas de líder.'
      },
      changes: [
        'Heartbeats AppendEntries de 50 ms enviados pelo Líder Nó 1',
        'Timers de eleição dos Seguidores reiniciados continuamente'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 2' },
        leader: { label: 'LÍDER', value: 'Nó 1' },
        quorum: { label: 'QUÓRUM', value: '3 / 3 ativos' },
        writes: { label: 'HEARTBEAT', value: 'a cada 50 ms' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Líder (T2)', bottomPill: 'heartbeat 50ms' },
        n2: { label: 'Nó 2', badge: 'Seguidor', bottomPill: 'timer reset ✓' },
        n3: { label: 'Nó 3', badge: 'Seguidor', bottomPill: 'timer reset ✓' }
      },
      edges: {
        'n1-n2': 'heartbeat 50ms',
        'n1-n3': 'heartbeat 50ms'
      }
    },
    5: {
      shortLabel: 'Replicação log',
      title: 'Líder commita SET x = 42 assim que maioria 2/3 persiste o registro',
      summary: [
        'O Cliente envia SET x = 42 ao Líder Nó 1, que grava a entrada no log não-commitado e replica via AppendEntries aos Seguidores.',
        'Assim que a maioria (Nó 1 + Nó 2 = 2/3) faz fsync da entrada, o Nó 1 commita, aplica x = 42 e responde 200 OK.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Como o commit só aguarda maioria estrita (2/3), um único Seguidor lento ou em pausa de GC nunca trava a latência de escrita.'
      },
      changes: [
        'Escrita SET x = 42 anexada ao log do Líder',
        'Replicação AppendEntries + commit por maioria 2/3',
        'Durabilidade: entrada commitada sobrevive à queda de 1 nó'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 2' },
        leader: { label: 'LÍDER', value: 'Nó 1' },
        quorum: { label: 'QUÓRUM ACK', value: '2 / 3 (commitado)' },
        writes: { label: 'ESCRITAS', value: '200 OK ✓' }
      },
      nodes: {
        client: { label: 'Cliente', badge: '200 OK ✓', bottomPill: 'SET x = 42' },
        n1: { label: 'Nó 1', badge: 'Líder · commita', bottomPill: 'log[1]: x=42 ✓' },
        n2: { label: 'Nó 2', badge: 'ACK (2/3)', bottomPill: 'log[1]: x=42 ✓' },
        n3: { label: 'Nó 3', badge: 'Seguidor', bottomPill: 'sincron. log[1]' }
      },
      edges: {
        'c-n1': 'SET x=42',
        'n1-n2': 'AppendEntries'
      }
    },
    6: {
      shortLabel: 'Voto dividido',
      title: 'Dois Candidatos expiram juntos — empate 2–2 trava o Termo 2',
      summary: [
        'Em um cluster de 4 nós, Nó 1 e Nó 2 expiram no mesmo milissegundo e ambos fazem campanha pelo Termo 2.',
        'Nó 3 vota no Nó 1 (2/4) e Nó 4 vota no Nó 2 (2/4) — nenhum alcança maioria estrita (3/4), então o Termo 2 termina sem líder.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Se os timers continuassem sincronizados, votos divididos sucessivos causariam livelock com indisponibilidade total de escrita.'
      },
      changes: [
        'Timeouts de eleição simultâneos no Nó 1 e no Nó 2',
        'Empate 2 vs 2 (< quórum 3/4) → nenhum Líder eleito'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 2' },
        leader: { label: 'LÍDER', value: 'Nenhum (empate!)' },
        quorum: { label: 'VOTOS', value: '2 vs 2 (mín. 3)' },
        writes: { label: 'ESCRITAS', value: 'Bloqueadas' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Candidato (2/4)', bottomPill: 'Termo 2 · empate' },
        n2: { label: 'Nó 2', badge: 'Candidato (2/4)', bottomPill: 'Termo 2 · empate' },
        n3: { label: 'Nó 3', badge: 'Votou N1', bottomPill: 'Termo 2' },
        n4: { label: 'Nó 4', badge: 'Votou N2', bottomPill: 'Termo 2' }
      },
      edges: {
        'n1-n2': 'voto dividido 2–2'
      }
    },
    7: {
      shortLabel: 'Timeout random',
      title: 'Timeouts aleatórios quebram a simetria no Termo 3',
      summary: [
        'Após um voto dividido, cada nó sorteia um novo timeout entre 150 ms e 300 ms, desfazendo o empate automaticamente.',
        'O Nó 2 acorda primeiro em 165 ms, avança para o Termo 3 e reúne 3/4 votos antes mesmo de o timer de 275 ms do Nó 1 expirar.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Timeouts aleatórios tornam o Raft muito mais simples do que desempates baseados em Paxos, resolvendo empates em uma única rodada extra.'
      },
      changes: [
        'Timers aleatórios de 150–300 ms quebram o empate',
        'Termo 2 (empate) → Termo 3: Nó 2 eleito com maioria 3/4'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 3' },
        leader: { label: 'LÍDER', value: 'Nó 2 ✓' },
        quorum: { label: 'VOTOS', value: '3 / 4 (maioria)' },
        writes: { label: 'ESCRITAS', value: 'Commitadas ✓' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Seguidor (T3)', bottomPill: 'timer 275ms' },
        n2: { label: 'Nó 2', badge: 'Líder (T3)', bottomPill: '165ms · 3/4 votos' },
        n3: { label: 'Nó 3', badge: 'Voto Concedido', bottomPill: 'Termo 3' },
        n4: { label: 'Nó 4', badge: 'Voto Concedido', bottomPill: 'Termo 3' }
      },
      edges: {
        'n2-n1': 'Termo 3 vence'
      }
    },
    8: {
      shortLabel: 'Queda do líder',
      title: 'Líder cai — Regra de Completude do Log barra candidatos atrasados',
      summary: [
        'O Líder Nó 1 cai no meio do termo! Os heartbeats cessam, disparando uma eleição do Termo 4 entre os Seguidores.',
        'O Nó 3 não tem o log[5] commitado enquanto o Nó 2 possui — a Regra de Completude nega votos a logs atrasados, garantindo a vitória do Nó 2.'
      ],
      callout: {
        label: 'Garantia de segurança',
        text: 'Eleitores comparam (lastLogTerm, lastLogIndex) antes de votar — garantindo que todo novo Líder já detenha 100% das entradas commitadas.'
      },
      changes: [
        'Líder Nó 1 cai (heartbeats param)',
        'Eleição do Termo 4 protegida pela Regra de Completude do Log',
        'Nó 2 (log[5]) eleito Líder; Nó 3 atrasado sincroniza'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 4' },
        leader: { label: 'LÍDER', value: 'Nó 2 (T4)' },
        quorum: { label: 'QUÓRUM', value: '2 / 3 ativos' },
        writes: { label: 'PERDA DADOS', value: '0 commits perdidos' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Caiu!', bottomPill: 'ex-Líder T3' },
        n2: { label: 'Nó 2', badge: 'Novo Líder (T4)', bottomPill: 'log[5] completo ✓' },
        n3: { label: 'Nó 3', badge: 'Seguidor (lag)', bottomPill: 'log[4] → alcança' }
      },
      edges: {
        'n1-n2': 'sem heartbeat',
        'n2-n3': 'replica log[5]'
      }
    },
    9: {
      shortLabel: 'Partição rede',
      title: 'Partição de rede: maioria de 3 elege Termo 5; lado de 2 trava',
      summary: [
        'Uma partição divide um cluster de 5 nós em ex-Líder Nó 1 + Nó 2 (minoria 2/5) versus Nós 3, 4 e 5 (maioria 3/5).',
        'O lado de 3 nós elege o Nó 3 no Termo 5 e commita normalmente; o Nó 1 só enxerga 2/5 (< quórum) e não consegue commitar — zero split-brain!'
      ],
      callout: {
        label: 'Armadilha de leitura',
        text: 'O ex-Líder isolado não consegue commitar escritas, mas pode servir leituras obsoletas se o Raft não confirmar quórum via ReadIndex.'
      },
      changes: [
        'Partição de rede divide 5 nós em 2 vs 3',
        'Partição majoritária (3/5) elege o Nó 3 no Termo 5',
        'Ex-Líder Nó 1 (2/5) bloqueado de commitar'
      ],
      metrics: {
        term: { label: 'TERMO', value: 'Termo 5 (maj)' },
        leader: { label: 'LÍDER ATIVO', value: 'Nó 3 (3/5)' },
        quorum: { label: 'EX-LÍDER', value: 'Bloqueado (2/5)' },
        writes: { label: 'SPLIT-BRAIN', value: 'Impedido ✓' }
      },
      nodes: {
        n1: { label: 'Nó 1', badge: 'Ex-Líder (T4)', bottomPill: '2/5 · sem commit' },
        n2: { label: 'Nó 2', badge: 'Isolado', bottomPill: 'minoria (2/5)' },
        n3: { label: 'Nó 3', badge: 'Novo Líder (T5)', bottomPill: 'quórum 3/5 ✓' },
        n4: { label: 'Nó 4', badge: 'Seguidor (T5)', bottomPill: 'commitado ✓' },
        n5: { label: 'Nó 5', badge: 'Seguidor (T5)', bottomPill: 'commitado ✓' }
      },
      edges: {
        'n1-n3': 'partição de rede'
      }
    },
    10: {
      shortLabel: 'Por que 2f + 1',
      title: 'Por que Raft, etcd, Zeebe e Kafka KRaft usam tamanhos ímpares (2f + 1)',
      summary: [
        'Tolerar f falhas exige N = 2f + 1 nós: 3 nós sobrevivem a 1 queda (quórum 2) e 5 nós sobrevivem a 2 quedas (quórum 3).',
        'Um cluster de 4 nós exige quórum 3/4 — ainda tolerando só 1 falha enquanto adiciona um 4º ponto de falha, com disponibilidade pior que 3 nós!'
      ],
      callout: {
        label: 'Dimensionamento',
        text: 'Use 3 nós para HA padrão (f=1) e 5 nós quando precisar tolerar 1 queda imprevista durante um rolling restart planejado (f=2).'
      },
      changes: [
        'Fórmula do quórum: maioria = ⌊N / 2⌋ + 1, tolerância f = ⌊(N - 1) / 2⌋',
        'N = 4 dá a mesma tolerância (f = 1) que N = 3 com risco maior'
      ],
      metrics: {
        term: { label: 'N = 3', value: 'f = 1 (maj 2)' },
        leader: { label: 'N = 4', value: 'f = 1 (evite!)' },
        quorum: { label: 'N = 5', value: 'f = 2 (maj 3)' },
        writes: { label: 'REGRA', value: 'Sempre 2f + 1' }
      },
      nodes: {
        c3: { label: '3 Nós\n(f = 1)', badge: 'quórum = 2/3', bottomPill: 'aguenta 1 fora' },
        c4: { label: '4 Nós\n(f = 1!)', badge: 'quórum = 3/4!', bottomPill: 'mesmo f=1, pior!' },
        c5: { label: '5 Nós\n(f = 2)', badge: 'quórum = 3/5', bottomPill: 'aguenta 2 fora' },
        'quorum-card': {
          label: 'Matemática do Quórum 2f + 1',
          cardLines: [
            'N = 3 → maj 2 → tolera f = 1',
            'N = 4 → maj 3 → só f = 1 (evite!)',
            'N = 5 → maj 3 → tolera f = 2'
          ]
        }
      },
      edges: {
        'c3-c4': '+1 nó = 0 f extra'
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Simulador de Cluster Raft: derrube nós, isole o líder e teste o quórum',
      summary: [
        'Alterne entre clusters de 3 nós (f=1) e 5 nós (f=2), derrube os nós N1–N3 ou isole o Líder N1 atrás de uma partição de rede.',
        'Observe o avanço de Termo, a promoção automática de novo Líder com maioria ativa e o bloqueio das escritas ao perder quórum.'
      ],
      callout: {
        label: 'Experimente',
        text: 'Derrube o Líder N1 no cluster de 3 nós para ver N2 assumir no Termo 3; derrube N2 também para perder quórum. Troque para 5 nós e repita — 3/5 continua commitando!'
      },
      metrics: {
        quorum: { label: 'QUÓRUM', value: '3 / 3 (mín. 2)' },
        writes: { label: 'ESCRITAS', value: 'Commitado' },
        leader: { label: 'LÍDER', value: 'Nó 1' },
        term: { label: 'TERMO', value: 'Termo 2' }
      },
      nodes: {
        client: { label: 'Cliente', badge: 'Commitado', bottomPill: 'SET x = 42' },
        n1: { label: 'Nó 1', badge: 'Líder', bottomPill: 'Termo 2 · commita' },
        n2: { label: 'Nó 2', badge: 'Seguidor', bottomPill: 'Termo 2 · em dia' },
        n3: { label: 'Nó 3', badge: 'Seguidor', bottomPill: 'Termo 2 · em dia' }
      }
    }
  },
  sandbox: {
    hint: 'Redimensione o cluster Raft (3 vs 5 nós), derrube nós ou isole o Líder N1 para observar quórum, avanços de Termo e reeleição.',
    controls: {
      clusterSize: {
        label: 'Tamanho do Cluster',
        options: {
          '3': '3 nós (f=1)',
          '5': '5 nós (f=2)'
        }
      },
      kill: {
        label: 'Derrubar Nós',
        targets: {
          n1: 'Derrubar Líder N1',
          n2: 'Derrubar Nó N2',
          n3: 'Derrubar Nó N3'
        }
      },
      partitionLeader: {
        label: 'Isolar Líder N1'
      }
    },
    metricLabels: {
      quorum: 'QUÓRUM',
      writes: 'ESCRITAS',
      leader: 'LÍDER',
      term: 'TERMO'
    },
    textMap: {
      // Exact metric & status strings
      'Blocked — no quorum!': 'Bloqueado — sem quórum!',
      Committed: 'Commitado',
      'Blocked!': 'Bloqueado!',
      'no quorum!': 'sem quórum!',
      'no quorum': 'sem quórum',
      '1/3 blocked': '1/3 bloqueado',
      '1/5 blocked': '1/5 bloqueado',
      // Node badges & roles
      Leader: 'Líder',
      Follower: 'Seguidor',
      Isolated: 'Isolado',
      Down: 'Fora',
      Client: 'Cliente',
      None: 'Nenhum',
      offline: 'fora do ar',
      partition: 'partição',
      // Dynamic fragments
      ' (promoted)': ' (promovido)',
      ' (stalled)': ' (parado)',
      ' (need ': ' (mín. ',
      ' · commits': ' · commita',
      ' · synced': ' · em dia',
      'Node ': 'Nó ',
      'Term ': 'Termo '
    }
  }
};
