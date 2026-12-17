import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Ports Estreitos de Capacidade (ISP) vs Interface Única de Gateway',
      strengths:
        'Chamadores dependem apenas dos métodos que realmente usam; segurança em tempo de compilação evita UnsupportedOperationException.',
      weaknesses:
        'Mais arquivos pequenos de interface para navegar se houver fragmentação excessiva sem diferença real de capacidade.',
      bestFor:
        'Meios de pagamento, canais de notificação e provedores de armazenamento com suporte desigual a recursos.'
    },
    {
      approach: 'Autodescoberta de Strategies no Spring (OCP) vs Switch Central',
      strengths:
        'Novos meios de pagamento ou políticas de preço se conectam como beans isolados sem editar o código de orquestração.',
      weaknesses:
        'O fluxo de controle fica um pouco mais indireto na primeira leitura do código.',
      bestFor:
        'Domínios com adição frequente de parceiros, países ou métodos de pagamento.'
    }
  ],
  failureModes: [
    {
      name: 'Cerimônia de Interface para Tudo',
      symptom:
        'Todo serviço interno ganha uma interface I*Service com exatamente uma *ServiceImpl, dobrando o boilerplate sem desacoplar nada.',
      mitigation:
        'Reserve interfaces para fronteiras arquiteturais reais (I/O externo, políticas plugáveis e limites entre bounded contexts).'
    },
    {
      name: 'Port de Domínio Vazando Infra (Entidade JPA na Assinatura)',
      symptom:
        'OrderRepositoryPort retorna um proxy @Entity do Hibernate, forçando @Transactional e tratamento de LazyInitializationException no código de domínio puro.',
      mitigation:
        'Trafegue modelos/records imutáveis de domínio pelos ports; mantenha classes @Entity estritamente dentro do adapter de persistência.'
    }
  ],
  codeExample: {
    title: 'Java 21 + Spring Boot 3 — Registro de Meios de Pagamento com OCP + ISP + DIP',
    summary:
      'Separa os ports Chargeable e InstantRefundable (ISP/LSP) e usa injeção via construtor do Spring para extensibilidade sem edição do core (OCP/DIP).'
  },
  quiz: {
    'solid-q1': {
      question:
        'Uma classe BoletoPaymentRail implementa PaymentRail, mas lança UnsupportedOperationException em refund() porque boletos não podem ser estornados de forma síncrona. Quais princípios SOLID foram violados?',
      options: [
        'Liskov Substitution (LSP) e Interface Segregation (ISP) — chamadores não conseguem substituir Boleto com segurança, e a interface agrupa uma capacidade não suportada.',
        'Apenas Dependency Inversion (DIP).',
        'Apenas Single Responsibility (SRP).',
        'Nenhum — lançar UnsupportedOperationException é o uso pretendido de interfaces.'
      ],
      explanation:
        'O LSP exige que toda implementação honre o contrato esperado pelos chamadores sem exceções surpresa. Separar ChargeableRail e InstantRefundableRail corrige ISP e LSP em tempo de compilação.'
    },
    'solid-q2': {
      question:
        'No Spring Boot, como injetar List<PaymentRail> em um mapa de registro atende ao Open/Closed Principle (OCP)?',
      options: [
        'Adicionar um novo meio de pagamento significa criar uma nova classe @Component sem modificar a lógica existente de roteamento ou checkout.',
        'Impede que o Spring faça scan de novas classes @Component na inicialização.',
        'Junta toda a lógica de pagamento em uma única classe utilitária estática.',
        'Substitui injeção por construtor por reflexão em campos.'
      ],
      explanation:
        'O roteador fica fechado para modificação e aberto para extensão: novos beans são registrados automaticamente no startup.'
    },
    'solid-q3': {
      question:
        'Por que Dependency Inversion (DIP) acelera drasticamente os testes unitários em projetos Spring Boot?',
      options: [
        'Casos de uso de domínio dependem de interfaces estreitas em vez de clientes JPA/HTTP, permitindo injetar fakes rápidos em memória em milissegundos sem subir o contexto Spring.',
        'O DIP desabilita índices do banco de dados durante o build do Maven.',
        'O DIP obriga todo teste a rodar dentro de containers Docker.',
        'O DIP pula a compilação dos adapters de infraestrutura.'
      ],
      explanation:
        'Inverter dependências de I/O permite testar invariantes de negócio complexas em Java puro (~10–20 ms), reservando testes mais lentos com Testcontainers para a integração dos adapters.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você evita exagerar no SOLID e cair em uma "explosão de interfaces" em uma codebase Spring Boot real?',
      strongAnswerHint:
        'Aplique DIP/ISP em fronteiras voláteis: I/O externo (BD, Kafka, parceiros HTTP), políticas de negócio com múltiplas implementações e fronteiras de módulo. Mantenha helpers internos estáveis como classes concretas.'
    },
    {
      prompt:
        'Dê um exemplo de produção em que uma violação de SRP causou um incidente ou gargalo recorrente entre times.',
      strongAnswerHint:
        'Um OrderService compartilhado em que uma refatoração fiscal/de cobrança alterou sem querer um optimistic lock ou efeito colateral de e-mail dentro do mesmo método @Transactional, quebrando o checkout.'
    }
  ],
  furtherReadingNotes: [
    'Explicação clássica de DIP, injeção por construtor e desacoplamento entre lógica de domínio e plugins concretos.',
    'Documentação oficial do Spring sobre injeção de dependência via construtor e injeção de coleções de beans.'
  ]
};
