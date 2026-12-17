import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'acks=all + min.insync.replicas=2 (com RF=3)',
      strengths:
        'Garante perda zero de dados confirmados (RPO = 0) diante de qualquer queda ou reinício de um broker, pois cada lote confirmado é replicado de forma durável para pelo menos duas réplicas em sincronia antes de o produtor receber sucesso.',
      weaknesses:
        'Adiciona o RTT de replicação dos seguidores à latência de escrita do produtor e rejeita escritas com NotEnoughReplicasException se dois de três brokers caírem simultaneamente (priorizando durabilidade sobre disponibilidade de escrita).',
      bestFor:
        'Ledgers financeiros, eventos de pagamento, transições de estado de pedidos e qualquer fato de domínio em que perder uma escrita confirmada é inaceitável.'
    },
    {
      approach: 'acks=1 (Confirmação Somente do Líder)',
      strengths:
        'Menor latência de escrita no produtor e maior vazão por partição porque o líder responde assim que grava no próprio log local sem esperar o fetch dos seguidores.',
      weaknesses:
        'Vulnerável à perda silenciosa de dados na cauda (RPO > 0): se o líder cair após confirmar um lote e antes de os seguidores replicarem, o novo líder eleito nunca terá esses registros.',
      bestFor:
        'Telemetria de alto volume, clickstreams, métricas e analytics não críticos onde perder ocasionalmente registros da cauda em uma queda de broker é aceitável.'
    },
    {
      approach: 'CooperativeStickyAssignor vs Rebalance Eager',
      strengths:
        'CooperativeStickyAssignor executa rebalanceamentos incrementais que revogam e reatribuem apenas as partições que realmente precisam mudar, eliminando pausas stop-the-world nas partições não afetadas e preservando afinidade.',
      weaknesses:
        'Exige duas rodadas rápidas de rebalanceamento para revogar e depois atribuir as partições movidas e não deve ser misturado às cegas com clientes RangeAssignor legados sem um upgrade em duas etapas.',
      bestFor:
        'Todos os consumer groups Kafka modernos em produção — especialmente frotas grandes, stateful ou sensíveis à latência onde deploys rolling ou pausas de GC em um pod não podem travar partições saudáveis.'
    },
    {
      approach: 'Mais Partições vs Menos Partições',
      strengths:
        'Mais partições elevam o teto máximo de paralelismo de consumidores dentro de um grupo, distribuem carga de disco/NIC entre mais brokers e permitem autoscaling horizontal mais granular.',
      weaknesses:
        'Partições demais inflam descritores de arquivo abertos, fragmentação de page cache, sobrecarga de replicação ponta a ponta e trabalho de metadados em rebalances/failovers; aumentar partições depois também altera o mapeamento murmur2(key) % N e quebra temporariamente a ordenação por chave.',
      bestFor:
        'Dimensionar cada tópico desde o início para 2–3× o pico projetado de pods consumidores (ex.: 12, 24 ou 48 partições) em vez de 1 partição ou milhares de partições ociosas.'
    }
  ],
  failureModes: [
    {
      name: 'Loop de Rebalanceamento por poll() Lento Excedendo max.poll.interval.ms',
      symptom:
        'Um consumidor busca 500 registros em um lote poll(), encontra uma chamada HTTP downstream lenta ou pausa longa de GC na JVM e ultrapassa max.poll.interval.ms (padrão 5 min) antes de chamar poll() novamente — o coordenador expulsa o pod, dispara rebalance e o próximo pod pega o mesmo lote lento, criando uma tempestade infinita de rebalances com lag crescente e processamento duplicado.',
      mitigation:
        'Reduza max.poll.records (ex.: 50–100) para cada lote terminar com folga dentro de max.poll.interval.ms, aplique timeouts estritos em chamadas HTTP/DB downstream, use CooperativeStickyAssignor e ajuste session.timeout.ms / heartbeat.interval.ms adequadamente.'
    },
    {
      name: 'Desbalanceamento de Hot Partition por Chave de Baixa Cardinalidade',
      symptom:
        'Um produtor define a chave dos eventos de pedido como countryCode ("BR") ou tenantType ("enterprise") em vez de orderId — 80% do tráfego cai em uma única partição (P0), saturando o disco de um broker e um pod consumidor em 100% de CPU enquanto partições e pods irmãos ficam quase ociosos.',
      mitigation:
        'Use identificadores de entidade de alta cardinalidade (orderId, customerId, accountId) alinhados à fronteira real de ordenação; para chaves baleia extremas, adicione sufixo de salting limitado ou isole mega-tenants em tópicos dedicados.'
    },
    {
      name: 'Perda Silenciosa de Dados com enable.auto.commit=true',
      symptom:
        'O cliente Kafka commita automaticamente os offsets buscados a cada 5 segundos em segundo plano; um pod cai 1 segundo após o auto-commit enquanto o lote ainda está em voo antes de gravar no PostgreSQL — ao reiniciar, o grupo retoma depois desses offsets e os pedidos não processados desaparecem para sempre.',
      mitigation:
        'Configure enable.auto.commit=false e use AckMode.MANUAL_IMMEDIATE no Spring Kafka (ou RECORD/BATCH após o retorno do listener) para commitar offsets em __consumer_offsets SOMENTE depois que a transação de banco confirmar, em conjunto com um consumidor idempotente.'
    },
    {
      name: 'Unclean Leader Election Truncando Offsets Confirmados',
      symptom:
        'Todas as réplicas ISR da Partição P0 falham simultaneamente e unclean.leader.election.enable=true promove um seguidor atrasado fora de sincronia a líder — registros confirmados gravados após o high watermark daquele seguidor são truncados permanentemente, e consumidores com offsets maiores divergem ou perdem eventos silenciosamente.',
      mitigation:
        'Mantenha unclean.leader.election.enable=false (padrão moderno do Kafka), execute replication.factor=3 em três zonas de disponibilidade com min.insync.replicas=2 e alerte imediatamente quando UnderReplicatedPartitions > 0.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 + Spring Kafka (Java 21) — Produtor Idempotente acks=all e Consumidor Cooperativo com ACK Manual',
    summary:
      'Configuração Spring Kafka pronta para produção combinando um produtor idempotente acks=all com chave orderId e um consumidor CooperativeStickyAssignor usando AckMode.MANUAL_IMMEDIATE para commitar offsets somente após a persistência durável.'
  },
  quiz: {
    'kfk-q1': {
      question:
        'OrderCreated e OrderCancelled do Pedido #42 são publicados em um tópico Kafka de 3 partições com key = null, e o consumidor recebe OrderCancelled antes de OrderCreated. Como garantir ordem FIFO estrita para cada pedido sem voltar para 1 partição?',
      options: [
        'Configurar enable.auto.commit=true para que o broker reordene registros entre partições automaticamente.',
        'Aumentar replication.factor para 3 para todas as partições se fundirem em uma sequência global.',
        'Definir a chave do registro no produtor como orderId para que murmur2(orderId) % partições roteie sempre todos os eventos do Pedido #42 para a mesma partição.',
        'Escalar o consumer group para 6 pods para cada pod ordenar eventos globalmente em memória.'
      ],
      explanation:
        'O Kafka garante ordem FIFO estrita apenas dentro de uma única partição. Usar uma chave de entidade de alta cardinalidade como orderId fixa todos os eventos daquele pedido na mesma partição enquanto distribui pedidos diferentes entre todas as partições.'
    },
    'kfk-q2': {
      question:
        'Seu tópico orders tem 3 partições e o billing-svc faz autoscale de 3 para 5 pods dentro do mesmo consumer group (group.id = billing-svc). O que acontece com os Pods C4 e C5?',
      options: [
        'Os Pods C4 e C5 ficam completamente ociosos com 0 partições atribuídas porque no máximo um consumidor por grupo pode ser dono de cada partição.',
        'O Kafka divide automaticamente as 3 partições em 5 partições em tempo real para todo pod receber trabalho.',
        'Os Pods C4 e C5 compartilham P0 e P1 concorrentemente com C1 e C2 para dobrar a vazão de leitura.',
        'O Kafka desconecta C1 e C2 e entrega todas as 3 partições exclusivamente para C4 e C5.'
      ],
      explanation:
        'Dentro de um mesmo consumer group, cada partição pode ser atribuída a no máximo uma instância consumidora por vez para preservar a ordenação da partição. Portanto, o número de partições é o teto rígido de paralelismo ativo dentro do grupo.'
    },
    'kfk-q3': {
      question:
        'Qual configuração de broker e produtor garante zero perda de escritas confirmadas (RPO = 0) quando o Broker 1 cai subitamente em um cluster de 3 brokers?',
      options: [
        'replication.factor=3, min.insync.replicas=1 e acks=1.',
        'replication.factor=3, min.insync.replicas=2, acks=all e unclean.leader.election.enable=false.',
        'replication.factor=1, acks=all e enable.auto.commit=true.',
        'replication.factor=3, min.insync.replicas=2 e acks=0.'
      ],
      explanation:
        'Com RF=3, min.insync.replicas=2 e acks=all, o líder aguarda pelo menos um seguidor ISR persistir o lote antes de confirmar ao produtor. Desabilitar unclean leader election garante que apenas uma réplica em sincronia contendo todos os offsets confirmados possa virar o novo líder.'
    },
    'kfk-q4': {
      question:
        'Por que consumidores Kafka em produção devem preferir CooperativeStickyAssignor e enable.auto.commit=false (commit manual após escrita no banco) em vez do rebalance eager legado e auto-commit?',
      options: [
        'Porque o CooperativeStickyAssignor elimina a necessidade de partições e auto-commit=false desativa escritas em disco nos brokers.',
        'Porque auto-commit=false transforma o Kafka em uma chamada RPC síncrona estritamente exactly-once sem retries.',
        'Porque o CooperativeStickyAssignor permite que vários pods do mesmo grupo leiam a mesma partição simultaneamente.',
        'Porque o CooperativeStickyAssignor evita pausas stop-the-world em partições não afetadas durante rebalances, e o commit manual após a persistência no banco evita perda silenciosa de dados se um pod cair no meio do lote.'
      ],
      explanation:
        'O rebalance eager revoga todas as partições do grupo inteiro em qualquer mudança de membros, gerando picos de lag. O CooperativeStickyAssignor move apenas as partições afetadas, enquanto commits manuais após escritas duráveis impedem que o auto-commit avance offsets de registros que nunca terminaram de ser processados.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como o Kafka atinge centenas de milhares de mensagens por segundo em discos comuns (HDD ou SSD) e o que acontece quando você escala pods consumidores acima do número de partições do tópico?',
      strongAnswerHint:
        'Explique segmentos de log append-only sequenciais, cache de leituras quentes no page cache do SO, batching/compressão e transferências zero-copy via sendfile() direto do page cache para o socket da NIC sem copiar pela heap da JVM. Para escala, explique que cada partição pertence a no máximo um consumidor por grupo, então pods além do número de partições ficam ociosos como hot standbys — e aumentar partições depois remapeia murmur2(key) % N, quebrando temporariamente a ordenação por chave.'
    },
    {
      prompt:
        'Descreva o que acontece durante a queda de um broker quando um tópico tem RF=3, min.insync.replicas=2 e o produtor envia com acks=1 versus acks=all.',
      strongAnswerHint:
        'Com acks=1, o líder confirma assim que grava localmente; se cair antes de os seguidores buscarem esse lote da cauda, um seguidor ISR vira líder sem aqueles registros — causando perda silenciosa de dados (RPO > 0). Com acks=all e min.insync.replicas=2 (mais unclean.leader.election.enable=false), o líder aguarda pelo menos um seguidor ISR antes de confirmar, então todo registro confirmado sobrevive na ISR restante e o failover entrega RPO = 0. Mencione também que se 2 brokers caírem (ISR cai para 1 < minISR), acks=all rejeita escritas com NotEnoughReplicasException.'
    },
    {
      prompt:
        'Um consumer group de faturamento entra em loop infinito de rebalanceamento durante o pico de tráfego, fazendo o lag explodir. Como diagnosticar e corrigir?',
      strongAnswerHint:
        'Verifique nos logs do coordenador expulsões de membros causadas por intervalos de poll() acima de max.poll.interval.ms (chamadas downstream lentas, lotes grandes de max.poll.records ou pausas longas de GC na JVM). Corrija reduzindo max.poll.records, apertando timeouts downstream / tirando efeitos colaterais lentos da thread de poll, trocando para CooperativeStickyAssignor para eliminar revogações globais e garantindo commits manuais idempotentes para que registros reentregues não corrompam o estado.'
    }
  ],
  furtherReadingNotes: [
    'Referência canônica de engenharia explicando os segmentos de log append-only do Kafka, page cache do SO, sendfile() zero-copy, protocolo de replicação ISR e semânticas de entrega.',
    'Guia oficial do Spring Kafka detalhando concorrência em @KafkaListener, modos de commit manual de offset (MANUAL_IMMEDIATE) e listeners de rebalanceamento.',
    'Documentação oficial da arquitetura explicando como o KRaft substitui o ZooKeeper por um quórum Raft interno e o log __cluster_metadata para failover mais rápido e escala de partições.'
  ]
};
