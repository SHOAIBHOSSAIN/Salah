const BENGALI_TRANSLATION_URL =
  'https://quran-json.risanb.com/translations/bn-rwwad/chapters/';

type TranslationVerse = {
  id?: number;
  translation?: string;
};

type TranslationChapter = {
  verses?: TranslationVerse[];
};

/** Loads Rowwad's Bengali meaning and indexes it by ayah number. */
export async function fetchBengaliTranslation(
  surahId: number,
): Promise<Record<number, string>> {
  const response = await fetch(`${BENGALI_TRANSLATION_URL}${surahId}.json`);
  if (!response.ok) {
    throw new Error('Unable to fetch Bengali translation');
  }

  const data = (await response.json()) as TranslationChapter;
  if (!Array.isArray(data.verses)) {
    throw new Error('Invalid Bengali translation data');
  }

  return data.verses.reduce<Record<number, string>>((translations, verse) => {
    if (
      Number.isInteger(verse.id) &&
      typeof verse.translation === 'string' &&
      verse.translation.trim().length > 0
    ) {
      translations[verse.id as number] = verse.translation.trim();
    }
    return translations;
  }, {});
}
