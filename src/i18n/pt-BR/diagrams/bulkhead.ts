import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Pool único',
      title: 'Um único pool Tomcat de 200 threads atende todas as 3 chamadas',
      summary: [
        'Um único serviço Spring Boot compartilha seu pool padrão Tomcat de 200 threads entre Auth, Checkout e Parceiro de Faturas PDF.',
        'Com 25% das threads em uso tudo parece rápido e saudável — escondendo o acoplamento fatal entre o checkout crítico e um parceiro externo de PDF.'
      ],
      callout: {
        label: 'Acoplamento oculto',
        text: 'Compartilhar um único thread pool só funciona bem enquanto toda dependência downstream responde rápido — um vizinho lento pode tomar todos os workers.'
      },
      metrics: {
        'auth-checkout': { label: 'AUTH & CHECKOUT', value: '100% · 14 ms' },
        'invoice-pool': { label: 'POOL FATURAS', value: 'Único 200T' },
        threads: { label: 'THREADS TOMCAT', value: '25% (50/200)' },
        'blast-radius': { label: 'ISOLAMENTO', value: 'Nenhum (Único)' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'tráfego misto' },
        service: { label: 'Spring\nTomcat', meterDisplay: '50/200 T', bottomPill: '1 pool único' },
        auth: { label: 'Serviço\nAuth', badge: '12 ms OK', bottomPill: 'crítico' },
        checkout: { label: 'Serviço\nCheckout', badge: '16 ms OK', bottomPill: 'crítico' },
        invoice: { label: 'Parceiro\nFaturas', badge: '120 ms OK', bottomPill: 'PDF terceiro' }
      }
    },
    2: {
      shortLabel: 'Saturação total',
      title: 'Um parceiro PDF lento derruba Auth e Checkout com 503',
      summary: [
        'O Parceiro de Faturas PDF passa a travar por 8 segundos. Novas requisições de PDF rapidamente consomem todas as 200 threads do Tomcat aguardando I/O de socket.',
        'Agora Auth e Checkout morrem com HTTP 503 mesmo com seus próprios bancos de dados 100% saudáveis!'
      ],
      callout: {
        label: 'Exaustão em cascata',
        text: 'Sem bulkheads, seu endpoint mais lucrativo de checkout herda a pior latência e disponibilidade do seu parceiro externo mais instável.'
      },
      changes: [
        'Latência do Parceiro de Faturas dispara: 120 ms → 8.000 ms',
        'Todas as 200 threads do Tomcat presas esperando respostas de PDF',
        'Auth & Checkout falham com 503 apesar dos bancos saudáveis'
      ],
      metrics: {
        'auth-checkout': { label: 'AUTH & CHECKOUT', value: 'EXAURIDO · 503!' },
        'invoice-pool': { label: 'POOL FATURAS', value: '200/200 Lotado!' },
        threads: { label: 'THREADS TOMCAT', value: '100% Travadas' },
        'blast-radius': { label: 'RAIO DE IMPACTO', value: 'Queda Total JVM!' }
      },
      nodes: {
        users: { label: 'Usuários', badge: 'Queda 503!', bottomPill: 'tudo fora do ar' },
        service: {
          label: 'Spring\nTomcat',
          meterDisplay: '200/200 T',
          badge: '0 threads livres!',
          bottomPill: 'fila acumulando'
        },
        auth: { label: 'Serviço\nAuth', badge: '100% saudável!', bottomPill: 'sem thread no caller' },
        checkout: { label: 'Serviço\nCheckout', badge: '100% saudável!', bottomPill: 'sem thread no caller' },
        invoice: { label: 'Parceiro\nFaturas', badge: 'trava 8.000 ms!', bottomPill: 'prende 200 threads' }
      }
    },
    3: {
      shortLabel: 'Bulkhead thread',
      title: 'Particione concorrência em compartimentos estanques (Bulkheads)',
      summary: [
        'Como anteparas estanques no casco de um navio, bulkheads particionam a concorrência por dependência para que um vazamento fique contido.',
        'Limitar Faturas PDF a maxConcurrent = 20 mantém 180 threads permanentemente dedicadas a Auth e Checkout!'
      ],
      callout: {
        label: 'Casco estanque',
        text: 'Um bulkhead não conserta o fornecedor lento de PDF — ele impõe um teto rígido de concorrência para que o restante da JVM nunca afunde.'
      },
      changes: [
        'Bulkhead de Faturas PDF limitado a maxConcurrent = 20',
        '180 threads isoladas para tráfego de Auth & Checkout',
        'Raio de impacto reduzido de JVM inteira → apenas Faturas PDF'
      ],
      metrics: {
        'auth-checkout': { label: 'AUTH & CHECKOUT', value: '100% · 14 ms' },
        'invoice-pool': { label: 'POOL FATURAS', value: '20/20 Limitado' },
        threads: { label: 'COTA CORE', value: '180 Threads Livres' },
        'blast-radius': { label: 'RAIO DE IMPACTO', value: 'Contido ✓' }
      },
      nodes: {
        users: { label: 'Usuários', badge: 'Core 200 OK', bottomPill: 'tráfego misto' },
        'bh-core': {
          label: 'Bulkhead\nCore',
          meterDisplay: '40/180',
          badge: '180 reservadas',
          bottomPill: 'Auth & Checkout'
        },
        'bh-pdf': {
          label: 'Bulkhead\nPDF',
          meterDisplay: '20/20',
          badge: 'máx. = 20 slots',
          bottomPill: 'casco isolado'
        },
        auth: { label: 'Serviço\nAuth', badge: '12 ms ✓', bottomPill: '100% uptime' },
        checkout: { label: 'Serviço\nCheckout', badge: '14 ms ✓', bottomPill: '100% uptime' },
        invoice: { label: 'Parceiro\nFaturas', badge: 'trava 8.000 ms!', bottomPill: 'máx. 20 em voo' }
      }
    },
    4: {
      shortLabel: 'Rejeição rápida',
      title: 'Rejeite a 21ª requisição de PDF em < 1 ms — zero fila',
      summary: [
        'Quando os 20 slots de Faturas lotam, a 21ª requisição falha imediatamente com BulkheadFullException (HTTP 429) em menos de 1 ms em vez de estacionar threads do Tomcat.',
        'Auth e Checkout seguem firmes em 14 ms p95 e 100% de disponibilidade enquanto o chamador de PDF recebe um fallback rápido.'
      ],
      callout: {
        label: 'Use maxWaitDuration = 0',
        text: 'Nunca deixe chamadores bloqueando por segundos à espera de permissão — threads esperando recriam silenciosamente a exaustão de pool que você corrigiu.'
      },
      changes: [
        'maxWaitDuration = 0 ms → BulkheadFullException (429) imediata',
        'Latência da 21ª chamada PDF: 8.000 ms de espera → < 1 ms de rejeição'
      ],
      metrics: {
        'auth-checkout': { label: 'AUTH & CHECKOUT', value: '100% · 14 ms' },
        'invoice-pool': { label: 'POOL FATURAS', value: '20/20 Rejeitando' },
        threads: { label: '21ª REQ PDF', value: '429 em < 1 ms' },
        'blast-radius': { label: 'RAIO DE IMPACTO', value: 'Contido ✓' }
      },
      nodes: {
        users: { label: 'Usuários', badge: 'PDF → 429 rápido', bottomPill: 'Core → 200 OK' },
        'bh-core': {
          label: 'Bulkhead\nCore',
          meterDisplay: '40/180',
          badge: '14 ms p95 ✓',
          bottomPill: 'zero fila'
        },
        'bh-pdf': {
          label: 'Bulkhead\nPDF',
          meterDisplay: '20/20 cheio',
          badge: '429 em <1 ms!',
          bottomPill: 'maxWait = 0ms'
        },
        auth: { label: 'Serviço\nAuth', badge: '12 ms ✓', bottomPill: 'não afetado' },
        checkout: { label: 'Serviço\nCheckout', badge: '14 ms ✓', bottomPill: 'não afetado' },
        invoice: { label: 'Parceiro\nFaturas', badge: 'trava 8.000 ms!', bottomPill: '20 slots máx.' }
      }
    },
    5: {
      shortLabel: 'Semáforo vs TP',
      title: 'Bulkhead Semáforo vs Thread-Pool: overhead vs cancelamento',
      summary: [
        'O Bulkhead por Semáforo roda na thread chamadora com zero troca de contexto — ideal para Virtual Threads ou WebFlux, mas não interrompe I/O bloqueante sozinho.',
        'O Bulkhead por Thread-Pool delega trabalho a um pool limitado + fila e combina com TimeLimiter para cancelar chamadas travadas, pagando troca de contexto e memória.'
      ],
      callout: {
        label: 'Regra prática em Java 21',
        text: 'Prefira Semáforo com Virtual Threads ou clientes reativos (com timeouts de socket estritos); escolha Thread-Pool para SDKs bloqueantes legados que exigem cancelamento isolado.'
      },
      changes: [
        'Semáforo: 0 trocas de contexto, thread chamadora, sem interrupção própria',
        'Thread-Pool: fila limitada + cancelamento TimeLimiter, custo de memória/contexto'
      ],
      metrics: {
        'auth-checkout': { label: 'SEMÁFORO', value: '0 troca ctx' },
        'invoice-pool': { label: 'THREAD-POOL', value: 'TimeLimiter ✓' },
        threads: { label: 'VIRTUAL THREADS', value: 'Use Semáforo' },
        'blast-radius': { label: 'PEGADINHA TP', value: 'MDC / Memória' }
      },
      nodes: {
        'sem-caller': { label: 'Caller /\nVThread', bottomPill: 'mesma thread' },
        'sem-gate': { label: 'Semáforo\n20 slots', badge: '0 troca ctx', bottomPill: 'sem fila · rápido' },
        'sem-down': { label: 'Downstream', badge: 'exige socket TO', bottomPill: 'WebFlux / VT' },
        'tp-caller': { label: 'Thread\nCaller', bottomPill: 'repassa tarefa' },
        'tp-pool': { label: 'ThreadPool\n20T + Fila', badge: 'custo ctx-switch', bottomPill: 'fila limitada' },
        'tp-down': { label: 'Downstream', badge: 'TimeLimiter ✓', bottomPill: 'cancela I/O preso' }
      }
    },
    6: {
      shortLabel: 'Pool DB único',
      title: 'Bulkheads HTTP falham se o HikariCP continuar único',
      summary: [
        'Mesmo com bulkheads de threads HTTP isolados, Checkout e Exportação Admin ainda disputam um único pool HikariCP de 20 conexões.',
        'Quando um relatório pesado de Exportação prende 18 conexões por 30 segundos, o Checkout trava esperando conexão livre e cai com 503!'
      ],
      callout: {
        label: 'Gargalo mais fundo',
        text: 'Proteger apenas as threads do Tomcat mantendo um único pool de conexões apenas desloca o ponto único de exaustão para o HikariCP.'
      },
      changes: [
        'SQL da Exportação Admin ocupa 18 / 20 conexões do HikariCP único',
        'Checkout sofre SQLTransientConnectionException → 503'
      ],
      metrics: {
        'auth-checkout': { label: 'CHECKOUT', value: 'TIMEOUT DB · 503' },
        'invoice-pool': { label: 'EXPORT. ADMIN', value: 'Prende 18/20' },
        'hikari-oltp': { label: 'HIKARICP ÚNICO', value: '20/20 Exaurido!' },
        'blast-radius': { label: 'RAIO DE IMPACTO', value: 'DB OLTP Exaurido!' }
      },
      nodes: {
        'checkout-app': { label: 'Checkout\nHTTP', badge: '503 Timeout DB', bottomPill: '2/20 conn livres' },
        'export-app': { label: 'Export.\nAdmin', badge: 'SQL relatório 30s', bottomPill: 'prende 18/20!' },
        'hikari-shared': {
          label: 'HikariCP\nÚnico',
          meterDisplay: '20/20 conn',
          badge: 'pool exaurido!',
          bottomPill: '1 pool único'
        },
        'pg-primary': {
          label: 'Postgres\nPrimário',
          meterDisplay: '92% CPU',
          bottomPill: 'full table scans'
        }
      }
    },
    7: {
      shortLabel: 'Split de pools',
      title: 'Separe HikariCP-OLTP de HikariCP-Relatórios + Réplica de Leitura',
      summary: [
        'Dedique o HikariCP-OLTP (20 conexões no Postgres Primário) às escritas transacionais críticas e isole relatórios no HikariCP-Relatórios (4 conexões em uma Réplica de Leitura).',
        'Agora um pico de exportação satura apenas seus 4 slots da réplica — o Checkout segue em 14 ms p95 e o Primário fica protegido!'
      ],
      callout: {
        label: 'Dimensione bem o HikariCP',
        text: 'Mantenha cada pool compacto (~2× núcleos de CPU do banco) com connectionTimeout curto (2–3 s) — pools grandes demais degradam locks e memória no Postgres.'
      },
      changes: [
        'HikariCP-OLTP (20 conn) dedicado ao Postgres Primário',
        'HikariCP-Relatórios (4 conn) isolado na Réplica de Leitura',
        'Checkout recupera: 503 Timeout → 14 ms p95 ✓'
      ],
      metrics: {
        'auth-checkout': { label: 'CHECKOUT', value: '100% · 14 ms' },
        'hikari-oltp': { label: 'HIKARICP OLTP', value: '5/20 Saudável' },
        'invoice-pool': { label: 'HIKARI RELAT.', value: '4/4 Limitado' },
        'blast-radius': { label: 'RAIO DE IMPACTO', value: 'Só na Réplica ✓' }
      },
      nodes: {
        'checkout-app': { label: 'Checkout\nHTTP', badge: '14 ms p95 ✓', bottomPill: 'escritas OLTP' },
        'hikari-oltp': {
          label: 'HikariCP\nOLTP',
          meterDisplay: '5/20 conn',
          badge: '20 dedicadas',
          bottomPill: 'connTimeout 2s'
        },
        'pg-primary': {
          label: 'Postgres\nPrimário',
          meterDisplay: '30% CPU',
          bottomPill: 'protegido ✓'
        },
        'export-app': { label: 'Export.\nAdmin', badge: 'pico relatório', bottomPill: 'queries pesadas' },
        'hikari-reports': {
          label: 'HikariCP\nRelatórios',
          meterDisplay: '4/4 conn',
          badge: 'limite de 4',
          bottomPill: 'pool isolado'
        },
        'pg-replica': {
          label: 'Réplica\nLeitura',
          meterDisplay: '84% CPU',
          bottomPill: 'réplica assínc.'
        }
      }
    },
    8: {
      shortLabel: 'Célula/Tenant',
      title: 'Bulkheads macro: isolamento por Células e Multi-Tenant',
      summary: [
        'Bulkheads escalam além de threads e pools para células completas de infraestrutura — separando clientes Enterprise Tier-1 e Free em deployments Kubernetes, consumer groups Kafka e bancos distintos.',
        'Quando um cliente vizinho barulhento causa um pico de 50× ou poison pills na Célula B, a Célula A segue intacta em 99,99% de disponibilidade!'
      ],
      callout: {
        label: 'Raio de impacto = 1 / N células',
        text: 'A arquitetura baseada em células (usada por AWS e Stripe) contém não só vizinhos barulhentos, mas também deploys ruins e brownouts.'
      },
      changes: [
        'Roteador de Tenant divide tráfego entre Células isoladas A e B',
        'Deployments K8s, consumer groups Kafka e bancos separados'
      ],
      metrics: {
        'auth-checkout': { label: 'CÉLULA A (T1)', value: '99,99% · 11 ms' },
        'invoice-pool': { label: 'CÉLULA B (FREE)', value: 'Pico Barulhento' },
        'hikari-oltp': { label: 'ESTADO COMUM', value: 'Zero (Isolado)' },
        'blast-radius': { label: 'RAIO DE IMPACTO', value: 'Só 1 Célula ✓' }
      },
      nodes: {
        router: { label: 'Roteador\nTenant', badge: 'roteia célula', bottomPill: 'por plano' },
        'cell-a': {
          label: 'Célula A\nTier-1',
          meterDisplay: '32% carga',
          badge: '99,99% SLA ✓',
          bottomPill: 'K8s dedicado'
        },
        'cell-b': {
          label: 'Célula B\nFree',
          meterDisplay: '98% carga',
          badge: 'tenant barulhento!',
          bottomPill: 'contido aqui'
        },
        'store-a': { label: 'Kafka +\nDB A', badge: '11 ms p95 ✓', bottomPill: 'group-tier1' },
        'store-b': { label: 'Kafka +\nDB B', badge: 'lag consumidor', bottomPill: 'group-free' }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Pratique: quebre pools e contenha o raio de impacto ao vivo',
      summary: [
        'Alterne entre pool único do Tomcat, Bulkhead Semáforo e Bulkhead Thread-Pool enquanto o Parceiro de Faturas trava em 6 segundos.',
        'Depois dispare um Pico de Relatório SQL com e sem separação do HikariCP para validar o isolamento até o Postgres!'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Isole dependências lentas com concorrência limitada · configure maxWaitDuration próximo de 0 · separe pools HikariCP OLTP vs relatórios · isole tenants barulhentos em células.'
      },
      metrics: {
        'auth-checkout': { label: 'AUTH & CHECKOUT', value: '100% Saudável · 14 ms' },
        'invoice-pool': { label: 'POOL FATURAS', value: '20/20 Rejeitando' },
        'hikari-oltp': { label: 'HIKARICP OLTP', value: '5/20 Saudável' },
        'blast-radius': { label: 'RAIO DE IMPACTO', value: 'Contido ✓' }
      },
      nodes: {
        'sb-users': { label: 'Usuários', badge: 'Core 200 OK', bottomPill: 'tráfego misto' },
        'sb-bh-core': {
          label: 'BH Core\n180 slots',
          meterDisplay: '40/180',
          badge: '14 ms p95 ✓',
          bottomPill: '180 permissões'
        },
        'sb-bh-pdf': {
          label: 'Sem. PDF\n20 slots',
          meterDisplay: '20/20 cheio',
          badge: '429 em <1 ms',
          bottomPill: 'cortando excesso'
        },
        'sb-oltp': {
          label: 'DB OLTP\n(20 conn)',
          meterDisplay: '5/20 conn',
          badge: 'Auth+Cart OK ✓',
          bottomPill: 'OLTP dedicado'
        },
        'sb-reports': {
          label: 'Relat.\n(4 conn)',
          meterDisplay: '1/4 conn',
          badge: 'réplica leitura',
          bottomPill: 'réplica isolada'
        },
        'sb-invoice': {
          label: 'Parceiro\nFaturas',
          badge: 'trava 6.000 ms!',
          bottomPill: 'limitado a 20'
        }
      }
    }
  },
  sandbox: {
    hint: 'Alterne estratégias de bulkhead, ative/desative o split do HikariCP e injete lentidão de 6 s no parceiro ou pico de relatórios SQL.',
    controls: {
      bulkheadMode: {
        label: 'Modo Bulkhead HTTP',
        options: {
          'shared-pool': 'Pool Tomcat Único (200T)',
          'semaphore-bh': 'Bulkhead Semáforo (20 slots)',
          'threadpool-bh': 'Bulkhead Thread-Pool (20T + Fila)'
        }
      },
      dbPoolSplit: {
        label: 'Separar Pools HikariCP'
      },
      partnerSlow: {
        label: 'Parceiro Faturas Lento (6 s)'
      },
      reportSpike: {
        label: 'Pico de Relatórios SQL Admin'
      }
    },
    metricLabels: {
      'auth-checkout': 'AUTH & CHECKOUT',
      'invoice-pool': 'POOL FATURAS',
      'hikari-oltp': 'HIKARICP OLTP',
      'blast-radius': 'RAIO DE IMPACTO'
    },
    textMap: {
      // Exact metric values
      'STARVED · 503!': 'EXAURIDO · 503!',
      'DB TIMEOUT · 503': 'TIMEOUT DB · 503',
      '100% Healthy · 16 ms': '100% Saudável · 16 ms',
      '100% Healthy · 14 ms': '100% Saudável · 14 ms',
      '200/200 Flooded!': '200/200 Lotado!',
      '40/200 Shared': '40/200 Único',
      '20/20 + Q (429)': '20/20 + Fila (429)',
      '20/20 Shedding': '20/20 Rejeitando',
      '4/20 ThreadPool': '4/20 ThreadPool',
      '4/20 Semaphore': '4/20 Semáforo',
      '20/20 Starved!': '20/20 Exaurido!',
      '0/20 Idle (Blocked)': '0/20 Ocioso (Trav.)',
      '6/20 Shared': '6/20 Único',
      '5/20 Healthy': '5/20 Saudável',
      'Full JVM + DB Outage!': 'Queda Total JVM + DB!',
      'Full JVM Outage!': 'Queda Total da JVM!',
      'OLTP DB Starved!': 'DB OLTP Exaurido!',
      'Contained ✓': 'Contido ✓',
      'Exposed (No Fault)': 'Exposto (Sem Falha)',

      // Node labels
      Users: 'Usuários',
      'Tomcat\n200T': 'Tomcat\n200T',
      'Core Pool\n180T': 'Pool Core\n180T',
      'Core BH\n180 slots': 'BH Core\n180 slots',
      'PDF Pool\n20T + Q': 'Pool PDF\n20T + Fila',
      'PDF Sem.\n20 slots': 'Sem. PDF\n20 slots',
      'OLTP DB\n(20 conn)': 'DB OLTP\n(20 conn)',
      'Shared\nHikariCP': 'HikariCP\nÚnico',
      'Reports\n(4 conn)': 'Relat.\n(4 conn)',
      'Admin\nReports': 'Relat.\nAdmin',
      'Invoice\nPartner': 'Parceiro\nFaturas',

      // Node badges
      '503 Outage!': 'Queda 503!',
      'Checkout 503!': 'Checkout 503!',
      'Core 200 OK': 'Core 200 OK',
      '0 free threads!': '0 threads livres!',
      'no bulkhead': 'sem bulkhead',
      'DB conn wait!': 'espera conn DB!',
      '16 ms p95 ✓': '16 ms p95 ✓',
      '14 ms p95 ✓': '14 ms p95 ✓',
      '429 + TimeLimiter': '429 + TimeLimiter',
      '429 in <1 ms': '429 em <1 ms',
      'bounded queue': 'fila limitada',
      '0 ctx-switch': '0 troca ctx',
      '503 DB Timeout': '503 Timeout DB',
      'healthy · starved': 'saudável · parado',
      'Auth+Cart OK ✓': 'Auth+Cart OK ✓',
      'capped at 4': 'limite de 4',
      'holds 18/20!': 'prende 18/20!',
      'read replica': 'réplica leitura',
      'light SQL': 'SQL leve',
      '6,000 ms hang!': 'trava 6.000 ms!',
      '120 ms OK': '120 ms OK',

      // Node bottomPills
      'mixed + reports': 'misto + relat.',
      'mixed traffic': 'tráfego misto',
      'shared 200T pool': 'pool único 200T',
      'isolated pool': 'pool isolado',
      '180 permits': '180 permissões',
      'shedding excess': 'cortando excesso',
      '20 max slots': 'máx. 20 slots',
      'dedicated OLTP': 'OLTP dedicado',
      'shared DB pool': 'pool DB único',
      'isolated replica': 'réplica isolada',
      'uses shared DB': 'usa DB único',
      'floods 200T': 'lota 200T',
      'bounded to 20': 'limitado a 20',
      'healthy API': 'API saudável',

      // Node meter displays
      '20/20 full': '20/20 cheio',
      '4/20 used': '4/20 usados',
      '0/20 idle': '0/20 ocioso',
      '4/4 capped': '4/4 limite'
    }
  }
};
