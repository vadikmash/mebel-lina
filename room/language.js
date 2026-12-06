export function selectLanguage(preferences) {
  for (const tag of preferences) {
    const language = tag.toLowerCase().split('-')[0];
    if (language === 'en' || language === 'ru') return language;
  }
  return 'en';
}

const browser = globalThis.navigator;
export const language = selectLanguage(browser?.languages?.length ? browser.languages : [browser?.language ?? 'en']);
export const locale = language === 'ru' ? 'ru-BY' : 'en-US';
export const localize = (english, russian) => language === 'ru' ? russian : english;
