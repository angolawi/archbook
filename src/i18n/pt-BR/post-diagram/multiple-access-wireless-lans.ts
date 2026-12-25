import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Acesso Randômico (CSMA/CA) vs Canalização (TDMA/OFDMA)',
      strengths: 'CSMA/CA é simples, descentralizado e eficiente sob baixa carga; TDMA/OFDMA garante determinismo e baixa colisão sob alta densidade.',
      weaknesses: 'CSMA/CA colapsa em alta densidade de clientes; TDMA/OFDMA exige sincronização rígida e coordenação central (AP/eNodeB).',
      bestFor: 'CSMA/CA no Wi-Fi clássico (802.11 DCF); OFDMA no Wi-Fi 6 (802.11ax) e 4G/5G.'
    },
    {
      approach: 'Satélites GEO vs LEO para Conectividade Internet',
      strengths: 'GEO cobre 1/3 da Terra com um único satélite estacionário; LEO entrega latência comparável à fibra terrestre (~25–40 ms).',
      weaknesses: 'GEO tem RTT > 500 ms (péssimo para VoIP/TCP); LEO requer constelação massiva e antenas de rastreamento.',
      bestFor: 'GEO para broadcast de TV/telemetria; LEO para banda larga interativa em áreas remotas.'
    }
  ],
  failureModes: [
    {
      name: 'Degradação Severa do Wi-Fi por Terminal Oculto e Co-Canal',
      symptom: 'Retransmissões constantes e queda de throughput mesmo com sinal forte próximo ao AP.',
      mitigation: 'Habilitar limiar RTS/CTS adequado, usar canais não sobrepostos (1, 6, 11 em 2,4 GHz ou canais de 5/6 GHz) e ajustar potência de TX.'
    },
    {
      name: 'Falha de Colisão Tardia no CSMA/CD por Cabo Fora do Padrão',
      symptom: 'Cabo UTP acima de 100 m em rede half-duplex gera Late Collisions não detectadas a tempo pelo emissor.',
      mitigation: 'Respeitar limite de 100 m e operar exclusivamente em switches Full-Duplex.'
    }
  ],
  codeExample: {
    title: 'Exemplo Prático: Ortogonalidade CDMA com Códigos de Walsh',
    summary: 'Como duas estações compartilham exatamente a mesma frequência no mesmo instante no CDMA.'
  },
  quiz: {
    'cebraspe-q56': {
      question: '[CEBRASPE #56] Julgue o item a seguir, a respeito do CSMA/CD (Carrier Sense Multiple Access with Collision Detection), considerando as principais características de switches Ethernet e seu funcionamento na camada 2 do modelo OSI. No uso do CSMA/CD, o preâmbulo, composto por 7 octetos, é responsável por permitir a sincronização do receptor com o remetente para que seja localizado o início do quadro.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Técnicas de Acesso ao Meio (CSMA, TDMA, FDMA etc.).'
    },
    'cebraspe-q57': {
      question: '[CEBRASPE #57] Julgue o item a seguir, a respeito do CSMA/CD (Carrier Sense Multiple Access with Collision Detection), considerando as principais características de switches Ethernet e seu funcionamento na camada 2 do modelo OSI. CSMA/CD é um algoritmo de acesso ao meio compartilhado e, antes de uma transmissão ser realizada, é necessário determinar se o canal e seus recursos estão disponíveis.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Técnicas de Acesso ao Meio (CSMA, TDMA, FDMA etc.).'
    },
    'cebraspe-q59': {
      question: '[CEBRASPE #59] Acerca de cabeamento estruturado, fibras ópticas, WLAN e jumbo frames, julgue o item a seguir. O padrão IEEE 802.11 (WLAN) possui o protocolo CSMA/CA no nível MAC, que faz a encriptação dos dados entre o cliente e o ponto de acesso.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Técnicas de Acesso ao Meio (CSMA, TDMA, FDMA etc.).'
    },
    'cebraspe-q60': {
      question: '[CEBRASPE #60] Acerca das características fundamentais do protocolo IEEE 802.3, julgue o item a seguir. O IEEE 802.3 define o método de acesso à rede local usando o CSMA/CD (carrier-sense multiple access with collision detection).',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Técnicas de Acesso ao Meio (CSMA, TDMA, FDMA etc.).'
    },
    'cebraspe-q61': {
      question: '[CEBRASPE #61] A respeito da arquitetura de rede TCP/IP e dos equipamentos de redes, julgue o item a seguir. Em uma rede Ethernet, o protocolo CSMA/CD é utilizado pela placa de rede, para detecção de colisões, e pela rede, para prevenção de colisões.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Técnicas de Acesso ao Meio (CSMA, TDMA, FDMA etc.).'
    },
    'cebraspe-q277': {
      question: '[CEBRASPE #277] Julgue o próximo item, a respeito de meios de transmissão, tipos de cabeamento, tecnologias, modelos de referência e elementos de rede. No padrão IEEE 802.11, utilizado em WLAN, as transmissões são feitas por meio de rádios de curto alcance nas bandas de 2,4 GHz (maior alcance) e 5 GHz (menor interferência).',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: WLAN (Wireless - Redes Sem Fio).'
    },
    'cebraspe-q278': {
      question: '[CEBRASPE #278] Julgue o próximo item, relativo a conceitos de rede de computadores, elementos de interconexão de redes de computadores e noções dos modelos de referência OSI. Em uma rede local LAN com fio, o padrão (Ethernet) é o IEEE 802.11 e, em uma rede local sem fios (wi-fi), o padrão é o IEEE 802.3.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: WLAN (Wireless - Redes Sem Fio).'
    },
    'cebraspe-q279': {
      question: '[CEBRASPE #279] Julgue o item subsequente, relacionado a noções dos modelos de referência OSI, noções dos padrões IEEE 802.1, IEEE 802.3, IEEE 802.11 a/b/g/n/ac e arquitetura e pilhas de protocolo TCP/IP. Para que o método de transmissão sem fio 802.11n alcançasse velocidade mínima de 100 Mbps, o comitê IEEE dobrou os canais de 20 MHz para 40 MHz.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: WLAN (Wireless - Redes Sem Fio).'
    },
    'cebraspe-q280': {
      question: '[CEBRASPE #280] A respeito de redes de computadores, julgue item subsequente. Os padrões IEEE 802.11n e IEEE 802.11ac operam nas faixas de 2,4 GHz e 5 GHz e suportam a funcionalidade de beamforming.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: WLAN (Wireless - Redes Sem Fio).'
    },
    'cebraspe-q281': {
      question: '[CEBRASPE #281] Com base no padrão IEEE 802.11ax, também conhecido como WIFI 6, julgue o item seguinte. O padrão IEEE 802.11ax não prevê compatibilidade com o padrão IEEE 802.11ac.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: WLAN (Wireless - Redes Sem Fio).'
    },
    'cebraspe-q283': {
      question: '[CEBRASPE #283] Com relação ao padrão IEEE 802.11n utilizado em redes sem fio, julgue o item a seguir. No padrão IEEE 802.11n, a largura de canal pode ser de 20 MHz ou de 40 MHz',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: WLAN (Wireless - Redes Sem Fio).'
    },
    'cebraspe-q284': {
      question: '[CEBRASPE #284] Com relação ao padrão IEEE 802.11n utilizado em redes sem fio, julgue o item a seguir. Esse padrão, que utiliza o espectro na banda de 2,4 GHz, não é compatível com a banda de 5 GHz.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: WLAN (Wireless - Redes Sem Fio).'
    },
    'cebraspe-q55': {
      question: '[CEBRASPE #55] Com relação a elementos de interconexão de redes de comunicação, julgue o item a seguir. Duas ou mais estações transmitindo quadros ao mesmo tempo geram colisão no meio físico compartilhado.',
      options: ['Certo', 'Errado'],
      explanation: 'Em meios compartilhados sem separação física, transmissões simultâneas de duas ou mais estações provocam colisão.'
    },
    'cebraspe-q58': {
      question: '[CEBRASPE #58] Acerca de redes sem fio dos padrões 802.11, WEP, WPA e WPA2, conceitos relativos a routing e switching e IDS, julgue o item subsequente. O padrão 802.11 possui o protocolo CSMA/CA, projetado para padronizar os equipamentos de rede sem fio produzidos por diferentes fabricantes, a fim de evitar incompatibilidades.',
      options: ['Certo', 'Errado'],
      explanation: 'O CSMA/CA é o protocolo de prevenção de colisões no acesso ao meio sem fio do 802.11, não um padrão de interoperabilidade de hardware.'
    },
    'cebraspe-q275': {
      question: '[CEBRASPE #275] Julgue o item a seguir, considerando os padrões e protocolos das redes de comunicação de dados. Desde sua versão 802.11n, o padrão 802.11 utiliza a técnica de transmissão através de MIMO (multiple-input multiple-output).',
      options: ['Certo', 'Errado'],
      explanation: 'O padrão IEEE 802.11n (Wi-Fi 4) introduziu o uso de múltiplas antenas com MIMO (Multiple-Input Multiple-Output).'
    },
    'cebraspe-q276': {
      question: '[CEBRASPE #276] Em relação a redes de computadores, julgue o item a seguir. No padrão IEEE 802.11g, a rede opera em 5 GHz e suporta taxas de até 100 Mbps.',
      options: ['Certo', 'Errado'],
      explanation: 'O padrão IEEE 802.11g opera na faixa de 2,4 GHz com taxa máxima teórica de 54 Mbps (não 5 GHz nem 100 Mbps).'
    },
    'cebraspe-q321': {
      question: '[CEBRASPE #321] Julgue o item seguinte, relativo aos conceitos de Internet das coisas (IoT). O broker MQTT é um dos hardwares mais populares empregados na arquitetura de IoT.',
      options: ['Certo', 'Errado'],
      explanation: 'O Broker MQTT é um software/serviço intermediário de mensagens (Publish/Subscribe), não um componente de hardware.'
    },
    'ma-aloha-eff': {
      question: 'Qual é a razão entre a vazão máxima do Slotted ALOHA e a do ALOHA Puro?',
      options: [
        'São idênticas (~18,4%)',
        'O Slotted ALOHA tem o dobro da vazão máxima (~36,8% contra ~18,4%)',
        'O ALOHA Puro é duas vezes mais eficiente',
        'O Slotted ALOHA atinge 100% de eficiência'
      ],
      explanation: 'Ao sincronizar transmissões em slots, o período de vulnerabilidade cai de 2×T_fr para T_fr, dobrando a vazão máxima de 1/(2e) ≈ 18,4% para 1/e ≈ 36,8%.'
    },
    'ma-cdma': {
      question: 'Qual propriedade matemática permite que o receptor CDMA separe o sinal de uma estação específica a partir da soma de várias transmissões simultâneas na mesma frequência?',
      options: [
        'Polinômio gerador CRC módulo-2',
        'Ortogonalidade dos códigos de chip (produto interno zero entre códigos distintos)',
        'Divisão em bandas de guarda no domínio da frequência',
        'Token Passing em anel lógico'
      ],
      explanation: 'Os códigos de Walsh são ortogonais entre si: o produto interno de códigos distintos é 0, anulando a interferência das outras estações.'
    },
    'ma-wifi-hidden': {
      question: 'No IEEE 802.11 (Wi-Fi), qual mecanismo foi projetado especificamente para mitigar o problema do Terminal Oculto (Hidden Station)?',
      options: [
        'Sinal de Jam de 32 bits do CSMA/CD',
        'Troca de quadros de controle RTS/CTS com reserva temporal via NAV',
        'Bit Stuffing de HDLC',
        'Spanning Tree Protocol (STP)'
      ],
      explanation: 'A troca RTS/CTS avisa todas as estações vizinhas (mesmo as que não ouvem o transmissor original) para atualizarem seu temporizador NAV e adiarem transmissões.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Por que o Ethernet cabeado tradicional (half-duplex) usa CSMA/CD enquanto o Wi-Fi (802.11) usa CSMA/CA?',
      strongAnswerHint: 'No cabo elétrico é fácil medir tensão enquanto transmite para detectar colisões. Em rádio (RF), o sinal próprio abafa sinais remotos tornando impossível detectar colisões durante o envio, além do problema do terminal oculto.'
    },
    {
      prompt: 'Compare os trade-offs entre satélites GEO e constelações LEO para aplicações corporativas e VoIP.',
      strongAnswerHint: 'GEO cobre área enorme com 3 satélites mas impõe ~500-600 ms de RTT; LEO reduz o RTT para ~25-40 ms viabilizando VoIP/videoconferência, ao custo de constelações com milhares de satélites e handoff frequente.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do Wi-Fi, DCF, CSMA/CA e RTS/CTS.',
    'Análise matemática de ALOHA, CSMA/CD, CSMA/CA e CDMA.'
  ]
};
