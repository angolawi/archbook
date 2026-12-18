import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Limites DW',
      title: 'Data Warehouses clássicos sofrem com dados não estruturados e escala',
      summary: [
        'Data Warehouses tradicionais on-premise brilham em relatórios SQL estruturados, mas rejeitam JSON semiestruturado e áudio, vídeo ou imagens sem pré-processamento caro.',
        'Formatos proprietários criam vendor lock-in, e computação acoplada ao armazenamento obriga a comprar nós caros apenas para guardar histórico frio.'
      ],
      callout: {
        label: 'Por que acoplar CPU e disco dói',
        text: 'Dobrar o espaço para arquivos de compliance obriga a dobrar CPU e licenciamento — mesmo quando essas tabelas antigas são consultadas uma vez por trimestre.'
      },
      metrics: {
        types: { label: 'TIPOS DADOS', value: 'Só estruturado' },
        format: { label: 'STORAGE', value: 'Proprietário' },
        scaling: { label: 'ESCALA', value: 'CPU+Disco juntos' },
        ml: { label: 'IA / ML', value: 'Fraco (exportar)' }
      },
      nodes: {
        'src-sql': { label: 'Tabelas ERP\n(Estruturado)', badge: 'esquema fixo' },
        'src-json': { label: 'Clickstream\n(JSON / XML)', badge: 'eventos aninh.' },
        'src-media': { label: 'Imagens, Áudio\ne Logs Brutos', badge: 'não estruturado' },
        'dw-box': { label: 'DW Clássico\nAppliance', badge: 'vendor lock-in' },
        'lim-card': {
          label: 'Gargalos do DW Clássico',
          cardLines: [
            '✗ Sem mídia/logs nativos',
            '✗ Formato proprietário fechado',
            '✗ CPU e storage acoplados',
            '✗ Alto $/TB para arquivo frio'
          ]
        }
      },
      edges: {
        'e-sql': 'ETL ok',
        'e-json': 'parse frágil',
        'e-media': 'rejeitado'
      }
    },
    2: {
      shortLabel: 'Data Lake',
      title: 'Data Lakes guardam todo dado bruto barato em object storage aberto',
      summary: [
        'Um Data Lake recebe tabelas estruturadas, JSON/XML semiestruturados e imagens, áudio e logs em formato nativo sobre object storage elástico (Amazon S3, ADLS Gen2, GCS).',
        'Storage e computação desacoplam totalmente: paga-se centavos por GB para reter tudo, subindo clusters Spark, Trino ou Python ML apenas quando um job roda.'
      ],
      callout: {
        label: 'Fidelidade nativa preserva valor futuro',
        text: 'Como o dado bruto é salvo sem transformações com perda, cientistas de dados podem treinar novos modelos de ML depois usando campos que o BI inicialmente ignorou.'
      },
      changes: [
        'Object storage desacoplado (S3 / ADLS / GCS) aceita os 3 tipos de dados',
        'Custo cai ~5× em relação a appliances DW proprietários'
      ],
      metrics: {
        types: { label: 'TIPOS DADOS', value: 'Todos (Bruto)' },
        cost: { label: 'CUSTO STORAGE', value: '~$23 / TB / mês' },
        scaling: { label: 'ESCALA', value: 'Desacoplada' },
        acid: { label: 'ACID NATIVO', value: 'Nenhum' }
      },
      nodes: {
        'src-sql': { label: 'Estruturado\nERP · CSV' },
        'src-json': { label: 'Semiestruturado\nJSON · XML' },
        'src-media': { label: 'Não Estruturado\nMídia · Logs' },
        lake: {
          label: 'Data Lake\nS3 / ADLS / GCS',
          badge: 'arquivos brutos',
          bottomPill: 'storage desacoplado'
        },
        'eng-spark': { label: 'Spark / ML\nEfêmero', badge: 'escala sob dem.' },
        'eng-sql': { label: 'Trino / Athena\nMotor SQL', badge: 'query-in-place' }
      },
      edges: {
        e4: 'leitura bruta',
        e5: 'scan arquivos'
      }
    },
    3: {
      shortLabel: 'Esquema',
      title: 'Schema-on-Write valida na escrita; Schema-on-Read interpreta na leitura',
      summary: [
        'Data Warehouses impõem Schema-on-Write: cada coluna, tipo e restrição é definido antes da carga, garantindo leituras BI limpas e rápidas ao custo de ingestão rígida.',
        'Data Lakes usam Schema-on-Read por padrão: arquivos brutos entram imediatamente com atrito mínimo, e cada consumidor aplica sua própria interpretação ao consultar.'
      ],
      callout: {
        label: 'ELT acompanha Schema-on-Read',
        text: 'DW clássico casa com ETL (Transforma antes de Carregar -> Schema-on-Write); Data Lakes casam com ELT (Carrega bruto primeiro, Transforma sob demanda -> Schema-on-Read).'
      },
      metrics: {
        sow: { label: 'MOMENTO DW', value: 'Schema-on-Write' },
        sor: { label: 'MOMENTO LAKE', value: 'Schema-on-Read' },
        ingest: { label: 'INGESTÃO', value: 'Lake >> DW' },
        trust: { label: 'CONFIANÇA', value: 'DW >> Lake bruto' }
      },
      nodes: {
        'sow-node': { label: 'Schema-on-Write\n(Data Warehouse)', badge: 'DDL antes carga' },
        'sow-card': {
          label: 'Perfil Schema-on-Write',
          cardLines: [
            '+ Forte integridade e rapidez',
            '+ Linhas ruins falham cedo',
            '- Lento p/ novos campos',
            'Combina com pipelines ETL.'
          ]
        },
        'sor-node': { label: 'Schema-on-Read\n(Data Lake)', badge: 'parse na query' },
        'sor-card': {
          label: 'Perfil Schema-on-Read',
          cardLines: [
            '+ Ingestão bruta instantânea',
            '+ Várias visões p/ consumidor',
            '- Erro só aparece na leitura',
            'Combina com pipelines ELT.'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Data Swamp',
      title: 'Sem catálogo e governança, um Data Lake apodrece em Data Swamp',
      summary: [
        'Despejar terabytes de arquivos sem documentação em buckets compartilhados — sem catálogo, metadados, linhagem, controle de acesso ou qualidade — cria um Data Swamp (pântano de dados).',
        'Analistas não sabem qual arquivo é confiável, JSON quebrado corrompe jobs silenciosamente e milhões de arquivos minúsculos destroem a performance de leitura.'
      ],
      callout: {
        label: 'Definição clássica de prova',
        text: 'Data Swamp é um Data Lake sem gestão nem governança, carente de metadados, catálogo e qualidade — tornando os dados difíceis de encontrar, confiar ou auditar.'
      },
      metrics: {
        catalog: { label: 'CATÁLOGO', value: 'Ausente' },
        lineage: { label: 'LINHAGEM', value: 'Desconhecida' },
        files: { label: 'ARQ. PEQUENOS', value: '10M+ JSON' },
        risk: { label: 'ESTADO', value: 'Data Swamp' }
      },
      nodes: {
        'swamp-hub': {
          label: 'Lake sem Governo\n(Data Swamp)',
          badge: 'sem confiança',
          bottomPill: 'final_v2_REAL.json'
        },
        'sw-1': {
          label: 'Falta de Metadados',
          cardLines: [
            'Sem catálogo ou esquema.',
            'Ninguém sabe o que col_4',
            'significa nem quem é dono.'
          ]
        },
        'sw-2': {
          label: 'Sem Qualidade',
          cardLines: [
            'Nulos, duplicatas e drift',
            'entram silenciosamente na',
            'ingestão e quebram modelos.'
          ]
        },
        'sw-3': {
          label: 'Zero Linhagem / Seg.',
          cardLines: [
            'Não rastreia origem nem PII.',
            'Falha em auditorias LGPD e',
            'expõe colunas sensíveis.'
          ]
        },
        'sw-4': {
          label: 'Arquivos Pequenos',
          cardLines: [
            'Streaming grava arqs 10 KB.',
            'Custo de LIST/open no S3',
            'supera o cálculo da query.'
          ]
        }
      }
    },
    5: {
      shortLabel: 'Duas Camadas',
      title: 'Two-Tier (Lake + DW) recupera BI, mas dobra custo e atraso',
      summary: [
        'Para ter ACID no BI mantendo ML sobre dados brutos, empresas adotaram a arquitetura Two-Tier: ingerir tudo no Data Lake e rodar ETL noturno copiando subconjuntos para um Data Warehouse.',
        'O resultado é duplicação de dados, cópias defasadas no DW, pipelines ETL frágeis e duas políticas de segurança e governança separadas para sincronizar.'
      ],
      callout: {
        label: 'Quatro dores crônicas do Two-Tier',
        text: '1) Risco de confiabilidade (salto ETL extra quebra) · 2) Dados defasados · 3) Analytics avançado limitado no DW · 4) Custo duplo de storage e governança.'
      },
      metrics: {
        copies: { label: 'CÓPIAS', value: '2× (Lake + DW)' },
        stale: { label: 'FRESCOR', value: 'Horas / Noturno' },
        gov: { label: 'GOVERNANÇA', value: 'Dividida (2×)' },
        cost: { label: 'CUSTO TOTAL', value: 'Alto (2 tiers)' }
      },
      nodes: {
        src: { label: 'Fontes\nApps · Streams' },
        lake: { label: 'Tier 1: Lake\n(Arqs. Brutos)', badge: 'ACL #1 · ML' },
        dw: { label: 'Tier 2: DW\n(Cópia #2)', badge: 'ACL #2 · defas.' },
        bi: { label: 'Relatórios BI\n(Atrasados)', badge: 'cópia noturna' }
      },
      edges: {
        'e-sl': 'ingestão',
        'e-ld': 'ETL extra',
        'e-db': 'SQL'
      }
    },
    6: {
      shortLabel: 'Parquet / ORC',
      title: 'Formatos colunares (Parquet, ORC) cortam I/O analítico em 10–50×',
      summary: [
        'Formatos orientados a linha (CSV, JSON, Avro) gravam registros inteiros em sequência — ótimos para escrita em streaming, caros quando uma query lê 2 colunas de 120.',
        'Apache Parquet e ORC agrupam valores por coluna em row groups com estatísticas min/max, viabilizando alta compressão (dicionário/RLE/ZSTD), column pruning e predicate pushdown.'
      ],
      callout: {
        label: 'Avro vs Parquet / ORC',
        text: 'Use Avro (orientado a linha, binário compacto com evolução de esquema) para streaming Kafka e escrita pesada; converta para Parquet ou ORC (colunar) para leitura analítica.'
      },
      metrics: {
        row: { label: 'POR LINHA', value: 'CSV · JSON · Avro' },
        col: { label: 'COLUNAR', value: 'Parquet · ORC' },
        size: { label: 'COMPRESSÃO', value: '5–10× menor' },
        io: { label: 'I/O SCAN', value: 'Poda colunas' }
      },
      nodes: {
        'fmt-row': { label: 'Formatos Linha\nCSV · JSON · Avro', badge: 'lê linha toda' },
        'fmt-row-c': {
          label: 'Trade-offs por Linha',
          cardLines: [
            '+ Append rápido / streaming',
            '+ Avro: compacto + Kafka',
            '- Lê colunas não usadas',
            '- CSV/JSON sem tipos fortes'
          ]
        },
        'fmt-col': { label: 'Formatos Colunar\nParquet · ORC', badge: 'pula colunas' },
        'fmt-col-c': {
          label: 'Otimizações Colunares',
          cardLines: [
            '+ Column pruning (lê 2/120)',
            '+ Predicate pushdown min/max',
            '+ RLE / Dict / ZSTD / Snappy',
            '- Updates pontuais lentos'
          ]
        }
      }
    },
    7: {
      shortLabel: 'Lakehouse',
      title: 'O Data Lakehouse adiciona metadados transacionais sobre object storage',
      summary: [
        'Em vez de copiar dados para um DW separado, o Data Lakehouse coloca um formato aberto de tabela — Delta Lake, Apache Iceberg ou Apache Hudi — direto sobre arquivos Parquet/ORC no S3/ADLS/GCS.',
        'Uma única plataforma atende BI SQL, streaming e ML simultaneamente com garantias ACID, formato aberto sem lock-in e catálogo único de governança.'
      ],
      callout: {
        label: 'Sem vendor lock-in na camada de dados',
        text: 'Como as tabelas ficam em Parquet padrão + logs JSON/Avro abertos no seu próprio bucket, Spark, Trino, DuckDB, Flink e Snowflake podem consultar exatamente a mesma cópia.'
      },
      changes: [
        'Eliminada cópia duplicada de DW Tier-2 e ETL noturno',
        'Adicionada camada de formato aberto (Delta Lake / Iceberg / Hudi)',
        'Catálogo único de governança para BI, SQL e ML'
      ],
      metrics: {
        copies: { label: 'CÓPIAS', value: '1× (Unificada)' },
        acid: { label: 'ACID TX', value: 'Sim (log aberto)' },
        lockin: { label: 'LOCK-IN', value: 'Parquet aberto' },
        gov: { label: 'GOVERNANÇA', value: 'Catálogo Único' }
      },
      nodes: {
        src: { label: 'Todas Fontes\nBatch + Stream' },
        meta: { label: 'Formato Aberto\nDelta · Iceberg · Hudi', badge: 'ACID + Catálogo' },
        obj: { label: 'Object Storage\nS3 / ADLS (Parquet)', badge: 'cópia única barata' },
        bi: { label: 'BI & SQL\n(Trino / DuckDB)' },
        ml: { label: 'IA / ML & Stream\n(Spark / PyTorch)' }
      },
      edges: {
        'e-so': 'grava Parquet',
        'e-mo': 'log commit',
        'e-ob': 'leitura ACID',
        'e-om': 'leitura direta'
      }
    },
    8: {
      shortLabel: 'Recursos Tabela',
      title: 'Logs de metadados liberam ACID, Time Travel, Schema e Clustering',
      summary: [
        'Cada commit anexa atomicamente uma nova entrada de metadados (ex.: _delta_log JSON no Delta ou manifest no Iceberg) listando os Parquet ativos — garantindo isolamento por snapshot via OCC.',
        'Como arquivos Parquet antigos permanecem imutáveis até o vacuum/expiração, obtém-se Time Travel, MERGE/UPSERT/DELETE (exclusão LGPD), schema enforcement/evolution e compactação + Z-Ordering.'
      ],
      callout: {
        label: 'Arquivos Parquet continuam imutáveis!',
        text: 'Um UPDATE ou DELETE não altera bytes dentro do Parquet — Copy-on-Write (CoW) grava novo arquivo Parquet e troca o ponteiro; Merge-on-Read (MoR) grava um pequeno arquivo delta de exclusão.'
      },
      metrics: {
        iso: { label: 'ISOLAMENTO', value: 'Snapshot / OCC' },
        tt: { label: 'TIME TRAVEL', value: 'AS OF versão/ts' },
        schema: { label: 'ESQUEMA', value: 'Enforce + Evolve' },
        layout: { label: 'OPTIMIZE', value: 'Compact + Z-Order' }
      },
      nodes: {
        'log-hub': { label: 'Log Transacional\nv0 -> v1 -> v2', badge: 'ponteiros atôm.' },
        'cap-acid': {
          label: '1. ACID e MERGE',
          cardLines: [
            'Snapshot isolation + OCC.',
            'Leitores nunca veem escrita',
            'pela metade. Habilita UPDATE,',
            'DELETE e MERGE idempotente.'
          ]
        },
        'cap-tt': {
          label: '2. Time Travel',
          cardLines: [
            'Consulta snapshots antigos:',
            'VERSION AS OF 12 ou',
            'TIMESTAMP AS OF ontem.',
            'Auditoria, rollback e ML.'
          ]
        },
        'cap-sch': {
          label: '3. Guardrails de Esquema',
          cardLines: [
            'Enforcement bloqueia tipos',
            'inválidos antes de corromper.',
            'Evolution adiciona colunas',
            'com segurança quando liberado.'
          ]
        },
        'cap-opt': {
          label: '4. Compactação e Z-Order',
          cardLines: [
            'OPTIMIZE funde arqs pequenos',
            'em Parquet de 128 MB–1 GB.',
            'Z-Order / Liquid Clustering',
            'agrupa chaves p/ data skip.'
          ]
        }
      }
    },
    9: {
      shortLabel: 'Mesh & Fabric',
      title: 'Arquiteturas de storage vs paradigmas (Data Mesh e Data Fabric)',
      summary: [
        'DW, Data Lake e Lakehouse descrevem onde e como os dados analíticos são armazenados; o Lakehouse une ACID/governança do DW com abertura e baixo custo do Data Lake.',
        'Data Mesh é um paradigma sociotécnico (posse por domínio, dado como produto, plataforma self-serve, governança federada), enquanto Data Fabric é um padrão arquitetural guiado por metadados ativos e IA.'
      ],
      callout: {
        label: 'Mesh e Fabric complementam o Lakehouse',
        text: 'Você pode implementar domínios de Data Mesh sobre uma plataforma Lakehouse — Mesh foca em pessoas e posse (descentralizado), enquanto Fabric foca em integração automatizada por metadados.'
      },
      metrics: {
        dw: { label: 'DW', value: 'BI · Fechado · $$$' },
        lake: { label: 'DATA LAKE', value: 'Bruto · Sem ACID' },
        lh: { label: 'LAKEHOUSE', value: 'BI+ML · ACID · $' },
        mesh: { label: 'MESH vs FABRIC', value: 'Org vs Metadados' }
      },
      nodes: {
        'c-dw': {
          label: 'DW vs Lake vs Lakehouse',
          cardLines: [
            'DW: estrut., ACID, BI, $$$',
            'Lake: tudo, sem ACID, ML, $',
            'Lakehouse: tudo, ACID,',
            '  BI + ML, aberto, $'
          ]
        },
        'c-mesh': {
          label: 'Data Mesh (Z. Dehghani)',
          cardLines: [
            'Descentralizado e org.:',
            '1. Posse por domínio',
            '2. Dado como produto',
            '3. Self-serve + gov. fed.'
          ]
        },
        'c-fab': {
          label: 'Data Fabric (Gartner)',
          cardLines: [
            'Foco em metadados e tec.:',
            '• Metadados ativos e grafo',
            '  de conhecimento nos silos',
            '• Integração auto. com IA'
          ]
        },
        'n-lh': { label: 'Lakehouse\nMotor Storage', badge: 'camada plataforma' },
        'n-mesh': { label: 'Times Domínio\n(Data Products)', badge: 'sociotécnico' },
        'n-fab': { label: 'Metadados Ativos\nPlano Controle', badge: 'integração auto.' }
      }
    },
    10: {
      shortLabel: 'Sandbox',
      title: 'Experimento: DW vs Data Lake vs Lakehouse e Governança',
      summary: [
        'Alterne entre Data Warehouse clássico, Data Lake bruto e Data Lakehouse, varie o mix de dados de entrada e ligue/desligue Catálogo & Governança.',
        'Observe o suporte a ACID, custo por TB, risco de Data Swamp e cargas suportadas reagirem imediatamente.'
      ],
      callout: {
        label: 'Teste estes cenários',
        text: '1) Data Lake com Catálogo & Governança DESLIGADO (gera Data Swamp!) · 2) DW clássico com mix Não Estruturado · 3) Lakehouse com dados Mistos e Governança LIGADA.'
      }
    }
  },
  sandbox: {
    hint: 'Compare Data Warehouse clássico, Data Lake bruto e Lakehouse variando o mix de dados e a governança para ver ACID, custo e risco de Data Swamp.',
    controls: {
      platform: {
        label: 'Plataforma',
        options: {
          dw: 'Data Warehouse',
          lake: 'Data Lake',
          lakehouse: 'Data Lakehouse'
        }
      },
      dataMix: {
        label: 'Mix de Dados',
        options: {
          structured: 'Apenas Estruturado',
          mixed: 'Misto (SQL + JSON + Mídia)',
          unstructured: 'Foco Não Estruturado'
        }
      },
      governance: {
        label: 'Catálogo & Governança'
      }
    },
    metricLabels: {
      acid: 'ACID TX',
      'cost-tb': 'STORAGE / TB',
      'swamp-risk': 'RISCO SWAMP',
      workloads: 'CARGAS'
    },
    textMap: {
      'Object Storage\nS3 / ADLS / GCS': 'Object Storage\nS3 / ADLS / GCS',
      'Delta / Iceberg / Hudi': 'Delta / Iceberg / Hudi',
      'Classic\nData Warehouse': 'Data Warehouse\nClássico',
      'BI + SQL + ML + Stream': 'BI + SQL + ML + Stream',
      'AI / ML &\nUnstructured': 'IA / ML &\nNão Estrut.',
      'AI / ML &\nData Science': 'IA / ML &\nCiência Dados',
      'Metadata &\nGovernance': 'Metadados &\nGovernança',
      'Raw dump (fragile BI)': 'Despejo (BI frágil)',
      'Incoming\nData Sources': 'Fontes de\nEntrada',
      'Images · Audio · Logs': 'Imagens · Áudio · Logs',
      'Catalog &\nGovernance': 'Catálogo &\nGovernança',
      'BI only (blocks raw)': 'Só BI (bloqueia bruto)',
      'Full (Delta/Iceberg)': 'Total (Delta/Iceberg)',
      'ML / Streaming / Raw': 'ML / Streaming / Bruto',
      'Medium (ungoverned)': 'Médio (sem governo)',
      'SQL · JSON · Images': 'SQL · JSON · Imagens',
      'no ACID · raw files': 'sem ACID · arqs brutos',
      'BI & SQL\nDashboards': 'Painéis\nBI & SQL',
      'AI / ML &\nStreaming': 'IA / ML &\nStreaming',
      'schema rejects raw': 'schema rejeita bruto',
      'Low (rigid schema)': 'Baixo (schema rígido)',
      'ACID + Time Travel': 'ACID + Time Travel',
      'High (Data Swamp)': 'Alto (Data Swamp)',
      'open Parquet read': 'leitura Parquet aberta',
      'metadata + zones': 'metadados + zonas',
      'native raw files': 'arqs brutos nativos',
      'SQL tables · CSV': 'Tabelas SQL · CSV',
      'Low (cataloged)': 'Baixo (catalogado)',
      'fast & reliable': 'rápido e confiável',
      'unsupported raw': 'bruto não suportado',
      'missing catalog': 'sem catálogo',
      'RBAC + lineage': 'RBAC + linhagem',
      'slow · no ACID': 'lento · sem ACID',
      'untrusted data': 'dados não confiáveis',
      'batch + stream': 'batch + stream',
      'BI / SQL only': 'Apenas BI / SQL',
      'fast ACID SQL': 'SQL ACID rápido',
      'noisy inputs': 'entradas ruidosas',
      'Full (DBMS)': 'Total (SGBD)',
      'catalog off': 'catálogo off',
      'pruned scan': 'scan podado',
      'strict ETL': 'ETL rígido',
      'raw ingest': 'ingestão bruta',
      'direct API': 'API direta',
      'file scan': 'scan arqs',
      'raw read': 'leitura bruta',
      'Very Low': 'Muito Baixo',
      disabled: 'desligado',
      blocked: 'bloqueado',
      None: 'Nenhum'
    }
  }
};
