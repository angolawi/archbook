import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Ataque Supply',
      title: 'Dependências não verificadas e bypass de CI comprometem produção',
      summary: [
        'Atacantes miram o próprio pipeline: pacotes typosquatted roubam tokens estáticos do CI ou imagens locais sobem direto para prod.',
        'Sem proveniência criptográfica, o Kubernetes não distingue um build confiável de um container adulterado.'
      ],
      callout: { label: 'Risco na cadeia', text: 'Se você só escaneia no CI, qualquer pessoa com acesso ao registry ou kubectl pode contornar as checagens.' },
      metrics: {
        gate: { label: 'PORTA CLUSTER', value: 'Nenhuma!' },
        sig: { label: 'PROVENIÊNCIA', value: 'Sem Assinatura' },
        sbom: { label: 'RASTREIO CVE', value: 'Dias de grep' },
        runtime: { label: 'SEGREDOS CI', value: 'Chaves Fixas!' }
      }
    },
    2: {
      shortLabel: 'Shift-Left PR',
      title: 'Checagens shift-left pegam segredos e falhas SAST/SCA já no PR',
      summary: [
        'Pipelines de PR rodam varredura de segredos (Gitleaks), análise estática (Semgrep) e SCA antes mesmo do merge.',
        'Corrigir vulnerabilidades no PR custa 10x menos do que remediar em produção.'
      ],
      metrics: {
        gate: { label: 'PORTA PR', value: 'SAST + SCA' },
        sig: { label: 'SEGREDOS', value: 'Gitleaks ✓' },
        sbom: { label: 'LOCKFILE', value: 'SHAs Fixos' },
        runtime: { label: 'FEEDBACK', value: '< 2 min' }
      }
    },
    3: {
      shortLabel: 'Runners OIDC',
      title: 'Runners efêmeros com OIDC eliminam credenciais estáticas da nuvem',
      summary: [
        'Em vez de guardar chaves longas da AWS/GCP no CI, o runner troca um token OIDC curto por credenciais IAM temporárias.',
        'Mesmo se um log de build vazar, o token expira em minutos e não pode ser reutilizado fora.'
      ],
      metrics: {
        gate: { label: 'AUTH CI', value: 'Federação OIDC' },
        sig: { label: 'CHAVES FIXAS', value: '0 Guardadas ✓' },
        sbom: { label: 'TTL', value: '15 min' },
        runtime: { label: 'RAIO IMPACTO', value: '1 Repo/Branch' }
      }
    },
    4: {
      shortLabel: 'Distroless',
      title: 'Imagens Distroless removem shells e reduzem CVEs de SO em 80%+',
      summary: [
        'Builds multi-stage compilam em imagem SDK completa e copiam apenas o binário/JAR para uma imagem Distroless mínima.',
        'Sem bash, curl ou apt no container, atacantes perdem ferramentas de pós-exploração.'
      ],
      metrics: {
        gate: { label: 'IMAGEM BASE', value: 'Distroless' },
        sig: { label: 'CVES DE SO', value: '-85% Superfície' },
        sbom: { label: 'SHELL/CURL', value: 'Removidos ✓' },
        runtime: { label: 'TAMANHO', value: '45 MB' }
      }
    },
    5: {
      shortLabel: 'SBOM & Trivy',
      title: 'Gere SBOMs CycloneDX e escaneie imagens antes do push',
      summary: [
        'Trivy/Syft inspeciona cada pacote de SO e linguagem na imagem final, emitindo um SBOM legível por máquina junto ao digest sha256.',
        'Quando surge um zero-day, a segurança consulta o catálogo SBOM e acha serviços afetados em segundos.'
      ],
      metrics: {
        gate: { label: 'SCAN TRIVY', value: '0 Críticos ✓' },
        sig: { label: 'FORMATO SBOM', value: 'CycloneDX' },
        sbom: { label: 'BUSCA 0-DAY', value: '< 5 segundos ✓' },
        runtime: { label: 'ATESTAÇÃO', value: 'Anexada' }
      }
    },
    6: {
      shortLabel: 'Cosign & SLSA',
      title: 'Cosign assina imagens e proveniência SLSA criptograficamente',
      summary: [
        'Após passar nos scans, o CI assina o digest da imagem com Cosign (Sigstore keyless OIDC) e registra no log de transparência.',
        'Qualquer bit alterado após o build invalida a assinatura imediatamente.'
      ],
      metrics: {
        gate: { label: 'ASSINATURA', value: 'Cosign Keyless' },
        sig: { label: 'NÍVEL SLSA', value: 'Proveniência v1' },
        sbom: { label: 'TRANSPARÊNCIA', value: 'Log Rekor ✓' },
        runtime: { label: 'ANTI-ADULT.', value: 'Preso ao sha256' }
      }
    },
    7: {
      shortLabel: 'Admission Gate',
      title: 'Admission Controllers Kyverno/OPA bloqueiam pods sem assinatura',
      summary: [
        'Antes de gravar no etcd, o webhook de admissão verifica a assinatura Cosign e exige runAsNonRoot + remoção de capabilities.',
        'Nem mesmo alguém com acesso ao kubectl consegue subir um container não assinado ou root.'
      ],
      metrics: {
        gate: { label: 'ADMISSÃO', value: 'Kyverno Enforce' },
        sig: { label: 'POD S/ ASSIN.', value: 'Rejeitado 403 ✓' },
        sbom: { label: 'SECURITY CTX', value: 'Non-Root ✓' },
        runtime: { label: 'CAPABILITIES', value: 'Drop ALL ✓' }
      }
    },
    8: {
      shortLabel: 'Runtime & Vault',
      title: 'Segredos curtos no Vault e alertas eBPF fecham a defesa em profundidade',
      summary: [
        'O External Secrets Operator injeta leases curtos do Vault nos Pods em vez de segredos fixos no Git.',
        'Monitores eBPF em runtime (Falco/Tetragon) alertam na hora se um container tentar abrir shell ou conexão inesperada.'
      ],
      metrics: {
        gate: { label: 'SEGREDOS', value: 'Vault Dinâmico' },
        sig: { label: 'RUNTIME', value: 'Monitor eBPF' },
        sbom: { label: 'CADEIA', value: 'PR -> Pod ✓' },
        runtime: { label: 'MENOR PRIV.', value: 'Imposto ✓' }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Teste assinatura Cosign e Admission Control contra pushes não autorizados',
      summary: [
        'Simule um push não assinado com o Admission Control ligado vs desligado para ver como a fronteira do cluster bloqueia bypasses.'
      ]
    }
  },
  sandbox: {
    hint: 'Simule um push sem assinatura e alterne o Admission Controller Kyverno/OPA.',
    controls: {
      cosign: { label: 'Assinatura Cosign + SBOM no CI' },
      admission: { label: 'Gate de Admissão Kyverno / OPA' },
      rogueImage: { label: 'Simular Push Não Assinado (Bypass)' }
    }
  }
};
