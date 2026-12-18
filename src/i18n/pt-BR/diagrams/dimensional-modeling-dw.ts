import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'OLTP vs OLAP',
      title: 'Scans analíticos colidem com cargas transacionais OLTP',
      summary: [
        'Bancos OLTP executam milhões de chamadas curtas e concorrentes de INSERT/UPDATE/DELETE em tabelas normalizadas na 3FN contendo o estado atual.',
        'Consultas OLAP varrem bilhões de linhas históricas ao longo de anos — rodá-las no OLTP de produção trava tabelas e dispara a latência do checkout.'
      ],
      callout: {
        label: 'Conflito clássico de carga',
        text: 'OLTP otimiza integridade de escrita e buscas pontuais; OLAP otimiza varreduras sequenciais em massa, agregações e suporte à decisão.'
      },
      metrics: {
        'oltp-scan': { label: 'SCAN OLTP', value: '1–50 linhas' },
        'olap-scan': { label: 'SCAN OLAP', value: '100M+ linhas' },
        norm: { label: 'NORMALIZAÇÃO', value: '3FN vs Desnorm.' },
        horizon: { label: 'HORIZONTE', value: 'Dias vs 5–10 a' }
      },
      nodes: {
        'oltp-db': { label: 'Banco OLTP\n(3FN · ACID)', badge: '10k TPS · atual' },
        'oltp-card': {
          label: 'Perfil OLTP',
          cardLines: [
            '• CRUD curto · latência em ms',
            '• 3FN evita anomalias de update',
            '• Registros atômicos e atuais',
            '• Usuários: apps, caixas, APIs'
          ]
        },
        'olap-db': { label: 'Warehouse OLAP\n(Dimensional)', badge: 'GROUP BY · 7 anos' },
        'olap-card': {
          label: 'Perfil OLAP',
          cardLines: [
            '• Poucas leituras pesadas',
            '• Desnormalizado (menos JOINs)',
            '• Dados históricos e resumidos',
            '• Usuários: analistas, BI'
          ]
        }
      }
    },
    2: {
      shortLabel: '4 Pilares DW',
      title: 'Inmon define o Data Warehouse em torno de quatro propriedades',
      summary: [
        'Bill Inmon formalizou o Data Warehouse como orientado a assunto, integrado, variante no tempo e não volátil.',
        'Em vez de espelhar cada tela de aplicação, ele unifica terminologia, chaves e snapshots históricos em uma base analítica voltada à leitura.'
      ],
      callout: {
        label: 'Não volátil != nunca muda',
        text: 'Não volátil significa que usuários finais não fazem UPDATE/DELETE ad-hoc; o warehouse aceita apenas cargas periódicas (batch/CDC) e consultas de leitura.'
      },
      changes: [
        'Data Warehouse analítico dedicado separado do OLTP',
        'Quatro pilares: Orientado a Assunto, Integrado, Variante no Tempo, Não Volátil'
      ],
      metrics: {
        subjects: { label: 'ORGANIZAÇÃO', value: 'Por Assunto' },
        encoding: { label: 'INTEGRAÇÃO', value: 'Chaves Unif.' },
        history: { label: 'VARIANTE TEMPO', value: 'Snapshots' },
        writes: { label: 'VOLATILIDADE', value: 'Carga + Leitura' }
      },
      nodes: {
        'dw-core': { label: 'Enterprise\nData Warehouse', badge: 'Inmon (1992)' },
        'p-subject': {
          label: '1. Orientado a Assunto',
          cardLines: [
            'Modelado por domínios:',
            'Cliente, Vendas, Sinistros.',
            'Não por telas de aplicação.'
          ]
        },
        'p-integrated': {
          label: '2. Integrado',
          cardLines: [
            'Padroniza nomes e unidades:',
            'M/F, 1/0, Masc -> Masculino.',
            'Uma codificação consistente.'
          ]
        },
        'p-time': {
          label: '3. Variante no Tempo',
          cardLines: [
            'Todo registro carrega tempo:',
            '5–10 anos de snapshots.',
            'Permite análise de tendências.'
          ]
        },
        'p-nonvol': {
          label: '4. Não Volátil',
          cardLines: [
            'Estável após carregado:',
            'Sem UPDATE/DELETE do usuário.',
            'Só carga periódica e acesso.'
          ]
        }
      }
    },
    3: {
      shortLabel: 'Inmon vs Kimball',
      title: 'EDW 3FN Top-Down (Inmon) vs Bus Matrix Bottom-Up (Kimball)',
      summary: [
        'A Corporate Information Factory de Inmon constrói primeiro um EDW centralizado e normalizado (3FN), alimentando Data Marts dimensionais depois.',
        'A abordagem Bottom-Up de Kimball entrega Data Marts dimensionais (Star Schema) de forma iterativa por processo de negócio, ligados por dimensões conformadas na Enterprise Bus Matrix.'
      ],
      callout: {
        label: 'Agilidade vs rigor corporativo',
        text: 'Kimball entrega ROI inicial mais rápido e com menor custo de entrada; Inmon reduz redundância no núcleo do EDW e impõe forte consistência corporativa.'
      },
      metrics: {
        inmon: { label: 'NÚCLEO INMON', value: '3FN · Top-Down' },
        kimball: { label: 'NÚCLEO KIMBALL', value: 'Star · Bottom-Up' },
        bridge: { label: 'ELO KIMBALL', value: 'Bus Matrix' },
        roi: { label: '1ª ENTREGA', value: 'Kimball +rápida' }
      },
      nodes: {
        'inmon-node': { label: 'Inmon (CIF)\nTop-Down 3FN', badge: 'EDW -> Data Marts' },
        'inmon-card': {
          label: 'Características Inmon',
          cardLines: [
            '• EDW 3FN central primeiro',
            '• Data Marts dependentes depois',
            '• Fonte única da verdade',
            '• Maior custo e prazo inicial'
          ]
        },
        'kimball-node': { label: 'Kimball (Bus)\nBottom-Up Star', badge: 'Marts -> união DW' },
        'kimball-card': {
          label: 'Características Kimball',
          cardLines: [
            '• Marts dimensionais primeiro',
            '• Dims conformadas + Bus Matrix',
            '• Entrega incremental rápida',
            '• Exige governança de dims'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Ecossistema DW',
      title: 'Seis camadas levam dados operacionais brutos ao BI executivo',
      summary: [
        'Os dados fluem de fontes heterogêneas para uma Staging Area transitória de limpeza, deduplicação e transformação (ETL) — com um ODS opcional para consultas operacionais integradas quase em tempo real.',
        'O histórico curado vai para o EDW, abastece Data Marts departamentais (Vendas, Finanças) e, por fim, serve painéis de BI, cubos OLAP e consultas SQL.'
      ],
      callout: {
        label: 'Qual é a regra da Staging Area?',
        text: 'A Staging é estritamente de bastidores e proibida a usuários de BI; guarda extrações brutas temporariamente sem serviços de consulta ou garantias de apresentação.'
      },
      changes: [
        'Adicionada Staging Area transitória (bastidores ETL) e ODS',
        'Conectado EDW -> Data Marts -> camada de apresentação BI'
      ],
      metrics: {
        staging: { label: 'STAGING AREA', value: 'Volátil · ETL' },
        ods: { label: 'ODS', value: 'Atual · Atualiz.' },
        edw: { label: 'EDW', value: 'Histórico · RO' },
        marts: { label: 'DATA MARTS', value: 'Departamental' }
      },
      nodes: {
        sources: { label: 'Fontes Origem\nERP · CRM · APIs', badge: 'OLTP + arquivos' },
        staging: { label: 'Staging Area\n(Transitória)', badge: 'extrai e limpa' },
        ods: { label: 'ODS\n(Operacional)', badge: 'atual · NRT' },
        edw: { label: 'EDW\n(Enterprise DW)', badge: 'longo histórico' },
        marts: { label: 'Data Marts\nVendas · Financ.', badge: 'Star / OLAP' },
        'bi-layer': { label: 'Camada BI\nPainéis · SQL', badge: 'somente leitura' }
      },
      edges: {
        'src-stg': 'extrai',
        'stg-ods': 'integra',
        'ods-edw': 'carrega',
        'edw-dm': 'publica',
        'dm-bi': 'consulta'
      }
    },
    5: {
      shortLabel: 'Tabelas Fato',
      title: 'Tabelas fato guardam medições em um único grão declarado',
      summary: [
        'Regra nº 1 de Kimball: declare o grão primeiro — exatamente o que uma única linha representa (ex.: um item bipado no cupom). Nunca misture grãos na mesma tabela fato.',
        'Cada linha guarda chaves estrangeiras para dimensões e medidas numéricas classificadas como aditivas, semiaditivas, não aditivas — ou nenhuma medida em uma fato sem fato.'
      ],
      callout: {
        label: 'Nunca some saldo ao longo do tempo',
        text: 'Saldo bancário ou estoque é semiaditivo: você pode somar entre agências ou produtos, mas entre datas precisa usar média ou snapshot de fim de período.'
      },
      metrics: {
        rule: { label: 'REGRA #1', value: 'Declarar Grão' },
        keys: { label: 'CHAVE', value: 'FKs Compostas' },
        add: { label: 'ADITIVA', value: 'Receita, Qtd' },
        semi: { label: 'SEMIADITIVA', value: 'Saldo, Estoque' }
      },
      nodes: {
        'fact-core': {
          label: 'fact_sales\nGrão: 1 item linha',
          badge: 'FKs + Medidas',
          bottomPill: 'alta e estreita · bilhões'
        },
        'c-add': {
          label: 'Fatos Aditivos',
          cardLines: [
            'SUM em TODAS as dimensões:',
            '• quantity_sold (quantidade)',
            '• net_revenue (receita líq.)',
            '• discount_amount (desconto)'
          ]
        },
        'c-semi': {
          label: 'Fatos Semiaditivos',
          cardLines: [
            'NÃO somável no TEMPO:',
            '• account_balance (saldo)',
            '• inventory_on_hand (estoque)',
            '• headcount_snapshot'
          ]
        },
        'c-non': {
          label: 'Fatos Não Aditivos',
          cardLines: [
            'Não soma em nenhuma dim.:',
            '• unit_price, margin_pct',
            '• temperatura, percentuais',
            'Guarde numerador e denom.'
          ]
        },
        'c-less': {
          label: 'Fato sem Fato (Factless)',
          cardLines: [
            'Só FKs — sem coluna numérica:',
            '• presença de alunos',
            '• cobertura de promoções',
            'Conte linhas (ou dummy 1).'
          ]
        }
      }
    },
    6: {
      shortLabel: 'Dimensões',
      title: 'Dimensões fornecem contexto descritivo via surrogate keys',
      summary: [
        'Dimensões são tabelas largas e rasas contendo atributos textuais usados em filtros WHERE, agrupamentos GROUP BY e cabeçalhos (quem, o quê, onde, quando, por quê).',
        'Use surrogate keys (SK) inteiras sem significado em vez de chaves naturais da origem para absorver reuso de IDs, fundir múltiplos ERPs e versionar histórico (SCD Tipo 2).'
      ],
      callout: {
        label: 'Dimensões role-playing economizam espaço',
        text: 'Uma única tabela física dim_date pode ser associada várias vezes via views como data_pedido, data_envio e data_entrega sem duplicar linhas de calendário.'
      },
      metrics: {
        pk: { label: 'CHAVE PRIMÁRIA', value: 'Surrogate Key' },
        shape: { label: 'FORMATO', value: 'Larga e Rasa' },
        role: { label: 'PAPEL SQL', value: 'WHERE / GROUP BY' },
        variants: { label: 'TIPOS ESPECIAIS', value: '4 padrões-chave' }
      },
      nodes: {
        'dim-hub': {
          label: 'dim_customer\ncustomer_sk (PK)',
          badge: 'SK desacopla ERP',
          bottomPill: 'mantém natural_id como atrib.'
        },
        'd-conf': {
          label: 'Dimensão Conformada',
          cardLines: [
            'Compartilhada entre fatos:',
            'Mesma dim_date e dim_product',
            'em Vendas e Estoque.',
            'Viabiliza drill-across.'
          ]
        },
        'd-deg': {
          label: 'Dimensão Degenerada',
          cardLines: [
            'Chave SEM tabela dimensão:',
            '• nota_fiscal, order_id',
            'Fica direto dentro da fato',
            'para agrupar os itens.'
          ]
        },
        'd-junk': {
          label: 'Dimensão Junk (Lixo)',
          cardLines: [
            'Agrupa flags de baixa card.:',
            'presente, pagamento, canal.',
            'Evita dezenas de mini-dims',
            'poluindo a tabela fato.'
          ]
        },
        'd-role': {
          label: 'Dimensão Role-Playing',
          cardLines: [
            'Uma tabela, múltiplas FKs:',
            'order_date_sk -> dim_date',
            'ship_date_sk  -> dim_date',
            'Exposta via views SQL.'
          ]
        }
      }
    },
    7: {
      shortLabel: 'Esquemas',
      title: 'Star, Snowflake e Galaxy equilibram JOINs vs normalização',
      summary: [
        'O Star Schema (Estrela) cerca uma tabela fato central com dimensões desnormalizadas (apenas 1 JOIN por dimensão), gerando consultas rápidas e intuitivas com leve redundância em disco.',
        'O Snowflake (Floco de Neve) normaliza hierarquias de dimensão em subtabelas (3FN) para economizar espaço às custas de JOINs extras; o Galaxy (Constelação) liga múltiplas fatos via dimensões conformadas.'
      ],
      callout: {
        label: 'Por que o Star vence na prática',
        text: 'Tabelas dimensão costumam ocupar menos de 5% do espaço total do DW, então economizar disco via Snowflake raramente compensa JOINs mais lentos e SQL mais complexo.'
      },
      metrics: {
        star: { label: 'STAR', value: '1 fato · 1 salto' },
        snowflake: { label: 'SNOWFLAKE', value: 'Dims normaliz.' },
        galaxy: { label: 'GALAXY', value: 'Múltiplas fatos' },
        redund: { label: 'REDUNDÂNCIA', value: 'Star > Snowflake' }
      },
      nodes: {
        'sc-star': { label: 'Star Schema\n(Estrela)', badge: 'menos JOINs' },
        'sc-star-c': {
          label: 'Trade-offs Star',
          cardLines: [
            '+ SQL mais rápido e simples',
            '+ Dimensões desnormalizadas',
            '- Redundância controlada',
            'Padrão recomendado Kimball.'
          ]
        },
        'sc-snow': { label: 'Snowflake\n(Floco de Neve)', badge: 'JOINs em cadeia' },
        'sc-snow-c': {
          label: 'Trade-offs Snowflake',
          cardLines: [
            '+ Menos espaço em dimensões',
            '+ Edita hierarquia mais fácil',
            '- JOINs extras pioram latência',
            'prod -> subcat -> categoria.'
          ]
        },
        'sc-gal': { label: 'Galaxy Schema\n(Constelação)', badge: 'dims compartilh.' },
        'sc-gal-c': {
          label: 'Trade-offs Galaxy',
          cardLines: [
            '+ Múltiplas tabelas fato',
            '+ Reusa dims conformadas',
            '- Maior complexidade de ETL',
            'Vendas + Envios + Estoque.'
          ]
        }
      }
    },
    8: {
      shortLabel: 'SCD 0–6',
      title: 'Dimensões Lentamente Variáveis definem como manter histórico',
      summary: [
        'Quando um cliente muda do Rio para São Paulo, o SCD Tipo 1 sobrescreve a cidade antiga (perdendo histórico), enquanto o SCD Tipo 2 insere nova linha com nova surrogate key, valid_from/valid_to e is_current.',
        'Tipo 0 congela o valor original; Tipo 3 mantém uma coluna de valor anterior; Tipo 4 separa atributos voláteis em minidimensão; Tipo 6 combina 1 + 2 + 3.'
      ],
      callout: {
        label: 'Por que 1 + 2 + 3 = 6',
        text: 'O SCD Tipo 6 é híbrido: insere nova linha como o Tipo 2, adiciona coluna de valor atual/anterior como o Tipo 3 e sobrescreve a coluna de valor atual em todas as linhas daquela chave como o Tipo 1.'
      },
      metrics: {
        scd1: { label: 'TIPO 1', value: 'Sobrescreve' },
        scd2: { label: 'TIPO 2', value: 'Nova Linha' },
        scd3: { label: 'TIPO 3', value: 'Nova Coluna (1)' },
        scd6: { label: 'TIPO 6', value: 'Híbrido 1+2+3' }
      },
      nodes: {
        'scd-src': {
          label: 'SCD Tipo 0 e Tipo 1',
          cardLines: [
            'Tipo 0: Mantém original',
            '  ex.: data_nasc, cadastro.',
            'Tipo 1: Sobrescreve in-place',
            '  Corrige erros; sem histórico.'
          ]
        },
        'scd-2': {
          label: 'SCD Tipo 2 (Mais Comum)',
          cardLines: [
            'Insere nova linha + nova SK:',
            'SK=101 Rio | 2024 | N',
            'SK=209 SP  | 2025 | S',
            'Histórico temporal completo.'
          ]
        },
        'scd-3': {
          label: 'SCD Tipo 3 (Limitado)',
          cardLines: [
            'Adiciona coluna anterior:',
            'cidade=SP | cid_ant=Rio',
            'Só estado atual + 1 anterior.',
            'Bom para reorg. de região.'
          ]
        },
        'scd-4': {
          label: 'SCD Tipo 4 (Minidimensão)',
          cardLines: [
            'Separa atributos voláteis:',
            'score_credito, faixa_etaria',
            'vão para dim_demografia.',
            'Evita explosão no Tipo 2.'
          ]
        },
        'scd-db': { label: 'Motor SCD\nPipeline MERGE', badge: 'Tipo 2 padrão' },
        'scd-6': {
          label: 'SCD Tipo 6 (1 + 2 + 3)',
          cardLines: [
            'Nova linha + hist + atual:',
            'SK=101 hist=Rio atual=SP',
            'SK=209 hist=SP  atual=SP',
            'Suporta visão as-was e as-is.'
          ]
        }
      }
    },
    9: {
      shortLabel: 'Ops OLAP',
      title: 'Sete operações OLAP navegam pela granularidade e eixos do cubo',
      summary: [
        'Roll-up sobe na hierarquia para sumarizar (Dia → Mês → Ano), enquanto Drill-down desce para maior detalhe (Ano → Mês → Dia).',
        'Slice fixa uma dimensão em um valor (ex.: Ano = 2026), Dice seleciona um subcubo em duas ou mais dimensões, Pivot gira eixos, Drill-across cruza dois cubos e Drill-through vai até as linhas atômicas.'
      ],
      callout: {
        label: 'Slice vs Dice e Drill-across vs Drill-through',
        text: 'Slice corta 1 dimensão (reduz dimensionalidade em 1); Dice filtra 2+ dimensões. Drill-across salta horizontalmente para outra fato; Drill-through desce ao detalhe transacional.'
      },
      metrics: {
        gran: { label: 'GRANULARIDADE', value: 'Roll-up / Down' },
        filter: { label: 'SUBCUBO', value: 'Slice / Dice' },
        orient: { label: 'ROTAÇÃO', value: 'Pivot (Rotate)' },
        jump: { label: 'CRUZAR / DET.', value: 'Across / Through' }
      },
      nodes: {
        cube: { label: 'Cubo OLAP\n(Tempo×Prod×Loja)', badge: 'multidimensional' },
        'op-hier': {
          label: 'Roll-up e Drill-down',
          cardLines: [
            'Roll-up (Drill-up):',
            '  Cidade -> Estado -> País',
            'Drill-down:',
            '  Ano -> Trimestre -> Dia'
          ]
        },
        'op-sd': {
          label: 'Slice e Dice',
          cardLines: [
            'Slice: fixa 1 dimensão',
            '  WHERE ano = 2026 (3D->2D)',
            'Dice: filtra 2+ dimensões',
            '  ano IN (25,26) e reg=SE'
          ]
        },
        'op-piv': {
          label: 'Pivot (Rotate)',
          cardLines: [
            'Reorienta eixos de exibição:',
            'Troca linhas (Região) por',
            'colunas (Produto).',
            'Mesmo dado, nova visão.'
          ]
        },
        'op-drill': {
          label: 'Drill-across e Through',
          cardLines: [
            'Drill-across:',
            '  Cruza Vendas e Orçamento',
            'Drill-through:',
            '  Salta p/ itens da nota'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Storage OLAP',
      title: 'ROLAP, MOLAP e HOLAP trocam velocidade por volume de dados',
      summary: [
        'ROLAP mantém dados em tabelas relacionais e traduz chamadas OLAP em SQL dinâmico — escalando para petabytes sem duplicar cubos, mas mais lento em agregações complexas.',
        'MOLAP guarda agregados pré-calculados em arrays multidimensionais para consultas em milissegundos, enquanto HOLAP mantém resumos quentes no MOLAP e detalhe atômico no ROLAP.'
      ],
      callout: {
        label: 'Atenção à esparsidade do cubo',
        text: 'No MOLAP, se a maioria das células (Loja × Produto × Dia) estiver vazia, o array fica esparso e exige compressão e longas janelas de reconstrução.'
      },
      metrics: {
        rolap: { label: 'ROLAP', value: 'Máx. Escala' },
        molap: { label: 'MOLAP', value: '+Rápido · Array' },
        holap: { label: 'HOLAP', value: 'Híbrido Equil.' },
        fresh: { label: 'FRESCOR', value: 'ROLAP > MOLAP' }
      },
      nodes: {
        'st-rolap': { label: 'ROLAP\nSQL Relacional', badge: 'SQL dinâmico' },
        'st-rolap-c': {
          label: 'Perfil ROLAP',
          cardLines: [
            '+ Grandes volumes de dados',
            '+ Reusa segurança do SGBD',
            '+ Alto frescor dos dados',
            '- JOINs ad-hoc mais lentos'
          ]
        },
        'st-molap': { label: 'MOLAP\nArray Multidim.', badge: 'pré-agregado' },
        'st-molap-c': {
          label: 'Perfil MOLAP',
          cardLines: [
            '+ Slice/dice +rápido (ms)',
            '+ Cálculos pré-construídos',
            '- Limite de volume/espars.',
            '- Atraso de rebuild do cubo'
          ]
        },
        'st-holap': { label: 'HOLAP\nMotor Híbrido', badge: 'melhor dos dois' },
        'st-holap-c': {
          label: 'Perfil HOLAP',
          cardLines: [
            '+ Resumos no MOLAP',
            '+ Detalhe atômico no ROLAP',
            '+ Roll-up e drill-down ágil',
            '- Maior complexidade admin'
          ]
        }
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Experimento: Esquema Dimensional, Motor OLAP e Estratégia SCD',
      summary: [
        'Alterne entre esquemas Star, Snowflake e Galaxy, escolha execução ROLAP/MOLAP/HOLAP e troque entre SCD Tipos 1, 2 ou 3.',
        'Observe como a contagem de JOINs, preservação de histórico, latência p95 e uso de armazenamento mudam ao vivo no warehouse.'
      ],
      callout: {
        label: 'Teste estes cenários',
        text: '1) Snowflake + ROLAP vs Star + MOLAP · 2) SCD Tipo 1 vs Tipo 2 em dim_customer · 3) Galaxy compartilhando dim_product e dim_date conformadas entre duas fatos.'
      }
    }
  },
  sandbox: {
    hint: 'Combine esquemas Star/Snowflake/Galaxy, motores ROLAP/MOLAP/HOLAP e SCD Tipos 1–3 para inspecionar JOINs, histórico, latência e espaço.',
    controls: {
      schema: {
        label: 'Esquema Dimensional',
        options: {
          star: 'Star Schema (Estrela)',
          snowflake: 'Snowflake (Floco de Neve)',
          galaxy: 'Galaxy (Constelação)'
        }
      },
      olapEngine: {
        label: 'Motor OLAP',
        options: {
          rolap: 'ROLAP (SQL)',
          molap: 'MOLAP (Cubo)',
          holap: 'HOLAP (Híbrido)'
        }
      },
      scdType: {
        label: 'Estratégia SCD',
        options: {
          scd1: 'SCD Tipo 1',
          scd2: 'SCD Tipo 2',
          scd3: 'SCD Tipo 3'
        }
      }
    },
    metricLabels: {
      joins: 'JOINS / QUERY',
      history: 'HISTÓRICO DIM.',
      latency: 'LATÊNCIA P95',
      storage: 'ESPAÇO'
    },
    textMap: {
      'fact_sales\n(Grain: item)': 'fact_sales\n(Grão: item)',
      'valid_from/to + current': 'valid_from/to + atual',
      'dim_date\n+ month/year': 'dim_date\n+ mês/ano',
      'cube + drill-through': 'cubo + drill-through',
      'pre-aggregated cube': 'cubo pré-agregado',
      'SCD-1 · overwrite': 'SCD-1 · sobrescreve',
      'curr + prev_value': 'atual + valor_ant',
      'BI & SQL\nAnalysts': 'Analistas\nBI & SQL',
      'MOLAP\nCube Cache': 'MOLAP\nCache Cubo',
      'ROLAP\nSQL Engine': 'ROLAP\nMotor SQL',
      'SCD-3 · prev col': 'SCD-3 · col. ant.',
      'Current + 1 prev': 'Atual + 1 ant.',
      'shared conformed': 'conformada comp.',
      '6 chained JOINs': '6 JOINs cadeia',
      'SCD-2 · new row': 'SCD-2 · nova linha',
      'in-place update': 'update in-place',
      'live SQL JOINs': 'JOINs SQL live',
      'conformed dim': 'dim. conformada',
      'HOLAP\nHybrid': 'HOLAP\nHíbrido',
      'Full history': 'Hist. completo',
      denormalized: 'desnormalizada',
      '3 direct FKs': '3 FKs diretas',
      ' + versions': ' + versões',
      Overwritten: 'Sobrescrito',
      'deep JOINs': 'JOINs prof.',
      normalized: 'normalizada',
      'OLAP query': 'query OLAP',
      '3NF chain': 'cadeia 3FN',
      ' compact': ' compacto',
      'Fact #1': 'Fato #1',
      'Fact #2': 'Fato #2',
      refresh: 'atualiza',
      '2 hops': '2 saltos',
      scan: 'leitura'
    }
  }
};
