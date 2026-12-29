import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Kubernetes Vanilla vs Red Hat OpenShift",
      "strengths": "K8s vanilla dá flexibilidade; OpenShift entrega padrões seguros out-of-the-box (SCC, SELinux, OAuth).",
      "weaknesses": "K8s exige montagem manual; OpenShift tem maior footprint e licenciamento.",
      "bestFor": "OpenShift em ambientes regulados/financeiros; K8s gerenciado com OPA/Kyverno."
    },
    {
      "approach": "Secrets no etcd (KMS) vs Cofre Externo (Vault)",
      "strengths": "KMS no etcd é nativo; cofre externo centraliza rotação automática e auditoria.",
      "weaknesses": "Cofre externo adiciona dependência de rede na inicialização.",
      "bestFor": "Combinar KMS no etcd com External Secrets / Vault para credenciais críticas."
    }
  ],
  "failureModes": [
    {
      "name": "Pod Executando como Root com Docker Socket",
      "symptom": "Container comprometido assume controle total do nó host.",
      "mitigation": "Bloquear pods privilegiados e hostPath via SCC ou Pod Security Admission."
    },
    {
      "name": "Ausência de NetworkPolicies entre Namespaces",
      "symptom": "Frontend comprometido acessa diretamente bancos internos.",
      "mitigation": "Aplicar política default-deny de ingress/egress."
    }
  ],
  "codeExample": {
    "title": "NetworkPolicy Default-Deny & SecurityContext Restrito (Kubernetes / OpenShift)",
    "summary": "Isolamento padrão de tráfego L3/L4 entre pods e execução sem privilégios conforme NIST SP 800-190."
  },
  "quiz": {
    "cloud-fgv-1": {
      "question": "Um banco contratou uma plataforma SaaS de atendimento ao cliente em nuvem pública. Durante auditoria, descobriu-se que ex-funcionários continuavam com acesso ativo aos relatórios de clientes e que um grupo amplo possuía permissão para exportar bases inteiras em CSV. À luz do modelo de responsabilidade compartilhada (NIST SP 800-145), a falha decorre de responsabilidade:",
      "options": [
        "Exclusiva do provedor de nuvem, pois no modelo SaaS o cliente não gerencia acessos",
        "Do contratante (banco), pois gestão de identidades, permissões de usuários e governança dos dados permanecem sob sua responsabilidade em IaaS, PaaS e SaaS",
        "Do fabricante do hipervisor físico do datacenter",
        "Da equipe de manutenção física do datacenter do provedor SaaS",
        "Da equipe de operações de datacenter do provedor que gerencia o hipervisor"
      ],
      "explanation": "Em todos os modelos (IaaS, PaaS e SaaS), classificação dos dados, IAM e configuração segura de permissões são responsabilidades do cliente."
    },
    "cloud-fgv-2": {
      "question": "Para reduzir o risco de comprometimento permanente de contas privilegiadas na gestão de múltiplas assinaturas em nuvem, um arquiteto configura o Microsoft Entra ID exigindo que administradores solicitem ativação temporária da função 'Contributor' por 2 horas, mediante justificativa, aprovação e MFA. Esse recurso é:",
      "options": [
        "Spanning Tree Protocol (STP)",
        "SNMPv1 Community String",
        "Autenticação básica HTTP com senha estática em script",
        "Privileged Identity Management (PIM) com elevação Just-in-Time",
        "OpenFlow Controller"
      ],
      "explanation": "O Entra ID PIM concede funções privilegiadas sob demanda (Just-in-Time), com fluxo de aprovação, MFA e trilha de auditoria."
    },
    "cloud-fgv-3": {
      "question": "Em um cluster Red Hat OpenShift corporativo, uma equipe tenta implantar um pod legado configurado com `privileged: true` e execução como usuário `root` (UID 0). O cluster rejeita automaticamente a criação do pod antes mesmo do agendamento devido ao mecanismo nativo:",
      "options": [
        "Security Context Constraints (SCC), como a política `restricted-v2`",
        "BGP Route Reflector",
        "ConfigMap em texto claro no namespace default",
        "Secret padrão do Kubernetes codificado apenas em Base64",
        "DNSSEC"
      ],
      "explanation": "No Red Hat OpenShift, as SCCs impõem restrições de segurança (impedindo root, privileged e capacidades perigosas por padrão)."
    },
    "cloud-fgv-4": {
      "question": "Durante uma revisão de segurança em Kubernetes, constatou-se que um invasor que explorou uma falha RCE no pod de frontend conseguiu abrir conexão direta na porta 5432 do PostgreSQL em outro namespace. Qual controle nativo de rede faltou para impedir esse movimento lateral?",
      "options": [
        "Uso de variáveis de ambiente para guardar chaves privadas",
        "Substituição de imagens distroless por imagens Ubuntu completas",
        "Codificação das senhas em Base64 dentro de ConfigMaps",
        "Desativação do SELinux nos nós trabalhadores",
        "NetworkPolicies configuradas em modelo default-deny liberando apenas fluxos autorizados"
      ],
      "explanation": "Sem NetworkPolicies, o tráfego entre pods no Kubernetes é permitido por padrão entre todos os namespaces (rede plana)."
    },
    "cloud-fgv-5": {
      "question": "Um SOC precisa detectar em tempo real se um processo dentro de um contêiner em execução disparar um shell interativo (`/bin/sh`), alterar binários do sistema ou tentar escapar do namespace para o host. Conforme boas práticas do NIST SP 800-190, qual controle atua diretamente nessa camada de execução?",
      "options": [
        "Apenas SAST durante o commit no Git",
        "Bloqueio de cookies no navegador do usuário",
        "Runtime Security baseado em monitoramento de chamadas de sistema (syscalls) via eBPF (como Falco ou Red Hat ACS)",
        "Protocolo POP3 sobre TLS",
        "Configuração de SPF no DNS"
      ],
      "explanation": "Sensores runtime baseados em eBPF inspecionam syscalls no kernel do host em tempo real para detectar comportamentos anômalos em contêineres."
    },
    "cloud-ceb-1": {
      "question": "[CEBRASPE] De acordo com o NIST SP 800-145, a nuvem híbrida é uma composição de duas ou mais infraestruturas de nuvem distintas (privada, comunitária ou pública) que permanecem entidades únicas, mas conectadas por tecnologia padronizada ou proprietária.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Essa é a definição literal de nuvem híbrida no NIST SP 800-145."
    },
    "cloud-ceb-2": {
      "question": "[CEBRASPE] No modelo PaaS (Platform as a Service), o cliente mantém controle direto sobre a atualização do sistema operacional subjacente e a manutenção física dos servidores.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. No PaaS, o provedor gerencia infraestrutura física, rede, hipervisor, SO e runtime; o cliente gerencia suas aplicações, configurações e dados."
    },
    "cloud-ceb-3": {
      "question": "[CEBRASPE] Contêineres compartilham o kernel do sistema operacional do host, o que torna essencial restringir capabilities, aplicar SELinux/Seccomp e evitar execução como root.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Conforme NIST SP 800-190, o compartilhamento de kernel exige defesa em profundidade para prevenir container escape."
    },
    "cloud-ceb-4": {
      "question": "[CEBRASPE] Os objetos nativos `Secret` do Kubernetes são criptografados por padrão com AES-256 antes de serem gravados no banco `etcd` apenas pelo fato de usarem representação Base64.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Base64 é apenas codificação (encoding); criptografia no etcd exige configurar EncryptionConfiguration com KMS/provedor."
    },
    "cloud-ceb-5": {
      "question": "[CEBRASPE] O Acesso Condicional (Conditional Access) no Microsoft Entra ID permite avaliar sinais de contexto — como risco da sessão, localização e conformidade do dispositivo — antes de liberar acesso a recursos em nuvem.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Conditional Access implementa controle de acesso contextual alinhado a Zero Trust."
    },
    "cloud-ceb-6": {
      "question": "[CEBRASPE] Em pipelines CI/CD modernos para nuvem, a utilização de federação OIDC com tokens de curta duração substitui com vantagem o armazenamento de chaves de acesso estáticas de longa vida.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Tokens OIDC efêmeros eliminam segredos estáticos em variáveis de CI/CD."
    },
    "cloud-ceb-7": {
      "question": "[CEBRASPE] Montar o socket `/var/run/docker.sock` dentro de um contêiner de aplicação é uma prática segura recomendada para facilitar o monitoramento de logs.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Acesso ao Docker socket equivale a acesso root no nó host, permitindo criar contêineres privilegiados e escapar do isolamento."
    },
    "cloud-ceb-8": {
      "question": "[CEBRASPE] O NIST SP 800-190 estrutura a segurança de contêineres em cinco componentes principais: Imagem, Registro (Registry), Orquestrador, Contêiner e Sistema Operacional do Host.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Essas são exatamente as 5 camadas analisadas no NIST SP 800-190."
    },
    "cloud-ceb-9": {
      "question": "[CEBRASPE] Imagens de contêiner baseadas em `distroless` incluem por padrão interpretadores shell (`/bin/sh`) e gerenciadores de pacotes (`apt`/`dnf`) para facilitar a depuração interativa em produção.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Imagens distroless removem justamente shells, gerenciadores de pacotes e utilitários desnecessários para reduzir a superfície de ataque."
    },
    "cloud-ceb-10": {
      "question": "[CEBRASPE] Ferramentas CSPM (Cloud Security Posture Management) atuam exclusivamente inspecionando pacotes TCP na camada física dos switches.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. CSPM audita continuamente configurações via APIs dos provedores de nuvem (IAM, storage, grupos de segurança, criptografia)."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Como você protegeria um cluster OpenShift/Kubernetes hospedando APIs críticas em nuvem pública contra supply chain e movimento lateral?",
      "strongAnswerHint": "Assinatura de imagens (Cosign) + scan CVE bloqueante no Admission Controller, SCC/PodSecurity restricted (non-root, drop ALL capabilities), NetworkPolicies default-deny, segredos via Vault/KMS no etcd, Entra ID com PIM para acesso ao cluster e monitoramento runtime eBPF (Falco/ACS)."
    }
  ],
  "furtherReadingNotes": [
    "Guia de segurança para imagens, registros, orquestradores, contêineres e host.",
    "Definição oficial de IaaS, PaaS, SaaS e modelos de implantação."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "A Segurança em Nuvem e de Contêineres resolve a perda do perímetro físico tradicional em infraestruturas elásticas e distribuídas, delimitando responsabilidades entre provedor e contratante, governando identidades em multicloud e isolando cargas de trabalho que compartilham o mesmo kernel.",
      "keyPoints": [
        "Problema em Nuvem: provisionamento via API (IaC) torna erros de configuração (storage público, IAM permissivo, portas expostas) a principal causa de vazamentos em nuvem.",
        "Problema em Contêineres: diferentemente de máquinas virtuais (VMs) com hipervisor e kernel próprio, contêineres compartilham o kernel Linux do nó host — um escape de contêiner compromete o host e todos os pods vizinhos."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: NIST 800-145, Entra ID, NIST 800-190 & OpenShift",
      "summary": "Modelos de serviço, federação de identidades, as 5 camadas de risco do NIST SP 800-190 e o endurecimento de clusters Kubernetes e Red Hat OpenShift.",
      "keyPoints": [
        "NIST SP 800-145 (Cloud Computing): 5 características essenciais (On-demand self-service, Broad network access, Resource pooling, Rapid elasticity, Measured service); 3 modelos de serviço (IaaS, PaaS, SaaS); 4 modelos de implantação (Privada, Comunitária, Pública, Híbrida + estratégia Multicloud).",
        "Responsabilidade Compartilhada: no IaaS o cliente gerencia SO, rede virtual, runtime, apps e dados; no PaaS gerencia apps, configs e dados; no SaaS gerencia usuários, permissões e dados. Invariante de prova: Dados, Identidades (IAM) e Configuração Segura são SEMPRE responsabilidade do contratante.",
        "Microsoft Entra ID (IAM em Nuvem/Híbrido): centraliza SSO (OIDC/SAML 2.0), Conditional Access (decisão contextual por risco do usuário, conformidade do dispositivo Intune e localização), PIM (Privileged Identity Management com elevação Just-in-Time e aprovação) e Managed Identities / Workload Identity Federation (elimina chaves estáticas).",
        "NIST SP 800-190 (Container Security) — 5 Camadas: (1) Imagem (base mínima/distroless, sem root, scan CVE, segredos fora do Dockerfile); (2) Registro/Registry (TLS obrigatório, assinatura Cosign, controle de pull/push); (3) Orquestrador (RBAC mínimo, Admission Controllers OPA/Kyverno, separação de namespaces); (4) Contêiner (drop ALL capabilities, readOnlyRootFilesystem, seccomp/AppArmor); (5) SO Host (kernel endurecido, OS imutável como RHCOS, patches).",
        "Kubernetes vs Red Hat OpenShift: o OpenShift adiciona segurança opinativa por padrão — Security Context Constraints (SCC, ex.: `restricted-v2` impede UID 0/root, `privileged: true` e `hostPath`), SELinux em modo Enforcing nos nós RHCOS, OAuth/OIDC integrado e operadores gerenciados.",
        "Segredos & Isolamento de Rede: Secrets nativos do K8s são apenas Base64 (codificação, NÃO criptografia!) no etcd — exigem EncryptionConfiguration com KMS no etcd ou cofre externo (Vault / External Secrets Operator). NetworkPolicies implementam microsegmentação L3/L4 (modelo default-deny para Ingress e Egress).",
        "CI/CD & Runtime Security: pipelines usam tokens OIDC efêmeros (sem client_secret estático) e assinam imagens; em runtime, sensores baseados em eBPF no kernel (Falco, Red Hat ACS) monitoram syscalls em tempo real (execução de shell, leitura de `/etc/shadow`, escrita em `/bin`, escape de namespace)."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'No modelo SaaS, o provedor de nuvem assume integralmente a responsabilidade pela gestão de acessos dos usuários internos e pela proteção contra compartilhamento indevido de dados.' -> ERRADO! Em IaaS, PaaS e SaaS, identidades (IAM), permissões e dados pertencem sempre ao contratante.",
        "INVERTIDA DE BANCA: 'Cada contêiner Docker ou Pod Kubernetes executa um sistema operacional completo com kernel próprio isolado por hipervisor, garantindo isolamento equivalente ao de uma VM.' -> ERRADO! Contêineres usam namespaces e cgroups sobre o MESMO kernel do host.",
        "INVERTIDA DE BANCA: 'Os objetos Secret nativos do Kubernetes armazenam credenciais criptografadas com AES-256-GCM por padrão mediante codificação Base64.' -> ERRADO! Base64 é codificação reversível trivialmente; sem encryption at rest (KMS) no etcd, qualquer acesso ao etcd ou backup lê o segredo em claro."
      ]
    },
    {
      "title": "3. Limitações, Falhas Comuns & Contramedidas",
      "summary": "Erros recorrentes em nuvem e Kubernetes/OpenShift que levam a comprometimento de cluster e exfiltração.",
      "keyPoints": [
        "Buckets/Storage Públicos e SSRF em Metadados (IMDSv1): falhas clássicas de nuvem. Contramedida: CSPM contínuo, políticas de bloqueio público na conta/organização e exigência de IMDSv2 (token de sessão).",
        "Cluster sem NetworkPolicies (Rede Plana): qualquer pod comprometido alcança bancos ou APIs internas de outros namespaces. Contramedida: NetworkPolicy `default-deny` + liberação explícita por label/porta.",
        "Montagem de `/var/run/docker.sock` ou `hostPath` privilegiado: permite escape imediato para o nó host. Contramedida: bloquear via SCC (`restricted-v2`) ou Pod Security Admission (`restricted`)."
      ]
    }
  ]
};
