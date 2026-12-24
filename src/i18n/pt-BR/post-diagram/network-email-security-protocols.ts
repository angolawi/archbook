import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'IPsec AH vs ESP',
      strengths: 'AH autentica inclusive parte do cabeçalho IP externo; ESP oferece confidencialidade (criptografia) além de integridade e anti-replay.',
      weaknesses: 'AH não criptografa dados e quebra através de NAT; ESP exige NAT-T (UDP 4500) quando há NAT.',
      bestFor: 'ESP (em modo Túnel) é o padrão de mercado para VPNs site-to-site.'
    },
    {
      approach: 'Política DMARC p=none vs p=quarantine vs p=reject',
      strengths: 'p=none coleta relatórios RUA sem perder e-mails; p=reject bloqueia spoofing na recepção.',
      weaknesses: 'Ir direto para p=reject sem auditar remetentes pode bloquear e-mails legítimos.',
      bestFor: 'Implantação gradual: p=none → p=quarantine → p=reject.'
    }
  ],
  failureModes: [
    {
      name: 'Exceder o Limite de 10 Lookups DNS no Registro SPF',
      symptom: 'Múltiplos `include:` ultrapassam 10 consultas DNS, geram PermError e derrubam e-mails legítimos.',
      mitigation: 'Usar subdomínios dedicados por serviço e auditar a contagem de lookups.'
    },
    {
      name: 'DNSSEC Quebrado por DS Desatualizado',
      symptom: 'Rotação de chave sem atualizar o registro DS na zona pai causa SERVFAIL em todo o domínio.',
      mitigation: 'Automatizar rotação com sobreposição (pre-publish) e validar cadeia.'
    }
  ],
  codeExample: {
    title: 'Registros DNS de Segurança: SPF, DKIM, DMARC e DNSSEC (BIND/Zone)',
    summary: 'Configuração de registros TXT para proteção de correio eletrônico e registro DS para delegação segura DNSSEC.'
  },
  quiz: {
    'secproto-ipsec': {
      question: 'Qual componente do IPsec fornece confidencialidade (criptografia do payload), integridade e proteção contra replay?',
      options: [
        'AH (Authentication Header)',
        'ESP (Encapsulating Security Payload)',
        'SPF (Sender Policy Framework)',
        'ICMP'
      ],
      explanation: 'O AH garante apenas integridade e autenticação sem criptografia; o ESP fornece criptografia, integridade e anti-replay.'
    },
    'secproto-dnssec': {
      question: 'Qual é a função principal do DNSSEC?',
      options: [
        'Criptografar o conteúdo dos e-mails enviados por SMTP',
        'Assinar criptograficamente registros DNS (RRSIG) para garantir autenticidade e integridade contra cache poisoning',
        'Substituir o protocolo BGP no roteamento entre operadoras',
        'Ocultar os domínios consultados usando túnel HTTPS'
      ],
      explanation: 'O DNSSEC usa assinaturas digitais (RRSIG/DNSKEY/DS) para provar que a resposta DNS é autêntica e íntegra.'
    },
    'secproto-dmarc': {
      question: 'O que o DMARC adiciona em relação ao uso isolado de SPF e DKIM?',
      options: [
        'Substitui o protocolo IMAP no cliente de e-mail',
        'Exige alinhamento entre o domínio do cabeçalho From: e o domínio validado por SPF/DKIM, além de definir política (none/quarantine/reject)',
        'Criptografa anexos PDF automaticamente',
        'Dispensa registros DNS para entrega de mensagens'
      ],
      explanation: 'O DMARC impõe alinhamento do domínio From: visível com SPF/DKIM e define a política de ação.'
    },
    'secproto-tunnel': {
      question: 'Por que VPNs Site-to-Site em IPsec utilizam o Modo Túnel em vez do Modo Transporte?',
      options: [
        'Porque o Modo Túnel encapsula o pacote IP original inteiro, ocultando os endereços IP internos na rede pública',
        'Porque o Modo Transporte não suporta criptografia AES',
        'Porque o Modo Túnel elimina a necessidade de IKE',
        'Porque o Modo Túnel funciona apenas na camada 2'
      ],
      explanation: 'No Modo Túnel, todo o pacote IP original é cifrado e recebe um novo cabeçalho IP externo entre os gateways.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Por que o SPF sozinho não impede que um atacante falsifique o endereço que aparece no campo De: (From)?',
      strongAnswerHint: 'O SPF valida apenas o Return-Path; o DMARC exige alinhamento com o cabeçalho From: visível.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do DMARC, alinhamento SPF/DKIM e relatórios RUA/RUF.',
    'Guia visual sobre RRSIG, DNSKEY, DS e cadeia de confiança até a raiz.'
  ]
};
