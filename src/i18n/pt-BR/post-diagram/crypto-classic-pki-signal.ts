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
    title: 'Cifragem Autenticada AES-256-GCM em Python (cryptography)',
    summary: 'Uso correto de cifra AEAD com nonce aleatório de 96 bits e dados associados (AAD).'
  },
  quiz: {
    'cry-ecb-vs-gcm': {
      question: 'Por que o modo de operação AES-GCM é preferido ao AES-ECB em sistemas modernos?',
      options: [
        'Porque o ECB utiliza chaves assimétricas mais lentas',
        'Porque o ECB cifra blocos idênticos de forma idêntica vazando padrões, enquanto o GCM é AEAD garantindo confidencialidade e autenticidade',
        'Porque o GCM dispensa o uso de chave secreta',
        'Porque o ECB é resistente à computação quântica'
      ],
      explanation: 'ECB não usa IV nem difusão; GCM combina CTR com autenticação GHASH (AEAD).'
    },
    'cry-signal-ratchet': {
      question: 'Qual combinação de mecanismos permite ao Protocolo Signal garantir Forward Secrecy e Post-Compromise Security em conversas assíncronas?',
      options: [
        'RC4 e MD5 com chave estática',
        'X3DH (acordo inicial) e Double Ratchet (renovação contínua de chaves por mensagem)',
        'Apenas AES-ECB com chave pré-compartilhada',
        'FTP sobre UDP'
      ],
      explanation: 'O Double Ratchet avança cadeias criptográficas a cada mensagem trocada.'
    },
    'cry-hash-collisions': {
      question: 'Quais algoritmos de hash criptográfico são considerados obsoletos para assinaturas digitais devido a ataques práticos de colisão?',
      options: ['SHA-256 e SHA-3', 'MD5 e SHA-1', 'SHA-512 e BLAKE3', 'SHA-384 e SHA3-256'],
      explanation: 'MD5 e SHA-1 têm colisões demonstradas na prática e foram descontinuados.'
    },
    'cry-ecc-vs-rsa': {
      question: 'Em comparação ao RSA, qual é a principal vantagem prática da Criptografia de Curvas Elípticas (ECC)?',
      options: [
        'Alcança nível de segurança equivalente com tamanhos de chave significativamente menores e menor custo computacional',
        'Não depende de matemática modular nem de chaves privadas',
        'É imune ao algoritmo quântico de Shor',
        'Substitui funções hash em certificados X.509'
      ],
      explanation: 'ECC de 256 bits oferece segurança comparável a RSA de 3072 bits.'
    },
    'cry-side-channel': {
      question: 'Um atacante que mede variações de tempo de resposta ou consumo energético de um cartão inteligente para deduzir bits da chave privada está executando um:',
      options: [
        'Ataque de canal lateral (Side-Channel Attack)',
        'DNS Poisoning',
        'MAC Flooding',
        'Buffer Overflow'
      ],
      explanation: 'Ataques de canal lateral exploram vazamentos físicos ou temporais da implementação.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Explique a diferença entre confidencialidade, integridade, autenticidade e não-repúdio usando AES-GCM, SHA-256 e RSA/ECDSA.',
      strongAnswerHint: 'AES-GCM garante confidencialidade + integridade/autenticidade simétrica; assinatura digital (Hash + chave privada) garante integridade, autenticidade e não-repúdio.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do modo AEAD GCM.',
    'Documentação oficial de X3DH e Double Ratchet.'
  ]
};
