import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "TOR (Anonimato Multi-Salto) vs VPN (Túnel Único)",
      "strengths": "TOR distribui confiança por 3 nós independentes; VPN oferece alta velocidade e suporte UDP completo.",
      "weaknesses": "TOR tem alta latência e sofre correlação se Guard e Exit forem observados; VPN centraliza confiança no provedor da VPN.",
      "bestFor": "TOR para anonimato forte; VPN IPsec/WireGuard para acesso corporativo cifrado."
    },
    {
      "approach": "Traffic Shaping vs Traffic Policing",
      "strengths": "Shaping evita descartes bruscos preservando fluxos TCP; Policing é simples sem uso de memória de fila.",
      "weaknesses": "Shaping adiciona latência/jitter em filas; Policing derruba pacotes em rajadas.",
      "bestFor": "Shaping na saída de links corporativos; Policing na borda de entrada de operadoras."
    }
  ],
  "failureModes": [
    {
      "name": "Acesso HTTP Sem TLS pelo Exit Node TOR",
      "symptom": "Exit Node malicioso lê credenciais e injeta scripts no tráfego.",
      "mitigation": "Forçar HTTPS-Only Mode e verificar certificados ponta a ponta."
    },
    {
      "name": "Vazamento de DNS Fora do Proxy TOR",
      "symptom": "Aplicação resolve nomes via DNS local do ISP revelando os domínios acessados.",
      "mitigation": "Usar `socks5h://` (resolução remota pelo proxy TOR)."
    }
  ],
  "codeExample": {
    "title": "Captura Forense Seletiva (tcpdump) & Traffic Shaping (tc) em Linux",
    "summary": "Captura de tráfego PCAP em interface espelhada e limitação por Token Bucket Filter (TBF)."
  },
  "quiz": {
    "tor-fgv-1": {
      "question": "Um usuário acessa um site bancário que erroneamente aceita HTTP em texto claro utilizando o navegador TOR sobre um circuito padrão de 3 saltos (Guard, Middle e Exit). Qual nó do circuito consegue ler em texto claro o conteúdo da página e eventuais credenciais digitadas?",
      "options": [
        "Apenas o Guard Node",
        "Apenas o Middle Relay",
        "O Exit Relay (nó de saída), pois ele remove a última camada de criptografia TOR antes de enviar o pacote HTTP ao destino",
        "Nenhum nó consegue ler, pois o TOR criptografa o tráfego ponta a ponta mesmo em HTTP puro",
        "Apenas o servidor DNS raiz"
      ],
      "explanation": "O Exit Relay descriptografa a última camada do túnel TOR; sem TLS ponta a ponta (HTTPS), o tráfego entre o Exit Node e o servidor destino trafega em claro."
    },
    "tor-fgv-2": {
      "question": "Um administrador conecta um notebook com Wireshark em modo promíscuo a uma porta comum de acesso de um switch Ethernet L2 corporativo, esperando capturar todo o tráfego unicast trocado entre dois servidores ligados a outras portas do mesmo switch. Na prática, ele não enxerga os pacotes entre os servidores porque:",
      "options": [
        "O switch L2 encaminha quadros unicast seletivamente apenas para a porta associada ao endereço MAC de destino, exigindo configuração de porta SPAN/Mirror ou TAP físico",
        "O Wireshark só funciona sobre redes sem fio Wi-Fi",
        "O protocolo TCP bloqueia placas em modo promíscuo",
        "Switches L2 operam exclusivamente por broadcast para todos os quadros unicast",
        "O endereço IPv6 impede a leitura de quadros Ethernet"
      ],
      "explanation": "Diferente de um hub (que replica tudo para todas as portas), um switch L2 isola domínios de colisão e envia unicast apenas à porta destino, exigindo SPAN/TAP para monitoramento."
    },
    "tor-fgv-3": {
      "question": "Na gestão de qualidade de serviço (QoS) de um link WAN, o engenheiro precisa suavizar rajadas de tráfego sem descartar imediatamente os pacotes excedentes, aceitando pequeno atraso em fila antes de transmiti-los. O mecanismo adequado é:",
      "options": [
        "Traffic Policing",
        "Traffic Shaping (ex.: Token Bucket com buffer)",
        "ARP Spoofing",
        "DNSSEC",
        "Split Horizon"
      ],
      "explanation": "Traffic Shaping enfileira (bufferiza) e atrasa pacotes excedentes para moldar o tráfego; Traffic Policing descarta imediatamente."
    },
    "tor-fgv-4": {
      "question": "Ao acessar um serviço oculto `.onion` na rede TOR, a conexão entre o cliente e o servidor oculto ocorre por meio de Pontos de Introdução e um Ponto de Encontro (Rendezvous Point). Sobre esse fluxo, é correto afirmar que:",
      "options": [
        "Todo o tráfego permanece dentro da rede TOR com criptografia ponta a ponta, sem utilizar Exit Relay",
        "O tráfego sai obrigatoriamente por um Exit Relay público na Internet aberta",
        "O IP real do servidor `.onion` é divulgado em registros DNS A públicos",
        "O protocolo utiliza exclusivamente UDP na porta 53",
        "O Guard Node lê as chaves privadas Ed25519 do servidor"
      ],
      "explanation": "Serviços Onion operam integralmente dentro da rede TOR sem sair para a Internet aberta por Exit Nodes."
    },
    "tor-fgv-5": {
      "question": "Qual combinação de protocolos protege respectivamente a integridade/autenticidade de zonas DNS contra Cache Poisoning e a autenticidade de remetentes de e-mail contra phishing de domínio?",
      "options": [
        "WEP e POP3",
        "DNSSEC e a tríade SPF, DKIM e DMARC",
        "ARP e Telnet",
        "HTTP e FTP",
        "NAT e RIP"
      ],
      "explanation": "DNSSEC assina registros DNS contra envenenamento de cache; SPF, DKIM e DMARC protegem domínios de e-mail contra spoofing."
    },
    "tor-ceb-1": {
      "question": "[CEBRASPE] Em um circuito padrão de três saltos da rede TOR, o Guard Node (nó de entrada) conhece o endereço IP de origem do cliente, mas não conhece o servidor de destino final.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. O Guard Node vê a origem, o Middle não vê nenhuma ponta e o Exit vê apenas o destino final."
    },
    "tor-ceb-2": {
      "question": "[CEBRASPE] O Middle Relay de um circuito TOR tem visibilidade simultânea do endereço IP real do cliente e do endereço IP do servidor de destino.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O Middle Relay conhece apenas os IPs do Guard anterior e do Exit seguinte."
    },
    "tor-ceb-3": {
      "question": "[CEBRASPE] Mesmo utilizando a rede TOR, o anonimato do usuário pode ser comprometido por ataques de correlação temporal de tráfego caso um adversário observe simultaneamente o nó de entrada (Guard) e o nó de saída (Exit).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. A correlação de tempo e volume entre entrada e saída é a limitação clássica de redes de baixa latência como o TOR."
    },
    "tor-ceb-4": {
      "question": "[CEBRASPE] O uso de proxy SOCKS5 local sem resolução remota de nomes (`socks5://` em vez de `socks5h://`) pode causar vazamento de DNS para o provedor de Internet do usuário.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Se o cliente resolver DNS localmente antes de enviar ao proxy TOR, o ISP enxergará os domínios consultados."
    },
    "tor-ceb-5": {
      "question": "[CEBRASPE] O protocolo DNSSEC garante a confidencialidade dos nomes consultados cifrando todas as requisições DNS contra interceptação passiva.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. DNSSEC garante autenticidade e integridade via assinaturas digitais, NÃO confidencialidade (quem cifra consultas é DoT/DoH)."
    },
    "tor-ceb-6": {
      "question": "[CEBRASPE] Em redes sem fio corporativas, o padrão IEEE 802.1X utiliza EAP (Extensible Authentication Protocol) integrado a um servidor de autenticação (como RADIUS) para autenticar dispositivos/usuários por credenciais individuais.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. WPA2/WPA3-Enterprise combinam 802.1X/EAP/RADIUS para eliminar senhas pré-compartilhadas únicas."
    },
    "tor-ceb-7": {
      "question": "[CEBRASPE] O protocolo Traffic Shaping descarta imediatamente todos os pacotes que excedem a taxa configurada, sem utilizar filas ou buffers.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Descarte imediato sem fila é Traffic Policing; Traffic Shaping usa buffer/fila para atrasar e suavizar o tráfego."
    },
    "tor-ceb-8": {
      "question": "[CEBRASPE] Um TAP de rede físico ou uma porta SPAN em um switch permite que um sniffer ou IDS monitore cópias do tráfego em trânsito sem interferir no caminho principal.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Ambos entregam cópia passiva (out-of-band) para análise por sniffers/IDS/NDR."
    },
    "tor-ceb-9": {
      "question": "[CEBRASPE] No protocolo IPsec, o cabeçalho AH (Authentication Header) provê confidencialidade por criptografia simétrica do payload, enquanto o ESP oferece apenas autenticação.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. É o oposto: AH provê apenas autenticidade/integridade (sem cifragem); ESP provê confidencialidade (cifragem) e pode prover autenticidade/integridade."
    },
    "tor-ceb-10": {
      "question": "[CEBRASPE] A rede TOR transporta nativamente qualquer datagrama UDP bruto sem encapsulamento, não necessitando de fluxos TCP.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. A rede TOR tradicional transporta exclusivamente fluxos TCP (via SOCKS); tráfego UDP não passa nativamente."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Explique a diferença entre acesso à Web aberta via TOR e acesso a um serviço `.onion`, e por que HTTPS continua essencial no TOR.",
      "strongAnswerHint": "Web aberta usa 3 saltos terminando em Exit Node (que vê tráfego HTTP se não houver TLS); `.onion` usa Rendezvous Point em 6 saltos 100% dentro da rede TOR com cifragem E2E."
    }
  ],
  "furtherReadingNotes": [
    "Especificações oficiais de circuitos, células e Onion Services v3."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "Enquanto a criptografia tradicional (como TLS) oculta o conteúdo da mensagem mas expõe os endereços IP de origem e destino nos cabeçalhos de rede, as Redes de Anonimato (TOR) resolvem o problema de ocultar quem está se comunicando com quem (anonimato de metadados e localização), e os mecanismos de monitoramento/QoS (Sniffers e Traffic Shaping) resolvem a visibilidade forense e o controle de tráfego.",
      "keyPoints": [
        "TLS vs TOR: TLS protege confidencialidade/integridade do payload entre A e B, mas o ISP e roteadores veem que A falou com B. A rede TOR desacopla origem e destino por múltiplos saltos voluntários criptografados em camadas.",
        "Sniffers & Traffic Shaping: Sniffers capturam tráfego bruto (PCAP) para diagnóstico e investigação pericial; Traffic Shaping modela e suaviza rajadas de banda para garantir QoS."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: Redes TOR, Serviços .onion, Sniffers & Traffic Shaping",
      "summary": "Construção de circuitos em 3 saltos com cifragem telescópica, funcionamento de Hidden Services e operação de captura/controle de tráfego.",
      "keyPoints": [
        "Redes TOR (The Onion Router — Roteamento Cebola): opera sobre TCP (cliente local expõe proxy SOCKS5 na porta 9050/9150; NÃO transporta UDP arbitrário diretamente). O cliente consulta Directory Authorities para obter a lista de relays e constrói um circuito de 3 saltos negociando chaves efêmeras (telescoping) via TLS.",
        "Papel dos 3 Saltos no Circuito Padrão: (1) Entry / Guard Relay: conhece o IP real do cliente, mas não o destino final (mantido por meses para reduzir risco de ataque); (2) Middle Relay: conhece apenas o Guard anterior e o Exit seguinte (cego às duas pontas); (3) Exit Relay: descasca a última camada de cifragem TOR e envia o tráfego ao servidor destino na Internet aberta (conhece o destino, mas não o IP do cliente). Cada salto usa uma chave simétrica distinta: `K3(K2(K1(dados)))`.",
        "Serviços Ocultos / Onion Services (`.onion` v3): permitem hospedar servidores sem revelar o IP real do servidor nem do cliente, usando chaves Ed25519 (endereços `.onion` de 56 caracteres). O serviço escolhe Introduction Points e encontra o cliente em um Rendezvous Point escolhido pelo cliente — formando circuito de 6 saltos ponta a ponta dentro da rede TOR, SEM passar por nenhum Exit Relay.",
        "Sniffers (Wireshark, tcpdump): colocam a placa de rede em modo promíscuo (ou monitor em Wi-Fi) para capturar quadros completos (cabeçalhos L2–L7 + payload). Em redes cabeadas com switches L2 (que isolam unicast por tabela MAC), o sniffer na porta comum enxerga apenas broadcasts e seu próprio tráfego — exigindo espelhamento de porta (SPAN/Mirror) ou TAP físico para capturar tráfego de terceiros.",
        "Traffic Shaping vs Traffic Policing (QoS): Traffic Shaping armazena pacotes excedentes em buffer/fila (Token Bucket / Leaky Bucket) atrasando-os para suavizar a taxa de transmissão (evita descarte imediato, aumenta latência/jitter); Traffic Policing descarta imediatamente (ou remarca DSCP) pacotes acima da taxa contratada.",
        "Síntese de Segurança em Redes (Edital ANPD): IPsec (AH autentica; ESP cifra+autentica; modos Transporte vs Túnel; IKE UDP 500/4500); DNSSEC (assina registros DNS com RRSIG/DNSKEY contra Cache Poisoning — garante integridade/autenticidade, NÃO confidencialidade); E-mail (SPF autoriza IPs no DNS; DKIM assina cabeçalhos/corpo; DMARC define política `none/quarantine/reject` e alinhamento); Wi-Fi (WEP RC4 quebrado -> WPA TKIP obsoleto -> WPA2 AES-CCMP -> WPA3 SAE resistente a dicionário offline; corporativo usa 802.1X/EAP + RADIUS)."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'Na rede TOR, a criptografia em camadas protege integralmente o tráfego até o servidor de destino mesmo quando o usuário acessa um site HTTP comum sem TLS, impedindo que o Exit Node leia o conteúdo.' -> ERRADO! O Exit Relay remove a última camada de cifragem TOR; se o destino for HTTP em claro, o Exit Node consegue ler e até modificar o conteúdo. Por isso HTTPS é essencial também no TOR.",
        "INVERTIDA DE BANCA: 'Serviços ocultos `.onion` dependem obrigatoriamente de um Exit Relay público para encaminhar pacotes do cliente até o servidor oculto.' -> ERRADO! O tráfego para `.onion` permanece 100% dentro da rede TOR via Introduction e Rendezvous Points, sem usar Exit Relay.",
        "INVERTIDA DE BANCA: 'Um sniffer conectado a uma porta comum de um switch L2 moderno captura automaticamente todo o tráfego unicast entre todos os demais hosts da VLAN apenas ativando o modo promíscuo.' -> ERRADO! Switches encaminham quadros unicast apenas para a porta do MAC destino; captura global exige porta SPAN/Mirror, TAP físico ou ataque ativo (ARP Spoofing)."
      ]
    },
    {
      "title": "3. Limitações, Ataques à Rede TOR & Contramedidas",
      "summary": "O que o TOR NÃO protege e como ocorre a desanonimização em investigações.",
      "keyPoints": [
        "Ataque de Correlação Temporal (End-to-End Timing/Traffic Correlation): se um adversário global (ou órgão com escuta) observar simultaneamente o tráfego entrando no Guard Node e saindo do Exit Node, pode correlacionar padrões de tempo e volume para vincular cliente e destino.",
        "Malicious Exit Nodes: nós de saída maliciosos fazem downgrade SSLstrip se o usuário acessar HTTP sem HSTS/HTTPS-Only.",
        "Erros de OpSec do usuário (Browser Fingerprinting, logins pessoais, plugins, vazamento de DNS fora do SOCKS5) comprometem o anonimato sem quebrar a matemática do TOR."
      ]
    }
  ]
};
