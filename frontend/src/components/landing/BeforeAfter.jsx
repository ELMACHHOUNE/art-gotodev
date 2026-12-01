import { useState } from 'react'
import { MoveHorizontal } from 'lucide-react'
import { useI18n } from '../../i18n/I18nProvider'
import { DEMO_RESULT, DEMO_SOURCE } from '../../lib/constants'
import { Badge } from '../ui/Badge'
import { Reveal } from '../ui/Reveal'
import { SafeImage } from '../ui/SafeImage'

export function BeforeAfter() {
  const { t } = useI18n()
  const [position, setPosition] = useState(50)

  return (
    <section className="border-y border-line bg-surface section-space" id="transformation">
      <div className="container-editorial grid items-center gap-12 lg:grid-cols-12 lg:gap-10">
        <div className="lg:col-span-4">
          <Reveal>
            <div className="mb-5 flex items-center gap-3">
              <span className="h-px w-8 bg-ink/25" aria-hidden="true" />
              <span className="label-mono">{t('beforeAfter.label')}</span>
            </div>
          </Reveal>
          <Reveal delay={0.04}>
            <h2 className="text-balance text-h2 text-ink">{t('beforeAfter.title')}</h2>
          </Reveal>
          <Reveal delay={0.09}>
            <p className="mt-5 max-w-md text-body leading-relaxed text-secondary">{t('beforeAfter.body')}</p>
          </Reveal>
          <Reveal delay={0.14}>
            <div className="mt-7 flex flex-wrap items-center gap-2">
              <Badge variant="primary">{t('beforeAfter.style')}</Badge>
              <Badge variant="outline">{t('beforeAfter.original')} → {t('beforeAfter.artwork')}</Badge>
            </div>
            <p className="mt-6 max-w-md border-t border-line pt-4 text-[11px] leading-relaxed text-secondary/80">
              {t('beforeAfter.note')}
            </p>
          </Reveal>
        </div>

        <div className="lg:col-span-8">
          <Reveal delay={0.08}>
            <div className="mx-auto w-full max-w-[560px]" dir="ltr">
              <div className="relative aspect-[4/5] select-none overflow-hidden border border-line bg-muted">
                <SafeImage
                  src={DEMO_RESULT}
                  alt={t('beforeAfter.artwork')}
                  className="absolute inset-0 h-full w-full object-cover"
                  draggable={false}
                />
                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - position}% 0 0)` }}
                  aria-hidden="true"
                >
                  <SafeImage
                    src={DEMO_SOURCE}
                    alt=""
                    className="h-full w-full object-cover"
                    draggable={false}
                  />
                </div>

                <div className="pointer-events-none absolute inset-x-0 top-0 flex items-start justify-between gap-2 p-3">
                  <Badge variant="solid">{t('beforeAfter.original')}</Badge>
                  <Badge variant="inverted">{t('beforeAfter.artwork')}</Badge>
                </div>

                <div
                  className="pointer-events-none absolute inset-y-0 w-px bg-white shadow-[0_0_0_1px_rgba(23,23,23,0.08)]"
                  style={{ left: `${position}%` }}
                  aria-hidden="true"
                >
                  <div className="absolute left-1/2 top-1/2 flex h-11 w-11 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white bg-ink text-white">
                    <MoveHorizontal size={17} aria-hidden="true" />
                  </div>
                </div>

                <input
                  type="range"
                  min="0"
                  max="100"
                  value={position}
                  onChange={(event) => setPosition(Number(event.target.value))}
                  className="compare-range absolute inset-0 h-full w-full opacity-0"
                  aria-label={t('beforeAfter.range')}
                  aria-valuetext={`${position}%`}
                />

                <div className="pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between border-t border-white/15 bg-ink px-3 py-2">
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/55">
                    {t('beforeAfter.drag')}
                  </span>
                  <span className="font-mono text-[9px] uppercase tracking-[0.14em] text-white/55">
                    {position.toString().padStart(3, '0')}%
                  </span>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
