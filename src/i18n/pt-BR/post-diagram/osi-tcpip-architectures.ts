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
