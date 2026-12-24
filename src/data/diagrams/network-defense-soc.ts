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
  users: { gx: -4.4, gy: 1.4 },
  perimeter: { gx: -1.6, gy: 1.4 },
  proxy: { gx: 0.4, gy: -1.6 },
  endpoint: { gx: 1.8, gy: 1.6 },
  soc: { gx: 3.6, gy: -1.4 },
  topCard: { gx: -2.4, gy: -2.8 },
  remote: { gx: -4.4, gy: -1.8 },
  internalDb: { gx: 4.4, gy: 1.6 }
};

function computeDefenseSandbox(
  _baseStep: LessonStepSpec,
  state: SandboxState
): Pick<LessonStepSpec, 'nodes' | 'edges' | 'flows' | 'metrics'> {
  const perimeter = String(state.perimeter ?? 'ngfw-ips');
  const endpoint = String(state.endpoint ?? 'edr');
  const soc = String(state.soc ?? 'siem-soar');
  const scenario = String(state.scenario ?? 'lateral-movement');

  const hasIps = perimeter === 'ngfw-ips';
  const hasProxyNat = perimeter === 'proxy-nat' || hasIps;
  const hasEdr = endpoint === 'edr' || endpoint === 'xdr';
  const hasXdr = endpoint === 'xdr';
  const hasSiem = soc === 'siem' || soc === 'siem-soar';
  const hasSoar = soc === 'siem-soar';

  let blockedAtPerimeter = false;
  let containedAtEndpoint = false;
  let autoResponded = false;

  if (scenario === 'port-scan') {
    blockedAtPerimeter = hasIps || perimeter === 'stateless';
    autoResponded = hasSoar;
  } else if (scenario === 'phishing-c2') {
    blockedAtPerimeter = hasProxyNat && hasIps;
    containedAtEndpoint = hasEdr;
    autoResponded = hasSoar && hasSiem;
  } else {
    // lateral-movement
    blockedAtPerimeter = false; // já está dentro da rede
    containedAtEndpoint = hasXdr || hasEdr;
    autoResponded = hasSoar && (hasXdr || hasSiem);
  }

  const protectedOk = blockedAtPerimeter || containedAtEndpoint || autoResponded;

  const nodes: DiagramNodeSpec[] = [
    {
      id: 'ext',
      kind: 'users',
      label: scenario === 'lateral-movement' ? 'Host Interno' : 'Tráfego Externo',
      sublabel: scenario === 'port-scan' ? 'Varredura SYN' : scenario === 'phishing-c2' ? 'C2 / Phishing' : 'Movimento Lateral',
      pos: POS.users,
      tone: 'rose',
      status: protectedOk ? 'healthy' : 'warning'
    },
    {
      id: 'fw',
      kind: 'gateway',
      label: perimeter === 'stateless' ? 'Firewall Stateless' : perimeter === 'proxy-nat' ? 'NAT + Proxy' : 'NGFW + IPS',
      sublabel: hasIps ? 'Inspeção inline L7' : hasProxyNat ? 'Oculta IP & filtra URL' : 'Regras L3/L4',
      pos: POS.perimeter,
      tone: hasIps ? 'teal' : 'amber',
      status: 'healthy',
      badge: blockedAtPerimeter ? { text: 'BLOQUEADO', tone: 'ok', position: 'top' } : undefined
    },
    {
      id: 'ep',
      kind: 'server',
      label: endpoint === 'av' ? 'Antivírus (Assinatura)' : endpoint === 'edr' ? 'EDR (Comportamento)' : 'XDR (Cross-Layer)',
      sublabel: hasXdr ? 'Endpoint + Rede + ID' : hasEdr ? 'Telemetria de processos' : 'Apenas hash conhecido',
      pos: POS.endpoint,
      tone: hasXdr ? 'violet' : hasEdr ? 'blue' : 'stone',
      status: containedAtEndpoint ? 'healthy' : protectedOk ? 'healthy' : 'overloaded',
      badge: containedAtEndpoint ? { text: 'ISOLADO', tone: 'ok', position: 'top' } : !protectedOk ? { text: 'COMPROMETIDO', tone: 'danger', position: 'top' } : undefined
    },
    {
      id: 'siem',
      kind: 'orchestrator',
      label: soc === 'none' ? 'Logs Isolados' : soc === 'siem' ? 'SIEM' : 'SIEM + SOAR',
      sublabel: hasSoar ? 'Playbook automático' : hasSiem ? 'Correlação de alertas' : 'Sem correlação central',
      pos: POS.soc,
      tone: hasSoar ? 'green' : hasSiem ? 'blue' : 'stone',
      status: soc === 'none' ? 'warning' : 'healthy',
      badge: autoResponded ? { text: 'MTTR < 1m', tone: 'ok', position: 'bottom' } : undefined
    }
  ];

  const edges: DiagramEdgeSpec[] = [
    {
      id: 'e1',
      from: 'ext',
      to: 'fw',
      style: blockedAtPerimeter ? 'severed' : 'solid'
    },
    {
      id: 'e2',
      from: 'fw',
      to: 'ep',
      style: blockedAtPerimeter ? 'dashed' : 'solid'
    },
    {
      id: 'e3',
      from: 'ep',
      to: 'siem',
      style: hasSiem ? 'solid' : 'dashed',
      label: hasSoar ? 'Playbook' : hasSiem ? 'Telemetria' : 'Sem envio'
    }
  ];

  const flows: PacketFlowSpec[] = [
    {
      id: 'f1',
      edgeIds: blockedAtPerimeter ? ['e1'] : ['e1', 'e2'],
      kind: protectedOk ? 'fail' : 'heavy',
      ratePerSec: 1.8,
      failAtProgress: blockedAtPerimeter ? 0.85 : containedAtEndpoint ? 0.92 : undefined
    },
    ...(hasSiem
      ? [{ id: 'f2', edgeIds: ['e3'], kind: 'event' as const, ratePerSec: 1.2 }]
      : [])
  ];

  const metrics: MetricCardSpec[] = [
    {
      id: 'posture',
      label: 'Postura de Defesa',
      value: protectedOk ? 'Contido' : 'Exposto',
      tone: protectedOk ? 'good' : 'bad'
    },
    {
      id: 'visibility',
      label: 'Visibilidade',
      value: hasXdr && hasSiem ? 'Completa (XDR+SIEM)' : hasEdr || hasSiem ? 'Parcial' : 'Cega',
      tone: hasXdr && hasSiem ? 'good' : hasEdr || hasSiem ? 'warn' : 'bad'
    },
    {
      id: 'mttr',
      label: 'Tempo de Resposta (MTTR)',
      value: autoResponded ? '< 1 min (SOAR)' : hasSiem ? '15–45 min (Manual)' : 'Horas / Dias',
      tone: autoResponded ? 'good' : hasSiem ? 'warn' : 'bad'
    }
  ];

  return { nodes, edges, flows, metrics };
}

