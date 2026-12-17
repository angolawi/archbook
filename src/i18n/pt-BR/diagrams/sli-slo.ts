import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  sandbox: {
    hint: 'Ajuste a meta de SLO, dependências em série, fallback suave e taxa de erro do incidente para ver o error budget queimar.',
    controls: {
      sloTarget: {
        label: 'SLO Mensal',
        options: {
          '99.5': '99,5% (3,6 h/mês)',
          '99.9': '99,9% (43,2 min/mês)',
          '99.95': '99,95% (21,6 min/mês)',
          '99.99': '99,99% (4,3 min/mês)'
        }
      },
      serialDeps: {
        label: 'Deps em Série'
      },
      gracefulDegrade: {
        label: 'Fallback Soft-Dep'
      },
      incidentErrPct: {
        label: 'Erro Atual %',
        unit: '%'
      }
    },
    metricLabels: {
      budget: 'ORÇAMENTO 30D',
      comp: 'COMPOSTA',
      burn: 'BURN RATE',
      exhaust: 'TEMPO REST.'
    },
    textMap: {
      Users: 'Usuários',
      'Payments\n99.9%': 'Pagamentos\n99.9%',
      'Recs\n99.9%': 'Recom.\n99.9%',
      'budget healthy': 'budget saudável',
      'fallback cached': 'fallback em cache',
      'hard dependency': 'dep. crítica',
      critical: 'crítico',
      'PAGE! ': 'PLANTÃO! ',
      'composite ': 'composta ',
      ' hrs': ' h',
      ' days': ' dias'
    }
  },
  steps: {
    1: {
      shortLabel: 'Mito dos 100%',
      title: '100% de confiabilidade é a meta errada',
      summary: [
        'Perseguir 100% de uptime congela cada release, custa exponencialmente mais em redundância multirregião e os usuários nem percebem além da própria taxa de queda da rede móvel.',
        'Em vez de “nunca quebrar”, SRE define uma meta explícita de confiabilidade (SLO) e trata a folga restante como um Error Budget.'
      ],
      callout: {
        label: 'Princípio do Google SRE',
        text: 'Cada “nove” extra (99,9% → 99,99%) reduz o downtime permitido em 10× e praticamente multiplica o custo de engenharia.'
      },
      metrics: {
        sli: { label: '99,9% / MÊS', value: '43,2 min' },
        slo: { label: '99,95% / MÊS', value: '21,6 min' },
        sla: { label: '99,99% / MÊS', value: '4,3 min' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Experiência real' },
        edge: { label: 'Checkout\nAPI' },
        nines: {
          label: 'Orçamento de Downtime (30d)',
          cardLines: [
            '99,0%  → 7,2 horas / mês',
            '99,9%  → 43,2 min / mês',
            '99,99% → 4,3 min / mês'
          ]
        }
      }
    },
    2: {
      shortLabel: 'SLI',
      title: 'SLI: meça o que o usuário realmente sente',
      summary: [
        'Um Service Level Indicator (SLI) é a razão entre eventos bons e eventos válidos: bons / total (ex.: respostas sem 5xx concluídas em menos de 300 ms).',
        'Meça SLIs o mais perto possível do usuário — no load balancer de borda ou no cliente — e não pelo uso de CPU.'
      ],
      changes: ['SLI na borda: (2xx/4xx e <300 ms) ÷ requisições válidas'],
      metrics: {
        sli: { label: 'SLI DISP.', value: '99,94%' },
        slo: { label: 'SLI LATÊNCIA', value: '99,2% <300ms' },
        sla: { label: 'MEDIDO EM', value: 'Edge LB' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Chamadas HTTP' },
        edge: { label: 'Edge LB', badge: 'conta boas / total' },
        svc2: { label: 'API Pedidos' }
      }
    },
    3: {
      shortLabel: 'SLI/SLO/SLA',
      title: 'Separe o SLO interno do SLA contratual',
      summary: [
        'SLI é a medição em tempo real (99,94%), SLO é sua meta interna de engenharia (99,9%) e SLA é o contrato externo com créditos financeiros (99,5%).',
        'Defina sempre o SLO interno estritamente mais rígido que o SLA externo para reagir bem antes de pagar penalidades.'
      ],
      metrics: {
        sli: { label: 'SLI (REAL)', value: '99,94%' },
        slo: { label: 'SLO (META)', value: '99,90%' },
        sla: { label: 'SLA (CONTRATO)', value: '99,50%' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'Contrato: 99,5%' },
        edge: { label: 'Checkout\nAPI', badge: 'SLO 99,9% > SLA 99,5%' },
        svc2: { label: 'API Pedidos' }
      }
    },
    4: {
      shortLabel: 'Error budget',
      title: 'Error budget alinha velocidade de produto e estabilidade',
      summary: [
        'Um SLO mensal de 99,9% concede um error budget de 0,1% (43,2 minutos de tráfego com falha).',
        'Enquanto houver orçamento disponível, os times publicam features livremente; quando um deploy ruim consome o budget, entregas pausam e o time foca em confiabilidade.'
      ],
      changes: ['Política de error budget: 100% − SLO = 0,1%'],
      metrics: {
        sli: { label: 'ORÇAMENTO 30D', value: '43,2 min' },
        slo: { label: 'RESTANTE', value: '68%' },
        sla: { label: 'DEPLOYS', value: 'sinal verde' }
      },
      nodes: {
        users: { label: 'Usuários' },
        edge: { label: 'Checkout\nAPI', meterDisplay: '32% usado' },
        svc2: { label: 'Pipeline\nRelease', badge: 'deploys liberados' }
      }
    },
    5: {
      shortLabel: 'Conta serial',
      title: 'Dependências em série multiplicam a chance de falha',
      summary: [
        'Se o Checkout depender sincronamente de Auth (99,9%), Pagamentos (99,9%) e Recomendações (99,9%), a disponibilidade geral cai para 0,999³ ≈ 99,7%!',
        'Empilhar dependências síncronas críticas torna matematicamente impossível atingir um SLO de 99,9%.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Cinco microsserviços em série a 99,9% entregam apenas 99,5% de disponibilidade composta — 3,6 horas de downtime por mês!'
      },
      changes: [
        '3 dependências seriais a 99,9%',
        'Disponibilidade composta cai para 99,70%'
      ],
      metrics: {
        sli: { label: 'CADA SERVIÇO', value: '99,9%' },
        slo: { label: 'SÉRIE (3×)', value: '99,70%' },
        sla: { label: 'SLO ALVO', value: '99,90%' }
      },
      nodes: {
        users: { label: 'Usuários' },
        edge: { label: 'Checkout\nAPI', bottomPill: '0,999³ = 99,7%' },
        svc1: { label: 'Auth\n99,9%' },
        svc2: { label: 'Pagamentos\n99,9%' },
        svc3: { label: 'Recom.\n99,9%', badge: 'quebra checkout!' }
      }
    },
    6: {
      shortLabel: 'Degradação',
      title: 'Transforme chamadas não críticas em dependências suaves',
      summary: [
        'Recomendações nunca devem impedir um cliente de pagar. Envolver Recomendações com circuit breaker e fallback em cache remove o serviço da equação de disponibilidade do Checkout.',
        'Redundância em paralelo eleva a disponibilidade: duas réplicas ativas de 99,9% entregam 1 − 0,001² = 99,9999%!'
      ],
      changes: [
        'Recomendações rebaixadas para soft dependency com fallback',
        'Checkout segue no ar quando Recomendações cai'
      ],
      metrics: {
        sli: { label: 'DEPS CRÍTICAS', value: '2 serviços' },
        slo: { label: 'RECOM. FORA', value: 'fallback OK' },
        sla: { label: 'PARALELO 2×', value: '99,9999%' }
      },
      nodes: {
        users: { label: 'Usuários' },
        edge: { label: 'Checkout\nAPI', bottomPill: 'degradação suave' },
        svc1: { label: 'Auth\n99,9%' },
        svc2: { label: 'Pagamentos\n99,9%' },
        svc3: { label: 'Recom.', badge: 'ignorado sem erro' }
      },
      edges: {
        'e-3': 'fallback'
      }
    },
    7: {
      shortLabel: 'Alertas burn',
      title: 'Alerte por burn rate, não por picos ruidosos de CPU',
      summary: [
        'Acionar o plantão sempre que a CPU passa de 80% gera fadiga de alertas mesmo quando nenhum usuário foi impactado.',
        'Alertas de burn rate multi-janela só acordam o plantonista quando o error budget queima rápido (ex.: 14,4× = 2% do orçamento mensal gasto em 1 hora).'
      ],
      callout: {
        label: 'Checagem multi-janela',
        text: 'Combine uma janela de 1 hora com uma janela de confirmação de 5 minutos para que o alerta feche rápido após um rollback.'
      },
      metrics: {
        sli: { label: 'BURN 14,4×', value: 'Acionar já' },
        slo: { label: 'BURN 6×', value: 'Acionar (6h)' },
        sla: { label: 'BURN 1×', value: 'Ticket' }
      },
      nodes: {
        edge: { label: 'Avaliador\nde SLO', badge: 'burn rápido 14,4×!' },
        svc1: { label: 'PagerDuty', badge: 'acorda plantão' },
        svc2: { label: 'Backlog\nJira', badge: 'ticket burn lento' }
      },
      edges: {
        'e-1': '2% em 1h',
        'e-2': '10% em 3d'
      }
    },
    8: {
      shortLabel: 'Bons SLIs',
      title: 'Escolha o SLI certo para cada tipo de carga',
      summary: [
        'APIs REST orientadas a requisição usam SLIs de disponibilidade e latência; pipelines Kafka usam atualidade (consumer lag < 30 s) e completude; storage usa durabilidade.',
        'Escolha de 2 a 3 SLIs visíveis ao usuário por serviço — SLOs demais diluem o foco.'
      ],
      metrics: {
        sli: { label: 'API REST', value: 'disp. + p99' },
        slo: { label: 'STREAM KAFKA', value: 'atualidade' },
        sla: { label: 'STORAGE', value: 'durabilidade' }
      },
      nodes: {
        edge: { label: 'Spring\nREST', badge: 'sem 5xx e <300ms' },
        svc2: { label: 'Worker\nKafka', badge: 'lag < 30 s' },
        svc3: { label: 'BD Ledger', badge: 'zero perdas' }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Explore: teste disponibilidade composta e burn rates',
      summary: [
        'Ajuste a meta de SLO Mensal, as dependências em série e a taxa de erro atual acima para ver quão rápido o error budget é consumido.',
        'Ative o Fallback Soft-Dep para observar como isolar dependências não críticas recupera a disponibilidade composta.'
      ],
      callout: {
        label: 'Resumo',
        text: 'SLI mede a realidade do usuário · SLO define a meta interna · SLA cria margem contratual · dependências seriais multiplicam falhas · alerte por burn rate.'
      },
      metrics: {
        budget: { label: 'ORÇAMENTO 30D', value: '43,2 min' },
        comp: { label: 'COMPOSTA', value: '99,7%' },
        burn: { label: 'BURN RATE', value: '5×' },
        exhaust: { label: 'TEMPO REST.', value: '6 dias' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'SLO 99,9%' },
        edge: {
          label: 'Checkout\nAPI',
          badge: 'ticket burn 5×',
          bottomPill: 'composta 99,7%'
        },
        svc1: { label: 'Auth\n99,9%' },
        svc2: { label: 'Pagamentos\n99,9%' },
        svc3: { label: 'Recom.\n99,9%' }
      }
    }
  }
};
