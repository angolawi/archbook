import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'TDM Síncrono vs TDM Estatístico',
      strengths: 'TDM Síncrono tem atraso determinístico sem overhead de endereçamento por slot; TDM Estatístico aproveita 100% da banda em tráfego em rajadas.',
      weaknesses: 'TDM Síncrono desperdiça slots ociosos; TDM Estatístico exige buffers, endereços por slot e pode sofrer congestionamento.',
      bestFor: 'TDM Síncrono em redes de telecom (SONET/SDH, E1/T1); TDM Estatístico em redes de pacotes e multiplexadores modernos.'
    },
    {
      approach: 'Comutação de Circuitos vs Datagramas vs Circuitos Virtuais',
      strengths: 'Circuitos garantem banda fixa; Datagramas toleram falhas de enlace dinamicamente; Circuitos Virtuais garantem ordenação e engenharia de tráfego.',
      weaknesses: 'Circuitos desperdiçam banda em tráfego intermitente; Datagramas sofrem jitter; Circuitos Virtuais têm sobrecarga de sinalização/setup.',
      bestFor: 'Datagramas na Internet IP; Circuitos Virtuais em backbones MPLS/ATM; Circuitos em telefonia dedicada.'
    }
  ],
  failureModes: [
    {
      name: 'Saturação de Canal por Excesso de Níveis L Acima do Limite de Shannon',
      symptom: 'Aumentar ordem de modulação (ex.: de 16-QAM para 256-QAM) em enlace com baixo SNR dispara taxa de erro de bit (BER) e retransmissões.',
      mitigation: 'Aplicar adaptação dinâmica de taxa (Adaptive Modulation and Coding — AMC) reduzindo modulação conforme SNR cai.'
    },
    {
      name: 'Subutilização de Enlace Longo por Janela TCP Menor que o BDP',
      symptom: 'Link de 10 Gbps com RTT de 100 ms atinge apenas poucos Mbps por fluxo único.',
      mitigation: 'Habilitar TCP Window Scaling (RFC 7323) para dimensionar buffer/janela acima do BDP (10 Gbps × 0,1 s = 125 MB).'
    }
  ],
  codeExample: {
    title: 'Cálculos Clássicos de Camada Física (Nyquist, Shannon e Latência)',
    summary: 'Fórmulas essenciais e exemplos resolvidos para provas e dimensionamento de enlaces.'
  },
  quiz: {
    'cebraspe-q66': {
      question: '[CEBRASPE #66] No que se refere a comutação de circuitos e de pacotes, modelos OSI e TCP/IP, tecnologias de redes locais, fibras ópticas e redes sem fio, julgue o item a seguir. Enquanto, na comutação de pacotes, há a necessidade de se estabelecer previamente um caminho entre origem e destino para o subsequente envio dos pacotes de dados, na comutação de circuitos, os dados são enviados tão logo estejam disponíveis, configurando o circuito em tempo real de transmissão.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Técnicas de Comutação (Circuitos, Pacotes e Células).'
    },
    'cebraspe-q68': {
      question: '[CEBRASPE #68] Acerca de routing e switching, julgue o item seguinte. Por meio da técnica de switching, que permite a comunicação de sistemas em redes heterogêneas, sistemas em redes X.25 podem se comunicar com sistemas em redes locais.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: X.25 e Frame Relay.'
    },
    'cebraspe-q328': {
      question: '[CEBRASPE #328] Julgue o item seguinte, a respeito da arquitetura de gerenciamento MIB, redes sem fio, ataques do tipo spoofing, conceito de criptografia, gestão de memória em sistemas operacionais e serviço de diretório LDAP. O padrão 802.11ac aumenta a eficiência da rede sem fio ao utilizar a tecnologia beamforming, que direciona o sinal de rádio especificamente para os dispositivos conectados em vez de propagá-lo uniformemente em todas as direções.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Modulação e Multiplexação.'
    },
    'cebraspe-q1': {
      question: '[CEBRASPE #1] As redes de computadores evoluíram muito nos últimos anos, permitindo a interconexão de inúmeros tipos de recursos computacionais. Entretanto, alguns conceitos não mudaram ao longo dos anos. Acerca de redes de computadores, julgue o item a seguir. Enlaces transmitem dados na mesma taxa, independentemente da tecnologia de transmissão, e são medidos em bytes por minuto.',
      options: ['Certo', 'Errado'],
      explanation: 'Enlaces têm taxas distintas conforme o meio/tecnologia e são medidos em bits por segundo (bps), não bytes por minuto.'
    },
    'cebraspe-q2': {
      question: '[CEBRASPE #2] As redes de computadores evoluíram muito nos últimos anos, permitindo a interconexão de inúmeros tipos de recursos computacionais. Entretanto, alguns conceitos não mudaram ao longo dos anos. Acerca de redes de computadores, julgue o item a seguir. Os hosts são conectados entre si por enlaces de comunicação e comutadores de pacotes.',
      options: ['Certo', 'Errado'],
      explanation: 'Na arquitetura de redes, hosts finais são interligados por enlaces de comunicação e comutadores de pacotes (roteadores/switches).'
    },
    'cebraspe-q67': {
      question: '[CEBRASPE #67] Acerca de técnicas de comunicação de dados e de comutação, julgue o item a seguir. Na comutação de células, um enlace de canal virtual (VCL) é formado pela concatenação de conexões virtuais estabelecidas nos vários enlaces da rede, da origem até o destino, formando um caminho único por meio do qual as células serão encaminhadas.',
      options: ['Certo', 'Errado'],
      explanation: 'Em redes ATM, um VCL (Virtual Channel Link) é apenas um trecho de um único enlace; a concatenação fim-a-fim forma um VCC (Virtual Channel Connection).'
    },
    'cebraspe-q329': {
      question: '[CEBRASPE #329] Com relação a protocolos, switching e gerenciamento em redes de computadores, julgue o item a seguir. Nos projetos de redes de computadores, a multiplexação estatística é uma questão da alocação de recursos que trata especificamente de como impedir que um transmissor rápido envie uma quantidade excessiva de dados a um receptor mais lento.',
      options: ['Certo', 'Errado'],
      explanation: 'Impedir que transmissor rápido sature receptor lento é Controle de Fluxo, não multiplexação estatística.'
    },
    'cebraspe-q704': {
      question: '[CEBRASPE #704] A respeito de redes de comunicação de dados e assuntos correlatos, julgue o item que se segue. Os modelos DTN (delay-tolerant network, ou disruption-tolerant network) são utilizados para se gerenciar os pacotes de mensagens quando eles crescem nos roteadores, sem o descarte de pacotes, e cabe à camada de transporte receber feedback da camada de rede e diminuir a taxa de tráfego enviado para a rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Redes DTN usam armazenamento persistente Store-and-Forward por custódia para tolerar desconexões longas, sem depender de feedback fim-a-fim de transporte.'
    },
    'phy-nyquist-shannon': {
      question: 'Em um canal com largura de banda de 4 kHz e SNR linear de 15, qual é a capacidade máxima teórica segundo o teorema de Shannon?',
      options: ['8 kbps', '16 kbps', '32 kbps', '64 kbps'],
      explanation: 'C = B × log2(1 + SNR) = 4.000 × log2(1 + 15) = 4.000 × log2(16) = 4.000 × 4 = 16.000 bps (16 kbps).'
    },
    'phy-manchester-pcm': {
      question: 'Na telefonia digital padrão (PCM), um canal de voz limitado a 4 kHz é amostrado a 8.000 amostras/s com 8 bits por amostra. Qual a taxa resultante?',
      options: ['32 kbps', '56 kbps', '64 kbps', '128 kbps'],
      explanation: 'Taxa PCM = taxa de amostragem (2 × 4 kHz = 8.000 Hz) × 8 bits/amostra = 64.000 bps (64 kbps, canal DS0).'
    },
    'phy-switching': {
      question: 'Qual técnica de comutação estabelece um caminho lógico prévio via fase de setup, mantendo os pacotes na mesma ordem usando rótulos curtos (VCI/Label)?',
      options: [
        'Comutação de Datagramas',
        'Comutação de Circuitos Virtuais',
        'Comutação de Circuitos Físicos sem pacotes',
        'TDM Síncrono puro'
      ],
      explanation: 'Redes de Circuitos Virtuais (Frame Relay, ATM, MPLS) usam setup/teardown e encaminham pacotes ordenadamente pelo mesmo caminho usando identificadores curtos.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Qual a diferença entre tempo de transmissão e tempo de propagação, e por que aumentar a banda não reduz a latência mínima transatlântica?',
      strongAnswerHint: 'Tempo de transmissão = tamanho_pacote / banda (cai com mais Mbps/Gbps); tempo de propagação = distância / velocidade_meio (limitado pela velocidade da luz na fibra ~200.000 km/s).'
    },
    {
      prompt: 'Por que a codificação Manchester ou 4B/5B é usada em vez de NRZ-L puro em enlaces físicos?',
      strongAnswerHint: 'NRZ-L perde sincronismo de clock em longas sequências de 0s ou 1s e gera componente DC; Manchester garante transição no meio de cada bit e 4B/5B garante transições frequentes com menor custo de banda.'
    }
  ],
  furtherReadingNotes: [
    'Fundamentos matemáticos de Nyquist, Shannon-Hartley, modulação QAM e multiplexação.',
    'Como o Produto Largura de Banda-Retardo exige escalonamento de janela no TCP.'
  ]
};
