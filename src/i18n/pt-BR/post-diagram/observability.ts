import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Métricas (RED/USE + Exemplars)',
      strengths:
        'Agregação temporal ultrabarata em alto tráfego; ideal para alertas de burn-rate de SLO em tempo real, dashboards e salto direto para um trace via Exemplars.',
      weaknesses:
        'Não suporta identificadores ilimitados (userId, orderId) sem explodir a cardinalidade do TSDB; mostra o que degradou, mas não qual payload ou linha de código exata falhou.',
      bestFor:
        'Monitoramento contínuo da frota, acompanhamento de SLOs de latência p95/p99, saturação de HikariCP/Kafka e acionamento de plantão.'
    },
    {
      approach: 'Logs JSON Estruturados (MDC traceId)',
      strengths:
        'Captura contexto rico de alta cardinalidade (orderId, tenantId, stack traces, motivos de validação) pesquisável pelo traceId em todos os pods.',
      weaknesses:
        'Caros para ingerir e indexar em alto volume; inúteis para reconstruir cascatas de latência entre serviços sem correlação por traceId.',
      bestFor:
        'Descobrir exatamente por que uma requisição ou regra de negócio falhou depois que métricas e traces isolam o salto problemático.'
    },
    {
      approach: 'Traces Distribuídos (Head Sampling 1%)',
      strengths:
        'Sobrecarga mínima de CPU, rede e armazenamento porque 99% dos traces são descartados na borda antes mesmo de serializar ou enviar spans.',
      weaknesses:
        'A decisão ocorre antes de saber o desfecho da requisição, descartando silenciosamente 99% dos erros HTTP 500 raros e picos de cauda p99.9.',
      bestFor:
        'Serviços de borda de altíssima vazão onde o perfil médio de latência importa mais do que capturar toda falha esporádica.'
    },
    {
      approach: 'Traces Distribuídos (OTel Tail Sampling)',
      strengths:
        'Inspeciona traces completos no OpenTelemetry Collector para reter 100% dos erros e outliers lentos (> 1 s) mantendo apenas 1% do tráfego saudável.',
      weaknesses:
        'Exige buffer em memória no Collector (~5–30 s) e roteamento consistente por traceId (load-balancing exporter) para reunir todos os spans no mesmo nó.',
      bestFor:
        'Microsserviços em produção e fluxos críticos de pagamento/checkout onde capturar toda falha rara e pico de latência é essencial sem pagar por 100% de retenção.'
    }
  ],
  failureModes: [
    {
      name: 'Explosão de Cardinalidade em Labels de Métrica Derrubando o Prometheus (OOM)',
      symptom:
        'Um dev marca um timer do Micrometer com user_id, order_id ou URLs cruas sem template (/orders/f8a1...); as séries ativas saltam de 10k para 5M+, esgotando a RAM do Prometheus e matando os alertas durante um incidente.',
      mitigation:
        'Exija labels estritamente limitados (template de rota, classe de status, região) via lowCardinalityKeyValue() e limites de cardinalidade no MeterFilter, movendo IDs para logs JSON e atributos de span.'
    },
    {
      name: 'Falta de Propagação de traceparent no Kafka / Pools Async Quebrando Traces',
      symptom:
        'Requisições HTTP geram traces íntegros até o Checkout, mas consumidores Kafka ou executores @Async iniciam novos traceIds raiz — deixando o time cego para a query de 3,8 s no Banco de Billing dentro do consumidor.',
      mitigation:
        'Habilite observabilidade no KafkaTemplate e no ConcurrentKafkaListenerContainerFactory (setObservationEnabled(true)) para propagar W3C traceparent nos headers do Kafka, e envolva executores assíncronos com ContextPropagatingTaskDecorator.'
    },
    {
      name: 'Vazamento de PII e Tokens em Agregadores de Logs Sem Redação',
      symptom:
        'Logs verbosos de requisição/resposta despejam JWTs de Authorization, números de cartão, e-mails ou CPFs no Loki/Elasticsearch, gerando violações graves de LGPD/GDPR/PCI-DSS e vazamento de credenciais.',
      mitigation:
        'Nunca logue corpos crus de requisição nem headers de autenticação no código, mascare campos sensíveis nos serializadores estruturados e rode processadores centrais de redação no OTel Collector como barreira obrigatória antes da exportação.'
    },
    {
      name: 'Fadiga de Alertas por CPU em Vez de Alertas de Burn-Rate de SLO',
      symptom:
        'O plantão recebe 40 chamados por semana por picos passageiros de 85% de CPU em pods saudáveis com autoscaling, enquanto erros reais no checkout se perdem no ruído do Slack.',
      mitigation:
        'Acione humanos apenas por sintomas sentidos pelo usuário — alertas de burn-rate de SLO em múltiplas janelas baseados em taxa de erro e latência p99 (RED) — deixando métricas USE de recurso (CPU, memória, disco) para dashboards diagnósticos ou tickets sem urgência.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 (Java 21) — Micrometer Observation API, Tags Limitadas e Propagação W3C traceparent no Kafka',
    summary:
      'Separa tags de baixa cardinalidade para métricas Prometheus de atributos de alta cardinalidade em spans OpenTelemetry usando a Observation API do Micrometer, enquanto ativa propagação automática de W3C traceparent nos headers do Spring Kafka.'
  },
  quiz: {
    'obs-q1': {
      question:
        'Um engenheiro adiciona `user_id` como label do Prometheus em `http_server_requests_seconds` para investigar um checkout lento de um cliente VIP. O que acontece em produção com 5 milhões de usuários?',
      options: [
        'O Prometheus faz hash automático de user_id em 10 buckets com zero impacto de memória.',
        'O Spring Boot rejeita a métrica em tempo de compilação.',
        'A latência cai porque o Prometheus faz cache da resposta de cada usuário.',
        'As séries temporais ativas explodem para milhões de combinações únicas, esgotando a RAM do TSDB do Prometheus e causando OOM no monitoramento — IDs de alta cardinalidade pertencem a logs estruturados e atributos de span.'
      ],
      explanation:
        'O Prometheus indexa cada combinação única de pares label=valor como uma série temporal distinta em memória. Labels ilimitados como user_id, order_id ou UUIDs crus causam explosão de cardinalidade; mantenha labels de métrica limitados (template de rota, status) e coloque IDs em logs JSON ou atributos de span.'
    },
    'obs-q2': {
      question:
        'Seu serviço de Checkout publica um evento no Kafka e o consumidor de Billing enfrenta um lock SQL de 3,8 segundos. No Grafana Tempo, Checkout e Billing aparecem como dois traces totalmente separados. O que faltou?',
      options: [
        'Aumentar o intervalo de scrape do Prometheus de 15 s para 60 s.',
        'Propagar o contexto W3C `traceparent` nos headers dos registros Kafka (por exemplo, habilitando observation tanto no KafkaTemplate quanto na factory do listener Kafka).',
        'Trocar os logs de JSON para texto puro.',
        'Definir o fator de replicação do Kafka para 1.'
      ],
      explanation:
        'O tracing distribuído só permanece conectado através de brokers assíncronos quando o produtor injeta o W3C `traceparent` nos headers do registro Kafka e o consumidor o extrai para iniciar um span filho.'
    },
    'obs-q3': {
      question:
        'A 50.000 req/s, armazenar 100% dos traces estoura o orçamento de observabilidade, mas head sampling de 1% vive deixando escapar um bug HTTP 500 intermitente de 0,2%. Qual estratégia resolve ambos os problemas?',
      options: [
        'Desligar totalmente o tracing e depender apenas de gráficos de CPU.',
        'Reduzir ainda mais o head sampling para 0,01% para cortar custos.',
        'Usar Tail Sampling no OpenTelemetry Collector para guardar spans em buffer por alguns segundos e reter 100% dos traces com erro ou lentos (> 1 s), amostrando apenas ~1% do tráfego saudável.',
        'Armazenar stack traces inteiros dentro de labels de gauges no Prometheus.'
      ],
      explanation:
        'Head sampling decide na entrada da requisição antes de saber se ela vai falhar ou travar. Tail sampling aguarda o término do trace no OTel Collector, preservando todo erro e outlier de latência por uma fração do custo de gravar 100%.'
    },
    'obs-q4': {
      question:
        'Durante um pico de latência p99 no Prometheus, o que conecta diretamente o gráfico de latência ao trace distribuído específico e aos logs exatos de erro do pod?',
      options: [
        'Exemplars do Prometheus anexam um traceId de amostra aos buckets do histograma ligando direto à cascata do Trace, e o SLF4J MDC injeta esse mesmo traceId nos logs JSON estruturados de todos os pods.',
        'Rodar `ssh` e `grep` manualmente em cada pod do Kubernetes até os timestamps parecerem próximos.',
        'Reiniciar todos os pods Spring Boot para zerar as métricas.',
        'Desabilitar histogramas e olhar apenas a latência média.'
      ],
      explanation:
        'Exemplars ligam Métricas → Traces registrando um traceId concreto junto a uma observação de latência, e o SLF4J MDC liga Traces → Logs carimbando traceId e spanId em toda linha de log JSON estruturado.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Usuários relatam checkouts intermitentes de 4 segundos em uma plataforma com 20 microsserviços Spring Boot + Kafka + Redis, e hoje só existem logs não estruturados. Como você projeta observabilidade de produção do zero?',
      strongAnswerHint:
        'Estruture os três pilares correlacionados sobre OpenTelemetry: (1) métricas RED (Rate, Errors, Duration em histogramas com labels limitados como rota/status) mais métricas USE de recursos (CPU de banco, HikariCP, lag Kafka) com Exemplars no Prometheus; (2) propagação de W3C traceparent em HTTP, headers do Kafka e pools assíncronos; (3) logs JSON estruturados com traceId/spanId no SLF4J MDC. Roteie tudo via OTLP por um OpenTelemetry Collector cuidando de batching, redação de PII e tail sampling (100% erros/lentos + 1% saudáveis).'
    },
    {
      prompt:
        'Explique como o Tail Sampling do OpenTelemetry funciona em escala com vários pods do Collector — qual bug sutil de roteamento o quebra se você colocar apenas um load balancer round-robin na frente?',
      strongAnswerHint:
        'Tail sampling mantém os spans de um trace em buffer antes de decidir reter ou descartar. Se um round-robin espalhar spans do mesmo traceId entre instâncias diferentes do Collector, nenhum Collector enxergará o trace inteiro nem o erro 500 downstream, gerando traces quebrados e decisões erradas. A solução é uma topologia em duas camadas: uma camada gateway stateless usando o loadbalancing exporter (hash consistente por traceID) roteando todos os spans do mesmo trace para o mesmo pod de tail sampling.'
    },
    {
      prompt:
        'Como evitar que a própria observabilidade vire uma conta de nuvem fora de controle ou um incidente de compliance conforme o tráfego cresce 10x?',
      strongAnswerHint:
        'Controle os três pilares: imponha labels de métrica limitados e tetos de cardinalidade com MeterFilter (nunca userId/UUID no Prometheus); migre de 100% de traces para OTel Tail Sampling (~2% de volume retendo 100% dos erros e lentidões); descarte ou amostre logs ruidosos de DEBUG/health-check mantendo logs estruturados INFO/ERROR; e aplique processadores centrais de redação no OTel Collector para remover JWTs, cartões e PII antes dos dados chegarem ao armazenamento.'
    }
  ],
  furtherReadingNotes: [
    'Base neutra de fornecedor cobrindo os sinais (métricas, logs, traces), propagação de contexto e como o OpenTelemetry unifica a instrumentação.',
    'Especificação oficial que define os headers `traceparent` e `tracestate` usados para propagar contexto de trace distribuído entre HTTP e mensageria.',
    'Guia detalhado para instrumentar uma única vez tanto métricas quanto traces separando rigorosamente lowCardinalityKeyValue de highCardinalityKeyValue.',
    'Configuração de produção no Spring Boot 3 para Micrometer Tracing, exportadores OTLP, Exemplars do Prometheus e correlação de logs via SLF4J MDC.'
  ]
};
