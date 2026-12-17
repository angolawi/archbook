import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'HTTP em claro',
      title: 'HTTP em texto claro expõe tokens e payloads a todo roteador no caminho',
      summary: [
        'Um cliente mobile chama http://api.bank.io por Wi-Fi de cafeteria e roteadores de ISP — cabeçalhos, cookies e JSON trafegam em ASCII puro.',
        'Qualquer roteador intermediário ou atacante MITM pode roubar o Bearer token, sequestrar a sessão ou alterar silenciosamente o valor do pagamento.'
      ],
      callout: {
        label: 'Zero confidencialidade ou integridade',
        text: 'Sem TLS, a rede não oferece criptografia nem detecção de adulteração — até um sniffer passivo captura credenciais ativas na hora.'
      },
      metrics: {
        handshake: { label: 'CUSTO HANDSHAKE', value: '0 RTT (HTTP)' },
        transit: { label: 'DADOS EM TRÂNSITO', value: 'Texto claro!' },
        'caller-auth': { label: 'AUTH SERVIDOR', value: 'Nenhuma' },
        'security-result': { label: 'RESULTADO AMEAÇA', value: 'Interceptado!' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: 'envia Bearer', bottomPill: 'http:// :80' },
        wifi: { label: 'Wi-Fi\nPúblico', badge: 'MITM Espia!', bottomPill: 'lê e adultera' },
        api: { label: 'API\nPagamentos', badge: 'sem TLS!', bottomPill: 'HTTP em claro' },
        'wire-card': {
          label: 'Capturado na Rede (HTTP)',
          cardLines: [
            'POST http://api.bank.io/pay',
            'Authorization: Bearer eyJhbG...',
            'amount: 500 → adulterado: 5000!'
          ]
        }
      },
      edges: {
        'c-wifi': 'texto claro',
        'wifi-api': 'adulterado!'
      }
    },
    2: {
      shortLabel: 'TLS 1.3 1-RTT',
      title: 'TLS 1.3 estabelece túnel AEAD com Forward Secrecy em apenas 1 RTT',
      summary: [
        'No TLS 1.3, o cliente já envia ClientHello junto com sua chave efêmera ECDHE; o servidor responde com ServerHello, certificado e Finished em uma única ida e volta.',
        'Todo o tráfego fica protegido por criptografia autenticada (AES-GCM ou ChaCha20-Poly1305) com Perfect Forward Secrecy — cortando a latência de handshake pela metade frente ao TLS 1.2 (2 RTT).'
      ],
      callout: {
        label: 'Por que Forward Secrecy importa',
        text: 'Chaves efêmeras ECDHE são descartadas ao fim de cada conexão — mesmo que a chave privada do servidor vaze anos depois, o tráfego gravado segue indecifrável.'
      },
      changes: [
        'Upgrade de http:// → https:// com TLS 1.3 (handshake 1-RTT)',
        'Criptografia AEAD (AES-GCM / ChaCha20) + ECDHE Forward Secrecy',
        'Visibilidade do MITM no Wi-Fi: payload completo → texto cifrado opaco'
      ],
      metrics: {
        handshake: { label: 'CUSTO HANDSHAKE', value: '1 RTT (TLS 1.3)' },
        transit: { label: 'DADOS EM TRÂNSITO', value: 'Cifrado AEAD' },
        'caller-auth': { label: 'FORWARD SECRECY', value: 'ECDHE (PFS)' },
        'security-result': { label: 'RESULTADO AMEAÇA', value: 'Bloqueado ✓' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: '1-RTT ECDHE', bottomPill: 'https:// :443' },
        wifi: { label: 'Wi-Fi\nPúblico', badge: 'vê só cifrado', bottomPill: 'roteador cego' },
        api: { label: 'API\nPagamentos', badge: 'TLS 1.3 ✓', bottomPill: 'AEAD + PFS' },
        'hs-card': {
          label: 'Handshake TLS 1.3 (1-RTT)',
          cardLines: [
            '1. ClientHello + chave ECDHE →',
            '2. ← ServerHello + Cert + Finished',
            'Túnel AEAD cifrado pronto (1 RTT!)'
          ]
        }
      },
      edges: {
        'c-wifi': 'AES-GCM',
        'wifi-api': 'cifrado'
      }
    },
    3: {
      shortLabel: 'Cadeia X.509',
      title: 'Como o cliente confia na chave do servidor: cadeia de certificados X.509',
      summary: [
        'Criptografar não adianta se você cifra para a chave de um atacante. No handshake, o servidor envia uma cadeia X.509 assinada do certificado Folha até uma CA Intermediária e uma CA Raiz pré-instalada.',
        'O cliente valida cada assinatura criptográfica, confere se o hostname bate com o campo SAN (api.bank.io) e garante que o certificado não expirou (notAfter).'
      ],
      callout: {
        label: 'Nunca desabilite validação de hostname',
        text: 'Instalar um "TrustAllCerts" em Java ou usar curl -k destrói a autenticação do TLS — um MITM ativo pode apresentar qualquer cert autoassinado e ler tudo.'
      },
      changes: [
        'Validação da cadeia X.509: Folha → CA Intermediária → CA Raiz',
        'Checagem estrita de SAN (api.bank.io) + validade notAfter'
      ],
      metrics: {
        handshake: { label: 'SAN FOLHA', value: 'api.bank.io ✓' },
        transit: { label: 'CADEIA X.509', value: 'Folha → Int → Raiz' },
        'caller-auth': { label: 'ÂNCORA CONFIANÇA', value: 'Trust Store SO' },
        'security-result': { label: 'FALSIFICAÇÃO', value: 'Bloqueado ✓' }
      },
      nodes: {
        client: { label: 'App\nMobile', badge: 'valida SAN + exp', bottomPill: 'trust store SO' },
        'leaf-cert': { label: 'Cert Folha\n(SAN)', badge: 'api.bank.io', bottomPill: 'notAfter ok' },
        'inter-ca': { label: 'CA\nIntermed.', badge: 'assina Folha ✓', bottomPill: 'emissor online' },
        'root-ca': { label: 'CA Raiz\nConfiável', badge: 'âncora offline', bottomPill: 'pré-instalada' }
      },
      edges: {
        'leaf-inter': 'assinado por',
        'c-root': 'fixada no trust store do SO ✓'
      }
    },
    4: {
      shortLabel: 'Borda vs Re-enc',
      title: 'Onde o TLS termina? Terminação na borda vs Re-criptografia ponta a ponta',
      summary: [
        'Na Terminação na Borda, o Load Balancer / WAF descriptografa o HTTPS e envia HTTP em claro dentro da VPC — facilitando gestão de certs e inspeção L7, mas expondo o tráfego interno a movimentação lateral.',
        'Na Re-criptografia Ponta a Ponta, o Load Balancer abre um segundo túnel TLS até cada pod Spring Boot, eliminando sniffing interno com baixo custo de CPU.'
      ],
      callout: {
        label: 'Defesa em profundidade',
        text: 'PCI-DSS, HIPAA e arquiteturas zero-trust proíbem saltos internos em texto claro — sempre re-criptografe do gateway de borda até os pods em domínios sensíveis.'
      },
      changes: [
        'Caminho A (Borda): TLS para no LB → HTTP :8080 na VPC',
        'Caminho B (Re-criptografia): segundo salto TLS 1.3 até o Pod B :8443'
      ],
      metrics: {
        handshake: { label: 'TERM. BORDA', value: '1 salto · VPC claro' },
        transit: { label: 'RE-CRIPTOGR.', value: 'TLS ponta a ponta' },
        'caller-auth': { label: 'WAF / L7', value: 'Funciona em ambos' },
        'security-result': { label: 'SNIFFING VPC', value: 'Fechado no Pod B' }
      },
      nodes: {
        client: { label: 'Browser\nCliente', badge: 'HTTPS :443', bottomPill: 'internet pública' },
        lb: { label: 'LB Borda\n/ WAF', badge: 'inspeção L7', bottomPill: 're-criptografar?' },
        'pod-plain': { label: 'Pod A\n(HTTP)', badge: 'VPC em claro!', bottomPill: 'rápido · exposto' },
        'pod-tls': { label: 'Pod B\n(TLS)', badge: 're-criptogr. ✓', bottomPill: 'TLS e2e' }
      },
      edges: {
        'c-lb': 'TLS 1.3',
        'lb-plain': 'HTTP :8080',
        'lb-tls': 'TLS :8443'
      }
    },
    5: {
      shortLabel: 'Pod invasor',
      title: 'TLS de mão única prova o servidor — NÃO quem está chamando',
      summary: [
        'Imagine que um pod de marketing de baixa confiança seja comprometido por uma vulnerabilidade de dependência e chame a API interna de Pagamentos diretamente via HTTPS.',
        'O TLS de mão única aceita sem hesitar! Como o servidor nunca pediu um certificado de cliente, qualquer workload na VPC completa o handshake e invoca endpoints internos.'
      ],
      callout: {
        label: 'Perímetro plano de VPC falha',
        text: 'TLS de mão única criptografa o tubo, mas deixa a autenticação do chamador escancarada — movimentação lateral no Kubernetes ignora totalmente firewalls de borda.'
      },
      changes: [
        'Pod Invasor comprometido chama a API de Pagamentos direto',
        'TLS de mão única aceita qualquer chamador sem validar identidade'
      ],
      metrics: {
        handshake: { label: 'MODO TLS', value: 'TLS 1 Via' },
        transit: { label: 'DADOS EM TRÂNSITO', value: 'Criptografado' },
        'caller-auth': { label: 'AUTH CHAMADOR', value: 'Nenhuma!' },
        'security-result': { label: 'RESULTADO AMEAÇA', value: 'Invasão Lateral!' }
      },
      nodes: {
        'legit-pod': { label: 'Pod\nCheckout', badge: 'autorizado', bottomPill: 'valida servidor' },
        'rogue-pod': { label: 'Pod\nInvasor', badge: 'comprometido!', bottomPill: 'pod marketing' },
        'pay-api': { label: 'API\nPagamentos', badge: 'só TLS 1 via!', bottomPill: 'sem checar cliente' }
      },
      edges: {
        'legit-pay': 'TLS 1 via ✓',
        'rogue-pay': 'TLS passa! 200 OK'
      }
    },
    6: {
      shortLabel: 'TLS mútuo',
      title: 'TLS Mútuo (mTLS) autentica servidor e chamador na camada TLS',
      summary: [
        'Com Mutual TLS ativo (client-auth: NEED), a API de Pagamentos também exige e valida o certificado X.509 do chamador assinado pela CA interna (SPIFFE / Istio / cert-manager).',
        'O Pod Checkout apresenta sua identidade SPIFFE assinada e conecta normalmente, enquanto o Pod Invasor sem certificado válido é derrubado no handshake TLS antes de um único byte HTTP chegar ao Spring.'
      ],
      callout: {
        label: 'Identidade de serviço zero-trust',
        text: 'O mTLS amarra uma identidade criptográfica (ex.: spiffe://prod/ns/checkout/sa/checkout) à conexão de transporte — sem chaves de API estáticas para vazar.'
      },
      changes: [
        'CA Interna (SPIRE / Istio) emite certificados X.509 de workload',
        'API de Pagamentos impõe client-auth: NEED + validação de SAN',
        'Pod Invasor bloqueado no handshake TLS (bad_certificate)'
      ],
      metrics: {
        handshake: { label: 'MODO TLS', value: 'mTLS (2 Vias)' },
        transit: { label: 'DADOS EM TRÂNSITO', value: 'mTLS Ponta a Ponta' },
        'caller-auth': { label: 'AUTH CHAMADOR', value: 'X.509 Mútuo ✓' },
        'security-result': { label: 'RESULTADO AMEAÇA', value: 'Bloqueado ✓' }
      },
      nodes: {
        'legit-pod': { label: 'Pod\nCheckout', badge: 'cert SPIFFE ✓', bottomPill: 'X.509 cliente' },
        'rogue-pod': { label: 'Pod\nInvasor', badge: 'Alerta TLS 42!', bottomPill: 'sem cert válido' },
        ca: { label: 'CA\nInterna', badge: 'SPIRE / Istio', bottomPill: 'emite X.509' },
        'pay-api': { label: 'API\nPagamentos', badge: 'mTLS NEED ✓', bottomPill: 'valida SAN' }
      },
      edges: {
        'legit-pay': 'mTLS ✓',
        'rogue-pay': 'cert_inválido!'
      }
    },
    7: {
      shortLabel: 'CA vida curta',
      title: 'Automatize certs de 24h e faça hot-reload com Spring SSL Bundles',
      summary: [
        'Certificados anuais renovados manualmente inevitavelmente expiram às 3h da manhã e derrubam o cluster inteiro. CAs automatizadas (cert-manager, SPIRE, Istio) emitem certs de 24h e rotacionam em ~16h.',
        'Os SSL Bundles do Spring Boot 3.2+ observam os arquivos PEM montados e recarregam Tomcat e RestClient em memória — zero reinicializações e raio de impacto mínimo se uma chave vazar.'
      ],
      callout: {
        label: 'TTL curto vence CRL/OCSP',
        text: 'Um certificado de workload de 24 horas limita naturalmente a exposição de chaves vazadas sem depender de listas de revogação (CRLs) frágeis durante incidentes.'
      },
      changes: [
        'Emissão automática de certs 24h + rotação antes de expirar',
        'Spring Boot SSL Bundle reload-on-update: true (0 restarts)'
      ],
      metrics: {
        handshake: { label: 'TTL DO CERT', value: '24 horas' },
        transit: { label: 'ROTAÇÃO', value: 'Auto às 16h' },
        'caller-auth': { label: 'RESTARTS POD', value: '0 (Hot reload)' },
        'security-result': { label: 'QUEDA ÀS 3H', value: 'Eliminada ✓' }
      },
      nodes: {
        ca: { label: 'Auto CA\n(SPIRE)', badge: 'certs TTL 24h', bottomPill: 'rotaciona 16h' },
        agent: { label: 'Agente\nCert', badge: 'grava PEM', bottomPill: 'mount atômico' },
        'pod-1': { label: 'Pod\nSpring 1', badge: 'hot-reload ✓', bottomPill: 'SSL Bundle' },
        'pod-2': { label: 'Pod\nSpring 2', badge: '0 restarts ✓', bottomPill: 'SSL Bundle' }
      },
      edges: {
        'ca-agent': 'assina 24h',
        'agent-p1': 'hot reload',
        'agent-p2': 'hot reload'
      }
    },
    8: {
      shortLabel: 'Reuso sessão',
      title: 'Amortize handshakes TLS com pools HTTP/2 — e proteja replay 0-RTT',
      summary: [
        'Abrir um handshake TCP + mTLS novo em toda chamada entre microsserviços gasta 15–60 ms de RTT e CPU assimétrica por requisição. Pools HTTP/1.1 keep-alive ou HTTP/2 multiplexados amortizam um handshake em milhares de chamadas.',
        'Tickets de sessão TLS 1.3 aceleram reconexões, mas cuidado com dados antecipados 0-RTT: eles não têm proteção contra replay e NUNCA devem ser ativados em POSTs de pagamento não idempotentes!'
      ],
      callout: {
        label: 'Perigo de replay em 0-RTT',
        text: 'Um atacante na rede pode capturar e reenviar um pacote TLS 1.3 0-RTT — só permita 0-RTT em GETs estritamente idempotentes, ou fique no 1-RTT padrão + pool de conexões.'
      },
      changes: [
        'Pool persistente HTTP/2 reutiliza túneis mTLS estabelecidos',
        'Custo TLS por requisição: +45 ms frio → ~1 ms em pool'
      ],
      metrics: {
        handshake: { label: 'CONEXÃO FRIA', value: '+45 ms / req' },
        transit: { label: 'HTTP/2 EM POOL', value: '~1 ms reuso ✓' },
        'caller-auth': { label: 'POST 0-RTT', value: 'Desativado (ok)' },
        'security-result': { label: 'CPU POUPADA', value: '~95% handshake' }
      },
      nodes: {
        caller: { label: 'Serviço\nPedidos', badge: '500 req/s', bottomPill: 'RestClient' },
        pool: { label: 'Pool\nHTTP/2', badge: 'keep-alive ✓', bottomPill: 'reusa mTLS' },
        'cold-api': { label: 'Nova Conn\nPor Req', badge: '+45 ms CPU!', bottomPill: 'handshake cheio' },
        'warm-api': { label: 'Pod API\nEm Pool', badge: '~1 ms reuso ✓', bottomPill: 'sem POST 0-RTT' }
      },
      edges: {
        'pool-cold': 'frio: +45ms',
        'pool-warm': 'pool: 1ms'
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Pratique: teste TLS, mTLS, rotação e cenários reais de ataque',
      summary: [
        'Injete MITM em Wi-Fi Público, movimentação lateral de Pod Invasor ou Expiração de Cert às 3h, e alterne entre HTTP em Claro, TLS na Borda, Re-criptografia e Malha mTLS.',
        'Compare TLS 1.2 (2-RTT) vs TLS 1.3 (1-RTT) e ligue ou desligue a auto-rotação de 24h para ver como cada defesa reage.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Use TLS 1.3 (1-RTT + PFS) em tudo · valide cadeias X.509 + SANs · exija mTLS entre microsserviços · automatize rotação de 24h · faça pool de conexões e bloqueie 0-RTT em POSTs.'
      },
      metrics: {
        handshake: { label: 'CUSTO HANDSHAKE', value: '1 RTT + mTLS' },
        transit: { label: 'DADOS EM TRÂNSITO', value: 'mTLS Ponta a Ponta' },
        'caller-auth': { label: 'AUTH CHAMADOR', value: 'X.509 Mútuo ✓' },
        'security-result': { label: 'RESULTADO AMEAÇA', value: 'Protegido ✓' }
      },
      nodes: {
        'sb-client': { label: 'Cliente\nExterno', badge: 'TLS 1.3 ✓', bottomPill: '1-RTT AEAD' },
        'sb-lb': { label: 'LB de\nBorda', badge: 'gateway mTLS ✓', bottomPill: 'TLS até pods' },
        'sb-pod': { label: 'Pod\nPagamentos', badge: 'mTLS NEED ✓', bottomPill: 'valida SAN' },
        'sb-rogue': { label: 'Pod\nInvasor', badge: 'dormente na VPC', bottomPill: 'pod não confiável' },
        'sb-ca': { label: 'CA do\nCluster', badge: 'Auto-Rotação 24h ✓', bottomPill: 'reload SSL Bundle' }
      },
      edges: {
        'sb-c-lb': 'TLS 1.3',
        'sb-lb-pod': 'mTLS'
      }
    }
  },
  sandbox: {
    hint: 'Altere o modo de transporte, compare TLS 1.2 vs 1.3, ligue/desligue auto-rotação de 24h e injete ameaças reais.',
    controls: {
      transport: {
        label: 'Segurança Transporte',
        options: {
          'http-plain': 'HTTP em Claro',
          'tls-edge-only': 'Só TLS na Borda',
          'tls-reencrypt': 'Re-criptografia TLS (1 Via)',
          'mtls-mesh': 'Malha mTLS (2 Vias)'
        }
      },
      tlsVersion: {
        label: 'Versão TLS',
        options: {
          tls12: 'TLS 1.2 (2-RTT)',
          tls13: 'TLS 1.3 (1-RTT)'
        }
      },
      autoRotation: {
        label: 'Auto-Rotação Cert (24h)'
      },
      threat: {
        label: 'Injetar Ameaça',
        options: {
          none: 'Nenhuma (Saudável)',
          'wifi-mitm': 'MITM em Wi-Fi Público',
          'rogue-pod': 'Pod Invasor na VPC',
          'cert-expiry': 'Expiração Cert às 3h'
        }
      }
    },
    metricLabels: {
      handshake: 'CUSTO HANDSHAKE',
      transit: 'DADOS EM TRÂNSITO',
      'caller-auth': 'AUTH CHAMADOR',
      'security-result': 'RESULTADO AMEAÇA'
    },
    textMap: {
      // Metrics (exact)
      '0 RTT (HTTP)': '0 RTT (HTTP)',
      '1 RTT (Edge)': '1 RTT (Borda)',
      '1 RTT × 2 hops': '1 RTT × 2 saltos',
      '1 RTT + mTLS': '1 RTT + mTLS',
      '2 RTT (TLS 1.2)': '2 RTT (TLS 1.2)',
      '2 RTT × 2 hops': '2 RTT × 2 saltos',
      '2 RTT + mTLS': '2 RTT + mTLS',
      'Plaintext HTTP': 'HTTP em Claro',
      'Edge TLS / VPC Clear': 'TLS Borda / VPC Claro',
      'End-to-End TLS': 'TLS Ponta a Ponta',
      'End-to-End mTLS': 'mTLS Ponta a Ponta',
      None: 'Nenhuma',
      'Server Only (Edge)': 'Só Servidor (Borda)',
      'Server Only (1-Way)': 'Só Servidor (1 Via)',
      'Mutual X.509 ✓': 'X.509 Mútuo ✓',
      'Unencrypted!': 'Sem Criptografia!',
      'Manual Expiry Risk': 'Risco Expiração Manual',
      'Protected ✓': 'Protegido ✓',
      'Intercepted!': 'Interceptado!',
      'Blocked ✓': 'Bloqueado ✓',
      'Lateral Breach!': 'Invasão Lateral!',
      'No Cert (HTTP!)': 'Sem Cert (HTTP!)',
      'Cert Outage!': 'Queda por Cert!',

      // Node labels (exact)
      'External\nClient': 'Cliente\nExterno',
      'Edge\nLB': 'LB de\nBorda',
      'Payments\nPod': 'Pod\nPagamentos',
      'Rogue\nPod': 'Pod\nInvasor',
      'Cluster\nCA': 'CA do\nCluster',

      // Node badges (exact)
      ERR_CERT_EXPIRED: 'CERT EXPIRADO',
      'Token Stolen!': 'Token Roubado!',
      'MITM Blocked ✓': 'MITM Bloqueado ✓',
      'HTTP :80': 'HTTP :80',
      'TLS 1.3 ✓': 'TLS 1.3 ✓',
      'TLS 1.2 ✓': 'TLS 1.2 ✓',
      '502 Cert Expired!': '502 Cert Expirado!',
      'no TLS!': 'sem TLS!',
      'TLS terminates': 'TLS termina aqui',
      're-encrypts ✓': 're-criptografa ✓',
      'mTLS gateway ✓': 'gateway mTLS ✓',
      'TLS Handshake Fail': 'Falha Handshake TLS',
      'Breached! 200 OK': 'Invadido! 200 OK',
      'mTLS Blocked ✓': 'mTLS Bloqueou ✓',
      'mTLS NEED ✓': 'mTLS NEED ✓',
      '1-way TLS': 'TLS 1 via',
      'HTTP :8080': 'HTTP :8080',
      'TLS Alert 42!': 'Alerta TLS 42!',
      'Calls API directly!': 'Chama API direto!',
      'dormant in VPC': 'dormente na VPC',
      'unused (HTTP)': 'sem uso (HTTP)',
      'CERT EXPIRED!': 'CERT EXPIRADO!',
      'Auto-Rotated ✓': 'Auto-Rotacionado ✓',
      '24h Auto-Rotate ✓': 'Auto-Rotação 24h ✓',
      '1y Manual Cert': 'Cert Manual 1 ano',

      // Bottom pills (exact)
      plaintext: 'texto claro',
      '1-RTT AEAD': '1-RTT AEAD',
      '2-RTT AEAD': '2-RTT AEAD',
      'clear hop': 'salto aberto',
      'HTTP to VPC': 'HTTP na VPC',
      'TLS to pods': 'TLS até pods',
      'verifies SAN': 'valida SAN',
      'no client cert': 'sem cert cliente',
      'no valid cert': 'sem cert válido',
      'lateral move!': 'movim. lateral!',
      'untrusted pod': 'pod não confiável',
      'no certs': 'sem certs',
      'SSL Bundle reload': 'reload SSL Bundle',
      '3 AM outage!': 'queda às 3h!',
      'expiry risk': 'risco expirar',

      // Edge labels (exact)
      'expired!': 'expirado!',
      'MITM sniff!': 'MITM espia!',
      HTTP: 'HTTP',
      'TLS 1.3': 'TLS 1.3',
      'TLS 1.2': 'TLS 1.2',
      'HTTP clear': 'HTTP aberto',
      mTLS: 'mTLS',
      'bad_cert!': 'cert_inválido!',
      'breach!': 'invasão!'
    }
  }
};