export const NETWORK_DEFENSE_SOC_DIAGRAM: LessonDiagramSpec = {
  slug: 'network-defense-soc',
  legend: ['request', 'heavy', 'fail', 'event'],
  steps: [
    {
      step: 1,
      shortLabel: 'Perímetro Único',
      badge: 'PROBLEM',
      title: 'A Ilusão da Casca Dura e Miolo Mole',
      summary: [
        'Confiar apenas em um firewall de borda deixa a rede interna exposta após o primeiro clique em phishing.',
        'Sem visibilidade nos endpoints e no tráfego leste-oeste, um invasor se move lateralmente sem ser notado.'
      ],
      callout: {
        kind: 'warn',
        label: 'Ponto Cego',
        text: 'Defesa em profundidade exige múltiplas camadas independentes: perímetro, rede, endpoint e operação (SOC).'
      },
      metrics: [
        { id: 'layers', label: 'Camadas Ativas', value: '1 (Só Borda)', tone: 'bad' },
        { id: 'lateral', label: 'Movimento Lateral', value: 'Sem Visibilidade', tone: 'bad' },
        { id: 'mttr', label: 'Detecção Média', value: 'Dias', tone: 'bad' }
      ],
      nodes: [
        { id: 'u', kind: 'users', label: 'Internet / Atacante', pos: POS.users, tone: 'rose', status: 'warning' },
        { id: 'fw', kind: 'gateway', label: 'Firewall L3/L4', sublabel: 'Porta 443 aberta', pos: POS.perimeter, tone: 'amber', status: 'healthy' },
        { id: 'ep', kind: 'server', label: 'Estação / Servidor', sublabel: 'Sem telemetria', pos: POS.endpoint, tone: 'stone', status: 'overloaded', badge: { text: 'LATERAL', tone: 'danger', position: 'top' } },
        { id: 'db', kind: 'database', label: 'Banco Interno', pos: POS.internalDb, tone: 'stone', status: 'warning' }
      ],
      edges: [
        { id: 'e1', from: 'u', to: 'fw', style: 'solid' },
        { id: 'e2', from: 'fw', to: 'ep', style: 'solid' },
        { id: 'e3', from: 'ep', to: 'db', style: 'solid', label: 'Sem bloqueio' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2', 'e3'], kind: 'heavy', ratePerSec: 1.6 }]
    },
    {
      step: 2,
      shortLabel: 'Firewall',
      badge: 'TECHNIQUE',
      title: 'Firewall: Stateless, Stateful e NGFW',
      summary: [
        'Firewalls stateless filtram pacotes isolados por IP/porta; stateful acompanham o estado da conexão TCP.',
        'Next-Generation Firewalls (NGFW) inspecionam a camada de aplicação (L7) identificando protocolos e usuários.'
      ],
      changes: [{ op: '+', text: 'Inspeção stateful de sessões e políticas L7 no perímetro' }],
      completedObjectives: [0],
      metrics: [
        { id: 'layers', label: 'Camadas Ativas', value: 'Borda L3–L7', tone: 'warn', changed: true },
        { id: 'lateral', label: 'Portas Expostas', value: 'Minimizadas', tone: 'good', changed: true },
        { id: 'mttr', label: 'Bloqueio L4/L7', value: 'Inline (ms)', tone: 'good', changed: true }
      ],
      nodes: [
        { id: 'u', kind: 'users', label: 'Internet', pos: POS.users, tone: 'blue', status: 'healthy' },
        { id: 'fw', kind: 'gateway', label: 'NGFW', sublabel: 'Stateful + L7 App-ID', pos: POS.perimeter, tone: 'teal', status: 'healthy', badge: { text: 'REGRA L7', tone: 'ok', position: 'top' } },
        { id: 'ep', kind: 'server', label: 'Servidores', pos: POS.endpoint, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'u', to: 'fw', style: 'solid' },
        { id: 'e2', from: 'fw', to: 'ep', style: 'solid' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.5 },
        { id: 'f2', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.0, failAtProgress: 0.85 }
      ]
    },
    {
      step: 3,
      shortLabel: 'IDS vs IPS',
      badge: 'TECHNIQUE',
      title: 'IDS (Detecção Passiva) vs IPS (Prevenção Inline)',
      summary: [
        'O IDS recebe uma cópia do tráfego (SPAN/TAP) fora da linha principal: alerta o SOC sem derrubar conexões.',
        'O IPS opera inline no caminho dos pacotes, descartando exploits e varreduras em tempo real.'
      ],
      changes: [{ op: '+', text: 'IPS inline bloqueando assinaturas de exploit antes do servidor' }],
      metrics: [
        { id: 'ids', label: 'IDS (Fora de Banda)', value: 'Alerta sem latência', tone: 'neutral' },
        { id: 'ips', label: 'IPS (Inline)', value: 'Drop em tempo real', tone: 'good', changed: true },
        { id: 'risk', label: 'Risco de Falso Positivo', value: 'Ajuste de regras', tone: 'warn' }
      ],
      nodes: [
        { id: 'u', kind: 'users', label: 'Tráfego', pos: POS.users, tone: 'rose', status: 'warning' },
        { id: 'ips', kind: 'gateway', label: 'IPS Inline', sublabel: 'Bloqueia payload', pos: POS.perimeter, tone: 'teal', status: 'healthy', badge: { text: 'DROP', tone: 'ok', position: 'top' } },
        { id: 'ids', kind: 'orchestrator', label: 'IDS (Cópia TAP)', sublabel: 'Gera alerta', pos: POS.proxy, tone: 'amber', status: 'healthy' },
        { id: 'ep', kind: 'server', label: 'Aplicação', pos: POS.endpoint, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'u', to: 'ips', style: 'solid' },
        { id: 'e2', from: 'ips', to: 'ids', style: 'dashed', label: 'SPAN/TAP' },
        { id: 'e3', from: 'ips', to: 'ep', style: 'solid' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.3, failAtProgress: 0.9 },
        { id: 'f2', edgeIds: ['e1', 'e2'], kind: 'event', ratePerSec: 1.2 }
      ]
    },
    {
      step: 4,
      shortLabel: 'NAT & Proxy',
      badge: 'SOLUTION',
      title: 'NAT e Proxy: Ocultação de Topologia e Mediação L7',
      summary: [
        'O NAT traduz IPs privados internos para IPs públicos, ocultando o endereçamento interno da Internet.',
        'O Proxy (direto ou reverso) encerra a conexão, aplica cache, autenticação e filtragem de URL/conteúdo.'
      ],
      changes: [{ op: '+', text: 'Proxy mediando requisições de saída e entrada em L7' }],
      metrics: [
        { id: 'nat', label: 'NAT', value: 'Tradução IP:Porta (L3/L4)', tone: 'good' },
        { id: 'proxy', label: 'Proxy', value: 'Terminação & Filtro L7', tone: 'good', changed: true },
        { id: 'egress', label: 'Controle de Saída', value: 'Allowlist de domínios', tone: 'good' }
      ],
      nodes: [
        { id: 'ep', kind: 'client', label: 'Rede Privada', sublabel: '10.0.1.0/24', pos: POS.users, tone: 'blue', status: 'healthy' },
        { id: 'nat', kind: 'gateway', label: 'NAT + Proxy', sublabel: 'IP Público + Filtro URL', pos: POS.perimeter, tone: 'teal', status: 'healthy' },
        { id: 'ext', kind: 'server', label: 'Internet / SaaS', pos: POS.endpoint, tone: 'stone', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'ep', to: 'nat', style: 'solid', label: '10.0.1.15' },
        { id: 'e2', from: 'nat', to: 'ext', style: 'solid', label: '203.0.113.5' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'request', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e1'], kind: 'fail', ratePerSec: 0.7, failAtProgress: 0.85 }
      ]
    },
    {
      step: 5,
      shortLabel: 'VPN',
      badge: 'SOLUTION',
      title: 'VPN: Túneis Criptografados em Redes Não Confiáveis',
      summary: [
        'A VPN estende a rede privada sobre a Internet pública usando túneis criptografados (IPsec ou WireGuard/TLS).',
        'Protege trabalho remoto (Remote Access) e interconexão entre matriz e filiais (Site-to-Site).'
      ],
      changes: [{ op: '+', text: 'Túnel criptografado entre usuário remoto e gateway corporativo' }],
      metrics: [
        { id: 'tunnel', label: 'Confidencialidade', value: 'Criptografado', tone: 'good' },
        { id: 'mode', label: 'Modelos', value: 'Site-to-Site / Remote', tone: 'neutral' },
        { id: 'note', label: 'Ressalva', value: 'VPN ≠ Zero Trust', tone: 'warn' }
      ],
      nodes: [
        { id: 'rem', kind: 'client', label: 'Usuário Remoto', sublabel: 'Wi-Fi Público', pos: POS.users, tone: 'blue', status: 'healthy' },
        { id: 'vpn', kind: 'gateway', label: 'Gateway VPN', sublabel: 'Encerra Túnel', pos: POS.perimeter, tone: 'violet', status: 'healthy', badge: { text: 'TÚNEL AES', tone: 'ok', position: 'top' } },
        { id: 'corp', kind: 'server', label: 'Intranet / ERP', pos: POS.endpoint, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'rem', to: 'vpn', style: 'dashed', label: 'Túnel Cifrado' },
        { id: 'e2', from: 'vpn', to: 'corp', style: 'solid' }
      ],
      flows: [{ id: 'f1', edgeIds: ['e1', 'e2'], kind: 'cache-hit', ratePerSec: 1.5 }]
    },
    {
      step: 6,
      shortLabel: 'AV vs EDR',
      badge: 'TECHNIQUE',
      title: 'Antivírus Tradicional vs EDR (Endpoint Detection & Response)',
      summary: [
        'Antivírus clássico compara hashes e assinaturas conhecidas em disco — falha diante de scripts em memória (fileless).',
        'O EDR grava telemetria contínua de processos, registro e conexões, permitindo caçar ameaças e isolar o host.'
      ],
      changes: [{ op: '+', text: 'Agente EDR monitorando árvore de processos e memória' }],
      metrics: [
        { id: 'av', label: 'Antivírus', value: 'Assinatura / Heurística', tone: 'warn' },
        { id: 'edr', label: 'EDR', value: 'Comportamental + Isolamento', tone: 'good', changed: true },
        { id: 'fileless', label: 'Ataque Fileless', value: 'Detectado pelo EDR', tone: 'good' }
      ],
      nodes: [
        { id: 'proc', kind: 'client', label: 'PowerShell Suspeito', sublabel: 'Execução em memória', pos: POS.users, tone: 'rose', status: 'warning' },
        { id: 'edr', kind: 'server', label: 'Agente EDR', sublabel: 'Árvore de processos', pos: POS.perimeter, tone: 'blue', status: 'healthy', badge: { text: 'QUARENTENA', tone: 'ok', position: 'top' } },
        { id: 'soc', kind: 'orchestrator', label: 'Console EDR', pos: POS.endpoint, tone: 'violet', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'proc', to: 'edr', style: 'severed' },
        { id: 'e2', from: 'edr', to: 'soc', style: 'solid', label: 'Árvore + Hash' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'fail', ratePerSec: 1.2, failAtProgress: 0.85 },
        { id: 'f2', edgeIds: ['e2'], kind: 'event', ratePerSec: 1.4 }
      ]
    },
    {
      step: 7,
      shortLabel: 'XDR',
      badge: 'SOLUTION',
      title: 'XDR: Correlação Estendida Além do Endpoint',
      summary: [
        'O XDR (Extended Detection and Response) unifica telemetria de endpoints, rede, identidade, e-mail e nuvem.',
        'Permite enxergar a cadeia inteira: do e-mail de phishing ao token roubado e à chamada suspeita na API.'
      ],
      changes: [{ op: '+', text: 'Correlação nativa entre e-mail, identidade, rede e endpoint' }],
      metrics: [
        { id: 'scope', label: 'Escopo XDR', value: 'Endpoint + Rede + Cloud + ID', tone: 'good', changed: true },
        { id: 'noise', label: 'Fadiga de Alertas', value: 'Reduzida (Incidentes)', tone: 'good' }
      ],
      nodes: [
        { id: 'mail', kind: 'gateway', label: 'Gateway E-mail', pos: POS.remote, tone: 'amber', status: 'healthy' },
        { id: 'ep', kind: 'server', label: 'EDR Endpoint', pos: POS.users, tone: 'blue', status: 'healthy' },
        { id: 'xdr', kind: 'orchestrator', label: 'Motor XDR', sublabel: 'Correlação Cross-Layer', pos: POS.perimeter, tone: 'violet', status: 'healthy', badge: { text: '1 INCIDENTE', tone: 'ok', position: 'top' } },
        { id: 'fw', kind: 'gateway', label: 'Firewall / Nuvem', pos: POS.endpoint, tone: 'teal', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'mail', to: 'xdr', style: 'solid' },
        { id: 'e2', from: 'ep', to: 'xdr', style: 'solid' },
        { id: 'e3', from: 'fw', to: 'xdr', style: 'solid' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 1.0 },
        { id: 'f2', edgeIds: ['e2'], kind: 'event', ratePerSec: 1.2 },
        { id: 'f3', edgeIds: ['e3'], kind: 'event', ratePerSec: 1.1 }
      ]
    },
    {
      step: 8,
      shortLabel: 'SIEM',
      badge: 'TECHNIQUE',
      title: 'SIEM: Centralização, Normalização e Correlação de Logs',
      summary: [
        'O SIEM ingere logs de firewalls, proxies, AD/IdP, bancos e servidores em um repositório central imutável.',
        'Regras de correlação cruzam eventos (ex.: 10 falhas de login + login de país incomum) para gerar alertas priorizados.'
      ],
      changes: [{ op: '+', text: 'Coleta centralizada de logs e regras de correlação no SIEM' }],
      completedObjectives: [1],
      metrics: [
        { id: 'logs', label: 'Ingestão', value: 'Todas as Camadas', tone: 'good' },
        { id: 'compliance', label: 'Auditoria / Trilha', value: 'Retenção Central', tone: 'good' },
        { id: 'action', label: 'Resposta', value: 'Analista SOC (Manual)', tone: 'warn' }
      ],
      nodes: [
        { id: 'fw', kind: 'gateway', label: 'Firewall / Proxy', pos: POS.users, tone: 'teal', status: 'healthy' },
        { id: 'ep', kind: 'server', label: 'Servidores / AD', pos: POS.endpoint, tone: 'blue', status: 'healthy' },
        { id: 'siem', kind: 'database', label: 'SIEM', sublabel: 'Normaliza & Correlaciona', pos: POS.soc, tone: 'amber', status: 'healthy', badge: { text: 'ALERTA P1', tone: 'warn', position: 'top' } }
      ],
      edges: [
        { id: 'e1', from: 'fw', to: 'siem', style: 'solid', label: 'Syslog' },
        { id: 'e2', from: 'ep', to: 'siem', style: 'solid', label: 'Eventos' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1'], kind: 'event', ratePerSec: 1.5 },
        { id: 'f2', edgeIds: ['e2'], kind: 'event', ratePerSec: 1.5 }
      ]
    },
    {
      step: 9,
      shortLabel: 'SOAR',
      badge: 'SOLUTION',
      title: 'SOAR: Orquestração e Automação de Resposta no SOC',
      summary: [
        'Enquanto o SIEM detecta, o SOAR executa playbooks automatizados: enriquece IPs em Threat Intel, abre ticket e age.',
        'Em segundos, o SOAR pode revogar a sessão no IdP, isolar o host no EDR e bloquear o IP no firewall.'
      ],
      changes: [{ op: '+', text: 'Playbooks SOAR automatizando contenção em segundos' }],
      metrics: [
        { id: 'mttr', label: 'MTTR', value: '< 1 minuto', tone: 'good', changed: true },
        { id: 'playbook', label: 'Contenção', value: 'Automática (API)', tone: 'good', changed: true },
        { id: 'scale', label: 'Carga do SOC', value: 'Triagem Automatizada', tone: 'good' }
      ],
      nodes: [
        { id: 'siem', kind: 'database', label: 'SIEM', sublabel: 'Dispara Incidente', pos: POS.users, tone: 'amber', status: 'healthy' },
        { id: 'soar', kind: 'orchestrator', label: 'SOAR', sublabel: 'Playbook de Contenção', pos: POS.perimeter, tone: 'green', status: 'healthy', badge: { text: 'AUTO-CONTAIN', tone: 'ok', position: 'top' } },
        { id: 'fw', kind: 'gateway', label: 'Firewall (Block IP)', pos: POS.proxy, tone: 'teal', status: 'healthy' },
        { id: 'edr', kind: 'server', label: 'EDR (Isolar Host)', pos: POS.endpoint, tone: 'blue', status: 'healthy' }
      ],
      edges: [
        { id: 'e1', from: 'siem', to: 'soar', style: 'solid' },
        { id: 'e2', from: 'soar', to: 'fw', style: 'solid', label: 'API Block' },
        { id: 'e3', from: 'soar', to: 'edr', style: 'solid', label: 'Isolate' }
      ],
      flows: [
        { id: 'f1', edgeIds: ['e1', 'e2'], kind: 'compensate', ratePerSec: 1.4 },
        { id: 'f2', edgeIds: ['e1', 'e3'], kind: 'compensate', ratePerSec: 1.4 }
      ]
    },
    {
      step: 10,
      shortLabel: 'Sandbox SOC',
      badge: 'PLAYGROUND',
      title: 'Laboratório: Monte Sua Arquitetura de Defesa (SOC)',
      summary: [
        'Combine controles de perímetro, endpoint e SOC para enfrentar varreduras, phishing C2 e movimento lateral.',
        'Observe como a remoção de uma camada impacta a visibilidade e o tempo de resposta (MTTR).'
      ],
      sandboxEnabled: true,
      metrics: [
        { id: 'posture', label: 'Postura de Defesa', value: 'Contido', tone: 'good' },
        { id: 'visibility', label: 'Visibilidade', value: 'Parcial', tone: 'warn' },
        { id: 'mttr', label: 'Tempo de Resposta (MTTR)', value: '< 1 min (SOAR)', tone: 'good' }
      ],
      nodes: [],
      edges: [],
      flows: []
    }
  ],
  sandbox: {
    hint: 'Alterne o cenário de ataque e ajuste cada camada de defesa para testar bloqueio e MTTR.',
    controls: [
      {
        kind: 'select',
        id: 'scenario',
        label: 'Cenário de Ataque',
        defaultValue: 'lateral-movement',
        options: [
          { value: 'port-scan', label: 'Varredura & Exploit Externo' },
          { value: 'phishing-c2', label: 'Phishing + Canal C2' },
          { value: 'lateral-movement', label: 'Movimento Lateral Interno' }
        ]
      },
      {
        kind: 'select',
        id: 'perimeter',
        label: 'Perímetro & Rede',
        defaultValue: 'ngfw-ips',
        options: [
          { value: 'stateless', label: 'Firewall Stateless L3/L4' },
          { value: 'proxy-nat', label: 'NAT + Proxy L7' },
          { value: 'ngfw-ips', label: 'NGFW + IPS + Proxy/NAT' }
        ]
      },
      {
        kind: 'select',
        id: 'endpoint',
        label: 'Proteção de Endpoint',
        defaultValue: 'edr',
        options: [
          { value: 'av', label: 'Antivírus (Assinatura)' },
          { value: 'edr', label: 'EDR (Comportamental)' },
          { value: 'xdr', label: 'XDR (Cross-Layer)' }
        ]
      },
      {
        kind: 'select',
        id: 'soc',
        label: 'Operação SOC',
        defaultValue: 'siem-soar',
        options: [
          { value: 'none', label: 'Logs Locais (Sem SIEM)' },
          { value: 'siem', label: 'SIEM Centralizado' },
          { value: 'siem-soar', label: 'SIEM + SOAR (Playbooks)' }
        ]
      }
    ],
    initialState: {
      scenario: 'lateral-movement',
      perimeter: 'ngfw-ips',
      endpoint: 'edr',
      soc: 'siem-soar'
    },
    computeScene: computeDefenseSandbox
  }
};
