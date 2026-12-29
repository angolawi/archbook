import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'ML-DSA (FIPS 204) vs SLH-DSA (FIPS 205)',
      strengths: 'ML-DSA tem assinaturas menores e maior velocidade; SLH-DSA depende apenas de hashes.',
      weaknesses: 'SLH-DSA gera assinaturas grandes e é mais lento.',
      bestFor: 'ML-DSA como padrão geral e SLH-DSA para firmware/assinaturas conservadoras.'
    },
    {
      approach: 'HSM Dedicado On-Premises vs Cloud HSM',
      strengths: 'On-premises dá controle físico absoluto; Cloud HSM oferece elasticidade.',
      weaknesses: 'On-premises exige quórum presencial; Cloud HSM depende do provedor.',
      bestFor: 'On-premises em ACs Raiz/core bancário; Cloud HSM em workloads nativos de nuvem.'
    }
  ],
  failureModes: [
    {
      name: 'Ausência de Criptoagilidade',
      symptom: 'Algoritmos hardcoded travam a migração para PQC.',
      mitigation: 'Abstrair primitivas criptográficas e manter CBOM atualizado.'
    },
    {
      name: 'Conta Break-Glass Fora do PAM',
      symptom: 'Conta emergencial com senha fixa contorna o cofre.',
      mitigation: 'Armazenar em cofre físico/PAM com alerta imediato no SIEM.'
    }
  ],
  codeExample: {
    title: 'Configuração Híbrida PQC no OpenSSL 3.5+ / TLS 1.3 & Fluxo PAM',
    summary: 'Parâmetros de transição criptoágil combinando acordo clássico e FIPS 203 (ML-KEM) e política PAM JIT.'
  },
  quiz: {
    'pqc-shor-vs-grover': {
      question: 'Qual é a diferença entre o impacto dos algoritmos quânticos de Shor e de Grover sobre a criptografia atual?',
      options: [
        'Shor reduz pela metade a chave do AES, enquanto Grover quebra o RSA',
        'Shor quebra criptografia assimétrica (RSA, ECC, DH) em tempo polinomial, enquanto Grover reduz pela metade a força efetiva de cifras simétricas (mitigável usando AES-256)',
        'Ambos quebram apenas funções hash MD5',
        'Nenhum dos dois afeta a troca de chaves Diffie-Hellman'
      ],
      explanation: 'Shor ataca fatoração/logaritmo discreto; Grover acelera busca exaustiva (mitigado com AES-256).'
    },
    'pqc-fips-standards': {
      question: 'Assinale a correspondência correta entre os padrões pós-quânticos publicados pelo NIST em 2024 e suas finalidades:',
      options: [
        'FIPS 203 (ML-KEM) para encapsulamento de chaves; FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA) para assinatura digital',
        'FIPS 203 para hash simétrico; FIPS 204 para compactação de logs',
        'FIPS 205 para troca de chaves em redes Wi-Fi',
        'Todos os três substituem o AES-256 em cifragem em bloco'
      ],
      explanation: 'ML-KEM (Kyber) é KEM; ML-DSA (Dilithium) e SLH-DSA (SPHINCS+) são assinaturas digitais.'
    },
    'pqc-hndl-threat': {
      question: 'Por que a migração para criptografia pós-quântica já é urgente mesmo antes da existência de computadores quânticos de larga escala?',
      options: [
        'Porque o TLS 1.3 já deixou de funcionar',
        'Devido ao ataque "Harvest Now, Decrypt Later" (HNDL), no qual dados sensíveis capturados hoje podem ser decifrados no futuro',
        'Porque o SHA-256 já foi quebrado por força bruta',
        'Porque HSMs não suportam RSA'
      ],
      explanation: 'Dados com longo requisito de sigilo interceptados hoje ficam expostos no futuro.'
    },
    'pqc-hsm-property': {
      question: 'Qual característica define a segurança fundamental de um HSM (Hardware Security Module) certificado em FIPS 140-3?',
      options: [
        'Armazena chaves privadas em arquivos texto no diretório /etc',
        'Gera e utiliza chaves criptográficas dentro de fronteira física resistente a violação (tamper-responsive), sem expor a chave privada em texto claro',
        'Substitui o firewall de aplicação (WAF)',
        'Dispensa qualquer controle de autenticação para uso'
      ],
      explanation: 'O HSM protege o ciclo de vida das chaves em hardware dedicado com zeroização.'
    },
    'pqc-pam-controls': {
      question: 'Em uma arquitetura PAM (Privileged Access Management), qual prática reduz drasticamente o risco de movimento lateral com credenciais administrativas?',
      options: [
        'Compartilhar a senha de Domain Admin por e-mail criptografado',
        'Cofre com rotação automática, acesso Just-in-Time (JIT), MFA e proxy com gravação de sessão sem revelar a senha ao operador',
        'Desabilitar expiração de senhas de contas de serviço',
        'Conceder privilégio de root permanente a todos os desenvolvedores'
      ],
      explanation: 'PAM aplica menor privilégio, elimina senhas estáticas visíveis e grava sessões.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Como planejar a transição para criptografia pós-quântica em um sistema de pagamentos críticos que utiliza HSMs e TLS mútuo?',
      strongAnswerHint: 'Criar CBOM, priorizar fluxos HNDL, exigir roadmap PQC dos fornecedores de HSM/PKI, adotar modo híbrido e validar tamanho de certificados.'
    }
  ],
  furtherReadingNotes: [
    'Página oficial dos padrões PQC ML-KEM, ML-DSA e SLH-DSA.'
  ]
};
