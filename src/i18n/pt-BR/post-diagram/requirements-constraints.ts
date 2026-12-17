import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Consistência Forte vs Consistência Eventual',
      strengths: 'Consistência forte elimina bugs de double-booking e saldo desatualizado.',
      weaknesses:
        'Maior latência de escrita, menor disponibilidade durante partições de rede e escala horizontal de leitura mais difícil.',
      bestFor:
        'Aplique consistência forte estritamente a mutações financeiras e de estoque; mantenha consultas e feeds eventuais.'
    },
    {
      approach: 'HTTP Síncrono vs Buffer Assíncrono de Eventos',
      strengths: 'HTTP síncrono oferece confirmação imediata e UX mais simples no cliente.',
      weaknesses:
        'Acopla disponibilidade e tail latency a cada dependência downstream na cadeia de chamadas.',
      bestFor:
        'Mantenha síncronas apenas validações críticas para o usuário; envie notificações, logs de auditoria e analytics para o Kafka.'
    },
    {
      approach: 'Monólito Simples + Postgres vs Microsserviços Distribuídos',
      strengths:
        'Monólito + Postgres entrega joins ACID, deploys triviais e chamadas internas abaixo de 10 ms.',
      weaknesses:
        'Escala independente e autonomia de times ficam mais difíceis em escalas ou organizações muito grandes.',
      bestFor:
        'Comece com limites de monólito modular até que RNFs concretos de escala ou estrutura de times justifiquem separar serviços.'
    }
  ],
  failureModes: [
    {
      name: 'Over-Engineering Orientado a Currículo',
      symptom:
        'Adicionar Kafka, Cassandra e Kubernetes para um fluxo interno de 50 QPS — multiplicando os modos de falha operacional.',
      mitigation:
        'Justifique cada componente com uma restrição medida (QPS, latência p99, fator de pico ou RPO).'
    },
    {
      name: 'Dimensionar Apenas para o Tráfego Médio',
      symptom:
        'O sistema aguenta 1.000 QPS médios com folga, mas colapsa em um pico de 15.000 QPS em dia de pagamento ou promoção.',
      mitigation:
        'Esclareça cedo a razão pico/média e proteja a camada de dados com rate limiting, filas e folga de autoscaling.'
    },
    {
      name: 'Desalinhamento Oculto de Consistência',
      symptom:
        'Produto assume zero double-booking enquanto engenharia faz cache de disponibilidade por 60 segundos sem constraint única no banco.',
      mitigation:
        'Classifique explicitamente cada endpoint como Leitura-Eventual ou Escrita-Fortemente-Consistente já no levantamento de requisitos.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 — Timeout Explícito, Idempotência e Limites de Restrição por Endpoint',
    summary:
      'Codifica requisitos não funcionais (constraint estrita no DB para escrita de reserva vs leitura eventual em cache) diretamente nas fronteiras do serviço.'
  },
  quiz: {
    'req-q1': {
      question:
        'Um entrevistador pede para você projetar uma plataforma de agendamento médico. Qual esclarecimento determina mais diretamente se você precisa de lock pessimista/constraint única no DB vs consistência eventual?',
      options: [
        'Se dois pacientes tentando reservar exatamente o mesmo horário do médico ao mesmo tempo não podem jamais gerar double-booking.',
        'Qual framework frontend renderiza o componente de calendário.',
        'Se as anotações da consulta são armazenadas em UTF-8 ou ASCII.',
        'Quantas cores aparecem no tema do aplicativo mobile.'
      ],
      explanation:
        'Invariantes de consistência governam diretamente a escolha da engine de armazenamento, níveis de isolamento e se o cache pode ficar no caminho de escrita.'
    },
    'req-q2': {
      question:
        'Seu serviço de e-commerce tem média de 500 pedidos/s ao longo do dia, mas promoções relâmpago chegam a 12.000 pedidos/s por 3 minutos. Qual métrica de RNF deve guiar o design da camada de ingestão?',
      options: [
        'QPS de pico em rajada (12.000/s) combinado com buffering assíncrono ou load shedding.',
        'QPS médio diário (500/s) multiplicado por 1,1.',
        'Armazenamento total mensal em gigabytes.',
        'Latência p50 média às 3h da manhã.'
      ],
      explanation:
        'Bancos de dados e pools de conexão falham na concorrência de pico, não em médias de 24 horas. Projetar para fatores de rajada (comumente 3×–20× a média) evita colapsos no lançamento.'
    },
    'req-q3': {
      question:
        'Um ledger de pagamentos especifica RPO = 0 segundos e RTO < 60 segundos. O que RPO = 0 significa arquiteturalmente?',
      options: [
        'Nenhuma transação confirmada pode ser perdida se um nó primário ou zona falhar, exigindo replicação síncrona antes de retornar 200 OK.',
        'O sistema nunca pode levar mais de 0 milissegundos para responder.',
        'Backups só precisam rodar uma vez por noite à meia-noite.',
        'Todas as leituras devem ser servidas exclusivamente pelo Redis.'
      ],
      explanation:
        'Recovery Point Objective (RPO) mede a perda máxima aceitável de dados em tempo. RPO = 0 significa que escritas confirmadas devem ser replicadas de forma síncrona e durável antes de confirmar ao cliente.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você decide nos primeiros 5 minutos de uma entrevista quais partes de um sistema precisam de consistência forte e quais podem ser eventualmente consistentes?',
      strongAnswerHint:
        'Separe fluxos de consulta/navegação dos fluxos de mutação de estado: transferências financeiras, baixa de estoque e reservas de assento exigem invariantes fortes na escrita; buscas, contadores, timelines e notificações podem ser eventuais com segurança.'
    },
    {
      prompt:
        'Dê um exemplo em que o requisito funcional permaneceu idêntico, mas mudar um único requisito não funcional forçou uma arquitetura completamente diferente.',
      strongAnswerHint:
        'Ex.: um encurtador de URL a 100 req/s cabe em uma instância Spring Boot + Postgres; subir o RNF para 200k redirecionamentos/s com p99 < 20 ms globalmente exige cache na borda via CDN, cache de chaves quentes no Redis e analytics de cliques assíncrono via Kafka.'
    }
  ],
  furtherReadingNotes: [
    'Visão clara da arquitetura como o conjunto de decisões difíceis de mudar, guiadas por atributos de qualidade e trade-offs.',
    'Como transformar desejos vagos de confiabilidade em metas concretas de latência, disponibilidade e durabilidade.'
  ]
};
