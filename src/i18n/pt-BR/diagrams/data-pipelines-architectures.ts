import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Fontes isoladas',
      title: 'Fontes operacionais em silos quebram scripts analíticos improvisados',
      summary: [
        'Organizações modernas espalham dados entre bancos OLTP, APIs SaaS, arquivos CSV, clickstreams e sensores IoT — cada um com seu schema e cadência.',
        'Conectar scripts cron frágeis direto a painéis de BI e modelos de ML gera quebras silenciosas de schema, contagens duplicadas e sobrecarga no OLTP de produção.'
      ],
      callout: {
        label: 'Por que pipelines existem',
        text: 'Rodar varreduras analíticas pesadas direto no Postgres transacional degrada a latência do checkout e ainda não unifica APIs, arquivos e streams de IoT.'
      },
      metrics: {
        codebases: { label: 'SCRIPTS', value: 'N×M ad-hoc' },
        latency: { label: 'ATUALIDADE', value: 'Imprevisível' },
        replay: { label: 'REPLAY', value: 'Nenhum' },
        'drift-status': { label: 'SCHEMA DRIFT', value: 'Quebra silenc.!' }
      },
      nodes: {
        'src-oltp': { label: 'OLTP\nPostgres', badge: 'scans pesados!', bottomPill: 'normalizado' },
        'src-api': { label: 'APIs SaaS\ne CSVs', badge: 'schemas mistos', bottomPill: 'JSON / arquivos' },
        'src-iot': { label: 'Eventos e\nIoT', badge: 'ilimitado', bottomPill: 'clickstream' },
        'adhoc-hub': { label: 'Scripts\nCron Ad-hoc', badge: 'cola frágil!', bottomPill: 'sem governança' },
        'out-bi': { label: 'Painéis\nde BI', badge: 'KPIs conflit.', bottomPill: 'métricas velhas' },
        'out-ml': { label: 'Modelos\nde ML', badge: 'features sujas', bottomPill: 'sem linhagem' }
      }
    },
    2: {
      shortLabel: 'ETL clássico',
      title: 'ETL clássico transforma e mascara os dados antes de carregar no warehouse',
      summary: [
        'No ETL (Extract → Transform → Load), um servidor externo de staging limpa, faz joins e mascara linhas antes de gravá-las no Data Warehouse de destino.',
        'Ele brilha quando computação ou armazenamento no destino são caros e quando conformidade (LGPD / GDPR) proíbe que PII sensível sequer entre no banco analítico.'
      ],
      callout: {
        label: 'Trade-off',
        text: 'Como o ETL descarta campos não mapeados antes da carga, mudar uma regra de negócio ou receber uma nova coluna na origem costuma quebrar o job e exigir nova extração.'
      },
      changes: [
        'Servidor dedicado de staging ETL executa limpeza e joins antes da carga',
        'Mascaramento de PII pré-carga mantém colunas reguladas fora do DW (LGPD)',
        'Registros brutos são descartados em vez de guardados no warehouse'
      ],
      metrics: {
        codebases: { label: 'BASES CÓDIGO', value: '1 (jobs ETL)' },
        latency: { label: 'ATUALIDADE', value: 'Horas (batch)' },
        replay: { label: 'REPLAY', value: 'Reextrair fonte' },
        'drift-status': { label: 'SCHEMA DRIFT', value: 'Frágil (quebra)' }
      },
      nodes: {
        'etl-src': { label: 'Sistemas\nFonte', badge: '1. Extrair', bottomPill: 'OLTP + CSV' },
        'etl-stage': { label: 'Servidor\nStaging ETL', badge: '2. Transformar', bottomPill: 'mascara LGPD' },
        'etl-dw': { label: 'DW\nCorporativo', badge: '3. Carregar', bottomPill: 'só curado' },
        'etl-bi': { label: 'BI e\nRelatórios', badge: 'conformado ✓', bottomPill: 'schema-on-write' },
        'etl-card': {
          label: 'Regras do ETL Clássico',
          cardLines: [
            '1. Extrai de bancos/APIs fonte',
            '2. Transforma em staging externo',
            '3. Mascara PII/LGPD antes load',
            '4. Carrega linhas tratadas no DW',
            '⚠ Dado bruto descartado no load'
          ]
        }
      },
      edges: {
        'e-ext': 'extrair',
        'e-load': 'carregar'
      }
    },
    3: {
      shortLabel: 'ELT moderno',
      title: 'ELT moderno carrega dados brutos rápido e transforma no próprio destino',
      summary: [
        'No ELT (Extract → Load → Transform), armazenamento barato na nuvem permite ingerir payloads brutos intactos direto no Data Warehouse ou Lakehouse primeiro.',
        'Motores elásticos (SQL, dbt, Spark) executam então transformações versionadas in-place, preservando todo o histórico bruto para auditorias e replay futuros.'
      ],
      callout: {
        label: 'Pegadinha de prova',
        text: 'ELT NÃO elimina a transformação — ele apenas a desloca para depois da carga para aproveitar computação elástica na nuvem e manter o dado bruto imutável.'
      },
      changes: [
        'Carga bruta rápida no DW / Lakehouse na nuvem sem pré-filtragem',
        'Transformações SQL / dbt in-place usam computação elástica do destino',
        'Governança de PII migra para dentro do warehouse (políticas e máscara)'
      ],
      metrics: {
        codebases: { label: 'BASES CÓDIGO', value: '1 (SQL / dbt)' },
        latency: { label: 'ATUALIDADE', value: 'Min–horas' },
        replay: { label: 'REPLAY', value: 'SQL do bruto ✓' },
        'drift-status': { label: 'SCHEMA DRIFT', value: 'Absorv. bruto ✓' }
      },
      nodes: {
        'elt-src': { label: 'Sistemas\nFonte', badge: '1. Extrair', bottomPill: 'linhas cruas' },
        'elt-raw': { label: 'Zona Bruta\n(Lakehouse)', badge: '2. Carga bruta ✓', bottomPill: 'schema-on-read' },
        'elt-dbt': { label: 'dbt / Spark\nIn-Place', badge: '3. Transformar', bottomPill: 'SQL elástico' },
        'elt-bi': { label: 'Consumidores\nBI e ML', badge: 'reprocessável ✓', bottomPill: 'marts curados' },
        'elt-card': {
          label: 'Regras do ELT Moderno',
          cardLines: [
            '1. Extrai como está (rápido)',
            '2. Carrega bruto no DW/Lakehouse',
            '3. Transforma no DW (SQL/dbt)',
            '4. Bruto mantido para replay'
          ]
        }
      },
      edges: {
        'e-elt-1': 'carregar',
        'e-elt-2': 'SQL / dbt'
      }
    },
    4: {
      shortLabel: 'CDC e Reverse',
      title: 'Modos de ingestão: Batch, Micro-batch, CDC e Reverse ETL',
      summary: [
        'Batch move fatias agendadas (horas), micro-batch agrupa intervalos curtos (segundos–minutos) e streaming + CDC lê o WAL/binlog do banco continuamente com baixo impacto no OLTP.',
        'Reverse ETL flui no sentido oposto: envia segmentos e scores curados do warehouse de volta para ferramentas SaaS operacionais como CRMs e marketing.'
      ],
      callout: {
        label: 'A direção importa',
        text: 'CDC (ex.: Debezium) captura mudanças do OLTP PARA o lakehouse sem polling de SELECT. Reverse ETL ativa dados curados da camada Gold DE VOLTA para apps operacionais.'
      },
      changes: [
        'CDC lê WAL/binlog para capturar inserts, updates e deletes em ms',
        'Batch trata arquivos históricos em massa e snapshots agendados',
        'Reverse ETL sincroniza KPIs curados de volta para CRM / ERP'
      ],
      metrics: {
        codebases: { label: 'MODOS', value: 'Batch + CDC' },
        latency: { label: 'ATUALIDADE', value: 'ms a horas' },
        replay: { label: 'REPLAY', value: 'Snapshot + log' },
        'drift-status': { label: 'ATIVAÇÃO', value: 'Reverse ETL ✓' }
      },
      nodes: {
        'ing-src': { label: 'OLTP e\nArquivos', badge: 'WAL + CSV', bottomPill: 'fonte verdade' },
        'ing-batch': { label: 'Batch /\nMicro-batch', badge: 'seg–horas', bottomPill: 'jobs agendados' },
        'ing-cdc': { label: 'CDC / Stream\n(Debezium)', badge: 'tempo real ✓', bottomPill: 'via log (WAL)' },
        'ing-hub': { label: 'Lakehouse\n/ DW Nuvem', badge: 'base unificada', bottomPill: 'tabelas curadas' },
        'ing-bi': { label: 'BI e\nAnalytics', badge: 'insights', bottomPill: 'dashboards' },
        'ing-crm': { label: 'CRM / SaaS\n(Ops)', badge: 'Reverse ETL', bottomPill: 'ativação' }
      },
      edges: {
        'e-i-b': 'agenda',
        'e-i-c': 'lê WAL',
        'e-h-bi': 'SQL',
        'e-h-crm': 'Reverse ETL'
      }
    },
    5: {
      shortLabel: 'Arq. Lambda',
      title: 'Arquitetura Lambda combina camada Batch com Speed Layer de baixa latência',
      summary: [
        'Proposta por Nathan Marz, a Lambda divide todo evento em dois caminhos: uma Batch Layer imutável para visões históricas exatas e uma Speed Layer para visões rápidas em tempo real.',
        'A Serving Layer indexa as batch views e as mescla com a Speed Layer no momento da consulta, oferecendo baixa latência e exatidão eventual completa.'
      ],
      callout: {
        label: 'As 3 camadas Lambda',
        text: 'Batch Layer (master dataset imutável + batch views) · Speed Layer (compensa o atraso do batch só nos dados recentes) · Serving Layer (mescla ambas nas consultas).'
      },
      changes: [
        'Batch Layer guarda master dataset imutável e pré-calcula visões exatas',
        'Speed Layer atende eventos recentes incrementais em segundos',
        'Serving Layer mescla visões batch e tempo real em uma única consulta'
      ],
      metrics: {
        codebases: { label: 'BASES CÓDIGO', value: '2 (batch + stream)' },
        latency: { label: 'ATUALIDADE', value: '< 5 seg' },
        replay: { label: 'REPLAY', value: 'Recálculo batch' },
        'drift-status': { label: 'PRECISÃO', value: 'Eventual exata' }
      },
      nodes: {
        'l-src': { label: 'Barramento\nImutável', badge: 'todos eventos', bottomPill: 'envio duplo' },
        'l-batch': { label: 'Batch Layer\n(Master DB)', badge: 'visões exatas', bottomPill: 'base imutável' },
        'l-speed': { label: 'Speed Layer\n(Stream)', badge: 'só recentes', bottomPill: 'baixa latência' },
        'l-serve': { label: 'Serving\nLayer', badge: 'mescla visões', bottomPill: 'batch + speed' },
        'l-bi': { label: 'Consultas\ne Apps', badge: 'completo + ráp.', bottomPill: 'resultado único' }
      },
      edges: {
        'e-l-b': 'append',
        'e-l-s': 'stream',
        'e-b-srv': 'visão batch',
        'e-s-srv': 'visão RT'
      }
    },
    6: {
      shortLabel: 'Custo Lambda',
      title: 'Trade-off Lambda: duas bases de código, drift de lógica e operação dobrada',
      summary: [
        'Embora a Lambda tolere erros humanos via recálculo batch completo, toda métrica de negócio precisa ser codificada, testada e depurada duas vezes em motores distintos.',
        'Diferenças sutis de fuso horário, nulos ou janelas criam drift de lógica: números ao vivo divergem dos totais batch da manhã seguinte.'
      ],
      callout: {
        label: 'Por que times migram',
        text: 'Mesmo com frameworks unificados como Apache Beam, manter dois runtimes distribuídos distintos (ex.: Spark + Flink) e mesclar suas visões dobra o esforço operacional.'
      },
      changes: [
        'Mesmo KPI implementado duas vezes: SQL batch vs motor de streaming',
        'Drift de lógica gera divergência entre números ao vivo e históricos',
        'Operação, monitoramento e migração de schema em dobro nos clusters'
      ],
      metrics: {
        codebases: { label: 'BASES CÓDIGO', value: '2 (batch + stream)' },
        latency: { label: 'ATUALIDADE', value: '< 5 seg' },
        replay: { label: 'REPLAY', value: 'Batch completo' },
        'drift-status': { label: 'DRIFT LÓGICA', value: 'Alto risco!' }
      },
      nodes: {
        'l6-src': { label: 'Stream de\nIngestão', badge: '1 regra muda', bottomPill: 'mesma entrada' },
        'l6-batch': { label: 'Código Batch\n(Spark SQL)', badge: 'total = 1.042', bottomPill: 'repo #1' },
        'l6-speed': { label: 'Código Stream\n(Flink)', badge: 'total = 1.039!', bottomPill: 'repo #2' },
        'l6-serve': { label: 'Serving\nLayer', badge: 'divergência!', bottomPill: 'merge complexo' },
        'drift-card': {
          label: 'Dores da Arquitetura Lambda',
          cardLines: [
            'Batch: Spark / Hive SQL (lento)',
            'Stream: Flink / Storm (rápido)',
            '2 bases = risco de lógica diver.',
            '2 clusters = dobro de operação'
          ]
        }
      },
      edges: {
        'e6-b': 'dia UTC',
        'e6-s': 'janela local'
      }
    },
    7: {
      shortLabel: 'Arq. Kappa',
      title: 'Arquitetura Kappa remove a Batch Layer com um único caminho de streaming',
      summary: [
        'Proposta por Jay Kreps (2014), a Kappa trata todo conjunto de dados como um stream salvo em um log distribuído durável e imutável, como o Apache Kafka.',
        'Um único motor de streaming (ex.: Apache Flink ou Spark Structured Streaming) processa tráfego ao vivo e histórico, eliminando a base de código dupla.'
      ],
      callout: {
        label: 'Ideia central',
        text: 'Kappa = Lambda menos a Batch Layer. Funciona melhor quando o log de eventos retém todo o histórico (ex.: tiered storage no Kafka) e a lógica encaixa bem em streaming.'
      },
      changes: [
        'Removida a Batch Layer separada e o merge entre batch e speed',
        'Log distribuído imutável (Kafka) vira a fonte única de verdade',
        'Motor único de streaming mantém 1 base de código para vivo + histórico'
      ],
      metrics: {
        codebases: { label: 'BASES CÓDIGO', value: '1 (só stream)' },
        latency: { label: 'ATUALIDADE', value: '< 1 seg' },
        replay: { label: 'REPLAY', value: 'Replay do log ✓' },
        'drift-status': { label: 'DRIFT LÓGICA', value: 'Eliminado ✓' }
      },
      nodes: {
        'k-src': { label: 'Sistemas\nFonte', badge: 'eventos / CDC', bottomPill: 'produtores' },
        'k-log': { label: 'Log Eventos\nKafka', badge: 'imutável ✓', bottomPill: 'longa retenção' },
        'k-eng': { label: 'Flink / Spark\nStreaming', badge: '1 codebase ✓', bottomPill: 'motor único' },
        'k-srv': { label: 'Base de\nServing', badge: 'sem merge ✓', bottomPill: 'BI e apps' },
        'kappa-card': {
          label: 'Princípio Central Kappa',
          cardLines: [
            'Fonte única: log imutável',
            '1 motor: Flink / Spark Stream',
            'Batch = replay de stream finito',
            'Sem divergência batch vs stream'
          ]
        }
      },
      edges: {
        'e-k1': 'append',
        'e-k2': 'consumir',
        'e-k3': 'upsert'
      }
    },
    8: {
      shortLabel: 'Replay Kappa',
      title: 'Reprocessamento Kappa faz replay do offset 0 em um job v2 paralelo',
      summary: [
        'Ao corrigir um bug ou mudar uma métrica na Kappa, você sobe um novo job de streaming v2 em paralelo, lendo o tópico Kafka retido desde o offset 0 para uma tabela de serving nova.',
        'Quando o v2 alcança a ponta ao vivo junto do v1, os leitores fazem uma troca atômica para a tabela v2 e o job e tabela v1 antigos são aposentados sem downtime.'
      ],
      callout: {
        label: 'Replay blue/green sem downtime',
        text: 'Nunca sobrescreva a tabela v1 no lugar durante um replay — backfills parciais corrompem dashboards. Job v2 paralelo + troca atômica de view/alias garante virada limpa.'
      },
      changes: [
        'Sobe job stream v2 paralelo lendo o tópico a partir do offset 0',
        'Grava estado recalculado em tabela de serving v2 isolada',
        'Virada atômica aponta BI/apps para v2; aposenta v1 com segurança'
      ],
      metrics: {
        codebases: { label: 'BASES CÓDIGO', value: '1 (v2 troca v1)' },
        latency: { label: 'DOWNTIME', value: '0 s (atômico)' },
        replay: { label: 'REPLAY', value: 'Offset 0 → fim' },
        'drift-status': { label: 'VIRADA', value: 'Troca alias ✓' }
      },
      nodes: {
        'kr-log': { label: 'Tópico\nKafka', badge: 'offset 0..N', bottomPill: 'tiered storage' },
        'kr-v1': { label: 'Job Stream\nv1 (antigo)', badge: 'aposentando', bottomPill: 'grupo-v1' },
        'kr-v2': { label: 'Job Stream\nv2 (novo)', badge: 'reprocessando ✓', bottomPill: 'offset = 0' },
        'kr-t1': { label: 'Tabela\nv1', badge: 'alias antigo', bottomPill: 'apagar depois' },
        'kr-t2': { label: 'Tabela\nv2', badge: 'ATIVA ✓', bottomPill: 'estado limpo' },
        'kr-bi': { label: 'BI e\nApps', badge: 'troca atômica', bottomPill: 'lê v2' }
      },
      edges: {
        'e-r-v1': 'ponta',
        'e-r-v2': 'offset 0',
        'e-v2-t2': 'backfill',
        'e-t2-bi': 'swap ✓'
      }
    },
    9: {
      shortLabel: 'Bronze (Bruto)',
      title: 'Medallion — Camada Bronze: zona de pouso bruta e append-only',
      summary: [
        'Popularizada por arquiteturas Lakehouse (Delta Lake, Iceberg, Hudi), a Medallion organiza os dados em três camadas progressivas de qualidade: Bronze, Silver e Gold.',
        'A Bronze guarda os dados exatamente como recebidos, em modo append-only e imutável — adicionando apenas metadados de ingestão (_ingested_at, _source, _batch_id) para auditoria e replay.'
      ],
      callout: {
        label: 'Nunca altere ou apague a Bronze',
        text: 'Não filtre linhas, não deduplique nem calcule KPIs de negócio na Bronze. Manter registros brutos intactos garante corrigir bugs e refazer Silver/Gold a qualquer momento.'
      },
      changes: [
        'Tabelas Bronze append-only armazenam payloads da origem na íntegra',
        'Adiciona metadados de auditoria: _ingested_at, _source e _batch_id',
        'Isola schema drift da origem sem derrubar marts downstream'
      ],
      metrics: {
        codebases: { label: 'CAMADA', value: '1 / 3 · Bronze' },
        latency: { label: 'ESCRITA', value: 'Append-only' },
        replay: { label: 'REPLAY', value: 'Histór. total ✓' },
        'drift-status': { label: 'SCHEMA DRIFT', value: 'Isolado aqui ✓' }
      },
      nodes: {
        'm-src': { label: 'Fontes e\nStreams', badge: 'batch + CDC', bottomPill: 'bruto não conf.' },
        'm-bronze': { label: 'Bronze\n(Bruto)', badge: 'APPEND-ONLY ✓', bottomPill: '+_ingested_at' },
        'm-silver': { label: 'Silver\n(Limpo)', badge: 'próx. camada', bottomPill: 'conformado' },
        'm-gold': { label: 'Gold\n(Curado)', badge: 'camada final', bottomPill: 'BI e ML' },
        'bronze-card': {
          label: 'Contrato da Tabela Bronze',
          cardLines: [
            'Modo: append-only (imutável)',
            'Schema: bruto / como recebido',
            'Meta: _ingested_at, _source',
            'Uso: auditoria e replay total'
          ]
        }
      },
      edges: {
        'e-m-sb': 'carga bruta'
      }
    },
    10: {
      shortLabel: 'Silver (Limpo)',
      title: 'Medallion — Camada Silver: limpo, deduplicado e conformado',
      summary: [
        'A Silver lê da Bronze e transforma registros brutos em uma fonte corporativa única de verdade via deduplicação (ROW_NUMBER), tipagem estrita e enforcement de schema.',
        'Portões de qualidade enviam linhas malformadas para uma tabela de quarentena, enquanto chaves conformadas e Slowly Changing Dimensions (SCD Tipo 2) mantêm entidades consistentes.'
      ],
      callout: {
        label: 'Upserts idempotentes',
        text: 'Use MERGE (upsert) na Silver pela chave de negócio para que reexecutar um lote com falha ou receber eventos CDC atrasados nunca crie linhas duplicadas.'
      },
      changes: [
        'Deduplicação via ROW_NUMBER() e MERGE idempotente na Silver',
        'Tipos estritos, checagem de nulos e portões de schema enforcement',
        'Chaves corporativas conformadas e histórico SCD Tipo 2'
      ],
      metrics: {
        codebases: { label: 'CAMADA', value: '2 / 3 · Silver' },
        latency: { label: 'ESCRITA', value: 'MERGE idemp.' },
        replay: { label: 'REPLAY', value: 'Refaz da Bronze' },
        'drift-status': { label: 'QUALIDADE', value: 'Ativa + DLQ ✓' }
      },
      nodes: {
        'm-src': { label: 'Fontes e\nStreams', badge: 'ingerido', bottomPill: 'OLTP + APIs' },
        'm-bronze': { label: 'Bronze\n(Bruto)', badge: 'bruto + dupes', bottomPill: 'imutável' },
        'm-silver': { label: 'Silver\n(Limpo)', badge: 'VALIDADO ✓', bottomPill: 'dedup + SCD2' },
        'm-gold': { label: 'Gold\n(Curado)', badge: 'próx. camada', bottomPill: 'BI e ML' },
        'silver-card': {
          label: 'Portões de Qualidade Silver',
          cardLines: [
            'Dedup com janela ROW_NUMBER()',
            'Tipos estritos e schema check',
            'Linhas ruins -> quarentena',
            'Chaves conformadas e SCD Tipo 2'
          ]
        }
      },
      edges: {
        'e-m-bs': 'MERGE'
      }
    },
    11: {
      shortLabel: 'Gold (Curado)',
      title: 'Medallion — Camada Gold: star schemas, KPIs prontos e LGPD',
      summary: [
        'A Gold agrega e desnormaliza tabelas Silver em produtos de negócio sob medida: star schemas (fatos e dimensões), data marts de KPIs e tabelas de features para ML.',
        'Como a Gold atende analistas e executivos diretamente, aplica controle de acesso granular (RBAC, máscara por linha/coluna LGPD) e garante consultas de BI rápidas e consistentes.'
      ],
      callout: {
        label: 'Sem joins complexos no BI',
        text: 'A Gold é otimizada para consumo: menos joins, definições de negócio pré-calculadas (Finanças e Vendas veem a mesma receita) e governança estrita por papel.'
      },
      changes: [
        'Star schemas (fatos e dimensões) e data marts de KPIs pré-agregados',
        'Tabelas de feature store para ML e origem para Reverse ETL',
        'RBAC granular e mascaramento de linha/coluna para LGPD'
      ],
      metrics: {
        codebases: { label: 'CAMADA', value: '3 / 3 · Gold' },
        latency: { label: 'QUERIES BI', value: 'Sub-segundo ✓' },
        replay: { label: 'REPLAY', value: 'Refaz da Silver' },
        'drift-status': { label: 'GOVERNANÇA', value: 'RBAC + LGPD ✓' }
      },
      nodes: {
        'm-bronze': { label: 'Bronze\n(Bruto)', badge: 'append-only', bottomPill: 'audit e replay' },
        'm-silver': { label: 'Silver\n(Limpo)', badge: 'conformado', bottomPill: 'dedup + tipado' },
        'm-gold': { label: 'Gold\n(Curado)', badge: 'STAR SCHEMA ✓', bottomPill: 'LGPD mascarado' },
        'm-bi': { label: 'BI, ML e\nReverse ETL', badge: 'KPIs confiáv. ✓', bottomPill: 'escopo RBAC' },
        'gold-card': {
          label: 'Camada de Consumo Gold',
          cardLines: [
            'Star schema (fatos e dimensões)',
            'Data marts de KPIs agregados',
            'Tabelas de features para ML',
            'Máscara LGPD e RBAC por papel'
          ]
        }
      },
      edges: {
        'e-g-bs': 'limpar',
        'e-g-sg': 'agregar',
        'e-g-gb': 'servir'
      }
    },
    12: {
      shortLabel: 'Sandbox',
      title: 'Prática: compare ETL, ELT, Lambda, Kappa e Medallion sob estresse',
      summary: [
        'Alterne a arquitetura, o modo de atualidade, eventos atrasados e schema drift na origem para ver como cada topologia lida com falhas, replay e número de bases de código.',
        'Observe como schema drift quebra o ETL clássico, dobra o retrabalho na Lambda e é isolado com segurança na zona bruta/Bronze no ELT e na Medallion.'
      ],
      callout: {
        label: 'Checklist de resumo',
        text: 'ETL mascara antes da carga (descarta bruto) · ELT guarda bruto e transforma in-place · Lambda = 2 bases (batch+speed) · Kappa = 1 motor stream + replay offset 0 · Medallion = Bronze → Silver → Gold.'
      },
      metrics: {
        codebases: { label: 'BASES CÓDIGO', value: '1 (SQL / Spark)' },
        latency: { label: 'ATUALIDADE', value: 'Seg–min' },
        replay: { label: 'REPLAY', value: 'Da Bronze ✓' },
        'drift-status': { label: 'SCHEMA DRIFT', value: 'Sem drift' }
      },
      nodes: {
        'sb-src': { label: 'Sistemas\nFonte', badge: 'CDC + stream', bottomPill: 'OLTP + APIs' },
        'sb-bronze': { label: 'Bronze\n(Bruto)', badge: 'Append-only ✓', bottomPill: '_ingested_at' },
        'sb-silver': { label: 'Silver\n(Limpo)', badge: 'Validado ✓', bottomPill: 'qualidade' },
        'sb-gold': { label: 'Gold\n(BI Curado)', badge: 'Protegido ✓', bottomPill: 'star schema' }
      },
      edges: {
        'e-src-br': 'bruto',
        'e-br-si': 'MERGE',
        'e-si-go': 'curar'
      }
    }
  },
  sandbox: {
    hint: 'Alterne arquitetura, modo de atualidade, eventos atrasados e schema drift na origem para comparar bases de código, replay e isolamento de falhas.',
    controls: {
      architecture: {
        label: 'Arquitetura',
        options: {
          etl: 'ETL Clássico',
          elt: 'ELT Moderno',
          lambda: 'Lambda',
          kappa: 'Kappa',
          medallion: 'Medallion'
        }
      },
      freshness: {
        label: 'Modo de atualidade',
        options: {
          batch: 'Batch',
          streaming: 'Streaming / Micro-batch'
        }
      },
      lateData: {
        label: 'Eventos atrasados (late data)'
      },
      schemaDrift: {
        label: 'Schema drift na origem'
      }
    },
    metricLabels: {
      codebases: 'BASES CÓDIGO',
      latency: 'ATUALIDADE',
      replay: 'REPLAY',
      'drift-status': 'SCHEMA DRIFT'
    },
    textMap: {
      'Isolated in Bronze ✓': 'Isolado na Bronze ✓',
      'Event Bus\n& Sources': 'Barramento\ne Fontes',
      'Batch Layer\n(Spark)': 'Batch Layer\n(Spark)',
      'Speed Layer\n(Flink)': 'Speed Layer\n(Flink)',
      '2 (batch + stream)': '2 (batch + stream)',
      'In-Place\ndbt / SQL': 'In-Place\ndbt / SQL',
      'Isolated in raw ✓': 'Isolado no bruto ✓',
      'Handled via MERGE': 'Tratado via MERGE',
      'Silver\n(Cleansed)': 'Silver\n(Limpo)',
      'Gold\n(Curated BI)': 'Gold\n(BI Curado)',
      'Transform + mask': 'Transf. + máscara',
      'Raw Landing\n(DW)': 'Pouso Bruto\n(DW)',
      '1 (stream only)': '1 (só stream)',
      '1 (SQL / Spark)': '1 (SQL / Spark)',
      'Pipeline broke!': 'Pipeline quebrou!',
      'Batch recompute': 'Recálculo batch',
      '2x fix + drift!': '2x ajuste + drift!',
      'Watermark + DLQ': 'Watermark + DLQ',
      'Offset 0 + v2 ✓': 'Offset 0 + v2 ✓',
      'Schema Registry': 'Schema Registry',
      'Re-extract src': 'Reextrair fonte',
      'Late rows lost': 'Linhas atras. perd.',
      'SQL from raw ✓': 'SQL do bruto ✓',
      'Fix stream job': 'Corrigir stream',
      'Real-time view': 'Visão tempo real',
      'Fixed by batch': 'Corrig. no batch',
      'Registry check': 'Checa Registry',
      'Absorbed raw ✓': 'Absorv. bruto ✓',
      'MERGE backfill': 'Backfill MERGE',
      'Marts intact ✓': 'Marts intactos ✓',
      'Master dataset': 'Master dataset',
      'Isolated raw ✓': 'Bruto isolado ✓',
      'Source\nSystems': 'Sistemas\nFonte',
      'atomic v2 swap': 'swap atômico v2',
      'immutable JSON': 'JSON imutável',
      'no batch layer': 'sem batch layer',
      'Enterprise\nDW': 'DW\nCorporativo',
      'Serving\nLayer': 'Serving\nLayer',
      'BI &\nAnalysts': 'BI e\nAnalistas',
      'Hours (batch)': 'Horas (batch)',
      '1 (SQL / dbt)': '1 (SQL / dbt)',
      'From Bronze ✓': 'Da Bronze ✓',
      'Window missed': 'Janela perdida',
      'pre-load LGPD': 'LGPD pré-carga',
      'Fix batch SQL': 'Corrigir batch',
      'Evolve schema': 'Evoluir schema',
      'MERGE dedup ✓': 'MERGE dedup ✓',
      'Append-only ✓': 'Append-only ✓',
      'Single engine': 'Motor único',
      'versioned SQL': 'SQL versionado',
      'unified query': 'consulta única',
      'quality gates': 'qualidade',
      'Schema crash!': 'Erro schema!',
      'As-received ✓': 'Como recebido ✓',
      'immutable log': 'log imutável',
      'batch + speed': 'batch + speed',
      'Offset 0..N ✓': 'Offset 0..N ✓',
      'Serving\n& BI': 'Serving\ne BI',
      'Flink\nEngine': 'Motor\nFlink',
      'Bronze\n(Raw)': 'Bronze\n(Bruto)',
      'BI &\nReports': 'BI e\nRelatórios',
      '1 (ETL jobs)': '1 (jobs ETL)',
      'Curated only': 'Só curado',
      'raw dropped!': 'bruto perdido!',
      'nightly dump': 'carga noturna',
      'Near-RT view': 'Quase-RT',
      'Merged views': 'Visões mescl.',
      'Dual sync OK': 'Sync duplo OK',
      'Sub-second ✓': 'Sub-segundo ✓',
      'Watermarks ✓': 'Watermarks ✓',
      'Reconciles ✓': 'Reconcilia ✓',
      'CDC + stream': 'CDC + stream',
      'ETL\nStaging': 'Staging\nETL',
      'no raw copy': 'sem cóp. bruta',
      'Strict (OK)': 'Estrito (OK)',
      'Stale data!': 'Dado velho!',
      'Seconds SLA': 'SLA segundos',
      'Elastic SQL': 'SQL elástico',
      'Protected ✓': 'Protegido ✓',
      'Validated ✓': 'Validado ✓',
      'codebase #1': 'base cód. #1',
      'codebase #2': 'base cód. #2',
      'late events': 'evt atrasados',
      'star schema': 'star schema',
      'Micro-batch': 'Micro-batch',
      'micro-batch': 'micro-batch',
      'Drift risk!': 'Risco drift!',
      'append-only': 'append-only',
      'late rows!': 'linhas atras.!',
      'batch sync': 'sync batch',
      'batch dump': 'carga batch',
      'CDC events': 'eventos CDC',
      'CDC stream': 'stream CDC',
      'Kafka\nLog': 'Log\nKafka',
      'BI &\nApps': 'BI e\nApps',
      'SQL ready': 'SQL pronto',
      'daily SLA': 'SLA diário',
      'min-level': 'nível min.',
      'Batch SLA': 'SLA batch',
      'dual feed': 'envio duplo',
      'map later': 'mapear depois',
      'scheduled': 'agendado',
      'transform': 'transformar',
      'No drift': 'Sem drift',
      'Stalled!': 'Parado!',
      '1–10 min': '1–10 min',
      'load raw': 'carga bruta',
      'Blocked': 'Bloqueado',
      'Sec–min': 'Seg–min',
      '1–5 min': '1–5 min',
      '< 5 sec': '< 5 seg',
      '< 1 sec': '< 1 seg',
      'halted!': 'parou!',
      'extract': 'extrair',
      'publish': 'publicar',
      'consume': 'consumir',
      'PATCH!': 'CORRIG.!',
      'curate': 'curar',
      'CRASH': 'FALHA',
      'load': 'carga',
      'raw': 'bruto'
    }
  }
};
