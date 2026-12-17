import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Token Bucket',
      strengths:
        'Memória O(1) por chave, permite rajadas curtas controladas e é padrão no AWS API Gateway e na Stripe.',
      weaknesses:
        'Exige calibração cuidadosa entre taxa de recarga e capacidade de rajada.',
      bestFor:
        'APIs REST em geral, cotas por tenant em SaaS e tráfego voltado ao usuário final.'
    },
    {
      approach: 'Leaky Bucket',
      strengths:
        'Garante uma taxa de saída estritamente suave e constante para sistemas downstream.',
      weaknesses:
        'Enfileira tráfego em rajada (adicionando latência) ou descarta rajadas de forma rígida.',
      bestFor:
        'Proteger parceiros legados rígidos ou gateways de pagamento com taxa fixa.'
    },
    {
      approach: 'Sliding Window Counter',
      strengths:
        'Elimina rajadas de 2× na borda da janela fixa usando apenas dois contadores inteiros por chave.',
      weaknesses:
        'Aproximado (assume distribuição uniforme na janela anterior), mas com erro inferior a 1% na prática.',
      bestFor:
        'Rate Limiting de alto QPS na borda com Redis onde eficiência de memória importa.'
    },
    {
      approach: 'Load Shedding por Prioridade',
      strengths:
        'Preserva fluxos críticos de receita (checkout/pagamentos) quando o tráfego legítimo agregado supera a capacidade.',
      weaknesses:
        'Requer headers de classificação de prioridade e estados degradados elegantes na UI.',
      bestFor:
        'Defesa contra sobrecarga global combinada com Rate Limiting por tenant.'
    }
  ],
  failureModes: [
    {
      name: 'Race Condition de GET-depois-SET no Redis',
      symptom:
        'Sob picos concorrentes, vários pods de gateway leem o mesmo saldo de tokens e liberam 2× a 5× mais requisições que a cota.',
      mitigation:
        'Execute recarga + checagem + decremento dentro de um único script Lua atômico no Redis (EVALSHA).'
    },
    {
      name: 'Tempestades de Retry sem Retry-After',
      symptom:
        'Clientes bloqueados tentam novamente o HTTP 429 em loop apertado, transformando tráfego rejeitado em um DDoS autoinfligido.',
      mitigation:
        'Retorne headers padronizados RateLimit-* e Retry-After e instrua SDKs a fazer backoff exponencial com full jitter.'
    },
    {
      name: 'Queda do Redis do Rate Limiter Derrubando Todas as APIs',
      symptom:
        'O cluster Redis passa por um failover de 5 segundos e um gateway fail-closed bloqueia 100% dos clientes legítimos.',
      mitigation:
        'Configure timeout curto (~50 ms) nas checagens ao Redis e adote fail-open com limiter local emergencial em endpoints que não sejam de segurança.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 + Redis Lua — Token Bucket Distribuído e Atômico',
    summary:
      'Usa um script Lua atômico no Redis via StringRedisTemplate para que múltiplos pods de gateway Spring Boot apliquem token buckets exatos por tenant.'
  },
  quiz: {
    'rl-q1': {
      question:
        'Um rate limiter de janela fixa permite 100 req/min por usuário. Como um cliente consegue enviar 200 requisições em 2 segundos sem violar a regra?',
      options: [
        'Enviando 100 requisições às 12:00:59 e mais 100 às 12:01:00 bem na fronteira de reset da janela.',
        'Enviando requisições por HTTP/2 em vez de HTTP/1.1.',
        'Usando um header User-Agent diferente em cada chamada.',
        'Desabilitando TLS session resumption.'
      ],
      explanation:
        'Janelas fixas zeram abruptamente na virada do minuto, permitindo até 2× a taxa configurada na fronteira. Sliding Window Counter ou Token Bucket evita esse pico.'
    },
    'rl-q2': {
      question:
        'Por que um rate limiter distribuído em token bucket no Redis deve rodar dentro de um script Lua (EVALSHA) em vez de chamadas GET e SET separadas no Spring Boot?',
      options: [
        'O script Lua executa atomicamente no Redis, eliminando race conditions de leitura-modificação-escrita entre pods concorrentes e economizando um round-trip de rede.',
        'O Redis não permite GET e SET na mesma chave a partir de clientes Java.',
        'Scripts Lua ignoram os limites de maxmemory do Redis.',
        'Lua replica contadores automaticamente entre continentes com latência zero.'
      ],
      explanation:
        'GET + cálculo + SET separados permitem que pods concorrentes leiam saldos desatualizados e liberem tráfego acima da cota. Lua executa atomicamente em um único RTT.'
    },
    'rl-q3': {
      question:
        'Qual é a diferença fundamental entre Rate Limiting e Load Shedding?',
      options: [
        'Rate limiting aplica cotas de justiça por cliente/tenant; load shedding descarta tráfego de menor prioridade com base na saturação real do servidor mesmo quando cada cliente está dentro da cota.',
        'Rate limiting retorna HTTP 500 enquanto load shedding retorna HTTP 200.',
        'Load shedding funciona apenas em páginas HTML estáticas.',
        'São nomes sinônimos para o algoritmo Token Bucket.'
      ],
      explanation:
        'Durante picos globais (ex.: Black Friday), cada comprador respeita sua cota individual enquanto o tráfego total sobrecarrega a frota. Load shedding protege fluxos críticos (como checkout) descartando trabalho de menor prioridade.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como a Stripe combina múltiplas camadas de rate limiters em produção em vez de depender de uma única regra?',
      strongAnswerHint:
        'Combine um limiter de taxa de requisições por conta (token bucket), um limiter de requisições concorrentes (evita que endpoints lentos monopolizem threads), um load shedder global da frota (tiers de prioridade) e um shedder por utilização dos workers.'
    },
    {
      prompt:
        'Seu API gateway deve fazer fail-open ou fail-closed se o cluster Redis do rate limiter cair?',
      strongAnswerHint:
        'Fail-open com limite emergencial local em memória para APIs gerais geradoras de receita (evitando queda autoinfligida de 100%) e fail-closed para endpoints sensíveis de segurança como redefinição de senha ou verificação de OTP.'
    }
  ],
  furtherReadingNotes: [
    'Estudo clássico de produção sobre request limiters, concurrent limiters, load shedders de utilização da frota e scripts atômicos no Redis.',
    'Como a Amazon prioriza requisições críticas e descarta excesso de carga de forma limpa antes que as filas colapsem.',
    'Visão geral objetiva sobre implementação de sliding windows e token buckets no Redis.'
  ]
};
