import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'WAF na Borda vs Correção Segura no Código (SQLi / XSS)',
      strengths: 'WAF oferece virtual patching imediato para aplicações legadas.',
      weaknesses: 'Regras de WAF podem ser contornadas e não substituem queries parametrizadas nem escape contextual.',
      bestFor: 'Usar WAF como camada adicional, nunca como substituto de código seguro.'
    },
    {
      approach: 'Rate Limiting por IP vs Scrubbing DDoS + Anycast',
      strengths: 'Rate limit local contém abusos de poucos IPs; Anycast + scrubbing absorvem centenas de Gbps antes do link saturar.',
      weaknesses: 'Rate limit na origem não resolve quando o link de entrada já está entupido.',
      bestFor: 'Rate limit na aplicação para L7 e CDN/Scrubbing para DDoS volumétrico.'
    }
  ],
  failureModes: [
    {
      name: 'ARP Spoofing Transformando Switch em MitM',
      symptom: 'Atacante na mesma VLAN envia respostas ARP falsas redirecionando todo o tráfego da sub-rede.',
      mitigation: 'Ativar Dynamic ARP Inspection (DAI) com DHCP Snooping nos switches L2 e usar TLS.'
    },
    {
      name: 'SQL Injection Extraindo Tabela de Usuários',
      symptom: 'Parâmetro concatenado em query SQL permite `UNION SELECT` expondo dados.',
      mitigation: 'Usar exclusivamente Prepared Statements e conta de banco com menor privilégio.'
    }
  ],
  codeExample: {
    title: 'Prevenção Prática de SQL Injection (PreparedStatement) e XSS (Escape + CSP) em Java',
    summary: 'Compara o padrão vulnerável por concatenação com o uso seguro de PreparedStatement e Content-Security-Policy.'
  },
  quiz: {
    'atk-l2-lan': {
      question: 'Qual ataque na camada de enlace (L2) envia milhares de endereços MAC falsos para lotar a tabela CAM de um switch e fazê-lo replicar tráfego para todas as portas?',
      options: ['SQL Injection', 'MAC Flooding', 'DNS Poisoning', 'Ping da Morte'],
      explanation: 'O MAC Flooding esgota a tabela CAM do switch, forçando-o a inundar quadros para todas as portas.'
    },
    'atk-arp-spoof': {
      question: 'Qual é o objetivo do ataque de ARP Spoofing em uma rede local?',
      options: [
        'Associar o endereço MAC do atacante ao IP de outro host (geralmente o gateway) para interceptar ou alterar pacotes (MitM)',
        'Corromper a stack de memória de um servidor C++',
        'Saturar portas UDP aleatórias pela Internet',
        'Injetar tags <script> no navegador'
      ],
      explanation: 'O ARP Spoofing envenena o cache ARP das vítimas na LAN para redirecionar o tráfego pelo atacante.'
    },
    'atk-sqli-xss': {
      question: 'Qual par ataque → mitigação estrutural está corretamente associado?',
      options: [
        'SQL Injection → Prepared Statements (queries parametrizadas)',
        'XSS → Desabilitar HTTPS',
        'Buffer Overflow → Aumentar o TTL do DNS',
        'DDoS → Usar cookies HttpOnly'
      ],
      explanation: 'Queries parametrizadas separam código SQL de dados do usuário, neutralizando SQL Injection.'
    },
    'atk-botnet-zeroday': {
      question: 'Como se relacionam Botnets e DDoS, e o que define um exploit Zero-Day?',
      options: [
        'Botnet é um conjunto de dispositivos comprometidos usados para amplificar DDoS; Zero-Day explora uma vulnerabilidade ainda desconhecida ou sem correção oficial',
        'Botnet é um firewall L7; Zero-Day é um ataque de Ping da Morte',
        'Botnet atua apenas em Wi-Fi WEP; Zero-Day é sinônimo de phishing',
        'Ambos ocorrem exclusivamente por ARP Spoofing'
      ],
      explanation: 'Botnets reúnem hosts zumbis para gerar tráfego massivo de DDoS; Zero-Day explora falhas antes da existência de patch.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Diferencie IP Spoofing, ARP Spoofing e DNS Poisoning quanto à camada e ao mecanismo.',
      strongAnswerHint: 'ARP Spoofing em L2 na LAN; IP Spoofing em L3 falsificando IP de origem; DNS Poisoning na resolução de nomes (L7/UDP 53).'
    }
  ],
  furtherReadingNotes: [
    'Catálogo referência de vulnerabilidades de aplicação incluindo Injection (SQLi) e XSS.',
    'Guias práticos de prevenção segura no código.'
  ]
};
