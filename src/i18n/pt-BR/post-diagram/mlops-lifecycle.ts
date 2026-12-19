import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Inferência Online em Tempo Real vs Inferência Batch Pré-Computada',
      strengths:
        'Inferência online (REST/gRPC) calcula predições em <50 ms com contexto ao vivo (ex.: antifraude); inferência batch pré-computa milhões de predições à noite com baixo custo e serve de cache/DB.',
      weaknesses:
        'Serving online exige autoscaling, Feature Store de baixa latência e SLOs estritos; batch não reage a ações em tempo real do usuário.',
      bestFor:
        'Online para fraude, precificação dinâmica e ranking em tempo real; Batch para churn, recomendações por e-mail e previsão de demanda.'
    },
    {
      approach: 'Deploy Shadow vs Deploy Canary para Novos Modelos',
      strengths:
        'Modo Shadow espelha tráfego real ao modelo candidato sem devolver suas predições ao usuário, validando latência, memória e distribuições com risco zero.',
      weaknesses:
        'Shadow dobra temporariamente o custo de inferência e não mede métricas de interação do usuário (CTR/conversão) — que exigem divisão Canary/A-B.',
      bestFor:
        'Rodar Shadow primeiro para validar estabilidade e paridade, e depois promover para Canary/A-B de 5-10% para medir KPIs de negócio.'
    },
    {
      approach: 'Feature Store Unificada vs Scripts SQL/Python Ad-Hoc',
      strengths:
        'Uma Feature Store calcula definições uma vez e serve snapshots históricos point-in-time no treino e leituras <10 ms (Redis/DynamoDB) em produção, eliminando training-serving skew.',
      weaknesses:
        'Scripts ad-hoc são mais rápidos em notebooks pontuais, mas duplicar lógica entre Spark offline e Java/Python online quase sempre gera bugs silenciosos e data leakage.',
      bestFor:
        'Feature Store para modelos em produção com agregações em tempo real (ex.: tx_count_1h); transformações stateless simples podem viver no pipeline do modelo.'
    }
  ],
  failureModes: [
    {
      name: 'Training-Serving Skew & Vazamento Point-in-Time',
      symptom:
        'Um modelo de fraude atinge 0.98 de AUC offline, mas falha em produção porque o SQL de treino vazou features futuras ou calculou médias móveis diferente do serviço online.',
      mitigation:
        'Use uma Feature Store com joins point-in-time (ASOF joins) no treino e compartilhe a mesma definição de transformação entre materialização offline e serving online.'
    },
    {
      name: 'Degradação Silenciosa por Data ou Concept Drift',
      symptom:
        'O endpoint retorna HTTP 200 em 15 ms e os alertas de DevOps ficam verdes — mas a detecção de fraude cai 20% ao longo das semanas conforme o comportamento muda.',
      mitigation:
        'Monitore sinais específicos de ML além das métricas RED: PSI/KL-divergence das features de entrada (data drift), histogramas de score e acurácia com rótulos atrasados (concept drift) para acionar retreino.'
    },
    {
      name: 'Artefatos Não Reprodutíveis ("Funciona no Meu Notebook")',
      symptom:
        'Um arquivo model.pkl em produção não pode ser reconstruído nem auditado porque ninguém registrou o snapshot exato do dataset, pré-processamento ou seed.',
      mitigation:
        'Automatize o treino em pipelines versionados (Kubeflow/Airflow/Metaflow) e registre SHA de código, hash do dataset, hiperparâmetros e métricas em um Model Registry.'
    }
  ],
  codeExample: {
    title: 'Python — Checagem de Drift (PSI) & Gatilho Automático de Retreino',
    summary:
      'Calcula o Population Stability Index (PSI) entre a linha de base de treino e lotes ao vivo de inferência, disparando evento de retreino ao cruzar o limiar.'
  },
  quiz: {
    'mlops-q1': {
      question:
        'Por que um serviço de ML em produção pode ter 99,99% de uptime HTTP e 12 ms de p99 e ainda causar grandes prejuízos ao negócio?',
      options: [
        'Porque o Kubernetes reinicia pods a cada 5 minutos.',
        'Porque métricas tradicionais de DevOps medem apenas saúde da infraestrutura, não data drift ou concept drift em que as predições perdem acurácia em silêncio.',
        'Porque o Redis faz cache de códigos de status HTTP.',
        'Porque Model Registries deixam handshakes TLS lentos.'
      ],
      explanation:
        'Sistemas de ML falham em silêncio: um modelo pode responder HTTP 200 rápido com predições ruins quando as distribuições de entrada ou relações do mundo real mudam.'
    },
    'mlops-q2': {
      question:
        'Qual problema a arquitetura dupla offline/online de uma Feature Store resolve principalmente?',
      options: [
        'Substituir o Git para código Python.',
        'Eliminar training-serving skew e data leakage point-in-time servindo definições consistentes de features para treino batch e inferência de baixa latência.',
        'Comprimir pesos de GPU para rodar no navegador.',
        'Criptografar tópicos Kafka.'
      ],
      explanation:
        'Ao materializar features históricas point-in-time para treino e chave-valor em baixa latência para serving a partir de uma única definição, a Feature Store evita skew e vazamento.'
    },
    'mlops-q3': {
      question:
        'Ao lançar um novo modelo de detecção de fraude, por que times costumam rodar um deploy Shadow antes de um teste Canary A/B?',
      options: [
        'O modo Shadow espelha requisições reais para o novo modelo sem afetar decisões ao usuário, validando latência, erros e distribuições de score com risco zero.',
        'O modo Shadow elimina a necessidade de Model Registry.',
        'O modo Shadow treina o modelo diretamente nos headers HTTP de produção.',
        'O modo Shadow usa metade da CPU de servir um único modelo.'
      ],
      explanation:
        'Deploys Shadow testam o modelo candidato sob tráfego e concorrência reais sem arriscar decisões ruins aos usuários antes de avançar para Canary/A-B.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Projete uma plataforma MLOps ponta a ponta para um modelo antifraude em tempo real que pontua transações em <30 ms e retreina com segurança quando padrões de fraude mudam.',
      strongAnswerHint:
        'Cubra: (1) Pipeline streaming (Kafka -> Flink) gravando agregações na Online Feature Store (Redis) e histórico no Lakehouse/Offline Store; (2) Pipeline de treino reprodutível + MLflow Model Registry; (3) Serving KServe/Triton com leitura <10 ms; (4) Shadow -> Canary com gates de latência e precisão/recall; (5) Monitor de drift (PSI + chargebacks atrasados) disparando retreino automatizado.'
    },
    {
      prompt:
        'Explique a diferença entre Data Drift e Concept Drift e como monitorar cada um em produção.',
      strongAnswerHint:
        'Data drift é mudança na distribuição de entrada P(X) (ex.: ticket médio sobe em feriados), medido na hora via PSI ou KS nos logs de inferência. Concept drift é mudança em P(y|X) (ex.: fraudadores mudam tática), exigindo rótulos de verdade-terrestre atrasados (chargebacks) para medir acurácia/F1 real.'
    }
  ],
  furtherReadingNotes: [
    'Taxonomia fundamental de níveis de maturidade MLOps (Nível 0 manual -> Nível 2 CI/CD/CT automatizado).',
    'Guia prático de feature stores, data leakage, aprendizado contínuo e monitoramento de drift em produção.'
  ]
};
