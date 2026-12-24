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
  supplicant: { gx: -4.2, gy: 1.4 },
  ap: { gx: -0.6, gy: 1.4 },
  radius: { gx: 2.2, gy: -1.6 },
  lan: { gx: 3.8, gy: 1.4 },
  attacker: { gx: -2.4, gy: -2.0 }
};

function computeWifiSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const standard = String(state.standard ?? 'wpa3-ent');
  const contextAuth = Boolean(state.contextAuth ?? true);
  const rogueDevice = Boolean(state.rogueDevice ?? false);

  const isWep = standard === 'wep';
  const isWpaTkip = standard === 'wpa-tkip';
  const isWpa2Psk = standard === 'wpa2-psk';
  const isWpa2Ent = standard === 'wpa2-ent';
  const isWpa3Ent = standard === 'wpa3-ent';

  const offlineDictVuln = isWep || isWpaTkip || isWpa2Psk;
  const blockedByContext = rogueDevice && contextAuth && (isWpa2Ent || isWpa3Ent);
  const accessGranted = !rogueDevice || !blockedByContext;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'cli',
      kind: 'client',
      label: rogueDevice ? 'Dispositivo Não Conforme' : 'Suplicante Corporativo',
      sublabel: rogueDevice ? 'Sem MDM / Fora de hora' : 'Certificado X.509',
      pos: POS.supplicant,
      tone: rogueDevice ? 'rose' : 'blue',
      status: blockedByContext ? 'down' : 'healthy'
    },
    {
      id: 'ap',
      kind: 'gateway',
      label: 'Access Point (802.1X)',
      sublabel: isWep ? 'WEP RC4' : isWpaTkip ? 'WPA TKIP' : isWpa2Psk ? 'WPA2-PSK' : isWpa2Ent ? 'WPA2-Enterprise' : 'WPA3-SAE + PMF',
      pos: POS.ap,
      tone: isWep || isWpaTkip ? 'rose' : isWpa2Psk ? 'amber' : 'teal',
      status: 'healthy',
      badge: blockedByContext ? { text: 'ACESSO NEGADO', tone: 'ok', position: 'top' } : undefined
    },
    ...(isWpa2Ent || isWpa3Ent
      ? [
          {
            id: 'rad',
            kind: 'orchestrator' as const,
            label: contextAuth ? 'RADIUS + Contexto' : 'Servidor RADIUS',
            sublabel: contextAuth ? 'EAP-TLS + Postura/Geo' : 'EAP-TLS',
            pos: POS.radius,
            tone: 'violet' as const,
            status: 'healthy' as const
          }
        ]
      : []),
    {
      id: 'lan',
      kind: 'server',
      label: 'Rede Corporativa',
      pos: POS.lan,
      tone: accessGranted && rogueDevice ? 'rose' : 'green',
      status: accessGranted && rogueDevice ? 'overloaded' : 'healthy',
      badge: accessGranted && rogueDevice ? { text: 'RISCO', tone: 'danger', position: 'top' } : undefined
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'cli', to: 'ap', style: blockedByContext ? 'severed' : isWep || isWpaTkip ? 'solid' : 'dashed' },
    ...(isWpa2Ent || isWpa3Ent
      ? [{ id: 'e2', from: 'ap', to: 'rad', style: 'solid' as const, label: 'EAP / RADIUS' }]
      : []),
    { id: 'e3', from: 'ap', to: 'lan', style: blockedByContext ? 'severed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f1',
      edgeIds: blockedByContext ? ['e1'] : ['e1', 'e3'],
      kind: blockedByContext ? 'fail' : rogueDevice ? 'heavy' : 'cache-hit',
      ratePerSec: 1.5,
      failAtProgress: blockedByContext ? 0.85 : undefined
    },
    ...(isWpa2Ent || isWpa3Ent
      ? [{ id: 'f2', edgeIds: ['e2'], kind: 'health' as const, ratePerSec: 1.1 }]
      : [])
  ];

  const metrics: MetricCardSpec[] = [
    {
      id: 'crypto',
      label: 'Criptografia do Enlace',
      value: isWep ? 'RC4 Quebrado' : isWpaTkip ? 'TKIP Obsoleto' : isWpa3Ent ? 'AES-GCMP + SAE' : 'AES-CCMP',
      tone: isWep || isWpaTkip ? 'bad' : 'good'
    },
    {
      id: 'dict',
      label: 'Dicionário Offline',
      value: offlineDictVuln ? 'Vulnerável' : 'Protegido (EAP/SAE)',
      tone: offlineDictVuln ? 'bad' : 'good'
    },
    {
      id: 'ctx',
      label: 'Controle Contextual',
      value: blockedByContext ? 'Bloqueado por Postura' : rogueDevice ? 'Sem Bloqueio!' : 'Conforme',
      tone: blockedByContext ? 'good' : rogueDevice ? 'bad' : 'good'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const WIRELESS_SECURITY_DIAGRAM: LessonDiagramSpec = {
  slug: 'wireless-security',
  legend: ['heavy', 'cache-hit', 'health', 'fail'],
  steps: [
    {
      step: 1,
      shortLabel: 'Meio Compartilhado',
      badge: 'PROBLEM',
      title: 'No Wi-Fi, o Cabo Está no Ar',
      summary: [
        'Qualquer dispositivo no alcance do rádio pode escutar quadros 802.11 ou subir um Access Point falso (Evil Twin).',
        'Sem autenticação mútua e criptografia forte por sessão, credenciais e dados são capturados passivamente.'
      ],
      metrics: [
        { id: 'medium', label: 'Meio Físico', value: 'Broadcast RF', tone: 'warn' },
        { id: 'sniff', label: 'Escuta Passiva', value: 'Trivial sem cifra', tone: 'bad' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Notebook', pos: POS.supplicant, tone: 'blue', status: 'healthy' },
        { id: 'atk', kind: 'users', label: 'Sniffer / Evil Twin', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'ap', kind: 'gateway', label: 'Access Point', pos: POS.lan, tone: 'stone', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'ap', style: 'dashed' },
        { id: 'e2', from: 'cli', to: 'atk', style: 'solid', label: 'Captura RF' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e2'], kind: 'heavy', ratePerSec: 1.5 }]
    },
    {
      step: 2,
      shortLabel: 'WEP',
      badge: 'PROBLEM',
      title: 'WEP: Por Que o RC4 com IV de 24 Bits Colapsou',
      summary: [
        'O WEP reutiliza vetores de inicialização (IV) curtos de 24 bits sobre a cifra de fluxo RC4.',
        'Capturando poucos milhares de pacotes, ferramentas automatizadas recuperam a chave estática em minutos.'
      ],
      metrics: [
        { id: 'alg', label: 'Algoritmo', value: 'RC4 + IV 24-bit', tone: 'bad' },
        { id: 'crack', label: 'Tempo de Quebra', value: 'Minutos', tone: 'bad' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Cliente WEP', pos: POS.supplicant, tone: 'stone', status: 'warning' },
        { id: 'atk', kind: 'users', label: 'Atacante Passivo', sublabel: 'Colisão de IV', pos: POS.attacker, tone: 'rose', status: 'warning', badge: { text: 'CHAVE QUEBRADA', tone: 'danger', position: 'top' } },
        { id: 'ap', kind: 'gateway', label: 'AP WEP', pos: POS.lan, tone: 'stone', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'ap', style: 'solid' },
        { id: 'e2', from: 'cli', to: 'atk', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'heavy', ratePerSec: 1.6 }]
    },
    {
      step: 3,
      shortLabel: 'WPA (TKIP)',
      badge: 'TECHNIQUE',
      title: 'WPA: TKIP Como Ponte Temporária',
      summary: [
        'O WPA surgiu como correção emergencial compatível com hardware antigo, adicionando mistura de chaves por pacote (TKIP) e MIC.',
        'Ainda baseado em RC4, sofreu ataques práticos e foi oficialmente descontinuado em favor do WPA2/AES.'
      ],
      changes: [{ op: '~', text: 'Troca de chave por pacote (TKIP), mas ainda preso ao RC4' }],
      metrics: [
        { id: 'alg', label: 'Cifra', value: 'TKIP (RC4)', tone: 'warn', changed: true },
        { id: 'status', label: 'Status Atual', value: 'Legado / Descontinuado', tone: 'bad' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Cliente WPA', pos: POS.supplicant, tone: 'amber', status: 'healthy' },
        { id: 'ap', kind: 'gateway', label: 'AP WPA-TKIP', sublabel: 'IV 48-bit + MIC', pos: POS.lan, tone: 'amber', status: 'warning' }
      ],
      edges: [{ id: 'e1', from: 'cli', to: 'ap', style: 'dashed', label: 'TKIP' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'request', ratePerSec: 1.4 }]
    },
    {
      step: 4,
      shortLabel: 'WPA2 (AES)',
      badge: 'SOLUTION',
      title: 'WPA2: AES-CCMP e o Limite do PSK Compartilhado',
      summary: [
        'O WPA2 adotou AES-CCMP (802.11i), garantindo confidencialidade e integridade robustas no enlace.',
        'Porém, no modo pessoal (PSK), todos usam a mesma senha e o 4-way handshake permite ataques de dicionário offline.'
      ],
      changes: [{ op: '+', text: 'Criptografia forte AES-CCMP substituindo RC4/TKIP' }],
      completedObjectives: [0],
      metrics: [
        { id: 'alg', label: 'Cifra', value: 'AES-CCMP', tone: 'good', changed: true },
        { id: 'psk', label: 'Risco PSK', value: 'Dicionário Offline', tone: 'warn' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Cliente WPA2', pos: POS.supplicant, tone: 'blue', status: 'healthy' },
        { id: 'ap', kind: 'gateway', label: 'AP WPA2-PSK', sublabel: '4-Way Handshake', pos: POS.ap, tone: 'teal', status: 'healthy' },
        { id: 'atk', kind: 'users', label: 'Crack Offline', sublabel: 'Captura Handshake', pos: POS.attacker, tone: 'rose', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'ap', style: 'dashed', label: 'AES-CCMP' },
        { id: 'e2', from: 'ap', to: 'atk', style: 'dashed', label: 'EAPOL 4-way' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e2'], kind: 'heavy', ratePerSec: 0.9 }
      ]
    },
    {
      step: 5,
      shortLabel: 'WPA3 (SAE)',
      badge: 'SOLUTION',
      title: 'WPA3: Handshake Dragonfly (SAE) e Forward Secrecy',
      summary: [
        'O WPA3 substitui o PSK clássico pelo SAE (Simultaneous Authentication of Equals), eliminando ataques de dicionário offline.',
        'Garante Forward Secrecy (chaves passadas não são comprometidas se a senha vazar depois) e exige PMF obrigatório.'
      ],
      changes: [{ op: '+', text: 'SAE (Dragonfly) + PMF obrigatório contra deauth spoofing' }],
      metrics: [
        { id: 'dict', label: 'Dicionário Offline', value: 'Bloqueado (SAE)', tone: 'good', changed: true },
        { id: 'fs', label: 'Forward Secrecy', value: 'Sim', tone: 'good', changed: true },
        { id: 'pmf', label: 'Quadros de Gestão', value: 'PMF Obrigatório', tone: 'good' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Cliente WPA3', pos: POS.supplicant, tone: 'blue', status: 'healthy' },
        { id: 'ap', kind: 'gateway', label: 'AP WPA3-SAE', sublabel: 'Dragonfly + PMF', pos: POS.ap, tone: 'green', status: 'healthy', badge: { text: 'FORWARD SECRECY', tone: 'ok', position: 'top' } },
        { id: 'atk', kind: 'users', label: 'Sniffer', pos: POS.attacker, tone: 'rose', status: 'down' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'ap', style: 'dashed', label: 'SAE' },
        { id: 'e2', from: 'ap', to: 'atk', style: 'severed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.6 }]
    },
    {
      step: 6,
      shortLabel: '802.1X',
      badge: 'TECHNIQUE',
      title: 'Protocolo 802.1X: Suplicante, Autenticador e RADIUS',
      summary: [
        'Em redes corporativas, o 802.1X bloqueia a porta do switch ou AP até que o usuário ou dispositivo se autentique.',
        'O AP (Autenticador) apenas repassa mensagens entre o cliente (Suplicante) e o servidor RADIUS (Autenticação).'
      ],
      changes: [{ op: '+', text: 'Identidade individual por usuário/máquina em vez de senha única' }],
      completedObjectives: [1],
      metrics: [
        { id: 'roles', label: 'Papéis 802.1X', value: 'Suplicante / AP / RADIUS', tone: 'good' },
        { id: 'rev', label: 'Revogação', value: 'Individual e Imediata', tone: 'good', changed: true }
      ],
      nodes: [
        { id: 'sup', kind: 'client', label: 'Suplicante', sublabel: 'Notebook / Celular', pos: POS.supplicant, tone: 'blue', status: 'healthy' },
        { id: 'ap', kind: 'gateway', label: 'Autenticador (AP)', sublabel: 'Porta controlada', pos: POS.ap, tone: 'teal', status: 'healthy' },
        { id: 'rad', kind: 'orchestrator', label: 'Servidor RADIUS', sublabel: 'Valida credencial', pos: POS.radius, tone: 'violet', status: 'healthy' },
        { id: 'lan', kind: 'server', label: 'VLAN Corporativa', pos: POS.lan, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'sup', to: 'ap', style: 'solid', label: 'EAPoL' },
        { id: 'e2', from: 'ap', to: 'rad', style: 'solid', label: 'RADIUS' },
        { id: 'e3', from: 'ap', to: 'lan', style: 'solid' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'health', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e1', 'e3'], kind: 'cache-hit', ratePerSec: 1.2 }
      ]
    },
    {
      step: 7,
      shortLabel: 'EAP',
      badge: 'TECHNIQUE',
      title: 'EAP: EAP-TLS vs PEAP e EAP-TTLS',
      summary: [
        'O EAP (Extensible Authentication Protocol) transporta o método de autenticação dentro do 802.1X.',
        'EAP-TLS usa certificados mútuos (padrão ouro, sem senha); PEAP e EAP-TTLS criam um túnel TLS para proteger usuário/senha.'
      ],
      changes: [{ op: '+', text: 'Autenticação mútua por certificado X.509 com EAP-TLS' }],
      metrics: [
        { id: 'eaptls', label: 'EAP-TLS', value: 'Certificados Mútuos', tone: 'good', changed: true },
        { id: 'peap', label: 'PEAP / TTLS', value: 'Túnel TLS + Senha', tone: 'neutral' }
      ],
      nodes: [
        { id: 'sup', kind: 'client', label: 'Suplicante', sublabel: 'Certificado Cliente', pos: POS.supplicant, tone: 'blue', status: 'healthy' },
        { id: 'rad', kind: 'orchestrator', label: 'RADIUS (EAP-TLS)', sublabel: 'Certificado Servidor', pos: POS.lan, tone: 'violet', status: 'healthy', badge: { text: 'MÚTUA TLS', tone: 'ok', position: 'top' } }
      ],
      edges: [{ id: 'e1', from: 'sup', to: 'rad', style: 'dashed', label: 'Túnel EAP-TLS' }],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'cache-hit', ratePerSec: 1.6 }]
    },
    {
      step: 8,
      shortLabel: 'Contexto',
      badge: 'SOLUTION',
      title: 'Autenticação Baseada em Contexto (Zero Trust Wi-Fi)',
      summary: [
        'Além de quem é o usuário, o NAC/RADIUS avalia sinais de contexto: conformidade MDM, antivírus ativo, horário e localização.',
        'Dispositivos fora de conformidade recebem VLAN de quarentena em vez de acesso pleno à rede interna.'
      ],
      changes: [{ op: '+', text: 'Política dinâmica por postura do dispositivo e contexto' }],
      metrics: [
        { id: 'signals', label: 'Sinais', value: 'MDM + Geo + Horário', tone: 'good', changed: true },
        { id: 'vlan', label: 'Ação Dinâmica', value: 'VLAN Corp vs Quarentena', tone: 'good' }
      ],
      nodes: [
        { id: 'cli', kind: 'client', label: 'Dispositivo', sublabel: 'MDM + Postura', pos: POS.supplicant, tone: 'blue', status: 'healthy' },
        { id: 'nac', kind: 'orchestrator', label: 'Motor Contexto / NAC', sublabel: 'Avalia Risco', pos: POS.ap, tone: 'violet', status: 'healthy', badge: { text: 'VLAN DINÂMICA', tone: 'ok', position: 'top' } },
        { id: 'corp', kind: 'server', label: 'VLAN Produção', pos: POS.lan, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'cli', to: 'nac', style: 'solid' },
        { id: 'e2', from: 'nac', to: 'corp', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 9,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Laboratório: Segurança Wi-Fi e Controle 802.1X',
      summary: [
        'Compare WEP, WPA-TKIP, WPA2-PSK, WPA2-Enterprise e WPA3-Enterprise com e sem autenticação baseada em contexto.',
        'Simule um dispositivo não conforme tentando entrar na rede corporativa.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'crypto', label: 'Criptografia do Enlace', value: 'AES-GCMP + SAE', tone: 'good' },
        { id: 'dict', label: 'Dicionário Offline', value: 'Protegido (EAP/SAE)', tone: 'good' },
        { id: 'ctx', label: 'Controle Contextual', value: 'Conforme', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Selecione o padrão Wi-Fi, ative a verificação de contexto e simule um dispositivo fora de conformidade.',
    controls: [
      {
        kind: 'select',
        id: 'standard',
        label: 'Padrão Wi-Fi',
        defaultValue: 'wpa3-ent',
        options: [
          { value: 'wep', label: 'WEP (RC4)' },
          { value: 'wpa-tkip', label: 'WPA (TKIP)' },
          { value: 'wpa2-psk', label: 'WPA2-PSK (Senha Única)' },
          { value: 'wpa2-ent', label: 'WPA2-Enterprise (802.1X)' },
          { value: 'wpa3-ent', label: 'WPA3-Enterprise (SAE + 802.1X)' }
        ]
      },
      {
        kind: 'toggle',
        id: 'contextAuth',
        label: 'Autenticação por Contexto (MDM/Postura)',
        defaultValue: true
      },
      {
        kind: 'toggle',
        id: 'rogueDevice',
        label: 'Simular Dispositivo Não Conforme',
        defaultValue: false
      }
    ],
    initialState: {
      standard: 'wpa3-ent',
      contextAuth: true,
      rogueDevice: false
    },
    computeScene: computeWifiSandbox
  }
};
