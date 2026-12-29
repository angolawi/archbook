import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Concordância',
      title: '1. Concordância Verbal e Nominal (SE Apassivador × Indeterminador)',
      summary: [
        'VTD + SE = partícula apassivadora: o termo sem preposição é sujeito paciente e o verbo concorda com ele ("Vendem-se casas").',
        'VTI/VI + SE = índice de indeterminação: com preposição ou sem objeto, o verbo fica obrigatoriamente na 3ª pessoa do singular ("Precisa-se de técnicos").'
      ]
    },
    2: {
      shortLabel: 'Regência',
      title: '2. Regência Verbal/Nominal e Uso de Preposição com Relativos',
      summary: [
        'Alguns verbos mudam de sentido conforme a regência: "assistir" (= ver -> VTI com "a"), "visar" (= ter por objetivo -> VTI com "a"), "aspirar" (= desejar -> VTI com "a").',
        'Se o verbo/nome exige preposição, ela deve anteceder o pronome relativo ("A norma a que obedecemos").'
      ]
    },
    3: {
      shortLabel: 'Crase',
      title: '3. Crase: Preposição "a" + Artigo "a" (ou "aquele")',
      summary: [
        'Ocorre crase quando o termo regente exige preposição "a" e o termo regido feminino aceita artigo "a(s)" (ou com demonstrativos "aquele/aquela/aquilo").',
        'Proibida antes de masculino, verbo, pronome indefinido/pessoal e "a" no singular + palavra no plural.'
      ]
    },
    4: {
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Concordância com o Pronome "SE"',
      summary: [
        'Alterne a presença de preposição e o número do termo seguinte para verificar se o verbo vai para o plural ou fica no singular.'
      ]
    }
  }
};
