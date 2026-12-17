import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'PostgreSQL GiST tstzrange Exclusion Constraint',
      strengths:
        'Garante matematicamente zero agendamentos sobrepostos para durações arbitrárias de 15/30/60 min dentro do próprio motor do banco (SQLSTATE 23P01), sobrevivendo a quedas de pods, concorrência e caches defasados.',
      weaknesses:
        'A manutenção do índice GiST adiciona leve custo de escrita em comparação a B-Trees simples e exige a extensão btree_gist mais predicados parciais cuidadosos (WHERE status IN (\'HELD\',\'CONFIRMED\')).',
      bestFor:
        'Consultas médicas de duração variável, agendamento de salas cirúrgicas e qualquer sistema onde dois intervalos sobrepostos para um recurso nunca podem commitar.'
    },
    {
      approach: 'Linhas de Slot Discretas Pré-Geradas + UNIQUE',
      strengths:
        'Consultas simples com B-Tree UNIQUE(doctor_id, slot_start) e busca rápida de disponibilidade quando toda consulta tem exatamente a mesma duração fixa (ex.: sempre 15 minutos).',
      weaknesses:
        'Explode o tamanho da tabela em 50k médicos × meses de agenda futura, exige travar múltiplas linhas para consultas de 30/60 min e torna doloroso recalcular mudanças de expediente.',
      bestFor:
        'Campanhas de vacinação de tempo fixo, filas de atendimento padronizado ou encaixes rígidos de 15 minutos sem variação de duração.'
    },
    {
      approach: 'Lock Distribuído no Redis na Aplicação (Isolado)',
      strengths:
        'Baixa latência e fácil de prototipar em torno de uma chave doctor_id mantendo mudanças mínimas no schema do banco de dados.',
      weaknesses:
        'Não garante exclusão mútua diante de pausas de GC, expiração de TTL do lock ou failover do Redis; um portador defasado ainda pode commitar um INSERT sobreposto e duplicar o médico silenciosamente.',
      bestFor:
        'Apenas modelagem de tráfego best-effort ou deduplicação de cliques ruidosos na UI à frente de uma constraint real do banco — nunca como única fonte de corretude.'
    },
    {
      approach: 'Hora Local + Zona IANA vs Armazenamento Só em UTC',
      strengths:
        'Persistir (local_start, duration, clinic_tz) ao lado do tstzrange UTC derivado preserva a intenção humana da clínica ("09:00 local") diante de mudanças legais de Horário de Verão mantendo o índice GiST em instantes absolutos.',
      weaknesses:
        'Exige armazenar duas representações temporais e executar um job em segundo plano de recálculo de tzdata sempre que a IANA atualizar regras de fuso para datas futuras.',
      bestFor:
        'Qualquer domínio de agendamentos futuros (saúde, voos, audiências judiciais, calendários recorrentes) onde o relógio local humano precisa sobreviver a mudanças de Horário de Verão.'
    }
  ],
  failureModes: [
    {
      name: 'Dupla Reserva em Slots de Duração Variável via Write Skew em Checagens na App',
      symptom:
        'Dois pacientes agendam o Dr. Silva para 10:00–10:30 e 10:15–10:45 ao mesmo tempo. Ambas as transações executam SELECT COUNT(*) ... WHERE overlap sob READ COMMITTED ou REPEATABLE READ, leem 0 e commitam linhas sobrepostas.',
      mitigation:
        'Remova lógica check-then-act como guarda principal. Aplique EXCLUDE USING gist (doctor_id WITH =, slot_range WITH &&) WHERE (status IN (\'HELD\', \'CONFIRMED\')) no PostgreSQL e traduza SQLSTATE 23P01 para HTTP 409 Conflict.'
    },
    {
      name: 'Reservas de Cadastro Abandonadas Travando Permanentemente a Agenda sem Sweeper',
      symptom:
        'Pacientes clicam em um horário (criando uma linha HELD) e fecham o navegador no meio do formulário do convênio. Como HELD entra na constraint GiST, horários nobres ficam bloqueados para sempre com o consultório vazio.',
      mitigation:
        'Carimbe toda linha HELD com expires_at = NOW() + INTERVAL \'5 minutes\', rode um sweeper resiliente (ou timer Zeebe) para mudar holds vencidos para EXPIRED e exija WHERE status = \'HELD\' AND expires_at > NOW() na confirmação final.'
    },
    {
      name: 'Mudança de Regra de Horário de Verão Deslocando Consultas Futuras em 1 Hora',
      symptom:
        'Uma consulta marcada com seis meses de antecedência para 09:00 em São Paulo é salva estritamente como 12:00Z. Quando o país altera o Horário de Verão antes da data, o app exibe 12:00Z como 10:00 local — gerando atrasos em cascata.',
      mitigation:
        'Armazene LocalDateTime local + ZoneId IANA canônico (ex.: America/Sao_Paulo) como verdade do agendamento ao lado do tstzrange UTC computado e dispare um job automático de recálculo a cada atualização do tzdata.'
    },
    {
      name: 'Vazamento de PHI via Logs Sem Redação ou Falta de Checagens BOLA',
      symptom:
        'Um usuário autenticado enumera GET /api/v1/appointments/8821 para ler o diagnóstico de outro paciente, ou logs estruturados de exceção despejam nomes, CPF/SSN e notas clínicas em texto aberto nas ferramentas de observabilidade.',
      mitigation:
        'Exija autorização BOLA de tenant + paciente/médico em toda leitura/escrita, criptografe notas clínicas com envelope KMS em nível de campo (AES-GCM), reduza logs a UUIDs opacos e grave todo acesso PHI em um Log de Auditoria WORM à prova de adulteração.'
    }
  ],
  codeExample: {
    title:
      'PostgreSQL GiST Exclusion DDL + Spring Boot 3 (Java 21) Reserva em 2 Fases, Armazenamento IANA e Auditoria HIPAA',
    summary:
      'Garante zero consultas sobrepostas de 15/30/60 min via exclusion constraint btree_gist no PostgreSQL, captura SQLSTATE 23P01 como HTTP 409 Conflict, salva LocalDateTime + ZoneId IANA ao lado do tstzrange UTC e grava trilha imutável HIPAA WORM.'
  },
  quiz: {
    'med-q1': {
      question:
        'Por que uma checagem na aplicação com SELECT COUNT(*) de sobreposição seguida de INSERT (mesmo sob REPEATABLE READ) falha em impedir dupla reserva do Dr. Silva em slots variáveis de 15/30/60 minutos?',
      options: [
        'Porque o PostgreSQL não suporta consultas COUNT(*) dentro de transações.',
        'Porque duas transações concorrentes enxergam cada uma 0 linhas sobrepostas no snapshot e ambas fazem INSERT normalmente (write skew), enquanto uma Exclusion Constraint GiST em tstzrange impede intervalos sobrepostos atomicamente no índice (SQLSTATE 23P01).',
        'Porque REPEATABLE READ cancela automaticamente todos os comandos INSERT após 5 milissegundos.',
        'Porque um índice UNIQUE(doctor_id, start_time) já impede colisões entre 10:00–10:30 e 10:15–10:45.'
      ],
      explanation:
        'Sob MVCC Snapshot Isolation (REPEATABLE READ), transações concorrentes não veem inserções ainda não commitadas umas das outras, fazendo ambos os checks retornarem 0 e commitarem (write skew clássico). Uma exclusion constraint GiST com slot_range WITH && rejeita qualquer intervalo sobreposto atomicamente independentemente da duração.'
    },
    'med-q2': {
      question:
        'Uma clínica agenda um paciente com seis meses de antecedência para 09:00 no horário local de America/Sao_Paulo. Como armazenar o horário para que uma mudança futura de Horário de Verão nunca desloque a agenda do médico em 1 hora?',
      options: [
        'Armazenar apenas um inteiro UTC epoch em milissegundos sem salvar o fuso horário.',
        'Armazenar o timestamp UTC mais o offset numérico "-03:00" como texto.',
        'Armazenar a string do relógio local do navegador do paciente sem nenhum intervalo UTC no servidor.',
        'Armazenar LocalDateTime local + ZoneId IANA canônico (ex.: America/Sao_Paulo) ao lado do tstzrange UTC derivado e recalcular intervalos UTC futuros sempre que o tzdata atualizar.'
      ],
      explanation:
        'Consultas futuras representam intenção de relógio local humano, não um instante astronômico fixo. Salvar (local_start, clinic_tz) preserva 09:00 locais diante de mudanças de Horário de Verão enquanto o tstzrange UTC derivado alimenta o índice GiST e é recalculado de forma limpa quando o tzdata muda.'
    },
    'med-q3': {
      question:
        'Pacientes levam 3–5 minutos para preencher convênio e termos de consentimento no checkout e às vezes fecham a aba no meio. Qual é o padrão mais limpo para evitar perda da vaga sem travar a agenda do médico permanentemente?',
      options: [
        'Manter uma transação PostgreSQL e um row lock abertos durante toda a sessão HTTP de 5 minutos.',
        'Não fazer reserva temporária e só checar disponibilidade depois que o paciente terminar de digitar o formulário.',
        'Usar fluxo de agendamento em duas fases: inserir uma linha HELD com expires_at = NOW() + 5m protegida pela mesma constraint GiST e expirar holds abandonados automaticamente via sweeper ou timer Zeebe verificando expires_at > NOW() ao confirmar.',
        'Guardar a reserva apenas no localStorage do navegador e confiar que o cliente vai liberá-la.'
      ],
      explanation:
        'Segurar uma transação de banco aberta por 5 minutos esgota o pool de conexões, enquanto dispensar o hold causa falhas frustrantes ao enviar o formulário. Uma linha HELD de TTL curto protegida pela exclusion constraint GiST impede disputa e o timer de expiração devolve vagas abandonadas com confiabilidade.'
    },
    'med-q4': {
      question:
        'Qual combinação de proteções resguarda corretamente Dados Protegidos de Saúde (PHI) sob HIPAA e LGPD em um backend de agendamento médico?',
      options: [
        'Aplicar checagens BOLA de tenant + paciente/médico em todo endpoint, criptografar notas clínicas com envelope KMS em nível de campo, logar apenas UUIDs opacos (zero PHI em logs) e gravar toda leitura/escrita PHI em um Log de Auditoria WORM append-only.',
        'Validar apenas a assinatura do JWT no API Gateway e logar payloads completos no Datadog para facilitar o debug.',
        'Criptografar apenas o disco EBS do banco e permitir que qualquer usuário autenticado consulte GET /appointments/{id}.',
        'Armazenar diagnósticos no Redis com TTL de 24 horas e desativar logs de auditoria para economizar IOPS do banco.'
      ],
      explanation:
        'HIPAA e LGPD exigem defesa em profundidade: autorização em nível de objeto (BOLA) bloqueia acesso cruzado entre pacientes, criptografia KMS por campo protege notas clínicas em repouso, redação de logs mantém PHI fora da observabilidade e o log WORM prova quem acessou qual PHI, quando e por quê.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Como você projetaria a busca de disponibilidade ("Cardiologistas livres terça que vem em São Paulo") em 50.000 médicos com escalas semanais recorrentes, feriados, férias e consultas ao vivo sem sobrecarregar o PostgreSQL?',
      strongAnswerHint:
        'Separe escrita e leitura (CQRS): mantenha o PostgreSQL + GiST exclusion como autoridade de agendamento e publique alterações de reservas/escalas/férias via Outbox Transacional no Kafka. Um Slot Projector materializa janelas livres pré-computadas (regras recorrentes menos férias menos intervalos HELD/CONFIRMED) em Redis/Elasticsearch indexados por (especialidade, cidade, data) para busca em ~12 ms. Aceite 100–300 ms de consistência eventual na busca porque o clique de reserva sempre valida estritamente na constraint GiST do PostgreSQL.'
    },
    {
      prompt:
        'Um especialista disputado tem 40 pacientes na fila de espera e um horário das 10:00 cancela 6 horas antes da consulta. Você notificaria todos os 40 de uma vez ou ofertaria sequencialmente — e como evitar corridas e vagas perdidas?',
      strongAnswerHint:
        'Disparar para os 40 pacientes simultaneamente cria manada e 39 erros HTTP 409 frustrantes. Em vez disso, emita AppointmentCancelled via Outbox → Kafka para um Waitlist Matcher que cria uma oferta exclusiva de TTL curto (ex.: 15 minutos via timer Zeebe) para o topo da fila FIFO/prioridade — ou pequenas ondas de 2–3 pacientes se faltarem <2 horas para a consulta. Quando a oferta expira ou é recusada, avança automaticamente para o próximo; a aceitação ainda passa pelo mesmo caminho protegido pelo GiST.'
    },
    {
      prompt:
        'O que acontece se uma clínica trocar o médico de consultório ou o paciente reagendar uma consulta confirmada — como manter lembretes, caches de disponibilidade e logs de auditoria HIPAA totalmente consistentes?',
      strongAnswerHint:
        'Execute o reagendamento em uma única transação PostgreSQL: insira/atualize o novo slot_range (revalidado pela exclusion constraint GiST), cancele o slot anterior (ou atualize no lugar), grave a linha de auditoria HIPAA WORM e adicione o evento AppointmentRescheduled na tabela Outbox no mesmo commit. Consumidores reagem de forma idempotente: o Slot Projector atualiza as chaves de ambos os médico-dias no Redis e o Zeebe cancela os timers antigos de 24h/2h agendando novos timers para o novo instante UTC.'
    }
  ],
  furtherReadingNotes: [
    'Referência oficial sobre constraints EXCLUDE USING gist, classes de operadores, predicados parciais WHERE e como o PostgreSQL garante invariantes de não sobreposição atomicamente.',
    'Aprofundamento em limites de tstzrange (\'[)\'), operador de sobreposição (&&) e indexação GiST para consultas de intervalos temporais de alta performance.',
    'Registro oficial dos identificadores canônicos de fuso horário IANA e das regras históricas e futuras de Horário de Verão usadas por SOs, PostgreSQL e JVM.',
    'Documentação oficial do Departamento de Saúde dos EUA (HHS) cobrindo controle de acesso, trilhas de auditoria, integridade e requisitos de criptografia para PHI eletrônico.'
  ]
};
