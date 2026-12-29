import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Aquisição Lógica vs Aquisição Física (Bit-Stream)',
      strengths: 'Física copia espaço não alocado; lógica é rápida e viável em nuvem/SaaS.',
      weaknesses: 'Física gera imagens enormes; inviável em storage multi-tenant.',
      bestFor: 'Física em discos locais; lógica/snapshot em nuvem e mobile bloqueado.'
    },
    {
      approach: 'Sanitização Clear vs Purge (NIST 800-88 r1)',
      strengths: 'Clear é rápido em HDDs; Purge (Crypto-Erase) garante eliminação em SSDs.',
      weaknesses: 'Clear em SSD não atinge blocos remapeados por wear leveling.',
      bestFor: 'Purge ou Destroy para descarte de mídias com dados sensíveis.'
    }
  ],
  failureModes: [
    {
      name: 'Montar Disco Evidência em Modo Leitura-Escrita',
      symptom: 'SO altera timestamps e invalida o hash original da evidência.',
      mitigation: 'Sempre usar write-blocker físico ou montagem ro,noexec,noload.'
    }
  ],
  codeExample: {
    title: 'Aquisição Forense Bit-a-Bit, Montagem Somente Leitura & Purge NVMe (Bash)',
    summary: 'Comandos essenciais de preservação de integridade, análise em cópia ro e sanitização NIST SP 800-88 r1.'
  },
  quiz: {
    'for-fgv-1': {
      question: 'Ao responder a uma intrusão em um servidor Linux em execução suspeito de abrigar um malware residente em memória RAM e conexões C2 ativas, o perito precisa definir a ordem de coleta seguindo a ordem de volatilidade (RFC 3227 / NIST SP 800-86). Qual sequência está correta?',
      options: [
        'Desligar o servidor da tomada -> clonar o disco -> coletar backups',
        'Coletar memória RAM e estado de rede/processos ativos antes de desligar ou adquirir o disco rígido',
        'Formatar a partição `/tmp` -> reiniciar o kernel -> gerar hash SHA-256',
        'Executar antivírus com remoção automática no disco original antes de gerar imagem',
        'Montar o disco original em modo leitura-escrita para copiar os logs'
      ],
      explanation: 'Memória RAM, tabelas de rede e processos ativos são voláteis e desaparecem com o desligamento.'
    },
    'for-fgv-2': {
      question: 'Uma instituição pública substituirá 200 notebooks equipados com SSDs NVMe que armazenavam dados pessoais sensíveis de cidadãos. Para garantir que nenhum dado residual possa ser recuperado nos blocos remapeados pelo wear leveling antes da doação dos equipamentos, o NIST SP 800-88 r1 recomenda aplicar o método:',
      options: [
        'Clear (formatação rápida do sistema de arquivos apenas)',
        'Purge (como Cryptographic Erase / ATA Secure Erase), que invalida todos os blocos físicos e áreas sobressalentes do SSD',
        'Exclusão simples dos arquivos para a Lixeira',
        'Desfragmentação do sistema de arquivos NTFS',
        'Compactação em arquivo ZIP com senha'
      ],
      explanation: 'Em SSDs, o wear leveling impede que sobrescrita lógica simples (Clear) alcance todos os blocos físicos; exige-se Purge ou Destroy.'
    },
    'for-fgv-3': {
      question: 'Durante a análise pericial de uma imagem de disco Windows formatada em NTFS, o perito precisa recuperar arquivos apagados recentemente e verificar os timestamps MACB (Modified, Accessed, Created, MFT Modified). A estrutura central do NTFS onde esses metadados residem denomina-se:',
      options: ['MFT (Master File Table)', 'Tabela ARP', 'Superbloco FAT12', 'MIB-II', 'Tabela de Roteamento OSPF'],
      explanation: 'No NTFS, todo arquivo e diretório possui registro na MFT; no Linux, ficam nos inodes.'
    },
    'for-fgv-4': {
      question: 'Em um ambiente de nuvem pública (AWS/Azure/GCP), um atacante excluiu arquivos críticos de um volume anexado a uma VM e também apagou objetos em um bucket de armazenamento. Quais recursos nativos de nuvem viabilizam a recuperação forense e a preservação de evidências?',
      options: [
        'Snapshots de volumes (EBS/Managed Disks), versionamento/Object Lock em object storage (S3/Blob/GCS) e logs imutáveis (CloudTrail/Activity Log)',
        'Desativação de todas as contas IAM',
        'Troca do protocolo HTTP por FTP em texto claro',
        'Reinicialização forçada do hipervisor físico pelo cliente',
        'Execução de `rm -rf` no volume montado'
      ],
      explanation: 'Snapshots, versionamento com Object Lock e trilhas de auditoria nativas permitem preservar e recuperar dados em nuvem.'
    },
    'for-fgv-5': {
      question: 'Na investigação de um vazamento de dados, o perito suspeita que um colaborador exfiltrou uma planilha confidencial ocultando-a dentro dos bits menos significativos (LSB) de fotografias aparentemente comuns postadas em um fórum público. A técnica empregada pelo suspeito e a disciplina usada para localizar as postagens abertas são, respectivamente:',
      options: [
        'Criptografia simétrica AES-GCM e DAST',
        'Esteganografia e OSINT (Open Source Intelligence)',
        'Buffer Overflow e SAST',
        'Kerberoasting e PAM',
        'VLAN Hopping e NAT'
      ],
      explanation: 'Ocultar a existência de dados dentro de arquivos portadores é Esteganografia; coletar fontes públicas é OSINT.'
    },
    'for-ceb-1': {
      question: '[CEBRASPE] Segundo o NIST SP 800-86, o processo forense compreende quatro fases principais: Coleta, Exame, Análise e Relatório.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Essas são as quatro fases estruturadas no NIST SP 800-86.'
    },
    'for-ceb-2': {
      question: '[CEBRASPE] A preservação da cadeia de custódia exige o uso de bloqueadores de escrita (write-blockers) na aquisição de mídias e a geração de hashes criptográficos para comprovar que a evidência não foi adulterada.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Write-blocker impede alteração na mídia original e o hash SHA-256 comprova integridade.'
    },
    'for-ceb-3': {
      question: '[CEBRASPE] Ao apreender um smartphone corporativo ligado em operação forense (NIST SP 800-101 r1), deve-se mantê-lo conectado à rede celular e Wi-Fi para facilitar atualizações automáticas do sistema.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O dispositivo deve ser imediatamente isolado da rede (modo avião / Faraday) para evitar remote wipe.'
    },
    'for-ceb-4': {
      question: '[CEBRASPE] O sistema de arquivos exFAT foi projetado para superar o limite máximo de tamanho de arquivo de 4 GB do FAT32 em mídias flash, mantendo estrutura leve sem journaling nativo.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. exFAT suporta arquivos maiores que 4 GB sem a sobrecarga de journaling.'
    },
    'for-ceb-5': {
      question: '[CEBRASPE] Quando um arquivo é excluído normalmente pelo usuário em sistemas NTFS ou EXT4, seus blocos de dados no disco são imediatamente sobrescritos com zeros pelo sistema operacional.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O SO apenas marca o registro na MFT/inode como livre até os blocos serem sobrescritos.'
    },
    'for-ceb-6': {
      question: '[CEBRASPE] Os sistemas operacionais móveis Android e iOS empregam sandboxing por aplicativo e criptografia baseada em arquivo/hardware (como TEE e Secure Enclave) para isolar dados entre apps.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Sandboxing e FBE/Data Protection vinculada a hardware são pilares de segurança mobile.'
    },
    'for-ceb-7': {
      question: '[CEBRASPE] No Linux, os sistemas de arquivos EXT3, EXT4 e XFS utilizam journaling para aumentar a consistência de metadados após falhas de energia ou desligamentos abruptos.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. EXT3, EXT4 e XFS possuem suporte nativo a journaling.'
    },
    'for-ceb-8': {
      question: '[CEBRASPE] A técnica de File Carving permite recuperar arquivos a partir de espaço não alocado mesmo quando a tabela de metadados (MFT ou inodes) foi corrompida, baseando-se em assinaturas de cabeçalho e rodapé (magic bytes).',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. File carving identifica tipos de arquivo diretamente pelos bytes de início e fim no disco.'
    },
    'for-ceb-9': {
      question: '[CEBRASPE] A esteganografia tem como objetivo tornar o conteúdo da mensagem matematicamente ilegível sem alterar a visibilidade de que existe uma transmissão cifrada ocorrendo.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Tornar ilegível é papel da criptografia; esteganografia oculta a própria existência da mensagem.'
    },
    'for-ceb-10': {
      question: '[CEBRASPE] No NIST SP 800-88 r1, o método `Destroy` inviabiliza a reutilização física da mídia de armazenamento, sendo indicado quando o equipamento não voltará a operar.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Destroy destrói fisicamente a mídia (trituração, incineração).'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Um colaborador apagou arquivos em uma instância Linux EXT4 na AWS e desligou a VM. Como conduzir a recuperação preservando a cadeia de custódia?',
      strongAnswerHint: 'Criar snapshot EBS, gerar hash, anexar cópia em modo somente leitura, aplicar file carving/debugfs e verificar versionamento S3.'
    }
  ],
  furtherReadingNotes: [
    'Referência base para coleta, exame, análise e relatório forense.',
    'Métodos Clear, Purge e Destroy.'
  ]
};
