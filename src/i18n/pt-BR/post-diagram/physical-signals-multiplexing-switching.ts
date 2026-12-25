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
