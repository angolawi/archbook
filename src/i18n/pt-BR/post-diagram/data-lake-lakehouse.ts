import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Data Warehouse Clássico',
      strengths:
        'Transações ACID fortes, governança madura com schema-on-write, segurança baseada em papéis e desempenho SQL/BI consistentemente rápido em dados estruturados.',
      weaknesses:
        'Suporte nativo fraco a dados semi/não estruturados, lock-in de formato proprietário, maior custo por TB e acesso direto limitado para frameworks Python/ML.',
      bestFor:
        'Empresas reguladas cuja principal carga analítica são relatórios de BI financeiros ou operacionais curados e estruturados.'
    },
    {
      approach: 'Data Lake Bruto (S3 / ADLS / GCS)',
      strengths:
        'Custo baixíssimo em object storage, computação e armazenamento desacoplados, arquivos abertos e ingestão sem atrito de dados estruturados, semiestruturados e não estruturados.',
      weaknesses:
        'Sem transações ACID nativas, escritas concorrentes pouco confiáveis, updates/deletes lentos (LGPD/GDPR) e alto risco de virar um Data Swamp sem governança.',
      bestFor:
        'Zonas de pouso brutas de baixo custo (Bronze), arquivamento de multimídia/logs e pipelines exploratórios de ciência de dados.'
    },
    {
      approach: 'Data Lakehouse (Delta Lake / Iceberg / Hudi)',
      strengths:
        'Unifica object storage aberto e barato (Parquet/ORC) com uma camada transacional ACID de metadados, Time Travel, schema enforcement e BI + ML + streaming simultâneos.',
      weaknesses:
        'Exige manutenção das tabelas (compactação, vacuum/expiração de snapshots, clustering/Z-ordering) e configuração cuidadosa de catálogo e governança entre motores.',
      bestFor:
        'Plataformas analíticas modernas que precisam de SQL/BI confiável e IA/ML escalável sobre uma única cópia de dados sem vendor lock-in.'
    },
    {
      approach: 'Data Mesh vs Data Fabric',
      strengths:
        'Data Mesh remove gargalos do time central via produtos de dados por domínio; Data Fabric automatiza integração, descoberta e governança usando metadados ativos.',
      weaknesses:
        'Data Mesh exige alta maturidade organizacional e corre risco de fragmentação se a governança federada for fraca; Data Fabric depende de ferramental complexo de metadados.',
      bestFor:
        'Grandes empresas multidomínio que ultrapassaram um único time central de dados (Mesh) ou que precisam integrar muitos silos legados com pouca movimentação (Fabric).'
    }
  ],
  failureModes: [
    {
      name: 'Data Swamp (Falta de Catálogo e Governança)',
      symptom:
        'Times despejam arquivos CSV/JSON sem documentação em buckets compartilhados com nomes como sales_final_v3.json; analistas desconfiam das saídas, duplicam pipelines e falham em auditorias de PII/LGPD.',
      mitigation:
        'Impõe um catálogo centralizado de metadados (ex.: Unity Catalog, Apache Polaris, AWS Glue), organiza buckets em zonas claras (Bronze/Silver/Gold), automatiza testes de qualidade e aplica ACLs por linha/coluna.'
    },
    {
      name: 'Problema dos Arquivos Pequenos (Small Files)',
      symptom:
        'Jobs de streaming gravam milhares de arquivos Parquet/JSON de 10 KB por hora; consultas analíticas gastam 90% do tempo listando e abrindo arquivos no object storage em vez de ler os dados.',
      mitigation:
        'Agrupe escritas em buffer antes do flush e agende jobs de compactação (Delta OPTIMIZE / Iceberg rewrite_data_files) mirando arquivos Parquet de 128 MB a 1 GB.'
    },
    {
      name: 'Crescimento Sem Limite por Snapshots Esquecidos',
      symptom:
        'Jobs frequentes de MERGE/UPDATE deixam para trás terabytes de arquivos Parquet antigos imutáveis referenciados apenas por snapshots expirados de Time Travel, inflando silenciosamente a conta de S3/ADLS.',
      mitigation:
        'Agende limpeza periódica de retenção (Delta VACUUM RETAIN 168 HOURS / Iceberg expire_snapshots) equilibrando compliance, janela de rollback e duração de leitores concorrentes.'
    },
    {
      name: 'Schema Drift Quebrando Consumidores',
      symptom:
        'Um microsserviço renomeia price para unit_price_cents ou muda uma string para inteiro; sob schema-on-read sem controle, painéis de BI retornam NULLs ou quebram no meio da manhã.',
      mitigation:
        'Ative schema enforcement nas tabelas curadas do lakehouse, exija opt-in explícito para evolução compatível de esquema e valide contratos de dados na fronteira de ingestão Silver.'
    }
  ],
  codeExample: {
    title: 'SQL Lakehouse (Delta Lake / Apache Iceberg) — DDL, MERGE, Time Travel e OPTIMIZE',
    summary:
      'Cria uma tabela particionada Delta Lake / Iceberg baseada em Parquet, executa um upsert MERGE ACID com exclusão LGPD, consulta um snapshot anterior via Time Travel e compacta + aplica Z-Order.'
  },
  quiz: {
    'lh-q1': {
      question:
        'Qual alternativa contrasta corretamente Schema-on-Write e Schema-on-Read?',
      options: [
        'Schema-on-Write é usado por Data Lakes brutos para carregar dados sem validação; Schema-on-Read é usado por Data Warehouses.',
        'Schema-on-Write impõe um esquema predefinido antes da carga (DW clássico / ETL), garantindo alta confiabilidade na leitura ao custo de ingestão rígida; Schema-on-Read armazena o dado bruto primeiro e aplica o esquema na consulta (Data Lake / ELT).',
        'Schema-on-Read converte permanentemente todas as imagens e áudios em tabelas relacionais 3FN durante a ingestão.',
        'Schema-on-Write elimina completamente a necessidade de verificações de qualidade de dados.'
      ],
      explanation:
        'As bancas frequentemente invertem os dois termos. Schema-on-Write valida na escrita (DW + ETL = ingestão mais rígida/lenta, leitura mais limpa/rápida). Schema-on-Read adia a interpretação do esquema para a leitura (Data Lake + ELT = ingestão ágil, consumidores aplicam estrutura).'
    },
    'lh-q2': {
      question:
        "O que faz um Data Lake se degenerar em um 'Data Swamp' (pântano de dados)?",
      options: [
        'Converter arquivos CSV brutos em Apache Parquet comprimido.',
        'Desacoplar recursos de computação do object storage.',
        'Falta de catálogo de dados, metadados, linhagem, governança, controle de acesso e checagens de qualidade — deixando os dados sem confiança e difíceis de descobrir.',
        'Habilitar transações ACID via Apache Iceberg ou Delta Lake.'
      ],
      explanation:
        'Data Swamp é um Data Lake sem gestão nem governança. Guardar dados brutos de forma barata não é o problema em si; despejar arquivos sem metadados, catálogo, linhagem, segurança e qualidade torna o repositório inutilizável.'
    },
    'lh-q3': {
      question:
        'Por que o Apache Parquet é fortemente preferido em relação a CSV ou Apache Avro para consultas analíticas que leem 3 colunas de uma tabela com 100 colunas?',
      options: [
        'Parquet é um formato texto orientado a linha que armazena vírgulas com mais eficiência que o CSV.',
        'Parquet é um formato colunar aberto com compressão por coluna e estatísticas min/max por row group, permitindo column pruning (ler apenas 3 colunas) e predicate pushdown.',
        'Parquet executa automaticamente um servidor relacional B-Tree dentro dos buckets S3.',
        'Parquet permite sobrescrever bytes individuais in-place dentro de um objeto S3 sem reescrevê-lo.'
      ],
      explanation:
        'CSV e Avro são orientados a linha (ideais para streaming/appends), obrigando a consulta a ler todas as 100 colunas de cada linha. Parquet e ORC são colunares (e imutáveis), permitindo pular as 97 colunas não usadas e descartar row groups irrelevantes via estatísticas min/max.'
    },
    'lh-q4': {
      question:
        'Como um Data Lakehouse (usando Delta Lake, Apache Iceberg ou Apache Hudi) entrega transações ACID sobre object storage imutável como o S3?',
      options: [
        'Substituindo o S3 por um banco PostgreSQL em nó único.',
        'Desabilitando leituras concorrentes sempre que um job ETL escreve no bucket.',
        'Mantendo uma camada atômica de log transacional/manifestos de metadados que referencia arquivos Parquet imutáveis, oferecendo snapshot isolation e Time Travel.',
        'Obrigando todo consumidor a usar um formato binário proprietário com vendor lock-in.'
      ],
      explanation:
        'Arquivos em object storage são imutáveis, então formatos abertos de tabela controlam o estado via commits atômicos de metadados (logs JSON / snapshots de manifesto). Escritores criam novos Parquet e apontam um novo snapshot; leitores enxergam uma foto consistente.'
    },
    'lh-q5': {
      question:
        'Qual alternativa distingue corretamente Data Mesh de Data Fabric?',
      options: [
        'Data Mesh é um formato de arquivo colunar; Data Fabric é um motor de consultas SQL.',
        'Data Mesh é um monólito centralizado mantido por um único time de DBAs; Data Fabric proíbe metadados.',
        'Data Mesh é um paradigma sociotécnico e descentralizado (posse por domínio, dado como produto, governança federada), enquanto Data Fabric é um padrão tecnológico que usa metadados ativos e IA para integrar fontes distribuídas.',
        'Data Mesh e Data Fabric são sinônimos exatos de uma arquitetura Two-Tier (Data Lake + DW).'
      ],
      explanation:
        'Data Mesh (Zhamak Dehghani) foca em organização e pessoas: posse descentralizada por domínio, dado como produto, infraestrutura self-serve e governança computacional federada. Data Fabric foca em tecnologia: integração automatizada guiada por metadados ativos e grafos de conhecimento.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Sua empresa hoje opera uma arquitetura Two-Tier (Data Lake no S3 -> ETL noturno -> DW proprietário). Quais dores justificam migrar para um Lakehouse, e como você fasearia a migração?',
      strongAnswerHint:
        'Destaque duplicação de storage, atraso noturno, saltos ETL frágeis entre camadas, ACLs/governança divididas e vendor lock-in. Faseie introduzindo um formato aberto (Iceberg ou Delta) + catálogo unificado no S3, estruturando zonas Medallion (Bronze/Silver/Gold), migrando primeiro novos pipelines e cargas de ML/BI para a Gold, e configurando compactação, clustering e expiração de snapshots antes de desligar os marts redundantes do DW.'
    },
    {
      prompt:
        'Explique como funciona um UPDATE ou DELETE (ex.: pedido de exclusão pela LGPD) no Delta Lake ou Apache Iceberg quando os arquivos Parquet subjacentes são imutáveis. Compare Copy-on-Write (CoW) vs Merge-on-Read (MoR).',
      strongAnswerHint:
        'Formatos abertos nunca alteram bytes de Parquet in-place. No Copy-on-Write (CoW), atualizar 1 linha em um arquivo de 512 MB reescreve um novo arquivo de 512 MB sem aquela linha e comita um novo snapshot — leituras mais rápidas, maior amplificação de escrita. No Merge-on-Read (MoR), o motor grava um pequeno arquivo delta posicional/de igualdade e mescla na leitura — escritas de streaming/CDC mais rápidas, leituras um pouco mais lentas até a compactação rodar. Lembre de rodar VACUUM/expire_snapshots após a retenção para expurgar fisicamente os dados pessoais.'
    },
    {
      prompt:
        'Um pipeline de streaming grava 50.000 arquivos Parquet minúsculos de 20 KB por dia no seu lakehouse, e a latência do painel de BI saltou de 2 segundos para 45 segundos. Como diagnosticar e corrigir?',
      strongAnswerHint:
        'Diagnostique inspecionando histórico/metadados da tabela (alta contagem de arquivos, tamanho médio minúsculo, alto overhead de LIST/GET no S3 no perfil da query). Corrija imediatamente com compactação agendada (OPTIMIZE / rewrite_data_files) mirando arquivos de 128 MB–1 GB mais Z-Ordering ou Liquid Clustering nas chaves de filtro frequentes. Previna recorrência ativando buffering/optimizeWrite, aumentando intervalos de micro-batch no streaming e evitando particionar em excesso por colunas de alta cardinalidade como user_id.'
    }
  ],
  furtherReadingNotes: [
    'Guia oficial sobre o log transacional Delta, garantias ACID, Time Travel, schema enforcement, OPTIMIZE e VACUUM.',
    'Especificação aberta cobrindo snapshots Iceberg, manifestos, particionamento oculto, evolução de partição e deletes CoW/MoR.',
    'Visão geral arquitetural dos modos Copy-on-Write e Merge-on-Read do Hudi, indexação e processamento incremental de CDC.',
    'Referência sobre layout colunar, row groups, codificação por dicionário/RLE, column pruning e predicate pushdown.'
  ]
};
