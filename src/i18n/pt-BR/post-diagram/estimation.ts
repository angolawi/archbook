import type { PostDiagramTranslation } from '@/i18n/types';

export const postDiagramPtBr: PostDiagramTranslation = {
  tradeoffs: [
    {
      approach: 'Estimativas Rápidas em Potências de 10 vs Aritmética Exata',
      strengths:
        'Mantém o ritmo da entrevista alto e revela gargalos reais (disco vs RAM vs QPS) em menos de 2 minutos.',
      weaknesses:
        'Desvio de arredondamento de 15–20% (ex.: 86.400 ≈ 10⁵), aceitável apenas quando combinado com multiplicadores de folga.',
      bestFor:
        'Dimensionamento inicial e decisões arquiteturais de entrada antes de detalhar schemas e protocolos.'
    },
    {
      approach: 'Primário Único Robusto + Arquivamento vs Sharding Precoce',
      strengths:
        'Manter dados quentes ativos abaixo de ~5 TB em um único primário preserva joins ACID e reduz o peso operacional.',
      weaknesses:
        'Exige rotinas de ciclo de vida e arquivamento (ex.: particionamento mensal enviando partições frias para o S3).',
      bestFor:
        'Sempre que o volume de 5 anos parece enorme por causa de histórico append-only raramente consultado após 90 dias.'
    }
  ],
  failureModes: [
    {
      name: 'Esquecer Overhead de Replicação e Índices',
      symptom:
        'Os dados lógicos somam 4 TB, o time provisiona um disco de 5 TB — e fica sem espaço no 6º mês por causa de índices B-Tree, logs WAL e 3× réplicas.',
      mitigation:
        'Multiplique o tamanho lógico do payload por ~1,5×–2× para índices/bloat e por ×3 para durabilidade multi-AZ.'
    },
    {
      name: 'Fazer Contas Que Nunca Se Conectam ao Design',
      symptom:
        'Gastar 10 minutos da entrevista calculando largura de banda com três casas decimais e nunca usar o número na arquitetura.',
      mitigation:
        'Declare uma consequência arquitetural explícita logo após cada cálculo (ex.: "40 GB de working set quente cabem em um único cluster Redis").'
    }
  ],
  codeExample: {
    title: 'Java 21 — Record Reutilizável de Estimativa de Capacidade para Revisões de Arquitetura',
    summary:
      'Encapsula contas rápidas de QPS, quantidade de pods, RAM do Redis e armazenamento em 5 anos em um Java record imutável e limpo.'
  },
  quiz: {
    'est-q1': {
      question:
        'Um serviço tem 50M de usuários ativos diários (DAU) e cada usuário faz 20 requisições/dia. Usando o atalho de 10⁵ seg/dia, qual é o QPS médio aproximado?',
      options: [
        '10.000 QPS (10⁹ requisições diárias ÷ 10⁵ segundos).',
        '1.000 QPS.',
        '100.000 QPS.',
        '500 QPS.'
      ],
      explanation:
        '50M × 20 = 1B (10⁹) requisições/dia. Dividindo por ~10⁵ segundos/dia obtém-se ~10.000 QPS médios (exato: 11.574 QPS).'
    },
    'est-q2': {
      question:
        'Um aplicativo de mensagens armazena 100M de mensagens/dia com média de 1 KB cada. Aproximadamente quanto armazenamento lógico ele acumula por ano (antes da replicação)?',
      options: [
        '~36,5 TB/ano (100 GB/dia × 365 dias).',
        '~365 GB/ano.',
        '~3,6 PB/ano.',
        '~3,6 TB/ano.'
      ],
      explanation:
        '100M × 1 KB = 100 GB/dia. Multiplicar por 365 dias dá 36.500 GB ≈ 36,5 TB/ano antes de replicação e índices.'
    },
    'est-q3': {
      question:
        'Você estima 5.000 QPS de pico com payloads JSON de 1 KB. Qual camada provavelmente precisará de design cuidadoso primeiro?',
      options: [
        'Contenção de escrita no banco / estratégia de cache — porque 5.000 × 1 KB dá apenas ~40 Mbps de banda de rede (trivial para uma placa de 10 Gbps).',
        'Saturação da placa de rede no load balancer de borda.',
        'Limites de resolução DNS.',
        'Memória do navegador do cliente.'
      ],
      explanation:
        '5.000 QPS × 1 KB = 5 MB/s = 40 Mbps — menos de 0,5% de um link de 10 Gbps. APIs JSON pequenas esbarram em I/O ou contenção de locks no banco muito antes da largura de banda.'
    }
  },
  interviewQuestions: [
    {
      prompt:
        'Quantos bytes ocupa uma linha típica no Postgres para um encurtador de URL ou lançamento de ledger, e por que o uso real em disco supera a soma bruta das colunas?',
      strongAnswerHint:
        'Considere o cabeçalho de tupla de 24 bytes do Postgres, padding de alinhamento, overhead de índices B-Tree (frequentemente 30–60% extras), bloat de tuplas mortas do MVCC entre vacuums e replicação 3×.'
    },
    {
      prompt:
        'Quando um entrevistador diz "pule contas profundas e siga em frente", quais dois números você ainda deve confirmar?',
      strongAnswerHint:
        'Sempre confirme o QPS de pico (leitura vs escrita) e o tamanho do dataset ativo (cabe em RAM/banco único vs exige sharding).'
    }
  ],
  furtherReadingNotes: [
    'Visualiza como latências de cache L1, RAM, SSD NVMe e rede entre datacenters evoluíram ao longo das décadas.',
    'Tabela de referência rápida com ordens de grandeza de latência de hardware, de nanossegundos a milissegundos.'
  ]
};
