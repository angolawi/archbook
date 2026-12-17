import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Perímetro só',
      title: 'Segurança só no perímetro cai assim que um pod ou token vaza',
      summary: [
        'Colocar um único WAF ou API Gateway na borda e confiar cegamente em toda chamada interna da VPC cria um interior frágil.',
        'Basta um invasor roubar uma credencial válida ou comprometer um pod para se mover livremente por todas as APIs e bancos.'
      ],
      callout: {
        label: 'Atenção',
        text: 'Sub-redes privadas de VPC e allowlists de IP não são autorização — a movimentação lateral acontece justamente pelo tráfego interno "confiável".'
      },
      metrics: {
        outcome: { label: 'AUTH INTERNA', value: 'Nenhuma' },
        owasp: { label: 'RAIO IMPACTO', value: 'VPC inteira!' },
        exposure: { label: 'MOV. LATERAL', value: 'Livre' },
        'zt-layer': { label: 'MODELO', value: 'Castelo e Fosso' }
      },
      nodes: {
        attacker: {
          label: 'Atacante\n/ Vazado',
          badge: '1 chave vazada',
          bottomPill: 'passa a borda'
        },
        waf: {
          label: 'WAF Borda\nGateway',
          badge: 'checagem única',
          bottomPill: 'só perímetro'
        },
        'svc-a': {
          label: 'Serviço\nPedidos',
          badge: 'pod invadido',
          bottomPill: 'sem auth interna'
        },
        'svc-b': {
          label: 'Banco\nFaturam.',
          badge: 'DOMINADO!',
          bottomPill: 'confiança VPC'
        }
      },
      edges: {
        'svca-svcb': 'pivô lateral'
      }
    },
    2: {
      shortLabel: 'Zero Trust',
      title: 'Zero Trust valida identidade, autorização e schema em cada salto',
      summary: [
        'Defesa em profundidade substitui confiança cega na VPC por barreiras independentes: WAF + rate limit na borda, JWT + mTLS no gateway e autorização por objeto em cada serviço.',
        'Mesmo se uma camada falhar ou for mal configurada, os saltos seguintes ainda validam criptograficamente quem chama antes de tocar nos dados.'
      ],
      callout: {
        label: 'Ideia-chave',
        text: 'Zero Trust assume que a rede já é hostil — nunca confie em uma requisição só porque veio de um IP interno ou passou pelo WAF.'
      },
      changes: [
        'WAF de borda + rate limiting por cliente e validação de schema',
        'API Gateway valida assinatura JWT + mTLS entre serviços',
        'Serviço de domínio aplica autorização por tenant e dono do objeto'
      ],
      metrics: {
        outcome: { label: 'SALTOS VERIF.', value: '3 / 3 camadas' },
        owasp: { label: 'RAIO IMPACTO', value: '1 recurso' },
        exposure: { label: 'MOV. LATERAL', value: 'Bloqueada ✓' },
        'zt-layer': { label: 'MODELO', value: 'Zero Trust' }
      },
      nodes: {
        caller: { label: 'App\nCliente', badge: 'TLS + JWT', bottomPill: 'rede hostil' },
        'edge-waf': { label: 'WAF Borda\n+ Limite', badge: 'Rate + Schema', bottomPill: 'salto 1: borda' },
        gateway: { label: 'API\nGateway', badge: 'JWT + mTLS', bottomPill: 'salto 2: authn' },
        service: { label: 'Serviço\nDomínio', badge: 'Authz Objeto', bottomPill: 'salto 3: dono' }
      }
    },
    3: {
      shortLabel: 'BOLA / IDOR',
      title: 'OWASP API #1 (BOLA / IDOR): JWT válido, fatura de outro dono',
      summary: [
        'O Usuário 101 autentica com um JWT completamente válido e chama GET /api/invoices/9042 — uma fatura que pertence ao Usuário 888.',
        'O Gateway valida a assinatura do JWT e deixa passar; o controller executa findById(9042) sem checar o dono e vaza a fatura do Usuário 888!'
      ],
      callout: {
        label: 'OWASP API1:2023',
        text: 'Autenticação prova quem você é (Usuário 101) — nunca prova que você é dono da fatura #9042. Até UUIDs aleatórios não são controle de acesso se vazarem em logs ou URLs.'
      },
      changes: [
        'Gateway valida JWT (sub=user-101) e encaminha a chamada',
        'Serviço consulta findById(9042) sem filtro de dono ou tenant'
      ],
      metrics: {
        outcome: { label: 'RESULTADO', value: '200 VAZOU!' },
        owasp: { label: 'OWASP API', value: 'API1 · BOLA' },
        exposure: { label: 'DADO EXPOSTO', value: 'PII User 888' },
        'zt-layer': { label: 'CHEC. AUTHZ', value: 'Ausente!' }
      },
      nodes: {
        caller: { label: 'User 101\nAtacante', badge: 'GET /inv/9042', bottomPill: 'JWT válido!' },
        gateway: { label: 'API\nGateway', badge: 'JWT válido ✓', bottomPill: 'só authn' },
        service: { label: 'API de\nFaturas', badge: 'sem dono!', bottomPill: 'findById(9042)' },
        store: { label: 'Banco\nFaturas', badge: 'dono: u-888!', bottomPill: 'vaza linha' },
        'bola-card': {
          label: 'Vazamento BOLA / IDOR',
          cardLines: [
            'Claim JWT: sub = user-101',
            'Linha #9042: owner = user-888',
            '200 OK vaza fatura do User 888!'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Authz objeto',
      title: 'Aplique filtro de tenant + dono dentro do domínio e repositório',
      summary: [
        'Extraia tenantId e sub do JWT verificado no SecurityContext — nunca de parâmetros do cliente — e filtre na query: findByIdAndTenantIdAndOwnerId(id, tenant, sub).',
        'IDs não autorizados nem saem do banco e falham fechados com HTTP 403 ou 404, bloqueando BOLA sem depender de UUIDs secretos.'
      ],
      callout: {
        label: 'Boa prática',
        text: 'Empurre predicados de tenant e dono até a query do repositório (ou RLS no Postgres) para que um único controller esquecido não vaze linhas entre tenants.'
      },
      changes: [
        'Query com escopo: WHERE id=? AND tenant_id=? AND owner_id=?',
        'Consulta de fatura alheia bloqueada com HTTP 403 / 404'
      ],
      metrics: {
        outcome: { label: 'RESULTADO', value: '403 Bloq. ✓' },
        owasp: { label: 'OWASP API', value: 'API1 · Corrig.' },
        exposure: { label: 'DADO EXPOSTO', value: 'Nenhum (0 B)' },
        'zt-layer': { label: 'CHEC. AUTHZ', value: 'Repo + Domínio' }
      },
      nodes: {
        caller: { label: 'User 101\nAtacante', badge: 'GET /inv/9042', bottomPill: '403 Proibido' },
        gateway: { label: 'API\nGateway', badge: 'JWT válido ✓', bottomPill: 'passa sub=101' },
        service: { label: 'API de\nFaturas', badge: '403 Bloq. ✓', bottomPill: 'tenant+dono' },
        store: { label: 'Banco\nFaturas', badge: '0 linhas', bottomPill: 'escopo RLS' }
      }
    },
    5: {
      shortLabel: 'Mass assign',
      title: 'Vincular JSON HTTP em entidades JPA causa Mass Assignment e vazamento',
      summary: [
        'Aceitar uma @Entity JPA direto como @RequestBody permite que o atacante envie chaves extras como "role": "ADMIN" ou "approved": true direto para o banco.',
        'Serializar essa mesma @Entity na resposta cria Exposição Excessiva de Dados — vazando passwordHash, flags internas e metadados de auditoria.'
      ],
      callout: {
        label: 'OWASP API3:2023',
        text: 'Broken Object Property Level Authorization cobre Mass Assignment na escrita e Exposição Excessiva na leitura — nunca reutilize entidades de persistência como contrato HTTP.'
      },
      changes: [
        'JSON cru vinculado diretamente aos campos da @Entity JPA',
        'Resposta serializa colunas internas (role, passwordHash)'
      ],
      metrics: {
        outcome: { label: 'MUTAÇÃO', value: 'role=ADMIN!' },
        owasp: { label: 'OWASP API', value: 'API3 · BOPLA' },
        exposure: { label: 'VAZAMENTO', value: 'passwordHash!' },
        'zt-layer': { label: 'CONTRATO', value: '@Entity crua' }
      },
      nodes: {
        caller: { label: 'Atacante\nPATCH', badge: '+ role:ADMIN', bottomPill: 'campo extra' },
        gateway: { label: 'API\nGateway', badge: 'JSON válido', bottomPill: 'repassa corpo' },
        service: { label: 'API de\nUsuários', badge: 'grava @Entity!', bottomPill: 'sobrescr. role' },
        store: { label: 'Banco\nUsuários', badge: 'ADMIN salvo!', bottomPill: 'vaza hash' },
        'mass-card': {
          label: 'Payload Mass Assignment',
          cardLines: [
            'Enviado: {"name":"Bob","role":"ADMIN"}',
            '@Entity JPA vincula ambas colunas!',
            'Resposta vaza: passwordHash, isStaff'
          ]
        }
      }
    },
    6: {
      shortLabel: 'DTOs estritos',
      title: 'Java Records imutáveis + Bean Validation impõem allowlist estrita',
      summary: [
        'Use Java records dedicados (CreateOrderRequest / OrderResponse) com @Valid, @NotBlank e @Positive para que cada endpoint aceite e retorne apenas o schema permitido.',
        'Campos desconhecidos como "role" falham rápido com HTTP 400 na desserialização, desacoplando contratos HTTP das entidades JPA.'
      ],
      callout: {
        label: 'Allowlist estrita',
        text: 'Ative spring.jackson.deserialization.fail-on-unknown-properties=true para que campos injetados retornem 400 Bad Request em vez de serem ignorados em silêncio.'
      },
      changes: [
        'Java records imutáveis de Request/Response desacoplados da @Entity',
        'Bean Validation (@Valid) + rejeição estrita de campos extras (400)'
      ],
      metrics: {
        outcome: { label: 'CAMPO EXTRA', value: '400 Recus. ✓' },
        owasp: { label: 'OWASP API', value: 'API3 · Corrig.' },
        exposure: { label: 'VAZAMENTO', value: 'Nenhum (DTO)' },
        'zt-layer': { label: 'CONTRATO', value: 'Records estrit.' }
      },
      nodes: {
        caller: { label: 'Cliente /\nAtacante', badge: '+ role:ADMIN', bottomPill: '400 Inválido' },
        gateway: { label: 'API\nGateway', badge: 'Check OpenAPI', bottomPill: 'tam. + schema' },
        service: { label: 'Mapper\nDTO Estr.', badge: '400 Recus. ✓', bottomPill: 'Record @Valid' },
        store: { label: 'Banco\nUsuários', badge: 'role intacta ✓', bottomPill: 'entid. isolada' }
      }
    },
    7: {
      shortLabel: 'HMAC Webhook',
      title: 'Valide webhooks com HMAC-SHA256 em tempo constante + janela de 5 min',
      summary: [
        'Webhooks do Stripe ou PSP Pix chegam pela internet pública sem JWT de usuário. Calcule HMAC-SHA256 sobre timestamp + "." + rawBody e compare em tempo constante com MessageDigest.isEqual.',
        'Rejeite timestamps com mais de 5 minutos (e deduplicação por event ID) para impedir replay de requisições válidas capturadas.'
      ],
      callout: {
        label: 'Nunca use String.equals()',
        text: 'Comparação comum de strings interrompe no primeiro byte diferente, vazando sinais de tempo. Sempre assine os bytes crus da requisição antes do parser JSON.'
      },
      changes: [
        'HMAC-SHA256 sobre bytes crus verificado com MessageDigest.isEqual',
        'Janela de ±5 min + deduplicação de event ID bloqueiam replays'
      ],
      metrics: {
        outcome: { label: 'CHAM. FORJADA', value: '401 Recus. ✓' },
        owasp: { label: 'VAZAM. TEMPO', value: 'Tempo const.' },
        exposure: { label: 'ANTI-REPLAY', value: '≤ 5 min + ID' },
        'zt-layer': { label: 'PROVA AUTH', value: 'HMAC-SHA256' }
      },
      nodes: {
        psp: { label: 'Stripe /\nPSP Pix', badge: 'X-Sig + t=now', bottomPill: 'bytes crus' },
        verifier: { label: 'Verif.\nWebhook', badge: 'HMAC + ≤5m ✓', bottomPill: 'isEqual()' },
        'order-svc': { label: 'Ledger\nPagam.', badge: 'idempotente ✓', bottomPill: 'dedup evento' },
        'hmac-card': {
          label: 'Verificação de Webhook',
          cardLines: [
            'sig = HMAC_SHA256(segredo, t + "." + raw)',
            'MessageDigest.isEqual(sig, header)',
            'Rejeitar se |now - t| > 300s (replay!)'
          ]
        }
      },
      edges: {
        'psp-ver': 't + rawBody',
        'ver-ord': 'evento válido'
      }
    },
    8: {
      shortLabel: 'Rotação chaves',
      title: 'Rotação de segredos sem downtime com chave dupla e leases curtos',
      summary: [
        'Senhas fixas de banco e segredos de webhook em arquivos .env ou Git inevitavelmente vazam e derrubam produção na troca manual.',
        'Use Vault / AWS Secrets Manager: aceite chave atual + anterior durante a virada de webhook e emita leases curtos dinâmicos para o banco.'
      ],
      callout: {
        label: 'Janela de chave dupla',
        text: 'Rotacione com zero 401s: (1) carregue key_v2 junto com key_v1 na API, (2) mude o PSP para assinar com key_v2, (3) expire key_v1 após a janela de sobreposição.'
      },
      changes: [
        'Secrets Manager (Vault / AWS SM) substitui arquivos .env fixos',
        'HMAC com chave dupla (v1+v2) e leases dinâmicos curtos no banco'
      ],
      metrics: {
        outcome: { label: 'DOWNTIME', value: '0 ms na virada' },
        owasp: { label: 'TTL SEGREDO', value: 'Lease dinâm.' },
        exposure: { label: 'GIT / .ENV', value: 'Zero segredos' },
        'zt-layer': { label: 'ROTAÇÃO', value: 'Dupla v1+v2' }
      },
      nodes: {
        vault: { label: 'Vault /\nAWS SM', badge: 'auto-rotac. ✓', bottomPill: 'TTL dinâmico' },
        psp: { label: 'PSP /\nParceiro', badge: 'assinando v2', bottomPill: 'v1 em voo' },
        api: { label: 'API de\nDomínio', badge: 'aceita v1+v2', bottomPill: 'zero 401s' },
        db: { label: 'Postgres\nDB', badge: 'lease 1h DB', bottomPill: 'sem senha fixa' }
      },
      edges: {
        'vault-db': 'lease curto',
        'psp-api': 'HMAC v1/v2',
        'api-db': 'mTLS + lease'
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Pratique: dispare ataques reais contra suas defesas Zero Trust',
      summary: [
        'Escolha um vetor de ataque (BOLA/IDOR, Mass Assignment, Webhook Forjado ou Replay) e alterne Authz por Objeto, DTOs Estritos e modos HMAC.',
        'Veja qual camada Zero Trust bloqueia cada ataque — e como desligar uma defesa de domínio transforma um JWT válido em vazamento.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Valide em cada salto · filtre queries por (id, tenantId, ownerId) · vincule DTO records, nunca @Entities JPA · use HMAC em bytes crus em tempo constante + janela 5m · rotacione com chave dupla.'
      },
      metrics: {
        outcome: { label: 'RESULTADO', value: 'Bloq. 403 ✓' },
        owasp: { label: 'CATEG. OWASP', value: 'API1 · BOLA' },
        exposure: { label: 'EXPOSIÇÃO', value: 'Nenhuma (0 B)' },
        'zt-layer': { label: 'CAMADA ZT', value: 'Domínio + Repo' }
      },
      nodes: {
        caller: { label: 'User 101\nAtacante', badge: 'GET /inv/9042', bottomPill: '403 Proibido' },
        gateway: { label: 'API\nGateway', badge: 'JWT válido ✓', bottomPill: 'passa sub=101' },
        service: { label: 'Serviço\nDomínio', badge: '403 Bloq. ✓', bottomPill: 'tenant+dono' },
        store: { label: 'Postgres\nDB', badge: '0 linhas', bottomPill: 'escopo RLS' }
      }
    }
  },
  sandbox: {
    hint: 'Escolha um vetor de ataque e alterne Authz por Objeto, DTOs Estritos e modos de HMAC para ver qual camada Zero Trust bloqueia a invasão.',
    controls: {
      attack: {
        label: 'Vetor de Ataque',
        options: {
          'bola-idor': 'BOLA / IDOR (Fatura #9042)',
          'mass-assign': 'Mass Assignment (role: ADMIN)',
          'forged-webhook': 'Webhook Forjado (Assin. Ruim)',
          'replay-webhook': 'Replay Webhook (t = -20m)'
        }
      },
      objectAuthz: {
        label: 'Authz por Objeto'
      },
      strictDtos: {
        label: 'DTOs Imutáveis Estritos'
      },
      webhookHmac: {
        label: 'Modo HMAC Webhook',
        options: {
          none: 'Nenhum (Rota Pública)',
          'hmac-no-ts': 'Só HMAC (Sem Timestamp)',
          'hmac-ts-const': 'HMAC + 5m + Tempo Const.'
        }
      }
    },
    metricLabels: {
      outcome: 'RESULTADO',
      owasp: 'CATEG. OWASP',
      exposure: 'EXPOSIÇÃO',
      'zt-layer': 'CAMADA ZT'
    },
    textMap: {
      // Metric values
      'Blocked 403 ✓': 'Bloq. 403 ✓',
      'Blocked 400 ✓': 'Bloq. 400 ✓',
      'Blocked 401 ✓': 'Bloq. 401 ✓',
      'BREACH! 200': 'INVASÃO! 200',
      'BREACH! ADMIN': 'INVASÃO! ADMIN',
      'BREACH! Paid': 'INVASÃO! Pago',
      'BREACH! Replay': 'INVASÃO! Replay',
      'API1 · BOLA': 'API1 · BOLA',
      'API3 · BOPLA': 'API3 · BOPLA',
      'API2 · Authn': 'API2 · Authn',
      'API2 · Fixed': 'API2 · Corrig.',
      'Replay Guard': 'Anti-Replay',
      'Replay Attack': 'Ataque Replay',
      'None (0 B)': 'Nenhuma (0 B)',
      'User 888 PII!': 'PII User 888!',
      'None (DTO)': 'Nenhuma (DTO)',
      'role + hash!': 'role + hash!',
      'Fake credit!': 'Crédito falso!',
      'None (bad sig)': 'Nenh. (sig ruim)',
      'None (stale t)': 'Nenh. (t velho)',
      'Double credit!': 'Crédito duplo!',
      'Domain + Repo': 'Domínio + Repo',
      'Gateway only': 'Só Gateway',
      'DTO Allowlist': 'Allowlist DTO',
      'Raw @Entity!': '@Entity crua!',
      'Unverified!': 'Sem verif.!',
      'Const HMAC+5m': 'HMAC Const+5m',
      'HMAC (no ts!)': 'HMAC (sem ts!)',
      'No ts window!': 'Sem janela ts!',

      // Node labels
      'User 101\nAttacker': 'User 101\nAtacante',
      'Domain\nService': 'Serviço\nDomínio',
      'Attacker\nPATCH': 'Atacante\nPATCH',
      'Forged\nWebhook': 'Webhook\nForjado',
      'Webhook\nEdge': 'Borda\nWebhook',
      'Webhook\nVerifier': 'Verif.\nWebhook',
      'Payments\nService': 'Serviço\nPagam.',
      'Replayed\nWebhook': 'Webhook\nReenv.',

      // Node badges
      'JWT valid ✓': 'JWT válido ✓',
      '403 Blocked ✓': '403 Bloq. ✓',
      '0 rows match': '0 linhas',
      '200 LEAK!': '200 VAZOU!',
      'no owner check!': 'sem dono!',
      'owner: u-888!': 'dono: u-888!',
      '400 Rejected ✓': '400 Recus. ✓',
      'role intact ✓': 'role intacta ✓',
      'valid JSON': 'JSON válido',
      'binds @Entity!': 'grava @Entity!',
      'ADMIN saved!': 'ADMIN salvo!',
      'fake paid evt': 'evt pago falso',
      'no HMAC check!': 'sem HMAC!',
      'credits order!': 'credita pedido!',
      'FRAUD saved!': 'FRAUDE salva!',
      'bad signature': 'assin. inválida',
      '401 Rejected ✓': '401 Recus. ✓',
      'protected ✓': 'protegido ✓',
      'ledger safe ✓': 'ledger salvo ✓',
      'valid sig -20m': 'sig vál. -20m',
      '401 Stale t ✓': '401 t velho ✓',
      'replayed -20m': 'reenviado -20m',
      'HMAC ok (old!)': 'HMAC ok (ant.!)',
      're-processes!': 'reprocessa!',
      'DUP CREDIT!': 'CRÉD. DUPLO!',

      // Node bottomPills
      '403 Forbidden': '403 Proibido',
      'passes sub=101': 'passa sub=101',
      'tenant+owner': 'tenant+dono',
      'RLS scoped': 'escopo RLS',
      'stole #9042': 'roubou #9042',
      'authn only': 'só authn',
      'leaks row': 'vaza linha',
      '400 Bad Req': '400 Inválido',
      'forwards JSON': 'repassa JSON',
      '@Valid Record': 'Record @Valid',
      'entity safe': 'entid. segura',
      'got hash too': 'pegou hash',
      'passes body': 'repassa corpo',
      'overwrites role': 'sobrescr. role',
      'leaks hash': 'vaza hash',
      'no secret': 'sem segredo',
      'public route': 'rota pública',
      'blind trust': 'confiança cega',
      'fake paid': 'pago falso',
      '401 Unauth': '401 Não aut.',
      'no replay chk': 'sem chk replay',
      'not reached': 'não atingido',
      unchanged: 'inalterado',
      '401 Expired': '401 Expirado',
      '> 5 min window': '> janela 5 min',
      'no double-pay': 'sem duplo pag.',
      '200 Accepted!': '200 Aceito!',
      'no ts window!': 'sem janela ts!',
      'double credit': 'crédito duplo',
      corrupted: 'corrompido'
    }
  }
};
