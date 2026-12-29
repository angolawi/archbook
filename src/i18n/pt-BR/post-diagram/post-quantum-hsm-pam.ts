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
    title: 'Política Criptoágil Híbrida PQC (TLS 1.3) & Fluxo PAM JIT (YAML)',
    summary: 'Parâmetros de transição combinando acordo clássico + FIPS 203 (ML-KEM), assinatura FIPS 204 (ML-DSA), HSM PKCS#11 e política PAM.'
  },
  quiz: {
    'pqc-fgv-1': {
      question: 'Um banco central planeja proteger comunicações interbancárias cujos dados precisam permanecer sigilosos por 25 anos contra adversários que já capturam tráfego criptografado hoje para decifração futura (Harvest Now, Decrypt Later). Considerando os padrões publicados pelo NIST em 2024, qual algoritmo deve ser priorizado para o encapsulamento/acordo de chaves resistente a computadores quânticos?',
      options: [
        'AES-128 no modo ECB',
        'FIPS 203 (ML-KEM), derivado do CRYSTALS-Kyber, preferencialmente em modo híbrido com ECDHE',
        'SHA-1 com sal de 16 bits',
        'RSA-4096 com padding PKCS#1 v1.5',
        'RC4 com chave de 256 bits'
      ],
      explanation: 'O NIST FIPS 203 (ML-KEM) é o padrão pós-quântico para encapsulamento de chaves (KEM), substituindo ECDH/RSA-KEM vulneráveis a Shor.'
    },
    'pqc-fgv-2': {
      question: 'Durante a avaliação de impacto da computação quântica sobre o inventário criptográfico (CBOM) de uma instituição financeira, um auditor analisa dois sistemas: o Sistema A usa ECDSA P-256 para assinatura de transações e o Sistema B usa AES-256-GCM para cifrar backups. À luz dos algoritmos de Shor e Grover, é correto concluir que:',
      options: [
        'O Sistema A permanece totalmente imune, enquanto o Sistema B é quebrado em tempo polinomial pelo algoritmo de Shor',
        'O Sistema A (ECDSA) é quebrado em tempo polinomial pelo algoritmo de Shor, enquanto o Sistema B (AES-256) sofre redução quadrática pelo algoritmo de Grover, mantendo 128 bits de segurança efetiva',
        'Ambos os sistemas são quebrados em tempo polinomial pelo algoritmo de Grover',
        'Nenhum dos sistemas é afetado por computadores quânticos',
        'A solução para o Sistema A é dobrar a chave ECDSA para 512 bits'
      ],
      explanation: 'Shor quebra assimétrica clássica (RSA/ECC); Grover reduz quadraticamente a força do simétrico (AES-256 -> 128 bits efetivos, ainda seguro).'
    },
    'pqc-fgv-3': {
      question: 'Ao especificar um HSM (Hardware Security Module) certificado em FIPS 140-3 Nível 3 para custódia das chaves mestras do Pix/SPB, o requisito arquitetural essencial que garante que nenhuma aplicação ou administrador de sistema operacional consiga copiar a chave privada do disco ou da RAM do servidor é:',
      options: [
        'Exportar a chave privada em Base64 para variáveis de ambiente na inicialização do pod',
        'Gerar a chave internamente no HSM com atributo não-exportável (CKA_EXTRACTABLE=FALSE), executando assinaturas dentro da fronteira física tamper-responsive',
        'Armazenar a chave privada em um bucket S3 público com criptografia SSE-S3',
        'Utilizar o protocolo Telnet para enviar a chave às aplicações',
        'Desabilitar o gerador de números aleatórios em hardware (TRNG)'
      ],
      explanation: 'HSMs certificados mantêm chaves não-exportáveis dentro de fronteira física resistente a violação com zeroização.'
    },
    'pqc-fgv-4': {
      question: 'Uma equipe de infraestrutura utilizava uma única conta "root" compartilhada via planilha criptografada para administrar 40 servidores Linux críticos. Após um incidente de alteração não rastreada, a auditoria recomendou implantar uma solução PAM (Privileged Access Management). Qual fluxo reflete corretamente a operação segura de um PAM?',
      options: [
        'O operador consulta a senha em texto claro no cofre e faz login direto via SSH sem proxy',
        'O operador autentica com MFA, solicita acesso temporário (JIT), conecta via proxy PAM que injeta a credencial sem revelá-la, tem a sessão gravada e a senha é rotacionada automaticamente ao término',
        'O PAM desabilita o MFA para agilizar atendimentos emergenciais',
        'Todos os desenvolvedores recebem privilégio permanente de Domain Admin',
        'O PAM substitui o algoritmo AES-GCM por 3DES'
      ],
      explanation: 'PAM aplica Zero Standing Privileges (JIT), MFA, proxy sem revelar senha, gravação e rotação automática.'
    },
    'pqc-fgv-5': {
      question: 'Na escolha entre os padrões NIST de assinatura digital pós-quântica FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA), qual justificativa técnica fundamenta a adoção do SLH-DSA como alternativa conservadora em casos específicos (como raiz de confiança de firmware)?',
      options: [
        'O SLH-DSA gera assinaturas menores de apenas 32 bytes e é o mais rápido de todos',
        'O SLH-DSA é stateless e baseia sua segurança exclusivamente em funções hash criptográficas, não dependendo da dureza matemática de reticulados',
        'O SLH-DSA utiliza curvas elípticas P-256 resistentes a Shor',
        'O SLH-DSA exige controle estrito de estado (stateful) por contador em NVRAM',
        'O SLH-DSA substitui o protocolo SNMPv3'
      ],
      explanation: 'SLH-DSA (SPHINCS+) é stateless e depende apenas de propriedades de funções hash.'
    },
    'pqc-ceb-1': {
      question: '[CEBRASPE] O algoritmo quântico de Shor compromete em tempo polinomial a segurança de esquemas baseados em fatoração de inteiros e logaritmo discreto, incluindo RSA, Diffie-Hellman e ECDSA.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Shor resolve eficientemente fatoração e logaritmo discreto (clássico e em curvas elípticas).'
    },
    'pqc-ceb-2': {
      question: '[CEBRASPE] O impacto do algoritmo de Grover sobre cifras simétricas torna o AES-256 completamente quebrado em tempo polinomial, razão pela qual o NIST publicou o FIPS 203 para substituí-lo.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Grover oferece aceleração quadrática; AES-256 mantém 128 bits efetivos. FIPS 203 substitui troca de chaves assimétricas.'
    },
    'pqc-ceb-3': {
      question: '[CEBRASPE] A ameaça conhecida como Harvest Now, Decrypt Later (HNDL) justifica iniciar a migração para troca de chaves pós-quântica mesmo antes da existência de computadores quânticos de larga escala.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Dados sensíveis interceptados hoje podem ser armazenados e decifrados futuramente.'
    },
    'pqc-ceb-4': {
      question: '[CEBRASPE] O padrão NIST FIPS 203 (ML-KEM) destina-se exclusivamente à geração de assinaturas digitais, enquanto o FIPS 204 (ML-DSA) realiza encapsulamento de chaves.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. As funções estão invertidas: ML-KEM é encapsulamento de chaves; ML-DSA é assinatura digital.'
    },
    'pqc-ceb-5': {
      question: '[CEBRASPE] O padrão NIST FIPS 205 (SLH-DSA) implementa assinatura digital sem estado (stateless) baseada em funções hash.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Diferente de LMS/XMSS (stateful), o SLH-DSA é stateless.'
    },
    'pqc-ceb-6': {
      question: '[CEBRASPE] A criptoagilidade pressupõe manter os algoritmos criptográficos codificados diretamente (hardcoded) na lógica de negócio para evitar alterações não autorizadas.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Criptoagilidade é exatamente a capacidade de substituir algoritmos e parâmetros com mínimo impacto no código.'
    },
    'pqc-ceb-7': {
      question: '[CEBRASPE] Em um HSM certificado em FIPS 140-3 com proteção tamper-responsive, a detecção de violação física da carcaça desencadeia o apagamento automático (zeroização) das chaves armazenadas.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. A zeroização imediata impede extração de chaves via acesso físico.'
    },
    'pqc-ceb-8': {
      question: '[CEBRASPE] As assinaturas digitais geradas pelos padrões pós-quânticos ML-DSA e SLH-DSA possuem exatamente o mesmo tamanho em bytes que as assinaturas ECDSA P-256 (64 bytes).',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Assinaturas PQC são muito maiores (kilobytes no ML-DSA e dezenas de KB no SLH-DSA).'
    },
    'pqc-ceb-9': {
      question: '[CEBRASPE] No modelo de Gestão de Acessos Privilegiados (PAM) baseado em Zero Standing Privileges, permissões administrativas são concedidas apenas sob demanda e por tempo limitado (Just-in-Time).',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Eliminar privilégios permanentes reduz drasticamente a janela de exploração.'
    },
    'pqc-ceb-10': {
      question: '[CEBRASPE] De acordo com boas práticas de gerenciamento de chaves (NIST SP 800-57), uma mesma chave criptográfica deve ser utilizada simultaneamente para assinatura digital e para cifragem de dados em repouso, reduzindo o número de chaves no HSM.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O princípio de separação de uso (key separation) exige chaves distintas para funções distintas.'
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
