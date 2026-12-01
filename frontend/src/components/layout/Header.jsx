import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'framer-motion'
import { ArrowUpRight, Menu, X } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { NAV_ITEMS } from '../../lib/constants'
import { cn } from '../../lib/utils'
import { useScrollLock } from '../../hooks/useScrollLock'
import { Wordmark } from '../ui/Wordmark'
import { ButtonLink } from '../ui/Button'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'

export function Header() {
  const { t } = useI18n()
  const [open, setOpen] = useState(false)
  const location = useLocation()

  useScrollLock(open)

  useEffect(() => {
    setOpen(false)
  }, [location.pathname])

  useEffect(() => {
    if (!open) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') setOpen(false)
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [open])

  return (
    <header className="sticky top-0 z-[100] border-b border-line bg-background">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:start-4 focus:top-3 focus:z-[120] focus:bg-ink focus:px-4 focus:py-2 focus:font-mono focus:text-[10px] focus:uppercase focus:tracking-[0.16em] focus:text-white"
      >
        {t('nav.skip')}
      </a>

      <div className="container-editorial flex h-[72px] items-center justify-between gap-4">
        <Wordmark onClick={() => setOpen(false)} />

        <nav className="hidden items-center gap-7 lg:flex" aria-label="Primary">
          {NAV_ITEMS.map((item) => (
            <NavLink key={item.to} to={item.to}>
              {({ isActive }) => (
                <span
                  data-active={isActive}
                  className={cn(
                    'link-underline font-mono text-[10px] uppercase tracking-[0.16em] transition-colors',
                    isActive ? 'text-ink' : 'text-secondary hover:text-ink',
                  )}
                >
                  {t(item.labelKey)}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-2 sm:gap-4">
          <LanguageSwitcher className="hidden md:block" />
          <ButtonLink to="/studio" size="sm" className="hidden sm:inline-flex">
            {t('nav.enterStudio')}
            <ArrowUpRight size={14} strokeWidth={1.8} aria-hidden="true" />
          </ButtonLink>
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="flex h-10 w-10 items-center justify-center border border-line bg-surface text-ink transition-colors hover:border-ink hover:bg-ink hover:text-white lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? t('nav.close') : t('nav.menu')}
          >
            {open ? <X size={18} aria-hidden="true" /> : <Menu size={18} aria-hidden="true" />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {open ? (
          <motion.div
            id="mobile-navigation"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.22, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-x-0 bottom-0 top-[72px] z-[90] overflow-y-auto border-t border-line bg-background lg:hidden"
          >
            <div className="container-editorial flex min-h-full flex-col py-8">
              <nav className="flex flex-col" aria-label="Mobile">
                {NAV_ITEMS.map((item, index) => (
                  <NavLink
                    key={item.to}
                    to={item.to}
                    className={({ isActive }) =>
                      cn(
                        'flex items-baseline justify-between gap-4 border-b border-line py-5',
                        isActive ? 'text-ink' : 'text-ink/80',
                      )
                    }
                  >
                    <span className="font-display text-4xl tracking-[-0.04em]">{t(item.labelKey)}</span>
                    <span className="font-mono text-[10px] tracking-[0.16em] text-secondary">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                  </NavLink>
                ))}
              </nav>

              <div className="mt-auto flex flex-col gap-6 pt-10">
                <div className="flex items-center justify-between gap-4">
                  <span className="label-mono">{t('common.language')}</span>
                  <LanguageSwitcher variant="inline" />
                </div>
                <ButtonLink to="/studio" size="lg" className="w-full">
                  {t('nav.enterStudio')}
                  <ArrowUpRight size={15} aria-hidden="true" />
                </ButtonLink>
                <p className="text-[11px] leading-relaxed text-secondary">{t('footer.built')}</p>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </header>
  )
}
