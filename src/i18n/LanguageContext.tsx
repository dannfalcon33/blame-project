import {
  useCallback,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from 'react'
import type { LanguageCode } from '../data/heroData'
import { EN_TRANSLATIONS } from './en'
import { ES_TRANSLATIONS } from './es'
import { JP_TRANSLATIONS } from './jp'
import type { TranslationRegistry } from './types'
import { LanguageContext, type LanguageContextValue } from './useLanguage'

const STORAGE_KEY = 'blame-red-sphere-lang'

const TRANSLATIONS: TranslationRegistry = {
  EN: EN_TRANSLATIONS,
  JP: JP_TRANSLATIONS,
  ES: ES_TRANSLATIONS,
}

function readInitialLanguage(): LanguageCode {
  try {
    const saved = window.localStorage.getItem(STORAGE_KEY)
    if (saved === 'EN' || saved === 'JP' || saved === 'ES') {
      return saved
    }
  } catch {
    // Fallback silencioso si localStorage no está disponible
  }
  return 'EN'
}

export function LanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguageState] = useState<LanguageCode>(readInitialLanguage)

  const setLanguage = useCallback((lang: LanguageCode) => {
    setLanguageState(lang)
    try {
      window.localStorage.setItem(STORAGE_KEY, lang)
    } catch {
      // Ignora restricciones de almacenamiento privado
    }
  }, [])

  const t = TRANSLATIONS[language]

  useEffect(() => {
    document.documentElement.lang = t.htmlLang
  }, [t.htmlLang])

  const value = useMemo<LanguageContextValue>(
    () => ({ language, setLanguage, t }),
    [language, setLanguage, t],
  )

  return (
    <LanguageContext.Provider value={value}>
      {children}
    </LanguageContext.Provider>
  )
}
