import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Serviço Deus',
      title: 'O God Service de 1.500 linhas no Spring Boot',
      summary: [
        'O OrderService valida carrinhos, calcula impostos, chama Stripe e Pix, gera PDFs, grava entidades JPA e envia e-mails — tudo em uma única classe @Service.',
        'Todos os times mexem no mesmo arquivo, PRs conflitam diariamente e um ajuste fiscal acaba quebrando os e-mails de nota fiscal.'
      ],
      callout: {
        label: 'Atenção',
        text: 'SRP não significa "uma classe faz uma linha de código" — significa que um módulo deve ter um único motivo coeso para mudar (um único ator).'
      },
      metrics: {
        blast: { label: 'RAIO DE IMPACTO', value: 'serviço inteiro' },
        test: { label: 'BOOT DO TESTE', value: '4,1 s' },
        coupling: { label: 'ACOPLAMENTO', value: 'emaranhado' }
      },
      nodes: {
        god: {
          label: 'OrderService\n(1.500 LOC)',
          badge: '6 atores distintos!'
        }
      }
    },
    2: {
      shortLabel: 'Separação SRP',
      title: 'S — Separe por ator e motivo de mudança (SRP)',
      summary: [
        'Separe OrderPlacement (time de checkout), TaxCalculator (time financeiro) e InvoiceMailer (time de comunicação) em colaboradores focados.',
        'Agora uma mudança de regra fiscal altera uma única classe pequena, com zero risco de quebrar templates de e-mail ou publicadores Kafka.'
      ],
      changes: [
        'Serviços de domínio focados por ator de negócio',
        'Raio de impacto: serviço inteiro → 1 unidade de domínio'
      ],
      metrics: {
        blast: { label: 'RAIO DE IMPACTO', value: '1 ator' },
        test: { label: 'CONFLITOS', value: 'raros' },
        coupling: { label: 'COESÃO', value: 'alta' }
      },
      nodes: {
        god: { label: 'Fluxo de\nCheckout' },
        tax: { label: 'Política\nFiscal', badge: 'time financeiro' },
        db: { label: 'BD Pedidos' },
        mail: { label: 'Eventos de\nFatura', badge: 'time de comms' }
      }
    },
    3: {
      shortLabel: 'Dor do OCP',
      title: 'Um switch crescente viola o Open/Closed (OCP)',
      summary: [
        'Toda vez que produto adiciona um novo meio de pagamento (Cartão → Pix → Boleto → Apple Pay), devs reabrem o CheckoutFlow e editam o mesmo switch de 200 linhas.',
        'Reabrir código de checkout já validado em produção a cada nova integração convida regressões nos meios de pagamento existentes.'
      ],
      metrics: {
        blast: { label: 'NOVO MEIO', value: 'edita o core' },
        test: { label: 'RISCO REGRESSÃO', value: 'alto' }
      },
      nodes: {
        god: { label: 'Switch de\nPagamento' },
        b: { label: 'API Pix' }
      }
    },
    4: {
      shortLabel: 'Plugin OCP',
      title: 'O — Estenda com beans Strategy injetados pelo Spring (OCP)',
      summary: [
        'Defina uma interface PaymentRail e deixe o Spring injetar List<PaymentRail> automaticamente em um mapa indexado por PaymentMethod.',
        'Adicionar Apple Pay passa a ser criar uma nova classe @Component — zero edições no CheckoutFlow.'
      ],
      callout: {
        label: 'Idioma Spring Boot',
        text: 'Injetar List<PaymentRail> pelo construtor registra todas as implementações automaticamente — sem precisar de switch manual em factory.'
      },
      changes: [
        'Port PaymentRail + registro automático de beans Spring',
        'Adicionar um meio de pagamento altera 0 linhas no checkout'
      ],
      metrics: {
        blast: { label: 'NOVO MEIO', value: '+1 nova classe' },
        test: { label: 'EDIÇÕES NO CORE', value: '0 linhas' }
      },
      nodes: {
        god: { label: 'Registro\nde Meios', bottomPill: 'Map<Method, Rail>' },
        c: { badge: 'novo @Component' }
      }
    },
    5: {
      shortLabel: 'Armadilha LSP',
      title: 'L — Substituição quebrada explode em runtime (LSP)',
      summary: [
        'BoletoRail implementa PaymentRail, mas lança UnsupportedOperationException em refund() porque boletos não permitem estorno instantâneo.',
        'Chamadores que confiam no contrato de PaymentRail quebram em produção — ou espalham checagens feias de instanceof pelo código.'
      ],
      callout: {
        label: 'Teste de cheiro LSP',
        text: 'Qualquer UnsupportedOperationException ou instanceof no chamador sinaliza um contrato de subtipo quebrado.'
      },
      metrics: {
        blast: { label: 'CONTRATO', value: 'quebrado (LSP)' },
        test: { label: 'RUNTIME', value: 'UnsupportedOp!' }
      },
      nodes: {
        god: { label: 'Worker de\nEstorno' },
        b: { badge: 'lança UnsupportedOp!' }
      }
    },
    6: {
      shortLabel: 'Separação ISP',
      title: 'I — Quebre interfaces gordas em ports de capacidade (ISP)',
      summary: [
        'Divida PaymentRail em Chargeable (implementada por Cartão, Pix e Boleto) e InstantRefundable (implementada apenas por Cartão e Pix).',
        'Agora o compilador Java garante quem suporta estorno instantâneo — zero surpresas em runtime e mocks minúsculos nos testes.'
      ],
      changes: [
        'Ports separados: Chargeable e InstantRefundable',
        'Estornos inválidos rejeitados em tempo de compilação'
      ],
      metrics: {
        blast: { label: 'CONTRATO', value: 'type-safe' },
        test: { label: 'LSP + ISP', value: 'atendidos' }
      },
      nodes: {
        god: { label: 'Ports\nEstreitos', bottomPill: 'Chargeable | Refundable' },
        a: { label: 'Cartão + Pix', badge: 'Cobrar + Estornar' },
        b: { badge: 'Só Chargeable' }
      }
    },
    7: {
      shortLabel: 'Dor do DIP',
      title: 'Lógica de domínio acoplada diretamente a JPA e clientes HTTP',
      summary: [
        'Quando CheckoutService importa JpaOrderEntity e StripeHttpClient diretamente, testar uma regra de desconto exige subir Spring + Testcontainers Postgres (4 segundos por teste).',
        'Atualizar o Hibernate ou trocar de gateway de pagamento força alterações espalhadas na lógica central de negócio.'
      ],
      metrics: {
        test: { label: 'TESTE UNITÁRIO', value: 'boot de 4,0 s' },
        coupling: { label: 'IMPORTS DOMÍNIO', value: 'JPA + HTTP' }
      },
      nodes: {
        god: { label: 'Domínio\nCheckout', badge: 'importa Hibernate!' },
        ext: { label: 'SDK Stripe' }
      },
      edges: {
        'g-db': 'import direto',
        'g-ext': 'import direto'
      }
    },
    8: {
      shortLabel: 'Inversão DIP',
      title: 'D — Inverta dependências com ports do domínio (DIP)',
      summary: [
        'CheckoutDomain define as interfaces OrderStore e PaymentGateway de que precisa; os adapters de infraestrutura implementam esses ports apontando para dentro.',
        'Agora os testes unitários rodam em Java puro em 18 ms com um fake em memória — enquanto o Spring conecta Postgres e Stripe em produção.'
      ],
      changes: [
        'Ports pertencentes ao domínio (OrderStore, PaymentGateway)',
        'Tempo de teste unitário: 4,0 s → 18 ms'
      ],
      metrics: {
        test: { label: 'TESTE UNITÁRIO', value: '18 ms' },
        coupling: { label: 'IMPORTS DOMÍNIO', value: 'Java puro' }
      },
      nodes: {
        god: { label: 'Domínio\nCheckout', badge: 'Java 21 puro' },
        port: { label: 'Ports do\nDomínio' },
        db: { label: 'Adapter\nPostgres' },
        fake: { label: 'Fake em\nMemória', badge: 'testes em 18 ms' }
      },
      edges: {
        'p-db': 'prod',
        'p-f': 'teste'
      }
    },
    9: {
      shortLabel: 'Pragmatismo',
      title: 'Quando NÃO abstrair demais com interfaces',
      summary: [
        'Criar uma interface IUserService com uma única UserServiceImpl só por cerimônia adiciona indireção sem trazer flexibilidade.',
        'Introduza ports em fronteiras arquiteturais reais: I/O externo (BD, Kafka, parceiros HTTP), políticas de negócio variáveis (preço/meios de pagamento) e fronteiras entre times.'
      ],
      callout: {
        label: 'Regra prática',
        text: 'Abstraia em fronteiras de I/O e pontos reais de variação; mantenha helpers internos de domínio puro concretos e simples.'
      },
      metrics: {
        blast: { label: 'PORTS EM', value: 'I/O + políticas' },
        coupling: { label: 'BOILERPLATE', value: 'mínimo' }
      },
      nodes: {
        god: { label: 'Núcleo do\nDomínio', bottomPill: 'helpers concretos' },
        port: { label: 'Ports de\nBorda I/O', badge: 'BD / Kafka / HTTP' },
        rule: {
          label: 'Onde SOLID Compensa',
          cardLines: [
            '✓ HTTP externo / BD / Kafka',
            '✓ Meios plugáveis e regras fiscais',
            '✗ Interfaces 1-para-1 de DTO CRUD'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: alterne princípios SOLID e veja o raio de impacto',
      summary: [
        'Ligue ou desligue SRP, OCP, ISP e DIP acima para comparar um God Service emaranhado com um módulo Spring Boot limpo e testável.',
        'Observe como o DIP destrava testes unitários de 18 ms enquanto OCP + ISP eliminam blocos switch frágeis e exceções em runtime.'
      ],
      callout: {
        label: 'Resumo',
        text: 'SRP por ator · OCP com strategy beans no Spring · LSP honre contratos · ISP ports estreitos · DIP inverta dependências de I/O.'
      },
      metrics: {
        blast: { label: 'RAIO DE IMPACTO', value: '1 classe' },
        test: { label: 'TESTE UNITÁRIO', value: '18 ms' },
        coupling: { label: 'ACOPLAMENTO', value: 'baixo' },
        rules: { label: 'SOLID ATIVO', value: '4 / 4' }
      },
      nodes: {
        caller: { label: 'REST / Testes', bottomPill: 'teste unit.: 18 ms' },
        god: {
          label: 'UseCase\nCheckout',
          badge: 'núcleo coeso',
          bottomPill: 'depende de ports'
        },
        port: { label: 'Ports\nEstreitos', badge: 'fronteira ISP + DIP' },
        'rail-a': { label: 'Strategy\nPix', badge: 'bean plugável' },
        'rail-b': { label: 'Adapter\nPostgres' },
        'rail-c': { label: 'Listener\nAuditoria' }
      }
    }
  },
  sandbox: {
    hint: 'Ative ou desative SRP, OCP, ISP e DIP individualmente para ver como cada princípio reduz o raio de impacto e acelera os testes.',
    controls: {
      srp: { label: 'Divisão SRP' },
      ocp: { label: 'Strategies OCP' },
      isp: { label: 'Ports Estreitos ISP' },
      dip: { label: 'Inversão DIP' }
    },
    metricLabels: {
      blast: 'RAIO DE IMPACTO',
      test: 'TESTE UNITÁRIO',
      coupling: 'ACOPLAMENTO',
      rules: 'SOLID ATIVO'
    },
    textMap: {
      'whole service': 'serviço inteiro',
      'checkout if/else': 'if/else checkout',
      '1 class': '1 classe',
      loose: 'baixo',
      moderate: 'moderado',
      tight: 'forte',
      '3.8 s': '3,8 s',
      'REST / Tests': 'REST / Testes',
      'unit test: 18 ms': 'teste unit.: 18 ms',
      'Spring boot: 3.8 s': 'Spring boot: 3,8 s',
      'Checkout\nUseCase': 'UseCase\nCheckout',
      '1,400 lines · 6 actors': '1.400 linhas · 6 atores',
      'edit switch on new rail': 'edita switch p/ novo meio',
      'cohesive core': 'núcleo coeso',
      'depends on ports': 'depende de ports',
      'imports JPA + Stripe': 'importa JPA + Stripe',
      'Narrow\nPorts': 'Ports\nEstreitos',
      'Fat\nInterface': 'Interface\nGorda',
      'ISP + DIP boundary': 'fronteira ISP + DIP',
      '18 unused methods': '18 métodos sem uso',
      'Pix\nStrategy': 'Strategy\nPix',
      'Hardcoded\nPayments': 'Pagamentos\nFixos',
      'plugin bean': 'bean plugável',
      'if/else branch': 'ramo if/else',
      'Postgres\nAdapter': 'Adapter\nPostgres',
      'JpaRepo\nDirect': 'JpaRepo\nDireto',
      'Audit\nListener': 'Listener\nAuditoria',
      'Inline\nEmail+PDF': 'Inline\nE-mail+PDF'
    }
  }
};
