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
    title: 'Matriz BIA, Política de Backup 3-2-1-1-0 & Testes DRP (YAML)',
    summary: 'Definição de metas de recuperação por criticidade e governança de testes conforme NIST SP 800-34 r1.'
  },
  quiz: {
    'bcm-fgv-1': {
      question: 'Durante a elaboração da Análise de Impacto nos Negócios (BIA) de um sistema de compensação bancária, definiu-se que a instituição suporta no máximo 2 horas de parada antes de sofrer sanções e danos irreversíveis (MTD), que o sistema deve voltar ao ar em até 45 minutos e que não se tolera perda de dados superior aos últimos 5 minutos. Os valores de RTO e RPO são, respectivamente:',
      options: ['2 horas e 45 minutos', '45 minutos e 5 minutos', '5 minutos e 45 minutos', '45 minutos e 2 horas', '5 minutos e 2 horas'],
      explanation: 'RTO (tempo máximo para restaurar o serviço) = 45 min (≤ MTD de 2h); RPO (perda máxima de dados) = 5 min.'
    },
    'bcm-fgv-2': {
      question: 'Um banco utilizava replicação síncrona entre dois datacenters, mas não mantinha backups imutáveis nem air-gapped. Quando um ransomware obteve credenciais de administrador de armazenamento e cifrou os volumes no datacenter primário, a replicação síncrona propagou a cifragem instantaneamente para o datacenter secundário. Qual estratégia corrigiria essa vulnerabilidade mantendo resiliência?',
      options: [
        'Desativar toda criptografia dos servidores',
        'Adotar a estratégia 3-2-1-1-0 mantendo ao menos uma cópia imutável (WORM/Object Lock) ou air-gapped com credenciais isoladas e testes periódicos de restauração',
        'Reduzir o RTO para 48 horas',
        'Armazenar os backups na mesma pasta compartilhada SMB do servidor de produção',
        'Substituir o firewall por NAT estático'
      ],
      explanation: 'Replicação síncrona propaga cifragem maliciosa; imutabilidade (WORM/air-gap) com credenciais segregadas é indispensável.'
    },
    'bcm-fgv-3': {
      question: 'Após um incidente envolvendo comprometimento de uma biblioteca de terceiros fornecida por parceiro de software, a auditoria exigiu a implantação de um programa estruturado de Gestão de Riscos Cibernéticos na Cadeia de Suprimentos (C-SCRM). Qual publicação do NIST é a referência específica para essa disciplina?',
      options: ['NIST SP 800-161 Rev. 1', 'NIST FIPS 203', 'NIST SP 800-88 Rev. 1', 'NIST SP 800-101 Rev. 1', 'NIST SP 800-41 Rev. 1'],
      explanation: 'O NIST SP 800-161 r1 trata especificamente de Cybersecurity Supply Chain Risk Management (C-SCRM).'
    },
    'bcm-fgv-4': {
      question: 'Um arquiteto classifica os controles de segurança de uma nova plataforma: (I) MFA FIDO2 no login; (II) correlação de alertas no SIEM; e (III) execução de playbook SOAR isolando o host comprometido. Segundo a taxonomia clássica de controles, I, II e III são, respectivamente:',
      options: [
        'Detectivo, Preventivo e Corretivo',
        'Preventivo, Detectivo e Responsivo/Corretivo',
        'Responsivo, Físico e Dissuasivo',
        'Corretivo, Preventivo e Detectivo',
        'Apenas administrativos sem efeito técnico'
      ],
      explanation: 'MFA bloqueia antes (Preventivo); SIEM identifica (Detectivo); SOAR contém e inicia recuperação (Responsivo/Corretivo).'
    },
    'bcm-fgv-5': {
      question: 'Ao testar o Plano de Recuperação de Desastres (DRP) de um ambiente Warm Standby, a equipe opta inicialmente por reunir os líderes técnicos e de negócio em sala para percorrer passo a passo o roteiro de decisão diante de um cenário simulado, sem impactar produção. Conforme o NIST SP 800-34 r1, essa modalidade de exercício denomina-se:',
      options: [
        'Teste de Penetração Caixa Preta',
        'Exercício de Mesa (Tabletop Exercise)',
        'Failover Paralelo em Produção',
        'Sanitização Purge',
        'Fuzzing Estático'
      ],
      explanation: 'O exercício Tabletop valida papéis, comunicações e decisões sem interromper produção.'
    },
    'bcm-ceb-1': {
      question: '[CEBRASPE] A Análise de Impacto nos Negócios (BIA) é a etapa que identifica processos críticos, suas dependências e o impacto da interrupção, servindo de base para definir RTO, RPO e MTD.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Sem a BIA, as metas técnicas não refletem as prioridades reais do negócio.'
    },
    'bcm-ceb-2': {
      question: '[CEBRASPE] O RTO (Recovery Time Objective) deve ser menor ou igual ao MTD (Maximum Tolerable Downtime) para evitar danos inaceitáveis ao negócio durante uma interrupção.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Se RTO > MTD, a organização sofre prejuízo irreversível.'
    },
    'bcm-ceb-3': {
      question: '[CEBRASPE] O RPO (Recovery Point Objective) mede a quantidade máxima de tempo que um sistema pode permanecer fora do ar durante a execução do plano de recuperação.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. RPO mede a perda máxima tolerável de dados; quem mede o tempo fora do ar é o RTO.'
    },
    'bcm-ceb-4': {
      question: '[CEBRASPE] O NIST SP 800-53 Rev. 5 incorporou controles de privacidade e de gestão de riscos da cadeia de suprimentos ao mesmo catálogo integrado dos controles de segurança.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. A revisão 5 integrou privacidade (PT) e supply chain (SR) ao catálogo unificado.'
    },
    'bcm-ceb-5': {
      question: '[CEBRASPE] Na regra de backup 3-2-1-1-0, o dígito "0" indica que não deve haver nenhuma cópia de backup armazenada fora da sede da organização.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. O "0" significa zero erros em testes de restauração; a cópia externa está no terceiro "1" (offsite).'
    },
    'bcm-ceb-6': {
      question: '[CEBRASPE] Um Cold Site apresenta custo de manutenção menor que um Hot Site, porém exige um RTO significativamente maior para retomar a operação.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. Cold Site não tem infraestrutura pré-carregada, elevando o tempo de restauração.'
    },
    'bcm-ceb-7': {
      question: '[CEBRASPE] O NIST SP 800-171 Rev. 3 estabelece requisitos para proteger Informações Controladas Não Classificadas (CUI) processadas em ambientes de parceiros e organizações não federais.',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. O 800-171 r3 protege CUI fora de sistemas federais diretos.'
    },
    'bcm-ceb-8': {
      question: '[CEBRASPE] Controles detectivos, como sistemas SIEM e sensores NDR, têm como função principal impedir fisicamente que pacotes maliciosos atravessem o perímetro da rede.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Bloquear antes é função de controles preventivos; detectivos identificam e alertam.'
    },
    'bcm-ceb-9': {
      question: '[CEBRASPE] A exigência de SBOM (Software Bill of Materials) de fornecedores de software é uma prática recomendada no contexto de C-SCRM (NIST SP 800-161 r1).',
      options: ['Certo', 'Errado'],
      explanation: 'CERTO. O SBOM dá visibilidade sobre componentes e dependências de terceiros.'
    },
    'bcm-ceb-10': {
      question: '[CEBRASPE] Um Plano de Recuperação de Desastres (DRP) aprovado pela diretoria dispensa atualizações ou testes práticos caso a infraestrutura de produção não sofra alterações físicas de hardware.',
      options: ['Certo', 'Errado'],
      explanation: 'ERRADO. Mudanças de software, equipe, nuvem e fornecedores exigem manutenção e testes periódicos.'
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
