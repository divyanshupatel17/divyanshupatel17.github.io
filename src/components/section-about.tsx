import { Compass, GraduationCap, Hammer, Satellite } from 'lucide-react'

import { AboutCollage } from './about-collage'
import { BorderGlow } from './border-glow'
import { CountUp, Reveal } from './motion-primitives'

const cards = [
  { Icon: GraduationCap, title: 'VIT Chennai', body: 'B.Tech CSE (AI & ML), 2023 to 2027. CGPA 8.73' },
  { Icon: Satellite, title: 'Research', body: 'GNN satellite routing at URSC, ISRO. Vision and medical AI' },
  { Icon: Hammer, title: 'Building', body: 'Android apps, web products and developer tools' },
  { Icon: Compass, title: 'Interests', body: 'Design, photography, travel and new ideas' },
]

const GLOW_COLORS = ['#ff6a52', '#d8101f', '#7a0710']

const stats = [
  { value: 12, suffix: '', label: 'Projects' },
  { value: 4, suffix: '', label: 'Live products' },
  { value: 7, suffix: 'K+', label: 'Peak users' },
  { value: 20, suffix: '+', label: 'Hackathons' },
]

export function SectionAbout() {
  return (
    <section
      id="about"
      className="section-pad relative overflow-hidden bg-paper text-ink"
    >
      <div aria-hidden className="grid-texture-light absolute inset-0 opacity-70" />

      <div className="relative mx-auto w-full max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-10 lg:grid-cols-[1fr_0.95fr] lg:items-center lg:gap-12">
          <div>
            <Reveal className="label flex items-center gap-3 text-ink/50">
              <span>Beyond the Code</span>
            </Reveal>

            <h2 className="display mt-4 text-[clamp(2.3rem,5.6vw,4.2rem)]">
              <Reveal>Curious mind.</Reveal>
              <Reveal delay={0.08} className="mt-1 md:mt-2">
                Creative <span className="text-red">builder.</span>
              </Reveal>
            </h2>

            <Reveal delay={0.14}>
              <p className="mt-4 max-w-xl font-mono text-sm leading-relaxed text-ink/70">
                I&apos;m a Computer Science student at VIT Chennai who likes taking ideas all the way to
                something people can use. That has meant Android apps on Google Play, open source
                developer tools, a campus platform that reached 7,000+ students, and graph neural
                network research for satellite routing at ISRO.
              </p>
            </Reveal>

            <div className="mt-7 grid grid-cols-2 gap-3">
              {cards.map(({ Icon, title, body }, i) => (
                <Reveal key={title} delay={0.06 * i} className="h-full">
                  <BorderGlow
                    className="group h-full"
                    backgroundColor="#f7f6f1"
                    borderRadius={6}
                    glowColor="355 86 46"
                    glowRadius={22}
                    glowIntensity={1.15}
                    edgeSensitivity={35}
                    coneSpread={28}
                    colors={GLOW_COLORS}
                    fillOpacity={0.32}
                  >
                    <div className="h-full p-3.5 sm:p-4">
                      <Icon className="h-5 w-5 text-ink transition-colors group-hover:text-red" />
                      <h3 className="mt-3 font-display text-sm uppercase tracking-wide sm:mt-4 sm:text-base">{title}</h3>
                      <p className="mt-1 font-mono text-[0.68rem] leading-relaxed text-ink/60">
                        {body}
                      </p>
                    </div>
                  </BorderGlow>
                </Reveal>
              ))}
            </div>

            <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-5 border-t border-ink/10 pt-6 min-[380px]:grid-cols-4 sm:gap-6">
              {stats.map((s, i) => (
                <Reveal key={s.label} delay={0.06 * i}>
                  <div>
                    <p className="display text-[1.9rem] text-red sm:text-4xl">
                      <CountUp to={s.value} suffix={s.suffix} />
                    </p>
                    <p className="label mt-2 text-[0.58rem] leading-snug tracking-[0.14em] text-ink/55 sm:text-[0.7rem] sm:tracking-[0.22em]">{s.label}</p>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal y={40}>
            <AboutCollage />
          </Reveal>
        </div>
      </div>
    </section>
  )
}
