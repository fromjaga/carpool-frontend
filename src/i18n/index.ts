import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import { safeStorage } from '@/lib/safeStorage';

import en from './locales/en.json';
import mn from './locales/mn.json';

export const SUPPORTED_LANGUAGES = ['mn', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

const LANGUAGE_KEY = 'zamdaa-language';

// Үндсэн хэл үргэлж монгол — төхөөрөмж, хөтчийн хэлээс үл хамаарна.
// Хэрэглэгч профайлаас англи руу шилжүүлбэл тэр сонголтыг хадгална.
const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: { mn: { translation: mn }, en: { translation: en } },
  lng: 'mn',
  fallbackLng: 'mn',
  interpolation: { escapeValue: false },
});

void (async () => {
  const saved = await safeStorage.getItem(LANGUAGE_KEY);
  if (saved === 'en') await i18n.changeLanguage('en');
})();

export async function setLanguage(language: Language): Promise<void> {
  await i18n.changeLanguage(language);
  await safeStorage.setItem(LANGUAGE_KEY, language);
}

export default i18n;
