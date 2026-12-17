import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'PC/EC (etcd, Spanner, Raft/Zeebe)',
      strengths:
        'Leituras e escritas linearizáveis com zero divergência split-brain; isola minorias de forma limpa para que invariantes nunca quebrem.',
      weaknesses:
        'Toda escrita paga latência de ida e volta de quorum síncrono mesmo em rede saudável; regiões minoritárias isoladas retornam 503 durante partições.',
      bestFor:
        'Ledgers financeiros, locks distribuídos, máquinas de estado de workflow (Zeebe), metadados de cluster e reservas estritas de estoque.'
    },
    {
      approach: 'PA/EL (Cassandra ONE, DynamoDB Eventual)',
      strengths:
        'Latência local ultrabaixa (~5–15 ms) e disponibilidade contínua mesmo quando links entre regiões estão totalmente rompidos.',
      weaknesses:
        'Serve leituras defasadas e permite escritas concorrentes conflitantes durante partições; exige CRDTs, vetores de versão ou merge de domínio na recuperação.',
      bestFor:
        'Carrinhos de compras, catálogos de produtos, curtidas/contadores sociais, metadados de sessão e ingestão de telemetria em alta vazão.'
    },
    {
      approach: 'PA/EC (MongoDB Quorum Ajustável)',
      strengths:
        'Mantém consistência forte de primário/maioria em operação saudável enquanto permite ajustar preferências de leitura ou disponibilidade degradada sob falhas.',
      weaknesses:
        'Write concern (w:1) ou read preference (secondaryPreferred) mal configurados enfraquecem garantias silenciosamente e podem reverter escritas após failover.',
      bestFor:
        'Cargas operacionais de criticidade mista que precisam ajustar consistência por query entre escritas estritas e leituras escaláveis em secundárias.'
    },
    {
      approach: 'Primário em Região Única + Réplica de Leitura Assínc.',
      strengths:
        'Modelo mental simples, escritas locais rápidas no primário (EL entre regiões) e escala horizontal barata de leitura sem custo de consenso global.',
      weaknesses:
        'SPOF de escrita em região única (failover leva segundos a minutos) e o lag assíncrono arrisca perda de dados (RPO > 0) além de anomalias read-after-write.',
      bestFor:
        'Maioria dos backends SaaS em que durabilidade regional no primário basta e réplicas remotas atendem analytics ou disaster recovery.'
    }
  ],
  failureModes: [
    {
      name: 'Tratar "CA" como Escolha Real de Produção',
      symptom:
        'Um time implanta um cluster multi-região assumindo 100% de uptime e consistência forte — quando ocorre uma falha de fibra, a minoria trava inesperadamente (queda 503) ou aceita escritas split-brain que corrompem o estado.',
      mitigation:
        'Aceite que partições (P) são inevitáveis em qualquer sistema em rede; classifique explicitamente cada endpoint como CP (falhar fechado com 503/timeout) ou AP (servir local/defasado com regras de merge) e teste partições via chaos testing.'
    },
    {
      name: 'Perda Silenciosa de Conflitos com Last-Write-Wins Após a Cura',
      symptom:
        'Um banco AP responde 200 OK durante uma partição de 4 minutos enquanto duas regiões editam o mesmo carrinho ou perfil; ao curar a rede, o LWW por relógio descarta silenciosamente uma escrita commitada por causa de skew de NTP.',
      mitigation:
        'Nunca confie em timestamps crus de relógio físico para escritas valiosas; use CRDTs (conjuntos add-wins, contadores PN), logs append-only com merge determinístico de domínio ou roteie mutações críticas por um ledger CP.'
    },
    {
      name: 'Latência Síncrona Entre Regiões Destruindo o SLO de Checkout',
      symptom:
        'Ativar consenso síncrono geo-replicado (EC) entre EUA, UE e Ásia adiciona 150–250 ms a cada round trip SQL, transformando um checkout de 6 queries em uma tempestade de timeouts p95 de 1,5 segundo.',
      mitigation:
        'Aplique a metade ELC do PACELC: posicione a maioria do quorum perto dos usuários ativos (regional homing / posicionamento de votantes Raft), agrupe escritas em menos round trips e rebaixe leituras não críticas para réplicas EL locais.'
    },
    {
      name: 'Partição Parcial/Assimétrica Enganando Health Checks',
      symptom:
        'A Região A alcança o load balancer e clientes, a Região B também, mas o tráfego A ↔ B perde 60% dos pacotes — endpoints /health ingênuos seguem verdes nos dois lados enquanto a replicação trava ou oscila.',
      mitigation:
        'Verifique alcance de quorum nas sondas de readiness (separe /livez de /readyz), imponha leases e fencing tokens nos líderes e descarte tráfego da minoria automaticamente quando heartbeats perderem quorum.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 (Java 21) — Roteamento CP no Ledger vs AP no Catálogo e Degradação 503 Segura',
    summary:
      'Direciona operações críticas de saldo para um armazenamento CP por quorum (falhando fechado com HTTP 503 sem quorum) enquanto serve o catálogo de produtos de uma réplica local AP com cabeçalho explícito de defasagem.'
  },
  quiz: {
    'cap-q1': {
      question:
        'Um gerente de produto pede um banco globalmente replicado "CA" que fique 100% disponível nos EUA e na UE com consistência forte linearizável o tempo todo. Por que isso é impossível em produção?',
      options: [
        'Porque bancos SQL não suportam mais de uma região geográfica.',
        'Porque partições de rede (P) entre regiões são inevitáveis — quando o link cai enquanto ambos os lados seguem acessíveis aos clientes, o sistema precisa recusar requisições em ao menos um lado (CP) ou servir dados potencialmente defasados/divergentes (AP).',
        'Porque o TCP rebaixa automaticamente conexões para UDP em cabos oceânicos.',
        'Porque Consistência e Disponibilidade nunca podem coexistir nem quando a rede está totalmente saudável.'
      ],
      explanation:
        'Em qualquer sistema distribuído sobre uma rede real, partições não podem ser eliminadas. Quando EUA e UE não conseguem se comunicar, cada nó precisa decidir entre rejeitar operações para preservar linearizabilidade (CP) ou continuar servindo localmente aceitando divergência (AP).'
    },
    'cap-q2': {
      question:
        'Seu cluster geo-replicado roda em uma rede totalmente saudável com zero partições em 99,95% do ano, mas escritas de checkout ainda levam 140 ms no p95. Qual framework explica esse trade-off do estado normal?',
      options: [
        'O modo "CA" do CAP, que exige atrasos de 140 ms em todas as redes saudáveis.',
        'A Atomicidade ACID, que proíbe escritas assíncronas em disco.',
        'O ramo "Senão (E) → Latência (L) vs Consistência (C)" do PACELC: pagar o RTT síncrono de quorum entre regiões garante consistência fresca (EC) ao custo de maior latência de escrita.',
        'Consistent hashing, que roteia cada escrita por três continentes aleatórios.'
      ],
      explanation:
        'O CAP governa apenas o comportamento durante uma partição de rede. O teorema PACELC de Daniel Abadi adiciona o ramo Else (Senão) para redes saudáveis: escolher consistência forte (EC) exige coordenação síncrona entre nós (pagando RTT WAN), enquanto escolher baixa latência (EL) usa escritas locais com replicação assíncrona.'
    },
    'cap-q3': {
      question:
        'Uma plataforma de e-commerce precisa lidar bem com um rompimento de fibra entre regiões. Qual é a estratégia arquitetural mais sólida para o Ledger de Pagamentos versus o Carrinho de Compras?',
      options: [
        'Aplicar CAP por operação: rotear mutações do Ledger de Pagamentos por um caminho CP com quorum (retornando 503 em minoria isolada em vez de gasto duplo) enquanto o Carrinho opera em AP com merge CRDT/add-wins na cura.',
        'Tornar tanto o Ledger quanto o Carrinho AP com Last-Write-Wins por relógio para que nenhum retorne erro.',
        'Desligar totalmente a replicação e colocar ambos os serviços em uma única VM sem backup.',
        'Forçar visualizações de produtos no Carrinho a esperar consenso Raft síncrono global em cinco continentes.'
      ],
      explanation:
        'CP vs AP é uma decisão de design por operação, não um rótulo único para a empresa inteira. Débitos financeiros precisam falhar fechados para impedir gasto duplo (CP), enquanto carrinhos toleram breve divergência e se fundem de forma limpa após a cura da partição (AP).'
    },
    'cap-q4': {
      question:
        'Na terminologia do PACELC, como etcd / Google Spanner (consenso Raft/Paxos) costumam ser classificados em comparação ao Cassandra configurado com Consistency Level ONE?',
      options: [
        'etcd/Spanner são PA/EL; Cassandra ONE é PC/EC.',
        'Ambos são CA/EL porque redes em nuvem modernas nunca sofrem partições.',
        'etcd/Spanner são PA/EC; Cassandra ONE é PC/EL.',
        'etcd/Spanner são PC/EC (priorizam consistência em partições e consistência síncrona por quorum em operação normal); Cassandra ONE é PA/EL (prioriza disponibilidade em partições e baixa latência local em operação normal).'
      ],
      explanation:
        'Bancos baseados em consenso como etcd, Spanner e Zeebe/Raft escolhem Consistência tanto na partição (isolando minorias — PC) quanto na operação normal (esperando commit de maioria — EC). Já o Cassandra com CL=ONE responde localmente de imediato (EL) e segue disponível em splits (PA).'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Por que engenheiros seniores dizem "pare de chamar bancos de dados de CP ou AP" — e como enquadrar escolhas de consistência em uma entrevista de system design?',
      strongAnswerHint:
        'O CAP define C estritamente como linearizabilidade e A como todo nó vivo respondendo — a maioria dos sistemas reais fica em um espectro que varia por operação, configuração de quorum (W+R>N) e preferência de leitura. Enquadre por endpoint: identifique quais invariantes não toleram divergência (pagamentos, locks únicos → PC/EC) e quais priorizam latência/disponibilidade local com semântica explícita de merge (carrinhos, feeds, catálogos → PA/EL).'
    },
    {
      prompt:
        'Durante uma partição de rede de 3 minutos entre US-East e EU-West, seu serviço AP de perfil de usuário aceitou edições concorrentes dos dois lados. Como evitar perda de atualizações quando a partição curar?',
      strongAnswerHint:
        'Evite Last-Write-Wins ingênuo baseado em relógio físico (skew de NTP descarta commits silenciosamente). Em vez disso, rastreie causalidade com vetores de versão (version vectors), modele campos com CRDTs (LWW-Element-Set por campo ou OR-Set Add-Wins para coleções) ou armazene eventos imutáveis de domínio aplicando reconciliação determinística (ou expondo o conflito ao usuário quando houver colisão real).'
    },
    {
      prompt:
        'Seu fluxo multi-região de checkout em PostgreSQL/Spanner atinge 220 ms de latência p95 de escrita em uma rede totalmente saudável por causa do consenso PC/EC. Como derrubar o p95 abaixo de 40 ms sem corromper saldos?',
      strongAnswerHint:
        'Aplique o raciocínio PACELC: fixe o shard/líder da conta de cada usuário e a maioria votante do Raft na região de origem do usuário (regional homing) para que commits de quorum permaneçam intra-região (~10–15 ms), mantendo réplicas assíncronas/não votantes em regiões remotas para disaster recovery e leituras EL locais de catálogo. Apenas transferências inter-regionais pagam coordenação entre regiões.'
    }
  ],
  furtherReadingNotes: [
    'Crítica essencial mostrando por que as definições formais do CAP são mais estreitas que rótulos casuais e por que garantias de consistência devem ser analisadas por operação.',
    'Retrospectiva do próprio Eric Brewer explicando por que "2 de 3" induz ao erro, como funciona a recuperação pós-partição e como sistemas modernos combinam C e A.',
    'Mapa interativo de modelos de consistência distribuída (linearizabilidade, causal, sequencial, eventual) a partir dos testes reais de injeção de falhas de Kyle Kingsbury.'
  ]
};
