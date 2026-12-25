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
