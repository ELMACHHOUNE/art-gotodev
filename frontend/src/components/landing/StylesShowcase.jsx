import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { useMeta } from '../../context/MetaContext'
import { translateOr } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { ButtonLink } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'
import { SectionHeading } from '../ui/SectionHeading'

export function StylesShowcase() {
  const { t } = useI18n()
  const { styles } = useMeta()

  return (
    <section className="border-t border-line section-space" id="directions">
      <div className="container-editorial">
        <SectionHeading
          label={t('styles.label')}
          title={t('styles.title')}
          intro={t('styles.intro')}
          action={
            <ButtonLink to="/studio" variant="outline" size="sm">
              {t('styles.viewAll')}
              <ArrowUpRight size={13} aria-hidden="true" />
            </ButtonLink>
          }
        />

        <div className="mt-12 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {styles.map((style, index) => {
            const name = translateOr(t, `styleNames.${style.id}`, style.name)
            const description = translateOr(t, `styleDescriptions.${style.id}`, style.description)
            return (
              <Reveal key={style.id} delay={index * 0.035}>
                <Link
                  to={`/studio?style=${style.id}`}
                  className="group flex h-full flex-col border border-line bg-surface transition-colors duration-300 hover:border-ink/40"
                >
                  <div className="relative aspect-[4/5] overflow-hidden bg-muted">
                    <SafeImage
                      src={style.preview}
                      alt={name}
                      className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.035]"
                    />
                    <span className="absolute start-3 top-3 bg-ink px-1.5 py-1 font-mono text-[10px] tracking-[0.16em] text-white">
                      {String(index + 1).padStart(2, '0')}
                    </span>
                    <Badge variant="solid" className="absolute end-3 top-3">
                      {style.category}
                    </Badge>
                    <div className="absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-white/15 bg-ink px-3 py-2">
                      <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/55">
                        {t('styles.select')}
                      </span>
                      <ArrowUpRight
                        size={13}
                        className="text-white transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </div>
                  </div>
                  <div className="flex flex-1 flex-col p-4">
                    <div className="flex items-start justify-between gap-3">
                      <h3 className="font-display text-xl tracking-[-0.02em] text-ink">{name}</h3>
                      <span
                        className="mt-1.5 h-2 w-2 shrink-0"
                        style={{ backgroundColor: style.accent || '#2439C9' }}
                        aria-hidden="true"
                      />
                    </div>
                    <p className="mt-2 text-[12px] leading-relaxed text-secondary">{description}</p>
                  </div>
                </Link>
              </Reveal>
            )
          })}
        </div>

        <div className="mt-7 flex flex-col gap-3 border-t border-line pt-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline">{t('styles.count')}</Badge>
            <p className="text-[11px] leading-relaxed text-secondary">{t('styles.note')}</p>
          </div>
          <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-secondary">01 — 07</span>
        </div>
      </div>
    </section>
  )
}
