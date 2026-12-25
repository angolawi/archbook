import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'TCP vs UDP vs SCTP',
      strengths: 'TCP garante entrega ordenada; UDP oferece latência mínima; SCTP oferece confiabilidade com multi-streaming e multi-homing.',
      weaknesses: 'TCP sofre de Head-of-Line blocking; UDP não garante entrega; SCTP pode enfrentar bloqueio em NATs domésticos.',
      bestFor: 'TCP para web/APIs; UDP para VoIP/DNS/QUIC; SCTP para telecom e links redundantes.'
    },
    {
      approach: 'OSPF (IGP) vs BGP (EGP)',
      strengths: 'OSPF converge rápido dentro de um AS (Dijkstra); BGP escala globalmente entre ASs por políticas.',
      weaknesses: 'OSPF não escala para a tabela global da Internet; BGP converge mais devagar.',
      bestFor: 'OSPF dentro da rede corporativa/datacenter e BGP na borda.'
    }
  ],
  failureModes: [
    {
      name: 'BGP Route Hijacking ou Leak',
      symptom: 'Um AS anuncia um prefixo que não lhe pertence e desvia ou derruba tráfego.',
      mitigation: 'Publicar ROAs e validar anúncios BGP com RPKI e filtros de prefixo.'
    },
    {
      name: 'Bloqueio Total de ICMP Quebrando Path MTU Discovery',
      symptom: 'Conexões TCP abrem mas travam ao enviar payloads maiores.',
      mitigation: 'Permitir mensagens ICMP Fragmentation Needed / Packet Too Big.'
    }
  ],
  codeExample: {
    title: 'Diagnóstico de Rede na Prática: ARP, DHCP, ICMP, BGP e Sockets TCP/UDP',
    summary: 'Comandos essenciais no Linux para inspecionar resolução ARP, rotas, pacotes ICMP e conexões TCP/UDP/SCTP.'
  },
  quiz: {
    'cebraspe-q88': {
      question: '[CEBRASPE #88] Julgue o item a seguir, relativo a implementação e monitoramento de segurança em firewall, IDS, IPS e configuração e administração de redes de computadores. Na implementação do serviço não orientado a conexão na camada de rede, escolhe-se uma rota desde a máquina de origem até a máquina de destino, como parte da configuração da conexão, sendo a rota armazenada em tabelas internas dos roteadores.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q90': {
      question: '[CEBRASPE #90] Julgue o item a seguir, no que se refere a redes de computadores. O endereço IP 127.0.0.1 é usado para comunicação entre dispositivos diferentes em uma mesma rede local.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q91': {
      question: '[CEBRASPE #91] Julgue o próximo item, a respeito dos campos do IPv4. O campo ECN (Explicit Congestion Notification) é utilizado para o descarte de pacotes e constitui um recurso obrigatório que os endpoints devem implementar, segundo a RFC do IP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q92': {
      question: '[CEBRASPE #92] Julgue o próximo item, a respeito dos campos do IPv4. O campo IHL (Internet Header Length) contém o tamanho do cabeçalho do pacote IP; o tamanho mínimo permitido equivale a 20 bytes.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q93': {
      question: '[CEBRASPE #93] Com relação à administração de rede de dados, julgue o item a seguir. Em uma rede TCP/IP, o endereçamento IP é responsável pela identificação única de cada dispositivo na rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q116': {
      question: '[CEBRASPE #116] A respeito da arquitetura de rede TCP/IP, julgue o item a seguir. O TCP requisita que o destinatário informe, por meio do envio de um ACK (acknowledgement), qual foi o último pacote recebido com sucesso.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: TCP e UDP.'
    },
    'cebraspe-q118': {
      question: '[CEBRASPE #118] Julgue o item a seguir, no que se refere a redes de computadores. Por garantir o controle de erros e a retransmissão de pacotes perdidos, o protocolo UDP é amplamente empregado em aplicações que exigem alta confiabilidade na transmissão de dados, como transferências de arquivos e envio de emails.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q119': {
      question: '[CEBRASPE #119] Julgue o item subsequente, relacionado a noções dos modelos de referência OSI, noções dos padrões IEEE 802.1, IEEE 802.3, IEEE 802.11 a/b/g/n/ac e arquitetura e pilhas de protocolo TCP/IP. As conexões TCP são do tipo fluxo de mensagens, full-duplex e ponto a ponto, sendo nelas admitidos processos de multicasting ou broadcasting.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q120': {
      question: '[CEBRASPE #120] Julgue o item subsequente, relacionado a noções dos modelos de referência OSI, noções dos padrões IEEE 802.1, IEEE 802.3, IEEE 802.11 a/b/g/n/ac e arquitetura e pilhas de protocolo TCP/IP. O protocolo de datagrama do usuário (UDP), não orientado a conexão, fornece uma interface para o protocolo IP com recurso adicional de demultiplexação de vários processos que utilizam as portas e detecção opcional de erro fim a fim.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: TCP e UDP.'
    },
    'cebraspe-q121': {
      question: '[CEBRASPE #121] A respeito de redes de computadores, julgue item subsequente. Todas as conexões TCP são full-duplex e não permitem os processos de broadcasting.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: TCP e UDP.'
    },
    'cebraspe-q122': {
      question: '[CEBRASPE #122] Com relação a protocolos, switching e gerenciamento em redes de computadores, julgue o item a seguir. O completo encerramento de uma conexão TCP entre duas máquinas ocorre por meio da sinalização de dois segmentos TCP do tipo FIN, um para cada sentido da conexão.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q123': {
      question: '[CEBRASPE #123] Acerca das características dos protocolos TCP e UDP, julgue o item subsequente. O TCP, por ser orientado à conexão, divide os dados a serem transmitidos em pequenos blocos, sem identificação, já que esta tarefa é de responsabilidade do roteador da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q124': {
      question: '[CEBRASPE #124] Acerca das características dos protocolos TCP e UDP, julgue o item subsequente. UDP é um protocolo não orientado a conexão, portanto, no fluxo da comunicação, cada datagrama UDP é dependente do anterior.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q125': {
      question: '[CEBRASPE #125] Acerca da arquitetura TCP/IP, julgue o item a seguir. Para o estabelecimento de uma comunicação que garanta a entrega dos pacotes de rede, utiliza-se o protocolo UDP na camada de transporte.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q126': {
      question: '[CEBRASPE #126] Considerando que uma rede local tenha um firewall configurado para permitir determinados tipos de tráfego de entrada e de saída, julgue o item a seguir. Se, por padrão, a resolução de nomes ocorre via DNS em determinada porta e determinado protocolo, então, para permitir ou negar esse tipo de tráfego, o firewall deve ter regras específicas considerado o fluxo de dados do DNS na porta 53 UDP e na porta 53 TCP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: TCP e UDP.'
    },
    'cebraspe-q127': {
      question: '[CEBRASPE #127] No que se refere a rede de computadores, julgue o item que se segue. O UDP, que faz parte da camada de transporte do TCP/IP, utiliza o ICMP, da camada de rede, como forma de verificar a conectividade entre hosts.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q128': {
      question: '[CEBRASPE #128] A respeito do TCP/IP, julgue o item que se segue. A camada de transporte do TCP suporta protocolos como UDP e ICMP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q130': {
      question: '[CEBRASPE #130] Acerca de rede de computadores e de protocolos de comunicação, julgue o item a seguir. Se, na comunicação TCP entre dois computadores em uma rede local, os dados transmitidos forem segmentados em pequenos blocos e chegarem fora de ordem à recepção, o computador receptor não conseguirá reagrupar os dados, devido à falta de ordem dos blocos de dados recebidos.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q131': {
      question: '[CEBRASPE #131] A respeito das características do protocolo UDP (user datagram protocol), julgue o item a seguir. O UDP implementa por padrão a criptografia 3DES no modo de entrega de datagrama USER-MODE.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q132': {
      question: '[CEBRASPE #132] A respeito das características do protocolo UDP (user datagram protocol), julgue o item a seguir. O UDP é um protocolo orientado à conexão e garante a entrega dos dados.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: TCP e UDP.'
    },
    'cebraspe-q186': {
      question: '[CEBRASPE #186] Acerca da arquitetura de rede TCP/IP, julgue o item subsequente. A camada de Internet, que é orientada à conexão, se comunica por meio de pacotes IP ou ARP com garantia de chegada ao destino.',
      options: ['Certo', 'Errado'],
      explanation: 'A camada de Internet (IP) é não orientada à conexão (connectionless) e best-effort, sem garantia de chegada ao destino.'
    },
    'cebraspe-q187': {
      question: '[CEBRASPE #187] Com relação aos protocolos da família TCP/IP, julgue o item que se segue. O ARP (Address Resolution Protocol) é um protocolo que atua junto ao protocolo IP, com a finalidade de auxiliá-lo a localizar o endereço da camada de enlace do host ou do roteador, quando o endereço da camada de rede deste é fornecido.',
      options: ['Certo', 'Errado'],
      explanation: 'O ARP traduz um endereço IP conhecido na LAN para o endereço físico MAC da camada de enlace correspondente.'
    },
    'cebraspe-q157': {
      question: '[CEBRASPE #157] No que se refere a camadas de protocolos e serviços, julgue o item a seguir. O ICMP é utilizado pela aplicação Ping e está localizado na camada de aplicação da pilha TCP/IP.',
      options: ['Certo', 'Errado'],
      explanation: 'O ICMP (usado pelo ping) opera na camada de Rede/Internet (Camada 3), não na camada de Aplicação.'
    },
    'cebraspe-q407': {
      question: '[CEBRASPE #407] A respeito da arquitetura de rede TCP/IP, julgue o item a seguir. O teste para avaliar a conectividade com a rede e o tempo de resposta é feito por meio do comando ping, que utiliza os protocolos IP e ARP.',
      options: ['Certo', 'Errado'],
      explanation: 'O comando ping utiliza os protocolos IP e ICMP (Echo Request/Reply); o ARP atua apenas na resolução local de MAC.'
    },
    'cebraspe-q115': {
      question: '[CEBRASPE #115] No que se refere aos protocolos e ao funcionamento básico da internet, julgue o item a seguir. O protocolo TCP provê controle de erros, retransmissão e ordenação dos pacotes.',
      options: ['Certo', 'Errado'],
      explanation: 'O TCP é um protocolo de transporte confiável que provê controle de erros, retransmissão e ordenação de bytes/segmentos.'
    },
    'net-arp-dhcp': {
      question: 'Qual é a função exata do protocolo ARP em uma rede IPv4?',
      options: [
        'Atribuir automaticamente endereço IP, máscara e gateway ao host',
        'Traduzir um endereço IP conhecido na rede local no endereço físico MAC correspondente',
        'Rotear pacotes entre Sistemas Autônomos na Internet',
        'Criptografar datagramas UDP'
      ],
      explanation: 'O DHCP atribui IPs; o ARP resolve um endereço IP da LAN para seu endereço MAC.'
    },
    'net-ospf-bgp': {
      question: 'Qual par compara corretamente OSPF e BGP?',
      options: [
        'OSPF é um protocolo de roteamento externo (EGP) e BGP é interno (IGP)',
        'OSPF é um protocolo link-state intra-AS (IGP), enquanto BGP é um protocolo path-vector inter-AS (EGP) usado entre operadoras na Internet',
        'Ambos operam na camada 2 usando endereços MAC',
        'BGP usa Dijkstra e OSPF usa TCP porta 179'
      ],
      explanation: 'OSPF calcula rotas internas (link-state/Dijkstra); BGP troca prefixos entre Sistemas Autônomos sobre TCP 179.'
    },
    'net-sctp': {
      question: 'Quais recursos diferenciam o SCTP do TCP tradicional?',
      options: [
        'O SCTP não possui controle de congestionamento nem confirmações',
        'O SCTP oferece multi-streaming (evitando head-of-line blocking entre fluxos) e multi-homing nativo para failover entre IPs',
        'O SCTP funciona apenas sobre Wi-Fi WEP',
        'O SCTP substitui o DNS'
      ],
      explanation: 'O SCTP suporta múltiplos streams independentes e múltiplos IPs por associação.'
    },
    'net-icmp': {
      question: 'Quais ferramentas clássicas dependem diretamente do protocolo ICMP?',
      options: [
        'SSH e SFTP',
        'ping (Echo Request/Reply) e traceroute (Time Exceeded)',
        'SMTP e IMAP',
        'DKIM e DMARC'
      ],
      explanation: 'O ping usa ICMP Echo e o traceroute explora ICMP Time Exceeded.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Descreva o passo a passo desde o momento em que um notebook entra no Wi-Fi até abrir o primeiro pacote para um servidor externo.',
      strongAnswerHint: 'DHCP (DORA) → ARP (MAC do gateway) → DNS → TCP 3-way handshake via roteamento IP/OSPF/BGP.'
    }
  ],
  furtherReadingNotes: [
    'Especificação consolidada do TCP (3-way handshake, janela, congestionamento).',
    'Especificação atualizada do SCTP com multi-streaming e multi-homing.'
  ]
};
