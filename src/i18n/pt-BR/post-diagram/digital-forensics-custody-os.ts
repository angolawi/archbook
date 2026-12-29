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
    title: 'Aquisição Forense Segura & Sanitização NIST SP 800-88',
    summary: 'Geração de imagem com hash SHA-256 para cadeia de custódia e remoção segura.'
  },
  quiz: {
    'for-800-86-volatility': {
      question: 'Na coleta de evidências digitais (NIST SP 800-86 / RFC 3227), qual é a ordem correta de prioridade baseada na volatilidade?',
      options: [
        'Backup em fita -> Disco rígido -> Memória RAM',
        'Memória RAM e estado de rede/processos ativos antes de desligar ou coletar o disco rígido',
        'Formatar o disco primeiro para limpar arquivos temporários',
        'Coletar apenas os logs impressos em papel'
      ],
      explanation: 'Dados na RAM e conexões de rede são voláteis e se perdem ao desligar.'
    },
    'for-filesystems-ntfs-ext4': {
      question: 'Qual estrutura armazena os metadados centrais e atributos dos arquivos no sistema de arquivos NTFS do Windows?',
      options: ['MFT (Master File Table)', 'Tabela ARP', 'MIB-II', 'Superblock FAT16'],
      explanation: 'No NTFS, metadados e atributos ficam na MFT; no Linux EXT4, ficam nos inodes.'
    },
    'for-800-88-ssd': {
      question: 'Segundo o NIST SP 800-88 r1, por que o método "Purge" (como Crypto-Erase) é preferido ao "Clear" em unidades SSD?',
      options: [
        'Porque SSDs não suportam leitura sequencial',
        'Devido ao wear leveling e blocos sobressalentes dos SSDs, a sobrescrita lógica simples (Clear) pode deixar dados residuais intactos',
        'Porque Clear destrói fisicamente a placa-mãe',
        'Porque Purge apenas renomeia a extensão dos arquivos'
      ],
      explanation: 'O controlador do SSD remapeia blocos; o Purge invalida todos os blocos físicos e reservas.'
    },
    'for-800-101-mobile': {
      question: 'Ao apreender um smartphone ligado para perícia (NIST SP 800-101 r1), qual cuidado imediato evita a destruição remota das evidências (remote wipe)?',
      options: [
        'Conectar o aparelho imediatamente ao Wi-Fi público',
        'Isolar o dispositivo de comunicações sem fio (modo avião / bolsa ou gaiola de Faraday)',
        'Restaurar o aparelho para padrões de fábrica',
        'Desabilitar o bloqueio de tela via força bruta até apagar o aparelho'
      ],
      explanation: 'O isolamento de rádio impede comandos remotos de apagamento (remote wipe).'
    },
    'for-steganography-vs-crypto': {
      question: 'Qual é a diferença conceitual entre Criptografia e Esteganografia?',
      options: [
        'A criptografia oculta o conteúdo tornando-o ilegível, enquanto a esteganografia oculta a própria existência da mensagem dentro de outro arquivo portador',
        'A esteganografia usa chaves de 4096 bits e a criptografia não usa algoritmos',
        'Ambas significam exatamente a mesma técnica',
        'A esteganografia funciona apenas em sistemas de arquivos XFS'
      ],
      explanation: 'Na esteganografia (ex.: LSB), um observador não percebe que há uma mensagem embutida.'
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
