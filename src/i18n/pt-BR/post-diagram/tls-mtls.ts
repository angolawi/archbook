import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Terminação TLS na Borda (HTTP na VPC)',
      strengths:
        'Centraliza certificados públicos no Load Balancer / WAF, permite roteamento e inspeção L7 e evita custo de CPU/certificados nos pods de aplicação.',
      weaknesses:
        'Deixa o tráfego leste-oeste dentro da VPC em texto claro — vulnerável a hosts comprometidos ou sniffers e reprovado em auditorias PCI-DSS / zero-trust.',
      bestFor:
        'Sites públicos de baixa sensibilidade ou ambientes de desenvolvimento isolados onde simplicidade supera criptografia interna zero-trust.'
    },
    {
      approach: 'Re-criptografia TLS (TLS de 1 Via até os Pods)',
      strengths:
        'Mantém a inspeção L7/WAF na borda enquanto criptografa o segundo salto até cada pod Spring Boot, fechando brechas de sniffing na rede interna.',
      weaknesses:
        'Adiciona um segundo handshake TLS e ciclo de vida de certs internos; TLS de 1 via ainda só prova o servidor, então qualquer pod invasor na VPC consegue chamar a API.',
      bestFor:
        'Cargas reguladas que precisam de criptografia ponta a ponta em trânsito antes de adotar uma malha mTLS completa ou identidade de workload.'
    },
    {
      approach: 'TLS Mútuo (mTLS) / Service Mesh',
      strengths:
        'Autentica criptograficamente tanto o servidor quanto o chamador via certificados X.509 / SPIFFE de vida curta, bloqueando movimentação lateral na camada TLS sem chaves de API estáticas.',
      weaknesses:
        'Exige infraestrutura automatizada de PKI (SPIRE, Istio ou cert-manager), rotação cuidadosa de âncoras de confiança e pool de conexões para amortizar CPU de handshake.',
      bestFor:
        'Clusters de microsserviços zero-trust, ledgers financeiros, APIs bancárias B2B e plataformas Kubernetes multi-tenant.'
    },
    {
      approach: 'TLS 1.3 0-RTT (Retomada) vs 1-RTT Completo',
      strengths:
        'O 0-RTT envia dados da aplicação junto com o ClientHello em visitas repetidas, economizando um round trip inteiro em redes móveis de alta latência em relação ao 1-RTT.',
      weaknesses:
        'Dados antecipados 0-RTT NÃO são protegidos contra replay — um atacante na rede pode capturar e reenviar o pacote cifrado, duplicando escritas não idempotentes como transferências.',
      bestFor:
        'Use 0-RTT estritamente para endpoints GET idempotentes de leitura; mantenha 1-RTT completo + pools HTTP/2 persistentes para todas as APIs de mutação.'
    }
  ],
  failureModes: [
    {
      name: 'Expiração Esquecida de Certificado Causando Queda Total',
      symptom:
        'Um certificado TLS anual renovado manualmente expira às 3h da manhã — todos os navegadores, apps móveis e serviços chamadores falham imediatamente com ERR_CERT_DATE_INVALID / SSLHandshakeException, gerando indisponibilidade de 100%.',
      mitigation:
        'Substitua renovações anuais manuais por certificados automatizados de vida curta (certs folha de 24h via cert-manager, SPIRE ou Istio), habilite reload-on-update nos SSL Bundles do Spring Boot e crie alertas sobre o TTL restante.'
    },
    {
      name: 'Desabilitar Validação de Hostname (TrustAllCerts) Liberando MITM Silencioso',
      symptom:
        'Um desenvolvedor contorna um erro de certificado autoassinado em homologação com um X509TrustManager TrustAllCerts ou NoopHostnameVerifier que vai para produção — o TLS parece verde nos logs enquanto um MITM ativo intercepta e altera cada chamada.',
      mitigation:
        'Nunca desabilite verificação da cadeia X.509 ou do hostname SAN no código; carregue CAs privadas internas via Spring Boot SSL Bundles ou truststores da JDK e bloqueie TrustAll com regras de análise estática.'
    },
    {
      name: 'Habilitar TLS 1.3 0-RTT em Endpoints de Pagamento Não Idempotentes Permitindo Replay',
      symptom:
        'Para ganhar 30 ms no checkout móvel, a CDN ativa TLS 1.3 Early Data (0-RTT) globalmente — um roteador Wi-Fi malicioso reenvia um pacote POST /api/v1/transfers capturado, provocando débitos duplicados.',
      mitigation:
        'Desative TLS 1.3 0-RTT em todas as rotas POST/PUT/PATCH/DELETE (ou rejeite requisições com cabeçalho Early-Data: 1 retornando HTTP 425 Too Early) e exija chaves de idempotência em toda mutação financeira.'
    },
    {
      name: 'Ausência de Pool de Conexões Repetindo Handshakes TLS Caros a Cada Requisição',
      symptom:
        'Um microsserviço instancia um novo cliente HTTP por requisição em vez de reutilizar um cliente em pool — a latência p95 salta +40 ms e a CPU do pod satura em 90% rodando validações ECDHE e RSA/ECDSA redundantes.',
      mitigation:
        'Configure um RestClient / HttpClient compartilhado com keep-alive HTTP/1.1 persistente ou multiplexação HTTP/2, ajuste conexões máximas por rota e monitore a razão entre handshakes TLS e requisições totais.'
    }
  ],
  codeExample: {
    title: 'Spring Boot 3.2+ (Java 21) — mTLS Sem Boilerplate e Hot-Reload com SSL Bundles',
    summary:
      'Configura um único SSL Bundle PEM (reload-on-update: true) que protege tanto o Tomcat de entrada (client-auth: need) quanto um RestClient mTLS em pool de saída com zero código manual de SSLContext.'
  },
  quiz: {
    'tls-q1': {
      question:
        'Como o TLS 1.3 reduz a latência do handshake completo pela metade (de 2 RTT no TLS 1.2 para 1 RTT) mantendo Perfect Forward Secrecy?',
      options: [
        'Ele pula a verificação da cadeia de certificados X.509 do servidor até depois da primeira resposta HTTP.',
        'Ele substitui a criptografia assimétrica por uma chave AES estática pré-compartilhada embutida em todo navegador.',
        'Ele desativa a troca de chaves efêmeras Diffie-Hellman e cifra diretamente com a chave RSA estática do servidor.',
        'Ele remove suítes legadas sem PFS para que o cliente envie especulativamente sua chave efêmera ECDHE já no primeiro ClientHello, permitindo ao servidor derivar as chaves e responder com ServerHello + Certificado + Finished em 1 RTT.'
      ],
      explanation:
        'Como o TLS 1.3 padroniza um conjunto enxuto de grupos ECDHE efêmeros e cifras AEAD, o cliente inclui seu key share logo no ClientHello. O servidor calcula imediatamente as chaves de tráfego compartilhadas e devolve ServerHello, certificado cifrado e Finished em uma única ida e volta.'
    },
    'tls-q2': {
      question:
        'Sua API de Pagamentos roda atrás de um load balancer usando Re-criptografia TLS (TLS de 1 via até cada pod Spring Boot). Um pod de marketing comprometido na mesma VPC Kubernetes chama a API de Pagamentos diretamente por HTTPS. O que acontece?',
      options: [
        'O handshake TLS falha imediatamente porque o Kubernetes bloqueia HTTPS entre namespaces por padrão.',
        'O handshake TLS é concluído com sucesso porque o TLS de 1 via só verifica o certificado do servidor — sem Mutual TLS (client-auth: need), o servidor nunca autentica o workload chamador.',
        'O certificado Folha do servidor rejeita automaticamente qualquer chamador cujo DNS contenha "marketing".',
        'O TLS 1.3 faz downgrade para HTTP em texto claro sempre que o chamador está em uma VPC privada.'
      ],
      explanation:
        'O TLS padrão de 1 via criptografa o tráfego em trânsito e prova a identidade do servidor ao cliente, mas não prova quem é o cliente. Impor mTLS obriga o chamador a apresentar um certificado X.509 válido assinado pela CA interna.'
    },
    'tls-q3': {
      question:
        'Por que TLS 1.3 0-RTT (Early Data) NUNCA deve ser habilitado em um endpoint não idempotente como POST /api/v1/payments/transfer?',
      options: [
        'Porque o 0-RTT envia cabeçalhos HTTP e corpos JSON em texto claro sem criptografia.',
        'Porque o 0-RTT só funciona sobre UDP e descarta pacotes maiores que 512 bytes.',
        'Porque os dados antecipados 0-RTT não têm proteção contra replay — um atacante na rede pode capturar e reenviar o pacote cifrado para executar a transferência várias vezes.',
        'Porque o 0-RTT obriga o servidor a regenerar a chave privada da CA Raiz a cada requisição.'
      ],
      explanation:
        'O TLS 1.3 0-RTT cifra os dados iniciais usando um PSK retomado antes da troca de aleatoriedade nova do servidor, permitindo que um atacante ativo na rota reenvie exatamente aquele pacote cifrado. Restrinja 0-RTT a GETs estritamente idempotentes ou retorne HTTP 425 Too Early.'
    },
    'tls-q4': {
      question:
        'Qual é a estratégia mais sólida para evitar quedas às 3h da manhã por certificado expirado em um cluster Spring Boot mTLS com 200 pods?',
      options: [
        'Emitir certificados automatizados de vida curta (ex.: TTL de 24h via cert-manager / SPIRE / Istio) rotacionados bem antes de expirar e recarregados a quente via Spring Boot SSL Bundles (reload-on-update: true) sem reiniciar pods.',
        'Gerar manualmente um único certificado curinga de 10 anos e embuti-lo na imagem Docker.',
        'Desabilitar a checagem de expiração de certificados no truststore da JVM para que certs vencidos continuem funcionando.',
        'Colocar um lembrete anual no celular de um engenheiro sênior para acessar cada pod por SSH e trocar o arquivo.'
      ],
      explanation:
        'Certificados automatizados de vida curta combinados com hot-reload (como Spring Boot SSL Bundles ou Envoy SDS) transformam a rotação em uma operação contínua, testada e sem downtime, além de encolher drasticamente o raio de impacto de qualquer chave vazada.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Explique passo a passo o que acontece em um handshake TLS 1.3 desde a abertura da conexão TCP até o primeiro byte HTTP cifrado — e por que Forward Secrecy importa.',
      strongAnswerHint:
        'Após o 3-way handshake TCP, o cliente envia ClientHello com cifras AEAD suportadas e um key share ECDHE efêmero. O servidor escolhe a cifra, deriva imediatamente as chaves do handshake e responde em 1 RTT com ServerHello (seu key share), Certificate + CertificateVerify cifrados (provando posse da chave privada folha) e Finished. O cliente valida a cadeia X.509 (assinatura → Intermediária → CA Raiz, correspondência de hostname SAN, notAfter) e envia Finished + HTTP cifrado. Como chaves ECDHE são efêmeras e descartadas por sessão, um vazamento futuro da chave privada do servidor não decifra tráfego gravado no passado.'
    },
    {
      prompt:
        'Ao projetar uma plataforma fintech de alta vazão em Kubernetes, como escolher entre Terminação TLS na Borda, Re-criptografia TLS e mTLS completo (Service Mesh vs Spring SSL Bundles na aplicação)?',
      strongAnswerHint:
        'Terminação apenas na borda deixa o tráfego leste-oeste em texto claro na VPC e falha em zero-trust/PCI-DSS. Para serviços sensíveis, termine o TLS público externo no ingress/WAF para inspeção L7 e imponha mTLS ponta a ponta internamente para criptografar e autenticar todo chamador. Compare service mesh por sidecar (Istio/Envoy — zero código na app, certs SPIFFE uniformes, custo extra de hop/memória de proxy) com mTLS nativo na aplicação (Spring Boot SSL Bundles + SPIRE/cert-manager — zero salto de proxy, controle total na JVM, exige padronização em frotas políglotas).'
    },
    {
      prompt:
        'Após ativar mTLS em 40 microsserviços, a latência p99 subiu 55 ms e a CPU dos pods aumentou 35%. Como diagnosticar e resolver sem enfraquecer a segurança de transporte?',
      strongAnswerHint:
        'Meça a razão entre handshakes TLS e requisições HTTP — picos costumam indicar ausência de pool de conexões (novo handshake TCP+mTLS por chamada), timeouts curtos demais de keep-alive ou balanceamento L4 concentrando conexões HTTP/2 longas de forma desigual. Ative pools persistentes HTTP/1.1 keep-alive ou HTTP/2, padronize TLS 1.3 com certificados ECDSA P-256 (assinatura muito mais rápida que RSA-4096), habilite retomada por session tickets (mantendo 0-RTT desligado para POSTs não idempotentes) e use balanceamento L7/mesh para distribuir streams HTTP/2 entre os pods.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do TLS 1.3 cobrindo o handshake 1-RTT, AEAD + Forward Secrecy obrigatórios, autenticação X.509 e cuidados contra replay em 0-RTT.',
    'Guia interativo byte a byte de cada pacote, derivação de chaves e troca de mensagens em uma conexão TLS 1.3 real.',
    'Documentação oficial do Spring Boot para configurar SSL Bundles PEM/JKS, mTLS com client-auth, integração com RestClient e reload-on-update sem reiniciar.',
    'Como um service mesh em produção automatiza identidades de workload SPIFFE X.509, rotação de certificados de vida curta e mTLS estrito leste-oeste.'
  ]
};
