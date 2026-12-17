import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Auth Apenas no Perímetro vs Authz Zero Trust por Serviço',
      strengths:
        'Checagens só no perímetro são rápidas de configurar no WAF/API Gateway; autorização Zero Trust por serviço valida JWT, mTLS e posse em cada salto para bloquear movimentação lateral.',
      weaknesses:
        'Apenas perímetro falha de forma catastrófica se um único pod ou token vazar; Zero Trust adiciona um leve custo de verificação por salto e exige propagação consistente de identidade.',
      bestFor:
        'Autorização Zero Trust por serviço em todas as APIs de microsserviços e SaaS multi-tenant; WAF de perímetro apenas como primeira barreira externa.'
    },
    {
      approach: 'Filtro de Tenant/Dono na Query vs @PostAuthorize Pós-Leitura',
      strengths:
        'Predicados na query (WHERE id=? AND tenant_id=? AND owner_id=?) impedem que linhas não autorizadas saiam do Postgres e preservam paginação e contagens; @PostAuthorize expressa regras SpEL ricas em agregados já carregados.',
      weaknesses:
        '@PostAuthorize pós-leitura carrega linhas sensíveis na memória da JVM primeiro, quebra paginação SQL LIMIT/OFFSET e pode vazar existência via tempo de resposta ou diferença 403 vs 404.',
      bestFor:
        'Filtragem na query (junto com RLS no Postgres) como guarda primária de todo repositório, complementada por @PreAuthorize/@PostAuthorize para regras complexas de papel ou fluxo.'
    },
    {
      approach: 'HMAC-SHA256 + Janela de Timestamp vs Allowlist de IP em Webhooks',
      strengths:
        'HMAC-SHA256 sobre bytes crus com janela de ±5 min prova autenticidade criptográfica do emissor, integridade do payload e resistência a replay independentemente de mudanças de NAT/egress.',
      weaknesses:
        'Allowlist de IP quebra sempre que o PSP rotaciona IPs de CDN/egress e falha em faixas NAT compartilhadas na nuvem; HMAC exige leitura dos bytes crus antes do parser JSON e rotação com chave dupla.',
      bestFor:
        'HMAC-SHA256 + janela de timestamp (+ dedup por event ID) como verificação obrigatória de webhooks Stripe/Pix, com allowlist de IP apenas como defesa adicional opcional.'
    },
    {
      approach: 'Leases Dinâmicos no Vault vs Segredos Estáticos em .env',
      strengths:
        'Leases curtos dinâmicos de banco e segredos de webhook com chave dupla no Vault / AWS Secrets Manager eliminam credenciais fixas, reduzem o raio de impacto para minutos/horas e permitem virada sem downtime.',
      weaknesses:
        'Arquivos .env estáticos são triviais de configurar localmente, mas vazam para histórico Git, logs de CI e notebooks — e rotacioná-los derruba frotas inteiras com 401 ou falha no banco.',
      bestFor:
        'Vault / AWS Secrets Manager com leases automatizados e sobreposição de chave dupla em homologação e produção; .env estático restrito a Docker local efêmero.'
    }
  ],
  failureModes: [
    {
      name: 'Broken Object Level Authorization (BOLA/IDOR) Atrás de um JWT Válido',
      symptom:
        'O Usuário A autentica com um JWT válido (sub=user-101) e chama GET /api/invoices/9042; o API Gateway valida a assinatura e encaminha a chamada, e o controller executa findById(9042) devolvendo a fatura do Usuário B com HTTP 200.',
      mitigation:
        'Nunca trate autenticação no gateway como autorização de recurso. Extraia tenantId e sub exclusivamente do JWT verificado no SecurityContext e imponha findByIdAndTenantIdAndOwnerId(id, tenantId, sub) (mais RLS no Postgres) em toda leitura e escrita.'
    },
    {
      name: 'String .equals() Fora de Tempo Constante Permitindo Ataques de Timing no HMAC',
      symptom:
        'Um verificador de webhook calcula o HMAC-SHA256 hexadecimal esperado e testa expectedHex.equals(headerSig) — a comparação comum de strings interrompe no primeiro caractere diferente, permitindo inferir bytes válidos estatisticamente via tempo de resposta.',
      mitigation:
        'Decodifique ambas as assinaturas para arrays de bytes crus e compare-os com MessageDigest.isEqual(expectedBytes, providedBytes), que executa em tempo constante independentemente da posição da divergência.'
    },
    {
      name: 'Mass Assignment Vinculando Payloads HTTP Direto em Entidades JPA',
      symptom:
        'Um controller Spring aceita @RequestBody UserEntity diretamente, fazendo o Jackson vincular chaves extras enviadas pelo atacante como {"role":"ADMIN","approved":true} no banco — enquanto devolver a entidade vaza passwordHash e flags internas.',
      mitigation:
        'Desacople completamente contratos HTTP da persistência usando Java record DTOs imutáveis (UpdateProfileRequest / ProfileResponse), Bean Validation (@Valid) e spring.jackson.deserialization.fail-on-unknown-properties=true.'
    },
    {
      name: 'Replay de Webhooks Válidos Capturados Sem Checagem de Timestamp + Nonce',
      symptom:
        'Um atacante captura um webhook legítimo e assinado de payment.succeeded em um log de proxy e o reenvia 20 minutos depois — o HMAC-SHA256 continua válido porque a assinatura não cobriu timestamp, fazendo o serviço de Pagamentos creditar o cliente duas vezes.',
      mitigation:
        'Assine timestamp + "." + rawBody, rejeite requisições com defasagem superior a ±5 minutos (300 s) e persista os event IDs processados em uma restrição única no banco ou Redis para idempotência estrita.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 (Java 21) — API de Faturas Protegida contra BOLA e Verificador HMAC em Tempo Constante',
    summary:
      'Combina defesa contra BOLA com escopo de tenant+dono (@PreAuthorize + query filtrada + record DTOs imutáveis) com verificador de webhook HMAC-SHA256 em bytes crus, tempo constante, janela anti-replay de ±5 min e rotação com chave dupla.'
  },
  quiz: {
    'api-q1': {
      question:
        'O Usuário A tem um JWT válido e não expirado (sub=user-101) verificado pelo API Gateway e envia GET /api/invoices/9042 pertencente ao Usuário B. Por que o backend ainda vaza a fatura do Usuário B se chamar apenas invoiceRepository.findById(9042)?',
      options: [
        'Porque a validação de JWT no Gateway prova apenas autenticação (quem está chamando), não autorização por objeto (se user-101 é dono da fatura #9042) — o domínio/repositório precisa filtrar por (id, tenantId, ownerId).',
        'Porque requisições HTTP GET ignoram criptografia TLS dentro de sub-redes privadas de VPC.',
        'Porque JSON Web Tokens não suportam a claim sub para identificadores numéricos de fatura.',
        'Porque trocar IDs sequenciais por UUIDs aleatórios é a única forma de impedir BOLA/IDOR.'
      ],
      explanation:
        'OWASP API1 (BOLA/IDOR) ocorre quando serviços confundem autenticação com autorização. Mesmo com JWT válido e UUIDs aleatórios, a camada de domínio/repositório precisa vincular explicitamente a query ao tenantId e ownerId do principal autenticado.'
    },
    'api-q2': {
      question:
        'Um controller Spring Boot expõe PATCH /api/users/me aceitando @RequestBody UserEntity diretamente e retornando o UserEntity salvo. Qual par de vulnerabilidades OWASP API3 isso introduz?',
      options: [
        'SQL Injection em leituras e spoofing de DNS em escritas.',
        'Ataques de replay em webhooks e falha de certificate pinning.',
        'Mass Assignment (atacantes injetam chaves JSON extras como role=ADMIN na entidade) e Exposição Excessiva de Dados (serializar a entidade vaza campos internos como passwordHash).',
        'Starvation de lock distribuído e cache stampedes.'
      ],
      explanation:
        'Reutilizar classes @Entity JPA como payloads HTTP permite que atacantes sobrescrevam colunas privilegiadas via Mass Assignment e expõe atributos sensíveis na resposta JSON. Use sempre record DTOs imutáveis com Bean Validation e fail-on-unknown-properties.'
    },
    'api-q3': {
      question:
        'Você está implementando um endpoint público de webhook Stripe/Pix na internet. Qual desenho de verificação bloqueia payloads forjados, canais laterais de timing E ataques de replay?',
      options: [
        'Checar um cabeçalho X-Partner-IP contra uma lista estática de endereços IP.',
        'Fazer parse do corpo JSON para um Map, reserializá-lo e comparar strings hex HMAC com String.equals().',
        'Exigir um JWT OAuth2 de usuário no cabeçalho Authorization enviado pelo PSP.',
        'Calcular HMAC-SHA256 sobre timestamp + "." + bytes crus exatos da requisição, comparar digests em tempo constante com MessageDigest.isEqual, rejeitar timestamps fora de ±5 min e deduplicar event IDs.'
      ],
      explanation:
        'Webhooks devem verificar os bytes crus exatos antes do parser JSON (espaços ou ordem de chaves alteram o HMAC), usar comparação em tempo constante (MessageDigest.isEqual) para evitar vazamento por timing, aplicar tolerância curta de timestamp (±5 min) e deduplicar event IDs contra replays.'
    },
    'api-q4': {
      question:
        'Seu time precisa rotacionar em produção o segredo de assinatura de webhook compartilhado com um PSP externo sem derrubar notificações de pagamento com HTTP 401. Qual é o padrão mais seguro sem downtime?',
      options: [
        'Sobrescrever a única variável WEBHOOK_SECRET em todos os pods de uma vez e pedir ao PSP para tentar novamente depois.',
        'Carregar tanto key_v2 (nova) quanto key_v1 (anterior) do Secrets Manager no verificador, alternar o PSP para assinar com key_v2 e expirar key_v1 ao fim da janela de sobreposição.',
        'Desligar temporariamente a verificação HMAC por 15 minutos durante a janela de deploy.',
        'Commitar o novo segredo no application.yml para que cada pod suba com a mesma string fixa.'
      ],
      explanation:
        'A rotação com janela de chave dupla aceita assinaturas geradas com o segredo atual ou o anterior durante a virada, garantindo zero 401s para webhooks em voo antes de aposentar a chave antiga com segurança.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Uma API SaaS B2B multi-tenant sofreu um vazamento BOLA onde um JWT válido do Tenant A leu faturas do Tenant B. Como redesenhar a autorização entre gateway, serviços Spring Boot e PostgreSQL para que o erro de um único dev não volte a vazar dados entre tenants?',
      strongAnswerHint:
        'Aplique defesa em profundidade Zero Trust: (1) Gateway valida assinatura JWT, issuer, audience e rate limits; (2) Spring Security extrai tenant_id e sub do JWT verificado em um contexto imutável (nunca confiando em headers do cliente); (3) Repositórios exigem parâmetros tenantId/ownerId (proibindo findById puro em entidades multi-tenant com testes ArchUnit); (4) Ative Row-Level Security (RLS) no PostgreSQL vinculado a SET LOCAL app.tenant_id por transação como rede de segurança no banco.'
    },
    {
      prompt:
        'Descreva ponta a ponta como proteger um endpoint de webhook de pagamento Pix/Stripe — cobrindo autenticidade, ataques de timing, ataques de replay e rotação de segredo sem downtime.',
      strongAnswerHint:
        'Leia os bytes crus via filtro de raw body antes do parse JSON; extraia timestamp e assinatura; rejeite se |now - timestamp| > 300s; calcule HMAC-SHA256(segredo, ts + "." + rawBody) contra activeSecrets ([v2, v1] do Secrets Manager para chave dupla) comparando com MessageDigest.isEqual em tempo constante; grave event_id em tabela de idempotência com índice único na mesma transação do ledger para deduplicar replays dentro da janela de 5 min.'
    },
    {
      prompt:
        'Por que "trocamos todas as chaves primárias do banco para UUIDv4 aleatórios" é uma defesa insuficiente contra IDOR/BOLA — e quando UUIDs ainda são úteis?',
      strongAnswerHint:
        'UUIDs apenas dificultam enumeração sequencial cega; eles não são autorização. IDs vazam rotineiramente em histórico de navegador, headers Referer, logs de servidor/analytics, links compartilhados e tickets de suporte — assim que o atacante conhece um UUID, a falta de checagem de posse ainda devolve 200 OK. Use UUIDs/ULIDs para esconder volume de negócio e dificultar scraping, mas imponha sempre autorização de tenant+dono em cada acesso a objeto.'
    }
  ],
  furtherReadingNotes: [
    'Referência canônica da indústria catalogando os dez riscos mais críticos de segurança de APIs, liderados por BOLA (API1), Autenticação Quebrada (API2) e BOPLA (API3).',
    'Aprofundamento em cenários reais de ataque BOLA/IDOR, por que checagens apenas no gateway não cobrem posse de objetos e estratégias concretas de teste de autorização.',
    'Guia prático de produção para verificação de webhooks HMAC-SHA256 sobre corpo cru, janelas de tolerância de timestamp contra replay, comparação em tempo constante e rotação de segredos.',
    'Padrão formal de arquitetura definindo os princípios de Zero Trust: eliminar confiança implícita por localização de rede e validar autenticação e autorização por requisição em cada fronteira.'
  ]
};
