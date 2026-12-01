import { ArrowLeft, ArrowUpRight } from 'lucide-react'
import { useI18n, usePageMeta } from '../i18n/I18nProvider'
import { ButtonLink } from '../components/ui/Button'

export default function NotFoundPage() {
  const { t } = useI18n()
  usePageMeta('common.notFoundTitle')

  return (
    <section className="container-editorial flex min-h-[70vh] flex-col justify-center py-20">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-secondary">404 / Not found</p>
      <h1 className="mt-6 max-w-3xl text-balance text-display-lg text-ink">{t('common.notFoundTitle')}</h1>
      <p className="mt-6 max-w-xl text-body leading-relaxed text-secondary">{t('common.notFoundBody')}</p>
      <div className="mt-9 flex flex-wrap gap-3">
        <ButtonLink to="/" size="md">
          <ArrowLeft size={14} aria-hidden="true" />
          {t('common.notFoundCta')}
        </ButtonLink>
        <ButtonLink to="/gallery" variant="outline" size="md">
          {t('nav.gallery')}
          <ArrowUpRight size={14} aria-hidden="true" />
        </ButtonLink>
      </div>
    </section>
  )
}
