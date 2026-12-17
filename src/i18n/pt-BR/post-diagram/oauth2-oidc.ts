import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Authorization Code + PKCE (SPA / Mobile)',
      strengths:
        'Fluxo interativo padrão do OAuth 2.1 para clientes públicos; vincula o código de autorização a um verificador SHA-256 por login sem embutir client_secret em bundles JS ou binários mobile.',
      weaknesses:
        'Em SPAs puras no navegador, tokens ainda residem na memória JavaScript (e refresh tokens exigem TTL curto + rotação), então uma vulnerabilidade XSS ainda pode exfiltrar tokens ativos.',
      bestFor:
        'Apps nativos iOS/Android, ferramentas CLI, clientes desktop e SPAs padrão com boa higiene de CSP/XSS e access tokens de vida curta.'
    },
    {
      approach: 'BFF + Cookie de Sessão HttpOnly',
      strengths:
        'Mantém Access Tokens, Refresh Tokens e client_secret estritamente no servidor; o navegador guarda apenas um cookie HttpOnly, Secure, SameSite=Lax invisível a scripts XSS.',
      weaknesses:
        'Adiciona um salto BFF stateful ou apoiado em Redis para operar e escalar, exige proteção CSRF em rotas mutáveis e soma ~2–5 ms de latência de proxy.',
      bestFor:
        'Bancos, saúde, fintechs e SPAs corporativas de alta criticidade onde exfiltração de tokens no navegador é inaceitável.'
    },
    {
      approach: 'Client Credentials (M2M)',
      strengths:
        'Zero interação humana ou redirects de navegador; autenticação máquina-a-máquina limpa com escopos estreitos (ex.: billing:write), JWTs curtos e cache automático de tokens.',
      weaknesses:
        'Não carrega identidade nem consentimento de usuário final (nunca deve personificar um usuário arbitrário sem Token Exchange / auditoria explícita de delegação).',
      bestFor:
        'Workers em background (consumidores Zeebe/Kafka), rotinas agendadas e chamadas internas entre microsserviços.'
    },
    {
      approach: 'Grants Legados Implicit / ROPC (Descontinuados)',
      strengths:
        'Historicamente exigiam menos idas e voltas antes de navegadores suportarem CORS e PKCE adequadamente.',
      weaknesses:
        'O Implicit vaza access tokens brutos em #fragments de URL, histórico e Referer; o ROPC expõe senhas brutas diretamente aos apps clientes e quebra MFA/SSO. Ambos foram removidos no OAuth 2.1.',
      bestFor:
        'Nenhum — migre todas as integrações legadas para Authorization Code + PKCE, BFF ou Client Credentials.'
    }
  ],
  failureModes: [
    {
      name: 'Aceitar um ID Token OIDC como Access Token de API',
      symptom:
        'Uma SPA envia o id_token OIDC em Authorization: Bearer <id_token> para uma API de backend; como a API valida apenas a assinatura JWKS do IdP e ignora aud e scope, ela autoriza um token feito para login e não para aquela API (confused deputy).',
      mitigation:
        'Configure todo Resource Server para validar estritamente a claim aud contra o identificador da própria API e exigir escopos explícitos (ex.: SCOPE_payments:write); mantenha ID Tokens restritos ao App Cliente para autenticação.'
    },
    {
      name: 'Open Redirect / redirect_uri com Wildcard Permitindo Exfiltração do Code',
      symptom:
        'O Servidor de Autorização aceita padrões curinga em redirect_uri (https://*.example.com/*) ou correspondência parcial de prefixo; um atacante encadeia um open redirect em um subdomínio de marketing para capturar ?code= e enviá-lo ao próprio servidor.',
      mitigation:
        'Exija correspondência exata de string no cadastro de redirect_uri no Servidor de Autorização (sem wildcards nem prefixos abertos), imponha PKCE S256 para todo cliente e rejeite code_challenge_method=plain.'
    },
    {
      name: 'Armazenar Access/Refresh Tokens de Vida Longa no localStorage Vulnerável a XSS',
      symptom:
        'Uma única dependência npm comprometida ou vetor de DOM XSS lê localStorage.getItem(\'refresh_token\') e emite novos tokens silenciosamente por semanas fora do navegador da vítima.',
      mitigation:
        'Nunca armazene tokens OAuth em localStorage ou sessionStorage; em SPAs sensíveis adote o padrão BFF com cookies HttpOnly, Secure, SameSite=Lax, ou mantenha access tokens apenas em memória efêmera com rotação de refresh tokens.'
    },
    {
      name: 'Falta de Validação de state / nonce Permitindo Login CSRF ou Replay',
      symptom:
        'O cliente pula a verificação do parâmetro state do OAuth ou da claim nonce do ID Token OIDC; um atacante força o navegador da vítima a concluir login na conta do atacante (login CSRF) ou reaproveita um ID Token capturado em outra sessão.',
      mitigation:
        'Gere state e nonce criptograficamente aleatórios e de uso único vinculados ao cookie de sessão pré-login, verifique igualdade exata no callback e imponha vínculo estrito com PKCE.'
    }
  ],
  codeExample: {
    title:
      'Spring Boot 3 / Spring Security 6 — Resource Server OAuth2 (Escopo + Audiência Estrita) e RestClient M2M Client Credentials',
    summary:
      'Protege um Resource Server de Pagamentos validando tanto a audiência do JWT (rejeitando ID Tokens OIDC) quanto SCOPE_payments:write, enquanto conecta um OAuth2AuthorizedClientManager ao RestClient para chamadas M2M com cache automático à Billing API.'
  },
  quiz: {
    'oa-q1': {
      question:
        'Um app mobile nativo não consegue esconder um client_secret com segurança. Como o PKCE (RFC 7636) impede que um app malicioso no mesmo aparelho resgate um código de autorização interceptado?',
      options: [
        'O PKCE criptografa a senha do usuário dentro do #fragment da URL para dispensar redirects.',
        'O app legítimo envia code_challenge = BASE64URL(SHA256(code_verifier)) para /authorize e guarda o code_verifier aleatório em memória; ao tentar trocar ?code em /token, o atacante não possui o code_verifier correspondente e o Servidor de Autorização rejeita a troca com HTTP 400.',
        'O PKCE obriga o app mobile a embutir um client_secret estático de 256 bits no manifesto do APK.',
        'O PKCE desativa redirects HTTPS e troca tokens diretamente via registros DNS TXT.'
      ],
      explanation:
        'O PKCE cria um segredo dinâmico por login (code_verifier) cujo hash SHA-256 unilateral (code_challenge) fica vinculado ao código de autorização em /authorize. Quem rouba ?code de uma URI interceptada não consegue inverter SHA-256 para descobrir o code_verifier.'
    },
    'oa-q2': {
      question:
        'Um desenvolvedor frontend configura a SPA para enviar o ID Token OIDC em Authorization: Bearer <id_token> ao chamar o microsserviço de Pagamentos. Por que isso é uma falha grave de arquitetura e como o Resource Server deve se defender?',
      options: [
        'ID Tokens são sempre JSON em texto puro sem assinatura, então o HTTPS os descarta automaticamente.',
        'O OAuth 2.0 proíbe JWTs para autorização de APIs, exigindo asserções XML SAML em toda chamada REST.',
        'É totalmente seguro porque ID Tokens e Access Tokens compartilham exatamente a mesma audiência e finalidade.',
        'O ID Token comprova autenticação para o App Cliente (aud = client_id) e não carrega escopos de autorização de API; o Resource Server deve validar estritamente aud (ex.: api://payments) e os escopos exigidos (SCOPE_payments:write) para rejeitar ID Tokens com HTTP 401.'
      ],
      explanation:
        'ID Tokens OIDC servem exclusivamente para autenticar o usuário no App Cliente, enquanto Access Tokens OAuth 2.0 autorizam chamadas a APIs de Recursos específicas. Validar a claim aud e os escopos impede uso indevido (confused deputy) de ID Tokens.'
    },
    'oa-q3': {
      question:
        'Um worker Zeebe em background precisa chamar a Billing API interna com permissão billing:write quando não há nenhum usuário humano logado. Qual tipo de grant OAuth 2.0 atende a esse cenário?',
      options: [
        'Grant Client Credentials (grant_type=client_credentials), autenticando o serviço worker diretamente em /token para obter um access token M2M curto e de escopo estreito.',
        'Implicit Grant (response_type=token) abrindo um Chrome headless dentro do worker.',
        'Resource Owner Password Credentials (ROPC) compartilhando o e-mail e a senha pessoal de um membro do time.',
        'Authorization Code + PKCE exibindo um popup interativo de consentimento a cada job do workflow.'
      ],
      explanation:
        'Comunicação máquina-a-máquina sem usuário final presente é o caso clássico de grant_type=client_credentials, emitindo um access token curto com escopo mínimo mantido em cache pelo worker até pouco antes da expiração.'
    },
    'oa-q4': {
      question:
        'Sua SPA de fintech já usa Authorization Code + PKCE, mas uma auditoria aponta que uma única vulnerabilidade XSS em script de terceiros poderia exfiltrar Access e Refresh Tokens ativos da memória/storage do navegador. Qual arquitetura fecha essa brecha?',
      options: [
        'Voltar ao Implicit Grant legado para que tokens fiquem na barra de URL em vez da memória.',
        'Mover o Refresh Token para localStorage e ofuscá-lo com codificação Base64.',
        'Introduzir um Backend-for-Frontend (BFF) que executa OAuth no servidor, guarda tokens em cofre de sessão criptografado e autentica o navegador via cookie HttpOnly, Secure, SameSite=Lax.',
        'Desativar o PKCE e embutir a chave privada de assinatura do IdP dentro do bundle React.'
      ],
      explanation:
        'O PKCE protege a troca do código de autorização, não o armazenamento pós-login dos tokens no JavaScript. Um BFF remove todos os tokens OAuth do navegador emitindo um cookie de sessão HttpOnly que scripts JavaScript não conseguem ler.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Percorra o Authorization Code + PKCE de ponta a ponta e explique por que o OAuth 2.1 exige PKCE até mesmo para aplicações web confidenciais no servidor.',
      strongAnswerHint:
        'Rastreie: (1) Cliente gera code_verifier aleatório + code_challenge S256 + state/nonce; (2) Navegador redireciona para /authorize com code_challenge; (3) Usuário faz login e consente no IdP, que redireciona de volta com ?code único + state; (4) Cliente valida state e envia POST code + code_verifier (+ client_secret se confidencial) para /token via TLS; (5) IdP valida SHA256(verifier) == challenge e devolve os tokens. Clientes confidenciais ainda ganham proteção com PKCE contra ataques de injeção de código de autorização (code injection), nos quais um invasor induz a sessão da vítima a resgatar o code do invasor.'
    },
    {
      prompt:
        'Ao projetar uma SPA bancária de alta segurança versus uma SPA de portal público de desenvolvedores, como decidir entre Auth Code + PKCE no navegador e um Backend-for-Frontend (BFF)?',
      strongAnswerHint:
        'Compare modelo de ameaça e custo operacional: Auth Code + PKCE no navegador é mais simples e stateless, adequado quando tokens ficam apenas em memória com TTL curto e CSP rigoroso. Em bancos/saúde onde qualquer exfiltração XSS (e replay offline fora do navegador) é inaceitável, posicione um BFF mantendo Access/Refresh tokens no servidor atrás de um cookie HttpOnly, Secure, SameSite=Lax, combinado com proteção CSRF (SameSite + header customizado ou token CSRF) e sessão em Redis escalável.'
    },
    {
      prompt:
        'Como separar com clareza Autenticação (OIDC) de Autorização (OAuth 2.0) em uma malha de microsserviços Spring Boot com APIs de usuários e workers assíncronos Kafka/Zeebe?',
      strongAnswerHint:
        'Na borda/cliente, valide ID Tokens OIDC (iss, aud=client_id, exp, nonce) apenas para estabelecer identidade/sessão do usuário — nunca encaminhe ID Tokens para APIs internas. Resource Servers downstream aceitam somente Access Tokens OAuth validados contra JWKS, iss estrito, aud específico do serviço e escopos granulares (SCOPE_orders:write). Para workers assíncronos sem sessão ativa de usuário, use Client Credentials (grant_type=client_credentials) com escopos mínimos por serviço, ou RFC 8693 Token Exchange quando auditoria delegada do usuário precisar atravessar múltiplos saltos.'
    }
  ],
  furtherReadingNotes: [
    'Especificação fundamental do OAuth 2.0 definindo os quatro papéis, o fluxo Authorization Code, o grant Client Credentials e a delegação por escopos.',
    'Especificação oficial do PKCE detalhando geração do code_verifier, derivação S256 do code_challenge e mitigação de interceptação de código.',
    'Referência autoritativa de autenticação OIDC sobre OAuth 2.0, incluindo claims do ID Token (sub, aud, nonce), UserInfo e regras de validação.',
    'Guia oficial do Spring Security 6 cobrindo validação de audiência e escopos em Resource Server JWT, OAuth2AuthorizedClientManager e integração com RestClient.'
  ]
};
