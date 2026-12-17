import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Replicação Assíncrona por Streaming',
      strengths:
        'Menor latência de escrita (~4 ms no commit local); o primário segue completamente imune quando réplicas desaceleram ou desconectam.',
      weaknesses:
        'RPO maior que zero — qualquer byte de WAL ainda não enviado se o primário cair é perdido permanentemente; sujeita a anomalias de lag.',
      bestFor:
        'Escala de leitura em analytics, catálogos e feeds sociais onde leve obsolescência ou milissegundos de perda em queda abrupta são aceitáveis.'
    },
    {
      approach: 'Semi-Síncrona (1 Sync + N Async)',
      strengths:
        'Zero perda de dados (RPO = 0) em falha de um nó porque ao menos um standby grava o WAL antes do commit; réplicas async extras absorvem leituras.',
      weaknesses:
        'Adiciona um RTT entre zonas (~5–10 ms) a cada commit de escrita; exige failover automatizado (ex.: Patroni) para promover o standby síncrono.',
      bestFor:
        'Backends OLTP críticos (pagamentos, pedidos, contas de usuário) rodando PostgreSQL em 3 Zonas de Disponibilidade.'
    },
    {
      approach: 'Replicação Síncrona Total',
      strengths:
        'Todas as réplicas ficam estritamente atualizadas no commit, eliminando leituras obsoletas em todo o cluster.',
      weaknesses:
        'Se qualquer única réplica cair ou sofrer oscilação de rede, TODAS as escritas do cluster travam indefinidamente.',
      bestFor:
        'Ledgers de conformidade raríssimos com clusters pequenos em rede dedicada de ultrabaixa latência — quase nunca backends web comuns.'
    },
    {
      approach: 'Multi-Líder / Ativo-Ativo',
      strengths:
        'Baixa latência de escrita local em múltiplas regiões geográficas e continuidade de gravações regionais durante partições entre regiões.',
      weaknesses:
        'Escritas concorrentes na mesma linha colidem e exigem resolução de conflitos (LWW, CRDTs ou merge customizado); quebra constraints UNIQUE e IDs sequenciais.',
      bestFor:
        'Ferramentas colaborativas geodistribuídas ou apps offline-first onde autonomia regional de escrita supera invariantes relacionais estritas.'
    }
  ],
  failureModes: [
    {
      name: 'Split-Brain (Primário Duplo)',
      symptom:
        'Uma partição de rede isola o primário antigo dos standbys; um script ingênuo promove um standby enquanto o primário antigo segue aceitando escritas, gerando duas timelines de WAL divergentes.',
      mitigation:
        'Use leases de líder apoiados por consenso (Patroni + etcd/Raft) com quórum majoritário e fencing estrito (auto-rebaixamento ao perder o lease + STONITH / pausa no PgBouncer).'
    },
    {
      name: 'Esgotamento de Disco por Replication Slot de Réplica Desconectada',
      symptom:
        'Uma réplica fica fora do ar por horas enquanto seu physical replication slot segue ativo no Postgres; o primário retém gigabytes de segmentos de WAL até o pg_wal encher o disco e derrubar o primário.',
      mitigation:
        'Configure max_slot_wal_keep_size no PostgreSQL 13+, monitore bytes de lag em pg_replication_slots e remova automaticamente slots abandonados.'
    },
    {
      name: 'Desaparecimento de Dados em Read-After-Write',
      symptom:
        'O usuário salva um formulário no primário e é redirecionado para um GET do recurso; a leitura cai em uma réplica assíncrona com 500 ms de lag e mostra o valor antigo, gerando retries confusos e escritas duplicadas.',
      mitigation:
        'Fixe autores recentes no primário por uma janela curta (cookie/flag de sessão) ou passe o LSN do commit para aguardar a réplica ou fazer fallback ao primário.'
    },
    {
      name: 'Sobrecarga em Cascata nas Leituras Após Queda de Réplica',
      symptom:
        'Uma das duas réplicas de leitura cai no pico de tráfego; todo o QPS de leitura migra para a réplica sobrevivente ou transborda para o primário, disparando latência e lag de WAL ao mesmo tempo.',
      mitigation:
        'Mantenha folga N+1 de leitura, limite pools de conexão por papel no PgBouncer e monitore replay lag para descartar leituras não críticas antecipadamente.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 — Roteamento de DataSource Leitura/Escrita com Fixação de Autor Recente no Primário',
    summary:
      'Usa AbstractRoutingDataSource envolvido por LazyConnectionDataSourceProxy para que @Transactional(readOnly = true) roteie para réplicas, enquanto escritas e sessões que acabaram de gravar ficam fixadas no primário.'
  },
  quiz: {
    'rep-q1': {
      question:
        'Um usuário atualiza seu endereço de entrega e é redirecionado imediatamente para o resumo do pedido, que ainda exibe o endereço antigo por 400 ms. Escritas vão ao primário Postgres e leituras vão a réplicas assíncronas. Qual é essa anomalia e como corrigi-la sem desativar as réplicas?',
      options: [
        'Split-brain — corrigir mudando o cluster para replicação multi-líder.',
        'Violação de read-your-own-writes — corrigir fixando as leituras do autor no primário por uma janela curta (ou passando o LSN do commit para aguardar a réplica alcançá-lo).',
        'Write skew — corrigir alterando o isolamento do Postgres de Read Committed para Read Uncommitted.',
        'Cache stampede — corrigir aumentando max_slot_wal_keep_size no primário.'
      ],
      explanation:
        'Réplicas assíncronas ficam atrás do WAL do primário. Fixar apenas o usuário que acabou de escrever no primário por alguns segundos (ou rastrear o LSN do commit) restaura read-your-writes mantendo ~95% das leituras nas réplicas.'
    },
    'rep-q2': {
      question:
        'Por que a maioria dos clusters PostgreSQL HA em produção escolhe replicação semi-síncrona (1 standby sync + 1+ standbys async) em vez de replicação síncrona total em todas as réplicas?',
      options: [
        'Replicação síncrona total não replica instruções DDL como CREATE TABLE.',
        'Semi-sync elimina todo lag de replicação em todas as réplicas assíncronas.',
        'Replicação síncrona total trava todas as escritas do cluster quando até uma única réplica cai; semi-sync garante RPO = 0 tolerando falhas de standbys.',
        'O PostgreSQL suporta no máximo uma réplica de streaming em modo síncrono.'
      ],
      explanation:
        'No modo síncrono total, toda réplica precisa enviar ACK antes do commit, então um standby morto ou particionado paralisa as escritas. O semi-síncrono aguarda apenas um standby síncrono (ex.: FIRST 1 em synchronous_standby_names), atingindo RPO = 0 sem sacrificar disponibilidade.'
    },
    'rep-q3': {
      question:
        'Você configura AbstractRoutingDataSource no Spring Boot para rotear queries @Transactional(readOnly = true) para uma réplica, mas o monitoramento mostra 100% das queries ainda batendo no primário. Qual é a causa mais comum?',
      options: [
        'Falta do LazyConnectionDataSourceProxy — o Spring obteve a conexão JDBC antes de aplicar a flag @Transactional(readOnly = true).',
        'Réplicas Postgres rejeitam automaticamente conexões de pools HikariCP.',
        'AbstractRoutingDataSource funciona apenas com MySQL, não com PostgreSQL.',
        'É obrigatório marcar o bean DataSource com @Async para o roteamento readOnly funcionar.'
      ],
      explanation:
        'Por padrão, o DataSourceTransactionManager do Spring pega uma conexão no início da transação antes de a flag de sincronização ficar visível ao lookup de roteamento. Envolver o DataSource em LazyConnectionDataSourceProxy adia a aquisição da conexão até a primeira query executar.'
    },
    'rep-q4': {
      question:
        'Durante uma partição de rede, o primário antigo continua rodando e acessível por alguns servidores da aplicação, mas isolado do etcd e das réplicas. Como Patroni + etcd evitam corrupção por split-brain?',
      options: [
        'Deixando ambos os primários aceitarem escritas e mesclando linhas conflitantes automaticamente quando a rede voltar.',
        'Desligando o streaming de WAL até um engenheiro reiniciar o cluster manualmente.',
        'Exigindo quórum majoritário no etcd para manter o lease de líder — o primário antigo isolado falha ao renovar o lease e se rebaixa/isola para somente leitura antes de um novo primário ser promovido.',
        'Trocando todos os clientes para roteamento aleatório em réplicas durante a partição.'
      ],
      explanation:
        'Apenas o lado da partição que alcança maioria no etcd pode manter ou adquirir o lease de líder. Quando o primário antigo não consegue renovar o lease dentro do TTL, o Patroni o rebaixa para somente leitura (e STONITH/fencing bloqueia escritas tardias) antes de promover um standby.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Projete escala de leitura com réplicas para uma rede social com 90% de leituras onde usuários publicam comentários e recarregam na hora. Como garantir read-your-writes e leituras monotônicas?',
      strongAnswerHint:
        'Roteie escritas ao primário e devolva um cookie/token curto com o LSN do commit (ou janela de 3–5 s fixada no primário) para read-your-writes. Para leituras monotônicas na navegação comum, faça hash consistente de sessionId → réplica para o usuário nunca saltar de uma réplica com 20 ms de lag para uma com 600 ms, com fallback ao primário se o lag passar de um limite.'
    },
    {
      prompt:
        'Seu cluster PostgreSQL em 3 AZs usa Patroni + etcd. Descreva passo a passo o que acontece quando a AZ do primário perde conectividade de rede (sem desligar energia).',
      strongAnswerHint:
        'O primário isolado não alcança o quórum 2/3 no etcd para renovar seu lease de líder. Antes do TTL do lease expirar, o watchdog do Patroni rebaixa o primário antigo para somente leitura (ou aciona reboot via kernel watchdog / STONITH) impedindo escritas obsoletas. Expirado o lease, o Patroni elege o standby com maior LSN de WAL (o standby síncrono, garantindo RPO = 0), promove-o e atualiza o roteamento no HAProxy/PgBouncer em ~10–15 s.'
    },
    {
      prompt:
        'O que acontece se uma réplica assíncrona ficar desconectada por 12 horas usando um physical replication slot do PostgreSQL, e como proteger o primário?',
      strongAnswerHint:
        'Um replication slot obriga o primário a reter todo segmento de WAL não confirmado pela réplica. Após horas de escrita, pg_wal lota o disco do primário e derruba produção. Configure sempre max_slot_wal_keep_size para limitar retenção de WAL, gere alertas sobre bytes de lag em pg_replication_slots e reconstrua réplicas muito atrasadas com pg_basebackup.'
    }
  ],
  furtherReadingNotes: [
    'Matriz oficial comparando replicação por streaming, modos de synchronous_commit, trade-offs de failover e arquiteturas de escala de leitura.',
    'Aprofundamento em streaming de WAL, synchronous_standby_names, replication slots e proteção com max_slot_wal_keep_size.',
    'Referência de produção para leases de líder via Raft/etcd, watchdogs, failover síncrono e fencing contra split-brain no PostgreSQL.'
  ]
};
