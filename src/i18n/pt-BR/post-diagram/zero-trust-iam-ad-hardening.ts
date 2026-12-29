import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "FIDO2/WebAuthn (AAL3) vs TOTP/SMS (AAL2/Legado)",
      "strengths": "FIDO2 é resistente a phishing por vinculação de origem; SMS/TOTP sofrem com SIM swap e AiTM.",
      "weaknesses": "FIDO2 exige tokens físicos ou autenticadores de plataforma compatíveis.",
      "bestFor": "Obrigatório para contas privilegiadas e sistemas críticos (AAL3)."
    },
    {
      "approach": "SELinux Enforcing vs Permissive/Disabled no RHEL",
      "strengths": "Enforcing bloqueia processos comprometidos via políticas MAC.",
      "weaknesses": "Exige ajuste de contextos/booleans para apps customizadas.",
      "bestFor": "Manter Enforcing em produção com políticas dedicadas."
    }
  ],
  "failureModes": [
    {
      "name": "Conta KRBTGT Nunca Rotacionada Após Incidente",
      "symptom": "Golden Tickets permanecem válidos mesmo após troca de senhas.",
      "mitigation": "Rotacionar KRBTGT duas vezes após suspeita de comprometimento Tier 0."
    },
    {
      "name": "Regras Any-Any Esquecidas no Firewall",
      "symptom": "Exposição acidental de portas administrativas.",
      "mitigation": "Política Default-Deny (NIST 800-41 r1) com expiração automática."
    }
  ],
  "codeExample": {
    "title": "Comandos de Hardening RHEL (SELinux/auditd) & Active Directory (PowerShell)",
    "summary": "Verificação de controles obrigatórios em RHEL Server e proteção de contas privilegiadas no AD."
  },
  "quiz": {
    "zt-fgv-1": {
      "question": "Em uma instituição financeira que adota a arquitetura Zero Trust do NIST SP 800-207, um gateway proxy no plano de dados intercepta uma requisição para uma API interna e consulta o plano de controle para decidir se libera a sessão com base na identidade do usuário e na conformidade do dispositivo. Os componentes que decidem e que aplicam a política são, respectivamente:",
      "options": [
        "Policy Enforcement Point (PEP) e Switch L2",
        "Policy Decision Point (PDP = Policy Engine + Policy Administrator) e Policy Enforcement Point (PEP)",
        "Servidor DHCP e DNSSEC",
        "WAF stateless e Roteador BGP",
        "Active Directory e Protocolo SNMP"
      ],
      "explanation": "No NIST SP 800-207, PE + PA formam o PDP (plano de controle que decide e orquestra), enquanto o PEP atua no plano de dados aplicando a decisão."
    },
    "zt-fgv-2": {
      "question": "Analistas de um banco foram alvo de uma campanha de phishing com proxy reverso em tempo real (Adversary-in-the-Middle — AiTM) que capturou senhas e códigos TOTP de 6 dígitos. Para atingir o nível AAL3 do NIST SP 800-63-4 e neutralizar esse vetor de phishing, a instituição deve migrar a autenticação para:",
      "options": [
        "Códigos enviados por SMS",
        "Autenticação básica HTTP em Base64",
        "Perguntas secretas de segurança",
        "FIDO2 / WebAuthn com autenticador baseado em hardware (vinculação criptográfica de origem)",
        "Aumento do tamanho da senha para 12 caracteres sem MFA"
      ],
      "explanation": "AAL3 exige autenticador criptográfico baseado em hardware resistente a phishing; FIDO2 vincula a assinatura ao domínio real (RP ID), bloqueando proxies AiTM."
    },
    "zt-fgv-3": {
      "question": "Durante um teste de invasão interna no Active Directory, o Red Team extraiu hashes NTLM da memória do processo LSASS em uma estação Windows 11 e os reutilizou para autenticar lateralmente em servidores (Pass-the-Hash). Qual combinação de controles nativos mitiga diretamente essa cadeia de ataque?",
      "options": [
        "Habilitar Windows Defender Credential Guard (VBS), implantar Windows LAPS e incluir contas privilegiadas no grupo Protected Users",
        "Desabilitar o BitLocker e liberar SMBv1",
        "Compartilhar a senha de Administrador local em todas as estações",
        "Configurar o SELinux em modo Disabled",
        "Permitir delegação irrestrita de Kerberos para todas as máquinas"
      ],
      "explanation": "Credential Guard isola segredos do LSASS via virtualização; LAPS elimina senhas locais iguais; Protected Users bloqueia NTLM e cache de credenciais."
    },
    "zt-fgv-4": {
      "question": "Um administrador de servidores Red Hat Enterprise Linux (RHEL) percebe que um daemon web comprometido tentou ler `/etc/shadow`, mas foi bloqueado pelo kernel mesmo rodando com privilégios elevados. O mecanismo nativo do RHEL responsável por impor esse Controle de Acesso Obrigatório (MAC) é:",
      "options": [
        "DHCP Relay",
        "NAT estático",
        "Protocolo POP3",
        "AES-ECB",
        "SELinux em modo Enforcing"
      ],
      "explanation": "O SELinux em modo Enforcing aplica políticas MAC baseadas em rótulos/contextos, confinando processos mesmo quando comprometidos."
    },
    "zt-fgv-5": {
      "question": "Após um incidente em que um invasor obteve acesso temporário a um Controlador de Domínio (Tier 0), a equipe trocou as senhas de todos os usuários do banco, mas o invasor continuou gerando Golden Tickets válidos. A falha ocorreu porque a equipe deixou de:",
      "options": [
        "Reiniciar os switches da camada de acesso",
        "Alterar o endereço IP do servidor DNS",
        "Rotacionar a senha da conta KRBTGT duas vezes (com intervalo de replicação entre as trocas)",
        "Desativar o protocolo NTP",
        "Remover o TPM 2.0 das estações"
      ],
      "explanation": "Golden Tickets são assinados com o segredo da conta KRBTGT; o AD mantém a senha atual e a anterior da KRBTGT, exigindo dupla rotação para invalidar tickets antigos."
    },
    "zt-ceb-1": {
      "question": "[CEBRASPE] Na arquitetura Zero Trust (NIST SP 800-207), estar conectado à rede interna corporativa ou a uma VPN tradicional não deve conferir confiança implícita automática aos recursos.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. O princípio central do Zero Trust é eliminar confiança baseada na localização de rede."
    },
    "zt-ceb-2": {
      "question": "[CEBRASPE] No NIST SP 800-63-4, o nível IAL (Identity Assurance Level) mede a força criptográfica do token MFA utilizado no momento do login diário.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. IAL mede o rigor da prova de identidade no cadastro (identity proofing); a força do autenticador é medida pelo AAL."
    },
    "zt-ceb-3": {
      "question": "[CEBRASPE] O ataque de Kerberoasting no Active Directory consiste em solicitar tickets de serviço (TGS) para contas com SPN registrado e submetê-los à quebra de senha offline.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Qualquer usuário autenticado no domínio pode solicitar um TGS de um SPN e tentar quebrar a senha da conta de serviço offline (mitigável com gMSA + AES)."
    },
    "zt-ceb-4": {
      "question": "[CEBRASPE] A biometria comportamental analisa características físicas estáticas e imutáveis do corpo humano, como o padrão da íris e a impressão digital.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Íris, digital, face e voz são biometrias fisiológicas; biometria comportamental analisa padrões de ação (dinâmica de digitação, uso do mouse, marcha)."
    },
    "zt-ceb-5": {
      "question": "[CEBRASPE] O protocolo SAML 2.0 utiliza asserções em formato XML assinadas digitalmente para viabilizar Single Sign-On (SSO) federado entre Provedor de Identidade (IdP) e Provedor de Serviço (SP).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. SAML 2.0 é padrão consolidado de SSO corporativo baseado em asserções XML assinadas (e opcionalmente cifradas)."
    },
    "zt-ceb-6": {
      "question": "[CEBRASPE] Segundo o NIST SP 800-41 r1, a política base recomendada para firewalls corporativos é permitir todo tráfego por padrão (Default-Permit) e bloquear apenas portas sabidamente maliciosas.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. A política recomendada pelo NIST SP 800-41 r1 é Default-Deny (negar tudo por padrão e liberar apenas o necessário)."
    },
    "zt-ceb-7": {
      "question": "[CEBRASPE] No modelo de Tiering administrativo do Active Directory, recomenda-se que contas de suporte de estações (Tier 2) façam logon diretamente nos Controladores de Domínio (Tier 0) para agilizar atendimentos.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O modelo de Tiering proíbe estritamente que contas ou sessões de camadas inferiores (Tier 1/2) façam logon em ativos Tier 0, evitando escalada lateral de credenciais."
    },
    "zt-ceb-8": {
      "question": "[CEBRASPE] No Windows 11, a combinação de UEFI Secure Boot, TPM 2.0 e BitLocker protege a integridade da inicialização e os dados em repouso contra acesso físico offline.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Secure Boot valida a cadeia de boot, o TPM 2.0 sela chaves de medição e o BitLocker cifra o volume."
    },
    "zt-ceb-9": {
      "question": "[CEBRASPE] No Red Hat Enterprise Linux (RHEL), alterar o SELinux para o modo `Permissive` faz com que o kernel continue bloqueando violações de política MAC, porém sem gerar logs.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. É exatamente o inverso: em `Permissive`, o SELinux apenas registra os avisos em log (AVC denials), mas NÃO bloqueia as ações."
    },
    "zt-ceb-10": {
      "question": "[CEBRASPE] O uso de gMSA (Group Managed Service Accounts) no Active Directory automatiza a rotação de senhas complexas de contas de serviço, dificultando ataques de Kerberoasting.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. gMSAs geram senhas aleatórias de 120 bytes gerenciadas pelo próprio AD com rotação automática."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Como migrar uma rede corporativa tradicional baseada em VPN + Active Directory para uma arquitetura Zero Trust conforme o NIST SP 800-207?",
      "strongAnswerHint": "Inventariar ativos/fluxos, implantar IdP com FIDO2 (AAL3), avaliar postura de endpoints (Credential Guard/SELinux), substituir VPN ampla por ZTNA/PEP por aplicação, segmentar AD em Tiers e monitorar continuamente."
    }
  ],
  "furtherReadingNotes": [
    "Arquitetura lógica PDP/PEP e princípios Zero Trust.",
    "Diretrizes atualizadas de IAL, AAL e FAL."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "A arquitetura Zero Trust, a Gestão de Identidades (IAM) e o Hardening de Sistemas Operacionais resolvem o colapso do modelo tradicional de 'castelo e fosso' (perímetro confiável interno), onde um único endpoint comprometido ou credencial vazada permitia movimento lateral irrestrito até o Active Directory.",
      "keyPoints": [
        "Princípio Zero Trust (NIST SP 800-207): 'Nunca confie, sempre verifique' — a localização na rede (LAN corporativa ou VPN) não confere confiança implícita; toda sessão é autenticada, autorizada e criptografada por recurso.",
        "Identidade como novo perímetro: federação moderna (SAML 2.0, OIDC), MFA resistente a phishing (FIDO2/WebAuthn) e biometria protegem a entrada antes de qualquer acesso.",
        "Hardening de AD e SOs (Windows 11/Server e RHEL): reduz a superfície de ataque local e bloqueia técnicas pós-exploração (extração de hashes LSASS, Kerberoasting, escalação de privilégio)."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: NIST 800-207, NIST 800-63-3/4, AD & SOs",
      "summary": "Arquitetura lógica PDP/PEP, níveis de garantia digital (IAL/AAL/FAL), protocolos de autenticação e mecanismos nativos de proteção no AD, Windows e Linux RHEL.",
      "keyPoints": [
        "NIST SP 800-207 — Componentes Lógicos: (1) Policy Engine (PE): avalia políticas + sinais contextuais (identidade, postura do endpoint, risco, hora) e decide liberar/negar/revogar; (2) Policy Administrator (PA): comunica-se com o PEP para abrir/fechar o túnel por sessão e emitir tokens efêmeros (PE + PA formam o PDP — Policy Decision Point no plano de controle); (3) Policy Enforcement Point (PEP): aplica a decisão no plano de dados (proxy ZTNA, gateway ou agente).",
        "NIST SP 800-63-3 / 800-63-4 — 3 Dimensões de Garantia Digital: IAL (Identity Assurance Level 1–3: rigor da prova de identidade no cadastro); AAL (Authenticator Assurance Level 1–3: força do autenticador, onde AAL3 exige autenticador criptográfico baseado em hardware resistente a phishing/personificação); FAL (Federation Assurance Level 1–3: proteção da asserção federada SAML 2.0 / OIDC).",
        "SAML 2.0 vs FIDO2/WebAuthn & Biometria: SAML 2.0 troca asserções XML assinadas entre IdP e Service Provider (SP); FIDO2/WebAuthn usa par de chaves assimétricas vinculado criptograficamente à origem (RP ID / domínio), tornando proxies de phishing (AiTM) ineficazes. Biometria classifica-se em fisiológica (digital, facial, íris, voz) e comportamental (padrão de digitação/mouse), exigindo detecção de prova de vida (liveness) e proteção irreversível de templates.",
        "Active Directory — Ataques & Hardening de DCs: Pass-the-Hash (reuso do hash NTLM sem saber a senha), Kerberoasting (solicita TGS de contas com SPN cifrado em RC4 para quebra offline), AS-REP Roasting (contas sem pré-autenticação Kerberos), Golden Ticket (forja TGTs com hash da conta KRBTGT) e DCSync (simula replicação AD para extrair todos os hashes). Hardening: Modelo de Tiering (Tier 0 exclusivo para DCs/PKI/Admins), grupo `Protected Users` (bloqueia NTLM, DES/RC4 e delegação irrestrita), Windows LAPS (senhas locais únicas rotacionadas por máquina), desabilitar SMBv1/NTLM e impor assinatura SMB/LDAP.",
        "Windows 11 / Windows Server Hardening: UEFI Secure Boot + TPM 2.0, BitLocker (cifragem de disco vinculada ao TPM), Credential Guard (usa Virtualization-Based Security — VBS para isolar segredos do LSASS contra Mimikatz), WDAC/AppLocker (allowlist de binários) e CIS Benchmarks.",
        "Red Hat Enterprise Linux (RHEL) Hardening: SELinux em modo `Enforcing` (Controle de Acesso Obrigatório — MAC, confinando daemons mesmo se comprometidos), `fapolicyd` (allowlist de execução), `firewalld`, SSH endurecido (sem root/senha, apenas chave/MFA), `PAM` (Pluggable Authentication Modules) e `auditd`.",
        "Firewalls & Segmentação (NIST SP 800-41 r1): arquitetura em zonas (DMZ, produção, gerenciamento), política base Default-Deny (liberação estrita por exceção), inspeção stateful/L7 (NGFW) e revisão periódica de regras."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'Na arquitetura Zero Trust do NIST SP 800-207, o Policy Enforcement Point (PEP) calcula o risco da sessão de forma autônoma sem depender do Policy Engine.' -> ERRADO! Quem decide é o Policy Engine (PE/PDP); o PEP apenas habilita, monitora e encerra conexões conforme ordenado pelo PA/PE.",
        "INVERTIDA DE BANCA: 'O padrão FIDO2/WebAuthn baseia-se no envio de códigos TOTP de 6 dígitos que podem ser capturados por proxies reversos de phishing (AiTM).' -> ERRADO! FIDO2 utiliza assinatura assimétrica vinculada à origem (domain binding), resistindo a phishing em proxy.",
        "INVERTIDA DE BANCA: 'No Active Directory, a simples troca de senha dos usuários comuns invalida Golden Tickets já forjados por um atacante que obteve o hash da conta KRBTGT.' -> ERRADO! Para invalidar Golden Tickets é obrigatório rotacionar a senha da própria conta KRBTGT duas vezes (com intervalo de replicação)."
      ]
    },
    {
      "title": "3. Limitações, Falhas Comuns & Contramedidas",
      "summary": "Armadilhas operacionais que anulam investimentos em Zero Trust, AD e hardening.",
      "keyPoints": [
        "Contas de serviço com SPN e senhas fracas em RC4: alvo imediato de Kerberoasting. Contramedida: gMSA (Group Managed Service Accounts) com senhas automáticas de 120 bytes e AES-256.",
        "SELinux colocado em `Permissive` ou `Disabled` para 'fazer o sistema funcionar': remove confinamento MAC do kernel. Contramedida: manter `Enforcing` e ajustar contextos (`semanage`/`audit2allow`) em homologação.",
        "Regras `any-any` temporárias esquecidas no firewall: violam NIST SP 800-41 r1 e permitem movimento lateral."
      ]
    }
  ]
};
