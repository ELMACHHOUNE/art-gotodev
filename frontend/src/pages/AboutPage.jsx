import { ArrowUpRight } from 'lucide-react'
import { useI18n, usePageMeta } from '../i18n/I18nProvider'
import { Badge } from '../components/ui/Badge'
import { ButtonLink } from '../components/ui/Button'
import { Reveal } from '../components/ui/Reveal'

const TECH = ['React', 'Vite', 'Tailwind CSS', 'Framer Motion', 'FastAPI', 'MongoDB', 'Gemini', 'Pillow / OpenCV']

export default function AboutPage() {
  const { t } = useI18n()
  usePageMeta('meta.aboutTitle', 'meta.aboutDescription')

  return (
    <div>
      <section className="border-b border-line">
        <div className="container-editorial py-16 lg:py-24">
          <div className="grid gap-12 lg:grid-cols-12 lg:gap-8">
            <div className="lg:col-span-8">
              <Reveal>
                <div className="mb-6 flex items-center gap-3">
                  <span className="h-px w-8 bg-ink/25" aria-hidden="true" />
                  <span className="label-mono">{t('about.label')}</span>
                </div>
              </Reveal>
              <Reveal delay={0.04}>
                <h1 className="text-balance text-display-lg text-ink">{t('about.title')}</h1>
              </Reveal>
              <Reveal delay={0.1}>
                <p className="mt-8 max-w-2xl text-body leading-relaxed text-secondary">{t('about.intro')}</p>
              </Reveal>
              <Reveal delay={0.16}>
                <div className="mt-9 flex flex-wrap gap-2">
                  <Badge variant="primary">{t('footer.academic')}</Badge>
                  <Badge variant="outline">Master d’Excellence</Badge>
                  <Badge variant="outline">AI for Arts</Badge>
                </div>
              </Reveal>
            </div>

            <div className="lg:col-span-4">
              <Reveal delay={0.12}>
                <div className="border border-line bg-surface p-6">
                  <p className="label-mono">{t('about.academicTitle')}</p>
                  <p className="mt-4 text-ui-sm leading-relaxed text-secondary">{t('footer.academicValue')}</p>
                  <div className="mt-6 border-t border-line pt-4">
                    <p className="font-mono text-[10px] uppercase tracking-[0.14em] text-secondary">
                      GoToDev / {t('footer.parent')}
                    </p>
                    <p className="mt-2 text-[11px] leading-relaxed text-secondary">{t('about.metaNote')}</p>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </div>
      </section>

      <section className="container-editorial py-4 lg:py-8">
        <AboutRow number="01" title={t('about.storyTitle')} body={t('about.story')} />
        <AboutRow number="02" title={t('about.academicTitle')} body={t('about.academic')} />
        <AboutRow number="03" title={t('about.techTitle')} body={t('about.tech')}>
          <div className="mt-6 flex flex-wrap gap-2">
            {TECH.map((item) => (
              <span
                key={item}
                className="border border-line bg-surface px-2.5 py-1.5 font-mono text-[10px] uppercase tracking-[0.12em] text-secondary"
              >
                {item}
              </span>
            ))}
          </div>
        </AboutRow>
        <AboutRow number="04" title={t('about.ethicsTitle')} body={t('about.ethics')} />
        <AboutRow number="05" title={t('about.limitationsTitle')} body={t('about.limitations')} />
        <AboutRow number="06" title={t('about.privacyTitle')} body={t('about.privacy')} id="privacy" />
      </section>

      <section className="border-t border-line bg-surface">
        <div className="container-editorial flex flex-col items-start justify-between gap-6 py-14 sm:flex-row sm:items-center">
          <div>
            <p className="label-mono">{t('cta.label')}</p>
            <h2 className="mt-3 font-display text-3xl tracking-[-0.03em] text-ink">{t('about.storyTitle')}</h2>
          </div>
          <ButtonLink to="/studio" size="lg">
            {t('about.cta')}
            <ArrowUpRight size={15} aria-hidden="true" />
          </ButtonLink>
        </div>
      </section>
    </div>
  )
}

function AboutRow({ number, title, body, children, id }) {
  return (
    <div id={id} className="grid scroll-mt-24 gap-4 border-t border-line py-10 md:grid-cols-12 md:gap-8 lg:py-14">
      <div className="md:col-span-3">
        <span className="font-mono text-[10px] tracking-[0.18em] text-secondary">{number}</span>
        <p className="mt-2 font-mono text-[10px] uppercase tracking-[0.14em] text-secondary/70">GoToDev Art</p>
      </div>
      <div className="md:col-span-8 md:col-start-5">
        <h2 className="text-balance font-display text-3xl tracking-[-0.03em] text-ink">{title}</h2>
        <p className="mt-4 max-w-measure text-body leading-relaxed text-secondary">{body}</p>
        {children}
      </div>
    </div>
  )
}
