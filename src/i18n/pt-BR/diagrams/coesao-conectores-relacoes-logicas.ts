import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Referenciação',
      title: '1. Coesão Referencial: Anáfora, Catáfora, Dêixis e Elipse',
      summary: [
        'Anáfora retoma termo já citado (esse, o qual, ele, elipse); Catáfora antecipa termo posterior (este, o seguinte).',
        'A troca inadequada de referente gera ambiguidade — falha clássica cobrada em reescrita na FGV.'
      ]
    },
    2: {
      shortLabel: 'Causa × Expl.',
      title: '2. Causa × Explicação e Consequência × Conclusão',
      summary: [
        'Causa indica o motivo real anterior ao fato (Já que choveu, a rua molhou); Explicação justifica a fala/ordem (Feche a janela, pois está chovendo).',
        'Consequência decorre fisicamente da causa (tão... que); Conclusão deduz logicamente (Penso, logo existo).'
      ]
    },
    3: {
      shortLabel: 'Concessão × Adv.',
      title: '3. Oposição: Adversidade (Coordenação) × Concessão (Subordinação)',
      summary: [
        'Adversidade (mas, porém, contudo) coordena orações e destaca o segundo argumento (modo indicativo).',
        'Concessão (embora, conquanto, ainda que) subordina o obstáculo e exige modo subjuntivo, mantendo ênfase na oração principal.'
      ]
    },
    4: {
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Comutação de Conectores e Efeito no Modo Verbal',
      summary: [
        'Alterne entre Subordinação vs Coordenação e Oposição vs Causalidade para observar a mudança no conector, modo verbal e ênfase.'
      ]
    }
  }
};
