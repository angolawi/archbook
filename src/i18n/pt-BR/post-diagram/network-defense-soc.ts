import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "IDS (Fora de Banda) vs IPS (Inline)",
      "strengths": "O IDS analisa cópia de tráfego (SPAN/TAP) sem adicionar latência nem risco de derrubar tráfego legítimo; o IPS bloqueia ataques em tempo real.",
      "weaknesses": "O IDS apenas alerta após o pacote passar; um IPS mal calibrado pode gerar falsos positivos e causar indisponibilidade.",
      "bestFor": "IDS em redes sensíveis a latência ou fase de tuning; IPS na borda contra assinaturas de alta confiança."
    },
    {
      "approach": "Antivírus Tradicional vs EDR vs XDR",
      "strengths": "AV por assinatura consome poucos recursos para malware conhecido; EDR traz visibilidade comportamental de processos e isolamento; XDR correlaciona endpoint, rede, nuvem e e-mail.",
      "weaknesses": "AV falha contra ataques fileless/zero-day; EDR isolado não enxerga identidade ou e-mail; XDR exige maior integração de ecossistema.",
      "bestFor": "EDR em toda frota corporativa e XDR quando há múltiplos vetores (SaaS, nuvem, identidade e endpoints)."
    },
    {
      "approach": "SIEM vs SOAR",
      "strengths": "SIEM centraliza logs para auditoria e correlação; SOAR automatiza enriquecimento e contenção via playbooks, reduzindo drasticamente o MTTR.",
      "weaknesses": "SIEM sem triagem gera fadiga de alertas; playbooks SOAR sem guardrails podem isolar servidores críticos por engano.",
      "bestFor": "SIEM como base de visibilidade e conformidade, acoplado a playbooks SOAR com aprovação humana para ações destrutivas."
    },
    {
      "approach": "VPN Corporativa vs Proxy / Zero Trust",
      "strengths": "VPN cria túnel cifrado L3 confiável para redes internas; Proxy L7 aplica cache, filtro de URL e autenticação granular por aplicação.",
      "weaknesses": "VPN tradicional dá acesso amplo à sub-rede após autenticar (risco de movimento lateral); proxy só media protocolos suportados (HTTP/SOCKS).",
      "bestFor": "VPN site-to-site entre datacenters e acesso remoto segmentado; proxy reverso/ZTNA para publicar aplicações web/API."
    }
  ],
  "failureModes": [
    {
      "name": "Falso Positivo em IPS Bloqueando Tráfego Crítico de Produção",
      "symptom": "Após atualização automática de assinaturas, o IPS classifica payloads JSON legítimos como SQL Injection e derruba o checkout.",
      "mitigation": "Promover novas assinaturas em modo IDS (detecção apenas) por 24–48h antes de ativar bloqueio inline e manter bypass emergencial auditado."
    },
    {
      "name": "SIEM Cego por Falha Silenciosa de Coleta de Logs",
      "symptom": "Um agente de log trava ou o disco de syslog enche; o SOC acha que tudo está calmo enquanto um incidente ocorre sem registro.",
      "mitigation": "Monitorar heartbeat de ingestão por fonte de log no SIEM e disparar alerta automático se o volume cair abruptamente."
    },
    {
      "name": "Dependência Exclusiva de Antivírus em Ataques Fileless",
      "symptom": "Atacante executa PowerShell codificado em memória sem gravar binário em disco; o AV não dispara enquanto credenciais são extraídas.",
      "mitigation": "Substituir ou complementar AV legado por EDR com monitoramento de linha de comando, AMSI e memória."
    }
  ],
  "codeExample": {
    "title": "Playbook SOAR (YAML) & Regra de Correlação SIEM — Contenção Automatizada",
    "summary": "Exemplo declarativo de regra SIEM correlacionando força bruta + execução suspeita no EDR, acionando playbook SOAR com isolamento do host e bloqueio no firewall."
  },
  "quiz": {
    "soc-fgv-1": {
      "question": "Uma instituição financeira implantou um sensor de segurança conectado a uma porta espelhada (SPAN) do switch de núcleo para monitorar todo o tráfego interno sem introduzir latência nas transações Pix. Durante um teste Red Team, o sensor gerou alertas críticos de exploração SMB, porém o tráfego malicioso atingiu o servidor destino normalmente. Esse comportamento ocorreu porque o equipamento conectado em porta SPAN opera como:",
      "options": [
        "NGFW em modo transparente com bloqueio automático",
        "IDS fora de banda (out-of-band), recebendo apenas cópia passiva dos quadros sem capacidade de bloqueio em linha",
        "Proxy reverso de camada 7 com terminação TLS",
        "IPS inline em modo fail-closed",
        "Gateway NAT com tradução de portas PAT"
      ],
      "explanation": "Em porta SPAN/TAP o equipamento recebe apenas uma cópia passiva do tráfego (IDS) e não está no caminho físico dos pacotes para descartá-los; o bloqueio em tempo real exige IPS inline."
    },
    "soc-fgv-2": {
      "question": "Na investigação de um incidente em estação de trabalho de um analista, o SOC constatou que um script PowerShell codificado em Base64 executou diretamente em memória, realizou dump de credenciais do processo LSASS e estabeleceu conexão HTTPS com um servidor externo, sem gravar nenhum arquivo executável (.exe) no disco. Qual tecnologia fornece telemetria contínua de linha de comando, árvore de processos e memória para detectar e isolar remotamente esse endpoint?",
      "options": [
        "Antivírus tradicional baseado exclusivamente em assinaturas de arquivos em disco",
        "Firewall stateless de camada 3",
        "NAT estático na borda",
        "EDR (Endpoint Detection and Response)",
        "Servidor DHCP com reserva por MAC"
      ],
      "explanation": "Ataques fileless evadem assinaturas de disco; o EDR monitora criação de processos, linha de comando, memória e conexões do endpoint, permitindo contenção e isolamento remoto."
    },
    "soc-fgv-3": {
      "question": "Um SOC recebe milhares de alertas diários no SIEM e precisa reduzir o tempo médio de resposta (MTTR) realizando automaticamente o enriquecimento do IP de origem em bases de Threat Intelligence, a abertura de chamado e o bloqueio temporário de sessões comprometidas mediante regras pré-aprovadas. Qual solução desempenha essa orquestração automatizada?",
      "options": [
        "SOAR (Security Orchestration, Automation and Response)",
        "Proxy Forward de cache HTTP",
        "Switch Layer 2 com Spanning Tree",
        "BCP 38 (uRPF)",
        "DNSSEC"
      ],
      "explanation": "O SOAR conecta-se ao SIEM, EDR, IdP e firewalls via APIs para executar playbooks automatizados de enriquecimento e resposta."
    },
    "soc-fgv-4": {
      "question": "Ao publicar uma API REST crítica na Internet, a equipe de arquitetura posicionou um componente na DMZ para realizar terminação TLS, balanceamento de carga, ocultação da topologia interna e inspeção HTTP antes de encaminhar as requisições aos servidores de aplicação. Esse componente atua como:",
      "options": [
        "Proxy Forward",
        "Servidor RADIUS",
        "Sensor IDS passivo",
        "Agente Syslog",
        "Proxy Reverso"
      ],
      "explanation": "O Proxy Reverso fica à frente dos servidores de destino (protegendo e intermediando requisições externas para o backend), enquanto o Proxy Forward intermedia clientes internos rumo à Internet."
    },
    "soc-fgv-5": {
      "question": "Em uma auditoria de conformidade, verificou-se que os servidores de aplicação, bancos de dados e firewalls enviam logs ao SIEM com fusos horários distintos e relógios dessincronizados em até 12 minutos, impossibilitando reconstruir a linha do tempo de um ataque. Qual controle técnico básico corrige a correlação cronológica no SIEM?",
      "options": [
        "Substituir o SIEM por um firewall stateless",
        "Desabilitar logs de autenticação no Active Directory",
        "Sincronizar todos os ativos via NTP (Network Time Protocol) autenticado e padronizar timestamps em UTC",
        "Ativar NAT/PAT nos servidores de banco de dados",
        "Trocar VPN IPsec por HTTP plano"
      ],
      "explanation": "A correlação temporal confiável no SIEM exige sincronização de relógios via NTP e padronização em UTC entre todas as fontes de log."
    },
    "soc-ceb-1": {
      "question": "(Inédita — Cebraspe) Um IDS conectado a uma porta espelhada (SPAN) de um switch é capaz de bloquear em tempo real pacotes maliciosos antes que alcancem o servidor de destino.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. Em porta SPAN/TAP o IDS recebe apenas cópia passiva do tráfego (out-of-band) e não consegue descartar o pacote original; quem bloqueia em linha é o IPS."
    },
    "soc-ceb-2": {
      "question": "(Inédita — Cebraspe) O firewall do tipo Stateful Inspection mantém uma tabela de estado das conexões ativas, permitindo o tráfego de retorno pertencente a sessões já estabelecidas sem exigir regras estáticas abertas para todas as portas efêmeras.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Diferentemente do filtro stateless, o firewall stateful acompanha o estado das sessões (ex.: handshake TCP) em sua tabela de estados."
    },
    "soc-ceb-3": {
      "question": "(Inédita — Cebraspe) O NAT (Network Address Translation) provê confidencialidade criptográfica ao conteúdo dos pacotes IP que atravessam o roteador de borda, dispensando o uso de VPN.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. NAT apenas traduz endereços IP e portas; ele não criptografa payloads nem substitui VPN ou firewall."
    },
    "soc-ceb-4": {
      "question": "(Inédita — Cebraspe) O XDR (Extended Detection and Response) amplia o escopo do EDR ao correlacionar telemetria de endpoints com sinais provenientes de rede, e-mail, nuvem e identidade.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. XDR integra múltiplos domínios de telemetria para detecção e resposta coordenadas além do endpoint isolado."
    },
    "soc-ceb-5": {
      "question": "(Inédita — Cebraspe) Um NGFW (Next-Generation Firewall) restringe-se à análise de endereços IP e portas TCP/UDP (camadas 3 e 4), sendo incapaz de identificar aplicações na camada 7.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. A característica central do NGFW é justamente a inspeção profunda de pacotes (DPI) até a camada 7 para identificação de aplicações e usuários."
    },
    "soc-ceb-6": {
      "question": "(Inédita — Cebraspe) Enquanto o SIEM concentra-se na coleta, normalização, armazenamento e correlação de logs para gerar alertas, o SOAR automatiza a execução de playbooks de resposta e orquestração entre ferramentas.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. SIEM fornece visibilidade e correlação; SOAR automatiza triagem, enriquecimento e contenção via playbooks."
    },
    "soc-ceb-7": {
      "question": "(Inédita — Cebraspe) Em arquiteturas de acesso remoto corporativo, VPNs tradicionais de camada 3 costumam conceder acesso amplo à sub-rede interna após a autenticação, o que aumenta o risco de movimentação lateral caso o endpoint esteja comprometido.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Esse é um dos principais motivadores da migração de VPN L3 tradicional para modelos ZTNA (Zero Trust Network Access) baseados em acesso granular por aplicação e postura."
    },
    "soc-ceb-8": {
      "question": "(Inédita — Cebraspe) O proxy direto (Forward Proxy) é posicionado à frente de servidores web externos para protegê-los contra ataques à aplicação vindos de clientes desconhecidos da Internet.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. Quem protege servidores contra requisições vindas da Internet é o Proxy Reverso; o Proxy Forward intermedia clientes internos saindo para a Internet."
    },
    "soc-ceb-9": {
      "question": "(Inédita — Cebraspe) A adoção de novas assinaturas de bloqueio diretamente em modo IPS inline, sem fase prévia de observação em modo detecção, pode gerar falsos positivos e causar indisponibilidade em sistemas críticos de produção.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Certo. Boas práticas (NIST SP 800-94) recomendam validar assinaturas novas em modo IDS/alerta (tuning) antes de habilitar o bloqueio inline."
    },
    "soc-ceb-10": {
      "question": "(Inédita — Cebraspe) O antivírus tradicional baseado apenas em assinaturas de arquivos em disco oferece proteção suficiente contra técnicas fileless executadas diretamente em memória via ferramentas legítimas do sistema (Living-off-the-Land).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "Errado. Ataques fileless e LotL (PowerShell, WMI) operam em memória usando binários assinados do próprio SO, exigindo EDR com monitoramento comportamental."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Explique como Firewall, IPS, EDR, SIEM e SOAR trabalham juntos durante uma tentativa de invasão por phishing.",
      "strongAnswerHint": "O proxy/gateway filtra a URL maliciosa; se o payload chega ao endpoint, o EDR detecta a execução anômala do processo; o evento sobe ao SIEM que correlaciona com o login suspeito e dispara o playbook no SOAR para isolar o host e revogar tokens."
    },
    {
      "prompt": "Qual a diferença prática entre usar NAT e usar uma VPN?",
      "strongAnswerHint": "NAT traduz endereços IP privados em públicos (sem criptografia); VPN cria um túnel criptografado (IPsec/WireGuard/TLS) garantindo confidencialidade e integridade em redes públicas."
    }
  ],
  "furtherReadingNotes": [
    "Referência clássica do NIST sobre posicionamento e operação de IDS e IPS.",
    "Estrutura de funções Govern, Identify, Protect, Detect, Respond e Recover aplicada a SOCs."
  ],
  "theory": [
    {
      "title": "1. Firewall (Stateless, Stateful e NGFW)",
      "summary": "Dispositivo ou software de controle de tráfego entre zonas de confiança distintas que aplica políticas de permissão/bloqueio.",
      "keyPoints": [
        "Packet Filter (Stateless): analisa cada pacote isoladamente por IP, porta e protocolo (L3/L4) sem lembrar conexões.",
        "Stateful Inspection: mantém tabela de estados de conexão (ex.: permite retorno de sessões já iniciadas).",
        "NGFW (Next-Generation Firewall): inspeciona até Camada 7 (DPI — Deep Packet Inspection), identifica aplicações, integra IPS e inteligência de ameaças."
      ]
    },
    {
      "title": "2. IDS vs IPS (Detecção e Prevenção de Intrusão)",
      "summary": "Sistemas que analisam tráfego de rede ou eventos de host em busca de padrões maliciosos (assinaturas) ou desvios comportamentais (anomalias).",
      "keyPoints": [
        "IDS (Intrusion Detection System): opera fora de banda (out-of-band, via porta SPAN/TAP); apenas detecta e gera alertas sem bloquear pacotes.",
        "IPS (Intrusion Prevention System): opera em linha (inline) no caminho do tráfego; pode descartar pacotes e resetar sessões em tempo real."
      ],
      "cebraspeTraps": [
        "PEGADINHA: 'Um IDS conectado em porta espelhada (SPAN) bloqueia automaticamente pacotes maliciosos antes que cheguem ao servidor' -> ERRADO! Em porta SPAN/TAP o IDS recebe apenas cópia passiva e NÃO bloqueia tráfego em trânsito; quem bloqueia em linha é o IPS."
      ]
    },
    {
      "title": "3. Antivírus (EPP), EDR e XDR",
      "summary": "Camadas evolutivas de proteção de endpoints e resposta a incidentes.",
      "keyPoints": [
        "Antivírus tradicional (EPP): focado em prevenção por assinaturas de arquivos conhecidos e heurística básica.",
        "EDR (Endpoint Detection and Response): grava telemetria contínua de processos, registros, rede e memória no endpoint para caça a ameaças (threat hunting) e isolamento remoto.",
        "XDR (Extended Detection and Response): correlaciona telemetria de múltiplos domínios (endpoints + rede + e-mail + nuvem/identidade) em uma única plataforma."
      ]
    },
    {
      "title": "4. SIEM e SOAR",
      "summary": "Núcleo de monitoramento e automação de um Centro de Operações de Segurança (SOC).",
      "keyPoints": [
        "SIEM (Security Information and Event Management): coleta, normaliza, armazena e correlaciona logs de firewalls, servidores, AD e apps para gerar alertas e atender auditorias.",
        "SOAR (Security Orchestration, Automation and Response): executa playbooks automatizados (ex.: bloquear IP no firewall, desabilitar conta no AD, abrir ticket) a partir de alertas do SIEM/EDR."
      ]
    },
    {
      "title": "5. NAT, Proxy e VPN",
      "summary": "Tecnologias de tradução, intermediação e tunelamento seguro na borda da rede.",
      "keyPoints": [
        "NAT/PAT: traduz IPs privados (RFC 1918) para IPs públicos; não é mecanismo de criptografia nem substitui firewall.",
        "Proxy (Forward vs Reverso): Forward media clientes internos para a Internet (cache, filtro URL); Reverso fica à frente de servidores (TLS termination, WAF, balanceamento).",
        "VPN (IPsec L3 ou SSL/TLS L4-L7, WireGuard): cria túnel criptografado autenticando as pontas sobre redes públicas não confiáveis."
      ]
    }
  ]
};
