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
    'cebraspe-q206': {
      question: '[CEBRASPE #206] Julgue o item a seguir, no que se refere a redes de computadores. Em uma rede corporativa, os switches são utilizados para interligar dispositivos em uma mesma rede local (LAN), permitindo comunicação eficiente entre computadores, impressoras e outros equipamentos conectados.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q208': {
      question: '[CEBRASPE #208] A respeito de redes de computadores, julgue item subsequente. Em um hub, os sinais que chegam a uma de suas interfaces serão repetidos eletricamente para as demais interfaces',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q209': {
      question: '[CEBRASPE #209] Com relação a elementos de interconexão de redes de comunicação, julgue o item a seguir. O segmento de rede composto por um hub de 24 portas possui 24 domínios de colisão, sendo um para cada porta do equipamento.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q210': {
      question: '[CEBRASPE #210] Com relação à administração de rede de dados, julgue o item a seguir. Os switches desempenham funções na camada de transporte do modelo OSI, gerenciando o controle de congestionamento e a ordenação de pacotes.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q211': {
      question: '[CEBRASPE #211] Julgue o item subsequente, referente a DevOps, switches, teoria e políticas de backup e recuperação de dados e Apache. Um switch opera na camada de enlace do modelo OSI; cada quadro recebido é replicado a todos os computadores conectados, o que gera problemas de colisão e baixo desempenho.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q212': {
      question: '[CEBRASPE #212] Julgue o próximo item, relativos a roteadores, protocolos LDAP e IMAP, mecanismo NAT e conceitos de VLAN. O roteador faz a ligação entre LANs, atuando na camada 2 do modelo de referência TCP/IP, interpreta o endereço DNS contido nos pacotes de dados e faz o envio à porta específica.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q213': {
      question: '[CEBRASPE #213] A respeito de redes de comunicação de dados e assuntos correlatos, julgue o item que se segue. A utilização de um hub é a solução mais adequada e menos dispendiosa para se aperfeiçoar o sinal de uma rede e segmentá-la.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q214': {
      question: '[CEBRASPE #214] A respeito da arquitetura de rede TCP/IP e dos equipamentos de redes, julgue o item a seguir. Inundação dos quadros recebidos, colisões e operação em half-duplex são desvantagens dos switches em relação a os hubs.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q215': {
      question: '[CEBRASPE #215] Em relação aos equipamentos de redes, julgue o item que se segue. Dentre os métodos de transmissão de quadros, que são operações realizadas pelo switch, destacam-se store and forward, cut-through e bridging.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q216': {
      question: '[CEBRASPE #216] Acerca de routing e switching, julgue o item seguinte. A estratégia switching pode ser aplicada para melhorar o desempenho de uma rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q217': {
      question: '[CEBRASPE #217] Acerca de routing e switching, julgue o item seguinte. Os roteadores são equipamentos capazes de descobrir o melhor caminho para um host de destino e de prover mecanismos para controle de fluxo.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q218': {
      question: '[CEBRASPE #218] Acerca de routing e switching, julgue o item seguinte. Roteadores não são capazes de filtrar mensagens broadcast, o que representa a principal desvantagem deles em relação aos switches.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q219': {
      question: '[CEBRASPE #219] Acerca de routing e switching, julgue o item seguinte. Os roteadores, por meio das redes lógicas e dos grupos de trabalho, permitem direcionar mensagens para apenas um grupo determinado.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q220': {
      question: '[CEBRASPE #220] Acerca da arquitetura de redes de computadores TCP/IP, julgue o item subsequente. Enquanto um roteador conecta diversos dispositivos e equipamentos para a criação de uma rede, um switch conecta diversas redes entre si, tornando-as de maior alcance.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q221': {
      question: '[CEBRASPE #221] Julgue o item seguinte, relativo a redes de computadores. O switch envia os quadros somente para a porta de destino, por meio da análise do quadro e da obtenção do MAC (media access control) destino, o qual é checado em uma tabela interna que contém todos os endereços MAC das interfaces de rede dos computadores da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q222': {
      question: '[CEBRASPE #222] Julgue o item seguinte, relativo a redes de computadores. Por operar na camada 3 de rede do modelo OSI, o roteador é responsável por fazer o roteamento de pacotes IP e, por isso, não realiza comunicação com redes WAN, sendo limitado às LAN.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Equipamentos de Redes (Roteador, Switch, Hub, etc.).'
    },
    'cebraspe-q224': {
      question: '[CEBRASPE #224] Julgue o item a seguir, considerando os padrões e protocolos das redes de comunicação de dados. O padrão 802.3 define redes de comunicação com velocidades de transmissão de até 100 Mbps.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Cabeamento e Meios de Transmissão.'
    },
    'cebraspe-q225': {
      question: '[CEBRASPE #225] Julgue o próximo item, relativos ao cabeamento estruturado, às fibras ópticas, às redes locais e aos jumbo frames. Os cabos UTP de categorias 5 têm impedância de 100 ohms e permitem comunicações de até 100 Mbps.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Cabeamento e Meios de Transmissão.'
    },
    'cebraspe-q227': {
      question: '[CEBRASPE #227] Julgue o próximo item, relativos ao cabeamento estruturado, às fibras ópticas, às redes locais e aos jumbo frames. As fibras monomodo tem custo mais elevado que as do tipo multimodo e são muito utilizadas em longas distâncias, podendo transmitir dados a 100 Gbps por 100 km, sem amplificação.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Cabeamento e Meios de Transmissão.'
    },
    'cebraspe-q228': {
      question: '[CEBRASPE #228] Julgue o próximo item, a respeito de meios de transmissão, tipos de cabeamento, tecnologias, modelos de referência e elementos de rede. O cabo de categoria 5e suporta até 100 MHz e permite o uso do padrão Ethernet a 1 Gbps.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Cabeamento e Meios de Transmissão.'
    },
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
