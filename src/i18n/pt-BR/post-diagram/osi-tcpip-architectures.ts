import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Modelo OSI (7 Camadas) vs Arquitetura TCP/IP (4 Camadas)',
      strengths: 'O OSI oferece granularidade didática; o TCP/IP reflete diretamente os protocolos reais da Internet.',
      weaknesses: 'O OSI nunca foi implementado literalmente; o TCP/IP agrupa várias funções na camada de Aplicação.',
      bestFor: 'Usar o OSI para diagnóstico técnico e TCP/IP para implementação.'
    },
    {
      approach: 'Arquitetura Cliente-Servidor vs Redes Peer-to-Peer (P2P)',
      strengths: 'Cliente-servidor facilita consistência e governança; P2P escala banda e armazenamento organicamente.',
      weaknesses: 'Cliente-servidor cria ponto central de custo/SPOF; P2P sofre com NAT traversal e consistência distribuída.',
      bestFor: 'Cliente-servidor para APIs/bancos; P2P para distribuição massiva e WebRTC.'
    }
  ],
  failureModes: [
    {
      name: 'Fragmentação IP por Estouro de MTU no Encapsulamento',
      symptom: 'Túneis adicionam cabeçalhos e pacotes acima de 1500 bytes são descartados se DF=1 e ICMP estiver bloqueado.',
      mitigation: 'Ajustar MSS clamping na borda e permitir ICMP Fragmentation Needed.'
    },
    {
      name: 'Ponto Único de Falha (SPOF) em Topologia Cliente-Servidor Ingênua',
      symptom: 'Um único servidor cai e derruba todos os clientes simultaneamente.',
      mitigation: 'Usar balanceadores redundantes, múltiplas réplicas e failover automático.'
    }
  ],
  codeExample: {
    title: 'Mapeamento OSI ↔ TCP/IP & Encapsulamento de PDUs (Referência Rápida)',
    summary: 'Tabela de equivalência entre as 7 camadas do modelo OSI, as 4 camadas da arquitetura TCP/IP, PDUs e protocolos.'
  },
  quiz: {
    'cebraspe-q4': {
      question: '[CEBRASPE #4] Julgue o item a seguir, no que se refere a redes de computadores. Suponha que, durante a análise de uma rede corporativa, seja identificado que a empresa utiliza rede do tipo LAN para conectar suas filiais, localizadas em diferentes estados do país. Nesse caso, a configuração utilizada é adequada, pois redes LAN são projetadas para interligar dispositivos em grandes áreas, como cidades ou países, o que garante comunicação eficiente entre unidades geográficas distantes.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Classificação das Redes (LAN, MAN, WAN).'
    },
    'cebraspe-q6': {
      question: '[CEBRASPE #6] Acerca de aspectos relativos a redes de computadores, julgue o item a seguir. Na topologia em barramento, a rede não pode ser expandida, porque todos os computadores estão conectados a um único cabo.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Topologias de Redes.'
    },
    'cebraspe-q7': {
      question: '[CEBRASPE #7] A respeito de topologias, arquiteturas e protocolos de redes de comunicação, julgue o item que se segue. Em uma rede em topologia de barramento, as comunicações de mensagens do tipo difusão são facilitadas porque todos os nós conectados ao barramento são capazes de ouvir todas as transmissões realizadas.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Topologias de Redes.'
    },
    'cebraspe-q12': {
      question: '[CEBRASPE #12] Julgue o item a seguir, a respeito de serviços de TI e de redes de computadores. A camada de aplicação do modelo OSI é responsável pelo transporte de dados através da rede de computadores, sem fornecer serviços diretamente aos usuários finais.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Modelo OSI.'
    },
    'cebraspe-q13': {
      question: '[CEBRASPE #13] Julgue o próximo item, relativo a conceitos de rede de computadores, elementos de interconexão de redes de computadores e noções dos modelos de referência OSI. A camada física trata da transmissão de bits normais, devendo o projeto da rede garantir que, quando um lado enviar um bit 1, o outro lado o receberá como bit 1, não como bit 0.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modelo OSI.'
    },
    'cebraspe-q14': {
      question: '[CEBRASPE #14] Com base no modelo de referência OSI, julgue o próximo item. A camada de enlace de dados é responsável pela transmissão dos bites através de um canal de comunicação.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Modelo OSI.'
    },
    'cebraspe-q15': {
      question: '[CEBRASPE #15] Com base no modelo de referência OSI, julgue o próximo item. O gerenciamento de tokens é feito na camada de sessão, para impedir que duas partes tentem executar a mesma operação crítica simultaneamente.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modelo OSI.'
    },
    'cebraspe-q16': {
      question: '[CEBRASPE #16] Com relação a protocolos, switching e gerenciamento em redes de computadores, julgue o item a seguir. No modelo de referência OSI (Open System Interconnection Reference Model), um switch que opera na camada de enlace de dados encaminha os dados com base no endereço MAC da máquina de destino, enquanto um switch que opera na camada de rede encaminha os dados com base no endereço IP da máquina de destino. 3/35 12/25/26, 9:28 AM',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modelo OSI.'
    },
    'cebraspe-q20': {
      question: '[CEBRASPE #20] No que se refere a rede de computadores, julgue o item que se segue. A camada de enlace de dados do modelo OSI corresponde às tecnologias usadas para conectar duas máquinas em uma rede onde já existe uma camada física.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modelo OSI.'
    },
    'cebraspe-q21': {
      question: '[CEBRASPE #21] No que se refere a rede de computadores, julgue o item que se segue. A camada de sessão do modelo OSI visa garantir que os pacotes de dados cheguem ao seu destino na ordem correta, sem perdas ou erros.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Modelo OSI.'
    },
    'cebraspe-q22': {
      question: '[CEBRASPE #22] A respeito de sistemas de comunicação de dados, julgue o item seguinte. Um sistema de comunicação de dados é composto por três elementos, sendo eles o emissor, o receptor e a mensagem.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Modelo OSI.'
    },
    'cebraspe-q23': {
      question: '[CEBRASPE #23] A respeito de redes de comunicação de dados e assuntos correlatos, julgue o item que se segue. No modelo de referência OSI (open systems interconnection), a camada de transporte determina o tipo de serviço a ser fornecido à camada de sessão e aos usuários da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modelo OSI.'
    },
    'cebraspe-q24': {
      question: '[CEBRASPE #24] Julgue o item a seguir, relativo às camadas do modelo OSI. Os protocolos de transporte no modelo OSI são orientados à conexão somente.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Modelo OSI.'
    },
    'cebraspe-q25': {
      question: '[CEBRASPE #25] Julgue o item a seguir, relativo às camadas do modelo OSI. Por fundamento, no modelo OSI, a camada de rede fornece os meios necessários para fazer a transferência de pacotes de um nó para outro nó conectado em redes diferentes.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modelo OSI.'
    },
    'cebraspe-q26': {
      question: '[CEBRASPE #26] Julgue o item subsecutivo, com relação a modelo de referência OSI e TCP/IP. As camadas de rede e de enlace pertencem tanto ao TCP/IP quanto ao modelo OSI, e, em ambos, ainda que elas trabalhem em conjunto para transmitir os datagramas, a camada de rede independe dos serviços da camada de enlace, pois, por meio de uma série de roteadores entre a origem e o destino, a camada de rede passa os datagramas para a de enlace a cada nó.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Modelo OSI.'
    },
    'cebraspe-q27': {
      question: '[CEBRASPE #27] Julgue o item subsecutivo, com relação a modelo de referência OSI e TCP/IP. A camada de apresentação existe somente no modelo OSI e tem como objetivo prover a interpretação dos dados para a camada de aplicação, por meio da delimitação e sincronização da troca de dados, incluindo pontos de verificação e de recuperação.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Modelo OSI.'
    },
    'cebraspe-q28': {
      question: '[CEBRASPE #28] Acerca de ataques a roteadores e switches, julgue o item subsequente. Ataques aos protocolos IEEE 802.1q e IEEE 802.1x ocorrem na camada 2 do modelo OSI.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modelo OSI.'
    },
    'cebraspe-q29': {
      question: '[CEBRASPE #29] Acerca de rede de computadores, protocolos da família TCP/IP e protocolo SNMP, julgue o item a seguir. Na interconexão entre dois computadores, definida estritamente pela existência de um vínculo físico direto, como cabos de cobre ou fibra óptica, a autonomia de cada unidade é reduzida em favor da capacidade de troca de dados na Internet.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Arquitetura TCP/IP.'
    },
    'cebraspe-q9': {
      question: '[CEBRASPE #9] A respeito de elementos de interconexão de redes de computadores, bem como de noções dos modelos de referência OSI (open system interconnection reference model), julgue o item a seguir. A camada de apresentação do modelo OSI é responsável pelo controle de diálogo e pela sincronização no estabelecimento de conexões.',
      options: ['Certo', 'Errado'],
      explanation: 'A camada 6 (Apresentação) trata de tradução, compressão e criptografia; controle de diálogo e sincronização pertencem à camada 5 (Sessão).'
    },
    'cebraspe-q10': {
      question: '[CEBRASPE #10] A respeito de elementos de interconexão de redes de computadores, bem como de noções dos modelos de referência OSI (open system interconnection reference model), julgue o item a seguir. As funções das camadas de apresentação, sessão e aplicação do modelo OSI são realizadas pela camada de aplicação do modelo TCP/IP.',
      options: ['Certo', 'Errado'],
      explanation: 'A arquitetura TCP/IP consolida as camadas 5 (Sessão), 6 (Apresentação) e 7 (Aplicação) do modelo OSI em sua camada de Aplicação.'
    },
    'cebraspe-q11': {
      question: '[CEBRASPE #11] Em relação a redes de computadores, julgue o item a seguir. No modelo OSI, a camada de rede suporta a conversão de formatos de dados e a criptografia para garantir a segurança da informação.',
      options: ['Certo', 'Errado'],
      explanation: 'Conversão de formatos e criptografia pertencem à camada de Apresentação (camada 6), não à camada de Rede (camada 3).'
    },
    'cebraspe-q31': {
      question: '[CEBRASPE #31] A respeito da arquitetura de rede TCP/IP, julgue o item a seguir. Na camada de aplicação estão os protocolos do mais alto nível, como HTTP, SSH, SMTP e DNS.',
      options: ['Certo', 'Errado'],
      explanation: 'Protocolos voltados ao usuário final como HTTP, SSH, SMTP e DNS operam na camada de Aplicação do TCP/IP.'
    },
    'cebraspe-q85': {
      question: '[CEBRASPE #85] A respeito de redes de comunicação de dados e assuntos correlatos, julgue o item que se segue. Em uma rede ponto a ponto (peer to peer) de computadores, que não depende de servidores interconectados, cada ponto torna-se tanto um cliente quanto um servidor, possibilitando a troca de informações entre si ou até mesmo compartilhando periféricos conectados à rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Em redes P2P puras, não há dependência de servidor central: cada nó atua simultaneamente como cliente e servidor.'
    },
    'arch-osi-pdu': {
      question: 'Qual é a sequência correta de PDUs (Unidades de Dados de Protocolo) durante o encapsulamento da camada de Aplicação até a Física?',
      options: [
        'Bits → Quadro → Pacote → Segmento → Dados',
        'Dados → Segmento → Pacote → Quadro → Bits',
        'Pacote → Segmento → Dados → Quadro → Bits',
        'Quadro → Pacote → Dados → Segmento → Bits'
      ],
      explanation: 'Na descida da pilha: Dados (L7) → Segmento (L4) → Pacote (L3) → Quadro (L2) → Bits (L1).'
    },
    'arch-osi-layers': {
      question: 'Quais camadas do modelo OSI são consolidadas na única camada de Aplicação da arquitetura TCP/IP?',
      options: [
        'Física, Enlace e Rede',
        'Transporte, Rede e Enlace',
        'Sessão, Apresentação e Aplicação',
        'Enlace, Sessão e Transporte'
      ],
      explanation: 'A arquitetura TCP/IP agrupa as camadas 5 (Sessão), 6 (Apresentação) e 7 (Aplicação) do OSI na camada de Aplicação.'
    },
    'arch-p2p-vs-cs': {
      question: 'Qual é uma vantagem típica de redes Peer-to-Peer (P2P) sobre a arquitetura Cliente-Servidor tradicional na distribuição de arquivos grandes?',
      options: [
        'Controle centralizado e rígido de todas as transações ACID',
        'A capacidade agregada de banda e armazenamento cresce conforme mais peers participam da rede',
        'Dispensa qualquer protocolo de transporte como TCP ou UDP',
        'Garante latência zero em qualquer enlace'
      ],
      explanation: 'No P2P, cada participante que baixa também compartilha partes com outros peers, escalando a banda.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Em qual camada do modelo OSI operam respectivamente: Switch L2, Roteador, ARP e Proxy Reverso HTTP?',
      strongAnswerHint: 'Switch L2 na camada 2; Roteador na camada 3; ARP na fronteira L2/L3; Proxy Reverso HTTP na camada 7.'
    }
  ],
  furtherReadingNotes: [
    'Documento fundamental da IETF definindo a arquitetura em 4 camadas da pilha TCP/IP.',
    'Explicação prática de cliente-servidor e camadas de rede na web.'
  ]
};
