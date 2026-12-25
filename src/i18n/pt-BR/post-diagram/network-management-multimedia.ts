import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'SNMPv2c vs SNMPv3',
      strengths: 'SNMPv2c é simples e rápido de configurar em redes isoladas; SNMPv3 provê autenticação forte e criptografia (USM/VACM).',
      weaknesses: 'SNMPv2c expõe community strings e configurações em texto claro; SNMPv3 exige gestão de usuários/chaves criptográficas.',
      bestFor: 'SNMPv3 obrigatório em produção e ambientes corporativos.'
    },
    {
      approach: 'Streaming HTTP Adaptativo (HLS/DASH sobre TCP/QUIC) vs RTP/UDP',
      strengths: 'HLS/DASH atravessa qualquer firewall/CDN usando cache HTTP padrão; RTP/UDP entrega latência sub-segundo.',
      weaknesses: 'HLS/DASH tem atraso de vários segundos por segmentação; RTP/UDP sofre com NAT/firewalls e não usa CDN HTTP padrão.',
      bestFor: 'HLS/DASH para vídeo sob demanda e lives com tolerância a 3–10s; RTP/UDP (ou WebRTC) para VoIP e videoconferência interativa.'
    }
  ],
  failureModes: [
    {
      name: 'Áudio Picotado ou Robótico em VoIP por Jitter Buffer Subdimensionado',
      symptom: 'Pacotes chegam atrasados além da janela de reprodução e são descartados como perdidos.',
      mitigation: 'Usar Jitter Buffer adaptativo e priorizar tráfego RTP/UDP com QoS DiffServ EF (DSCP 46).'
    },
    {
      name: 'Vazamento de Topologia e Escrita Indevida via SNMPv1/v2c Padrão',
      symptom: 'Atacante descobre community "public"/"private" e lê tabelas de roteamento ou altera configurações do roteador.',
      mitigation: 'Migrar para SNMPv3 com authPriv (SHA-256 + AES) e restringir acesso por ACL de gerência.'
    }
  ],
  codeExample: {
    title: 'Exemplos Práticos: Consulta SNMPv3 & Fluxo de Sinalização SIP/RTP',
    summary: 'Comando snmpwalk seguro com SNMPv3 e representação do fluxo SIP + SDP + RTP.'
  },
  quiz: {
    'nm-snmp-ports': {
      question: 'Quais portas e protocolo de transporte são usados por padrão pelo SNMP para requisições do gerente (Get/Set) e notificações assíncronas do agente (Trap)?',
      options: [
        'TCP 161 (Get/Set) e TCP 162 (Trap)',
        'UDP 161 (Agente recebe Get/Set) e UDP 162 (Gerente recebe Trap/Inform)',
        'UDP 5060 (Get/Set) e UDP 5061 (Trap)',
        'ICMP Type 8 e Type 0'
      ],
      explanation: 'O SNMP opera sobre UDP: o agente escuta requisições na porta 161 e envia Traps/Informs para o gerente na porta 162.'
    },
    'nm-rtp-rtcp': {
      question: 'Qual é o papel do protocolo RTCP em conjunto com o RTP em uma transmissão multimídia?',
      options: [
        'Substituir o DNS para localizar servidores de mídia',
        'Enviar relatórios periódicos de controle e qualidade (perda de pacotes, jitter, sincronismo) entre participantes',
        'Criptografar senhas de acesso do SNMPv3',
        'Garantir retransmissão confiável de 100% dos pacotes perdidos'
      ],
      explanation: 'O RTCP acompanha o fluxo RTP enviando Sender/Receiver Reports sobre perda, jitter e timestamps NTP/RTP para ajuste de qualidade.'
    },
    'nm-sip-media': {
      question: 'Em uma sessão VoIP baseada em SIP, qual protocolo descreve os codecs e portas de mídia negociados e qual protocolo transporta o áudio em si?',
      options: [
        'HTTP descreve e TCP transporta',
        'SDP descreve os parâmetros de mídia dentro do SIP, e RTP sobre UDP transporta o áudio',
        'MIB descreve e SNMP transporta',
        'ARP descreve e ICMP transporta'
      ],
      explanation: 'O SIP carrega o corpo SDP (Session Description Protocol) para negociar IP, porta e codec; após o 200 OK/ACK, o áudio flui em pacotes RTP sobre UDP.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Qual a diferença entre Trap e InformRequest no SNMP, e por que o SNMPv3 é exigido em auditorias?',
      strongAnswerHint: 'Trap é enviado pelo agente sem confirmação do gerente; InformRequest exige Response de confirmação. O SNMPv3 é exigido porque v1/v2c transmitem community strings em texto claro, enquanto o v3 usa USM (autenticação HMAC e criptografia AES).'
    },
    {
      prompt: 'Como o Jitter Buffer atua usando o cabeçalho RTP e qual é o trade-off de aumentá-lo?',
      strongAnswerHint: 'O Jitter Buffer usa Sequence Number e Timestamp RTP para reordenar pacotes e absorver variações de atraso na rede; aumentá-lo reduz falhas por atraso, mas eleva a latência total percebida na conversa.'
    }
  ],
  furtherReadingNotes: [
    'Especificação de segurança do SNMPv3 (autenticação e privacidade).',
    'Especificação oficial dos protocolos RTP e RTCP.'
  ]
};
