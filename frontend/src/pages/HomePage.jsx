import { usePageMeta } from '../i18n/I18nProvider'
import { Hero } from '../components/landing/Hero'
import { StylesShowcase } from '../components/landing/StylesShowcase'
import { BeforeAfter } from '../components/landing/BeforeAfter'
import { Heritage } from '../components/landing/Heritage'
import { Workflow } from '../components/landing/Workflow'
import { SelectedWorks } from '../components/landing/SelectedWorks'
import { FinalCta } from '../components/landing/FinalCta'

export default function HomePage() {
  usePageMeta('meta.homeTitle', 'meta.homeDescription')

  return (
    <>
      <Hero />
      <StylesShowcase />
      <BeforeAfter />
      <Heritage />
      <Workflow />
      <SelectedWorks />
      <FinalCta />
    </>
  )
}
