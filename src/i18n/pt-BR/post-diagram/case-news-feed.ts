import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Fan-out na Leitura (Pull)',
      strengths:
        'Zero amplificação de escrita (1 INSERT por post), zero custo de RAM de timelines no Redis e suporte imediato para celebridades com 40M+ seguidores.',
      weaknesses:
        'Toda abertura de feed executa um sort-merge IN() caro sobre centenas de seguidos — saturando a CPU do banco e empurrando o p95 acima de 2 segundos no pico.',
      bestFor:
        'Apps iniciais pequenos, leitores pouco frequentes, backfill frio para usuários inativos ou a metade de celebridades de uma arquitetura híbrida.'
    },
    {
      approach: 'Fan-out na Escrita (Push)',
      strengths:
        'Leituras ultrarrápidas em O(log N) (~12 ms p95) diretamente de Redis Sorted Sets pré-computados por usuário, com zero SQL JOINs no caminho quente de leitura.',
      weaknesses:
        'Amplificação de escrita catastrófica quando mega-contas publicam (40M ZADDs sufocam workers do Kafka por minutos) e alto consumo de RAM sem poda de inativos.',
      bestFor:
        'Usuários normais abaixo de um limiar de seguidores (ex.: < 50k seguidores) em redes sociais read-heavy 100:1.'
    },
    {
      approach: 'Fan-out Híbrido (Push Normal + Pull Celebridade)',
      strengths:
        'Combina leitura de 12–40 ms para grafos normais com escrita O(1) para celebridades — eliminando tempestades no Kafka e mantendo o p95 bem abaixo de 150 ms.',
      weaknesses:
        'Caminho de leitura mais complexo (k-way merge do ZSET pré-enviado + buckets de celebridades), calibração do limiar para criadores em ascensão e consistência eventual em unfollow/delete.',
      bestFor:
        'Feeds sociais em grande escala em produção (Twitter/X, Instagram, LinkedIn, Threads) com distribuição de seguidores em lei de potência.'
    },
    {
      approach: 'Paginação por Cursor / Keyset vs OFFSET',
      strengths:
        'Paginação por cursor salta direto para (score, post_id) em O(log N) com zero posts duplicados ou pulados mesmo quando milhares de novos itens entram no topo.',
      weaknesses:
        'Não permite pular direto para uma "Página 47" arbitrária e exige um critério determinístico de desempate (como Snowflake ID) para não pular posts no mesmo milissegundo.',
      bestFor:
        'Timelines com scroll infinito, históricos de chat, feeds de atividades e qualquer stream vivo onde OFFSET gera deriva e custo O(N) de varredura.'
    }
  ],
  failureModes: [
    {
      name: 'Amplificação de Escrita de Celebridades Sufocando Consumidores Kafka',
      symptom:
        'Um único post de uma celebridade com 40M seguidores enfileira 40 milhões de operações ZADD no tópico compartilhado de fan-out, travando o consumer lag em 10–15 minutos e atrasando posts de usuários comuns.',
      mitigation:
        'Marque contas acima de um limiar (ex.: 50k seguidores) como celebridades pull-only para que os workers do Kafka pulem o fan-out; grave o post uma única vez em um bucket em cache e faça merge na leitura.'
    },
    {
      name: 'Guardar Payloads Completos no Cache de Cada Seguidor Inflando RAM 10×',
      symptom:
        'Workers de fan-out copiam o JSON inteiro do post, legendas e metadados de imagem dentro da timeline Redis de cada seguidor — explodindo a memória em 10× e deixando edições defasadas em milhões de chaves.',
      mitigation:
        'Armazene apenas pares compactos (post_id, score) em Redis Sorted Sets limitados aos últimos 800 IDs via ZREMRANGEBYRANK e hidrate corpos e perfis na leitura em um único MGET em lote.'
    },
    {
      name: 'Posts Excluídos ou Editados Persistindo em Timelines Pré-Computadas',
      symptom:
        'Um autor apaga um post ou é bloqueado por um seguidor, mas o item apagado ou fantasma continua aparecendo nos feeds Redis pré-computados até expirar.',
      mitigation:
        'Como as timelines armazenam apenas IDs, descarte IDs ausentes ou marcados com tombstone automaticamente na hidratação MGET, aplique mutes/bloqueios no filtro de leitura e dispare limpeza assíncrona para exclusões.'
    },
    {
      name: 'Paginação por OFFSET Gerando Posts Duplicados sob Inserções ao Vivo',
      symptom:
        'Enquanto um leitor percorre a página 1, chegam 3 novos posts no topo; pedir OFFSET 20 desloca a janela e repete os 3 últimos posts da página 1, enquanto OFFSET 5000 queima CPU varrendo milhares de linhas.',
      mitigation:
        'Substitua OFFSET por cursores keyset opacos (Redis ZREVRANGEBYSCORE com limite superior exclusivo (cursorScore -inf ou SQL WHERE post_id < :cursor LIMIT 20) ancorados em Snowflake IDs monotônicos.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 (Java 21) — Worker Kafka de Fan-out Híbrido & Merger de Feed com Cursor',
    summary:
      'O worker de fan-out ignora celebridades e seguidores inativos (>30d), gravando apenas post IDs em Redis Sorted Sets limitados a 800 itens, enquanto o serviço de leitura mescla IDs pré-enviados com buckets de celebridades usando paginação por cursor e hidratação via MGET.'
  },
  quiz: {
    'feed-q1': {
      question:
        'Por que um news feed de 100M DAU com razão leitura/escrita 100:1 abandona o Fan-out na Leitura (Pull) puro para usuários normais, mas rejeita o Fan-out na Escrita (Push) puro para uma celebridade de 40M seguidores?',
      options: [
        'Porque Redis Sorted Sets não suportam mais de 100 entradas por chave.',
        'Porque bancos SQL proíbem cláusulas ORDER BY em colunas de timestamp.',
        'Porque o Kafka não consegue entregar mensagens para mais de um consumer group.',
        'Porque Pull puro derrete o banco rodando JOINs de 300 autores a 60k leituras/s, enquanto Push puro explode um post de celebridade em 40M escritas no Redis que sufocam os workers Kafka — tornando o Fan-out Híbrido (push normal, pull celebridade) o equilíbrio ideal.'
      ],
      explanation:
        'Fan-out na Leitura otimiza escritas às custas de sort-merges brutais na leitura, enquanto Fan-out na Escrita entrega leituras em 12 ms mas colapsa sob amplificação de escrita de celebridades. O Fan-out Híbrido faz push para contas normais (<50k) e mescla buckets pequenos de celebridades na leitura.'
    },
    'feed-q2': {
      question:
        'Ao pré-computar timelines por usuário em Redis Sorted Sets, o que cada entrada deve armazenar e como limitar o crescimento de memória?',
      options: [
        'Embutir o JSON completo do post, avatar em base64 e comentários dentro do Sorted Set de cada seguidor sem limite de tamanho.',
        'Guardar apenas pares compactos (post_id, score) limitados aos últimos ~800 itens via ZREMRANGEBYRANK, pular usuários inativos (>30d) e hidratar os corpos completos na leitura com um MGET em lote.',
        'Armazenar o dump inteiro da tabela SQL dentro de uma única chave Redis String compartilhada pelos 100M de usuários.',
        'Desativar a persistência do Redis e expirar toda entrada da timeline após 5 segundos.'
      ],
      explanation:
        'Guardar apenas IDs mantém cada timeline em ~19 KB em vez de megabytes, evita edições/exclusões defasadas espalhadas em milhões de cópias e permite que um único MGET em lote hidrate os 20 posts visíveis de forma limpa.'
    },
    'feed-q3': {
      question:
        'Um usuário rola a página 1 de um feed ao vivo enquanto 3 novos posts chegam no topo. O que quebra se a API usar LIMIT 20 OFFSET 20, e como a paginação por Cursor / Keyset corrige isso?',
      options: [
        'OFFSET 20 desloca 3 posições para baixo e repete 3 posts já vistos (além de OFFSET 5000 varrer milhares de linhas); paginação por Cursor salta direto para itens mais antigos que o último post_id/score visto (ex.: ZREVRANGEBYSCORE) em O(log N) com zero duplicados ou pulos.',
        'OFFSET 20 trava automaticamente a tabela do Postgres impedindo qualquer publicação até o usuário fechar o app.',
        'Paginação por Cursor evita duplicados guardando o feed inteiro de cada usuário nos cookies do navegador.',
        'OFFSET 20 é sempre O(1) tanto no SQL quanto no Redis, então nunca degrada em páginas profundas.'
      ],
      explanation:
        'OFFSET mede a posição a partir do topo móvel do feed, então inserções ao vivo deslocam páginas seguintes e geram duplicados, enquanto offsets profundos desperdiçam varreduras O(N). Ancorar no cursor do último item visto mantém cada página exata e em O(log N).'
    },
    'feed-q4': {
      question:
        'Como um news feed moderno em produção combina fan-out híbrido com ranqueamento ML sem estourar um SLO de leitura < 150 ms p95?',
      options: [
        'Pontuar todos os 100 milhões de posts do banco sincronamente com uma rede neural profunda a cada atualização de feed.',
        'Executar o ranqueamento ML na thread JavaScript do navegador após baixar todo o grafo de seguidores.',
        'Montar um pool limitado de ~200 IDs candidatos recentes (timeline Redis pré-enviada + buckets de celebridades seguidas), remover silenciados/bloqueados/vistos, pontuar apenas esses 200 candidatos num serviço rápido de ML (~25 ms com fallback cronológico) e retornar o top 20.',
        'Pré-computar uma pontuação de ML separada para cada par (usuário, post) do mundo a cada 10 segundos.'
      ],
      explanation:
        'Limitar a geração de candidatos a ~200 IDs frescos mantém busca de features e inferência ML dentro de ~25 ms, enquanto um timeout rígido com fallback cronológico garante que o feed continue responsivo se o serviço de ranking degradar.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'O que acontece quando um usuário normal viraliza e ultrapassa seu limiar de celebridade (ex.: 50k → 2M seguidores), ou quando alguém segue/deixa de seguir uma celebridade?',
      strongAnswerHint:
        'Ative dinamicamente a flag `is_celebrity` ao cruzar o limiar (com histerese, ex.: promover em 50k e rebaixar em 40k para evitar oscilação). Posts novos passam imediatamente para o bucket da celebridade enquanto IDs antigos pré-enviados expiram naturalmente nos ZSETs dos seguidores e são deduplicados por post_id no merge de leitura. Ao dar unfollow em celebridade, basta removê-la da lista de celebridades seguidas — o merge de leitura para de puxá-la na hora; em unfollow normal, filtre na leitura ou remova assincronamente.'
    },
    {
      prompt:
        'Como lidar com um post apagado ou legenda editada quando o post_id já foi enviado por fan-out para as timelines Redis de 10.000 seguidores?',
      strongAnswerHint:
        'Como as timelines Redis guardam APENAS (post_id, score) e nunca o corpo do post, edições já vêm atualizadas na leitura seguinte via MGET no Post Cache (invalidado uma única vez na edição). Para exclusões, remova/marque tombstone no Post Cache e no banco: na hidratação MGET, IDs ausentes são descartados silenciosamente (busque 25–30 candidatos para ainda preencher 20 itens) e um limpador assíncrono opcional pode rodar ZREM.'
    },
    {
      prompt:
        'A conta de RAM do seu cluster Redis de timelines está disparando com 300M de cadastros totais, embora o DAU seja 100M. Como cortar mais de 60% da RAM sem prejudicar o p95 dos usuários ativos?',
      strongAnswerHint:
        'Combine três alavancas: (1) armazene apenas IDs + timestamp de 8 bytes limitados a 800 entradas por usuário via ZREMRANGEBYRANK; (2) verifique um filtro de usuários ativos (last_seen < 30 dias) nos workers Kafka de fan-out e aplique TTL de 30 dias nas chaves de timeline para que contas dormentes consumam zero RAM; (3) quando um usuário inativo voltar, execute um backfill sob demanda único no banco de Posts/Grafo para reaquecer seu ZSET no Redis.'
    }
  ],
  furtherReadingNotes: [
    'Referência oficial para ZADD, ZREVRANGE, ZREVRANGEBYSCORE e ZREMRANGEBYRANK — as primitivas O(log N) que sustentam timelines pré-computadas e paginação por cursor.',
    'Análise aprofundada sobre por que OFFSET causa deriva de página e sobrecarga O(N) em conjuntos vivos, e como a paginação por keyset/cursor mantém O(log N).',
    'Guia de arquitetura para construir pipelines assíncronos de fan-out desacoplados e particionados que absorvem picos de escrita sem bloquear a API de publicação.'
  ]
};
