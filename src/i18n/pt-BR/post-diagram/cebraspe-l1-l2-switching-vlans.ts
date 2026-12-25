import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'STP Clássico (802.1D) vs RSTP (802.1w) vs LACP (802.3ad)',
      strengths: 'RSTP converge em ~1–2s (contra 30–50s do 802.1D); LACP usa todos os enlaces ativos simultaneamente.',
      weaknesses: 'STP bloqueia links pagos deixando banda ociosa; LACP exige suporte coordenado nos dois switches.',
      bestFor: 'LACP entre switches/servidores para somar banda e RSTP contra loops.'
    },
    {
      approach: 'Fibra Monomodo (SMF) vs Multimodo (MMF)',
      strengths: 'SMF alcança quilômetros sem dispersão modal; MMF usa transceptores ópticos mais baratos em racks próximos.',
      weaknesses: 'Transceptores SMF custam mais; MMF limita distância a poucas centenas de metros em 10G/40G.',
      bestFor: 'MMF dentro de salas/racks; SMF entre prédios, campus e operadoras.'
    }
  ],
  failureModes: [
    {
      name: 'Tempestade de Broadcast por Loop L2 com STP Desativado',
      symptom: 'CPU dos switches vai a 100%, tabela CAM oscila (MAC flapping) e toda a LAN cai em segundos.',
      mitigation: 'Manter RSTP ativo com BPDU Guard nas portas de acesso.'
    },
    {
      name: 'VLAN Hopping / Native VLAN Mismatch em Portas Trunk',
      symptom: 'Tráfego vaza entre VLANs distintas ou logs alertam divergência de VLAN nativa.',
      mitigation: 'Configurar VLAN nativa dedicada não utilizada e filtrar VLANs permitidas no Trunk.'
    }
  ],
  codeExample: {
    title: 'Comparativo L1/L2/L3 & Estrutura da Tag IEEE 802.1Q',
    summary: 'Resumo de domínios de colisão/broadcast por equipamento e composição da tag Ethernet 802.1Q.'
  },
  quiz: {
    'cebraspe-q205': {
      question: '[CEBRASPE #205] Julgue o próximo item, a respeito de meios de transmissão, tipos de cabeamento, tecnologias, modelos de referência e elementos de rede. Os hubs operam na camada física, conectam várias linhas e retransmitem sinais para todas as portas, mas sem inteligência de comutação.',
      options: ['Certo', 'Errado'],
      explanation: 'Hubs são repetidores multiporta da camada física (L1) que replicam sinais para todas as portas sem inteligência de comutação.'
    },
    'cebraspe-q207': {
      question: '[CEBRASPE #207] Julgue o próximo item, relativo a conceitos de rede de computadores, elementos de interconexão de redes de computadores e noções dos modelos de referência OSI. Hubs são dispositivos de rede localizados na camada de aplicação que amplificam o sinal de entrada.',
      options: ['Certo', 'Errado'],
      explanation: 'Hubs operam na camada Física (Camada 1 do modelo OSI), não na camada de Aplicação.'
    },
    'cebraspe-q226': {
      question: '[CEBRASPE #226] Julgue o próximo item, relativos ao cabeamento estruturado, às fibras ópticas, às redes locais e aos jumbo frames. Cabos da categoria 6a só devem ser implementados se a distância máxima entre os pontos de rede for de até 55 metros.',
      options: ['Certo', 'Errado'],
      explanation: 'Cabos Cat 6A suportam 10 Gbps até 100 metros (quem limita 10 Gbps a ~55 metros é o Cat 6 comum).'
    },
    'cebraspe-q264': {
      question: '[CEBRASPE #264] A respeito de VLAN e NAT (Network Address Translation), julgue o próximo item. No padrão IEEE 802.1q, o quadro original da rede Ethernet é encapsulado e modificado, com a inclusão de 16 bytes adicionais, para identificar a VLAN no cabeçalho.',
      options: ['Certo', 'Errado'],
      explanation: 'A tag IEEE 802.1Q insere apenas 4 bytes adicionais (TPID 0x8100 + TCI 2B) no quadro Ethernet, não 16 bytes.'
    },
    'cebraspe-q405': {
      question: '[CEBRASPE #405] A respeito de backup, switches e roteadores, julgue o item a seguir. O protocolo STP (Spanning Tree Protocol) é utilizado por roteadores para que sejam evitados loops de roteamento entre redes cuja configuração seja altamente complexa.',
      options: ['Certo', 'Errado'],
      explanation: 'O STP (Spanning Tree Protocol) é utilizado por switches na camada 2 (Enlace) para evitar loops L2, não por roteadores L3.'
    },
    'ceb-l2-domains': {
      question: 'Em uma rede com 1 roteador conectado a 2 switches L2 (sem VLANs), cada switch com 10 PCs, quantos domínios de broadcast existem?',
      options: [
        '20 domínios de broadcast',
        '2 domínios de broadcast',
        '1 domínio de broadcast',
        '22 domínios de broadcast'
      ],
      explanation: 'Cada interface do roteador define 1 domínio de broadcast (2 no total). Os switches L2 separam apenas domínios de colisão.'
    },
    'ceb-l2-stp': {
      question: 'Qual protocolo evita loops na camada de enlace elegendo um Root Bridge pelo menor Bridge ID?',
      options: [
        'OSPF',
        'STP / RSTP (IEEE 802.1D / 802.1w)',
        'LACP (IEEE 802.3ad)',
        'ARP'
      ],
      explanation: 'O STP/RSTP troca BPDUs, elege o Root Bridge pelo menor Bridge ID (Prioridade + MAC) e bloqueia portas redundantes.'
    },
    'ceb-l2-8021q': {
      question: 'Quantos bytes possui a tag IEEE 802.1Q inserida em quadros Ethernet em enlaces Trunk e qual seu TPID?',
      options: [
        '4 bytes, TPID 0x8100',
        '8 bytes, TPID 0x0800',
        '2 bytes, TPID 0x86DD',
        '12 bytes, TPID 0x88CC'
      ],
      explanation: 'A tag 802.1Q tem 4 bytes: 2 bytes de TPID (0x8100) e 2 bytes de TCI (3b PCP, 1b DEI, 12b VID).'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Por que um loop em switches L2 é muito mais catastrófico que um loop em roteadores L3?',
      strongAnswerHint: 'Pacotes IP (L3) possuem TTL; quadros Ethernet (L2) não possuem TTL e circulam infinitamente amplificando broadcasts.'
    }
  ],
  furtherReadingNotes: [
    'Padrão oficial de VLANs e tagueamento 802.1Q.',
    'Especificação do protocolo STP/RSTP para prevenção de loops em camada 2.'
  ]
};
