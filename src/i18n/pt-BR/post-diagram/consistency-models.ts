import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Consistência Linearizável / Forte',
      strengths:
        'Ilusão de cópia única com recência em tempo real — assim que uma escrita termina em t1, toda leitura após t1 enxerga esse valor ou mais recente.',
      weaknesses:
        'Exige round-trips de consenso/quórum (até em leituras via ReadIndex ou leases), elevando a latência p95 e bloqueando partições minoritárias.',
      bestFor:
        'Locks distribuídos, eleição de líder, reservas únicas de usuário/assento e saldos de ledger financeiro.'
    },
    {
      approach: 'Consistência Causal',
      strengths:
        'Modelo mais forte alcançável mantendo disponibilidade sob partições (AP); garante que efeitos nunca apareçam antes de suas causas.',
      weaknesses:
        'Exige rastrear metadados causais (Lamport/Vector Clocks ou tokens de sessão causal) e permite que escritas concorrentes sem relação divirjam.',
      bestFor:
        'Threads de chat, comentários aninhados, documentos colaborativos e timelines sociais multi-região.'
    },
    {
      approach: 'Quórum Ajustável (W + R > N)',
      strengths:
        'Ajuste por requisição entre latência e recência sem líder único; tolera com segurança até N − max(W, R) falhas de nós.',
      weaknesses:
        'Não é estritamente linearizável sozinho sob quóruns sloppy, clock skew ou sem read repair; W ou R altos elevam a latência de cauda.',
      bestFor:
        'Cargas de alta vazão em bancos wide-column e chave-valor como Cassandra, ScyllaDB e DynamoDB.'
    },
    {
      approach: 'Consistência Eventual + Read-Your-Writes',
      strengths:
        'Menor latência p95 de leitura/escrita e máxima disponibilidade multi-região; roteamento por token/LSN de sessão elimina quase todo staleness perceptível.',
      weaknesses:
        'Outros usuários ainda podem observar breves janelas de dados obsoletos entre réplicas; invariantes entre usuários não podem depender disso.',
      bestFor:
        'Catálogos de produtos, configurações de perfil, contadores de visualizações e distribuição de feature flags.'
    }
  ],
  failureModes: [
    {
      name: 'Assumir que W + R > N Equivale a Linearizabilidade Sem Read Repair',
      symptom:
        'Um cluster Cassandra usa N = 3, W = 2, R = 2, mas o Cliente A lê v2 e milissegundos depois o Cliente B lê v1 obsoleto após uma escrita parcial ou instabilidade de nó.',
      mitigation:
        'Ative read repair síncrono (ou blocking read repair em leituras de quórum), desative quóruns sloppy em fluxos estritos ou use Lightweight Transactions (Paxos LWT) quando linearizabilidade real for exigida.'
    },
    {
      name: 'Perda de Dados por Clock Skew com Timestamps Last-Write-Wins (LWW)',
      symptom:
        'Dois nós aceitam escritas concorrentes na mesma chave; o relógio NTP de um servidor está 150 ms adiantado, então sua escrita mais antiga sobrescreve e apaga silenciosamente uma atualização mais nova.',
      mitigation:
        'Evite depender de LWW por relógio de parede para estado mutável de negócio — use relógios lógicos (Lamport/HLC), números de versão monotônicos com Compare-And-Swap (CAS) ou CRDTs para estado mesclável.'
    },
    {
      name: 'Reordenação Causal em Consumidores Kafka Multi-Tópico',
      symptom:
        'Um evento OrderShipped em um tópico chega à projeção downstream antes de OrderCreated em outro tópico, gerando NullPointerException ou estado órfão na interface.',
      mitigation:
        'Publique eventos causalmente ligados do mesmo ciclo de vida sob a mesma chave de partição em um único tópico, ou anexe metadados de sequência/versão causal e faça buffer até as dependências chegarem.'
    },
    {
      name: 'Quórum Indisponível Quando Nós Demais Reiniciam ao Mesmo Tempo',
      symptom:
        'Durante um deploy rolling em um cluster de 3 nós com W = 2, um segundo nó cai ou reinicia antes do primeiro voltar — escritas falham imediatamente com UnavailableException (HTTP 503).',
      mitigation:
        'Aplique PodDisruptionBudgets / concorrência de reinício igual a 1, valide fator de replicação N ≥ 3 distribuído entre zonas de disponibilidade distintas e prefira N = 5 (W = 3, R = 3) para tolerar 2 quedas simultâneas.'
    }
  ],
  codeExample: {
    title:
      'Java 21 + Spring Boot — Consistência Ajustável (LOCAL_QUORUM vs LOCAL_ONE) e Read Repair Versionado',
    summary:
      'Demonstra ajuste de consistência por endpoint em armazenamento estilo Cassandra/Dynamo: LOCAL_QUORUM para saldos atualizados, LOCAL_ONE para leituras rápidas de catálogo e reconciliação com read repair versionado.'
  },
  quiz: {
    'cons-q1': {
      question:
        'Alice conclui uma escrita X = 2 no horário de relógio 10:00:00.100 e recebe ACK. Em 10:00:00.120, Bob lê X de outra réplica e obtém X = 1. Qual modelo de consistência foi definitivamente violado?',
      options: [
        'Consistência eventual — réplicas nunca podem divergir por 20 ms.',
        'Read-your-writes — Bob sempre precisa ler as escritas de Alice imediatamente.',
        'Linearizabilidade — assim que uma escrita termina em tempo real, toda leitura subsequente em qualquer nó deve retornar esse valor ou mais recente.',
        'Escritas monotônicas — as escritas de Alice foram aplicadas fora de ordem.'
      ],
      explanation:
        'A linearizabilidade vincula a visibilidade à conclusão em tempo real: qualquer leitura iniciada após o retorno de uma escrita deve observar o novo valor (ou um mais novo). A consistência eventual permite 20 ms de lag, e Read-Your-Writes se aplica apenas à mesma sessão de cliente.'
    },
    'cons-q2': {
      question:
        'Um app de chat multi-região quer que todos continuem lendo e enviando mensagens mesmo durante uma partição entre regiões (AP), garantindo que ninguém veja uma resposta antes da pergunta original. Qual modelo se encaixa melhor?',
      options: [
        'Consistência causal (rastreando dependências com Lamport/Vector Clocks e retendo em buffer respostas fora de ordem).',
        'Linearizabilidade estrita em todas as regiões usando um quórum global Raft.',
        'Consistência eventual sem ordenação com timestamps Last-Write-Wins de relógio de parede.',
        'Escritas com quórum sloppy, R = 1 e read repair desativado.'
      ],
      explanation:
        'A consistência causal é o modelo mais forte alcançável mantendo disponibilidade sob partições de rede (AP). Ao rastrear dependências causais via relógios lógicos/vetoriais, as réplicas retêm respostas até a pergunta pai chegar sem precisar de consenso entre regiões.'
    },
    'cons-q3': {
      question:
        'Um cluster estilo Dynamo possui fator de replicação N = 5, quórum de escrita W = 3 e quórum de leitura R = 3. O que é verdadeiro sobre sobreposição e tolerância a falhas de nós?',
      options: [
        'W + R = 6 > 5, e o cluster tolera 3 falhas simultâneas de nós tanto para leituras quanto para escritas.',
        'W + R não se sobrepõem porque W e R são ambos menores que N.',
        'A latência de leitura equivale a um único RTT local porque R = 3 consulta nós em sequência.',
        'Os conjuntos de escrita e leitura se sobrepõem em pelo menos 1 nó (W + R − N = 1), e leituras e escritas continuam disponíveis com até 2 nós fora.'
      ],
      explanation:
        'Com N = 5, W = 3 e R = 3, pelo menos 3 + 3 − 5 = 1 réplica pertence tanto ao conjunto de escrita quanto ao de leitura. Como apenas 3 nós ativos são necessários para cada operação, o cluster sobrevive a N − 3 = 2 nós fora.'
    },
    'cons-q4': {
      question:
        'Por que configurar N = 3, W = 2 e R = 2 em um banco sem líder ainda NÃO garante automaticamente linearizabilidade estrita?',
      options: [
        'Porque W + R precisa ser pelo menos 2 × N para haver sobreposição.',
        'Porque quóruns sloppy, escritas concorrentes com LWW sob clock skew ou leitura de uma escrita parcial sem read repair síncrono ainda podem fazer uma leitura posterior regredir para uma versão obsoleta.',
        'Porque bancos sem líder não conseguem armazenar números de versão junto aos valores.',
        'Porque R = 2 ignora respostas da réplica mais rápida.'
      ],
      explanation:
        'A interseção de quórum (W + R > N) só garante sobreposição sob filiação estrita e escritas concluídas. Quóruns sloppy desviam escritas para fora do anel, clock skew NTP pode descartar escritas LWW mais novas e, sem read repair síncrono, o Cliente A pode ler v2 parcial enquanto o Cliente B lê v1 logo depois.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Compare Linearizabilidade vs Consistência Sequencial vs Consistência Causal em um minuto — e dê um exemplo real de produto para cada uma.',
      strongAnswerHint:
        'Linearizabilidade adiciona recência de relógio em tempo real (ilusão de cópia única) — necessária para locks distribuídos, leases de líder no etcd e reservas únicas de assento/estoque. Consistência sequencial impõe uma ordem global única e a ordem de programa de cada cliente sem vínculo de tempo real — ex.: leituras padrão em seguidores do ZooKeeper ou um feed ordenado de eventos. Consistência causal ordena apenas operações causalmente dependentes (causa antes do efeito), permitindo escritas concorrentes sem relação divergirem — ideal para chats multi-região e comentários aninhados permanecendo AP.'
    },
    {
      prompt:
        'Seu serviço de e-commerce roda em um banco com consistência eventual e réplicas de leitura, e usuários reclamam que após atualizar o endereço de entrega, recarregar a página ainda mostra o endereço antigo. Como corrigir sem forçar leituras linearizáveis em tudo?',
      strongAnswerHint:
        'Aplique Read-Your-Writes (RYW) e Leituras Monotônicas na camada de sessão: retorne um watermark de escrita (LSN, índice Raft ou token causal) em um cookie/header assinado após atualizações. Pelos segundos seguintes (ou até o LSN aplicado da réplica ≥ token), roteie as leituras daquele usuário para o primário ou para uma réplica que já atingiu o watermark. Demais usuários continuam com leituras eventuais rápidas em réplicas locais.'
    },
    {
      prompt:
        'Um candidato afirma: "Configuramos N = 3, W = 2, R = 2 no Cassandra, então nossas leituras são fortemente linearizáveis." Como você questionaria essa afirmação de forma construtiva em um design review?',
      strongAnswerHint:
        'Aponte quatro lacunas: (1) uma escrita parcial em andamento aceita por apenas 1 de 3 nós pode ser lida pelo Cliente A (v2) e não vista pelo Cliente B (v1), a menos que o read repair síncrono grave v2 em quórum antes de retornar; (2) quóruns sloppy / hinted handoff durante partições gravam fora do conjunto original de réplicas; (3) o LWW por relógio de parede do Cassandra pode descartar escritas concorrentes sob clock skew de NTP; (4) linearizabilidade real por chave no Cassandra exige Lightweight Transactions (Paxos SERIAL/LOCAL_SERIAL), que custam múltiplos RTTs.'
    }
  ],
  furtherReadingNotes: [
    'Explicação formal e visual sobre recência em tempo real, pontos de linearização, composabilidade e por que linearizabilidade difere de serializabilidade.',
    'Detalhamento da relação happens-before, garantias de sessão (RYW, Leituras/Escritas Monotônicas) e por que a consistência causal é o modelo AP mais forte.',
    'Documentação oficial comparando leituras eventualmente consistentes (metade do custo em RCU) contra leituras fortemente consistentes e seus trade-offs de disponibilidade.',
    'Guia oficial de arquitetura cobrindo quóruns N/W/R, LOCAL_QUORUM, hinted handoff, read repair e árvores Merkle de anti-entropia.'
  ]
};
