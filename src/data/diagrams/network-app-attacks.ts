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
  attacker: { gx: -4.2, gy: 1.4 },
  botnet: { gx: -4.2, gy: -1.6 },
  defense: { gx: -0.6, gy: 1.4 },
  target: { gx: 3.4, gy: 1.4 },
  db: { gx: 3.4, gy: -1.6 }
};

function computeAttacksSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const vector = String(state.vector ?? 'ddos-udp');
  const ddosMitigation = Boolean(state.ddosMitigation ?? true);
  const lanGuard = Boolean(state.lanGuard ?? true);
  const appGuard = Boolean(state.appGuard ?? true);

  let mitigated = false;
  let defenseLabel = 'Perímetro';
  let attackLabel = 'Ataque';

  if (vector === 'ddos-udp') {
    attackLabel = 'Botnet DDoS / UDP Flood';
    defenseLabel = ddosMitigation ? 'Scrubbing + Rate Limit' : 'Sem Anti-DDoS';
    mitigated = ddosMitigation;
  } else if (vector === 'spoofing-lan') {
    attackLabel = 'ARP / IP Spoofing + MAC Flood';
    defenseLabel = lanGuard ? 'DAI + Port Security + uRPF' : 'Switch Aberto';
    mitigated = lanGuard;
  } else if (vector === 'dns-poison') {
    attackLabel = 'DNS Cache Poisoning';
    defenseLabel = ddosMitigation ? 'DNSSEC + Porta Aleatória' : 'Resolvedor Sem DNSSEC';
    mitigated = ddosMitigation;
  } else if (vector === 'sqli-xss') {
    attackLabel = 'SQL Injection & XSS';
    defenseLabel = appGuard ? 'Prepared Stmt + CSP + WAF' : 'Concatenação SQL / Sem Escape';
    mitigated = appGuard;
  } else {
    attackLabel = 'Phishing + Zero-Day / Buffer Overflow';
    defenseLabel = appGuard && lanGuard ? 'MFA FIDO2 + ASLR/DEP + EDR' : 'Sem ASLR/MFA/EDR';
    mitigated = appGuard && lanGuard;
  }

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'atk',
      kind: 'users',
      label: attackLabel,
      pos: POS.attacker,
      tone: 'rose',
      status: 'warning'
    },
    {
      id: 'def',
      kind: 'gateway',
      label: defenseLabel,
      pos: POS.defense,
      tone: mitigated ? 'teal' : 'stone',
      status: 'healthy',
      badge: mitigated ? { text: 'MITIGADO', tone: 'ok', position: 'top' } : { text: 'BYPASS', tone: 'danger', position: 'top' }
    },
    {
      id: 'tgt',
      kind: 'server',
      label: 'Alvo (App / Rede)',
      pos: POS.target,
      tone: mitigated ? 'green' : 'rose',
      status: mitigated ? 'healthy' : 'overloaded',
      badge: !mitigated ? { text: 'IMPACTO CRÍTICO', tone: 'danger', position: 'top' } : undefined
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    { id: 'e1', from: 'atk', to: 'def', style: mitigated ? 'severed' : 'solid' },
    { id: 'e2', from: 'def', to: 'tgt', style: mitigated ? 'dashed' : 'solid' }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f1',
      edgeIds: mitigated ? ['e1'] : ['e1', 'e2'],
      kind: mitigated ? 'fail' : 'heavy',
      ratePerSec: vector === 'ddos-udp' ? 2.6 : 1.5,
      failAtProgress: mitigated ? 0.86 : undefined
    }
  ];

  const metrics: MetricCardSpec[] = [
    {
      id: 'status',
      label: 'Resultado',
      value: mitigated ? 'Ataque Contido' : 'Sistema Comprometido',
      tone: mitigated ? 'good' : 'bad'
    },
    {
      id: 'layer',
      label: 'Superfície',
      value: vector === 'sqli-xss' ? 'Aplicação (L7)' : vector === 'spoofing-lan' ? 'Enlace / Rede (L2–L3)' : 'Rede / Humano',
      tone: 'neutral'
    },
    {
      id: 'avail',
      label: 'Disponibilidade / Dados',
      value: mitigated ? 'Preservada' : 'Degradada / Vazada',
      tone: mitigated ? 'good' : 'bad'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const NETWORK_APP_ATTACKS_DIAGRAM: LessonDiagramSpec = {
  slug: 'network-app-attacks',
  legend: ['heavy', 'fail', 'request'],
  steps: [
    {
      step: 1,
      shortLabel: 'Superfície',
      badge: 'PROBLEM',
      title: 'Da Camada Física ao Usuário: Toda Camada Tem Vetores de Ataque',
      summary: [
        'Ataques exploram desde exaustão de largura de banda (L3/L4) e falsificação na LAN (L2) até falhas de memória, SQL e engenharia social.',
        'Mapear cada ataque à sua camada permite escolher a defesa exata em vez de esperar que um único firewall resolva tudo.'
      ],
      metrics: [
        { id: 'layers', label: 'Camadas Alvo', value: 'L2 → L7 → Humano', tone: 'warn' },
        { id: 'goal', label: 'Objetivos', value: 'Indisponibilidade / Roubo', tone: 'bad' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: 'Atacantes', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'l2', kind: 'gateway', label: 'Rede L2–L4', pos: POS.defense, tone: 'amber', status: 'warning' },
        { id: 'l7', kind: 'server', label: 'Aplicação L7 & DB', pos: POS.target, tone: 'blue', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'l2', style: 'solid' },
        { id: 'e2', from: 'l2', to: 'l7', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'heavy', ratePerSec: 1.6 }]
    },
    {
      step: 2,
      shortLabel: 'DoS / DDoS / Botnet',
      badge: 'PROBLEM',
      title: 'DoS, DDoS e Botnets: Exaustão de Recursos por Volume',
      summary: [
        'Um DoS parte de uma única origem; o DDoS coordena milhares de dispositivos infectados (uma Botnet) para esgotar banda, CPU ou tabela de estados.',
        'Mitigação exige absorção distribuída (Anycast/CDN), scrubbing centers e rate limiting na borda.'
      ],
      completedObjectives: [0],
      metrics: [
        { id: 'src', label: 'Origem', value: '1 host (DoS) vs Botnet (DDoS)', tone: 'bad' },
        { id: 'mit', label: 'Defesa', value: 'Anycast + Scrubbing', tone: 'good' }
      ],
      nodes: [
        { id: 'bot1', kind: 'users', label: 'Botnet (10k+ IPs)', pos: POS.botnet, tone: 'rose', status: 'warning' },
        { id: 'bot2', kind: 'users', label: 'Zumbis IoT', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'scrub', kind: 'gateway', label: 'Scrubbing / CDN', pos: POS.defense, tone: 'teal', status: 'healthy', badge: { text: 'ABSORVE FLUXO', tone: 'ok', position: 'top' } },
        { id: 'srv', kind: 'server', label: 'Origem Protegida', pos: POS.target, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'bot1', to: 'scrub', style: 'solid' },
        { id: 'e2', from: 'bot2', to: 'scrub', style: 'solid' },
        { id: 'e3', from: 'scrub', to: 'srv', style: 'dashed' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 2.2, failAtProgress: 0.88 },
        { id: 'f2', edgeIds: ['e2'], kind: 'fail', ratePerSec: 2.2, failAtProgress: 0.88 },
        { id: 'f3', edgeIds: ['e3'], kind: 'request', ratePerSec: 1.0 }
      ]
    },
    {
      step: 3,
      shortLabel: 'UDP Flood & Ping da Morte',
      badge: 'TECHNIQUE',
      title: 'UDP Flood e Ping da Morte (ICMP Malformado)',
      summary: [
        'O UDP Flood envia rajadas massivas de datagramas UDP para portas aleatórias, forçando o alvo a responder ICMP Unreachable e saturando o link.',
        'O clássico Ping da Morte enviava pacotes ICMP fragmentados que ultrapassavam 65.535 bytes na remontagem, causando crash em pilhas antigas.'
      ],
      metrics: [
        { id: 'udp', label: 'UDP Flood', value: 'Saturação volumétrica L4', tone: 'bad' },
        { id: 'pod', label: 'Ping da Morte', value: 'Overflow na remontagem IP', tone: 'warn' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: 'Rajada UDP / ICMP', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'fw', kind: 'gateway', label: 'Filtro L3/L4', sublabel: 'Valida tamanho & rate', pos: POS.defense, tone: 'teal', status: 'healthy' },
        { id: 'srv', kind: 'server', label: 'Host', pos: POS.target, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'fw', style: 'severed' },
        { id: 'e2', from: 'fw', to: 'srv', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 2.0, failAtProgress: 0.86 }]
    },
    {
      step: 4,
      shortLabel: 'MAC Flooding',
      badge: 'TECHNIQUE',
      title: 'MAC Flooding: Esgotando a Tabela CAM do Switch (L2)',
      summary: [
        'Um atacante envia milhares de quadros Ethernet com endereços MAC de origem falsos até lotar a tabela CAM do switch.',
        'Sem espaço na tabela, o switch passa a replicar quadros para todas as portas (fail-open como hub), permitindo sniffing na LAN.'
      ],
      metrics: [
        { id: 'cam', label: 'Alvo', value: 'Tabela CAM do Switch', tone: 'bad' },
        { id: 'fix', label: 'Mitigação', value: 'Port Security (max MAC)', tone: 'good' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: 'Flood MACs Falsos', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'sw', kind: 'gateway', label: 'Switch L2', sublabel: 'Port Security ativo', pos: POS.defense, tone: 'teal', status: 'healthy', badge: { text: 'MAX 2 MACs', tone: 'ok', position: 'top' } },
        { id: 'srv', kind: 'server', label: 'Vítima na LAN', pos: POS.target, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'sw', style: 'severed' },
        { id: 'e2', from: 'sw', to: 'srv', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.8, failAtProgress: 0.85 }]
    },
    {
      step: 5,
      shortLabel: 'IP & ARP Spoofing',
      badge: 'TECHNIQUE',
      title: 'IP Spoofing e ARP Spoofing (MitM na Rede Local)',
      summary: [
        'No IP Spoofing, o atacante forja o IP de origem para ocultar sua identidade ou amplificar DDoS; bloqueia-se com uRPF/BCP 38.',
        'No ARP Spoofing, respostas ARP gratuitas envenenam a tabela da vítima na LAN associando o IP do gateway ao MAC do atacante; bloqueia-se com DAI.'
      ],
      metrics: [
        { id: 'ip', label: 'IP Spoofing', value: 'Mitigado por uRPF (L3)', tone: 'good' },
        { id: 'arp', label: 'ARP Spoofing', value: 'Mitigado por DAI (L2)', tone: 'good' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: 'ARP Gratuito Falso', sublabel: 'GW IP → Meu MAC', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'sw', kind: 'gateway', label: 'Switch (DAI)', sublabel: 'Valida IP↔MAC DHCP', pos: POS.defense, tone: 'teal', status: 'healthy', badge: { text: 'DAI BLOQUEIA', tone: 'ok', position: 'top' } },
        { id: 'gw', kind: 'server', label: 'Gateway Real', pos: POS.target, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'sw', style: 'severed' },
        { id: 'e2', from: 'sw', to: 'gw', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.5, failAtProgress: 0.85 }]
    },
    {
      step: 6,
      shortLabel: 'DNS Poisoning',
      badge: 'TECHNIQUE',
      title: 'DNS Poisoning: Sequestrando a Resolução de Nomes',
      summary: [
        'Injeta registros DNS falsos no cache de um resolvedor recursivo para redirecionar usuários legítimos a servidores falsos.',
        'A defesa definitiva é validar assinaturas criptográficas com DNSSEC e randomizar portas de origem e IDs de transação.'
      ],
      metrics: [
        { id: 'impact', label: 'Impacto', value: 'Redirecionamento Silencioso', tone: 'bad' },
        { id: 'fix', label: 'Defesa', value: 'DNSSEC + Randomização', tone: 'good' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: 'Resposta DNS Falsa', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'res', kind: 'gateway', label: 'Resolvedor (DNSSEC)', pos: POS.defense, tone: 'teal', status: 'healthy', badge: { text: 'RRSIG FALHOU', tone: 'ok', position: 'top' } },
        { id: 'auth', kind: 'database', label: 'DNS Autoritativo Real', pos: POS.target, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'res', style: 'severed' },
        { id: 'e2', from: 'res', to: 'auth', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.4, failAtProgress: 0.85 }]
    },
    {
      step: 7,
      shortLabel: 'Buffer Overflow',
      badge: 'TECHNIQUE',
      title: 'Buffer Overflow: Corrupção de Memória e Execução Remota',
      summary: [
        'Ocorre quando um programa escreve além do limite alocado de um buffer na stack ou heap, sobrescrevendo o endereço de retorno.',
        'Mitigações incluem linguagens memory-safe (Rust/Java/Go), verificação de limites, Stack Canaries, DEP/NX e ASLR.'
      ],
      metrics: [
        { id: 'cause', label: 'Causa Raiz', value: 'Escrita sem bounds check', tone: 'bad' },
        { id: 'fix', label: 'Defesas', value: 'ASLR + DEP/NX + Canaries', tone: 'good' }
      ],
      nodes: [
        { id: 'inp', kind: 'users', label: 'Payload > Buffer', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'os', kind: 'gateway', label: 'ASLR + Stack Canary', pos: POS.defense, tone: 'violet', status: 'healthy', badge: { text: 'ABORTA PROCESSO', tone: 'ok', position: 'top' } },
        { id: 'mem', kind: 'server', label: 'Memória Protegida', pos: POS.target, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'inp', to: 'os', style: 'severed' },
        { id: 'e2', from: 'os', to: 'mem', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.4, failAtProgress: 0.85 }]
    },
    {
      step: 8,
      shortLabel: 'SQL Injection',
      badge: 'TECHNIQUE',
      title: 'SQL Injection (SQLi): Misturando Dados e Comandos no Banco',
      summary: [
        'Quando entradas do usuário são concatenadas diretamente em queries SQL, o atacante altera a estrutura da consulta para ler ou apagar tabelas.',
        'A correção estrutural é usar Prepared Statements / consultas parametrizadas (nunca concatenação) e princípio do menor privilégio no banco.'
      ],
      metrics: [
        { id: 'cause', label: 'Erro Clássico', value: 'Concatenação de strings SQL', tone: 'bad' },
        { id: 'fix', label: 'Solução Definitiva', value: 'Queries Parametrizadas', tone: 'good' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: "' OR 1=1 --", pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'app', kind: 'server', label: 'API (PreparedStatement)', pos: POS.defense, tone: 'teal', status: 'healthy', badge: { text: 'TRATADO COMO DADO', tone: 'ok', position: 'top' } },
        { id: 'db', kind: 'database', label: 'Banco SQL', pos: POS.db, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'app', style: 'solid' },
        { id: 'e2', from: 'app', to: 'db', style: 'solid', label: 'Bind Parameter' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.3 }]
    },
    {
      step: 9,
      shortLabel: 'XSS',
      badge: 'TECHNIQUE',
      title: 'Cross-Site Scripting (XSS): Scripts Maliciosos no Navegador',
      summary: [
        'No XSS (Refletido, Armazenado ou DOM), scripts injetados executam no navegador da vítima podendo roubar sessões ou agir em seu nome.',
        'Mitiga-se com escape contextual na renderização, cookies HttpOnly e Content Security Policy (CSP) restritiva.'
      ],
      metrics: [
        { id: 'types', label: 'Tipos', value: 'Refletido / Armazenado / DOM', tone: 'warn' },
        { id: 'fix', label: 'Defesa', value: 'Escape + HttpOnly + CSP', tone: 'good' }
      ],
      nodes: [
        { id: 'atk', kind: 'users', label: '<script>steal()</script>', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'app', kind: 'server', label: 'App (Auto-Escape + CSP)', pos: POS.defense, tone: 'teal', status: 'healthy', badge: { text: 'SCRIPT BLOQUEADO', tone: 'ok', position: 'top' } },
        { id: 'brw', kind: 'client', label: 'Navegador Vítima', pos: POS.target, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'atk', to: 'app', style: 'severed' },
        { id: 'e2', from: 'app', to: 'brw', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.4, failAtProgress: 0.85 }]
    },
    {
      step: 10,
      shortLabel: 'Phishing & Zero-Day',
      badge: 'INSIGHT',
      title: 'Phishing e Zero-Day Exploits: Quando Assinaturas Não Bastam',
      summary: [
        'Phishing explora o fator humano para roubar credenciais; chaves FIDO2/WebAuthn resistem porque validam a origem criptográfica do domínio.',
        'Zero-day exploits exploram falhas ainda sem patch público — a defesa depende de menor superfície, EDR/XDR comportamental e segmentação.'
      ],
      completedObjectives: [1],
      metrics: [
        { id: 'phish', label: 'Anti-Phishing', value: 'FIDO2 / WebAuthn + DMARC', tone: 'good' },
        { id: 'zday', label: 'Zero-Day', value: 'EDR + Segmentação + Patching', tone: 'good' }
      ],
      nodes: [
        { id: 'ph', kind: 'users', label: 'Phishing / Zero-Day', pos: POS.attacker, tone: 'rose', status: 'warning' },
        { id: 'fido', kind: 'gateway', label: 'FIDO2 + EDR + Microseg', pos: POS.defense, tone: 'violet', status: 'healthy', badge: { text: 'RESILIENTE', tone: 'ok', position: 'top' } },
        { id: 'corp', kind: 'server', label: 'Ativos Críticos', pos: POS.target, tone: 'green', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ph', to: 'fido', style: 'severed' },
        { id: 'e2', from: 'fido', to: 'corp', style: 'dashed' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.4, failAtProgress: 0.85 }]
    },
    {
      step: 11,
      shortLabel: 'Sandbox',
      badge: 'PLAYGROUND',
      title: 'Laboratório: Vetores de Ataque e Contramedidas',
      summary: [
        'Escolha um vetor de ataque (DDoS, Spoofing L2/L3, DNS Poisoning, SQLi/XSS ou Phishing/Zero-Day) e teste o efeito das mitigações.',
        'Note que defesas de rede não param SQLi, assim como WAF não resolve ARP spoofing na LAN.'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'status', label: 'Resultado', value: 'Ataque Contido', tone: 'good' },
        { id: 'layer', label: 'Superfície', value: 'Rede / Humano', tone: 'neutral' },
        { id: 'avail', label: 'Disponibilidade / Dados', value: 'Preservada', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Selecione o vetor de ataque e ative os controles correspondentes para observar a contenção.',
    controls: [
      {
        kind: 'select',
        id: 'vector',
        label: 'Vetor de Ataque',
        defaultValue: 'ddos-udp',
        options: [
          { value: 'ddos-udp', label: 'DDoS / Botnet / UDP Flood' },
          { value: 'spoofing-lan', label: 'ARP / IP Spoofing & MAC Flood' },
          { value: 'dns-poison', label: 'DNS Cache Poisoning' },
          { value: 'sqli-xss', label: 'SQL Injection & XSS' },
          { value: 'phishing-zeroday', label: 'Phishing & Zero-Day / Overflow' }
        ]
      },
      {
        kind: 'toggle',
        id: 'ddosMitigation',
        label: 'Anti-DDoS / DNSSEC / Rate Limit',
        defaultValue: true
      },
      {
        kind: 'toggle',
        id: 'lanGuard',
        label: 'DAI + Port Security + uRPF + EDR',
        defaultValue: true
      },
      {
        kind: 'toggle',
        id: 'appGuard',
        label: 'Prepared Stmt + CSP + FIDO2 + ASLR',
        defaultValue: true
      }
    ],
    initialState: {
      vector: 'ddos-udp',
      ddosMitigation: true,
      lanGuard: true,
      appGuard: true
    },
    computeScene: computeAttacksSandbox
  }
};
