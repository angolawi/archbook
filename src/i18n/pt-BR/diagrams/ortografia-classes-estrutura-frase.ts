import type { DiagramTranslationOverlay } from '@/i18n/types';

export const overlay: DiagramTranslationOverlay = {
  steps: {
    1: {
      shortLabel: 'Ortografia',
      title: '1. Acordo Ortográfico: Acentuação, Hífen e Porquês',
      summary: [
        'O Acordo Ortográfico vigente eliminou o acento de ditongos abertos em paroxítonas (ideia, assembleia) e de hiatos repetidos (creem, voo).',
        'No hífen: letras iguais separam (micro-ondas); vogais diferentes juntam (autoestima); vogal + r/s dobra a consoante (minissaia).'
      ]
    },
    2: {
      shortLabel: 'Classes',
      title: '2. Classes de Palavras: Variáveis × Invariáveis',
      summary: [
        'Variáveis (substantivo, adjetivo, artigo, numeral, pronome, verbo) flexionam; invariáveis (advérbio, preposição, conjunção, interjeição) não flexionam.',
        'A mesma palavra pode mudar de classe conforme o contexto (ex.: "meio" adjetivo variável vs "meio" advérbio invariável).'
      ]
    },
    3: {
      shortLabel: 'Sintaxe Simples',
      title: '3. Estrutura da Frase: Termos Essenciais, Integrantes e Acessórios',
      summary: [
        'Essenciais: Sujeito e Predicado. Integrantes: Complementos verbais (OD/OI), Complemento Nominal e Agente da Passiva.',
        'Acessórios: Adjunto Adnominal, Adjunto Adverbial e Aposto (além do Vocativo, termo independente).'
      ]
    },
    4: {
      shortLabel: 'Sandbox',
      title: '4. Sandbox: Regras de Hífen e Acordo Ortográfico',
      summary: [
        'Alterne entre letras iguais/diferentes no encontro de prefixo + radical para observar a regra vigente do hífen.'
      ]
    }
  }
};
