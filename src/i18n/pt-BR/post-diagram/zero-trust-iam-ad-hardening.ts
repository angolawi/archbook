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
    title: 'Política Zero Trust & Comandos de Hardening RHEL/AD',
    summary: 'Comandos essenciais de hardening em RHEL (SELinux/auditd) e Active Directory.'
  },
  quiz: {
    'zt-800-207-pdp-pep': {
      question: 'Na arquitetura Zero Trust definida pelo NIST SP 800-207, quais componentes lógicos formam o plano de controle (decisão) e o plano de dados (aplicação)?',
      options: [
        'O PEP decide a política e o Firewall Stateless gera os tokens',
        'Policy Engine (PE) e Policy Administrator (PA) compõem a decisão (PDP), enquanto o Policy Enforcement Point (PEP) aplica a conexão no plano de dados',
        'Apenas o servidor DNS atua como PEP',
        'O Active Directory substitui o PEP dispensando verificação de dispositivo'
      ],
      explanation: 'No NIST 800-207, PE + PA formam o PDP no plano de controle; o PEP aplica no plano de dados.'
    },
    'zt-800-63-aal3': {
      question: 'De acordo com o NIST SP 800-63-3/4, qual nível de garantia de autenticação (AAL) exige autenticador criptográfico baseado em hardware resistente a phishing?',
      options: ['IAL1', 'AAL1', 'AAL2', 'AAL3'],
      explanation: 'AAL3 exige MFA baseado em hardware com resistência a phishing (ex.: FIDO2/WebAuthn).'
    },
    'zt-ad-golden-ticket': {
      question: 'Qual ataque ao Active Directory consiste em forjar Tickets Granting Tickets (TGT) arbitrários a partir do comprometimento do hash da conta KRBTGT?',
      options: ['ARP Spoofing', 'Golden Ticket', 'SQL Injection', 'SYN Flood'],
      explanation: 'O Golden Ticket usa o segredo da conta KRBTGT para assinar TGTs forjados.'
    },
    'zt-win-rhel-hardening': {
      question: 'Sobre mecanismos nativos de hardening em Windows 11/Server e Red Hat Enterprise Linux (RHEL), assinale a associação correta:',
      options: [
        'Windows Credential Guard usa virtualização para proteger segredos LSASS; no RHEL, o SELinux em modo Enforcing aplica Controle de Acesso Obrigatório (MAC)',
        'SELinux substitui criptografia TLS em redes públicas',
        'BitLocker desativa o TPM 2.0 para melhorar desempenho',
        'Windows LAPS compartilha a mesma senha local de administrador em todas as máquinas'
      ],
      explanation: 'Credential Guard isola credenciais na VSM e SELinux Enforcing impõe políticas MAC.'
    },
    'zt-800-41-firewall': {
      question: 'Segundo o NIST SP 800-41 r1, qual princípio fundamental deve reger a criação de regras em firewalls corporativos?',
      options: [
        'Permitir todo tráfego por padrão e bloquear apenas portas conhecidas',
        'Default-Deny: negar todo tráfego por padrão e liberar explicitamente apenas o necessário ao negócio',
        'Desabilitar logs de conexões negadas',
        'Remover a DMZ para simplificar o roteamento'
      ],
      explanation: 'A postura Default-Deny garante que apenas fluxos autorizados atravessem fronteiras.'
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
