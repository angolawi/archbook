import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Senhas comuns',
      title: 'Pedir senhas brutas aos apps destrói o menor privilégio',
      summary: [
        'Um app legado de finanças pede a senha do banco diretamente ao usuário (ou cada serviço compartilha uma chave estática de admin).',
        'Não existe escopo mínimo — o app ganha poder total de transferência, não pode ser revogado isoladamente e um único vazamento expõe todas as contas!'
      ],
      callout: {
        label: 'Antipadrão',
        text: 'Nunca colete a senha do usuário em apps de terceiros (nem reutilize chaves estáticas amplas entre serviços) — o raio de impacto é de 100%.'
      },
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Exposto!' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Senha Bruta' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'Nenhuma (Total)' },
        outcome: { label: 'IMPACTO VAZAM.', value: 'Todas Contas' }
      },
      nodes: {
        owner: { label: 'Usuário', badge: 'envia senha!', bottomPill: 'Dono do Recurso' },
        client: { label: 'App\nFinanças', badge: 'guarda senha!', bottomPill: 'acesso total' },
        'resource-api': { label: 'API do\nBanco', badge: 'sem escopos!', bottomPill: 'tudo ou nada' },
        'blast-card': {
          label: 'Risco de Credenciais Compart.',
          cardLines: [
            'App consegue ler E transferir saldo',
            'Sem revogação por app sem trocar senha',
            'Um vazamento = comprometimento total!'
          ]
        }
      },
      edges: {
        'owner-client': 'senha bruta!',
        'client-api': 'cred. estáticas'
      }
    },
    2: {
      shortLabel: 'Papéis OAuth2',
      title: 'OAuth 2.0 separa quatro papéis para acesso delegado',
      summary: [
        'O OAuth 2.0 divide responsabilidades entre Dono do Recurso (Usuário), App Cliente, Servidor de Autorização (IdP) e Servidor de Recursos (API).',
        'O usuário autentica-se apenas no IdP e consente escopos estreitos (ex.: read:balance) — o App Cliente nunca vê a senha.'
      ],
      callout: {
        label: 'Analogia da chave valet',
        text: 'Um Access Token OAuth 2.0 é como uma chave de manobrista: libera ações limitadas e expira sozinho sem entregar sua chave mestra.'
      },
      changes: [
        'Servidor de Autorização (IdP) isola login e consentimento',
        'Access Tokens com escopo garantem menor privilégio na API',
        'App Cliente nunca manipula senhas brutas do usuário'
      ],
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Delegado ✓' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Zero Senhas' },
        boundary: { label: 'FRONTEIRA AUTH', value: '4 Papéis OAuth' },
        outcome: { label: 'REVOGAÇÃO', value: 'Escopo por App' }
      },
      nodes: {
        owner: { label: 'Usuário', badge: 'consente escopo', bottomPill: 'Dono do Recurso' },
        idp: { label: 'Servidor\nAuth', badge: 'valida login', bottomPill: 'Auth Server (IdP)' },
        client: { label: 'App\nCliente', badge: 'zero senhas ✓', bottomPill: 'App Cliente' },
        'resource-api': { label: 'API de\nRecursos', badge: 'valida escopo', bottomPill: 'read:balance' }
      },
      edges: {
        'owner-idp': 'login & consenso',
        'idp-client': 'grant c/ escopo',
        'client-api': 'Access Token'
      }
    },
    3: {
      shortLabel: 'Vaza Implicit',
      title: 'O Implicit Grant legado vaza Access Tokens no fragmento da URL',
      summary: [
        'SPAs antigas usavam o Implicit Grant (response_type=token), que devolvia o Access Token bruto direto no #fragment da URL de redirecionamento.',
        'Tokens em URLs vazam no histórico do navegador, cabeçalhos Referer, logs de proxy e scripts XSS — por isso o OAuth 2.1 descontinuou o Implicit.'
      ],
      callout: {
        label: 'Descontinuado no OAuth 2.1',
        text: 'Nunca devolva Access Tokens em redirects de navegador: qualquer script ou leitor do histórico ganha acesso bearer imediato sem verificação.'
      },
      changes: [
        'IdP devolve #access_token bruto direto no redirect do navegador',
        'XSS / histórico do navegador exfiltra token bearer para a API'
      ],
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Comprometido!' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Vaza na URL!' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'URL #fragment' },
        outcome: { label: 'RESULT. ATAQUE', value: 'Token Roubado!' }
      },
      nodes: {
        client: { label: 'App\nCliente', badge: '#access_token=...', bottomPill: 'URL do Navegador' },
        idp: { label: 'Servidor\nAuth', badge: 'response_type=token', bottomPill: 'descontinuado!' },
        attacker: { label: 'XSS /\nHistór.', badge: 'rouba #token!', bottomPill: 'vetor de vazamento' },
        'resource-api': { label: 'API de\nRecursos', badge: 'aceita roubo!', bottomPill: 'token bearer' }
      },
      edges: {
        'idp-browser': '302 #access_token',
        'browser-att': 'histórico / XSS',
        'att-api': 'bearer replicado'
      }
    },
    4: {
      shortLabel: 'Auth Code',
      title: 'Authorization Code move a troca de tokens para um back-channel privado',
      summary: [
        'Em vez de devolver tokens no navegador, o IdP redireciona com um código curto de uso único (?code=x9k2).',
        'O backend web chama /token por um canal TLS privado servidor-a-servidor enviando code + client_secret, mantendo tokens fora da URL.'
      ],
      callout: {
        label: 'Separação em dois canais',
        text: 'O front-channel (redirect no navegador) carrega só um código opaco de uso único; o back-channel (POST /token via TLS) entrega os tokens reais.'
      },
      changes: [
        'Redirect front-channel devolve apenas ?code curto de uso único',
        'POST /token em back-channel TLS troca code + client_secret',
        'Access Tokens brutos removidos das URLs do navegador'
      ],
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Protegido ✓' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Só Servidor ✓' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'Code + Secret' },
        outcome: { label: 'EXPOS. NA URL', value: 'Só Code 1x' }
      },
      nodes: {
        owner: { label: 'Usuário', badge: '?code=x9k2 (1x)', bottomPill: 'Redirect Naveg.' },
        idp: { label: 'Servidor\nAuth', badge: 'valida secret ✓', bottomPill: '/authorize + /token' },
        backend: { label: 'Backend\nWeb App', badge: 'guarda client_secret', bottomPill: 'cliente confidencial' },
        'resource-api': { label: 'API de\nRecursos', badge: '200 OK', bottomPill: 'API c/ escopo' }
      },
      edges: {
        'owner-idp': 'front: ?code=x9k2',
        'be-idp': 'TLS: code + secret',
        'be-api': 'Bearer Access Token'
      }
    },
    5: {
      shortLabel: 'Roubo de code',
      title: 'Clientes públicos não escondem segredo — apps maliciosos sequestram o code',
      summary: [
        'Um app mobile ou SPA no navegador é um cliente público: qualquer pessoa inspeciona o bundle JS ou APK, então ele não pode guardar client_secret.',
        'Se um app malicioso no mesmo aparelho registrar o mesmo esquema de URI (myapp://callback), ele intercepta ?code e troca por tokens em /token!'
      ],
      callout: {
        label: 'Atenção',
        text: 'Nunca embuta um client_secret estático em um SPA React ou binário mobile — extratores recuperam o segredo em segundos, abrindo /token.'
      },
      changes: [
        'Cliente público SPA / mobile não possui client_secret confidencial',
        'App malicioso intercepta ?code no redirect e resgata o token'
      ],
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Comprometido!' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Memória Browser' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'Code (Sem PKCE!)' },
        outcome: { label: 'RESULT. ATAQUE', value: 'Code Sequestrado!' }
      },
      nodes: {
        client: { label: 'App\nCliente', badge: 'sem client_secret', bottomPill: 'SPA / Mobile' },
        idp: { label: 'Servidor\nAuth', badge: 'não valida chamador!', bottomPill: '?code solto' },
        'resource-api': { label: 'API de\nRecursos', badge: 'invadida!', bottomPill: 'bearer roubado' },
        attacker: { label: 'App\nMalic.', badge: 'rouba ?code!', bottomPill: 'mesmo esquema URI' }
      },
      edges: {
        'spa-idp': 'myapp://cb?code=',
        'att-idp': 'code roubado → token',
        'att-api': 'token replicado'
      }
    },
    6: {
      shortLabel: 'Usar PKCE',
      title: 'PKCE vincula o código de autorização ao cliente original via SHA-256',
      summary: [
        'Antes do redirect, o cliente gera um code_verifier aleatório e envia code_challenge = BASE64URL(SHA256(verifier)) para /authorize.',
        'Em /token, o cliente prova posse enviando code_verifier — mesmo que um app malicioso roube ?code, falta o verifier e o IdP responde HTTP 400!'
      ],
      callout: {
        label: 'Padrão OAuth 2.1',
        text: 'Use PKCE (S256) em TODOS os clientes Authorization Code — públicos e confidenciais — como defesa em profundidade contra injeção e interceptação.'
      },
      changes: [
        'Cliente gera code_verifier aleatório + challenge S256 por login',
        'IdP valida SHA256(code_verifier) == code_challenge salvo',
        'Código de autorização roubado é rejeitado com HTTP 400'
      ],
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Protegido ✓' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Memória Browser' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'Code + PKCE' },
        outcome: { label: 'RESULT. ATAQUE', value: '400 Bloq. (PKCE)' }
      },
      nodes: {
        client: { label: 'App\nCliente', badge: 'guarda verifier ✓', bottomPill: 'SPA / Mobile' },
        idp: { label: 'Servidor\nAuth', badge: 'SHA256(v) == ch ✓', bottomPill: 'RFC 7636 PKCE' },
        'resource-api': { label: 'API de\nRecursos', badge: '200 OK', bottomPill: 'só bearer válido' },
        attacker: { label: 'App\nMalic.', badge: '400 Rejeitado!', bottomPill: 'sem verifier' }
      },
      edges: {
        'spa-idp': 'code + verifier → token',
        'spa-api': 'Access Token',
        'att-idp': 'code roubado (400!)'
      }
    },
    7: {
      shortLabel: 'OIDC vs OAuth2',
      title: 'OIDC prova quem você é (ID Token); OAuth 2.0 libera APIs',
      summary: [
        'OAuth 2.0 é estritamente autorização: emite um Access Token com escopo para uma API de Recursos (aud = api://payments).',
        'OpenID Connect (OIDC) adiciona autenticação via scope=openid, retornando um ID Token assinado (sub, email, nonce, aud = client_id) apenas para o App Cliente — nunca envie ID Token como Bearer para APIs!'
      ],
      callout: {
        label: 'Regra de ouro da fronteira',
        text: 'ID Token = Autenticação para o Cliente (passaporte no login). Access Token = Autorização para a API (crachá validado por aud + scope).'
      },
      changes: [
        'OIDC scope=openid adiciona ID Token assinado (sub, email, nonce)',
        'Separação estrita de audiência: aud=client_id vs aud=resource-api'
      ],
      metrics: {
        posture: { label: 'ID TOKEN', value: 'AuthN (Cliente)' },
        exposure: { label: 'ACCESS TOKEN', value: 'AuthZ (API)' },
        boundary: { label: 'AUDIÊNCIA API', value: 'aud = api://...' },
        outcome: { label: 'ID NA API?', value: 'Nunca! (401)' }
      },
      nodes: {
        idp: { label: 'IdP\nOIDC', badge: 'emite 2 tokens', bottomPill: 'scope: openid' },
        client: { label: 'App\nCliente', badge: 'valida nonce/aud', bottomPill: 'separa tokens' },
        'ui-session': { label: 'Perfil\nUsuário', badge: 'AuthN: Quem sou?', bottomPill: 'ID Token (sub)' },
        'resource-api': { label: 'API de\nRecursos', badge: 'AuthZ: Qual escopo?', bottomPill: 'Só Access Token!' }
      },
      edges: {
        'idp-client': 'ID + Access Token',
        'client-ui': 'ID Token (Cliente)',
        'client-api': 'Access Token (API)'
      }
    },
    8: {
      shortLabel: 'Client Creds',
      title: 'Client Credentials autentica chamadas máquina-a-máquina (M2M)',
      summary: [
        'Quando um worker Zeebe em background chama a Billing API sem nenhum usuário humano presente, não há redirect de navegador nem tela de consentimento.',
        'O worker autentica direto em /token com grant_type=client_credentials, faz cache de um JWT curto com escopo estrito billing:write e envia como Bearer.'
      ],
      callout: {
        label: 'Prática de produção',
        text: 'Faça cache do access token M2M até ~30 segundos antes do exp (o OAuth2AuthorizedClientManager do Spring Security faz isso sozinho) para não sobrecarregar o IdP.'
      },
      changes: [
        'grant_type=client_credentials para chamadas M2M sem usuário',
        'Escopo estreito de serviço (billing:write) + TTL curto do token'
      ],
      metrics: {
        posture: { label: 'GRANT TYPE', value: 'client_credentials' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Só Servidor ✓' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'billing:write' },
        outcome: { label: 'CACHE TOKEN', value: 'TTL 5–15 min' }
      },
      nodes: {
        worker: { label: 'Worker\nZeebe', badge: 'sem usuário', bottomPill: 'cliente M2M' },
        idp: { label: 'Servidor\nAuth', badge: 'emite JWT M2M', bottomPill: 'scope: billing:write' },
        'resource-api': { label: 'API de\nBilling', badge: '200 OK', bottomPill: 'valida aud + scope' },
        'm2m-card': {
          label: 'Contrato de Token M2M',
          cardLines: [
            'grant_type=client_credentials',
            'scope=billing:write · aud=billing-api',
            'Zero login humano · cache até exp'
          ]
        }
      },
      edges: {
        'w-idp': 'client_credentials',
        'w-api': 'Bearer (billing:write)',
        'idp-api': 'chaves JWKS'
      }
    },
    9: {
      shortLabel: 'Padrão BFF',
      title: 'Um Backend-for-Frontend elimina roubo de tokens via XSS no navegador',
      summary: [
        'Mesmo com PKCE, qualquer Access ou Refresh Token mantido no JavaScript do navegador (memória ou localStorage) pode ser exfiltrado por um único XSS.',
        'Em SPAs bancárias ou de saúde, um Backend-for-Frontend (BFF) executa OAuth no servidor, guarda tokens em cofre de sessão e usa cookies HttpOnly; Secure; SameSite=Lax.'
      ],
      callout: {
        label: 'Recomendação IETF BCP',
        text: 'O BCP OAuth 2.0 for Browser-Based Applications recomenda BFF para SPAs críticas: JavaScript não lê cookies HttpOnly, fechando o roubo de tokens.'
      },
      changes: [
        'BFF confidencial executa Auth Code + PKCE + rotação de refresh',
        'Navegador usa cookie de sessão HttpOnly; Secure; SameSite=Lax',
        'Zero tokens OAuth expostos ao JavaScript ou localStorage'
      ],
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Protegido ✓' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Só Servidor ✓' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'BFF + HttpOnly' },
        outcome: { label: 'ROUBO XSS', value: 'Bloqueado ✓' }
      },
      nodes: {
        client: { label: 'App\nCliente', badge: '0 tokens no JS ✓', bottomPill: 'Cookie HttpOnly' },
        bff: { label: 'BFF\nWeb', badge: 'cofre de tokens', bottomPill: 'SameSite=Lax' },
        idp: { label: 'Servidor\nAuth', badge: 'Auth Code + PKCE', bottomPill: 'BFF confidencial' },
        'resource-api': { label: 'API de\nRecursos', badge: 'Bearer do BFF', bottomPill: '200 OK' }
      },
      edges: {
        'br-bff': 'cookie HttpOnly',
        'bff-idp': 'code + secret + PKCE',
        'bff-api': 'Bearer Access Token'
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Pratique: teste fluxos OAuth 2.0 e OIDC contra ataques ao vivo',
      summary: [
        'Execute Interceptação de Auth Code alternando PKCE desligado vs ligado para ver o HTTP 400 barrar o app malicioso; depois teste Roubo de Token XSS comparando SPA vs BFF.',
        'Ative ID Token Enviado à API para validar checagem estrita de audiência e compare com Client Credentials M2M.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'Aposente Implicit/ROPC · exija Auth Code + PKCE (S256) sempre · mantenha ID Tokens no Cliente e Access Tokens nas APIs · use cookies BFF em SPAs sensíveis e Client Credentials em M2M.'
      },
      metrics: {
        posture: { label: 'POSTURA SEG.', value: 'Protegido ✓' },
        exposure: { label: 'EXPOSIÇÃO TOKEN', value: 'Memória Browser' },
        boundary: { label: 'FRONTEIRA AUTH', value: 'Code + PKCE' },
        outcome: { label: 'RESULT. ATAQUE', value: 'Sem Ataque Ativo' }
      },
      nodes: {
        owner: { label: 'Usuário', badge: 'envia challenge', bottomPill: 'Usuário / Naveg.' },
        idp: { label: 'Servidor\nAuth', badge: 'SHA256(v) == ch ✓', bottomPill: 'RFC 7636 PKCE' },
        client: { label: 'App\nCliente', badge: 'guarda verifier ✓', bottomPill: 'SPA / Mobile' },
        'resource-api': { label: 'API de\nRecursos', badge: '200 OK', bottomPill: 'aud + scope ✓' }
      },
      edges: {
        'owner-idp': 'code_challenge',
        'spa-idp': 'code + verifier',
        'spa-api': 'Access Token'
      }
    }
  },
  sandbox: {
    hint: 'Compare fluxos OAuth 2.0 sob ataques ao vivo: alterne PKCE no Auth Code, teste XSS em SPA vs BFF e envie um ID Token para a API.',
    controls: {
      flow: {
        label: 'Fluxo OAuth 2.0',
        options: {
          'implicit-legacy': 'Implicit (Legado)',
          'auth-code-pkce': 'Auth Code (SPA / Mobile)',
          'bff-cookie': 'BFF + Cookie HttpOnly',
          'client-credentials': 'Client Credentials (M2M)'
        }
      },
      pkceEnabled: {
        label: 'PKCE (RFC 7636)'
      },
      attack: {
        label: 'Ataque Simulado',
        options: {
          none: 'Nenhum (Tráfego Normal)',
          'code-interception': 'Interceptação de Auth Code',
          'xss-token-theft': 'Roubo de Token via XSS',
          'id-token-misuse': 'ID Token Enviado à API'
        }
      }
    },
    metricLabels: {
      posture: 'POSTURA SEG.',
      exposure: 'EXPOSIÇÃO TOKEN',
      boundary: 'FRONTEIRA AUTH',
      outcome: 'RESULT. ATAQUE'
    },
    textMap: {
      // Metrics: Security Posture
      'Protected ✓': 'Protegido ✓',
      'Compromised!': 'Comprometido!',
      'Deprecated!': 'Descontinuado!',
      'Vulnerable!': 'Vulnerável!',
      'Rejected (401)': 'Rejeitado (401)',

      // Metrics: Token Exposure
      'Server-Only ✓': 'Só Servidor ✓',
      'Browser Memory': 'Memória Browser',
      'URL Leak!': 'Vaza na URL!',

      // Metrics: Auth Boundary
      'Code + PKCE': 'Code + PKCE',
      'Code (No PKCE!)': 'Code (Sem PKCE!)',
      'BFF + HttpOnly': 'BFF + HttpOnly',
      'M2M Scoped': 'M2M c/ Escopo',
      'URL #fragment': 'URL #fragment',

      // Metrics: Attack Outcome
      'No Active Attack': 'Sem Ataque Ativo',
      'No PKCE Binding': 'Sem Vínculo PKCE',
      '400 Blocked (PKCE)': '400 Bloq. (PKCE)',
      'Code Hijacked!': 'Code Sequestrado!',
      'Token Exfiltrated!': 'Token Exfiltrado!',
      'Token in Redirect!': 'Token no Redirect!',
      'URL History Risk': 'Risco Histórico URL',
      'URL Leak + 401': 'Vaza URL + 401',
      '401 Blocked (aud)': '401 Bloq. (aud)',
      '400 Secret + PKCE': '400 Secret + PKCE',
      '401 Secret Needed': '401 Exige Secret',
      'XSS Token Blocked ✓': 'XSS Bloqueado ✓',
      'BFF Enforces Token': 'BFF Impõe Token',
      'N/A (No Redirect)': 'N/A (Sem Redirect)',
      'N/A (No Browser)': 'N/A (Sem Browser)',
      'N/A (No ID Token)': 'N/A (Sem ID Token)',

      // Node labels
      User: 'Usuário',
      'Auth\nServer': 'Servidor\nAuth',
      'Client\nApp': 'App\nCliente',
      'Resource\nAPI': 'API de\nRecursos',
      'Zeebe\nWorker': 'Worker\nZeebe',
      'Billing\nAPI': 'API de\nBilling',
      'Web\nBFF': 'BFF\nWeb',
      'XSS\nScript': 'Script\nXSS',
      'Rogue\nApp': 'App\nMalic.',

      // Node badges
      'M2M client': 'cliente M2M',
      'issues M2M JWT': 'emite JWT M2M',
      '200 OK': '200 OK',
      'XSS: 0 tokens ✓': 'XSS: 0 tokens ✓',
      '0 tokens in JS ✓': '0 tokens no JS ✓',
      'sends Access only': 'envia só Access',
      'token vault': 'cofre de tokens',
      'secret + PKCE ✓': 'secret + PKCE ✓',
      'secret checked ✓': 'secret validado ✓',
      'confidential BFF': 'BFF confidencial',
      '#access_token=...': '#access_token=...',
      'implicit grant!': 'grant implícito!',
      'reads URL/DOM!': 'lê URL/DOM!',
      'breached!': 'invadida!',
      'raw token in URL!': 'token bruto na URL!',
      'no code step!': 'sem passo code!',
      'sniffs #token!': 'captura #token!',
      'sends ID Token!': 'envia ID Token!',
      '401 Wrong aud!': '401 aud Inválido!',
      'response_type=token': 'response_type=token',
      'token in URL!': 'token na URL!',
      'accepts bearer': 'aceita bearer',
      'keeps verifier ✓': 'guarda verifier ✓',
      'SHA256(v) == ch ✓': 'SHA256(v) == ch ✓',
      '400 Rejected!': '400 Rejeitado!',
      'no PKCE!': 'sem PKCE!',
      'issues to thief!': 'emite p/ invasor!',
      'exchanges code!': 'troca o code!',
      'token in JS!': 'token no JS!',
      'PKCE ok': 'PKCE ok',
      'no PKCE': 'sem PKCE',
      'steals JS token!': 'rouba token JS!',
      'aud = client_id': 'aud = client_id',
      'sends challenge': 'envia challenge',
      'no challenge!': 'sem challenge!',
      'PKCE disabled!': 'PKCE desligado!',
      'holds verifier ✓': 'guarda verifier ✓',
      'no verifier!': 'sem verifier!',

      // Node bottomPills
      'no end-user': 'sem usuário',
      'billing:write': 'billing:write',
      'aud + scope ✓': 'aud + scope ✓',
      'HttpOnly Cookie': 'Cookie HttpOnly',
      'SameSite=Lax': 'SameSite=Lax',
      'Auth Code + PKCE': 'Auth Code + PKCE',
      'Auth Code + Secret': 'Auth Code + Secret',
      'Bearer from BFF': 'Bearer do BFF',
      'SPA (URL leak)': 'SPA (vaza URL)',
      'deprecated!': 'descontinuado!',
      'exfiltrates token': 'exfiltra token',
      'stolen bearer': 'bearer roubado',
      'SPA / Mobile': 'SPA / Mobile',
      'accepts theft': 'aceita roubo',
      'instant access': 'acesso imediato',
      'rejects ID Token': 'rejeita ID Token',
      'Browser History': 'Histórico Naveg.',
      'SPA Client': 'Cliente SPA',
      'no proof of client': 'sem prova cliente',
      'RFC 7636 PKCE': 'RFC 7636 PKCE',
      'valid bearer only': 'só bearer válido',
      'no verifier': 'sem verifier',
      'unbound code': 'code solto',
      'wins Access Token': 'obtém Access Token',
      'Browser SPA': 'SPA Navegador',
      'cannot stop XSS': 'não barra XSS',
      'needs BFF cookie': 'exige cookie BFF',
      'misconfigured SPA': 'SPA mal config.',
      'OIDC IdP': 'IdP OIDC',
      'demands Access Token': 'exige Access Token',
      'User / Browser': 'Usuário / Naveg.',

      // Edge labels
      client_credentials: 'client_credentials',
      'Bearer (scoped)': 'Bearer (c/ escopo)',
      'JWKS trust': 'confiança JWKS',
      'HttpOnly cookie': 'cookie HttpOnly',
      'back-channel TLS': 'back-channel TLS',
      'Access Token': 'Access Token',
      '302 #access_token': '302 #access_token',
      'XSS read!': 'leitura XSS!',
      'replayed token': 'token replicado',
      'redirect sniffed!': 'redirect capturado!',
      '302 #id_token': '302 #id_token',
      'Bearer id_token → 401': 'Bearer id_token → 401',
      'Bearer token': 'token Bearer',
      'code + verifier': 'code + verifier',
      'stolen code (400)': 'code roubado (400)',
      'redirect ?code': 'redirect ?code',
      'hijacked code → token': 'code roubado → token',
      'code + PKCE': 'code + PKCE',
      'code exchange': 'troca de code',
      'OIDC + PKCE': 'OIDC + PKCE',
      'OIDC flow': 'fluxo OIDC',
      code_challenge: 'code_challenge',
      'code only!': 'só code!'
    }
  }
};
