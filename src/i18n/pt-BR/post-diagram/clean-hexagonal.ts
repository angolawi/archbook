import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Hexagonal Completa (Domínio + Ports + Adapters) vs Camadas 3-Tier',
      strengths:
        'Testes unitários ultrarrápidos em Java puro, zero lock-in de JPA/HTTP e troca simples entre drivers REST, Kafka e Zeebe.',
      weaknesses:
        'Classes extras de mapeamento entre DTOs, modelos de domínio e entidades JPA.',
      bestFor:
        'Domínios centrais de negócio com invariantes complexas e vida longa; dispense em telas CRUD simples de back-office.'
    },
    {
      approach: 'Adapter Fake em Memória vs Mocks com Mockito',
      strengths:
        'Fakes em memória validam comportamento realista com estado sem acoplar os testes à contagem de chamadas de métodos internos.',
      weaknesses:
        'Exige escrever uma pequena classe fake por port de repositório (geralmente 15–30 linhas).',
      bestFor:
        'Testar casos de uso em múltiplas etapas e máquinas de estado de forma limpa.'
    }
  ],
  failureModes: [
    {
      name: 'Domínio Anêmico + Ports Pass-Through Sem Valor',
      symptom:
        'Modelos de domínio têm apenas getters/setters enquanto todas as regras reais ficam em queries SQL ou controllers — pagando o imposto de mapeamento sem benefício algum.',
      mitigation:
        'Coloque transições de estado e invariantes reais dentro das entidades/aggregates de domínio para que o core realmente proteja as regras de negócio.'
    },
    {
      name: 'LazyInitializationException do Hibernate Dentro do Use Case',
      symptom:
        'Retornar uma @Entity gerenciada através de um port de repositório dispara queries SQL ocultas depois que a transação fecha.',
      mitigation:
        'Mapeie a @Entity para um snapshot imutável de domínio dentro do adapter de persistência antes de cruzar a fronteira do port.'
    }
  ],
  codeExample: {
    title: 'Java 21 + Spring Boot 3 — Port de Domínio Puro + Adapter JPA + Guarda ArchUnit',
    summary:
      'Mostra um caso de uso de domínio sem framework conectado a um adapter Postgres, protegido por um teste automatizado de fronteira no ArchUnit.'
  },
  quiz: {
    'hex-q1': {
      question:
        'Na Arquitetura Hexagonal, em qual direção apontam as dependências de código-fonte entre o Núcleo de Domínio e o Adapter JPA do Postgres?',
      options: [
        'Para dentro — o Adapter JPA do Postgres importa e implementa uma interface de Port de saída definida dentro do núcleo de Domínio/Aplicação.',
        'Para fora — o Núcleo de Domínio importa JpaRepository e classes @Entity diretamente.',
        'Bidirecionalmente — ambos os pacotes importam um ao outro.',
        'Não existem interfaces; a comunicação usa apenas reflexão.'
      ],
      explanation:
        'A Regra da Dependência determina que todos os adapters de infraestrutura dependam para dentro dos ports pertencentes ao core, nunca o contrário.'
    },
    'hex-q2': {
      question:
        'Qual é a diferença entre um adapter "driving" (inbound) e um adapter "driven" (outbound)?',
      options: [
        'Adapters driving iniciam chamadas PARA DENTRO do core (controllers REST, consumers Kafka, workers Zeebe); adapters driven são chamados PELO core para fazer I/O (Postgres, Redis, HTTP externo).',
        'Adapters driven tratam requisições HTTP enquanto adapters driving escrevem SQL.',
        'Adapters driving são usados apenas em testes.',
        'Adapters driven precisam ser síncronos enquanto adapters driving são sempre assíncronos.'
      ],
      explanation:
        'Adapters da esquerda/driving disparam casos de uso da aplicação; adapters da direita/driven implementam ports de saída exigidos pelo core.'
    },
    'hex-q3': {
      question: 'Quando a Arquitetura Hexagonal completa costuma ser exagero?',
      options: [
        'Endpoints CRUD administrativos simples ou views de relatório somente leitura sem invariantes complexas de negócio para proteger.',
        'Motores centrais de pagamento ou agendamento com máquinas de estado ricas e múltiplos parceiros externos.',
        'Serviços acionados simultaneamente via REST, Kafka e workers do Zeebe.',
        'Serviços centrais de longa duração com expectativa de evoluir por 5+ anos.'
      ],
      explanation:
        'O investimento arquitetural deve acompanhar a complexidade do domínio. Use Hexagonal em módulos centrais ricos em invariantes e fatias mais simples para CRUD direto.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você conecta casos de uso Hexagonais em Java puro no Spring Boot sem colocar anotações @Service ou @Transactional dentro do pacote de domínio?',
      strongAnswerHint:
        'Registre o caso de uso puro via métodos factory @Bean em uma classe @Configuration no pacote de adapter/config, e envolva a execução transacional em um bean Spring ou decorator na camada de aplicação.'
    },
    {
      prompt:
        'Como o Spring Modulith complementa a Arquitetura Hexagonal em um monólito modular?',
      strongAnswerHint:
        'O Spring Modulith impõe encapsulamento estrito de módulos (apenas pacotes de API pública e domain events atravessam módulos), impedindo imports diretos de repositórios entre módulos.'
    }
  ],
  furtherReadingNotes: [
    'Artigo original que define adapters driving vs driven e isolamento voltado a testes.',
    'Explicação canônica das camadas concêntricas e da Regra da Dependência.',
    'Projeto oficial do Spring para verificar fronteiras de módulos e integração orientada a eventos.'
  ]
};
