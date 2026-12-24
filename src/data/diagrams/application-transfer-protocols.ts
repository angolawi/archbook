import type {
  DiagramEdgeSpec,
  DiagramNodeSpec,
  LessonDiagramSpec,
  LessonStepSpec,
  MetricCardSpec,
  PacketFlowSpec,
  SandboxState
} from '@/engine/types';

const POS = {
  cli: { gx: -4.2, gy: 1.4 },
  mid: { gx: -0.4, gy: 1.4 },
  srv: { gx: 3.6, gy: 1.4 },
  dns: { gx: 0.2, gy: -2.0 }
};

function computeAppProtoSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const mode = String(state.mode ?? 'email-imap');

  if (mode === 'ftp-clear' || mode === 'sftp-ssh') {
    const isSftp = mode === 'sftp-ssh';
    const nodes: DiagramNodeSpec[] = [
      { id: 'cli', kind: 'client', label: isSftp ? 'Cliente SFTP' : 'Cliente FTP', pos: POS.cli, tone: 'blue', status: 'healthy' },
      { id: 'gw', kind: 'gateway', label: isSftp ? 'Túnel SSH (Porta 22)' : 'Canais 21 + 20/Pasv', pos: POS.mid, tone: isSftp ? 'teal' : 'rose', status: isSftp ? 'healthy' : 'warning', badge: isSftp ? { text: 'CIFRADO', tone: 'ok', position: 'top' } : { text: 'TEXTO CLARO', tone: 'danger', position: 'top' } },
      { id: 'srv', kind: 'server', label: 'Servidor de Arquivos', pos: POS.srv, tone: 'green', status: 'healthy' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'cli', to: 'gw', style: isSftp ? 'dashed' : 'solid' },
      { id: 'e2', from: 'gw', to: 'srv', style: isSftp ? 'dashed' : 'solid' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1', 'e2'], kind: isSftp ? 'cache-hit' : 'heavy', ratePerSec: 1.5 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'sec', label: 'Criptografia', value: isSftp ? 'SSHv2 (Tudo cifrado)' : 'Nenhuma (Senhas expostas)', tone: isSftp ? 'good' : 'bad' },
      { id: 'ports', label: 'Portas', value: isSftp ? 'TCP 22 (Única)' : 'TCP 21 + Dados Dinâmicos', tone: isSftp ? 'good' : 'warn' },
      { id: 'nat', label: 'Amigável a Firewall/NAT', value: isSftp ? 'Sim' : 'Problemático (Modo Ativo)', tone: isSftp ? 'good' : 'warn' }
    ];
    return { nodes, edges, flows, metrics };
  }

  const isImap = mode === 'email-imap';
  const nodes: DiagramNodeSpec[] = [
    { id: 'mua', kind: 'client', label: 'App de E-mail (MUA)', sublabel: 'Notebook + Celular', pos: POS.cli, tone: 'blue', status: 'healthy' },
    { id: 'mta', kind: 'gateway', label: 'SMTP (Envio 587/465)', sublabel: 'Relay entre domínios', pos: POS.dns, tone: 'amber', status: 'healthy' },
    { id: 'mbx', kind: 'database', label: isImap ? 'Servidor IMAP (993)' : 'Servidor POP3 (995)', sublabel: isImap ? 'Sincronia no servidor' : 'Download & Apaga', pos: POS.srv, tone: isImap ? 'teal' : 'stone', status: 'healthy', badge: isImap ? { text: 'MULTI-DEVICE', tone: 'ok', position: 'top' } : { text: 'CÓPIA LOCAL', tone: 'warn', position: 'top' } }
  ];
  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'mua', to: 'mta', style: 'solid', label: 'SMTP (Enviar)' },
    { id: 'e2', from: 'mta', to: 'mbx', style: 'solid', label: 'Entrega' },
    { id: 'e3', from: 'mbx', to: 'mua', style: 'dashed', label: isImap ? 'IMAP Sync' : 'POP3 Pull' }
  ];
  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 },
    { id: 'f2', edgeIds: ['e3'], kind: isImap ? 'cache-hit' : 'response', ratePerSec: 1.3 }
  ];
  const metrics: MetricCardSpec[] = [
    { id: 'send', label: 'Envio', value: 'SMTP (587 STARTTLS / 465)', tone: 'good' },
    { id: 'read', label: 'Leitura', value: isImap ? 'IMAP (Pastas na nuvem)' : 'POP3 (Baixa local)', tone: isImap ? 'good' : 'warn' },
    { id: 'sync', label: 'Multi-Dispositivo', value: isImap ? 'Sincronizado' : 'Dessincronizado', tone: isImap ? 'good' : 'bad' }
  ];
  return { nodes, edges, flows, metrics };
}

