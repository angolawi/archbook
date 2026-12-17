import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Raft (etcd / Zeebe / Kafka KRaft)',
      strengths:
        'Decompõe consenso em eleição de líder, replicação de log e regras claras de segurança; liderança forte simplifica ordenação do log e depuração operacional.',
      weaknesses:
        'Todas as escritas passam por um único Líder e pagam um RTT de fsync em maioria entre AZs; clusters acima de 5–7 nós degradam a latência de escrita.',
      bestFor:
        'Armazenamentos de metadados (etcd, Kubernetes), motores de workflow (Camunda Zeebe) e quorums de controladores Kafka KRaft que exigem estado linearizável.'
    },
    {
      approach: 'Multi-Paxos / ZooKeeper Zab',
      strengths:
        'Comprovado por décadas em Chubby, Spanner e Kafka/HBase legados; Zab garante broadcast atômico em ordem primária com alta vazão.',
      weaknesses:
        'Casos de borda mais sutis em mudanças de topologia e recuperação de líder; historicamente mais difícil de implementar do zero que o Raft.',
      bestFor:
        'Motores distribuídos consolidados (grupos Paxos do Spanner, ensembles ZooKeeper) onde o núcleo de consenso já é maduro.'
    },
    {
      approach: 'Quórum de 3 Nós (f = 1) vs Quórum de 5 Nós (f = 2)',
      strengths:
        '3 nós minimizam custo de hardware e fan-out entre AZs; 5 nós sobrevivem a uma queda inesperada mesmo com um segundo nó fora para manutenção.',
      weaknesses:
        '3 nós perdem quórum se um nó cair durante um rolling restart; 5 nós exigem 3 ACKs por escrita e dois servidores adicionais.',
      bestFor:
        '3 nós para HA padrão ou staging; 5 nós para planos de controle críticos em produção (etcd, KRaft, Zeebe).'
    },
    {
      approach: 'Líder Único Sem Consenso / Failover Manual',
      strengths:
        'Latência mínima de escrita (sem ida e volta de maioria) e topologia trivial quando failover automático forte não é necessário.',
      weaknesses:
        'Promoção manual gera minutos de indisponibilidade e risco de split-brain se o primário antigo voltar a aceitar escritas sem fencing por termo.',
      bestFor:
        'Serviços internos não críticos ou caches voltados a leitura onde pausas curtas de escrita e intervenção manual são aceitáveis.'
    }
  ],
  failureModes: [
    {
      name: 'Tamanho Par de Cluster (N = 4) com Disponibilidade Pior que N = 3',
      symptom:
        'Operadores adicionam um 4º nó a um cluster Raft de 3 nós esperando mais resiliência, mas o cluster sofre mais quedas porque perder 2 nós quebra o quórum 3/4 — mesma tolerância (f = 1) distribuída em mais hosts.',
      mitigation:
        'Sempre implante contagens ímpares de votantes (2f + 1: 3 ou 5). Se precisar escalar leituras sem piorar o quórum, adicione nós learners/observers não votantes.'
    },
    {
      name: 'Latência de fsync em Disco Disparando Eleições Falsas',
      symptom:
        'Volumes EBS compartilhados ou vizinhos barulhentos elevam a latência de fsync do WAL além do electionTimeout (150–300 ms), fazendo Seguidores perderem heartbeats e dispararem tempestades de Termos.',
      mitigation:
        'Isole o WAL do Raft em NVMe local dedicado ou SSDs com IOPS provisionado, monitore wal_fsync_duration_seconds p99 e ajuste o election timeout acima da latência p99.9 de disco + rede.'
    },
    {
      name: 'Leitura Linearizável Obsoleta em Ex-Líder Isolado Sem ReadIndex',
      symptom:
        'Uma partição isola o ex-Líder N1, um novo Líder N3 commita atualizações no Termo 5, mas clientes ainda roteados para N1 leem valores antigos porque N1 não soube que foi deposto.',
      mitigation:
        'Sirva leituras linearizáveis com Raft ReadIndex (o Líder confirma maioria com uma rodada de heartbeat antes de responder) ou leases de líder limitados com relógios monotônicos.'
    },
    {
      name: 'Seguidor Lento Ficando Atrás da Compactação do Log (Tempestade de Snapshots)',
      symptom:
        'Um Seguidor pausado ou reiniciando atrasa além do índice já compactado no Líder, forçando o Líder a enviar transferências InstallSnapshot de gigabytes que saturam a rede e travam AppendEntries.',
      mitigation:
        'Dimensione a retenção de log com folga para janelas normais de reinício, limite a banda de InstallSnapshot e alerte cedo sobre lag de replicação Raft antes da compactação.'
    }
  ],
  codeExample: {
    title: 'Java 21 — Máquina de Estados Raft para RequestVote e AppendEntries com Fencing por Termo',
    summary:
      'Regras centrais do Raft para fencing monotônico de Termo, validação de completude do log no voto e rebaixamento automático ao receber Termo maior — os mesmos invariantes usados nos brokers Camunda Zeebe e controladores Apache Kafka KRaft.'
  },
  quiz: {
    'raf-q1': {
      question:
        'Em um cluster Raft de 5 nós, uma partição de rede isola o ex-Líder Nó 1 e o Seguidor Nó 2 de um lado, enquanto os Nós 3, 4 e 5 ficam conectados do outro. O que acontece com as escritas enviadas aos dois lados?',
      options: [
        'A maioria de 3 nós elege um novo Líder em um Termo maior e commita escritas; o ex-Líder Nó 1 não alcança quórum de 3 nós, então suas escritas nunca commitam — evitando split-brain.',
        'Ambos os lados commitam escritas de forma independente e mesclam os logs com Last-Write-Wins após a partição cicatrizar.',
        'Nenhum dos dois lados consegue commitar escritas até todos os 5 nós se reconectarem.',
        'O ex-Líder Nó 1 reduz automaticamente a exigência de quórum para 2/5 para continuar aceitando escritas.'
      ],
      explanation:
        'O Raft exige maioria estrita (3 de 5) para eleger um Líder e commitar entradas no log. O lado com 3 nós forma quórum em um Termo maior, enquanto a minoria de 2 nós nunca consegue commitar — garantindo zero split-brain.'
    },
    'raf-q2': {
      question:
        'Por que o Raft impede que um Seguidor atrasado (sem entradas recentemente commitadas) vença uma eleição após a queda do Líder?',
      options: [
        'Seguidores precisam aguardar 60 segundos antes de se candidatar para terminar de copiar logs do disco.',
        'O Líder que caiu envia um token de passagem nomeando seu sucessor antes de desligar.',
        'Eleitores aplicam a Regra de Completude do Log no RequestVote, negando voto a qualquer Candidato cujo (lastLogTerm, lastLogIndex) esteja menos atualizado que o deles.',
        'Clientes votam diretamente nas eleições do Raft e escolhem o nó com menor ping.'
      ],
      explanation:
        'Como toda entrada commitada está em uma maioria de nós e qualquer Candidato vencedor precisa de votos de uma maioria, as duas maiorias se sobrepõem em ao menos um eleitor que possui todos os commits — e ele rejeita qualquer Candidato atrasado.'
    },
    'raf-q3': {
      question:
        'Um time aumenta um cluster Raft etcd de 3 nós para 4 nós esperando sobreviver a 2 quedas simultâneas. O que realmente acontece?',
      options: [
        'A tolerância a falhas sobe de f = 1 para f = 2 porque agora há 4 réplicas.',
        'A tolerância continua sendo f = 1 (o quórum sobe de 2/3 para 3/4), então 4 nós têm disponibilidade pior que 3 nós custando mais caro.',
        'O Raft divide automaticamente o cluster de 4 nós em dois shards independentes de 2 nós.',
        'A latência de escrita cai pela metade porque 4 nós balanceiam as escritas igualmente.'
      ],
      explanation:
        'O quórum é ⌊N / 2⌋ + 1. Para N = 3, o quórum é 2 (tolera 1 queda). Para N = 4, o quórum é 3 — tolerando ainda apenas 1 queda (4 - 3 = 1), mas agora quaisquer 2 falhas entre 4 servidores derrubam o cluster. Use sempre tamanhos ímpares (2f + 1: 3 ou 5).'
    },
    'raf-q4': {
      question:
        'Um cluster Apache Kafka KRaft de 5 nós começa a sofrer reeleições frequentes e inesperadas a cada poucos minutos, mesmo com todos os servidores vivos e ping de rede < 1 ms. Qual é a causa raiz mais provável?',
      options: [
        'Clientes estão enviando consultas somente-leitura de metadados demais.',
        'O cluster tem um número ímpar de nós em vez de um número par.',
        'Os timeouts aleatórios de eleição são desativados quando o cluster chega ao Termo 10.',
        'Picos de fsync em disco ou pausas longas de GC na JVM atrasam heartbeats AppendEntries além do electionTimeout, fazendo Seguidores expirarem e iniciarem novas eleições.'
      ],
      explanation:
        'O Raft persiste termos e entradas de log com fsync antes de responder RPCs. Storage compartilhado lento ou pausas stop-the-world de GC podem atrasar heartbeats acima do electionTimeout, disparando eleições espúrias e tempestades de Termos.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Descreva passo a passo o que acontece em um cluster Raft de 5 nós quando uma partição de rede isola o Líder atual com 1 Seguidor e cicatriza 30 segundos depois.',
      strongAnswerHint:
        'Durante a partição, a maioria de 3 nós sofre timeout, avança para o Termo T+1 e elege um novo Líder que commita novas entradas. O ex-Líder (Termo T) no lado de 2 nós não consegue 3 ACKs, logo qualquer escrita recebida permanece não-commitada. Quando a partição cicatriza, o ex-Líder recebe um heartbeat AppendEntries com Termo T+1 > T, imediatamente volta a ser Seguidor, trunca entradas não-commitadas conflitantes e sincroniza o log do novo Líder.'
    },
    {
      prompt:
        'Mesmo que um ex-Líder particionado não consiga commitar novas escritas no Raft, ele ainda pode violar linearizabilidade em leituras? Como o etcd e o Raft resolvem isso?',
      strongAnswerHint:
        'Sim — se o ex-Líder responder leituras direto da máquina de estados local sem confirmar quórum, clientes podem ver dados obsoletos anteriores ao novo Líder. O Raft garante leituras linearizáveis via ReadIndex (o Líder registra seu commitIndex, envia uma rodada de heartbeat para confirmar liderança na maioria e só então responde) ou Lease Read (apoiado em deriva de relógio limitada dentro do electionTimeout, mais rápido porém sensível a clock skew e pausas de GC).'
    },
    {
      prompt:
        'Por que Kubernetes (etcd), Camunda Zeebe e Kafka KRaft quase sempre implantam 3 ou 5 nós de consenso em vez de 4 ou 15?',
      strongAnswerHint:
        'Tamanhos ímpares seguem N = 2f + 1: 4 nós toleram apenas f = 1 como 3 nós, porém elevam o quórum para 3/4 e aumentam a superfície de falhas. Subir para 15 nós eleva a tolerância para f = 7, mas cada escrita exige replicação e fsync em 8 nós por commit, multiplicando o fan-out e a latência de cauda. Cinco nós (f = 2) é o ponto ótimo em produção porque sobrevive a uma queda imprevista durante um rolling restart planejado.'
    }
  ],
  furtherReadingNotes: [
    'Página oficial do paper original do Raft de Ongaro & Ousterhout ("In Search of an Understandable Consensus Algorithm"), visualizador interativo e implementações em produção.',
    'Animação clássica passo a passo demonstrando eleição de líder, votos divididos, replicação de log e recuperação de partições de rede.',
    'Guia prático de produção explicando por que o etcd usa Raft, a tabela de dimensionamento 2f + 1 e os trade-offs operacionais de quórum.'
  ]
};
