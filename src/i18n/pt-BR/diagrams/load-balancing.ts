import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  sandbox: {
    hint: 'Ajuste o tráfego, troque a estratégia, escale o pool ou clique em qualquer nó para derrubar ou reviver.',
    controls: {
      traffic: {
        label: 'Tráfego',
        unit: 'req/s'
      },
      strategy: {
        label: 'Estratégia',
        options: {
          'round-robin': 'Round Robin',
          'least-connections': 'Least Connections',
          weighted: 'Weighted (2:1:1)'
        }
      },
      heavyWork: {
        label: 'Reqs Pesadas'
      },
      serverCount: {
        label: 'Servidores'
      },
      standbyLb: {
        label: 'LB Standby'
      },
      killedNodes: {
        label: 'Derrubar / Reviver',
        targets: {
          lb: 'LB Primário',
          'server-b': 'Servidor B',
          'server-c': 'Servidor C'
        }
      }
    },
    metricLabels: {
      rps: 'REQ / S',
      latency: 'LATÊNCIA P95',
      errors: 'TAXA DE ERRO',
      healthy: 'POOL SAUDÁVEL',
      'front-door': 'PORTA ENTRADA'
    },
    textMap: {
      Users: 'Usuários',
      'Standby\nLB': 'LB\nStandby',
      'Server A': 'Servidor A',
      'Server B': 'Servidor B',
      'Server C': 'Servidor C',
      'Server D': 'Servidor D',
      'failed over': 'em failover',
      'active VIP': 'VIP ativo',
      'VRRP standby': 'standby VRRP',
      'out of pool': 'fora do pool',
      'VIP moved': 'VIP movido',
      'weighted 2:1:1': 'peso 2:1:1',
      ' users': ' usuários',
      ' queued': ' na fila',
      primary: 'primário',
      down: 'fora'
    }
  },
  steps: {
    1: {
      shortLabel: 'Hotspot',
      title: 'Três servidores, um único endereço DNS',
      summary: [
        'Adicionamos mais duas instâncias JVM para suportar o pico de tráfego, mas o DNS ainda resolve para um único IP — o Servidor B.',
        'Todas as requisições martelam o Servidor B até 100% de CPU enquanto os Servidores A e C ficam ociosos em 3%.',
        'Capacidade extra não gera nenhuma folga até que um ponto de entrada único distribua o tráfego pela frota.'
      ],
      callout: {
        label: 'Atenção',
        text: 'DNS round-robin sozinho mantém IPs antigos em cache nos clientes e ignora hosts mortos por vários minutos.'
      },
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '1,8 s' },
        errors: { label: 'TAXA DE ERRO', value: '12%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B', badge: '38 na fila' },
        'server-c': { label: 'Servidor C' }
      }
    },
    2: {
      shortLabel: 'Adicionar LB',
      title: 'Coloque um load balancer na frente',
      summary: [
        'Um Load Balancer (LB) assume o IP virtual público enquanto suas instâncias de aplicação ficam atrás dele em um pool privado.',
        'Os clientes falam apenas com o LB, que espalha as requisições entre os Servidores A, B e C e devolve as respostas.',
        'A CPU cai para ~34% por host, a latência p95 despenca de 1,8 s para 88 ms e os erros desaparecem.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Desacoplar clientes dos IPs de backend permite escalar, substituir ou reiniciar servidores sem impacto visível.'
      },
      changes: [
        'Load Balancer como porta de entrada',
        'CPU do Servidor B: 100% → 35%',
        'Latência p95: 1,8 s → 88 ms'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '88 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C' }
      }
    },
    3: {
      shortLabel: 'Round robin',
      title: 'Round robin: revezamento simples',
      summary: [
        'Round Robin percorre o pool em ordem: A, depois B, depois C e volta para A.',
        'Exige quase zero estado por requisição e funciona bem quando todos os servidores têm hardware idêntico e custo de requisição parecido.'
      ],
      callout: {
        label: 'Vale saber',
        text: 'Weighted Round Robin atribui fatias proporcionais (ex.: 2:1:1) quando os tamanhos das instâncias são diferentes.'
      },
      changes: ['Política de roteamento: round robin (A → B → C)'],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '88 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'round robin' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C' }
      }
    },
    4: {
      shortLabel: 'Carga pesada',
      title: 'Quando as requisições não são iguais',
      summary: [
        'Uma consulta de catálogo leva 8 ms enquanto gerar uma fatura em PDF leva 4 segundos, mas o Round Robin conta requisições e não trabalho ativo.',
        'Quando requisições pesadas acumulam no Servidor B, suas threads Tomcat saturam em 97% de CPU enquanto A e C rodam tranquilos em 24%.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Round Robin é cego à saturação do backend — ele continua alimentando um nó já sobrecarregado.'
      },
      changes: [
        'Requisições pesadas de relatório/exportação',
        'CPU do Servidor B: 34% → 97% (23 na fila)',
        'Latência p95: 88 ms → 1,2 s'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '1,2 s' },
        errors: { label: 'TAXA DE ERRO', value: '4%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'round robin' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B', badge: '23 na fila' },
        'server-c': { label: 'Servidor C' }
      }
    },
    5: {
      shortLabel: 'Least conns',
      title: 'Least connections acompanha o trabalho em voo',
      summary: [
        'Least Connections encaminha cada nova requisição ao servidor com o menor número de conexões ativas em andamento.',
        'Enquanto o Servidor B processa uma exportação lenta, o tráfego leve é direcionado automaticamente para A e C, estabilizando a tail latency em 135 ms.'
      ],
      callout: {
        label: 'Dica de produção',
        text: 'Envoy e NGINX escalam essa ideia com “Power of Two Choices” (P2C): sorteiam dois hosts aleatórios e escolhem o menos ocupado.'
      },
      changes: [
        'Estratégia: round robin → least connections',
        'CPU do Servidor B: 97% → 54%, fila zerada',
        'Latência p95: 1,2 s → 135 ms'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '135 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'least connections' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C' }
      }
    },
    6: {
      shortLabel: 'Health checks',
      title: 'Health checks isolam servidores que caíram',
      summary: [
        'A cada poucos segundos, o LB sonda GET /actuator/health/readiness em cada host.',
        'Quando o Servidor C cai com OutOfMemoryError e falha em três sondagens seguidas, ele é removido do pool enquanto A e B absorvem o tráfego com 0% de erro.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Mantenha readiness checks rasos — testar um banco lento dentro de /health pode ejetar toda a frota saudável de uma vez.'
      },
      changes: [
        'Servidor C caiu → removido do pool',
        'Health checks ativos (anéis verdes)',
        'A e B absorvem a carga (~58% CPU), 0% de erro'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '150 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '2 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'least connections' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C', badge: 'fora do pool' }
      }
    },
    7: {
      shortLabel: 'Queda do LB',
      title: 'Quem balanceia o load balancer?',
      summary: [
        'Todos os três servidores de aplicação estão saudáveis, mas um único Load Balancer acabou virando o novo ponto único de falha (SPOF).',
        'Se o nó do LB perder energia ou travar, todas as requisições falham com 100% de indisponibilidade mesmo com o backend ocioso.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Redundância atrás da porta de entrada não adianta nada se a própria porta de entrada não tiver backup.'
      },
      changes: [
        'Load Balancer primário fora do ar',
        'Taxa de erro: 0% → 100% (queda total)'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: 'timeout' },
        errors: { label: 'TAXA DE ERRO', value: '100%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', badge: 'SPOF offline' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C' }
      }
    },
    8: {
      shortLabel: 'LB Standby',
      title: 'Adicione um standby quente em par',
      summary: [
        'Implantamos um segundo Load Balancer em modo ativo-passivo compartilhando um IP virtual flutuante (VIP) via VRRP/Keepalived.',
        'O standby escuta heartbeats sub-segundo do primário e fica pronto para assumir o VIP instantaneamente.'
      ],
      callout: {
        label: 'Em escala maior',
        text: 'Provedores de nuvem operam frotas de LB ativo-ativo atrás de DNS + Anycast/ECMP para servir tráfego simultaneamente.'
      },
      changes: [
        'LB Standby com heartbeat VRRP',
        'Primário restaurado, 0% de erro'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '90 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'VIP ativo' },
        'lb-standby': { label: 'LB\nStandby', badge: 'standby VRRP' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C' }
      },
      edges: {
        'lb-hb': 'heartbeat'
      }
    },
    9: {
      shortLabel: 'Failover',
      title: 'Failover automático em segundos',
      summary: [
        'Quando o LB primário cai, os heartbeats cessam e o standby assume automaticamente o IP virtual flutuante.',
        'Os clientes continuam chamando exatamente o mesmo endereço enquanto o tráfego flui sem interrupção pelo standby até os três servidores.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Como o VIP migra na camada de rede, os clientes não ficam esperando o TTL lento do DNS expirar.'
      },
      changes: [
        'LB primário caiu',
        'LB Standby promovido para VIP ativo',
        'Tráfego redirecionado automaticamente'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '95 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', badge: 'offline' },
        'lb-standby': { label: 'LB\nStandby', badge: 'VIP ativo' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C' }
      },
      edges: {
        'lb-hb': 'VIP movido'
      }
    },
    10: {
      shortLabel: 'Roteamento L7',
      title: 'Roteamento Layer-7 inspeciona paths HTTP',
      summary: [
        'Um balancer L4 enxerga apenas pacotes TCP, mas um balancer L7 termina TLS e lê paths e headers HTTP.',
        'Uma única porta de entrada pode direcionar /api/orders para serviços Spring Boot, /payments para hosts PCI isolados e /assets para storage estático.'
      ],
      callout: {
        label: 'Trade-off',
        text: 'L7 desbloqueia splits canário, checagem de headers JWT e retries por rota, com custo de CPU maior que encaminhamento L4 puro.'
      },
      changes: [
        'Regras de roteamento HTTP L7 por path',
        'Pools especializados por domínio'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '82 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOLS ALVO', value: '3 pools' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'roteador HTTP L7' },
        'server-a': { label: 'API Pedidos' },
        'server-b': { label: 'Pagamentos' },
        'server-c': { label: 'CDN Estático' },
        'l7-rules': {
          label: 'Regras de Rota L7',
          cardLines: [
            '/api/orders/* → API Pedidos',
            '/payments/*   → Pagamentos',
            '/assets/*     → CDN Estático'
          ]
        }
      },
      edges: {
        'lb-a': '/orders',
        'lb-b': '/payments',
        'lb-c': '/assets'
      }
    },
    11: {
      shortLabel: 'Deploy drain',
      title: 'Deploy sem downtime com connection draining',
      summary: [
        'Para publicar a v2.4 sem derrubar nenhuma requisição de usuário, o Servidor C falha a readiness primeiro para o LB parar de enviar tráfego novo.',
        'O Servidor C conclui as requisições em voo (Connection Draining), reinicia na v2.4, passa na readiness e retorna ao pool.'
      ],
      callout: {
        label: 'Configuração Spring Boot',
        text: 'Ative server.shutdown=graceful e defina terminationGracePeriodSeconds no Kubernetes acima do timeout de dreno.'
      },
      changes: [
        'Servidor C entrando em drain (sem novas reqs)',
        'A e B atendem o tráfego ativo sem erro (0%)'
      ],
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '96 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL ATIVO', value: '2 / 3' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'drenando Serv. C' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C', badge: 'drenando 4 reqs' }
      },
      edges: {
        'lb-c': 'drenando'
      }
    },
    12: {
      shortLabel: 'Sandbox',
      title: 'Experimente e revise',
      summary: [
        'Use os controles ao vivo acima do diagrama — ou clique diretamente em qualquer servidor ou no LB primário — para injetar picos de tráfego, trocar estratégias e testar failover.',
        'Note como Round Robin entra em colapso sob Reqs Pesadas enquanto Least Connections se mantém estável, e como o LB Standby absorve uma queda do primário.'
      ],
      callout: {
        label: 'Checklist de revisão',
        text: 'Distribua carga atrás de uma porta de entrada · prefira Least Connections para cargas mistas · mantenha health checks rasos · elimine o SPOF do LB · drene conexões antes de encerrar.'
      },
      metrics: {
        rps: { label: 'REQ / S', value: '6.000' },
        latency: { label: 'LATÊNCIA P95', value: '86 ms' },
        errors: { label: 'TAXA DE ERRO', value: '0%' },
        healthy: { label: 'POOL SAUDÁVEL', value: '3 / 3' },
        'front-door': { label: 'PORTA ENTRADA', value: 'primário' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '200.000 usuários' },
        lb: { label: 'Load\nBalancer', bottomPill: 'least connections' },
        'lb-standby': { label: 'LB\nStandby', badge: 'standby VRRP' },
        'server-a': { label: 'Servidor A' },
        'server-b': { label: 'Servidor B' },
        'server-c': { label: 'Servidor C' }
      },
      edges: {
        'lb-heartbeat': 'heartbeat'
      }
    }
  }
};
