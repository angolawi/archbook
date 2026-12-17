import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Job duplicado',
      title: 'Dois pods de cobrança faturam o mesmo cliente duas vezes',
      summary: [
        'Às 00:00, ambas as réplicas Spring Boot disparam o job @Scheduled de cobrança em paralelo.',
        'Sem exclusão mútua distribuída, Pod A e Pod B cobram exatamente o mesmo cliente duas vezes — gerando duplicidade em produção.'
      ],
      callout: {
        label: 'Atenção',
        text: 'O synchronized ou ReentrantLock da JVM só coordena threads dentro de um único container — réplicas no Kubernetes não enxergam os locks umas das outras.'
      },
      metrics: {
        exclusivity: { label: 'EXCLUSIVIDADE', value: 'Nenhuma' },
        invoices: { label: 'COBRANÇAS', value: '2x cobrado!' },
        storage: { label: 'STORAGE', value: 'Corrompido!' },
        latency: { label: 'LATÊNCIA LOCK', value: '0 ms' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'roda job 00:00', bottomPill: '@Scheduled' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'roda job 00:00!', bottomPill: '@Scheduled' },
        storage: { label: 'Banco\nCobrança', badge: '2x faturado!', bottomPill: 'sem excl. mútua' },
        'dup-card': {
          label: 'Colisão da Meia-Noite',
          cardLines: [
            '00:00.01: Pod A cobra Fatura #1042',
            '00:00.02: Pod B cobra Fatura #1042',
            'Cliente cobrado em $198 em vez de $99!'
          ]
        }
      },
      edges: {
        'poda-db': 'COBRA $99',
        'podb-db': 'COBRA $99!'
      }
    },
    2: {
      shortLabel: 'Redis SET NX',
      title: 'Adquira um lease atômico no Redis com SET NX PX',
      summary: [
        'Cada pod executa SET lock:billing <owner-uuid> NX PX 10000 no Redis — criando a chave atomicamente só se ausente com um lease TTL de 10 s.',
        'Pod A vence o lease e cobra o cliente uma vez, Pod B recebe nil e pula o ciclo, e o TTL libera o lock automaticamente se Pod A cair.'
      ],
      callout: {
        label: 'Por que NX + PX atômico?',
        text: 'Nunca separe SETNX e EXPIRE em dois comandos — se o worker cair exatamente entre eles, a chave fica presa para sempre no Redis (deadlock).'
      },
      changes: [
        'Comando atômico Redis SET lock:billing <uuid> NX PX 10000',
        'Lease TTL de 10 s evita deadlocks em caso de crash',
        'Cobranças: 2x cobrado → 1x cobrado limpo'
      ],
      metrics: {
        exclusivity: { label: 'EXCLUSIVIDADE', value: 'Lease Redis' },
        invoices: { label: 'COBRANÇAS', value: '1x cobrado ✓' },
        storage: { label: 'STORAGE', value: 'Protegido' },
        latency: { label: 'LATÊNCIA LOCK', value: '2 ms' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'NX → OK ✓', bottomPill: 'dono: a9f1' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'NX → nil (pula)', bottomPill: 'aguarda próximo' },
        redis: { label: 'Lock\nRedis', badge: 'NX PX 10000', bottomPill: 'dono = a9f1' },
        storage: { label: 'Banco\nCobrança', badge: '1x faturado ✓', bottomPill: 'escritor único' }
      },
      edges: {
        'poda-redis': 'SET NX PX',
        'podb-redis': 'NX → nil',
        'poda-db': 'COBRA $99 ✓'
      }
    },
    3: {
      shortLabel: 'Unlock errado',
      title: 'Um pod lento chama DEL simples e apaga o lock do Pod B',
      summary: [
        'O lote do Pod A leva 12 s e ultrapassa o TTL de 10 s — o Redis expira a chave e concede lock:billing ao Pod B.',
        'Quando o Pod A termina em t=12 s e chama DEL lock:billing sem checar dono, ele apaga o lock ativo do Pod B e quebra a exclusão mútua!'
      ],
      callout: {
        label: 'Atenção',
        text: 'Um DEL simples não sabe quem é o dono atual da chave — qualquer worker lento cujo lease expirou pode destravar a seção crítica de outro worker.'
      },
      changes: [
        'Tempo do Pod A (12 s) excede o TTL de 10 s no Redis',
        'DEL lock:billing cego apaga o lease ativo do Pod B'
      ],
      metrics: {
        exclusivity: { label: 'EXCLUSIVIDADE', value: 'Quebrada!' },
        invoices: { label: 'LOCK POD B', value: 'Apagado!' },
        storage: { label: 'STORAGE', value: 'Exposto!' },
        latency: { label: 'LATÊNCIA LOCK', value: '2 ms' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'TTL expirou!', bottomPill: 'chama DEL chave' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'lock roubado!', bottomPill: 'dono: b7c2' },
        redis: { label: 'Lock\nRedis', badge: 'b7c2 APAGADO!', bottomPill: 'chave vazia agora' },
        storage: { label: 'Banco\nCobrança', badge: 'sobreposição!', bottomPill: 'Pod B exposto' },
        'del-card': {
          label: 'Bug do DEL Cego',
          cardLines: [
            't=10s: Lease do Pod A expira no Redis',
            't=11s: Pod B trava (dono = b7c2)',
            't=12s: DEL do Pod A apaga b7c2!'
          ]
        }
      },
      edges: {
        'poda-redis': 'DEL chave!',
        'podb-redis': 'dono b7c2',
        'podb-db': 'desprotegido'
      }
    },
    4: {
      shortLabel: 'Release Lua',
      title: 'Compare e delete atomicamente com um script Lua no Redis',
      summary: [
        'Libere o lock com um script Lua atômico: if redis.call("GET", KEYS[1]) == ARGV[1] then return redis.call("DEL", KEYS[1]) end.',
        'Como o Redis executa scripts Lua em thread única, o token antigo a9f1 do Pod A falha na comparação e o lock b7c2 do Pod B segue intacto.'
      ],
      callout: {
        label: 'Por que Lua e não GET + DEL?',
        text: 'Executar GET e DEL como dois comandos separados ainda deixa uma janela de corrida onde o TTL pode expirar entre a resposta do GET e o envio do DEL.'
      },
      changes: [
        'Script Lua atômico compare-and-delete no UUID do dono',
        'Lock do Pod B: apagado pelo Pod A → preservado com segurança'
      ],
      metrics: {
        exclusivity: { label: 'UNLOCK', value: 'Lua atômico ✓' },
        invoices: { label: 'LOCK POD B', value: 'Preservado ✓' },
        storage: { label: 'STORAGE', value: 'Protegido' },
        latency: { label: 'LATÊNCIA LOCK', value: '2 ms' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'EVAL a9f1 → 0', bottomPill: 'release antigo' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'mantém lock ✓', bottomPill: 'dono: b7c2' },
        redis: { label: 'Redis\nLua Eval', badge: 'GET == dono?', bottomPill: 'b7c2 preservado' },
        storage: { label: 'Banco\nCobrança', badge: 'só Pod B ✓', bottomPill: 'release seguro' }
      },
      edges: {
        'poda-redis': 'EVAL a9f1',
        'podb-redis': 'dono b7c2',
        'podb-db': 'COBRA $99 ✓'
      }
    },
    5: {
      shortLabel: 'Failover Redis',
      title: 'Failover assíncrono do Redis perde o lock e concede duas vezes',
      summary: [
        'O Redis Primário concede lock:billing ao Pod A e cai antes que a replicação assíncrona copie a chave para a réplica standby.',
        'O Sentinel promove o Standby com o keyspace vazio — o Pod B adquire imediatamente o mesmo lock e ambos os pods escrevem juntos!'
      ],
      callout: {
        label: 'Atenção',
        text: 'A replicação primário-réplica do Redis é assíncrona por padrão — qualquer failover durante a janela de atraso perde locks ativos silenciosamente.'
      },
      changes: [
        'Redis Primário cai antes da replicação assíncrona',
        'Standby promovido concede lock duplicado ao Pod B'
      ],
      metrics: {
        exclusivity: { label: 'EXCLUSIVIDADE', value: '2 donos!' },
        invoices: { label: 'REPLICAÇÃO', value: 'Assínc. perdeu!' },
        storage: { label: 'STORAGE', value: 'Corrompido!' },
        latency: { label: 'FAILOVER', value: 'Lock dividido' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'tem lock #1', bottomPill: 'OK do primário' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'tem lock #2!', bottomPill: 'OK do standby' },
        'redis-pri': { label: 'Redis\nPrimário', badge: 'caiu!', bottomPill: 'perdeu a9f1' },
        'redis-stby': { label: 'Redis\nStandby', badge: 'promovido vazio!', bottomPill: 'libera b7c2' },
        storage: { label: 'Banco\nCobrança', badge: '2x escritas!', bottomPill: 'bug failover' }
      },
      edges: {
        'podb-stby': 'SET NX → OK',
        'poda-db': 'grava A',
        'podb-db': 'grava B!'
      }
    },
    6: {
      shortLabel: 'Debate Redlock',
      title: 'Redlock vota em 5 nós Redis — mas ainda confia em relógios',
      summary: [
        'O Redlock adquire locks na maioria (3 de 5) de primários Redis independentes sem replicação, sobrevivendo à queda de nós individuais.',
        'Porém, ainda depende de tempo de execução limitado e relógios sincronizados — um salto de NTP ou pausa longa expira o lease cedo e quebra a exclusividade.'
      ],
      callout: {
        label: 'O debate Kleppmann vs Antirez',
        text: 'Redlock reduz o risco de failover de nó único, mas sem fencing tokens monotônicos ele não garante corretude estrita sob atrasos assíncronos.'
      },
      changes: [
        '5 nós Redis independentes (quórum majoritário 3/5)',
        'Sobrevive a queda de nó, mas depende de TTL por wall clock'
      ],
      metrics: {
        exclusivity: { label: 'QUÓRUM', value: '3 / 5 nós' },
        invoices: { label: 'RISCO RELÓGIO', value: 'NTP / pausas!' },
        storage: { label: 'FENCING', value: 'Nenhum' },
        latency: { label: 'LATÊNCIA LOCK', value: '6 ms' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nRedlock', badge: 'quórum 3 / 5', bottomPill: 'TTL − decorrido' },
        r1: { badge: 'travado ✓' },
        r2: { badge: 'travado ✓' },
        r3: { badge: 'travado ✓' },
        r4: { badge: 'salto NTP +12s!' },
        r5: { badge: 'inacessível' },
        'redlock-card': {
          label: 'Premissa de Wall Clock',
          cardLines: [
            'Maioria 3/5 sobrevive a até 2 nós caídos',
            'Salto de NTP expira o TTL cedo em um nó',
            'Ainda falha sob pausas de GC na JVM!'
          ]
        }
      }
    },
    7: {
      shortLabel: 'Bug pausa GC',
      title: 'Mesmo um lock perfeito falha quando a JVM congela em GC',
      summary: [
        'O Pod A adquire um lease em um serviço de lock linearizável e congela por 15 s em uma pausa stop-the-world de GC logo antes de gravar.',
        'Seu lease de 10 s expira, o Pod B adquire o lock e grava normalmente — então o Pod A acorda sem saber que expirou e sobrescreve o Storage!'
      ],
      callout: {
        label: 'Por que nenhum lock sozinho basta',
        text: 'Mesmo com etcd ou ZooKeeper, um cliente pausado por GC, swap ou atraso de rede pode acordar após o lease expirar e enviar uma escrita zumbi ao Storage.'
      },
      changes: [
        'Serviço de lock linearizável (sobrevive a failover)',
        'Pausa de GC de 15 s supera o lease de 10 s → sobrescrita!'
      ],
      metrics: {
        exclusivity: { label: 'SERVIÇO LOCK', value: 'Linearizável' },
        invoices: { label: 'PAUSA POD A', value: '15s GC > 10s' },
        storage: { label: 'STORAGE', value: 'Corrompido!' },
        latency: { label: 'ESCRITA STALE', value: 'Sobrescrito!' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'pausa GC 15s!', bottomPill: 'acorda obsoleto' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'novo lease ✓', bottomPill: 'grava dados novos' },
        'lock-svc': { label: 'Serviço\nde Lock', badge: 'lease → Pod B', bottomPill: 'Pod A expirou' },
        storage: { label: 'Storage\nDB', badge: 'CORROMPIDO!', bottomPill: 'Pod A sobrescreveu!' }
      },
      edges: {
        'poda-lock': 'expirou!',
        'podb-lock': 'lease ativo',
        'poda-db': 'escrita zumbi!',
        'podb-db': 'escrita válida'
      }
    },
    8: {
      shortLabel: 'Fencing token',
      title: 'Fencing tokens monotônicos fazem o Storage rejeitar escritas velhas',
      summary: [
        'Um serviço de lock por consenso (etcd, ZooKeeper ou sequência Postgres) emite um Fencing Token estritamente crescente a cada lease: #33 ao Pod A, #34 ao Pod B.',
        'O Storage persiste last_token = 34 e exige WHERE last_token < :token — rejeitando deterministicamente a escrita zumbi #33 do Pod A!'
      ],
      callout: {
        label: 'Fechando o ciclo de segurança',
        text: 'Locks distribuídos só garantem corretude quando o datastore de destino valida o token monotônico em toda escrita.'
      },
      changes: [
        'Fencing token monotônico emitido por lease (#33 → #34)',
        'Storage aplica WHERE last_token < :token',
        'Escrita zumbi #33 do Pod A: sobrescrevia DB → rejeitada ✓'
      ],
      metrics: {
        exclusivity: { label: 'FENCING TOKEN', value: '#33 < #34' },
        invoices: { label: 'ESCRITA STALE', value: 'Rejeitada ✓' },
        storage: { label: 'STORAGE', value: 'Protegido' },
        latency: { label: 'LATÊNCIA LOCK', value: '11 ms' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'token velho #33', bottomPill: 'acordou após GC' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'token novo #34', bottomPill: 'grava #34 ✓' },
        etcd: { label: 'etcd /\nLock Raft', badge: 'monotôn. #33→34', bottomPill: 'linearizável' },
        storage: { label: 'Storage\nDB', badge: 'last_token = 34', bottomPill: '#33 REJEITADO ✓' }
      },
      edges: {
        'poda-etcd': 'token #33',
        'podb-etcd': 'token #34',
        'poda-db': 'grava #33 ✕',
        'podb-db': 'grava #34 ✓'
      }
    },
    9: {
      shortLabel: 'Rápido vs Seg.',
      title: 'Regra de Kleppmann: locks de eficiência vs locks de corretude',
      summary: [
        'Use Redis SET NX PX + Lua em nó único para eficiência — evitar aquecimento duplicado de cache ou e-mails redundantes onde sobreposição rara é inofensiva.',
        'Use leases de consenso + fencing tokens validados no Storage (ou locks de linha/advisory do banco) para corretude — cobrança, ledgers e estoque onde sobreposição corrompe dados.'
      ],
      callout: {
        label: 'A pergunta de ouro de design',
        text: 'Pergunte: “Se dois pods entrarem nesta seção crítica juntos uma vez por ano, apenas desperdiçamos CPU ou perdemos dinheiro / corrompemos dados?”'
      },
      changes: [
        'Trilha de eficiência: Redis SET NX + Lua rápido (~2 ms)',
        'Trilha de corretude: lease etcd/DB + fencing token no Storage'
      ],
      metrics: {
        exclusivity: { label: 'EFICIÊNCIA', value: 'Redis + Lua' },
        invoices: { label: 'CORRETUDE', value: 'Lease + Fence' },
        storage: { label: 'ATALHO NO DB', value: 'Advisory/Row' },
        latency: { label: 'CUSTO', value: '2ms vs 11ms' }
      },
      nodes: {
        'eff-app': { label: 'Aquec.\nCache', badge: 'lock eficiência', bottomPill: 'sobrep. = OK' },
        'eff-redis': { label: 'Redis\nSET NX', badge: 'rápido · 2 ms', bottomPill: 'unlock Lua' },
        'eff-target': { label: 'Cache\nQuente', badge: 'poupa trabalho ✓', bottomPill: 'sem fencing' },
        'safe-app': { label: 'Worker\nLedger', badge: 'lock corretude', bottomPill: 'sobrep. = BUG' },
        'safe-etcd': { label: 'Lease\netcd / DB', badge: 'token #34', bottomPill: 'Raft / ACID' },
        'safe-target': { label: 'Storage\nLedger', badge: 'checa token ✓', bottomPill: 'zero corrupção' }
      },
      edges: {
        'eff-a-r': 'SET NX',
        'eff-r-t': 'aquece',
        'safe-a-e': 'lease #34',
        'safe-e-t': 'fence #34'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: quebre locks distribuídos e teste fencing tokens',
      summary: [
        'Injete uma pausa de GC de 15 s, um unlock lento ou um failover assíncrono — depois alterne entre Redis e etcd, unlock seguro em Lua e fencing tokens.',
        'Veja o Storage alternar entre Protegido e Corrompido! — note por que fencing tokens exigem validação no Storage e um contador linearizável.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Sempre use SET NX PX + Lua compare-and-delete para locks de eficiência no Redis · imponha fencing tokens monotônicos (etcd/ZooKeeper/sequência DB) no Storage quando corretude importar.'
      },
      metrics: {
        storage: { label: 'STORAGE', value: 'Protegido' },
        tokens: { label: 'FENCING TOKEN', value: '#33 < #34' },
        staleWrite: { label: 'ESCRITA STALE', value: 'Rejeitada ✓' },
        latency: { label: 'LATÊNCIA LOCK', value: '11 ms' }
      },
      nodes: {
        'pod-a': { label: 'Pod A\nCobrança', badge: 'velho #33 (GC)', bottomPill: 'escrita rejeit.' },
        'pod-b': { label: 'Pod B\nCobrança', badge: 'novo #34 ✓', bottomPill: 'grava dados novos' },
        'lock-svc': { label: 'etcd\nRaft', badge: 'emitiu #33 → #34', bottomPill: 'Pod A expirou' },
        storage: { label: 'Storage\nDB', badge: 'last_token = 34', bottomPill: '#33 REJEITADO ✓' }
      },
      edges: {
        'poda-db': 'grava #33 ✕',
        'podb-db': 'grava #34 ✓'
      }
    }
  },
  sandbox: {
    hint: 'Injete uma pausa de GC, unlock lento ou failover de lock — depois alterne fencing tokens, unlock Lua e Redis vs etcd para ver o que protege o Storage.',
    controls: {
      lockBackend: {
        label: 'Backend de Lock',
        options: {
          'redis-single': 'Redis (Nó Único + Assínc.)',
          'etcd-raft': 'etcd (Quórum Raft)'
        }
      },
      fencingEnabled: {
        label: 'Fencing Tokens'
      },
      luaSafeUnlock: {
        label: 'Unlock Seguro por Dono (Lua)'
      },
      fault: {
        label: 'Injetar Falha',
        options: {
          none: 'Nenhuma (Saudável)',
          'gc-pause': 'Pausa GC JVM 15s',
          'slow-unlock': 'Unlock Lento do Worker',
          'lock-failover': 'Failover do Nó de Lock'
        }
      }
    },
    metricLabels: {
      storage: 'STORAGE',
      tokens: 'FENCING TOKEN',
      staleWrite: 'ESCRITA STALE',
      latency: 'LATÊNCIA LOCK'
    },
    textMap: {
      // Exact metric values
      Protected: 'Protegido',
      'Corrupted!': 'Corrompido!',
      Disabled: 'Desativado',
      '#33 (active)': '#33 (ativo)',
      '#33 (valid)': '#33 (válido)',
      '#34 (safe)': '#34 (seguro)',
      '#33 (quorum)': '#33 (quórum)',
      'Dup #33 (lost!)': 'Dup #33 (perd.!)',
      None: 'Nenhuma',
      'Rejected ✓': 'Rejeitada ✓',
      'Overwritten!': 'Sobrescrito!',
      'Unlock blocked ✓': 'Unlock bloq. ✓',
      'Fenced at DB ✓': 'Bloq. no DB ✓',
      'Blocked ✓': 'Bloqueada ✓',
      'Duplicate lock!': 'Lock duplicado!',
      // Node labels
      'Pod A\nBilling': 'Pod A\nCobrança',
      'Pod B\nBilling': 'Pod B\nCobrança',
      'Redis\nAsync': 'Redis\nAssínc.',
      // Node badges
      'lock busy (wait)': 'lock ocupado',
      'Raft lease ✓': 'lease Raft ✓',
      '1x write ✓': '1x escrita ✓',
      'stale #33 (GC)': 'velho #33 (GC)',
      '15s GC pause!': 'pausa GC 15s!',
      'fresh #34 ✓': 'novo #34 ✓',
      'new lease ✓': 'novo lease ✓',
      'issued #33 → #34': 'emitiu #33 → #34',
      'CORRUPTED!': 'CORROMPIDO!',
      'blind DEL!': 'DEL cego!',
      'keeps lock ✓': 'mantém lock ✓',
      'lock stolen!': 'lock roubado!',
      'owner check ✓': 'checa dono ✓',
      'b7c2 DELETED!': 'b7c2 APAGADO!',
      'Pod B only ✓': 'só Pod B ✓',
      'holds #33 ✓': 'detém #33 ✓',
      'holds lease ✓': 'detém lease ✓',
      'holds #33': 'detém #33',
      'blocked (quorum)': 'bloq. (quórum)',
      'dup token #33!': 'token #33 dup!',
      'got 2nd lock!': 'pegou 2º lock!',
      'Raft failover ✓': 'failover Raft ✓',
      'async lost lock!': 'assínc. perdeu!',
      // Node bottomPills
      'active owner': 'dono ativo',
      'skips cycle': 'pula ciclo',
      'safe unlock on': 'unlock seguro',
      'blind DEL risk': 'risco DEL cego',
      'write rejected': 'escrita rejeit.',
      'overwrites DB!': 'sobrescreve DB!',
      'writes fresh data': 'grava dados novos',
      'Pod A expired': 'Pod A expirou',
      'stale write won!': 'escrita velha!',
      '#33 REJECTED ✓': '#33 REJEITADO ✓',
      'wrong owner': 'dono errado',
      'deleted Pod B!': 'apagou Pod B!',
      'holds token #34': 'tem token #34',
      'owner = b7c2': 'dono = b7c2',
      'Lua / lease ID': 'Lua / ID lease',
      'blind DEL used': 'usou DEL cego',
      'overlap write!': 'escrita dupla!',
      'quorum backed': 'garant. quórum',
      'from dead pri': 'do pri. morto',
      'respects lease': 'respeita lease',
      'empty standby': 'standby vazio',
      '2/3 quorum intact': 'quórum 2/3 ok',
      'counter rolled back': 'contador voltou',
      'dup #33 accepted!': 'dup #33 aceito!',
      '2x concurrent!': '2x concorrente!',
      // Edge labels
      'write #33 ✓': 'grava #33 ✓',
      'write #33 ✕': 'grava #33 ✕',
      'write #34 ✓': 'grava #34 ✓',
      'write #33': 'grava #33',
      'write ✓': 'grava ✓',
      'stale write!': 'escrita velha!',
      'DEL key!': 'DEL chave!',
      '2nd writer!': '2º escritor!',
      'write A': 'grava A',
      'write B!': 'grava B!'
    }
  }
};
