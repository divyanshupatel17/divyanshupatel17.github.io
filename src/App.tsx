import { MotionConfig } from 'motion/react'

import { ClickSpark } from './components/ui/click-spark'
import { SectionAbout } from './components/sections/section-about'
import { SectionContact } from './components/sections/section-contact'
import { SectionHero } from './components/sections/section-hero'
import { SectionJourney } from './components/sections/section-journey'
import { SectionWork } from './components/sections/section-work'
import { SiteFooter } from './components/layout/site-footer'
import { SiteNav } from './components/layout/site-nav'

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
