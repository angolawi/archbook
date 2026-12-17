import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Baixa Latência vs Alto Throughput (Batching)',
      strengths:
        'Agrupar mensagens no Kafka ou inserts no banco em lotes multiplica drasticamente o throughput.',
      weaknesses:
        'Esperar a janela de lote (ex.: linger.ms=20) adiciona latência diretamente a requisições individuais.',
      bestFor:
        'Use batching em pipelines assíncronos e analytics; mantenha endpoints interativos voltados ao usuário sem batching.'
    },
    {
      approach: 'Hedged Requests vs Chamada Única',
      strengths:
        'Reduz drasticamente a tail latency p99 quando réplicas isoladas pausam por GC ou compactação de disco.',
      weaknesses:
        'Adiciona ~5% de carga extra (ou amplificação perigosa em sobrecarga se não houver um retry budget).',
      bestFor:
        'Fan-out de leituras idempotentes atrás de caches distribuídos, shards de busca ou réplicas de leitura.'
    },
    {
      approach: 'Buckets de Histograma vs Percentis Locais Pré-Calculados',
      strengths:
        'Buckets de histograma agregam com precisão entre centenas de pods no Prometheus.',
      weaknesses:
        'Cardinalidade de métricas levemente maior se a quantidade de buckets não for limitada.',
      bestFor:
        'Use sempre buckets de histograma alinhados aos seus SLOs no Micrometer/OpenTelemetry.'
    }
  ],
  failureModes: [
    {
      name: 'Colapso de Filas Acima de 85% de Utilização',
      symptom:
        'Um aumento de 10% no tráfego faz a latência p99 saltar 10× e as filas do Tomcat acumularem.',
      mitigation:
        'Faça autoscaling em torno de 60–70% de folga de CPU/concorrência e rejeite excesso de carga de forma limpa com HTTP 503/429.'
    },
    {
      name: 'Esgotamento de Thread Pool pela Lei de Little',
      symptom:
        'Um parceiro downstream desacelera de 50 ms para 2 s; a concorrência em voo multiplica 40× e satura todas as threads do Spring Boot.',
      mitigation:
        'Defina timeouts agressivos de conexão/leitura, isole parceiros lentos em bulkheads dedicados e use virtual threads do Java 21 com cuidado junto a pools downstream limitados.'
    },
    {
      name: 'Fazer Média de Percentis Entre Pods',
      symptom:
        'Um pod quebrado responde com p99 de 3 segundos, mas o dashboard exibindo avg(p99) entre 20 pods continua verde.',
      mitigation:
        'Exporte buckets de histograma do Micrometer e calcule histogram_quantile(0.99, sum by (le) (rate(...))) no Prometheus.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Micrometer — Buckets de Histograma para SLO e Timeout Delimitado',
    summary:
      'Configura histogramas de latência agregáveis no Prometheus e timeouts estritos por chamada no Spring Boot 3.'
  },
  quiz: {
    'lt-q1': {
      question:
        'Um endpoint de checkout faz 15 chamadas paralelas a microsserviços downstream. Cada serviço tem 1% de chance de levar >500 ms. Aproximadamente qual percentual das requisições de checkout levará >500 ms?',
      options: [
        'Cerca de 14% (1 − 0,99^15 ≈ 0,14).',
        'Continua sendo 1%, porque as chamadas rodam em paralelo.',
        '0,07% (1% dividido por 15).',
        '100%, porque chamadas paralelas sempre se serializam.'
      ],
      explanation:
        'Como o gateway precisa esperar a mais lenta das 15 chamadas, a probabilidade de TODAS as 15 serem rápidas é 0,99^15 ≈ 86%, ou seja, ~14% caem na cauda lenta.'
    },
    'lt-q2': {
      question:
        'Usando a Lei de Little (L = λ × W), um serviço Spring Boot processa 1.000 req/s com latência média de 200 ms. Quantas requisições estão em voo simultaneamente?',
      options: [
        '200 requisições simultâneas (1.000 × 0,2 s).',
        '50 requisições simultâneas.',
        '5.000 requisições simultâneas.',
        '1.200 requisições simultâneas.'
      ],
      explanation:
        'L = λ × W = 1.000 req/s × 0,2 s = 200 requisições simultâneas em voo. Se a latência dobrar para 400 ms na mesma taxa de chegada, a concorrência dobra imediatamente para 400.'
    },
    'lt-q3': {
      question:
        'Por que você deve exportar buckets de histograma em vez de calcular o p99 local em cada pod Spring Boot e fazer a média no Grafana?',
      options: [
        'Percentis não são matematicamente aditivos — fazer a média de p99s locais esconde outliers em pods isolados, enquanto buckets de histograma podem ser somados antes de calcular o p99 global.',
        'O Micrometer não consegue calcular timers locais no Java 21.',
        'Histogramas consomem zero memória no cliente.',
        'O Prometheus rejeita métricas do tipo gauge chamadas p99.'
      ],
      explanation:
        'Não é possível tirar a média de percentis com precisão entre instâncias. Agregar buckets fixos de histograma entre todos os pods entrega o verdadeiro p95/p99 do cluster.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Explique o artigo "The Tail at Scale" de Jeff Dean — como grandes sistemas distribuídos mantêm o p99 baixo entre centenas de nós folha?',
      strongAnswerHint:
        'Cubra hedged requests (leitura reserva atrasada após o p95), tied requests (cancelar a réplica perdedora), microparticionamento para diluir chaves quentes e isolamento de tarefas de manutenção em segundo plano (GC/compactação) do tráfego de atendimento.'
    },
    {
      prompt:
        'Seu serviço tem p50 = 20 ms e p99 = 3 s, com CPU em apenas 30%. Onde você investiga primeiro?',
      strongAnswerHint:
        'CPU baixa + p99 alto aponta para bloqueio/espera em vez de computação: esgotamento do pool HikariCP, pausas stop-the-world de GC na JVM, contenção de locks em linhas quentes do banco ou chamadas downstream sem timeout.'
    }
  ],
  furtherReadingNotes: [
    'O artigo seminal sobre amplificação de cauda em fan-out, hedged requests e arquiteturas tolerantes à latência.',
    'Guia oficial sobre buckets de histograma para SLO e por que percentis calculados no cliente não devem ser agregados entre pods.'
  ]
};
