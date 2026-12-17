import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Índice B-Tree (PostgreSQL / InnoDB)',
      strengths:
        'Leituras previsíveis em O(log N) (3–4 saltos de página), range scans ordenados nativos e uma única localização autoritativa por chave para travamento em nível de linha.',
      weaknesses:
        'Atualizações in-place em páginas de 8 KB geram I/O aleatório em disco, splits de página e amplificação de escrita sob inserções aleatórias intensas.',
      bestFor:
        'Cargas relacionais OLTP de uso geral, consultas por faixa (range), ordenação (ORDER BY) e APIs transacionais.'
    },
    {
      approach: 'LSM-Tree (RocksDB / Cassandra)',
      strengths:
        'Converte escritas aleatórias em appends sequenciais no WAL + MemTable e flushes em SSTables imutáveis; alta vazão de escrita e excelente compressão em disco.',
      weaknesses:
        'Leituras podem consultar vários níveis de SSTable (mitigado por Bloom filters); compactação em background disputa CPU e I/O e pode travar escritas se ficar atrasada.',
      bestFor:
        'Ingestão pesada de telemetria, séries temporais, bancos chave-valor intensivos em escrita e state stores locais do Kafka Streams.'
    },
    {
      approach: 'Índice Composto + Coberto (INCLUDE)',
      strengths:
        'Uma única árvore com prefixo à esquerda atende vários filtros; colunas INCLUDE habilitam Index-Only Scans com zero buscas aleatórias na tabela heap.',
      weaknesses:
        'Páginas folha maiores aumentam o consumo de memória em shared_buffers e adicionam custo de manutenção sempre que colunas incluídas mudam.',
      bestFor:
        'Queries OLTP quentes multi-tenant filtrando por igualdade + janela temporal e projetando poucas colunas.'
    },
    {
      approach: 'Índices Hash e Parciais',
      strengths:
        'Índices parciais (WHERE status = \'PENDING\') reduzem o tamanho do índice em mais de 90% indexando só linhas ativas; índices Hash dão buscas de igualdade compactas em O(1).',
      weaknesses:
        'Índices Hash não suportam consultas de faixa (<, >, BETWEEN) nem ordenação; índices parciais só são escolhidos quando o predicado da query casa com o filtro WHERE.',
      bestFor:
        'Tabelas de outbox/filas de jobs com pequeno subconjunto ativo (índice parcial) ou buscas exatas por tokens longos/UUIDs.'
    }
  ],
  failureModes: [
    {
      name: 'Inchaço de Índice (Bloat) e Page Splits',
      symptom:
        'Chaves primárias UUIDv4 aleatórias ou alto churn de UPDATE/DELETE deixam páginas folha da B-Tree meio vazias, dobrando o tamanho em disco e expulsando páginas quentes de shared_buffers.',
      mitigation:
        'Prefira chaves monotônicas ordenadas no tempo (UUIDv7 / BIGSERIAL), configure fillfactor (ex.: 80–90) em tabelas com muitos updates e reconstrua índices inchados online com REINDEX INDEX CONCURRENTLY.'
    },
    {
      name: 'Violação de Prefixo à Esquerda e Função sobre Coluna',
      symptom:
        'Uma query filtra WHERE LOWER(email) = ? ou apenas pela segunda coluna de (tenant_id, status), caindo silenciosamente em um Sequential Scan completo em 50 milhões de linhas.',
      mitigation:
        'Coloque sempre predicados de igualdade antes e colunas de faixa por último; evite envolver colunas indexadas em funções (ou crie um índice de expressão equivalente como CREATE INDEX ON users (LOWER(email))).'
    },
    {
      name: 'Compaction Stall e Amplificação de Espaço na LSM',
      symptom:
        'Ingestão sustentada supera a compactação em background no RocksDB/Cassandra, acumulando SSTables L0 até o motor estrangular escritas em primeiro plano e disparar a latência p99.',
      mitigation:
        'Dimensione threads de compactação e folga de I/O NVMe para o pico de escrita, monitore contagem de arquivos L0 e bytes pendentes de compactação e mantenha 20–50% de disco livre para mesclagens temporárias.'
    },
    {
      name: 'Excesso de Índices em Tabelas OLTP Quentes',
      symptom:
        'Adicionar 8+ índices sobrepostos a uma tabela orders de alta escrita multiplica o volume de WAL, impede updates HOT (Heap-Only Tuple) no Postgres e aumenta o p95 de escrita em 4–5×.',
      mitigation:
        'Audite índices sem uso via pg_stat_user_indexes, consolide árvores simples redundantes em índices compostos e remova índices com zero scans ao longo de um ciclo completo de release.'
    }
  ],
  codeExample: {
    title: 'Migração Flyway no PostgreSQL + Spring Data JPA — Índice Coberto Concorrente e Verificação com EXPLAIN',
    summary:
      'Cria um índice composto coberto seguro para produção sem bloquear escritas, combina com uma projeção enxuta no Spring Data e confirma zero idas ao heap com EXPLAIN (ANALYZE, BUFFERS).'
  },
  quiz: {
    'idx-q1': {
      question:
        'Você cria um índice B-Tree composto em orders(tenant_id, status, created_at). Qual query NÃO consegue usar esse índice de forma eficiente pela regra do prefixo à esquerda?',
      options: [
        "WHERE tenant_id = 42 AND status = 'PAID' AND created_at >= '2026-01-01'",
        "WHERE status = 'PAID' AND created_at >= '2026-01-01'",
        "WHERE tenant_id = 42 AND status = 'PAID'",
        'WHERE tenant_id = 42'
      ],
      explanation:
        'Como as chaves são ordenadas primariamente por tenant_id, omitir tenant_id quebra o prefixo à esquerda — linhas \'PAID\' ficam espalhadas pelas subárvores de todos os tenants, forçando varredura sequencial ou bitmap.'
    },
    'idx-q2': {
      question:
        'Por que adicionar INCLUDE (total_cents) a um índice B-Tree no PostgreSQL acelera queries SELECT total_cents em uma tabela de 50M de linhas?',
      options: [
        'Ele armazena total_cents nas páginas folha para que o Postgres responda via Index-Only Scan sem buscas aleatórias na tabela heap.',
        'Ele converte automaticamente a B-Tree em uma hash table em memória no Redis.',
        'Ele desabilita o registro no WAL para atualizações em total_cents.',
        'Ele impede que o autovacuum volte a varrer a tabela orders.'
      ],
      explanation:
        'Índices cobertos guardam colunas de payload fora da chave nas folhas da B-Tree. Quando o visibility map confirma que as páginas estão totalmente visíveis, o Postgres retorna as colunas projetadas direto do índice sem tocar no heap.'
    },
    'idx-q3': {
      question:
        'Em um motor LSM-Tree como o RocksDB, qual é a principal função dos Bloom filters por SSTable mantidos em RAM?',
      options: [
        'Comprimir blocos de SSTable em disco usando LZ4.',
        'Ordenar escritas recebidas antes de anexá-las ao WAL.',
        'Rejeitar chaves inexistentes em buscas O(k) na memória para que leituras pontuais pulem SSTables em disco que certamente não contêm a chave.',
        'Garantir zero amplificação de escrita durante a compactação em background.'
      ],
      explanation:
        'Sem Bloom filters, buscar uma chave inexistente obriga sondar a MemTable e todos os níveis sobrepostos de SSTables em disco. Um Bloom filter tem zero falsos negativos, permitindo pular ~99% das SSTables irrelevantes ainda na RAM.'
    },
    'idx-q4': {
      question:
        'Por que você deve usar CREATE INDEX CONCURRENTLY em vez de CREATE INDEX comum em uma tabela PostgreSQL viva em produção?',
      options: [
        'CONCURRENTLY constrói um índice menor em disco com zero bloat.',
        'CREATE INDEX comum adquire lock SHARE que bloqueia todos os INSERT, UPDATE e DELETE durante toda a construção, enquanto CONCURRENTLY permite que escritas normais continuem.',
        'CONCURRENTLY replica o índice automaticamente para Cassandra e RocksDB.',
        'CREATE INDEX comum funciona apenas em tabelas com menos de 1 milhão de linhas.'
      ],
      explanation:
        'Em uma tabela grande de produção, CREATE INDEX comum pode travar todas as escritas por minutos e causar indisponibilidade. CREATE INDEX CONCURRENTLY constrói o índice em duas passagens sem segurar lock que bloqueie escritas.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Uma tabela multi-tenant orders tem 80M de linhas e fica lenta em WHERE tenant_id = ? AND status = ? AND created_at >= ? ORDER BY created_at DESC. Como você indexaria e validaria a correção em produção?',
      strongAnswerHint:
        'Crie um índice composto coberto com CONCURRENTLY em (tenant_id, status, created_at DESC) INCLUDE (colunas_necessarias) — colunas de igualdade primeiro, faixa/ordenação por último. Valide com EXPLAIN (ANALYZE, BUFFERS) que o Postgres escolhe Index-Only Scan com poucas leituras de shared buffers e Heap Fetches próximo de zero, monitorando o autovacuum no visibility map.'
    },
    {
      prompt:
        'Por que um time escolheria um motor LSM-Tree (RocksDB / Cassandra) em vez de uma B-Tree (PostgreSQL) para um pipeline de ingestão de telemetria IoT, e quais riscos operacionais essa escolha traz?',
      strongAnswerHint:
        'A dezenas de milhares de escritas aleatórias/s, B-Trees sofrem escritas aleatórias em páginas de 8 KB, splits e alta amplificação de escrita. LSM-Trees absorvem escritas sequencialmente via WAL + MemTable + flushes em SSTables imutáveis. Os trade-offs são maior amplificação de leitura (exigindo Bloom filters + block cache), contenção de CPU/IO da compactação em background, compaction stalls se as escritas superarem as mesclagens e amplificação temporária de espaço.'
    },
    {
      prompt:
        'Seu time adicionou 10 índices a uma tabela quente de pagamentos e a latência de INSERT triplicou mesmo com CPU modesta. O que está acontecendo por baixo dos panos e como corrigir?',
      strongAnswerHint:
        'Todo INSERT/UPDATE precisa percorrer e sujar páginas em todas as 10 B-Trees, multiplicando escritas de WAL, disparando page splits, desabilitando updates HOT no PostgreSQL e gerando thrashing em shared_buffers. Audite pg_stat_user_indexes para índices sem uso/duplicados, consolide árvores simples sobrepostas em índices compostos com prefixo à esquerda e use índices parciais quando só um pequeno recorte ativo é consultado.'
    }
  ],
  furtherReadingNotes: [
    'Referência oficial sobre B-Tree, Hash, GIN, GiST, índices parciais, Index-Only Scans e criação CONCURRENTLY.',
    'Regras exatas para ordenação de colunas em índices B-Tree compostos, casamento de prefixo à esquerda e seletividade do planejador.',
    'Aprofundamento em MemTables, WAL, níveis de SSTables, Bloom filters e compactação leveled vs universal.',
    'Manual prático e visual sobre internals de B-Tree, ordem de colunas compostas, índices cobertos e como evitar SQL que invalida índices.'
  ]
};
