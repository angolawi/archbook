import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'AES-GCM (AEAD) vs AES-CBC + HMAC',
      strengths: 'AES-GCM entrega confidencialidade e autenticidade em uma passagem paralelizável.',
      weaknesses: 'Reuso de nonce/IV no GCM é catastrófico.',
      bestFor: 'Padrão moderno (TLS 1.3, IPsec) com geração estrita de nonce único.'
    },
    {
      approach: 'ECC (ECDSA/Ed25519) vs RSA-3072',
      strengths: 'Chaves 12x menores e handshakes muito mais rápidos.',
      weaknesses: 'Ambos vulneráveis ao Algoritmo de Shor em computadores quânticos.',
      bestFor: 'Sistemas clássicos modernos até a migração para PQC.'
    }
  ],
  failureModes: [
    {
      name: 'Reuso de Nonce em AES-GCM ou CTR',
      symptom: 'XOR de dois ciphertexts expõe o texto claro.',
      mitigation: 'Usar contadores/geradores únicos ou AES-GCM-SIV.'
    },
    {
      name: 'Uso de SHA-1 ou MD5 em Assinaturas',
      symptom: 'Ataques de colisão invalidam o não-repúdio.',
      mitigation: 'Migrar integralmente para SHA-256/SHA-384/SHA-3.'
    }
  ],
  codeExample: {
    title: 'Cifragem AEAD (AES-256-GCM) & Pseudonimização Segura (HMAC-SHA-256) em Python',
    summary: 'Demonstra proteção AEAD com AAD e uso de HMAC-SHA-256 com segredo em identificadores de baixa entropia.'
  },
  quiz: {
    'cry-fgv-1': {
      question: 'Uma instituição financeira identificou que um serviço legado cifra arquivos de conciliação diária usando AES-128 no modo ECB, mantendo o cabeçalho fixo nos primeiros 16 bytes de todos os arquivos. Do ponto de vista criptográfico, qual vulnerabilidade decorre diretamente dessa escolha?',
      options: [
        'Impossibilidade de decifrar os arquivos caso o tamanho não seja múltiplo de 64 bytes',
        'Vazamento de padrões semânticos, pois blocos idênticos de texto claro produzem exatamente os mesmos blocos cifrados sob a mesma chave',
        'Propagação de erro de 1 bit no primeiro bloco para todos os blocos seguintes até o fim do arquivo',
        'Quebra imediata da chave AES-128 por meio do algoritmo de Diffie-Hellman',
        'Obrigatoriedade de validar certificados X.509 via OCSP antes de cada bloco'
      ],
      explanation: 'No modo ECB, cada bloco de 128 bits é cifrado isoladamente; blocos idênticos geram saídas idênticas, violando confidencialidade semântica.'
    },
    'cry-fgv-2': {
      question: 'Durante uma auditoria de APIs críticas, constatou-se que o sistema utiliza AES-256-GCM com chave estática e contador de nonce reiniciado para zero após cada restart do contêiner. Qual é a consequência criptográfica mais grave desse defeito?',
      options: [
        'Apenas perda de desempenho na multiplicação de Galois',
        'Reuso do par (chave, nonce), permitindo recuperar o XOR dos textos claros e deduzir a chave de autenticação H para forjar tags GHASH',
        'Conversão automática do modo GCM em ECB',
        'Exposição da chave privada RSA da Autoridade Certificadora Raiz',
        'Aumento do tamanho do bloco AES de 128 para 256 bits'
      ],
      explanation: 'Repetir (chave, nonce) no AES-GCM destrói tanto a confidencialidade quanto a integridade (forja de tag GHASH).'
    },
    'cry-fgv-3': {
      question: 'Um arquiteto projeta um canal de mensageria confidencial assíncrona inspirado no Protocolo Signal. Para garantir que o comprometimento eventual da chave de sessão atual não permita decifrar mensagens passadas e que sessões futuras se recuperem após troca de turno, ele adota:',
      options: [
        'RC4 com IV fixo e MD5',
        'AES-ECB combinado com assinatura SHA-1',
        'X3DH para acordo inicial e Double Ratchet para derivação contínua de novas chaves (simétrica e Diffie-Hellman)',
        'RSA-1024 sem padding (textbook RSA)',
        '3DES com chave única pré-compartilhada sem rotação'
      ],
      explanation: 'O Protocolo Signal combina X3DH e Double Ratchet para prover Forward Secrecy e Post-Compromise Security.'
    },
    'cry-fgv-4': {
      question: 'Em uma Infraestrutura de Chaves Públicas (ICP-Brasil), um servidor web precisa validar rapidamente se o certificado apresentado por um parceiro foi revogado antes do vencimento, sem baixar listas completas extensas a cada conexão. O mecanismo padronizado pela RFC 6960 para essa consulta é:',
      options: ['ARP Proxy', 'OCSP / OCSP Stapling', 'SPF / DKIM', 'Padding Oracle', 'Blowfish'],
      explanation: 'OCSP (RFC 6960) consulta status de revogação em tempo real; OCSP Stapling anexa a resposta assinada no handshake TLS.'
    },
    'cry-fgv-5': {
      question: 'Um analista compara algoritmos para assinar logs de auditoria de longa duração e proteger templates biométricos. Ele descarta MD5 e SHA-1 e escolhe SHA-3 (Keccak) principalmente porque:',
      options: [
        'MD5 e SHA-1 são cifras simétricas lentas em hardware',
        'SHA-3 utiliza construção Sponge, sendo resistente a colisões conhecidas e imune a length-extension attacks presentes em construções Merkle-Damgård puras',
        'SHA-3 cifra os dados de forma reversível sem precisar de chave',
        'SHA-1 possui tamanho de saída de 512 bits, incompatível com bancos relacionais'
      ],
      explanation: 'MD5 e SHA-1 sofrem colisões práticas conhecidas; SHA-3 usa esponja (Keccak) e é imune a length-extension.'
    },
    'cry-ceb-1': {
      question: '[CEBRASPE] A criptografia simétrica, por utilizar a mesma chave para cifrar e decifrar, é inadequada para garantir a propriedade do não-repúdio perante terceiros.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Como ambas as partes possuem a chave compartilhada, apenas assinatura assimétrica com chave privada exclusiva garante não-repúdio.'
    },
    'cry-ceb-2': {
      question: '[CEBRASPE] No algoritmo AES, o tamanho do bloco processado varia dinamicamente entre 128, 192 e 256 bits conforme o tamanho da chave selecionada.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. No AES (FIPS 197), o tamanho do bloco é sempre fixo em 128 bits.'
    },
    'cry-ceb-3': {
      question: '[CEBRASPE] O algoritmo Blowfish opera sobre blocos de 64 bits, o que o torna suscetível a ataques de colisão de blocos (como Sweet32) ao cifrar grandes volumes de dados sob a mesma chave.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Cifras de bloco de 64 bits sofrem colisões pelo paradoxo do aniversário após ~2^32 blocos.'
    },
    'cry-ceb-4': {
      question: '[CEBRASPE] A cifra de fluxo RC4 continua recomendada pela IETF para novas implementações de TLS 1.3 devido ao seu baixo consumo de memória.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. RC4 foi proibido em TLS pela RFC 7465 devido a vieses estatísticos graves.'
    },
    'cry-ceb-5': {
      question: '[CEBRASPE] Uma chave ECC de 256 bits proporciona nível de segurança criptográfica clássica comparável ao de uma chave RSA de aproximadamente 3072 bits.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. ECC 256b e RSA 3072b oferecem ~128 bits de segurança clássica.'
    },
    'cry-ceb-6': {
      question: '[CEBRASPE] O acordo de chaves Diffie-Hellman clássico (sem certificados nem assinaturas) é suficiente, por si só, para impedir ataques do tipo Man-in-the-Middle (MITM).',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. DH puro não autentica as partes, permitindo MITM.'
    },
    'cry-ceb-7': {
      question: '[CEBRASPE] Na estrutura da ICP-Brasil, a Autoridade de Registro (AR) realiza a identificação do solicitante, cabendo à Autoridade Certificadora (AC) emitir e assinar o certificado digital.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. AR identifica o solicitante; AC emite e assina o certificado.'
    },
    'cry-ceb-8': {
      question: '[CEBRASPE] Ataques de canal lateral (side-channel attacks) exploram exclusivamente falhas matemáticas na redução modular do algoritmo RSA, não tendo relação com tempo de execução ou consumo elétrico.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Canal lateral explora vazamentos físicos da implementação (timing, energia, EM).'
    },
    'cry-ceb-9': {
      question: '[CEBRASPE] Em um ataque de texto escolhido (Chosen-Plaintext Attack — CPA), o criptoanalista consegue submeter textos claros de sua escolha ao oráculo de cifragem e observar os respectivos textos cifrados.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Definição formal de CPA; cifras devem ser IND-CPA (o que o ECB viola).'
    },
    'cry-ceb-10': {
      question: '[CEBRASPE] A aplicação simples de SHA-256 diretamente sobre o número do CPF (sem sal aleatório longo ou chave secreta HMAC) constitui anonimização irreversível fora do escopo da LGPD.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. CPFs têm baixa entropia (<10^11); SHA-256(CPF) sem segredo é revertido em segundos.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Explique a diferença entre confidencialidade, integridade, autenticidade e não-repúdio usando AES-GCM, SHA-256/SHA-3 e RSA/ECDSA.',
      strongAnswerHint: 'AES-GCM garante confidencialidade + integridade/autenticidade simétrica; assinatura digital (Hash + chave privada) garante integridade, autenticidade e não-repúdio.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do modo AEAD GCM.',
    'Documentação oficial de X3DH e Double Ratchet.'
  ]
};
