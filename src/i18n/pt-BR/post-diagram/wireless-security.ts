import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'WPA2-PSK / WPA3-SAE (Pessoal) vs Enterprise (802.1X)',
      strengths: 'Modo pessoal dispensa RADIUS; Enterprise dá credencial única por usuário/dispositivo e revogação imediata.',
      weaknesses: 'No PSK, saída de colaborador exige troca global da senha.',
      bestFor: 'WPA3-SAE para redes pequenas; WPA2/WPA3-Enterprise (802.1X + EAP-TLS) para empresas.'
    },
    {
      approach: 'EAP-TLS vs PEAP / EAP-TTLS',
      strengths: 'EAP-TLS usa certificados mútuos sem trafegar senhas; PEAP/TTLS exigem certificado só no servidor.',
      weaknesses: 'EAP-TLS exige PKI/MDM; PEAP sem validação do certificado do servidor sofre ataque Evil Twin.',
      bestFor: 'EAP-TLS para dispositivos gerenciados (MDM).'
    }
  ],
  failureModes: [
    {
      name: 'Cliente PEAP Sem Validação do Certificado do Servidor RADIUS',
      symptom: 'AP falso (Evil Twin) captura credenciais MSCHAPv2 porque o cliente aceita qualquer certificado.',
      mitigation: 'Configurar perfil via MDM fixando a CA raiz confiável ou migrar para EAP-TLS.'
    },
    {
      name: 'Ataque de Deautenticação em WPA2 Sem PMF',
      symptom: 'Quadros de deauth forjados desconectam clientes para capturar o 4-way handshake.',
      mitigation: 'Habilitar 802.11w (PMF), obrigatório no WPA3.'
    }
  ],
  codeExample: {
    title: 'FreeRADIUS + 802.1X (EAP-TLS) com Atribuição Dinâmica de VLAN por Contexto',
    summary: 'Trecho de configuração RADIUS aplicando EAP-TLS e retornando VLAN corporativa ou de quarentena conforme postura.'
  },
  quiz: {
    'wifi-wep-wpa3': {
      question: 'Qual avanço fundamental o WPA3 trouxe sobre o WPA2-PSK para redes com senha compartilhada?',
      options: [
        'Voltou a usar RC4 com IV de 24 bits para compatibilidade',
        'Substituiu o PSK clássico pelo handshake SAE (Dragonfly), impedindo ataques de dicionário offline e garantindo Forward Secrecy',
        'Eliminou a necessidade de criptografia no enlace de rádio',
        'Substituiu o protocolo IP pelo protocolo ARP'
      ],
      explanation: 'O WPA3-Personal usa SAE (Dragonfly), resistente a dicionário offline e com Forward Secrecy.'
    },
    'wifi-8021x-roles': {
      question: 'Na arquitetura IEEE 802.1X, quais são os três componentes principais?',
      options: [
        'Browser, DNS e Firewall',
        'Suplicante (cliente), Autenticador (AP/Switch) e Servidor de Autenticação (RADIUS)',
        'Gateway, Proxy e NAT',
        'Roteador OSPF, BGP e DHCP'
      ],
      explanation: 'No 802.1X, o Suplicante solicita acesso ao Autenticador (AP/switch), que encaminha EAP ao RADIUS.'
    },
    'wifi-eap-tls': {
      question: 'Por que o método EAP-TLS é considerado o padrão ouro em redes Wi-Fi corporativas?',
      options: [
        'Porque transmite a senha em texto claro para facilitar o debug',
        'Porque realiza autenticação mútua baseada em certificados X.509 sem depender de senhas compartilhadas',
        'Porque dispensa o uso de 802.1X e RADIUS',
        'Porque funciona apenas com WEP'
      ],
      explanation: 'O EAP-TLS usa certificados no servidor e no cliente, eliminando roubo de senha.'
    },
    'wifi-context': {
      question: 'O que caracteriza a autenticação baseada em contexto em redes sem fio?',
      options: [
        'Liberar acesso apenas pelo endereço MAC estático',
        'Avaliar atributos dinâmicos como conformidade do dispositivo (MDM/antivírus), localização, horário e risco antes de definir a VLAN/acesso',
        'Usar a mesma senha para todos os visitantes',
        'Desabilitar o PMF para acelerar o roaming'
      ],
      explanation: 'A autenticação contextual combina identidade com postura e ambiente para autorizar ou isolar o acesso.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Explique a evolução de segurança entre WEP, WPA, WPA2 e WPA3.',
      strongAnswerHint: 'WEP (RC4/IV 24-bit fraco) → WPA (TKIP/RC4 ponte) → WPA2 (AES-CCMP, mas PSK vulnerável offline) → WPA3 (SAE + Forward Secrecy + PMF).'
    }
  ],
  furtherReadingNotes: [
    'Visão oficial dos recursos de WPA3-Personal (SAE), WPA3-Enterprise e PMF.',
    'Especificação base do framework EAP usado sobre 802.1X.'
  ]
};
