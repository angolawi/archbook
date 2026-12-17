import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Cache-Aside (Lazy Loading)',
      strengths:
        'Armazena apenas chaves realmente lidas; a aplicação degrada de forma limpa para o Postgres caso o Redis reinicie.',
      weaknesses:
        'A primeira leitura paga penalidade de miss; existe breve janela de dado obsoleto até invalidação ou TTL.',
      bestFor:
        'APIs de uso geral com alto volume de leitura, catálogos de produtos e perfis de usuário em Spring Boot + Redis.'
    },
    {
      approach: 'Write-Through',
      strengths:
        'Mantém o cache aquecido e consistente em toda escrita, sem miss a frio logo após atualizações.',
      weaknesses:
        'Adiciona um RTT do Redis em toda escrita; desperdiça memória guardando linhas que raramente são lidas.',
      bestFor:
        'Fluxos de leitura imediata após escrita (read-after-write) onde entidades recém-gravadas são muito consultadas em seguida.'
    },
    {
      approach: 'Write-Behind (Write-Back)',
      strengths:
        'Escritas ultrarrápidas agrupadas em lote de forma assíncrona para o banco; absorve picos abruptos de gravação.',
      weaknesses:
        'Risco de perda de dados se o nó de cache cair antes do flush; ordenação e recuperação complexas.',
      bestFor:
        'Contadores de alto volume, analytics, contagem de visualizações ou rankings — nunca ledgers financeiros.'
    },
    {
      approach: 'Dois Níveis: JVM Local (Caffeine) + Distribuído (Redis)',
      strengths:
        'Hits L1 em sub-microssegundo eliminam saltos de rede até o Redis para configurações ou feature flags ultraquentes.',
      weaknesses:
        'Invalidação entre instâncias exige Redis Pub/Sub ou TTLs de L1 muito curtos (ex.: 10–30 s).',
      bestFor:
        'Endpoints de leitura com altíssimo QPS onde poucas hot keys saturariam a thread única de CPU do Redis.'
    }
  ],
  failureModes: [
    {
      name: 'Cache Avalanche (Expiração Sincronizada)',
      symptom:
        'Um job noturno carrega 100 mil chaves com exatamente o mesmo TTL de 1 hora; uma hora depois todas expiram juntas e derrubam o Postgres.',
      mitigation:
        'Adicione jitter aleatório (±10–20%) a todo TTL e escalone jobs de aquecimento (warm-up) do cache.'
    },
    {
      name: 'Saturação de Hot Key em um Único Shard do Redis',
      symptom:
        'Um SKU viral de promoção cai em um único slot do Redis Cluster, cravando a thread única do event loop daquele shard em 100% de CPU enquanto os outros ficam ociosos.',
      mitigation:
        'Coloque um cache L1 Caffeine de TTL curto na frente do Redis ou replique/divida a hot key em cópias com sufixo (key#0..key#N).'
    },
    {
      name: 'Big Key Travando o Event Loop',
      symptom:
        'Deletar ou serializar um hash Redis de 20 MB trava todos os outros comandos naquela instância single-thread do Redis por dezenas de milissegundos.',
      mitigation:
        'Mantenha valores pequenos (<100 KB), use UNLINK (liberação assíncrona) em vez de DEL para estruturas grandes e pagine coleções.'
    },
    {
      name: 'Race Condition no Cache-Aside em Leitura/Escrita Concorrente',
      symptom:
        'Leitor A dá miss e lê o valor antigo V1, Escritor B commita V2 e deleta o cache, e então Leitor A grava o V1 obsoleto de volta no Redis.',
      mitigation:
        'Use TTLs curtos como rede de segurança limitada, chaves versionadas/monotônicas, ou double-delete atrasado / invalidação guiada por CDC em domínios estritos.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Redis — TTL com Jitter, @CacheEvict e Proteção Single-Flight contra Stampede',
    summary:
      'Combina Spring Cache com coalescência single-flight por chave (sync = true) e jitter aleatório no TTL para evitar stampedes sincronizados.'
  },
  quiz: {
    'cache-q1': {
      question:
        'Seu cache Redis tem 80% de hit rate e o Postgres está em 24% de CPU. Após ajustar chaves e memória, o hit rate sobe para 95%. Em quanto cai aproximadamente a carga de leitura no banco?',
      options: [
        'Em 75% (a taxa de miss cai de 20% para 5%, logo chegam quatro vezes menos leituras ao Postgres).',
        'Em 15% (95% menos 80%).',
        'Em 50% (o hit rate dobra a capacidade do banco).',
        'A carga do banco não muda porque escritas continuam indo ao Postgres.'
      ],
      explanation:
        'O volume de leituras no banco é proporcional à taxa de miss (1 - hitRate). Cair de 20% para 5% de misses elimina 75% das leituras no banco.'
    },
    'cache-q2': {
      question:
        'A chave de uma página viral de produto expira no Redis durante uma promoção relâmpago. Em 50 ms, 600 requisições dão miss no Redis e executam a mesma query pesada no Postgres, derrubando brevemente o serviço. Qual é esse modo de falha e sua correção padrão?',
      options: [
        'Cache stampede (thundering herd) — corrigir com recarga single-flight/mutex por chave, jitter no TTL ou refresh probabilístico antecipado.',
        'Cache penetration — corrigir desabilitando TTLs em todas as chaves do Redis.',
        'Write skew — corrigir alterando o isolamento do Postgres para Read Uncommitted.',
        'Split brain — corrigir trocando a política de eviction do Redis de LRU para aleatória.'
      ],
      explanation:
        'Um cache stampede ocorre quando muitas requisições concorrentes dão miss simultâneo em uma hot key recém-expirada. A coalescência single-flight deixa uma única requisição recarregar o cache enquanto as demais aguardam brevemente ou leem uma cópia obsoleta.'
    },
    'cache-q3': {
      question:
        'Por que deletar uma chave no cache (DEL) após o commit no banco costuma ser mais seguro do que sobrescrevê-la (SET) em uma arquitetura cache-aside?',
      options: [
        'Escritas concorrentes podem finalizar commits no banco e SETs no Redis em ordens opostas, deixando o valor antigo preso no Redis; deletar força recarga limpa na próxima leitura.',
        'O Redis não suporta sobrescrever uma chave string já existente.',
        'DEL atualiza automaticamente o cache local do navegador de todos os clientes.',
        'Comandos SET ignoram TTLs configurados no Redis.'
      ],
      explanation:
        'Se a Requisição A grava V1 e a Requisição B grava V2 no Postgres, reordenações na rede podem fazer o SET(V1) de A chegar depois do SET(V2) de B. Deletar a chave evita persistir sobrescritas obsoletas.'
    },
    'cache-q4': {
      question:
        'Um atacante envia 5.000 req/s para IDs de usuário aleatórios inexistentes. A memória do Redis está apenas 30% ocupada, mas a CPU do Postgres dispara para 90%. Qual defesa bloqueia diretamente esse padrão?',
      options: [
        'Colocar um Bloom filter na frente do Postgres (e/ou negative caching com TTL curto para chaves ausentes).',
        'Aumentar o maxmemory do Redis de 8 GB para 64 GB.',
        'Trocar a política de eviction do Redis de allkeys-lru para allkeys-lfu.',
        'Adicionar mais pods Spring Boot atrás do load balancer.'
      ],
      explanation:
        'Chaves inexistentes nunca populam um cache padrão, causando cache penetration direto no Postgres. Um Bloom filter rejeita IDs impossíveis em O(k) na memória com zero falsos negativos, e o negative caching de TTL curto absorve raros falsos positivos.'
    },
    'cache-q5': {
      question:
        'Por que o RedisCacheManager do Spring Boot deve usar .transactionAware() ao combinar @Transactional com @CacheEvict?',
      options: [
        'Para que a remoção do cache aconteça somente após o commit da transação no banco — impedindo que um leitor concorrente recacheie a linha antiga ainda não commitada (ou remova em caso de rollback).',
        'Para que o Redis participe de uma transação distribuída XA de duas fases com o Postgres.',
        'Para que @Cacheable pule o Redis sempre que houver uma transação ativa.',
        'Para que o Postgres replique automaticamente seu WAL direto para o Redis.'
      ],
      explanation:
        'Sem consciência transacional, @CacheEvict roda antes de a transação SQL commitar, permitindo que outra thread leia o valor antigo commitado e preencha o Redis com dado obsoleto logo antes do commit concluir.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Uma única chave viral recebe 120.000 leituras/s e satura um shard do Redis Cluster. Como escalar leituras dessa chave sem sobrecarregar o Redis?',
      strongAnswerHint:
        'Adicione uma camada de cache L1 em processo com TTL curto (ex.: Caffeine de 5–15 s) em cada pod Spring Boot, ou replique/salte a hot key entre N shards (key:0..key:N-1) lendo aleatoriamente de uma das cópias.'
    },
    {
      prompt:
        'Como você manteria um cache de leitura no Redis consistente com o Postgres quando vários serviços escrevem nas mesmas tabelas?',
      strongAnswerHint:
        'Em vez de depender de cada serviço lembrar de chamar @CacheEvict, transmita mudanças do WAL do Postgres via Debezium CDC → Kafka → worker dedicado de invalidação de cache, mantendo ainda um TTL limitado como rede de segurança.'
    },
    {
      prompt: 'Quando você NÃO deve colocar algo em cache?',
      strongAnswerHint:
        'Evite cachear estado estritamente linearizável (saldos de conta antes de débito), registros com alta taxa de escrita e baixo reúso, ou payloads personalizados sem limite com hit rate próximo de zero.'
    }
  ],
  furtherReadingNotes: [
    'Detalhamento de allkeys-lru, allkeys-lfu, volatile-ttl e do funcionamento interno de LRU/LFU aproximado.',
    'Como Bloom filters probabilísticos bloqueiam cache penetration ocupando pouquíssima memória.',
    'Documentação oficial cobrindo @Cacheable(sync = true), @CacheEvict e gerenciadores de cache conscientes de transação.',
    'Guia prático de cache-aside, write-through, jitter de TTL, invalidação e mitigação de stampede.'
  ]
};
