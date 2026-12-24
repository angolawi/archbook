import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'IntServ (RSVP) vs DiffServ (DSCP)',
      strengths: 'IntServ garante reserva estrita por fluxo; DiffServ escala em toda a Internet sem manter estado por fluxo.',
      weaknesses: 'IntServ não escala em backbones; DiffServ oferece priorização estatística.',
      bestFor: 'DiffServ em backbones IP/MPLS e redes corporativas.'
    },
    {
      approach: 'Traffic Shaping vs Traffic Policing',
      strengths: 'Shaping evita descartes suavizando rajadas; Policing é simples e não adiciona jitter de buffer.',
      weaknesses: 'Shaping adiciona latência na fila; Policing causa perda imediata e retransmissões TCP.',
      bestFor: 'Shaping na saída (egress) do cliente; Policing na entrada (ingress) da operadora.'
    }
  ],
  failureModes: [
    {
      name: 'Exaustão de Portas Efêmeras por Acúmulo de TIME_WAIT',
      symptom: 'Proxy ou cliente de alta taxa não consegue abrir novas conexões TCP.',
      mitigation: 'Usar keep-alive / pooling de conexões para evitar abrir/fechar TCP a cada requisição.'
    },
    {
      name: 'Sincronização Global TCP por Tail Drop em Filas',
      symptom: 'Vários fluxos TCP sofrem timeout simultâneo quando a fila do roteador enche.',
      mitigation: 'Aplicar AQM (RED/FQ-CoDel) e marcar ECN.'
    }
  ],
  codeExample: {
    title: 'Resumo Comparativo: Cabeçalho IPv4 vs IPv6 & Fases da CWND',
    summary: 'Tabela direta de diferenças entre IPv4 e IPv6 e transição de estados do controle de congestionamento TCP.'
  },
  quiz: {
    'ceb-tcp-slowstart': {
      question: 'Sobre o controle de congestionamento TCP, como evolui a janela CWND durante a fase chamada Slow Start?',
      options: [
        'Linearmente (+1 MSS por RTT) até atingir o limite físico do enlace',
        'Exponencialmente (dobrando a cada RTT) até atingir o limiar ssthresh',
        'Permanece fixa em 1 MSS até o encerramento da conexão',
        'Diminui pela metade a cada ACK recebido'
      ],
      explanation: 'No Slow Start, a CWND dobra a cada RTT (crescimento exponencial) até atingir ssthresh.'
    },
    'ceb-ipv6-header': {
      question: 'Qual característica pertence corretamente ao cabeçalho base do IPv6 em comparação ao IPv4?',
      options: [
        'Possui tamanho variável entre 20 e 60 bytes',
        'Inclui um campo Header Checksum recalculado a cada roteador',
        'Tem tamanho fixo de 40 bytes e não permite fragmentação por roteadores intermediários',
        'Mantém os campos DF, MF e Fragment Offset no cabeçalho principal'
      ],
      explanation: 'O cabeçalho base IPv6 tem 40 bytes fixos, removeu o checksum L3 e não permite que roteadores fragmentem pacotes em trânsito.'
    },
    'ceb-qos-policing': {
      question: 'Qual mecanismo de QoS descarta (ou remarca) imediatamente pacotes que excedem a taxa configurada, sem enfileirá-los em buffer?',
      options: [
        'Traffic Shaping',
        'Traffic Policing',
        'DiffServ PHB AF',
        'IntServ RSVP'
      ],
      explanation: 'Traffic Policing aplica descarte ou remarcação imediata ao exceder a taxa, enquanto Traffic Shaping usa buffers.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Qual a diferença entre Controle de Fluxo (RWND) e Controle de Congestionamento (CWND) no TCP?',
      strongAnswerHint: 'RWND protege o buffer do receptor; CWND protege a rede. O envio respeita min(RWND, CWND).'
    }
  ],
  furtherReadingNotes: [
    'Define Slow Start, Congestion Avoidance, Fast Retransmit e Fast Recovery.',
    'Especificação oficial do cabeçalho IPv6 de 40 bytes e Extension Headers.'
  ]
};
