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
  sender: { gx: -4.2, gy: 1.5 },
  gwA: { gx: -1.3, gy: 1.5 },
  gwB: { gx: 1.6, gy: 1.5 },
  receiver: { gx: 4.3, gy: 1.5 },
  dnsRoot: { gx: 0.2, gy: -2.4 },
  dnsAuth: { gx: 2.8, gy: -1.6 }
};

function computeProtocolsSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const track = String(state.track ?? 'email');
  const ipsecMode = String(state.ipsecMode ?? 'esp-tunnel');
  const dnssecEnabled = Boolean(state.dnssec ?? true);
  const spfEnabled = Boolean(state.spf ?? true);
  const dkimEnabled = Boolean(state.dkim ?? true);
  const dmarcPolicy = String(state.dmarc ?? 'reject');

  if (track === 'ipsec') {
    const encrypted = ipsecMode !== 'ah-transport';
    const hidesHeaders = ipsecMode === 'esp-tunnel';
    const nodes: DiagramNodeSpec[] = [
      { id: 'lanA', kind: 'client', label: 'Rede Matriz', sublabel: '10.10.0.0/16', pos: POS.sender, tone: 'blue', status: 'healthy' },
      { id: 'gwA', kind: 'gateway', label: 'Gateway IPsec A', sublabel: 'IKEv2 SA', pos: POS.gwA, tone: 'violet', status: 'healthy' },
      { id: 'gwB', kind: 'gateway', label: 'Gateway IPsec B', sublabel: hidesHeaders ? 'Novo cabeçalho IP' : 'IP original exposto', pos: POS.gwB, tone: 'violet', status: 'healthy' },
      { id: 'lanB', kind: 'server', label: 'Rede Filial', sublabel: '10.20.0.0/16', pos: POS.receiver, tone: 'teal', status: 'healthy' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'lanA', to: 'gwA', style: 'solid' },
      { id: 'e2', from: 'gwA', to: 'gwB', style: encrypted ? 'dashed' : 'solid', label: ipsecMode.toUpperCase() },
      { id: 'e3', from: 'gwB', to: 'lanB', style: 'solid' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: encrypted ? 'cache-hit' : 'request', ratePerSec: 1.5 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'conf', label: 'Confidencialidade', value: encrypted ? 'Criptografado (ESP)' : 'Texto Claro (AH)', tone: encrypted ? 'good' : 'warn' },
      { id: 'integ', label: 'Integridade', value: 'HMAC / AEAD', tone: 'good' },
      { id: 'topo', label: 'IP Interno na WAN', value: hidesHeaders ? 'Oculto (Túnel)' : 'Visível (Transporte)', tone: hidesHeaders ? 'good' : 'warn' }
    ];
    return { nodes, edges, flows, metrics };
  }

  if (track === 'dnssec') {
    const nodes: DiagramNodeSpec[] = [
      { id: 'res', kind: 'client', label: 'Resolvedor Recursivo', pos: POS.sender, tone: 'blue', status: 'healthy' },
      { id: 'atk', kind: 'users', label: 'Resposta Forjada', sublabel: 'Cache Poisoning', pos: POS.gwA, tone: 'rose', status: dnssecEnabled ? 'down' : 'warning', badge: dnssecEnabled ? { text: 'RRSIG INVÁLIDA', tone: 'ok', position: 'top' } : { text: 'ACEITA', tone: 'danger', position: 'top' } },
      { id: 'auth', kind: 'database', label: 'Autoritativo + DNSKEY', pos: POS.receiver, tone: 'teal', status: 'healthy' }
    ];
    const edges: DiagramEdgeSpec[] = [
      { id: 'e1', from: 'atk', to: 'res', style: dnssecEnabled ? 'severed' : 'solid' },
      { id: 'e2', from: 'res', to: 'auth', style: 'solid', label: dnssecEnabled ? 'Valida DS/RRSIG' : 'Sem validação' }
    ];
    const flows: PacketFlowSpec[] = [
      { id: 'f1', edgeIds: ['e1'], kind: dnssecEnabled ? 'fail' : 'heavy', ratePerSec: 1.4, failAtProgress: dnssecEnabled ? 0.85 : undefined },
      { id: 'f2', edgeIds: ['e2'], kind: 'cache-hit', ratePerSec: 1.2 }
    ];
    const metrics: MetricCardSpec[] = [
      { id: 'auth', label: 'Autenticidade DNS', value: dnssecEnabled ? 'Verificada (RRSIG)' : 'Sem Assinatura', tone: dnssecEnabled ? 'good' : 'bad' },
      { id: 'poison', label: 'Risco de Poisoning', value: dnssecEnabled ? 'Bloqueado' : 'Vulnerável', tone: dnssecEnabled ? 'good' : 'bad' },
      { id: 'priv', label: 'Privacidade da Query', value: 'Requer DoT / DoH', tone: 'neutral' }
    ];
    return { nodes, edges, flows, metrics };
  }

  // email track: SPF + DKIM + DMARC
  const alignedPass = (spfEnabled || dkimEnabled) && dmarcPolicy === 'reject';
  const quarantine = (spfEnabled || dkimEnabled) && dmarcPolicy === 'quarantine';
  const blocked = alignedPass || quarantine;

  const nodes: DiagramNodeSpec[] = [
    { id: 'spoof', kind: 'users', label: 'Atacante (Spoofing)', sublabel: 'From: banco.com', pos: POS.sender, tone: 'rose', status: 'warning' },
    { id: 'mta', kind: 'gateway', label: 'MTA Receptor', sublabel: `SPF:${spfEnabled ? 'ON' : 'OFF'} DKIM:${dkimEnabled ? 'ON' : 'OFF'}`, pos: POS.gwA, tone: 'teal', status: 'healthy', badge: alignedPass ? { text: 'REJECT', tone: 'ok', position: 'top' } : quarantine ? { text: 'QUARENTENA', tone: 'warn', position: 'top' } : { text: 'ENTREGUE', tone: 'danger', position: 'top' } },
    { id: 'dns', kind: 'database', label: 'DNS (TXT)', sublabel: `p=${dmarcPolicy}`, pos: POS.dnsRoot, tone: 'amber', status: 'healthy' },
    { id: 'inbox', kind: 'client', label: 'Caixa de Entrada', pos: POS.receiver, tone: alignedPass ? 'green' : 'stone', status: blocked ? 'healthy' : 'overloaded' }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'spoof', to: 'mta', style: alignedPass ? 'severed' : 'solid' },
    { id: 'e2', from: 'mta', to: 'dns', style: 'dashed', label: 'Consulta SPF/DKIM/DMARC' },
    { id: 'e3', from: 'mta', to: 'inbox', style: alignedPass ? 'dashed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    { id: 'f1', edgeIds: alignedPass ? ['e1'] : ['e1', 'e3'], kind: alignedPass ? 'fail' : 'heavy', ratePerSec: 1.5, failAtProgress: alignedPass ? 0.88 : undefined },
    { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 1.0 }
  ];

  const metrics: MetricCardSpec[] = [
    { id: 'spoofStatus', label: 'Spoofing de Domínio', value: alignedPass ? 'Rejeitado (550)' : quarantine ? 'Spam / Quarentena' : 'Entregue na Inbox', tone: alignedPass ? 'good' : quarantine ? 'warn' : 'bad' },
    { id: 'align', label: 'Alinhamento DMARC', value: spfEnabled && dkimEnabled ? 'SPF + DKIM' : spfEnabled || dkimEnabled ? 'Parcial' : 'Nenhum', tone: spfEnabled && dkimEnabled ? 'good' : 'warn' },
    { id: 'policy', label: 'Política p=', value: dmarcPolicy.toUpperCase(), tone: dmarcPolicy === 'reject' ? 'good' : dmarcPolicy === 'quarantine' ? 'warn' : 'bad' }
  ];

  return { nodes, edges, flows, metrics };
}

