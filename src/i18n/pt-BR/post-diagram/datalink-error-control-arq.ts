import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Go-Back-N ARQ vs Selective Repeat ARQ',
      strengths: 'Go-Back-N tem implementação simples no receptor (sem buffer de reordenação, janela=1); Selective Repeat minimiza retransmissões desperdiçadas em enlaces com alta taxa de erro.',
      weaknesses: 'Go-Back-N retransmite dezenas de quadros válidos quando 1 único se perde; Selective Repeat exige memória de buffer e lógica complexa no receptor.',
      bestFor: 'Selective Repeat (ou TCP SACK) em enlaces longos/ruidosos (satélite, wireless); Go-Back-N em enlaces cabeados de baixíssima perda.'
    },
    {
      approach: 'PAP vs CHAP no PPP',
      strengths: 'PAP é simples e rápido (2 mensagens); CHAP nunca trafega a senha pela rede e permite reautenticação periódica.',
      weaknesses: 'PAP trafega senha em texto claro (vulnerável a sniffing); CHAP exige que o servidor armazene a senha em formato reversível/texto para validar o hash.',
      bestFor: 'CHAP (ou EAP-TLS) sempre que houver autenticação PPP.'
    }
  ],
  failureModes: [
    {
      name: 'Deadlock de Fluxo por Perda de ACK de Janela Aberta (RWND=0 → >0)',
      symptom: 'Emissor para de transmitir ao receber RNR/RWND=0; o frame seguinte liberando a janela se perde e ambos ficam aguardando eternamente.',
      mitigation: 'Usar temporizador de Persistência (Persistence Timer) ou sondagens periódicas de RR no enlace.'
    },
    {
      name: 'Falha de Negociação NCP/IPCP por Divergência de MTU ou CHAP',
      symptom: 'Sessão PPPoE cai na fase Authenticate/Network sem atribuir IP ao roteador.',
      mitigation: 'Alinhar MTU/MRU para 1492 bytes (compensando 8B do cabeçalho PPPoE sobre Ethernet 1500B) e validar segredo CHAP.'
    }
  ],
  codeExample: {
    title: 'Exemplos Numéricos: Distância de Hamming, CRC e Janelas ARQ',
    summary: 'Cálculos diretos de código de Hamming, divisão polinomial CRC e limites de janela deslizante.'
  },
  quiz: {
    'cebraspe-q62': {
      question: '[CEBRASPE #62] Com relação à administração de rede de dados, julgue o item a seguir. A redundância de rede e a implementação de protocolos de failover são práticas essenciais para garantir a alta disponibilidade da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Algoritmos de Codificação e de Detecção de Erros (Redes).'
    },
    'cebraspe-q63': {
      question: '[CEBRASPE #63] Acerca de redes de computadores, endereçamento e protocolos da família TCP/IP e gerenciamento de redes TCP/IP, julgue o item a seguir. Quanto à alocação de recursos em uma rede de computadores, denomina-se controle de congestionamento a capacidade de impedir que um transmissor rápido envie uma quantidade excessiva de dados a um receptor mais lento.',
      options: ['Certo', 'Errado'],
      explanation: 'Impedir que um transmissor rápido sature um receptor lento é Controle de Fluxo (RWND), e não Controle de Congestionamento (CWND).'
    },
    'cebraspe-q64': {
      question: '[CEBRASPE #64] Acerca de redes de computadores, endereçamento e protocolos da família TCP/IP e gerenciamento de redes TCP/IP, julgue o item a seguir. Detecção e correção de erros são mecanismos que acrescentam informações redundantes ao tráfego da rede de computadores, com o objetivo de viabilizar a identificação e a mitigação de eventuais falhas nos dados recebidos da transmissão.',
      options: ['Certo', 'Errado'],
      explanation: 'Tanto a detecção (CRC, paridade, checksum) quanto a correção (Hamming/FEC) adicionam bits redundantes para lidar com falhas de transmissão.'
    },
    'cebraspe-q65': {
      question: '[CEBRASPE #65] Acerca de técnicas de comunicação de dados e de comutação, julgue o item a seguir. Um esquema de correção de erros embasado em verificações de redundância vertical e longitudinal com o uso de bits de paridade é eficiente e recomendado para ambientes de transmissão muito ruidosos.',
      options: ['Certo', 'Errado'],
      explanation: 'Bits de paridade simples (VRC/LRC) têm baixa capacidade de detecção em rajadas ruidosas, onde se usam CRC ou códigos FEC robustos.'
    },
    'cebraspe-q249': {
      question: '[CEBRASPE #249] Julgue o próximo item, relativos ao cabeamento estruturado, às fibras ópticas, às redes locais e aos jumbo frames. Os roteadores e switches permitem o transporte de quadros chamados jumbo frames, sendo cada quadro limitado ao tamanho de 1.518 bytes.',
      options: ['Certo', 'Errado'],
      explanation: 'Quadros Ethernet padrão chegam a 1.518 bytes (ou 1.522B com 802.1Q); Jumbo Frames transportam payloads muito maiores (tipicamente até 9.000 bytes).'
    },
    'cebraspe-q251': {
      question: '[CEBRASPE #251] Com relação aos padrões da família IEEE 802.x, julgue o próximo item. O padrão IEEE 802.3u permitiu a configuração de redes locais com velocidades próximas a 1 Gbps.',
      options: ['Certo', 'Errado'],
      explanation: 'O padrão IEEE 802.3u define o Fast Ethernet (100 Mbps), e não 1 Gbps (que é 802.3z / 802.3ab).'
    },
    'dl-hamming-dist': {
      question: 'Para que um código de bloco garanta a CORREÇÃO de até 2 erros de bit em uma palavra-código, qual deve ser sua distância mínima de Hamming (d_min)?',
      options: ['d_min >= 2', 'd_min >= 3', 'd_min >= 4', 'd_min >= 5'],
      explanation: 'A correção de t erros exige d_min >= 2t + 1. Para t = 2, d_min >= 2(2) + 1 = 5.'
    },
    'dl-arq-windows': {
      question: 'Em um protocolo Selective Repeat ARQ utilizando campo de número de sequência de 4 bits (m = 4), qual é o tamanho máximo permitido para a janela de envio e de recepção?',
      options: ['16 quadros', '15 quadros', '8 quadros', '4 quadros'],
      explanation: 'No Selective Repeat, o tamanho máximo da janela é 2^(m-1) = 2^(4-1) = 2^3 = 8 quadros (metade do espaço total de 16 números).'
    },
    'dl-ppp-auth': {
      question: 'Qual protocolo de autenticação do PPP utiliza desafio-resposta em três vias (3-way handshake) com hash criptográfico, evitando o envio da senha em texto claro?',
      options: ['PAP', 'CHAP', 'LCP', 'IPCP'],
      explanation: 'O CHAP (Challenge Handshake Authentication Protocol) envia um desafio aleatório; o cliente responde com o hash (MD5) do desafio + segredo, nunca enviando a senha em texto claro.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Por que o Selective Repeat ARQ limita a janela a 2^(m-1) em vez de 2^m - 1 como no Go-Back-N?',
      strongAnswerHint: 'Porque no Selective Repeat o receptor aceita quadros fora de ordem dentro de sua janela. Se a janela fosse maior que metade do espaço de sequência, após perda de ACKs o receptor não distinguiria um quadro novo de uma retransmissão antiga.'
    },
    {
      prompt: 'Explique por que o PPPoE reduz o MTU padrão da interface de 1500 bytes para 1492 bytes.',
      strongAnswerHint: 'O cabeçalho PPPoE (6 bytes) somado ao campo Protocol do PPP (2 bytes) consome 8 bytes dentro do payload máximo de 1500 bytes do quadro Ethernet.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do PPP, fases LCP/NCP e encapsulamento.',
    'Especificação do protocolo de autenticação em 3 vias CHAP.'
  ]
};
