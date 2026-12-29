import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Tipos & Gêneros',
      title: '1. Tipologia Textual × Gêneros Textuais',
      summary: [
        'Tipos textuais são sequências estruturais limitadas: narração, descrição, dissertação (expositiva ou argumentativa) e injunção.',
        'Gêneros são realizações concretas com função social: notícia, editorial, artigo de opinião, crônica, relatório técnico e edital.'
      ]
    },
    2: {
      shortLabel: 'Lógica & Provas',
      title: '2. Eficácia, Dedução, Indução e Consistência dos Argumentos',
      summary: [
        'Othon M. Garcia (4. Com., Cap. I): dedução parte de premissa geral para conclusão particular (silogismo / entimema); indução generaliza a partir de fatos/indícios observados.',
        'Argumentos consistentes apoiam-se em fatos verificáveis, dados estatísticos, exemplos e testemunho autorizado.'
      ]
    },
    3: {
      shortLabel: 'Falácias & FGV',
      title: '3. Falácias Argumentativas e Armadilhas de Interpretação FGV',
      summary: [
        'Falácias clássicas (Othon M. Garcia, 4. Com., Cap. II): falsa causa (post hoc), generalização excessiva, petição de princípio, falso dilema, ad hominem e falsa analogia.',
        'Na FGV, erros de interpretação ocorrem por extrapolação (ir além do texto), redução (restringir o escopo) ou contradição.'
      ]
    },
    4: {
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Validade de Raciocínio Dedutivo e Indutivo',
      summary: [
        'Alterne entre método dedutivo/indutivo e validade lógica para observar a diferença entre argumento consistente e falácia.'
      ]
    }
  }
};
