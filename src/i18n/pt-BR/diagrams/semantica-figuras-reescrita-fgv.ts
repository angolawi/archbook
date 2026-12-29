import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Semântica',
      title: '1. Denotação × Conotação, Polissemia, Homonímia e Paronímia',
      summary: [
        'Denotação é o sentido próprio/referencial; Conotação é o sentido figurado/associativo (Othon M. Garcia, 2. Voc., Cap. I, 1.4).',
        'Polissemia é a pluralidade de sentidos da mesma palavra conforme o contexto; homônimos coincidem na forma e parônimos são parecidos (ratificar × retificar).'
      ]
    },
    2: {
      shortLabel: 'Figuras & Vícios',
      title: '2. Figuras de Linguagem/Sintaxe e Vícios de Linguagem',
      summary: [
        'Figuras comuns na FGV: metáfora, metonímia, antítese, paradoxo, ironia, eufemismo, elipse, zeugma e silepse.',
        'Vícios comprometem a clareza: ambiguidade (anfibologia), pleonasmo vicioso ("subir para cima"), cacofonia e prolixidade.'
      ]
    },
    3: {
      shortLabel: 'Reescrita FGV',
      title: '3. Reescrita de Frases e Níveis de Formalidade',
      summary: [
        'Para manter o sentido na reescrita FGV: (1) preserve a tese e os nexos lógicos; (2) mantenha a correção gramatical; (3) evite alterar o tempo verbal ou o sujeito sem equivalência.',
        'Adequar o registro formal significa evitar coloquialismos em textos oficiais e evitar prolixidade artificial.'
      ]
    },
    4: {
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Denotação × Conotação (Metáfora vs Metonímia)',
      summary: [
        'Alterne entre sentido literal e figurado para distinguir denotação, metáfora e metonímia.'
      ]
    }
  }
};
