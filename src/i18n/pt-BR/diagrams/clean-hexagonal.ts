import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Camadas clássicas',
      title: 'Camadas 3-tier clássicas colocam o banco no centro',
      summary: [
        'Em um app típico Controller → Service → JpaRepository, classes @Entity do Hibernate vazam direto para serviços e respostas REST.',
        'Toda regra de negócio passa a depender de lazy loading do JPA, schemas de banco e anotações do Spring — deixando refatorações dolorosas e testes unitários lentos.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Quando o schema do banco É o seu modelo de domínio, toda migração de tabela se propaga até a API HTTP.'
      },
      metrics: {
        purity: { label: 'CENTRO DE GRAV.', value: 'JPA / BD' },
        test: { label: 'VELOC. TESTE', value: 'boot de 4,2 s' }
      },
      nodes: {
        core: { badge: 'importa @Entity!' }
      },
      edges: {
        'in-c': 'depende →',
        'c-om': 'depende →'
      }
    },
    2: {
      shortLabel: 'Inverta a seta',
      title: 'A Regra da Dependência: toda seta aponta para dentro',
      summary: [
        'Arquitetura Hexagonal (Ports & Adapters) e Clean Architecture colocam lógica de domínio pura no centro, com zero imports de Spring, JPA ou Kafka.',
        'Adapters de infraestrutura ficam do lado de fora e dependem de interfaces (ports) definidas dentro do domínio.'
      ],
      changes: [
        'Núcleo de domínio isolado de Spring e JPA',
        'Seta de persistência invertida via port Repository'
      ],
      metrics: {
        purity: { label: 'IMPORTS DO CORE', value: 'Java puro' },
        test: { label: 'FLUXO DEPEND.', value: 'p/ dentro →' }
      },
      nodes: {
        'in-bot': { label: 'Adapter\nREST' },
        core: { label: 'Domínio &\nUse Cases', badge: '0 imports framework' },
        'out-mid': { label: 'Adapter\nJPA', badge: 'implementa port' }
      },
      edges: {
        'in-c': 'chama port in',
        'c-om': 'port out ← impl'
      }
    },
    3: {
      shortLabel: 'Ports de entrada',
      title: 'Adapters inbound (driving) acionam o mesmo use case',
      summary: [
        'Um port de entrada PlaceOrderUseCase não se importa se a chamada veio de REST, de um consumidor Kafka ou de um job worker do Camunda/Zeebe.',
        'Cada adapter inbound apenas traduz seu payload de transporte para um command record de domínio e invoca exatamente o mesmo use case.'
      ],
      changes: ['REST, Kafka e Zeebe compartilham 1 use case central'],
      metrics: {
        inb: { label: 'DRIVERS', value: '3 adapters' },
        purity: { label: 'DUPLICAÇÃO', value: '0%' }
      },
      nodes: {
        'in-top': { label: 'Consumer\nKafka' },
        core: { bottomPill: 'port de entrada' }
      }
    },
    4: {
      shortLabel: 'Ports de saída',
      title: 'Adapters outbound (driven) isolam BDs, Redis e parceiros',
      summary: [
        'Sempre que o domínio precisa de I/O externo, declara um port de saída estreito (OrderRepository, EventPublisher, PaymentPort).',
        'Postgres JPA, KafkaTemplate e clientes HTTP vivem em pacotes de adapter que mapeiam objetos de domínio para tabelas ou JSON.'
      ],
      metrics: {
        purity: { label: 'PORTS DE SAÍDA', value: '3 fronteiras' },
        swap: { label: 'TROCA ADAPTER', value: 'localizada' }
      },
      nodes: {
        core: { label: 'Núcleo do\nDomínio' },
        'out-top': { label: 'Adapter\nRedis' },
        'out-mid': { label: 'Adapter\nPostgres' },
        'out-bot': { label: 'Adapter\nKafka' }
      }
    },
    5: {
      shortLabel: 'Testes em 14 ms',
      title: 'Testes de domínio rápidos sem subir o Spring Boot',
      summary: [
        'Troque PostgresAdapter por um fake InMemoryOrderRepository de 20 linhas no JUnit 5 e teste 50 casos de borda em 14 milissegundos.',
        'Reserve os testes lentos com Testcontainers estritamente para verificar queries SQL, migrations e serialização Kafka nos adapters.'
      ],
      callout: {
        label: 'Ganho na pirâmide de testes',
        text: 'Centenas de testes de domínio puro de 10 ms + uma camada fina de testes de contrato de adapter com Testcontainers superam mocks frágeis de Mockito.'
      },
      changes: [
        'Adapter fake em memória para testes de domínio',
        'Suíte de testes unitários: 4,2 s → 14 ms'
      ],
      metrics: {
        test: { label: 'TESTES DOMÍNIO', value: '14 ms' },
        purity: { label: 'SPRING BOOT?', value: 'desnecessário' }
      },
      nodes: {
        'in-bot': { label: 'Teste\nJUnit 5', bottomPill: 'sem @SpringBootTest' },
        core: { label: 'Domínio &\nUse Cases' },
        'out-mid': { label: 'Fake em\nMemória', badge: 'execução 14 ms' }
      }
    },
    6: {
      shortLabel: 'Custo de mapeam.',
      title: 'O custo real: mapeamento DTO ↔ Domínio ↔ Entity',
      summary: [
        'Separação estrita significa converter JSON Request → Domain Command → Entidade de Domínio → JPA @Entity (e vice-versa).',
        'Para telas CRUD administrativas simples, esse boilerplate de mapeamento atrasa o time sem proteger nenhuma invariante real de negócio.'
      ],
      callout: {
        label: 'Regra pragmática',
        text: 'Use separação Hexagonal completa em domínios centrais ricos (pagamentos, agendamento, precificação); permita fatias CRUD leves para relatórios somente leitura ou telas admin.'
      },
      metrics: {
        purity: { label: 'DOMÍNIO CORE', value: 'Hexagonal' },
        swap: { label: 'CRUD SIMPLES', value: 'pragmático' }
      },
      nodes: {
        core: { label: 'Modelo de\nDomínio' },
        'map-card': {
          label: 'Onde Investir',
          cardLines: [
            'Invariantes core → Hexagonal total',
            'Projeções leitura → SQL direto',
            'CRUD admin → Fatia simples'
          ]
        }
      },
      edges: {
        'in-c': 'mapeia',
        'c-om': 'mapeia'
      }
    },
    7: {
      shortLabel: 'Transações',
      title: 'Onde deve ficar o @Transactional?',
      summary: [
        'Mantenha @Transactional na fronteira de aplicação/use-case (ou em um wrapper fino do Spring em volta do use case), nunca espalhado em adapters de repositório isolados.',
        'Isso garante que atualizações de estado do domínio e gravações na tabela outbox façam commit atomicamente na mesma transação de banco.'
      ],
      metrics: {
        purity: { label: 'LIMITE DE TX', value: 'use case' },
        swap: { label: 'ATOMICIDADE', value: 'BD + Outbox' }
      },
      nodes: {
        'in-bot': { label: 'Wrapper Tx\n(@Transactional)' },
        'out-mid': { label: 'BD Pedidos +\nOutbox', badge: '1 commit atômico' }
      }
    },
    8: {
      shortLabel: 'ArchUnit',
      title: 'Garanta fronteiras arquiteturais automaticamente no CI',
      summary: [
        'Slides envelhecem em semanas — codifique a regra de dependência em um teste ArchUnit ou Spring Modulith que quebra o build se `..domain..` importar `jakarta.persistence` ou `org.springframework.web`.',
        'Fitness functions automatizadas mantêm as fronteiras limpas mesmo em times grandes.'
      ],
      changes: ['Guarda ArchUnit no CI para o pacote ..domain..'],
      metrics: {
        purity: { label: 'VALIDADO NO CI', value: 'ArchUnit' },
        swap: { label: 'RISCO DE DESVIO', value: 'bloqueado' }
      },
      nodes: {
        core: { badge: 'ArchUnit validado ✓' }
      },
      edges: {
        'c-om': 'sem JPA no domínio'
      }
    },
    9: {
      shortLabel: 'Pacotes',
      title: 'Organize por feature/módulo primeiro, hexágono depois',
      summary: [
        'Empacote por capacidade de negócio (`orders/domain`, `orders/application`, `orders/adapter`) em vez de camadas horizontais globais (`controllers/`, `services/`, `repositories/`).',
        'Empacotamento por feature combina com Spring Modulith e torna trivial extrair um microsserviço no futuro.'
      ],
      metrics: {
        purity: { label: 'ESTRUTURA', value: 'por feature' },
        swap: { label: 'MODULITH', value: 'pronto' }
      },
      nodes: {
        pkg: {
          label: 'Hexágono por Feature',
          cardLines: [
            'orders/domain/      (puro)',
            'orders/application/ (ports)',
            'orders/adapter/in/  (REST/Kafka)',
            'orders/adapter/out/ (JPA/HTTP)'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: troque adapters Inbound e Outbound ao vivo',
      summary: [
        'Alterne o adapter driving entre REST, Kafka e Zeebe, troque Postgres por um Fake em Memória e ligue/desligue a Regra da Dependência.',
        'Note que o use case central não muda uma única linha, independentemente de como as requisições chegam ou onde o estado é persistido.'
      ],
      callout: {
        label: 'Resumo',
        text: 'Aponte todas as dependências para dentro · isole o domínio de JPA/HTTP · teste o core em milissegundos com fakes · valide regras com ArchUnit.'
      },
      metrics: {
        purity: { label: 'IMPORTS DO CORE', value: '0 framework' },
        test: { label: 'VELOC. TESTE', value: '1,4 s (Testcnt.)' },
        inb: { label: 'DRIVER', value: 'REST' },
        swap: { label: 'CUSTO DE TROCA', value: '1 adapter' }
      },
      nodes: {
        'in-bot': { bottomPill: 'adapter driving' },
        core: {
          label: 'Domínio &\nUse Cases',
          badge: 'núcleo Java 21 puro',
          bottomPill: 'ports in/out'
        },
        'out-mid': {
          label: 'Adapter JPA\nPostgres',
          badge: 'mapeia @Entity ↔ Domínio'
        },
        'out-bot': { label: 'Publicador\nKafka', badge: 'adapter driven' }
      },
      edges: {
        'in-c': 'port in',
        'c-om': 'port out',
        'c-ob': 'port evento'
      }
    }
  },
  sandbox: {
    hint: 'Troque drivers Inbound (REST/Kafka/Zeebe), substitua Postgres por um Fake em Memória ou quebre a Regra da Dependência.',
    controls: {
      inbound: {
        label: 'Adapter Inbound',
        options: {
          rest: 'REST Controller',
          kafka: 'Consumer Kafka',
          zeebe: 'Zeebe JobWorker'
        }
      },
      outbound: {
        label: 'Store Outbound',
        options: {
          postgres: 'Postgres JPA (Prod)',
          fake: 'Fake em Memória (Teste)'
        }
      },
      strictRule: { label: 'Aplicar Regra da Dependência' }
    },
    metricLabels: {
      purity: 'IMPORTS DO CORE',
      test: 'VELOC. TESTE',
      inb: 'DRIVER',
      swap: 'CUSTO DE TROCA'
    },
    textMap: {
      '4.2 s (Spring)': '4,2 s (Spring)',
      '14 ms (pure)': '14 ms (puro)',
      '1.4 s (Testcnt.)': '1,4 s (Testcnt.)',
      'Kafka\nConsumer': 'Consumer\nKafka',
      'In-Memory\nFake': 'Fake em\nMemória',
      '14 ms unit tests': 'testes unit. 14 ms',
      'Postgres\nJPA Adapter': 'Adapter JPA\nPostgres',
      'maps @Entity ↔ Domain': 'mapeia @Entity ↔ Domínio',
      'driving adapter': 'adapter driving',
      'Domain &\nUse Cases': 'Domínio &\nUse Cases',
      'pure Java 21 core': 'núcleo Java 21 puro',
      'leaks @Entity / HTTP!': 'vaza @Entity / HTTP!',
      'in/out ports': 'ports in/out',
      'Kafka\nPublisher': 'Publicador\nKafka',
      'driven adapter': 'adapter driven',
      'in port': 'port in',
      'out port': 'port out',
      'event port': 'port evento',
      'rewrite core': 'reescrever core'
    }
  }
};
