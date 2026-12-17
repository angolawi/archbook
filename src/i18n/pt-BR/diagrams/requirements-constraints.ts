import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  sandbox: {
    hint: 'Altere o perfil de carga, consistência e picos para ver como os RNFs moldam a arquitetura.',
    controls: {
      workload: {
        label: 'Perfil de carga',
        options: {
          'read-heavy': 'Leitura intensa (100:1)',
          'write-heavy': 'Escrita intensa (Telemetria/Pedidos)',
          balanced: 'CRUD balanceado'
        }
      },
      strongConsistency: { label: 'Consistência forte' },
      flashBurst: { label: 'Picos de 10×' },
      tightLatency: { label: 'p95 < 50 ms' }
    },
    metricLabels: {
      shape: 'CARGA',
      consistency: 'CONSISTÊNCIA',
      p95: 'P95 EST.',
      parts: 'COMPONENTES'
    },
    textMap: {
      'Primary DB\n(Sync)': 'DB Primário\n(Sync)',
      'Primary DB': 'DB Primário',
      '10× burst traffic': 'pico de 10×',
      'steady traffic': 'tráfego estável',
      Users: 'Usuários',
      'Spring\nService': 'Serviço\nSpring',
      'ACID path': 'fluxo ACID',
      'strict serializable': 'serializável estrito',
      'source of truth': 'fonte da verdade',
      'Redis\nCache': 'Cache\nRedis',
      'short TTL / lock': 'TTL curto / lock',
      '94% read hits': '94% cache hits',
      'Kafka\nBuffer': 'Buffer\nKafka',
      'absorbs 10× spike': 'absorve pico 10×',
      'async writes': 'escritas assínc.',
      'Read\nReplica': 'Réplica\nLeitura',
      'scales reads': 'escala leituras',
      'read-heavy': 'leitura intensa',
      'write-heavy': 'escrita intensa',
      balanced: 'balanceada',
      strong: 'forte',
      ' nodes': ' nós',
      async: 'assínc.'
    }
  },
  steps: {
    1: {
      shortLabel: 'Prompt vago',
      title: '“Projete um sistema de reservas” não é uma especificação',
      summary: [
        'Sair desenhando Kubernetes, Kafka e Redis antes de esclarecer as restrições produz arquiteturas superdimensionadas ou erradas.',
        'Sem conhecer a proporção de leitura/escrita, regras de consistência e picos de tráfego, uma única API + DB pode ser ideal ou derreter no lançamento.'
      ],
      callout: {
        label: 'Armadilha de entrevista',
        text: 'Dedicar 3 minutos para esclarecer restrições economiza 30 minutos construindo a arquitetura errada.'
      },
      metrics: {
        scope: { label: 'ESCOPO', value: 'indefinido' },
        nfr: { label: 'RESTRIÇÕES', value: 'desconhecidas' },
        risk: { label: 'RISCO DE DESIGN', value: 'alto' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        app: { label: 'Servidor\nde App', badge: 'qual escala?' },
        'db-primary': { label: 'Banco de\nDados', badge: 'SQL ou NoSQL?' }
      }
    },
    2: {
      shortLabel: 'Escopo funcional',
      title: 'Feche o escopo funcional em 3 fluxos centrais',
      summary: [
        'Requisitos funcionais definem o que o sistema faz: atores, APIs essenciais e o que fica explicitamente fora do escopo.',
        'Focar em 3 fluxos concretos (Buscar horários, Reservar horário, Cancelar reserva) mantém o design objetivo e testável.'
      ],
      callout: {
        label: 'Hábito de entrevista',
        text: 'Declare os não-objetivos em voz alta ("deixando UI de cobrança e analytics admin fora da v1") e valide com o entrevistador.'
      },
      changes: [
        'Contrato de API concreto (3 fluxos centrais)',
        'Escopo: indefinido → MVP delimitado'
      ],
      metrics: {
        scope: { label: 'ESCOPO', value: '3 APIs centrais' },
        nfr: { label: 'RESTRIÇÕES', value: 'pendentes' },
        risk: { label: 'RISCO DE DESIGN', value: 'médio' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        app: { label: 'API de\nReservas', bottomPill: 'REST / JSON' },
        'db-primary': { label: 'Postgres' },
        'func-card': {
          label: 'Escopo Funcional',
          cardLines: [
            'GET  /slots?doctorId=…',
            'POST /reservations',
            'DEL  /reservations/{id}'
          ]
        }
      }
    },
    3: {
      shortLabel: 'Leitura intensa',
      title: 'RNF #1: A razão leitura/escrita define a camada de dados',
      summary: [
        'Requisitos não funcionais (RNFs) — escala, latência, consistência, disponibilidade — ditam as caixas reais no seu quadro.',
        'Um catálogo com leitura 100:1 pede imediatamente cache em Redis e réplicas de leitura; o Postgres sozinho engasgaria em consultas repetitivas.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Requisitos funcionais escolhem os endpoints; restrições não funcionais escolhem a arquitetura.'
      },
      changes: [
        'Cache de leitura Redis + Réplica de leitura assíncrona',
        'Suporta razão 100:1 de leitura com p95 de 25 ms'
      ],
      metrics: {
        scope: { label: 'LEITURA : ESCRITA', value: '100 : 1' },
        nfr: { label: 'META P95', value: '25 ms' },
        risk: { label: 'CARGA NO DB', value: 'baixa' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        app: { label: 'API de\nReservas' },
        cache: { label: 'Cache\nRedis', badge: '95% leituras' },
        'db-primary': { label: 'Primário' },
        'db-replica': { label: 'Réplica' }
      }
    },
    4: {
      shortLabel: 'ACID forte',
      title: 'RNF #2: Zero double-booking exige consistência forte',
      summary: [
        'Navegar por horários disponíveis tolera 3 segundos de defasagem no Redis, mas confirmar uma reserva não.',
        'A consistência forte roteia mutações direto ao banco primário com constraints únicas/de exclusão — trocando um pouco de latência de escrita por corretude.'
      ],
      callout: {
        label: 'Separe por fluxo',
        text: 'Nunca aplique um único modelo de consistência globalmente — mantenha consultas rápidas e eventuais, e blinde escritas de reserva com consistência forte.'
      },
      changes: [
        'Escritas de reserva ignoram cache → constraint estrita no primário'
      ],
      metrics: {
        scope: { label: 'FLUXO CONSULTA', value: 'eventual' },
        nfr: { label: 'FLUXO RESERVA', value: 'ACID forte' },
        risk: { label: 'DOUBLE-BOOK', value: '0%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        app: { label: 'API de\nReservas' },
        cache: { label: 'Cache\nRedis', badge: 'só consulta' },
        'db-primary': { label: 'Primário', badge: 'UNIQUE(slot_id)' }
      },
      edges: {
        'app-cache': 'leituras',
        'app-db': 'escritas ACID'
      }
    },
    5: {
      shortLabel: 'Pico de tráfego',
      title: 'RNF #3: Tráfego médio engana — dimensione para picos',
      summary: [
        'Venda de ingressos ou Pix em dia de pagamento não chegam de forma uniforme: 90% da carga diária pode cair em 60 segundos (10×–50× o QPS médio).',
        'Sem buffer de ingestão ou rate limiter, rajadas síncronas esgotam conexões do banco e derrubam requisições legítimas.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Sempre pergunte: “O tráfego é uniforme, diurno (pico de 2–3×) ou em rajadas (10×+)?”'
      },
      changes: [
        'Pico súbito de 10× no tráfego',
        'DB primário bate 100% de CPU e 18% de erros'
      ],
      metrics: {
        scope: { label: 'FATOR DE PICO', value: 'rajada 10×' },
        nfr: { label: 'CPU DO DB', value: '100%' },
        risk: { label: 'TAXA DE ERRO', value: '18%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'pico 10×!' },
        app: { label: 'API de\nReservas' },
        'db-primary': { label: 'Primário', badge: 'pool esgotado' }
      }
    },
    6: {
      shortLabel: 'Buffer assínc.',
      title: 'Desacople trabalho não crítico no Kafka',
      summary: [
        'Aceitar a requisição e enviar e-mails de confirmação, logs de auditoria e analytics não precisam terminar na mesma resposta HTTP.',
        'Amortecer efeitos colaterais no Kafka absorve picos com folga enquanto workers drenam em um ritmo estável que o Postgres suporta.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Pergunte quais efeitos colaterais precisam ser síncronos (usuário espera) versus assíncronos (eventuais em segundos).'
      },
      changes: [
        'Fila no Kafka absorve efeitos colaterais em rajada',
        'CPU do DB: 100% → 42%, erros → 0%'
      ],
      metrics: {
        scope: { label: 'FATOR DE PICO', value: '10× absorvido' },
        nfr: { label: 'CPU DO DB', value: '42%' },
        risk: { label: 'TAXA DE ERRO', value: '0%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'pico 10×' },
        app: { label: 'API de\nReservas' },
        queue: { label: 'Buffer\nKafka', badge: 'absorve pico' },
        'db-primary': { label: 'Primário' }
      },
      edges: {
        'q-db': 'dreno estável'
      }
    },
    7: {
      shortLabel: 'Durabilidade',
      title: 'RNF #4: Durabilidade, compliance e RPO/RTO',
      summary: [
        'Perder um incremento de visualizações é inofensivo; perder um débito financeiro confirmado ou prontuário médico é um incidente legal.',
        'Defina RPO (quanta perda de dados é tolerável — 0 s em pagamentos) e RTO (em quanto tempo recuperar) logo no início.'
      ],
      callout: {
        label: 'Baseline de perda zero',
        text: 'RPO = 0 exige replicação síncrona entre zonas de disponibilidade (AZs) e trilhas de auditoria append-only.'
      },
      changes: [
        'Réplica standby síncrona entre AZs (RPO = 0)'
      ],
      metrics: {
        scope: { label: 'RPO', value: '0 seg' },
        nfr: { label: 'RTO', value: '< 60 seg' },
        risk: { label: 'COMPLIANCE', value: 'audit log' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        app: { label: 'API de\nReservas' },
        'db-primary': { label: 'Primário\nAZ-1' },
        'db-replica': { label: 'Standby\nAZ-2', badge: 'sync RPO=0' }
      },
      edges: {
        'db-rep': 'WAL sínc.'
      }
    },
    8: {
      shortLabel: 'Checklist',
      title: 'O framework de 5 perguntas para requisitos em entrevistas',
      summary: [
        'Toda entrevista internacional de system design começa com os mesmos cinco pilares de esclarecimento antes de encostar na arquitetura.',
        'Anotar essas 5 linhas no canto superior do quadro ancora cada decisão de trade-off que vier depois.'
      ],
      callout: {
        label: 'Sinal de senioridade',
        text: 'Conecte cada caixa desenhada a uma restrição: “Estou adicionando Kafka aqui especificamente porque alinhamos picos de 10×.”'
      },
      metrics: {
        scope: { label: 'TEMPO ALOCADO', value: '3–5 min' },
        nfr: { label: 'CLAREZA', value: 'alinhada' },
        risk: { label: 'OVER-DESIGN', value: 'evitado' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        app: { label: 'Camada API' },
        'db-primary': { label: 'Camada Dados' },
        'five-q': {
          label: '5 Pilares para Alinhar',
          cardLines: [
            '1. Fluxos centrais + não-objetivos',
            '2. Escala: DAU, leitura/escrita, pico',
            '3. SLO de latência (p95 / p99)',
            '4. Consistência e durabilidade (RPO/RTO)',
            '5. Segurança, compliance, multi-região'
          ]
        }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Pratique: veja restrições moldarem a arquitetura',
      summary: [
        'Alterne acima entre Leitura Intensa e Escrita Intensa, Consistência Forte, Picos de 10× e SLOs rígidos de latência.',
        'Observe como cada restrição não funcional justifica adicionar — ou omitir — Redis, Kafka e réplicas de leitura.'
      ],
      callout: {
        label: 'Resumo',
        text: 'Nunca adicione infraestrutura por hábito. Todo componente precisa existir para atender uma restrição funcional ou não funcional concreta.'
      },
      metrics: {
        shape: { label: 'CARGA', value: 'leitura intensa' },
        consistency: { label: 'CONSISTÊNCIA', value: 'eventual' },
        p95: { label: 'P95 EST.', value: '28 ms' },
        parts: { label: 'COMPONENTES', value: '4 nós' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Clientes API' },
        app: { label: 'Serviço\nSpring' },
        cache: { label: 'Cache\nRedis' },
        queue: { label: 'Buffer\nKafka' },
        'db-primary': { label: 'DB Primário' }
      }
    }
  }
};
