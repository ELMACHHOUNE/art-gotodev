import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import en from './en'
import fr from './fr'
import ar from './ar'

const DICTIONARIES = { en, fr, ar }
const SUPPORTED = ['en', 'fr', 'ar']
const STORAGE_KEY = 'gotodev-art-language'

export const LANGUAGES = [
  { code: 'en', short: 'EN', labelKey: 'common.english', dir: 'ltr' },
  { code: 'fr', short: 'FR', labelKey: 'common.french', dir: 'ltr' },
  { code: 'ar', short: 'AR', labelKey: 'common.arabic', dir: 'rtl' },
]

function resolvePath(dictionary, path) {
  return path.split('.').reduce((value, key) => {
    if (value && typeof value === 'object' && key in value) return value[key]
    return undefined
  }, dictionary)
}

function interpolate(value, vars) {
  if (!vars) return value
  return value.replace(/\{(\w+)\}/g, (match, key) => {
    if (vars[key] === undefined || vars[key] === null) return match
    return String(vars[key])
  })
}

function detectLanguage() {
  if (typeof window === 'undefined') return 'en'
  try {
    const stored = window.localStorage.getItem(STORAGE_KEY)
    if (stored && SUPPORTED.includes(stored)) return stored
  } catch {
    /* storage may be unavailable */
  }
  const browser = (window.navigator.language || 'en').slice(0, 2).toLowerCase()
  return SUPPORTED.includes(browser) ? browser : 'en'
}

const I18nContext = createContext(null)

export function I18nProvider({ children }) {
  const [language, setLanguageState] = useState(detectLanguage)

  useEffect(() => {
    const isRtl = language === 'ar'
    document.documentElement.lang = language
    document.documentElement.dir = isRtl ? 'rtl' : 'ltr'
    try {
      window.localStorage.setItem(STORAGE_KEY, language)
    } catch {
      /* storage may be unavailable */
    }
  }, [language])

  const setLanguage = useCallback((next) => {
    if (SUPPORTED.includes(next)) setLanguageState(next)
  }, [])

  const t = useCallback(
    (key, vars) => {
      const primary = resolvePath(DICTIONARIES[language], key)
      if (typeof primary === 'string') return interpolate(primary, vars)
      const fallback = resolvePath(DICTIONARIES.en, key)
      if (typeof fallback === 'string') return interpolate(fallback, vars)
      if (import.meta.env.DEV) console.warn(`[i18n] Missing translation: ${key}`)
      return key
    },
    [language],
  )

  const formatDate = useCallback(
    (value, options) => {
      if (!value) return ''
      const date = value instanceof Date ? value : new Date(value)
      if (Number.isNaN(date.getTime())) return ''
      const locale = language === 'ar' ? 'ar-MA' : language === 'fr' ? 'fr-MA' : 'en-GB'
      return new Intl.DateTimeFormat(locale, {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        ...options,
      }).format(date)
    },
    [language],
  )

  const formatNumber = useCallback(
    (value) => {
      const locale = language === 'ar' ? 'ar-MA' : language === 'fr' ? 'fr-MA' : 'en-GB'
      return new Intl.NumberFormat(locale).format(value)
    },
    [language],
  )

  const value = useMemo(
    () => ({
      language,
      setLanguage,
      t,
      dir: language === 'ar' ? 'rtl' : 'ltr',
      isRTL: language === 'ar',
      formatDate,
      formatNumber,
    }),
    [language, setLanguage, t, formatDate, formatNumber],
  )

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>
}

export function useI18n() {
  const context = useContext(I18nContext)
  if (!context) throw new Error('useI18n must be used inside I18nProvider')
  return context
}

export function usePageMeta(titleKey, descriptionKey) {
  const { t } = useI18n()

  useEffect(() => {
    if (titleKey) document.title = t(titleKey)
    const setMeta = (selector, attribute, content) => {
      const node = document.querySelector(selector)
      if (node && content) node.setAttribute(attribute, content)
    }
    if (descriptionKey) {
      const description = t(descriptionKey)
      setMeta('meta[name="description"]', 'content', description)
      setMeta('meta[property="og:description"]', 'content', description)
      setMeta('meta[name="twitter:description"]', 'content', description)
    }
    if (titleKey) {
      const title = t(titleKey)
      setMeta('meta[property="og:title"]', 'content', title)
      setMeta('meta[name="twitter:title"]', 'content', title)
    }
  }, [t, titleKey, descriptionKey])
}
