import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'IMAP vs POP3 para Acesso à Caixa Postal',
      strengths: 'IMAP sincroniza pastas e status entre múltiplos dispositivos no servidor; POP3 permite leitura offline simples.',
      weaknesses: 'IMAP usa mais espaço no servidor; POP3 tradicional apaga mensagens do servidor após baixar.',
      bestFor: 'IMAP (porta 993) para uso moderno multi-dispositivo.'
    },
    {
      approach: 'FTP vs SFTP',
      strengths: 'SFTP criptografa autenticação e dados dentro de uma única conexão SSH (porta 22).',
      weaknesses: 'FTP clássico expõe senhas em texto claro e complica firewalls.',
      bestFor: 'Usar SFTP sempre; evitar FTP em texto claro.'
    }
  ],
  failureModes: [
    {
      name: 'Uso de FTP em Texto Claro Expondo Credenciais',
      symptom: 'Sniffer na rede captura usuário e senha na porta 21.',
      mitigation: 'Migrar para SFTP (SSH porta 22) com chave pública.'
    },
    {
      name: 'Servidor SMTP Aberto (Open Relay)',
      symptom: 'MTA aceita enviar e-mails de qualquer IP e entra em blocklists globais.',
      mitigation: 'Exigir autenticação SMTP (587/465) e restringir relay.'
    }
  ],
  codeExample: {
    title: 'Referência Prática: SFTP com Chave Ed25519 & Hardening SSH',
    summary: 'Geração de chave moderna Ed25519, transferência via SFTP na porta 22 e diretivas essenciais do sshd_config.'
  },
  quiz: {
    'app-smtp-imap-pop3': {
      question: 'Em um sistema completo de correio eletrônico, qual é o papel de cada protocolo?',
      options: [
        'POP3 envia e-mails, SMTP sincroniza pastas e IMAP resolve nomes',
        'SMTP realiza o envio e encaminhamento entre servidores; IMAP mantém a caixa sincronizada no servidor; POP3 baixa as mensagens para o cliente local',
        'IMAP e SMTP servem apenas para transferência de arquivos binários',
        'SMTP opera na camada 2 e POP3 na camada 3'
      ],
      explanation: 'SMTP envia/encaminha (push); IMAP (sincronizado) e POP3 (download local) servem para leitura.'
    },
    'app-ftp-sftp': {
      question: 'Por que o SFTP é preferido em relação ao FTP tradicional?',
      options: [
        'Porque o SFTP usa o protocolo UDP para ser mais rápido sem garantia de entrega',
        'Porque o SFTP opera sobre um túnel SSH criptografado usando apenas a porta 22, protegendo credenciais e dados',
        'Porque o FTP exige certificados X.509 pagos e o SFTP não usa criptografia',
        'Porque o SFTP roda dentro do protocolo DNS'
      ],
      explanation: 'O SFTP é um subsistema do SSH (porta 22), criptografando comandos, credenciais e arquivos.'
    },
    'app-ssl-tls': {
      question: 'Qual afirmação descreve corretamente a relação entre SSL, TLS e HTTPS?',
      options: [
        'SSL é a versão mais moderna que substituiu o TLS 1.3',
        'TLS é a evolução segura que substituiu o obsoleto SSL, e HTTPS é o protocolo HTTP trafegando dentro de um túnel TLS',
        'HTTPS usa SSH na porta 22 em vez de TLS',
        'TLS e HTTP são sinônimos exatos'
      ],
      explanation: 'O TLS substituiu o SSL obsoleto, e o HTTPS é HTTP sobre TLS (porta 443).'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Explique a diferença prática entre IMAP e POP3 e cite as portas seguras padrão de cada um junto ao SMTP.',
      strongAnswerHint: 'IMAP (993) sincroniza no servidor; POP3 (995) baixa local. SMTP usa 587 (STARTTLS) / 465 (SMTPS) e 25 entre MTAs.'
    }
  ],
  furtherReadingNotes: [
    'Especificação oficial do TLS 1.3 que sucedeu SSL e TLS anteriores.',
    'Especificação base do protocolo SMTP para envio e relay de e-mails.'
  ]
};
