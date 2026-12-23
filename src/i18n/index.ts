import { getLocales } from 'expo-localization';
import { createInstance } from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import mn from './locales/mn.json';

export const SUPPORTED_LANGUAGES = ['mn', 'en'] as const;
export type Language = (typeof SUPPORTED_LANGUAGES)[number];

const deviceLanguage = getLocales()[0]?.languageCode;
const initialLanguage: Language = deviceLanguage === 'en' ? 'en' : 'mn';

const i18n = createInstance();

void i18n.use(initReactI18next).init({
  resources: { mn: { translation: mn }, en: { translation: en } },
  lng: initialLanguage,
  fallbackLng: 'mn',
  interpolation: { escapeValue: false },
});

export default i18n;
