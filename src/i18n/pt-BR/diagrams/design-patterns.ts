import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Código misturado',
      title: 'Regras de negócio misturadas com retries, logs e notificações',
      summary: [
        'Um único método de pagamento mistura assinatura do Pix, loops de retry, timers do Micrometer, alertas de fraude e e-mails de recibo em blocos try/catch aninhados.',
        'Você não consegue reutilizar a política de retry para Boleto nem testar o cálculo de taxas sem mockar cinco subsistemas sem relação.'
      ],
      metrics: {
        lat: { label: 'PREOCUPAÇÕES', value: '5 misturadas' },
        ext: { label: 'REUSO', value: 'copiar e colar' }
      },
      nodes: {
        decorator: {
          label: 'Método\nMonólito',
          badge: 'if/else + retry + e-mail'
        }
      }
    },
    2: {
      shortLabel: 'Strategy',
      title: 'Strategy troca algoritmos sem tocar nos chamadores',
      summary: [
        'Extraia cada meio de pagamento (PixStrategy, CardStrategy, BoletoStrategy) atrás de uma interface comum PaymentGateway.',
        'O orquestrador de checkout invoca gateway.charge(cmd) de forma uniforme — cada strategy encapsula seu próprio protocolo, assinatura e cálculo de tarifa.'
      ],
      changes: ['Strategies intercambiáveis de PaymentGateway'],
      metrics: {
        lat: { label: 'PADRÃO', value: 'Strategy' },
        ext: { label: 'CONDICIONAIS', value: 'eliminadas' }
      },
      nodes: {
        decorator: { label: 'Interface\nGateway' },
        'strat-a': { label: 'Strategy\nPix' },
        'strat-b': { label: 'Strategy\nCartão' }
      }
    },
    3: {
      shortLabel: 'Factory',
      title: 'Factory centraliza a seleção e a construção',
      summary: [
        'Uma PaymentGatewayFactory mapeia metadados em runtime (país, moeda, método) para o bean Strategy correto.',
        'Chamadores nunca inspecionam configurações de ambiente nem chamam new PixStrategy(...) — as regras de seleção ficam em uma única classe testável.'
      ],
      changes: ['Factory resolve método + moeda → Strategy'],
      metrics: {
        lat: { label: 'PADRÃO', value: 'Factory' },
        ext: { label: 'CRIAÇÃO', value: 'centralizada' }
      },
      nodes: {
        factory: { label: 'Factory\nde Meios', badge: 'seleciona bean' },
        'strat-a': { label: 'Strategy\nPix' },
        'strat-b': { label: 'Strategy\nCartão' }
      }
    },
    4: {
      shortLabel: 'Herança',
      title: 'Por que herança para recursos transversais explode',
      summary: [
        'Precisa de gateways Pix, Cartão e Boleto com Retry + Métricas + Auditoria? A herança explode em 2³ × 3 = 24 subclasses rígidas como RetryingTimedPixGateway.',
        'Precisamos compor middlewares transversais dinamicamente, sem criar hierarquias de subclasses.'
      ],
      callout: {
        label: 'Composição sobre herança',
        text: 'Sempre que recursos se combinam de forma independente (logging × retries × cache × métricas), herança gera explosão combinatória.'
      },
      metrics: {
        lat: { label: 'SUBCLASSES', value: '24 classes!' },
        ext: { label: 'MANUTENÇÃO', value: 'frágil' }
      },
      nodes: {
        decorator: { badge: 'explosão de classes' },
        'exp-card': { label: 'Explosão de Herança' }
      }
    },
    5: {
      shortLabel: 'Decorator',
      title: 'Decorator empilha comportamento transversal de forma limpa',
      summary: [
        'Um Decorator implementa exatamente a mesma interface PaymentGateway e envolve outro PaymentGateway por dentro.',
        'Empilhe MetricsDecorator(RetryDecorator(PixStrategy)) para adicionar telemetria e resiliência a qualquer meio sem alterar PixStrategy.'
      ],
      changes: [
        'Decorators componíveis de Métricas + Retry',
        '24 subclasses reduzidas a 2 wrappers reutilizáveis'
      ],
      metrics: {
        lat: { label: 'PADRÃO', value: 'Decorator' },
        dec: { label: 'WRAPPERS', value: '2 reutilizáveis' }
      },
      nodes: {
        factory: { label: 'Decorator\nMétricas' },
        decorator: { label: 'Decorator\nRetry' },
        'strat-a': { label: 'Strategy\nPix', badge: 'lógica pura do meio' }
      }
    },
    6: {
      shortLabel: 'Adapter',
      title: 'Adapter traduz SDKs confusos de parceiros para o seu domínio',
      summary: [
        'APIs de terceiros falam XML, snake_case e códigos de erro proprietários. Um Adapter envolve o SDK do fornecedor e implementa sua interface limpa PaymentGateway.',
        'Se o parceiro mudar nomes de campos na v2, apenas o Adapter muda — seu domínio continua intacto.'
      ],
      metrics: {
        lat: { label: 'PADRÃO', value: 'Adapter' },
        ext: { label: 'VAZAMENTO SDK', value: '0%' }
      },
      nodes: {
        decorator: { label: 'Núcleo do\nDomínio' },
        'strat-a': { label: 'Adapter\nAPI Banco', badge: 'traduz ISO20022' },
        'strat-b': { label: 'XML Legado\ndo Banco' }
      }
    },
    7: {
      shortLabel: 'Observer',
      title: 'Observer & Domain Events desacoplam ações pós-pagamento',
      summary: [
        'Em vez de o Checkout chamar ReceiptMailer, LoyaltyService e FraudAnalytics diretamente, ele publica um único evento PaymentApproved.',
        'ApplicationEventPublisher do Spring (in-process) ou Kafka (entre serviços) faz fan-out para assinantes sem que o Checkout saiba quem está ouvindo.'
      ],
      changes: [
        'Fan-out com Observer / Domain Events',
        'Zero acoplamento direto a listeners downstream'
      ],
      metrics: {
        lat: { label: 'PADRÃO', value: 'Observer' },
        obs: { label: 'LISTENERS', value: 'desacoplados' }
      },
      nodes: {
        decorator: { label: 'Serviço\nPagamentos' },
        observer: { label: 'Publicador\nde Eventos' },
        'strat-a': { label: 'Recibos' },
        'strat-b': { label: 'Fidelidade' }
      }
    },
    8: {
      shortLabel: 'Chain',
      title: 'Chain of Responsibility move filtros HTTP e validadores',
      summary: [
        'Filtros do Spring Security e pipelines antifraude encadeiam handlers independentes: AuthCheck → RateLimit → FraudScore → Charge.',
        'Qualquer etapa pode interromper o fluxo cedo com 401/403/429 sem que os passos seguintes cheguem a executar.'
      ],
      metrics: {
        lat: { label: 'PADRÃO', value: 'Chain' },
        ext: { label: 'CURTO-CIRCUITO', value: 'falha rápida' }
      },
      nodes: {
        client: { label: 'Requisição' },
        factory: { label: 'Filtro\nAuth' },
        decorator: { label: 'Checagem\nFraude' },
        'strat-b': { label: 'Handler\nCobrança' }
      }
    },
    9: {
      shortLabel: 'Java 21',
      title: 'Java moderno substitui padrões verbosos por records e sealed types',
      summary: [
        'Você raramente precisa de hierarquias Visitor verbosas ou Builders repetitivos no Java 21: sealed interfaces + switch com pattern matching dão checagem exaustiva em compilação.',
        'Use padrões clássicos do GoF onde polimorfismo em runtime e composição no Spring realmente brilham — nunca por nostalgia.'
      ],
      metrics: {
        lat: { label: 'JAVA 21', value: 'sealed + record' },
        ext: { label: 'EXAUSTIVO', value: 'checagem compil.' }
      },
      nodes: {
        decorator: { label: 'Modelo de\nDomínio' },
        j21: {
          label: 'Mapa de Padrões Java Moderno',
          cardLines: [
            'Strategy   → beans @Component',
            'Decorator  → Resilience4j / AOP',
            'Visitor    → sealed switch',
            'Observer   → @EventListener / Kafka'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: componha Strategy, Decorators e eventos Observer',
      summary: [
        'Alterne entre as strategies Pix, Cartão e Boleto, ligue ou desligue os decorators de Retry e Métricas e troque eventos Observer entre Kafka assíncrono e hooks síncronos bloqueantes.',
        'Veja como a composição limpa mantém o fluxo central de checkout intacto enquanto altera latência e resiliência.'
      ],
      callout: {
        label: 'Resumo',
        text: 'Strategy troca algoritmos · Factory seleciona · Decorator empilha resiliência/telemetria · Adapter isola SDKs · Observer desacopla efeitos colaterais.'
      },
      metrics: {
        lat: { label: 'P95 TOTAL', value: '41 ms' },
        dec: { label: 'DECORATORS', value: '2 camadas' },
        obs: { label: 'EFEITOS COLAT.', value: 'desacoplados' },
        ext: { label: 'EXTENSIBILIDADE', value: 'plugável' }
      },
      nodes: {
        client: { bottomPill: 'meio: PIX' },
        factory: { label: 'Factory\nde Meios', bottomPill: 'escolhe pix' },
        decorator: { label: 'Pilha de\nDecorators', badge: 'Retry + Métricas' },
        'strat-a': { label: 'Strategy\nPix', badge: 'ativo (35 ms)' },
        'strat-b': { label: 'Strategy\nCartão' },
        observer: { label: 'Eventos de\nDomínio', badge: 'Observer + Kafka' }
      }
    }
  },
  sandbox: {
    hint: 'Troque a Strategy de pagamento, empilhe Decorators de Retry/Métricas e alterne eventos Observer no Kafka.',
    controls: {
      rail: {
        label: 'Meio (Strategy)',
        options: {
          pix: 'Pix (Instantâneo 35 ms)',
          card: 'Cartão de Crédito (120 ms)',
          boleto: 'Boleto (65 ms)'
        }
      },
      retryDecorator: { label: 'Decorator Retry' },
      metricsDecorator: { label: 'Decorator Métricas' },
      observerEvents: { label: 'Observer / Eventos' }
    },
    metricLabels: {
      lat: 'P95 TOTAL',
      dec: 'DECORATORS',
      obs: 'EFEITOS COLAT.',
      ext: 'EXTENSIBILIDADE'
    },
    textMap: {
      'rail: PIX': 'meio: PIX',
      'rail: CARD': 'meio: CARTÃO',
      'rail: BOLETO': 'meio: BOLETO',
      'Rail\nFactory': 'Factory\nde Meios',
      'picks pix': 'escolhe pix',
      'picks card': 'escolhe cartão',
      'picks boleto': 'escolhe boleto',
      'Decorator\nStack': 'Pilha de\nDecorators',
      'Direct\nCall': 'Chamada\nDireta',
      'Retry + Metrics': 'Retry + Métricas',
      Metrics: 'Métricas',
      'no resilience wrap': 'sem wrapper resiliência',
      'Pix\nStrategy': 'Strategy\nPix',
      'Boleto\nStrategy': 'Strategy\nBoleto',
      'Card\nStrategy': 'Strategy\nCartão',
      'active (35 ms)': 'ativo (35 ms)',
      'active (120 ms)': 'ativo (120 ms)',
      'active (65 ms)': 'ativo (65 ms)',
      'Domain\nEvents': 'Eventos de\nDomínio',
      'Sync\nHooks': 'Hooks\nSíncronos',
      '+85 ms blocking': '+85 ms bloqueando',
      '0 layers': '0 camadas',
      '1 layers': '1 camada',
      '2 layers': '2 camadas',
      decoupled: 'desacoplados',
      'sync coupled': 'acoplado sínc.',
      pluggable: 'plugável'
    }
  }
};
