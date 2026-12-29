import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  "tradeoffs": [
    {
      "approach": "REST vs GraphQL",
      "strengths": "REST aproveita cache HTTP nativo e simplicidade; GraphQL elimina over-fetching em clientes móveis.",
      "weaknesses": "REST sofre over/under-fetching; GraphQL exige proteção extra contra queries profundas (DoS).",
      "bestFor": "REST para APIs públicas/CRUD padrão; GraphQL para agregação complexa de telas."
    },
    {
      "approach": "Compilação Nativa (C) vs Bytecode/VM (Java) vs Interpretada (Python)",
      "strengths": "C entrega máxima velocidade; Java equilibra portabilidade e JIT; Python acelera prototipagem e IA.",
      "weaknesses": "C exige gestão manual de memória; Python é mais lento em laços puros sem C-extensions.",
      "bestFor": "C para sistemas/drivers; Java para backends corporativos; Python para ciência de dados/scripts."
    }
  ],
  "failureModes": [
    {
      "name": "Parser XML com Entidades Externas (XXE)",
      "symptom": "Leitura arbitrária de arquivos locais ou SSRF via upload XML.",
      "mitigation": "Desabilitar DOCTYPE e entidades externas no parser XML."
    },
    {
      "name": "Query GraphQL Recursiva Sem Limite (DoS)",
      "symptom": "Consulta profundamente aninhada esgota CPU e banco de dados.",
      "mitigation": "Impor max-depth, query cost analysis e rate limiting."
    }
  ],
  "codeExample": {
    "title": "Comparação Prática: Polimorfismo/Sobrecarga (Java) & Query GraphQL",
    "summary": "Ilustra sobrecarga (compile-time) vs sobrescrita/polimorfismo (runtime) em Java e estrutura de query GraphQL."
  },
  "quiz": {
    "web-fgv-1": {
      "question": "Uma equipe migrou um aplicativo móvel de múltiplas chamadas REST para GraphQL visando reduzir o tráfego de rede (over-fetching). Após o lançamento, um atacante enviou uma única requisição HTTP contendo uma query profundamente aninhada com 20 níveis de relacionamento circular, causando exaustão de CPU e queda do servidor. Qual contramedida específica mitiga esse risco?",
      "options": [
        "Trocar JSON por XML com DTD externo habilitado",
        "Impor limites de profundidade (query depth) e análise de custo/complexidade de queries no servidor GraphQL, além de desabilitar introspecção em produção",
        "Converter todos os métodos GET para POST sem autenticação",
        "Substituir Java por Assembly puro",
        "Remover o TLS da camada de transporte"
      ],
      "explanation": "Queries profundamente aninhadas causam DoS em GraphQL; a mitigação padrão é limitar profundidade, complexidade e paginação nos resolvers."
    },
    "web-fgv-2": {
      "question": "Durante a etapa de construção de um binário executável em linguagem C no Linux (`gcc programa.c -lm -o programa`), qual componente da cadeia de tradução é responsável por unir o código objeto gerado pelo compilador às funções da biblioteca matemática (`libm`), resolvendo os endereços dos símbolos externos?",
      "options": [
        "Montador (Assembler)",
        "Ligador (Linker)",
        "Interpretador",
        "Analisador Léxico apenas",
        "Garbage Collector"
      ],
      "explanation": "O ligador (linker) combina arquivos objeto e bibliotecas resolvendo referências externas para gerar o executável final."
    },
    "web-fgv-3": {
      "question": "Um sistema corporativo integra documentos fiscais em formato XML enviados por parceiros externos. Para impedir que um atacante explore a vulnerabilidade XXE (XML External Entity) visando ler `/etc/passwd` do servidor, o desenvolvedor deve:",
      "options": [
        "Permitir o processamento de DOCTYPE e entidades externas apenas via HTTP",
        "Desabilitar a declaração DOCTYPE e o carregamento de entidades externas no parser XML (ou migrar para JSON quando possível)",
        "Armazenar o XML em Base64 dentro de um cookie",
        "Usar o modo AES-ECB sobre o cabeçalho HTTP",
        "Trocar o servidor web por um repetidor físico"
      ],
      "explanation": "XXE ocorre quando o parser XML resolve entidades externas definidas em DTD/DOCTYPE; desabilitar DTDs externos elimina o vetor."
    },
    "web-fgv-4": {
      "question": "Na configuração de um Quality Gate no SonarQube para uma aplicação Java/Python, qual categoria de achado indica especificamente um trecho de código sensível à segurança que exige revisão manual do desenvolvedor para confirmar se há vulnerabilidade real (por exemplo, uso de gerador pseudoaleatório ou regex complexa)?",
      "options": [
        "Code Smell",
        "Security Hotspot",
        "Linkage Error",
        "Garbage Collection Pause",
        "Overload Resolution"
      ],
      "explanation": "No SonarQube, Security Hotspots destacam trechos sensíveis que requerem triagem/revisão humana antes de serem classificados como seguros ou vulneráveis."
    },
    "web-fgv-5": {
      "question": "Em Programação Orientada a Objetos (Java), quando uma classe define dois métodos com o mesmo nome `calcularTaxa`, porém um recebe `(double valor)` e outro recebe `(double valor, int parcelas)`, aplica-se o conceito de:",
      "options": [
        "Sobrecarga de métodos (Overloading)",
        "Sobrescrita de métodos (Overriding)",
        "Herança múltipla de classes",
        "Ligação dinâmica (Dynamic Linker)",
        "Injeção de SQL"
      ],
      "explanation": "Mesmo nome com assinaturas de parâmetros diferentes na mesma classe (ou subclasse) é sobrecarga (overloading), resolvida em tempo de compilação."
    },
    "web-ceb-1": {
      "question": "[CEBRASPE] Em APIs REST sobre HTTP, os métodos GET, PUT e DELETE são considerados idempotentes, enquanto o método POST não é idempotente.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Repetir GET, PUT ou DELETE mantém o mesmo estado final do recurso (idempotência); repetir POST tende a criar múltiplos recursos."
    },
    "web-ceb-2": {
      "question": "[CEBRASPE] O JSON (JavaScript Object Notation) é um formato de intercâmbio de dados baseado em texto, independente de linguagem de programação, mais compacto que o XML tradicional.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Apesar da origem no JavaScript, JSON é padronizado (RFC 8259) e suportado nativamente por praticamente todas as linguagens."
    },
    "web-ceb-3": {
      "question": "[CEBRASPE] Na linguagem C, o gerenciamento automático de memória via Garbage Collector impede por padrão a ocorrência de vulnerabilidades de Buffer Overflow.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. C possui gerenciamento manual de memória sem Garbage Collector nativo e sem checagem automática de limites em arrays/ponteiros, sendo historicamente suscetível a Buffer Overflow."
    },
    "web-ceb-4": {
      "question": "[CEBRASPE] Na linguagem Java, o código-fonte `.java` é compilado para bytecode (`.class`), que é executado pela Java Virtual Machine (JVM) com apoio de compilação Just-In-Time (JIT).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Esse modelo híbrido (compilação para bytecode + VM/JIT) garante portabilidade ('Write Once, Run Anywhere') e alto desempenho."
    },
    "web-ceb-5": {
      "question": "[CEBRASPE] Um montador (assembler) traduz código escrito em linguagem de alto nível como Python diretamente para HTML.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. O montador traduz linguagem Assembly (baixo nível) para código de máquina objeto."
    },
    "web-ceb-6": {
      "question": "[CEBRASPE] O polimorfismo na Programação Orientada a Objetos permite que objetos de diferentes subclasses respondam de maneiras distintas a uma mesma chamada de método definida em uma superclasse ou interface.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. O polimorfismo dinâmico (via sobrescrita/despacho dinâmico) seleciona a implementação concreta em tempo de execução."
    },
    "web-ceb-7": {
      "question": "[CEBRASPE] Estruturas básicas de controle de fluxo de execução em linguagens procedurais incluem sequência, seleção (condicional) e repetição (iteração).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Teorema da Programação Estruturada (Böhm-Jacopini): qualquer algoritmo pode ser expresso por sequência, seleção e repetição."
    },
    "web-ceb-8": {
      "question": "[CEBRASPE] O protocolo GraphQL exige obrigatoriamente a criação de uma URI diferente para cada entidade e verbo HTTP, exatamente como no padrão REST.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. GraphQL utiliza tipicamente um único endpoint (ex.: `/graphql`) recebendo queries/mutations tipadas."
    },
    "web-ceb-9": {
      "question": "[CEBRASPE] A linguagem Python possui tipagem dinâmica (o tipo é verificado em tempo de execução) e forte (não realiza coerções implícitas arbitrárias entre tipos incompatíveis, como somar inteiro e string).",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "CERTO. Python é dinamicamente e fortemente tipada (diferente de JS, que é dinâmica e fracamente tipada)."
    },
    "web-ceb-10": {
      "question": "[CEBRASPE] A análise estática realizada pelo SonarQube exige que a suíte de testes de carga em produção esteja rodando simultaneamente para inspecionar o código-fonte.",
      "options": [
        "Certo",
        "Errado"
      ],
      "explanation": "ERRADO. SonarQube faz análise estática (SAST/qualidade) sem executar a aplicação."
    }
  },
  "interviewQuestions": [
    {
      "prompt": "Explique a cadeia completa de tradução de um programa em C até sua execução e contraste com Java e Python.",
      "strongAnswerHint": "C: pré-processador -> compilador -> montador -> ligador (linker) -> executável nativo; Java: javac -> bytecode -> JVM/JIT; Python: compilação interna para bytecode + interpretador PVM."
    }
  ],
  "furtherReadingNotes": [
    "Semântica oficial de métodos HTTP, segurança e idempotência.",
    "Principais riscos de segurança em APIs REST e GraphQL."
  ],
  "theory": [
    {
      "title": "1. Definição Precisa & Problema que Resolve",
      "summary": "Os padrões de Desenvolvimento Web/APIs, os paradigmas de linguagens de programação e os tradutores de código resolvem o desafio de expressar regras de negócio complexas em alto nível, executá-las com segurança e eficiência em hardware diverso e interoperar sistemas heterogêneos pela rede.",
      "keyPoints": [
        "Interoperabilidade Web: permite que clientes e servidores escritos em linguagens distintas troquem dados estruturados via protocolos abertos (HTTP/HTTPS).",
        "Linguagens & Paradigmas: estruturam abstrações (procedural para controle próximo ao hardware em C; orientação a objetos e tipagem dinâmica/estática em Java, JavaScript e Python).",
        "Tradutores & Qualidade: convertem código humano em instruções executáveis (montadores, compiladores, ligadores, interpretadores) enquanto ferramentas SAST como o SonarQube detectam defeitos antes da execução."
      ]
    },
    {
      "title": "2. Funcionamento Interno Passo a Passo: Web/APIs, Linguagens, POO & Tradutores",
      "summary": "Mecânica de formatos (HTML/XML/JSON), APIs (REST/GraphQL), linguagens (C/Java/JS/Python), estruturas de controle e cadeia de tradução.",
      "keyPoints": [
        "HTML vs XML vs JSON: HTML (HyperText Markup Language) descreve estrutura/semântica de documentos Web no navegador; XML (eXtensible Markup Language) usa tags extensíveis com validação rigorosa por esquema (XSD/DTD — risco de ataque XXE se parser não desabilitar entidades externas!); JSON (JavaScript Object Notation) usa pares chave-valor e arrays leves, sendo o padrão dominante em APIs modernas.",
        "REST vs GraphQL: REST organiza recursos em URIs e utiliza semântica HTTP (GET seguro/idempotente, POST não-idempotente, PUT/DELETE idempotentes) e códigos de status (200, 201, 400, 401, 403, 404, 429, 500). GraphQL expõe tipicamente um único endpoint (`/graphql`) com schema fortemente tipado (Queries para leitura, Mutations para escrita, Subscriptions para eventos), eliminando over-fetching e under-fetching — mas exigindo limites de profundidade/complexidade de query contra DoS.",
        "Linguagens (C, Java, JavaScript, Python): C (compilada, procedural, gerenciamento manual de memória via ponteiros — risco de buffer overflow/use-after-free); Java (compilada para bytecode JVM + JIT, fortemente tipada, POO, Garbage Collector); JavaScript (interpretada/JIT V8, tipagem dinâmica, single-thread event loop assíncrono, multiparadigma); Python (interpretada/bytecode CPython, tipagem dinâmica e forte, multiparadigma, dominante em automação, forense e IA).",
        "POO vs Procedural & Controle de Fluxo: Procedural estrutura dados elementares (int, float, char, boolean) e compostos (structs, arrays) manipulados por funções/procedimentos. POO encapsula estado e métodos em classes/objetos: Herança (reuso hierárquico), Polimorfismo (mesma interface, comportamentos distintos em runtime via sobrescrita/override), Sobrecarga de métodos (overload: mesmo nome, assinaturas de parâmetros diferentes em tempo de compilação) e Encapsulamento. Controle de fluxo: Sequencial, Seleção (`if/else`, `switch`) e Repetição (`for`, `while`, `do-while`).",
        "Tradutores & Execução: (1) Montador (Assembler) traduz código Assembly diretamente para código objeto de máquina; (2) Compilador analisa léxica, sintática e semanticamente o código-fonte de alto nível e gera código de máquina/objeto ou bytecode; (3) Ligador (Linker) combina módulos objeto e bibliotecas (estáticas ou dinâmicas) resolvendo referências de símbolos para produzir o executável final; (4) Interpretador lê e executa instruções diretamente (ou sobre bytecode em VM) sem gerar binário nativo prévio.",
        "Qualidade & Análise Estática (SonarQube): analisa AST/fluxos sem executar o código, classificando Bugs (confiabilidade), Vulnerabilities (segurança), Security Hotspots (pontos que exigem revisão humana), Code Smells (manutenibilidade), dívida técnica e duplicação, aplicando Quality Gates no CI/CD."
      ],
      "cebraspeTraps": [
        "INVERTIDA DE BANCA: 'Na Programação Orientada a Objetos, a sobrecarga de métodos (overloading) ocorre quando uma subclasse redefine um método herdado com exatamente a mesma assinatura para alteração dinâmica em tempo de execução.' -> ERRADO! Isso é SOBRESCRITA (overriding / polimorfismo dinâmico); sobrecarga (overloading) é ter múltiplos métodos com o mesmo nome e parâmetros diferentes na mesma classe (resolvida em compilação).",
        "INVERTIDA DE BANCA: 'O ligador (linker) é o tradutor responsável por converter mnemônicos Assembly em código de máquina antes da fase de análise léxica.' -> ERRADO! Quem traduz Assembly para código objeto é o MONTADOR (assembler); o ligador (linker) une arquivos objeto e bibliotecas resolvendo referências externas.",
        "INVERTIDA DE BANCA: 'Em APIs REST, o método HTTP POST é classificado pela especificação como idempotente, garantindo que múltiplas repetições produzam sempre o mesmo estado sem efeitos colaterais.' -> ERRADO! GET, PUT e DELETE são idempotentes; POST não é idempotente."
      ]
    },
    {
      "title": "3. Limitações, Ataques Comuns & Contramedidas",
      "summary": "Vulnerabilidades ligadas diretamente a formatos, linguagens e APIs.",
      "keyPoints": [
        "Parsers XML com DTD/Entidades Externas habilitadas -> XXE (XML External Entity) permitindo leitura de arquivos locais (`/etc/passwd`) ou SSRF. Contramedida: desabilitar DTDs externos no parser.",
        "GraphQL com introspecção aberta em produção e queries aninhadas infinitas -> enumeração de schema e DoS. Contramedida: desabilitar introspecção pública, limitar depth/cost e aplicar autorização por objeto nos resolvers.",
        "Gerenciamento manual de memória em C (`strcpy`, `gets`) -> Buffer Overflow. Contramedida: funções limitadas (`strncpy`/`snprintf`), ASLR, NX/DEP e stack canaries."
      ]
    }
  ]
};
