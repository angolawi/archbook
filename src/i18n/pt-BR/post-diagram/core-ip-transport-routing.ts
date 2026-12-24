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
