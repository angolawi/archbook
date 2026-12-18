import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'ANSI/SPARC',
      title: 'ANSI/SPARC separa visões, significado e armazenamento em disco',
      summary: [
        'A arquitetura de três esquemas isola as visões Externas dos usuários, o único esquema Conceitual (entidades e regras) e o esquema Interno físico (arquivos, B-Trees, partições).',
        'Os dois mapeamentos entre níveis garantem independência lógica de dados (alterar tabelas sem quebrar views) e independência física (criar índices sem mudar queries).'
      ],
      callout: {
        label: 'Clássico de prova',
        text: 'A independência física fica entre os esquemas Conceitual e Interno e é mais fácil de obter; a independência lógica fica entre os esquemas Externo e Conceitual.'
      },
      metrics: {
        levels: { label: 'NÍVEIS', value: '3 camadas' },
        'ext-views': { label: 'EXTERNO', value: 'Várias visões' },
        independence: { label: 'INDEPENDÊNCIA', value: 'Lógica + Fís.' },
        stage: { label: 'FASE', value: 'Arquitetura' }
      },
      nodes: {
        'ext-a': { label: 'Visão Externa\nApp RH', bottomPill: 'subconjunto de colunas' },
        'ext-b': { label: 'Visão Externa\nAPI Cobrança', bottomPill: 'VIEWs SQL' },
        conceptual: {
          label: 'Esquema\nConceitual',
          badge: '1 modelo global',
          bottomPill: 'entidades e restrições'
        },
        internal: {
          label: 'Esquema\nInterno',
          badge: 'páginas e índices',
          bottomPill: 'heap, B-Tree, WAL'
        },
        'sparc-card': {
          label: 'Independência de Dados',
          cardLines: [
            'Ext <-> Conceit: Lógica',
            'Conceit <-> Int: Física',
            'Modelo ER fica no conceitual',
            'Física = mais fácil de mudar'
          ]
        }
      },
      edges: {
        'ea-c': 'mapa lógico',
        'eb-c': 'mapa lógico',
        'c-i': 'mapa físico'
      }
    },
    2: {
      shortLabel: 'Forte vs Fraca',
      title: 'Entidades fracas herdam identidade de uma entidade proprietária',
      summary: [
        'Uma entidade forte possui chave primária própria e independente (Employee identificada por emp_id) e existe sozinha.',
        'Uma entidade fraca (Dependent) tem apenas uma chave parcial (discriminador, como dep_seq) e precisa de um relacionamento identificador com a proprietária para formar a chave única: (emp_id, dep_seq).'
      ],
      callout: {
        label: 'Notação e regra',
        text: 'Na notação de Chen, entidade fraca usa retângulo duplo, relacionamento identificador usa losango duplo e chave parcial tem sublinhado tracejado. A participação da entidade fraca é sempre total (1,1).'
      },
      changes: [
        'Entidade forte Employee (PK: emp_id)',
        'Entidade fraca Dependent (chave parcial: dep_seq)',
        'Vínculo identificador propaga emp_id para a PK de Dependent'
      ],
      metrics: {
        'strong-pk': { label: 'PK DONA', value: 'emp_id' },
        'weak-pk': { label: 'PK FRACA', value: '(emp_id, seq)' },
        participation: { label: 'LADO FRACO', value: 'Total (1,1)' },
        existence: { label: 'EXISTÊNCIA', value: 'Dependente' }
      },
      nodes: {
        employee: { label: 'FUNCIONÁRIO\n(Forte)', bottomPill: 'retângulo simples' },
        'id-rel': {
          label: 'POSSUI_DEP\n(Identificador)',
          badge: 'losango duplo'
        },
        dependent: {
          label: 'DEPENDENTE\n(Fraca)',
          badge: 'parcial: dep_seq',
          bottomPill: 'retângulo duplo'
        },
        'weak-card': {
          label: 'Checklist Entidade Fraca',
          cardLines: [
            'Sem PK própria independente',
            'PK total = PK dona + parcial',
            'Dona removida -> filha some',
            'Ex: ItemPedido, Dependente'
          ]
        }
      },
      edges: {
        'e-r': '(0, N) opcional',
        'r-d': '(1, 1) total'
      }
    },
    3: {
      shortLabel: 'Atributos',
      title: 'Classifique os atributos antes de escolher colunas ou tabelas',
      summary: [
        'Atributos descrevem entidades em três eixos ortogonais: simples vs composto (pode ser subdividido), monovalorado vs multivalorado (vários valores por linha) e armazenado vs derivado (calculado na leitura).',
        'Atributos multivalorados como telefones não cabem em uma coluna na 1FN — sempre viram uma tabela filha separada no mapeamento lógico.'
      ],
      callout: {
        label: 'Armadilha: armazenado vs derivado',
        text: 'Nunca armazene idade quando data_nascimento estiver disponível — atributos derivados (elipse tracejada) são calculados em consulta para evitar dado obsoleto, salvo cache intencional.'
      },
      changes: [
        'Identificador: cpf (chave única, sublinhada)',
        'Composto: endereco → (rua, cidade, cep)',
        'Multivalorado: telefones* e Derivado: idade()'
      ],
      metrics: {
        simple: { label: 'ATÔMICO', value: 'nome, cpf' },
        composite: { label: 'COMPOSTO', value: 'endereco' },
        multival: { label: 'MULTIVALORADO', value: 'telefones*' },
        derived: { label: 'DERIVADO', value: 'idade()' }
      },
      nodes: {
        customer: { label: 'CLIENTE', bottomPill: 'instância de entidade' },
        'attr-comp': { label: 'Composto\nendereco', bottomPill: 'rua, cidade, cep' },
        'attr-multi': {
          label: 'Multivalorado\ntelefones*',
          badge: 'elipse dupla',
          bottomPill: 'vira tabela filha'
        },
        'attr-deriv': {
          label: 'Derivado\nidade()',
          badge: 'elipse tracejada',
          bottomPill: 'now() - birth_date'
        },
        'attr-card': {
          label: 'Taxonomia de Atributos',
          cardLines: [
            'Simples: indivisível (cpf)',
            'Composto: achatado em cols',
            'Mono: 1 valor por tupla',
            'Multi: nova tabela (1FN)',
            'Derivado: calculado, não salvo'
          ]
        }
      }
    },
    4: {
      shortLabel: 'Graus',
      title: 'O grau conta entidades participantes, não a cardinalidade',
      summary: [
        'O grau mede quantos tipos de entidade participam de um relacionamento: unário (recursivo, Funcionário gerencia Funcionário), binário (Cliente faz Pedido) ou ternário (Fornecedor + Peça + Projeto).',
        'Quando um relacionamento N:M precisa se ligar a uma terceira entidade ou ter ciclo de vida próprio, promova-o a entidade associativa (gerúndio) envolvendo o losango com um retângulo.'
      ],
      callout: {
        label: 'Ternário ≠ 3 binários',
        text: 'Saber (Fornecedor F, Peça P), (Peça P, Projeto J) e (Fornecedor F, Projeto J) em separado NÃO prova que F forneceu P especificamente para J — mantenha ternário quando o fato triplo importar.'
      },
      changes: [
        'Unário (grau 1): Funcionário gerencia Funcionário',
        'Ternário (grau 3): Fornecedor–Peça–Projeto',
        'Entidade associativa promove N:M a entidade de primeira classe'
      ],
      metrics: {
        unary: { label: 'UNÁRIO', value: 'Grau 1' },
        binary: { label: 'BINÁRIO', value: 'Grau 2' },
        ternary: { label: 'TERNÁRIO', value: 'Grau 3' },
        assoc: { label: 'ASSOCIATIVA', value: 'Gerúndio N:M' }
      },
      nodes: {
        supplier: { label: 'FORNECEDOR', bottomPill: 'entidade 1' },
        part: { label: 'PEÇA', bottomPill: 'entidade 2' },
        supply: {
          label: 'FORNECIMENTO\n(Ternário)',
          badge: 'atr: qtd, data',
          bottomPill: 'grau = 3'
        },
        project: { label: 'PROJETO', bottomPill: 'entidade 3' },
        'unary-card': {
          label: 'Unário e Associativa',
          cardLines: [
            'Unário: FK autorreferente',
            'Ex: func.gerente_id -> id',
            'Sempre nomeie os papéis!',
            'Associativa: N:M + fatura'
          ]
        }
      },
      edges: {
        's-sup': 'fornece',
        'p-sup': 'item',
        'pr-sup': 'destino'
      }
    },
    5: {
      shortLabel: 'Cardinalidade',
      title: '(min, max) expressa participação e multiplicidade máxima',
      summary: [
        'A cardinalidade mínima define participação: 0 indica parcial (opcional), enquanto 1 indica total (obrigatória — linha dupla em Chen, traço sólido em Pé de Galinha).',
        'A cardinalidade máxima (1 ou N) classifica o relacionamento como 1:1, 1:N ou N:M e indica exatamente em qual tabela a chave estrangeira deve ficar.'
      ],
      callout: {
        label: 'Atenção à direção da notação!',
        text: 'Na notação (min, max) / Heuser, o par ao lado da Entidade A conta quantas vezes UMA instância de A participa. Na notação clássica de Chen, o máximo fica no lado oposto.'
      },
      changes: [
        'Cliente (0, N): participação opcional, vários pedidos',
        'Pedido (1, 1): participação total, exatamente 1 cliente',
        'FK customer_id é NOT NULL em orders (lado obrigatório)'
      ],
      metrics: {
        'min-zero': { label: 'MÍN = 0', value: 'Parcial / Opc' },
        'min-one': { label: 'MÍN = 1', value: 'Total / Obrig' },
        ratio: { label: 'RAZÃO MÁX', value: '1 : N' },
        'fk-null': { label: 'FK NULA', value: 'NOT NULL' }
      },
      nodes: {
        cust: { label: 'CLIENTE', bottomPill: 'participação parcial' },
        places: { label: 'REALIZA', bottomPill: 'binário 1 : N' },
        ord: { label: 'PEDIDO', bottomPill: 'total · FK NOT NULL' },
        'card-guide': {
          label: 'Lendo (min, max)',
          cardLines: [
            '1 Cliente -> 0..N Pedidos',
            '1 Pedido -> mín 1, máx 1 Cli',
            'min=1 => total (linha dupla)',
            'min=0 => parcial (simples)'
          ]
        }
      },
      edges: {
        'c-pl': '0..N opcional',
        'pl-o': '1..1 obrigatório'
      }
    },
    6: {
      shortLabel: 'Subtipos EER',
      title: 'Especialização EER combina completude e disjunção',
      summary: [
        'A especialização divide uma superclasse (Pessoa) em subclasses (PF, PJ) que herdam todos os atributos e relacionamentos do pai, adicionando os próprios.',
        'Duas restrições independentes geram quatro pares: completude total (t, todo pai deve ter subtipo) ou parcial (p), e disjunção disjunta (d, no máximo um subtipo) ou sobreposta (o).'
      ],
      callout: {
        label: 'Os quatro pares EER',
        text: '{t, d} (ex.: Pessoa → PF | PJ), {t, o} (ex.: Peça → Fabricada | Comprada), {p, d} (ex.: Func → Engenheiro | Motorista) e {p, o} (ex.: Func → Gerente | Técnico).'
      },
      changes: [
        'Superclasse PESSOA com PK e atributos compartilhados',
        'Restrição disjunta {t, d}: PF e PJ exclusivos',
        'Subclasses herdam PK e relacionamentos do pai'
      ],
      metrics: {
        complete: { label: 'COMPLETUDE', value: 'Total (t)' },
        disjoint: { label: 'DISJUNÇÃO', value: 'Disjunta (d)' },
        combos: { label: 'COMBINAÇÕES', value: '4 pares' },
        inherit: { label: 'HERANÇA', value: 'Top-down' }
      },
      nodes: {
        super: {
          label: 'PESSOA\n(Superclasse)',
          badge: 'PK: id, nome',
          bottomPill: 'atributos comuns'
        },
        'circle-d': { label: '{t, d}\nÉ-UM', badge: 'total + disjunta' },
        'sub-pf': { label: 'FÍSICA\n(PF)', badge: '+ cpf, nasc' },
        'sub-pj': { label: 'JURÍDICA\n(PJ)', badge: '+ cnpj, razão' },
        'eer-card': {
          label: 'Completude x Disjunção',
          cardLines: [
            '{t, d}: exatamente 1 subtipo',
            '{t, o}: 1 ou mais subtipos',
            '{p, d}: 0 ou 1 subtipo',
            '{p, o}: 0, 1 ou mais'
          ]
        }
      },
      edges: {
        'sup-d': 'total (==)',
        'd-pf': 'subtipo',
        'd-pj': 'subtipo'
      }
    },
    7: {
      shortLabel: 'Chaves',
      title: 'Chaves candidatas são superchaves mínimas; uma vira a PK',
      summary: [
        'Uma superchave identifica cada tupla de forma única, mesmo com colunas extras redundantes como (cpf, nome). Remover redundâncias gera uma chave candidata (superchave mínima).',
        'Escolhe-se uma chave candidata como Chave Primária (PK — única, NOT NULL); as demais viram Chaves Alternativas (UNIQUE). Uma Chave Estrangeira (FK) referencia uma PK ou UNIQUE.'
      ],
      callout: {
        label: 'Erro clássico sobre FK',
        text: 'Uma FK PODE conter NULL (quando a participação é parcial) e PODE referenciar uma chave alternativa UNIQUE — não precisa apontar apenas para PK. Toda PK é candidata e superchave.'
      },
      changes: [
        'Superchave ⊇ Chave Candidata ⊇ Chave Primária',
        'Candidatas não escolhidas viram Chaves Alternativas (UNIQUE)',
        'Chave artificial/surrogate (UUID/BIGINT) vs natural (CPF/ISBN)'
      ],
      metrics: {
        'pk-null': { label: 'PK NULA?', value: 'Nunca' },
        'fk-null': { label: 'FK NULA?', value: 'Se opcional' },
        'fk-target': { label: 'ALVO DA FK', value: 'PK ou UNIQUE' },
        'ck-rule': { label: 'CANDIDATA', value: 'SK mínima' }
      },
      nodes: {
        superkey: {
          label: 'Superchaves\n(Todos conj. únicos)',
          bottomPill: '(id, nome), (cpf, id)...'
        },
        candidate: {
          label: 'Chaves Candidatas\n(Mínimas)',
          badge: 'sem col redundante'
        },
        pk: { label: 'Chave Primária\n(id)', badge: 'escolhida · NOT NULL' },
        ak: { label: 'Chaves Alternativas\n(cpf, email)', badge: 'restrição UNIQUE' },
        'key-card': {
          label: 'Natural vs Surrogate',
          cardLines: [
            'Natural: CPF, email, ISBN',
            'Risco: regra de negócio muda',
            'Surrogate: BIGSERIAL, UUIDv7',
            'PK estável + UNIQUE natural'
          ]
        }
      },
      edges: {
        'sk-ck': 'minimiza',
        'ck-pk': 'escolhe 1',
        'ck-ak': 'resto = AK'
      }
    },
    8: {
      shortLabel: 'Mapeamento ER',
      title: 'Regras determinísticas convertem todo construto ER em tabelas SQL',
      summary: [
        'Em 1:N, coloque a FK no lado N. Em 1:1, coloque FK UNIQUE no lado de participação total (ou funda em uma tabela se ambos forem totais).',
        'Em N:M, crie sempre uma tabela associativa cuja PK composta guarda ambas as FKs e atributos do relacionamento. Atributos multivalorados também viram nova tabela com PK (fk_dona, valor).'
      ],
      callout: {
        label: 'Por que a FK vai no lado N',
        text: 'Guardar um array de IDs filhos no lado 1 viola a 1FN. Colocar um único parent_id em cada linha do lado N mantém o valor atômico e permite índice B-Tree direto na FK.'
      },
      changes: [
        '1:N → FK na tabela do lado N (sem nova tabela)',
        'N:M → nova tabela associativa order_items',
        'Multivalorado phones* → nova tabela cust_phones'
      ],
      metrics: {
        'map-1n': { label: 'REGRA 1:N', value: 'FK no lado N' },
        'map-nm': { label: 'REGRA N:M', value: 'Tab. junção' },
        'map-11': { label: 'REGRA 1:1', value: 'FK UNIQUE' },
        'map-mv': { label: 'MULTIVAL.', value: 'Tabela filha' }
      },
      nodes: {
        phones: { bottomPill: 'atributo multivalorado' },
        'map-card': {
          label: '5 Regras de Ouro',
          cardLines: [
            '1:1 -> FK UNIQUE (lado total)',
            '1:N -> FK na tabela lado N',
            'N:M -> nova tabela junção',
            'Fraca -> PK = dona + parcial',
            'Multi -> PK = dona + valor'
          ]
        }
      }
    },
    9: {
      shortLabel: 'TPH/TPT/TPC',
      title: 'Três estratégias de herança EER trocam JOINs por NULLs',
      summary: [
        'Tabela Única (TPH) junta pai e subtipos em uma tabela com discriminador — zero JOINs, mas muitos NULLs. Tabela por Classe (TPT) cria uma tabela por classe ligada por PK/FK compartilhada — zero NULLs, mas exige JOINs.',
        'Tabela por Concreta (TPC) copia as colunas do pai em cada subtipo — funciona bem apenas em {t, d}, e consultas polimórficas exigem UNION ALL.'
      ],
      callout: {
        label: 'Restrição da TPC',
        text: 'TPC não garante facilmente unicidade de PK entre subtipos nem FKs polimórficas em SQL, e falha em hierarquias parciais onde um pai não pertence a nenhum subtipo.'
      },
      changes: [
        'TPH (Única): 1 tabela, 0 joins, muitos NULLs',
        'TPT (Classe): N+1 tabelas, 1 join, NOT NULL limpo',
        'TPC (Concreta): N tabelas, colunas base duplicadas'
      ],
      metrics: {
        tph: { label: 'TPH (ÚNICA)', value: '0 joins · NULLs' },
        tpt: { label: 'TPT (CLASSE)', value: '1 join · limpo' },
        tpc: { label: 'TPC (CONCRETA)', value: 'UNION ALL' },
        'best-gen': { label: 'TODOS {t,d,p,o}', value: 'TPT cobre tudo' }
      },
      nodes: {
        'tph-node': { label: 'Tabela Única\n(TPH)', badge: '1 tab · col tipo' },
        'tpt-node': { label: 'Tabela/Classe\n(TPT)', badge: 'PK/FK comum' },
        'tpc-node': { label: 'Tabela/Concreta\n(TPC)', badge: 'sem tabela pai' },
        'tph-card': {
          label: 'Trade-offs TPH',
          cardLines: [
            '+ Leitura rápida (0 JOINs)',
            '- Muitas colunas nulas',
            '- Exige restrições CHECK',
            'Melhor: {p/t, d} poucas cols'
          ]
        },
        'tpt-card': {
          label: 'Trade-offs TPT',
          cardLines: [
            '+ Zero NULLs espúrios',
            '+ Suporta {t,d,p,o} todos',
            '- JOIN extra por leitura',
            'Melhor: subtipos bem distintos'
          ]
        },
        'tpc-card': {
          label: 'Trade-offs TPC',
          cardLines: [
            '+ Leitura rápida de 1 subtipo',
            '- Duplica colunas do pai',
            '- Polimórfica = UNION ALL',
            'Segura apenas para {t, d}'
          ]
        }
      }
    },
    10: {
      shortLabel: 'Integridade e AR',
      title: 'Regras de integridade protegem os dados; álgebra relacional fundamenta o SQL',
      summary: [
        'O modelo relacional aplica quatro camadas: Domínio (tipos, CHECK), Entidade (nenhuma parte da PK pode ser NULL), Referencial (FK casa com alvo ou é NULL, com RESTRICT/NO ACTION, CASCADE, SET NULL, SET DEFAULT) e Negócio (triggers, assertions).',
        'A álgebra relacional define os operadores formais por trás do SQL: σ filtra linhas, π escolhe colunas, ⋈ junta tuplas compatíveis e ÷ responde consultas "para todos".'
      ],
      callout: {
        label: 'RESTRICT vs NO ACTION',
        text: 'Ambos bloqueiam excluir um pai referenciado. A diferença sutil no padrão SQL (e PostgreSQL): NO ACTION pode ser adiado até o COMMIT (DEFERRABLE), enquanto RESTRICT é sempre verificado imediatamente.'
      },
      changes: [
        '4 camadas: Domínio, Entidade, Referencial e Negócio',
        'Ações referenciais: RESTRICT, NO ACTION, CASCADE, SET NULL/DEFAULT',
        'Cola de álgebra relacional (σ, π, ×, ⋈, ∪, −, ∩, ÷, ρ)'
      ],
      metrics: {
        'entity-int': { label: 'ENTIDADE', value: 'PK != NULL' },
        'ref-int': { label: 'REFERENCIAL', value: '4 ON DELETE' },
        'domain-int': { label: 'DOMÍNIO', value: 'Tipo + CHECK' },
        'ra-ops': { label: 'ÁLG. REL.', value: '9 operadores' }
      },
      nodes: {
        guard: { label: 'SGBD\nGuarda de Regras', badge: 'checado na escrita' },
        'int-card': {
          label: 'Restrições de Integridade',
          cardLines: [
            'Domínio: tipo, NOT NULL, CHECK',
            'Entidade: PK única e != NULL',
            'Ref: FK -> PK/UNIQUE ou NULL',
            'Usuário: CHECK / triggers'
          ]
        },
        'del-card': {
          label: 'Ações Referenciais',
          cardLines: [
            'RESTRICT: bloqueia na hora',
            'NO ACTION: bloqueia (adiável)',
            'CASCADE: apaga/atualiza filho',
            'SET NULL / SET DEFAULT'
          ]
        },
        'ra-card': {
          label: 'Álgebra Relacional',
          cardLines: [
            'σ(sel) WHERE | π(proj) SELECT',
            '×(cruzado)   | ⋈(junção) JOIN',
            '∪ UNION | − EXCEPT | ∩ INTER',
            '÷ divisão ("para todos")',
            'ρ renomeia tabela / atributo'
          ]
        }
      }
    },
    11: {
      shortLabel: 'Sandbox',
      title: 'Experimente: mapeamento ER, herança e regras ON DELETE',
      summary: [
        'Combine cardinalidade (1:1, 1:N, N:M, Entidade Fraca), estratégia de herança EER (TPH, TPT, TPC) e ação ON DELETE.',
        'Veja as tabelas relacionais geradas, quantidade de JOINs, risco de NULLs e conflitos de integridade de entidade atualizarem ao vivo.'
      ],
      callout: {
        label: 'Teste estes cenários',
        text: '1) Escolha Entidade Fraca + SET NULL para disparar erro de integridade de entidade · 2) Compare N:M + TPT vs 1:1 + TPH em tabelas e JOINs · 3) Troque RESTRICT por CASCADE em N:M.'
      },
      metrics: {
        tables: { label: 'TABELAS', value: '6 tabelas' },
        joins: { label: 'JOINS', value: '3 joins' },
        'null-risk': { label: 'RISCO NULL', value: 'Baixo (FK NOT NULL)' },
        'delete-rule': { label: 'REGRA DELETE', value: 'RESTRICT' }
      },
      nodes: {
        'sb-orders': { bottomPill: 'tabela pai' },
        'sb-junction': { bottomPill: 'tabela junção' },
        'sb-products': { bottomPill: 'tabela pai' },
        'sb-inh-card': {
          label: 'TPT (3 tabelas)',
          cardLines: [
            'Tabela por Classe (TPT)',
            'accounts + pf + pj (3 tabs)',
            'PK/FK comum · zero NULLs',
            '+1 JOIN por leitura subtipo'
          ]
        },
        'sb-del-card': {
          label: 'Ação de Exclusão',
          cardLines: [
            'ON DELETE RESTRICT',
            'Aborta se existir filho',
            'Checado na hora em SQL',
            'Padrão seguro p/ auditoria'
          ]
        }
      }
    }
  },
  sandbox: {
    hint: 'Combine cardinalidade ER, estratégia de herança EER e ação ON DELETE para inspecionar tabelas geradas, joins, risco de NULL e armadilhas de integridade.',
    controls: {
      cardinality: {
        label: 'Relacionamento ER',
        options: {
          '1:1': '1:1 (FK UNIQUE)',
          '1:N': '1:N (FK no lado N)',
          'N:M': 'N:M (Tabela junção)',
          weak: 'Entidade Fraca (PK composta)'
        }
      },
      inheritance: {
        label: 'Herança EER',
        options: {
          'single-table': 'Tabela Única (TPH)',
          'class-table': 'Tabela por Classe (TPT)',
          'concrete-table': 'Tabela por Concreta (TPC)'
        }
      },
      onDelete: {
        label: 'Regra ON DELETE',
        options: {
          restrict: 'RESTRICT',
          cascade: 'CASCADE',
          'set-null': 'SET NULL'
        }
      }
    },
    metricLabels: {
      tables: 'TABELAS',
      joins: 'JOINS',
      'null-risk': 'RISCO NULL',
      'delete-rule': 'REGRA DELETE'
    },
    textMap: {
      'Entity integrity forbids NULL': 'Integridade proíbe NULL na PK',
      'Deletes parent + all children': 'Apaga pai e todos os filhos',
      'Aborts delete if child exists': 'Aborta se existir registro filho',
      'accounts + pf + pj (3 tables)': 'accounts + pf + pj (3 tabs)',
      '0 joins · many NULL columns': '0 joins · muitas cols NULL',
      'CHECK enforces subtype cols': 'CHECK valida cols do subtipo',
      '+1 JOIN per subtype read': '+1 JOIN por leitura subtipo',
      'UNION ALL for all accounts': 'UNION ALL p/ todas as contas',
      'Checked immediately in SQL': 'Checado na hora em SQL',
      'Risky on historical orders': 'Arriscado em histórico',
      'Safest default for audits': 'Padrão seguro p/ auditoria',
      'Shared PK/FK · zero NULLs': 'PK/FK comum · zero NULLs',
      'Ideal for weak dependents': 'Ideal p/ dependentes fracos',
      'Duplicates base columns': 'Duplica colunas base',
      'Use CASCADE or RESTRICT': 'Use CASCADE ou RESTRICT',
      'SET NULL blocked on PK!': 'SET NULL bloqueado na PK!',
      'Requires optional FK col': 'Exige FK opcional (NULL)',
      'Keeps child rows alive': 'Mantém linhas filhas vivas',
      'Clears FK to NULL value': 'Limpa FK para valor NULL',
      'Concrete Table (TPC)': 'Tabela por Concreta (TPC)',
      'Medium (nullable FK)': 'Médio (FK anulável)',
      'Invalid (PK!=NULL)': 'Inválido (PK!=NULL)',
      'emp_id is part of PK': 'emp_id faz parte da PK',
      'PK cannot be NULL!': 'PK não pode ser NULL!',
      'High (sparse cols)': 'Alto (cols esparsas)',
      'Single Table (TPH)': 'Tabela Única (TPH)',
      'FK error: NOT NULL': 'Erro FK: NOT NULL',
      'High (TPH + NULL)': 'Alto (TPH + NULL)',
      'Low (NOT NULL FK)': 'Baixo (FK NOT NULL)',
      'Class Table (TPT)': 'Tabela por Classe (TPT)',
      'Delete Behavior': 'Ação de Exclusão',
      'TPH (1 table)': 'TPH (1 tabela)',
      'TPT (3 tables)': 'TPT (3 tabelas)',
      'TPC (2 tables)': 'TPC (2 tabelas)',
      '1:1 total side': 'lado total 1:1',
      'junction table': 'tabela junção',
      '1-side parent': 'pai lado 1',
      'parent table': 'tabela pai',
      'owner entity': 'entidade dona',
      'N-side child': 'filho lado N',
      'parent side': 'lado pai',
      'weak entity': 'entidade fraca',
      ' tables': ' tabelas',
      ' table': ' tabela'
    }
  }
};
