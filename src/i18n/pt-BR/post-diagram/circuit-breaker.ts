import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Janela Deslizante por Contagem (Count-Based)',
      strengths:
        'Ring buffer em memória O(1) com tamanho amostral previsível (ex.: últimas 50 chamadas); reage em milissegundos durante picos de alta vazão.',
      weaknesses:
        'Mantém contagens antigas de falha indefinidamente em períodos de baixo tráfego (como às 3h), atrasando a recuperação ou disparando horas após um breve pico.',
      bestFor:
        'Serviços internos com QPS alto e estável nos quais a janela renova por completo a cada poucos segundos.'
    },
    {
      approach: 'Janela Deslizante por Tempo (Time-Based)',
      strengths:
        'Expira falhas antigas automaticamente após o horizonte configurado (ex.: 60 s), mantendo taxas de erro atualizadas entre picos diurnos e madrugadas calmas.',
      weaknesses:
        'Exige combinar com um minimumNumberOfCalls bem ajustado para que janelas de baixo volume não calculem percentuais ruidosos com 1 ou 2 requisições.',
      bestFor:
        'Maioria das APIs de produção e integrações com parceiros externos cujo tráfego varia ao longo do dia.'
    },
    {
      approach: 'Falha Rápida com Fallback em Cache / Degradado',
      strengths:
        'Transforma quedas de dependências em respostas degradadas abaixo de 20 ms (score em cache, regras locais, fila assíncrona) em vez de 503 ao usuário, preservando conversão.',
      weaknesses:
        'Introduz defasagem, limites de risco de negócio (ex.: teto de valor em pedidos degradados) e caminhos secundários que apodrecem se nunca forem testados em chaos testing.',
      bestFor:
        'Enriquecimentos não críticos, recomendações e checagens de fraude em camadas onde uma política degradada limitada é melhor do que parar todo o fluxo.'
    },
    {
      approach: 'Circuit Breaker por Instância vs Mesh/Gateway (Envoy Outlier Detection)',
      strengths:
        'Disjuntores na aplicação (Resilience4j) conhecem exceções de domínio, fallbacks tipados e risco de negócio; disjuntores de mesh/gateway (Envoy outlier detection) ejetam pods ruins em frotas poliglotas sem alterar código.',
      weaknesses:
        'Disjuntores por instância mantêm estado independente (50 pods enviando 5 sondas = 250 sondas na retomada), enquanto o mesh não possui contexto de domínio para fallbacks semânticos ou regras 4xx vs 5xx.',
      bestFor:
        'Use Envoy outlier detection para ejeção L7 de pods e limites de pool de conexões, combinado com Resilience4j na aplicação para máquinas de estado por parceiro e fallbacks tipados.'
    }
  ],
  failureModes: [
    {
      name: 'Disparar em Erros 4xx de Validação do Cliente Causando Queda Auto-Infligida',
      symptom:
        'Uma versão mobile envia payloads de cartão malformados gerando centenas de HTTP 400/422; o circuit breaker contabiliza como falha do parceiro, abre (OPEN) e bloqueia todos os clientes válidos.',
      mitigation:
        'Classifique exceções explicitamente: registre apenas falhas de infraestrutura/disponibilidade (5xx, timeouts, IOException) em recordExceptions e liste erros de validação/domínio (4xx, IllegalArgumentException) em ignoreExceptions.'
    },
    {
      name: 'Ignorar Lentidão 200 OK (Brownouts) Permitindo Exaustão de Threads',
      symptom:
        'O banco de um parceiro trava em lock e toda chamada de Fraude passa a responder HTTP 200 em 2,8 segundos — a taxa de erro segue em 0%, o disjuntor fica CLOSED e o Checkout esgota todas as 200 threads do Tomcat.',
      mitigation:
        'Configure slowCallDurationThreshold (ex.: 1,5 s, estritamente menor que seu timeout de saída) junto com slowCallRateThreshold (ex.: 50%) para abrir o circuito antes da saturação das threads.'
    },
    {
      name: 'minimumNumberOfCalls Baixo Disparando por Uma Oscilação às 3h',
      symptom:
        'Durante a madrugada de baixo tráfego, uma única perda transitória de pacote gera 1 falha em 1 chamada (100% de erro), abrindo o circuito por 30–60 segundos e acordando o plantão sem incidente real.',
      mitigation:
        'Defina minimumNumberOfCalls (ex.: 20) alto o suficiente para significância estatística e combine com uma janela TIME_BASED (ex.: 60 s) para que oscilações isoladas nunca abram o disjuntor.'
    },
    {
      name: 'Ausência de Fallback Gerando Experiência Pior que o Necessário',
      symptom:
        'O circuit breaker abre para OPEN e protege as threads do Checkout corretamente, mas deixa CallNotPermittedException vazar como HTTP 500 não tratado na tela inteira mesmo existindo cache ou regra local segura.',
      mitigation:
        'Forneça um método fallback tipado por dependência — sirva scores em cache ou enfileire revisão assíncrona nos fluxos de baixo risco, e retorne 503 estruturado + Retry-After apenas onde falhar fechado é obrigatório.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 (Java 21) — Circuit Breaker TIME_BASED no Resilience4j com Detecção de Lentidão e Fallback Tipado',
    summary:
      'Configura um circuit breaker TIME_BASED no Resilience4j que ignora erros 4xx de validação do cliente, dispara tanto em 5xx quanto em brownouts lentos acima de 1,5 s e aciona regras locais limitadas quando OPEN.'
  },
  quiz: {
    'cb-q1': {
      question:
        'Seu parceiro de Fraude sofre contenção de locks no banco e passa a retornar HTTP 200 OK após 2,6 segundos em vez de 20 ms. Seu circuit breaker tem failureRateThreshold = 50%, mas nenhum limiar de chamada lenta configurado. O que acontece?',
      options: [
        'O disjuntor abre imediatamente para OPEN porque respostas HTTP 200 acima de 1 segundo são tratadas automaticamente como 503.',
        'O disjuntor enxerga 0% de falhas HTTP, permanece CLOSED, e o Checkout continua bloqueando threads por 2,6 segundos até esgotar todo o pool de threads.',
        'O disjuntor transita direto para HALF-OPEN e reduz pela metade o tamanho do pool de threads do Checkout.',
        'O Spring Boot converte automaticamente chamadas HTTP 200 lentas em fallbacks em cache sem precisar de configuração no Resilience4j.'
      ],
      explanation:
        'Sem slowCallDurationThreshold e slowCallRateThreshold, o circuit breaker contabiliza apenas exceções e erros 5xx. Brownouts que retornam 200 OK devagar parecem "sucesso" enquanto prendem todas as threads até causar falha em cascata.'
    },
    'cb-q2': {
      question:
        'Por que um circuit breaker entra em HALF-OPEN em vez de voltar direto de OPEN para CLOSED quando waitDurationInOpenState expira?',
      options: [
        'Porque o estado CLOSED não consegue avaliar uma janela deslizante até que um operador reinicie o serviço.',
        'Porque HALF-OPEN desativa todos os timeouts para que o parceiro demore quanto tempo quiser.',
        'Porque clientes HTTP proíbem enviar tráfego após uma pausa de 30 segundos sem duas consultas DNS bem-sucedidas antes.',
        'Para testar a recuperação com segurança usando um pequeno lote limitado de sondas reais (ex.: 5 requisições) mantendo o tráfego principal protegido — evitando que uma enxurrada de 100% derrube uma dependência recém-recuperada.'
      ],
      explanation:
        'Saltar direto de OPEN para CLOSED despeja 100% do tráfego de produção sobre uma dependência ainda fria ou instável. HALF-OPEN libera apenas um pequeno lote de sondas: se passarem, fecha o circuito; se falharem, reabre direto para OPEN.'
    },
    'cb-q3': {
      question:
        'Um deploy bugado do frontend envia cupons inválidos fazendo sua API de Precificação retornar HTTP 400 Bad Request em 70% das requisições. Como seu circuit breaker deve tratar esses 4xx?',
      options: [
        'Ignorar exceções 4xx de validação/domínio via ignoreExceptions para que entrada inválida do chamador nunca abra o circuito e derrube o checkout de clientes saudáveis.',
        'Contabilizar cada 400 Bad Request como queda fatal da dependência e abrir para OPEN imediatamente.',
        'Retentar cada 400 Bad Request cinco vezes com backoff exponencial dentro do circuit breaker.',
        'Reduzir minimumNumberOfCalls para 1 de modo que o primeiro erro 400 abra o circuito.'
      ],
      explanation:
        'Erros HTTP 4xx de validação indicam que a dependência está viva aplicando regras de negócio — contá-los como falha de infraestrutura permite que um cliente malformado cause uma queda auto-infligida para todos os usuários.'
    },
    'cb-q4': {
      question:
        'Ao empilhar decorators do Resilience4j em uma chamada HTTP externa, que interação perigosa ocorre se Retry envolver CircuitBreaker sem filtrar exceções com cuidado?',
      options: [
        'O CircuitBreaker deixa de conseguir transitar de CLOSED para OPEN.',
        'O TimeLimiter para de impor prazos em sockets de rede lentos.',
        'Se o Retry não ignorar CallNotPermittedException, cada falha rápida de um circuito OPEN dispara laços inúteis de retry (ou amplifica carga em HALF-OPEN) — coloque CircuitBreaker fora do Retry ou exclua CallNotPermittedException das retentativas.',
        'Janelas deslizantes TIME_BASED revertem automaticamente para COUNT_BASED.'
      ],
      explanation:
        'Quando o Retry fica fora do CircuitBreaker, cada tentativa passa pelo disjuntor; se o Retry não ignorar CallNotPermittedException, desperdiça CPU e latência retentando falhas rápidas. Ordenar Bulkhead → CircuitBreaker → TimeLimiter → Retry (ou ignorar CallNotPermittedException no Retry externo) evita brigar com o disjuntor.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Nosso serviço de Checkout chama uma API externa de Fraude. Ontem a API de Fraude passou de 20 ms para 3 s e até o endpoint /catalog, sem relação nenhuma, caiu com 504. Como impedir essa cascata?',
      strongAnswerHint:
        'Explique a exaustão do pool de threads: threads do Tomcat bloqueadas por 3 s no parceiro deixaram /catalog sem threads. Resolva em camadas: (1) timeouts rígidos de conexão e leitura, (2) Bulkhead isolando a concorrência de Fraude do restante do serviço, (3) Circuit Breaker TIME_BASED com failureRateThreshold e slowCallDurationThreshold (< timeout de leitura) além de minimumNumberOfCalls, e (4) fallback seguro ao domínio (regras locais + revisão assíncrona para pedidos pequenos; falhar fechado para valores altos).'
    },
    {
      prompt:
        'Você roda 60 réplicas do Checkout no Kubernetes, cada uma com um Circuit Breaker Resilience4j em memória configurado com permittedNumberOfCallsInHalfOpenState = 5. O que acontece quando o cooldown de 30 s expira e como mitigar?',
      strongAnswerHint:
        'Como disjuntores por instância mantêm estado independente, todos os 60 pods podem entrar em HALF-OPEN quase ao mesmo tempo, disparando até 60 × 5 = 300 sondas simultâneas sobre um parceiro frágil (enxurrada sincronizada de sondas). Mitigue adicionando jitter ao waitDurationInOpenState, mantendo poucas sondas por pod (1–3), combinando com Envoy outlier detection / load shedding no gateway ou coordenando sinais de saúde.'
    },
    {
      prompt:
        'Quando um Circuit Breaker deve falhar fechado (retornar 503) versus servir um fallback degradado 200? Dê exemplos concretos de pagamentos e e-commerce.',
      strongAnswerHint:
        'Degrade graciosamente (200 com cache/padrão ou fila assíncrona) em enriquecimentos não críticos: recomendações de produtos, saldo visual de pontos de fidelidade, prazo estimado de entrega ou análise de fraude de baixo valor respaldada por regras locais + revisão posterior. Falhe fechado (503 rápido + Retry-After) quando servir dados defasados ou estimados viola invariantes financeiras ou de segurança: transferências de alto valor, débitos em ledger, verificação de senha/MFA ou triagem regulatória de sanções.'
    }
  ],
  furtherReadingNotes: [
    'Referência canônica explicando a máquina de estados Closed, Open e Half-Open, a analogia elétrica e como o fail-fast protege os recursos do chamador.',
    'Documentação oficial completa de produção cobrindo ring buffers COUNT_BASED vs TIME_BASED, limiares de chamadas lentas, ignoreExceptions e ordem dos decorators.',
    'Guia arquitetural detalhado sobre estratégias de fallback, monitoramento de transições de estado, concorrência e combinação de circuit breakers com retries.'
  ]
};
