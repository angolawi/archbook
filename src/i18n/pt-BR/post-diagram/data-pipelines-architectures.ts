import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'ETL Clássico vs ELT Moderno',
      strengths:
        'O ETL mascara PII regulado (LGPD/GDPR) em um servidor de staging externo antes da carga e economiza computação no destino em warehouses legados restritos; o ELT ingere payloads brutos rapidamente e executa transformações SQL/dbt elásticas e versionadas in-place, preservando o histórico bruto para replay.',
      weaknesses:
        'O ETL descarta campos brutos não mapeados e quebra quando o schema de origem muda (forçando reextrações custosas); o ELT exige governança rigorosa dentro do warehouse (RBAC, máscara dinâmica, retenção), pois dados brutos sensíveis entram na base analítica.',
      bestFor:
        'ETL clássico para redação/mascaramento rigoroso pré-carga (LGPD/PCI) ou DWs on-premises com computação limitada; ELT moderno para Data Warehouses e Lakehouses em nuvem (BigQuery, Snowflake, Databricks), onde armazenamento é barato e regras de negócio mudam rápido.'
    },
    {
      approach: 'Arquitetura Lambda vs Kappa',
      strengths:
        'A Lambda (Nathan Marz) combina uma Batch Layer imutável para recálculo histórico exato com uma Speed Layer para visões em tempo real de baixa latência; a Kappa (Jay Kreps) elimina a Batch Layer para que um único motor de streaming processe tanto eventos ao vivo quanto replays históricos do log sem drift de lógica.',
      weaknesses:
        'A Lambda obriga o time a escrever, testar e operar duas bases de código e dois clusters distintos (batch + stream), além de consultas complexas de merge de visões; a Kappa exige retenção longa em um log imutável (ex.: Kafka tiered storage) e atende pior joins SQL ad-hoc pesados ou treino de ML que combinam mais com batch.',
      bestFor:
        'Kappa para pipelines em tempo real orientados a eventos (alertas de fraude, telemetria, projeções CDC) com logs retidos; Lambda (ou um Lakehouse/Medallion unificado) quando recálculos batch legados não podem ser substituídos por replay puro de stream.'
    },
    {
      approach: 'Arquitetura Medallion (Bronze / Silver / Gold)',
      strengths:
        'Camadas progressivas de qualidade isolam o schema drift da origem na Bronze append-only, aplicam deduplicação/tipagem/chaves conformadas na Silver e entregam star schemas e KPIs rápidos governados por RBAC na Gold — permitindo replay determinístico a partir do bruto sem tocar nas fontes operacionais.',
      weaknesses:
        'Adiciona duplicação de armazenamento entre camadas (mitigada por compressão colunar e políticas de retenção Delta/Iceberg) e orquestração/latência extras se times passarem cegamente todo dataset pelos três saltos sem verificar os SLAs reais de atualidade.',
      bestFor:
        'Plataformas Lakehouse (Delta Lake, Apache Iceberg, Apache Hudi) que unificam analytics batch e streaming com forte auditabilidade, portões de qualidade de dados e governança entre múltiplos times.'
    },
    {
      approach: 'CDC Baseado em Log e Reverse ETL vs Polling e CSVs Manuais',
      strengths:
        'CDC baseado em log (ex.: Debezium) lê o WAL/binlog do banco em milissegundos, capturando inserts, updates e deletes físicos com impacto mínimo no OLTP; Reverse ETL ativa métricas curadas da Gold de volta para ferramentas SaaS operacionais (CRM, ERP, marketing) em agenda confiável e auditada.',
      weaknesses:
        'Consultas periódicas de polling (SELECT) perdem deletes físicos e sobrecarregam índices OLTP em picos; CDC adiciona gestão de conectores/offsets e exige cuidado com snapshot inicial + WAL, enquanto Reverse ETL precisa respeitar rate limits e chaves de idempotência das APIs SaaS de destino.',
      bestFor:
        'CDC baseado em log sempre que replicação de baixa latência ou captura de exclusões do OLTP de produção for necessária; Reverse ETL para fechar o ciclo analítico em CRMs operacionais no lugar de uploads manuais de CSV.'
    }
  ],
  failureModes: [
    {
      name: 'Schema Drift na Origem Quebrando Jobs ETL Rígidos',
      symptom:
        'Um microsserviço de origem renomeia uma coluna, adiciona um campo aninhado ou altera uma string para anulável; a transformação no staging ETL noturno lança exceção de mapeamento, descarta o lote e deixa painéis executivos desatualizados sem cópia bruta salva para replay.',
      mitigation:
        'Adote ELT / Medallion com uma zona de pouso Bronze bruta append-only (armazenando JSON/variant flexível ou colunas de resgate mais metadados de ingestão) e imponha contratos de schema ou Schema Registry com tabelas de quarentena na fronteira Bronze → Silver.'
    },
    {
      name: 'Drift de Lógica Entre as Camadas Batch e Speed na Lambda',
      symptom:
        'A receita exibida no painel ao vivo (calculada pelo Flink com janelas deslizantes em horário local) diverge de 3% a 5% dos relatórios financeiros da manhã seguinte (calculados pelo Spark SQL usando dias civis UTC e regras diferentes para nulos).',
      mitigation:
        'Elimine lógica de negócio duplicada convergindo para um único motor de streaming (Kappa) ou um motor Lakehouse unificado (Spark Structured Streaming / Flink sobre tabelas Medallion), e adicione checagens automáticas de reconciliação sempre que pipelines duplos coexistirem na migração.'
    },
    {
      name: 'Retentativas Não Idempotentes Criando Fatos Duplicados',
      symptom:
        'Um job Airflow ou Spark falha no meio após gravar 40% de uma partição; reexecutá-lo com INSERT INTO simples insere os mesmos pedidos uma segunda vez, inflando silenciosamente o GMV diário e corrompendo features de ML downstream.',
      mitigation:
        'Projete toda escrita em Silver e Gold para ser idempotente: deduplicando lotes em staging com ROW_NUMBER() OVER (PARTITION BY business_key ORDER BY updated_at DESC, _ingested_at DESC) e aplicando MERGE (upsert) atômico ou sobrescrita por partição.'
    },
    {
      name: 'Retenção Truncada no Kafka Quebrando Reprocessamento Kappa',
      symptom:
        'Um bug descoberto em um KPI de 6 meses atrás exige reprocessar eventos desde o offset 0 em um novo job Flink v2, mas o tópico Kafka estava configurado com janela de retenção de 7 dias — perdendo permanentemente o histórico necessário para reconstruir a tabela de serving.',
      mitigation:
        'Configure Kafka tiered storage (movendo segmentos antigos para S3/GCS) ou compactação de log quando snapshots por entidade bastarem, e mantenha sempre um backup de streams críticos em um arquivo Bronze imutável em object storage para garantir replay completo.'
    }
  ],
  codeExample: {
    title: 'SQL / dbt / Delta Lake — Pipeline ELT Medallion Ponta a Ponta (Bronze → Silver → Gold)',
    summary:
      'Demonstra uma tabela Bronze imutável append-only com metadados de ingestão, deduplicação com ROW_NUMBER(), quarentena por portão de qualidade, MERGE idempotente na Silver, agregação em star schema na Gold e comentário comparando replay Lambda vs Kappa.'
  },
  quiz: {
    'dpa-q1': {
      question:
        'Sobre as diferenças arquiteturais entre ETL clássico e ELT moderno, qual alternativa está CORRETA?',
      options: [
        'O ELT elimina completamente a etapa de transformação, deixando ferramentas de BI consultarem apenas tabelas brutas sem validação.',
        'O ETL sempre armazena uma cópia intacta de todos os dados brutos da origem dentro do Data Warehouse antes de mascarar campos sensíveis.',
        'O ELT carrega dados brutos diretamente no warehouse ou lakehouse de destino e executa transformações in-place usando computação elástica, preservando o dado bruto para replay; o ETL transforma e mascara dados em um servidor de staging externo antes da carga.',
        'O ETL é estritamente obrigatório em warehouses de nuvem como BigQuery ou Snowflake, pois eles não conseguem executar transformações SQL.'
      ],
      explanation:
        'Pegadinha clássica de concurso: o ELT NÃO elimina a transformação — ele a desloca para depois da carga (Load) para aproveitar a computação elástica do destino e manter histórico bruto para replay. O ETL clássico transforma em staging antes da carga, útil para mascaramento pré-carga de PII/LGPD ou destinos com computação restrita.'
    },
    'dpa-q2': {
      question:
        'Como a Arquitetura Kappa (proposta por Jay Kreps) difere da Arquitetura Lambda (proposta por Nathan Marz) ao corrigir um bug e reprocessar dados históricos?',
      options: [
        'A Kappa mantém uma Batch Layer dedicada especificamente ao recálculo histórico noturno, exatamente como a Lambda.',
        'A Kappa elimina a Batch Layer: um job de streaming v2 paralelo faz replay do log distribuído imutável (ex.: Kafka) a partir do offset 0 para uma nova tabela de serving, faz troca atômica dos leitores e aposenta a v1 — evitando a base de código dupla da Lambda.',
        'A Lambda usa uma única base de código de streaming, enquanto a Kappa exige manter duas bases separadas (SQL batch e streaming em tempo real).',
        'A Kappa não consegue reprocessar dados históricos e precisa descartar registros passados sempre que a fórmula de uma métrica muda.'
      ],
      explanation:
        'A Lambda mantém duas bases de código (Batch Layer + Speed Layer) e mescla suas visões na Serving Layer. A Kappa remove a Batch Layer por completo e reprocessa lendo o log imutável retido a partir do offset 0 em um job stream v2 paralelo com troca atômica.'
    },
    'dpa-q3': {
      question:
        'Na Arquitetura Medallion, qual é a responsabilidade primária da camada Bronze?',
      options: [
        'Servir star schemas Kimball pré-agregados e painéis executivos de KPIs com o mínimo de joins.',
        'Deduplicar registros, aplicar schemas estritos e manter Slowly Changing Dimensions (SCD Tipo 2).',
        'Atuar como zona de pouso bruta, append-only e imutável que preserva os dados fielmente como recebidos, enriquecidos apenas com metadados de ingestão (ex.: _ingested_at, _source) para auditoria e replay.',
        'Sobrescrever permanentemente linhas antigas e excluir registros malformados imediatamente na chegada para economizar espaço.'
      ],
      explanation:
        'A Bronze é a zona de pouso bruta e append-only. Nunca deduplique, sobrescreva ou aplique KPIs de negócio na Bronze — essas etapas pertencem à Silver (limpo/conformado) e à Gold (curado/negócio), respectivamente.'
    },
    'dpa-q4': {
      question:
        'Um time de engenharia de dados quer expor KPIs padronizados de receita diária, tabelas de features de ML e visões com mascaramento de linha/coluna (LGPD) para analistas de negócio sem expor lógica complexa de deduplicação. A qual camada Medallion pertencem esses produtos curados?',
      options: [
        'Camada Gold — star schemas desnormalizados prontos para consumo, agregações de KPIs e tabelas de features de ML com controle de acesso granular.',
        'Camada Bronze — pois analistas sempre precisam de payloads JSON brutos com metadados de ingestão.',
        'Speed Layer — pois a Medallion proíbe tabelas batch de atenderem ferramentas de BI.',
        'Quarentena de staging ETL — pois visões mascaradas ficam guardadas junto às linhas malformadas rejeitadas.'
      ],
      explanation:
        'A Gold é a camada curada de negócio otimizada para BI, features de ML e Reverse ETL. A Silver cuida de limpeza, tipagem, deduplicação e chaves corporativas conformadas; a Gold entrega agregações de domínio e governança estrita RBAC/LGPD.'
    },
    'dpa-q5': {
      question:
        'Compare Change Data Capture (CDC) e Reverse ETL em uma plataforma moderna de dados. Qual alternativa descreve corretamente seus papéis e direções de fluxo?',
      options: [
        'Tanto CDC quanto Reverse ETL enviam dashboards agregados do Data Warehouse para tabelas OLTP no PostgreSQL.',
        'CDC usa exportações agendadas de CSV para levar gráficos de BI ao CRM, enquanto Reverse ETL lê o WAL/binlog do banco OLTP.',
        'CDC captura alterações em nível de linha (inserts, updates, deletes) de bancos operacionais (ex.: via WAL/binlog) para dentro do pipeline analítico; Reverse ETL envia saídas curadas do warehouse/Gold de volta para ferramentas SaaS operacionais como CRMs.',
        'CDC substitui a necessidade de qualquer armazenamento analítico, enquanto Reverse ETL é outro nome para remover linhas duplicadas na Bronze.'
      ],
      explanation:
        'O CDC flui PARA DENTRO (OLTP operacional → lakehouse/DW) lendo o log de transações com baixo impacto e capturando exclusões. O Reverse ETL flui PARA FORA (DW/Gold curado → CRM/ERP/SaaS operacional) para ativar insights na operação diária.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Uma fintech hoje roda um script ETL noturno que lê o PostgreSQL diretamente, descarta colunas brutas e grava em um banco de relatórios. Engenheiros da origem frequentemente adicionam ou renomeiam colunas, quebrando o job, e o compliance impõe regras rígidas de LGPD em CPF/e-mail. Como você redesenharia o pipeline?',
      strongAnswerHint:
        'Substitua o polling direto no OLTP por CDC baseado em log (Debezium -> Kafka) ou extração incremental para proteger a latência do checkout. Migre para um layout ELT Medallion em Lakehouse (Delta/Iceberg): grave registros brutos na íntegra em uma zona Bronze criptografada e restrita (isolando schema drift com coluna de resgate/JSON e metadados de ingestão); aplique dedup com ROW_NUMBER(), validação de schema com quarentena, MERGE idempotente e tokenização/mascaramento de PII na Silver; exponha star schemas compatíveis com LGPD e RBAC na Gold. Se a política proibir PII sem máscara de tocar no lakehouse, aplique tokenização determinística na fronteira CDC/ingestão antes da Bronze (EtLT híbrido).'
    },
    {
      prompt:
        'Seu time opera uma Arquitetura Lambda (Spark batch + Flink speed) para métricas de fraude e receita em tempo real, e o Financeiro reclama que números ao vivo raramente batem com os totais da manhã seguinte. Quando recomendar migrar para Kappa vs consolidar em um Lakehouse Medallion unificado?',
      strongAnswerHint:
        'Explique primeiro a causa raiz: bases de código duplas criam drift de lógica (fusos, nulos, eventos atrasados, watermarks). Recomende Kappa quando as cargas são centradas em eventos, exigem latência sub-segundo, encaixam bem em semântica de streaming e o Kafka tiered storage consegue reter histórico completo para replay v2 paralelo do offset 0 com troca atômica. Recomende Lakehouse Medallion unificado (Spark Structured Streaming / Flink gravando Delta/Iceberg com SQL unificado batch+stream) quando dominam joins ad-hoc pesados, histórico analítico plurianual, star schemas de BI e treino de ML, com atualidade de segundos a minutos.'
    },
    {
      prompt:
        'Descreva passo a passo como reprocessar com segurança dois anos de dados históricos em uma Arquitetura Kappa após descobrir um bug em uma agregação de streaming com estado — sem downtime nem dashboards corrompidos.',
      strongAnswerHint:
        '1) Confirme retenção completa de 2 anos no tópico Kafka imutável (via tiered storage ou reidratando de um arquivo Bronze). 2) Faça deploy do processador corrigido como um novo consumer group paralelo (v2) começando no offset 0 (usando event-time e watermarks corretos, não tempo de relógio!). 3) Grave a saída do v2 em uma tabela/índice de serving isolado (table_v2), mantendo v1 atendendo o tráfego ao vivo intacto. 4) Controle taxa ou escale v2 durante o backfill para não saturar brokers Kafka ou o banco de destino, e valide contagens e métricas entre v1 e v2 quando v2 alcançar a ponta ao vivo. 5) Execute troca atômica de view/alias apontando BI/apps para table_v2, monitore e então aposente o job v1 e remova table_v1.'
    }
  ],
  furtherReadingNotes: [
    'Visão geral oficial do padrão Lakehouse multi-camadas Bronze, Silver e Gold, detalhando persistência bruta, qualidade progressiva de dados, governança e capacidade de replay.',
    'Artigo seminal de 2014 que critica a complexidade de duas bases de código da Arquitetura Lambda e introduz a Arquitetura Kappa baseada em log distribuído imutável e replay paralelo de stream.',
    'Referência central para transformações SQL in-place no ELT moderno, cobrindo modelos modulares, testes automatizados de qualidade de dados, grafos de linhagem e engenharia de analytics versionada.',
    'Guia oficial de arquitetura explicando Change Data Capture (CDC) baseado em log via WAL/binlog de bancos de dados, conectores Kafka Connect, snapshots iniciais e eventos de mudança ordenados.'
  ]
};
