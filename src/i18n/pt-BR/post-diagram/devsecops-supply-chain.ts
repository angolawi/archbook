import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Gates Só no CI vs Gates no CI + Admission Control no Cluster',
      strengths:
        'Gates no CI (SAST, SCA, Trivy) pegam falhas cedo quando corrigir é barato; Admission Controllers (Kyverno/OPA) impõem Zero Trust na fronteira do cluster mesmo se alguém contornar o CI.',
      weaknesses:
        'Checagens só no CI podem ser burladas via kubectl apply manual ou credencial vazada no registry; webhooks de admissão adicionam leve latência na criação de Pods.',
      bestFor:
        'Ambos juntos: feedback rápido shift-left em PRs mais verificação estrita de assinatura e política na Admissão do Kubernetes.'
    },
    {
      approach: 'Bloquear Todo CVE vs Políticas por Severidade e Alcançabilidade',
      strengths:
        'Bloquear todo CVE Low/Medium gera fadiga de alertas e bypasses emergenciais; bloquear por CVEs Critical/High corrigíveis + KEV mantém pipelines rápidos e acionáveis.',
      weaknesses:
        'Ignorar CVEs deixa o time cego a zero-days como Log4Shell; bloqueio rígido demais trava hotfixes urgentes.',
      bestFor:
        'Falhar builds em CVEs Critical/High com correção disponível (e segredos vazados), rastreando Medium/Low com SLA e SBOM.'
    },
    {
      approach: 'Imagens Base Distroless / Mínimas vs Imagens Completas de SO',
      strengths:
        'Imagens Distroless/Chainguard não trazem shell (sh/bash), gerenciador de pacotes ou curl, reduzindo tamanho e eliminando 80%+ dos CVEs de SO.',
      weaknesses:
        'Depurar dentro de um container distroless exige containers efêmeros (kubectl debug) em vez de docker exec -it sh.',
      bestFor:
        'Distroless ou Chainguard em produção, combinadas com kubectl debug para investigação de incidentes.'
    }
  ],
  failureModes: [
    {
      name: 'Imagem Base Comprometida ou Dependency Confusion',
      symptom:
        'Um build baixa um pacote transitivo não fixado ou typosquatted, exfiltrando segredos do CI (NPM_TOKEN, chaves AWS) durante o docker build.',
      mitigation:
        'Fixe lockfiles e digests de imagem base, use proxies privados de artefatos, rode builds em runners efêmeros com OIDC sem chaves estáticas e gere proveniência SLSA.'
    },
    {
      name: 'Imagens Não Assinadas Implantadas Direto em Produção',
      symptom:
        'Um atacante com acesso de push no registry sobrescreve uma tag ou um engenheiro sobe um build local direto em prod, pulando os scans do CI.',
      mitigation:
        'Assine toda imagem de CI com Cosign (Sigstore keyless OIDC ou KMS) e imponha política Kyverno/OPA rejeitando qualquer Pod sem assinatura válida.'
    },
    {
      name: 'Descoberta de Zero-Day Sem SBOM',
      symptom:
        'Uma vulnerabilidade crítica (como Log4Shell ou XZ Utils) é anunciada; times gastam dias buscando em centenas de repositórios e ainda perdem JARs transitivos.',
      mitigation:
        'Gere e armazene um SBOM CycloneDX/SPDX junto a cada imagem no build para consultar todos os serviços afetados em segundos.'
    }
  ],
  codeExample: {
    title: 'Política Kyverno — Exigir Assinatura Cosign e Execução Non-Root',
    summary:
      'Política de admissão no cluster bloqueando qualquer Pod com imagem não assinada ou tentando rodar como root.'
  },
  quiz: {
    'devsec-q1': {
      question:
        'Qual é o principal objetivo de segurança ao gerar um SBOM (Software Bill of Materials) durante os builds de CI?',
      options: [
        'Criptografar o tráfego HTTP entre microsserviços.',
        'Manter um inventário legível por máquina de todas as dependências diretas e transitivas para identificar serviços afetados em segundos quando surge um novo CVE.',
        'Substituir testes unitários e de integração.',
        'Comprimir camadas Docker para pulls mais rápidos.'
      ],
      explanation:
        'Um SBOM (SPDX ou CycloneDX) cataloga cada biblioteca, pacote de SO e versão dentro do artefato, transformando dias de investigação de zero-day em uma consulta de segundos.'
    },
    'devsec-q2': {
      question:
        'Como a assinatura de imagens com Cosign e um Admission Controller no Kubernetes (Kyverno/OPA) trabalham juntos?',
      options: [
        'Cosign escaneia código-fonte para SQL injection e Kyverno corrige o código.',
        'O CI assina imagens verificadas com Cosign após testes/scans, e o Admission Controller bloqueia qualquer Pod de subir no cluster se a assinatura faltar ou for inválida.',
        'Kyverno compila binários Go dentro do etcd.',
        'Cosign substitui certificados TLS no Ingress controller.'
      ],
      explanation:
        'Assinar no CI + verificar na Admissão cria uma cadeia criptográfica de custódia do código ao runtime, impedindo imagens adulteradas ou não verificadas.'
    },
    'devsec-q3': {
      question:
        'Por que runners de CI/CD devem autenticar na AWS/GCP via federação OIDC em vez de chaves IAM estáticas de longa duração?',
      options: [
        'Tokens OIDC são efêmeros, restritos a um repo/branch/workflow específico e eliminam segredos estáticos que poderiam vazar do CI.',
        'Federação OIDC dobra a largura de banda de rede.',
        'A AWS não suporta IAM roles.',
        'OIDC ignora RBAC dentro do Kubernetes.'
      ],
      explanation:
        'A federação de identidade OIDC emite credenciais efêmeras vinculadas a claims criptográficas (repo, branch, ambiente), eliminando rotação manual e reduzindo o raio de impacto.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Descreva como você protegeria uma cadeia de suprimentos de software ponta a ponta — do Pull Request do desenvolvedor ao Pod rodando em produção no Kubernetes.',
      strongAnswerHint:
        'Cubra: (1) Shift-left no PR: Gitleaks, Semgrep, SCA/lockfiles; (2) Runner efêmero com OIDC, imagem Distroless por digest, Trivy, SBOM CycloneDX, proveniência SLSA + assinatura Cosign; (3) Promoção GitOps por sha256; (4) Admission Controller (Kyverno/OPA) validando assinatura, non-root, readOnlyRootFilesystem e segredos dinâmicos via Vault.'
    },
    {
      prompt:
        'Como equilibrar gates rígidos de DevSecOps sem travar hotfixes urgentes durante incidentes em produção?',
      strongAnswerHint:
        'Separe gates bloqueantes (segredos vazados, imagens sem assinatura, CVEs Critical com exploit ativo/KEV) de achados rastreados com SLA; use imagens Distroless para cortar falsos positivos de SO; e tenha processo auditado e temporário de exceção break-glass em Policy-as-Code.'
    }
  ],
  furtherReadingNotes: [
    'Framework de mercado para integridade de build, atestação de proveniência e CI/CD resistente a adulteração.',
    'Assinatura e verificação keyless via OIDC para imagens de container, SBOMs e atestações de build.'
  ]
};
