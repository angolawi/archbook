import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Detecção Baseada em IoCs vs Detecção Baseada em TTPs (ATT&CK)',
      strengths: 'IoCs geram bloqueios rápidos; TTPs detectam variantes inéditas mesmo quando o atacante troca IPs e hashes.',
      weaknesses: 'IoCs expiram rápido; regras de TTPs exigem mais contexto e tuning.',
      bestFor: 'IoCs para bloqueio imediato e TTPs no SIEM/EDR/NDR para detecção resiliente.'
    },
    {
      approach: 'Red Team Independente vs Exercício Purple Team',
      strengths: 'Red Team mede eficácia real sem viés; Purple Team acelera criação de detecções.',
      weaknesses: 'Red Team sem retorno não fecha lacunas; Purple Team não testa fator surpresa.',
      bestFor: 'Purple Team frequente complementado por Red Team periódico.'
    }
  ],
  failureModes: [
    {
      name: 'Logs Sem Sincronização NTP',
      symptom: 'Timestamps divergentes impedem reconstruir a linha do tempo do ataque.',
      mitigation: 'Padronizar NTP autenticado e UTC em toda a infraestrutura (NIST SP 800-92).'
    },
    {
      name: 'Erradicação Incompleta',
      symptom: 'Backdoor secundário no AD permite retorno do atacante.',
      mitigation: 'Executar threat hunting completo por persistência antes de recuperar.'
    }
  ],
  codeExample: {
    title: 'Bundle STIX 2.1 (NIST 800-150) & Regra de Correlação ATT&CK',
    summary: 'Representação estruturada de indicador de C2 associado a técnica MITRE ATT&CK para consumo automatizado via TAXII.'
  },
  quiz: {
    'cti-fgv-1': {
      question: 'Em um banco, o Red Team realizou uma simulação anual e conseguiu comprometer um servidor de aplicação sem que nenhum alerta fosse gerado no SIEM. Para acelerar a correção dessa lacuna e ajustar continuamente as regras de detecção em conjunto com os analistas do SOC, a liderança de segurança deve instituir:',
      options: [
        'Apenas bloqueio estático de hashes MD5 no antivírus legado',
        'Exercícios de Purple Team, unindo Red e Blue Teams em ciclos colaborativos para testar TTPs e afinar detecções',
        'Desativação dos sensores EDR durante o horário comercial',
        'Substituição do SIEM por um servidor DHCP',
        'Proibição de testes ofensivos em ambientes de homologação'
      ],
      explanation: 'O Purple Team promove colaboração direta entre ataque e defesa para validar hipóteses e melhorar regras de detecção.'
    },
    'cti-fgv-2': {
      question: 'Um SOC recebe milhares de alertas por dia baseados em listas públicas de IPs maliciosos que mudam a cada hora, consumindo toda a equipe de triagem sem detectar campanhas avançadas (APTs). Aplicando o conceito da Pirâmide da Dor e do MITRE ATT&CK, a estratégia mais resiliente consiste em:',
      options: [
        'Aumentar a frequência de coleta de hashes MD5 apenas',
        'Migrar o foco das regras de detecção para TTPs (táticas, técnicas e procedimentos), que impõem o maior custo de adaptação ao atacante',
        'Desligar os logs do Active Directory para reduzir ruído',
        'Confiar exclusivamente no firewall stateless de borda',
        'Ignorar alertas de movimento lateral na rede interna'
      ],
      explanation: 'TTPs estão no topo da Pirâmide da Dor: impõem o maior custo de mudança ao adversário.'
    },
    'cti-fgv-3': {
      question: 'Em um ambiente corporativo com diversos equipamentos legados e appliances de rede que não suportam a instalação de agentes EDR, o SOC precisa detectar movimento lateral Leste-Oeste e canais de Comando e Controle (C2). A solução projetada especificamente para preencher essa lacuna via análise comportamental de tráfego é:',
      options: [
        'SAST (Static Application Security Testing)',
        'NDR (Network Detection and Response)',
        'PAM (Privileged Access Management)',
        'HSM (Hardware Security Module)',
        'WAF (Web Application Firewall) apenas na porta 80'
      ],
      explanation: 'O NDR monitora o tráfego de rede interno e externo sem depender de agentes nos endpoints.'
    },
    'cti-fgv-4': {
      question: 'Ao alinhar o plano de resposta a incidentes da instituição à revisão mais recente do guia do NIST (NIST SP 800-61 r3), um auditor observa corretamente que o documento:',
      options: [
        'É um Perfil Comunitário estruturado nas seis funções do NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover)',
        'Proíbe o uso de automação SOAR em centros de operações de segurança',
        'Aplica-se exclusivamente a incidentes físicos de incêndio',
        'Substitui o compartilhamento de CTI por listas em papel',
        'Dispensa lições aprendidas após a recuperação'
      ],
      explanation: 'O NIST SP 800-61 r3 integra a gestão de incidentes diretamente às 6 funções do NIST CSF 2.0.'
    },
    'cti-fgv-5': {
      question: 'Durante a investigação de um incidente de intrusão envolvendo cinco servidores Linux, o analista percebe que cada máquina registra logs em fuso horário local distinto, com desvios de até 8 minutos entre si, inviabilizando a correlação exata dos eventos. Segundo o NIST SP 800-92, qual controle básico foi negligenciado?',
      options: [
        'Uso de algoritmos de criptografia pós-quântica ML-DSA nos cabos Ethernet',
        'Sincronização centralizada de relógios via NTP (com padrão UTC) e proteção de integridade dos registros',
        'Compactação dos logs no modo AES-ECB',
        'Armazenamento exclusivo dos logs na memória RAM volátil',
        'Desativação do protocolo syslog'
      ],
      explanation: 'O NIST SP 800-92 exige sincronização temporal (NTP/UTC) e integridade para correlação confiável.'
    },
    'cti-ceb-1': {
      question: '[CEBRASPE] No contexto de Cyber Threat Intelligence (NIST SP 800-150), os padrões STIX e TAXII são utilizados respectivamente para estruturar informações de ameaças e transportá-las de forma automatizada.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. STIX define o formato estruturado dos objetos de ameaça; TAXII define o protocolo de transporte.'
    },
    'cti-ceb-2': {
      question: '[CEBRASPE] Na Pirâmide da Dor, os Indicadores de Comprometimento (IoCs) baseados em hashes de arquivos ocupam o topo da pirâmide por serem os mais difíceis de serem alterados pelos atacantes.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Hashes estão na base da pirâmide; TTPs ocupam o topo.'
    },
    'cti-ceb-3': {
      question: '[CEBRASPE] Uma plataforma SOAR complementa o SIEM ao orquestrar e automatizar playbooks de enriquecimento e contenção de incidentes, reduzindo o tempo médio de resposta (MTTR).',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. O SIEM correlaciona e alerta; o SOAR automatiza ações de resposta.'
    },
    'cti-ceb-4': {
      question: '[CEBRASPE] O referencial MITRE ATT&CK organiza o comportamento de adversários em táticas (objetivos técnicos, como Acesso a Credenciais) e técnicas que descrevem como essas táticas são executadas.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Táticas representam o "porquê" e Técnicas/Subtécnicas representam o "como".'
    },
    'cti-ceb-5': {
      question: '[CEBRASPE] O XDR diferencia-se do EDR tradicional por correlacionar telemetria de múltiplos domínios, como endpoints, rede, identidade, nuvem e correio eletrônico, em uma visão unificada.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. XDR amplia a detecção e resposta para além do endpoint isolado.'
    },
    'cti-ceb-6': {
      question: '[CEBRASPE] Na etapa de contenção de um incidente cibernético, deve-se priorizar a formatação imediata do disco rígido afetado antes de preservar memória RAM ou registros de rede, garantindo erradicação rápida.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Deve-se conter preservando evidências voláteis e logs antes de erradicar e reconstruir.'
    },
    'cti-ceb-7': {
      question: '[CEBRASPE] A erradicação completa de um incidente exige remover mecanismos de persistência deixados pelo atacante (como contas ocultas, tarefas agendadas e backdoors) e corrigir a causa raiz antes da recuperação.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Recuperar sem erradicar a persistência leva à reinfecção imediata.'
    },
    'cti-ceb-8': {
      question: '[CEBRASPE] Soluções BAS (Breach and Attack Simulation) permitem testar continuamente se os controles de detecção do SOC disparam diante de TTPs conhecidos.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. BAS automatiza simulações contínuas de TTPs para validar a eficácia do Blue Team.'
    },
    'cti-ceb-9': {
      question: '[CEBRASPE] O compartilhamento de CTI previsto no NIST SP 800-150 dispensa regras de classificação ou sanitização de dados sensíveis antes do envio a outros participantes.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O NIST SP 800-150 exige sanitização/anonimização e uso de protocolos como TLP antes de compartilhar.'
    },
    'cti-ceb-10': {
      question: '[CEBRASPE] A prevenção de recorrência de incidentes envolve atualizar controles, regras de detecção e processos a partir das lições aprendidas após o encerramento do caso.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. O aprendizado pós-incidente retroalimenta a governança e a detecção.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Um alerta no NDR indica tráfego anômalo de SMB entre uma estação e um controlador de domínio fora do horário comercial. Como conduzir a resposta segundo o NIST SP 800-61 r3?',
      strongAnswerHint: 'Triar via SIEM/EDR/AD (Detect), isolar preservando evidências e revogar sessões (Contenção), caçar persistência (Erradicação), restaurar de imagem limpa (Recover) e criar regra ATT&CK (Govern).'
    }
  ],
  furtherReadingNotes: [
    'Nova revisão alinhada ao CSF 2.0.',
    'Taxonomia de táticas e técnicas adversárias.'
  ]
};
