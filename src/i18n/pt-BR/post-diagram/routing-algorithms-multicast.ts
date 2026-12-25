import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Distance-Vector (RIP) vs Link-State (OSPF)',
      strengths: 'RIP é trivial de configurar em redes minúsculas; OSPF converge em segundos, suporta VLSM/áreas e escala para grandes corporações.',
      weaknesses: 'RIP sofre com contagem ao infinito, limite de 15 saltos e convergência lenta; OSPF consome mais CPU/RAM (LSDB + Dijkstra).',
      bestFor: 'OSPF como padrão IGP corporativo e de provedores; RIP apenas em redes legadas triviais.'
    },
    {
      approach: 'PIM-DM (Dense Mode) vs PIM-SM (Sparse Mode)',
      strengths: 'PIM-DM não precisa de Rendezvous Point; PIM-SM não inunda redes onde não há interessados.',
      weaknesses: 'PIM-DM desperdiça banda inundando toda a rede periodicamente (flood-and-prune); PIM-SM exige configuração/redundância de RP.',
      bestFor: 'PIM-SM em praticamente todas as redes modernas (IPTV, telemetria, finanças).'
    }
  ],
  failureModes: [
    {
      name: 'Loop de Roteamento por Contagem ao Infinito em Vetor Distância',
      symptom: 'Pacotes circulam em ping-pong entre dois roteadores até TTL=0 quando um link cai.',
      mitigation: 'Ativar Split Horizon com Poison Reverse ou migrar para protocolo Link-State (OSPF).'
    },
    {
      name: 'Buraco Negro (Blackhole) em iBGP sem Full-Mesh',
      symptom: 'Roteador de borda recebe rota eBGP mas roteador interno não a aprende ou não alcança o Next-Hop.',
      mitigation: 'Configurar malha completa iBGP (ou Route Reflectors) e usar `next-hop-self` na borda.'
    }
  ],
  codeExample: {
    title: 'Comparativo de Protocolos de Roteamento (RIP vs OSPF vs BGP)',
    summary: 'Tabela de referência rápida com tipo, algoritmo, transporte, métrica e convergência.'
  },
  quiz: {
    'rt-dijkstra-bellman': {
      question: 'Qual algoritmo é utilizado pelo protocolo OSPF para calcular a árvore de caminhos mais curtos a partir da LSDB?',
      options: [
        'Bellman-Ford (Distance-Vector)',
        'Dijkstra (Shortest Path First)',
        'Path-Vector com AS_PATH',
        'Spanning Tree (802.1D)'
      ],
      explanation: 'O OSPF é um protocolo Link-State que sincroniza a LSDB na área e executa o algoritmo SPF de Dijkstra.'
    },
    'rt-bgp-ibgp': {
      question: 'Como o protocolo BGP previne loops de roteamento entre Sistemas Autônomos (eBGP)?',
      options: [
        'Limitando o número máximo de ASs a 15 como no RIP',
        'Descartando anúncios cujo atributo AS_PATH já contenha o próprio ASN do roteador',
        'Usando o campo TTL do pacote IP no cabeçalho TCP',
        'Executando o algoritmo de Dijkstra globalmente'
      ],
      explanation: 'Como protocolo Path-Vector, cada AS insere seu ASN no AS_PATH; se um anúncio retornar contendo o próprio ASN, é descartado imediatamente.'
    },
    'rt-multicast-rpf': {
      question: 'Qual é a função do mecanismo RPF (Reverse Path Forwarding) no roteamento multicast?',
      options: [
        'Criptografar fluxos de vídeo IPTV',
        'Aceitar e encaminhar pacotes multicast apenas se chegarem pela interface que aponta de volta para a origem na tabela unicast, evitando loops',
        'Substituir o protocolo IGMP nos hosts',
        'Converter pacotes multicast em broadcast L2'
      ],
      explanation: 'O RPF garante que o roteador só propague o pacote multicast se ele chegou pelo caminho mais curto de volta à fonte, impedindo loops sem tabelas complexas.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Explique por que o OSPF usa Áreas (com Área 0 como Backbone) em redes grandes.',
      strongAnswerHint: 'Sem áreas, qualquer queda de enlace inundaria LSAs em toda a rede e obrigaria todos os roteadores a recalcular Dijkstra em uma LSDB gigante. Áreas isolam a inundação de LSAs e permitem sumarização nos ABRs.'
    },
    {
      prompt: 'Qual a diferença entre os atributos LOCAL_PREF e MED no BGP?',
      strongAnswerHint: 'LOCAL_PREF é usado dentro do próprio AS (iBGP) para escolher qual roteador de saída usar para alcançar um prefixo externo (maior vence); MED é enviado a um AS vizinho (eBGP) para sugerir por qual link ele deve enviar tráfego de entrada (menor vence).'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do protocolo Link-State OSPF (áreas, LSAs, DR/BDR).',
    'Especificação oficial do BGP-4 e atributos de caminho.'
  ]
};
