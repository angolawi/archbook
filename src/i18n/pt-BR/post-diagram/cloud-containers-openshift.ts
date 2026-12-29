import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Kubernetes Vanilla vs Red Hat OpenShift',
      strengths: 'K8s vanilla dá flexibilidade; OpenShift entrega padrões seguros out-of-the-box (SCC, SELinux, OAuth).',
      weaknesses: 'K8s exige montagem manual; OpenShift tem maior footprint e licenciamento.',
      bestFor: 'OpenShift em ambientes regulados/financeiros; K8s gerenciado com OPA/Kyverno.'
    },
    {
      approach: 'Secrets no etcd (KMS) vs Cofre Externo (Vault)',
      strengths: 'KMS no etcd é nativo; cofre externo centraliza rotação automática e auditoria.',
      weaknesses: 'Cofre externo adiciona dependência de rede na inicialização.',
      bestFor: 'Combinar KMS no etcd com External Secrets / Vault para credenciais críticas.'
    }
  ],
  failureModes: [
    {
      name: 'Pod Executando como Root com Docker Socket',
      symptom: 'Container comprometido assume controle total do nó host.',
      mitigation: 'Bloquear pods privilegiados e hostPath via SCC ou Pod Security Admission.'
    },
    {
      name: 'Ausência de NetworkPolicies entre Namespaces',
      symptom: 'Frontend comprometido acessa diretamente bancos internos.',
      mitigation: 'Aplicar política default-deny de ingress/egress.'
    }
  ],
  codeExample: {
    title: 'NetworkPolicy Default-Deny & SecurityContext Restrito (Kubernetes / OpenShift)',
    summary: 'Isolamento padrão de tráfego L3/L4 entre pods e execução sem privilégios conforme NIST SP 800-190.'
  },
  quiz: {
    'cloud-fgv-1': {
      question: 'Um banco contratou uma plataforma SaaS de atendimento ao cliente em nuvem pública. Durante auditoria, descobriu-se que ex-funcionários continuavam com acesso ativo aos relatórios de clientes e que um grupo amplo possuía permissão para exportar bases inteiras em CSV. À luz do modelo de responsabilidade compartilhada (NIST SP 800-145), a falha decorre de responsabilidade:',
      options: [
        'Exclusiva do provedor de nuvem, pois no modelo SaaS o cliente não gerencia acessos',
        'Do contratante (banco), pois gestão de identidades, permissões de usuários e governança dos dados permanecem sob sua responsabilidade em IaaS, PaaS e SaaS',
        'Do fabricante do hipervisor físico do datacenter',
        'Da Autoridade Certificadora Raiz da ICP-Brasil',
        'Inexistente, pois em SaaS a criptografia TLS dispensa gestão de identidades'
      ],
      explanation: 'Em todos os modelos (IaaS, PaaS e SaaS), classificação dos dados, IAM e configuração de permissões são responsabilidades do cliente.'
    },
    'cloud-fgv-2': {
      question: 'Para reduzir o risco de comprometimento permanente de contas privilegiadas na gestão de múltiplas assinaturas em nuvem, um arquiteto configura o Microsoft Entra ID exigindo que administradores solicitem ativação temporária da função "Contributor" por 2 horas, mediante justificativa, aprovação e MFA. Esse recurso é:',
      options: [
        'Privileged Identity Management (PIM) com elevação Just-in-Time',
        'SNMPv1 Community String',
        'AES-ECB',
        'Spanning Tree Protocol (STP)',
        'OpenFlow Controller'
      ],
      explanation: 'O Entra ID PIM concede funções privilegiadas sob demanda (Just-in-Time), com aprovação, MFA e auditoria.'
    },
    'cloud-fgv-3': {
      question: 'Em um cluster Red Hat OpenShift corporativo, uma equipe tenta implantar um pod legado configurado com `privileged: true` e execução como usuário `root` (UID 0). O cluster rejeita automaticamente a criação do pod antes mesmo do agendamento devido ao mecanismo nativo:',
      options: [
        'Security Context Constraints (SCC), como a política `restricted-v2`',
        'BGP Route Reflector',
        'ARP Proxy',
        'DHCP Relay',
        'DNSSEC'
      ],
      explanation: 'No Red Hat OpenShift, as SCCs impõem restrições de segurança impedindo root e privileged por padrão.'
    },
    'cloud-fgv-4': {
      question: 'Durante uma revisão de segurança em Kubernetes, constatou-se que um invasor que explorou uma falha RCE no pod de frontend conseguiu abrir conexão direta na porta 5432 do PostgreSQL em outro namespace. Qual controle nativo de rede faltou para impedir esse movimento lateral?',
      options: [
        'NetworkPolicies configuradas em modelo default-deny liberando apenas fluxos autorizados',
        'Substituição de imagens distroless por imagens Ubuntu completas',
        'Codificação das senhas em Base64 dentro de ConfigMaps',
        'Desativação do SELinux nos nós trabalhadores',
        'Uso de variáveis de ambiente para guardar chaves privadas'
      ],
      explanation: 'Sem NetworkPolicies, o tráfego entre pods no Kubernetes é permitido por padrão entre todos os namespaces.'
    },
    'cloud-fgv-5': {
      question: 'Um SOC precisa detectar em tempo real se um processo dentro de um contêiner em execução disparar um shell interativo (`/bin/sh`), alterar binários do sistema ou tentar escapar do namespace para o host. Conforme boas práticas do NIST SP 800-190, qual controle atua diretamente nessa camada de execução?',
      options: [
        'Apenas SAST durante o commit no Git',
        'Runtime Security baseado em monitoramento de chamadas de sistema (syscalls) via eBPF (como Falco ou Red Hat ACS)',
        'Bloqueio de cookies no navegador do usuário',
        'Protocolo POP3 sobre TLS',
        'Configuração de SPF no DNS'
      ],
      explanation: 'Sensores runtime baseados em eBPF inspecionam syscalls no kernel em tempo real para detectar anomalias em contêineres.'
    },
    'cloud-ceb-1': {
      question: '[CEBRASPE] De acordo com o NIST SP 800-145, a nuvem híbrida é uma composição de duas ou mais infraestruturas de nuvem distintas (privada, comunitária ou pública) que permanecem entidades únicas, mas conectadas por tecnologia padronizada ou proprietária.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Essa é a definição literal de nuvem híbrida no NIST SP 800-145.'
    },
    'cloud-ceb-2': {
      question: '[CEBRASPE] No modelo PaaS (Platform as a Service), o cliente mantém controle direto sobre a atualização do sistema operacional subjacente e a manutenção física dos servidores.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. No PaaS, o provedor gerencia infraestrutura física, hipervisor, SO e runtime.'
    },
    'cloud-ceb-3': {
      question: '[CEBRASPE] Contêineres compartilham o kernel do sistema operacional do host, o que torna essencial restringir capabilities, aplicar SELinux/Seccomp e evitar execução como root.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Conforme NIST SP 800-190, o compartilhamento de kernel exige defesa em profundidade.'
    },
    'cloud-ceb-4': {
      question: '[CEBRASPE] Os objetos nativos `Secret` do Kubernetes são criptografados por padrão com AES-256 antes de serem gravados no banco `etcd` apenas pelo fato de usarem representação Base64.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Base64 é apenas encoding; criptografia no etcd exige EncryptionConfiguration com KMS.'
    },
    'cloud-ceb-5': {
      question: '[CEBRASPE] O Acesso Condicional (Conditional Access) no Microsoft Entra ID permite avaliar sinais de contexto — como risco da sessão, localização e conformidade do dispositivo — antes de liberar acesso a recursos em nuvem.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Conditional Access implementa controle de acesso contextual alinhado a Zero Trust.'
    },
    'cloud-ceb-6': {
      question: '[CEBRASPE] Em pipelines CI/CD modernos para nuvem, a utilização de federação OIDC com tokens de curta duração substitui com vantagem o armazenamento de chaves de acesso estáticas de longa vida.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Tokens OIDC efêmeros eliminam segredos estáticos em variáveis de CI/CD.'
    },
    'cloud-ceb-7': {
      question: '[CEBRASPE] Montar o socket `/var/run/docker.sock` dentro de um contêiner de aplicação é uma prática segura recomendada para facilitar o monitoramento de logs.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Acesso ao Docker socket equivale a acesso root no nó host, permitindo container escape.'
    },
    'cloud-ceb-8': {
      question: '[CEBRASPE] O NIST SP 800-190 estrutura a segurança de contêineres em cinco componentes principais: Imagem, Registro (Registry), Orquestrador, Contêiner e Sistema Operacional do Host.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Essas são exatamente as 5 camadas analisadas no NIST SP 800-190.'
    },
    'cloud-ceb-9': {
      question: '[CEBRASPE] Imagens de contêiner baseadas em `distroless` reduzem a superfície de ataque por não incluírem shells (`/bin/sh`), gerenciadores de pacotes ou utilitários desnecessários em runtime.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Sem shell nem pacotes extras, reduzem-se CVEs e ferramentas pós-exploração.'
    },
    'cloud-ceb-10': {
      question: '[CEBRASPE] Ferramentas CSPM (Cloud Security Posture Management) atuam exclusivamente inspecionando pacotes TCP na camada física dos switches.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. CSPM audita continuamente configurações via APIs dos provedores de nuvem.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Como você protegeria um cluster OpenShift/Kubernetes hospedando APIs críticas em nuvem pública contra supply chain e movimento lateral?',
      strongAnswerHint: 'Assinatura (Cosign) + Admission Controller, SCC/PodSecurity restricted, NetworkPolicies default-deny, Vault/KMS no etcd, Entra ID com PIM e runtime eBPF.'
    }
  ],
  furtherReadingNotes: [
    'Guia de segurança para imagens, registros, orquestradores, contêineres e host.',
    'Definição oficial de IaaS, PaaS, SaaS e modelos de implantação.'
  ]
};
