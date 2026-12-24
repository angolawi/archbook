import type { Difficulty } from '@/data/curriculum';
import type { GlossaryTerm } from '@/data/glossary';
import type { PacketKind, StepBadge } from '@/engine/types';
import type { Locale } from '@/lib/storage';

export interface UiStrings {
  skipToContent: string;
  nav: {
    home: string;
    learn: string;
    glossary: string;
    review: string;
    searchPlaceholder: string;
    openMenu: string;
    closeMenu: string;
  };
  sidebar: {
    title: string;
    lessonsCount: (n: number) => string;
    soon: string;
    progress: string;
    liveSuffix: (done: number, live: number) => string;
  };
  home: {
    eyebrow: string;
    headline: string;
    subhead: string;
    startBtn: string;
    continueBtn: (title: string, step: number) => string;
    dueBadge: (n: number) => string;
    completedLabel: string;
    liveCount: (n: number) => string;
    reviewDueLabel: string;
    cardsUnit: string;
    backupTitle: string;
    exportBtn: string;
    importBtn: string;
    exportedMsg: (date: string) => string;
    importedMsg: string;
    readErrMsg: string;
    pathHeading: (modules: number, lessons: number) => string;
    pathSummary: (live: number) => string;
    comingSoon: string;
    stepsCount: (n: number) => string;
    stepsVisited: (done: number, total: number) => string;
  };
  lesson: {
    lessonOf: (order: number) => string;
    stepsTag: (n: number) => string;
    stepCounter: (curr: number, total: number) => string;
    whatChanged: string;
    back: string;
    next: string;
    nextWithLabel: (label: string) => string;
    nextLesson: (title: string) => string;
    backToPath: string;
    lessonComplete: string;
    keyboardHint: string;
    youllLearn: string;
    inThisLesson: string;
    stepOf: (curr: number, total: number) => string;
    prevLesson: string;
    nextLessonHeading: string;
    comingSoonTag: string;
    afterDiagramHeading: string;
    collapsedHint: string;
    comingSoonBadge: string;
    plannedSyllabus: (steps: number, difficulty: string) => string;
    studyLiveCta: string;
    allModules: string;
  };
  stage: {
    play: string;
    replay: string;
    pause: string;
    resume: string;
    expand: string;
    exitExpand: string;
    reducedMotion: string;
    playWithSystem: string;
    reset: string;
  };
  post: {
    tradeoffsTitle: string;
    tradeoffsBadge: (t: number, f: number) => string;
    approach: string;
    strengths: string;
    weaknesses: string;
    bestFor: string;
    failureModesHeading: string;
    symptom: string;
    mitigation: string;
    copyCode: string;
    copied: string;
    quizTitle: string;
    quizMastered: (done: number, total: number) => string;
    quizSrsNoteBefore: string;
    quizSrsLink: string;
    quizSrsNoteAfter: string;
    quizCorrectPrefix: string;
    quizWrongPrefix: string;
    interviewTitle: string;
    interviewBadge: (q: number, l: number) => string;
    showAnswer: string;
    hideAnswer: string;
    furtherReading: string;
    notesTitle: string;
    notesSaved: string;
    notesEmpty: string;
    notesHint: string;
    notesSavedBadge: string;
    notesPlaceholder: string;
  };
  search: {
    placeholder: string;
    noResults: (q: string) => string;
    continueBadge: string;
    continueAt: (step: number, total: number) => string;
    comingSoon: string;
    glossaryPrefix: string;
    footerKeys: string;
    footerCounts: (lessons: number, terms: number) => string;
  };
  glossary: {
    eyebrow: string;
    headline: string;
    subtitle: string;
    filterPlaceholder: string;
    allCategory: string;
    noMatch: (q: string) => string;
    lessonPrefix: string;
    comingSoonSuffix: string;
  };
  review: {
    eyebrow: string;
    headline: string;
    dueNow: string;
    tracked: string;
    fromLesson: string;
    repMeta: (reps: number, days: number) => string;
    explanation: string;
    recallPrompt: string;
    again: string;
    good: (days: number) => string;
    easy: (days: number) => string;
    sessionDone: string;
    noneDue: string;
    hasTrackedDesc: (n: number) => string;
    emptyDesc: string;
    openFirstLesson: string;
    backHome: string;
  };
  badges: Record<StepBadge, string>;
  difficulties: Record<Difficulty, string>;
  packets: Record<PacketKind, string>;
  glossaryCategories: Record<GlossaryTerm['category'], string>;
}

