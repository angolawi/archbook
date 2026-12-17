import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Escopo clínico',
      title: 'Defina o escopo: 50 mil médicos, slots variáveis, zero dupla reserva e HIPAA/LGPD',
      summary: [
        'Comece a entrevista cravando as invariantes: 50.000 médicos em clínicas e fusos diferentes, consultas de 15/30/60 min, fila de espera e lembretes de 24h/2h.',
        'Dois requisitos inegociáveis dominam a arquitetura: zero sobreposição de horários para o mesmo médico e auditoria rigorosa HIPAA/LGPD de todo acesso a PHI.'
      ],
      callout: {
        label: 'Enquadramento de entrevista',
        text: 'Agendamento médico tem QPS moderado (~2k leituras/s, ~150 reservas/s) — o desafio real é corretude estrita de sobreposição, regras de horário de verão e conformidade PHI, não vazão bruta.'
      },
      metrics: {
        doctors: { label: 'MÉDICOS', value: '50.000' },
        durations: { label: 'DURAÇÕES', value: '15 / 30 / 60m' },
        invariant: { label: 'DUPLA RESERVA', value: '0% (Estrito)' },
        compliance: { label: 'CONFORMIDADE', value: 'HIPAA / LGPD' }
      },
      nodes: {
        patients: { label: 'Pacientes\ne Clínicas', badge: 'multi-fuso', bottomPill: 'web e mobile' },
        platform: { label: 'Sistema\nAgenda', badge: '15/30/60 min', bottomPill: 'holds e avisos' },
        'pg-db': { label: 'Postgres\nHorários', badge: 'ACID + PHI', bottomPill: '50 mil médicos' },
        'scope-card': {
          label: 'Requisitos Centrais',
          cardLines: [
            '50k médicos · slots de 15/30/60m',
            'Zero horários sobrepostos (estrito!)',
            'Fila de espera, avisos e audit HIPAA'
          ]
        }
      }
    },
    2: {
      shortLabel: 'Dupla reserva',
      title: 'SELECT-depois-INSERT ingênuo falha sob concorrência — clássico write skew!',
      summary: [
        'Paciente A e Paciente B clicam no horário 10:00–10:30 do Dr. Silva no mesmo milissegundo. Ambos rodam SELECT COUNT(*) ... WHERE overlap e leem 0.',
        'Sob READ COMMITTED ou mesmo REPEATABLE READ (Snapshot Isolation), ambas as transações commitam o INSERT sem erro — agendando dois pacientes com o Dr. Silva às 10:00!'
      ],
      callout: {
        label: 'Por que UNIQUE(doctor_id, start_time) falha',
        text: 'Mesmo um índice UNIQUE composto não pega durações variáveis: 10:00–10:30 e 10:15–10:45 têm horários de início diferentes, mas ainda colidem!'
      },
      changes: [
        'Dois pacientes solicitam Dr. Silva às 10:00–10:30 simultaneamente',
        'Checagem SELECT na aplicação sofre write skew sob MVCC'
      ],
      metrics: {
        'double-book': { label: 'DUPLA RESERVA', value: 'DUPLA RESERVA!' },
        isolation: { label: 'ISOLAMENTO', value: 'MVCC Skew' },
        guard: { label: 'TRAVA NO BD', value: 'Só SELECT app' },
        status: { label: 'DR. SILVA 10:00', value: '2 Pacientes!' }
      },
      nodes: {
        'pat-a': { label: 'Paciente A', badge: '201 Criado!', bottomPill: '10:00–10:30' },
        'pat-b': { label: 'Paciente B', badge: '201 Criado!', bottomPill: '10:15–10:45' },
        'book-api': { label: 'API de\nAgenda', badge: 'ambos leem 0!', bottomPill: 'check-then-act' },
        'pg-db': { label: 'Postgres\nSem Trava', badge: '2 linhas colidem!', bottomPill: 'write skew!' },
        'skew-card': {
          label: 'Corrida Write Skew',
          cardLines: [
            'Tx A: SELECT sobreposição → 0',
            'Tx B: SELECT sobreposição → 0',
            'Ambos INSERT e COMMIT → colidem!'
          ]
        }
      }
    },
    3: {
      shortLabel: 'GiST exclude',
      title: 'Garanta zero sobreposição no PostgreSQL com GiST Exclusion Constraint',
      summary: [
        'Modele cada consulta como um tstzrange e declare EXCLUDE USING gist (doctor_id WITH =, slot_range WITH &&) WHERE (status <> \'CANCELLED\').',
        'O PostgreSQL serializa verificações de intervalos sobrepostos dentro do próprio índice GiST — o Paciente A commita 201 Criado enquanto o Paciente B falha atomicamente com SQLSTATE 23P01 (HTTP 409 Conflito).'
      ],
      callout: {
        label: 'Por que GiST vence locks na aplicação',
        text: 'Trata qualquer colisão de 15/30/60 min em uma única constraint declarativa, vale para todos os pods da API e sobrevive a quedas ou reinícios de Redis sem locks órfãos.'
      },
      changes: [
        'btree_gist EXCLUDE USING gist (doctor_id WITH =, slot_range WITH &&)',
        'Mapeia SQLSTATE 23P01 do PostgreSQL diretamente para HTTP 409 Conflito',
        'Risco de dupla reserva: Write skew → 0% garantido matematicamente'
      ],
      metrics: {
        'double-book': { label: 'DUPLA RESERVA', value: '0% (GiST ✓)' },
        sqlstate: { label: 'CÓDIGO CONFLITO', value: '23P01 → 409' },
        durations: { label: 'QUALQUER SLOT', value: '15 / 30 / 60m' },
        partial: { label: 'CANCELADOS', value: 'Excluídos' }
      },
      nodes: {
        'pat-a': { label: 'Paciente A', badge: '201 Criado ✓', bottomPill: 'garante 10:00' },
        'pat-b': { label: 'Paciente B', badge: '409 Conflito', bottomPill: 'escolhe outro' },
        'book-api': { label: 'API de\nAgenda', badge: 'mapeia 23P01→409', bottomPill: 'pods stateless' },
        'pg-db': { label: 'Postgres\nTrava GiST', badge: '23P01 bloqueia ✓', bottomPill: 'tstzrange &&' },
        'gist-card': {
          label: 'Exclusion Constraint',
          cardLines: [
            'EXCLUDE USING gist (',
            '  doctor_id WITH =, slot_range WITH &&',
            ") WHERE (status <> 'CANCELLED')"
          ]
        }
      }
    },
    4: {
      shortLabel: 'Reserva 2 fases',
      title: 'Agendamento em 2 fases: reserva temporária de 5 min com expiração automática',
      summary: [
        'Pacientes levam 3–5 minutos para preencher convênio e termos de consentimento. Insira uma linha HELD (expires_at = NOW() + 5m) protegida pela mesma exclusion constraint GiST.',
        'Enviar o formulário promove HELD → CONFIRMED em uma transação; se o paciente abandonar a tela, um sweeper ou timer Zeebe marca EXPIRED e libera o horário.'
      ],
      callout: {
        label: 'Proteja contra atraso de relógio',
        text: 'O UPDATE de confirmação deve exigir WHERE status = \'HELD\' AND expires_at > NOW() para que um envio tardio nunca ressuscite uma reserva já expirada.'
      },
      changes: [
        'Fase 1: Insere linha HELD (TTL 5 min) protegida pelo índice GiST',
        'Timer de Expiração / Sweeper muda reservas abandonadas para EXPIRED',
        'Predicado parcial do GiST cobre status IN (\'HELD\', \'CONFIRMED\')'
      ],
      metrics: {
        'hold-ttl': { label: 'JANELA HOLD', value: 'TTL 5 min' },
        'double-book': { label: 'DUPLA RESERVA', value: '0% (GiST ✓)' },
        abandoned: { label: 'ABANDONADOS', value: 'Auto-liberado' },
        ux: { label: 'UX CADASTRO', value: 'Sem disputa' }
      },
      nodes: {
        'pat-a': { label: 'Paciente\nCadastro', badge: 'hold TTL 5m', bottomPill: 'dados convênio' },
        'book-api': { label: 'API de\nAgenda', badge: 'HELD→CONFIRMED', bottomPill: 'fluxo 2 fases' },
        'pg-db': { label: 'Postgres\nTrava GiST', badge: 'status = HELD', bottomPill: 'bloqueia rivais' },
        sweeper: { label: 'Timer de\nExpiração', badge: 'timeout 5m', bottomPill: 'liberação auto' }
      },
      edges: {
        'tmr-db': 'expira se > 5m'
      }
    },
    5: {
      shortLabel: 'Disponibilidade',
      title: 'Pré-calcule horários livres em Read Model / Redis via Outbox',
      summary: [
        'Buscar "Cardiologistas livres semana que vem" cruzando 50k escalas recorrentes (Seg–Sex 08:00–17:00), férias e consultas marcadas destrói o Postgres primário com joins pesados.',
        'Mantenha o Postgres como autoridade de escrita, publique alterações via Outbox Transacional e materialize janelas livres no Redis para buscas em 12 ms.'
      ],
      callout: {
        label: 'Busca levemente defasada é segura!',
        text: 'Mesmo se o Redis ficar 200 ms atrás de uma reserva recém-feita, clicar no horário ainda valida na GiST Exclusion Constraint — disponibilidade é AP/rápida e reserva segue estritamente CP.'
      },
      changes: [
        'Read Model em Redis armazenando janelas livres pré-calculadas',
        'Outbox Transacional + Projetor de Vagas invalida médico-dias afetados',
        'Latência p95 da busca: 680 ms join SQL → 12 ms consulta Redis'
      ],
      metrics: {
        'search-p95': { label: 'BUSCA P95', value: '12 ms' },
        'hit-rate': { label: 'ACERTO CACHE', value: '98%' },
        'stale-safe': { label: 'CLIQUE DEFAS.', value: 'GiST protege ✓' },
        pattern: { label: 'SINCRONIA', value: 'Outbox CQRS' }
      },
      nodes: {
        'search-ui': { label: 'Busca de\nPacientes', badge: 'busca 12 ms', bottomPill: 'Cardio próx. sem' },
        'avail-cache': { label: 'Redis\nVagas', badge: '98% hit rate', bottomPill: 'pré-calculado' },
        'book-api': { label: 'API de\nAgenda', badge: 'grava + outbox', bottomPill: 'reservas e férias' },
        'pg-db': { label: 'Postgres\n+ Outbox', badge: 'fonte da verdade', bottomPill: 'outbox tx' },
        projector: { label: 'Projetor\nde Vagas', badge: 'reconstrução ass.', bottomPill: 'regras − reservas' }
      }
    },
    6: {
      shortLabel: 'Bug de verão',
      title: 'Salvar consultas futuras só em UTC quebra quando o horário de verão muda!',
      summary: [
        'Um paciente marca com o Dr. Silva em São Paulo para "09:00 horário local" daqui a seis meses, e o backend salva apenas 12:00Z (UTC-3).',
        'Se o governo retomar ou alterar o Horário de Verão (UTC-2) antes da data, renderizar 12:00Z passa a exibir 10:00 — o paciente chega 1 hora atrasado!'
      ],
      callout: {
        label: 'Nunca salve intenção futura apenas em UTC',
        text: 'Eventos passados (logs de auditoria, pagamentos) são instantes UTC fixos; agendas humanas futuras são ancoradas no relógio local de um fuso geográfico.'
      },
      changes: [
        'Governo altera offset de Horário de Verão (UTC-3 → UTC-2) antes da consulta',
        '12:00Z congelado passa a exibir 10:00 local (+1 hora de desvio silencioso!)'
      ],
      metrics: {
        expected: { label: 'INTENÇÃO LOCAL', value: '09:00 Local' },
        rendered: { label: 'EXIBIDO PÓS-HV', value: '10:00 (+1h!)' },
        storage: { label: 'SALVO COMO', value: 'Só UTC' },
        accuracy: { label: 'PRECISÃO', value: 'Desviado!' }
      },
      nodes: {
        patient: { label: 'Paciente\nClínica SP', badge: 'espera 09:00', bottomPill: 'relógio local' },
        'book-api': { label: 'API de\nAgenda', badge: 'exibe 10:00!', bottomPill: 'desvio +1h HV' },
        'pg-db': { label: 'Postgres\nSó UTC', badge: '12:00Z fixo', bottomPill: 'sem zona IANA' },
        'dst-card': {
          label: 'Bug de Horário de Verão!',
          cardLines: [
            'Marcado: 09:00 (UTC-3) → 12:00Z',
            'Lei muda o fuso para UTC-2',
            '12:00Z agora exibe 10:00 local!'
          ]
        }
      }
    },
    7: {
      shortLabel: 'Local + IANA',
      title: 'Armazene Hora Local + Zona IANA ao lado do tstzrange em UTC',
      summary: [
        'Persista o horário local da clínica e o ID de fuso IANA (2027-03-20T09:00 + America/Sao_Paulo) junto com o tstzrange UTC derivado usado pelo índice GiST.',
        'Sempre que o tzdata do SO/JVM publicar mudança de horário de verão, um job recalcula os intervalos UTC futuros mantendo a consulta cravada às 09:00 locais.'
      ],
      callout: {
        label: 'Nunca salve offsets numéricos como -03:00',
        text: 'Persista sempre identificadores IANA completos (America/Sao_Paulo, America/New_York) — offsets numéricos perdem histórico de transição e quebram na virada de estação.'
      },
      changes: [
        'Persiste local_start (TIMESTAMP) + clinic_tz (IANA) + slot_range (tstzrange)',
        'Job Recálculo Tzdata atualiza intervalos UTC futuros em updates IANA',
        'Desvio em consultas futuras pós-HV: +1 hora → 0 minutos'
      ],
      metrics: {
        expected: { label: 'INTENÇÃO LOCAL', value: '09:00 Local' },
        storage: { label: 'SALVO COMO', value: 'Local + IANA' },
        index: { label: 'INTERVALO GiST', value: 'UTC derivado ✓' },
        accuracy: { label: 'DESVIO NO HV', value: '0 min' }
      },
      nodes: {
        patient: { label: 'Paciente\nClínica SP', badge: 'segue 09:00 ✓', bottomPill: 'zero desvio' },
        'book-api': { label: 'API de\nAgenda', badge: 'Local + ZoneId', bottomPill: 'ciente tzdata' },
        'pg-db': { label: 'Postgres\nLocal+UTC', badge: 'local + IANA ✓', bottomPill: '+ UTC tstzrange' },
        'tz-job': { label: 'Recálculo\nTzdata', badge: 'em update IANA', bottomPill: 'reconstrói UTC' }
      },
      edges: {
        'tz-db': 'recalcula UTC'
      }
    },
    8: {
      shortLabel: 'Espera e avisos',
      title: 'Outbox → Kafka na Fila de Espera (TTL 15m) e Lembretes 24h/2h no Zeebe',
      summary: [
        'Quando um paciente cancela, o Postgres marca status = CANCELLED e grava AppointmentCancelled na tabela Outbox atomicamente, enviando ao Kafka.',
        'O Matcher da Fila de Espera oferece a vaga por ordem FIFO/prioridade com TTL de 15 min, enquanto timers do Zeebe disparam lembretes confiáveis de 24h e 2h por SMS/e-mail.'
      ],
      callout: {
        label: 'Por que ofertas sequenciais de 15 min vencem disparo em massa',
        text: 'Notificar 50 pacientes da fila de uma vez gera 49 erros 409 frustrantes; ofertas sequenciais com TTL de 15 min (ou pequenas ondas) mantêm a conversão justa e estável.'
      },
      changes: [
        'Outbox Transacional → Kafka publicando AppointmentCancelled',
        'Matcher de Fila de Espera com ofertas sequenciais TTL de 15 min',
        'Timers duráveis Zeebe para lembretes 24h e 2h (cancelados ao reagendar)'
      ],
      metrics: {
        'fill-rate': { label: 'REAPROVEIT.', value: '97% preench.' },
        'offer-ttl': { label: 'TTL OFERTA', value: '15 min FIFO' },
        reminders: { label: 'LEMBRETES', value: '24h e 2h Zeebe' },
        delivery: { label: 'EVENTOS', value: 'Outbox → Kafka' }
      },
      nodes: {
        'pg-db': { label: 'Postgres\n+ Outbox', badge: 'CANCELADO', bottomPill: 'outbox tx' },
        kafka: { label: 'Kafka\nEventos', badge: 'evt Cancelado', bottomPill: 'log durável' },
        waitlist: { label: 'Fila de\nEspera', badge: 'oferta TTL 15m', bottomPill: 'FIFO / prioridade' },
        zeebe: { label: 'Zeebe\nLembretes', badge: 'timers 24h e 2h', bottomPill: 'SMS / e-mail' },
        'next-pat': { label: 'Próximo\nPaciente', badge: 'vaga assumida ✓', bottomPill: 'zero ociosidade' }
      }
    },
    9: {
      shortLabel: 'Vazamento PHI',
      title: 'Falta de checagem BOLA e logs com PHI em claro violam HIPAA e LGPD',
      summary: [
        'Outro usuário autenticado chama GET /appointments/8821 e lê o prontuário de terceiros porque a API validou apenas o JWT — sem checar se o paciente/clínica é dono do recurso (BOLA).',
        'Pior: gravar nome do paciente, CPF/SSN ou diagnóstico em logs comuns copia Dados Protegidos de Saúde (PHI) para agregadores de log em texto puro.'
      ],
      callout: {
        label: 'Incidente regulatório grave',
        text: 'Sob HIPAA e LGPD, PHI sem redação em logs (Datadog/ELK) ou leituras BOLA entre pacientes exigem notificação obrigatória de vazamento e geram multas pesadas.'
      },
      changes: [
        'Sem autorização BOLA de tenant/paciente/médico na busca por ID',
        'Notas clínicas e CPF/SSN gravados em claro nos logs da aplicação'
      ],
      metrics: {
        bola: { label: 'GUARDA BOLA', value: 'Ausente!' },
        'phi-logs': { label: 'HIGIENE LOGS', value: 'PHI Vazado!' },
        encryption: { label: 'CRIPTO NOTAS', value: 'Texto puro' },
        compliance: { label: 'HIPAA / LGPD', value: 'VIOLAÇÃO!' }
      },
      nodes: {
        attacker: { label: 'Outro\nPaciente', badge: 'GET /appts/8821', bottomPill: 'dono errado!' },
        'book-api': { label: 'API de\nAgenda', badge: 'retorna PHI!', bottomPill: 'loga diagnóstico' },
        'pg-db': { label: 'Postgres\nPHI Aberto', badge: 'sem cripto', bottomPill: 'notas em claro' },
        'log-sink': { label: 'Logs em\nTexto', badge: 'CPF/SSN vazado', bottomPill: 'violação HIPAA!' }
      }
    },
    10: {
      shortLabel: 'Auditoria HIPAA',
      title: 'PHI Zero-Trust: checagem BOLA, envelope KMS e Log de Auditoria WORM',
      summary: [
        'Exija autorização BOLA de tenant + paciente/médico em todo endpoint (403 se divergir), criptografe notas clínicas por campo com envelope KMS e logue apenas UUIDs opacos.',
        'Registre cada leitura e escrita de PHI em um Log de Auditoria WORM (append-only, à prova de adulteração) gravando ator, tenant, ID do recurso, instante e motivo (quem, quando, por quê).'
      ],
      callout: {
        label: 'Defesa em profundidade na saúde',
        text: 'Mesmo se um backup ou DBA vazar, as notas seguem ilegíveis sem permissão de decrypt no KMS — e cada chamada de descriptografia também deixa trilha imutável.'
      },
      changes: [
        'Gateway BOLA/Auth validando propriedade do paciente/médico no tenant',
        'Criptografia envelope AES-GCM via KMS em nível de campo nas notas',
        'Log de Auditoria WORM append-only (quem, quando, por quê) + logs só com IDs'
      ],
      metrics: {
        bola: { label: 'GUARDA BOLA', value: '403 Aplicado ✓' },
        'phi-logs': { label: 'HIGIENE LOGS', value: 'Só IDs ✓' },
        encryption: { label: 'CRIPTO NOTAS', value: 'KMS AES-GCM' },
        compliance: { label: 'AUDITORIA', value: 'WORM Imutável' }
      },
      nodes: {
        caller: { label: 'Paciente\n/ Médico', badge: 'JWT + tenant', bottomPill: 'menor privilégio' },
        'auth-gw': { label: 'Gateway\nBOLA/Auth', badge: 'checa dono ✓', bottomPill: '403 se divergir' },
        'book-api': { label: 'API de\nAgenda', badge: 'logs redigidos', bottomPill: 'envelope KMS' },
        'pg-db': { label: 'Postgres\nPHI Cript.', badge: 'notas AES-GCM', bottomPill: 'chave KMS' },
        'audit-log': { label: 'Log Audit\nWORM', badge: 'quem/quando/pq', bottomPill: 'append-only' }
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Pratique: Laboratório de Concorrência e Conformidade Médica',
      summary: [
        'Alterne GiST Exclusion vs Só SELECT na App sob Clique Duplo Concorrente, teste Mudança de Horário de Verão com Só UTC vs Local+IANA e simule Formulário Abandonado ou Cancelamento → Fila de Espera.',
        'Observe como invariantes do banco, reservas temporárias de 5 min, recálculo IANA e auditoria HIPAA WORM mantêm a agenda clínica blindada.'
      ],
      callout: {
        label: 'Checklist de entrevista',
        text: 'Exclusion constraint GiST tstzrange · Hold 5m + timer expiração · Outbox→Redis disponibilidade · Hora local + IANA · Fila de espera 15m e lembretes Zeebe · BOLA + KMS + WORM.'
      },
      metrics: {
        'double-book': { label: 'RISCO DUPLA RES.', value: '0% Matematic. Seguro ✓' },
        utilization: { label: 'OCUPAÇÃO SLOTS', value: '95% (reserva 2f)' },
        accuracy: { label: 'PRECISÃO HORÁRIO', value: '100% (IANA seguro)' },
        audit: { label: 'AUDITORIA & PHI', value: 'HIPAA WORM + KMS ✓' }
      },
      nodes: {
        'pat-a': { label: 'Paciente A', badge: '201 Criado', bottomPill: 'reserva 10:00' },
        'pat-b': { label: 'Paciente B', badge: '409 Conflito', bottomPill: '23P01 bloqueou' },
        'book-api': { label: 'API de\nAgenda', badge: 'BOLA + GiST', bottomPill: 'Local + IANA' },
        'pg-db': { label: 'Postgres\nBD GiST', badge: 'tstzrange && ✓', bottomPill: 'HELD + CONFIRM.' },
        timers: { label: 'Timers &\nEspera', badge: 'TTL 5m hold', bottomPill: 'Zeebe ativo' },
        'audit-log': { label: 'Log Audit\nHIPAA', badge: 'WORM + KMS ✓', bottomPill: 'somente IDs' }
      }
    }
  },
  sandbox: {
    hint: 'Alterne Guarda de Sobreposição, Reserva 5 min, Armazenamento de Fuso e cenários ao vivo para testar zero dupla reserva, Horário de Verão e fila de espera.',
    controls: {
      overlapGuard: {
        label: 'Guarda de Sobreposição',
        options: {
          'gist-exclusion': 'PostgreSQL GiST Exclusion',
          'app-check-only': 'Apenas SELECT na App'
        }
      },
      holdWorkflow: {
        label: 'Reserva Temp. 5 min'
      },
      timezoneStorage: {
        label: 'Armazenamento de Fuso',
        options: {
          'local-plus-iana': 'Hora Local + Zona IANA',
          'utc-only': 'Apenas Timestamp UTC'
        }
      },
      scenario: {
        label: 'Cenário ao Vivo',
        options: {
          'concurrent-book': 'Clique Duplo Concorrente',
          'dst-rule-change': 'Mudança Horário de Verão',
          'cancel-waitlist': 'Cancelar → Fila de Espera',
          'abandoned-form': 'Formulário Abandonado'
        }
      }
    },
    metricLabels: {
      'double-book': 'RISCO DUPLA RES.',
      utilization: 'OCUPAÇÃO SLOTS',
      accuracy: 'PRECISÃO HORÁRIO',
      audit: 'AUDITORIA & PHI'
    },
    textMap: {
      // Exact metric values
      '0% Mathematically Safe ✓': '0% Matematic. Seguro ✓',
      'DOUBLE BOOKED!': 'DUPLA RESERVA!',
      'High (Write Skew)': 'Alto (Write Skew)',
      '94% (5m TTL freed)': '94% (TTL 5m livre)',
      '62% (form race!)': '62% (corrida form!)',
      '97% (waitlist fill)': '97% (fila espera)',
      '200% (Overbooked!)': '200% (Overbooking!)',
      '95% (2-phase hold)': '95% (reserva 2f)',
      '78% (checkout race)': '78% (corrida form)',
      '100% (09:00 local ✓)': '100% (09:00 local ✓)',
      'DRIFTED (+1h DST!)': 'DESVIADO (+1h HV!)',
      '100% (IANA safe)': '100% (IANA seguro)',
      'DST-fragile (UTC)': 'Frágil a HV (UTC)',
      'WORM · Conflict logged': 'WORM · Conflito grav.',
      'WORM · Shift incident': 'WORM · Desvio grav.',
      'HIPAA WORM + KMS ✓': 'HIPAA WORM + KMS ✓',

      // Node labels
      'Patient A': 'Paciente A',
      'Patient B': 'Paciente B',
      'Booking\nAPI': 'API de\nAgenda',
      'Postgres\nGiST DB': 'Postgres\nBD GiST',
      'Postgres\nNo Guard': 'Postgres\nSem Trava',
      'Timers &\nWaitlist': 'Timers &\nEspera',
      'HIPAA\nAudit Log': 'Log Audit\nHIPAA',
      'Patient\nClinic SP': 'Paciente\nClínica SP',
      'Dr. Silva\nSchedule': 'Dr. Silva\nAgenda',
      'Postgres\nDual Store': 'Postgres\nLocal+UTC',
      'Postgres\nUTC Only': 'Postgres\nSó UTC',
      'Tzdata\nRecompute': 'Recálculo\nTzdata',
      'Waitlist\nPatient': 'Paciente\nEspera',
      'Postgres\n+ Outbox': 'Postgres\n+ Outbox',
      'Waitlist\n& Zeebe': 'Espera &\nZeebe',
      'Expiry\nTimer': 'Timer de\nExpiração',

      // Exact badge & bottomPill strings
      '201 Created': '201 Criado',
      '201 Created!': '201 Criado!',
      '409 Conflict': '409 Conflito',
      'BOLA + GiST': 'BOLA + GiST',
      'SELECT count=0': 'SELECT count=0',
      'tstzrange && ✓': 'tstzrange && ✓',
      '2 rows overlap!': '2 linhas colidem!',
      '5m hold TTL': 'TTL 5m hold',
      '24h/2h alerts': 'avisos 24h/2h',
      'WORM + KMS ✓': 'WORM + KMS ✓',
      '09:00 local ✓': '09:00 local ✓',
      'shows 10:00!': 'mostra 10:00!',
      '+1h DST drift!': 'desvio +1h HV!',
      'Local + ZoneId': 'Local + ZoneId',
      'raw UTC read': 'leitura UTC pura',
      'local + IANA ✓': 'local + IANA ✓',
      'UTC frozen!': 'UTC congelado!',
      'UTC rebuilt ✓': 'UTC recalculado ✓',
      'no IANA zone!': 'sem zona IANA!',
      CANCELLED: 'CANCELADO',
      '15m offer won ✓': 'oferta 15m aceita ✓',
      'Outbox tx ✓': 'Outbox tx ✓',
      'Outbox → Kafka': 'Outbox → Kafka',
      '15m TTL + 24h': 'TTL 15m + 24h',
      'form abandoned': 'form abandonado',
      'lost on submit!': 'perdeu ao enviar!',
      'slot freed ✓': 'vaga liberada ✓',
      'sniped slot!': 'vaga tomada!',
      '2-phase hold': 'reserva 2 fases',
      '1-phase submit': 'envio 1 fase',
      'HELD→EXPIRED': 'HELD→EXPIRADO',
      'no HELD state': 'sem estado HELD',
      '5m TTL expired': 'TTL 5m expirou',
      'hold disabled': 'hold desligado',
      'holds 10:00': 'reserva 10:00',
      'books 10:00': 'agenda 10:00',
      '23P01 blocked': '23P01 bloqueou',
      'also 10:00!': 'também 10:00!',
      'Local + IANA': 'Local + IANA',
      'UTC only': 'só UTC',
      'HELD + CONFIRMED': 'HELD + CONFIRM.',
      'no hold lock': 'sem trava hold',
      'Zeebe ready': 'Zeebe ativo',
      'IDs only': 'somente IDs',
      'America/SP': 'America/SP',
      'zero drift': 'zero desvio',
      'patient late!': 'paciente atrasa!',
      'GiST active': 'GiST ativo',
      'no GiST!': 'sem GiST!',
      'UTC recomputed': 'UTC recalculado',
      'no zone saved': 'sem fuso salvo',
      'DST rule change': 'mudança de HV',
      'recalc logged': 'recálculo grav.',
      'frees 10:00': 'libera 10:00',
      'claims 10:00': 'assume 10:00',
      'GiST atomic': 'GiST atômico',
      'FIFO offer': 'oferta FIFO',
      'cancel + book': 'cancel + agenda',
      'no hold guard': 'sem trava hold',
      'books at +5m': 'agenda em +5m',
      'mid-form race': 'corrida no form',
      'auto-release': 'liberação auto',
      unused: 'inativo'
    }
  }
};
