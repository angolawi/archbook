import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Ops Manual',
      title: 'Deploys manuais via SSH e servidores snowflake causam incidentes',
      summary: [
        'Quando engenheiros compilam no notebook e sobem via SSH em produção, cada servidor diverge aos poucos virando um snowflake sem documentação.',
        'Uma release que funcionou em staging quebra em produção por causa de um patch esquecido ou edição manual no Nginx.'
      ],
      callout: { label: 'Antipadrão', text: 'Servidores snowflake transformam rollbacks em adivinhação e incidentes de madrugada em horas de depuração.' },
      metrics: {
        strategy: { label: 'DEPLOY', value: 'SSH Manual' },
        blast: { label: 'RAIO IMPACTO', value: '100% Frota' },
        drift: { label: 'CONFIG DRIFT', value: 'Alto!' },
        mttr: { label: 'MTTR ROLLBACK', value: '45 min' }
      }
    },
    2: {
      shortLabel: 'CI Imutável',
      title: 'Construa uma única vez em um artefato OCI imutável por sha256',
      summary: [
        'O CI compila, executa testes unitários/integração e empacota uma única imagem imutável fixada pelo digest criptográfico sha256.',
        'Em vez de recompilar por ambiente, exatamente os mesmos bytes avançam de dev para staging e produção.'
      ],
      changes: [
        'Runner de CI automatizado compila e testa em cada PR',
        'Artefato fixado por digest sha256 imutável (nunca :latest)'
      ],
      metrics: {
        strategy: { label: 'ARTEFATO', value: 'sha256 OCI' },
        blast: { label: 'PARIDADE', value: '100% Exata' },
        drift: { label: 'CONFIG DRIFT', value: 'Reduzido' },
        mttr: { label: 'LEAD TIME', value: '12 min' }
      }
    },
    3: {
      shortLabel: 'Terraform IaC',
      title: 'Declare infraestrutura em nuvem no Terraform com lock de estado remoto',
      summary: [
        'VPCs, bancos e clusters Kubernetes são declarados em módulos Terraform em vez de cliques no console da nuvem.',
        'O estado remoto com lock impede que dois engenheiros corrompam a infraestrutura em applies simultâneos.'
      ],
      metrics: {
        strategy: { label: 'INFRA', value: 'Terraform IaC' },
        blast: { label: 'STATE LOCK', value: 'DynamoDB ✓' },
        drift: { label: 'CONFIG DRIFT', value: 'Detectável' },
        mttr: { label: 'REPRODUTÍVEL', value: '100%' }
      }
    },
    4: {
      shortLabel: 'GitOps Pull',
      title: 'GitOps pull-based reconcilia o estado do cluster continuamente',
      summary: [
        'Em vez de o CI rodar kubectl apply com tokens admin, o ArgoCD/Flux roda dentro do cluster e puxa o YAML desejado do Git.',
        'Qualquer edição manual fora do Git é detectada como drift e corrigida automaticamente para o commit.'
      ],
      callout: { label: 'Ideia-chave', text: 'Credenciais de cluster-admin nunca saem do cluster; o Git vira a fonte única e auditável de verdade.' },
      metrics: {
        strategy: { label: 'SINCRONIA', value: 'Pull GitOps' },
        blast: { label: 'CHAVES NO CI', value: 'Sem chave cluster' },
        drift: { label: 'CONFIG DRIFT', value: 'Auto-curado ✓' },
        mttr: { label: 'MTTR ROLLBACK', value: 'git revert' }
      }
    },
    5: {
      shortLabel: 'Blue-Green',
      title: 'Blue-Green vira 100% do tráfego instantaneamente entre duas frotas',
      summary: [
        'Blue-Green mantém dois ambientes idênticos: Blue atende o tráfego enquanto Green aquece e passa por smoke tests.',
        'Virar o roteador dá cutover e rollback em segundos, mas exige 2x capacidade computacional durante o deploy.'
      ],
      metrics: {
        strategy: { label: 'ROLLOUT', value: 'Blue-Green' },
        blast: { label: 'VIRADA', value: '0% -> 100%' },
        drift: { label: 'CUSTO CAPAC.', value: '2x Compute' },
        mttr: { label: 'MTTR ROLLBACK', value: '< 5s ✓' }
      }
    },
    6: {
      shortLabel: 'Canary',
      title: 'Canary desvia 5-10% do tráfego e valida promoção por SLOs',
      summary: [
        'O Argo Rollouts roteia uma fatia de 10% ao pod Canary enquanto o Prometheus checa taxa de 5xx e latência p99 a cada 30s.',
        'Se um bug passar pelos testes, apenas 10% das requisições são afetadas e o controller aborta automaticamente.'
      ],
      metrics: {
        strategy: { label: 'ROLLOUT', value: 'Canary 10%' },
        blast: { label: 'RAIO IMPACTO', value: 'Fatia 10% ✓' },
        drift: { label: 'GATE SLO', value: 'Prometheus' },
        mttr: { label: 'AUTO-ABORT', value: '< 30s ✓' }
      }
    },
    7: {
      shortLabel: 'Expand-Contract',
      title: 'Expand-and-Contract mantém schemas compatíveis durante rollouts',
      summary: [
        'Durante deploys Canary ou Rolling, pods v1 e v2 rodam simultaneamente contra o mesmo banco PostgreSQL.',
        'Adicionar colunas novas primeiro, fazer escrita dupla e remover colunas antigas só em release futura evita erros 500.'
      ],
      metrics: {
        strategy: { label: 'MIGRAÇÃO', value: 'Expand-Contract' },
        blast: { label: 'DOWNTIME', value: '0 ms ✓' },
        drift: { label: 'COMPATIBILIDADE', value: 'v1 + v2 seguro' },
        mttr: { label: 'ROLLBACK', value: 'Seguro ✓' }
      }
    },
    8: {
      shortLabel: 'Métricas DORA',
      title: 'Métricas DORA equilibram velocidade de entrega e estabilidade',
      summary: [
        'Times de elite acompanham quatro sinais DORA: Frequência de Deploy, Lead Time, Taxa de Falha de Mudança e MTTR.',
        'Velocidade sem segurança explode falhas; gates Canary automatizados e GitOps mantêm vazão e confiabilidade altas.'
      ],
      metrics: {
        strategy: { label: 'FREQ. DEPLOY', value: 'Sob demanda' },
        blast: { label: 'LEAD TIME', value: '< 1 hora' },
        drift: { label: 'TAXA FALHA', value: '< 5%' },
        mttr: { label: 'MTTR', value: '< 15 min' }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Experimente Canary vs Blue-Green, GitOps e releases com falha',
      summary: [
        'Injete uma release defeituosa ou desative o GitOps para ver como a estratégia de rollout controla o raio de impacto e a recuperação.'
      ]
    }
  },
  sandbox: {
    hint: 'Alterne a estratégia de rollout e injete uma release defeituosa para comparar o raio de impacto.',
    controls: {
      strategy: {
        label: 'Estratégia de Deploy',
        options: {
          canary: 'Canary (10% Progressivo)',
          'blue-green': 'Blue-Green (Virada 100%)'
        }
      },
      gitops: { label: 'Reconciliação Auto GitOps' },
      badRelease: { label: 'Injetar Release v1.5.0 com Falha (5xx)' }
    }
  }
};