export const UI_STRINGS: Record<Locale, UiStrings> = {
  en: {
    skipToContent: 'Skip to main content',
    nav: {
      home: 'Home',
      learn: 'Learn',
      glossary: 'Glossary',
      review: 'Review',
      searchPlaceholder: 'Search lessons & terms…',
      openMenu: 'Open chapter tree',
      closeMenu: 'Close chapter tree'
    },
    sidebar: {
      title: 'Curriculum',
      lessonsCount: (n) => `${n} lessons`,
      soon: 'Soon',
      progress: 'Progress',
      liveSuffix: (done, live) => `${done} / ${live} live`
    },
    home: {
      eyebrow: 'Interactive Architecture Fieldbook',
      headline: 'Learn system architecture by watching it break — and fixing it.',
      subhead:
        'Step-by-step 2.5D isometric simulations, live metrics, and production Java/Spring Boot, Kafka, Redis, and Camunda/Zeebe patterns built for system design mastery.',
      startBtn: 'Start: Load Balancing',
      continueBtn: (title, step) => `Continue: ${title} (Step ${step})`,
      dueBadge: (n) => `${n} due`,
      completedLabel: 'Completed',
      liveCount: (n) => ` / ${n} live`,
      reviewDueLabel: 'Review due',
      cardsUnit: ' cards',
      backupTitle: 'Local data backup (JSON)',
      exportBtn: 'Export',
      importBtn: 'Import',
      exportedMsg: (date) => `Exported archbook-backup-${date}.json`,
      importedMsg: 'Progress, quiz history, and notes imported and merged.',
      readErrMsg: 'Could not read the selected file.',
      pathHeading: (m, l) => `Learning path · ${m} modules · ${l} lessons`,
      pathSummary: (live) => `${live} interactive lessons live · EN + PT-BR · 100% curriculum complete`,
      comingSoon: 'Coming soon',
      stepsCount: (n) => `${n} steps`,
      stepsVisited: (done, total) => `${done}/${total} steps`
    },
    lesson: {
      lessonOf: (order) => `Lesson ${order}`,
      stepsTag: (n) => `${n} steps`,
      stepCounter: (c, t) => `STEP ${c} / ${t}`,
      whatChanged: 'What changed',
      back: 'Back',
      next: 'Next',
      nextWithLabel: (label) => `Next: ${label}`,
      nextLesson: (title) => `Next: ${title}`,
      backToPath: 'Back to path',
      lessonComplete: 'Lesson complete ✓',
      keyboardHint: 'Use ← / → arrow keys to step · Space to pause',
      youllLearn: 'You’ll learn',
      inThisLesson: 'In this lesson',
      stepOf: (c, t) => `Step ${c} of ${t}`,
      prevLesson: 'Previous lesson',
      nextLessonHeading: 'Next lesson',
      comingSoonTag: '· Coming soon',
      afterDiagramHeading: 'After the diagram — expand when ready',
      collapsedHint: 'Collapsed by default',
      comingSoonBadge: 'Coming soon',
      plannedSyllabus: (steps, diff) => `Planned interactive syllabus (${steps} steps · ${diff})`,
      studyLiveCta: 'Study Load Balancing now',
      allModules: 'All modules'
    },
    stage: {
      play: 'Play',
      replay: 'Replay',
      pause: 'Pause',
      resume: 'Play',
      expand: 'Expand diagram',
      exitExpand: 'Exit full screen',
      reducedMotion: 'Reduced motion active',
      playWithSystem: 'Play with the system',
      reset: 'Reset'
    },
    post: {
      tradeoffsTitle: 'Trade-offs & production failure modes',
      tradeoffsBadge: (t, f) => `${t} trade-offs · ${f} failures`,
      approach: 'Approach',
      strengths: 'Strengths',
      weaknesses: 'Weaknesses',
      bestFor: 'Best for',
      failureModesHeading: 'Production failure modes',
      symptom: 'Symptom:',
      mitigation: 'Mitigation:',
      copyCode: 'Copy code',
      copied: 'Copied',
      quizTitle: 'Knowledge check (Quiz)',
      quizMastered: (d, t) => `${d}/${t} mastered`,
      quizSrsNoteBefore: 'Missed questions are automatically queued in your ',
      quizSrsLink: 'Spaced Repetition Review',
      quizSrsNoteAfter: ' deck.',
      quizCorrectPrefix: 'Correct — ',
      quizWrongPrefix: 'Added to review queue — ',
      interviewTitle: 'Interview questions & further reading',
      interviewBadge: (q, l) => `${q} prompts · ${l} links`,
      showAnswer: 'Show strong-answer outline',
      hideAnswer: 'Hide strong-answer outline',
      furtherReading: 'Verified further reading',
      notesTitle: 'Your personal notes',
      notesSaved: 'Saved locally',
      notesEmpty: 'Empty',
      notesHint: 'Stored in localStorage and included in JSON export.',
      notesSavedBadge: 'Saved ✓',
      notesPlaceholder:
        'Jot down interview hooks, production incidents from your stack, or questions to revisit…'
    },
    search: {
      placeholder: 'Search lessons, architecture concepts, glossary…',
      noResults: (q) => `No lessons or glossary entries match “${q}”.`,
      continueBadge: 'Continue',
      continueAt: (s, t) => `Continue at step ${s} of ${t}`,
      comingSoon: 'Coming soon',
      glossaryPrefix: 'Glossary',
      footerKeys: '↑↓ navigate · ↵ open · esc close',
      footerCounts: (l, t) => `${l} lessons · ${t} glossary terms`
    },
    glossary: {
      eyebrow: 'Architecture Glossary',
      headline: 'Sharp definitions for system design interviews',
      subtitle: 'Filter by domain or search any term to jump straight to the matching interactive lesson.',
      filterPlaceholder: 'Filter terms (e.g., least connections, fencing token, outbox, p99)…',
      allCategory: 'All',
      noMatch: (q) => `No glossary entries match “${q}”.`,
      lessonPrefix: 'Lesson:',
      comingSoonSuffix: ' (Coming soon)'
    },
    review: {
      eyebrow: 'Spaced Repetition Review',
      headline: 'Turn missed quiz questions into long-term recall',
      dueNow: 'Due now',
      tracked: 'Tracked',
      fromLesson: 'From:',
      repMeta: (r, d) => `Rep #${r} · Interval ${d}d`,
      explanation: 'Explanation:',
      recallPrompt: 'How well did you recall this?',
      again: 'Again (Today)',
      good: (d) => `Good (${d}d)`,
      easy: (d) => `Easy (${d}d)`,
      sessionDone: 'Review session complete!',
      noneDue: 'No review cards due right now',
      hasTrackedDesc: (n) =>
        `You have ${n} tracked question(s) scheduled for future review. Any quiz question you miss inside a lesson will resurface here automatically.`,
      emptyDesc:
        'Take a quiz at the bottom of any lesson — any question you miss is automatically added here for spaced repetition.',
      openFirstLesson: 'Open Load Balancing',
      backHome: 'Back to Home'
    },
    badges: {
      PROBLEM: 'PROBLEM',
      SOLUTION: 'SOLUTION',
      TECHNIQUE: 'TECHNIQUE',
      'TRADE-OFF': 'TRADE-OFF',
      INSIGHT: 'INSIGHT',
      PLAYGROUND: 'PLAYGROUND',
      RECAP: 'RECAP'
    },
    difficulties: {
      Intermediate: 'Intermediate',
      Advanced: 'Advanced'
    },
    packets: {
      request: 'request',
      heavy: 'heavy request',
      response: 'response',
      health: 'health check',
      fail: 'failed request',
      'cache-hit': 'cache hit',
      'cache-miss': 'cache miss',
      event: 'event',
      compensate: 'compensation'
    },
    glossaryCategories: {
      'Foundations & Traffic': 'Foundations & Traffic',
      'Code Design': 'Code Design',
      'Data & Storage': 'Data & Storage',
      'Databases & Analytics': 'Databases & Analytics',
      'Distributed Systems': 'Distributed Systems',
      'Messaging & Events': 'Messaging & Events',
      Resilience: 'Resilience',
      Security: 'Security',
      'DevOps, DevSecOps & MLOps': 'DevOps, DevSecOps & MLOps',
      'Networking & Protocols': 'Redes & Protocolos'
    }
  },

  'pt-BR': {
    skipToContent: 'Pular para o conteúdo principal',
    nav: {
      home: 'Início',
      learn: 'Estudar',
      glossary: 'Glossário',
      review: 'Revisão',
      searchPlaceholder: 'Buscar lições e termos…',
      openMenu: 'Abrir trilha de capítulos',
      closeMenu: 'Fechar trilha de capítulos'
    },
    sidebar: {
      title: 'Currículo',
      lessonsCount: (n) => `${n} lições`,
      soon: 'Em breve',
      progress: 'Progresso',
      liveSuffix: (done, live) => `${done} / ${live} prontas`
    },
    home: {
      eyebrow: 'Caderno Interativo de Arquitetura',
      headline: 'Aprenda arquitetura vendo o sistema quebrar — e consertando.',
      subhead:
        'Simulações isométricas 2.5D passo a passo, métricas ao vivo e padrões de produção em Java/Spring Boot, Kafka, Redis e Camunda/Zeebe para entrevistas de system design.',
      startBtn: 'Começar: Load Balancing',
      continueBtn: (title, step) => `Continuar: ${title} (Passo ${step})`,
      dueBadge: (n) => `${n} pendente${n > 1 ? 's' : ''}`,
      completedLabel: 'Concluídas',
      liveCount: (n) => ` / ${n} prontas`,
      reviewDueLabel: 'Revisões hoje',
      cardsUnit: ' cards',
      backupTitle: 'Backup local (JSON)',
      exportBtn: 'Exportar',
      importBtn: 'Importar',
      exportedMsg: (date) => `Exportado archbook-backup-${date}.json`,
      importedMsg: 'Progresso, quizzes e anotações importados e mesclados.',
      readErrMsg: 'Não foi possível ler o arquivo selecionado.',
      pathHeading: (m, l) => `Trilha de estudo · ${m} módulos · ${l} lições`,
      pathSummary: (live) => `${live} lições interativas disponíveis · EN + PT-BR · 100% do currículo completo`,
      comingSoon: 'Em breve',
      stepsCount: (n) => `${n} passos`,
      stepsVisited: (done, total) => `${done}/${total} passos`
    },
    lesson: {
      lessonOf: (order) => `Lição ${order}`,
      stepsTag: (n) => `${n} passos`,
      stepCounter: (c, t) => `PASSO ${c} / ${t}`,
      whatChanged: 'O que mudou',
      back: 'Voltar',
      next: 'Próximo',
      nextWithLabel: (label) => `Próximo: ${label}`,
      nextLesson: (title) => `Próxima: ${title}`,
      backToPath: 'Voltar à trilha',
      lessonComplete: 'Lição concluída ✓',
      keyboardHint: 'Use as setas ← / → para navegar · Espaço para pausar',
      youllLearn: 'Você vai aprender',
      inThisLesson: 'Nesta lição',
      stepOf: (c, t) => `Passo ${c} de ${t}`,
      prevLesson: 'Lição anterior',
      nextLessonHeading: 'Próxima lição',
      comingSoonTag: '· Em breve',
      afterDiagramHeading: 'Depois do diagrama — expanda quando quiser',
      collapsedHint: 'Recolhido por padrão',
      comingSoonBadge: 'Em breve',
      plannedSyllabus: (steps, diff) => `Ementa interativa planejada (${steps} passos · ${diff})`,
      studyLiveCta: 'Estudar Load Balancing agora',
      allModules: 'Todos os módulos'
    },
    stage: {
      play: 'Simular',
      replay: 'Repetir',
      pause: 'Pausar',
      resume: 'Continuar',
      expand: 'Expandir diagrama',
      exitExpand: 'Sair da tela cheia',
      reducedMotion: 'Movimento reduzido ativo',
      playWithSystem: 'Brinque com o sistema',
      reset: 'Resetar'
    },
    post: {
      tradeoffsTitle: 'Trade-offs e modos de falha em produção',
      tradeoffsBadge: (t, f) => `${t} trade-offs · ${f} falhas`,
      approach: 'Abordagem',
      strengths: 'Pontos fortes',
      weaknesses: 'Pontos fracos',
      bestFor: 'Melhor para',
      failureModesHeading: 'Modos de falha em produção',
      symptom: 'Sintoma:',
      mitigation: 'Mitigação:',
      copyCode: 'Copiar código',
      copied: 'Copiado',
      quizTitle: 'Verificação de conhecimento (Quiz)',
      quizMastered: (d, t) => `${d}/${t} acertadas`,
      quizSrsNoteBefore: 'Questões erradas entram automaticamente na sua fila de ',
      quizSrsLink: 'Revisão Espaçada',
      quizSrsNoteAfter: '.',
      quizCorrectPrefix: 'Correto — ',
      quizWrongPrefix: 'Adicionada à revisão — ',
      interviewTitle: 'Perguntas de entrevista e leitura recomendada',
      interviewBadge: (q, l) => `${q} perguntas · ${l} links`,
      showAnswer: 'Ver roteiro de resposta forte',
      hideAnswer: 'Ocultar roteiro',
      furtherReading: 'Leitura complementar verificada',
      notesTitle: 'Suas anotações pessoais',
      notesSaved: 'Salvo localmente',
      notesEmpty: 'Vazio',
      notesHint: 'Salvo no localStorage e incluído no backup JSON.',
      notesSavedBadge: 'Salvo ✓',
      notesPlaceholder:
        'Anote ganchos de entrevista, incidentes reais da sua stack ou dúvidas para revisar…'
    },
    search: {
      placeholder: 'Buscar lições, conceitos de arquitetura, glossário…',
      noResults: (q) => `Nenhuma lição ou termo do glossário corresponde a “${q}”.`,
      continueBadge: 'Continuar',
      continueAt: (s, t) => `Continuar no passo ${s} de ${t}`,
      comingSoon: 'Em breve',
      glossaryPrefix: 'Glossário',
      footerKeys: '↑↓ navegar · ↵ abrir · esc fechar',
      footerCounts: (l, t) => `${l} lições · ${t} termos no glossário`
    },
    glossary: {
      eyebrow: 'Glossário de Arquitetura',
      headline: 'Definições diretas para entrevistas de system design',
      subtitle:
        'Filtre por área ou pesquise qualquer termo para ir direto à lição interativa correspondente.',
      filterPlaceholder: 'Filtrar termos (ex.: least connections, fencing token, outbox, p99)…',
      allCategory: 'Todos',
      noMatch: (q) => `Nenhum termo corresponde a “${q}”.`,
      lessonPrefix: 'Lição:',
      comingSoonSuffix: ' (Em breve)'
    },
    review: {
      eyebrow: 'Revisão Espaçada (SRS)',
      headline: 'Transforme erros do quiz em memória de longo prazo',
      dueNow: 'Para hoje',
      tracked: 'Na fila',
      fromLesson: 'Da lição:',
      repMeta: (r, d) => `Rep #${r} · Intervalo ${d}d`,
      explanation: 'Explicação:',
      recallPrompt: 'Quão bem você lembrou da resposta?',
      again: 'Repetir (Hoje)',
      good: (d) => `Bom (${d}d)`,
      easy: (d) => `Fácil (${d}d)`,
      sessionDone: 'Sessão de revisão concluída!',
      noneDue: 'Nenhum card para revisar agora',
      hasTrackedDesc: (n) =>
        `Você tem ${n} questão(ões) agendada(s) para revisões futuras. Qualquer erro nos quizzes das lições volta aqui automaticamente.`,
      emptyDesc:
        'Responda ao quiz no final de qualquer lição — as questões que você errar aparecem aqui automaticamente com repetição espaçada.',
      openFirstLesson: 'Abrir Load Balancing',
      backHome: 'Voltar ao Início'
    },
    badges: {
      PROBLEM: 'PROBLEMA',
      SOLUTION: 'SOLUÇÃO',
      TECHNIQUE: 'TÉCNICA',
      'TRADE-OFF': 'TRADE-OFF',
      INSIGHT: 'INSIGHT',
      PLAYGROUND: 'SANDBOX',
      RECAP: 'RESUMO'
    },
    difficulties: {
      Intermediate: 'Intermediário',
      Advanced: 'Avançado'
    },
    packets: {
      request: 'requisição',
      heavy: 'req. pesada',
      response: 'resposta',
      health: 'health check',
      fail: 'falha',
      'cache-hit': 'cache hit',
      'cache-miss': 'cache miss',
      event: 'evento',
      compensate: 'compensação'
    },
    glossaryCategories: {
      'Foundations & Traffic': 'Fundamentos & Tráfego',
      'Code Design': 'Design de Código',
      'Data & Storage': 'Dados & Armazenamento',
      'Databases & Analytics': 'Bancos de Dados & Analytics',
      'Distributed Systems': 'Sistemas Distribuídos',
      'Messaging & Events': 'Mensageria & Eventos',
      Resilience: 'Resiliência',
      Security: 'Segurança',
      'DevOps, DevSecOps & MLOps': 'DevOps, DevSecOps & MLOps',
      'Networking & Protocols': 'Redes & Protocolos'
    }
  }
};

export function getUiStrings(locale: Locale): UiStrings {
  return UI_STRINGS[locale] ?? UI_STRINGS.en;
}
