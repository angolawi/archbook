import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Tabela Única / Single Table (TPH)',
      strengths:
        'Armazena superclasse e todas as subclasses em uma única tabela com coluna discriminadora; zero JOINs em leituras, índices simples e chaves estrangeiras polimórficas diretas.',
      weaknesses:
        'Gera colunas esparsas cheias de NULL para atributos exclusivos de subtipos e impede o uso simples de NOT NULL sem expressões CHECK compostas.',
      bestFor:
        'Especializações disjuntas com poucos atributos específicos por subtipo onde latência de leitura e simplicidade dominam.'
    },
    {
      approach: 'Tabela por Classe / Class Table (TPT)',
      strengths:
        'Cria uma tabela por classe ligada por PK/FK compartilhada; zero NULLs espúrios, NOT NULL estrito por subtipo e compatível com todas as combinações EER ({t,d}, {t,o}, {p,d}, {p,o}).',
      weaknesses:
        'Exige JOINs para reconstruir uma linha completa de subclasse e inserções em duas tabelas dentro de uma transação.',
      bestFor:
        'Hierarquias de domínio ricas com muitos atributos distintos por subtipo, especializações sobrepostas ou higiene rígida de esquema.'
    },
    {
      approach: 'Tabela por Concreta / Concrete Table (TPC)',
      strengths:
        'Cada subtipo concreto possui tabela própria contendo cópia das colunas do pai; leituras rápidas de um único subtipo e zero NULLs.',
      weaknesses:
        'Duplica colunas da superclasse, falha em hierarquias parciais, dificulta garantir unicidade de PK entre subtipos e exige UNION ALL para consultas polimórficas.',
      bestFor:
        'Hierarquias totais e disjuntas ({t, d}) em que a aplicação quase sempre consulta um subtipo concreto por vez.'
    },
    {
      approach: 'Chave Artificial (Surrogate) vs Natural (PK)',
      strengths:
        'Chaves surrogate (BIGSERIAL, UUIDv7) são compactas, imutáveis e imunes a mudanças de regra de negócio, mantendo FKs e índices secundários estáveis.',
      weaknesses:
        'Não carregam significado de negócio e ainda exigem restrição UNIQUE na chave candidata natural (ex.: CPF, SKU) para barrar duplicidades reais.',
      bestFor:
        'Quase todas as tabelas OLTP — combine PK surrogate com chave alternativa UNIQUE no identificador natural.'
    }
  ],
  failureModes: [
    {
      name: 'Usar ON DELETE SET NULL na FK de Entidade Fraca',
      symptom:
        'O PostgreSQL rejeita o DDL ou falha em tempo de execução com violação de NOT NULL ao excluir o dono, porque a FK do dono compõe a chave primária da entidade fraca.',
      mitigation:
        'Nunca combine SET NULL com coluna pertencente à PK (integridade de entidade proíbe NULL). Use ON DELETE CASCADE para filhos realmente dependentes ou RESTRICT para bloquear a exclusão.'
    },
    {
      name: 'Esquecer UNIQUE em uma Chave Estrangeira 1:1',
      symptom:
        'Uma tabela planejada como 1:1 (como user_profiles referenciando users) aceita silenciosamente vários perfis para o mesmo usuário, degradando para 1:N.',
      mitigation:
        'Sempre declare UNIQUE na coluna FK de uma tabela 1:1 (ou faça da própria FK a PRIMARY KEY da tabela) para o SGBD impor o limite máximo 1.'
    },
    {
      name: 'Quebrar um Relacionamento Ternário Real em Três Binários',
      symptom:
        'Consultas afirmam falsamente que o Fornecedor F entregou a Peça P ao Projeto J apenas porque F vende P, P entra em J e F atua em J com outra peça (connection trap).',
      mitigation:
        'Modele o fato triplo em uma única tabela associativa ternária com PK composta (supplier_id, part_id, project_id) sempre que a combinação conjunta tiver significado próprio.'
    },
    {
      name: 'Exclusão em Massa Acidental com CASCADE sem Controle',
      symptom:
        'Deletar um único cliente ou departamento apaga silenciosamente milhares de faturas históricas, trilhas de auditoria ou funcionários em cascata.',
      mitigation:
        'Adote ON DELETE RESTRICT ou NO ACTION como padrão em registros auditáveis; reserve CASCADE para filhos fracos exclusivos e prefira soft-delete ou arquivamento em entidades centrais.'
    }
  ],
  codeExample: {
    title: 'DDL PostgreSQL — Mapeamento ER/EER Completo, Restrições e Álgebra Relacional',
    summary:
      'Mapeia entidades fortes/fracas, relacionamentos unário, 1:1, 1:N, N:M e ternário, atributos multivalorados e herança EER por Classe (TPT) com restrições completas de integridade.'
  },
  quiz: {
    'erm-q1': {
      question:
        'Na arquitetura de três esquemas ANSI/SPARC, qual afirmação distingue corretamente independência física de independência lógica de dados?',
      options: [
        'A independência física permite alterar estruturas internas de armazenamento (como criar índices B-Tree) sem mudar o esquema conceitual; a lógica permite alterar o esquema conceitual sem reescrever visões externas.',
        'A independência lógica atua entre os esquemas conceitual e interno, enquanto a física fica entre visões externas e usuários finais.',
        'A independência lógica é mais fácil de alcançar que a física porque visões externas nunca referenciam tabelas conceituais.',
        'A independência física exige recriar o diagrama ER conceitual sempre que uma tabela é particionada.'
      ],
      explanation:
        'A independência física desacopla Conceitual e Interno (storage e índices mudam com segurança). A independência lógica desacopla Externo e Conceitual e costuma ser mais difícil de manter.'
    },
    'erm-q2': {
      question: 'Qual afirmação sobre uma entidade fraca no modelo ER é SEMPRE verdadeira?',
      options: [
        'Ela pode usar ON DELETE SET NULL na chave estrangeira que aponta para a entidade proprietária.',
        'Ela não possui nenhum atributo identificador e por isso não pode ter chave primária no modelo relacional.',
        'Sua participação no relacionamento identificador com a proprietária é total, e sua chave primária relacional combina a PK da proprietária com sua chave parcial (discriminador).',
        'Ela só pode participar de relacionamentos N:M com outras entidades fracas.'
      ],
      explanation:
        'Uma entidade fraca depende da dona para existir e ser identificada, logo sua participação é total (1,1). Sua PK mapeada é (pk_dona, chave_parcial), impedindo que a FK da dona seja NULL.'
    },
    'erm-q3': {
      question: 'Sobre chaves no modelo relacional, qual alternativa está CORRETA?',
      options: [
        'Uma chave estrangeira nunca pode conter valores NULL em nenhuma circunstância.',
        'Toda superchave é automaticamente uma chave candidata.',
        'Uma chave estrangeira deve referenciar uma PRIMARY KEY ou chave UNIQUE (alternativa) e pode conter NULL quando a participação for opcional.',
        'Uma tabela pode ter várias restrições PRIMARY KEY, uma para cada chave candidata.'
      ],
      explanation:
        'Pegadinha clássica de concurso: uma tabela tem apenas uma PK (escolhida entre as candidatas). Toda chave candidata é superchave mínima (não o inverso). A FK pode ser NULL se opcional e pode referenciar UNIQUE.'
    },
    'erm-q4': {
      question:
        'Em um diagrama EER, a superclasse Funcionário é especializada em Gerente e Engenheiro com restrições {p, o} (parcial, sobreposta). O que isso permite?',
      options: [
        'Todo funcionário deve ser Gerente ou Engenheiro, nunca ambos.',
        'Um funcionário pode não pertencer a nenhuma subclasse, pertencer a apenas uma ou a ambas simultaneamente.',
        'Todo funcionário deve ser Gerente e Engenheiro ao mesmo tempo.',
        'Um funcionário pode não pertencer a nenhuma subclasse ou a no máximo uma delas.'
      ],
      explanation:
        'Parcial (p) indica que uma instância da superclasse não é obrigada a pertencer a nenhuma subclasse (0 permitido). Sobreposta (o) permite pertencer a mais de uma subclasse ao mesmo tempo.'
    },
    'erm-q5': {
      question:
        'Na álgebra relacional, qual operador responde a consultas de quantificação universal como "encontre alunos matriculados em TODAS as disciplinas obrigatórias"?',
      options: ['Projeção (π)', 'Produto Cartesiano (×)', 'Junção Natural (⋈)', 'Divisão (÷)'],
      explanation:
        'A divisão relacional (R ÷ S) retorna as tuplas dos atributos restantes de R que estão associadas a TODAS as tuplas de S — operador formal padrão para consultas "para todos".'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Ao mapear uma hierarquia EER como Pagamento → (Cartão, Pix, Boleto) no PostgreSQL, como você decide entre Tabela Única (TPH), Tabela por Classe (TPT) e Tabela por Concreta (TPC)?',
      strongAnswerHint:
        'Avalie sobreposição de atributos, completude/disjunção e padrão de leitura. Use TPH se os subtipos compartilham quase todas as colunas e leituras precisam evitar JOINs (adicione CHECK para validar NULLs). Use TPT quando subtipos têm colunas distintas com NOT NULL ou sobreposição, aceitando um JOIN. Evite TPC salvo em {t, d} sem consultas polimórficas nem FKs apontando para a superclasse.'
    },
    {
      prompt:
        'Por que não usar CPF ou e-mail do cliente como chave primária em um banco relacional, e como ainda garantir unicidade?',
      strongAnswerHint:
        'Chaves naturais como e-mail mudam (exigindo updates em cascata em todas as FKs), e identificadores sensíveis como CPF vazam dados pessoais em URLs, logs e índices de FK. Use uma PK surrogate imutável (BIGSERIAL ou UUIDv7) e declare restrição UNIQUE na chave candidata natural (chave alternativa) para o banco barrar duplicidades.'
    },
    {
      prompt:
        'Explique a diferença entre ON DELETE RESTRICT e ON DELETE NO ACTION no PostgreSQL, e quando você escolheria CASCADE.',
      strongAnswerHint:
        'Ambos rejeitam excluir um pai que ainda tem filhos referenciando-o. RESTRICT é sempre verificado imediatamente na execução do DELETE, enquanto NO ACTION pode ser declarado DEFERRABLE INITIALLY DEFERRED para validar apenas no COMMIT (útil em trocas cíclicas). Reserve CASCADE para entidades fracas realmente dependentes, nunca para histórico financeiro auditável.'
    }
  ],
  furtherReadingNotes: [
    'Referência oficial sobre CHECK, NOT NULL, UNIQUE, PRIMARY KEY e FOREIGN KEY, incluindo RESTRICT vs NO ACTION e checagens adiáveis.',
    'Tutorial prático cobrindo integridade referencial e vínculo entre tabelas pai e filha no PostgreSQL.',
    'Visão geral das notações de Chen e Pé de Galinha, entidades fracas, cardinalidade, participação e mapeamento ER-relacional.',
    'Definições formais e exemplos de seleção, projeção, renomeação, junções, operações de conjunto e divisão relacional.'
  ]
};
