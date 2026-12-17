import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'JWT Stateless de Curta Duração + JWKS',
      strengths:
        'Verificação local de assinatura abaixo de 1 ms (< 0,5 ms) em todos os microsserviços com zero idas ao Auth DB por requisição e rotação de chaves sem downtime via kid.',
      weaknesses:
        'Não permite revogar instantaneamente um access token ativo antes do exp expirar; as claims do payload são JSON Base64Url legível e aumentam o tamanho dos headers HTTP.',
      bestFor:
        'Microsserviços internos e APIs de alta vazão onde uma janela de revogação de 5–15 minutos é aceitável e o fan-in no Auth DB precisa ficar próximo de zero.'
    },
    {
      approach: 'JWT + Denylist JTI no Redis',
      strengths:
        'Preserva a velocidade da validação stateless (~1,5 ms p95) enquanto habilita logout imediato, bloqueio em troca de senha e banimentos; o Redis permanece minúsculo pois as chaves expiram com o TTL curto.',
      weaknesses:
        'Reintroduz uma consulta leve de rede ao Redis em cada requisição (exigindo decisão explícita entre fail-closed e fail-open caso o Redis degrade).',
      bestFor:
        'SaaS de consumo, fintechs e APIs administrativas que exigem tanto escala entre microsserviços quanto revogação emergencial instantânea.'
    },
    {
      approach: 'Token Opaco + Introspecção no Gateway (Phantom Token)',
      strengths:
        'Clientes recebem apenas um token de referência aleatório ilegível (zero vazamento de PII/claims), a revogação é imediata e microsserviços internos ainda recebem JWTs curtos já validados pelo Gateway.',
      weaknesses:
        'O API Gateway precisa executar introspecção em cache contra o IdP/Redis na borda, adicionando complexidade ao gateway e acoplando a borda ao armazenamento de tokens.',
      bestFor:
        'Bancos regulados, saúde e apps web/mobile públicos em que claims internas, papéis ou identificadores nunca devem sair da fronteira de confiança.'
    },
    {
      approach: 'Simétrico HS256 vs Assimétrico RS256/ES256',
      strengths:
        'HS256 é levemente mais rápido e simples em um monólito único; RS256/ES256 separa quem assina (apenas chave privada do IdP) de quem verifica (chaves públicas distribuídas via JWKS).',
      weaknesses:
        'No HS256, todo microsserviço verificador precisa guardar o segredo compartilhado — comprometer um único serviço de menor confiança permite forjar tokens para todas as outras APIs e dificulta rotação sem downtime.',
      bestFor:
        'Use RS256 ou ES256 + JWKS em qualquer arquitetura com múltiplos serviços; reserve HS256 estritamente para tokens emitidos e consumidos pelo mesmo serviço.'
    }
  ],
  failureModes: [
    {
      name: 'Confusão de Algoritmo (HS256 Usando a Chave Pública como Segredo HMAC)',
      symptom:
        'Um atacante baixa a chave pública RS256 do IdP, altera o header do JWT para {"alg":"HS256"}, edita sub/roles para admin e assina o token com HMAC-SHA256 usando os bytes da chave pública — um verificador ingênuo confia no header alg e aceita o token forjado.',
      mitigation:
        'Nunca derive o algoritmo de verificação do header não confiável do JWT. Fixe uma allowlist assimétrica explícita (ex.: apenas SignatureAlgorithm.RS256 ou ES256) e rejeite alg: none imediatamente.'
    },
    {
      name: 'Falta de Validação da Claim aud Permitindo Replay Entre Serviços',
      symptom:
        'Um usuário obtém um JWT assinado válido para um serviço de baixo privilégio (aud: orders-api) e reapresenta o mesmo Bearer token na billing-admin-api; como ambos compartilham o mesmo IdP e JWKS, a assinatura passa e chamadas não autorizadas funcionam.',
      mitigation:
        'Configure cada Resource Server com um OAuth2TokenValidator estrito exigindo o identificador do próprio serviço na claim aud, junto da verificação exata de iss e checagem de escopos/permissões.'
    },
    {
      name: 'JWT Stateless de Longa Duração Impedindo Bloqueio Urgente de Conta',
      symptom:
        'Um notebook corporativo comprometido é reportado e o time de TI redefine a senha e apaga a sessão do usuário, mas o atacante continua exfiltrando dados da API por mais 23 horas usando um access token stateless de 24 horas.',
      mitigation:
        'Limite o TTL do Access Token a 5–15 minutos, combine com Refresh Tokens rotativos armazenados com hash no servidor e aplique uma denylist JTI de TTL curto no Redis (ou troca Phantom Token no Gateway) para revogações imediatas de alto risco.'
    },
    {
      name: 'Guardar Segredos ou PII em Claims JWT em Base64Url',
      symptom:
        'Desenvolvedores colocam CPF, IDs internos de banco, chaves de API ou dados médicos sensíveis nas claims do JWT achando que a assinatura os esconde — navegadores, proxies, logs e ferramentas de analytics expõem tudo em texto puro com um simples decode Base64Url.',
      mitigation:
        'Trate JWTs assinados (JWS) como cartões-postais públicos: inclua apenas identificadores mínimos opacos (sub, jti, aud, iss, exp, scope), nunca segredos ou PII sensível — ou mantenha JWTs estritamente internos via padrão Phantom Token.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3 + Spring Security 6 — JwtDecoder Endurecido com JWKS, Pin RS256, iss/aud Estritos e Denylist JTI no Redis',
    summary:
      'Configura NimbusJwtDecoder apontando para o endpoint JWKS com allowlist explícita RS256, valida rigorosamente emissor (iss) e audiência (aud) e rejeita jtis revogados via denylist de TTL curto no Redis.'
  },
  quiz: {
    'jwt-q1': {
      question:
        'Um desenvolvedor armazena a chave de API interna de um usuário dentro de um JWT assinado com RS256, afirmando que "ninguém consegue ler porque está criptograficamente assinado". Qual é o erro nessa premissa?',
      options: [
        'Assinaturas RS256 expiram automaticamente após 30 segundos se as claims contiverem chaves de API.',
        'Endpoints JWKS não suportam tokens com mais de três claims no payload.',
        'Um JWT assinado padrão (JWS) é apenas codificado em Base64Url, NÃO criptografado — qualquer pessoa com o token decodifica o payload em JSON puro sem precisar de chave alguma.',
        'HMAC-SHA256 criptografa payloads JWT por padrão, enquanto RS256 exige um segundo salto no banco.'
      ],
      explanation:
        'A assinatura JWS garante integridade e autenticidade (detecta adulteração), não confidencialidade. Como Header e Payload são apenas JSON em Base64Url, segredos e PII sensível nunca devem ir em um JWT padrão.'
    },
    'jwt-q2': {
      question:
        'Seu Identity Provider precisa rotacionar a chave de assinatura RS256 em 15 microsserviços com zero erros 401 e zero reinicializações. Qual é a sequência correta de rotação via JWKS?',
      options: [
        'Publicar tanto a chave antiga k1 quanto a nova k2 em /.well-known/jwks.json, passar o IdP a assinar novos tokens com kid: k2 e remover k1 apenas depois que todos os access tokens assinados com k1 expirarem.',
        'Apagar k1 imediatamente do jwks.json, subir k2 e forçar o reinício simultâneo de todos os microsserviços.',
        'Trocar todos os microsserviços para HS256 para que compartilhem um segredo estático no Git.',
        'Desligar a verificação de assinatura por 15 minutos durante a janela de troca de chave.'
      ],
      explanation:
        'Publicar [k1, k2] simultaneamente permite que os microsserviços validem tokens antigos de k1 enquanto buscam k2 sob demanda via header kid para tokens novos. Após passar o maior TTL de Access Token, k1 pode ser removida com segurança.'
    },
    'jwt-q3': {
      question:
        'Um atacante rouba o Refresh Token (RT-1) de um usuário e o reapresenta 2 minutos depois que o cliente legítimo já renovou RT-1 para RT-2. Sob Rotação de Refresh Token com Detecção de Reuso, como o IdP deve responder?',
      options: [
        'Emitir silenciosamente um terceiro token RT-3 para o atacante a fim de não incomodar o usuário.',
        'Rejeitar o RT-1 reapresentado com 401, revogar imediatamente toda a família de tokens (invalidando tanto RT-1 quanto o RT-2 do cliente legítimo) e exigir nova autenticação.',
        'Estender o TTL do Access Token para 24 horas para que nenhum cliente precise renovar novamente.',
        'Trocar a sessão de RS256 para alg: none até que o usuário altere o e-mail.'
      ],
      explanation:
        'Como refresh tokens são de uso único sob rotação, receber um RT-1 já gasto prova que o token vazou. Revogar toda a família bloqueia o atacante na hora e leva o usuário real a um re-login seguro.'
    },
    'jwt-q4': {
      question:
        'Por que uma denylist JTI no Redis permanece minúscula em memória quando combinada com Access Tokens de 10 minutos, em comparação a armazenar todas as sessões ativas em um Auth DB central?',
      options: [
        'Porque o Redis compacta chaves privadas RS256 em 4 bytes por microsserviço.',
        'Porque denylists JTI dispensam a validação das claims exp, iss e aud.',
        'Porque o Redis armazena apenas sessões válidas ativas permanentemente sem TTL.',
        'Porque você grava apenas os jtis explicitamente revogados (logouts/bans) e expira cada chave no Redis assim que o TTL curto (≤ 10 min) do access token vence, mantendo o conjunto mínimo com revogação instantânea.'
      ],
      explanation:
        'Diferente de um banco central guardando milhões de sessões ativas, uma denylist JTI guarda apenas a pequena fração de tokens revogados nos últimos minutos — e cada chave se apaga automaticamente no exp original do token.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Por que uma arquitetura de microsserviços deve preferir RS256/ES256 com JWKS em vez de HS256, e qual ataque ocorre se um verificador confiar no campo alg do header do JWT?',
      strongAnswerHint:
        'Com HS256, todo microsserviço verificador precisa guardar o segredo compartilhado, então comprometer um único serviço de baixa confiança permite forjar tokens para qualquer API e torna a rotação sem downtime dolorosa. RS256/ES256 mantém a chave privada restrita ao IdP enquanto serviços cacheiam chaves públicas de /.well-known/jwks.json por kid. Se o verificador confiar cegamente no header alg, atacantes podem enviar alg: none ou fazer confusão de algoritmo (mudar alg para HS256 e assinar usando a chave pública RSA conhecida como segredo HMAC) — bloqueado ao fixar uma allowlist assimétrica explícita.'
    },
    {
      prompt:
        'Um gerente de produto pergunta: "Se JWTs são stateless, como suportamos Sair de Todos os Dispositivos e banimentos instantâneos sem transformar cada chamada de API de volta em uma consulta pesada ao Auth DB?"',
      strongAnswerHint:
        'Combine três camadas: (1) reduza o TTL do Access Token para 5–15 minutos para limitar a exposição natural, (2) armazene Refresh Tokens com hash no servidor com Rotação + Detecção de Reuso para que revogar a família bloqueie novas renovações e (3) para revogações urgentes de alto risco (dispositivo roubado, troca de senha, ban), grave apenas o jti revogado (ou um timestamp revoked_before do usuário) em uma denylist minúscula no Redis com TTL igual ao tempo restante do access token (≤ 10 min) — ou termine tokens opacos no API Gateway (padrão Phantom Token).'
    },
    {
      prompt:
        'Analise a Rotação de Refresh Token + Detecção de Reuso quando um app mobile sofre uma breve queda de rede logo após chamar POST /oauth/token — como evitar desconectar usuários legítimos em redes móveis instáveis?',
      strongAnswerHint:
        'Sob rotação estrita de uso único, se o IdP confirmar RT-1 → RT-2 mas a resposta HTTP cair antes de chegar ao celular, o app pode reenviar RT-1 segundos depois e disparar acidentalmente a detecção de reuso. IdPs de produção lidam com isso usando uma janela curta de tolerância (ex.: 5–10 segundos para o mesmo dispositivo/IP retornando o mesmo RT-2) ou retry idempotente nessa janela mínima, enquanto qualquer reuso fora da janela ou após o uso de RT-2 revoga imediatamente toda a família de tokens.'
    }
  ],
  furtherReadingNotes: [
    'Especificação central do JWT definindo estrutura (Header.Payload.Signature), codificação Base64Url e claims registradas (iss, sub, aud, exp, nbf, iat, jti).',
    'Guia obrigatório de boas práticas de segurança em produção cobrindo confusão de algoritmo, allowlists explícitas, validação estrita de iss/aud/typ e defesa contra replay entre serviços.',
    'Documentação oficial do Spring Security para NimbusJwtDecoder, cache e rotação de JWKS, cadeias customizadas de OAuth2TokenValidator e fixação de algoritmo.'
  ]
};
