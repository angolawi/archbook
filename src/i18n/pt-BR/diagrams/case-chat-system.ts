import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Escala do chat',
      title: 'Clarifique o escopo: 50M DAU significa 50M de sockets abertos',
      summary: [
        'Comece toda entrevista de chat travando a escala: 50M DAU, chats 1-para-1 e grupos de até 500 membros, presença online, sync multi-dispositivo e entrega offline.',
        'Diferente de APIs REST stateless, o chat em tempo real precisa manter ~50M de conexões persistentes entregando ~580k mensagens/s abaixo de 50 ms.'
      ],
      callout: {
        label: 'Conta de padaria',
        text: '50M de conexões simultâneas ÷ 100k sockets por pod de gateway afinado = ~500 pods stateful de gateway antes mesmo da folga de alta disponibilidade.'
      },
      metrics: {
        delivery: { label: 'SIMULTÂNEAS', value: '~50M sockets' },
        fanout: { label: 'LIMITE GRUPO', value: '≤ 500 / sala' },
        offline: { label: 'MULTI-DISP.', value: 'Sync + Push' },
        presence: { label: 'VOLUME MSG', value: '~580k msg/s' }
      },
      nodes: {
        users: {
          label: '50M DAU\nDisposit.',
          badge: 'celular + laptop',
          bottomPill: '50M conexões'
        },
        platform: {
          label: 'Plataf.\nde Chat',
          badge: 'SLO < 50 ms',
          bottomPill: 'DM + grupos'
        },
        history: {
          label: 'Histórico\nde Msgs',
          badge: 'trilhões linhas',
          bottomPill: 'log ordenado'
        },
        'scale-card': {
          label: 'Escopo & Escala do Chat',
          cardLines: [
            '50M DAU · pico de ~580k msg/s',
            '1-para-1 e grupos (≤ 500 membros)',
            'Presença + multi-dispositivo + offline'
          ]
        }
      }
    },
    2: {
      shortLabel: 'Polling HTTP',
      title: 'Short-polling HTTP desperdiça 99% de respostas vazias e derrete servidores',
      summary: [
        'Se 50M de clientes chamarem GET /messages a cada segundo buscando novas mensagens, sua frota de API leva 50M req/s — com mais de 99% das respostas vazias.',
        'Cabeçalhos TLS/HTTP repetidos drenam baterias móveis enquanto usuários ainda sofrem até 1 segundo de atraso.'
      ],
      callout: {
        label: 'Por que polling falha',
        text: 'Mesmo o HTTP long-polling ainda gasta cabeçalhos e ciclos de reconexão a cada mensagem — chat em tempo real exige push bidirecional verdadeiro.'
      },
      changes: [
        'Loop ingênuo de short-polling GET /messages a cada 1s',
        'Tráfego da API explode para 50M req/s (99% vazio)'
      ],
      metrics: {
        delivery: { label: 'QPS POLLING', value: '50M req/s' },
        fanout: { label: 'POLLS VAZIOS', value: '99,2% perda' },
        offline: { label: 'ENTREGA P95', value: '~1.000 ms' },
        presence: { label: 'CPU FROTA', value: 'Derretida!' }
      },
      nodes: {
        clients: {
          label: '50M\nClientes',
          badge: 'drena bateria!',
          bottomPill: 'GET a cada 1s'
        },
        api: {
          label: 'Frota\nAPI HTTP',
          meterDisplay: '98% CPU',
          badge: '50M QPS!',
          bottomPill: '99% 204 Vazio'
        },
        db: {
          label: 'Banco de\nMensagens',
          badge: 'colapso leitura',
          bottomPill: 'pool esgotado'
        },
        'poll-card': {
          label: 'Desperdício do Short-Polling',
          cardLines: [
            '50M clientes × 1 req/s = 50M QPS',
            '99,2% dos polls voltam sem mensagens',
            'Até 1.000 ms de atraso + dreno de rádio'
          ]
        }
      },
      edges: {
        'c-api': 'GET /messages (1s)',
        'api-db': 'SELECT > ts'
      }
    },
    3: {
      shortLabel: 'WebSockets',
      title: 'Migre para WebSockets full-duplex persistentes em Gateways de Chat',
      summary: [
        'Cada cliente faz um único handshake HTTP Upgrade (RFC 6455) para abrir um túnel TCP wss:// persistente mantido por uma frota de Chat Gateways stateful.',
        'Servidores enviam push no instante em que a mensagem chega com apenas 2 bytes de frame, derrubando a entrega p95 abaixo de 45 ms e zerando polls vazios.'
      ],
      callout: {
        label: 'Por que balanceamento L4?',
        text: 'Termine TLS e roteie WebSockets via L4/NLB ou Envoy ciente de WebSocket, mantendo ~100k sockets ociosos por pod Netty/epoll afinado.'
      },
      changes: [
        'HTTP Upgrade → sockets full-duplex wss:// (RFC 6455)',
        'Frota stateful de Chat Gateways (~100k sockets/pod)',
        'Desperdício de polls vazios: 99,2% → 0%'
      ],
      metrics: {
        delivery: { label: 'ENTREGA P95', value: '< 45 ms' },
        fanout: { label: 'POLLS VAZIOS', value: '0% (push)' },
        offline: { label: 'CABEÇ. FRAME', value: '2–6 bytes' },
        presence: { label: 'DENSIDADE', value: '100k conn/pod' }
      },
      nodes: {
        alice: {
          label: 'Celular\nda Alice',
          badge: 'wss:// aberto',
          bottomPill: 'full-duplex'
        },
        bob: {
          label: 'Laptop\ndo Bob',
          badge: 'wss:// aberto',
          bottomPill: 'push servidor'
        },
        lb: {
          label: 'LB Borda\nL4',
          badge: 'TCP direto',
          bottomPill: 'vida longa'
        },
        gw: {
          label: 'Chat\nGateway',
          badge: '100k sockets',
          bottomPill: 'mapa em RAM'
        }
      },
      edges: {
        'lb-gw': 'wss:// RFC 6455'
      }
    },
    4: {
      shortLabel: 'Sockets presos',
      title: 'Alice está no Gateway A e Bob no Gateway B — como rotear?',
      summary: [
        'Um único gateway comporta ~100k sockets, então 50M de usuários se espalham por ~500 pods stateful. Alice cai no Gateway A enquanto Bob mantém seu socket TCP no Gateway B.',
        'Quando Alice envia "Oi Bob", o Gateway A consulta seu mapa em memória local e não encontra o socket do Bob — sem roteamento entre gateways, a entrega falha.'
      ],
      callout: {
        label: 'Armadilha do estado',
        text: 'Diferente de servidores HTTP stateless, você não pode enviar a mensagem do Bob para qualquer pod — ela PRECISA chegar ao pod exato dono do descritor TCP do Bob.'
      },
      changes: [
        'Frota escala para 500 pods stateful de Gateway',
        'Gateway A não possui socket TCP nem rota para o Bob'
      ],
      metrics: {
        delivery: { label: 'GW A → BOB', value: 'Sem socket!' },
        fanout: { label: 'PODS GATEWAY', value: '~500 pods' },
        offline: { label: 'SOCKET ALICE', value: 'No Pod A' },
        presence: { label: 'SOCKET BOB', value: 'No Pod B' }
      },
      nodes: {
        alice: {
          label: 'Celular\nda Alice',
          badge: 'envia "Oi Bob"',
          bottomPill: 'wss:// Pod A'
        },
        bob: {
          label: 'Celular\ndo Bob',
          badge: 'esperando...',
          bottomPill: 'wss:// Pod B'
        },
        'gw-a': {
          label: 'Gateway\nPod A',
          badge: 'Bob ausente!',
          bottomPill: 'só tem Alice'
        },
        'gw-b': {
          label: 'Gateway\nPod B',
          badge: 'segura TCP Bob',
          bottomPill: 'nunca avisado'
        },
        'split-card': {
          label: 'Sockets Stateful Separados',
          cardLines: [
            '500 pods mantêm 100k sockets cada',
            'Alice → Pod A · Bob → Pod B',
            'Como o Pod A encontra e alcança o Pod B?'
          ]
        }
      },
      edges: {
        'gwa-gwb': 'sem rota p/ Pod B!'
      }
    },
    5: {
      shortLabel: 'Sessão + Bus',
      title: 'Localize Bob no Registro de Sessões Redis e roteie via Pub/Sub',
      summary: [
        'Todo gateway registra usuários conectados em um Registro de Sessões Redis rápido (user:bob → gw-B) e assina seu próprio canal de gateway em um barramento (Redis Pub/Sub ou Kafka).',
        'O Gateway A descobre o gateway do Bob em < 1 ms, publica o frame no canal do gw-B, e o Gateway B entrega imediatamente pelo WebSocket aberto do Bob.'
      ],
      callout: {
        label: 'Por que canal por gateway?',
        text: 'Assinar um canal por pod (gw:B) evita criar 50M de canais separados no Redis Pub/Sub — mantendo a memória do broker minúscula e O(pods)!'
      },
      changes: [
        'Registro de Sessões Redis mapeando user:bob → gw-B',
        'Barramento de roteamento Redis Pub/Sub / Kafka entre gateways',
        'Entrega de DM entre pods restaurada em ~35 ms p95'
      ],
      metrics: {
        delivery: { label: 'ENTREGA P95', value: '~35 ms' },
        fanout: { label: 'BUSCA SESSÃO', value: '< 1 ms Redis' },
        offline: { label: 'CANAIS BUS', value: '1 por pod GW' },
        presence: { label: 'SALTOS', value: 'A → Bus → B' }
      },
      nodes: {
        alice: {
          label: 'Celular\nda Alice',
          badge: 'envia "Oi"',
          bottomPill: 'wss:// Pod A'
        },
        bob: {
          label: 'Celular\ndo Bob',
          badge: 'recebe 35ms ✓',
          bottomPill: 'wss:// Pod B'
        },
        'gw-a': {
          label: 'Gateway\nPod A',
          badge: 'busca + pub',
          bottomPill: 'segura Alice'
        },
        'gw-b': {
          label: 'Gateway\nPod B',
          badge: 'sub gw:B → push',
          bottomPill: 'segura Bob'
        },
        'redis-reg': {
          label: 'Registro\nSessões',
          badge: 'bob → gw-B',
          bottomPill: 'busca < 1 ms'
        },
        'routing-bus': {
          label: 'Bus\nPub/Sub',
          badge: 'canal: gw-B',
          bottomPill: 'salto entre pods'
        }
      }
    },
    6: {
      shortLabel: 'Persistir + ID',
      title: 'Ordene e persista o histórico com IDs Snowflake no ScyllaDB',
      summary: [
        'Nunca confie no relógio do celular para ordenar mensagens — skew de NTP inverte respostas. Em vez disso, o Serviço de Mensagens carimba um ID Snowflake de 64 bits ordenável no tempo.',
        'Persista cada mensagem de forma durável em um banco LSM particionado (Cassandra / ScyllaDB) com chave (channel_id, message_id) para escritas append-only e varreduras rápidas.'
      ],
      callout: {
        label: 'Por que LSM wide-column?',
        text: 'Escritas de chat são 99% append-only e leituras buscam trechos recentes por canal — ScyllaDB/Cassandra agrupa por (channel_id, bucket) + message_id DESC sem splits aleatórios de B-Tree.'
      },
      changes: [
        'Gerador Snowflake 64 bits no servidor (ordenável no tempo)',
        'Banco LSM particionado com chave (channel_id, message_id)'
      ],
      metrics: {
        delivery: { label: 'CHAVE ORDEM', value: 'Snowflake 64b' },
        fanout: { label: 'PARTIÇÃO', value: '(canal, bucket)' },
        offline: { label: 'ESCRITA', value: 'Append LSM' },
        presence: { label: 'SKEW RELÓGIO', value: 'Eliminado ✓' }
      },
      nodes: {
        alice: {
          label: 'Celular\nda Alice',
          badge: 'client_msg_id',
          bottomPill: 'chave dedup'
        },
        'gw-a': {
          label: 'Gateway\nPod A',
          badge: 'frame wss://',
          bottomPill: 'encaminha'
        },
        'msg-svc': {
          label: 'Serviço\nMensagem',
          badge: 'carimba #9042',
          bottomPill: 'salva + roteia'
        },
        scylla: {
          label: 'ScyllaDB\nBanco LSM',
          badge: '(canal, msg_id)',
          bottomPill: 'append durável'
        },
        bob: {
          label: 'Celular\ndo Bob',
          badge: 'ordem #9042 ✓',
          bottomPill: 'ordem exata'
        },
        'snowflake-card': {
          label: 'ID Snowflake 64 bits',
          cardLines: [
            '41b ms timestamp | 10b nó | 12b seq',
            'Estritamente ordenável em cada canal',
            'Sem lock central de auto-incremento!'
          ]
        }
      }
    },
    7: {
      shortLabel: 'Offline + drop',
      title: 'Túneis de metrô e múltiplos dispositivos quebram entrega só via push',
      summary: [
        'Bob entra em um túnel de metrô e o WebSocket do celular cai silenciosamente. Enviar apenas para sockets ativos perde mensagens enquanto ele está offline.',
        'Pior: Bob também usa um laptop — se o servidor apagar mensagens após empurrar para o celular, o laptop acorda perdendo histórico para sempre.'
      ],
      callout: {
        label: 'Nunca apague no push',
        text: 'Tratar chat como fila efêmera quebra o sync multi-dispositivo. O histórico precisa ficar durável no log do canal para cada aparelho alcançar sozinho.'
      },
      changes: [
        'WebSocket do celular do Bob cai dentro do túnel de metrô',
        'Laptop do Bob fica 14 mensagens atrás do celular'
      ],
      metrics: {
        delivery: { label: 'CELULAR BOB', value: 'Offline (perda!)' },
        fanout: { label: 'LAPTOP BOB', value: '14 msgs atrás' },
        offline: { label: 'SÓ PUSH', value: 'Msgs perdidas!' },
        presence: { label: 'ESTADO SYNC', value: 'Dessincroniz.' }
      },
      nodes: {
        alice: {
          label: 'Celular\nda Alice',
          badge: 'envia #9043..45',
          bottomPill: 'wss:// ativo'
        },
        'gw-a': {
          label: 'Gateway\nPod A',
          badge: 'encaminha msg',
          bottomPill: 'online'
        },
        'routing-bus': {
          label: 'Bus\nPub/Sub',
          badge: 'sem pod ativo!',
          bottomPill: 'push efêmero'
        },
        'bob-phone': {
          label: 'Celular\ndo Bob',
          badge: 'Offline metrô!',
          bottomPill: 'socket cortado'
        },
        'bob-laptop': {
          label: 'Laptop\ndo Bob',
          badge: 'perdeu 14 msgs',
          bottomPill: 'fora de sync'
        }
      }
    },
    8: {
      shortLabel: 'Cursor + Push',
      title: 'Sincronize cada aparelho com cursores próprios e push APNs/FCM',
      summary: [
        'Cada aparelho guarda seu próprio cursor last_acked_message_id. Quando a sessão do Bob some do Redis, o Serviço de Mensagens dispara push APNs / FCM para acordar o celular.',
        'Ao reconectar, celular e laptop consultam WHERE message_id > cursor no ScyllaDB, fechando todas as lacunas sem duplicatas.'
      ],
      callout: {
        label: 'Recibos de leitura e sync',
        text: 'Como IDs Snowflake são estritamente monotônicos por canal, guardar um cursor de 8 bytes por (user_id, device_id, channel_id) substitui milhões de linhas de entrega!'
      },
      changes: [
        'Armazenamento de cursor last_acked_message_id por dispositivo',
        'Fallback de push APNs / FCM quando não há socket ativo',
        'Alcance na reconexão: WHERE message_id > cursor'
      ],
      metrics: {
        delivery: { label: 'ALERTA OFF', value: 'APNs / FCM ✓' },
        fanout: { label: 'RECONEXÃO', value: 'msg_id > cursor' },
        offline: { label: 'MULTI-DISP.', value: 'Independente ✓' },
        presence: { label: 'PERDA DADOS', value: '0 mensagens' }
      },
      nodes: {
        scylla: {
          label: 'Histórico\nScyllaDB',
          badge: '#9040..#9045',
          bottomPill: 'range scan'
        },
        'sync-svc': {
          label: 'Sync &\nCursor',
          badge: 'msg_id > cursor',
          bottomPill: 'sync sem falhas'
        },
        'push-gw': {
          label: 'Push\nAPNs/FCM',
          badge: 'alerta offline',
          bottomPill: 'acorda celular'
        },
        'cursor-db': {
          label: 'Cursores\nAparelhos',
          badge: 'cel:#9042',
          bottomPill: 'laptop:#9031'
        },
        'bob-phone': {
          label: 'Celular\ndo Bob',
          badge: 'atualizado ✓',
          bottomPill: 'confirma #9045'
        },
        'bob-laptop': {
          label: 'Laptop\ndo Bob',
          badge: 'sync +14 ✓',
          bottomPill: 'confirma #9045'
        }
      }
    },
    9: {
      shortLabel: 'Fan-out grupos',
      title: 'Push assíncrono via Kafka para grupos; pull para megacanais',
      summary: [
        'Para grupos pequenos (≤ 500 membros), publique uma vez no Kafka e deixe Workers de Fan-out resolverem o gateway de cada membro no Redis, agrupando frames por pod de destino.',
        'Para canais gigantes de transmissão (100k+ membros), o fan-out por membro explode escritas — grave em uma partição compartilhada e deixe clientes fazerem pull ou assinatura do canal.'
      ],
      callout: {
        label: 'Limiar de fan-out híbrido',
        text: 'WhatsApp limita grupos em ~1.024 membros para fan-out no servidor; Discord e Slack migram salas grandes para assinaturas por canal + coalescência nos gateways.'
      },
      changes: [
        'Workers Kafka assíncronos de fan-out para grupos ≤ 500 membros',
        'Partição compartilhada com pull do cliente para salas 100k+'
      ],
      metrics: {
        delivery: { label: 'GRUPO PEQ.', value: '≤ 500 push' },
        fanout: { label: 'MEGACANAL', value: '100k+ pull' },
        offline: { label: 'AMP. ESCRITA', value: 'Limitada ✓' },
        presence: { label: 'COALESCÊNCIA', value: 'Por pod GW' }
      },
      nodes: {
        alice: {
          label: 'Remetente\nAlice',
          badge: '1 msg enviada',
          bottomPill: 'wss:// ativo'
        },
        kafka: {
          label: 'Kafka\nFan-out',
          badge: 'roteia tamanho',
          bottomPill: 'buffer assínc.'
        },
        'small-grp': {
          label: 'Grupo\n≤ 500',
          badge: 'push p/ GWs',
          bottomPill: 'fan-out assínc.'
        },
        'mega-chan': {
          label: 'Canal\n100k+',
          badge: '1 log comum',
          bottomPill: 'clientes puxam'
        },
        members: {
          label: 'Membros\nAtivos',
          badge: 'push OU pull',
          bottomPill: 'sem colapso'
        }
      }
    },
    10: {
      shortLabel: 'Storm presença',
      title: 'Broadcast instantâneo de online/offline dispara tempestades N×M',
      summary: [
        'Redes móveis caem e reconectam sem parar em elevadores e antenas. Disparar "Alice Offline/Online" para 500 amigos a cada oscilação TCP cria uma tempestade N×M de fan-out.',
        'Durante uma falha de operadora ou deploy de gateway, eventos de presença superam mensagens reais em 20 para 1 e sufocam o chat.'
      ],
      callout: {
        label: 'Assassino oculto de chats',
        text: 'Presença costuma ser o consumidor #1 de banda e CPU em chats grandes — nunca ligue broadcasts de bolinha verde direto em callbacks crus de connect/disconnect TCP!'
      },
      changes: [
        'Disconnect TCP ingênuo → fan-out imediato para todos os amigos',
        '4G instável gera 20× mais eventos de presença do que mensagens'
      ],
      metrics: {
        delivery: { label: 'FAN-OUT PRES.', value: 'Storm N × M!' },
        fanout: { label: 'OSCILAÇÕES', value: '10× / min' },
        offline: { label: 'TRÁFEGO', value: '95% presença!' },
        presence: { label: 'CPU PRESENÇA', value: 'Sobrecarreg.!' }
      },
      nodes: {
        alice: {
          label: 'Alice\n4G Ruim',
          badge: 'oscila 10×/min',
          bottomPill: '4G elevador'
        },
        'presence-svc': {
          label: 'Difusor\nPresença',
          meterDisplay: '96% CPU',
          badge: 'fan-out N×M!',
          bottomPill: 'avisa todos'
        },
        friends: {
          label: '500+\nAmigos',
          badge: 'spam verde/cinza',
          bottomPill: 'até fora tela'
        },
        'storm-card': {
          label: 'Matemática da Tempestade',
          cardLines: [
            '1M oscilam × 500 amigos = 500M eventos',
            'Broadcasts atingem telas ocultas e offline',
            'Sufoca a entrega real de mensagens!'
          ]
        }
      },
      edges: {
        'a-p': 'conecta/cai ×10',
        'p-f': 'broadcast 500×!'
      }
    },
    11: {
      shortLabel: 'TTL presença',
      title: 'Suavize presença com heartbeats de 20s, TTL de 60s e busca lazy',
      summary: [
        'Clientes enviam um heartbeat leve a cada 20 s renovando SETEX presence:alice 60 online no Redis. Uma queda de 15 s no elevador nunca marca Alice offline porque o TTL de 60 s segue ativo.',
        'Em vez de avisar 500 amigos, o app busca ou assina sob demanda apenas os ~15 contatos visíveis na tela — cortando a carga de presença em > 95%.'
      ],
      callout: {
        label: 'Presença lazy vence',
        text: 'Ninguém precisa de bolinha verde ao vivo para 485 contatos fora da tela. Combine TTLs de 60 s no Redis com assinaturas do viewport para manter a presença silenciosa.'
      },
      changes: [
        'Heartbeat de 20s do cliente renovando chave Redis com TTL 60s',
        'Busca lazy no viewport apenas para contatos visíveis',
        'Tráfego de presença reduzido em > 95%; zero tempestades'
      ],
      metrics: {
        delivery: { label: 'HEARTBEAT', value: 'A cada 20 s' },
        fanout: { label: 'TTL REDIS', value: '60 s folga' },
        offline: { label: 'ESCOPO', value: 'Só visíveis' },
        presence: { label: 'QUEDA CARGA', value: '-95% eventos' }
      },
      nodes: {
        alice: {
          label: 'Celular\nda Alice',
          badge: 'ping a cada 20s',
          bottomPill: 'blips absorvid.'
        },
        'presence-svc': {
          label: 'Serviço\nPresença',
          badge: 'calmo · 12% CPU',
          bottomPill: 'sem push global'
        },
        'redis-ttl': {
          label: 'Redis\nTTL 60s',
          badge: 'SETEX 60s ✓',
          bottomPill: 'auto-expira'
        },
        friends: {
          label: 'Contatos\nVisíveis',
          badge: 'busca lazy ~15',
          bottomPill: 'só no viewport'
        }
      },
      edges: {
        'a-p': 'heartbeat 20s'
      }
    },
    12: {
      shortLabel: 'Sandbox',
      title: 'Pratique: ajuste transporte, modo offline, grupo e presença ao vivo',
      summary: [
        'Compare Polling HTTP contra a Malha WebSocket completa, coloque Bob offline em um túnel de metrô e escale de uma DM 1-para-1 para um canal de 50k membros.',
        'Desligue o TTL de Heartbeat 60s para observar como broadcasts instantâneos de desconexão disparam imediatamente uma tempestade N×M no Redis e nos Gateways.'
      ],
      callout: {
        label: 'Checklist de entrevista',
        text: 'Gateways WebSocket stateful · Registro de Sessões Redis + roteamento Pub/Sub/Kafka · ScyllaDB ordenado por Snowflake · Cursores por aparelho + APNs/FCM · Fan-out híbrido · TTL de Presença 20s/60s.'
      },
      metrics: {
        delivery: { label: 'ENTREGA P95', value: '~35 ms' },
        fanout: { label: 'FAN-OUT GATEWAY', value: '1-para-1 Pub/Sub' },
        offline: { label: 'MODO OFFLINE', value: 'Socket Ativo ✓' },
        presence: { label: 'CARGA PRESENÇA', value: 'Baixa (TTL 60s)' }
      },
      nodes: {
        alice: {
          label: 'Alice\nRemet.',
          badge: 'wss:// ativo',
          bottomPill: 'envia DM'
        },
        'gw-a': {
          label: 'Gateway\nPod A',
          badge: 'ID Snowflake ✓',
          bottomPill: 'segura Alice'
        },
        'redis-reg': {
          label: 'Redis\nSess+TTL',
          badge: 'TTL 60s · calmo',
          bottomPill: 'mapa usu → gw'
        },
        'routing-bus': {
          label: 'Bus\nPub/Sub',
          badge: 'gw-A → gw-B',
          bottomPill: 'salvo ScyllaDB'
        },
        'gw-b': {
          label: 'Gateway\nPod B',
          badge: 'push < 50 ms',
          bottomPill: 'segura Bob'
        },
        bob: {
          label: 'Celular\ndo Bob',
          badge: 'wss:// ativo',
          bottomPill: 'cursor ok ✓'
        }
      }
    }
  },
  sandbox: {
    hint: 'Alterne Polling HTTP vs Malha WebSocket, coloque Bob offline no metrô, escale de DM a canal de 50k e teste o TTL de presença 60s.',
    controls: {
      transport: {
        label: 'Camada de Transporte',
        options: {
          'http-polling': 'Polling HTTP (1s)',
          'websocket-mesh': 'Malha WebSocket'
        }
      },
      bobOnline: {
        label: 'Bob Online (Socket)'
      },
      groupSize: {
        label: 'Tamanho da Conversa',
        options: {
          'dm-2': 'DM 1-para-1',
          'group-100': 'Grupo (100)',
          'mega-50k': 'Canal (50k)'
        }
      },
      presenceTtl: {
        label: 'TTL Heartbeat 60s'
      }
    },
    metricLabels: {
      delivery: 'ENTREGA P95',
      fanout: 'FAN-OUT GATEWAY',
      offline: 'MODO OFFLINE',
      presence: 'CARGA PRESENÇA'
    },
    textMap: {
      // Metric values
      '~2,400 ms': '~2.400 ms',
      '~1,400 ms': '~1.400 ms',
      '~1,050 ms': '~1.050 ms',
      'Push + Sync': 'Push + Sinc.',
      '~180 ms pull': '~180 ms pull',
      '~65 ms': '~65 ms',
      '~35 ms': '~35 ms',
      '50k poll flood!': 'Enxurrada 50k!',
      '100× poll storm': 'Storm 100× poll',
      '50M poll/s!': '50M poll/s!',
      'Pull partition': 'Pull partição',
      '100× Kafka push': 'Push Kafka 100×',
      '1-to-1 Pub/Sub': '1-para-1 Pub/Sub',
      'Online (poll)': 'Online (poll)',
      'Poll on return': 'Poll ao voltar',
      'Live Socket ✓': 'Socket Ativo ✓',
      'APNs + Cursor': 'APNs + Cursor',
      'Low (60s TTL)': 'Baixa (TTL 60s)',
      'Storm (N×M!)': 'Storm (N×M!)',
      // Node labels
      'Alice\nSender': 'Alice\nRemet.',
      'HTTP API\nFleet': 'Frota\nAPI HTTP',
      'Gateway\nPod A': 'Gateway\nPod A',
      'Redis\nSess+TTL': 'Redis\nSess+TTL',
      'ScyllaDB\nStore': 'Banco\nScyllaDB',
      'Channel\nPartition': 'Partição\ndo Canal',
      'Kafka\nFan-out': 'Kafka\nFan-out',
      'Pub/Sub\nBus': 'Bus\nPub/Sub',
      'Poll API\nPod B': 'API Poll\nPod B',
      'APNs/FCM\n+ Cursor': 'APNs/FCM\n+ Cursor',
      'Gateway\nPod B': 'Gateway\nPod B',
      'Channel\n50k Users': 'Canal\n50k Usu.',
      'Group\n100 Users': 'Grupo\n100 Usu.',
      'Bob\nPhone': 'Celular\ndo Bob',
      // Node badges
      'GET /msg 1s': 'GET /msg 1s',
      'wss:// live': 'wss:// ativo',
      '50M poll QPS!': '50M QPS poll!',
      'Snowflake ID ✓': 'ID Snowflake ✓',
      'presence flood!': 'storm presença!',
      '60s TTL · calm': 'TTL 60s · calmo',
      'N×M blip storm!': 'storm N×M!',
      'hot read storm': 'storm leitura',
      'client pull ✓': 'pull cliente ✓',
      '100× async bus': 'bus assínc 100×',
      'gw-A → gw-B': 'gw-A → gw-B',
      'no server push': 'sem push serv.',
      'push + catch-up': 'push + alcance',
      'pull edge ✓': 'borda pull ✓',
      'push < 50 ms': 'push < 50 ms',
      'Offline subway': 'Offline metrô',
      '1s poll lag': 'atraso 1s poll',
      'pulls partition': 'puxa partição',
      // Node bottomPills
      'posts to 50k': 'envia p/ 50k',
      'posts to 100': 'envia p/ 100',
      'sends DM': 'envia DM',
      '99% empty GET': '99% GET vazio',
      'holds Alice': 'segura Alice',
      'no socket map': 'sem mapa sock.',
      'user → gw map': 'mapa usu → gw',
      'polled every 1s': 'poll a cada 1s',
      'no 50k fan-out': 'sem fan-out 50k',
      'ScyllaDB saved': 'salvo ScyllaDB',
      'DB read spikes': 'picos no banco',
      'msg_id > cursor': 'msg_id > cursor',
      'serves 50k pull': 'atende pull 50k',
      'holds Bob': 'segura Bob',
      'polls on return': 'poll ao voltar',
      'woken by push': 'acorda c/ push',
      'battery drain': 'drena bateria',
      'cursor acked ✓': 'cursor ok ✓'
    }
  }
};
