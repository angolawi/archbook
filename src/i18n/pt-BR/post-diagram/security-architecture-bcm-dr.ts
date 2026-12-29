import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Ativo-Ativo Multi-Região vs Warm Standby vs Cold Backup',
      strengths: 'Ativo-Ativo entrega RTO/RPO próximos de zero; Cold Backup tem custo mínimo.',
      weaknesses: 'Ativo-Ativo dobra custo de infraestrutura; Cold Backup tem RTO de horas/dias.',
      bestFor: 'Ativo-Ativo/Warm Standby para Tier-0; Cold/Imutável para arquivamento.'
    }
  ],
  failureModes: [
    {
      name: 'Backups Online Cifrados Junto com a Produção',
      symptom: 'Ransomware cifra snapshots e compartilhamentos SMB de backup.',
      mitigation: 'Cofres imutáveis (WORM/Object Lock) com credenciais segregadas.'
    }
  ],
  codeExample: {
    title: 'Matriz BIA & Política de Backup Imutável (YAML)',
    summary: 'Objetivos RTO/RPO por criticidade e política WORM alinhada ao NIST SP 800-34 r1.'
  },
  quiz: {
    'bcm-rto-vs-rpo': {
      question: 'Em Gestão de Continuidade de Negócios (NIST SP 800-34 r1), qual é a diferença exata entre RPO e RTO?',
      options: [
        'RPO mede o custo financeiro do servidor e RTO mede o número de usuários',
        'RPO define a perda máxima aceitável de dados (no tempo), enquanto RTO define o tempo máximo tolerável para restaurar o serviço',
        'RTO deve ser sempre maior que o MTD (Maximum Tolerable Downtime)',
        'Ambos referem-se exclusivamente à largura de banda da rede'
      ],
      explanation: 'RPO trata da perda de dados; RTO trata do tempo de retomada (RTO ≤ MTD).'
    },
    'bcm-bia-purpose': {
      question: 'Qual instrumento do planejamento de continuidade identifica os processos críticos de negócio, suas dependências e o impacto da interrupção para definir RTO e RPO?',
      options: [
        'Análise de Impacto nos Negócios (BIA — Business Impact Analysis)',
        'Tabela ARP',
        'Regra YARA',
        'Protocolo OSPF'
      ],
      explanation: 'A BIA fundamenta as decisões de prioridade, RTO, RPO e DRP.'
    },
    'bcm-backup-32110': {
      question: 'Na estratégia moderna de backup 3-2-1-1-0 contra ransomware, o segundo "1" e o "0" representam respectivamente:',
      options: [
        '1 servidor na nuvem e 0 criptografia',
        '1 cópia imutável ou air-gapped e 0 erros verificados em testes periódicos de restauração',
        '1 fita LTO e 0 usuários autenticados',
        '1 semana de retenção e 0 redundância'
      ],
      explanation: 'Imutabilidade protege contra ransomware e testes garantem restauração sem erros.'
    },
    'bcm-800-53-control-types': {
      question: 'Um sistema SIEM que correlaciona logs para gerar alertas de invasão e um firewall que bloqueia conexões não autorizadas classificam-se, respectivamente, como controles:',
      options: [
        'Corretivo e Físico',
        'Detectivo e Preventivo',
        'Preventivo e Responsivo',
        'Dissuasivo e Compensatório apenas'
      ],
      explanation: 'Firewall bloqueia antes (Preventivo); SIEM identifica e alerta (Detectivo).'
    },
    'bcm-800-161-cscrm': {
      question: 'O foco principal do NIST SP 800-161 r1 (C-SCRM) é:',
      options: [
        'Configurar sub-redes IPv6 SLAAC',
        'Gerenciar riscos de segurança cibernética na cadeia de suprimentos (fornecedores, software de terceiros, componentes e serviços)',
        'Substituir a LGPD no setor privado',
        'Realizar engenharia reversa de malware em Assembly'
      ],
      explanation: 'C-SCRM trata de riscos introduzidos por fornecedores e cadeia de software.'
    }
  },
  interviewQuestions: [
    {
      prompt: 'Um sistema crítico exige RPO = 15 min e RTO = 1 hora, mas um ransomware comprometeu o datacenter primário. Como o DRP garante a retomada?',
      strongAnswerHint: 'BIA prévia, replicação contínua, backups imutáveis (WORM) fora do domínio AD comprometido e runbooks de failover testados.'
    }
  ],
  furtherReadingNotes: [
    'Guia de continuidade de negócios, BIA, RTO/RPO e DRP.',
    'Catálogo completo de 20 famílias de controles.'
  ]
};
