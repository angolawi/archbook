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
    title: 'Bundle STIX 2.1 (CTI) & Mapeamento MITRE ATT&CK',
    summary: 'Objeto STIX 2.1 (NIST SP 800-150) correlacionando indicador de rede a técnica ATT&CK.'
  },
  quiz: {
    'cti-purple-team-role': {
      question: 'Qual é o objetivo principal de um exercício Purple Team em comparação a um Red Team tradicional?',
      options: [
        'Substituir o firewall de borda por um proxy reverso',
        'Promover colaboração direta entre equipe ofensiva e defensiva para validar controles e ajustar detecções em tempo real',
        'Realizar apenas varredura passiva de portas sem explorar controles',
        'Impedir que o SOC tenha acesso aos logs do ambiente'
      ],
      explanation: 'O Purple Team integra Red e Blue Teams em ciclo colaborativo para testar TTPs e aprimorar alertas.'
    },
    'cti-800-150-stix-taxii': {
      question: 'No contexto de Cyber Threat Intelligence (NIST SP 800-150), quais padrões são amplamente empregados para representar e transportar informações de ameaças?',
      options: [
        'SNMP e MIB',
        'STIX (formato estruturado) e TAXII (protocolo de transporte)',
        'SMTP e POP3',
        'RIP e OSPF'
      ],
      explanation: 'STIX descreve indicadores e TTPs de forma padronizada; TAXII transporta essas informações.'
    },
    'cti-ndr-role': {
      question: 'Qual lacuna de visibilidade uma solução NDR (Network Detection and Response) cobre em complemento ao EDR?',
      options: [
        'Análise estática de código-fonte Java antes do commit',
        'Monitoramento comportamental do tráfego de rede Leste-Oeste, incluindo ativos sem agente (IoT, appliances e servidores legados)',
        'Substituição do HSM para geração de chaves pós-quânticas',
        'Gerenciamento de licenças de software de escritório'
      ],
      explanation: 'O NDR inspeciona tráfego de rede interno e de borda, detectando movimento lateral e C2 mesmo sem agente EDR.'
    },
    'cti-800-61-r3-csf': {
      question: 'Uma atualização estrutural marcante do NIST SP 800-61 r3 em relação às revisões anteriores é:',
      options: [
        'A eliminação da fase de recuperação de incidentes',
        'O alinhamento direto como Perfil Comunitário das 6 funções do NIST CSF 2.0 (Govern, Identify, Protect, Detect, Respond, Recover)',
        'A proibição do uso de SIEM em órgãos públicos',
        'A restrição do guia apenas a redes sem fio Wi-Fi'
      ],
      explanation: 'O NIST SP 800-61 r3 integra resposta a incidentes diretamente ao ciclo do NIST CSF 2.0.'
    },
    'cti-800-92-logs': {
      question: 'De acordo com o NIST SP 800-92 (Log Management), qual prática é essencial para garantir confiabilidade forense e correlação de logs distribuídos?',
      options: [
        'Manter os relógios de cada servidor ajustados manualmente sem NTP',
        'Sincronizar relógios (NTP/UTC), centralizar coleta e proteger a integridade dos registros contra adulteração',
        'Armazenar logs apenas na memória RAM volátil',
        'Permitir que usuários comuns editem arquivos de auditoria'
      ],
      explanation: 'Sincronização temporal (NTP/UTC) e proteção de integridade garantem valor probatório e correlação.'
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
