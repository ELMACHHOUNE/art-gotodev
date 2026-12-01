import { ArrowDown, ArrowUpRight } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { DEMO_RESULT, DEMO_SOURCE } from '../../lib/constants'
import { Badge } from '../ui/Badge'
import { ButtonLink } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

export function Hero() {
  const { t } = useI18n()

  return (
    <section className="relative overflow-hidden">
      <div className="container-editorial pb-16 pt-8 lg:pb-24 lg:pt-12">
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-line pb-4">
          <p className="label-mono">{t('hero.label')}</p>
          <p className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">{t('hero.index')}</p>
        </div>

        <div className="mt-10 grid items-start gap-12 lg:mt-14 lg:grid-cols-12 lg:gap-8">
          <div className="lg:col-span-7 lg:pt-4">
            <Reveal>
              <h1 className="text-balance text-display-xl text-ink">
                <span className="block">{t('hero.titleLine1')}</span>
                <span className="block">{t('hero.titleLine2')}</span>
                <span className="block text-primary">{t('hero.titleLine3')}</span>
              </h1>
            </Reveal>

            <Reveal delay={0.08}>
              <p className="mt-8 max-w-xl text-body leading-relaxed text-secondary">{t('hero.support')}</p>
            </Reveal>

            <Reveal delay={0.14}>
              <div className="mt-9 flex flex-wrap items-center gap-3">
                <ButtonLink to="/studio" size="lg">
                  {t('hero.primary')}
                  <ArrowUpRight size={15} strokeWidth={1.8} aria-hidden="true" />
                </ButtonLink>
                <ButtonLink to="/gallery" variant="outline" size="lg">
                  {t('hero.secondary')}
                </ButtonLink>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <div className="mt-14 grid gap-5 border-t border-line pt-5 sm:grid-cols-3">
                {[t('hero.meta1'), t('hero.meta2'), t('hero.meta3')].map((item) => (
                  <p key={item} className="font-mono text-[10px] uppercase leading-relaxed tracking-[0.14em] text-secondary">
                    {item}
                  </p>
                ))}
              </div>
            </Reveal>
          </div>

          <div className="lg:col-span-5 lg:ps-8">
            <Reveal delay={0.12}>
              <div className="relative mb-12">
                <div className="artwork-frame aspect-[4/5]">
                  <SafeImage
                    src={DEMO_RESULT}
                    alt={`${t('hero.transformed')} — ${t('hero.styleValue')}`}
                    className="h-full w-full object-cover"
                  />
                  <div className="absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
                    <Badge variant="inverted">{t('hero.transformed')}</Badge>
                    <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-white/85">001 / 07</span>
                  </div>
                  <div className="absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 border-t border-white/15 bg-ink px-3 py-2.5">
                    <div>
                      <p className="font-mono text-[8px] uppercase tracking-[0.16em] text-white/45">{t('hero.style')}</p>
                      <p className="mt-0.5 text-[12px] text-white">{t('hero.styleValue')}</p>
                    </div>
                    <span className="h-2.5 w-2.5 bg-primary" aria-hidden="true" />
                  </div>
                </div>

                <div className="absolute -bottom-8 -start-3 w-[36%] border border-line bg-surface p-1.5 shadow-float sm:-start-6">
                  <div className="aspect-square overflow-hidden bg-muted">
                    <SafeImage
                      src={DEMO_SOURCE}
                      alt={t('hero.original')}
                      className="h-full w-full object-cover"
                    />
                  </div>
                  <p className="px-1 pb-0.5 pt-1.5 font-mono text-[8px] uppercase tracking-[0.14em] text-secondary">
                    {t('hero.original')}
                  </p>
                </div>
              </div>
            </Reveal>

            <Reveal delay={0.18}>
              <p className="mt-14 max-w-sm text-[11px] leading-relaxed text-secondary/85">{t('hero.demo')}</p>
              <div className="mt-5 flex items-center gap-2 text-secondary">
                <ArrowDown size={13} strokeWidth={1.6} aria-hidden="true" />
                <span className="font-mono text-[9px] uppercase tracking-[0.16em]">{t('hero.scroll')}</span>
              </div>
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  )
}
