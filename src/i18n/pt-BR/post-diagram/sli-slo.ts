import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'SLO de 99,9% vs SLO de 99,99%',
      strengths:
        '99,9% oferece 43 min/mês de orçamento — deploys rápidos e simplicidade de região única multi-AZ.',
      weaknesses:
        '99,99% (4,3 min/mês) exige failover multirregião automatizado, migrações de schema sem downtime e congelamentos rígidos de mudança.',
      bestFor:
        'Reserve 99,99%+ estritamente para trilhos centrais de pagamento, gateways de autenticação e control planes.'
    },
    {
      approach: 'Alertas por Burn Rate vs Alertas por Limiar Bruto',
      strengths:
        'Burn rates multi-janela só acionam o plantão diante de ameaças reais ao SLO percebido pelo usuário, eliminando ruído às 3h da manhã.',
      weaknesses:
        'Exige SLIs bem definidos e volume suficiente de requisições para evitar falsos positivos em baixo tráfego.',
      bestFor: 'Escalas de plantão em produção para microsserviços voltados ao cliente.'
    }
  ],
  failureModes: [
    {
      name: 'SLO Impossível Acima das Dependências em Série',
      symptom:
        'Produto assume um SLA de 99,95% enquanto chama sincronamente três APIs externas de 99,9% (máximo composto = 99,7%).',
      mitigation:
        'Calcule a disponibilidade composta antes do compromisso, rebaixe dependências não críticas para fallbacks assíncronos/em cache ou adicione provedores redundantes.'
    },
    {
      name: 'Contar Erros 4xx de Cliente como Falhas de Servidor',
      symptom:
        'Um bug no app mobile envia payloads inválidos (HTTP 400), queimando falsamente 100% do error budget do servidor e acordando o plantão de backend.',
      mitigation:
        'Classifique 5xx e timeouts como falhas de servidor nos SLIs de disponibilidade; monitore picos de 4xx separadamente como sinal de qualidade do cliente.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Micrometer — Contador de SLI Bom/Válido Centrado no Usuário',
    summary:
      'Classifica requisições HTTP em buckets de SLI bons vs ruins (excluindo erros 4xx de cliente) para o Prometheus avaliar burn rates multi-janela diretamente.'
  },
  quiz: {
    'slo-q1': {
      question:
        'Uma API de pagamentos promete um SLO mensal de disponibilidade de 99,9% (janela de 30 dias = 43.200 minutos). Quanto de error budget mensal isso oferece?',
      options: [
        '43,2 minutos (0,1% de 43.200 minutos).',
        '4,3 minutos.',
        '7,2 horas.',
        '21,6 minutos.'
      ],
      explanation:
        '0,1% de 43.200 minutos = 43,2 minutos. Subir para 99,99% reduz esse orçamento em 10× para apenas 4,32 minutos.'
    },
    'slo-q2': {
      question:
        'Seu serviço de checkout chama sincronamente quatro microsserviços independentes, cada um com SLO de disponibilidade de 99,9%. Qual é a disponibilidade composta aproximada se todos os quatro forem dependências críticas?',
      options: [
        '~99,6% (0,999^4 ≈ 0,996).',
        '99,9% (o elo mais fraco).',
        '99,99% (os erros se compensam na média).',
        '99,975%.'
      ],
      explanation:
        'Dependências em série se multiplicam: 0,999^4 ≈ 99,60%. Para superar 99,9%, você precisa tirar chamadas não críticas do caminho síncrono ou adicionar fallbacks redundantes.'
    },
    'slo-q3': {
      question:
        'Por que times de SRE preferem alertas de burn rate multi-janela em vez de alertas de "CPU > 80%" para acionar o plantão?',
      options: [
        'Alertas de burn rate só acionam quando erros ou latência visíveis ao usuário consomem o error budget rápido, ignorando picos inofensivos de recurso.',
        'Métricas de CPU não podem ser coletadas em containers JVM.',
        'Alertas de burn rate revertem automaticamente migrações quebradas de banco de dados.',
        'Alertas de SLO nunca precisam de instrumentação de monitoramento.'
      ],
      explanation:
        'CPU alta com respostas rápidas e sem erro é um sinal de planejamento de capacidade, não uma emergência às 3h da manhã. Alertas por burn rate alinham o plantão diretamente ao impacto no usuário.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você desenharia SLIs para um pipeline assíncrono de consumidores Kafka que liquida pagamentos?',
      strongAnswerHint:
        'Combine atualidade (% de eventos processados em até N segundos do timestamp do evento), corretude (% liquidado sem ir para DLQ nem divergir na conciliação) e durabilidade ponta a ponta.'
    },
    {
      prompt: 'O que acontece quando um time esgota 100% do seu error budget mensal?',
      strongAnswerHint:
        'Congele lançamentos de features não emergenciais e dedique a capacidade de engenharia a trabalho de confiabilidade (ações de postmortem, rollbacks canário automatizados, testes de carga) até o budget se recuperar.'
    }
  ],
  furtherReadingNotes: [
    'Capítulo fundamental diferenciando SLIs, SLOs e SLAs com exemplos reais de produção.',
    'Equações práticas para políticas de alerta multi-janela e multi-burn-rate.'
  ]
};
