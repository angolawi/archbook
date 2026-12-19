import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Armadilha NB',
      title: 'Notebooks ad-hoc sofrem de training-serving skew e degradação silenciosa',
      summary: [
        'Quando cientistas treinam em SQL ad-hoc e engenheiros reescrevem features em Java/Python, divergências sutis destroem a acurácia em produção.',
        'Pior: a latência HTTP 200 continua verde mesmo quando mudanças no comportamento dos usuários degradam as predições.'
      ],
      callout: { label: 'Falha silenciosa', text: 'Modelos de ML falham em silêncio — 99,99% de uptime HTTP pode esconder uma queda de 25% na detecção de fraude.' },
      metrics: {
        skew: { label: 'TRAIN-SERVE', value: 'Skew Alto!' },
        rollout: { label: 'LINHAGEM', value: 'model.pkl?' },
        drift: { label: 'MONITOR DRIFT', value: 'Nenhum' },
        retrain: { label: 'RETREINO', value: 'Manual' }
      }
    },
    2: {
      shortLabel: 'Feature Store',
      title: 'Uma Feature Store serve features consistentes offline e online',
      summary: [
        'Transformações são definidas uma única vez e materializadas no Offline Store (Parquet/Iceberg) para treino e no Online Store (Redis) para <10 ms em produção.',
        'Joins point-in-time evitam vazamento de dados futuros durante o treinamento.'
      ],
      metrics: {
        skew: { label: 'TRAIN-SERVE', value: '0 Skew ✓' },
        rollout: { label: 'LEITURA ONLINE', value: '< 8 ms Redis' },
        drift: { label: 'VAZAMENTO', value: 'ASOF Join ✓' },
        retrain: { label: 'REUSO', value: 'Catálogo Único' }
      }
    },
    3: {
      shortLabel: 'Treino & Registry',
      title: 'Treino automatizado registra linhagem e artefatos no Model Registry',
      summary: [
        'Pipelines versionados (Kubeflow/Airflow) treinam em snapshots imutáveis e gravam SHA do código, hiperparâmetros e AUC no MLflow.',
        'Apenas modelos que superam a linha de base de produção são promovidos de Staging para Production.'
      ],
      metrics: {
        skew: { label: 'REPRODUTÍVEL', value: 'SHA Código+Dado' },
        rollout: { label: 'REGISTRY', value: 'MLflow v2' },
        drift: { label: 'GATE EVAL', value: 'AUC > 0.92 ✓' },
        retrain: { label: 'ROLLBACK', value: '1-Clique ✓' }
      }
    },
    4: {
      shortLabel: 'Online vs Batch',
      title: 'Escolha inferência online (<30 ms) vs batch pré-computada por caso',
      summary: [
        'Fraude e precificação dinâmica exigem serving online REST/gRPC com leitura em tempo real no Redis.',
        'Scores de churn e recomendações diárias rodam como jobs batch noturnos baratos cacheados em Postgres/Redis.'
      ],
      metrics: {
        skew: { label: 'P99 ONLINE', value: '18 ms' },
        rollout: { label: 'CUSTO BATCH', value: '-80% Compute' },
        drift: { label: 'FRESCOR', value: 'ms vs 24h' },
        retrain: { label: 'SERVING', value: 'KServe/Triton' }
      }
    },
    5: {
      shortLabel: 'Modo Shadow',
      title: 'Deploys Shadow testam novos modelos em tráfego real sem risco ao usuário',
      summary: [
        'O tráfego de produção é espelhado de forma assíncrona para o Candidato v2 enquanto Prod v1 continua respondendo aos usuários.',
        'Times comparam latência, memória e distribuições de score antes de expor um único cliente.'
      ],
      metrics: {
        skew: { label: 'RISCO USUÁRIO', value: '0% (Espelhado)' },
        rollout: { label: 'MODO', value: 'Shadow v2' },
        drift: { label: 'PARIDADE SCORE', value: 'Verificada ✓' },
        retrain: { label: 'COMPUTE', value: '2x Temporário' }
      }
    },
    6: {
      shortLabel: 'Canary A/B',
      title: 'Splits Canary A/B validam KPIs reais de negócio antes de 100%',
      summary: [
        'Após passar no Shadow, 10% do tráfego real vai para o v2 para medir métricas de negócio como conversão, precisão ou chargeback.',
        'Guardrails automáticos revertem para v1 se latência ou erros passarem do limite.'
      ],
      metrics: {
        skew: { label: 'DIVISÃO', value: '90% / 10%' },
        rollout: { label: 'GANHO KPI', value: '+3.2% Recall' },
        drift: { label: 'LATÊNCIA P99', value: '19 ms ✓' },
        retrain: { label: 'PROMOÇÃO', value: 'Seguro -> 100%' }
      }
    },
    7: {
      shortLabel: 'Monitor Drift',
      title: 'Monitore Data Drift P(X) e Concept Drift P(y|X) continuamente',
      summary: [
        'Data drift (medido por PSI nas features de entrada) alerta imediatamente quando o tráfego diverge dos dados de treino.',
        'Concept drift acompanha rótulos atrasados (ex.: chargebacks) para detectar quando a relação do mundo real mudou.'
      ],
      metrics: {
        skew: { label: 'DATA DRIFT', value: 'PSI = 0.31!' },
        rollout: { label: 'CONCEPT DRIFT', value: 'AUC -8%' },
        drift: { label: 'ALERTA', value: 'Disparado ✓' },
        retrain: { label: 'AÇÃO', value: 'Disparar CT' }
      }
    },
    8: {
      shortLabel: 'Loop CT',
      title: 'Continuous Training (CT) fecha o ciclo do drift ao re-deploy seguro',
      summary: [
        'Um evento de drift dispara retreino automatizado com dados frescos da Feature Store, registra v3, valida em Shadow e promove com segurança.'
      ],
      metrics: {
        skew: { label: 'SKEW', value: '0 (Feature Store)' },
        rollout: { label: 'PROMOÇÃO', value: 'Shadow -> Canary' },
        drift: { label: 'DRIFT', value: 'Recuperado ✓' },
        retrain: { label: 'MATURIDADE', value: 'MLOps Nível 2' }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Experimente Feature Store, Shadow vs Canary e Data Drift',
      summary: [
        'Alterne a Feature Store, troque entre rollout Shadow e Canary e injete Data Drift para observar o retreino automatizado.'
      ]
    }
  },
  sandbox: {
    hint: 'Injete Data Drift e compare rollouts Shadow vs Canary com ou sem Feature Store.',
    controls: {
      featureStore: { label: 'Feature Store Unificada' },
      rolloutMode: {
        label: 'Estratégia de Rollout',
        options: {
          shadow: 'Modo Shadow (Espelhado)',
          canary: 'Canary A/B (10% Ao Vivo)'
        }
      },
      driftDetected: { label: 'Injetar Data Drift (PSI > 0.25)' }
    }
  }
};
