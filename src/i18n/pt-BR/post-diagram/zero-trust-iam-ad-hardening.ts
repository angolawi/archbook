import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'FIDO2/WebAuthn (AAL3) vs TOTP/SMS (AAL2/Legado)',
      strengths: 'FIDO2 é resistente a phishing por vinculação de origem; SMS/TOTP sofrem com SIM swap e AiTM.',
      weaknesses: 'FIDO2 exige tokens físicos ou autenticadores de plataforma compatíveis.',
      bestFor: 'Obrigatório para contas privilegiadas e sistemas críticos (AAL3).'
    },
    {
      approach: 'SELinux Enforcing vs Permissive/Disabled no RHEL',
      strengths: 'Enforcing bloqueia processos comprometidos via políticas MAC.',
      weaknesses: 'Exige ajuste de contextos/booleans para apps customizadas.',
      bestFor: 'Manter Enforcing em produção com políticas dedicadas.'
    }
  ],
  failureModes: [
    {
      name: 'Conta KRBTGT Nunca Rotacionada Após Incidente',
      symptom: 'Golden Tickets permanecem válidos mesmo após troca de senhas.',
      mitigation: 'Rotacionar KRBTGT duas vezes após suspeita de comprometimento Tier 0.'
    },
    {
      name: 'Regras Any-Any Esquecidas no Firewall',
      symptom: 'Exposição acidental de portas administrativas.',
      mitigation: 'Política Default-Deny (NIST 800-41 r1) com expiração automática.'
    }
  ],
  codeExample: {
    title: 'Comandos de Hardening RHEL (SELinux/auditd) & Active Directory (PowerShell)',
    summary: 'Verificação de controles obrigatórios em RHEL Server e proteção de contas privilegiadas no AD.'
  },
  quiz: {
    'zt-fgv-1': {
      question: 'Em uma instituição financeira que adota a arquitetura Zero Trust do NIST SP 800-207, um gateway proxy no plano de dados intercepta uma requisição para uma API interna e consulta o plano de controle para decidir se libera a sessão com base na identidade do usuário e na conformidade do dispositivo. Os componentes que decidem e que aplicam a política são, respectivamente:',
      options: [
        'Policy Enforcement Point (PEP) e Switch L2',
        'Policy Decision Point (PDP = Policy Engine + Policy Administrator) e Policy Enforcement Point (PEP)',
        'Servidor DHCP e DNSSEC',
        'WAF stateless e Roteador BGP',
        'Active Directory e Protocolo SNMP'
      ],
      explanation: 'No NIST SP 800-207, PE + PA formam o PDP (plano de controle), enquanto o PEP atua no plano de dados aplicando a decisão.'
    },
    'zt-fgv-2': {
      question: 'Analistas de um banco foram alvo de uma campanha de phishing com proxy reverso em tempo real (Adversary-in-the-Middle — AiTM) que capturou senhas e códigos TOTP de 6 dígitos. Para atingir o nível AAL3 do NIST SP 800-63-4 e neutralizar esse vetor de phishing, a instituição deve migrar a autenticação para:',
      options: [
        'Códigos enviados por SMS',
        'FIDO2 / WebAuthn com autenticador baseado em hardware (vinculação criptográfica de origem)',
        'Perguntas secretas de segurança',
        'Autenticação básica HTTP em Base64',
        'Aumento do tamanho da senha para 12 caracteres sem MFA'
      ],
      explanation: 'AAL3 exige autenticador criptográfico baseado em hardware resistente a phishing; FIDO2 vincula a assinatura ao domínio real.'
    },
    'zt-fgv-3': {
      question: 'Durante um teste de invasão interna no Active Directory, o Red Team extraiu hashes NTLM da memória do processo LSASS em uma estação Windows 11 e os reutilizou para autenticar lateralmente em servidores (Pass-the-Hash). Qual combinação de controles nativos mitiga diretamente essa cadeia de ataque?',
      options: [
        'Desabilitar o BitLocker e liberar SMBv1',
        'Habilitar Windows Defender Credential Guard (VBS), implantar Windows LAPS e incluir contas privilegiadas no grupo Protected Users',
        'Compartilhar a senha de Administrador local em todas as estações',
        'Configurar o SELinux em modo Disabled',
        'Permitir delegação irrestrita de Kerberos para todas as máquinas'
      ],
      explanation: 'Credential Guard isola segredos LSASS; LAPS elimina senhas locais iguais; Protected Users bloqueia NTLM.'
    },
    'zt-fgv-4': {
      question: 'Um administrador de servidores Red Hat Enterprise Linux (RHEL) percebe que um daemon web comprometido tentou ler `/etc/shadow`, mas foi bloqueado pelo kernel mesmo rodando com privilégios elevados. O mecanismo nativo do RHEL responsável por impor esse Controle de Acesso Obrigatório (MAC) é:',
      options: ['SELinux em modo Enforcing', 'NAT estático', 'Protocolo POP3', 'AES-ECB', 'DHCP Relay'],
      explanation: 'O SELinux em modo Enforcing aplica políticas MAC baseadas em rótulos/contextos, confinando processos.'
    },
    'zt-fgv-5': {
      question: 'Após um incidente em que um invasor obteve acesso temporário a um Controlador de Domínio (Tier 0), a equipe trocou as senhas de todos os usuários do banco, mas o invasor continuou gerando Golden Tickets válidos. A falha ocorreu porque a equipe deixou de:',
      options: [
        'Reiniciar os switches da camada de acesso',
        'Rotacionar a senha da conta KRBTGT duas vezes (com intervalo de replicação entre as trocas)',
        'Alterar o endereço IP do servidor DNS',
        'Desativar o protocolo NTP',
        'Remover o TPM 2.0 das estações'
      ],
      explanation: 'Golden Tickets são assinados com o segredo da conta KRBTGT; exige dupla rotação para invalidar tickets antigos.'
    },
    'zt-ceb-1': {
      question: '[CEBRASPE] Na arquitetura Zero Trust (NIST SP 800-207), estar conectado à rede interna corporativa ou a uma VPN tradicional não deve conferir confiança implícita automática aos recursos.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. O princípio central do Zero Trust é eliminar confiança baseada na localização de rede.'
    },
    'zt-ceb-2': {
      question: '[CEBRASPE] No NIST SP 800-63-4, o nível IAL (Identity Assurance Level) mede a força criptográfica do token MFA utilizado no momento do login diário.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. IAL mede o rigor da prova de identidade no cadastro; a força do autenticador é medida pelo AAL.'
    },
    'zt-ceb-3': {
      question: '[CEBRASPE] O ataque de Kerberoasting no Active Directory consiste em solicitar tickets de serviço (TGS) para contas com SPN registrado e submetê-los à quebra de senha offline.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Qualquer usuário autenticado pode solicitar TGS de um SPN e tentar quebrar a senha offline.'
    },
    'zt-ceb-4': {
      question: '[CEBRASPE] A biometria comportamental analisa características físicas estáticas e imutáveis do corpo humano, como o padrão da íris e a impressão digital.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Íris e digital são biometrias fisiológicas; comportamental analisa padrões de ação (digitação, mouse).'
    },
    'zt-ceb-5': {
      question: '[CEBRASPE] O protocolo SAML 2.0 utiliza asserções em formato XML assinadas digitalmente para viabilizar Single Sign-On (SSO) federado entre Provedor de Identidade (IdP) e Provedor de Serviço (SP).',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. SAML 2.0 é padrão consolidado de SSO corporativo baseado em asserções XML.'
    },
    'zt-ceb-6': {
      question: '[CEBRASPE] Segundo o NIST SP 800-41 r1, a política base recomendada para firewalls corporativos é permitir todo tráfego por padrão (Default-Permit) e bloquear apenas portas sabidamente maliciosas.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. A política recomendada pelo NIST SP 800-41 r1 é Default-Deny.'
    },
    'zt-ceb-7': {
      question: '[CEBRASPE] O modelo de Tiering administrativo no Active Directory visa impedir que credenciais de administradores de domínio (Tier 0) sejam expostas em estações de trabalho comuns (Tier 2).',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Separar planos administrativos impede captura de credenciais Tier 0 em estações comuns.'
    },
    'zt-ceb-8': {
      question: '[CEBRASPE] No Windows 11, a combinação de UEFI Secure Boot, TPM 2.0 e BitLocker protege a integridade da inicialização e os dados em repouso contra acesso físico offline.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Secure Boot valida o boot, TPM sela chaves e BitLocker cifra o volume.'
    },
    'zt-ceb-9': {
      question: '[CEBRASPE] No Red Hat Enterprise Linux (RHEL), alterar o SELinux para o modo `Permissive` faz com que o kernel continue bloqueando violações de política MAC, porém sem gerar logs.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Em `Permissive`, o SELinux apenas registra avisos (AVC denials), mas não bloqueia.'
    },
    'zt-ceb-10': {
      question: '[CEBRASPE] O uso de gMSA (Group Managed Service Accounts) no Active Directory automatiza a rotação de senhas complexas de contas de serviço, dificultando ataques de Kerberoasting.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. gMSAs geram senhas aleatórias de 120 bytes com rotação automática pelo AD.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Como migrar uma rede corporativa tradicional baseada em VPN + Active Directory para uma arquitetura Zero Trust conforme o NIST SP 800-207?',
      strongAnswerHint: 'Inventariar fluxos, IdP com FIDO2 (AAL3), postura de endpoints, substituir VPN ampla por ZTNA/PEP, segmentar AD em Tiers e monitorar continuamente.'
    }
  ],
  furtherReadingNotes: [
    'Arquitetura lógica PDP/PEP e princípios Zero Trust.',
    'Diretrizes atualizadas de IAL, AAL e FAL.'
  ]
};