export const APPLICATION_TRANSFER_PROTOCOLS_DIAGRAM: LessonDiagramSpec = {
  slug: 'application-transfer-protocols',
  legend: ['request', 'cache-hit', 'heavy', 'health'],
  steps: [
    {
      step: 1,
      shortLabel: 'DNS',
      badge: 'TECHNIQUE',
      title: 'DNS: A Lista Telefônica Distribuída da Internet',
      summary: [
        'Antes de abrir qualquer conexão HTTP ou SMTP, o cliente traduz o domínio (ex.: api.empresa.com) em endereço IP via DNS (UDP/TCP 53).',
        'A resolução caminha do cache local para o resolvedor recursivo e, se necessário, Raiz → TLD (.com) → Servidor Autoritativo.'
      ],
      metrics: [
        { id: 'port', label: 'Porta Padrão', value: 'UDP/TCP 53', tone: 'neutral' },
        { id: 'cache', label: 'Controle de Cache', value: 'TTL por registro', tone: 'good' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Cliente', pos: POS.cli, tone: 'blue', status: 'healthy' },
        { id: 'res', kind: 'gateway', label: 'Resolvedor Recursivo', pos: POS.mid, tone: 'amber', status: 'healthy' },
        { id: 'auth', kind: 'database', label: 'Autoritativo', sublabel: 'Registro A / AAAA / MX', pos: POS.srv, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'res', style: 'solid' },
        { id: 'e2', from: 'res', to: 'auth', style: 'dashed', label: 'Raiz → TLD → Auth' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.5 }]
    },
    {
      step: 2,
      shortLabel: 'HTTP vs HTTPS',
      badge: 'SOLUTION',
      title: 'HTTP vs HTTPS: Semântica Web Com e Sem Criptografia',
      summary: [
        'O HTTP (porta 80) trafega métodos, cabeçalhos, cookies e payloads em texto claro — vulnerável a leitura e alteração no caminho.',
        'O HTTPS (porta 443) encapsula o HTTP dentro de um túnel TLS, garantindo confidencialidade, integridade e identidade do servidor.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'http', label: 'HTTP (80)', value: 'Texto Claro', tone: 'bad' },
        { id: 'https', label: 'HTTPS (443)', value: 'HTTP sobre TLS', tone: 'good', changed: true }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Navegador', pos: POS.cli, tone: 'blue', status: 'healthy' },
        { id: 'tls', kind: 'gateway', label: 'Túnel TLS (443)', pos: POS.mid, tone: 'teal', status: 'healthy', badge: { text: 'HTTPS', tone: 'ok', position: 'top' } },
        { id: 'srv', kind: 'server', label: 'Servidor Web', pos: POS.srv, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'tls', style: 'dashed' },
        { id: 'e2', from: 'tls', to: 'srv', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 3,
      shortLabel: 'SSL vs TLS',
      badge: 'INSIGHT',
      title: 'SSL vs TLS: A Evolução do Transporte Seguro',
      summary: [
        'O SSL (1.0–3.0) foi o predecessor criado nos anos 90 e hoje está totalmente obsoleto por falhas como POODLE.',
        'O TLS (1.2 e 1.3) sucedeu o SSL com cifras modernas AEAD (AES-GCM/ChaCha20), Forward Secrecy obrigatório e handshake em 1-RTT.'
      ],
      metrics: [
        { id: 'ssl', label: 'SSL 2.0 / 3.0 & TLS 1.0/1.1', value: 'Obsoletos / Desabilitar', tone: 'bad' },
        { id: 'tls', label: 'TLS 1.2 / 1.3', value: 'Padrão Atual (AEAD + PFS)', tone: 'good' }
      ],
      nodes: [
        { id: 'old', kind: 'client', label: 'SSL 3.0 (Legado)', pos: POS.cli, tone: 'rose', status: 'down', badge: { text: 'INSEGURO', tone: 'danger', position: 'top' } },
        { id: 'new', kind: 'server', label: 'TLS 1.3 (1-RTT)', sublabel: 'ECDHE + AEAD', pos: POS.srv, tone: 'green', status: 'healthy', badge: { text: 'MODERNO', tone: 'ok', position: 'top' } }
      ],
      edges: [{ id: 'e1', from: 'old', to: 'new', style: 'dashed', label: 'Evolução' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.2 }]
    },
    {
      step: 4,
      shortLabel: 'SSH',
      badge: 'TECHNIQUE',
      title: 'SSH: Administração Remota e Túneis Criptografados (Porta 22)',
      summary: [
        'O SSH substituiu Telnet e rlogin oferecendo terminal remoto, execução de comandos e port forwarding inteiramente cifrados.',
        'Autentica servidores por chave de host e usuários preferencialmente por pares de chaves assimétricas (Ed25519/RSA) em vez de senha.'
      ],
      metrics: [
        { id: 'port', label: 'Porta', value: 'TCP 22', tone: 'neutral' },
        { id: 'auth', label: 'Melhor Prática', value: 'Chave Ed25519 + Sem root', tone: 'good' }
      ],
      nodes: [
        { id: 'adm', kind: 'client', label: 'Admin (Chave Privada)', pos: POS.cli, tone: 'blue', status: 'healthy' },
        { id: 'ssh', kind: 'gateway', label: 'Canal SSHv2 (22)', pos: POS.mid, tone: 'violet', status: 'healthy', badge: { text: 'ED25519', tone: 'ok', position: 'top' } },
        { id: 'srv', kind: 'server', label: 'Servidor Linux', pos: POS.srv, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'adm', to: 'ssh', style: 'dashed' },
        { id: 'e2', from: 'ssh', to: 'srv', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 5,
      shortLabel: 'FTP vs SFTP',
      badge: 'TRADE-OFF',
      title: 'FTP (Texto Claro, 2 Canais) vs SFTP (Subsistema SSH, 1 Porta)',
      summary: [
        'O FTP clássico usa dois canais separados (controle na porta 21 e dados na 20 ou portas altas), trafega credenciais em texto claro e complica firewalls.',
        'O SFTP roda como subsistema dentro de uma única conexão SSH (porta 22), criptografando comandos, credenciais e arquivos.'
      ],
      metrics: [
        { id: 'ftp', label: 'FTP', value: 'Texto Claro + 2 Canais', tone: 'bad' },
        { id: 'sftp', label: 'SFTP', value: 'Tudo Cifrado na Porta 22', tone: 'good', changed: true }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Cliente', pos: POS.cli, tone: 'blue', status: 'healthy' },
        { id: 'sftp', kind: 'gateway', label: 'SFTP sobre SSH (22)', pos: POS.mid, tone: 'teal', status: 'healthy', badge: { text: '1 PORTA', tone: 'ok', position: 'top' } },
        { id: 'srv', kind: 'server', label: 'Storage / Servidor', pos: POS.srv, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'sftp', style: 'dashed' },
        { id: 'e2', from: 'sftp', to: 'srv', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 6,
      shortLabel: 'SMTP',
      badge: 'TECHNIQUE',
      title: 'SMTP: O Protocolo de Envio e Encaminhamento de E-mail',
      summary: [
        'O SMTP (Simple Mail Transfer Protocol) envia mensagens do cliente ao servidor (portas 587 STARTTLS / 465) e entre servidores MTA (porta 25).',
        'O SMTP é um protocolo de empurrar (push): ele entrega a mensagem até o servidor de destino, mas não serve para o usuário ler sua caixa de entrada.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'ports', label: 'Portas SMTP', value: '25 (MTA) / 587 & 465 (Submissão)', tone: 'good' },
        { id: 'dir', label: 'Papel', value: 'Envio & Relay (Push)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'mua', kind: 'client', label: 'Remetente (MUA)', pos: POS.cli, tone: 'blue', status: 'healthy' },
        { id: 'mta1', kind: 'gateway', label: 'MTA Origem (587)', pos: POS.mid, tone: 'amber', status: 'healthy' },
        { id: 'mta2', kind: 'server', label: 'MTA Destino (25)', pos: POS.srv, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'mua', to: 'mta1', style: 'solid', label: 'STARTTLS' },
        { id: 'e2', from: 'mta1', to: 'mta2', style: 'solid', label: 'MX + SMTP' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 }]
    },
    {
      step: 7,
      shortLabel: 'IMAP vs POP3',
      badge: 'TRADE-OFF',
      title: 'IMAP vs POP3: Como o Usuário Acessa a Caixa Postal',
      summary: [
        'O IMAP (porta 143 / 993 IMAPS) mantém mensagens e pastas sincronizadas no servidor — ideal para acessar o mesmo e-mail no celular e no PC.',
        'O POP3 (porta 110 / 995 POP3S) baixa as mensagens para o dispositivo local e, por padrão, apaga do servidor.'
      ],
      metrics: [
        { id: 'imap', label: 'IMAP (993)', value: 'Sincronia no Servidor', tone: 'good' },
        { id: 'pop3', label: 'POP3 (995)', value: 'Download Local', tone: 'warn' }
      ],
      nodes: [
        { id: 'srv', kind: 'database', label: 'Caixa Postal', pos: POS.cli, tone: 'teal', status: 'healthy' },
        { id: 'imap', kind: 'gateway', label: 'IMAP (993)', sublabel: 'Estado na Nuvem', pos: POS.mid, tone: 'green', status: 'healthy' },
        { id: 'dev', kind: 'client', label: 'PC + Celular', pos: POS.srv, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'srv', to: 'imap', style: 'solid' },
        { id: 'e2', from: 'imap', to: 'dev', style: 'dashed', bidirectional: true, label: 'Sync Lido/Pastas' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.4 }]
    },
    {
      step: 8,
      shortLabel: 'Resumo',
      badge: 'RECAP',
      title: 'Mapa Rápido dos Protocolos de Aplicação e Portas',
      summary: [
        'Web e APIs: DNS (53) + HTTPS/TLS (443). Administração e arquivos: SSH/SFTP (22) substituindo Telnet e FTP.',
        'Correio eletrônico: SMTP (25/465/587) para enviar e IMAP (993) ou POP3 (995) para ler.'
      ],
      metrics: [
        { id: 'web', label: 'Web', value: 'DNS (53) + HTTPS (443)', tone: 'good' },
        { id: 'files', label: 'Admin / Arquivos', value: 'SSH / SFTP (22)', tone: 'good' },
        { id: 'mail', label: 'E-mail', value: 'SMTP + IMAP / POP3', tone: 'good' }
      ],
      nodes: [
        { id: 'web', kind: 'gateway', label: 'DNS + HTTPS', pos: POS.cli, tone: 'teal', status: 'healthy' },
        { id: 'ssh', kind: 'server', label: 'SSH + SFTP', pos: POS.mid, tone: 'violet', status: 'healthy' },
        { id: 'mail', kind: 'orchestrator', label: 'SMTP + IMAP/POP3', pos: POS.srv, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'web', to: 'ssh', style: 'dashed' },
        { id: 'e2', from: 'ssh', to: 'mail', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.3 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Laboratório: Transferência de Arquivos e Fluxo de E-mail',
      summary: [
        'Alterne entre FTP vs SFTP e SMTP+IMAP vs SMTP+POP3 para comparar segurança, portas e sincronização.',
        'Observe como a escolha do protocolo afeta exposição de credenciais e experiência multi-dispositivo.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'send', label: 'Envio', value: 'SMTP (587 STARTTLS / 465)', tone: 'good' },
        { id: 'read', label: 'Leitura', value: 'IMAP (Pastas na nuvem)', tone: 'good' },
        { id: 'sync', label: 'Multi-Dispositivo', value: 'Sincronizado', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Selecione o fluxo de transferência de arquivos ou de correio eletrônico.',
    controls: [
      {
        kind: 'select',
        id: 'mode',
        label: 'Cenário de Protocolo',
        defaultValue: 'email-imap',
        options: [
          { value: 'email-imap', label: 'E-mail: SMTP + IMAP (Sincronizado)' },
          { value: 'email-pop3', label: 'E-mail: SMTP + POP3 (Local)' },
          { value: 'sftp-ssh', label: 'Arquivos: SFTP sobre SSH (22)' },
          { value: 'ftp-clear', label: 'Arquivos: FTP Clássico (Texto Claro)' }
        ]
      }
    ],
    initialState: {
      mode: 'email-imap'
    },
    computeScene: computeAppProtoSandbox
  }
};
