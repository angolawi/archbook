import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'IDS (Fora de Banda) vs IPS (Inline)',
      strengths: 'O IDS analisa cópia de tráfego (SPAN/TAP) sem adicionar latência nem risco de derrubar tráfego legítimo; o IPS bloqueia ataques em tempo real.',
      weaknesses: 'O IDS apenas alerta após o pacote passar; um IPS mal calibrado pode gerar falsos positivos e causar indisponibilidade.',
      bestFor: 'IDS em redes sensíveis a latência ou fase de tuning; IPS na borda contra assinaturas de alta confiança.'
    },
    {
      approach: 'Antivírus Tradicional vs EDR vs XDR',
      strengths: 'AV por assinatura consome poucos recursos; EDR traz visibilidade comportamental e isolamento; XDR correlaciona endpoint, rede, nuvem e e-mail.',
      weaknesses: 'AV falha contra ataques fileless/zero-day; EDR isolado não enxerga identidade ou e-mail; XDR exige maior integração.',
      bestFor: 'EDR em toda frota corporativa e XDR quando há múltiplos vetores.'
    },
    {
      approach: 'SIEM vs SOAR',
      strengths: 'SIEM centraliza logs para auditoria e correlação; SOAR automatiza enriquecimento e contenção via playbooks, reduzindo o MTTR.',
      weaknesses: 'SIEM sem triagem gera fadiga de alertas; playbooks SOAR sem guardrails podem isolar servidores críticos por engano.',
      bestFor: 'SIEM como base de visibilidade e conformidade, acoplado a playbooks SOAR.'
    }
  ],
  failureModes: [
    {
      name: 'Falso Positivo em IPS Bloqueando Tráfego Crítico',
      symptom: 'Após atualização de assinaturas, o IPS classifica payloads JSON legítimos como SQLi e derruba o checkout.',
      mitigation: 'Promover novas assinaturas em modo IDS por 24–48h antes de ativar bloqueio inline.'
    },
    {
      name: 'SIEM Cego por Falha Silenciosa de Coleta',
      symptom: 'Um agente de log trava ou o disco enche e incidentes ocorrem sem registro.',
      mitigation: 'Monitorar heartbeat de ingestão por fonte de log no SIEM e alertar quedas abruptas.'
    }
  ],
  codeExample: {
    title: 'Playbook SOAR (YAML) & Regra de Correlação SIEM — Contenção Automatizada',
    summary: 'Exemplo declarativo de regra SIEM correlacionando força bruta + execução suspeita no EDR, acionando playbook SOAR.'
  },
  quiz: {
    'soc-ids-ips': {
      question: 'Qual é a principal diferença operacional entre um IDS e um IPS?',
      options: [
        'O IDS opera apenas na camada 7 e o IPS apenas na camada 2',
        'O IDS analisa uma cópia do tráfego de forma passiva gerando alertas, enquanto o IPS atua inline podendo bloquear pacotes em tempo real',
        'O IDS substitui o firewall e o IPS substitui o antivírus',
        'O IPS não utiliza assinaturas nem análise de anomalias'
      ],
      explanation: 'O IDS fica fora da linha principal (SPAN/TAP) e apenas detecta/alerta; o IPS fica inline e descarta pacotes maliciosos em tempo real.'
    },
    'soc-siem-soar': {
      question: 'Em um SOC moderno, qual papel o SOAR desempenha em complemento ao SIEM?',
      options: [
        'Substitui o servidor DNS para evitar cache poisoning',
        'Executa playbooks automatizados de enriquecimento e resposta a incidentes reduzindo o MTTR',
        'Realiza tradução de endereços privados para públicos (NAT)',
        'Criptografa quadros Wi-Fi no padrão WPA3'
      ],
      explanation: 'O SIEM coleta e correlaciona logs; o SOAR orquestra e automatiza a resposta reduzindo o tempo médio de contenção.'
    },
    'soc-edr-xdr': {
      question: 'Por que o XDR amplia a capacidade de detecção em relação ao EDR tradicional?',
      options: [
        'Porque desativa o firewall para reduzir latência',
        'Porque correlaciona telemetria de endpoints com sinais de rede, identidade, nuvem e e-mail em uma única linha do tempo',
        'Porque funciona apenas por comparação de hashes MD5 em disco',
        'Porque dispensa qualquer registro de logs'
      ],
      explanation: 'O EDR foca no endpoint; o XDR integra e correlaciona telemetria de múltiplas camadas.'
    },
    'soc-nat-proxy': {
      question: 'Qual controle atua tipicamente como intermediário em camada de aplicação (L7) para filtrar URLs, cachear ou autenticar requisições HTTP?',
      options: ['NAT estático', 'Proxy', 'Repeater físico', 'ARP'],
      explanation: 'O NAT traduz IPs/portas em L3/L4; o Proxy encerra a conexão e inspeciona/filtra o protocolo na camada 7.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Explique como Firewall, IPS, EDR, SIEM e SOAR trabalham juntos durante uma tentativa de invasão por phishing.',
      strongAnswerHint: 'Proxy filtra URL; EDR detecta execução anômala; SIEM correlaciona com login; SOAR isola host e revoga tokens.'
    }
  ],
  furtherReadingNotes: [
    'Referência clássica do NIST sobre posicionamento e operação de IDS e IPS.',
    'Estrutura de funções Govern, Identify, Protect, Detect, Respond e Recover aplicada a SOCs.'
  ]
};
