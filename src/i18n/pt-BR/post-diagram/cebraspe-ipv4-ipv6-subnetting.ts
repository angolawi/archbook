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
    'cebraspe-q89': {
      question: '[CEBRASPE #89] Julgue o item a seguir, no que se refere a redes de computadores. No modelo TCP/IP, as redes da classe A são projetadas para grandes organizações e apresentam intervalo de endereços IP de 1.0.0.0 a 126.0.0.0, com grande número de endereços disponíveis para hosts.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q94': {
      question: '[CEBRASPE #94] Com relação à administração de rede de dados, julgue o item a seguir. O protocolo IPv6 foi desenvolvido principalmente para aumentar a velocidade da transmissão de dados na Internet.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q95': {
      question: '[CEBRASPE #95] Acerca de endereçamento e protocolos da família TCP/IP, julgue o item a seguir. Um dos benefícios da criação do protocolo IPV6, em relação ao IPV4, foi aumentar a capacidade de endereços disponíveis, visto que o IPV6 utiliza endereços de 32 bites.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q96': {
      question: '[CEBRASPE #96] Acerca da arquitetura TCP/IP, julgue o item a seguir. O uso do endereçamento IP versão 6 (IPv6) tem uma capacidade maior de fornecer endereços, quando comparado ao endereçamento IP versão 4 (IPv4).',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q97': {
      question: '[CEBRASPE #97] Julgue o item a seguir, a respeito de redes de computadores e gerenciamento de redes. Um endereço IPv6 tem 192 bits, sendo 128 bits de rede e 64 bits de sub-rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q98': {
      question: '[CEBRASPE #98] Julgue o item que se segue, relativos a endereçamento e protocolos da família TCP/IP, SNMP (Simple Network Management Protocol) e MIB (Management Information Base) e redes cabeadas. Nos endereços IP (IPv4) pertencentes à classe A, o primeiro byte varia entre 1 e 127 e o primeiro bit desse byte é fixo e identifica a classe do endereço.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Conceitos e Especificações do IP.'
    },
    'cebraspe-q103': {
      question: '[CEBRASPE #103] Considerando que uma rede IPv4 possui um range de endereços limitado a um endereço classe C, julgue o item subsequente. Uma máscara de rede classe C possui 4 bytes, por padrão.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Máscara e Endereçamento IP.'
    },
    'cebraspe-q104': {
      question: '[CEBRASPE #104] Considerando que uma rede IPv4 possui um range de endereços limitado a um endereço classe C, julgue o item subsequente. O endereço IP 172.16.10.1/24 é um exemplo de endereço classe C.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Máscara e Endereçamento IP.'
    },
    'cebraspe-q105': {
      question: '[CEBRASPE #105] Considerando que uma rede IPv4 possui um range de endereços limitado a um endereço classe C, julgue o item subsequente. Na rede em questão, se o endereço IP 192.168.10.10/25 e o endereço IP 192.168.10.254/25 estiverem em uso, então ambos estarão no mesmo domínio de broadcast da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Máscara e Endereçamento IP.'
    },
    'cebraspe-q106': {
      question: '[CEBRASPE #106] Julgue o item a seguir, considerando a definição de quatro subredes a partir de um endereço classe C (192.168.10.0/24). A máscara de rede que define apenas quatro subredes é 255.255.255.192, que equivale, em bites, a /26.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Máscara e Endereçamento IP.'
    },
    'cebraspe-q99': {
      question: '[CEBRASPE #99] Considere que a combinação do seguinte IP com uma máscara de rede produza resultados diferentes, conforme a aplicação: IP 10.10.10.10. A esse respeito, julgue o item seguinte. No caso de uso de uma máscara de rede 255.255.0.0 com o IP 10.10.10.10, a sub-rede em questão é 10.10.0.0, a qual comporta até 65.534 hosts. 17/35 12/25/26, 9:28 AM',
      options: ['Certo', 'Errado'],
      explanation: 'A máscara 255.255.0.0 (/16) sobre 10.10.10.10 define a rede 10.10.0.0 com 16 bits de host: 2^16 - 2 = 65.534 hosts válidos.'
    },
    'cebraspe-q100': {
      question: '[CEBRASPE #100] Considere que a combinação do seguinte IP com uma máscara de rede produza resultados diferentes, conforme a aplicação: IP 10.10.10.10. A esse respeito, julgue o item seguinte. Usando-se uma máscara de rede /24, a sub-rede em questão é 10.10.10.0/24 e o endereço 10.10.10.10 é do tipo classe C.',
      options: ['Certo', 'Errado'],
      explanation: 'O endereço 10.10.10.10 começa no primeiro octeto com 10 (faixa 0–127), pertencendo originalmente à Classe A no modelo classful.'
    },
    'cebraspe-q101': {
      question: '[CEBRASPE #101] Acerca de rede de computadores, protocolos da família TCP/IP e protocolo SNMP, julgue o item a seguir. A máscara de sub-rede consiste em uma sequência binária de bits "1" na parte destinada ao host, permitindo que, através de uma operação lógica AND com o endereço IP, o roteador extraia apenas a identificação individual do dispositivo e ignore a parte da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'A máscara de sub-rede possui bits \'1\' na parte de REDE e bits \'0\' na parte de host; o AND lógico extrai o endereço de rede.'
    },
    'cebraspe-q102': {
      question: '[CEBRASPE #102] Acerca de protocolos de rede e sistemas de detecção de intrusão (IDS), julgue o item a seguir. O CIDR foi criado para resolver dois grandes problemas da Internet: o crescimento desenfreado das tabelas deroteamento e o desperdício de endereços IP no antigo sistema de classes (A, B, C).',
      options: ['Certo', 'Errado'],
      explanation: 'O CIDR eliminou as classes fixas para conter a explosão das tabelas de roteamento e o desperdício de endereços IPv4.'
    },
    'cebraspe-q151': {
      question: '[CEBRASPE #151] A respeito de protocolos de comunicação e de infraestrutura de rede, julgue o item seguinte. O protocolo IPv6 pode reduzir a dependência do dispositivo em relação ao DHCP (dynamic host configuration protocol), substituindo-o pela configuração automática de endereços sem estado (SLAAC), simplificando a alocação de endereços e potencialmente reduzindo o tráfego de rede.',
      options: ['Certo', 'Errado'],
      explanation: 'O IPv6 suporta SLAAC (autoconfiguração stateless via NDP/RA), reduzindo a dependência de servidores DHCPv6.'
    },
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
