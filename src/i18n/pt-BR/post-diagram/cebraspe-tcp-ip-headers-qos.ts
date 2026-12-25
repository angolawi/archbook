import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'IntServ (RSVP) vs DiffServ (DSCP)',
      strengths: 'IntServ garante reserva estrita por fluxo; DiffServ escala em toda a Internet sem manter estado por fluxo.',
      weaknesses: 'IntServ não escala em backbones; DiffServ oferece priorização estatística.',
      bestFor: 'DiffServ em backbones IP/MPLS e redes corporativas.'
    },
    {
      approach: 'Traffic Shaping vs Traffic Policing',
      strengths: 'Shaping evita descartes suavizando rajadas; Policing é simples e não adiciona jitter de buffer.',
      weaknesses: 'Shaping adiciona latência na fila; Policing causa perda imediata e retransmissões TCP.',
      bestFor: 'Shaping na saída (egress) do cliente; Policing na entrada (ingress) da operadora.'
    }
  ],
  failureModes: [
    {
      name: 'Exaustão de Portas Efêmeras por Acúmulo de TIME_WAIT',
      symptom: 'Proxy ou cliente de alta taxa não consegue abrir novas conexões TCP.',
      mitigation: 'Usar keep-alive / pooling de conexões para evitar abrir/fechar TCP a cada requisição.'
    },
    {
      name: 'Sincronização Global TCP por Tail Drop em Filas',
      symptom: 'Vários fluxos TCP sofrem timeout simultâneo quando a fila do roteador enche.',
      mitigation: 'Aplicar AQM (RED/FQ-CoDel) e marcar ECN.'
    }
  ],
  codeExample: {
    title: 'Resumo Comparativo: Cabeçalho IPv4 vs IPv6 & Fases da CWND',
    summary: 'Tabela direta de diferenças entre IPv4 e IPv6 e transição de estados do controle de congestionamento TCP.'
  },
  quiz: {
    'cebraspe-q129': {
      question: '[CEBRASPE #129] A respeito do TCP/IP, julgue o item que se segue. Para iniciar uma conexão usando TCP, o computador cliente deve enviar para o computador servidor um pedido de abertura de conexão com a flag ACK.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q332': {
      question: '[CEBRASPE #332] No que se refere a camadas de protocolos e serviços, julgue o item a seguir. Na camada de transporte, o algoritmo Leaky Bucket, entre outras funções, controla a taxa na qual o tráfego é enviado para a rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: QoS (Qualidade do Serviço).'
    },
    'cebraspe-q333': {
      question: '[CEBRASPE #333] A respeito de redes de comunicação de dados e assuntos correlatos, julgue o item que se segue. O roteamento por QoS (quality of service), o qual se refere ao ajuste pelo qual se escolhe uma rota diferente para o fluxo que tenha capacidade em excesso, objetiva controlar a rede wi-fi, priorizando-se o sinal a determinados usos e dispositivos, de modo a assegurar que a rede wi-fi não fique sobrecarregada quando utilizada por vários usuários.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: QoS (Qualidade do Serviço).'
    },
    'cebraspe-q334': {
      question: '[CEBRASPE #334] Acerca da arquitetura de rede TCP/IP, julgue o item subsequente. Protocolos TCP, UDP e questões de QoS fazem parte da camada de transporte.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: QoS (Qualidade do Serviço).'
    },
    'cebraspe-q86': {
      question: '[CEBRASPE #86] Acerca de rede de computadores, protocolos da família TCP/IP e protocolo SNMP, julgue o item a seguir. O campo TTL (time to live) do cabeçalho IPv4 funciona na prática como um contador de saltos (hops); adicionalmente, o campo checksum do cabeçalho deve ser recalculado em cada roteador intermediário, visto que o valor do TTL é decrementado a cada passagem por um nó da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'No IPv4, o TTL é decrementado a cada salto, exigindo o recálculo do Header Checksum pelos roteadores intermediários.'
    },
    'cebraspe-q87': {
      question: '[CEBRASPE #87] Julgue o item a seguir, relativo a cloud computing e virtualização, a conteinerização de aplicações, a endereçamento e protocolos da família TCP/IP e a tecnologias de armazenamento NAS e SAN. O cabeçalho-base do IPv6 tem tamanho fixo e foi simplificado em relação ao IPv4, com as informações opcionais sendo transferidas para cabeçalhos de extensão.',
      options: ['Certo', 'Errado'],
      explanation: 'O cabeçalho-base do IPv6 tem 40 bytes fixos e moveu opções e fragmentação para Extension Headers encadeados.'
    },
    'cebraspe-q117': {
      question: '[CEBRASPE #117] A respeito da arquitetura de rede TCP/IP, julgue o item a seguir. O cabeçalho do UDP requer o uso de bits adicionais para o correto sequenciamento da informação, bem como o checksum obrigatório, para a integridade do cabeçalho e dos dados.',
      options: ['Certo', 'Errado'],
      explanation: 'O UDP não possui campo de número de sequência e seu checksum é opcional no IPv4 (embora obrigatório no IPv6).'
    },
    'cebraspe-q330': {
      question: '[CEBRASPE #330] No que se refere a noções de telefonia digital, VoIP e videoconferência, julgue o item a seguir. O protocolo RSVP resolve o problema da escalabilidade a partir da implementação de QoS em redes com alta quantidade de nós.',
      options: ['Certo', 'Errado'],
      explanation: 'O protocolo RSVP (IntServ) reserva recursos por fluxo nos roteadores e NÃO escala em redes grandes — problema resolvido pelo DiffServ.'
    },
    'cebraspe-q331': {
      question: '[CEBRASPE #331] No que se refere a camadas de protocolos e serviços, julgue o item a seguir. No algoritmo Token Bucket, utilizado na camada de transporte para o controle de congestionamento, cada um dos tokens define um pacote de tamanho fixo cujo valor é o tamanho do bucket.',
      options: ['Certo', 'Errado'],
      explanation: 'No Token Bucket, cada token representa permissão de bytes/unidades de dados acumuláveis até a capacidade do balde, não um pacote igual ao bucket.'
    },
    'ceb-tcp-slowstart': {
      question: 'Sobre o controle de congestionamento TCP, como evolui a janela CWND durante a fase chamada Slow Start?',
      options: [
        'Linearmente (+1 MSS por RTT) até atingir o limite físico do enlace',
        'Exponencialmente (dobrando a cada RTT) até atingir o limiar ssthresh',
        'Permanece fixa em 1 MSS até o encerramento da conexão',
        'Diminui pela metade a cada ACK recebido'
      ],
      explanation: 'No Slow Start, a CWND dobra a cada RTT (crescimento exponencial) até atingir ssthresh.'
    },
    'ceb-ipv6-header': {
      question: 'Qual característica pertence corretamente ao cabeçalho base do IPv6 em comparação ao IPv4?',
      options: [
        'Possui tamanho variável entre 20 e 60 bytes',
        'Inclui um campo Header Checksum recalculado a cada roteador',
        'Tem tamanho fixo de 40 bytes e não permite fragmentação por roteadores intermediários',
        'Mantém os campos DF, MF e Fragment Offset no cabeçalho principal'
      ],
      explanation: 'O cabeçalho base IPv6 tem 40 bytes fixos, removeu o checksum L3 e não permite que roteadores fragmentem pacotes em trânsito.'
    },
    'ceb-qos-policing': {
      question: 'Qual mecanismo de QoS descarta (ou remarca) imediatamente pacotes que excedem a taxa configurada, sem enfileirá-los em buffer?',
      options: [
        'Traffic Shaping',
        'Traffic Policing',
        'DiffServ PHB AF',
        'IntServ RSVP'
      ],
      explanation: 'Traffic Policing aplica descarte ou remarcação imediata ao exceder a taxa, enquanto Traffic Shaping usa buffers.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Qual a diferença entre Controle de Fluxo (RWND) e Controle de Congestionamento (CWND) no TCP?',
      strongAnswerHint: 'RWND protege o buffer do receptor; CWND protege a rede. O envio respeita min(RWND, CWND).'
    }
  ],
  furtherReadingNotes: [
    'Define Slow Start, Congestion Avoidance, Fast Retransmit e Fast Recovery.',
    'Especificação oficial do cabeçalho IPv6 de 40 bytes e Extension Headers.'
  ]
};
