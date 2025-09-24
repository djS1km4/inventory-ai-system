import { useApp } from '../contexts/AppContext';
import enTranslations from '../locales/en.json';
import esTranslations from '../locales/es.json';
import frTranslations from '../locales/fr.json';

type TranslationKey = string;
type TranslationParams = Record<string, string | number>;

const translations = {
  en: enTranslations,
  es: esTranslations,
  fr: frTranslations,
};

export const useTranslation = () => {
  const { settings } = useApp();
  const currentLanguage = settings.language as keyof typeof translations;

  const t = (key: TranslationKey, params?: TranslationParams): string => {
    const keys = key.split('.');
    let translation: any = translations[currentLanguage] || translations.en;

    // Navigate through nested keys
    for (const k of keys) {
      if (translation && typeof translation === 'object' && k in translation) {
        translation = translation[k];
      } else {
        // Fallback to English if key not found
        translation = translations.en;
        for (const fallbackKey of keys) {
          if (translation && typeof translation === 'object' && fallbackKey in translation) {
            translation = translation[fallbackKey];
          } else {
            return key; // Return the key itself if not found
          }
        }
        break;
      }
    }

    if (typeof translation !== 'string') {
      return key; // Return the key itself if not a string
    }

    // Replace parameters in the translation
    if (params) {
      return Object.entries(params).reduce((str, [paramKey, paramValue]) => {
        return str.replace(new RegExp(`{{${paramKey}}}`, 'g'), String(paramValue));
      }, translation);
    }

    return translation;
  };

  const changeLanguage = (language: string) => {
    // This will be handled by the AppContext
    console.log('Language change requested:', language);
  };

  return {
    t,
    changeLanguage,
    currentLanguage,
    availableLanguages: Object.keys(translations),
  };
};