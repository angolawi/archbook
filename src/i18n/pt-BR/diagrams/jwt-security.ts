import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Lookup central',
      title: 'Validar sessão opaca no banco central transforma o Auth DB em SPOF',
      summary: [
        'Toda chamada de API nos 12 microsserviços precisa consultar o Auth DB central para validar um ID de sessão opaco — adicionando um salto de rede a cada requisição.',
        'Quando o tráfego dispara ou o Auth DB desacelera, todos os microsserviços travam juntos atrás de um único gargalo compartilhado.'
      ],
      callout: {
        label: 'Gargalo oculto',
        text: 'Com 20 mil req/s em 12 serviços, consultas centrais de sessão geram um fan-in massivo em um único banco — uma query lenta derruba toda a plataforma.'
      },
      metrics: {
        'blast-radius': { label: 'QPS AUTH DB', value: '20k/s (Quente!)' },
        'revoke-speed': { label: 'REVOGAÇÃO', value: 'Imediata (DB)' },
        'verify-p95': { label: 'VERIF. P95', value: '35 ms (Salto!)' },
        'incident-result': { label: 'RISCO SPOF', value: 'Crítico!' }
      },
      nodes: {
        's1-client': { label: 'Clientes', badge: 'sid opaco=9f8a', bottomPill: '20k req/s' },
        's1-orders': { label: 'API de\nPedidos', badge: 'espera Auth DB', bottomPill: 'serv. 1 de 12' },
        's1-billing': { label: 'API de\nCobrança', badge: 'espera Auth DB', bottomPill: 'serv. 2 de 12' },
        's1-users': { label: 'API de\nUsuários', badge: 'espera Auth DB', bottomPill: 'serv. 12 de 12' },
        's1-authdb': {
          label: 'Auth DB',
          badge: 'Gargalo SPOF!',
          bottomPill: 'toda API vai ao DB',
          meterDisplay: '94% CPU'
        }
      },
      edges: {
        'e1-bil-db': 'SELECT sessão'
      }
    },
    2: {
      shortLabel: 'JWT assinado',
      title: 'JWTs assimétricos verificam localmente em < 0,5 ms sem ir ao banco',
      summary: [
        'O Identity Provider (IdP) assina um JWT stateless (Header.Payload.Signature) com sua chave privada RS256/ES256. Qualquer microsserviço valida a assinatura localmente usando a chave pública em cache.',
        'Lembrete crítico: o payload do JWT é codificado em Base64Url, NÃO criptografado — qualquer pessoa com o token lê todas as claims em JSON puro.'
      ],
      callout: {
        label: 'Assinado ≠ Criptografado',
        text: 'Uma assinatura JWS garante integridade e autenticidade (ninguém adulterou as claims), NÃO confidencialidade — nunca coloque senhas, segredos ou PII sensível dentro de um JWT.'
      },
      changes: [
        'IdP assina JWTs stateless com chave privada assimétrica (RS256 / ES256)',
        'Consulta ao Auth DB por requisição eliminada em todos os microsserviços',
        'Verificação p95: salto de rede de 35 ms → < 0,5 ms de CPU local'
      ],
      metrics: {
        'blast-radius': { label: 'QPS AUTH DB', value: '0/s (Local!)' },
        'revoke-speed': { label: 'PAYLOAD', value: 'Base64Url puro' },
        'verify-p95': { label: 'VERIF. P95', value: '< 0,5 ms' },
        'incident-result': { label: 'CRIPTO', value: 'RS256 / ES256' }
      },
      nodes: {
        's2-idp': { label: 'IdP\n(Privada)', badge: 'assina RS256', bottomPill: 'único emissor' },
        's2-client': { label: 'App\nCliente', badge: 'guarda JWT', bottomPill: 'Bearer token' },
        's2-card': {
          label: 'JWT (Não Criptografado!)',
          cardLines: [
            'Header: {"alg":"RS256","kid":"k1"}',
            'Payload: Base64Url (legível!)',
            'Assin.: RSA-SHA256(chavePriv) ✓'
          ]
        },
        's2-orders': { label: 'API de\nPedidos', badge: '< 0,5 ms ✓', bottomPill: 'só chave pública' },
        's2-billing': { label: 'API de\nCobrança', badge: '< 0,5 ms ✓', bottomPill: '0 saltos DB' }
      },
      edges: {
        'e2-idp-c': 'emite JWT',
        'e2-c-bil': 'verif. local ✓'
      }
    },
    3: {
      shortLabel: 'Rotação JWKS',
      title: 'Publique chaves em /.well-known/jwks.json para rotação sem downtime',
      summary: [
        'Em vez de embutir certificados PEM estáticos em cada microsserviço, os Resource Servers buscam chaves públicas dinamicamente no endpoint JWKS do IdP usando o kid do header.',
        'Durante a rotação, o IdP publica k1 e k2 ao mesmo tempo enquanto assina novos tokens com k2 — tokens antigos de k1 seguem válidos sem reinicializações ou queda.'
      ],
      callout: {
        label: 'Janela de rotação segura',
        text: 'Mantenha a chave pública antiga (k1) no jwks.json por pelo menos o maior TTL de Access Token após migrar para k2, e faça cache do JWKS com refresh limitado quando surgir um kid novo.'
      },
      changes: [
        'Endpoint JWKS (/.well-known/jwks.json) publicando o conjunto ativo [k1, k2]',
        'Busca de chave pelo header kid com atualização automática em cache local',
        'Rotação de chave: reinício coordenado da frota → zero downtime'
      ],
      metrics: {
        'blast-radius': { label: 'CHAVES ATIVAS', value: 'k1 + k2 (JWKS)' },
        'revoke-speed': { label: 'ROTAÇÃO CHAVE', value: 'Zero downtime' },
        'verify-p95': { label: 'VERIF. P95', value: '0,4 ms (cache)' },
        'incident-result': { label: 'SELEÇÃO', value: 'Header kid' }
      },
      nodes: {
        's3-idp': { label: 'IdP\nEmissor', badge: 'assina kid: k2', bottomPill: 'girou k1→k2' },
        's3-jwks': { label: 'Endpoint\nJWKS', badge: 'chaves: [k1, k2]', bottomPill: '.well-known/jwks' },
        's3-client': { label: 'App\nCliente', badge: 'JWT kid: k2', bottomPill: 'zero 401s' },
        's3-orders': { label: 'API de\nPedidos', badge: 'busca k2 ✓', bottomPill: 'cacheia JWKS' },
        's3-billing': { label: 'API de\nCobrança', badge: 'k1 e k2 ok ✓', bottomPill: 'zero reinícios' }
      },
      edges: {
        'e3-idp-jwks': 'publica k1+k2',
        'e3-jwks-ord': 'GET jwks'
      }
    },
    4: {
      shortLabel: 'Armadilhas JWT',
      title: 'Checar só a assinatura abre brecha para confusão de alg e replay',
      summary: [
        'Aceitar alg: none, confiar no header para trocar RS256 por HS256 (assinando com a chave pública!) ou ignorar iss e aud permite que atacantes forjem ou reutilizem tokens entre serviços.',
        'Um token legítimo emitido para Pedidos (aud: orders) vira chave de administrador se a API Admin validar apenas a assinatura criptográfica.'
      ],
      callout: {
        label: 'Regra da RFC 8725',
        text: 'Nunca deixe o header do JWT escolher o algoritmo de verificação — fixe uma allowlist explícita (ex.: apenas RS256/ES256) e valide rigorosamente iss, aud, exp e nbf em toda requisição.'
      },
      changes: [
        'Ausência de allowlist de alg e de checagem aud/iss expõe a API Admin',
        'Token válido de Pedidos reutilizado direto no endpoint Admin → 200 OK!'
      ],
      metrics: {
        'blast-radius': { label: 'CHECAGEM ALG', value: 'Confia Header!' },
        'revoke-speed': { label: 'CHECAGEM AUD', value: 'Ignorada!' },
        'verify-p95': { label: 'API ADMIN', value: 'Forjado 200!' },
        'incident-result': { label: 'CORREÇÃO', value: 'Fixar alg+iss+aud' }
      },
      nodes: {
        's4-attacker': { label: 'Cliente\nAtacante', badge: 'aud: orders', bottomPill: 'reusa no Admin' },
        's4-gateway': { label: 'Verif.\nIngênuo', badge: 'só assinatura!', bottomPill: 'sem pin alg/aud' },
        's4-card': {
          label: '3 Armadilhas Clássicas de JWT',
          cardLines: [
            '1. alg: none pula a assinatura',
            '2. RS256→HS256 assina c/ chave púb.',
            '3. Falta de aud permite replay entre APIs'
          ]
        },
        's4-orders': { label: 'API de\nPedidos', badge: 'aud: orders', bottomPill: 'API alvo real' },
        's4-admin': { label: 'API\nAdmin', badge: 'INVADIDA 200!', bottomPill: 'aud incorreto!' }
      },
      edges: {
        'e4-att-gw': 'aud: orders',
        'e4-gw-adm': 'sem checar aud!'
      }
    },
    5: {
      shortLabel: 'Sem logout',
      title: 'JWTs stateless de 24 horas não podem ser apagados no logout ou roubo',
      summary: [
        'Um usuário clica em "Sair de todos os dispositivos" após ter o notebook roubado, mas o JWT de 24 horas roubado continua passando na verificação criptográfica em todos os microsserviços.',
        'Como a validação é puramente stateless, o IdP não tem como desassinar um token ativo até o exp finalmente expirar.'
      ],
      callout: {
        label: 'A armadilha do stateless',
        text: 'JWTs stateless longos sacrificam controle emergencial: trocas de senha, banimentos de conta e remoção de privilégios não fazem efeito até o token expirar.'
      },
      changes: [
        'Usuário aciona logout urgente após roubo do dispositivo',
        'Sem caminho de revogação do IdP até os microsserviços stateless',
        'JWT roubado segue aceito por até 24 horas!'
      ],
      metrics: {
        'blast-radius': { label: 'EXPOSIÇÃO', value: 'Janela 24h!' },
        'revoke-speed': { label: 'REVOGAÇÃO', value: 'Impossível!' },
        'verify-p95': { label: 'JWT ROUBADO', value: '200 OK!' },
        'incident-result': { label: 'CAUSA RAIZ', value: 'TTL exp 24h' }
      },
      nodes: {
        's5-user': { label: 'Logout\nUsuário', badge: 'clica em Sair', bottomPill: 'limpa app local' },
        's5-idp': { label: 'Servidor\nIdP', badge: 'não desassina!', bottomPill: 'JWT stateless' },
        's5-thief': { label: 'Notebook\nRoubado', badge: 'reusa JWT 24h', bottomPill: 'ainda válido!' },
        's5-orders': { label: 'API de\nPedidos', badge: '200 OK (23h!)', bottomPill: 'assinat. válida' },
        's5-billing': { label: 'API de\nCobrança', badge: '200 OK (23h!)', bottomPill: 'exp não venceu' }
      },
      edges: {
        'e5-u-idp': 'POST /logout',
        'e5-idp-ord': 'sem revogar!'
      }
    },
    6: {
      shortLabel: 'Curto + Refresh',
      title: 'Combine Access Token de 5–15 min com Refresh Token stateful com hash',
      summary: [
        'Reduza o TTL do Access Token stateless para 5–15 minutos para manter o alto QPS das APIs rápido e sem DB, pareando-o com um Refresh Token stateful salvo com hash no Auth DB.',
        'No logout ou mudança de papel, remover a linha do Refresh Token impede novas renovações e limita a exposição de tokens roubados a poucos minutos.'
      ],
      callout: {
        label: 'Faça hash do refresh token no banco',
        text: 'Salve SHA-256(refresh_token) no Auth DB — nunca texto puro — e entregue refresh tokens ao navegador em cookies HttpOnly, Secure e SameSite (ou via BFF).'
      },
      changes: [
        'TTL do Access Token reduzido: 24 horas → 10 minutos',
        'Refresh Token stateful armazenado com hash (SHA-256) no Auth DB',
        'Exposição máxima sem denylist: 24h → ≤ 10 min'
      ],
      metrics: {
        'blast-radius': { label: 'TTL ACESSO', value: '10 min' },
        'revoke-speed': { label: 'REVOGAR RT', value: 'Delete DB ✓' },
        'verify-p95': { label: 'VERIF. API P95', value: '0,4 ms (local)' },
        'incident-result': { label: 'TRÁFEGO DB', value: '1x / 10 min' }
      },
      nodes: {
        's6-client': { label: 'App\nCliente', badge: 'AT 10m + RT 7d', bottomPill: 'RT HttpOnly' },
        's6-idp': { label: 'Auth\nIdP', badge: 'emite AT 10m', bottomPill: 'checa hash RT' },
        's6-authdb': { label: 'Auth DB', badge: 'SHA-256(RT)', bottomPill: 'revogável ✓' },
        's6-api': { label: 'APIs de\nRecurso', badge: '0,4 ms local ✓', bottomPill: 'janela ≤ 10m' }
      },
      edges: {
        'e6-c-idp': 'refresh / 10m',
        'e6-idp-db': 'valida hash',
        'e6-c-api': 'Bearer AT (10m)'
      }
    },
    7: {
      shortLabel: 'Rotação Refresh',
      title: 'Rotação de Refresh Token + Detecção de Reuso mata famílias roubadas',
      summary: [
        'Cada renovação troca o RT-1 de uso único por um novo RT-2 e marca o RT-1 como gasto dentro da mesma família de tokens.',
        'Se um atacante reapresentar o RT-1 roubado depois que o cliente legítimo já girou para RT-2, o IdP dispara o alarme de reuso e revoga toda a família imediatamente!'
      ],
      callout: {
        label: 'Por que revogar a família funciona',
        text: 'Ou o atacante ou o usuário legítimo baterá primeiro em um RT já gasto — no instante em que um token gasto reaparece, tanto RT-1 quanto RT-2 morrem e o login limpo é exigido.'
      },
      changes: [
        'Rotação de uso único do Refresh Token (RT-1 → RT-2) a cada renovação',
        'Detecção de Reuso revogando toda a família de tokens em caso de replay'
      ],
      metrics: {
        'blast-radius': { label: 'RT ROUBADO', value: 'Pego no Uso!' },
        'revoke-speed': { label: 'CORTE FAMÍLIA', value: 'Imediato ✓' },
        'verify-p95': { label: 'RESP. REPLAY', value: '401 + Alerta' },
        'incident-result': { label: 'RESULTADO', value: 'Família Revogada ✓' }
      },
      nodes: {
        's7-legit': { label: 'Cliente\nLegítimo', badge: '1. RT-1 → RT-2', bottomPill: 'girou primeiro' },
        's7-thief': { label: 'Replay\nLadrão', badge: '2. reusa RT-1!', bottomPill: '401 + alarme!' },
        's7-idp': { label: 'Detector\nIdP', badge: 'ALARME REUSO!', bottomPill: 'mata família' },
        's7-db': { label: 'Banco de\nFamílias', badge: 'RT-1 e RT-2 mortos', bottomPill: 'força re-login' }
      },
      edges: {
        'e7-leg-idp': '1. RT-1 → RT-2',
        'e7-th-idp': '2. reusa RT-1!',
        'e7-idp-db': '3. REVOGA tudo'
      }
    },
    8: {
      shortLabel: 'Revogação já',
      title: 'Use uma denylist JTI enxuta no Redis (ou Phantom Token) para bans já',
      summary: [
        'Para revogações urgentes (troca de senha, invasão, ban admin), grave apenas o jti revogado no Redis com TTL igual ao exp restante (≤ 10 min) — mantendo a memória minúscula.',
        'Alternativamente, o padrão Phantom Token entrega ao cliente um token de referência opaco que o API Gateway troca por um JWT interno via introspecção em cache, sem expor claims fora.'
      ],
      callout: {
        label: 'Por que a denylist fica minúscula',
        text: 'Você grava apenas jtis explicitamente revogados — e cada chave expira sozinha em até 10 minutos. Mesmo 50 mil logouts/hora consomem apenas alguns megabytes de RAM no Redis.'
      },
      changes: [
        'Denylist JTI no Redis armazenando jtis revogados com TTL ≤ 10 min',
        'API Gateway bloqueia jtis revogados em ~1 ms antes de atingir os serviços',
        'Atraso no logout emergencial: ≤ 10 min → imediato (~1 ms)'
      ],
      metrics: {
        'blast-radius': { label: 'TAMANHO REDIS', value: 'Minúsc. (≤10m)' },
        'revoke-speed': { label: 'REVOGAÇÃO', value: 'Imediata (~1 ms)' },
        'verify-p95': { label: 'VERIF. P95', value: '1,6 ms (+Redis)' },
        'incident-result': { label: 'PADRÃO ALT.', value: 'Phantom Token' }
      },
      nodes: {
        's8-client': { label: 'Cliente\nBanido', badge: 'jti: rev-99', bottomPill: '401 imediato!' },
        's8-idp': { label: 'Revog.\nIdP', badge: 'ban / logout', bottomPill: 'grava chave jti' },
        's8-gateway': { label: 'API\nGateway', badge: '401 Negado ✓', bottomPill: 'JTI / Phantom' },
        's8-redis': { label: 'Redis\nDeny JTI', badge: 'HIT: rev-99 ✓', bottomPill: 'EX 600s (~1ms)' },
        's8-api': { label: 'APIs de\nBackend', badge: 'protegidas ✓', bottomPill: 'nunca atingida!' }
      },
      edges: {
        'e8-idp-red': 'SET jti EX 600',
        'e8-c-gw': 'Bearer jti:99',
        'e8-gw-red': 'EXISTS jti',
        'e8-gw-api': '401 Bloqueado!'
      }
    },
    9: {
      shortLabel: 'Sandbox',
      title: 'Laboratório: teste cripto JWT, TTLs, rotação e ataques ao vivo',
      summary: [
        'Dispare incidentes reais — Rotação de Chave, Replay de Refresh Roubado, Logout Urgente e Replay Entre Serviços — alternando RS256+JWKS vs HS256, TTL de Acesso, Rotação de Refresh e Denylist JTI no Redis.',
        'Veja como cada camada reduz o Raio de Explosão, acelera a Revogação e bloqueia ataques mantendo a latência p95 de verificação baixa.'
      ],
      callout: {
        label: 'Checklist de produção',
        text: 'RS256/ES256 via JWKS · validação estrita de alg + iss + aud + exp · Access Tokens de 5–15 min · Refresh Tokens com hash, Rotação e Detecção de Reuso · denylist JTI no Redis para bloqueio instantâneo.'
      },
      metrics: {
        'blast-radius': { label: 'RAIO EXPLOSÃO', value: 'Restrito · ≤ 10m' },
        'revoke-speed': { label: 'VELOC. REVOG.', value: 'Imediata (~1 ms)' },
        'verify-p95': { label: 'VERIF. P95', value: '1,6 ms (+Redis)' },
        'incident-result': { label: 'RESULTADO', value: 'Blindado ✓' }
      },
      nodes: {
        'sb-client': { label: 'App\nCliente', badge: 'AT 10m', bottomPill: 'RT rotaciona ✓' },
        'sb-idp': { label: 'IdP\nJWKS', badge: 'RS256 privada', bottomPill: 'púb. via JWKS' },
        'sb-gateway': { label: 'API\nGateway', badge: 'RS256 + aud ✓', bottomPill: '+ Redis JTI' },
        'sb-redis': { label: 'Redis\nDeny JTI', badge: 'pronto (~1ms)', bottomPill: 'revoga já' },
        'sb-api': { label: 'API de\nPedidos', badge: '200 OK ✓', bottomPill: 'claims válidas' }
      },
      edges: {
        'e-idp-gw': 'JWKS'
      }
    }
  },
  sandbox: {
    hint: 'Alterne algoritmo de assinatura, TTL do Access Token, Rotação de Refresh e Denylist JTI no Redis — depois dispare incidentes de segurança ao vivo!',
    controls: {
      signingAlg: {
        label: 'Algoritmo Assinatura',
        options: {
          'hs256-shared': 'HS256 (Segredo Comp.)',
          'rs256-jwks': 'RS256 + JWKS'
        }
      },
      accessTtl: {
        label: 'TTL Access Token',
        options: {
          '24h': '24 horas',
          '10m': '10 minutos'
        }
      },
      refreshRotation: {
        label: 'Rotação de Refresh'
      },
      jtiDenylist: {
        label: 'Denylist JTI Redis'
      },
      incident: {
        label: 'Incidente Segurança',
        options: {
          none: 'Nenhum (Tráfego Normal)',
          'key-rotation': 'Rotação Chave (k1 → k2)',
          'stolen-refresh': 'Replay Refresh Roubado',
          'urgent-logout': 'Logout Urgente Conta',
          'wrong-audience': 'Replay Entre Serviços'
        }
      }
    },
    metricLabels: {
      'blast-radius': 'RAIO EXPLOSÃO',
      'revoke-speed': 'VELOC. REVOG.',
      'verify-p95': 'VERIF. P95',
      'incident-result': 'RESULTADO'
    },
    textMap: {
      // Exact metric values
      'All APIs (Shared)': 'Todas APIs (Comp.)',
      'All APIs · 24h!': 'Todas APIs · 24h!',
      'Single Svc (Deny)': '1 Serviço (Deny)',
      'Single Svc · 24h': '1 Serviço · 24h',
      'Scoped · ≤ 10m': 'Restrito · ≤ 10m',
      'Instant (~1 ms)': 'Imediata (~1 ms)',
      '≤ 10m (TTL)': '≤ 10m (TTL)',
      '24h Wait!': 'Espera 24h!',
      '1.6 ms (+Redis)': '1,6 ms (+Redis)',
      '0.4 ms (local)': '0,4 ms (local)',
      '1.4 ms (+Redis)': '1,4 ms (+Redis)',
      '0.2 ms (local)': '0,2 ms (local)',
      'Zero-Downtime ✓': 'Zero Downtime ✓',
      '401 Outage!': 'Queda 401!',
      'Family Revoked ✓': 'Família Revogada ✓',
      'Silent Takeover!': 'Invasão Silenciosa!',
      'Blocked ✓': 'Bloqueado ✓',
      '10m Exposure': 'Exposto 10m',
      '24h Exposure!': 'Exposto 24h!',
      'Forged Admin!': 'Admin Forjado!',
      'Hardened ✓': 'Blindado ✓',
      'Shared Secret Risk': 'Risco Segredo Comp.',
      'Long TTL Risk': 'Risco TTL Longo',
      Healthy: 'Saudável',

      // Exact node labels (all lines <= 10 chars)
      'Client\nApp': 'App\nCliente',
      'Thief\nReplay': 'Replay\nLadrão',
      'Stolen\nLaptop': 'Notebook\nRoubado',
      'Rogue\nCaller': 'Chamador\nInvasor',
      'Rogue\nService': 'Serviço\nInvasor',
      'IdP\nJWKS': 'IdP\nJWKS',
      'IdP\nHS256': 'IdP\nHS256',
      'IdP\nDetector': 'Detector\nIdP',
      'IdP\nAuth': 'Auth\nIdP',
      'IdP\nLogout': 'Logout\nIdP',
      'IdP\nRS256': 'IdP\nRS256',
      'API\nGateway': 'API\nGateway',
      'Admin\nVerifier': 'Verif.\nAdmin',
      'Redis\nJTI Deny': 'Redis\nDeny JTI',
      'Orders\nAPI': 'API de\nPedidos',
      'Admin\nAPI': 'API\nAdmin',

      // Exact badges
      'JWT kid: k2': 'JWT kid: k2',
      'keys: [k1, k2]': 'chaves: [k1, k2]',
      'fetches k2 ✓': 'busca k2 ✓',
      'JTI clean ✓': 'JTI limpo ✓',
      disabled: 'desativado',
      '200 OK ✓': '200 OK ✓',
      '401 Invalid!': '401 Inválido!',
      'rotated secret': 'segredo girado',
      'old secret!': 'segredo antigo!',
      'not reached': 'não atingido',
      '0% traffic': '0% tráfego',
      '401 Blocked!': '401 Bloqueado!',
      'reuse caught ✓': 'reuso detectado ✓',
      'AT revoked ✓': 'AT revogado ✓',
      'no new ATs': 'sem novos ATs',
      'jti banned ✓': 'jti banido ✓',
      'protected ✓': 'protegida ✓',
      'mints new AT!': 'emite novo AT!',
      'no reuse check!': 'sem checar reuso!',
      'fresh AT valid!': 'novo AT válido!',
      'new jti clean!': 'novo jti limpo!',
      'BREACHED!': 'INVADIDA!',
      '401 Revoked ✓': '401 Revogado ✓',
      'pushes jti': 'envia jti',
      '401 Denied ✓': '401 Negado ✓',
      'HIT: rev-99 ✓': 'HIT: rev-99 ✓',
      'valid 10m!': 'válido 10m!',
      'valid 24h!': 'válido 24h!',
      'cannot un-sign!': 'não desassina!',
      'sig valid → 200!': 'assin. ok → 200!',
      '200 (≤10m!)': '200 (≤10m!)',
      '200 (24h!)': '200 (24h!)',
      'aud: orders': 'aud: orders',
      'private key safe': 'chave priv. segura',
      '403 aud fail ✓': '403 aud negado ✓',
      active: 'ativo',
      'forges aud:admin!': 'forja aud:admin!',
      'shared secret': 'segredo comp.',
      'HMAC valid!': 'HMAC válido!',
      'random jti!': 'jti aleatório!',
      'PWNED 200 OK!': 'INVADIDA 200 OK!',
      'AT 10m': 'AT 10m',
      'AT 24h': 'AT 24h',
      'RS256 private': 'RS256 privada',
      'RS256 + aud ✓': 'RS256 + aud ✓',
      'HS256 local': 'HS256 local',
      'ready (~1ms)': 'pronto (~1ms)',

      // Exact bottomPills
      '200 OK': '200 OK',
      'rotated k1→k2': 'girou k1→k2',
      'RS256 verified': 'RS256 verificado',
      'TTL ≤ 10m': 'TTL ≤ 10m',
      'no denylist': 'sem denylist',
      'zero restarts': 'zero reinícios',
      'new HMAC key': 'nova chave HMAC',
      'no JWKS': 'sem JWKS',
      'restart needed': 'precisa reiniciar',
      '401 before check': '401 antes do check',
      'key mismatch': 'chave divergente',
      'replays RT-1': 'reusa RT-1',
      'kills RT family': 'mata família RT',
      'RS256 active': 'RS256 ativo',
      'HS256 active': 'HS256 ativo',
      'instant cut': 'corte imediato',
      'AT waits exp': 'AT espera exp',
      'family dead': 'família morta',
      'reuses static RT': 'reusa RT estático',
      'issues fresh AT': 'emite novo AT',
      'cannot tell thief': 'não distingue ladrão',
      'bypassed by RT': 'burlado pelo RT',
      'unlimited access': 'acesso ilimitado',
      'jti: rev-99': 'jti: rev-99',
      'instant ban': 'ban imediato',
      'denylist hit': 'acerto denylist',
      'TTL 10m (tiny)': 'TTL 10m (enxuto)',
      'TTL 24h (large)': 'TTL 24h (grande)',
      'never hit!': 'nunca atingida!',
      'replays JWT': 'reusa JWT',
      'blind to logout': 'cego ao logout',
      'no check': 'sem checagem',
      'exposed!': 'exposta!',
      'targets Admin': 'mira no Admin',
      'unforgeable ✓': 'inforjável ✓',
      'RS256 + aud': 'RS256 + aud',
      'defense layer 2': 'camada defesa 2',
      'has shared secret': 'tem segredo comp.',
      'any svc can sign': 'qualquer svc assina',
      'fooled by forgery': 'enganado pela fraude',
      'forged jti clean': 'jti forjado limpo',
      'full compromise': 'invasão total',
      'RT rotates ✓': 'RT rotaciona ✓',
      'static RT': 'RT estático',
      'pub via JWKS': 'púb. via JWKS',
      'copied to all': 'copiado em todos',
      '+ Redis JTI': '+ Redis JTI',
      'stateless only': 'apenas stateless',
      'instant revoke': 'revoga já',
      'verified claims': 'claims válidas',

      // Exact edge labels
      'JWKS k1+k2': 'JWKS k1+k2',
      'kid: k2': 'kid: k2',
      'no sync!': 'sem sync!',
      'HS256 v2': 'HS256 v2',
      'RT-1 replay': 'replay RT-1',
      'RT → new AT': 'RT → novo AT',
      'SET jti': 'SET jti',
      'Bearer jti': 'Bearer jti',
      'no revoke!': 'sem revogar!',
      '403 Blocked': '403 Bloqueado',
      'forged HS256': 'HS256 forjado',
      JWKS: 'JWKS',
      'shared key': 'chave comp.'
    }
  }
};
