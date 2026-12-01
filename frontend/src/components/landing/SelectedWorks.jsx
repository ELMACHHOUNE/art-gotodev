import { Link } from 'react-router-dom'
import { ArrowUpRight } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { DEMO_WORKS } from '../../lib/constants'
import { cn } from '../../lib/utils'
import { Badge } from '../ui/Badge'
import { ButtonLink } from '../ui/Button'
import { Reveal } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'
import { SectionHeading } from '../ui/SectionHeading'

const SPANS = [
  'md:col-span-6',
  'md:col-span-3',
  'md:col-span-3',
  'md:col-span-4',
  'md:col-span-4',
  'md:col-span-4',
]

const ASPECTS = [
  'aspect-[4/5]',
  'aspect-[4/5]',
  'aspect-[4/5]',
  'aspect-[4/3]',
  'aspect-[4/3]',
  'aspect-[4/3]',
]

export function SelectedWorks() {
  const { t } = useI18n()

  return (
    <section className="border-t border-line section-space" id="works">
      <div className="container-editorial">
        <SectionHeading
          label={t('works.label')}
          title={t('works.title')}
          intro={t('works.intro')}
          action={
            <ButtonLink to="/gallery" variant="outline" size="sm">
              {t('works.viewGallery')}
              <ArrowUpRight size={13} aria-hidden="true" />
            </ButtonLink>
          }
        />

        <div className="mt-12 grid grid-cols-1 gap-4 md:grid-cols-12">
          {DEMO_WORKS.map((work, index) => (
            <Reveal key={work.id} delay={index * 0.04} className={cn(SPANS[index], 'min-w-0')}>
              <Link
                to={`/studio?style=${work.styleId}`}
                className="group flex h-full flex-col border border-line bg-surface transition-colors duration-300 hover:border-ink/40"
              >
                <div className={cn('relative overflow-hidden bg-muted', ASPECTS[index])}>
                  <SafeImage
                    src={work.image}
                    alt={t(work.titleKey)}
                    className="h-full w-full object-cover transition-transform duration-700 ease-editorial group-hover:scale-[1.035]"
                  />
                  <span className="absolute start-3 top-3 bg-ink px-1.5 py-1 font-mono text-[10px] tracking-[0.16em] text-white">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <Badge variant="inverted" className="absolute end-3 top-3">
                    {t('works.demo')}
                  </Badge>
                </div>
                <div className="flex items-center justify-between gap-4 border-t border-line p-4">
                  <div className="min-w-0">
                    <h3 className="truncate font-display text-lg tracking-[-0.02em] text-ink">
                      {t(work.titleKey)}
                    </h3>
                    <p className="mt-0.5 font-mono text-[9px] uppercase tracking-[0.14em] text-secondary">
                      {t(`styleNames.${work.styleId}`)}
                    </p>
                  </div>
                  <ArrowUpRight
                    size={16}
                    className="shrink-0 text-secondary transition-all duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink"
                    aria-hidden="true"
                  />
                </div>
              </Link>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
