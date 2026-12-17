import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'READ COMMITTED (Padrão do Postgres)',
      strengths:
        'Leituras MVCC sem bloqueio, zero aborts de serialização e máxima vazão para atualizações OLTP em linha única.',
      weaknesses:
        'Permite leituras não-repetíveis, read skew em relatórios multi-query e lost updates em ciclos read-modify-write.',
      bestFor:
        'APIs CRUD padrão combinadas com UPDATE SQL atômico (SET stock = stock - 1 WHERE stock > 0) ou checagem @Version.'
    },
    {
      approach: 'REPEATABLE READ (MVCC Snapshot Isolation)',
      strengths:
        'Congela um único snapshot consistente para toda a transação sem locks de leitura; no Postgres também bloqueia phantoms e lost updates na mesma linha.',
      weaknesses:
        'Ainda vulnerável a write skew entre múltiplas linhas; escritas concorrentes na mesma linha lançam SQLSTATE 40001 exigindo retry.',
      bestFor:
        'Relatórios financeiros de reconciliação, exportações multi-query consistentes e backups pg_dump.'
    },
    {
      approach: 'SERIALIZABLE (SSI no Postgres)',
      strengths:
        'Garantia mais forte de isolamento — detecta automaticamente ciclos de write skew entre múltiplas linhas sem travar leitores.',
      weaknesses:
        'Custo de rastrear locks de predicado (SIREAD) e maior taxa de aborts/retries 40001 sob alta contenção; exige loops de retry idempotentes.',
      bestFor:
        'Invariantes estritas entre múltiplas linhas (escalas de plantão, limites de partidas dobradas, regras de agenda) sob contenção baixa a moderada.'
    },
    {
      approach: 'Pessimista FOR UPDATE (+ SKIP LOCKED)',
      strengths:
        'Elimina thrashing de retries em linhas quentes ao enfileirar escritores em ordem; SKIP LOCKED viabiliza filas de trabalho de alta vazão no banco.',
      weaknesses:
        'Segura locks de linha por toda a transação, correndo risco de espera por lock, exaustão do pool de conexões e deadlocks se a ordem dos locks variar.',
      bestFor:
        'Linhas quentes de estoque em promoções relâmpago, débitos de conta (travando por ID crescente) e workers de outbox transacional.'
    }
  ],
  failureModes: [
    {
      name: 'Lost Update Silencioso em Read-Modify-Write',
      symptom:
        'Duas requisições concorrentes no Spring Boot carregam a mesma entidade em READ COMMITTED, decrementam o estoque em Java e chamam save() — ambas commitam e vendem além do estoque.',
      mitigation:
        'Adicione @Version do JPA para locking otimista, use SQL condicional atômico (UPDATE ... SET stock = stock - 1 WHERE stock >= 1) ou trave com SELECT ... FOR UPDATE.'
    },
    {
      name: 'Write Skew em Invariantes Multi-Linha',
      symptom:
        'Sob REPEATABLE READ, dois usuários sacam simultaneamente de contas vinculadas ou esvaziam um plantão atualizando linhas distintas — nenhum lock de linha colide e ambos commitam.',
      mitigation:
        'Execute a validação sob SERIALIZABLE com retries para 40001, trave uma linha pai compartilhada (SELECT ... FOR UPDATE) ou aplique uma EXCLUSION constraint no Postgres.'
    },
    {
      name: 'Idle-in-Transaction Longo Bloqueando VACUUM e Locks',
      symptom:
        'Um serviço abre @Transactional, chama uma API HTTP externa lenta (30 s) e trava; snapshots abertos impedem o autovacuum do Postgres de limpar tuplas MVCC mortas, causando bloat e filas de lock.',
      mitigation:
        'Nunca faça I/O HTTP/RPC externo dentro de @Transactional; configure idle_in_transaction_session_timeout e lock_timeout no Postgres e no HikariCP.'
    },
    {
      name: 'Erro de Serialização (SQLSTATE 40001) Sem Loop de Retry',
      symptom:
        'Ativar REPEATABLE READ ou SERIALIZABLE dispara rajadas súbitas de HTTP 500 (CannotAcquireLockException / SerializationFailureException) durante picos de tráfego.',
      mitigation:
        'Envolva os pontos de entrada @Transactional em um loop limitado de retry com jitter (@Retryable em CannotAcquireLockException / ObjectOptimisticLockingFailureException) e mantenha transações curtas e sem efeitos colaterais.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Postgres — @Version Otimista, FOR UPDATE Pessimista e Retry 40001 em Serializable',
    summary:
      'Mostra quando usar @Version do JPA, @Lock(PESSIMISTIC_WRITE) em linhas quentes e @Retryable com isolamento SERIALIZABLE para tratar com segurança aborts SQLSTATE 40001 no Postgres.'
  },
  quiz: {
    'tx-q1': {
      question:
        'No isolamento padrão READ COMMITTED do PostgreSQL, a Transação B executa dois SELECTs dentro da mesma transação enquanto a Transação A commita uma transferência entre eles. O que acontece?',
      options: [
        'A Transação B aborta automaticamente com SQLSTATE 40001.',
        'A Transação A fica bloqueada em um lock compartilhado de leitura até a Transação B commitar.',
        'O segundo SELECT da Transação B tira um novo snapshot e pode enxergar o commit de Tx A — causando leitura não-repetível / read skew.',
        'A Transação B lê as linhas não commitadas da Transação A antes do commit de Tx A.'
      ],
      explanation:
        'Em READ COMMITTED, o PostgreSQL cria um novo snapshot MVCC para cada comando SQL individual. Dirty reads são evitados e leitores nunca bloqueiam escritores, mas duas queries na mesma transação podem observar estados commitados diferentes.'
    },
    'tx-q2': {
      question:
        'Durante uma promoção relâmpago, 200 threads concorrentes tentam decrementar o estoque da mesma linha quente de SKU. Qual estratégia evita tanto venda em excesso quanto thrashing severo de retries?',
      options: [
        'Executar read-modify-write em READ COMMITTED sem coluna de versão nem lock.',
        'Usar SELECT ... FOR UPDATE (ou um único UPDATE atômico ... SET stock = stock - 1 WHERE sku = ? AND stock >= 1) para serializar escritas nessa linha quente.',
        'Adicionar @Version do JPA com 100 retries em READ UNCOMMITTED.',
        'Colocar o contador de estoque em cache Redis com TTL de 5 minutos e gravar no Postgres de forma assíncrona.'
      ],
      explanation:
        'Sob contenção extrema em uma única linha quente, o locking otimista faz 199 de 200 threads falharem e retentarem sem parar (thrashing). SELECT ... FOR UPDATE ou um UPDATE condicional atômico serializa o acesso de forma limpa sem desperdício de retries.'
    },
    'tx-q3': {
      question:
        'Dois médicos de plantão rodam sob REPEATABLE READ (Snapshot Isolation), consultam COUNT(*) = 2 médicos ativos e cada um atualiza sua própria linha distinta para on_call = false. Ambos commitam, deixando 0 médicos no plantão. Qual é essa anomalia e como o PostgreSQL a evita?',
      options: [
        'Write skew — evitado por SERIALIZABLE (SSI detectando ciclos de dependência leitura-escrita e abortando uma transação com 40001) ou travando explicitamente a linha pai/turno com FOR UPDATE.',
        'Dirty read — evitado habilitando fsync no WAL do PostgreSQL.',
        'Phantom cache miss — evitado adicionando uma coluna @Version do JPA em cada linha de médico.',
        'Deadlock — evitado reduzindo o isolamento para READ COMMITTED.'
      ],
      explanation:
        'Como Alice e Bob alteram linhas distintas, nem a checagem first-committer-wins do Snapshot Isolation nem @Version por linha detectam conflito. Prevenir write skew exige SERIALIZABLE (SSI), travar uma linha pai ou o conjunto lido com FOR UPDATE, ou uma exclusion constraint.'
    },
    'tx-q4': {
      question:
        'Um serviço Spring Boot anota um método com @Transactional(isolation = Isolation.SERIALIZABLE) e chama uma API HTTP externa de pagamento (que leva 8 segundos) dentro da transação. Quais problemas isso causa em produção?',
      options: [
        'Nenhum — o Postgres pausa automaticamente a transação enquanto aguarda o HTTP.',
        'Apenas uma serialização JSON levemente mais lenta na JVM.',
        'O Postgres rebaixa silenciosamente a transação para READ UNCOMMITTED após 5 segundos.',
        'Conexões presas esgotam o HikariCP, snapshots MVCC longos bloqueiam o autovacuum (causando bloat de tabela) e janelas ampliadas disparam aborts de serialização 40001.'
      ],
      explanation:
        'Transações devem ser o mais curtas possível e conter apenas operações de banco. Manter uma transação aberta durante chamadas externas esgota o pool de conexões, segura o horizonte xmin do VACUUM e amplifica esperas de lock e aborts SSI.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como o MVCC do PostgreSQL permite que leitores nunca bloqueiem escritores — e qual custo operacional o MVCC introduz?',
      strongAnswerHint:
        'Cada UPDATE grava uma nova versão de tupla marcada com IDs de transação xmin/xmax em vez de sobrescrever no lugar, então leitores leem a versão visível ao seu snapshot sem locks de leitura. O custo é o acúmulo de tuplas mortas (bloat de tabela/índice) que o autovacuum precisa recolher, além de monitorar wraparound de transaction ID e evitar sessões longas idle-in-transaction.'
    },
    {
      prompt:
        'Você precisa garantir zero agendamento duplicado de consultas médicas (ex.: Dra. Silva das 10:00–10:30). Compare SERIALIZABLE, SELECT FOR UPDATE e uma EXCLUSION constraint no Postgres.',
      strongAnswerHint:
        'SELECT FOR UPDATE só trava linhas já existentes, então dois INSERTs concorrentes em um horário vazio não colidem a menos que você trave uma linha pai materializada (ex.: medico_dia). SERIALIZABLE pega o write skew via locks de predicado SSI mas exige loop de retry 40001. Uma EXCLUSION constraint GiST em (medico_id WITH =, intervalo_tempo WITH &&) garante intervalos sem sobreposição direto no índice com janela zero de write skew e erro determinístico 23P01.'
    },
    {
      prompt:
        'Duas transferências concorrentes rodam: Transferência 1 debita Conta A e credita Conta B; Transferência 2 debita Conta B e credita Conta A. Ambas usam SELECT ... FOR UPDATE. O que acontece e como eliminar isso definitivamente?',
      strongAnswerHint:
        'Elas podem entrar em deadlock (Tx 1 trava A esperando B; Tx 2 trava B esperando A) até o detector de deadlock do Postgres abortar uma transação com SQLSTATE 40P01. Elimine deadlocks estruturalmente impondo uma ordem canônica de aquisição de locks — sempre trave linhas ordenadas por account_id crescente (min(A, B) primeiro, depois max(A, B)).'
    }
  ],
  furtherReadingNotes: [
    'Referência oficial sobre o comportamento de Read Committed, Repeatable Read e Serializable Snapshot Isolation (SSI) e semântica de retry 40001.',
    'Guia detalhado dos modos de lock em nível de linha (FOR UPDATE, FOR NO KEY UPDATE, FOR SHARE, SKIP LOCKED), locks de tabela e prevenção de deadlocks.',
    'Documentação oficial cobrindo níveis de isolamento no @Transactional, regras de propagação, semântica de rollback e armadilhas de proxy no Spring Boot.'
  ]
};
