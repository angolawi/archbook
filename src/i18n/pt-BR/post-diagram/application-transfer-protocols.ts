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
    'cebraspe-q144': {
      question: '[CEBRASPE #144] A respeito de redes de comunicação de dados e assuntos correlatos, julgue o item que se segue. O SMTP é um protocolo usado quando acontece um evento inesperado durante o processamento do pacote em um roteador, que é relatado ao transmissor pelo protocolo de mensagem de controle da internet.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: SMTP (Simple Mail Transfer Protocol).'
    },
    'cebraspe-q145': {
      question: '[CEBRASPE #145] Acerca de BGP, DNS, POP3, SMTP e MIB, julgue o item a seguir. O protocolo POP3 é responsável por enviar e recuperar emails, enquanto o SMTP mantém e controla o acesso às caixas postais dos usuários.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: POP3 (Post Office Protocol v3).'
    },
    'cebraspe-q147': {
      question: '[CEBRASPE #147] No que se refere aos protocolos DHCP e IMAP, aos sistemas de segurança IPS, aos modelos de nuvem, ao ambiente Linux e ao Microsoft Windows Server, julgue o item a seguir. O protocolo IMAP é executado no servidor de correio na porta de escuta 143, na qual a conexão entre o cliente e o servidor não é criptografada.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: IMAP (Internet Message Access Protocol).'
    },
    'cebraspe-q148': {
      question: '[CEBRASPE #148] Um administrador de rede precisa fazer configurações de permissão ou negação de tráfego para os protocolos na pilha TCP/IP entre redes com um firewall como elemento de controle de fluxo. A partir dessa situação hipotética, julgue o próximo iteM. Para que o IMAP e o IMAPS sejam negados em suas portas padrão, o administrador deve bloquear as portas 143 e 993, ambas com o TCP. 25/35 12/25/26, 9:28 AM',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: IMAP (Internet Message Access Protocol).'
    },
    'cebraspe-q149': {
      question: '[CEBRASPE #149] Julgue o próximo item, relativos a roteadores, protocolos LDAP e IMAP, mecanismo NAT e conceitos de VLAN. O IMAP utiliza o UDP na camada de transporte e escuta as requisições pela porta 143.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: IMAP (Internet Message Access Protocol).'
    },
    'cebraspe-q150': {
      question: '[CEBRASPE #150] Em relação a redes de computadores, julgue o item a seguir. O uso do protocolo IMAP permite que sejam visualizados os emails de um usuário, de diferentes dispositivos — por exemplo, telefone, computador, tablet —, sem que seja necessário fazer o download das mensagens para cada um dos dispositivos.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: IMAP (Internet Message Access Protocol).'
    },
    'cebraspe-q167': {
      question: '[CEBRASPE #167] A respeito dos métodos básicos da camada de aplicação com a arquitetura TCP/IP e o protocolo HTTP, julgue o item seguinte. O método post envia dados ao servidor HTTP para criar ou atualizar um recurso no servidor, e os dados correspondentes estão incluídos no corpo da mensagem post.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: HTTP.'
    },
    'cebraspe-q168': {
      question: '[CEBRASPE #168] A respeito dos métodos básicos da camada de aplicação com a arquitetura TCP/IP e o protocolo HTTP, julgue o item seguinte. O método get é comumente usado no HTTP, e o servidor responde a uma solicitação get do cliente com informações baseadas na URL/URI especificada na solicitação HTTP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: HTTP.'
    },
    'cebraspe-q169': {
      question: '[CEBRASPE #169] A respeito de redes de computadores, julgue o item que se segue. O HTTP usa o UDP como protocolo de transporte subjacente; assim, o cliente HTTP primeiro inicia uma conexão UDP com o servidor e, uma vez estabelecida tal conexão, os processos do navegador e do servidor acessam o TCP por meio de suas interfaces de socket para garantir a entrega dos pacotes.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: HTTP.'
    },
    'cebraspe-q170': {
      question: '[CEBRASPE #170] A respeito de WebSockets, julgue o item subsecutivo. O uso de WebSockets com HTTP/2 aproveita novos recursos, tal como multiplexação, que reduz o tempo e os recursos necessários ao fazer várias solicitações ao servidor; por usar CONNECT em vez de GET, pode ser preciso atualizar suas rotas e seus controladores.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: HTTP.'
    },
    'cebraspe-q171': {
      question: '[CEBRASPE #171] A respeito de arquitetura de rede TCP/IP, julgue o item a seguir. O protocolo HTTP (hypertext transfer protocol) opera na camada de transporte do modelo de referência TCP/IP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: HTTP.'
    },
    'cebraspe-q172': {
      question: '[CEBRASPE #172] Julgue o item subsecutivo, que se refere a protocolos de rede e à computação de alto desempenho. O HTTPS é uma junção do HTTP com o SSL (secure sockets layers).',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: HTTP.'
    },
    'cebraspe-q173': {
      question: '[CEBRASPE #173] Acerca de aspectos diversos pertinentes a objetos de avaliação associados à análise de sistemas, julgue o item que se segue. Criado por um cliente de aplicações, um cookie HTTP é um bloco de dados que é armazenado no servidor de aplicação de banco de dados.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: HTTP.'
    },
    'cebraspe-q174': {
      question: '[CEBRASPE #174] Acerca de contêineres, microsserviços e APIs, julgue o item a seguir. Usuários que recebem um código de status HTTP 4XX podem refazer a solicitação mesmo sem alterar nada e ter sucesso na próxima resposta.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: HTTP.'
    },
    'cebraspe-q175': {
      question: '[CEBRASPE #175] A respeito de tecnologia de integração com RESTful, julgue o item a seguir. O protocolo de comunicação HTTP e a identificação de recursos podem ser utilizados por meio de URL (uniform resource locator).',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: HTTP.'
    },
    'cebraspe-q196': {
      question: '[CEBRASPE #196] Com relação aos servidores DNS (Domain Name System) e NTP (Network Time Protocol), julgue o item seguinte. Uma das desvantagens de um servidor receptor NTP é que ele não permite o bloqueio de uma solicitação.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: NTP (Network Time Protocol).'
    },
    'cebraspe-q197': {
      question: '[CEBRASPE #197] Com relação aos servidores DNS (Domain Name System) e NTP (Network Time Protocol), julgue o item seguinte. Fatores como, por exemplo, o número máximo de clientes podem causar limitações de acesso aos servidores NTP de acesso restrito.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: NTP (Network Time Protocol).'
    },
    'cebraspe-q293': {
      question: '[CEBRASPE #293] Considerando os sistemas de gerenciamento de banco de dados (SGBD) e o Comitê Gestor da Internet no Brasil (CGIbr), julgue o item seguinte. Cabe ao CGIbr estabelecer diretrizes na execução do registro de nomes de domínio, bem como na alocação de endereço IP.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: WWW (Word Wide Web).'
    },
    'cebraspe-q294': {
      question: '[CEBRASPE #294] Julgue o item a seguir, relativos a interoperabilidade de sistemas bem como a características lógicas e finalidades das redes de computadores nos ambientes de Internet, intranet e extranet. O acesso remoto de empregados de uma organização à intranet corporativa por meio de VPN não altera a classificação dessa rede para extranet, que se caracteriza pelo acesso controlado de usuários.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Certo. Assunto: Intranet, Extranet e Proxy.'
    },
    'cebraspe-q295': {
      question: '[CEBRASPE #295] A respeito de redes, Internet e intranet, julgue o item a seguir. Em uma organização, as redes de Internet e de extranet devem utilizar as mesmas credenciais para acesso a sites internos e externos.',
      options: ['Certo', 'Errado'],
      explanation: 'Gabarito oficial CEBRASPE: Errado. Assunto: Intranet, Extranet e Proxy.'
    },
    'cebraspe-q305': {
      question: '[CEBRASPE #305] Acerca de protocolos de rede e sistemas de detecção de intrusão (IDS), julgue o item a seguir. Na consulta recursiva do DNS, o servidor de nomes responde com a próxima etapa e o resolvedor local continua o processo.',
      options: ['Certo', 'Errado'],
      explanation: 'Na consulta iterativa o servidor devolve a próxima referência; na consulta recursiva o servidor resolve todo o caminho até a resposta final.'
    },
    'cebraspe-q163': {
      question: '[CEBRASPE #163] Julgue o próximo item, relativo a conceitos de redes de computadores, a técnicas de regressão e a modelagem de dados relacional e multidimensional. O protocolo HTTPS substitui o protocolo HTTP pelo protocolo SSL/TLS, razão pela qual o protocolo HTTP deixa de existir durante a comunicação segura entre cliente e servidor.',
      options: ['Certo', 'Errado'],
      explanation: 'O HTTPS não elimina o HTTP: ele encapsula o protocolo HTTP dentro de um canal criptografado SSL/TLS.'
    },
    'cebraspe-q164': {
      question: '[CEBRASPE #164] A respeito de redes de computadores, julgue o item a seguir. HTTP (hypertext transfer protocol) é um protocolo da camada de aplicação da Web e usa o TCP (transmission control protocol) como seu protocolo de transporte subjacente; como o servidor envia ao cliente os arquivos solicitados sem armazenar informação de estado sobre o cliente, o HTTP é denominado protocolo sem estado.',
      options: ['Certo', 'Errado'],
      explanation: 'O HTTP é um protocolo da camada de aplicação sobre TCP e é stateless (não mantém estado entre requisições por padrão).'
    },
    'cebraspe-q146': {
      question: '[CEBRASPE #146] Julgue o item a seguir, relativos a raciocínio lógico e analítico. O protocolo IMAP transfere as mensagens da caixa de entrada do servidor para o armazenamento local, apagando-as automaticamente do servidor por padrão.',
      options: ['Certo', 'Errado'],
      explanation: 'Quem baixa e apaga mensagens do servidor por padrão é o POP3; o IMAP mantém mensagens e pastas sincronizadas no servidor.'
    },
    'cebraspe-q143': {
      question: '[CEBRASPE #143] Acerca de endereçamento e protocolos da família TCP/IP, julgue o item a seguir. O SMTP (simple mail transport protocol) opera na camada de transporte do protocolo TCP/IP.',
      options: ['Certo', 'Errado'],
      explanation: 'O SMTP (Simple Mail Transfer Protocol) opera na camada de Aplicação (usando TCP 25/587/465), não na camada de Transporte.'
    },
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
