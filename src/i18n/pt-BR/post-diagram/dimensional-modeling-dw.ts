import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Star Schema / Estrela (Kimball)',
      strengths:
        'JOINs de salto único da tabela fato para dimensões desnormalizadas geram SQL rápido e previsível, além de camadas semânticas de BI simples.',
      weaknesses:
        'Redundância controlada dentro das dimensões exige ETL disciplinado para evitar inconsistências ao atualizar hierarquias.',
      bestFor:
        'Data Marts departamentais, dashboards de BI e a maioria dos Data Warehouses em nuvem modernos onde o armazenamento é barato.'
    },
    {
      approach: 'Snowflake Schema / Floco de Neve',
      strengths:
        'Normaliza hierarquias de dimensão em subtabelas na 3FN, reduzindo o espaço ocupado pelas dimensões e facilitando a manutenção da hierarquia.',
      weaknesses:
        'Cadeias de JOINs de múltiplos saltos aumentam a complexidade das consultas e degradam a latência em motores ROLAP sem cache agressivo.',
      bestFor:
        'Ambientes com dimensões enormes e profundamente aninhadas (ex.: catálogos globais de produtos com dezenas de milhões de SKUs).'
    },
    {
      approach: 'Inmon Top-Down (CIF) vs Kimball Bottom-Up',
      strengths:
        'Inmon entrega uma fonte única da verdade corporativa centralizada na 3FN e sem redundância antes de construir Data Marts dependentes.',
      weaknesses:
        'Modelagem inicial mais longa, orçamento inicial maior e tempo maior até o primeiro dashboard em comparação aos Data Marts iterativos de Kimball.',
      bestFor:
        'Grandes empresas reguladas que exigem integração corporativa estrita (Inmon) vs times ágeis buscando ROI rápido por processo de negócio (Kimball).'
    },
    {
      approach: 'ROLAP vs MOLAP vs HOLAP',
      strengths:
        'ROLAP escala para grandes volumes com dados relacionais frescos; MOLAP entrega leituras pré-agregadas em subsegundos; HOLAP combina resumos rápidos com detalhe relacional.',
      weaknesses:
        'ROLAP paga o custo de JOINs em tempo real; MOLAP sofre com esparsidade do cubo, formato proprietário e latência de rebuild; HOLAP aumenta a complexidade operacional.',
      bestFor:
        'HOLAP ou ROLAP colunar moderno (BigQuery/Snowflake) para analytics corporativo misto; MOLAP para cubos financeiros menores de ultrabaixa latência.'
    }
  ],
  failureModes: [
    {
      name: 'Tabela Fato com Grão Misturado (Contagem Duplicada)',
      symptom:
        'Uma fato de vendas guarda tanto o frete do cabeçalho do pedido quanto a quantidade do item na mesma linha, fazendo SUM(shipping_cost) multiplicar pelo número de itens do pedido.',
      mitigation:
        'Siga a regra nº 1 de Kimball: declare um único grão atômico por tabela fato. Rateie custos de cabeçalho proporcionalmente para o grão de item ou mova-os para uma tabela fact_order_headers separada.'
    },
    {
      name: 'Somar Medidas Semiaditivas ou Não Aditivas',
      symptom:
        'Relatórios executivos exibem totais mensais absurdos de estoque porque a ferramenta de BI rodou SUM(stock_on_hand) sobre os 30 snapshots diários em vez de calcular a média ou pegar o fim do período.',
      mitigation:
        'Configure explicitamente as medidas na camada semântica (AVG / LAST_VALUE no tempo para saldos e estoques). Para razões não aditivas como margem %, armazene numerador e denominador aditivos e divida após agregar.'
    },
    {
      name: 'Usar Chaves Naturais em vez de Surrogate Keys',
      symptom:
        'Quando um ERP reutiliza um ID de cliente excluído ou duas empresas adquiridas compartilham IDs iguais, linhas históricas da fato se fundem silenciosamente no cliente errado e o SCD Tipo 2 fica inviável.',
      mitigation:
        'Atribua surrogate keys (SK) inteiras geradas pelo sistema como chave primária de toda dimensão e preserve a chave natural da origem (mais source_system) como atributo comum.'
    },
    {
      name: 'SCD Tipo 1 Destruindo Histórico de Auditoria',
      symptom:
        'Atualizar a região ou o vendedor de um cliente no próprio registro desloca retroativamente a receita do ano passado entre territórios, quebrando auditorias financeiras e conciliação de comissões.',
      mitigation:
        'Use SCD Tipo 2 (nova linha com valid_from, valid_to e is_current) para atributos que afetam relatórios históricos, reservando o Tipo 1 apenas para correção de erros de digitação ou campos sem histórico.'
    }
  ],
  codeExample: {
    title: 'DDL Star Schema, MERGE de SCD Tipo 2 e SQL OLAP com ROLLUP / CUBE',
    summary:
      'Define um Star Schema de Kimball com surrogate keys, executa um upsert de SCD Tipo 2 em dim_customer e roda agregações analíticas multinível usando ROLLUP e cálculo seguro de percentual.'
  },
  quiz: {
    'dw-q1': {
      question:
        "Na definição clássica de Bill Inmon, um Data Warehouse é 'não volátil'. O que significa ser não volátil na prática?",
      options: [
        'Os dados ficam apenas em RAM com bateria para sobreviver a quedas de energia.',
        'Uma vez carregados, os registros históricos não são alterados ou excluídos por usuários finais; o warehouse suporta cargas periódicas e acesso analítico somente leitura.',
        'O Data Warehouse nunca mais recebe novos dados após a migração inicial.',
        'Linhas antigas são automaticamente sobrescritas sempre que um UPDATE roda no OLTP.'
      ],
      explanation:
        "Pegadinha clássica de concurso: dizer que o DW 'nunca muda'. Não volátil significa estabilidade para usuários finais (sem UPDATE/DELETE ad-hoc); ele suporta apenas duas operações: carga inicial/periódica e acesso (leitura) aos dados."
    },
    'dw-q2': {
      question:
        'Qual alternativa contrasta corretamente as arquiteturas de Data Warehouse de Bill Inmon e Ralph Kimball?',
      options: [
        'Inmon constrói Data Marts dimensionais bottom-up primeiro com Star Schema; Kimball constrói um EDW 3FN top-down primeiro.',
        'Kimball rejeita Data Marts e mantém toda a análise em um único esquema na 3FN.',
        'Inmon segue abordagem top-down (EDW 3FN centralizado primeiro e depois Data Marts dependentes), enquanto Kimball segue abordagem bottom-up (Data Marts dimensionais unidos por dimensões conformadas e Enterprise Bus Matrix).',
        'Ambas as arquiteturas proíbem o uso de Staging Area entre as fontes operacionais e o warehouse.'
      ],
      explanation:
        'As bancas rotineiramente trocam Inmon por Kimball. Guarde: Inmon = Top-Down, EDW 3FN centralizado (Corporate Information Factory); Kimball = Bottom-Up, Data Marts dimensionais (Star Schema) integrados via dimensões conformadas na Enterprise Bus Matrix.'
    },
    'dw-q3': {
      question:
        'Em um Data Warehouse de varejo, o número do pedido (order_id) é armazenado diretamente em fact_sales para agrupar seus itens, sem criar uma tabela dim_order separada. Como isso é chamado?',
      options: [
        'Dimensão junk (lixo)',
        'Dimensão degenerada',
        'Dimensão role-playing',
        'Dimensão sem fato'
      ],
      explanation:
        'Uma dimensão degenerada é uma chave dimensional sem tabela dimensão correspondente (ex.: número da nota fiscal, pedido, ticket) mantida dentro da própria tabela fato para agrupar linhas e permitir drill-through até a transação de origem.'
    },
    'dw-q4': {
      question:
        'Uma empresa precisa preservar o histórico completo do endereço de clientes para que vendas passadas permaneçam ligadas à cidade onde o cliente morava na época da compra. Qual técnica de SCD é a escolha padrão?',
      options: [
        'SCD Tipo 0 (reter o valor original)',
        'SCD Tipo 1 (sobrescrever o atributo existente)',
        'SCD Tipo 2 (inserir nova linha na dimensão com nova surrogate key, datas valid_from/valid_to e flag is_current)',
        'SCD Tipo 3 (adicionar uma única coluna cidade_anterior na linha existente)'
      ],
      explanation:
        'O SCD Tipo 1 destrói o histórico, o Tipo 0 ignora mudanças e o Tipo 3 guarda apenas histórico limitado (em geral atual + 1 anterior). Apenas o SCD Tipo 2 (ou o híbrido Tipo 6) preserva histórico temporal ilimitado adicionando nova linha com nova surrogate key.'
    },
    'dw-q5': {
      question:
        'Um analista fixa Ano = 2026 para reduzir um cubo 3D (Tempo × Produto × Loja) a uma visão 2D e, em seguida, salta da célula agregada de vendas mensais para as linhas individuais das notas fiscais. Quais duas operações OLAP foram executadas, nessa ordem?',
      options: [
        'Dice, seguida de Drill-across',
        'Slice, seguida de Drill-through',
        'Pivot, seguida de Roll-up',
        'Slice, seguida de Drill-across'
      ],
      explanation:
        'Fixar um único valor de dimensão para fatiar um cubo 3D em 2D é Slice (Dice filtra 2+ dimensões). Descer de uma célula agregada até os registros atômicos/transacionais de origem é Drill-through (Drill-across consulta uma segunda tabela fato/cubo).'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Explique como você projetaria um modelo dimensional para checkout e envio de um e-commerce. Como lidar com o frete em nível de pedido junto da receita em nível de item?',
      strongAnswerHint:
        'Aplique o processo de 4 passos de Kimball: (1) escolha os processos (Checkout e Envio), (2) declare o grão atômico (1 linha por item em fact_sales; 1 linha por item enviado em fact_shipments), (3) defina dimensões conformadas (dim_date como role-playing para data de pedido/envio/entrega, dim_customer, dim_product, dim_warehouse) com surrogate keys, e (4) defina os fatos. Nunca coloque o frete do cabeçalho sem rateio nas linhas de item (gera contagem duplicada) — rateie proporcionalmente ou crie uma fact_order_headers separada.'
    },
    {
      prompt:
        'Por que Data Warehouses usam surrogate keys em vez das chaves naturais da origem, e como elas interagem com o SCD Tipo 2?',
      strongAnswerHint:
        'Chaves naturais podem ser reutilizadas, reformatadas, colidir entre múltiplos ERPs ou ser strings compostas longas que incham a tabela fato. Surrogate keys (inteiros sequenciais sem significado) desacoplam o DW da origem, reduzem o tamanho das FKs na fato e são obrigatórias no SCD Tipo 2 porque um mesmo customer_nk precisa de múltiplas linhas (uma por versão histórica), cada uma referenciada por sua própria customer_sk pelas linhas da fato daquela época.'
    },
    {
      prompt:
        'Quando você escolheria Star Schema em vez de Snowflake Schema, e como essa escolha afeta um motor ROLAP versus MOLAP?',
      strongAnswerHint:
        'Use Star Schema por padrão porque dimensões são pequenas em relação às fatos e JOINs de salto único simplificam o SQL de BI e aceleram o ROLAP. Reserve Snowflake para hierarquias muito grandes, esparsas ou de manutenção frequente onde economizar espaço ou impor integridade 3FN importa. No MOLAP, a diferença de JOIN em tempo de consulta desaparece após a pré-agregação no cubo, embora a complexidade de ETL e carga do cubo continue maior.'
    }
  ],
  furtherReadingNotes: [
    'Catálogo oficial do processo de 4 passos de Kimball, padrões de fatos/dimensões, surrogate keys e SCD tipos 0–7.',
    'Visão geral das quatro propriedades de Inmon, arquiteturas top-down vs bottom-up, staging area, ODS e Data Marts.',
    'Referência concisa comparando SCD Tipos 0, 1, 2, 3, 4 e o híbrido Tipo 6 com exemplos de tabela.',
    'Definições de cubos multidimensionais, Slice, Dice, Roll-up, Drill-down, Pivot e armazenamento ROLAP/MOLAP/HOLAP.'
  ]
};
