import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'SPOF no banco',
      title: 'Um único Postgres primário é um ponto único de falha',
      summary: [
        'Uma única instância Postgres atende todas as leituras e escritas em uma zona de disponibilidade, operando quente em 82% de CPU.',
        'Se esse disco ou AZ falhar, o sistema inteiro cai para 0% de disponibilidade até um backup frio terminar de restaurar.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Backups noturnos protegem contra exclusões acidentais, não contra quedas ao vivo — RPO e RTO chegam facilmente a horas.'
      },
      metrics: {
        avail: { label: 'DISPONIBILIDADE', value: '0% na queda' },
        'db-cpu': { label: 'CPU PRIMÁRIO', value: '82%' },
        rpo: { label: 'RPO', value: 'horas (backup)' },
        consistency: { label: 'LEITURAS', value: 'forte' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '12.000 req/s' },
        app: { bottomPill: 'leituras + escritas' },
        primary: { label: 'DB\nPrimário', badge: 'sem failover', bottomPill: 'AZ-a · SPOF' }
      },
      edges: {
        'app-primary': '100% tráfego'
      }
    },
    2: {
      shortLabel: 'Réplicas (WAL)',
      title: 'Transmita o WAL continuamente para duas réplicas de leitura',
      summary: [
        'O primário envia seu Write-Ahead Log (WAL) por streaming para duas réplicas standby em zonas de disponibilidade separadas.',
        'Escritas ficam no primário enquanto leituras se distribuem pelas réplicas, derrubando a CPU do primário de 82% para 26%.'
      ],
      callout: {
        label: 'Por que streaming de WAL?',
        text: 'Reaplicar blocos físicos do WAL mantém as réplicas idênticas byte a byte com baixo custo no primário.'
      },
      changes: [
        '2 réplicas de leitura por streaming em AZ-b e AZ-c',
        'CPU do primário 82% → 26%',
        'Standbys aquecidos prontos para failover'
      ],
      metrics: {
        avail: { label: 'DISPONIBILIDADE', value: '99,95%' },
        'db-cpu': { label: 'CPU PRIMÁRIO', value: '26%' },
        'write-lat': { label: 'ESCRITA P95', value: '4 ms' },
        rpo: { label: 'RPO', value: '~150 ms lag' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '12.000 req/s' },
        app: { bottomPill: 'divisão R/W' },
        primary: { label: 'DB\nPrimário', badge: 'envia WAL', bottomPill: 'AZ-a · Primário' },
        'replica-1': { label: 'Réplica 1', badge: 'réplica leitura', bottomPill: 'AZ-b' },
        'replica-2': { label: 'Réplica 2', badge: 'réplica leitura', bottomPill: 'AZ-c' }
      },
      edges: {
        'app-primary': 'escritas',
        'app-r1': 'leituras',
        'app-r2': 'leituras',
        'p-r1': 'WAL',
        'p-r2': 'WAL'
      }
    },
    3: {
      shortLabel: 'Async vs Sync',
      title: 'Velocidade assíncrona vs zero perda no semi-síncrono',
      summary: [
        'A replicação assíncrona commita localmente em 4 ms, mas qualquer WAL ainda em trânsito se perde se o primário cair.',
        'O modo semi-síncrono (synchronous_commit = on) aguarda 1 standby gravar o WAL antes de confirmar — garantindo RPO = 0 por +8 ms na escrita.'
      ],
      callout: {
        label: 'Por que não síncrono total?',
        text: 'Exigir ACK de todas as réplicas significa que 1 standby fora do ar trava todas as escritas; o semi-síncrono (1 sync + N async) equilibra durabilidade e disponibilidade.'
      },
      changes: [
        'Réplica 1 configurada como standby síncrono',
        'RPO ~150 ms → 0 bytes · Escrita p95 4 ms → 12 ms'
      ],
      metrics: {
        'write-lat': { label: 'ESCRITA P95', value: '12 ms (+8 ms)' },
        rpo: { label: 'RPO', value: '0 bytes' },
        'db-cpu': { label: 'CPU PRIMÁRIO', value: '28%' },
        mode: { label: 'MODO', value: 'semi-sync' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '12.000 req/s' },
        primary: { label: 'DB\nPrimário', badge: 'sync_commit = on', bottomPill: 'espera 1 ACK' },
        'replica-1': { label: 'Réplica 1', badge: 'SYNC · RPO = 0', bottomPill: 'grava WAL' },
        'replica-2': { label: 'Réplica 2', badge: 'ASYNC · 80 ms' },
        'sync-card': {
          label: 'Modos de Replicação',
          cardLines: [
            'Async: escrita 4 ms · RPO > 0',
            'Semi-sync: 12 ms · RPO = 0',
            'Sync total: 1 fora trava tudo'
          ]
        }
      },
      edges: {
        'app-primary': 'escritas',
        'app-r2': 'leituras',
        'p-r1': 'sync + ACK',
        'p-r2': 'WAL async'
      }
    },
    4: {
      shortLabel: 'Escrita sumiu',
      title: 'Read-after-write: sua atualização parece desaparecer',
      summary: [
        'Um usuário atualiza o perfil no primário e recarrega a página imediatamente em seguida.',
        'O GET cai em uma réplica assíncrona com 450 ms de atraso, devolvendo o perfil antigo e fazendo a edição parecer perdida.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Mesmo 300–500 ms de lag de replicação quebram a confiança do usuário quando ele não vê o que acabou de salvar.'
      },
      changes: [
        'Escrita commita bio=v2 no Primário (LSN 94)',
        'GET imediato cai na Réplica 1 atrasada (bio=v1)'
      ],
      metrics: {
        'write-lat': { label: 'ESCRITA P95', value: '4 ms' },
        lag: { label: 'LAG RÉPLICA', value: '450 ms' },
        consistency: { label: 'PRÓP. ESCRITA', value: 'obsoleta!' },
        'db-cpu': { label: 'CPU PRIMÁRIO', value: '26%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'POST → GET' },
        app: { bottomPill: 'leituras → réplica' },
        primary: { label: 'DB\nPrimário', badge: 'bio = v2 (LSN 94)' },
        'replica-1': { label: 'Réplica 1', badge: 'bio = v1 · lag 450ms' },
        'replica-2': { label: 'Réplica 2', badge: 'LSN 88' }
      },
      edges: {
        'app-primary': '1. POST bio',
        'app-r1': '2. GET bio',
        'p-r1': 'lag 450ms'
      }
    },
    5: {
      shortLabel: 'Ler sua escrita',
      title: 'Fixe autores recentes no primário (ou no LSN do commit)',
      summary: [
        'Após um usuário gravar dados, roteie as leituras dele para o primário por uma janela curta (ex.: 2–5 s) usando um token ou cookie de sessão.',
        'Outra opção é enviar o LSN do commit e aguardar a réplica alcançá-lo — garantindo read-your-writes enquanto outros usuários seguem nas réplicas.'
      ],
      callout: {
        label: 'Padrão em produção',
        text: 'Apenas quem acabou de escrever lê do primário por alguns segundos; 95% dos leitores continuam nas réplicas e a CPU mal sobe (26% → 32%).'
      },
      changes: [
        'Cookie de janela de escrita / token de LSN do commit',
        'Própria escrita: obsoleta → consistente'
      ],
      metrics: {
        'write-lat': { label: 'ESCRITA P95', value: '4 ms' },
        lag: { label: 'LAG RÉPLICA', value: '450 ms' },
        consistency: { label: 'PRÓP. ESCRITA', value: 'consistente' },
        'db-cpu': { label: 'CPU PRIMÁRIO', value: '32%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'token: LSN 94' },
        app: { bottomPill: 'autor → primário' },
        primary: { label: 'DB\nPrimário', badge: 'serve próp. leitura' },
        'replica-1': { label: 'Réplica 1', badge: 'outros leitores' },
        'replica-2': { label: 'Réplica 2', badge: 'outros leitores' }
      },
      edges: {
        'app-primary': 'POST + próp. GET',
        'app-r1': 'outras leituras',
        'app-r2': 'outras leituras'
      }
    },
    6: {
      shortLabel: 'Salto no tempo',
      title: 'O tempo anda para trás entre réplicas desiguais',
      summary: [
        'Um usuário atualiza a página duas vezes: o F5 #1 cai na Réplica 1 (20 ms de lag) e exibe um comentário novo.',
        'O F5 #2 cai na Réplica 2 (600 ms de lag), onde esse WAL ainda não chegou — o comentário some!'
      ],
      callout: {
        label: 'Atenção',
        text: 'Mesmo usuários que apenas leem sofrem anomalias quando o balanceador alterna aleatoriamente entre réplicas com lags diferentes.'
      },
      changes: [
        'Réplica 1 com 20 ms de lag vs Réplica 2 com 600 ms',
        'Leituras monotônicas: quebradas'
      ],
      metrics: {
        lag: { label: 'DIFERENÇA LAG', value: '20 vs 600 ms' },
        monotonic: { label: 'MONOTÔNICO', value: 'quebrado!' },
        'db-cpu': { label: 'CPU PRIMÁRIO', value: '26%' },
        rpo: { label: 'RPO', value: '0 (semi-sync)' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'F5 #1 → F5 #2' },
        app: { bottomPill: 'réplica aleatória' },
        primary: { label: 'DB\nPrimário', badge: 'LSN 120' },
        'replica-1': { label: 'Réplica 1', badge: '20ms · vê msg' },
        'replica-2': { label: 'Réplica 2', badge: '600ms · msg sumiu!' }
      },
      edges: {
        'app-r1': 'F5 #1 (LSN 119)',
        'app-r2': 'F5 #2 (LSN 104)',
        'p-r2': 'lag 600ms'
      }
    },
    7: {
      shortLabel: 'Pin de sessão',
      title: 'Fixe cada sessão de usuário em uma única réplica',
      summary: [
        'Fazer hash do ID do usuário ou da sessão para uma réplica fixa garante que cada leitura veja o LSN avançar sempre para frente.',
        'Se a réplica fixada cair ou atrasar abaixo do último LSN visto pela sessão, o roteador desvia para outra réplica em dia ou para o primário.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Leituras monotônicas não exigem lag zero — apenas garantem que o usuário nunca pule de uma réplica mais nova para uma mais antiga.'
      },
      changes: [
        'Pin consistente por hash(sessionId) na réplica',
        'Leituras monotônicas: quebradas → garantidas'
      ],
      metrics: {
        lag: { label: 'LAG DA SESSÃO', value: '20 ms estável' },
        monotonic: { label: 'MONOTÔNICO', value: 'garantido' },
        'db-cpu': { label: 'CPU PRIMÁRIO', value: '26%' },
        rpo: { label: 'RPO', value: '0 (semi-sync)' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'hash(sessionId)' },
        app: { bottomPill: 'fixo → R1' },
        primary: { label: 'DB\nPrimário', badge: 'LSN 120' },
        'replica-1': { label: 'Réplica 1', badge: 'fixa · LSN 119' },
        'replica-2': { label: 'Réplica 2', badge: 'outras sessões' }
      },
      edges: {
        'app-r1': 'todos os F5 (fixo)',
        'app-r2': 'outros usuários'
      }
    },
    8: {
      shortLabel: 'Split-brain',
      title: 'Uma partição de rede cria dois primários simultâneos',
      summary: [
        'O link de rede entre o primário e seus standbys cai — o primário não travou, apenas ficou isolado das réplicas.',
        'A Réplica 1 presume que o primário morreu e se promove enquanto o primário antigo continua aceitando escritas: dois líderes divergem e corrompem os dados.'
      ],
      callout: {
        label: 'Pior tipo de incidente',
        text: 'Dois primários alocam chaves conflitantes e sobrescrevem linhas distintas — reconciliar timelines de WAL divergentes costuma exigir recuperação manual.'
      },
      changes: [
        'Partição de rede isola o Primário das Réplicas',
        'Réplica 1 se promove sem isolar (fence) o Primário antigo',
        'Líderes ativos: 1 → 2 (SPLIT-BRAIN!)'
      ],
      metrics: {
        leaders: { label: 'LÍDERES', value: '2 (SPLIT!)' },
        data: { label: 'INTEGRIDADE', value: 'corrompida!' },
        avail: { label: 'CLUSTER', value: 'divergiu' },
        rpo: { label: 'RECUPERAÇÃO', value: 'merge manual' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '12.000 req/s' },
        app: { badge: 'grava nos DOIS!' },
        primary: { label: 'DB\nPrimário', badge: 'PRIMÁRIO ANTIGO', bottomPill: 'isolado · grava A' },
        'replica-1': { label: 'Réplica 1', badge: 'NOVO PRIMÁRIO', bottomPill: 'promovida · grava B' },
        'replica-2': { label: 'Réplica 2', badge: 'segue novo' }
      },
      edges: {
        'app-primary': 'escritas A',
        'app-r1': 'escritas B'
      }
    },
    9: {
      shortLabel: 'Quórum+Fencing',
      title: 'Garanta um único líder com quórum de leases e fencing',
      summary: [
        'Patroni + etcd (Raft) só concede o lease de líder a um nó que consiga alcançar a maioria (quórum) do cluster.',
        'Quando o primário antigo perde o lease, ele se rebaixa para somente leitura (ou sofre STONITH) antes de a Réplica 1 assumir as escritas.'
      ],
      callout: {
        label: 'Por que quórum majoritário?',
        text: 'No máximo um lado de qualquer partição de rede consegue manter maioria (≥ 2 de 3 nós), tornando dois leases válidos simultâneos matematicamente impossíveis.'
      },
      changes: [
        'Consenso Patroni + etcd (Raft) e lease de líder',
        'Primário antigo isolado (fenced) antes da promoção',
        'Líderes ativos: 2 → 1 (fencing token #42)'
      ],
      metrics: {
        leaders: { label: 'LÍDERES', value: '1 (token #42)' },
        data: { label: 'INTEGRIDADE', value: 'segura (fenced)' },
        rto: { label: 'RTO FAILOVER', value: '~12 s' },
        rpo: { label: 'RPO', value: '0 (semi-sync)' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '12.000 req/s' },
        app: { bottomPill: 'escritas → novo' },
        primary: { label: 'DB\nPrimário', badge: 'ISOLADO (só leitura)', bottomPill: 'lease expirou' },
        'replica-1': { label: 'Réplica 1', badge: 'NOVO PRIMÁRIO', bottomPill: 'lease #42' },
        'replica-2': { label: 'Réplica 2', badge: 'segue R1' },
        etcd: { badge: 'maioria 2/3', bottomPill: 'token #42' }
      },
      edges: {
        'app-primary': 'bloqueado',
        'app-r1': 'escritas',
        'app-r2': 'leituras',
        'r1-r2': 'WAL síncrono',
        'etcd-p': 'revogado',
        'etcd-r1': 'lease #42',
        'etcd-r2': 'monitora'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: ajuste modo de replicação, lag e failovers',
      summary: [
        'Use os controles acima (ou clique direto no Primário / Réplica 1) para testar replicação async, semi-sync e sync total sob lag e falhas.',
        'Desligue o Fencing por Quórum e derrube o Primário para ver o split-brain corromper o cluster — depois religue para um failover limpo.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Use semi-sync para RPO = 0 sem travar com 1 nó fora · fixe autores recentes para read-your-writes · fixe sessões para leituras monotônicas · exija quórum + fencing em todo failover automático.'
      },
      metrics: {
        'write-lat': { label: 'LATÊNCIA ESCRITA', value: '12 ms' },
        rpo: { label: 'RISCO RPO', value: '0 bytes' },
        consistency: { label: 'LEITURAS', value: 'consistente' },
        health: { label: 'CLUSTER', value: 'saudável (3/3)' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '12.000 req/s' },
        app: { bottomPill: 'R/W fixo' },
        primary: { label: 'DB\nPrimário', badge: 'Primário', bottomPill: 'semi-sync' },
        'replica-1': { label: 'Réplica 1', badge: 'standby síncrono' },
        'replica-2': { label: 'Réplica 2', badge: 'lag 150 ms' },
        etcd: { badge: 'Quórum 3/3 OK', bottomPill: 'fencing ativo' }
      },
      edges: {
        'app-primary': 'escritas + próp.',
        'app-r1': 'leituras',
        'app-r2': 'leituras',
        'p-r1': 'WAL síncrono',
        'p-r2': 'WAL assíncrono',
        'etcd-p': 'lease'
      }
    }
  },
  sandbox: {
    hint: 'Troque o modo de replicação, ajuste o lag, ligue/desligue o fencing ou clique no Primário / Réplica 1 para simular falhas.',
    controls: {
      mode: {
        label: 'Replicação',
        options: {
          async: 'Assíncrona',
          'semi-sync': 'Semi-Síncrona',
          'full-sync': 'Síncrona Total'
        }
      },
      replicaLagMs: {
        label: 'Lag da Réplica',
        unit: 'ms'
      },
      readRouting: {
        label: 'Roteamento Leitura',
        options: {
          'random-replica': 'Réplica Aleatória',
          'sticky-primary-rw': 'Primário Fixo R/W'
        }
      },
      killedNodes: {
        label: 'Failover',
        targets: {
          primary: 'Derrubar Primário',
          'replica-1': 'Derrubar Réplica 1'
        }
      },
      fencingEnabled: {
        label: 'Fencing por Quórum'
      }
    },
    metricLabels: {
      'write-lat': 'LATÊNCIA ESCRITA',
      rpo: 'RISCO RPO',
      consistency: 'LEITURAS',
      health: 'CLUSTER'
    },
    textMap: {
      Users: 'Usuários',
      'Primary\nDB': 'DB\nPrimário',
      'Replica 1': 'Réplica 1',
      'Replica 2': 'Réplica 2',
      '12,000 req/s': '12.000 req/s',
      'writes hit BOTH!': 'grava nos DOIS!',
      'writes rejected': 'escritas negadas',
      'waiting sync ACK': 'aguardando ACK',
      'sticky R/W': 'R/W fixo',
      'random replica': 'réplica aleatória',
      'Primary (unfenced!)': 'Primário (sem fence!)',
      'Fenced / Down': 'Isolado / Fora',
      'blocked on R1': 'travado em R1',
      'Promoted (diverged)': 'Promovida (divergiu)',
      'Promoted Primary': 'Novo Primário',
      'sync standby': 'standby síncrono',
      'Read-only (1/3)': 'Só leitura (1/3)',
      'caught up': 'em dia',
      'Fencing OFF': 'Fencing OFF',
      'Quorum lost 1/3': 'Sem quórum 1/3',
      'Quorum 2/3 OK': 'Quórum 2/3 OK',
      'Quorum 3/3 OK': 'Quórum 3/3 OK',
      'fencing active': 'fencing ativo',
      'no fencing!': 'sem fencing!',
      'writes + own': 'escritas + próp.',
      'writes A': 'escritas A',
      'writes B': 'escritas B',
      'partition!': 'partição!',
      'reads only': 'só leituras',
      '1/3 no lease': '1/3 sem lease',
      'sync WAL': 'WAL síncrono',
      'async WAL': 'WAL assíncrono',
      'full-sync': 'sync total',
      'split writes!': 'escritas duplas!',
      'no quorum (1/3)': 'sem quórum (1/3)',
      'writes blocked': 'escritas bloqueadas',
      'failed over (2/3)': 'failover (2/3)',
      'degraded (2/3)': 'degradado (2/3)',
      'healthy (3/3)': 'saudável (3/3)',
      'read-only': 'somente leitura',
      consistent: 'consistente',
      diverged: 'divergiu',
      corrupted: 'corrompido',
      blocked: 'bloqueado',
      'stalled!': 'travado!',
      demoted: 'rebaixado',
      fenced: 'isolado',
      revoked: 'revogado',
      writes: 'escritas',
      reads: 'leituras',
      Primary: 'Primário',
      Down: 'Fora',
      down: 'fora',
      'lost ': 'perdeu ',
      lost: 'perdido',
      'stale (': 'obsoleto ('
    }
  }
};
