import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { LanguageSwitcher } from '../ui/LanguageSwitcher'

const PRIMARY_LINKS = [
  { to: '/studio', labelKey: 'footer.studio' },
  { to: '/gallery', labelKey: 'footer.gallery' },
  { to: '/character-lab', labelKey: 'footer.characterLab' },
  { to: '/about', labelKey: 'footer.about' },
]

export function Footer() {
  const { t } = useI18n()
  const year = new Date().getFullYear()

  return (
    <footer className="border-t border-white/10 bg-ink text-white">
      <div className="container-editorial py-14 lg:py-20">
        <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-5">
            <img
              src="/brand/logo-white.svg"
              alt="GoToDev Art"
              width="300"
              height="96"
              className="h-14 w-auto"
            />
            <p className="mt-8 max-w-sm font-display text-3xl leading-[1.05] tracking-[-0.035em] text-white/90 sm:text-4xl">
              {t('footer.tagline')}
            </p>
            <p className="mt-5 max-w-sm text-[12px] leading-relaxed text-white/45">{t('footer.built')}</p>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3 lg:col-span-7 lg:grid-cols-3">
            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">{t('footer.studio')}</p>
              <ul className="mt-4 space-y-3">
                {PRIMARY_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="group inline-flex items-center gap-1.5 text-ui-sm text-white/70 transition-colors hover:text-white"
                    >
                      {t(item.labelKey)}
                      <ArrowUpRight
                        size={12}
                        className="opacity-0 transition-opacity group-hover:opacity-100"
                        aria-hidden="true"
                      />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">{t('footer.academic')}</p>
              <p className="mt-4 max-w-[26ch] text-[12px] leading-relaxed text-white/55">{t('footer.academicValue')}</p>
              <Link
                to="/about"
                className="mt-4 inline-block font-mono text-[10px] uppercase tracking-[0.14em] text-white/70 underline decoration-white/25 underline-offset-4 transition-colors hover:text-white hover:decoration-white"
              >
                {t('footer.about')}
              </Link>
            </div>

            <div className="col-span-2 sm:col-span-1">
              <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/35">{t('footer.language')}</p>
              <LanguageSwitcher variant="footer" className="mt-4" />
              <div className="mt-8 space-y-3">
                <Link
                  to="/about#privacy"
                  className="block text-ui-sm text-white/60 transition-colors hover:text-white"
                >
                  {t('footer.privacy')}
                </Link>
                <span className="block font-mono text-[10px] uppercase tracking-[0.14em] text-white/35">
                  {t('footer.parent')}
                </span>
              </div>
            </div>
          </div>
        </div>

        <div className="mt-14 flex flex-col gap-3 border-t border-white/10 pt-6 text-[11px] text-white/35 sm:flex-row sm:items-center sm:justify-between">
          <p>{t('footer.copyright', { year })}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.14em]">{t('about.metaNote')}</p>
        </div>
      </div>
    </footer>
  )
}
