import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Aquisição Lógica vs Aquisição Física (Bit-Stream)",
      "strengths": "Física copia espaço não alocado; lógica é rápida e viável em nuvem/SaaS.",
      "weaknesses": "Física gera imagens enormes; inviável em storage multi-tenant.",
      "bestFor": "Física em discos locais; lógica/snapshot em nuvem e mobile bloqueado."
    },
    {
      "approach": "Sanitização Clear vs Purge (NIST 800-88 r1)",
      "strengths": "Clear é rápido em HDDs; Purge (Crypto-Erase) garante eliminação em SSDs.",
      "weaknesses": "Clear em SSD não atinge blocos remapeados por wear leveling.",
      "bestFor": "Purge ou Destroy para descarte de mídias com dados sensíveis."
    }
  ],
  "failureModes": [
    {
      "name": "Montar Disco Evidência em Modo Leitura-Escrita",
      "symptom": "SO altera timestamps e invalida o hash original da evidência.",
      "mitigation": "Sempre usar write-blocker físico ou montagem ro,noexec,noload."
    }
  ],
  "codeExample": {
    "title": "Aquisição Forense Bit-a-Bit, Montagem Somente Leitura & Purge NVMe (Bash)",
    "summary": "Comandos essenciais de preservação de integridade, análise em cópia `ro` e sanitização NIST SP 800-88 r1."
  },
  "quiz": {
    "for-fgv-1": {
      "question": "Ao responder a uma intrusão em um servidor Linux em execução suspeito de abrigar um malware residente em memória RAM e conexões C2 ativas, o perito precisa definir a ordem de coleta seguindo a ordem de volatilidade (RFC 3227 / NIST SP 800-86). Qual sequência está correta?",
      "options": [
        "Desligar o servidor da tomada -> clonar o disco -> coletar backups",
        "Formatar a partição `/tmp` -> reiniciar o kernel -> gerar hash SHA-256",
        "Coletar memória RAM e estado de rede/processos ativos antes de desligar ou adquirir o disco rígido",
        "Executar antivírus com remoção automática no disco original antes de gerar imagem",
        "Montar o disco original em modo leitura-escrita para copiar os logs"
      ],
      "explanation": "Memória RAM, tabelas de rede e processos ativos são voláteis e desaparecem com o desligamento, devendo ser coletados antes do disco."
    },
    "for-fgv-2": {
      "question": "Uma instituição pública substituirá 200 notebooks equipados com SSDs NVMe que armazenavam dados pessoais sensíveis de cidadãos. Para garantir que nenhum dado residual possa ser recuperado nos blocos remapeados pelo wear leveling antes da doação dos equipamentos, o NIST SP 800-88 r1 recomenda aplicar o método:",
      "options": [
        "Clear (formatação rápida do sistema de arquivos apenas)",
        "Purge (como Cryptographic Erase / ATA Secure Erase), que invalida todos os blocos físicos e áreas sobressalentes do SSD",
        "Exclusão simples dos arquivos para a Lixeira",
        "Desfragmentação do sistema de arquivos NTFS",
        "Compactação em arquivo ZIP com senha"
      ],
      "explanation": "Em SSDs, o wear leveling impede que sobrescrita lógica simples (Clear) alcance todos os blocos físicos; exige-se Purge (Crypto-Erase/Secure Erase) ou Destroy."
    },
    "for-fgv-3": {
      "question": "Durante a análise pericial de uma imagem de disco Windows formatada em NTFS, o perito precisa recuperar arquivos apagados recentemente e verificar os timestamps MACB (Modified, Accessed, Created, MFT Modified). A estrutura central do NTFS onde esses metadados residem denomina-se:",
      "options": [
        "MFT (Master File Table)",
        "Tabela ARP",
        "Superbloco FAT12",
        "MIB-II",
        "Tabela de Roteamento OSPF"
      ],
      "explanation": "No NTFS, todo arquivo e diretório possui registro na MFT; no Linux (EXT3/EXT4/XFS), os metadados ficam nos inodes."
    },
    "for-fgv-4": {
      "question": "Em um ambiente de nuvem pública (AWS/Azure/GCP), um atacante excluiu arquivos críticos de um volume anexado a uma VM e também apagou objetos em um bucket de armazenamento. Quais recursos nativos de nuvem viabilizam a recuperação forense e a preservação de evidências?",
      "options": [
        "Execução de `rm -rf` no volume montado",
        "Desativação de todas as contas IAM",
        "Troca do protocolo HTTP por FTP em texto claro",
        "Reinicialização forçada do hipervisor físico pelo cliente",
        "Snapshots de volumes (EBS/Managed Disks), versionamento/Object Lock em object storage (S3/Blob/GCS) e logs imutáveis (CloudTrail/Activity Log)"
      ],
      "explanation": "Snapshots, versionamento com Object Lock e trilhas de auditoria nativas permitem preservar e recuperar dados em nuvem."
    },
    "for-fgv-5": {
      "question": "Na investigação de um vazamento de dados, o perito suspeita que um colaborador exfiltrou uma planilha confidencial ocultando-a dentro dos bits menos significativos (LSB) de fotografias aparentemente comuns postadas em um fórum público. A técnica empregada pelo suspeito e a disciplina usada para localizar as postagens abertas são, respectivamente:",
      "options": [
        "Criptografia simétrica AES-GCM e DAST",
        "Kerberoasting e PAM",
        "Buffer Overflow e SAST",
        "Esteganografia e OSINT (Open Source Intelligence)",
        "VLAN Hopping e NAT"
      ],
      "explanation": "Ocultar a existência de dados dentro de arquivos portadores (como LSB em imagens) é Esteganografia; coletar fontes públicas é OSINT."
    },
    "for-ceb-1": {
      "question": "[CEBRASPE] Segundo o NIST SP 800-86, o processo forense compreende quatro fases principais: Coleta, Exame, Análise e Relatório.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Essas são as quatro fases estruturadas no NIST SP 800-86."
    },
    "for-ceb-2": {
      "question": "[CEBRASPE] A preservação da cadeia de custódia exige o uso de bloqueadores de escrita (write-blockers) na aquisição de mídias e a geração de hashes criptográficos para comprovar que a evidência não foi adulterada.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Write-blocker impede alteração na mídia original e o hash SHA-256 comprova integridade."
    },
    "for-ceb-3": {
      "question": "[CEBRASPE] Ao apreender um smartphone corporativo ligado em operação forense (NIST SP 800-101 r1), deve-se mantê-lo conectado à rede celular e Wi-Fi para facilitar atualizações automáticas do sistema.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O dispositivo deve ser imediatamente isolado da rede (modo avião / bolsa de Faraday) para evitar comandos de remote wipe."
    },
    "for-ceb-4": {
      "question": "[CEBRASPE] O sistema de arquivos exFAT foi projetado para superar o limite máximo de tamanho de arquivo de 4 GB do FAT32 em mídias flash, mantendo estrutura leve sem journaling nativo.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. exFAT suporta arquivos muito maiores que 4 GB sem a sobrecarga de journaling do NTFS."
    },
    "for-ceb-5": {
      "question": "[CEBRASPE] Quando um arquivo é excluído normalmente pelo usuário em sistemas NTFS ou EXT4, seus blocos de dados no disco são imediatamente sobrescritos com zeros pelo sistema operacional.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O SO apenas marca o registro na MFT/inode e os blocos como livres; o conteúdo permanece recuperável (ex.: via file carving) até ser sobrescrito."
    },
    "for-ceb-6": {
      "question": "[CEBRASPE] Nos sistemas móveis modernos Android e iOS, todos os aplicativos instalados executam no mesmo espaço de memória compartilhado sem sandboxing, permitindo leitura direta de dados de outros apps.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Android e iOS empregam sandboxing rigoroso por aplicativo (além de criptografia por arquivo/classe e TEE) para isolar dados entre apps."
    },
    "for-ceb-7": {
      "question": "[CEBRASPE] No Linux, os sistemas de arquivos EXT3, EXT4 e XFS utilizam journaling para aumentar a consistência de metadados após falhas de energia ou desligamentos abruptos.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. EXT3, EXT4 e XFS possuem suporte nativo a journaling."
    },
    "for-ceb-8": {
      "question": "[CEBRASPE] A técnica de File Carving recupera arquivos exclusivamente a partir das entradas intactas da tabela MFT do NTFS, falhando caso os metadados de diretório tenham sido sobrescritos.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. File Carving busca assinaturas de cabeçalho e rodapé (magic bytes, como FF D8 em JPEG) diretamente no espaço não alocado, funcionando mesmo sem metadados da MFT."
    },
    "for-ceb-9": {
      "question": "[CEBRASPE] A esteganografia tem como objetivo tornar o conteúdo da mensagem matematicamente ilegível sem alterar a visibilidade de que existe uma transmissão cifrada ocorrendo.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Tornar ilegível é papel da criptografia; a esteganografia oculta a própria existência da mensagem dentro de outro portador."
    },
    "for-ceb-10": {
      "question": "[CEBRASPE] No NIST SP 800-88 r1, o método `Destroy` inviabiliza a reutilização física da mídia de armazenamento, sendo indicado quando o equipamento não voltará a operar.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Destroy (trituração, incineração, desintegração) destrói fisicamente a mídia."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Um colaborador apagou arquivos em uma instância Linux EXT4 na AWS e desligou a VM. Como conduzir a recuperação preservando a cadeia de custódia?",
      "strongAnswerHint": "Criar snapshot do volume EBS (preservando original imutável), gerar hash, anexar cópia em instância forense em modo somente leitura, aplicar file carving/debugfs no espaço não alocado e verificar versionamento S3/backups."
    }
  ],
  "furtherReadingNotes": [
    "Referência base para coleta, exame, análise e relatório forense.",
    "Métodos Clear, Purge e Destroy."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "A Forense Digital e a Preservação da Cadeia de Custódia resolvem o problema de coletar, examinar e apresentar vestígios digitais altamente voláteis e facilmente alteráveis com rigor científico e rastreabilidade jurídica, garantindo que a prova não seja contestada ou anulada.",
      "keyPoints": [
        "Princípio de Locard aplicado ao meio digital: toda interação deixa rastros em memória, registros, metadados de arquivos ou logs de rede/nuvem, mas qualquer leitura descuidada pode sobrescrever timestamps ou destruir evidências.",
        "Cadeia de Custódia (CPP Arts. 158-A a 158-F & boas práticas periciais): histórico cronológico documentado da evidência desde o reconhecimento/isolamento até o descarte, assegurando autenticidade e integridade via lacres e hashes criptográficos (SHA-256)."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: NIST 800-86, Ordem de Volatilidade, SOs & Sistemas de Arquivos",
      "summary": "Metodologia forense do NIST, arquitetura de sistemas operacionais (Windows, Linux, Android, iOS), metadados de sistemas de arquivos e técnicas de recuperação.",
      "keyPoints": [
        "NIST SP 800-86 — 4 Fases: (1) Coleta (identificar, etiquetar, registrar e adquirir preservando integridade); (2) Exame (extrair dados relevantes mantendo cópia de trabalho bit-a-bit via write-blocker); (3) Análise (correlacionar eventos, timelines MACB e responder às perguntas periciais); (4) Relatório/Laudo (apresentar conclusões objetivas e reproduzíveis).",
        "Ordem de Volatilidade (RFC 3227): coletar sempre do mais volátil para o menos volátil -> (1) Registradores/cache CPU -> (2) Memória RAM, tabelas de roteamento/ARP, processos e conexões ativas -> (3) Arquivos temporários/swap -> (4) Disco rígido/SSD -> (5) Logs remotos e mídias de backup. Jamais desligar da tomada antes da coleta volátil, salvo risco iminente de destruição.",
        "Arquitetura de Sistemas Operacionais: Kernel (gerencia processos/threads, memória virtual/paginação, sistema de arquivos, drivers de E/S) e Middleware (camada intermediária entre SO e aplicações). Windows (NT kernel, Registro HKLM/HKCU, NTFS, ACLs, Event Logs `.evtx`, BitLocker); Linux (monolítico modular, `/proc`, `/etc`, permissões POSIX + ACLs + SELinux, `journald`/`auditd`).",
        "Sistemas Operacionais Móveis (Android & iOS — NIST SP 800-101 r1): isolam aplicativos por sandboxing (UID exclusivo por app no Android; containers restritos no iOS), permissões granulares e criptografia File-Based Encryption (FBE) / Data Protection vinculada a chaves em hardware (TEE/StrongBox no Android; Secure Enclave no iOS). Na apreensão, isolar imediatamente da rede (modo avião / gaiola ou bolsa de Faraday) para impedir comando de remote wipe (limpeza remota).",
        "Sistemas de Arquivos (Organização & Metadados): FAT32 (sem journaling, sem ACLs, arquivo máx. 4 GB); exFAT (sem journaling, suporta arquivos > 4 GB, comum em pendrives/SD); NTFS (baseado na MFT — Master File Table, journaling `$LogFile`, ACLs, EFS e ADS — Alternate Data Streams); EXT3/EXT4 (Linux, usa inodes + superbloco + journaling; EXT4 usa extents); XFS (Linux corporativo/RHEL, alta escalabilidade, alocação dinâmica de inodes e journaling).",
        "Recuperação de Dados (Local e Nuvem): apagar um arquivo marca a entrada na MFT/inode como disponível sem zerar os blocos imediatamente. Técnicas: recuperação por metadados residuais ou File Carving (varredura de blocos não alocados por assinaturas de cabeçalho/rodapé — magic bytes, ex.: `FF D8 FF` para JPEG). Em Nuvem (AWS, Azure, GCP): snapshots de volumes (EBS / Managed Disks / Persistent Disk), versionamento/Object Lock em object storage (S3 / Azure Blob / Cloud Storage), logs imutáveis (CloudTrail / Activity Log) e legal hold.",
        "OSINT, Esteganografia & Sanitização (NIST SP 800-88 r1): OSINT coleta inteligência em fontes abertas; Esteganografia oculta a própria existência da mensagem em portadores (ex.: bits menos significativos — LSB — de imagens/áudio). Sanitização (800-88 r1): Clear (sobrescrita lógica), Purge (ATA Secure Erase / NVMe Format / Crypto-Erase — obrigatório em SSDs por causa do wear leveling) e Destroy (desmagnetização/trituração)."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'Ao chegar a um servidor comprometido em funcionamento, a primeira conduta do perito deve ser desconectar o cabo de energia imediatamente antes de coletar a memória RAM.' -> ERRADO! Desligar abruptamente destrói a memória RAM, conexões ativas, chaves em memória e malwares fileless.",
        "INVERTIDA DE BANCA: 'No NIST SP 800-88 r1, uma única sobrescrita lógica simples (Clear) em unidades SSD garante a eliminação completa de todos os blocos físicos, dispensando o método Purge.' -> ERRADO! Devido ao wear leveling e blocos sobressalentes dos SSDs, sobrescrita lógica pode deixar dados residuais intactos; exige-se Purge (Crypto-Erase / Secure Erase) ou Destroy.",
        "INVERTIDA DE BANCA: 'O sistema de arquivos FAT32 possui suporte nativo a journaling de metadados e listas de controle de acesso (ACLs) granulares por usuário, superando o NTFS nesse aspecto.' -> ERRADO! FAT32 e exFAT não possuem journaling nem ACLs nativas; quem possui MFT, journaling e ACLs é o NTFS."
      ]
    },
    {
      "title": "3. Limitações, Falhas Comuns & Contramedidas",
      "summary": "Erros periciais que comprometem a admissibilidade da prova e falhas em ambientes criptografados.",
      "keyPoints": [
        "Montar disco original em modo leitura-escrita: altera timestamps (ATime) e invalida o hash. Contramedida: usar write-blocker físico e trabalhar sempre sobre cópia verificada por SHA-256.",
        "Criptografia FBE/BitLocker em dispositivos desligados: sem a chave em RAM ou recuperação (TPM/passphrase), a aquisição física resulta apenas em blocos cifrados — reforçando a importância da coleta a quente (live acquisition) quando autorizado."
      ]
    }
  ]
};