export const NETWORK_EMAIL_SECURITY_PROTOCOLS_DIAGRAM: LessonDiagramSpec = {
  slug: 'network-email-security-protocols',
  legend: ['request', 'cache-hit', 'heavy', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Confiança Cega',
      badge: 'PROBLEM',
      title: 'IP, DNS e SMTP Nasceram Sem Autenticação Nativa',
      summary: [
        'Na origem da Internet, roteadores não validavam a origem do pacote IP, resolvedores aceitavam respostas DNS sem assinatura e o SMTP permitia qualquer remetente no campo From.',
        'Sem camadas criptográficas, invasores falsificam domínios corporativos e interceptam tráfego entre filiais.'
      ],
      metrics: [
        { id: 'ipsec', label: 'Camada IP (L3)', value: 'Texto Claro', tone: 'bad' },
        { id: 'dns', label: 'Resolução DNS', value: 'Sem Assinatura', tone: 'bad' },
        { id: 'mail', label: 'Domínio From (SMTP)', value: 'Falsificável', tone: 'bad' }
      ],
      nodes: [
        { id: 'a', kind: 'users', label: 'Atacante', sublabel: 'Falsifica IP / DNS / From', pos: POS.sender, tone: 'rose', status: 'warning' },
        { id: 'net', kind: 'gateway', label: 'Internet Pública', pos: POS.gwA, tone: 'stone', status: 'warning' },
        { id: 'b', kind: 'server', label: 'Vítima / Caixa Postal', pos: POS.receiver, tone: 'stone', status: 'overloaded' }
      ],
      edges: [
        { id: 'e1', from: 'a', to: 'net', style: 'solid' },
        { id: 'e2', from: 'net', to: 'b', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'heavy', ratePerSec: 1.6 }]
    },
    {
      step: 2,
      shortLabel: 'IPsec AH vs ESP',
      badge: 'TECHNIQUE',
      title: 'IPsec: Autenticação (AH) e Criptografia (ESP) na Camada 3',
      summary: [
        'O IPsec protege pacotes IP antes mesmo da camada de transporte, negociando chaves via IKEv2.',
        'O AH (Authentication Header) autentica e garante integridade sem cifrar; o ESP (Encapsulating Security Payload) cifra o payload e também garante integridade.'
      ],
      changes: [{ op: '+', text: 'Negociação IKEv2 e proteção criptográfica por pacote IP' }],
      completedObjectives: [0],
      metrics: [
        { id: 'ah', label: 'AH (Protocolo 51)', value: 'Integridade (Sem Cifra)', tone: 'warn' },
        { id: 'esp', label: 'ESP (Protocolo 50)', value: 'Cifra + Integridade', tone: 'good', changed: true },
        { id: 'ike', label: 'Troca de Chaves', value: 'IKEv2 (UDP 500/4500)', tone: 'neutral' }
      ],
      nodes: [
        { id: 'h1', kind: 'client', label: 'Gateway A', sublabel: 'IKEv2 SA', pos: POS.sender, tone: 'blue', status: 'healthy' },
        { id: 'esp', kind: 'gateway', label: 'Cabeçalho ESP', sublabel: 'AES-GCM + Anti-Replay', pos: POS.gwA, tone: 'violet', status: 'healthy', badge: { text: 'ESP CIFRADO', tone: 'ok', position: 'top' } },
        { id: 'h2', kind: 'server', label: 'Gateway B', pos: POS.receiver, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'h1', to: 'esp', style: 'solid' },
        { id: 'e2', from: 'esp', to: 'h2', style: 'dashed', label: 'Payload Cifrado' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 3,
      shortLabel: 'Transporte vs Túnel',
      badge: 'TRADE-OFF',
      title: 'IPsec: Modo Transporte vs Modo Túnel',
      summary: [
        'No modo Transporte (host-to-host), apenas o payload IP é cifrado, mantendo o cabeçalho IP original visível.',
        'No modo Túnel (site-to-site VPN), o pacote IP inteiro é encapsulado dentro de um novo pacote IP entre os gateways.'
      ],
      changes: [{ op: '~', text: 'Encapsulamento completo do pacote IP original no modo Túnel' }],
      metrics: [
        { id: 'trans', label: 'Modo Transporte', value: 'Menor overhead (Host-Host)', tone: 'neutral' },
        { id: 'tun', label: 'Modo Túnel', value: 'Oculta IPs internos (VPN)', tone: 'good', changed: true }
      ],
      nodes: [
        { id: 'lan1', kind: 'client', label: '10.1.0.10', pos: POS.sender, tone: 'blue', status: 'healthy' },
        { id: 'gw1', kind: 'gateway', label: 'VPN GW 1', sublabel: 'Encapsula IP', pos: POS.gwA, tone: 'violet', status: 'healthy' },
        { id: 'gw2', kind: 'gateway', label: 'VPN GW 2', sublabel: 'Desencapsula', pos: POS.gwB, tone: 'violet', status: 'healthy' },
        { id: 'lan2', kind: 'server', label: '10.2.0.20', pos: POS.receiver, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'lan1', to: 'gw1', style: 'solid' },
        { id: 'e2', from: 'gw1', to: 'gw2', style: 'dashed', label: 'Novo IP + ESP' },
        { id: 'e3', from: 'gw2', to: 'lan2', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 4,
      shortLabel: 'DNSSEC',
      badge: 'SOLUTION',
      title: 'DNSSEC: Cadeia de Confiança Contra DNS Poisoning',
      summary: [
        'O DNSSEC assina conjuntos de registros DNS (RRSIG) usando a chave privada da zona, verificável pela chave pública DNSKEY.',
        'Registros DS na zona pai ancoram a confiança até a raiz, impedindo respostas forjadas — mas sem cifrar a consulta.'
      ],
      changes: [{ op: '+', text: 'Validação criptográfica DS → DNSKEY → RRSIG no resolvedor' }],
      metrics: [
        { id: 'sig', label: 'Assinatura', value: 'RRSIG + DNSKEY', tone: 'good', changed: true },
        { id: 'chain', label: 'Delegação', value: 'Registro DS na zona pai', tone: 'good' },
        { id: 'conf', label: 'Confidencialidade', value: 'Não cifra (use DoH/DoT)', tone: 'warn' }
      ],
      nodes: [
        { id: 'res', kind: 'client', label: 'Resolvedor', sublabel: 'Valida cadeia', pos: POS.sender, tone: 'blue', status: 'healthy' },
        { id: 'root', kind: 'database', label: 'Zona Pai (.com.br)', sublabel: 'Registro DS', pos: POS.dnsRoot, tone: 'amber', status: 'healthy' },
        { id: 'auth', kind: 'database', label: 'Zona Autoritativa', sublabel: 'DNSKEY + RRSIG', pos: POS.receiver, tone: 'teal', status: 'healthy', badge: { text: 'VALIDADO', tone: 'ok', position: 'top' } }
      ],
      edges: [
        { id: 'e1', from: 'res', to: 'root', style: 'dashed', label: 'Verifica DS' },
        { id: 'e2', from: 'res', to: 'auth', style: 'solid', label: 'Valida RRSIG' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'health', ratePerSec: 1.0 },
        { id: 'f2', edgeIds: ['e2'], kind: 'cache-hit', ratePerSec: 1.3 }
      ]
    },
    {
      step: 5,
      shortLabel: 'SPF',
      badge: 'TECHNIQUE',
      title: 'SPF: Lista de Servidores Autorizados a Enviar E-mail',
      summary: [
        'O SPF (Sender Policy Framework) é um registro TXT no DNS que lista quais IPs podem enviar e-mails pelo domínio.',
        'Ele valida o endereço de envelope (Return-Path), mas não protege o cabeçalho From visível ao usuário final nem sobrevive bem a encaminhamentos.'
      ],
      changes: [{ op: '+', text: 'Registro DNS TXT v=spf1 validando IP do servidor remetente' }],
      completedObjectives: [1],
      metrics: [
        { id: 'target', label: 'Valida', value: 'IP vs Return-Path', tone: 'good', changed: true },
        { id: 'limit', label: 'Limitação', value: 'Quebra em forward; não vê From:', tone: 'warn' }
      ],
      nodes: [
        { id: 'mta1', kind: 'server', label: 'MTA Remetente', sublabel: 'IP 198.51.100.10', pos: POS.sender, tone: 'blue', status: 'healthy' },
        { id: 'mta2', kind: 'gateway', label: 'MTA Receptor', sublabel: 'Checa IP no SPF', pos: POS.gwA, tone: 'teal', status: 'healthy', badge: { text: 'SPF PASS', tone: 'ok', position: 'top' } },
        { id: 'dns', kind: 'database', label: 'DNS (v=spf1)', sublabel: 'ip4:198.51.100.0/24', pos: POS.dnsRoot, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'mta1', to: 'mta2', style: 'solid' },
        { id: 'e2', from: 'mta2', to: 'dns', style: 'dashed', label: 'TXT SPF' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 1.0 }
      ]
    },
    {
      step: 6,
      shortLabel: 'DKIM',
      badge: 'TECHNIQUE',
      title: 'DKIM: Assinatura Criptográfica da Mensagem',
      summary: [
        'O DKIM (DomainKeys Identified Mail) assina cabeçalhos e corpo do e-mail com a chave privada do domínio remetente.',
        'O servidor receptor busca a chave pública no DNS e garante que a mensagem não foi alterada em trânsito, mesmo após encaminhamento.'
      ],
      changes: [{ op: '+', text: 'Cabeçalho DKIM-Signature validado via chave pública no DNS' }],
      metrics: [
        { id: 'dkim', label: 'Garantia', value: 'Integridade + Autenticidade', tone: 'good', changed: true },
        { id: 'forward', label: 'Encaminhamento', value: 'Sobrevive se corpo intacto', tone: 'good' }
      ],
      nodes: [
        { id: 'mta1', kind: 'server', label: 'MTA Assinador', sublabel: 'Chave Privada', pos: POS.sender, tone: 'violet', status: 'healthy' },
        { id: 'mta2', kind: 'gateway', label: 'MTA Verificador', sublabel: 'Valida DKIM-Signature', pos: POS.gwA, tone: 'teal', status: 'healthy', badge: { text: 'DKIM PASS', tone: 'ok', position: 'top' } },
        { id: 'dns', kind: 'database', label: 'DNS (_domainkey)', sublabel: 'Chave Pública RSA/Ed25519', pos: POS.dnsRoot, tone: 'amber', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'mta1', to: 'mta2', style: 'solid', label: 'Assinado' },
        { id: 'e2', from: 'mta2', to: 'dns', style: 'dashed', label: 'Selector TXT' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e2'], kind: 'health', ratePerSec: 1.0 }
      ]
    },
    {
      step: 7,
      shortLabel: 'DMARC',
      badge: 'SOLUTION',
      title: 'DMARC: Alinhamento do Cabeçalho From e Política de Rejeição',
      summary: [
        'O DMARC exige que o domínio do cabeçalho From: (visto pelo usuário) esteja alinhado com SPF ou DKIM.',
        'Além disso, define a política para falhas (p=none, p=quarantine ou p=reject) e envia relatórios agregados RUA.'
      ],
      changes: [{ op: '+', text: 'Política DMARC p=reject bloqueando phishing com From falsificado' }],
      metrics: [
        { id: 'align', label: 'Alinhamento', value: 'From: == SPF/DKIM', tone: 'good', changed: true },
        { id: 'policy', label: 'Políticas', value: 'none → quarantine → reject', tone: 'good' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: 'Phishing', sublabel: 'From: empresa.com', pos: POS.sender, tone: 'rose', status: 'warning' },
        { id: 'mta', kind: 'gateway', label: 'Motor DMARC', sublabel: 'Falha alinhamento', pos: POS.gwA, tone: 'teal', status: 'healthy', badge: { text: 'p=reject', tone: 'ok', position: 'top' } },
        { id: 'inbox', kind: 'client', label: 'Caixa Postal', pos: POS.receiver, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'mta', style: 'severed' },
        { id: 'e2', from: 'mta', to: 'inbox', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.5, failAtProgress: 0.85 }]
    },
    {
      step: 8,
      shortLabel: 'Resumo',
      badge: 'RECAP',
      title: 'Defesa em Camadas para Pacotes, Nomes e E-mail',
      summary: [
        'IPsec protege o tráfego IP em trânsito (L3); DNSSEC garante a autenticidade da resolução de nomes.',
        'Juntos, SPF + DKIM + DMARC com p=reject fecham a porta contra falsificação direta do seu domínio em e-mails.'
      ],
      metrics: [
        { id: 'l3', label: 'Rede (L3)', value: 'IPsec ESP Túnel', tone: 'good' },
        { id: 'dns', label: 'Nomes', value: 'DNSSEC (RRSIG)', tone: 'good' },
        { id: 'mail', label: 'E-mail', value: 'SPF+DKIM+DMARC', tone: 'good' }
      ],
      nodes: [
        { id: 'ipsec', kind: 'gateway', label: 'IPsec (L3)', pos: POS.sender, tone: 'violet', status: 'healthy' },
        { id: 'dnssec', kind: 'database', label: 'DNSSEC', pos: POS.gwA, tone: 'amber', status: 'healthy' },
        { id: 'dmarc', kind: 'orchestrator', label: 'SPF+DKIM+DMARC', pos: POS.receiver, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ipsec', to: 'dnssec', style: 'solid' },
        { id: 'e2', from: 'dnssec', to: 'dmarc', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.4 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Laboratório: IPsec, DNSSEC e Tríade de E-mail',
      summary: [
        'Alterne a trilha entre E-mail (SPF/DKIM/DMARC), DNSSEC e IPsec para ver o impacto de cada configuração.',
        'Teste o que acontece quando p=none está ativo ou quando o modo AH substitui o ESP.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'spoofStatus', label: 'Spoofing de Domínio', value: 'Rejeitado (550)', tone: 'good' },
        { id: 'align', label: 'Alinhamento DMARC', value: 'SPF + DKIM', tone: 'good' },
        { id: 'policy', label: 'Política p=', value: 'REJECT', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Escolha a trilha (E-mail, DNSSEC ou IPsec) e ajuste os parâmetros abaixo.',
    controls: [
      {
        kind: 'select',
        id: 'track',
        label: 'Protocolo / Cenário',
        defaultValue: 'email',
        options: [
          { value: 'email', label: 'E-mail (SPF + DKIM + DMARC)' },
          { value: 'dnssec', label: 'DNSSEC (Integridade DNS)' },
          { value: 'ipsec', label: 'IPsec (AH vs ESP / Túnel)' }
        ]
      },
      {
        kind: 'select',
        id: 'dmarc',
        label: 'Política DMARC',
        defaultValue: 'reject',
        options: [
          { value: 'none', label: 'p=none (Só monitorar)' },
          { value: 'quarantine', label: 'p=quarantine (Spam)' },
          { value: 'reject', label: 'p=reject (Bloquear)' }
        ]
      },
      {
        kind: 'toggle',
        id: 'spf',
        label: 'SPF Ativo',
        defaultValue: true
      },
      {
        kind: 'toggle',
        id: 'dkim',
        label: 'DKIM Ativo',
        defaultValue: true
      },
      {
        kind: 'toggle',
        id: 'dnssec',
        label: 'DNSSEC Ativo',
        defaultValue: true
      },
      {
        kind: 'select',
        id: 'ipsecMode',
        label: 'Modo IPsec',
        defaultValue: 'esp-tunnel',
        options: [
          { value: 'ah-transport', label: 'AH (Só Integridade)' },
          { value: 'esp-transport', label: 'ESP Transporte' },
          { value: 'esp-tunnel', label: 'ESP Túnel (VPN)' }
        ]
      }
    ],
    initialState: {
      track: 'email',
      dmarc: 'reject',
      spf: true,
      dkim: true,
      dnssec: true,
      ipsecMode: 'esp-tunnel'
    },
    computeScene: computeProtocolsSandbox
  }
};
