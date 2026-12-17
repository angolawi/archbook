import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Chave UNIQUE no Postgres na Mesma Transação',
      strengths:
        'Atomicidade ACID com as mutações de negócio em um único commit de WAL — janela zero de dual-write, payloads de replay duráveis e garantia nativa de unicidade.',
      weaknesses:
        'Consome IOPS de escrita e espaço no banco primário; exige particionamento por tempo ou limpeza agendada para evitar crescimento infinito da tabela.',
      bestFor:
        'Pagamentos, transferências de ledger, criação de pedidos e qualquer mutação financeira ou de estoque onde execução dupla é inaceitável.'
    },
    {
      approach: 'Guarda Redis SET NX + TTL',
      strengths:
        'Consultas em sub-milissegundo, expiração automática via TTL sem manutenção manual e alívio de leituras repetidas quentes no Postgres.',
      weaknesses:
        'Separado das transações do Postgres (gap de dual-write em quedas) e sujeito a evicção ou perda no failover antes da replicação — não serve como fonte atômica isolada.',
      bestFor:
        'Deduplicação leve em altíssimo QPS (notificações push, cliques de analytics) ou como cache de leitura rápido na frente do Postgres.'
    },
    {
      approach: "Idempotência Natural / Transições de Estado (SET status = 'PAID' WHERE status = 'PENDING')",
      strengths:
        'Zero tabelas extras de chave ou armazenamento auxiliar — transições SQL condicionais ou IDs determinísticos de domínio tornam chamadas repetidas inofensivas por construção.',
      weaknesses:
        'Não reproduz corpos de resposta customizados para criações POST arbitrárias e não distingue uma recompra legítima de um retry acidental sem chave do cliente.',
      bestFor:
        'Transições de ciclo de vida (cancelar pedido, marcar fatura como paga, confirmar e-mail) e atualizações PUT/DELETE em recursos com ID conhecido.'
    },
    {
      approach: 'Tabela processed_events para Deduplicação no Kafka',
      strengths:
        'Transforma reentregas at-least-once do broker após rebalanceamentos em efeitos efetivamente únicos no banco ao commitar event_id (PK) junto ao estado de negócio.',
      weaknesses:
        'Adiciona um INSERT indexado por evento consumido e exige poda de retenção (ex.: partições diárias) alinhada à retenção do tópico.',
      bestFor:
        'Consumidores Spring Kafka que atualizam saldos no Postgres, projeções de pedidos ou ledgers de cobrança sob entrega at-least-once.'
    }
  ],
  failureModes: [
    {
      name: 'Cliente Gerando uma Nova Chave a Cada Retry',
      symptom:
        'A idempotência está implementada ponta a ponta no servidor, mas cobranças duplicadas ainda ocorrem em quedas de LTE porque o interceptor HTTP de retry cria um novo UUID em cada tentativa.',
      mitigation:
        'Gere o UUIDv4 uma única vez por intenção do usuário (ex.: ao abrir o checkout ou clicar em Pagar), persista-o no estado do cliente até uma resposta terminal e reenvie exatamente o mesmo header nos retries.'
    },
    {
      name: 'Trava IN_PROGRESS Presa Após Queda do Pod Sem Lease de Recuperação',
      symptom:
        'Um pod de pagamento cai ou sofre OOM depois de inserir status = IN_PROGRESS; todos os retries seguintes do cliente ficam presos recebendo HTTP 409 Conflict para sempre.',
      mitigation:
        'Grave um timestamp de lease locked_until (ex.: NOW() + INTERVAL \'60 seconds\') nas linhas IN_PROGRESS, permita retomada/reconciliação segura após expirar e repasse a mesma Idempotency-Key ao adquirente.'
    },
    {
      name: 'Reuso de Chave com Payload Alterado Replicando Valor Errado Silenciosamente',
      symptom:
        'Um cliente com bug reutiliza a chave 9f3a de um pagamento anterior de $120 para enviar um pagamento de $500; o servidor só checa a existência da chave e retorna 200 OK ($120), mascarando um checkout quebrado.',
      mitigation:
        'Calcule um hash SHA-256 canônico do payload da requisição (método, rota, corpo) na reserva inicial e compare em cada hit — rejeite qualquer divergência de forma explícita com HTTP 422 Unprocessable Entity.'
    },
    {
      name: 'Crescimento Ilimitado da Tabela de Idempotência Sem Poda de Partições por TTL',
      symptom:
        'Após meses em produção, idempotency_keys acumula centenas de milhões de linhas, causando bloat de índice B-Tree, INSERTs lentos e picos pesados de I/O no autovacuum.',
      mitigation:
        'Particione idempotency_keys e processed_events por intervalo de created_at (diário ou semanal) e remova partições expiradas instantaneamente com DROP TABLE (ex.: após 24–72 h para chaves HTTP, ou retenção do tópico + folga no Kafka).'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Postgres — Serviço de Idempotência Atômico com INSERT ON CONFLICT',
    summary:
      'Reserva atomicamente uma linha IN_PROGRESS via ON CONFLICT DO NOTHING no Postgres, valida o fingerprint SHA-256 da requisição (422), bloqueia duplicatas em voo (409) e replica respostas 200 salvas.'
  },
  quiz: {
    'idem-q1': {
      question:
        'Um serviço de pagamentos commita uma cobrança de $120 no Postgres e grava imediatamente a Idempotency-Key em um cluster Redis separado. O que acontece se o pod da API cair exatamente entre o COMMIT no Postgres e o SET no Redis?',
      options: [
        'O Postgres faz rollback automático da transação commitada porque o Redis não confirmou.',
        'O gap de dual-write deixa o Postgres commitado enquanto o Redis não tem registro da chave — o próximo retry do cliente dá miss no Redis e cobra o cliente uma segunda vez.',
        'O Redis replica a transação automaticamente a partir do WAL do Postgres.',
        'O cliente recebe HTTP 422 Unprocessable Entity no retry.'
      ],
      explanation:
        'Postgres e Redis não compartilham uma transação atômica única. Uma queda entre as duas escritas deixa o estado de negócio commitado sem a chave registrada, fazendo retries cobrarem em dobro. Salve a linha UNIQUE da chave dentro da mesma transação no Postgres.'
    },
    'idem-q2': {
      question:
        'Dois retries idênticos de POST /payments com a mesma Idempotency-Key chegam com 5 ms de intervalo enquanto a Requisição 1 aguarda 400 ms do Adquirente de Cartão. Como uma API de pagamentos de produção deve tratar a Requisição 2?',
      options: [
        'Deixar a Requisição 2 também chamar o Adquirente e deduplicar depois na conciliação noturna em lote.',
        'Retornar HTTP 200 OK com um JSON vazio imediatamente.',
        'Apagar silenciosamente a linha da chave da Requisição 1 e reiniciar o pagamento.',
        'Reservar uma linha IN_PROGRESS via INSERT ... ON CONFLICT antes de chamar o adquirente; a Requisição 2 vê IN_PROGRESS e retorna HTTP 409 Conflict com Retry-After.'
      ],
      explanation:
        'Cobranças externas no cartão não podem ser revertidas pelo Postgres. Reservar uma linha UNIQUE com estado IN_PROGRESS antes de chamar dependências externas bloqueia duplicatas concorrentes na hora com 409 Conflict (Retry-After) até a Requisição 1 finalizar em COMPLETED.'
    },
    'idem-q3': {
      question:
        'Um app mobile com bug reutiliza acidentalmente a Idempotency-Key 9f3a de um pagamento concluído de $120 para enviar um novo pagamento de $500. O que o servidor deve fazer?',
      options: [
        'Comparar o fingerprint SHA-256 salvo do payload com o da requisição recebida e rejeitar a divergência com HTTP 422 Unprocessable Entity.',
        'Replicar silenciosamente a resposta 200 OK de $120 em cache para encerrar o loop de retry do cliente.',
        'Sobrescrever a chave em cache com a cobrança de $500 e retornar 201 Created.',
        'Cobrar automaticamente a diferença de $380.'
      ],
      explanation:
        'Replicar silenciosamente um recibo de $120 para uma requisição de $500 esconde bugs graves no cliente. Tanto a Stripe quanto o rascunho IETF de Idempotency-Key exigem salvar um fingerprint do payload e falhar explicitamente com 422 em caso de divergência.'
    },
    'idem-q4': {
      question:
        'Um consumidor Spring Kafka processa eventos PaymentSettled e credita saldos de usuários no Postgres. Após um rebalanceamento do grupo de consumidores, o Kafka reentrega o evento evt_88. O que garante que o saldo seja creditado apenas uma vez?',
      options: [
        'Configurar enable.auto.commit=true com intervalo de 100 ms.',
        'Guardar os IDs de eventos processados em um HashSet em memória dentro da JVM do Spring Boot.',
        "Executar INSERT INTO processed_events(event_id) VALUES ('evt_88') ON CONFLICT DO NOTHING dentro exatamente da mesma transação Postgres que atualiza o saldo, pulando o crédito se 0 linhas forem inseridas.",
        'Aumentar a quantidade de partições do tópico Kafka de 6 para 12.'
      ],
      explanation:
        'Conjuntos em memória somem ao reiniciar o pod e o auto-commit não abrange o Postgres. Inserir event_id em uma tabela processed_events com chave primária na mesma transação ACID local transforma eventos reentregues pelo Kafka em no-ops limpos e duráveis.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Onde a Idempotency-Key deve ser gerada — no cliente ou no servidor — e como projetar seu escopo e TTL?',
      strongAnswerHint:
        'Sempre no cliente (ex.: UUIDv4 gerado uma vez quando o usuário inicia o checkout e persistido entre retries até resposta terminal), nunca no servidor nem dentro do interceptor de retry. Escopo da constraint UNIQUE em (client_id / tenant_id, endpoint, idempotency_key) para evitar colisões entre tenants, e retenção de pelo menos 24–72 horas (maior que a janela máxima de retry) usando tabelas particionadas por tempo para limpeza O(1) com DROP TABLE.'
    },
    {
      prompt:
        'Descreva o que acontece se um pod da API de Pagamentos cair depois de chamar a Stripe/adquirente (que aprovou a cobrança), mas antes de atualizar idempotency_keys no Postgres de IN_PROGRESS para COMPLETED.',
      strongAnswerHint:
        'Duas proteções trabalham juntas: (1) repassar exatamente a mesma Idempotency-Key ao adquirente para que um retry contra o adquirente também seja seguro e retorne a cobrança original; (2) gravar um lease locked_until (ex.: 60 s) nas linhas IN_PROGRESS para que, após a recuperação da queda, um retry posterior ou worker de reconciliação reconsulte/reenvie com a mesma chave e avance a linha local para COMPLETED atomicamente.'
    },
    {
      prompt:
        'Por que você NÃO deve manter uma transação @Transactional do PostgreSQL aberta durante toda a chamada HTTP de 400 ms ao adquirente de cartão?',
      strongAnswerHint:
        'Segurar uma transação aberta durante I/O externo prende uma conexão do HikariCP por 400 ms+ (esgotando o pool rapidamente em picos), segura o horizonte MVCC do autovacuum e aumenta contenção de locks. Em vez disso, use o padrão de máquina de estados em 3 fases: Fase 1 (tx curta) insere IN_PROGRESS e commita; Fase 2 chama o adquirente fora de qualquer tx; Fase 3 (tx curta) grava o pagamento e muda a chave para COMPLETED.'
    }
  ],
  furtherReadingNotes: [
    'Guia clássico de produção cobrindo chaves de idempotência geradas pelo cliente, pontos atômicos de recuperação, validação de parâmetros e retries seguros.',
    'Referência concreta de contrato de API para headers Idempotency-Key, comportamento de trava concorrente 409, erros de divergência de parâmetros e poda de chaves em 24 horas.',
    'Análise aprofundada sobre tokens de cliente, armazenamento atômico, expiração de lease e idempotência ponta a ponta em microsserviços distribuídos.',
    'Rascunho de padronização especificando a sintaxe do header Idempotency-Key, 409 Conflict para requisições em voo e 422 Unprocessable Content para payloads divergentes.'
  ]
};
