import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Sub-redes /30 vs /31 (RFC 3021) em Enlaces Ponto-a-Ponto',
      strengths: '/30 é universalmente suportado; /31 dobra a eficiência eliminando desperdício de rede/broadcast.',
      weaknesses: '/30 desperdiça 50% dos IPs; /31 pode falhar em equipamentos muito antigos.',
      bestFor: '/31 em backbones modernos; /30 em ambientes legados.'
    },
    {
      approach: 'Dual-Stack vs Tunelamento vs NAT64/DNS64',
      strengths: 'Dual-Stack oferece compatibilidade nativa; NAT64 conecta clientes IPv6-only a servidores IPv4.',
      weaknesses: 'Dual-Stack mantém duas pilhas operacionais; tunelamento adiciona overhead de MTU.',
      bestFor: 'Dual-Stack como padrão de transição; NAT64/DNS64 em operadoras.'
    }
  ],
  failureModes: [
    {
      name: 'Conflito de Rota por Máscara Incorreta ou Sobreposição',
      symptom: 'Hosts da mesma sub-rede não se alcançam ou enviam tráfego ao gateway sem necessidade.',
      mitigation: 'Validar cálculo de bloco e garantir prefixo idêntico entre gateway e hosts.'
    },
    {
      name: 'Bloqueio de ICMPv6 quebrando NDP e Path MTU Discovery',
      symptom: 'Conexões IPv6 travam na resolução de vizinhos ou em pacotes grandes.',
      mitigation: 'Permitir mensagens essenciais de ICMPv6 (NS, NA, RS, RA e Packet Too Big).'
    }
  ],
  codeExample: {
    title: 'Tabela Rápida de Máscaras CIDR /24 a /30 & Prefixos IPv6',
    summary: 'Referência imediata para cálculos de sub-rede IPv4 em provas e prefixos reservados IPv4/IPv6.'
  },
  quiz: {
    'ceb-cidr-hosts': {
      question: 'Em uma rede 192.168.10.0/26, qual é o endereço de broadcast e quantos hosts válidos existem?',
      options: [
        'Broadcast 192.168.10.63 e 62 hosts válidos',
        'Broadcast 192.168.10.64 e 64 hosts válidos',
        'Broadcast 192.168.10.127 e 126 hosts válidos',
        'Broadcast 192.168.10.31 e 30 hosts válidos'
      ],
      explanation: '/26 deixa 6 bits de host (2^6 = 64 IPs, faixa .0 a .63). .0 é rede, .63 é broadcast, restando 62 hosts válidos (.1 a .62).'
    },
    'ceb-ipv4-reserved': {
      question: 'Qual bloco IPv4 é reservado pela RFC 6598 exclusivamente para Carrier-Grade NAT (CGNAT) em provedores?',
      options: [
        '172.16.0.0/12',
        '169.254.0.0/16',
        '100.64.0.0/10',
        '192.0.2.0/24'
      ],
      explanation: '100.64.0.0/10 é o bloco CGNAT (RFC 6598). 169.254/16 é APIPA e 172.16/12 é RFC 1918.'
    },
    'ceb-ipv6-ndp': {
      question: 'No IPv6, qual protocolo substitui o ARP na resolução de endereços de enlace e utiliza mensagens NS/NA?',
      options: [
        'DHCPv6',
        'NDP sobre ICMPv6',
        'IGMPv3',
        'RARP'
      ],
      explanation: 'O Neighbor Discovery Protocol (NDP) opera sobre ICMPv6 utilizando NS e NA, sem broadcast.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Um roteador recebe pacote para 10.1.2.15 e tem rotas 10.1.0.0/16, 10.1.2.0/24 e 10.1.2.0/28. Qual rota vence e por quê?',
      strongAnswerHint: 'Vence 10.1.2.0/28 pelo critério de Longest Prefix Match.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do endereçamento CIDR e agregação de rotas.',
    'Define NDP (RS, RA, NS, NA, Redirect) sobre ICMPv6.'
  ]
};
