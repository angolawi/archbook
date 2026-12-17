import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Retry Imediato (0 ms)',
      strengths:
        'Recupera em milissegundos de um pacote perdido isolado ou failover rápido de líder quase sem latência extra em falhas pontuais.',
      weaknesses:
        'Martela instantaneamente um serviço já sobrecarregado, transformando pequenos brownouts em auto-DDoS — especialmente quando multiplicado em várias camadas.',
      bestFor:
        'Falhas transitórias raríssimas de rede apenas quando limitado a 1 tentativa e protegido por circuit breaker ou cota de retries.'
    },
    {
      approach: 'Backoff Exponencial Fixo',
      strengths:
        'Concede janelas de recuperação progressivamente maiores (100 ms → 200 ms → 400 ms) em vez de bombardear o destino a cada milissegundo.',
      weaknesses:
        'Agendamentos determinísticos sincronizam milhares de clientes em ondas de efeito manada que derrubam repetidamente o serviço alvo.',
      bestFor:
        'Jobs em segundo plano single-tenant ou workers de baixíssima concorrência onde colisões entre clientes são desprezíveis.'
    },
    {
      approach: 'Backoff Exponencial + Full Jitter',
      strengths:
        'Randomiza cada espera uniformemente em [0, min(cap, base × 2^n)], quebrando picos sincronizados e minimizando tanto o trabalho total quanto o tempo de recuperação.',
      weaknesses:
        'Ainda permite amplificação de até R× se o serviço destino cair por completo e, sozinho, não impede amplificação em múltiplas camadas.',
      bestFor:
        'Padrão de produção para retries HTTP/gRPC em camada única contra erros transitórios 503, 429 e timeouts.'
    },
    {
      approach: 'Retry Budget + Propagação de Deadline',
      strengths:
        'Limita a sobrecarga global de retries da frota a ≤ 10% (máx. 1,1×) em quedas totais e cancela requisições zumbi cujo chamador já estourou o timeout.',
      weaknesses:
        'Exige acompanhar a proporção compartilhada de sucessos/retries por destino e propagar cabeçalhos de deadline consistentemente em todos os saltos.',
      bestFor:
        'Malhas de microsserviços de alta vazão e fluxos críticos de pagamento/checkout que precisam sobreviver a brownouts sem efeito cascata.'
    }
  ],
  failureModes: [
    {
      name: 'Tempestade Multiplicativa de Retries em Várias Camadas (3^N)',
      symptom:
        'Um pico breve de 15% de erro no Parceiro de Pagamento dispara 3× retries no Checkout, 3× no API Gateway e 3× nos Clientes Mobile — despejando 27× tráfego que trava a CPU em 100% até tudo cair.',
      mitigation:
        'Faça retry em UMA única camada bem definida (geralmente a borda ou o chamador imediato), desative retries automáticos em SDKs/proxies intermediários e imponha um Retry Budget de 10% por serviço.'
    },
    {
      name: 'Efeito Manada Sincronizado Sem Jitter',
      symptom:
        'Após um soluço de 1 segundo no destino, 5.000 clientes dormem 100 ms, depois 200 ms e depois 400 ms em uníssono — causando picos dente-de-serra de CPU que derrubam o serviço a cada intervalo.',
      mitigation:
        'Aplique sempre Full Jitter — espera = random(0, min(cap, base × 2^tentativa)) — e respeite cabeçalhos Retry-After retornados em respostas HTTP 429 e 503.'
    },
    {
      name: 'Reenviar Mutações Não Idempotentes Gerando Cobranças Duplicadas',
      symptom:
        'O Checkout sofre read timeout de 2 segundos em POST /charges depois que o parceiro de pagamento já efetivou o débito; o retry automático cobra o cartão do cliente duas (ou três) vezes.',
      mitigation:
        'Nunca reenvie POSTs mutáveis às cegas. Exija uma Idempotency-Key gerada pelo cliente e persistida atomicamente no receptor, restringindo retries apenas a erros transitórios (503, 429, IO/timeout) — nunca 400/404/422.'
    },
    {
      name: 'Falta de Connect/Read Timeouts Esgotando Threads do Tomcat',
      symptom:
        'Um cliente HTTP usa read timeout infinito ou de 60 segundos por padrão; quando um parceiro trava em uma query bloqueada no banco, todas as 200 worker threads do Tomcat ficam presas e congelam endpoints saudáveis.',
      mitigation:
        'Configure explicitamente tanto connect timeout (ex.: 300–500 ms) quanto read timeout (ex.: 1,5–2 s) em cada bean RestClient/WebClient, limitando-os ainda pelo deadline ponta a ponta propagado.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 (Java 21) — Timeouts no RestClient + Retry Resilience4j com Full Jitter e Idempotency-Key',
    summary:
      'Configura connect timeout (500 ms) e read timeout (2 s) explícitos no RestClient, anexa o cabeçalho Idempotency-Key para retries seguros de mutação e envolve a chamada em um Retry do Resilience4j com backoff exponencial randomizado (jitter) apenas para falhas transitórias 503/IO.'
  },
  quiz: {
    'ret-q1': {
      question:
        'Sua arquitetura de checkout tem três saltos: Cliente Mobile → API Gateway → API de Checkout → Parceiro de Pagamento. Cada um dos três chamadores habilita 3 retries automáticos em erros 503. Se o Parceiro sofrer um brownout breve, qual é a pior amplificação de tráfego no destino?',
      options: [
        '3× (apenas o salto mais interno faz retry enquanto os externos aguardam).',
        '9× (3 + 3 + 3 retries aditivos somados entre as três camadas).',
        '27× (3 × 3 × 3 de amplificação multiplicativa entre as três camadas).',
        '1,1× (o protocolo HTTP limita retries automaticamente entre microsserviços).'
      ],
      explanation:
        'Retries se multiplicam pela profundidade da chamada: cada uma das 3 tentativas do Cliente Mobile dispara até 3 tentativas no API Gateway (9×), cada qual disparando até 3 tentativas na API de Checkout (27×). Sempre faça retry em uma única camada e limite o volume total com uma cota de retries.'
    },
    'ret-q2': {
      question:
        'Após um engasgo de 1 segundo no Parceiro de Pagamento, 5.000 clientes falham em t = 0 e usam backoff exponencial determinístico (100 ms, 200 ms, 400 ms). Por que o parceiro continua caindo mesmo com os clientes espaçando as tentativas?',
      options: [
        'Porque todos os 5.000 clientes dormem exatamente os mesmos intervalos determinísticos e acordam em picos sincronizados de efeito manada; adicionar Full Jitter sorteia esperas em [0, min(cap, base × 2^n)] para achatar a carga.',
        'Porque backoff exponencial é incompatível com conexões keep-alive do HTTP/2.',
        'Porque 100 ms é longo demais e os clientes deveriam reenviar imediatamente com atraso de 0 ms.',
        'Porque o TCP converte retries determinísticos automaticamente em broadcasts UDP.'
      ],
      explanation:
        'Backoff exponencial fixo sem jitter preserva a sincronização dos clientes: quem falhou junto tenta de novo junto em t = 100 ms, 300 ms e 700 ms. O Full Jitter distribui os retries uniformemente pela janela para que o servidor receba um fluxo suave em vez de marteladas.'
    },
    'ret-q3': {
      question:
        'Qual combinação de resposta/falha HTTP e tipo de requisição é SEGURA para retry automático a partir da API de Checkout?',
      options: [
        'HTTP 400 Bad Request em POST /v1/charges com número de cartão inválido.',
        'HTTP 404 Not Found em GET /v1/customers/99999.',
        'Um read timeout de socket em POST /v1/charges sem cabeçalho Idempotency-Key.',
        'HTTP 503 Service Unavailable ou timeout de socket em POST /v1/charges contendo um cabeçalho Idempotency-Key estável garantido pelo receptor.'
      ],
      explanation:
        'Nunca reenvie erros 4xx de cliente (400/404/422), pois repetir a mesma entrada inválida falhará igualmente, e nunca reenvie POSTs mutáveis após timeout sem Idempotency-Key — a primeira tentativa pode já ter cobrado o cartão.'
    },
    'ret-q4': {
      question:
        'Você já aplica retries em camada única com Full Jitter (máximo de 3 tentativas), mas quando o Parceiro de Pagamento cai 100% (hard-down), sua frota ainda envia 3× o tráfego normal. Quais dois mecanismos evitam auto-DDoS e trabalho desperdiçado?',
      options: [
        'Remover todos os connect e read timeouts para as requisições esperarem até o parceiro reiniciar.',
        'Um Retry Budget por serviço (limitando retries a ≤ 10% do volume normal via token bucket) combinado com Propagação de Deadline ponta a ponta para abortar quando restar pouco tempo.',
        'Voltar do Full Jitter para retries imediatos de 0 ms para os erros terminarem mais rápido.',
        'Habilitar 3× retries em cada gateway e proxy intermediário para dividir a carga.'
      ],
      explanation:
        'Limites de retry por requisição não enxergam uma queda global da frota. Um Retry Budget de 10% limita a carga total a 1,1× quando o destino está fora do ar, enquanto a Propagação de Deadline cancela chamadas cedo quando o orçamento do chamador já está quase esgotado.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Nosso serviço de checkout travou por completo durante 2 minutos de lentidão em uma API terceirizada de frete, mesmo com 80% do tráfego apenas navegando em páginas de produto que nem chamam frete. Diagnostique o problema e explique como corrigi-lo.',
      strongAnswerHint:
        'Clássico esgotamento de pool de threads causado por ausência ou excesso de connect/read timeouts no RestClient/WebClient de frete: sockets presos ocuparam todas as 200 worker threads compartilhadas do Tomcat. Corrija imediatamente definindo connect timeout (300–500 ms) e read timeout (1–2 s) explícitos, e adicione isolamento por bulkhead (pool dedicado/semáforo para frete) mais um circuit breaker para impedir que um terceiro lento paralise endpoints saudáveis.'
    },
    {
      prompt:
        'Projete uma estratégia de retry para um checkout de 4 saltos (Mobile → Edge Gateway → Order Service → Payment Service → Banco). Onde ficam os retries, como evitar tempestades e como impedir cobranças duplicadas?',
      strongAnswerHint:
        'Faça retry em UMA única camada por fronteira de falha (ex.: Payment Service reenvia 503/timeouts transitórios do Banco; camadas intermediárias propagam erros sem empilhar retries para evitar amplificação 3^N). Exija Idempotency-Keys geradas pelo cliente em todas as mutações de pagamento, use tentativas limitadas (2–3) com Full Jitter, respeite Retry-After, limite a frota com um Retry Budget de 10% e propague X-Request-Deadline ponta a ponta para nenhum retry rodar após o SLO do chamador.'
    },
    {
      prompt:
        'Explique a diferença entre Backoff Exponencial Fixo, Equal Jitter e Full Jitter — e por que a AWS recomenda Full Jitter sob alta contenção.',
      strongAnswerHint:
        'O backoff exponencial fixo dorme base × 2^n deterministicamente, mantendo clientes que falharam juntos sincronizados em ondas de efeito manada. O Equal Jitter dorme metade da janela mais random(0, metade), garantindo espera mínima mas ainda concentrando clientes na segunda metade. O Full Jitter dorme random(0, min(cap, base × 2^n)), espalhando retries uniformemente por toda a janela — simulações da AWS mostram que o Full Jitter entrega o menor trabalho total no servidor e a conclusão mais rápida.'
    }
  ],
  furtherReadingNotes: [
    'Guia definitivo de Marc Brooker na AWS cobrindo dimensionamento de timeouts, amplificação de retries, retry budgets com token bucket e por que retries devem viver em uma única camada.',
    'Simulação clássica da AWS comparando No Jitter, Full Jitter, Equal Jitter e Decorrelated Jitter sob alta contenção, provando como o Full Jitter quebra o efeito manada.',
    'Documentação oficial para Java/Spring Boot detalhando RetryConfig, IntervalFunction.ofExponentialRandomBackoff, predicados de exceção e métricas Micrometer.',
    'Manual de produção do Google SRE apresentando retry budgets de 10% por cliente, throttling no cliente, load shedding e propagação de deadline ponta a ponta.'
  ]
};
