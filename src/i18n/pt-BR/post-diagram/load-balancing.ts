import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Camada 4 (TCP/UDP) — ex.: AWS NLB, IPVS',
      strengths:
        'Latência baixíssima, milhões de conexões/s, preserva o IP do cliente (DSR/Proxy Protocol).',
      weaknesses:
        'Não inspeciona paths, headers ou cookies HTTP; não possui lógica de retry por requisição.',
      bestFor:
        'TCP de altíssima vazão, pass-through de gRPC, terminação TLS nos backends e bordas de latência ultrabaixa.'
    },
    {
      approach: 'Camada 7 (HTTP/gRPC) — ex.: Envoy, NGINX, AWS ALB',
      strengths:
        'Roteamento por path/header, splits canário, terminação TLS, multiplexação HTTP/2 e circuit breaking ativo.',
      weaknesses:
        'Maior overhead de CPU por requisição; termina TCP, então os backends enxergam o IP do proxy salvo uso de X-Forwarded-For.',
      bestFor:
        'API gateways de microsserviços, rollouts blue/green ou canário sem downtime e frotas mistas REST/gRPC.'
    },
    {
      approach: 'Round Robin vs Least Connections',
      strengths:
        'Round Robin é O(1) sem estado; Least Connections se adapta automaticamente a tempos de requisição desiguais.',
      weaknesses:
        'Round Robin acumula filas em hosts lentos; Least Connections precisa rastrear conexões ativas (ou amostragem P2C).',
      bestFor:
        'Use Round Robin para leituras leves e uniformes; prefira Least Connections (ou P2C) para APIs reais de produção.'
    },
    {
      approach: 'Sticky Sessions (Afinidade de Sessão)',
      strengths:
        'Mantém estado em memória ou caches locais aquecidos no mesmo host.',
      weaknesses:
        'Cria hotspots durante rajadas vindas de NAT/proxies corporativos e quebra o failover transparente quando um host morre.',
      bestFor:
        'Evite sempre que possível — externalize o estado de sessão para o Redis para manter toda instância Spring Boot stateless.'
    }
  ],
  failureModes: [
    {
      name: 'Cascata por Health Check Profundo',
      symptom:
        'Uma oscilação breve no Postgres ou Redis faz o endpoint /health de todo servidor de aplicação retornar 503, levando o LB a ejetar a frota inteira saudável.',
      mitigation:
        'Mantenha /actuator/health/readiness raso (processo + estado interno de aceite). Nunca falhe liveness por dependências externas e configure limites fail-open no LB.'
    },
    {
      name: 'Thundering Herd em Cold Start / Failover',
      symptom:
        'Uma instância JVM recém-iniciada passa no primeiro health check e recebe carga total imediata enquanto JIT e pools HikariCP ainda estão frios, disparando o p99.',
      mitigation:
        'Ative slow-start / rampa de aquecimento no LB (suportado em Envoy, NGINX Plus, AWS ALB) e aqueça pools críticos antes de sinalizar READY.'
    },
    {
      name: 'Queda de Requisições em Voo durante Rolling Deploy',
      symptom:
        'O Kubernetes envia SIGTERM e remove o Pod dos Endpoints de forma assíncrona; o Spring Boot encerra imediatamente e clientes recebem 502 Bad Gateway.',
      mitigation:
        'Configure server.shutdown=graceful, adicione um sleep de 5–10 s no preStop para o kube-proxy/LB desregistrar o pod antes e ajuste terminationGracePeriodSeconds acima da janela de dreno.'
    },
    {
      name: 'Fixação de Conexão em HTTP/2 e gRPC',
      symptom:
        'Um balancer L4 roteia todos os streams gRPC multiplexados por uma única conexão TCP longa até um backend antigo, deixando novos pods escalados ociosos.',
      mitigation:
        'Use um proxy L7 ciente de gRPC (Envoy) ou load balancing no cliente com reciclagem periódica por max-connection-age.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 — Readiness Probes, Graceful Drain e WebClient com Load Balancing',
    summary:
      'Configuração segura para shutdown sem downtime em produção, combinada com indicador de readiness raso e Spring Cloud LoadBalancer.'
  },
  quiz: {
    'lb-q1': {
      question:
        'Seu serviço Spring Boot atende tanto leituras de catálogo de 5 ms quanto exportações de faturas em PDF de 4 segundos. Com Round Robin, um servidor bate 98% de CPU com fila crescente enquanto os pares ficam em 25%. Qual é a correção imediata mais limpa no load balancer?',
      options: [
        'Trocar a estratégia do load balancer de Round Robin para Least Connections (ou P2C Least Request).',
        'Reduzir o TTL do DNS para 5 segundos para os clientes rotacionarem IPs mais rápido.',
        'Ativar sticky sessions por cookie para manter usuários pesados no mesmo nó.',
        'Aumentar o heap da JVM para o pool de threads do Tomcat aceitar mais sockets na fila.'
      ],
      explanation:
        'Round Robin conta requisições sem medir quanto tempo cada uma leva. Least Connections desvia novo trabalho dos nós ocupados com exportações lentas, equilibrando a concorrência ativa imediatamente.'
    },
    'lb-q2': {
      question:
        'Um time inclui uma query SELECT 1 no Postgres dentro de /actuator/health/readiness. Quando o banco primário sofre uma pausa de failover de 6 segundos, toda a camada web stateless cai com erros 503 vindos do load balancer. Por quê?',
      options: [
        'Health checks profundos fizeram todos os servidores web saudáveis falharem readiness ao mesmo tempo, levando o LB a ejetar todo o pool.',
        'O Spring Boot Actuator faz cache de respostas HTTP 503 por 10 minutos por padrão.',
        'Round Robin não consegue rotear tráfego enquanto o Postgres está em modo somente leitura.',
        'Pacotes TCP keep-alive são descartados sempre que uma readiness probe leva mais de 100 ms.'
      ],
      explanation:
        'Colocar dependências downstream compartilhadas em readiness checks transforma uma oscilação temporária em indisponibilidade da frota inteira. Readiness probes devem permanecer rasas e refletir apenas se a instância consegue aceitar requisições.'
    },
    'lb-q3': {
      question:
        'Você escala um serviço gRPC atrás de um load balancer TCP L4 de 2 pods para 6 pods durante um pico, mas a CPU segue cravada nos 2 pods originais e os 4 novos recebem quase zero tráfego. O que aconteceu?',
      options: [
        'O HTTP/2 multiplexa todas as RPCs gRPC em conexões TCP persistentes que o L4 já fixou nos 2 pods originais.',
        'Load balancers L4 suportam no máximo 2 alvos de backend por target group.',
        'gRPC exige sticky cookies que vêm desabilitados nos novos pods.',
        'Health checks levam 15 minutos antes de registrar novos pods.'
      ],
      explanation:
        'Balancers L4 distribuem por conexão TCP, não por RPC. Como o HTTP/2 reaproveita uma conexão longa para milhares de chamadas gRPC, novos pods não recebem tráfego sem um proxy L7 gRPC (ex.: Envoy) ou load balancing no cliente com max-connection-age.'
    },
    'lb-q4': {
      question:
        'Durante rolling deployments de um app Spring Boot no Kubernetes, usuários veem rajadas curtas de HTTP 502 mesmo com server.shutdown=graceful ativado. Qual é a peça mais comum que está faltando?',
      options: [
        'O desregistro dos Endpoints é assíncrono — sem um breve atraso no preStop, o pod para de aceitar conexões antes de o LB/kube-proxy remover seu IP.',
        'O graceful shutdown do Spring Boot funciona apenas com WebFlux reativo, não com Tomcat.',
        'Load balancers ignoram respostas HTTP 503 durante rolling deployments.',
        'É obrigatório definir terminationGracePeriodSeconds como 0 para o Kubernetes trocar pods imediatamente.'
      ],
      explanation:
        'O Kubernetes envia SIGTERM e atualiza os Endpoints em paralelo. Adicionar um hook preStop curto (ex.: 5–10 s) dá tempo para o load balancer parar de enviar conexões novas antes de o servidor fechar o socket, garantindo terminationGracePeriodSeconds acima de preStop + tempo de dreno.'
    },
    'lb-q5': {
      question:
        'Por que o failover ativo-passivo com VRRP (VIP flutuante) recupera mais rápido para os clientes do que alterar um registro DNS A quando o load balancer primário cai?',
      options: [
        'O standby assume exatamente o mesmo IP na camada de rede em segundos, evitando atrasos de TTL no cache DNS de clientes e ISPs.',
        'O VRRP reproduz automaticamente da memória todos os pacotes TCP que falharam.',
        'Registros DNS não podem apontar para IPs de load balancer.',
        'O VRRP roda na Camada 7 e guarda cache de toda resposta HTTP no nó standby.'
      ],
      explanation:
        'Mesmo com TTL DNS baixo, resolvedores de SO e caches da JVM frequentemente ignoram TTLs curtos. Mover um VIP flutuante (ou usar BGP Anycast/ECMP) mantém o IP de destino inalterado, fazendo o failover ocorrer em segundos.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você projetaria uma porta de entrada distribuída globalmente que combine alta vazão em L4 e roteamento L7 sem ponto único de falha?',
      strongAnswerHint:
        'Explique Anycast/GeoDNS → BGP ECMP distribuindo pacotes entre balancers L4 stateless (ex.: Maglev/NLB) → frota de proxies L7 (Envoy/ALB) terminando TLS e aplicando Least Request (P2C) + roteamento ciente de zona para os pools de backend.'
    },
    {
      prompt:
        'Quando você escolheria load balancing no lado do cliente em vez de um proxy no lado do servidor?',
      strongAnswerHint:
        'Compare eliminar um salto extra de rede e gargalo de proxy (ex.: gRPC + xDS / Spring Cloud LoadBalancer) contra a complexidade operacional em clientes poliglotas e menor facilidade para observabilidade e rate limiting centralizados.'
    },
    {
      prompt:
        'O que acontece se um load balancer marcar todos os alvos como não saudáveis durante uma degradação parcial?',
      strongAnswerHint:
        'Discuta comportamento fail-open (panic threshold no Envoy — ex.: quando >50% dos hosts ficam não saudáveis, ignorar o estado de saúde e rotear para todos os hosts em vez de causar indisponibilidade de 100%).'
    }
  ],
  furtherReadingNotes: [
    'Leitura essencial sobre health checks rasos vs profundos, como evitar ejeção em cascata da frota e comportamento fail-open.',
    'Cobre Power of Two Choices (P2C) least-request, roteamento ciente de zona, slow-start e panic thresholds.',
    'Referência prática para pools upstream, least_conn, pesos, max_fails e configuração de slow-start.',
    'Documentação oficial do Spring Boot sobre server.shutdown=graceful e timeouts de encerramento do ciclo de vida.'
  ]
};
