import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "AES-GCM (AEAD) vs AES-CBC + HMAC",
      "strengths": "AES-GCM entrega confidencialidade e autenticidade em uma única passagem paralelizável (AES-NI).",
      "weaknesses": "Reuso de nonce/IV no GCM é catastrófico (quebra sigilo e autenticidade).",
      "bestFor": "Padrão moderno (TLS 1.3, IPsec, armazenamento) com geração estrita de nonce único."
    },
    {
      "approach": "ECC (ECDSA/Ed25519) vs RSA-3072",
      "strengths": "Chaves 12x menores, handshakes muito mais rápidos e menor consumo de CPU.",
      "weaknesses": "Ambos vulneráveis ao algoritmo quântico de Shor.",
      "bestFor": "Sistemas clássicos modernos até a migração para PQC."
    }
  ],
  "failureModes": [
    {
      "name": "Reuso de Nonce em AES-GCM ou CTR",
      "symptom": "XOR de dois ciphertexts com mesma chave e nonce expõe o texto claro e a chave GHASH.",
      "mitigation": "Usar contadores monotônicos ou AES-GCM-SIV / XChaCha20-Poly1305."
    },
    {
      "name": "Uso de SHA-1 ou MD5 em Assinaturas",
      "symptom": "Ataques de colisão invalidam o não-repúdio.",
      "mitigation": "Migrar integralmente para SHA-256/SHA-384/SHA-3."
    }
  ],
  "codeExample": {
    "title": "Cifragem AEAD (AES-256-GCM) & Pseudonimização Segura (HMAC-SHA-256) em Python",
    "summary": "Demonstra proteção AEAD com AAD e por que usar HMAC-SHA-256 com segredo em vez de hash simples em identificadores de baixa entropia."
  },
  "quiz": {
    "cry-fgv-1": {
      "question": "Uma instituição financeira identificou que um serviço legado cifra arquivos de conciliação diária usando AES-128 no modo ECB, mantendo o cabeçalho fixo nos primeiros 16 bytes de todos os arquivos. Do ponto de vista criptográfico, qual vulnerabilidade decorre diretamente dessa escolha?",
      "options": [
        "Vazamento de padrões semânticos, pois blocos idênticos de texto claro produzem exatamente os mesmos blocos cifrados sob a mesma chave",
        "Impossibilidade de decifrar os arquivos caso o tamanho não seja múltiplo de 64 bytes",
        "Propagação de erro de 1 bit no primeiro bloco para todos os blocos seguintes até o fim do arquivo",
        "Quebra imediata da chave AES-128 por meio do algoritmo de Diffie-Hellman",
        "Obrigatoriedade de validar certificados X.509 via OCSP antes de cada bloco"
      ],
      "explanation": "No modo ECB (Electronic Codebook), cada bloco de 128 bits é cifrado isoladamente sem IV nem encadeamento; blocos idênticos geram saídas idênticas, violando confidencialidade semântica (IND-CPA)."
    },
    "cry-fgv-2": {
      "question": "Durante uma auditoria de APIs críticas, constatou-se que o sistema utiliza AES-256-GCM com chave estática e contador de nonce reiniciado para zero após cada restart do contêiner. Qual é a consequência criptográfica mais grave desse defeito?",
      "options": [
        "Apenas perda de desempenho na multiplicação de Galois",
        "Exposição da chave privada RSA da Autoridade Certificadora Raiz",
        "Conversão automática do modo GCM em ECB",
        "Reuso do par (chave, nonce), permitindo recuperar o XOR dos textos claros e deduzir a chave de autenticação H para forjar tags GHASH",
        "Aumento do tamanho do bloco AES de 128 para 256 bits"
      ],
      "explanation": "Conforme NIST SP 800-38D, repetir (chave, nonce) no AES-GCM destrói tanto a confidencialidade (keystream reutilizado via XOR) quanto a integridade (forja de tag GHASH)."
    },
    "cry-fgv-3": {
      "question": "Um arquiteto projeta um canal de mensageria confidencial assíncrona inspirado no Protocolo Signal. Para garantir que o comprometimento eventual da chave de sessão atual não permita decifrar mensagens passadas e que sessões futuras se recuperem após troca de turno, ele adota:",
      "options": [
        "RC4 com IV fixo e MD5",
        "AES-ECB combinado com assinatura SHA-1",
        "X3DH para acordo inicial e Double Ratchet para derivação contínua de novas chaves (simétrica e Diffie-Hellman)",
        "RSA-1024 sem padding (textbook RSA)",
        "3DES com chave única pré-compartilhada sem rotação"
      ],
      "explanation": "O Protocolo Signal combina X3DH e Double Ratchet (KDF + DH ratchet) para prover Forward Secrecy e Post-Compromise Security."
    },
    "cry-fgv-4": {
      "question": "Em uma Infraestrutura de Chaves Públicas (ICP-Brasil), um servidor web precisa validar rapidamente se o certificado apresentado por um parceiro foi revogado antes do vencimento, sem baixar listas completas extensas a cada conexão. O mecanismo padronizado pela RFC 6960 para essa consulta é:",
      "options": [
        "ARP Proxy",
        "Blowfish",
        "SPF / DKIM",
        "Padding Oracle",
        "OCSP / OCSP Stapling"
      ],
      "explanation": "O OCSP (Online Certificate Status Protocol, RFC 6960) consulta o status em tempo real; com OCSP Stapling, o próprio servidor anexa a resposta assinada pela AC no handshake TLS."
    },
    "cry-fgv-5": {
      "question": "Um analista compara algoritmos para assinar logs de auditoria de longa duração e proteger templates biométricos. Ele descarta MD5 e SHA-1 e escolhe SHA-3 (Keccak) principalmente porque:",
      "options": [
        "MD5 e SHA-1 são cifras simétricas lentas em hardware",
        "SHA-3 utiliza construção Sponge, sendo resistente a colisões conhecidas e imune a length-extension attacks presentes em construções Merkle-Damgård puras",
        "SHA-3 cifra os dados de forma reversível sem precisar de chave",
        "SHA-1 possui tamanho de saída de 512 bits, incompatível com bancos relacionais"
      ],
      "explanation": "MD5 e SHA-1 sofrem colisões práticas conhecidas; SHA-3 (FIPS 202) baseia-se em esponja (Keccak) e é imune a length-extension."
    },
    "cry-ceb-1": {
      "question": "[CEBRASPE] A criptografia simétrica, por utilizar a mesma chave para cifrar e decifrar, é inadequada para garantir a propriedade do não-repúdio perante terceiros.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Como ambas as partes possuem a chave compartilhada, qualquer uma poderia forjar o criptograma ou MAC; apenas assinatura assimétrica com chave privada exclusiva garante não-repúdio."
    },
    "cry-ceb-2": {
      "question": "[CEBRASPE] No algoritmo AES, o tamanho do bloco processado varia dinamicamente entre 128, 192 e 256 bits conforme o tamanho da chave selecionada.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. No AES (FIPS 197), o tamanho do bloco é SEMPRE fixo em 128 bits; apenas a chave varia entre 128, 192 e 256 bits."
    },
    "cry-ceb-3": {
      "question": "[CEBRASPE] O algoritmo Blowfish opera sobre blocos de 64 bits, o que o torna suscetível a ataques de colisão de blocos (como Sweet32) ao cifrar grandes volumes de dados sob a mesma chave.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Cifras de bloco de 64 bits (Blowfish, 3DES, IDEA) sofrem colisões pelo paradoxo do aniversário após ~2^32 blocos (~32 GB)."
    },
    "cry-ceb-4": {
      "question": "[CEBRASPE] A cifra de fluxo RC4 continua recomendada pela IETF para novas implementações de TLS 1.3 devido ao seu baixo consumo de memória.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O RC4 possui vieses estatísticos graves e foi proibido em TLS pela RFC 7465 (nem existe no TLS 1.3)."
    },
    "cry-ceb-5": {
      "question": "[CEBRASPE] Uma chave ECC de 256 bits proporciona nível de segurança criptográfica clássica comparável ao de uma chave RSA de aproximadamente 3072 bits.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Segundo o NIST SP 800-57, ECC de 256 bits e RSA de 3072 bits oferecem aproximadamente 128 bits de segurança clássica."
    },
    "cry-ceb-6": {
      "question": "[CEBRASPE] O acordo de chaves Diffie-Hellman clássico (sem certificados nem assinaturas) é suficiente, por si só, para impedir ataques do tipo Man-in-the-Middle (MITM).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. DH puro não autentica as partes, permitindo que um atacante intercepte e estabeleça chaves separadas com Alice e Bob (MITM)."
    },
    "cry-ceb-7": {
      "question": "[CEBRASPE] Na estrutura da ICP-Brasil, a Autoridade de Registro (AR) realiza a identificação do solicitante, cabendo à Autoridade Certificadora (AC) emitir e assinar o certificado digital.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. A AR atua na interface de validação presencial/remota do titular; a AC emite, assina e gerencia a revogação (LCR/OCSP) dos certificados."
    },
    "cry-ceb-8": {
      "question": "[CEBRASPE] Ataques de canal lateral (side-channel attacks) exploram exclusivamente falhas matemáticas na redução modular do algoritmo RSA, não tendo relação com tempo de execução ou consumo elétrico.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Ataques de canal lateral exploram exatamente vazamentos físicos da implementação, como variações de tempo (timing), energia (power analysis) e radiação eletromagnética."
    },
    "cry-ceb-9": {
      "question": "[CEBRASPE] Em um ataque de texto escolhido (Chosen-Plaintext Attack — CPA), o criptoanalista consegue submeter textos claros de sua escolha ao oráculo de cifragem e observar os respectivos textos cifrados.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Essa é a definição formal de CPA; cifras seguras devem ser indistinguíveis sob CPA (IND-CPA), requisito que o modo ECB viola."
    },
    "cry-ceb-10": {
      "question": "[CEBRASPE] A aplicação simples de SHA-256 diretamente sobre o número do CPF (sem sal aleatório longo ou chave secreta HMAC) constitui anonimização irreversível fora do escopo da LGPD.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O espaço de CPFs válidos tem menos de 10^11 possibilidades; um atacante reverte SHA-256(CPF) em segundos por força bruta/tabela pré-computada."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Explique a diferença entre confidencialidade, integridade, autenticidade e não-repúdio usando AES-GCM, SHA-256/SHA-3 e RSA/ECDSA.",
      "strongAnswerHint": "AES-GCM garante confidencialidade + integridade/autenticidade simétrica (sem não-repúdio); assinatura digital (Hash + chave privada) garante integridade, autenticidade e não-repúdio."
    }
  ],
  "furtherReadingNotes": [
    "Especificação oficial do modo AEAD GCM.",
    "Documentação oficial de X3DH e Double Ratchet."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que a Criptografia Resolve",
      "summary": "A criptografia é a disciplina matemática que transforma dados legíveis (plaintext) em formato ininteligível (ciphertext) ou gera resumos/assinaturas verificáveis, resolvendo o problema de comunicação, armazenamento e autenticação seguros em canais ou meios hostis (controlados por adversários capazes de interceptar, modificar ou forjar mensagens).",
      "keyPoints": [
        "4 propriedades fundamentais: Confidencialidade (sigilo apenas a autorizados), Integridade (detectar alteração), Autenticidade (provar identidade da origem) e Não-Repúdio / Irretratabilidade (impedir que o emissor negue a autoria).",
        "Princípio de Kerckhoffs: a segurança de um criptossistema deve residir exclusivamente no segredo da chave, nunca no sigilo do algoritmo ('security by obscurity' é falha grave).",
        "Criptografia Simétrica (chave única compartilhada) resolve velocidade em massa; Criptografia Assimétrica (par pública/privada) resolve distribuição de chaves, autenticação e não-repúdio; Funções Hash garantem integridade compacta."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'Criptografia simétrica com AES-GCM garante não-repúdio perante terceiros, pois apenas o emissor possui a chave.' -> ERRADO! Como emissor e receptor compartilham a mesma chave secreta K, qualquer um dos dois poderia ter gerado a tag GHASH; logo, criptografia simétrica NÃO provê não-repúdio (apenas assinatura assimétrica provê)."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: Simétrica, Modos de Operação & Assimétrica",
      "summary": "Entender a mecânica interna de blocos, IV/nonces, tags de autenticação e troca de chaves evita erros clássicos sobre difusão, paralelismo e integridade.",
      "keyPoints": [
        "AES (Rijndael — FIPS 197): cifra de bloco fixa de 128 bits (16 bytes) com chaves de 128, 192 ou 256 bits (10, 12 ou 14 rodadas de SubBytes, ShiftRows, MixColumns e AddRoundKey). Algoritmos legados/alternativos: Twofish (128 bits, finalista AES), Blowfish (64 bits — vulnerável a Sweet32 em grandes volumes), IDEA (64 bits), 3DES (64 bits, 112 bits efetivos, depreciado pelo NIST SP 800-131A) e RC4 (cifra de fluxo com vieses estatísticos no keystream — proibida em TLS pela RFC 7465).",
        "Modos de Operação (NIST SP 800-38A / 38D): (a) ECB cifra cada bloco independentemente -> blocos iguais geram saídas iguais (vaza padrões); (b) CBC faz XOR do plaintext com o ciphertext anterior (usa IV aleatório/imprevisível; cifragem sequencial, decifragem paralela; sem integridade); (c) CTR cifra um contador (Nonce || Counter) e faz XOR com o plaintext (transforma bloco em fluxo, paralelizável, sem padding); (d) GCM (Galois/Counter Mode) combina CTR para confidencialidade + multiplicação em corpo finito GF(2^128) (GHASH) para gerar Tag de autenticação (AEAD: Authenticated Encryption with Associated Data, protegendo também cabeçalhos AAD em claro).",
        "RSA vs ECC: RSA baseia-se na dificuldade de fatorar N = p·q (chaves típicas 2048–4096 bits; assinatura usa PKCS#1 v1.5 ou PSS; cifragem usa OAEP). ECC (Curvas Elípticas — NIST P-256/P-384, Curve25519) baseia-se no Problema do Logaritmo Discreto em Curvas Elípticas (ECDLP), entregando segurança equivalente ao RSA-3072 com chave de apenas 256 bits.",
        "Diffie-Hellman (DH / ECDHE): Alice escolhe segredo 'a' e envia g^a mod p (ou a·G na curva); Bob escolhe 'b' e envia g^b mod p (ou b·G); ambos calculam K = g^(ab) mod p sem nunca transmitir K. A variante efêmera (ECDHE) gera novos pares a cada sessão garantindo Sigilo Perfeito Futuro (Forward Secrecy).",
        "Protocolo Signal: combina X3DH (Extended Triple Diffie-Hellman, usando chave de identidade, prekey assinada e one-time prekey para iniciar sessão assíncrona) + Double Ratchet (a cada mensagem avança um ratchet simétrico KDF e, a cada troca de turno, um ratchet Diffie-Hellman, garantindo Forward Secrecy e Post-Compromise Security / Self-Healing)."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'No modo CBC, um erro de 1 bit durante a transmissão de um bloco cifrado corrompe todos os blocos subsequentes da mensagem até o final.' -> ERRADO! No CBC, um erro em C_i corrompe completamente o bloco P_i e altera apenas o mesmo bit correspondente em P_(i+1), não se propagando para os blocos seguintes.",
        "INVERTIDA DE BANCA: 'O modo AES-CTR exige preenchimento (padding PKCS#7) quando a mensagem não é múltipla de 128 bits.' -> ERRADO! Modos de fluxo (CTR, OFB, CFB, GCM) operam por XOR com o keystream e dispensam padding."
      ]
    },
    {
      "title": "3. Hashes Criptográficos (MD5, SHA-1/2/3) & Certificação Digital (PKI / ICP-Brasil)",
      "summary": "Funções hash comprimem entradas arbitrárias em resumos de tamanho fixo (digest), enquanto a PKI vincula chaves públicas a identidades verificadas.",
      "keyPoints": [
        "3 propriedades de resistência de um Hash H(m): (1) Pré-imagem (unidirecionalidade: dado h, inviável achar m); (2) Segunda pré-imagem (dado m1, inviável achar m2 != m1 com H(m2) = H(m1)); (3) Resistência a colisões (inviável achar quaisquer m1 != m2 com H(m1) = H(m2) — ataque do aniversário reduz complexidade para 2^(n/2)).",
        "MD5 (128 bits) e SHA-1 (160 bits): possuem colisões práticas demonstradas (ex.: ataque SHAttered no SHA-1 em 2017) e são proibidos em assinaturas/certificados. SHA-2 (FIPS 180-4: SHA-256, SHA-384, SHA-512, construção Merkle-Damgård) e SHA-3 (FIPS 202: Keccak, construção Sponge, resistente a length-extension attack) são seguros.",
        "Certificado Digital X.509 v3 (RFC 5280): contém número de série, algoritmo de assinatura, Emissor (AC), validade, Sujeito (CN/SAN), Chave Pública, Key Usage / Extended Key Usage e assinatura da Autoridade Certificadora (AC).",
        "Cadeia de Confiança & Revogação: AC Raiz (autoassinada, no trust store) -> AC Intermediária -> Certificado Final (EE). Na ICP-Brasil (MP 2.200-2/2001): AC Raiz é o ITI; Autoridades de Registro (AR) identificam presencialmente/videoconferência o titular e remetem à AC emissora. Revogação verifica-se via CRL/LCR (lista periódica assinada pela AC) ou OCSP / OCSP Stapling (RFC 6960 — consulta em tempo real, evitando download de LCRs gigantes)."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'A Autoridade de Registro (AR) na ICP-Brasil é responsável por gerar e assinar digitalmente o certificado X.509 do usuário final.' -> ERRADO! Quem valida a identidade e encaminha a solicitação é a AR; quem emite e assina o certificado é a Autoridade Certificadora (AC).",
        "INVERTIDA DE BANCA: 'O algoritmo SHA-3 é uma evolução direta da estrutura Merkle-Damgård do SHA-2, suscetível a ataques de extensão de comprimento (length-extension).' -> ERRADO! SHA-3 usa construção Sponge (Keccak), estruturalmente distinta do SHA-2 e imune a length-extension."
      ]
    },
    {
      "title": "4. Limitações, Ataques Criptográficos, Contramedidas & Blockchain",
      "summary": "A maioria das quebras reais ocorre por mau uso de modos/nonces, hashes fracos, falta de autenticação no acordo de chaves ou vazamentos físicos de implementação.",
      "keyPoints": [
        "Reuso de Nonce em CTR/GCM: XOR de C1 e C2 com mesma chave e nonce cancela o keystream (C1 ⊕ C2 = P1 ⊕ P2) e, no GCM, permite recuperar a chave de autenticação H e forjar tags.",
        "Padding Oracle (CBC sem MAC — ex.: POODLE/Lucky13): servidor vaza se o padding PKCS#7 é válido após decifrar, permitindo recuperar plaintext byte a byte sem conhecer a chave. Contramedida: usar AEAD (AES-GCM/ChaCha20-Poly1305) ou Encrypt-then-MAC.",
        "MITM em Diffie-Hellman puro: DH sem autenticação não prova quem está do outro lado. Contramedida: assinar parâmetros efêmeros com certificado PKI (como em TLS 1.3 / mTLS).",
        "Ataques de Canal Lateral (Side-Channel): exploram tempo de execução (timing attack), consumo de energia (SPA/DPA) ou emissões eletromagnéticas, não a matemática do algoritmo. Contramedida: código constant-time, blinding (RSA) e hardware blindado.",
        "Ataques de Texto Conhecido (KPA) vs Texto Escolhido (CPA): no CPA, o atacante obtém o ciphertext de plaintexts escolhidos por ele (ex.: ECB falha imediatamente em CPA/IND-CPA).",
        "Blockchain & Criptomoedas: registro distribuído (ledger) onde blocos encadeiam-se armazenando o hash criptográfico do bloco anterior e transações resumidas em Merkle Tree; assinaturas ECDSA/EdDSA autorizam gastos e mecanismos de consenso (PoW/PoS) impedem gasto duplo sem autoridade central."
      ]
    }
  ]
};
