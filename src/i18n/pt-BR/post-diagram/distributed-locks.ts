import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Redis SET NX PX + Lua (Lock de Eficiência)',
      strengths:
        'Latência abaixo de 2 ms para aquisição, baixa pegada operacional, expiração TTL atômica evita deadlocks em crashes e compare-and-delete em Lua impede apagar o lease de outro dono.',
      weaknesses:
        'Failover assíncrono primário-réplica pode perder locks ativos; não fornece fencing token monotônico, então pausas de GC na JVM ou atrasos de rede ainda permitem escritas concorrentes.',
      bestFor:
        'Locks de eficiência em que uma sobreposição rara apenas desperdiça CPU sem corromper dados (aquecimento de cache, deduplicação best-effort de notificações, crons não críticos).'
    },
    {
      approach: 'Redlock em 5 Nós Redis Independentes',
      strengths:
        'Elimina a perda por failover de nó único ao adquirir maioria de 3 em 5 primários independentes sem depender de replicação assíncrona.',
      weaknesses:
        'Maior custo operacional (5 instâncias Redis independentes) e ainda depende de premissas de wall clock (saltos de NTP ou pausas de GC podem quebrar a exclusividade sem fencing no Storage).',
      bestFor:
        'Locks de eficiência com alta disponibilidade quando você não tolera a queda de um único nó Redis, combinados com operações downstream idempotentes.'
    },
    {
      approach: 'Lease de Consenso (etcd / ZooKeeper) + Fencing Token',
      strengths:
        'Leases linearizáveis em Raft/ZAB sobrevivem intactos a failover de líder e emitem um fencing token estritamente monotônico (revision/zxid) validado pelo Storage em cada escrita.',
      weaknesses:
        'Maior latência de aquisição (~8–15 ms por round trip de quórum), exige operar um cluster de consenso e requer que o datastore armazene e valide last_fencing_token.',
      bestFor:
        'Seções críticas de corretude estrita que protegem storage externo ou recursos distribuídos (eleição de líder, propriedade exclusiva de shards, lotes de liquidação).'
    },
    {
      approach: 'PostgreSQL Advisory Lock / Row Lock + Checagem de Versão',
      strengths:
        'Reaproveita o banco ACID já existente sem cluster extra de lock; pg_try_advisory_xact_lock vincula a vida do lock à transação, e row locks / colunas de fencing garantem segurança atomicamente no Storage.',
      weaknesses:
        'Limitado pelo pool de conexões e pela fronteira de escala do banco único; advisory locks de sessão mantidos por muito tempo arriscam esgotar conexões se houver I/O lento aberto.',
      bestFor:
        'Ledgers financeiros, jobs de cobrança e mutações de estoque cuja fonte da verdade já está no PostgreSQL.'
    }
  ],
  failureModes: [
    {
      name: 'Pausa Stop-the-World de GC na JVM Ultrapassando o TTL do Lock',
      symptom:
        'Pod A adquire um lock de 10 s, congela por 15 s em Full GC antes de gravar, seu lease expira, Pod B adquire o lock e commita, e então Pod A acorda e sobrescreve silenciosamente o estado do Pod B.',
      mitigation:
        'Anexe um fencing token estritamente monotônico de um serviço de consenso (ou sequência do banco) a cada lease e rejeite escritas obsoletas no Storage com WHERE last_fencing_token < :token.'
    },
    {
      name: 'DEL Simples Liberando o Lock de Outro Worker',
      symptom:
        'Um worker lento termina após o TTL no Redis expirar e executa DEL lock:billing — apagando o lock recém-adquirido de um segundo worker e permitindo que um terceiro entre em paralelo.',
      mitigation:
        'Armazene um UUID único de dono no valor do lock e libere exclusivamente via script Lua atômico no Redis que valida GET(KEYS[1]) == ARGV[1] antes de chamar DEL.'
    },
    {
      name: 'Failover Assíncrono do Redis Perdendo o Estado do Lock',
      symptom:
        'O Redis primário concede um lock ao Pod A e cai antes da replicação assíncrona copiar a chave para o standby; o Sentinel promove o standby vazio e concede o mesmo lock ao Pod B.',
      mitigation:
        'Nunca dependa de Redis com replicação assíncrona para locks de corretude; use um store de consenso Raft/ZAB (etcd, ZooKeeper) ou advisory/row locks do PostgreSQL + fencing tokens para estado crítico.'
    },
    {
      name: 'Confiar em Renovação Watchdog Quando a Rede Particiona Worker e Storage',
      symptom:
        'Uma thread watchdog em segundo plano (como a renovação de lease do Redisson) continua estendendo o lock enquanto a thread do worker trava ou uma partição atrasa pacotes em trânsito, criando falsa sensação de segurança.',
      mitigation:
        'Trate a renovação watchdog apenas como otimização para reduzir expiração prematura — nunca como substituta para validação de fencing token no Storage ou atualizações condicionais idempotentes.'
    }
  ],
  codeExample: {
    title: 'Java 21 + Spring Boot — Release Seguro com Lua no Redis e Validação de Fencing Token no Postgres',
    summary:
      'Combina um lock de eficiência atômico Redis SET NX PX + Lua compare-and-delete com validação monotônica de fencing token no PostgreSQL para rejeitar escritas zumbis após pausas de GC.'
  },
  quiz: {
    'lock-q1': {
      question:
        'O Pod A adquire um lock de 10 segundos em um cluster etcd linearizável e congela por 15 segundos em uma pausa stop-the-world de GC da JVM logo antes de gravar no PostgreSQL. Enquanto isso, o Pod B adquire o lock expirado e grava. O que acontece quando o Pod A acorda se o PostgreSQL NÃO validar fencing tokens?',
      options: [
        'O etcd envia automaticamente um TCP reset para derrubar a conexão do Pod A no PostgreSQL.',
        'O garbage collector do Java faz rollback do stack frame do Pod A antes de enviar o SQL.',
        'O Pod A retoma sem saber que seu lease expirou e envia sua escrita obsoleta ao PostgreSQL, sobrescrevendo silenciosamente a atualização do Pod B.',
        'O PostgreSQL consulta automaticamente o etcd antes de executar cada comando UPDATE.'
      ],
      explanation:
        'Um serviço de lock não consegue entrar em uma JVM pausada nem interceptar pacotes já encaminhados ao Storage. Sem um fencing token monotônico verificado pelo PostgreSQL, a escrita zumbi do Pod A sobrescreve os dados do Pod B.'
    },
    'lock-q2': {
      question:
        'Por que a liberação de um lock no Redis precisa executar um script Lua compare-and-delete em vez de chamar DEL lock:billing diretamente (ou GET no cliente seguido de DEL)?',
      options: [
        'Scripts Lua replicam locks de forma síncrona para todas as réplicas Redis antes de retornar.',
        'Um DEL simples pode apagar o lock recém-adquirido de outro worker após o TTL expirar, e um GET + DEL separado ainda tem uma janela de corrida entre os dois round trips — o Lua executa ambas as etapas atomicamente na thread única do Redis.',
        'O Redis descontinua o comando DEL sempre que uma chave possui expiração PX.',
        'Scripts Lua geram fencing tokens monotônicos garantidos mesmo após failover do primário.'
      ],
      explanation:
        'Se o TTL do Pod A expirar e o Pod B adquirir a chave, um DEL simples apaga o lock do Pod B. Mesmo um GET seguido de DEL no cliente pode sofrer condição de corrida se a chave expirar entre os dois comandos; o script Lua avalia GET == ownerToken e DEL como uma única operação indivisível.'
    },
    'lock-q3': {
      question:
        'Sua equipe roda dois crons à meia-noite em 4 pods Spring Boot: um aquece o cache de produtos no Redis e outro liquida saldos de cobrança de clientes no PostgreSQL. Seguindo a regra de Martin Kleppmann, como você deve travar cada job?',
      options: [
        'Usar Redis SETNX simples sem TTL nos dois jobs para evitar expiração prematura do lock.',
        'Usar Redlock em 5 nós Redis para cobrança sem checagens no banco, porque 5 nós eliminam bugs de pausa de GC.',
        'Usar ReentrantLock local do Java nos dois jobs porque pods no Kubernetes compartilham memória.',
        'Usar um lock simples Redis SET NX PX + Lua para o aquecimento de cache (eficiência) e usar leases de consenso + fencing tokens checados no Storage — ou advisory/row locks e constraints idempotentes no PostgreSQL — para a cobrança (corretude).'
      ],
      explanation:
        'Aquecer cache é um problema de eficiência onde sobreposição rara é inofensiva, tornando um lock leve Redis SET NX + Lua ideal. Cobrança é um problema de corretude onde escritas duplicadas ou fora de ordem corrompem dinheiro, exigindo fencing tokens validados no Storage ou locks/constraints transacionais no banco.'
    },
    'lock-q4': {
      question:
        'Por que um único Redis primário + standby com replicação assíncrona não consegue fornecer fencing tokens monotônicos confiáveis durante um failover?',
      options: [
        'Se o primário cair antes da replicação assíncrona enviar a chave do lock e o incremento do contador para o standby, o standby promovido pode conceder um lock duplicado e reutilizar um número de token menor ou igual.',
        'Chaves Redis são limitadas a inteiros de 16 bits, fazendo os fencing tokens darem volta a cada minuto.',
        'O PostgreSQL recusa tokens numéricos gerados fora do ZooKeeper.',
        'O Redis Sentinel bloqueia todos os comandos INCR por 10 minutos após cada failover.'
      ],
      explanation:
        'Fencing tokens precisam ser estritamente crescentes mesmo sob falhas. Como a replicação assíncrona do Redis pode descartar escritas recentes durante um failover, a réplica promovida pode retroceder tanto o estado do lock quanto qualquer contador mantido no Redis — violando a monotonicidade.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Explique por que um lock distribuído mantido em um cluster Raft linearizável (como o etcd) AINDA não garante segurança dos dados sozinho — e como fencing tokens fecham essa brecha.',
      strongAnswerHint:
        'Mesmo que o serviço de lock nunca conceda dois leases simultâneos, processos clientes rodam em um ambiente assíncrono: o Pod A pode adquirir um lease, travar em pausa de GC na JVM ou atraso de rede além do TTL e acordar depois que o Pod B pegou o próximo lease e gravou no Storage. Fechar o ciclo exige que o serviço de lock emita um fencing token estritamente monotônico (ex.: mod_revision do Raft no etcd) em cada lease e que o Storage persista e valide WHERE last_fencing_token < :token atomicamente em toda escrita.'
    },
    {
      prompt:
        'Qual foi a divergência central no famoso debate Kleppmann vs Antirez sobre o Redlock, e qual regra prática você aplica em produção?',
      strongAnswerHint:
        'Antirez propôs o Redlock (lock majoritário em 5 nós Redis independentes) para eliminar o risco de failover assíncrono de um único Redis. Kleppmann argumentou que o Redlock ainda depende de execução limitada e premissas de wall clock sincronizado (saltos de NTP, pausas de GC) e não gera fencing tokens monotônicos, sendo inseguro para corretude. Na prática: use Redis SET NX PX + Lua em nó único para locks de eficiência (evitar trabalho duplicado) e use leases de consenso + fencing tokens no Storage — ou locks/constraints únicos do banco — sempre que corretude for obrigatória.'
    },
    {
      prompt:
        'Suponha que todo o seu fluxo de cobrança lê e grava em um único banco PostgreSQL. Você sequer precisa de Redis ou etcd para lock distribuído?',
      strongAnswerHint:
        'Normalmente não. Introduzir um serviço externo de lock cria modos de falha de split-brain entre o serviço de lock e o Postgres. Em vez disso, use o próprio PostgreSQL: SELECT ... FOR UPDATE SKIP LOCKED para filas de jobs reivindicáveis, pg_try_advisory_xact_lock(hashtext(\'billing-job\')) para exclusão mútua no escopo da transação e constraints UNIQUE de idempotência (ex.: UNIQUE(customer_id, billing_cycle)) para tornar cobranças duplicadas estruturalmente impossíveis mesmo sob retries ou crashes.'
    }
  ],
  furtherReadingNotes: [
    'Ensaio clássico explicando locks de eficiência vs corretude, por que pausas de GC derrotam serviços de lock puros, como fencing tokens protegem o Storage e a crítica ao Redlock.',
    'Especificação oficial do Redis cobrindo SET NX PX atômico, scripts Lua seguros de compare-and-delete e o algoritmo Redlock em N instâncias independentes.',
    'Resposta direta do criador do Redis à análise de Martin Kleppmann, discutindo premissas práticas de drift de relógio, relógios monotônicos e fronteiras de falha no Redlock.',
    'Referência oficial do PostgreSQL sobre advisory locks de sessão e de transação (pg_try_advisory_xact_lock), uma alternativa ACID quando sua fonte da verdade já é o Postgres.'
  ]
};
