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
    'cebraspe-q188': {
      question: '[CEBRASPE #188] A respeito de elementos de interconexão de redes de computadores, bem como de noções dos modelos de referência OSI (open system interconnection reference model), julgue o item a seguir. Na estratégia de poison reverse, utilizada em roteadores, em vez de inundar a tabela por meio de cada interface, cada nó envia apenas parte de sua tabela por intermédio de cada interface.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: RIP (Routing Information Protocol).'
    },
    'cebraspe-q190': {
      question: '[CEBRASPE #190] Em relação ao algoritmo de roteamento OSPF, julgue o item que se segue. O OSPF foi projetado para redes IP e suporta o IPV4 e subredes.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: OSPF (Open Shortest Path First).'
    },
    'cebraspe-q195': {
      question: '[CEBRASPE #195] A respeito de redes de computadores, julgue o item que se segue. Na prática, o BGP (Border Gateway Protocol) é o padrão para roteamento entre sistemas autônomos (SA); ele permite que cada sistema autônomo conheça quais destinos podem ser alcançados por meio de seus SA vizinhos, uma vez que os pares de roteadores trocam informações de roteamento por conexões TCP semipermanentes.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: BGP (Border Gateway Protocol).'
    },
    'cebraspe-q199': {
      question: '[CEBRASPE #199] A respeito de redes de computadores, julgue o item a seguir. No algoritmo de vetor de distâncias, cada nó recebe alguma informação de um ou mais vizinhos diretamente ligados a ele e, em seguida, distribui os resultados de seus cálculos para seus vizinhos, sendo, assim, considerado um algoritmo distribuído.',
      options: ['Certo', 'Errado'],
      explanation: 'No algoritmo Distance-Vector (Bellman-Ford), cada nó troca vetores de distância apenas com seus vizinhos diretos de forma distribuída.'
    },
    'cebraspe-q189': {
      question: '[CEBRASPE #189] Em relação aos equipamentos de redes, julgue o item que se segue. O protocolo RIP disponível em roteadores gera pacotes que são transmitidos via protocolo UDP, carregados em pacotes IP.',
      options: ['Certo', 'Errado'],
      explanation: 'O RIP encapsula suas mensagens de roteamento dentro de datagramas UDP (porta 520), transportados em pacotes IP.'
    },
    'cebraspe-q191': {
      question: '[CEBRASPE #191] A respeito de protocolos de comunicação e de infraestrutura de rede, julgue o item seguinte. OSPF (open shortest path first) é um protocolo de roteamento de estado de link suportado exclusivamente por redes IPv6, sendo utilizado em redes de diferentes escalas, devido à sua escalabilidade e estabilidade.',
      options: ['Certo', 'Errado'],
      explanation: 'O OSPF suporta tanto IPv4 (OSPFv2) quanto IPv6 (OSPFv3), não sendo exclusivo de IPv6.'
    },
    'cebraspe-q193': {
      question: '[CEBRASPE #193] Acerca de fundamentos de Linux, de criptografia, de noções de roteamento e switching e de segurança em redes de computadores e dispositivos de proteção, julgue o item a seguir. O BGP (border gateway protocol) constitui o principal protocolo de roteamento exterior (EGP) da Internet, funcionando como um protocolo de vetor de caminho (path- vector) para a troca de informações de alcançabilidade entre distintos sistemas autônomos (AS).',
      options: ['Certo', 'Errado'],
      explanation: 'O BGP é o protocolo de roteamento exterior (EGP) padrão da Internet baseado em Path-Vector para troca de prefixos entre ASs.'
    },
    'cebraspe-q194': {
      question: '[CEBRASPE #194] Acerca de BGP, DNS, POP3, SMTP e MIB, julgue o item a seguir. No protocolo BGP, AS_PATH e NEXT_HOP são exemplos de atributos obrigatórios e LOCAL_PREF é um exemplo de atributo não obrigatório.',
      options: ['Certo', 'Errado'],
      explanation: 'No BGP, AS_PATH e NEXT_HOP são atributos well-known mandatory (obrigatórios); LOCAL_PREF é well-known discretionary (usado no iBGP).'
    },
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
