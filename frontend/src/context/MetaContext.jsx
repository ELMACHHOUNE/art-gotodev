import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { endpoints } from '../lib/api'
import { FALLBACK_META, FALLBACK_STYLES, STYLE_CATEGORIES } from '../lib/constants'

const MetaContext = createContext(null)

export function MetaProvider({ children }) {
  const [meta, setMeta] = useState(FALLBACK_META)
  const [styles, setStyles] = useState(FALLBACK_STYLES)
  const [categories, setCategories] = useState(STYLE_CATEGORIES)
  const [health, setHealth] = useState(null)
  const [loading, setLoading] = useState(true)
  const [online, setOnline] = useState(true)
  const mounted = useRef(true)

  useEffect(() => {
    mounted.current = true
    return () => {
      mounted.current = false
    }
  }, [])

  const refresh = useCallback(async () => {
    setLoading(true)
    const [metaResult, stylesResult, healthResult] = await Promise.allSettled([
      endpoints.meta(),
      endpoints.styles(),
      endpoints.health(),
    ])
    if (!mounted.current) return

    if (metaResult.status === 'fulfilled') {
      setMeta(metaResult.value.data)
      setOnline(true)
    } else {
      setMeta(FALLBACK_META)
      setOnline(false)
    }

    if (stylesResult.status === 'fulfilled') {
      const data = stylesResult.value.data
      setStyles(data.styles?.length ? data.styles : FALLBACK_STYLES)
      setCategories(data.categories?.length ? data.categories : STYLE_CATEGORIES)
    } else {
      setStyles(FALLBACK_STYLES)
      setCategories(STYLE_CATEGORIES)
    }

    if (healthResult.status === 'fulfilled') {
      setHealth(healthResult.value.data)
      setOnline(true)
    } else {
      setHealth(null)
      if (metaResult.status !== 'fulfilled') setOnline(false)
    }

    setLoading(false)
  }, [])

  useEffect(() => {
    refresh()
  }, [refresh])

  const value = useMemo(
    () => ({
      meta,
      styles,
      categories,
      health,
      loading,
      online,
      refresh,
      maxUploadSizeMb: meta?.max_upload_size_mb || 10,
      providerLabel:
        meta?.provider === 'gemini'
          ? 'Gemini'
          : meta?.provider === 'meta'
            ? 'Meta Muse'
            : meta?.provider === 'openrouter'
              ? 'OpenRouter'
              : meta?.provider === 'openai'
                ? 'OpenAI'
                : meta?.provider === 'kie'
                  ? 'KIE Seedream'
                  : 'Local pipeline',
      providerLabelKey:
        meta?.provider === 'gemini'
          ? 'studio.providerGemini'
          : meta?.provider === 'meta'
            ? 'studio.providerMeta'
            : meta?.provider === 'openrouter'
              ? 'studio.providerOpenRouter'
              : meta?.provider === 'openai'
                ? 'studio.providerOpenAI'
                : meta?.provider === 'kie'
                  ? 'studio.providerKie'
                  : 'studio.providerLocal',
      isGemini: meta?.provider === 'gemini',
      isHosted:
        meta?.provider === 'gemini' ||
        meta?.provider === 'meta' ||
        meta?.provider === 'openrouter' ||
        meta?.provider === 'openai' ||
        meta?.provider === 'kie',
    }),
    [meta, styles, categories, health, loading, online, refresh],
  )

  return <MetaContext.Provider value={value}>{children}</MetaContext.Provider>
}

export function useMeta() {
  const context = useContext(MetaContext)
  if (!context) throw new Error('useMeta must be used inside MetaProvider')
  return context
}
