import { createContext, useContext, useState, useCallback } from 'react'
import en from './en'
import zh from './zh'
import ms from './ms'

const translations = { en, zh, ms }

export const LANGUAGES = [
  { code: 'en', label: 'English', flag: 'EN' },
  { code: 'zh', label: '中文', flag: '中' },
  { code: 'ms', label: 'Bahasa Melayu', flag: 'BM' },
]

const LANG_KEY = 'opsuite_lang'

const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [lang, setLang] = useState(() => localStorage.getItem(LANG_KEY) || 'en')

  const changeLang = useCallback((code) => {
    setLang(code)
    localStorage.setItem(LANG_KEY, code)
    document.documentElement.lang = code === 'zh' ? 'zh-CN' : code === 'ms' ? 'ms-MY' : 'en'
  }, [])

  const t = useCallback((key, params) => {
    const str = translations[lang]?.[key] || translations.en[key] || key
    if (!params) return str
    return Object.entries(params).reduce(
      (s, [k, v]) => s.replace(new RegExp(`\\{${k}\\}`, 'g'), v),
      str
    )
  }, [lang])

  return (
    <I18nContext.Provider value={{ lang, changeLang, t }}>
      {children}
    </I18nContext.Provider>
  )
}

export function useI18n() {
  const ctx = useContext(I18nContext)
  if (!ctx) throw new Error('useI18n must be used within I18nProvider')
  return ctx
}
