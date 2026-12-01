import { useEffect, useRef, useState } from 'react'
import { Check, ChevronDown, Globe } from 'lucide-react'
import { LANGUAGES, useI18n } from '../../i18n/I18nProvider'
import { cn } from '../../lib/utils'

export function LanguageSwitcher({ variant = 'header', className }) {
  const { language, setLanguage, t } = useI18n()
  const [open, setOpen] = useState(false)
  const containerRef = useRef(null)
  const current = LANGUAGES.find((item) => item.code === language) || LANGUAGES[0]

  useEffect(() => {
    if (!open) return undefined
    const onClick = (event) => {
      if (!containerRef.current?.contains(event.target)) setOpen(false)
    }
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    document.addEventListener('keydown', onKey)
    return () => {
      document.removeEventListener('mousedown', onClick)
      document.removeEventListener('keydown', onKey)
    }
  }, [open])

  if (variant === 'inline' || variant === 'footer') {
    const inverted = variant === 'footer'
    return (
      <div className={cn('flex items-center gap-1', className)} role="group" aria-label={t('common.language')}>
        {LANGUAGES.map((item) => (
          <button
            key={item.code}
            type="button"
            onClick={() => setLanguage(item.code)}
            aria-pressed={language === item.code}
            className={cn(
              'px-2 py-1 font-mono text-[10px] uppercase tracking-[0.12em] transition-colors',
              language === item.code
                ? inverted
                  ? 'bg-white text-ink'
                  : 'bg-ink text-white'
                : inverted
                  ? 'text-white/50 hover:bg-white/10 hover:text-white'
                  : 'text-secondary hover:bg-muted hover:text-ink',
            )}
          >
            {item.short}
          </button>
        ))}
      </div>
    )
  }

  return (
    <div ref={containerRef} className={cn('relative', className)}>
      <button
        type="button"
        onClick={() => setOpen((value) => !value)}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-label={t('common.language')}
        className="flex items-center gap-1.5 px-1 py-2 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary transition-colors hover:text-ink"
      >
        <Globe size={13} strokeWidth={1.6} aria-hidden="true" />
        <span>{current.short}</span>
        <ChevronDown
          size={12}
          strokeWidth={1.6}
          aria-hidden="true"
          className={cn('transition-transform duration-200', open && 'rotate-180')}
        />
      </button>
      {open ? (
        <div
          role="menu"
          className="absolute end-0 top-full z-50 mt-1 w-40 border border-line bg-surface py-1 shadow-float"
        >
          {LANGUAGES.map((item) => (
            <button
              key={item.code}
              type="button"
              role="menuitemradio"
              aria-checked={language === item.code}
              onClick={() => {
                setLanguage(item.code)
                setOpen(false)
              }}
              className={cn(
                'flex w-full items-center justify-between gap-3 px-3 py-2 text-start text-ui-sm transition-colors',
                language === item.code ? 'bg-muted text-ink' : 'text-secondary hover:bg-background hover:text-ink',
              )}
            >
              <span>{t(item.labelKey)}</span>
              {language === item.code ? <Check size={13} aria-hidden="true" /> : null}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  )
}
