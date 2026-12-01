import { useI18n } from '../../i18n/I18nProvider'
import { HERITAGE_ITEMS } from '../../lib/constants'
import { Reveal } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'
import { SectionHeading } from '../ui/SectionHeading'

export function Heritage() {
  const { t } = useI18n()

  return (
    <section className="section-space" id="heritage">
      <div className="container-editorial">
        <SectionHeading label={t('heritage.label')} title={t('heritage.title')} intro={t('heritage.intro')} />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {HERITAGE_ITEMS.map((item, index) => (
            <Reveal key={item.id} delay={index * 0.04}>
              <article className="group flex h-full flex-col border border-line bg-surface">
                <div className="relative aspect-[4/3] overflow-hidden bg-muted">
                  <SafeImage
                    src={item.image}
                    alt={t(item.titleKey)}
                    className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.03]"
                  />
                  <span className="absolute start-3 top-3 bg-surface px-1.5 py-1 font-mono text-[10px] tracking-[0.16em] text-ink">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                </div>
                <div className="flex flex-1 flex-col p-5">
                  <h3 className="font-display text-xl tracking-[-0.02em] text-ink">{t(item.titleKey)}</h3>
                  <p className="mt-2 text-[12px] leading-relaxed text-secondary">{t(item.bodyKey)}</p>
                  <div className="mt-auto pt-5">
                    <span className="block h-px w-8 bg-primary" aria-hidden="true" />
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
