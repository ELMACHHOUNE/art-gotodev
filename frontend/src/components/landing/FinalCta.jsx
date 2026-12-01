import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { ButtonLink } from '../ui/Button'
import { Reveal } from '../ui/Reveal'

export function FinalCta() {
  const { t } = useI18n()

  return (
    <section className="relative overflow-hidden bg-primary text-white">
      <div className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 border border-white/10" aria-hidden="true" />
      <div className="pointer-events-none absolute -bottom-32 right-24 h-64 w-64 rotate-45 border border-white/10" aria-hidden="true" />

      <div className="container-editorial relative py-20 lg:py-28">
        <Reveal>
          <div className="flex items-center gap-3">
            <span className="h-px w-8 bg-white/40" aria-hidden="true" />
            <p className="font-mono text-[10px] uppercase tracking-[0.18em] text-white/60">{t('cta.label')}</p>
          </div>
        </Reveal>

        <div className="mt-8 grid items-end gap-10 lg:grid-cols-12">
          <div className="lg:col-span-8">
            <Reveal delay={0.04}>
              <h2 className="text-balance text-display-lg text-white">
                <span className="block">{t('cta.titleLine1')}</span>
                <span className="block">{t('cta.titleLine2')}</span>
              </h2>
            </Reveal>
          </div>
          <div className="lg:col-span-4 lg:pb-2">
            <Reveal delay={0.1}>
              <ButtonLink to="/studio" variant="inverted" size="lg" className="w-full sm:w-auto">
                {t('cta.button')}
                <ArrowUpRight size={15} aria-hidden="true" />
              </ButtonLink>
              <p className="mt-4 max-w-xs text-[11px] leading-relaxed text-white/55">{t('cta.note')}</p>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
