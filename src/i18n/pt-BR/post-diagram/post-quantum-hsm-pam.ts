import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "ML-DSA (FIPS 204) vs SLH-DSA (FIPS 205)",
      "strengths": "ML-DSA tem assinaturas menores e maior velocidade; SLH-DSA depende apenas de hashes (stateless).",
      "weaknesses": "SLH-DSA gera assinaturas maiores e é mais lento.",
      "bestFor": "ML-DSA como padrão geral (PKI/TLS) e SLH-DSA para firmware/assinaturas conservadoras."
    },
    {
      "approach": "HSM Dedicado On-Premises vs Cloud HSM",
      "strengths": "On-premises dá controle físico absoluto; Cloud HSM oferece elasticidade.",
      "weaknesses": "On-premises exige quórum presencial; Cloud HSM depende do provedor.",
      "bestFor": "On-premises em ACs Raiz/core bancário (Pix/SPB); Cloud HSM em workloads nativos de nuvem."
    }
  ],
  "failureModes": [
    {
      "name": "Ausência de Criptoagilidade em Legados",
      "symptom": "Algoritmos hardcoded travam a migração para PQC.",
      "mitigation": "Abstrair primitivas criptográficas e manter CBOM atualizado."
    },
    {
      "name": "Conta Break-Glass Fora do PAM",
      "symptom": "Conta emergencial com senha fixa contorna o cofre.",
      "mitigation": "Armazenar em cofre físico/PAM com alerta imediato no SIEM."
    }
  ],
  "codeExample": {
    "title": "Política Criptoágil Híbrida PQC (TLS 1.3) & Fluxo PAM JIT (YAML)",
    "summary": "Parâmetros de transição combinando acordo clássico + FIPS 203 (ML-KEM), assinatura FIPS 204 (ML-DSA), HSM PKCS#11 e política PAM."
  },
  "quiz": {
    "pqc-fgv-1": {
      "question": "Um banco central planeja proteger comunicações interbancárias cujos dados precisam permanecer sigilosos por 25 anos contra adversários que já capturam tráfego criptografado hoje para decifração futura (Harvest Now, Decrypt Later). Considerando os padrões publicados pelo NIST em 2024, qual algoritmo deve ser priorizado para o encapsulamento/acordo de chaves resistente a computadores quânticos?",
      "options": [
        "AES-128 no modo ECB",
        "FIPS 203 (ML-KEM), derivado do CRYSTALS-Kyber, preferencialmente em modo híbrido com ECDHE",
        "SHA-1 com sal de 16 bits",
        "RSA-4096 com padding PKCS#1 v1.5",
        "RC4 com chave de 256 bits"
      ],
      "explanation": "O NIST FIPS 203 (ML-KEM) é o padrão pós-quântico para encapsulamento de chaves (KEM), substituindo ECDH/RSA-KEM vulneráveis ao algoritmo de Shor."
    },
    "pqc-fgv-2": {
      "question": "Durante a avaliação de impacto da computação quântica sobre o inventário criptográfico (CBOM) de uma instituição financeira, um auditor analisa dois sistemas: o Sistema A usa ECDSA P-256 para assinatura de transações e o Sistema B usa AES-256-GCM para cifrar backups. À luz dos algoritmos de Shor e Grover, é correto concluir que:",
      "options": [
        "O Sistema A permanece totalmente imune, enquanto o Sistema B é quebrado em tempo polinomial pelo algoritmo de Shor",
        "A solução para o Sistema A é dobrar a chave ECDSA para 512 bits",
        "Ambos os sistemas são quebrados em tempo polinomial pelo algoritmo de Grover",
        "Nenhum dos sistemas é afetado por computadores quânticos",
        "O Sistema A (ECDSA) é quebrado em tempo polinomial pelo algoritmo de Shor, enquanto o Sistema B (AES-256) sofre redução quadrática pelo algoritmo de Grover, mantendo 128 bits de segurança efetiva"
      ],
      "explanation": "Shor quebra toda criptografia assimétrica clássica (RSA/ECC) independentemente de dobrar a chave; Grover apenas reduz pela metade os bits efetivos do simétrico (AES-256 -> 128 bits efetivos, ainda seguro)."
    },
    "pqc-fgv-3": {
      "question": "Ao especificar um HSM (Hardware Security Module) certificado em FIPS 140-3 Nível 3 para custódia das chaves mestras do Pix/SPB, o requisito arquitetural essencial que garante que nenhuma aplicação ou administrador de sistema operacional consiga copiar a chave privada do disco ou da RAM do servidor é:",
      "options": [
        "Gerar a chave internamente no HSM com atributo não-exportável (CKA_EXTRACTABLE=FALSE), executando assinaturas dentro da fronteira física tamper-responsive",
        "Exportar a chave privada em Base64 para variáveis de ambiente na inicialização do pod",
        "Armazenar a chave privada em um bucket S3 público com criptografia SSE-S3",
        "Utilizar o protocolo Telnet para enviar a chave às aplicações",
        "Desabilitar o gerador de números aleatórios em hardware (TRNG)"
      ],
      "explanation": "HSMs certificados mantêm chaves não-exportáveis dentro de fronteira física resistente a violação (com zeroização automática em tentativa de abertura)."
    },
    "pqc-fgv-4": {
      "question": "Uma equipe de infraestrutura utilizava uma única conta 'root' compartilhada via planilha criptografada para administrar 40 servidores Linux críticos. Após um incidente de alteração não rastreada, a auditoria recomendou implantar uma solução PAM (Privileged Access Management). Qual fluxo reflete corretamente a operação segura de um PAM?",
      "options": [
        "O operador consulta a senha em texto claro no cofre e faz login direto via SSH sem proxy",
        "O PAM desabilita o MFA para agilizar atendimentos emergenciais",
        "O operador autentica com MFA, solicita acesso temporário (JIT), conecta via proxy PAM que injeta a credencial sem revelá-la, tem a sessão gravada e a senha é rotacionada automaticamente ao término",
        "Todos os desenvolvedores recebem privilégio permanente de Domain Admin",
        "O PAM substitui o algoritmo AES-GCM por 3DES"
      ],
      "explanation": "PAM aplica Zero Standing Privileges (JIT), MFA, ocultação de credencial via proxy, gravação integral de sessão e rotação automática pós-uso."
    },
    "pqc-fgv-5": {
      "question": "Na escolha entre os padrões NIST de assinatura digital pós-quântica FIPS 204 (ML-DSA) e FIPS 205 (SLH-DSA), qual justificativa técnica fundamenta a adoção do SLH-DSA como alternativa conservadora em casos específicos (como raiz de confiança de firmware)?",
      "options": [
        "O SLH-DSA gera assinaturas menores de apenas 32 bytes e é o mais rápido de todos",
        "O SLH-DSA exige controle estrito de estado (stateful) por contador em NVRAM",
        "O SLH-DSA utiliza curvas elípticas P-256 resistentes a Shor",
        "O SLH-DSA é stateless e baseia sua segurança exclusivamente em funções hash criptográficas, não dependendo da dureza matemática de reticulados",
        "O SLH-DSA substitui o protocolo SNMPv3"
      ],
      "explanation": "SLH-DSA (SPHINCS+) é stateless e depende apenas de propriedades de funções hash, servindo como plano B caso reticulados sofram avanços criptoanalíticos futuros."
    },
    "pqc-ceb-1": {
      "question": "[CEBRASPE] O algoritmo quântico de Shor compromete em tempo polinomial a segurança de esquemas baseados em fatoração de inteiros e logaritmo discreto, incluindo RSA, Diffie-Hellman e ECDSA.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. O algoritmo de Shor resolve eficientemente tanto fatoração quanto logaritmo discreto (clássico e em curvas elípticas)."
    },
    "pqc-ceb-2": {
      "question": "[CEBRASPE] O impacto do algoritmo de Grover sobre cifras simétricas torna o AES-256 completamente quebrado em tempo polinomial, razão pela qual o NIST publicou o FIPS 203 para substituí-lo.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Grover oferece aceleração quadrática (não exponencial/polinomial); AES-256 mantém 128 bits efetivos e segue seguro. O FIPS 203 (ML-KEM) substitui troca de chaves assimétricas."
    },
    "pqc-ceb-3": {
      "question": "[CEBRASPE] A ameaça conhecida como Harvest Now, Decrypt Later (HNDL) justifica iniciar a migração para troca de chaves pós-quântica mesmo antes da existência de computadores quânticos de larga escala.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Dados sensíveis interceptados hoje podem ser armazenados por adversários e decifrados futuramente quando CRQCs estiverem disponíveis."
    },
    "pqc-ceb-4": {
      "question": "[CEBRASPE] O padrão NIST FIPS 203 (ML-KEM) destina-se exclusivamente à geração de assinaturas digitais, enquanto o FIPS 204 (ML-DSA) realiza encapsulamento de chaves.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. As funções estão invertidas: ML-KEM (FIPS 203) é encapsulamento de chaves; ML-DSA (FIPS 204) é assinatura digital."
    },
    "pqc-ceb-5": {
      "question": "[CEBRASPE] O padrão NIST FIPS 205 (SLH-DSA) implementa assinatura digital sem estado (stateless) baseada em funções hash.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Diferentemente de LMS/XMSS (stateful, SP 800-208), o SLH-DSA (SPHINCS+) é stateless."
    },
    "pqc-ceb-6": {
      "question": "[CEBRASPE] A criptoagilidade pressupõe manter os algoritmos criptográficos codificados diretamente (hardcoded) na lógica de negócio para evitar alterações não autorizadas.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Criptoagilidade é exatamente a capacidade de substituir algoritmos, parâmetros e chaves com mínimo impacto no código da aplicação."
    },
    "pqc-ceb-7": {
      "question": "[CEBRASPE] Em um HSM certificado em FIPS 140-3 com proteção tamper-responsive, a detecção de violação física da carcaça desencadeia o apagamento automático (zeroização) das chaves armazenadas.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. A zeroização imediata impede que um atacante extraia chaves via acesso físico ao hardware."
    },
    "pqc-ceb-8": {
      "question": "[CEBRASPE] As assinaturas digitais geradas pelos padrões pós-quânticos ML-DSA e SLH-DSA possuem exatamente o mesmo tamanho em bytes que as assinaturas ECDSA P-256 (64 bytes).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Assinaturas PQC são ordens de grandeza maiores (kilobytes no ML-DSA e dezenas de KB no SLH-DSA), exigindo atenção a MTU/buffers."
    },
    "pqc-ceb-9": {
      "question": "[CEBRASPE] No modelo de Gestão de Acessos Privilegiados (PAM) baseado em Zero Standing Privileges, permissões administrativas são concedidas apenas sob demanda e por tempo limitado (Just-in-Time).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Eliminar privilégios permanentes reduz drasticamente a janela de exploração em caso de comprometimento de conta."
    },
    "pqc-ceb-10": {
      "question": "[CEBRASPE] De acordo com boas práticas de gerenciamento de chaves (NIST SP 800-57), uma mesma chave criptográfica deve ser utilizada simultaneamente para assinatura digital e para cifragem de dados em repouso, reduzindo o número de chaves no HSM.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O princípio de separação de uso (key separation) exige chaves distintas para funções distintas (assinatura ≠ cifragem)."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Como planejar a transição para criptografia pós-quântica em um sistema de pagamentos críticos que utiliza HSMs e TLS mútuo?",
      "strongAnswerHint": "Criar CBOM, priorizar fluxos HNDL, exigir roadmap PQC (ML-KEM/ML-DSA) dos fornecedores de HSM/PKI, adotar modo híbrido (X25519+ML-KEM) no TLS 1.3 e validar tamanho de certificados/MTU."
    }
  ],
  "furtherReadingNotes": [
    "Página oficial dos padrões PQC ML-KEM, ML-DSA e SLH-DSA."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolvem (PQC, HSM e PAM)",
      "summary": "Enquanto a Criptografia Pós-Quântica (PQC) protege o sigilo e a autenticidade contra computadores quânticos criptograficamente relevantes (CRQCs), o HSM garante a custódia física inviolável das chaves criptográficas e o PAM elimina o abuso de credenciais administrativas de alto privilégio.",
      "keyPoints": [
        "Problema quântico (HNDL — Harvest Now, Decrypt Later): adversários já interceptam e armazenam tráfego cifrado hoje (ex.: conexões TLS/IPsec com sigilo de 10–30 anos) para decifrá-lo assim que um CRQC estiver disponível.",
        "Problema de custódia de chaves: chaves privadas armazenadas em disco ou memória comum do servidor podem ser extraídas por malware, dump de memória ou acesso root indevido; o HSM isola geração e uso em hardware certificado.",
        "Problema de privilégios permanentes (Standing Privileges): contas root, Domain Admin e DBA com senhas estáticas ou compartilhadas são o principal vetor de movimento lateral e ransomware; o PAM impõe acesso Just-in-Time (JIT) sem expor a senha."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: Shor, Grover, FIPS 203/204/205, HSM & PAM",
      "summary": "Domínio dos mecanismos matemáticos quânticos, dos 3 padrões PQC publicados pelo NIST em agosto de 2024, do ciclo de vida em HSM e do fluxo proxy do PAM.",
      "keyPoints": [
        "Algoritmo de Shor (1994): resolve fatoração de inteiros e logaritmo discreto (clássico e em curvas elípticas) em tempo polinomial usando Transformada Quântica de Fourier (QFT) -> QUEBRA completamente RSA, DSA, DH, ECDH e ECDSA/Ed25519.",
        "Algoritmo de Grover (1996): busca em espaço não estruturado em O(√N), reduzindo pela metade os bits de segurança efetiva de cifras simétricas e hashes -> AES-128 cai para 64 bits efetivos (inseguro), mas AES-256 mantém 128 bits efetivos (seguro!); SHA-256 mantém 128 bits contra pré-imagem (recomenda-se SHA-384/SHA-512).",
        "FIPS 203 — ML-KEM (Module-Lattice-Based Key-Encapsulation Mechanism, antigo CRYSTALS-Kyber): baseado em Module Learning With Errors (MLWE). Passo a passo: (1) Geração de par (ek, dk); (2) Encapsulamento: remetente usa chave pública ek para gerar segredo compartilhado K e ciphertext c; (3) Decapsulamento: destinatário usa chave privada dk sobre c e recupera o mesmo K. Variantes: ML-KEM-512 (Nível 1), ML-KEM-768 (Nível 3 — padrão recomendado) e ML-KEM-1024 (Nível 5).",
        "FIPS 204 — ML-DSA (Module-Lattice-Based Digital Signature Algorithm, antigo CRYSTALS-Dilithium): assinatura digital principal baseada em reticulados (Fiat-Shamir with Aborts). Variantes: ML-DSA-44 (Nível 2), ML-DSA-65 (Nível 3) e ML-DSA-87 (Nível 5).",
        "FIPS 205 — SLH-DSA (Stateless Hash-Based Digital Signature Algorithm, antigo SPHINCS+): assinatura digital sem estado (stateless) baseada exclusivamente em funções hash (FORS + WOTS+ + Merkle hypertrees). Serve como alternativa conservadora caso avanços matemáticos enfraqueçam reticulados.",
        "HSM (Hardware Security Module — FIPS 140-2 / FIPS 140-3): gera chaves internamente via TRNG (True Random Number Generator) certificado; protege contra adulteração física (tamper-evident, tamper-resistant e tamper-responsive com zeroização imediata da memória segura); expõe operações criptográficas via PKCS#11, KMIP, JCE ou REST sem jamais exportar a chave privada em texto claro. Backup seguro usa split-knowledge / quórum M-de-N (ex.: 3 de 5 smartcards).",
        "Ciclo de Vida de Chaves (NIST SP 800-57): Geração -> Distribuição/Registro -> Armazenamento -> Uso (com separação de papéis: chave de assinatura ≠ chave de cifragem) -> Rotação (cryptoperiod) -> Arquivamento -> Revogação / Destruição (zeroização).",
        "PAM (Privileged Access Management): (1) Descoberta e onboarding de contas privilegiadas no Cofre; (2) Operador autentica com MFA resistente a phishing (FIDO2) e solicita checkout JIT por tempo limitado; (3) Proxy PAM estabelece sessão SSH/RDP/Web com o alvo injetando a credencial sem revelá-la ao operador; (4) Sessão gravada em vídeo/keystrokes e encaminhada ao SIEM; (5) Check-in dispara rotação automática da senha no alvo."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'O algoritmo quântico de Grover quebra o RSA-2048 em tempo polinomial e exige a substituição imediata do AES-256 por ML-KEM.' -> ERRADO! Quem quebra RSA/ECC em tempo polinomial é SHOR; Grover reduz quadraticamente a busca em cifras simétricas (mitigável dobrando a chave para AES-256), e ML-KEM substitui troca de chaves assimétricas (ECDH/RSA), não cifras simétricas em bloco.",
        "INVERTIDA DE BANCA: 'O padrão NIST FIPS 205 (SLH-DSA) requer que o assinante mantenha um contador estrito de estado (stateful) sob risco de perda total da chave privada se um estado for reutilizado.' -> ERRADO! Quem é stateful (exige controle rigoroso de estado) são LMS/XMSS (NIST SP 800-208); o FIPS 205 (SLH-DSA / SPHINCS+) é explicitamente STATELESS (sem estado).",
        "INVERTIDA DE BANCA: 'Em uma integração padrão com HSM, a aplicação solicita a chave privada ao HSM por TLS, carrega-a em memória RAM local para assinar transações de alto volume e depois a descarta.' -> ERRADO! A chave privada NUNCA sai do HSM em texto claro; a aplicação envia apenas o digest/hash ou payload para o HSM executar a operação criptográfica internamente."
      ]
    },
    {
      "title": "3. Limitações, Desafios de Migração & Contramedidas",
      "summary": "A transição para PQC e a operação de HSMs/PAM impõem desafios de tamanho de payload, compatibilidade legada e governança de contas emergenciais.",
      "keyPoints": [
        "Overhead de PQC: chaves públicas e assinaturas PQC são significativamente maiores que ECC (ex.: assinatura ECDSA P-256 tem 64 bytes; ML-DSA-65 tem ~3.309 bytes; SLH-DSA pode chegar a ~17–49 KB), podendo causar fragmentação de pacotes no handshake TLS/QUIC e exigir ajuste de buffers e MTU.",
        "Planejamento de Migração PQC (Criptoagilidade): (1) Inventário criptográfico (CBOM — Cryptographic Bill of Materials) identificando algoritmos hardcoded; (2) Priorização por exposição HNDL e criticidade; (3) Adoção de esquemas híbridos na transição (ex.: X25519 + ML-KEM-768 no TLS 1.3), mantendo segurança tanto clássica quanto pós-quântica.",
        "Limitações de PAM: contas de serviço hardcoded em scripts/CI-CD e contas de emergência (Break-Glass) fora do cofre anulam o controle. Contramedida: migrar contas de serviço para segredos dinâmicos/OIDC e guardar Break-Glass com alerta imediato no SIEM."
      ]
    }
  ]
};
