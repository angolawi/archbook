import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "Ativo-Ativo Multi-Região vs Warm Standby vs Cold Backup",
      "strengths": "Ativo-Ativo entrega RTO/RPO próximos de zero; Cold Backup tem custo mínimo.",
      "weaknesses": "Ativo-Ativo dobra custo de infraestrutura; Cold Backup tem RTO de horas/dias.",
      "bestFor": "Ativo-Ativo/Warm Standby para Tier-0; Cold/Imutável para arquivamento."
    }
  ],
  "failureModes": [
    {
      "name": "Backups Online Cifrados Junto com a Produção",
      "symptom": "Ransomware cifra snapshots e compartilhamentos SMB de backup.",
      "mitigation": "Cofres imutáveis (WORM/Object Lock) com credenciais segregadas."
    }
  ],
  "codeExample": {
    "title": "Matriz BIA, Política de Backup 3-2-1-1-0 & Testes DRP (YAML)",
    "summary": "Definição de metas de recuperação por criticidade e governança de testes conforme NIST SP 800-34 r1."
  },
  "quiz": {
    "bcm-fgv-1": {
      "question": "Durante a elaboração da Análise de Impacto nos Negócios (BIA) de um sistema de compensação bancária, definiu-se que a instituição suporta no máximo 2 horas de parada antes de sofrer sanções e danos irreversíveis (MTD), que o sistema deve voltar ao ar em até 45 minutos e que não se tolera perda de dados superior aos últimos 5 minutos. Os valores de RTO e RPO são, respectivamente:",
      "options": [
        "2 horas e 45 minutos",
        "45 minutos e 5 minutos",
        "5 minutos e 45 minutos",
        "45 minutos e 2 horas",
        "5 minutos e 2 horas"
      ],
      "explanation": "RTO (tempo máximo para restaurar o serviço) = 45 min (≤ MTD de 2h); RPO (perda máxima de dados no tempo) = 5 min."
    },
    "bcm-fgv-2": {
      "question": "Um banco utilizava replicação síncrona entre dois datacenters, mas não mantinha backups imutáveis nem air-gapped. Quando um ransomware obteve credenciais de administrador de armazenamento e cifrou os volumes no datacenter primário, a replicação síncrona propagou a cifragem instantaneamente para o datacenter secundário. Qual estratégia corrigiria essa vulnerabilidade mantendo resiliência?",
      "options": [
        "Desativar toda criptografia dos servidores",
        "Armazenar os backups na mesma pasta compartilhada SMB do servidor de produção",
        "Reduzir o RTO para 48 horas",
        "Adotar a estratégia 3-2-1-1-0 mantendo ao menos uma cópia imutável (WORM/Object Lock) ou air-gapped com credenciais isoladas e testes periódicos de restauração",
        "Substituir o firewall por NAT estático"
      ],
      "explanation": "Replicação síncrona protege contra falha física, não contra ataque lógico/ransomware; a imutabilidade (WORM/air-gap) com credenciais segregadas é indispensável."
    },
    "bcm-fgv-3": {
      "question": "Após um incidente envolvendo comprometimento de uma biblioteca de terceiros fornecida por parceiro de software, a auditoria exigiu a implantação de um programa estruturado de Gestão de Riscos Cibernéticos na Cadeia de Suprimentos (C-SCRM). Qual publicação do NIST é a referência específica para essa disciplina?",
      "options": [
        "NIST SP 800-161 Rev. 1",
        "NIST FIPS 203",
        "NIST SP 800-88 Rev. 1",
        "NIST SP 800-101 Rev. 1",
        "NIST SP 800-41 Rev. 1"
      ],
      "explanation": "O NIST SP 800-161 r1 trata especificamente de Cybersecurity Supply Chain Risk Management (C-SCRM)."
    },
    "bcm-fgv-4": {
      "question": "Um arquiteto classifica os controles de segurança de uma nova plataforma: (I) MFA FIDO2 no login; (II) correlação de alertas no SIEM; e (III) execução de playbook SOAR isolando o host comprometido. Segundo a taxonomia clássica de controles, I, II e III são, respectivamente:",
      "options": [
        "Detectivo, Preventivo e Corretivo",
        "Apenas administrativos sem efeito técnico",
        "Responsivo, Físico e Dissuasivo",
        "Corretivo, Preventivo e Detectivo",
        "Preventivo, Detectivo e Responsivo/Corretivo"
      ],
      "explanation": "MFA bloqueia antes (Preventivo); SIEM identifica (Detectivo); SOAR contém e inicia recuperação (Responsivo/Corretivo)."
    },
    "bcm-fgv-5": {
      "question": "Ao testar o Plano de Recuperação de Desastres (DRP) de um ambiente Warm Standby, a equipe opta inicialmente por reunir os líderes técnicos e de negócio em sala para percorrer passo a passo o roteiro de decisão diante de um cenário simulado, sem impactar produção. Conforme o NIST SP 800-34 r1, essa modalidade de exercício denomina-se:",
      "options": [
        "Teste de Penetração Caixa Preta",
        "Failover Paralelo em Produção",
        "Exercício de Mesa (Tabletop Exercise)",
        "Sanitização Purge",
        "Fuzzing Estático"
      ],
      "explanation": "O exercício Tabletop (simulado de mesa) valida papéis, comunicações e decisões do plano sem interromper o ambiente produtivo."
    },
    "bcm-ceb-1": {
      "question": "[CEBRASPE] A Análise de Impacto nos Negócios (BIA) é a etapa que identifica processos críticos, suas dependências e o impacto da interrupção, servindo de base para definir RTO, RPO e MTD.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Sem a BIA, as metas técnicas de recuperação não refletem as prioridades reais do negócio."
    },
    "bcm-ceb-2": {
      "question": "[CEBRASPE] O RTO (Recovery Time Objective) deve ser menor ou igual ao MTD (Maximum Tolerable Downtime) para evitar danos inaceitáveis ao negócio durante uma interrupção.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Se o tempo de retomada (RTO) superar o tempo máximo tolerável (MTD), a organização sofre prejuízo irreversível."
    },
    "bcm-ceb-3": {
      "question": "[CEBRASPE] O RPO (Recovery Point Objective) mede a quantidade máxima de tempo que um sistema pode permanecer fora do ar durante a execução do plano de recuperação.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. RPO mede a perda máxima tolerável de dados (no tempo); quem mede o tempo fora do ar é o RTO."
    },
    "bcm-ceb-4": {
      "question": "[CEBRASPE] O NIST SP 800-53 Rev. 5 incorporou controles de privacidade e de gestão de riscos da cadeia de suprimentos ao mesmo catálogo integrado dos controles de segurança.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. A revisão 5 integrou privacidade (família PT) e supply chain (família SR) ao catálogo unificado de 20 famílias."
    },
    "bcm-ceb-5": {
      "question": "[CEBRASPE] Na regra de backup 3-2-1-1-0, o dígito '0' indica que não deve haver nenhuma cópia de backup armazenada fora da sede da organização.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O '0' significa zero erros verificados em testes periódicos de restauração; a cópia externa está representada no terceiro '1' (offsite)."
    },
    "bcm-ceb-6": {
      "question": "[CEBRASPE] Um Cold Site apresenta custo de manutenção menor que um Hot Site, porém exige um RTO significativamente maior para retomar a operação.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Cold Site não possui servidores nem dados pré-carregados, elevando o tempo de provisionamento e restauração."
    },
    "bcm-ceb-7": {
      "question": "[CEBRASPE] O NIST SP 800-171 Rev. 3 estabelece requisitos para proteger Informações Controladas Não Classificadas (CUI) processadas em ambientes de parceiros e organizações não federais.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. O 800-171 r3 protege CUI fora de sistemas federais diretos."
    },
    "bcm-ceb-8": {
      "question": "[CEBRASPE] Controles detectivos, como sistemas SIEM e sensores NDR, têm como função principal impedir fisicamente que pacotes maliciosos atravessem o perímetro da rede.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Bloquear preventivamente é função de controles preventivos (firewall/IPS); controles detectivos identificam e alertam."
    },
    "bcm-ceb-9": {
      "question": "[CEBRASPE] A exigência de SBOM (Software Bill of Materials) dispensa o monitoramento de fornecedores na cadeia de suprimentos (C-SCRM), pois bloqueia automaticamente qualquer ataque de zero-day.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O SBOM dá visibilidade dos componentes para acelerar triagem de vulnerabilidades (como CVEs), mas não bloqueia ataques zero-day nem substitui controles contínuos de C-SCRM."
    },
    "bcm-ceb-10": {
      "question": "[CEBRASPE] Um Plano de Recuperação de Desastres (DRP) aprovado pela diretoria dispensa atualizações ou testes práticos caso a infraestrutura de produção não sofra alterações físicas de hardware.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Mudanças de software, equipe, credenciais, nuvem e fornecedores tornam o DRP obsoleto rapidamente sem manutenção e testes periódicos."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Um sistema crítico exige RPO = 15 min e RTO = 1 hora, mas um ransomware comprometeu o datacenter primário. Como o DRP garante a retomada?",
      "strongAnswerHint": "Via BIA prévia, replicação contínua (RPO ≤ 15 min), backups imutáveis (WORM/air-gap) fora do domínio AD comprometido, runbooks de failover testados e validação de integridade antes de religar."
    }
  ],
  "furtherReadingNotes": [
    "Guia de continuidade de negócios, BIA, RTO/RPO e DRP.",
    "Catálogo completo de 20 famílias de controles."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "A Arquitetura de Controles de Segurança e a Gestão de Continuidade de Negócios (BCM/DRP) resolvem dois problemas complementares: alinhar controles técnicos (preventivos, detectivos e responsivos) ao risco institucional e garantir que a organização sobreviva a desastres ou ataques destrutivos (como ransomware) dentro de limites toleráveis de parada e perda de dados.",
      "keyPoints": [
        "Controles Preventivos (impedem o evento antes de ocorrer: MFA, firewall Default-Deny, WAF, criptografia, RBAC), Detectivos (identificam anomalias/intrusões: SIEM, IDS, NDR, auditoria) e Responsivos/Corretivos (contêm, erradicam e restauram: SOAR, DRP, rollback, backup imutável).",
        "C-SCRM (Cybersecurity Supply Chain Risk Management): protege a instituição contra riscos originados em fornecedores, software de terceiros, dependências open-source e provedores de nuvem.",
        "BCM vs DRP: BCM (Business Continuity Management) abrange a continuidade integral dos processos de negócio (pessoas, locais, fornecedores, TI); DRP (Disaster Recovery Plan) é o plano técnico focado na recuperação da infraestrutura e sistemas de TI."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: NIST 800-53 r5, 800-161 r1 & 800-34 r1",
      "summary": "Catálogos de controles, gestão de riscos na cadeia de suprimentos e as 7 etapas do planejamento de contingência do NIST SP 800-34 r1.",
      "keyPoints": [
        "NIST SP 800-53 Rev. 5: catálogo com 20 famílias de controles de segurança e privacidade (ex.: AC Access Control, AU Audit & Accountability, CM Configuration Management, CP Contingency Planning, IA Identification & Authentication, IR Incident Response, RA Risk Assessment, SC System & Communications Protection, SR Supply Chain Risk Management, PT PII Processing & Transparency).",
        "NIST SP 800-171 Rev. 3: conjunto derivado focado na proteção de CUI (Controlled Unclassified Information) em sistemas não federais e parceiros/contratados.",
        "NIST SP 800-161 Rev. 1 (C-SCRM): aplica gestão de riscos da cadeia de suprimentos em 3 níveis (Organização, Missão, Sistema); exige inventário de fornecedores críticos, SBOM (Software Bill of Materials), avaliação de proveniência, cláusulas de notificação de incidentes e menor privilégio em acessos B2B.",
        "NIST SP 800-34 Rev. 1 (Contingency Planning) — Fluxo: (1) Política de contingência; (2) BIA (Business Impact Analysis) para mapear processos críticos, dependências e impactos; (3) Identificar controles preventivos; (4) Estratégias de recuperação (Cold/Warm/Hot Site, Ativo-Ativo); (5) Elaborar o plano (BCP/DRP); (6) Treinamento, testes e exercícios (Checklist, Tabletop, Simulação, Failover paralelo/completo); (7) Manutenção contínua do plano.",
        "Métricas Críticas da BIA: RPO (Recovery Point Objective — perda máxima tolerável de dados medida no tempo, define frequência de backup/replicação); RTO (Recovery Time Objective — tempo máximo tolerável para restaurar o serviço); MTD (Maximum Tolerable Downtime — tempo máximo antes de dano irreversível ao negócio). Regra: RTO ≤ MTD.",
        "Backup Resiliente (3-2-1-1-0): 3 cópias dos dados, em 2 mídias distintas, 1 cópia offsite, 1 cópia imutável ou air-gapped (WORM/Object Lock fora do domínio AD comprometível) e 0 erros validados em testes periódicos de restauração."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'O RPO (Recovery Point Objective) indica o tempo máximo que a equipe de TI dispõe para colocar o sistema de volta em produção após um desastre.' -> ERRADO! Quem mede o tempo máximo de indisponibilidade até a retomada é o RTO; o RPO mede a perda máxima aceitável de dados (ponto no tempo do último backup válido).",
        "INVERTIDA DE BANCA: 'Em um plano de continuidade bem dimensionado, o RTO deve ser superior ao MTD para conceder margem de segurança à equipe técnica.' -> ERRADO! O RTO deve ser MENOR ou igual ao MTD (RTO ≤ MTD); se ultrapassar o MTD, o negócio sofre danos irreversíveis.",
        "INVERTIDA DE BANCA: 'Replicação síncrona entre datacenters garante RPO próximo de zero e dispensa completamente backups imutáveis offline/WORM contra ransomware.' -> ERRADO! Replicação síncrona replica também a cifragem ou exclusão maliciosa instantaneamente; apenas backup imutável/air-gapped protege contra ransomware e corrupção lógica."
      ]
    },
    {
      "title": "3. Avaliação de Efetividade, Priorização de Investimentos & Falhas Comuns",
      "summary": "Como medir se os controles funcionam na prática e evitar planos de DR que só existem no papel.",
      "keyPoints": [
        "Avaliação de efetividade: testes de restauração reais, simulações BAS/Purple Team e indicadores (KRIs/KPIs de cobertura, % de backups testados com sucesso, tempo real de failover vs RTO).",
        "Priorização de investimentos: direcionar orçamento para ativos Tier-0 da BIA com maior redução de risco por real investido (ROI de segurança).",
        "Falhas comuns: backups conectados com credenciais do mesmo Active Directory (cifrados pelo ransomware); DRP nunca testado (dependência oculta de DNS/certificados/HSM no site primário)."
      ]
    }
  ]
};
