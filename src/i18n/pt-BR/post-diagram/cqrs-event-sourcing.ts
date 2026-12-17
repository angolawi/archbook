import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Modelo CRUD Único',
      strengths:
        'Modelo mental mais simples, consistência forte de leitura da própria escrita (read-your-own-writes), um único schema e ORM, e custo operacional mínimo.',
      weaknesses:
        'Consultas pesadas de busca/relatórios com múltiplos JOINs disputam travas, índices e buffer pool com escritas ACID; SQL UPDATE destrói o histórico anterior de estado.',
      bestFor:
        'A maioria das entidades de negócio padrão (perfis de usuário, configurações, catálogos, back-office administrativo) onde leitura e escrita são moderadas e o histórico não é uma invariante central.'
    },
    {
      approach: 'CQRS Sem Event Sourcing',
      strengths:
        'Separa tabelas de escrita normalizadas de visões de leitura desnormalizadas (resumos no Postgres, Redis, Elasticsearch), escalando leituras e escritas independentemente sem a complexidade de replay ou upcasting.',
      weaknesses:
        'Introduz atraso de consistência eventual entre o commit da escrita e as visões de leitura, além de encanamento de projeção via outbox/CDC — e ainda sobrescreve o estado anterior em UPDATE.',
      bestFor:
        'Sistemas intensivos em leitura com buscas e dashboards complexos (listagens de e-commerce, feeds analíticos, portais multi-tenant) que não precisam de um livro-razão temporal completo.'
    },
    {
      approach: 'CQRS Completo + Event Sourcing + Snapshots',
      strengths:
        'O log de eventos append-only fornece trilha de auditoria 100% oficial, consultas com viagem no tempo, reconstrução determinística de estado, concorrência otimista via UNIQUE(aggregate_id, version) e projeções de leitura reconstruíveis ilimitadas.',
      weaknesses:
        'Alta complexidade de engenharia: exige gestão de snapshots para streams longos, evolução de schema via Upcasters, tratamento de consistência eventual na UI e crypto-shredding para exclusão LGPD/GDPR.',
      bestFor:
        'Livros-razão financeiros, contas bancárias/carteiras, motores de negociação, fluxos de compliance médico ou jurídico e domínios colaborativos onde cada transição de estado importa.'
    },
    {
      approach: 'Event-Carried State Transfer / Materialized Views',
      strengths:
        'Serviços downstream mantêm tabelas locais de leitura hidratadas diretamente a partir de eventos de domínio ricos (ou views materializadas do banco), eliminando RPCs síncronas entre serviços e entregando leituras locais abaixo de 10 ms.',
      weaknesses:
        'Duplica dados entre fronteiras de serviço, exige versionamento cuidadoso dos contratos de evento e serve snapshots eventualmente consistentes sempre que consumidores ficam atrás dos produtores.',
      bestFor:
        'Fronteiras de microsserviços onde consumidores intensivos em leitura (precificação de checkout, busca, recomendações) precisam continuar disponíveis mesmo se o serviço dono da escrita estiver degradado.'
    }
  ],
  failureModes: [
    {
      name: 'Aplicar Event Sourcing em Entidades CRUD Simples',
      symptom:
        'O time aplica Event Sourcing em todas as entidades do sistema (incluindo preferências de usuário, páginas de CMS e feature flags), afogando-se em eventos boilerplate, Upcasters e bugs de consistência eventual sem nenhum valor real de auditoria.',
      mitigation:
        'Reserve Event Sourcing estritamente para contextos delimitados onde histórico imutável, reconstrução temporal ou replay de eventos de domínio geram valor concreto; use CRUD comum ou CQRS sem ES no restante.'
    },
    {
      name: 'Evolução de Schema Quebrando o Replay Sem Upcasters',
      symptom:
        'Um engenheiro renomeia ou divide um campo em FundsDebited (ex.: amount → amountCents + currency) e faz deploy; ao reprocessar eventos JSON de dois anos atrás no Postgres, o Jackson lança erros de desserialização e quebra a carga do agregado.',
      mitigation:
        'Nunca mute eventos históricos no banco. Mantenha mudanças de evento retrocompatíveis (campos aditivos com valores padrão) e registre um pipeline ordenado de Upcasters que transforma payloads legados v1 em v2 em memória durante a desserialização.'
    },
    {
      name: 'Leitura Defasada Após Escrita Confundindo Usuários a Enviar Duplicatas',
      symptom:
        'Um cliente envia um pagamento de $150, recebe 202 Accepted e atualiza o painel imediatamente; como o projetor Kafka está com 120 ms de atraso, a API de Consultas ainda retorna o saldo antigo de $500, levando o usuário a clicar em Pagar uma segunda vez.',
      mitigation:
        'Retorne o aggregateVersion commitado (e o resumo atualizado) na resposta do comando para a UI renderizar de forma otimista ou passar minVersion=4 para uma API de Consultas com portão de versão — e sempre exija Idempotency-Key nos endpoints de escrita.'
    },
    {
      name: 'Direito ao Esquecimento (GDPR/LGPD) Colidindo Com Logs Imutáveis — Resolvido via Crypto-Shredding',
      symptom:
        'Um cliente solicita exclusão pela GDPR/LGPD, mas dados pessoais identificáveis (nome, e-mail, IBAN) estão embutidos em milhões de eventos históricos imutáveis e snapshots que não podem ser apagados arbitrariamente sem quebrar o replay.',
      mitigation:
        'Criptografe campos de PII dentro dos eventos usando uma chave de criptografia por titular (DEK) guardada em uma tabela separada de gestão de chaves (Crypto-Shredding). Na exclusão, apague a DEK do usuário para manter os eventos estruturalmente reprocessáveis enquanto o PII se torna permanentemente ilegível, e limpe as projeções de leitura.'
    }
  ],
  codeExample: {
    title: 'Java 21 + Spring Boot 3 — Agregado BankAccount com Event Sourcing, Concorrência Otimista e Snapshots',
    summary:
      'Implementa um agregado BankAccount baseado em eventos usando sealed interface AccountEvent do Java 21, fold puro apply(), append com concorrência otimista via UNIQUE(aggregate_id, version) no Postgres e carga por snapshot + cauda de eventos.'
  },
  quiz: {
    'cqrs-q1': {
      question:
        'O banco Postgres de checkout de um time chega a 94% de CPU porque consultas de busca de dashboard com JOINs em 5 tabelas disputam recursos com escritas de pedidos, mas não há requisito de compliance para replay histórico de estado. Qual afirmação sobre CQRS e Event Sourcing é correta?',
      options: [
        'Eles podem adotar CQRS sem Event Sourcing — mantendo tabelas CRUD normalizadas no lado de escrita enquanto projetam de forma assíncrona visões de leitura desnormalizadas no Postgres, Redis ou Elasticsearch.',
        'CQRS exige obrigatoriamente armazenar todas as escritas em um Event Store append-only antes de criar um Modelo de Leitura separado.',
        'Event Sourcing elimina a consistência eventual entre o banco de escrita e os índices de leitura no Elasticsearch.',
        'Um único schema normalizado no Postgres sempre supera visões de leitura separadas assim que você adiciona 15 índices B-Tree compostos.'
      ],
      explanation:
        'CQRS (separar modelos de Comando e Consulta) e Event Sourcing (armazenar estado como sequência imutável de eventos) são padrões ortogonais. É perfeitamente possível adotar CQRS com tabelas relacionais CRUD comuns e um projetor via Transactional Outbox/CDC sem assumir o custo de replay e evolução de schema do Event Sourcing.'
    },
    'cqrs-q2': {
      question:
        'Dois comandos de débito concorrentes carregam o BankAccount acct-42 na versão 3 (saldo de $500) e ambos tentam debitar $400. Como um Event Store apoiado em Postgres evita gasto duplo sem segurar locks pessimistas longos?',
      options: [
        'Deixando ambos os eventos serem gravados com versão 4 e reconciliando o saldo negativo em um job noturno em lote.',
        'Guardando o saldo atual no Redis e chamando DECRBY antes de escrever no Kafka.',
        'Impondo UNIQUE(aggregate_id, version) para que ambos os escritores tentem dar INSERT na versão 4 — o primeiro commita e o segundo recebe violação de chave única (falha de concorrência otimista) e retenta contra a versão 4.',
        'Desativando transações para que cada evento sobrescreva a linha anterior no local.'
      ],
      explanation:
        'A concorrência otimista em um Event Store depende de expected_version + UNIQUE(aggregate_id, version). Ambos os escritores concorrentes tentam inserir (acct-42, 4); o banco garante que só um vence, enquanto o perdedor detecta o conflito, recarrega o agregado (agora com $100) e rejeita o débito por saldo insuficiente.'
    },
    'cqrs-q3': {
      question:
        'Uma conta ativa de lojista acumula 120.000 eventos ao longo de 5 anos, e a latência p95 de carga do agregado dispara para 1.800 ms porque todo comando reprocessa desde a versão 1. Qual é a correção padrão e segura?',
      options: [
        'Apagar os primeiros 119.000 eventos do Event Store todo mês para manter a tabela pequena.',
        'Trocar o Event Store de INSERTs append-only para SQL UPDATEs no local na linha mais antiga.',
        'Fazer cache do agregado em um HashMap estático único da JVM sem invalidação entre pods.',
        'Persistir Snapshots descartáveis periódicos (ex.: a cada 1.000 eventos) e carregar o último snapshot somado apenas à pequena cauda de eventos com version > snapshotVersion.'
      ],
      explanation:
        'Snapshots limitam a reidratação do agregado a O(cauda) em vez de O(histórico total), cortando a latência de carga de 1,8 s para poucos milissegundos enquanto preservam o log imutável completo para auditorias e reconstruções. Como snapshots são apenas um cache, podem sempre ser regerados a partir do stream de eventos.'
    },
    'cqrs-q4': {
      question:
        'Após commitar um débito de $150 (versão 4), o navegador do usuário recarrega o painel 15 ms depois enquanto o projetor Kafka está atrasado em 120 ms, exibindo o saldo antigo de $500 e induzindo um clique duplo. Como sistemas CQRS em produção resolvem isso?',
      options: [
        'Forçando a API de Comandos a atualizar sincronamente Postgres, Redis e Elasticsearch dentro de um commit distribuído XA em duas fases antes de responder.',
        'Retornando o aggregateVersion commitado (v4) na resposta do comando para a UI renderizar de forma otimista ou passar minVersion=4 para uma API de Consultas com portão de versão — combinado com Idempotency-Key no endpoint de escrita.',
        'Escondendo o saldo do usuário por 5 minutos após cada pagamento para dar tempo ao Kafka alcançar.',
        'Reescrevendo eventos históricos v1 no Event Store sempre que o schema da UI mudar.'
      ],
      explanation:
        'Retornar aggregateVersion (e opcionalmente o novo saldo) fecha a lacuna de UX de leitura da própria escrita sem acoplar a transação de escrita a todos os bancos de leitura. A UI atualiza de forma otimista ou aguarda brevemente em um portão de versão (minVersion=4), enquanto a Idempotency-Key garante que cliques duplos acidentais permaneçam inofensivos.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Quando você escolheria CRUD simples, CQRS sem Event Sourcing ou CQRS + Event Sourcing completo em uma entrevista de system design?',
      strongAnswerHint:
        'Comece com um modelo CRUD único como padrão até que os formatos de leitura/escrita ou a pressão de escala realmente divirjam. Introduza CQRS sem Event Sourcing (BD de Escrita normalizado + Outbox/CDC + Visões de Leitura desnormalizadas no Postgres/Redis/Elasticsearch) quando consultas complexas, buscas e relatórios dominarem ou disputarem recursos com escritas. Adicione Event Sourcing apenas para contextos delimitados centrais (ledgers financeiros, carteiras, reservas, fluxos de compliance) onde trilha de auditoria imutável, reconstrução temporal ou replay de histórico em novas projeções justifiquem o custo de snapshots, upcasters e crypto-shredding.'
    },
    {
      prompt:
        'Em uma arquitetura CQRS + Event Sourcing, um usuário paga $150 e recarrega a página 15 ms depois antes da projeção assíncrona alcançar. Como garantir uma ótima UX e evitar cobranças duplicadas?',
      strongAnswerHint:
        'Combine três camadas: (1) a API de Comandos devolve o aggregateVersion commitado (ex.: v4) e o resumo atualizado na resposta 200/202 para o cliente renderizar de forma otimista na hora; (2) a API de Consultas aceita um portão de versão opcional minVersion=4 — se a Visão de Leitura ainda estiver em v3, faz short-polling breve (ex.: até 200 ms) ou recorre à leitura direta do agregado/snapshot; (3) exija Idempotency-Key no endpoint de comando para que mesmo se o usuário clicar em Pagar duas vezes, a segunda requisição seja deduplicada com segurança.'
    },
    {
      prompt:
        'Como lidar com evolução de schema de longo prazo e Direito ao Esquecimento (GDPR/LGPD) quando seu Event Store é estritamente append-only e imutável?',
      strongAnswerHint:
        'Para evolução de schema, trate eventos persistidos como fatos históricos imutáveis: prefira campos aditivos retrocompatíveis com padrões seguros e, quando mudanças estruturais forem inevitáveis, acople um pipeline ordenado de Upcasters no desserializador de eventos para transformar v1 → v2 em memória durante o replay (recorrendo a migração blue/green de stream só em último caso). Para exclusão GDPR/LGPD, use Crypto-Shredding: criptografe campos de PII com uma DEK por usuário armazenada fora do log de eventos; apagar a DEK torna o PII permanentemente ilegível em todos os eventos históricos e backups enquanto mantém os eventos financeiros/estruturais plenamente reprocessáveis, junto com a remoção do PII das projeções de leitura.'
    }
  ],
  furtherReadingNotes: [
    'Visão arquitetural clássica explicando quando separar modelos de leitura e escrita compensa, por que CQRS deve ser aplicado seletivamente por contexto delimitado e por que ele é distinto de Event Sourcing.',
    'Tratamento fundamental sobre capturar todas as mudanças de estado da aplicação como uma sequência de eventos, viabilizando reconstruções completas, consultas temporais e replay de eventos.',
    'Referência prática do padrão em microsserviços cobrindo reidratação de agregados, bloqueio otimista, snapshots, evolução de schema e a combinação de Event Sourcing com CQRS.',
    'Guia de engenharia em produção sobre bancos separados de leitura/escrita, visões materializadas, mitigações de consistência eventual e trade-offs operacionais.'
  ]
};
