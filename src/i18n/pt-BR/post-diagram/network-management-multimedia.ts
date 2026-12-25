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
    'cebraspe-q335': {
      question: '[CEBRASPE #335] No que se refere a noções de telefonia digital, VoIP e videoconferência, julgue o item a seguir. O protocolo SIP exige a configuração de rede em multicast para a realização de chamadas em conferência, enquanto o padrão H323 utiliza a unidade de controle multiponto (MCU), não necessitando de multicast para realizar conferências.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q337': {
      question: '[CEBRASPE #337] No que se refere a noções de telefonia digital, VoIP e videoconferência, julgue o item a seguir. Sistemas de telefonia VoIP necessitam de técnicas de criptografia de chaves assimétricas para a garantia de integridade, privacidade e autenticidade.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q338': {
      question: '[CEBRASPE #338] Com relação à administração de rede de dados, julgue o item a seguir. Em ambiente com aplicações que têm requisitos de largura de banda diferentes, como tráfego de VoIP e streaming de vídeo, é irrelevante a implementação de QoS (Quality of Service) para administrar a largura de banda dos serviços.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q339': {
      question: '[CEBRASPE #339] No que se refere a VoIP, julgue o item seguinte. O adaptador telefônico analógico é um tipo de conversor analógico-digital cuja função principal é permitir a conexão de um telefone comum a um computador ou a conexão de Internet para usar o VoIP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q340': {
      question: '[CEBRASPE #340] No que se refere a VoIP, julgue o item seguinte. A supressão de silêncios gera menor eficiência quando se faz uma transmissão de voz, pois a largura de banda é desconsiderada nesse tipo de comunicação.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q341': {
      question: '[CEBRASPE #341] Julgue o próximo item, a respeito do SIP (Session Initiation Protocol). O SIP é responsável por operações tais como iniciar, terminar e modificar as sessões, entretanto, para realizar essas operações, o protocolo exige conhecimento prévio dos detalhes das sessões.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q342': {
      question: '[CEBRASPE #342] Julgue o próximo item, a respeito do SIP (Session Initiation Protocol). Após o estabelecimento de uma sessão SIP entre dois elementos, o transporte dos dados entre eles é feito pelos protocolos RTP e RTCP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q343': {
      question: '[CEBRASPE #343] Acerca do protocolo H323, julgue o item que se segue. O H323 prevê a existência de quatro tipos de componentes com funções distintas em uma comunicação multimídia: os terminais, os gateways, os gatekeepers e os multipoint control units.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q344': {
      question: '[CEBRASPE #344] Acerca do protocolo H323, julgue o item que se segue. Na especificação do H323, o gateway é um componente obrigatório na comunicação.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: VOIP, H.323, SIP, RTP, SCTP, etc..'
    },
    'cebraspe-q349': {
      question: '[CEBRASPE #349] Julgue o item a seguir, relativo a serviços de gerenciamento de redes. A seção [home] do arquivo smb.conf é onde o responsável pela administração da rede insere as configurações e opções que se aplicam a todo o servidor.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Aspectos Gerais de Gerenciamento de Redes.'
    },
    'cebraspe-q351': {
      question: '[CEBRASPE #351] Sabendo que o uso de MIBs em conjunto com SNMPv3 é prática comum em gerenciamento de redes, julgue o item a seguir, referentes a MIB e SNMPv3. Uma requisição do protocolo SNMPv3 é incapaz de modificar o conteúdo de uma MIB.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q353': {
      question: '[CEBRASPE #353] Julgue o item seguinte, a respeito da arquitetura de gerenciamento MIB, redes sem fio, ataques do tipo spoofing, conceito de criptografia, gestão de memória em sistemas operacionais e serviço de diretório LDAP. A MIB é uma base de dados relacional localizada no NOC, gerente central, cuja função é armazenar o conteúdo bruto (payload) de todos os pacotes que trafegam na rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q354': {
      question: '[CEBRASPE #354] Considerando conceitos relativos a gerenciamento de redes e seus protocolos, julgue o item a seguir. O RMON1 permite o gerenciamento de redes nas camadas física, de enlace de dados e de rede do modelo OSI.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q355': {
      question: '[CEBRASPE #355] Considerando conceitos relativos a gerenciamento de redes e seus protocolos, julgue o item a seguir. No processo de sondagem, ao se utilizar o RMON, a probe é composta por um agente SNMP, que coleta informações e as retransmite a um aplicativo de gerenciamento SNMP. 26/35 12/25/26, 9:29 AM',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q356': {
      question: '[CEBRASPE #356] Considerando conceitos relativos a gerenciamento de redes e seus protocolos, julgue o item a seguir. O protocolo SNMP utiliza conexões TCP (transmission control protocol) para garantir a confiabilidade de transferência dos dados gerenciados.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q357': {
      question: '[CEBRASPE #357] Considerando conceitos relativos a gerenciamento de redes e seus protocolos, julgue o item a seguir. Um pacote do tipo SNMPv2 trap é encaminhado do agente até o gerente SNMP a fim de notificá-lo de um evento anormal, por exemplo, a reinicialização do agente.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q358': {
      question: '[CEBRASPE #358] Acerca de padrões Ethernet, gerenciamento de identidade e acesso e gerenciamento de rede, julgue o item que se segue. Os agentes SNMP usam a MIB, que contém um conjunto de informações sobre o dispositivo, permitindo que o NMS consulte métricas como uso de CPU, largura de banda e status das interfaces.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q359': {
      question: '[CEBRASPE #359] Com relação a protocolos, switching e gerenciamento em redes de computadores, julgue o item a seguir. Nos protocolos de gerenciamento de redes, a árvore SMI é usada para designar objetos na MIB, tendo os ramos da árvore, desde a raiz, números e rótulos associados a eles, chamados de identificadores e descritores de objetos, respectivamente.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q360': {
      question: '[CEBRASPE #360] Com relação aos protocolos SNMPv2 e SNMPv3 e suas características, julgue o item a seguir. A estrutura SNMPv3 adota muitos componentes que foram criados no SNMPv2, com exceção dos tipos de PDU e formato de PDU, que no SNMPv3 são totalmente diferentes do SNMPv2.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q361': {
      question: '[CEBRASPE #361] Com relação aos protocolos SNMPv2 e SNMPv3 e suas características, julgue o item a seguir. No SNMPv3, o USM (User-based Security Model) permite a verificação de integridade dos dados nas mensagens trocadas entre o gerenciador SNMP e o agente SNMP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Protocolo SNMP, sua Extensão RMON e a Base de Informações MIB.'
    },
    'cebraspe-q350': {
      question: '[CEBRASPE #350] Sabendo que o uso de MIBs em conjunto com SNMPv3 é prática comum em gerenciamento de redes, julgue o item a seguir, referentes a MIB e SNMPv3. MIBs devem seguir uma linguagem de descrição de dados.',
      options: ['Certo', 'Errado'],
      explanation: 'As MIBs são definidas formalmente utilizando a linguagem SMI (Structure of Management Information), baseada em ASN.1.'
    },
    'cebraspe-q352': {
      question: '[CEBRASPE #352] Acerca de rede de computadores, protocolos da família TCP/IP e protocolo SNMP, julgue o item a seguir. O protocolo SNMP utiliza o protocolo UDP na camada de transporte para realizar a comunicação entre gerentes e agentes, escutando requisições e enviando alertas por meio das portas 161 e 162.',
      options: ['Certo', 'Errado'],
      explanation: 'O SNMP utiliza UDP na camada de transporte com a porta 161 (requisições ao agente) e porta 162 (Traps/Informs ao gerente).'
    },
    'cebraspe-q368': {
      question: '[CEBRASPE #368] Julgue o item a seguir, a respeito de segurança de redes sem fio e de segurança de ativos de redes. O SNMPv3 suporta autenticação e criptografia, permitindo três níveis de segurança diferentes: NoAuthNoPriv, AuthNoPriv e AuthPriv.',
      options: ['Certo', 'Errado'],
      explanation: 'O SNMPv3 define três níveis de segurança: noAuthNoPriv, authNoPriv (autenticação sem cifra) e authPriv (autenticação + criptografia).'
    },
    'cebraspe-q382': {
      question: '[CEBRASPE #382] Julgue o item a seguir, relativos ao RMON. A versão RMON1 define vinte e dois grupos de MIB para o monitoramento básico de rede.',
      options: ['Certo', 'Errado'],
      explanation: 'O RMON1 define 10 grupos de MIB (9 para Ethernet e 1 para Token Ring), operando nas camadas 1 e 2 — não 22 grupos.'
    },
    'cebraspe-q336': {
      question: '[CEBRASPE #336] No que se refere a noções de telefonia digital, VoIP e videoconferência, julgue o item a seguir. Nas ligações realizadas através de VoIP, o áudio é codificado por meio da técnica Manchester diferencial.',
      options: ['Certo', 'Errado'],
      explanation: 'Manchester diferencial é codificação de linha em camada física (Token Ring); em VoIP o áudio é digitalizado/comprimido por codecs (PCM, G.729, Opus).'
    },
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
