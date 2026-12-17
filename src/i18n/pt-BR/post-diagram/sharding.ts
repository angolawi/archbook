import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Sharding por Intervalo (Range-Based)',
      strengths:
        'Preserva a ordenação das chaves para que scans de intervalo (BETWEEN, janelas de tempo) toquem apenas um ou dois shards sem scatter-gather.',
      weaknesses:
        'Chaves monotônicas (timestamps, IDs autoincrementais) concentram todas as escritas ao vivo no shard mais recente, gerando hotspots severos.',
      bestFor:
        'Arquivamento de séries temporais, diretórios alfabéticos ou bancos chave-valor ordenados com split automático de faixas (ex.: CockroachDB, Spanner).'
    },
    {
      approach: 'Hash Módulo (hash(k) % N)',
      strengths:
        'Matemática stateless O(1) com distribuição uniforme quase perfeita para contagens fixas de shards e zero metadado externo.',
      weaknesses:
        'Mudar N remapeia ~(N-1)/N de todas as chaves de uma vez (75% ao escalar de 3 → 4), disparando migração massiva e invalidação de cache.',
      bestFor:
        'Pools de partições lógicas de tamanho fixo (ex.: 1.024 shards lógicos mapeados em hosts físicos via tabela de roteamento).'
    },
    {
      approach: 'Consistent Hashing + Nós Virtuais (Vnodes)',
      strengths:
        'Adicionar ou remover um nó move apenas ~1/N das chaves; 128–256 vnodes por shard mantêm o desequilíbrio abaixo de 5% e suportam hardware heterogêneo.',
      weaknesses:
        'Destrói a ordenação das chaves (sem range scans eficientes) e ainda não divide sozinho uma única chave celebridade viral.',
      bestFor:
        'Caches distribuídos elásticos, bancos chave-valor estilo Dynamo, roteamento de serviços stateful e clusters de armazenamento dinâmicos.'
    },
    {
      approach: 'Sharding por Diretório / Tabela de Lookup',
      strengths:
        'Flexibilidade máxima de posicionamento — mova tenants enterprise individuais para shards dedicados ou rebalanceie sem alterar fórmulas de hash.',
      weaknesses:
        'O serviço de lookup vira dependência crítica do hot path, exigindo cache agressivo, replicação e invalidação cuidadosa.',
      bestFor:
        'Plataformas SaaS B2B multi-tenant onde clientes gigantes exigem shards isolados e residência regional customizada.'
    }
  ],
  failureModes: [
    {
      name: 'Hot Shard de Celebridade / Mega-Tenant',
      symptom:
        'Um usuário viral ou tenant enterprise gera 60% das escritas, cravando um único shard em 98% de CPU enquanto os vizinhos ficam abaixo de 20% — adicionar mais shards não ajuda.',
      mitigation:
        'Aplique salt em chaves quentes com sufixo limitado (tenant#0..#N) na escrita fazendo merge na leitura, ou isole mega-tenants em shards dedicados via override no diretório.'
    },
    {
      name: 'Tormenta de Dados no Resharding por Módulo',
      symptom:
        'Escalar um cluster hash(k) % N de 3 para 4 shards remapeia 75% de todas as chaves simultaneamente, saturando disco e rede e zerando caches locais dos shards.',
      mitigation:
        'Use consistent hashing com nós virtuais ou pré-aloque um número grande e fixo de shards lógicos (ex.: 1.024) e migre shards lógicos individualmente online com dual-write + CDC.'
    },
    {
      name: 'Amplificação de Cauda por Scatter-Gather em Queries sem Shard Key',
      symptom:
        'Uma consulta filtrando por email em um cluster particionado por user_id faz broadcast para todos os shards; uma única pausa de GC no Shard 4 arrasta o p95 inteiro para 400+ ms.',
      mitigation:
        'Exija a shard key em queries do hot path, mantenha uma tabela global compacta de lookup secundário (email → user_id) ou sirva buscas/analytics por uma projeção assíncrona.'
    },
    {
      name: 'JOINs Cross-Shard e Transações Distribuídas',
      symptom:
        'Fazer JOIN entre orders e order_items em shards diferentes obriga merges caros na aplicação, e two-phase commit (2PC) entre shards trava locks e derruba a vazão.',
      mitigation:
        'Colocalize entidades pai e filho compartilhando a mesma shard key (ex.: tenant_id ou user_id) para manter transações ACID em um único shard; use Sagas + Outbox entre shards.'
    }
  ],
  codeExample: {
    title: 'Java 21 + Spring Boot — Anel de Consistent Hashing com Vnodes e Salt em Hot Keys',
    summary:
      'ConsistentHashRouter thread-safe usando TreeMap como anel com nós virtuais SHA-256 e sufixos de salt limitados para tenants celebridade.'
  },
  quiz: {
    'shd-q1': {
      question:
        'Um banco de 3 shards roteia linhas usando hash(user_id) % N. Você adiciona um 4º shard (N: 3 → 4). Aproximadamente qual porcentagem das chaves existentes muda de shard e precisa migrar?',
      options: [
        '25% — apenas as chaves que pertencem ao novo shard se movem.',
        '33% — um terço das chaves desloca um salto no sentido horário.',
        '75% — alterar o divisor do módulo remapeia 9 de cada 12 buckets de hash.',
        '0% — hash módulo afeta apenas novas linhas inseridas.'
      ],
      explanation:
        'Comparando k % 3 e k % 4 sobre mmc(3, 4) = 12 buckets, apenas k mod 12 ∈ {0, 1, 2} permanecem no mesmo shard (3/12 = 25%). Os outros 9/12 (75%) mudam de shard ao mesmo tempo, gerando uma tormenta de migração.'
    },
    'shd-q2': {
      question:
        'Por que anéis de consistent hashing em produção atribuem 128–256 nós virtuais (vnodes) por shard físico em vez de uma única posição no anel?',
      options: [
        'Vnodes suavizam arcos aleatórios desiguais para < 5% de skew e distribuem a carga de um nó caído igualmente entre todos os pares sobreviventes em vez de sobrecarregar um único vizinho.',
        'Vnodes habilitam JOINs ACID entre shards sem two-phase commit.',
        'Vnodes preservam a ordenação lexicográfica para que range scans atinjam apenas um shard.',
        'Vnodes eliminam a necessidade de aplicar salt em uma única chave celebridade viral.'
      ],
      explanation:
        'Com 1 token por servidor, o posicionamento aleatório cria arcos largos e estreitos e joga 100% do tráfego de um servidor morto no seu único vizinho horário. Intercalar 128–256 vnodes por host resolve ambos e permite dar mais vnodes a máquinas maiores.'
    },
    'shd-q3': {
      question:
        'Seu cluster com consistent hashing tem 8 shards saudáveis com 200 vnodes cada, mas o Shard 3 está cravado em 98% de CPU porque um único tenant enterprise gera 60% das escritas. O que realmente resolve o hotspot?',
      options: [
        'Adicionar mais 8 shards físicos ao anel de hash consistente.',
        'Aumentar os nós virtuais por shard de 200 para 1.000.',
        'Trocar a função de hash de SHA-256 para MurmurHash3.',
        'Aplicar salt na shard key do tenant quente em buckets limitados (tenant#0..#N) ou isolar esse tenant em um shard dedicado.'
      ],
      explanation:
        'Qualquer função de hash determinística mapeia chaves idênticas exatamente para o mesmo ponto do anel, independentemente do número de shards ou vnodes. É preciso dividir a chave quente com sufixo de salt limitado (fazendo merge de N buckets na leitura) ou isolar o cliente gigante em capacidade dedicada.'
    },
    'shd-q4': {
      question:
        'Um banco de pedidos é particionado por customer_id, e o portal de suporte roda com frequência SELECT * FROM orders WHERE tracking_code = ?. A latência p95 salta para 380 ms conforme você adiciona shards. Por quê, e qual a correção mais limpa?',
      options: [
        'O roteador está fazendo hash de tracking_code duas vezes; corrija removendo os nós virtuais.',
        'A ausência da shard key dispara scatter-gather em todos os shards, fazendo a latência de cauda igualar a do shard mais lento; corrija com um índice global leve de lookup (tracking_code → customer_id) ou uma projeção assíncrona de busca.',
        'O Postgres não consegue indexar colunas VARCHAR em tabelas particionadas; corrija convertendo tracking_code para BIGINT.',
        'Consistent hashing proíbe cláusulas WHERE em colunas não primárias; corrija mudando para sharding por intervalo.'
      ],
      explanation:
        'Consultas sem a shard key forçam fan-out scatter-gather para todos os shards, amplificando a latência de cauda para max(shard_0..shard_N). Uma tabela compacta de lookup mapeando tracking_code → customer_id restaura buscas pontuais rápidas em dois saltos.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Projete a estratégia de sharding para um SaaS B2B multi-tenant de analytics com 50.000 workspaces pequenos e 15 gigantes enterprise que produzem 45% de todos os eventos.',
      strongAnswerHint:
        'Faça sharding por tenant_id para colocalizar as tabelas de cada workspace mantendo queries e transações ACID em um único shard. Use um override em tabela de diretório/roteamento para dar shards dedicados isolados aos 15 gigantes (ou subchaves com salt limitado tenant#0..#7 na ingestão), enquanto os 50.000 tenants menores compartilham shards agrupados por consistent hashing.'
    },
    {
      prompt:
        'Como você faria resharding de um cluster Postgres de 40 TB em produção de 4 shards para 8 shards com zero downtime e sem perder escritas?',
      strongAnswerHint:
        'Evite módulo ingênuo % N. Pré-particione em muitos shards lógicos (ex.: 1.024) ou use faixas de anel consistente. Divida um shard online: (1) provisione o shard destino, (2) transmita snapshot consistente + WAL ao vivo via replicação lógica/CDC (Debezium/Vitess VReplication), (3) valide checksums das linhas, (4) pause brevemente escritas (~segundos) ou aplique fencing no roteador para virar os metadados atomicamente e (5) remova as faixas migradas do shard antigo.'
    },
    {
      prompt:
        'Por que chaves primárias BIGINT autoincrementais são perigosas em um banco particionado, e qual esquema de ID você usaria no lugar?',
      strongAnswerHint:
        'IDs autoincrementais colidem entre shards se gerados localmente, exigem uma sequência centralizada que vira gargalo e causam hotspots monotônicos sob range sharding. Use IDs distribuídos de 64 bits ordenáveis no tempo (Snowflake) ou UUIDv7 — e opcionalmente embuta os bits do shard lógico dentro do ID para que qualquer serviço roteie sem consulta extra.'
    }
  ],
  furtherReadingNotes: [
    'Como o Vitess modela keyspaces, shards, VIndexes e resharding online na escala de YouTube e Slack.',
    'Explicação oficial de hash da partition key, divisão de armazenamento e prevenção de hot partitions.',
    'Como o Redis usa 16.384 hash slots fixos (shards lógicos) e hash tags ({user}) para colocalização.',
    'Implementações de consistent hashing em produção (Ring Hash e Maglev) com perturbação mínima em mudanças de topologia.'
  ]
};
