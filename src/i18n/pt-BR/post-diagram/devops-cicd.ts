import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Deploy Push no CI vs GitOps Pull-Based (ArgoCD / Flux)',
      strengths:
        'Deploy push via CI é simples de configurar no início; GitOps pull-based mantém credenciais admin dentro do cluster, reconcilia drift continuamente e gera trilha de auditoria no Git.',
      weaknesses:
        'Push vaza tokens amplos do cluster para runners de CI e ignora edições manuais; GitOps exige separar repositório de código e manifestos e gerenciar sync waves.',
      bestFor:
        'GitOps pull-based (ArgoCD/Flux) para frotas Kubernetes em produção; push apenas para ambientes efêmeros de preview.'
    },
    {
      approach: 'Deploy Blue-Green vs Canary Progressivo',
      strengths:
        'Blue-Green oferece virada instantânea e rollback em 1s sem misturar versões; Canary limita o raio de impacto (5% -> 25% -> 100%) validando erros e latência p99 automaticamente.',
      weaknesses:
        'Blue-Green dobra temporariamente a capacidade computacional e ainda atinge 100% dos usuários na virada; Canary exige análise por métricas e schemas compatíveis.',
      bestFor:
        'Canary progressivo para microsserviços de alto tráfego; Blue-Green para monolitos ou viradas estritas de versão única.'
    },
    {
      approach: 'Rebuild por Ambiente vs Artefatos Imutáveis (Build Once)',
      strengths:
        'Compilar uma imagem OCI imutável fixada por Git SHA + digest sha256 e promover os mesmos bytes por Staging -> Prod garante que o que foi testado é o que roda.',
      weaknesses:
        'Recompilar por ambiente parece simples em scripts ingênuos, mas mudanças sutis em dependências quebram a paridade.',
      bestFor:
        'Promoção de digest imutável (build once, configure via ConfigMaps/Secrets externos) em todos os ambientes de produção.'
    }
  ],
  failureModes: [
    {
      name: 'Servidores Snowflake & Configuration Drift',
      symptom:
        'Engenheiros corrigem um Ingress ou Security Group manualmente pelo console às 3h da manhã; semanas depois o próximo deploy sobrescreve a correção.',
      mitigation:
        'Imponha Infraestrutura como Código (Terraform com state locking remoto) e auto-sync/self-heal no GitOps para bloquear ou reverter edições manuais.'
    },
    {
      name: 'Migrações de Banco Quebrando Durante Rollouts',
      symptom:
        'Um deploy Canary ou Rolling renomeia ou remove uma coluna no PostgreSQL enquanto pods antigos ainda atendem 50% do tráfego, gerando HTTP 500 em massa.',
      mitigation:
        'Use sempre o padrão Expand-and-Contract: adicione a coluna nova, faça escrita dupla, faça backfill, migre leituras e só remova a coluna antiga em release futura.'
    },
    {
      name: 'Tags Mutáveis :latest Escondendo Código Não Testado',
      symptom:
        'Deployments referenciam my-api:latest; um hotfix sobrescreve a tag e metade dos pods sobe com v1 e metade com v2 inesperadamente.',
      mitigation:
        'Fixe deployments por Git SHA + digest sha256 imutável (my-api@sha256:...) e desative sobrescrita de tags no registry.'
    }
  ],
  codeExample: {
    title: 'Argo Rollouts — Canary Automatizado com Análise SLO no Prometheus',
    summary:
      'Rollout Canary progressivo desviando 10% -> 30% -> 60% -> 100% do tráfego com gates automáticos de taxa de 5xx e latência p99.'
  },
  quiz: {
    'devops-q1': {
      question:
        'Por que o GitOps prefere um controller pull-based dentro do cluster (ArgoCD/Flux) em vez de o GitHub Actions rodar kubectl apply diretamente?',
      options: [
        'GitOps pull-based elimina a necessidade de registries de containers.',
        'O cluster puxa o estado desejado do Git sem expor credenciais de cluster-admin para runners externos de CI, e detecta/cura drift continuamente.',
        'O GitHub Actions não consegue executar arquivos YAML.',
        'GitOps pull-based compila bytecode Java mais rápido.'
      ],
      explanation:
        'No GitOps pull-based, o CI externo apenas compila artefatos imutáveis e abre commit no Git. O agente interno detém as permissões localmente e reconcilia o estado continuamente.'
    },
    'devops-q2': {
      question:
        'Você precisa renomear a coluna full_name para display_name em uma tabela PostgreSQL de alto tráfego durante um rollout Canary sem downtime. Qual sequência evita erros 500?',
      options: [
        'Rodar ALTER TABLE RENAME COLUMN em um initContainer antes dos novos pods subirem.',
        'Usar Expand-and-Contract: adicionar display_name, fazer escrita dupla, backfill, migrar leituras para display_name e remover full_name em uma release posterior.',
        'Pausar o Canary em 50% e atualizar linhas manualmente via psql.',
        'Usar deploy Blue-Green para que ambos os bancos compartilhem o mesmo lock.'
      ],
      explanation:
        'Durante updates Canary ou Rolling, versões antigas e novas rodam juntas. Expand-and-Contract mantém ambos os schemas compatíveis entre versões sobrepostas.'
    },
    'devops-q3': {
      question:
        'Qual conjunto de quatro métricas o framework DORA utiliza para medir performance de entrega de software?',
      options: [
        'Linhas de Código, Story Points, Cobertura de Testes e Uso de CPU.',
        'Frequência de Deploy, Lead Time para Mudanças, Taxa de Falha de Mudanças e Tempo para Restaurar Serviço (MTTR).',
        'MTBF, IOPS de Disco, Custo por Pod e Contagem de PRs.',
        'SLA de Uptime, Queima de Error Budget, Velocidade de Sprint e Complexidade Ciclomática.'
      ],
      explanation:
        'DORA equilibra vazão (Frequência de Deploy, Lead Time) com estabilidade (Taxa de Falha, MTTR) para que velocidade nunca comprometa confiabilidade.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Projete um pipeline CI/CD para um serviço crítico de pagamentos onde uma release ruim afete menos de 5% das requisições e faça rollback automático em menos de 60 segundos.',
      strongAnswerHint:
        'Build único com digest sha256 imutável + testes; commit no repo GitOps; ArgoCD sincroniza Argo Rollout Canary (peso 5%) com AnalysisTemplate consultando Prometheus (taxa 5xx e p99 a cada 15-30s); em violação o Argo aborta e devolve 100% do tráfego ao estável mantendo compatibilidade de banco Expand-and-Contract.'
    },
    {
      prompt:
        'Como você evita corrupção de estado do Terraform e drift quando 30 engenheiros modificam infraestrutura em nuvem simultaneamente?',
      strongAnswerHint:
        'Armazene o estado remotamente (S3 + lock no DynamoDB ou Terraform Cloud), isole o raio de impacto em workspaces pequenos por serviço/ambiente, execute terraform plan em PRs via CI, restrinja escrita no console a break-glass e agende detecção periódica de drift.'
    }
  ],
  furtherReadingNotes: [
    'Benchmarks e capacidades baseados em pesquisa para Frequência de Deploy, Lead Time, Taxa de Falha e MTTR.',
    'Os quatro princípios centrais: Declarativo, Versionado e Imutável, Puxado Automaticamente e Reconciliado Continuamente.'
  ]
};
