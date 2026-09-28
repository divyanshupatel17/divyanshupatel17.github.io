import { ArrowRight } from 'lucide-react'

import { AsciiPortrait } from './ascii-portrait'
import { useSocials } from './icons'
import { Magnet, Reveal, RevealWords } from './motion-primitives'
import { ResumeButtons } from './resume-buttons'

const now = [
  { label: 'Studying', value: 'B.Tech CSE (AI & ML), VIT Chennai' },
  { label: 'Recently', value: 'Research Trainee, URSC ISRO' },
  { label: 'Shipping', value: 'Findr, ToolHub, TestLoop, DotX' },
]

export function SectionHero() {
  const socials = useSocials()

  return (
    <section
      id="home"
      className="relative z-10 flex flex-col bg-ink pt-24 md:pt-28 lg:min-h-[min(100svh,960px)]"
    >
      <div aria-hidden className="grid-texture absolute inset-0 opacity-60" />

      <div className="relative mx-auto grid w-full max-w-[1400px] flex-1 items-stretch gap-6 px-5 md:px-10 lg:grid-cols-[1fr_1fr] lg:gap-4">
        <div className="flex flex-col justify-center py-4 lg:py-10">
          <Reveal className="label inline-flex items-center gap-2.5 text-muted-foreground">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-red opacity-60" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-red" />
            </span>
            Open to opportunities
          </Reveal>

          <h1 className="display mt-5 text-[clamp(3rem,9vw,6.4rem)] leading-[1.02]">
            <span className="block">
              <RevealWords text="I'm" />
            </span>
            <span className="block text-red">
              <RevealWords text="Divyanshu" />
            </span>
            <span className="block">
              <RevealWords text="Patel" />
            </span>
          </h1>

          <Reveal delay={0.15} className="label mt-5 leading-relaxed text-paper">
            AI &amp; ML <span className="text-red">·</span> Full Stack{' '}
            <span className="text-red">·</span> Android
          </Reveal>

          <Reveal delay={0.22}>
            <p className="mt-4 max-w-lg font-mono text-sm leading-relaxed text-muted-foreground">
              Computer Science undergraduate building production software across graph neural
              networks, computer vision and full stack engineering. Four live products and GNN
              research at ISRO so far.
            </p>
          </Reveal>

          <Reveal delay={0.3} className="mt-7 flex flex-wrap items-center gap-3">
            <Magnet strength={8}>
              <a
                href="#projects"
                className="label group inline-flex items-center gap-2 rounded-full bg-red px-6 py-3.5 text-primary-foreground transition-colors hover:bg-red-deep sm:px-7"
              >
                View My Work
                <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
              </a>
            </Magnet>
            <ResumeButtons tone="dark" />
          </Reveal>

          <Reveal delay={0.38} className="mt-7 flex flex-wrap items-center gap-3">
            {socials.map(({ name, href, Icon }) => (
              <a
                key={name}
                href={href}
                target={href.startsWith('mailto:') ? undefined : '_blank'}
                rel="noreferrer"
                aria-label={name}
                className="grid h-11 w-11 shrink-0 place-items-center rounded-full border border-border text-paper transition-colors hover:border-red hover:bg-red"
              >
                <Icon className="h-[18px] w-[18px]" />
              </a>
            ))}
          </Reveal>
        </div>

        <div className="relative -mx-5 aspect-[3/2] sm:mx-auto sm:w-full sm:max-w-[560px] lg:mx-0 lg:max-w-none lg:aspect-auto lg:min-h-[520px]">
          {/* Same 3:2 frame as the source image, anchored to the bottom of the column */}
          <Reveal y={40} delay={0.1} className="absolute inset-x-0 bottom-0 lg:-right-10 lg:left-auto lg:w-[112%]">
            <AsciiPortrait src="/portrait-ascii.webp" alt="Divyanshu Patel" className="aspect-[3/2] w-full" />
          </Reveal>

          <div className="hand pointer-events-none absolute right-2 top-8 hidden text-2xl leading-tight text-paper lg:block">
            Keep
            <br />
            Exploring.
            <span className="mt-1 block h-0.5 w-16 -skew-x-12 bg-red" />
          </div>
        </div>
      </div>

      <div className="relative border-t border-border bg-ink/90">
        <dl className="mx-auto grid max-w-[1400px] px-5 sm:grid-cols-3 md:px-10">
          {now.map((item) => (
            <div
              key={item.label}
              className="flex items-baseline gap-3 border-border py-3.5 sm:flex-col sm:gap-1 sm:py-5 sm:pl-5 sm:first:pl-0 [&:not(:first-child)]:border-t sm:[&:not(:first-child)]:border-t-0 sm:[&:not(:first-child)]:border-l"
            >
              <dt className="label w-24 shrink-0 text-red sm:w-auto">{item.label}</dt>
              <dd className="font-mono text-xs leading-snug text-paper/85">{item.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  )
}
