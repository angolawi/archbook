import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Namespaces',
      title: 'Containers isolam processos usando namespaces e cgroups do Linux',
      summary: [
        'Diferente de VMs que sobem um sistema operacional completo, containers compartilham o kernel Linux do host.',
        'Namespaces isolam visibilidade (PID, rede, filesystem), enquanto cgroups impõem limites rígidos de CPU e memória.'
      ],
      metrics: {
        replicas: { label: 'ISOLAMENTO', value: 'Namespaces' },
        cpu: { label: 'COTAS', value: 'cgroups v2' },
        availability: { label: 'BOOT TIME', value: '< 500 ms' },
        probe: { label: 'OVERHEAD', value: 'Quase zero' }
      }
    },
    2: {
      shortLabel: 'Scheduling',
      title: 'O Scheduler filtra e pontua Nodes usando resource requests',
      summary: [
        'Ao criar um Pod, o kube-scheduler filtra nodes sem CPU/memória suficiente ou com taints incompatíveis e pontua os restantes.',
        'Requests guiam o scheduling, enquanto limites de memória disparam OOMKill (Exit 137) se ultrapassados.'
      ],
      metrics: {
        replicas: { label: 'FASE 1', value: 'Filtrar Nodes' },
        cpu: { label: 'FASE 2', value: 'Pontuar Spread' },
        availability: { label: 'CLASSE QOS', value: 'Guaranteed' },
        probe: { label: 'GUARDA OOM', value: 'req == limit' }
      }
    },
    3: {
      shortLabel: 'Bug Liveness DB',
      title: 'Liveness acoplada ao banco transforma quedas breves em apagão total',
      summary: [
        'Se a livenessProbe consulta o PostgreSQL, um failover de 10s faz o kubelet matar e reiniciar todos os pods da API de uma vez.',
        'Mesmo após o banco voltar, a frota fica presa em tempestade de reinícios e cold-start da JVM.'
      ],
      callout: { label: 'Apagão clássico', text: 'Nunca aponte livenessProbe para dependências externas como bancos ou Redis.' },
      metrics: {
        replicas: { label: 'RÉPLICAS POD', value: '0 / 12!' },
        cpu: { label: 'REINÍCIOS', value: 'CrashLoop' },
        availability: { label: 'DISPONIBIL.', value: '0% Apagão!' },
        probe: { label: 'LIVENESS', value: 'Acoplada ao DB!' }
      }
    },
    4: {
      shortLabel: '3 Probes',
      title: 'Separe startup, readiness e liveness probes locais ao processo',
      summary: [
        'startupProbe protege JVMs lentas de mortes prematuras; readinessProbe remove pods não prontos do Service sem reiniciá-los.',
        'livenessProbe checa apenas a saúde local do processo para que oscilações externas nunca reiniciem a frota.'
      ],
      metrics: {
        replicas: { label: 'STARTUP', value: 'Protege Boot' },
        cpu: { label: 'READINESS', value: 'Porta Tráfego' },
        availability: { label: 'DISPONIBIL.', value: 'Sem Restart Storm' },
        probe: { label: 'LIVENESS', value: 'Só Processo ✓' }
      }
    },
    5: {
      shortLabel: 'HPA & KEDA',
      title: 'HPA escala réplicas horizontalmente por CPU, RPS ou lag de fila',
      summary: [
        'O Horizontal Pod Autoscaler consulta metrics-server ou Prometheus a cada 15s e ajusta as réplicas do Deployment conforme a demanda.',
        'Para workers Kafka/SQS, o KEDA escala de 0 a N com base no lag de consumidores.'
      ],
      metrics: {
        replicas: { label: 'RÉPLICAS', value: '2 -> 6 Pods' },
        cpu: { label: 'CPU POD', value: '48% (Meta 60)' },
        availability: { label: 'ESCALA', value: 'Horizontal' },
        probe: { label: 'COOLDOWN', value: '5m Scale-down' }
      }
    },
    6: {
      shortLabel: 'Corrida SIGTERM',
      title: 'Remoção assíncrona de endpoints causa 502s em rolling updates',
      summary: [
        'Ao encerrar um Pod, o kubelet envia SIGTERM enquanto o kube-proxy remove o IP do iptables em paralelo.',
        'Se a aplicação fecha o socket imediatamente, pacotes em trânsito batem em porta fechada e retornam 502 Bad Gateway.'
      ],
      metrics: {
        replicas: { label: 'ENCERRAM.', value: 'Imediato' },
        cpu: { label: 'IPTABLES', value: 'Ainda Obsoleto!' },
        availability: { label: 'ERROS 502', value: 'Pico no Deploy' },
        probe: { label: 'PRESTOP', value: 'Ausente' }
      }
    },
    7: {
      shortLabel: 'Dreno preStop',
      title: 'preStop sleep + graceful shutdown + PDB garantem zero downtime',
      summary: [
        'Um hook preStop de 10s mantém o Pod aceitando pacotes atrasados enquanto o kube-proxy termina de remover o Endpoint.',
        'Depois, o SIGTERM inicia o dreno HTTP gracioso enquanto o PodDisruptionBudget garante capacidade mínima.'
      ],
      metrics: {
        replicas: { label: 'PRESTOP', value: 'sleep 10s ✓' },
        cpu: { label: 'GRACEFUL', value: 'Termina em voo' },
        availability: { label: 'ERROS 502', value: '0 (Zero!) ✓' },
        probe: { label: 'GUARDA PDB', value: 'minAvail 75%' }
      }
    },
    8: {
      shortLabel: 'Resumo',
      title: 'Cargas resilientes no Kubernetes unem isolamento, probes e dreno',
      summary: [
        'QoS Guaranteed de memória evita OOM surpresa, probes separadas isolam falhas externas e HPA + preStop mantêm rollouts invisíveis.'
      ],
      metrics: {
        replicas: { label: 'ESCALA', value: 'HPA + CA' },
        cpu: { label: 'QOS', value: 'Mem req==lim' },
        availability: { label: 'ROLLOUTS', value: '0-Downtime ✓' },
        probe: { label: 'PROBES', value: '3 Separadas' }
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Simule picos de tráfego, HPA e falhas de liveness acoplada ao banco',
      summary: [
        'Ajuste o RPS, alterne o HPA e dispare um failover de 10s no Postgres para ver como liveness local evita tempestades de reinício.'
      ]
    }
  },
  sandbox: {
    hint: 'Dispare uma queda no banco com liveness acoplada ligada vs desligada para observar restart storms.',
    controls: {
      traffic: { label: 'Tráfego de Entrada', unit: 'RPS' },
      hpa: { label: 'HPA Autoscaling Ativo' },
      dbCoupledLiveness: { label: 'Liveness Acoplada ao DB (Bug)' },
      dbBlip: { label: 'Simular Failover Postgres (10s)' }
    }
  }
};
