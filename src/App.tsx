import { MotionConfig } from 'motion/react'

import { ClickSpark } from './components/click-spark'
import { SectionAbout } from './components/section-about'
import { SectionContact } from './components/section-contact'
import { SectionHero } from './components/section-hero'
import { SectionJourney } from './components/section-journey'
import { SectionWork } from './components/section-work'
import { SiteFooter } from './components/site-footer'
import { SiteNav } from './components/site-nav'

export default function App() {
  return (
    <MotionConfig reducedMotion="user">
      <a
        href="#work"
        className="sr-only z-[60] rounded-full bg-ink px-4 py-2 text-paper focus:not-sr-only focus:fixed focus:left-4 focus:top-4"
      >
        Skip to work
      </a>
      <SiteNav />
      <main>
        <SectionHero />
        <SectionWork />
        <SectionJourney />
        <SectionAbout />
        <SectionContact />
      </main>
      <SiteFooter />
      <ClickSpark />
    </MotionConfig>
  )
}
