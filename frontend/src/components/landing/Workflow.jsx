import { useI18n } from '../../i18n/I18nProvider'
import { Reveal } from '../ui/Reveal'
import { SectionHeading } from '../ui/SectionHeading'

const STEPS = ['0', '1', '2', '3']

export function Workflow() {
  const { t } = useI18n()

  return (
    <section className="bg-ink section-space" id="process">
      <div className="container-editorial">
        <SectionHeading label={t('workflow.label')} title={t('workflow.title')} inverted />

        <div className="mt-14 grid grid-cols-1 gap-8 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6">
          {STEPS.map((step, index) => (
            <Reveal key={step} delay={index * 0.06}>
              <div className="border-t border-white/20 pt-5">
                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-[11px] tracking-[0.18em] text-white/40">
                    {String(index + 1).padStart(2, '0')}
                  </span>
                  <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
                </div>
                <h3 className="mt-8 font-display text-2xl tracking-[-0.025em] text-white">
                  {t(`workflow.steps.${step}.title`)}
                </h3>
                <p className="mt-3 text-[13px] leading-relaxed text-white/50">
                  {t(`workflow.steps.${step}.body`)}
                </p>
              </div>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
