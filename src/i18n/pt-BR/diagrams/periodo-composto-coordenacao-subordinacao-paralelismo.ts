import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Coord. × Subord.',
      title: '1. Coordenação (Encadeamento) × Subordinação (Hierarquia)',
      summary: [
        'Na coordenação, as orações têm autonomia sintática (assindéticas ou sindéticas: aditiva, adversativa, alternativa, conclusiva, explicativa).',
        'Na subordinação, uma oração exerce função sintática de termo de outra (substantiva, adjetiva ou adverbial).'
      ]
    },
    2: {
      shortLabel: 'Adjetivas',
      title: '2. Subordinadas Substantivas e Adjetivas (Restritiva × Explicativa)',
      summary: [
        'Substantivas equivalem a um substantivo (sujeito, OD, OI, CN, predicativo, aposto), introduzidas por conjunção integrante (que/se).',
        'Adjetivas são introduzidas por pronome relativo: SEM vírgula restringem parte do conjunto; COM vírgulas explicam todo o conjunto.'
      ]
    },
    3: {
      shortLabel: 'Reduzidas & Paral.',
      title: '3. Orações Reduzidas e Paralelismo Sintático-Semântico',
      summary: [
        'Reduzidas usam infinitivo, gerúndio ou particípio sem conector; em reescritas FGV, desdobram-se em desenvolvidas mantendo o valor lógico.',
        'Paralelismo exige simetria gramatical entre termos coordenados ("não só X, mas também Y" com mesma classe/estrutura).'
      ]
    },
    4: {
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Efeito das Vírgulas na Oração Adjetiva',
      summary: [
        'Alterne entre oração adjetiva restritiva e explicativa para visualizar a mudança semântica cobrada pela FGV.'
      ]
    }
  }
};
