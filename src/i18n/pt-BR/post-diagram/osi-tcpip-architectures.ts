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
