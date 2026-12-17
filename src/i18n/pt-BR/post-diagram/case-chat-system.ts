import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'WebSockets vs Long Polling vs SSE',
      strengths:
        'WebSockets (RFC 6455) entregam push full-duplex real sobre uma única conexão TCP com cabeçalho de apenas 2–6 bytes e latência abaixo de 50 ms tanto no envio quanto no recebimento.',
      weaknesses:
        'Gateways tornam-se stateful (drenagem de deploys e roteamento L4 exigem cuidado), enquanto SSE é unidirecional do servidor para o cliente (exigindo HTTP POST separado para enviar) e Long Polling desperdiça cabeçalhos e reconexões a cada mensagem.',
      bestFor:
        'Chat interativo 1-para-1 e em grupos, indicadores de digitação e apps colaborativos (use SSE para feeds unidirecionais ou streaming de tokens de IA; Long Polling apenas como fallback de firewalls legados).'
    },
    {
      approach: 'Redis Pub/Sub vs Kafka para Roteamento entre Gateways',
      strengths:
        'Redis Pub/Sub entrega frames entre gateways com latência sub-milissegundo fire-and-forget usando canais simples por pod (gw:<podId>), mantendo DMs online ultrarrápidas.',
      weaknesses:
        'Redis Pub/Sub é efêmero — se um pod de gateway reiniciar em voo, frames não consumidos somem se não forem persistidos antes; o Kafka adiciona durabilidade, replay e backpressure para fan-out de grupos com latência de salto ligeiramente maior.',
      bestFor:
        'Combine ambos: persista no banco de mensagens primeiro, use Redis Pub/Sub (ou Redis Streams) para push quente de DM 1-para-1 e use Kafka para fan-out assíncrono de grupos, notificações push e indexação de busca.'
    },
    {
      approach: 'LSM Wide-Column (Cassandra / ScyllaDB) vs Postgres Relacional para Histórico',
      strengths:
        'Bancos LSM wide-column brilham em escritas append-only particionadas por (channel_id, time_bucket) e agrupadas por message_id Snowflake DESC — escalando linearmente para trilhões de mensagens com varreduras rápidas do trecho recente.',
      weaknesses:
        'Padrões de consulta rígidos (sem joins ad-hoc entre canais ou busca full-text sem índice secundário/Elasticsearch) e risco de hot partition se megacanais omitirem time bucketing; o Postgres oferece SQL/ACID ricos mas bate antes em amplificação de escrita B-Tree e gestão de shards.',
      bestFor:
        'ScyllaDB / Cassandra para logs imutáveis de chat em altíssimo volume (bilhões–trilhões de linhas); PostgreSQL shardeado para workspaces corporativos menores ou metadados relacionais (usuários, permissões, membros de canal).'
    },
    {
      approach: 'Presença por Heartbeat TTL vs Presença por Queda de Conexão',
      strengths:
        'Heartbeats de cliente a cada 20 s renovando um TTL de 60 s no Redis absorvem silenciosamente trocas de antena e blips de elevador, e combinar chaves TTL com buscas lazy no viewport reduz o tráfego de presença em >95%.',
      weaknesses:
        'Um usuário que realmente fecha o app continua aparecendo online por até 40–60 segundos até o TTL expirar, enquanto callbacks imediatos de queda TCP refletem a saída na hora ao preço de tempestades N×M de fan-out.',
      bestFor:
        'Heartbeat TTL + assinatura lazy de viewport para qualquer chat móvel ou de consumo em escala; detecção instantânea de desconexão apenas para pequenas salas desktop fortemente acopladas.'
    }
  ],
  failureModes: [
    {
      name: 'Deploy de Gateway Stateful Derrubando 100k Conexões de Uma Vez — Tempestade de Reconexão',
      symptom:
        'Um rolling deploy no Kubernetes encerra pods de Gateway abruptamente, derrubando 100k WebSockets por pod no mesmo instante. Todos os clientes reconectam juntos, massacrando handshakes TLS, validação JWT, escritas no Registro de Sessões Redis e queries de alcance no ScyllaDB em uma queda em cascata.',
      mitigation:
        'Drene gateways stateful gradualmente ao longo de minutos enviando um frame de controle RECONNECT_JITTER com backoff aleatório (ex.: 5–60 s) antes de fechar os sockets, limite remoções simultâneas com PodDisruptionBudgets rígidos e aplique rate limit em rajadas de reconexão na borda.'
    },
    {
      name: 'Confiar em Timestamps do Cliente Causando Histórico Fora de Ordem',
      symptom:
        'O relógio do celular da Alice está 90 segundos atrasado no NTP enquanto o do Bob está 30 segundos adiantado. Respostas aparecem acima das perguntas que as originaram, e o alcance por cursor (WHERE ts > last_seen_ts) pula silenciosamente mensagens com timestamps atrasados.',
      mitigation:
        'Ignore relógios dos aparelhos para ordenação e sincronia. Atribua um ID Snowflake de 64 bits monotônico no servidor (ou sequência por canal) no Serviço de Mensagens antes de persistir, e baseie tanto a renderização quanto o alcance WHERE message_id > cursor estritamente nesse ID.'
    },
    {
      name: 'Fan-Out Ilimitado de Presença em Redes Móveis Instáveis',
      symptom:
        'Passageiros se movendo entre estações de metrô oscilam conexões TCP 10×/min. Fazer broadcast imediato de online/offline para toda a lista de 500 contatos de cada usuário gera 20× mais tráfego do que mensagens reais e sufoca as filas de entrega.',
      mitigation:
        'Desacople presença de eventos crus de connect/disconnect TCP: renove SETEX presence:<userId> 60 online via heartbeats leves de 20 s, e troque fan-out global por consultas lazy de viewport (ou assinaturas escopadas) apenas para contatos visíveis na tela.'
    },
    {
      name: 'Hot Partition em Megacanais de Grupo',
      symptom:
        'Um canal viral de anúncios com 100k+ membros grava todas as mensagens em uma única partição do ScyllaDB chaveada apenas por channel_id, criando uma hot partition de vários gigabytes em um único nó enquanto o push do servidor inunda todos os pods de gateway.',
      mitigation:
        'Faça bucketing das partições no ScyllaDB por (channel_id, time_bucket) (ex.: buckets de 10 dias) para limitar o tamanho da partição, e migre salas acima de um limiar de membros (ex.: >500–1.000) de push por usuário para assinaturas por canal com coalescência no gateway ou pull do cliente.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 (Java 21) — Gateway WebSocket Stateful, Registro de Sessões Redis, Roteador Pub/Sub e Persistência Snowflake',
    summary:
      'Combina um TextWebSocketHandler do Spring mantendo sockets locais ativos, um Registro de Sessões Redis mapeando userId → gatewayId, um listener Redis Pub/Sub entre gateways e um serviço de persistência ordenado por Snowflake com fallback de push offline.'
  },
  quiz: {
    'chat-q1': {
      question:
        'Alice mantém um WebSocket aberto no Gateway Pod A enquanto Bob mantém o dele no Gateway Pod B em uma frota de 500 pods. Qual é a maneira mais limpa de o Gateway A entregar a mensagem da Alice para o Bob?',
      options: [
        'Fazer broadcast de toda DM via multicast UDP para todos os 500 pods de gateway e deixar 499 descartarem.',
        'Forçar Alice e Bob a fecharem seus sockets e reconectarem até o load balancer colocá-los no mesmo pod.',
        'Persistir a mensagem primeiro, consultar user:bob → gw-B em um Registro de Sessões Redis e publicar o frame no canal Pub/Sub (ou Kafka) dedicado do gw-B para que o Gateway B entregue pelo socket ativo do Bob.',
        'Fazer o Gateway A consultar o celular do Bob diretamente via HTTP GET a cada segundo.'
      ],
      explanation:
        'Pods WebSocket stateful precisam rotear até o pod exato que segura o descritor TCP do destinatário. Um Registro de Sessões Redis (user → gatewayId) somado a canais Pub/Sub por gateway mantém o número de canais no broker em O(pods) e entrega DMs entre pods em menos de 50 ms.'
    },
    'chat-q2': {
      question:
        'Por que um sistema de chat distribuído deve ordenar mensagens e conduzir o alcance offline com IDs Snowflake de 64 bits gerados no servidor em vez de timestamps dos celulares?',
      options: [
        'Relógios de clientes derivam por skew de NTP ou edição manual, o que embaralha a ordem da conversa e faz queries de cursor (WHERE ts > last_ts) pularem mensagens permanentemente — enquanto IDs Snowflake no servidor são ordenáveis no tempo, únicos e monotônicos por canal.',
        'Sistemas operacionais móveis proíbem aplicativos de ler o timestamp UTC atual.',
        'IDs Snowflake comprimem o texto das mensagens em 90% dentro do Cassandra.',
        'IDs Snowflake eliminam a necessidade de qualquer persistência em banco de dados.'
      ],
      explanation:
        'Relógios móveis não são confiáveis para ordenação causal ou paginação sem lacunas. IDs Snowflake de 64 bits gerados no servidor combinam timestamp + nó + sequência sem lock central de auto-incremento, garantindo ordenação limpa e alcance via WHERE message_id > cursor.'
    },
    'chat-q3': {
      question:
        'Bob entra em um túnel de metrô (offline) e também lê o chat no laptop mais tarde na mesma noite. Como garantir zero perda de mensagens e sincronização limpa entre múltiplos dispositivos?',
      options: [
        'Guardar as mensagens apenas no heap da JVM do Gateway B até o celular do Bob reconectar e então apagá-las.',
        'Apagar cada mensagem do banco no instante em que ela é entregue ao primeiro aparelho online do Bob.',
        'Descartar mensagens enviadas enquanto Bob está offline e pedir ao app da Alice para reenviar manualmente.',
        'Persistir cada mensagem de forma durável no armazenamento do canal, disparar um push APNs/FCM enquanto Bob não tiver socket ativo e manter um cursor last_acked_message_id independente por aparelho para que celular e laptop busquem WHERE message_id > cursor ao reconectar.'
      ],
      explanation:
        'Manter o histórico durável no canal aliado a um cursor leve por dispositivo permite que cada aparelho alcance o estado atual de forma independente sem apagar mensagens de outros dispositivos, enquanto APNs/FCM alerta usuários offline.'
    },
    'chat-q4': {
      question:
        'Seu app de chat faz broadcast de "Online/Offline" imediatamente sempre que um WebSocket conecta ou desconecta, e trocas de antena no trajeto dos usuários estão derretendo o serviço de presença. Qual é a correção padrão em produção?',
      options: [
        'Desativar criptografia TLS nos frames de presença para gastar menos ciclos de CPU por broadcast.',
        'Fazer os clientes enviarem heartbeats leves a cada ~20 s para renovar uma chave Redis com TTL de 60 s (absorvendo blips breves de rede silenciosamente) e buscar ou assinar de forma lazy apenas os contatos visíveis no viewport do usuário.',
        'Exigir que os usuários cliquem manualmente em um botão "Estou Online" a cada 10 segundos.',
        'Armazenar o status online de cada amigo em uma tabela global PostgreSQL com transações SERIALIZABLE.'
      ],
      explanation:
        'Desacoplar presença de oscilações cruas de TCP usando heartbeats de 20 s com TTL de 60 s no Redis absorve quedas passageiras sem disparar broadcasts, e buscas lazy restritas ao viewport eliminam fan-out N×M desperdiçado para contatos fora da tela.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você conduziria um deploy com zero downtime de 500 pods stateful de Gateway WebSocket mantendo 50 milhões de conexões vivas sem disparar uma tempestade de reconexões?',
      strongAnswerHint:
        'Nunca encerre pods bruscamente com SIGTERM. Remova o pod da rotação do load balancer L4 (readiness=false) para parar novas conexões e faça o pod enviar um frame de controle RECONNECT_JITTER para lotes de clientes ao longo de 5–10 minutos com backoff aleatório (ex.: 5–60 s). Aplique PodDisruptionBudgets rígidos no Kubernetes (ex.: no máximo 2–5% drenando por vez) e proteja endpoints de autenticação e cursor-sync com controle de admissão por token bucket.'
    },
    {
      prompt:
        'Como seu desenho de fan-out e armazenamento muda entre uma DM 1-para-1, um grupo de equipe de 250 pessoas e um canal de transmissão de criador com 200.000 membros?',
      strongAnswerHint:
        'DMs persistem uma vez no ScyllaDB chaveado por (channel_id, bucket) + message_id e roteiam via consulta no Registro de Sessões Redis + Pub/Sub por gateway. Grupos pequenos (≤500) publicam no Kafka onde workers assíncronos resolvem os gateways dos membros e coalescem entregas por pod de destino (enviando um frame por pod com a lista de destinatários). Megacanais (100k+) eliminam completamente a amplificação de escrita por membro: grave uma vez em uma partição com bucket do canal e deixe clientes ativos assinarem streams por canal nos gateways ou fazerem pull por cursor.'
    },
    {
      prompt:
        'Um usuário toca em "Enviar" em um 3G instável, não recebe o ACK do servidor por perda de pacote e o app reenvia a mesma mensagem duas vezes. Como evitar balões duplicados no chat do Bob?',
      strongAnswerHint:
        'Gere um UUID no cliente (client_msg_id) no toque inicial e envie-o em toda retentativa. O Serviço de Mensagens consulta um cache curto de deduplicação no Redis (SETNX dedup:<channelId>:<clientMsgId> <snowflakeId> EX 300) ou coluna de idempotência antes de persistir — na retentativa, devolve o mesmo messageId Snowflake canônico no ACK sem inserir nem disparar um segundo fan-out.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial cobrindo o handshake HTTP Upgrade, framing binário/texto, heartbeats ping/pong e códigos limpos de encerramento.',
    'Guia oficial sobre semântica do Redis Pub/Sub, Sharded Pub/Sub (SPUBLISH/SSUBSCRIBE) e por que canais fire-and-forget precisam ser combinados com armazenamento durável.',
    'Estudo de caso real da migração do Cassandra para o ScyllaDB com chaves de partição (channel_id, bucket), IDs Snowflake e coalescência de requisições para megaservidores.',
    'Referência oficial para construir gateways TextWebSocketHandler em produção, interceptors de sessão, heartbeats e relays de broker no Spring Boot 3.'
  ]
};
