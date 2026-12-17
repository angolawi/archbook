import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  sandbox: {
    hint: 'Ajuste DAU, ações/dia, multiplicador de pico e tamanho de payload para dimensionar pods, RAM do Redis e disco em 5 anos.',
    controls: {
      dauMillions: { label: 'DAU', unit: 'M' },
      actionsPerDay: { label: 'Reqs / Usuário / Dia', unit: 'reqs' },
      peakMultiplier: { label: 'Fator de Pico', unit: '×' },
      payloadKb: { label: 'Payload da Linha', unit: 'KB' }
    },
    metricLabels: {
      avg: 'QPS MÉDIO',
      peak: 'QPS DE PICO',
      pods: 'PODS DE API',
      ram: 'RAM DO CACHE',
      disk: 'DISCO (5 ANOS)'
    },
    textMap: {
      Users: 'Usuários',
      'Edge LB': 'LB de Borda',
      'API\nPods': 'Pods\nde API',
      ' peak QPS': ' QPS pico',
      'Redis\nCluster': 'Cluster\nRedis',
      '(5y, 3×)': '(5a, 3×)'
    }
  },
  steps: {
    1: {
      shortLabel: 'Por que estimar?',
      title: 'Chutar “precisamos de sharding” sem fazer contas',
      summary: [
        'Propor 16 shards de banco quando todo o dataset de 5 anos cabe em 80 GB de SSD é um alerta clássico em entrevistas de system design.',
        'Dois minutos de contas arredondadas em potências de 10 mostram na hora se o Postgres cabe em uma máquina ou precisa de particionamento.'
      ],
      callout: {
        label: 'Objetivo da conta de padaria',
        text: 'Você não precisa de decimais exatas — acertar a ordem de grandeza (10×) já define a arquitetura certa.'
      },
      metrics: {
        avg: { label: 'DAU', value: '10M' },
        peak: { label: 'QPS DE PICO', value: '?' },
        disk: { label: 'DISCO 5 ANOS', value: '?' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '10M DAU' },
        app: { label: 'Camada API', badge: 'quantos pods?' },
        db: { label: 'Banco de\nDados', badge: 'único ou sharded?' }
      }
    },
    2: {
      shortLabel: 'Potências de 10',
      title: 'Memorize 5 números-âncora para contas instantâneas',
      summary: [
        'Arredonde 86.400 segundos/dia para 10⁵ (100.000) e guarde potências de 10 na ponta da língua: 10⁶ = 1M (MB), 10⁹ = 1B (GB), 10¹² = 1T (TB).',
        'Com esses atalhos, dividir o tráfego diário por 10⁵ acontece de cabeça em dois segundos.'
      ],
      callout: {
        label: 'Regra de arredondamento',
        text: '86.400 ≈ 10⁵ tem erro de só ~15% — totalmente aceitável quando você aplica uma margem de pico de 3×.'
      },
      metrics: {
        avg: { label: 'SEGUNDOS / DIA', value: '≈ 10⁵' },
        peak: { label: '1M × 1 KB', value: '1 GB' },
        disk: { label: '1B × 1 KB', value: '1 TB' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '10M DAU' },
        app: { label: 'Camada API' },
        db: { label: 'Banco de\nDados' },
        anchors: {
          label: 'Atalhos Mentais',
          cardLines: [
            '1 dia ≈ 10⁵ seg (86.400)',
            '10⁶ req × 1 KB = 1 GB',
            '10⁹ req × 1 KB = 1 TB',
            '1 ano ≈ 365 d (5 a ≈ 2.000 d)'
          ]
        }
      }
    },
    3: {
      shortLabel: 'QPS médio',
      title: 'Passo 1: Converta DAU em QPS médio',
      summary: [
        'Suponha 10M de usuários ativos diários fazendo 20 chamadas de API por dia = 200M (2 × 10⁸) requisições/dia.',
        'Dividir 2 × 10⁸ por 10⁵ segundos/dia dá cerca de 2.000 QPS médios (exato: 2.315 QPS).'
      ],
      changes: [
        '200M req/dia ÷ 10⁵ ≈ 2.000 QPS médio'
      ],
      metrics: {
        avg: { label: 'REQS / DIA', value: '200M' },
        peak: { label: 'QPS MÉDIO', value: '~2.300 / s' },
        disk: { label: 'QPS ESCRITA (10%)', value: '~230 / s' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '10M × 20/dia' },
        lb: { label: 'LB de Borda', bottomPill: '2.300 QPS médio' },
        app: { label: 'Camada API' },
        db: { label: 'Postgres' }
      }
    },
    4: {
      shortLabel: 'QPS de pico',
      title: 'Passo 2: Multiplique pelo fator de pico (3× diurno)',
      summary: [
        'Usuários não chegam uniformemente ao longo das 24 horas; o pico noturno costuma ser 2×–3× a média (e até 10× em eventos).',
        'Multiplicar 2.300 QPS médios por 3× resulta em ~7.000 QPS de pico — o número que define a quantidade de pods e load balancers.'
      ],
      changes: [
        '2.300 QPS médio × pico 3× ≈ 7.000 QPS de pico',
        '4 pods de API (2k QPS/pod a 65% de folga)'
      ],
      metrics: {
        avg: { label: 'QPS MÉDIO', value: '2.300 / s' },
        peak: { label: 'QPS PICO (3×)', value: '7.000 / s' },
        pods: { label: 'PODS DE API', value: '4 pods' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: 'pico 3× à noite' },
        lb: { label: 'LB de Borda', bottomPill: '7.000 QPS pico' },
        app: { label: '4 Pods\nde API' },
        db: { label: 'Postgres' }
      }
    },
    5: {
      shortLabel: 'Largura de banda',
      title: 'Passo 3: Verifique a largura de banda (MB/s e Gbps)',
      summary: [
        'A 7.000 QPS de pico com respostas JSON de 2 KB, a saída é de 14 MB/s (~112 Mbps) — folgado para uma única interface de 10 Gbps.',
        'Se fossem imagens de 2 MB, a saída saltaria 1.000× para 14 GB/s (112 Gbps) — provando na hora a necessidade de CDN + S3.'
      ],
      callout: {
        label: 'Atenção a payloads de mídia',
        text: 'APIs de texto/JSON raramente saturam placas de rede; imagens, PDFs e vídeos quase sempre exigem offload via S3 + CDN.'
      },
      metrics: {
        avg: { label: 'JSON 2 KB', value: '112 Mbps' },
        peak: { label: 'MÍDIA 2 MB', value: '112 Gbps!' },
        pods: { label: 'LIMITE NIC', value: '10 Gbps' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '7k req/s' },
        lb: { label: 'LB de Borda', badge: '112 Mbps OK' },
        app: { label: '4 Pods\nde API' },
        db: { label: 'Postgres' }
      }
    },
    6: {
      shortLabel: 'RAM do cache',
      title: 'Passo 4: Dimensione a RAM do Redis para os 20% quentes',
      summary: [
        'Você raramente guarda 5 anos de histórico em RAM — aplique a regra 80/20 e dimensione o Redis para 20% dos registros ativos diários mais ~1,5× de overhead.',
        '20M de linhas quentes × 2 KB ≈ 40 GB brutos (~60 GB com overhead), cabendo com folga em um par primário + réplica r6g.2xlarge.'
      ],
      changes: [
        'Cluster Redis dimensionado em ~60 GB RAM (20% quentes)'
      ],
      metrics: {
        avg: { label: 'CHAVES QUENTES', value: '20% diárias' },
        ram: { label: 'RAM DO REDIS', value: '~60 GB' },
        pods: { label: 'OVERHEAD', value: '1,5× margem' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '10M DAU' },
        lb: { label: 'LB de Borda' },
        app: { label: '4 Pods\nde API' },
        cache: { label: 'Redis', badge: '60 GB RAM' },
        db: { label: 'Postgres' }
      }
    },
    7: {
      shortLabel: 'Disco em 5 anos',
      title: 'Passo 5: Estime disco de 5 anos + replicação',
      summary: [
        '20M de novas escritas/dia × 2 KB = 40 GB/dia ≈ 14,6 TB/ano ≈ 73 TB em 5 anos — ou ~220 TB brutos com 3× de replicação e índices.',
        'Como um único nó Postgres comporta confortavelmente ~5–15 TB antes de vacuums e backups doerem, 73 TB provam a necessidade de sharding ou arquivamento frio!'
      ],
      callout: {
        label: 'Decisão destravada',
        text: 'Abaixo de ~5 TB em 5 anos? Mantenha um único Postgres primário + réplicas. Acima de ~20 TB? Planeje particionamento ou arquivamento frio no S3.'
      },
      changes: [
        'Dados de 5 anos (~73 TB × 3 réplicas) → arquivar ou shardear'
      ],
      metrics: {
        avg: { label: 'ESCRITAS / DIA', value: '40 GB/dia' },
        disk: { label: 'LÓGICO 5 ANOS', value: '73 TB' },
        ram: { label: 'COM 3× RÉPL.', value: '220 TB' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '20M escritas/dia' },
        app: { label: '4 Pods\nde API' },
        db: { label: 'Shards\nPostgres', badge: '220 TB (5a, 3×)' },
        'disk-card': {
          label: 'Conta de Disco (5 Anos)',
          cardLines: [
            '20M/d × 2 KB = 40 GB/dia',
            '40 GB × 1.825 d ≈ 73 TB',
            '× 3 réplicas ≈ 220 TB'
          ]
        }
      }
    },
    8: {
      shortLabel: 'Limites reais',
      title: 'Valide contra limites reais de um único nó',
      summary: [
        'Ancore suas estimativas em hardware moderno: um nó Postgres NVMe faz ~10k–30k leituras simples/s; um nó Redis faz ~100k ops/s; um broker Kafka sustenta centenas de MB/s.',
        'Comparar seus números aos tetos de um único nó evita inventar clusters distribuídos sem necessidade.'
      ],
      metrics: {
        avg: { label: '1 NÓ REDIS', value: '~100k ops/s' },
        peak: { label: '1 POSTGRES', value: '~10k+ QPS' },
        disk: { label: '1 NÓ KAFKA', value: '300+ MB/s' }
      },
      nodes: {
        app: { label: '1 Pod JVM', badge: '2k–5k QPS' },
        cache: { label: '1 Redis', badge: '100k ops/s' },
        db: { label: '1 Postgres', badge: '10k+ QPS' },
        'lat-card': {
          label: 'Referência de Latência',
          cardLines: [
            'Acesso à RAM:       ~100 ns',
            'Redis (mesma AZ):   ~0,5 ms',
            'Leitura SSD NVMe:   ~0,1 ms',
            'Intercontinental:   ~150 ms'
          ]
        }
      }
    },
    9: {
      shortLabel: 'Calculadora',
      title: 'Pratique: calculadora interativa de capacidade e disco',
      summary: [
        'Deslize acima DAU, requisições por usuário, fator de pico e tamanho de linha para recalcular ao vivo pods de API, RAM do Redis, banda e disco replicado em 5 anos.',
        'Repare como um salto de 5× no payload ou no fator de pico desloca o gargalo de computação para armazenamento ou rede.'
      ],
      callout: {
        label: 'Resumo',
        text: 'DAU → QPS Médio (÷10⁵) → QPS Pico (×3–10) → Banda e Pods → RAM de Cache Quente (20%) → Disco 5 Anos (×3 réplicas).'
      },
      metrics: {
        avg: { label: 'QPS MÉDIO', value: '2.315' },
        peak: { label: 'QPS DE PICO', value: '6.945' },
        pods: { label: 'PODS DE API', value: '4 pods' },
        ram: { label: 'RAM DO CACHE', value: '95 GB' },
        disk: { label: 'DISCO (5 ANOS)', value: '209 TB' }
      },
      nodes: {
        users: { label: 'Usuários', bottomPill: '10M DAU' },
        lb: { label: 'LB de Borda', bottomPill: '111 Mbps' },
        app: { label: '4 Pods\nde API', badge: '6.945 QPS pico' },
        cache: { label: 'Cluster\nRedis', badge: '95 GB RAM' },
        db: { label: 'Postgres', badge: '209 TB (5a, 3×)' }
      }
    }
  }
};
