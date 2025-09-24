import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

// Import translation files
import en from './locales/en.json';
import es from './locales/es.json';
import fr from './locales/fr.json';

const resources = {
  en: {
    translation: en
  },
  es: {
    translation: es
  },
  fr: {
    translation: fr
  }
};

i18n
  .use(initReactI18next) // passes i18n down to react-i18next
  .init({
    resources,
    lng: 'es', // default language
    fallbackLng: 'en', // fallback language if translation is missing
    
    interpolation: {
      escapeValue: false // react already does escaping
    },
    
    // Debug mode for development
    debug: process.env.NODE_ENV === 'development',
    
    // Key separator
    keySeparator: '.',
    
    // Namespace separator
    nsSeparator: false,
    
    // Return key if translation is missing
    returnKeyIfNotFound: true,
    
    // Return empty string for missing translations
    returnEmptyString: false,
    
    // React options
    react: {
      useSuspense: false
    }
  });

export default i18n;