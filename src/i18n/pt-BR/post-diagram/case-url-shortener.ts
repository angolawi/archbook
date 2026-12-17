import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Alocador de Blocos Hi-Lo + Base62',
      strengths:
        'Matematicamente zero colisões, zero locks entre pods, alocação local em RAM em ~100 ns (1 chamada à sequence no DB a cada 10.000 links) e códigos opacos quando combinado a uma permutação Feistel reversível.',
      weaknesses:
        'Reiniciar ou derrubar um pod descarta a cauda não usada do bloco atual de 10.000 IDs, criando lacunas numéricas inofensivas no espaço de 3,52 trilhões de chaves.',
      bestFor:
        'Encurtadores de URL em produção de alta vazão, serviços de tickets e qualquer fluxo multi-pod de escrita que exija chaves curtas, imprevisíveis e sem colisão.'
    },
    {
      approach: 'Truncamento de Hash + Retry de Colisão',
      strengths:
        'Stateless entre pods sem precisar de serviço alocador de faixas e deduplica naturalmente URLs longas idênticas quando a regra de negócio quer um único código compartilhado.',
      weaknesses:
        'Truncar MD5/SHA-256 para 7 caracteres Base62 abre espaço para colisões pelo paradoxo do aniversário, obrigando consultas prévias no banco ou loops de retry com salt a cada criação.',
      bestFor:
        'Fluxos de deduplicação endereçados por conteúdo ou ferramentas menores onde retries ocasionais e lookups extras no índice do banco são aceitáveis.'
    },
    {
      approach: 'Redirect HTTP 301 vs HTTP 302',
      strengths:
        'HTTP 301 Moved Permanently transfere cliques repetidos para o cache do navegador/CDN com custo mínimo na origem; HTTP 302 Found roteia todo clique pela borda garantindo analytics exatos, testes A/B e revogação imediata.',
      weaknesses:
        '301 cega o pipeline de analytics para visitas repetidas e torna links quebrados ou maliciosos quase impossíveis de descachear; 302 mantém o QPS total de redirecionamentos na camada Redis/borda.',
      bestFor:
        'Use 302 Found (ou 307) como padrão para links rastreados, editáveis ou de campanhas; reserve 301 apenas para links estáticos imutáveis onde economizar banda supera contar cliques.'
    },
    {
      approach: 'Contador Síncrono no DB vs Agregação Assíncrona Kafka',
      strengths:
        'UPDATE síncrono entrega contadores imediatos read-your-writes; emissão assíncrona no Kafka mantém redirects em ~4 ms e consolida 250 mil cliques brutos numa única gravação em lote no DB/ClickHouse a cada 10 s.',
      weaknesses:
        'UPDATE síncrono provoca contenção catastrófica de row-lock em links virais; Kafka assíncrono introduz alguns segundos de defasagem no painel e exige operar consumidores de stream.',
      bestFor:
        'Use sempre agregação assíncrona via Kafka para contagem de cliques em produção; mantenha contadores síncronos no DB apenas para ferramentas internas de baixíssimo QPS.'
    }
  ],
  failureModes: [
    {
      name: 'Contenção de Row-Lock em Chave Quente por clicks + 1 Síncrono',
      symptom:
        'Um único código viral recebe 25.000 cliques/seg enquanto o handler executa UPDATE urls SET clicks = clicks + 1 — o Postgres serializa todas as transações no mesmo row lock, esgotando o pool HikariCP e jogando o p95 acima de 750 ms.',
      mitigation:
        'Nunca faça escrita síncrona no Postgres dentro do GET /{code}. Devolva HTTP 302 imediatamente a partir do Redis e emita um ClickEvent não bloqueante no Kafka para que um agregador de stream grave incrementos em lote a cada 5–10 segundos.'
    },
    {
      name: 'Penetração de Cache por Varredura de Bots em Códigos Aleatórios de 7 Chars',
      symptom:
        'Scrapers disparam 15.000 req/s para códigos aleatórios inexistentes (/x9zQ1pA). Cada sonda falha no Redis e atravessa direto para o Postgres, elevando a CPU do banco acima de 95% com SELECTs vazios.',
      mitigation:
        'Coloque um Filtro de Bloom em memória/Redis (ou entradas de cache negativo com TTL curto como NOT_FOUND por 60 s) mais um rate limiter Token-Bucket por IP na borda de redirect para rejeitar sondas inválidas em < 1 ms.'
    },
    {
      name: 'Códigos Sequenciais Previsíveis Expondo Métricas de Crescimento e Links Privados',
      symptom:
        'Codificar um contador SERIAL cru do Postgres (/b, /c, /d) permite que concorrentes subtraiam dois códigos criados com 24 h de diferença para medir o volume diário exato — e permite que atacantes enumerem URLs privadas em sequência.',
      mitigation:
        'Mantenha o alocador de blocos Hi-Lo para unicidade sem colisão, mas embaralhe cada inteiro de 42 bits por uma cifra Feistel ou permutação reversível com chave secreta antes da codificação Base62 para manter códigos opacos e bijetivos.'
    },
    {
      name: 'Cache Permanente do 301 Impedindo Revogação de Links Quebrados ou Maliciosos',
      symptom:
        'Um usuário encurta um destino de phishing ou URL com erro servido com HTTP 301 — mesmo após a moderação desativar o link no Postgres e limpar o Redis, navegadores que já clicaram continuam redirecionando para a página maliciosa indefinidamente.',
      mitigation:
        'Sirva HTTP 302 Found (com Cache-Control: private, no-store ou um max-age curto como 60 s em links seguros) para que remoções de moderação, edições de destino e bloqueios de malware entrem em vigor globalmente em segundos.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 (Java 21) — ShortCodeAllocator Hi-Lo Base62 + RedirectController 302 com Cache Redis e Cliques Assíncronos Kafka',
    summary:
      'Aluga blocos de 10.000 IDs de uma sequence do Postgres para a memória local do pod, embaralha IDs com permutação Feistel reversível antes do Base62, serve redirects HTTP 302 via Redis cache-aside e emite ClickEvents não bloqueantes no Kafka.'
  },
  quiz: {
    'url-q1': {
      question:
        'Você precisa de códigos curtos Base62 de 7 caracteres para 100M de novas URLs/mês com zero colisões, zero locks entre pods em cada escrita e códigos imprevisíveis que não revelem o volume diário. Qual design de geração de chaves é mais sólido?',
      options: [
        'Expor um contador SERIAL cru do Postgres diretamente em Base62 (/b, /c, /d).',
        'Alugar blocos disjuntos de 10.000 IDs por pod da API em RAM (Alocador Hi-Lo) e embaralhar cada ID com uma permutação/cifra Feistel reversível antes de codificar em Base62.',
        'Truncar MD5(longUrl) para 7 caracteres sem nenhuma checagem de unicidade no banco.',
        'Adquirir um lock distribuído global no Redis em todo POST /shorten para incrementar uma única chave compartilhada.'
      ],
      explanation:
        'Alugar blocos de 10.000 IDs entrega alocação em RAM sem locks e matematicamente livre de colisões, enquanto a permutação Feistel bijetiva torna os códigos opacos para que concorrentes não meçam volume nem enumerem links privados.'
    },
    'url-q2': {
      question:
        'Seu encurtador precisa registrar contagens precisas de cliques por campanha em tempo real e permitir derrubada imediata de links de phishing pela moderação. Qual status HTTP de redirect você deve retornar?',
      options: [
        'HTTP 301 Moved Permanently com cabeçalho Cache-Control imutável de 1 ano.',
        'HTTP 200 OK com corpo HTML instruindo o usuário a copiar e colar a URL de destino.',
        'HTTP 204 No Content com a URL longa dentro de um cabeçalho customizado X-Target.',
        'HTTP 302 Found (com Cache-Control: private, no-store) para que navegadores consultem a borda em cliques repetidos, mantendo analytics exatos e revogações imediatas.'
      ],
      explanation:
        'O HTTP 301 instrui navegadores a cachearem o redirect permanentemente, cegando seus analytics em visitas repetidas e impossibilitando revogar links maliciosos ou quebrados. O HTTP 302 roteia cliques repetidos pela sua borda rápida com Redis.'
    },
    'url-q3': {
      question:
        'Uma botnet dispara 15.000 req/s buscando códigos aleatórios inexistentes de 7 chars (/x9zQ1pA), jogando a CPU do Postgres para 95% mesmo com o Redis mantendo 97% de acerto para usuários reais. O que ocorreu e como corrigir?',
      options: [
        'Penetração de cache: chaves inexistentes sempre falham no Redis e batem no Postgres. Adicione um Filtro de Bloom na borda (ou cache negativo de TTL curto) mais um rate limiter Token-Bucket em Redis para barrar sondas inválidas em < 1 ms.',
        'Cache stampede em chave quente: aumente o maxmemory do Redis para 1 TB para manter 404s aleatórios em cache para sempre.',
        'Amplificação de escrita: troque Base62 por Base16 para gerar códigos mais longos.',
        'Perda de quorum split-brain: migre o Postgres para consenso Raft síncrono multi-região.'
      ],
      explanation:
        'Chaves aleatórias inexistentes atravessam o cache comum por completo (cache penetration). Um Filtro de Bloom compacto (zero falsos negativos) combinado com rate limiting Token-Bucket por IP barra ~99% das sondas inválidas na borda antes que cheguem ao Postgres.'
    },
    'url-q4': {
      question:
        'Uma celebridade compartilha um link curto que atrai 25.000 cliques/seg. O Redis resolve a URL em 1 ms, mas o p95 do redirect salta para 780 ms e a CPU do Postgres atinge 96%. Qual é o culpado mais provável e a solução?',
      options: [
        'A decodificação Base62 em Java é lenta a 25.000 req/s — reescreva o decodificador em C++.',
        'Os cabeçalhos HTTP 302 excedem o MTU do TCP — troque para redirects sobre UDP.',
        'Um UPDATE urls SET clicks = clicks + 1 síncrono dentro do handler de redirect está causando contenção de row-lock no link viral. Emita ClickEvents assíncronos para o Kafka e agregue contagens em lote a cada 10 segundos.',
        'A evicção LRU do Redis está apagando a chave viral a cada milissegundo — desative a persistência do Redis.'
      ],
      explanation:
        'Atualizar a mesma linha no Postgres 25.000 vezes por segundo serializa todos os redirects atrás de um único row lock. Desacoplar a ingestão de cliques no Kafka e gravar deltas em lote a cada 10 segundos restaura redirects de ~4 ms.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Faça o dimensionamento de cabeça para 100M de novas URLs/mês numa proporção de leitura/escrita 100:1 e justifique por que 7 caracteres Base62 bastam.',
      strongAnswerHint:
        '100M escritas/mês ÷ 2,59M seg ≈ 40 escritas/s (pico ~120–200/s). Com 100:1, leituras médias ficam em ~4.000/s e picos virais em 20k–25k/s. Armazenamento a ~500 bytes/linha × 1,2B/ano × 5 anos ≈ 3 TB — cabe confortavelmente em Postgres sharded, enquanto o working set quente (top 20% das URLs ativas) cabe em poucas dezenas de GB no Redis. Base62 tem 62 chars (0-9, a-z, A-Z); 62^6 = 56,8B (apertado para décadas com lacunas de blocos), enquanto 62^7 = 3,52 trilhões (~2.900 anos a 100M/mês).'
    },
    {
      prompt:
        'Como suportar aliases customizados definidos pelo usuário (ex.: sho.rt/lancamento-2026) ao lado de códigos Base62 automáticos de 7 caracteres sem quebrar o Alocador de Blocos?',
      strongAnswerHint:
        'Mantenha aliases customizados na mesma tabela de lookup (ou garanta índice UNIQUE compartilhado em short_code) e separe o espaço de nomes: permita hífens ou tamanhos != 7 para aliases customizados (disjuntos de Base62 alfanumérico de 7 chars), ou valide disponibilidade com INSERT ... ON CONFLICT DO NOTHING e registre o alias no Filtro de Bloom na criação. Códigos automáticos de 7 chars seguem vindo diretamente do alocador Hi-Lo com embaralhamento Feistel.'
    },
    {
      prompt:
        'Um único link de celebridade dispara para 300.000 redirecionamentos/seg — o suficiente para saturar até um único shard do Redis Cluster que hospeda essa chave quente. Como proteger o Redis contra colapso por hot-key?',
      strongAnswerHint:
        'Combine três defesas: (1) adicione um pequeno cache L1 em processo (ex.: Caffeine com TTL de 30–60 s e limite de 10k entradas) dentro de cada pod stateless da API de Redirect para servir os links mais virais direto da heap da JVM sem rede até o Redis; (2) replique chaves quentes em réplicas de leitura do Redis ou use key salting em casos extremos; (3) opcionalmente coloque um edge worker de CDN (com TTL curto ou beacon assíncrono) na frente da camada de redirect para latência global abaixo de 20 ms.'
    }
  ],
  furtherReadingNotes: [
    'Explicação clara de redirects permanentes (301/308) versus temporários (302/307), regras de cache do navegador e quando escolher cada status.',
    'Especificação oficial do HTTP definindo padrões de cacheabilidade para respostas 301 Moved Permanently e 302 Found.',
    'Referência oficial dos parâmetros INCREMENT BY e CACHE de sequences usados para construir alocadores Hi-Lo sem locks.',
    'Guia oficial de cache O(1) GET/SET em strings, expiração por TTL e dimensionamento de memória para consultas pontuais de alta vazão como redirects.'
  ]
};
