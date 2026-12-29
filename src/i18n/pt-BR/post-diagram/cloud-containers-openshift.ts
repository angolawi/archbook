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
    title: 'NetworkPolicy Default-Deny & SecurityContext Hardening (Kubernetes/OpenShift)',
    summary: 'Bloqueio padrão de tráfego entre pods e execução não-privilegiada alinhada ao NIST SP 800-190.'
  },
  quiz: {
    'cloud-800-145-shared-resp': {
      question: 'Considerando o modelo de responsabilidade compartilhada em computação em nuvem (NIST SP 800-145), qual elemento permanece sob responsabilidade do contratante independentemente de ser IaaS, PaaS ou SaaS?',
      options: [
        'Manutenção física dos servidores e refrigeração do datacenter',
        'Segurança física do hipervisor em nuvem pública',
        'Classificação dos dados, gestão de identidades/acessos (IAM) e configuração segura do serviço contratado',
        'Substituição de discos rígidos defeituosos no storage do provedor'
      ],
      explanation: 'Em qualquer modelo, dados, identidades e configuração de uso são sempre responsabilidade do cliente.'
    },
    'cloud-800-190-layers': {
      question: 'O NIST SP 800-190 analisa os riscos de segurança de contêineres em cinco categorias principais. A afirmação correta sobre essa arquitetura é:',
      options: [
        'Cada contêiner executa um kernel Linux isolado e independente do host, igual a uma máquina virtual completa',
        'Contêineres compartilham o kernel do SO host, tornando crítico o controle de capabilities, SELinux/Seccomp e bloqueio de containers privilegiados',
        'Registros de contêineres garantem automaticamente que todas as imagens estejam livres de vulnerabilidades',
        'O orquestrador não precisa de RBAC porque os contêineres são efêmeros'
      ],
      explanation: 'Contêineres compartilham o kernel do host; falhas de isolamento podem levar ao container escape.'
    },
    'cloud-openshift-scc': {
      question: 'No Red Hat OpenShift, qual mecanismo impõe restrições padrão como impedir que pods rodem como usuário root (UID 0)?',
      options: [
        'Security Context Constraints (SCC)',
        'BGP Route Reflector',
        'DHCP Relay',
        'ARP Inspection'
      ],
      explanation: 'As SCCs do OpenShift controlam permissões de segurança dos pods antes do agendamento.'
    },
    'cloud-k8s-secrets-trap': {
      question: 'Sobre o recurso nativo "Secret" do Kubernetes, é correto afirmar que:',
      options: [
        'Codifica os valores em Base64 por padrão, o que NÃO constitui criptografia, exigindo encryption at rest no etcd ou cofre externo',
        'Utiliza criptografia pós-quântica ML-KEM por padrão em qualquer instalação',
        'Impede automaticamente qualquer pod do mesmo namespace de ler o segredo',
        'Não pode ser acessado por variáveis de ambiente'
      ],
      explanation: 'Base64 é apenas encoding reversível; proteção real exige KMS no etcd e RBAC restrito.'
    },
    'cloud-entra-id': {
      question: 'Em arquiteturas multicloud e híbridas, qual recurso do Microsoft Entra ID reduz a janela de exposição de contas administrativas?',
      options: [
        'Desativar o MFA para contas globais',
        'Privileged Identity Management (PIM) com elevação Just-in-Time e Acesso Condicional',
        'Compartilhar uma única conta root entre toda a equipe',
        'Armazenar senhas em texto claro no repositório Git'
      ],
      explanation: 'PIM concede privilégios administrativos apenas pelo tempo necessário (Just-in-Time).'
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
