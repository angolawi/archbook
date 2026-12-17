import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: '1 modelo só',
      title: 'Um modelo “Customer” compartilhado colapsa sob 4 times',
      summary: [
        'Vendas, Cobrança, Envio e Suporte compartilham uma tabela Customer gigante com 80 colunas e definições conflitantes do que significa “ativo”.',
        'Cada migration de um time quebra os testes de outro — um único modelo unificado não consegue atender bem todos os departamentos.'
      ],
      callout: {
        label: 'Insight central de DDD',
        text: 'Palavras mudam de significado conforme o contexto: “Produto” no Catálogo (fotos, SEO) não é o mesmo “Produto” no Armazém (peso, corredor).'
      },
      metrics: {
        locks: { label: 'MODELOS', value: '1 tabela gigante' },
        autonomy: { label: 'ACOPLAMENTO', value: 'bloqueado' }
      },
      nodes: {
        'ctx-a': {
          label: 'Vendas +\nCobrança +\nEnvio',
          badge: 'Customer 80 cols!'
        },
        'db-a': {
          label: 'Banco\nMonólito'
        }
      }
    },
    2: {
      shortLabel: 'Bounded ctx',
      title: 'Desenhe Bounded Contexts explícitos com Linguagem Ubíqua',
      summary: [
        'Divida o domínio seguindo fronteiras de linguagem do negócio: Vendas é dono de Pedido e Preço; Cobrança de Fatura e Razão (Ledger); Envio de Pacote e Rota.',
        'Cada Bounded Context é dono do próprio schema, terminologia e invariantes — seja rodando como módulo no Spring Modulith ou como microsserviço.'
      ],
      changes: [
        'Separação dos Bounded Contexts de Vendas e Cobrança',
        'Cada contexto passa a ter linguagem e tabelas próprias'
      ],
      metrics: {
        locks: { label: 'CONTEXTOS', value: 'explícitos' },
        autonomy: { label: 'AUTONOMIA', value: 'alta' }
      },
      nodes: {
        'ctx-a': {
          label: 'Contexto\nVendas',
          badge: 'Pedido, Carrinho'
        },
        'db-a': {
          label: 'DB Vendas'
        },
        'ctx-b': {
          label: 'Contexto\nCobrança',
          badge: 'Fatura, Imposto'
        }
      }
    },
    3: {
      shortLabel: 'Value Objects',
      title: 'Substitua obsessão por primitivos por Value Objects imutáveis',
      summary: [
        'Passar BigDecimal amount e String currency soltos pelo código permite que bugs somem BRL com USD silenciosamente.',
        'Um Java record imutável `Money(long cents, Currency currency)` valida a compatibilidade de moeda em um único lugar e não tem identidade no banco.'
      ],
      metrics: {
        locks: { label: 'IDENTIDADE', value: 'por valor' },
        autonomy: { label: 'ESTADO INVÁLIDO', value: 'impossível' }
      },
      nodes: {
        'ctx-a': {
          label: 'Entidade\nOrder',
          bottomPill: 'identidade UUID'
        },
        'vo-card': {
          label: 'Entity vs Value Object',
          cardLines: [
            'Entity: Order (rastreia ID no tempo)',
            'Value Object: Money, CPF, Email',
            'Java records imutáveis → autovalidáveis'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Aggregate',
      title: 'Aggregates são fronteiras de consistência transacional',
      summary: [
        'Um Aggregate agrupa uma Aggregate Root (Order) e seus itens filhos (OrderLine) que precisam respeitar uma invariante estrita juntos (ex.: total ≤ limite de crédito).',
        'Código externo só pode alterar OrderLines através da raiz Order, que incrementa um lock otimista `@Version` no commit.'
      ],
      callout: {
        label: 'Regra de ouro',
        text: 'Uma transação deve modificar apenas UM Aggregate. Atualizações entre aggregates ocorrem de forma eventual via Domain Events.'
      },
      metrics: {
        locks: { label: 'CONSISTÊNCIA', value: '1 tx / agg' },
        autonomy: { label: 'PONTO ENTRADA', value: 'raiz Order' }
      },
      nodes: {
        users: { label: 'Clientes' },
        'ctx-a': {
          label: 'Raiz\nOrder',
          badge: 'protege invariantes',
          bottomPill: 'lock @Version'
        },
        'db-a': { label: 'DB Vendas' }
      }
    },
    5: {
      shortLabel: 'God aggregate',
      title: 'Aggregates gigantes causam forte contenção de locks',
      summary: [
        'Fazer de `Customer` a Aggregate Root segurando uma List<Order> de 10.000 pedidos trava o grafo inteiro do cliente sempre que qualquer pedido ou endereço muda.',
        'Requisições concorrentes colidem nos locks otimistas, forçando retries e derrubando a vazão de escrita.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Referencie outros aggregates por ID (`CustomerId`), nunca por grafos diretos `@OneToMany` do JPA.'
      },
      changes: [
        'Aggregate gigante Customer→Orders trava linhas quentes',
        'Conflitos de lock otimista saltam para 34%'
      ],
      metrics: {
        locks: { label: 'CONFLITOS LOCK', value: '34% retry!' },
        autonomy: { label: 'CPU DO BANCO', value: '94%' }
      },
      nodes: {
        users: { label: 'Clientes' },
        'ctx-a': {
          label: 'God Aggregate\nCustomer',
          badge: 'trava 10k linhas!'
        },
        'db-a': { label: 'DB Vendas' }
      }
    },
    6: {
      shortLabel: 'Agg. pequeno',
      title: 'Projete aggregates pequenos e referencie pares por ID',
      summary: [
        'Separe `Customer` e `Order` em Aggregates distintos; `Order` guarda apenas `CustomerId` (um Value Object tipado) junto com seus próprios itens.',
        'Atualizar o endereço do cliente nunca colide com a criação de um novo pedido — conflitos de lock caem abaixo de 1%.'
      ],
      changes: [
        'Order guarda CustomerId em vez do grafo completo de Customer',
        'Conflitos de lock: 34% → <1%'
      ],
      metrics: {
        locks: { label: 'CONFLITOS LOCK', value: '< 1%' },
        autonomy: { label: 'CPU DO BANCO', value: '32%' }
      },
      nodes: {
        users: { label: 'Clientes' },
        'ctx-a': {
          label: 'Aggregate\nOrder',
          badge: 'guarda CustomerId'
        },
        'db-a': { label: 'DB Vendas' }
      }
    },
    7: {
      shortLabel: 'Domain Events',
      title: 'Integre Bounded Contexts via Domain Events',
      summary: [
        'Quando Vendas commita um Order, emite um Domain Event imutável no passado (`OrderPlaced`) via Transactional Outbox para o Kafka.',
        'Cobrança assina o evento e cria sua própria Fatura de forma assíncrona — zero tabelas compartilhadas e zero acoplamento síncrono.'
      ],
      changes: ['Evento OrderPlaced conecta Vendas → Cobrança'],
      metrics: {
        coupling: { label: 'INTEGRAÇÃO', value: 'Domain Events' },
        autonomy: { label: 'TABELAS COMP.', value: '0' }
      },
      nodes: {
        'ctx-a': { label: 'Contexto\nVendas' },
        kafka: { label: 'Eventos\nKafka', badge: 'OrderPlaced' },
        'ctx-b': { label: 'Contexto\nCobrança', badge: 'cria Fatura' }
      }
    },
    8: {
      shortLabel: 'Escudo ACL',
      title: 'Proteja seu domínio com uma Anti-Corruption Layer (ACL)',
      summary: [
        'Integrar com um ERP legado bagunçado ou protocolo bancário externo pode contaminar seu domínio limpo com códigos crípticos como `STATUS_X9`.',
        'Uma Anti-Corruption Layer traduz schemas externos para sua Linguagem Ubíqua na fronteira, impedindo que mudanças legadas vazem para dentro.'
      ],
      changes: ['Anti-Corruption Layer traduz o ERP legado'],
      metrics: {
        acl: { label: 'VAZAMENTO LEG.', value: 'bloqueado' },
        autonomy: { label: 'MODELO CORE', value: 'limpo' }
      },
      nodes: {
        'ctx-b': { label: 'Contexto\nCobrança' },
        acl: { label: 'Tradutor\nACL', badge: 'protege o core' },
        legacy: { label: 'ERP\nLegado', badge: 'XML críptico' }
      }
    },
    9: {
      shortLabel: 'Subdomínios',
      title: 'Concentre o esforço de DDD no seu Core Subdomain',
      summary: [
        'Nem todo módulo merece DDD tático rico. Invista modelagem profunda no seu Core Subdomain (vantagem competitiva, como liquidação Pix ou motor de precificação).',
        'Compre ou use SaaS pronto para Generic Subdomains (Auth0/Keycloak, Stripe, SendGrid) e mantenha Supporting Subdomains simples.'
      ],
      metrics: {
        locks: { label: 'CORE', value: 'DDD rico' },
        acl: { label: 'GENÉRICO', value: 'comprar / SaaS' }
      },
      nodes: {
        'ctx-a': {
          label: 'Domínio\nCore',
          badge: 'investimento DDD'
        },
        'sub-card': {
          label: 'Mapa de DDD Estratégico',
          cardLines: [
            'Core:       aggregates ricos + Hex',
            'Suporte:    CRUD simples e limpo',
            'Genérico:   SaaS (Auth/E-mail)'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: teste tamanho do Aggregate, Eventos e ACL',
      summary: [
        'Alterne acima entre Aggregates Pequenos e um God Aggregate Customer, mude entre Domain Events e Banco Compartilhado e ligue/desligue a Anti-Corruption Layer.',
        'Veja como aggregates bem dimensionados eliminam conflitos de lock enquanto eventos e ACLs mantêm os times entregando com independência.'
      ],
      callout: {
        label: 'Resumo',
        text: 'Desenhe Bounded Contexts · mantenha Aggregates pequenos (1 tx por aggregate) · referencie pares por ID · conecte contextos via Domain Events · isole legado atrás de uma ACL.'
      },
      metrics: {
        locks: { label: 'CONFLITOS LOCK', value: '< 1%' },
        coupling: { label: 'ELO CONTEXTOS', value: 'eventos' },
        acl: { label: 'MUDANÇA LEGADO', value: 'isolada' },
        autonomy: { label: 'AUTONOMIA', value: 'alta' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Escritas concorrentes' },
        'ctx-a': {
          label: 'Aggregate\nOrder',
          badge: 'fronteira enxuta',
          bottomPill: 'Contexto Vendas'
        },
        'db-a': { label: 'DB Vendas' },
        kafka: { label: 'Domain\nEvents', badge: 'OrderPlaced' },
        'ctx-b': { label: 'Contexto\nCobrança', badge: 'modelo limpo' },
        acl: { label: 'Tradutor\nACL', badge: 'protege o core' }
      }
    }
  },
  sandbox: {
    hint: 'Compare God Aggregates vs Aggregates Pequenos, Banco Compartilhado vs Domain Events e proteção com Anti-Corruption Layer.',
    controls: {
      aggregateSize: {
        label: 'Tamanho do Aggregate',
        options: {
          small: 'Aggregate Enxuto (Invariante)',
          god: 'God Aggregate (Customer→Tudo)'
        }
      },
      eventIntegration: {
        label: 'Domain Events (vs Banco Compartilhado)'
      },
      aclEnabled: {
        label: 'Anti-Corruption Layer (ACL)'
      }
    },
    metricLabels: {
      locks: 'CONFLITOS LOCK',
      coupling: 'ELO CONTEXTOS',
      acl: 'MUDANÇA LEGADO',
      autonomy: 'AUTONOMIA'
    },
    textMap: {
      Users: 'Usuários',
      'Concurrent writes': 'Escritas concorrentes',
      'God Customer\nAggregate': 'God Aggregate\nCustomer',
      'Order\nAggregate': 'Aggregate\nOrder',
      'locks Orders+Cart+Profile!': 'trava Pedidos+Carr.+Perfil!',
      'small invariant boundary': 'fronteira enxuta',
      'Sales Context': 'Contexto Vendas',
      'Sales DB': 'DB Vendas',
      'Billing\nContext': 'Contexto\nCobrança',
      'leaks legacy ERP!': 'vaza ERP legado!',
      'clean model': 'modelo limpo',
      'ACL\nTranslator': 'Tradutor\nACL',
      'shields core': 'protege o core',
      'shared table!': 'tabela compartilhada!',
      events: 'eventos',
      'shared DB': 'DB compartilhado',
      isolated: 'isolada',
      'breaks core!': 'quebra o core!',
      high: 'alta',
      low: 'baixa'
    }
  }
};
