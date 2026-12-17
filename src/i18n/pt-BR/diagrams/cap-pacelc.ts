import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Sem réplicas',
      title: 'Um banco em região única é lento no mundo todo e vira SPOF',
      summary: [
        'Um único banco primário em US-East atende tráfego das Américas e da Europa — usuários da UE pagam 140 ms de ida e volta oceânica em cada query.',
        'Pior: se US-East perder energia ou fibra, todo o serviço global cai de uma vez.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Um banco único sem réplicas só parece "consistente e disponível" até essa única região falhar ou a latência transoceânica estourar seu SLO.'
      },
      metrics: {
        'write-lat': { label: 'LATÊNCIA UE', value: '140 ms' },
        availability: { label: 'DISPONIBIL.', value: 'SPOF único' },
        consistency: { label: 'CONSISTÊNCIA', value: 'Forte (1 DB)' },
        'mode-tag': { label: 'TOPOLOGIA', value: 'Região única' }
      },
      nodes: {
        'us-client': { label: 'Cliente\nUS', badge: '12 ms local', bottomPill: 'US-East' },
        'eu-client': { label: 'Cliente\nEU', badge: '140 ms RTT!', bottomPill: 'EU-West' },
        'us-db': {
          label: 'Primário\nUS-East',
          badge: 'ponto único de falha',
          bottomPill: 'cópia única'
        }
      },
      edges: {
        'eu-c-db': '140 ms RTT oceânico'
      }
    },
    2: {
      shortLabel: 'Duas réplicas',
      title: 'Duas réplicas criam a ilusão confortável de "CA"',
      summary: [
        'Colocamos o Nó A em US-East e o Nó B em EU-West replicando o estado entre regiões para que cada usuário fale com um nó próximo.',
        'Enquanto a rede entre regiões permanece saudável, ambas respondem rápido e concordam no saldo ($50) — fazendo "CA" parecer possível.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Quando não há partição, você não precisa escolher entre Consistência e Disponibilidade — o dilema do CAP ainda não foi disparado.'
      },
      changes: [
        'Réplica Nó B implantada em EU-West',
        'Link de replicação entre regiões US ↔ EU',
        'Latência de leitura local na UE: 140 ms → 12 ms'
      ],
      metrics: {
        'write-lat': { label: 'LEITURA LOCAL', value: '12 ms' },
        availability: { label: 'DISPONIBIL.', value: 'Ambas regiões' },
        consistency: { label: 'CONSISTÊNCIA', value: 'Em sync ($50)' },
        'mode-tag': { label: 'ESTADO', value: 'Saudável (C+A)' }
      },
      nodes: {
        'us-client': { label: 'Cliente\nUS', badge: '12 ms local', bottomPill: 'lê $50' },
        'eu-client': { label: 'Cliente\nEU', badge: '12 ms local', bottomPill: 'lê $50' },
        'us-db': { label: 'Nó A\nUS-East', badge: 'saldo = $50', bottomPill: 'sincroniz. ✓' },
        'eu-db': { label: 'Nó B\nEU-West', badge: 'saldo = $50', bottomPill: 'sincroniz. ✓' }
      },
      edges: {
        'us-eu-repl': 'sync saudável'
      }
    },
    3: {
      shortLabel: 'Partição rede',
      title: 'A fibra rompe — Partição (P) não é uma escolha',
      summary: [
        'Um rompimento de cabo submarino ou falha de BGP corta o tráfego entre US-East e EU-West. Ambos os nós continuam vivos para seus clientes locais, mas não se enxergam.',
        'Como redes sempre falham em algum momento, não existe abrir mão de P — o sistema precisa decidir antes como reagir quando a partição ocorrer.'
      ],
      callout: {
        label: 'Realidade do CAP',
        text: 'Não existe banco distribuído "CA" em produção: "escolha 2 de 3" significa na prática "quando P acontecer, escolha C ou A".'
      },
      changes: [
        'Link de replicação US ↔ EU rompido',
        'Cluster partido: ambos os nós vivos, zero sincronia'
      ],
      metrics: {
        'write-lat': { label: 'LINK WAN', value: 'Rompido!' },
        availability: { label: 'NÓS ATIVOS', value: '2 / 2 vivos' },
        consistency: { label: 'SINCRONIA', value: 'Bloqueada' },
        'mode-tag': { label: 'ESCOLHA CAP', value: 'C ou A?' }
      },
      nodes: {
        'us-client': { label: 'Cliente\nUS', badge: 'grava $50→$0', bottomPill: 'alcança Nó A' },
        'eu-client': { label: 'Cliente\nEU', badge: 'lê saldo', bottomPill: 'alcança Nó B' },
        'us-db': { label: 'Nó A\nUS-East', badge: 'vivo · isolado', bottomPill: 'sem acesso a B' },
        'eu-db': { label: 'Nó B\nEU-West', badge: 'vivo · isolado', bottomPill: 'sem acesso a A' },
        'split-card': {
          label: 'Dilema do CAP',
          cardLines: [
            'Ambos os nós atendem usuários locais',
            'O link entre regiões está cortado',
            'Escolha: C (bloquear) ou A (divergir)!'
          ]
        }
      },
      edges: {
        'us-eu-repl': 'PARTIÇÃO!'
      }
    },
    4: {
      shortLabel: 'Escolher CP',
      title: 'Escolher CP: preserve linearizabilidade, rejeite a minoria',
      summary: [
        'O Cliente US debita $50 → $0 no Nó A (que tem quorum de maioria). O Nó B na UE não alcança quorum e recusa requisições com HTTP 503 em vez de servir dados defasados.',
        'A linearizabilidade segue intacta — ninguém enxerga dinheiro fantasma — ao custo de indisponibilidade no lado minoritário da partição.'
      ],
      callout: {
        label: 'Quando CP vence',
        text: 'Escolha CP para ledgers, pagamentos, reservas de estoque e locks distribuídos — recusar uma operação é melhor do que corromper saldo.'
      },
      changes: [
        'Fencing por quorum na minoria isolada (Nó B → 503)',
        'Consistência: linearizável · disponibilidade UE: 0%'
      ],
      metrics: {
        'write-lat': { label: 'US-EAST', value: '200 OK' },
        availability: { label: 'EU-WEST', value: '503 Isolado' },
        consistency: { label: 'CONSISTÊNCIA', value: 'Linearizável' },
        'mode-tag': { label: 'MODO CAP', value: 'CP' }
      },
      nodes: {
        'us-client': { label: 'Cliente\nUS', badge: '200 OK ($0)', bottomPill: 'lado maioria' },
        'eu-client': { label: 'Cliente\nEU', badge: '503 Indisponível', bottomPill: 'recusado' },
        'us-db': { label: 'Nó A\nUS-East', badge: 'saldo = $0 ✓', bottomPill: 'líder quorum' },
        'eu-db': { label: 'Nó B\nEU-West', badge: '503 Isolado', bottomPill: 'sem quorum' }
      },
      edges: {
        'us-eu-repl': 'sem link de quorum'
      }
    },
    5: {
      shortLabel: 'Escolher AP',
      title: 'Escolher AP: ambos respondem 200 OK, mas o estado diverge',
      summary: [
        'Sob AP, tanto o Nó A quanto o Nó B continuam respondendo 200 OK durante a partição. O Cliente US saca $50 → $0, enquanto o Cliente EU lê $50 defasado — ou grava um conflito!',
        'A disponibilidade fica em 100%, mas as réplicas acumulam versões conflitantes que exigem reconciliação quando o link volta.'
      ],
      callout: {
        label: 'Atenção',
        text: 'AP não resolve conflitos magicamente — após o retorno da rede, um Last-Write-Wins (LWW) ingênuo descarta escritas concorrentes silenciosamente.'
      },
      changes: [
        'Disponibilidade EU-West: 503 Isolado → 200 OK (defasado)',
        'Consistência: Linearizável → Divergente ($0 vs $50)'
      ],
      metrics: {
        'write-lat': { label: 'US-EAST', value: '200 OK' },
        availability: { label: 'EU-WEST', value: '200 OK' },
        consistency: { label: 'CONSISTÊNCIA', value: 'Divergente!' },
        'mode-tag': { label: 'MODO CAP', value: 'AP' }
      },
      nodes: {
        'us-client': { label: 'Cliente\nUS', badge: '200 OK ($0)', bottomPill: 'grava $50→$0' },
        'eu-client': { label: 'Cliente\nEU', badge: '200 OK (defas.!)', bottomPill: 'lê $50!' },
        'us-db': { label: 'Nó A\nUS-East', badge: 'saldo = $0', bottomPill: 'divergiu v2a' },
        'eu-db': { label: 'Nó B\nEU-West', badge: 'saldo = $50!', bottomPill: 'divergiu v2b' }
      },
      edges: {
        'us-eu-repl': 'estado divergente!'
      }
    },
    6: {
      shortLabel: 'Nuance CP vs AP',
      title: 'CP vs AP é escolha por operação — não rótulo fixo de banco',
      summary: [
        'Plataformas reais raramente fazem uma escolha única de CAP. Na mesma loja, pagamentos e ledger exigem CP enquanto carrinho e catálogo operam em AP.',
        'Quando a partição se cura, fluxos AP usam reconciliação explícita — CRDTs (conjuntos add-wins), regras de negócio ou vetores de versão — em vez de sobrescrita cega.'
      ],
      callout: {
        label: 'Regra de Kleppmann',
        text: 'Evite carimbar bancos inteiros como "CP" ou "AP" — a garantia real depende do quorum configurado, da preferência de leitura e do endpoint.'
      },
      changes: [
        'Roteador de política por operação separando CP vs AP',
        'Reconciliação explícita pós-partição (CRDT / negócio)'
      ],
      metrics: {
        'write-lat': { label: 'LEDGER', value: 'CP (exato)' },
        availability: { label: 'CARRINHO', value: 'AP (sempre on)' },
        consistency: { label: 'MERGE CURA', value: 'CRDT / Negócio' },
        'mode-tag': { label: 'GRANULARIDADE', value: 'Por operação' }
      },
      nodes: {
        api: { label: 'API da\nLoja', badge: 'mesma plataforma', bottomPill: 'SLOs mistos' },
        router: { label: 'Roteador\nPolítica', badge: 'por operação', bottomPill: 'não por banco!' },
        'cp-store': { label: 'Ledger\n(CP)', badge: '503 em split', bottomPill: 'zero gasto duplo' },
        'ap-store': { label: 'Carrinho &\nCatálogo', badge: '200 OK sempre', bottomPill: 'CRDT / merge' }
      },
      edges: {
        'router-cp': 'CP · Pagamentos',
        'router-ap': 'AP · Carrinho'
      }
    },
    7: {
      shortLabel: 'Rede saudável',
      title: 'Em 99,95% do tempo NÃO há partição — por que ainda leva 150 ms?',
      summary: [
        'Partições são raras, mas um banco geo-replicado fortemente consistente ainda leva ~150 ms por escrita em uma rede completamente saudável.',
        'Para garantir leituras frescas em todas as regiões, o Nó A espera o ACK transoceânico do Nó B antes de responder — e o CAP não diz nada sobre esse custo normal!'
      ],
      callout: {
        label: 'Ponto cego do CAP',
        text: 'O CAP descreve apenas o comportamento durante partições — ele ignora o imposto diário da velocidade da luz pago em toda escrita saudável.'
      },
      changes: [
        'Rede curada (zero partições em 99,95% do ano)',
        'Escritas síncronas entre regiões ainda travam em 150 ms'
      ],
      metrics: {
        'write-lat': { label: 'LAT. ESCRITA', value: '150 ms' },
        availability: { label: 'PARTIÇÃO', value: 'Nenhuma (99,95%)' },
        consistency: { label: 'CONSISTÊNCIA', value: 'Forte sínc.' },
        'mode-tag': { label: 'CAP DIZ', value: 'Nada!' }
      },
      nodes: {
        'us-client': { label: 'Cliente\nUS', badge: 'espera 150 ms!', bottomPill: 'escrita sínc.' },
        'eu-client': { label: 'Cliente\nEU', badge: 'lê $0 ✓', bottomPill: 'dado fresco' },
        'us-db': { label: 'Nó A\nUS-East', badge: 'trava por ACK', bottomPill: 'segura cliente' },
        'eu-db': { label: 'Nó B\nEU-West', badge: 'commita + ACK', bottomPill: '140 ms distante' }
      },
      edges: {
        'us-eu-repl': 'WAN sínc.: 140 ms'
      }
    },
    8: {
      shortLabel: 'PACELC',
      title: 'PACELC: se Partição → A vs C; Senão → Latência vs Consistência',
      summary: [
        'O teorema PACELC de Daniel Abadi completa o CAP: se houver Partição (P), escolha Disponibilidade (A) vs Consistência (C); Senão (E, rede saudável), escolha Latência (L) vs Consistência (C).',
        'Replicar sincronamente entre regiões compra consistência forte (EC) ao preço do RTT WAN; replicar assincronamente compra baixa latência (EL) com leve atraso de réplica.'
      ],
      callout: {
        label: 'Diferencial de entrevista',
        text: 'Quando um entrevistador perguntar sobre CAP, adicione logo a metade ELC — o trade-off latência vs consistência molda 99,95% da experiência real.'
      },
      changes: [
        'Ramo P (CAP): Partição → Disponibilidade vs Consistência',
        'Ramo E (PACELC): Senão → Latência vs Consistência'
      ],
      metrics: {
        'write-lat': { label: 'SE PARTIÇÃO', value: 'A vs C' },
        availability: { label: 'SENÃO (SAUD.)', value: 'L vs C' },
        consistency: { label: 'ASSÍNC. (EL)', value: '~12 ms escrita' },
        'mode-tag': { label: 'SÍNC. (EC)', value: 'RTT + local' }
      },
      nodes: {
        'pacelc-root': { label: 'Banco\nReplicado', badge: 'regra PACELC', bottomPill: '2 trade-offs' },
        'branch-p': { label: 'Se P\nPartição', badge: 'link rompido' },
        'branch-e': { label: 'Senão E\nSaudável', badge: '99,95% do tempo' },
        'choice-p': { label: 'A vs C', badge: 'PA ou PC', bottomPill: 'servir vs isolar' },
        'choice-e': { label: 'L vs C', badge: 'EL ou EC', bottomPill: 'rápido vs sínc.' }
      },
      edges: {
        'root-p': 'partição rede',
        'root-e': 'operação normal',
        'p-ac': 'CAP',
        'e-lc': 'estado normal'
      }
    },
    9: {
      shortLabel: 'Sistemas reais',
      title: 'Mapeando bancos distribuídos reais no PACELC',
      summary: [
        'Cada quadrante reflete uma aposta concreta: PC/EC (Spanner, etcd, Raft/Zeebe) prioriza exatidão sempre; PA/EL (Cassandra ONE, DynamoDB eventual) prioriza velocidade e uptime.',
        'Sistemas híbridos como MongoDB (PA/EC ajustável) e Yahoo PNUTS (PC/EL) combinam escolhas distintas entre falhas e operação normal.'
      ],
      callout: {
        label: 'Parâmetros importam',
        text: 'Cassandra com leituras e escritas QUORUM aproxima-se de PC/EC, enquanto o DynamoDB oferece ConsistentRead=true por requisição sobre um padrão PA/EL.'
      },
      metrics: {
        'write-lat': { label: 'PC / EC', value: 'Spanner · etcd' },
        availability: { label: 'PA / EL', value: 'Cassandra · DDB' },
        consistency: { label: 'PA / EC', value: 'MongoDB' },
        'mode-tag': { label: 'PC / EL', value: 'Yahoo PNUTS' }
      },
      nodes: {
        'card-pcec': {
          label: 'PC / EC — Estrito',
          cardLines: [
            'Spanner, etcd, Raft / Zeebe',
            'Split: isola minoria (503)',
            'Normal: quorum sínc. (~120ms)'
          ]
        },
        'card-pael': {
          label: 'PA / EL — Rápido e Online',
          cardLines: [
            'Cassandra (ONE), DynamoDB (EC)',
            'Split: ambos atendem (200)',
            'Normal: escrita local (~10ms)'
          ]
        },
        'card-paec': {
          label: 'PA / EC — Quorum Ajustável',
          cardLines: [
            'MongoDB (padrão / ajustável)',
            'Split: prioriza disponibilidade',
            'Normal: primário / maioria sínc.'
          ]
        },
        'card-pcel': {
          label: 'PC / EL — Mestre Assínc.',
          cardLines: [
            'Yahoo PNUTS (mestre por chave)',
            'Split: recusa escrita sem mestre',
            'Normal: leitura local assínc.'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: corte o link e ajuste CAP & PACELC ao vivo',
      summary: [
        'Ative Partição de Rede para cortar o link US ↔ EU e compare CP (503 Isolado) contra AP (Defas./Diverg.) sob o mesmo tráfego.',
        'Desative a partição e alterne entre EL (assíncrono rápido) e EC (síncrono entre regiões) ajustando o RTT regional de 20 ms a 200 ms.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'P é inevitável em redes distribuídas · escolha CP vs AP por operação · avalie EL vs EC para os 99,95% saudáveis · planeje reconciliação antes de adotar AP.'
      },
      metrics: {
        'write-lat': { label: 'LAT. ESCRITA', value: '112 ms' },
        availability: { label: 'DISPONIBIL.', value: '100% (Ambos)' },
        consistency: { label: 'CONSISTÊNCIA', value: 'Linearizável' },
        'mode-tag': { label: 'MODO PACELC', value: 'PC/EC · Saudável' }
      },
      nodes: {
        'us-client': { label: 'Cliente\nUS', badge: '112 ms escrita', bottomPill: '200 OK' },
        'eu-client': { label: 'Cliente\nEU', badge: 'leitura nova ✓', bottomPill: '200 OK' },
        'us-db': { label: 'Nó A\nUS-East', badge: '200 OK', bottomPill: 'espera 100 ms' },
        'eu-db': { label: 'Nó B\nEU-West', badge: '200 OK', bottomPill: 'sincroniz. ✓' }
      },
      edges: {
        'us-eu-repl': 'sínc. 100 ms'
      }
    }
  },
  sandbox: {
    hint: 'Ative uma partição de rede entre regiões, alterne políticas CP vs AP e EL vs EC e ajuste o RTT regional.',
    controls: {
      partitioned: {
        label: 'Partição de Rede'
      },
      partitionPolicy: {
        label: 'Política Partição (P)',
        options: {
          cp: 'CP (Rejeitar Minoria)',
          ap: 'AP (Servir Ambos)'
        }
      },
      elsePolicy: {
        label: 'Política Normal (E)',
        options: {
          el: 'EL (Assínc. Rápido)',
          ec: 'EC (Sínc. Entre Regiões)'
        }
      },
      regionRttMs: {
        label: 'RTT Regional',
        unit: 'ms'
      }
    },
    metricLabels: {
      'write-lat': 'LAT. ESCRITA',
      availability: 'DISPONIBIL.',
      consistency: 'CONSISTÊNCIA',
      'mode-tag': 'MODO PACELC'
    },
    textMap: {
      // Exact metric & badge matches
      '100% (Both)': '100% (Ambos)',
      Linearizable: 'Linearizável',
      'Stale/Diverged': 'Defas./Diverg.',
      '503 Unavailable': '503 Indisponível',
      '503 Fenced': '503 Isolado',
      '200 OK (stale!)': '200 OK (defas.!)',
      'fresh read ✓': 'leitura nova ✓',
      'fast local read': 'leitura local',
      'majority side': 'lado maioria',
      'fenced out': 'isolado (503)',
      'quorum leader': 'líder quorum',
      'no quorum': 'sem quorum',
      'writes local': 'grava local',
      'reads old $50': 'lê $50 antigo',
      'diverged v2a': 'divergiu v2a',
      'diverged v2b': 'divergiu v2b',
      'in sync ✓': 'sincroniz. ✓',
      'async queue': 'fila assínc.',
      'PARTITION!': 'PARTIÇÃO!',
      // Node labels
      'Client\nUS': 'Cliente\nUS',
      'Client\nEU': 'Cliente\nEU',
      'Node A\nUS-East': 'Nó A\nUS-East',
      'Node B\nEU-West': 'Nó B\nEU-West',
      // Dynamic fragments (note: 'async ' MUST precede 'sync ')
      ' · Split': ' · Partição',
      ' · Healthy': ' · Saudável',
      ' ms write': ' ms escrita',
      'waits ': 'espera ',
      ' ms lag': ' ms atraso',
      'async ': 'assínc. ',
      'sync ': 'sínc. '
    }
  }
};
