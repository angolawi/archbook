import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "IPsec AH vs ESP",
      "strengths": "AH autentica inclusive parte do cabeçalho IP externo; ESP oferece confidencialidade (criptografia) além de integridade e proteção contra replay.",
      "weaknesses": "AH não criptografa dados e quebra facilmente através de NAT (pois altera o IP de origem); ESP exige encapsulamento UDP (NAT-T) quando há NAT no caminho.",
      "bestFor": "ESP (em modo Túnel) é o padrão de mercado para VPNs site-to-site; AH é raro e restrito a cenários sem NAT e sem necessidade de sigilo."
    },
    {
      "approach": "IPsec Modo Transporte vs Modo Túnel",
      "strengths": "Modo Transporte adiciona menor overhead de cabeçalho; Modo Túnel oculta os IPs privados internos encapsulando o pacote IP completo.",
      "weaknesses": "Transporte expõe os endereços IP de origem e destino finais na rede pública; Túnel aumenta o tamanho do pacote (atenção a MTU/fragmentação).",
      "bestFor": "Transporte para comunicação direta host-to-host; Túnel para interligar redes via gateways VPN."
    },
    {
      "approach": "Política DMARC p=none vs p=quarantine vs p=reject",
      "strengths": "p=none permite coletar relatórios RUA sem risco de perder e-mails legítimos; p=reject bloqueia spoofing diretamente na recepção.",
      "weaknesses": "Pular direto para p=reject sem mapear todos os remetentes legítimos (CRM, ERP, marketing) causa bloqueio de e-mails reais.",
      "bestFor": "Implantação gradual: começar com p=none → auditar relatórios → p=quarantine → p=reject."
    }
  ],
  "failureModes": [
    {
      "name": "Exceder o Limite de 10 Lookups DNS no Registro SPF",
      "symptom": "A empresa adiciona vários provedores SaaS com `include:` no SPF; o receptor atinge >10 consultas DNS, retorna PermError e e-mails legítimos falham no DMARC.",
      "mitigation": "Consolidar subdomínios dedicados por serviço (ex.: mail.mkt.empresa.com) e auditar a contagem de lookups do SPF."
    },
    {
      "name": "DNSSEC Quebrado por Expiração de Assinatura RRSIG ou DS Desatualizado",
      "symptom": "Ao trocar o provedor DNS ou rotacionar a ZSK/KSK sem atualizar o registro DS na zona pai, resolvedores validadores passam a retornar SERVFAIL para todo o domínio.",
      "mitigation": "Automatizar rotação de chaves DNSSEC com sobreposição (pre-publish) e monitorar validação de cadeia antes de publicar alterações."
    },
    {
      "name": "Acreditar que DNSSEC Criptografa Consultas DNS",
      "symptom": "Equipe ativa DNSSEC achando que provedores de rede não enxergam os domínios acessados pelos usuários.",
      "mitigation": "Lembrar que DNSSEC garante autenticidade/integridade (assinatura); para privacidade em trânsito usar DoT (DNS over TLS) ou DoH (DNS over HTTPS)."
    }
  ],
  "codeExample": {
    "title": "Registros DNS de Segurança: SPF, DKIM, DMARC e DNSSEC (BIND/Zone)",
    "summary": "Configuração completa de registros TXT para proteção de correio eletrônico e registro DS para delegação segura DNSSEC."
  },
  "quiz": {
    "netmail-fgv-1": {
      "question": "Uma equipe configurou um túnel VPN site-to-site entre duas filiais que possuem dispositivos NAT no caminho de rede, exigindo confidencialidade do tráfego e ocultação dos endereços IP privados internos. Qual combinação de protocolo e modo do IPsec atende corretamente a esses requisitos?",
      "options": [
        "AH (protocolo IP 51) em Modo Transporte",
        "ESP (protocolo IP 50) em Modo Túnel com NAT-T (UDP 4500)",
        "AH em Modo Túnel sem IKE",
        "DNSSEC sobre UDP 53",
        "SPF com qualificador +all"
      ],
      "explanation": "Apenas ESP oferece confidencialidade (criptografia); o Modo Túnel encapsula o pacote IP original inteiro ocultando IPs privados internos, e o NAT-T (UDP 4500) permite atravessar NAT."
    },
    "netmail-fgv-2": {
      "question": "Após contratar três novas plataformas SaaS de envio de e-mail transacional e adicioná-las com `include:` no registro SPF do domínio principal, mensagens legítimas passaram a falhar com `PermError` nos servidores receptores. Qual limite técnico da RFC 7208 foi violado?",
      "options": [
        "Limite máximo de 10 consultas DNS (DNS lookups) aninhadas por avaliação SPF",
        "Limite máximo de 256 bits de chave no DKIM",
        "Expiração obrigatória de 5 minutos no registro DMARC",
        "Proibição de usar IPv4 no registro SPF",
        "Incompatibilidade entre SPF e TLS"
      ],
      "explanation": "A RFC 7208 impõe limite rígido de 10 lookups DNS durante a avaliação de um registro SPF; excedê-lo gera PermError."
    },
    "netmail-fgv-3": {
      "question": "Um atacante enviou um e-mail passando na verificação SPF usando seu próprio domínio malicioso no envelope `MAIL FROM`, mas falsificando o cabeçalho `From:` visível ao usuário como se fosse da diretoria da empresa. Qual protocolo publicado no DNS exige alinhamento entre o domínio do `From:` e os domínios autenticados por SPF/DKIM, instruindo a rejeição?",
      "options": [
        "DMARC com política `p=reject`",
        "DNSSEC com registro NSEC3",
        "IPsec AH em modo transporte",
        "DoT na porta TCP 853",
        "ARP Spoofing"
      ],
      "explanation": "O DMARC verifica o alinhamento entre o domínio do cabeçalho `From:` visível e o domínio autenticado por SPF ou DKIM, aplicando `p=quarantine` ou `p=reject`."
    },
    "netmail-fgv-4": {
      "question": "Ao rotacionar a chave KSK do DNSSEC de uma zona institucional sem atualizar o hash correspondente na zona pai, todos os resolvedores validadores passaram a retornar `SERVFAIL` para o domínio. Qual registro na zona pai mantém a cadeia de confiança DNSSEC?",
      "options": [
        "DS (Delegation Signer)",
        "MX (Mail Exchanger)",
        "PTR (Pointer)",
        "CNAME",
        "TXT de DMARC"
      ],
      "explanation": "O registro DS (Delegation Signer) na zona pai armazena o digest da KSK da zona filha, formando a cadeia de confiança do DNSSEC."
    },
    "netmail-fgv-5": {
      "question": "Uma organização deseja impedir que interceptadores passivos na rede Wi-Fi pública consigam visualizar quais nomes de domínio os colaboradores estão consultando ao navegar. Qual protocolo atende a esse objetivo de confidencialidade das consultas DNS?",
      "options": [
        "DNSSEC com RRSIG",
        "DoT (DNS over TLS, TCP 853) ou DoH (DNS over HTTPS, TCP 443)",
        "SPF com `-all`",
        "DKIM com seletor rotativo",
        "ICMP Timestamp"
      ],
      "explanation": "DNSSEC assina respostas (integridade/autenticidade), mas trafega em texto claro; a criptografia do canal de consulta DNS é feita por DoT (TCP 853) ou DoH (TCP 443)."
    },
    "netmail-ceb-1": {
      "question": "(Inédita — Cebraspe) No conjunto de protocolos IPsec, o Authentication Header (AH) garante confidencialidade ao criptografar todo o payload do pacote IP.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. AH (protocolo IP 51) fornece autenticidade, integridade e anti-replay, mas NÃO criptografa dados; confidencialidade é provida pelo ESP (IP 50)."
    },
    "netmail-ceb-2": {
      "question": "(Inédita — Cebraspe) No IPsec, o Modo Túnel encapsula o pacote IP original inteiro dentro de um novo cabeçalho IP, sendo o modo padrão para VPNs site-to-site entre gateways.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. O Modo Túnel protege inclusive o cabeçalho IP interno original, ocultando a topologia interna."
    },
    "netmail-ceb-3": {
      "question": "(Inédita — Cebraspe) A implantação do DNSSEC criptografa todas as consultas e respostas DNS entre o cliente e o servidor autoritativo, garantindo sigilo contra análise de tráfego.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. DNSSEC garante autenticidade e integridade via assinaturas digitais (RRSIG), sem criptografar consultas; privacidade exige DoT ou DoH."
    },
    "netmail-ceb-4": {
      "question": "(Inédita — Cebraspe) O protocolo SPF (Sender Policy Framework) valida se o IP de origem está autorizado pelo domínio informado no envelope SMTP (MAIL FROM), mas não garante que o corpo da mensagem não foi alterado em trânsito.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. SPF verifica apenas autorização de IP de envio no envelope SMTP; integridade de corpo e cabeçalhos assinados é papel do DKIM."
    },
    "netmail-ceb-5": {
      "question": "(Inédita — Cebraspe) O protocolo DKIM realiza a criptografia completa do corpo do e-mail com a chave pública do destinatário para impedir que servidores intermediários leiam a mensagem.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. DKIM realiza assinatura digital (com a chave privada do domínio remetente, verificada pela chave pública no DNS) para integridade e autenticidade, não criptografia de sigilo."
    },
    "netmail-ceb-6": {
      "question": "(Inédita — Cebraspe) A política DMARC `p=none` permite monitorar falhas de autenticação por meio de relatórios agregados (`rua=`) sem bloquear ou mover mensagens legítimas para a caixa de spam durante a fase de implantação.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Iniciar com `p=none` permite auditar todos os remetentes legítimos via relatórios XML (`rua=`) antes de endurecer para `quarantine` e `reject`."
    },
    "netmail-ceb-7": {
      "question": "(Inédita — Cebraspe) O protocolo IKEv2 utiliza a porta UDP 500 (e UDP 4500 quando há NAT Traversal) para negociar Security Associations (SAs) e trocar chaves em túneis IPsec.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. IKE/IKEv2 negocia as SAs inicialmente na UDP 500 e comuta para UDP 4500 quando detecta NAT (NAT-T)."
    },
    "netmail-ceb-8": {
      "question": "(Inédita — Cebraspe) No DNSSEC, o registro NSEC3 provê prova autenticada de inexistência de um nome de domínio enquanto dificulta a enumeração direta dos registros da zona (zone walking).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. NSEC3 utiliza hashes dos nomes em cadeia para provar inexistência sem expor em texto claro todos os subdomínios como ocorria no NSEC."
    },
    "netmail-ceb-9": {
      "question": "(Inédita — Cebraspe) O protocolo AH do IPsec funciona nativamente através de dispositivos NAT sem necessidade de encapsulamento adicional, pois não autentica o cabeçalho IP externo.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. O AH autentica campos imutáveis do cabeçalho IP externo (incluindo IP de origem/destino); quando o NAT reescreve o IP, a verificação de integridade do AH falha."
    },
    "netmail-ceb-10": {
      "question": "(Inédita — Cebraspe) Um registro SPF que ultrapasse o limite de 10 consultas DNS (lookups) aninhadas durante sua avaliação resulta em erro permanente (PermError).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. A RFC 7208 estabelece o teto de 10 mecanismos/modificadores que geram consultas DNS para evitar ataques de amplificação contra resolvedores."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Por que o SPF sozinho não impede que um atacante falsifique o endereço que aparece no campo 'De:' (From) do cliente de e-mail?",
      "strongAnswerHint": "O SPF valida apenas o domínio do envelope (MAIL FROM / Return-Path), que fica oculto ao usuário; o DMARC é quem exige que esse domínio (ou o domínio da assinatura DKIM) esteja alinhado ao cabeçalho From: visível."
    },
    {
      "prompt": "Qual a diferença entre DNSSEC, DoT e DoH?",
      "strongAnswerHint": "DNSSEC assina respostas para garantir integridade e autenticidade; DoT (porta 853) e DoH (HTTPS/443) criptografam o canal de transporte entre cliente e resolvedor para garantir privacidade."
    }
  ],
  "furtherReadingNotes": [
    "Especificação oficial do DMARC, alinhamento SPF/DKIM e relatórios RUA/RUF.",
    "Guia visual sobre RRSIG, DNSKEY, DS e cadeia de confiança até a raiz."
  ],
  "theory": [
    {
      "title": "1. IPsec (AH, ESP, IKEv2 e Modos Transporte vs Túnel)",
      "summary": "Suíte de protocolos da Camada 3 (Rede) que provê autenticação, integridade e confidencialidade para pacotes IP em VPNs site-to-site ou host-to-host.",
      "keyPoints": [
        "AH (Authentication Header — Protocolo IP 51): garante autenticidade, integridade (inclusive do cabeçalho IP externo) e anti-replay, mas NÃO criptografa dados e quebra com NAT.",
        "ESP (Encapsulating Security Payload — Protocolo IP 50): provê confidencialidade (criptografia), integridade, autenticidade e anti-replay; compatível com NAT via NAT-T (UDP 4500).",
        "Modo Transporte (protege apenas o payload L4+, mantendo IP original) vs Modo Túnel (encapsula e protege o pacote IP inteiro dentro de um novo cabeçalho IP — padrão em VPNs).",
        "IKE / IKEv2 (UDP 500 / 4500): negocia associações de segurança (SAs) e troca chaves via Diffie-Hellman."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'O protocolo AH do IPsec garante confidencialidade ao criptografar o payload do pacote IP' -> ERRADO! AH NÃO criptografa; apenas ESP oferece confidencialidade."
      ]
    },
    {
      "title": "2. DNSSEC (Domain Name System Security Extensions)",
      "summary": "Extensão do DNS que adiciona assinaturas digitais criptográficas aos registros de zona para garantir autenticidade da origem e integridade das respostas contra DNS Poisoning/Spoofing.",
      "keyPoints": [
        "Registros principais: RRSIG (assinatura do conjunto de registros), DNSKEY (chaves públicas ZSK e KSK), DS (Delegation Signer, hash da KSK publicado na zona pai para formar cadeia de confiança) e NSEC/NSEC3 (prova autenticada de inexistência).",
        "NÃO criptografa consultas nem respostas DNS — todo o tráfego continua legível na rede.",
        "Para confidencialidade/privacidade das consultas DNS, utilizam-se DoT (DNS over TLS — TCP 853) ou DoH (DNS over HTTPS — TCP 443)."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'O DNSSEC criptografa as consultas DNS impedindo que provedores vejam os sites acessados' -> ERRADO! DNSSEC garante apenas autenticidade e integridade por assinatura digital; privacidade exige DoT ou DoH."
      ]
    },
    {
      "title": "3. SPF (Sender Policy Framework)",
      "summary": "Mecanismo anti-spoofing publicado em registro TXT no DNS do domínio remetente, listando quais endereços IP ou servidores estão autorizados a enviar e-mails em seu nome.",
      "keyPoints": [
        "Valida o domínio do envelope SMTP (Return-Path / MAIL FROM), NÃO o cabeçalho From: exibido ao usuário.",
        "Mecanismos: ip4, ip6, a, mx, include; qualificadores: -all (HardFail), ~all (SoftFail), ?all (Neutral).",
        "Limite técnico rígido (RFC 7208): máximo de 10 consultas DNS (lookups) aninhadas por avaliação; exceder gera PermError."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'O SPF garante que o conteúdo do e-mail não foi alterado durante o trânsito' -> ERRADO! SPF apenas valida se o IP de origem está autorizado pelo domínio do envelope; integridade da mensagem é papel do DKIM."
      ]
    },
    {
      "title": "4. DKIM (DomainKeys Identified Mail)",
      "summary": "Protocolo de autenticação e integridade de e-mail que assina criptograficamente cabeçalhos selecionados e o corpo da mensagem com a chave privada do domínio remetente.",
      "keyPoints": [
        "O servidor de envio insere o cabeçalho `DKIM-Signature` contendo o seletor (`s=`), domínio (`d=`) e assinatura.",
        "O servidor receptor busca a chave pública no DNS em `<seletor>._domainkey.<domínio>` (registro TXT) e valida a assinatura.",
        "Sobrevive ao encaminhamento (forwarding) de e-mails, desde que o corpo e os cabeçalhos assinados não sejam modificados."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'O DKIM criptografa todo o corpo do e-mail para que apenas o destinatário possa lê-lo' -> ERRADO! DKIM assina digitalmente (autenticidade e integridade), não criptografa para sigilo (isso seria S/MIME ou PGP)."
      ]
    },
    {
      "title": "5. DMARC (Domain-based Message Authentication, Reporting & Conformance)",
      "summary": "Política publicada em registro TXT (`_dmarc.<domínio>`) que exige alinhamento entre o domínio do cabeçalho `From:` visível ao usuário e os domínios validados por SPF e/ou DKIM, instruindo o receptor sobre o que fazer com falhas.",
      "keyPoints": [
        "Alinhamento (`aspf=r/s`, `adkim=r/s`): impede que um atacante passe no SPF usando seu próprio domínio no `MAIL FROM` enquanto falsifica o `From:` da vítima.",
        "Políticas (`p=`): `none` (apenas monitora), `quarantine` (move para spam) e `reject` (rejeita na recepção SMTP).",
        "Relatórios: `rua=` (agregados diários em XML) e `ruf=` (forenses por falha individual)."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'Basta configurar SPF e DKIM para bloquear automaticamente e-mails falsificados no cabeçalho From:' -> ERRADO! Sem DMARC com política `p=quarantine` ou `p=reject` e alinhamento, não há verificação de alinhamento com o `From:`."
      ]
    }
  ]
};
