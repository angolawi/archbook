import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Aggregates Pequenos (Referência por ID) vs Aggregates com Grafo Grande de Objetos',
      strengths:
        'Aggregates pequenos minimizam contenção de locks, reduzem overhead de memória e queries, e escalam horizontalmente.',
      weaknesses:
        'Regras de negócio que cruzam aggregates passam a ter consistência eventual via Domain Events.',
      bestFor:
        'Sistemas transacionais de alta concorrência (pedidos, ledgers financeiros, agendamentos).'
    },
    {
      approach: 'Anti-Corruption Layer (ACL) vs Integração Conformista',
      strengths:
        'A ACL isola o seu domínio core da instabilidade de schemas de fornecedores externos ou sistemas legados.',
      weaknesses: 'Exige escrever e manter mappers de tradução na fronteira.',
      bestFor:
        'Integração com ERPs legados, câmaras de liquidação ou APIs de terceiros voláteis; dispense apenas ao adotar um padrão aberto ao qual você escolhe aderir.'
    }
  ],
  failureModes: [
    {
      name: 'Acoplamento Transacional entre Múltiplos Aggregates',
      symptom:
        'Atualizar Order, Inventory e Customer Loyalty na mesma transação gera deadlocks e bloqueia a extração futura de serviços.',
      mitigation:
        'Modifique apenas um aggregate por transação e propague efeitos colaterais assincronamente via Transactional Outbox + Domain Events.'
    },
    {
      name: 'Integração via Banco Compartilhado entre Bounded Contexts',
      symptom:
        'Cobrança consulta diretamente a tabela interna `order_items` de Vendas; quando Vendas normaliza seu schema, Cobrança quebra em produção.',
      mitigation:
        'Trate as tabelas de cada Bounded Context como privadas; exponha integrações estritamente via APIs versionadas ou Domain Events publicados.'
    }
  ],
  codeExample: {
    title: 'Java 21 — Value Object Autovalidável + Aggregate Root Enxuto',
    summary:
      'Modela um Value Object Money imutável e um Aggregate Order pequeno que referencia CustomerId por valor enquanto protege suas invariantes de estado.'
  },
  quiz: {
    'ddd-q1': {
      question:
        'Por que o Domain-Driven Design recomenda manter Aggregates pequenos e referenciar outros Aggregates por ID em vez de grafos de objetos JPA?',
      options: [
        'Porque um Aggregate é uma fronteira de lock transacional — carregar e travar grafos enormes causa forte contenção de locks otimistas/pessimistas sob concorrência.',
        'Porque Java não consegue serializar classes aninhadas.',
        'Porque o Postgres proíbe chaves estrangeiras entre tabelas.',
        'Porque Value Objects não podem armazenar campos UUID.'
      ],
      explanation:
        'Dimensionar um Aggregate apenas em torno das suas invariantes transacionais reais evita que escritas concorrentes sem relação travem as mesmas linhas.'
    },
    'ddd-q2': {
      question:
        'Qual é o papel de uma Anti-Corruption Layer (ACL) entre seu contexto de Cobrança e um sistema ERP legado?',
      options: [
        'Ela traduz o schema e a terminologia bagunçados do legado na fronteira, impedindo que peculiaridades externas contaminem o seu modelo de domínio core.',
        'Ela criptografa backups do Postgres em repouso.',
        'Ela substitui o Kafka por chamadas SOAP síncronas.',
        'Ela funde automaticamente dois Bounded Contexts em uma única tabela.'
      ],
      explanation:
        'A ACL atua como um firewall de tradução: quando o parceiro legado renomeia campos ou códigos de erro, apenas o adaptador ACL precisa mudar.'
    },
    'ddd-q3': {
      question:
        'No DDD, o que diferencia um Value Object (como Money ou Email) de uma Entity (como Order)?',
      options: [
        'Um Value Object não possui identidade própria, é imutável e duas instâncias com atributos iguais são intercambiáveis; já uma Entity possui identidade persistente rastreada ao longo de mudanças de estado.',
        'Value Objects precisam sempre ficar no Redis, enquanto Entities vivem no Postgres.',
        'Entities são Java records imutáveis, enquanto Value Objects são beans JPA mutáveis.',
        'Value Objects não podem conter lógica de validação.'
      ],
      explanation:
        'Duas instâncias de Money(500, BRL) são idênticas e intercambiáveis; duas entidades Order com os mesmos itens continuam sendo pedidos distintos com IDs diferentes.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como Bounded Contexts ajudam a decidir fronteiras de microsserviços — e quando dois Bounded Contexts devem permanecer em um monólito modular?',
      strongAnswerHint:
        'Alinhe cada Bounded Context a uma Linguagem Ubíqua coesa e à propriedade de um time. Mantenha contextos em um monólito modular (ex.: Spring Modulith) quando o tamanho do time e a escala não justificam o custo operacional de rede e deploy distribuído — depois, extraia exatamente nessas fronteiras se necessário.'
    },
    {
      prompt:
        'O que você deve fazer quando uma invariante de negócio parece cruzar dois Aggregates diferentes?',
      strongAnswerHint:
        'Primeiro questione se o negócio realmente exige consistência imediata estrita (muitas vezes consistência eventual + ação compensatória/notificação resolve, como alerta de limite excedido). Só junte em um único Aggregate se atomicidade estrita for inegociável e a contenção for administrável.'
    }
  ],
  furtherReadingNotes: [
    'Explicação concisa de por que domínios grandes se dividem em múltiplos modelos com fronteiras explícitas.',
    'Guia claro sobre Aggregate Roots como unidades de consistência transacional.'
  ]
};
