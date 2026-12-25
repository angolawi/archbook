import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Full Packet Capture (PCAP) vs NetFlow / IPFIX',
      strengths: 'PCAP preserva 100% dos bytes (payload + cabeçalhos); NetFlow consome ~1% do espaço e retém histórico longo.',
      weaknesses: 'PCAP exige storage massivo e sofre com TLS; NetFlow não mostra conteúdo da aplicação.',
      bestFor: 'NetFlow contínuo na borda + PCAP seletivo em incidentes e perícia.'
    },
    {
      approach: 'Roteamento IP Tradicional vs MPLS',
      strengths: 'MPLS oferece Engenharia de Tráfego (MPLS-TE), VPNs L2/L3 (VRF) e comutação rápida por rótulo fixo.',
      weaknesses: 'MPLS adiciona complexidade de sinalização frente a redes IP simples.',
      bestFor: 'Backbones de operadoras, VPNs corporativas MPLS e interconexão multi-serviço.'
    }
  ],
  failureModes: [
    {
      name: 'Logs de CGNAT sem Sincronismo NTP ou sem Porta Lógica',
      symptom: 'Investigação judicial aponta múltiplos suspeitos inocentes que compartilhavam o mesmo IP público.',
      mitigation: 'Registrar IP interno, IP público, porta lógica de origem e timestamp UTC sincronizado via NTP.'
    },
    {
      name: 'Quebra de Cadeia de Custódia em Captura PCAP',
      symptom: 'Evidência digital contestada por ausência de hash ou alteração do arquivo original.',
      mitigation: 'Gerar hash SHA-256 imediatamente após a captura e trabalhar apenas em cópias.'
    }
  ],
  codeExample: {
    title: 'Tupla Forense de CGNAT & Comandos Essenciais de Captura (tcpdump)',
    summary: 'Campos mínimos de log CGNAT para perícia e exemplo de captura PCAP com geração de hash de custódia.'
  },
  quiz: {
    'cebraspe-q176': {
      question: '[CEBRASPE #176] A respeito de VLAN e NAT (Network Address Translation), julgue o próximo item. NAT é um processo que pode ser realizado em um roteador de borda ou em um firewall; esse processo converte o endereço IP de destino em outro endereço IP de origem quando se cumprem os requisitos determinados pelo administrador da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'No NAT de saída tradicional, o roteador traduz o endereço IP de ORIGEM privado para um IP público (ou destino no DNAT), não destino em origem.'
    },
    'cebraspe-q178': {
      question: '[CEBRASPE #178] A respeito de protocolos de comunicação e de infraestrutura de rede, julgue o item seguinte. A PAT (port address translation), ou sobrecarga de NAT (network address translation), utiliza um intervalo de endereços IP ou um único IP com diferentes portas para mapear múltiplas conexões.',
      options: ['Certo', 'Errado'],
      explanation: 'O PAT (NAT Overload) mapeia múltiplos hosts internos para um único IP público diferenciando cada fluxo pela porta lógica.'
    },
    'cebraspe-q345': {
      question: '[CEBRASPE #345] Com relação a protocolos, switching e gerenciamento em redes de computadores, julgue o item a seguir. Em MPLS, os roteadores de trânsito, responsáveis por trocar rótulos e substituir os valores de entrada e saída, são opcionais e especialmente dispensáveis quando o foco de configuração é o desempenho da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'Os roteadores de núcleo/trânsito (LSR — Label Switch Router) são parte essencial do MPLS para comutação rápida por rótulos (Swap).'
    },
    'cebraspe-q346': {
      question: '[CEBRASPE #346] Acerca de rede de computadores e de protocolos de comunicação, julgue o item a seguir. Em uma rede de longa distância que utiliza o padrão MPLS (Multi Protocol Label Switching), a comunicação é do tipo não orientada à conexão, o que permite elevada capacidade de transmissão dos dados.',
      options: ['Certo', 'Errado'],
      explanation: 'O MPLS estabelece caminhos comutados por rótulos (LSPs) previamente sinalizados, operando de forma orientada à conexão (circuitos virtuais L2.5).'
    },
    'cebraspe-q605': {
      question: '[CEBRASPE #605] A respeito de protocolos de comunicação e de infraestrutura de rede, julgue o item seguinte. A SD-WAN (software-defined wide area network) abstrai a conectividade tradicional de linha privada, como o MPLS (multiprotocol label switching), usando uma rede de sobreposição controlada por software.',
      options: ['Certo', 'Errado'],
      explanation: 'A SD-WAN cria uma rede de sobreposição (overlay) controlada por software abstraindo enlaces MPLS e banda larga comuns.'
    },
    'ceb-sdn-plane': {
      question: 'Na arquitetura SDN (Software-Defined Networking), qual é o papel da interface Southbound (como OpenFlow)?',
      options: [
        'Conectar aplicações de negócios ao controlador SDN via REST',
        'Permitir que o controlador SDN programe regras de encaminhamento nas Flow Tables dos switches (Data Plane)',
        'Substituir o cabeçalho IPv6 nos roteadores de borda',
        'Criptografar pacotes de e-mail entre servidores SMTP'
      ],
      explanation: 'A interface Southbound conecta o Controlador SDN (Control Plane) aos switches (Data Plane), instalando regras via OpenFlow/NETCONF.'
    },
    'ceb-forensics-cgnat': {
      question: 'Para identificar univocamente um assinante atrás de CGNAT a partir de um acesso externo, qual conjunto mínimo de dados é indispensável?',
      options: [
        'Apenas o endereço MAC do servidor de destino',
        'IP público, porta lógica de origem e timestamp preciso (UTC)',
        'Somente o IP público e o nome do provedor',
        'Apenas o endereço IP privado 192.168.0.1'
      ],
      explanation: 'No CGNAT, vários clientes compartilham o mesmo IP público; somente IP público + porta lógica de origem + UTC individualiza a sessão.'
    },
    'ceb-forensics-netflow': {
      question: 'Qual é a principal diferença entre uma captura PCAP e registros NetFlow/IPFIX em perícia de redes?',
      options: [
        'NetFlow captura o payload completo e PCAP só registra metadados',
        'PCAP armazena pacotes completos (cabeçalho e payload); NetFlow armazena apenas metadados de fluxos',
        'Ambos armazenam exclusivamente senhas em texto claro',
        'PCAP só funciona em redes Wi-Fi e NetFlow apenas em MPLS'
      ],
      explanation: 'PCAP grava todo o conteúdo do pacote, enquanto NetFlow/IPFIX registra apenas estatísticas e metadados dos fluxos.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Qual a diferença entre LER e LSR em uma rede MPLS?',
      strongAnswerHint: 'LER opera na borda (Push/Pop); LSR opera no núcleo (Swap de rótulos).'
    }
  ],
  furtherReadingNotes: [
    'Arquitetura oficial MPLS (LER, LSR, FEC e LSP).',
    'Padrão IETF baseado no NetFlow v9 para exportação de metadados de fluxo.'
  ]
};
