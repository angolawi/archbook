import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Ledger Append-Only de Partidas Dobradas vs Linha Mutável de Saldo',
      strengths:
        'Todo centavo é conservado por lançamentos de soma zero (DÉBITO + CRÉDITO = 0) em unidades mínimas inteiras, entregando trilha imutável e auditável pelo regulador sem erro de arredondamento.',
      weaknesses:
        'Maior amplificação de escrita (duas+ linhas de diário além da atualização de saldo materializado por transferência) e disciplina de schema mais rígida frente a um UPDATE accounts SET balance ingênuo.',
      bestFor:
        'Trilhos centrais de pagamento (Pix, FedNow, SEPA Instant), carteiras digitais, tesouraria e qualquer custódia financeira regulada.'
    },
    {
      approach: 'Orquestração no Zeebe vs Coreografia no Kafka para Liquidação',
      strengths:
        'O Camunda/Zeebe persiste em Raft a máquina de estados de cada Pix, boundary timers, correlação de mensagens por E2EID e histórico visual — evitando lógica de timeout espalhada por tópicos.',
      weaknesses:
        'Adiciona um cluster orquestrador stateful dedicado para operar e monitorar, enquanto a coreografia pura em Kafka dispensa motor de workflow ao custo de recuperação de timeout opaca.',
      bestFor:
        'Liquidações multi-etapa em câmaras de compensação com loops estritos de timeout, compensações e exigências de rastreabilidade regulatória.'
    },
    {
      approach: 'Reserva Pendente + Consulta de Status vs Estorno Cego em Timeout',
      strengths:
        'Manter os fundos congelados em Reserva Pendente (Pending Hold) e consultar GetTransactionStatus(e2eId) com backoff + jitter elimina perda dupla de dinheiro quando o SPI liquidou logo antes do ACK expirar.',
      weaknesses:
        'O pagador vê o valor retido por alguns segundos extras durante instabilidades no clearing em vez de um estorno imediato, exigindo UX clara de "em processamento".',
      bestFor:
        'Toda chamada externa de liquidação interbancária (SPI pacs.008, autorizações de cartão, TEDs) em que timeouts de rede carregam desfecho desconhecido.'
    },
    {
      approach: 'Lock em Linha Única Quente vs Sub-Ledgers em Buckets de Conta',
      strengths:
        'Particionar uma conta omnibus de liquidação ou de grande lojista em N sub-contas (ex.: 32 buckets) elimina o gargalo de serialização do SELECT ... FOR UPDATE no PostgreSQL acima de 5k TPS.',
      weaknesses:
        'Ler o saldo agregado do lojista exige somar os buckets (ou manter uma projeção assíncrona), enquanto o lock em linha única é trivial para contas de varejo comuns.',
      bestFor:
        'Contas omnibus de clearing em altíssima vazão, grandes marketplaces e recebedores de Black Friday que não podem serializar em uma única tupla no Postgres.'
    }
  ],
  failureModes: [
    {
      name: 'Auto-Compensação em Timeout Desconhecido Criando Perda Dupla de Dinheiro',
      symptom:
        'O SPI dá timeout ao devolver pacs.002 após o envio de pacs.008; uma saga ingênua libera imediatamente a reserva de R$ 120 da Alice enquanto o SPI liquidou R$ 120 para Bob 100 ms depois — o banco absorve prejuízo irrecuperável de R$ 120 a cada timeout.',
      mitigation:
        'Trate timeouts estritamente como DESCONHECIDOS, nunca como REJEITADOS. Mantenha a Reserva Pendente congelada e dispare um boundary timer no Zeebe para consultar GetTransactionStatus(e2eId) com backoff exponencial + jitter até receber SETTLED ou REJECTED definitivo.'
    },
    {
      name: 'Erro de Arredondamento em Ponto Flutuante Quebrando o SUM=0 do Ledger',
      symptom:
        'Usar colunas double/float IEEE-754 para valores em BRL ou USD introduz desvios fracionários (0.1 + 0.2 = 0.30000000000000004), fazendo os totais diários de liquidação no Banco Central divergirem por centavos aleatórios e reprovando auditorias.',
      mitigation:
        'Armazene e calcule todos os valores monetários estritamente como inteiros de 64 bits com sinal em centavos (Java long / SQL BIGINT) junto ao código da moeda, exigindo SUM(amount_cents) = 0 em todo lançamento.'
    },
    {
      name: 'Contenção de Row-Lock em Conta Quente de Lojista Serializando 5k TPS',
      symptom:
        'Em uma promoção relâmpago, milhares de compradores pagam o mesmo marketplace ou compartilham a conta única de Liquidação SPI; o SELECT ... FOR UPDATE no Postgres enfileira toda transação na mesma linha, jogando o p99 acima de 10 s e esgotando o HikariCP.',
      mitigation:
        'Particione contas omnibus de liquidação e grandes lojistas em N sub-contas fatiadas (ex.: settlement_clearing_00..31) selecionadas por hash(endToEndId) % N, impondo ordem determinística de lock por account_id para evitar deadlocks.'
    },
    {
      name: 'Falta de Conciliação Escondendo Desvio Silencioso com o Banco Central',
      symptom:
        'Um deploy com bug ou hotfix manual descarta um callback de liquidação ou posta um estorno duplicado — como as métricas internas seguem verdes, o banco só descobre semanas depois uma diferença de seis dígitos frente às reservas do SPI.',
      mitigation:
        'Execute conciliação contínua T+0 em streaming mais conciliação batch automatizada T+1 comparando cada E2EID e soma líquida entre o ledger interno no Postgres e os extratos oficiais do SPI, acionando plantão a qualquer diferença de 1 centavo.'
    }
  ],
  codeExample: {
    title: 'Java 21 / Spring Boot 3 + Camunda Zeebe — Ledger de Partidas Dobradas com E2EID Atômico e Outbox',
    summary:
      'Implementa um ledger append-only de partidas dobradas em centavos inteiros (invariante SUM = 0), idempotência atômica por end_to_end_id, publicação via Outbox Transacional e workers @JobWorker do Zeebe que efetivam ou compensam reservas com segurança.'
  },
  quiz: {
    'pix-q1': {
      question:
        'Por que o núcleo de um sistema de pagamentos instantâneos estilo Pix deve armazenar dinheiro em um ledger append-only de partidas dobradas em centavos inteiros em vez de uma coluna mutável de saldo em ponto flutuante?',
      options: [
        'Porque o PostgreSQL proíbe instruções UPDATE em tabelas que contenham identificadores financeiros.',
        'Porque números de ponto flutuante não podem ser transmitidos dentro de payloads JSON sobre HTTPS.',
        'Porque aritmética binária de ponto flutuante introduz erros de arredondamento e sobrescritas mutáveis destroem o histórico — enquanto centavos inteiros com lançamentos append-only de soma zero (SUM = 0) garantem exatidão e auditabilidade regulatória completa.',
        'Porque tabelas append-only dispensam automaticamente backups e replicação de banco de dados.'
      ],
      explanation:
        'Floats IEEE-754 não representam frações decimais como 0,10 ou 120,50 com exatidão, e sobrescrever uma coluna de saldo apaga como aquele valor foi formado. Centavos inteiros (BIGINT/long) somados a lançamentos balanceados de DÉBITO/CRÉDITO (SUM = 0) preservam precisão e trilha imutável.'
    },
    'pix-q2': {
      question:
        'Alice toca em Pagar em um 4G instável, sua API commita a reserva de R$ 120 e o HTTP 200 cai antes de chegar ao celular, fazendo o app reenviar POST /pix/transfers. O que garante que ela nunca seja cobrada duas vezes?',
      options: [
        'Aplicar uma restrição UNIQUE no PostgreSQL sobre endToEndId / Idempotency-Key dentro da exata mesma transação ACID que cria a Reserva Pendente, devolvendo o status original em caso de conflito.',
        'Guardar uma flag de 5 segundos em um HashMap em memória dentro de um único pod Spring Boot.',
        'Pedir ao aplicativo móvel para desabilitar completamente retries HTTP em redes celulares.',
        'Rodar um cron noturno que tenta adivinhar transferências parecidas e estorna uma delas.'
      ],
      explanation:
        'Amarrar o registro UNIQUE de endToEndId + Idempotency-Key e a Reserva Pendente na mesma transação ACID do PostgreSQL fecha toda janela de crash entre a deduplicação e a movimentação do dinheiro.'
    },
    'pix-q3': {
      question:
        'Sua Saga no Zeebe envia um pacs.008 ISO 20022 para a Câmara de Liquidação do Banco Central (SPI), e a rede dá timeout antes do retorno do pacs.002. Qual é a ÚNICA ação financeiramente segura?',
      options: [
        'Liberar imediatamente a Reserva Pendente de R$ 120 da Alice para que ela não veja atraso no saldo.',
        'Manter a Reserva Pendente congelada e disparar um boundary timer no Zeebe para consultar GetTransactionStatus(e2eId) com backoff exponencial + jitter até o SPI devolver um veredito definitivo SETTLED ou REJECTED.',
        'Gerar um endToEndId totalmente novo e reenviar o pacs.008 na hora para acelerar a liquidação.',
        'Deletar a linha da transferência pendente no Postgres e retornar HTTP 500 ao aplicativo.'
      ],
      explanation:
        'Um timeout no clearing é um desfecho DESCONHECIDO, nunca uma rejeição — o SPI pode ter liquidado o valor para Bob 100 ms depois. Estornar no escuro cria perda dupla de dinheiro, e gerar um novo E2EID arrisca pagar Bob duas vezes.'
    },
    'pix-q4': {
      question:
        'Mesmo com ledger ACID de partidas dobradas, orquestração no Zeebe e Outbox Transacional para o Kafka, por que trilhos de pagamento instantâneo em produção ainda executam Conciliação Automatizada T+0 e T+1?',
      options: [
        'Porque tópicos do Kafka apagam automaticamente linhas commitadas do PostgreSQL após 24 horas.',
        'Porque constraints UNIQUE no PostgreSQL param de funcionar quando o tráfego passa de 1.000 TPS.',
        'Porque a conciliação substitui a necessidade de checagens de fraude e limites em tempo real.',
        'Porque o trilho externo de clearing (SPI) é uma fonte de verdade independente — a conciliação automatizada T+0/T+1 comprova que cada E2EID e total do ledger interno bate até o último centavo com o extrato do Banco Central.'
      ],
      explanation:
        'A conciliação automatizada é o laço final de controle financeiro: ela cruza seus totais internos de partidas dobradas contra os extratos de liquidação do SPI para flagrar bugs, callbacks perdidos ou desvios operacionais antes que centavos virem milhões.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Descreva ponta a ponta o que acontece quando Alice envia R$ 120,00 via Pix para bob@pix.br, explicando como manter o p99 abaixo de 2,5 segundos sem risco de cobrança dupla ou dinheiro perdido.',
      strongAnswerHint:
        'Cubra 6 etapas coesas: (1) Resolver a chave via DICT em cache Redis (< 15 ms, TTL curto + invalidação por revogação); (2) Executar checagem de fraude e limite noturno no Redis (< 40 ms); (3) Em uma única tx ACID no Postgres, impor UNIQUE(endToEndId, idempotencyKey), travar o saldo de Alice (SELECT ... FOR UPDATE) e gravar a Reserva Pendente em partidas dobradas em centavos inteiros (SUM = 0); (4) Orquestrar via Saga Camunda/Zeebe o envio de pacs.008 ao SPI e espera do pacs.002; (5) Em timeout, nunca auto-estornar — consultar GetTransactionStatus(e2eId) com backoff + jitter até SETTLED/REJECTED definitivo; (6) Efetivar o débito + gravar PaymentSettled no Outbox Transacional → Kafka, com conciliação contínua T+0/T+1.'
    },
    {
      prompt:
        'Na Black Friday, um grande marketplace recebe 4.000 Pix por segundo na mesma conta recebedora (e todas as transferências tocam a conta única de Liquidação SPI do seu banco). Seu p99 no PostgreSQL salta para 12 segundos. Como resolver o hotspot sem abrir mão da contabilidade de soma zero?',
      strongAnswerHint:
        'Identifique a contenção de row-lock do SELECT ... FOR UPDATE em contas quentes/omnibus. Resolva com Sub-Ledgers em Buckets Fatiados (ex.: 32–64 buckets para SPI_CLEARING e grandes lojistas, roteando créditos por hash(endToEndId) % N) para que transações concorrentes travem tuplas disjuntas preservando SUM = 0 em todo diário. Para fluxos puramente de crédito do lojista, também é possível gravar lançamentos append-only sem lock e consolidar o saldo materializado via micro-batching.'
    },
    {
      prompt:
        'Por que muitas fintechs escolhem orquestração com Camunda/Zeebe em vez de coreografia pura com Kafka para liquidação Pix, e como o Zeebe sobrevive à queda de um pod no meio da transferência?',
      strongAnswerHint:
        'A liquidação Pix tem regras temporais rígidas (boundary timers de timeout incerto, polling exponencial de status, compensação explícita em pacs.002 RJCT e correlação por E2EID). Em coreografia pura no Kafka, a recuperação de timeout e a visibilidade do estado se fragmentam entre microsserviços e tópicos de retry. O Zeebe replica cada transição de estado e timer em um quorum Raft (PC/EC), então se um pod Spring Boot cair, outro worker retoma o passo exato de forma idempotente usando o mesmo E2EID.'
    }
  ],
  furtherReadingNotes: [
    'Documentação oficial do Banco Central do Brasil detalhando a arquitetura 24×7 do Pix (SPI), o Diretório de Chaves (DICT) e as metas rígidas de latência ponta a ponta.',
    'Guia clássico de engenharia sobre lançamentos contábeis imutáveis, partidas dobradas, lançamentos de ajuste e por que sistemas financeiros nunca sobrescrevem histórico.',
    'Visão geral arquitetural da máquina de estados replicada em Raft do Zeebe, job workers, correlação de mensagens e boundary timers duráveis para sagas financeiras.',
    'Relato real de engenharia da Stripe sobre como construir um ledger imutável de partidas dobradas em alta escala com conciliação automatizada contínua.'
  ]
};
