import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "SQLite Embarcado vs SGBD Cliente-Servidor (PostgreSQL)",
      "strengths": "SQLite tem zero administração, latência local mínima e arquivo único portável.",
      "weaknesses": "SQLite serializa escritas (um escritor por vez) e não escala horizontalmente em rede.",
      "bestFor": "SQLite para apps móveis/desktop/edge; PostgreSQL para sistemas web multiusuário."
    },
    {
      "approach": "Relacional (ACID) vs NoSQL (BASE)",
      "strengths": "Relacional garante integridade referencial forte; NoSQL oferece esquema flexível e escala horizontal.",
      "weaknesses": "NoSQL tradicional abre mão de joins complexos e consistência imediata.",
      "bestFor": "Relacional para dados financeiros/transacionais; NoSQL para grafos, sessões e documentos."
    }
  ],
  "failureModes": [
    {
      "name": "Copiar Arquivo `.db` SQLite Ignorando `-wal` e `-shm`",
      "symptom": "Dados recentes gravados no WAL são perdidos ou o banco fica inconsistente na análise.",
      "mitigation": "Sempre coletar `.db`, `-wal` e `-shm` juntos antes de qualquer checkpoint."
    },
    {
      "name": "NoSQL Exposto Sem Autenticação e Vulnerável a `$ne`",
      "symptom": "Bypass de autenticação ou dump completo da coleção.",
      "mitigation": "Exigir autenticação SCRAM/TLS, bind em rede privada e sanitizar tipos JSON de entrada."
    }
  ],
  "codeExample": {
    "title": "SQLite WAL, Secure Delete (LGPD) & Consulta OLAP (SQL)",
    "summary": "Configuração segura de SQLite para conformidade LGPD e exemplo de consulta analítica multidimensional."
  },
  "quiz": {
    "db-fgv-1": {
      "question": "Durante a coleta forense de um aplicativo Android que utiliza SQLite em modo Write-Ahead Logging (WAL), o analista copia apenas o arquivo principal `app.db`, deixando para trás os arquivos `app.db-wal` e `app.db-shm`. Qual é a consequência técnica dessa omissão?",
      "options": [
        "Nenhuma, pois o SQLite nunca grava transações confirmadas fora do arquivo `.db`",
        "Transações recentes já confirmadas que ainda não passaram por checkpoint para o arquivo principal estarão ausentes na cópia analisada",
        "O arquivo `app.db` passa a exigir um servidor PostgreSQL para abrir",
        "As tabelas são convertidas automaticamente para o modelo de grafos NoSQL",
        "O sistema operacional executa um `VACUUM` automático na cópia"
      ],
      "explanation": "No modo WAL do SQLite, novas gravações são apensadas em `-wal` até ocorrer o checkpoint; copiar apenas `.db` perde alterações recentes."
    },
    "db-fgv-2": {
      "question": "Após uma queda abrupta de energia em um SGBD relacional que utiliza Write-Ahead Logging (WAL), o mecanismo de recuperação encontra no log duas transações: T1 possui registro de `COMMIT`, mas parte de suas páginas ainda não havia sido gravada no arquivo de dados; T2 modificou páginas no buffer que foram descarregadas em disco, mas não possui registro de `COMMIT`. Na recuperação ACID, o SGBD executa, respectivamente:",
      "options": [
        "UNDO em T1 e REDO em T2",
        "REDO em ambas para preservar velocidade",
        "DROP em T1 e VACUUM em T2",
        "REDO em T1 (durabilidade) e UNDO em T2 (atomicidade)",
        "UNDO em ambas para zerar o banco"
      ],
      "explanation": "Transações com COMMIT devem ser refeitas (REDO) para garantir durabilidade; transações sem COMMIT devem ser desfeitas (UNDO) para garantir atomicidade."
    },
    "db-fgv-3": {
      "question": "Uma instituição financeira precisa detectar anéis de fraude analisando relacionamentos complexos e indiretos (até 6 saltos de distância) entre contas, dispositivos, endereços IP e beneficiários em tempo real. Qual modelo de banco de dados NoSQL é arquiteturalmente otimizado para esse padrão de consulta?",
      "options": [
        "Chave-Valor puro",
        "Arquivo CSV plano",
        "SGBD embarcado sem índices",
        "Armazenamento sequencial em fita",
        "Banco de Dados Orientado a Grafos (ex.: Neo4j)"
      ],
      "explanation": "Bancos de grafos armazenam nós e arestas com adjacência livre de índice, resolvendo travessias multi-salto com altíssima eficiência."
    },
    "db-fgv-4": {
      "question": "Em um ambiente de Business Intelligence baseado em banco multidimensional (OLAP), um analista visualiza o total de incidentes agrupados por Região (Norte, Nordeste, Sul, Sudeste, Centro-Oeste) e decide expandir a Região Sudeste para enxergar os números detalhados por Estado e Município. Essa operação OLAP denomina-se:",
      "options": [
        "Drill-down",
        "Roll-up",
        "Pivot",
        "Commit",
        "Undo"
      ],
      "explanation": "Drill-down navega descendo na hierarquia da dimensão para aumentar o nível de detalhe (Região -> Estado -> Município)."
    },
    "db-fgv-5": {
      "question": "Um aplicativo precisa garantir que, ao executar `DELETE` sobre dados pessoais de um titular em um banco SQLite local, os bytes originais não permaneçam recuperáveis nas páginas livres (freelist) até uma manutenção futura. Qual diretiva do SQLite resolve esse requisito de proteção de dados?",
      "options": [
        "Substituir `PRIMARY KEY` por texto livre",
        "`PRAGMA journal_mode = OFF`",
        "`PRAGMA secure_delete = ON` (complementado por `VACUUM` quando necessário)",
        "Desabilitar transações ACID",
        "Remover índices B-Tree e desabilitar chaves estrangeiras"
      ],
      "explanation": "`PRAGMA secure_delete = ON` faz o SQLite sobrescrever imediatamente com zeros o espaço liberado por exclusões."
    },
    "db-ceb-1": {
      "question": "[CEBRASPE] Na arquitetura de três níveis ANSI/SPARC de um SGBD, o nível interno descreve a representação física dos dados, como organização de arquivos, blocos em disco e estruturas de índices.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. ANSI/SPARC divide-se em nível externo (visões), conceitual (esquema lógico global) e interno (armazenamento físico)."
    },
    "db-ceb-2": {
      "question": "[CEBRASPE] O SQLite é um SGBD relacional embarcado que opera sem processo servidor separado (serverless), armazenando o banco em arquivo único multiplataforma.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Essa é a característica definidora do SQLite."
    },
    "db-ceb-3": {
      "question": "[CEBRASPE] No protocolo Write-Ahead Logging (WAL), as páginas de dados modificadas em memória devem ser gravadas no arquivo principal do banco antes que os respectivos registros sejam escritos no log de transações.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. É exatamente o oposto ('Write-Ahead'): o log deve ser gravado em disco ANTES das páginas de dados modificadas."
    },
    "db-ceb-4": {
      "question": "[CEBRASPE] Bancos de dados NoSQL da categoria Chave-Valor destacam-se pela simplicidade e baixíssima latência em operações de cache e gestão de sessões, mas não são projetados para consultas relacionais com múltiplos JOINs complexos.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Chave-Valor (como Redis) otimiza acesso direto por chave com latência mínima."
    },
    "db-ceb-5": {
      "question": "[CEBRASPE] Em bancos multidimensionais (OLAP), a operação Roll-up agrega os dados subindo na hierarquia de uma dimensão (por exemplo, de dias para meses ou anos).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Roll-up consolida/agrega dados em níveis mais altos da hierarquia."
    },
    "db-ceb-6": {
      "question": "[CEBRASPE] A propriedade de Atomicidade garante que transações abortadas por falha persistam metade de suas alterações no disco para agilizar a recuperação.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Atomicidade significa tudo-ou-nada: se houver falha antes do COMMIT, o SGBD executa ROLLBACK/UNDO desfazendo todas as alterações parciais."
    },
    "db-ceb-7": {
      "question": "[CEBRASPE] Em bancos de dados orientados a documentos (como o MongoDB), todos os documentos de uma mesma coleção são obrigados a possuir exatamente as mesmas colunas e tipos definidos previamente via DDL.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Bancos de documentos suportam esquema flexível (schema-less/schema-on-read), permitindo campos distintos entre documentos."
    },
    "db-ceb-8": {
      "question": "[CEBRASPE] Logs de transações de um SGBD servem exclusivamente para acelerar consultas SELECT, não possuindo utilidade em recuperação após falhas nem em auditoria forense.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Logs de transações (REDO/UNDO, WAL) são essenciais tanto para recuperação atômica quanto para auditoria e perícia de alterações."
    },
    "db-ceb-9": {
      "question": "[CEBRASPE] A operação OLAP denominada `Slice` consiste em rotacionar os eixos de visualização de um cubo multidimensional sem filtrar nenhuma dimensão.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. Rotacionar eixos é PIVOT; SLICE fixa um valor em uma dimensão gerando uma fatia do cubo."
    },
    "db-ceb-10": {
      "question": "[CEBRASPE] O SQLite permite múltiplos leitores simultâneos em modo WAL, porém serializa as operações de escrita para um único escritor por vez.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Em modo WAL, leituras concorrem com uma escrita ativa, mas duas escritas simultâneas não ocorrem ao mesmo tempo."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Explique como o Write-Ahead Logging (WAL) garante Atomicidade e Durabilidade usando Redo e Undo, e qual o impacto disso no SQLite.",
      "strongAnswerHint": "WAL grava intenções/alterações no log antes das páginas de dados; Redo reaplica commits após crash e Undo desfaz não-commitados. No SQLite, `-wal` permite leitores concorrentes com 1 escritor e exige coleta conjunta com `.db` na perícia."
    }
  ],
  "furtherReadingNotes": [
    "Documentação oficial do mecanismo WAL no SQLite."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "Os SGBDs (Relacionais, Embarcados como SQLite, NoSQL e Multidimensionais) resolvem o armazenamento persistente, concorrente, íntegro e eficiente de dados — desde aplicações móveis locais até grandes data warehouses analíticos — mantendo propriedades ACID ou consistência eventual conforme o caso de uso.",
      "keyPoints": [
        "Arquitetura em 3 Níveis (ANSI/SPARC): Nível Externo (visões/views dos usuários), Nível Conceitual/Lógico (entidades, tabelas, relacionamentos, restrições) e Nível Interno/Físico (como os bytes são organizados em páginas, blocos, índices B+Tree e arquivos em disco).",
        "SGBDs Embarcados (SQLite): eliminam a necessidade de servidor separado, embutindo um motor SQL transacional completo dentro do próprio processo da aplicação."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: SQLite, Transações/Logs (WAL), NoSQL & OLAP",
      "summary": "Representação física em disco, recuperação de falhas via logs Redo/Undo, análise forense de logs SQLite e modelos NoSQL/Multidimensionais.",
      "keyPoints": [
        "SQLite (Fundamentos & Forense): SGBD relacional embarcado, serverless e ACID, armazenado em um único arquivo `.sqlite`/`.db` multiplataforma (páginas de tamanho fixo, tipicamente 4 KB, organizadas em B-Trees). Adota tipagem dinâmica por valor (manifest typing / type affinity) e é amplamente usado em Android, iOS, navegadores (histórico/cookies) e apps desktop. Modo Journal clássico (`-journal` rollback) vs modo WAL (`-wal` e `-shm`), onde páginas modificadas vão primeiro para o arquivo `-wal` antes do checkpoint — fundamental na perícia digital para recuperar registros recentes ou apagados antes do `VACUUM`.",
        "Linguagem SQL (DML, DDL, DCL, TCL): DDL (`CREATE`, `ALTER`, `DROP`), DML (`SELECT`, `INSERT`, `UPDATE`, `DELETE`), DCL (`GRANT`, `REVOKE`) e TCL (`BEGIN`, `COMMIT`, `ROLLBACK`, `SAVEPOINT`). Integridade referencial via `PRIMARY KEY`, `FOREIGN KEY`, `UNIQUE`, `CHECK`.",
        "Transações (ACID) & Análise de Logs (WAL / ARIES): Atomicidade (tudo ou nada), Consistência (invariantes preservadas), Isolamento (controle de concorrência via locks/MVCC contra Dirty/Non-Repeatable/Phantom Reads) e Durabilidade (persiste após `COMMIT`). Regra WAL (Write-Ahead Logging): o registro de log vai para armazenamento estável ANTES da página suja ser gravada no arquivo de dados. Na recuperação após falha: REDO reaplica transações com `COMMIT` registrado; UNDO desfaz transações incompletas (sem `COMMIT`). Análise de logs de transação permite auditar alterações, reverter danos e reconstruir linhas do tempo.",
        "Bancos de Dados NoSQL (4 Famílias): (1) Chave-Valor (Redis, DynamoDB — latência sub-milissegundo, cache/sessões); (2) Documentos (MongoDB — JSON/BSON flexível sem esquema rígido); (3) Colunar / Wide-Column (Cassandra, HBase — alta taxa de escrita distribuída); (4) Grafos (Neo4j — nós e arestas nativos, ideal para detecção de fraudes, redes sociais e linhagem de dados). Seguem frequentemente o modelo BASE (Basically Available, Soft state, Eventually consistent).",
        "Bancos Multidimensionais (OLAP / Data Warehouse): estruturados para análise gerencial (não transacional OLTP) em Cubos Multidimensionais compostos por Fatos (medidas numéricas quantitativas) e Dimensões (perspectivas de análise como tempo, região, produto, com hierarquias). Implementados fisicamente via ROLAP (Star Schema / Snowflake em SQL), MOLAP (arrays multidimensionais dedicados) ou HOLAP. Operações: Slice (fatiar 1 dimensão), Dice (subcubo), Roll-up (agregar/subir hierarquia), Drill-down (detalhar/descer hierarquia) e Pivot (rotacionar eixos)."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'O SQLite exige a instalação e execução de um daemon servidor dedicado em rede TCP/IP para gerenciar conexões simultâneas e garantir propriedades ACID.' -> ERRADO! O SQLite é serverless (embarcado como biblioteca no processo da aplicação), opera sobre arquivo único em disco e ainda assim garante ACID completo.",
        "INVERTIDA DE BANCA: 'Na recuperação de falhas via Write-Ahead Logging (WAL), a operação UNDO reaplica as transações confirmadas (committed) que não haviam chegado ao disco.' -> ERRADO! Quem reaplica transações confirmadas é o REDO; o UNDO desfaz transações não confirmadas/abortadas.",
        "INVERTIDA DE BANCA: 'Em bancos multidimensionais (OLAP), a operação Roll-up detalha os dados descendo para um nível mais granular (ex.: de ano para dia).' -> ERRADO! Descer na hierarquia para maior detalhe é DRILL-DOWN; subir agregando os dados (de dia para mês/ano) é ROLL-UP."
      ]
    },
    {
      "title": "3. Limitações, Falhas Comuns & Contramedidas",
      "summary": "Armadilhas de concorrência em SQLite, segurança em NoSQL e retenção de logs.",
      "keyPoints": [
        "SQLite sob alta concorrência de escrita: embora suporte múltiplos leitores simultâneos em modo WAL, apenas um escritor grava por vez (`SQLITE_BUSY`). Não é indicado para cargas OLTP web multi-escrita pesadas (onde PostgreSQL/MySQL são adequados).",
        "NoSQL Injection & Ausência de Autenticação: bancos NoSQL mal configurados expostos sem TLS/auth ou vulneráveis a operadores de query (`$ne`, `$gt` no MongoDB). Contramedida: bind privado, RBAC, validação estrita de tipos.",
        "Exclusão em SQLite sem `VACUUM`: registros apagados permanecem em páginas livres (freelist) ou no arquivo `-wal`, recuperáveis em perícia; para eliminação segura (LGPD), executar `VACUUM` ou `PRAGMA secure_delete = ON`."
      ]
    }
  ]
};
