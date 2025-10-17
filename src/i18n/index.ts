import i18n from 'i18next'
import { initReactI18next } from 'react-i18next'
import LanguageDetector from 'i18next-browser-languagedetector'

// Import translations directly
import en from './locales/en.json'
import es from './locales/es.json'

// Configure and initialize i18n
i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    resources: {
      en: { translation: en },
      es: { translation: es }
    },
    
    fallbackLng: 'es',
    lng: 'es',
    debug: false,
    
    interpolation: {
      escapeValue: false
    },

    detection: {
      order: ['localStorage', 'navigator'],
      caches: ['localStorage']
    },

    react: {
      useSuspense: false
    }
  })

console.log('i18n initialized:', i18n.isInitialized)

export default i18n