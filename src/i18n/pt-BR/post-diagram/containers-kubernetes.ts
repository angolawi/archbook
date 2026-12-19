import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Horizontal Pod Autoscaler (HPA) vs Vertical Pod Autoscaler (VPA)',
      strengths:
        'HPA escala réplicas horizontalmente sem reiniciar pods existentes, absorvendo picos stateless; VPA dimensiona requests de CPU/memória para cargas stateful ou batch.',
      weaknesses:
        'HPA não resolve OOMKill por limite de memória pequeno; VPA reinicia pods para aplicar novos limites e conflita com HPA se ambos mirarem CPU.',
      bestFor:
        'HPA (por CPU, RPS ou lag de fila) para APIs e workers stateless; VPA em modo recomendação ou cargas single-instance/batch.'
    },
    {
      approach: 'Limites Rígidos de CPU vs CPU Sem Throttling (Só Requests)',
      strengths:
        'Limites de CPU impõem isolamento estrito de vizinho barulhento; omitir limites de CPU (mantendo requests garantidos e memory requests == limits) evita picos de latência p99 por throttling CFS.',
      weaknesses:
        'Limites baixos de CPU disparam throttling do kernel mesmo com cores ociosos no node; CPU ilimitada pode competir por recursos se requests forem subdimensionados.',
      bestFor:
        'Sempre definir memory requests == limits (QoS Guaranteed) e dimensionar CPU requests com precisão sem limites apertados em serviços sensíveis à latência.'
    },
    {
      approach: 'Liveness Probe Checando Dependências vs Liveness Local ao Processo',
      strengths:
        'Liveness local detecta deadlocks reais sem acoplamento externo; readiness probes checam dependências ou aquecimento para remover pods do Service sem matá-los.',
      weaknesses:
        'Apontar liveness para PostgreSQL ou Redis faz o Kubernetes reiniciar todos os pods simultaneamente em uma oscilação breve do banco, causando apagão total.',
      bestFor:
        'Manter liveness estritamente local ao processo e usar readiness + startup probes para controle de tráfego.'
    }
  ],
  failureModes: [
    {
      name: 'Reinícios em Cascata por Liveness Acoplada ao Banco',
      symptom:
        'PostgreSQL sofre failover de 10 segundos; livenessProbe falha em todos os 20 pods, o kubelet mata e reinicia todos juntos e o cold-start da JVM impede a recuperação.',
      mitigation:
        'Remova checagens de banco da livenessProbe. Falhe apenas a readinessProbe (ou use circuit breakers) para parar o roteamento sem matar processos saudáveis.'
    },
    {
      name: '502 Bad Gateway em Rolling Updates (Corrida de SIGTERM)',
      symptom:
        'Durante deploys, clientes recebem 502 intermitentes mesmo com readinessProbe. O Kubernetes envia SIGTERM e remove o IP do kube-proxy/iptables assincronamente em paralelo.',
      mitigation:
        'Adicione um hook preStop (sleep 5-10s) para manter o pod aceitando conexões em trânsito enquanto os endpoints propagam, e então drene graciosamente.'
    },
    {
      name: 'Pods OOMKilled Sob Picos de Tráfego',
      symptom:
        'Pods morrem abruptamente com Exit Code 137 (SIGKILL) no pico porque a memória excedeu o limite ou a heap da JVM não respeitou o cgroup.',
      mitigation:
        'Defina memory requests == limits (QoS Guaranteed), configure -XX:MaxRAMPercentage=75.0 na JVM e monitore container_memory_working_set_bytes.'
    }
  ],
  codeExample: {
    title: 'Deployment Kubernetes de Produção + HPA + PDB',
    summary:
      'Spec zero-downtime com startup/readiness/liveness probes separadas, hook preStop de dreno, QoS Guaranteed de memória e PodDisruptionBudget.'
  },
  quiz: {
    'k8s-q1': {
      question:
        'Um microsserviço Java leva 45 segundos para subir o contexto Spring. Sem startupProbe, o que acontece se livenessProbe tiver initialDelaySeconds: 10 e failureThreshold: 3?',
      options: [
        'O Kubernetes aguarda pacientemente até a JVM abrir a porta 8080.',
        'O kubelet mata e reinicia o pod por volta de 25-40 segundos em um CrashLoopBackOff infinito antes de o Spring terminar de inicializar.',
        'O HPA escala o deployment para 0 réplicas.',
        'O Pod é movido automaticamente para outro node.'
      ],
      explanation:
        'Sem startupProbe, a livenessProbe falha enquanto o Spring ainda está carregando, prendendo o pod em CrashLoopBackOff. A startupProbe desabilita liveness/readiness até o primeiro sucesso.'
    },
    'k8s-q2': {
      question:
        'Por que deployments Kubernetes em produção costumam incluir um sleep no lifecycle.preStop (ex.: 5-10s) junto ao graceful shutdown?',
      options: [
        'Para aumentar o uso de CPU antes do encerramento.',
        'Porque a remoção do endpoint no kube-proxy/Ingress ocorre assincronamente em paralelo ao SIGTERM, e o sleep evita 502s para pacotes que ainda chegam durante a propagação.',
        'Para dar tempo ao Docker de baixar a próxima imagem.',
        'Porque o Kubernetes ignora SIGTERM sem preStop.'
      ],
      explanation:
        'A propagação do EndpointSlice para todos os nodes leva alguns segundos. Dormir brevemente no preStop permite atender requisições em voo e atrasadas antes de fechar o servidor HTTP.'
    },
    'k8s-q3': {
      question:
        'Quais primitivas do kernel Linux fornecem isolamento de processos e limites de recursos para containers?',
      options: [
        'iptables e cron',
        'Namespaces (visibilidade/isolamento: PID, NET, MNT) e cgroups (limites de CPU, memória e I/O)',
        'Hypervisors e kernels convidados',
        'SELinux e partições swap'
      ],
      explanation:
        'Containers compartilham o kernel Linux do host: namespaces isolam o que o processo enxerga e cgroups impõem quanto de CPU/memória ele pode consumir.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Durante drenagem de nodes ou rolling deploys, clientes veem erros HTTP 502 esporádicos. Descreva cada etapa do encerramento de um Pod e como atingir zero-downtime.',
      strongAnswerHint:
        'Explique a execução paralela: Pod entra em Terminating -> EndpointSlice remove o IP -> kube-proxy atualiza iptables assincronamente, enquanto kubelet roda preStop e envia SIGTERM. Solução: preStop sleep (5-10s), graceful shutdown no servidor HTTP, terminationGracePeriodSeconds adequado e PodDisruptionBudget.'
    },
    {
      prompt:
        'Como o kube-scheduler posiciona um Pod em um Node e por que um Pod pode ficar preso em Pending?',
      strongAnswerHint:
        'Duas fases: Filtragem (predicados de CPU/memória alocável, nodeSelector, taints/tolerations, afinidade de PV) e Pontuação (spread, bin-packing). Fica Pending quando nenhum node passa no filtro — falta de CPU/RAM, taint sem toleration ou PVC sem bind — resolvido pelo Cluster Autoscaler ou Karpenter.'
    }
  ],
  furtherReadingNotes: [
    'Guia oficial para separar startup, readiness e liveness probes com segurança.',
    'Sequência exata do estado Terminating, hooks preStop, SIGTERM e propagação de endpoints.'
  ]
};
