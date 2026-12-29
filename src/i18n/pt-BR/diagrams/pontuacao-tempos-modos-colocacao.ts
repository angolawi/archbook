import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Pontuação',
      title: '1. Vírgula Proibida × Obrigatória, Ponto e Vírgula e Dois-Pontos',
      summary: [
        'Regra de ouro: NÃO se separa por vírgula única o sujeito do verbo nem o verbo do seu complemento.',
        'Vírgula é obrigatória para isolar vocativo, aposto explicativo, adjunto adverbial deslocado longo e orações intercaladas.'
      ]
    },
    2: {
      shortLabel: 'Tempos & Modos',
      title: '2. Valores dos Tempos e Modos Verbais e Correlação Verbal',
      summary: [
        'Indicativo expressa certeza/fato; Subjuntivo expressa hipótese, dúvida ou desejo; Imperativo expressa ordem ou pedido.',
        'Correlação verbal exige harmonia entre tempos (ex.: pretérito imperfeito do subjuntivo + futuro do pretérito: "Se revisasse, evitaria").'
      ]
    },
    3: {
      shortLabel: 'Colocação',
      title: '3. Colocação dos Pronomes Átonos: Próclise, Mesóclise e Ênclise',
      summary: [
        'Próclise (antes do verbo) é atraída por palavras negativas, advérbios sem vírgula, pronomes relativos/indefinidos e conjunções subordinativas.',
        'Não se inicia frase com pronome átono; no futuro do presente/pretérito sem atrativo, usa-se mesóclise ("far-se-á").'
      ]
    },
    4: {
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Próclise vs Ênclise com Palavra Atrativa e Vírgula',
      summary: [
        'Alterne a presença de palavra atrativa e de vírgula após o adjunto adverbial para ver como a norma culta define a colocação.'
      ]
    }
  }
};
