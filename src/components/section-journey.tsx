import { ArrowUpRight, Briefcase, GraduationCap, Rocket, Satellite, Trophy } from 'lucide-react'

import { journey, type JourneyEntry, type JourneyKind } from '../data/journey'
import { allProjects, projectStatus, type Project } from '../data/projects'
import { Reveal } from './motion-primitives'
import { StatusBadge } from './status-badge'
import { cn } from '../lib/utils'

const KIND_ICONS: Record<JourneyKind, typeof Trophy> = {
  Education: GraduationCap,
  Research: Satellite,
  Product: Rocket,
  Competition: Trophy,
}

const SHIP_LOG_IDS = ['findr', 'testloop', 'toolhub', 'dotxwidgets', 'schemasetu', 'vit_verse']

function platformOf(p: Project) {
  const parts = [
    p.links.playStore && 'Android',
    p.links.website && 'Web',
    p.links.github && 'Open source',
  ].filter(Boolean)
  return parts.length ? parts.join(' · ') : 'Campus platform'
}

const shipLog = SHIP_LOG_IDS.map((id) => allProjects.find((p) => p.id === id)).filter(
  (p): p is Project => Boolean(p),
)

// Years in order of first appearance, entries grouped under them.
const years = journey.reduce<{ year: string; entries: JourneyEntry[] }[]>((acc, entry) => {
  const group = acc.find((g) => g.year === entry.year)
  if (group) group.entries.push(entry)
  else acc.push({ year: entry.year, entries: [entry] })
  return acc
}, [])

function TimelineEntry({ entry }: { entry: JourneyEntry }) {
  const Icon = KIND_ICONS[entry.kind]
  return (
    <li className="relative pl-10 sm:pl-12">
      <span
        className={cn(
          'absolute left-0 top-0 grid h-7 w-7 place-items-center rounded-full border sm:h-8 sm:w-8',
          entry.upcoming
            ? 'border-dashed border-ink/40 bg-paper text-ink/50'
            : 'border-ink bg-ink text-paper',
        )}
      >
        <Icon className="h-3.5 w-3.5" />
      </span>

      <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
        <span className="label text-red">{entry.kind}</span>
        {entry.when && (
          <span className="font-mono text-[0.68rem] text-ink/50">
            {entry.when} {entry.year}
          </span>
        )}
        {entry.upcoming && (
          <span className="rounded-full border border-ink/25 px-2 py-0.5 font-mono text-[0.58rem] uppercase tracking-wider text-ink/60">
            Upcoming
          </span>
        )}
      </div>
      <h3 className="mt-1.5 font-display text-lg uppercase leading-tight tracking-wide sm:text-xl">
        {entry.title}
      </h3>
      <p className="mt-0.5 font-mono text-xs text-ink/70">{entry.place}</p>
      <p className="mt-2 max-w-xl font-mono text-xs leading-relaxed text-ink/55">{entry.body}</p>
      {entry.link && (
        <a
          href={entry.link.href}
          target="_blank"
          rel="noreferrer"
          className="label group mt-3 inline-flex items-center gap-1.5 text-ink/70 transition-colors hover:text-red"
        >
          {entry.link.label}
          <ArrowUpRight className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
        </a>
      )}
    </li>
  )
}

export function SectionJourney() {
  return (
    <section id="journey" className="section-pad relative overflow-clip bg-paper text-ink">
      <div aria-hidden className="grid-texture-light absolute inset-0 opacity-70" />

      <div className="relative mx-auto w-full max-w-[1400px] px-5 md:px-10">
        <div className="grid gap-4 lg:grid-cols-[1fr_auto] lg:items-end">
          <div>
            <Reveal className="label text-ink/50">Things I&apos;ve Done</Reveal>
            <h2 className="display mt-3 text-[clamp(2.3rem,5.2vw,3.8rem)]">
              <Reveal>The Journey</Reveal>
              <Reveal delay={0.08} className="mt-1">
                So <span className="text-red">Far.</span>
              </Reveal>
            </h2>
          </div>
          <Reveal delay={0.14}>
            <p className="max-w-md font-mono text-sm leading-relaxed text-ink/65">
              Where I studied, what I researched, the competitions I entered and the products I
              shipped, plus where each of them stands today.
            </p>
          </Reveal>
        </div>

        <div className="mt-10 grid gap-10 lg:mt-14 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
          <div className="space-y-10">
            {years.map(({ year, entries }) => (
              <Reveal key={year} className="grid gap-4 sm:grid-cols-[88px_1fr] sm:gap-6">
                  <p className="display text-4xl leading-none text-ink/15 sm:pt-0.5 sm:text-5xl">
                    {year}
                  </p>
                  <ol className="relative space-y-7 before:absolute before:bottom-2 before:left-[13px] before:top-8 before:w-px before:bg-ink/15 sm:before:left-[15px]">
                    {entries.map((entry) => (
                      <TimelineEntry key={entry.title} entry={entry} />
                    ))}
                  </ol>
              </Reveal>
            ))}
          </div>

          <Reveal delay={0.1} className="lg:sticky lg:top-28 lg:self-start">
            <div className="overflow-hidden rounded-xl bg-ink text-paper shadow-[0_30px_60px_-30px_rgba(0,0,0,0.55)]">
              <div className="flex items-center justify-between gap-3 border-b border-border px-5 py-4">
                <div>
                  <p className="label text-muted-foreground">Ship Log</p>
                  <p className="mt-1 font-display text-lg uppercase tracking-wide">
                    Where things stand
                  </p>
                </div>
                <Briefcase className="h-5 w-5 text-red" />
              </div>

              <ul className="divide-y divide-border">
                {shipLog.map((p) => {
                  const href = p.links.playStore ?? p.links.website ?? p.links.github ?? undefined
                  const Row = href ? 'a' : 'div'
                  return (
                    <li key={p.id}>
                      <Row
                        {...(href ? { href, target: '_blank', rel: 'noreferrer' } : {})}
                        className={cn(
                          'group flex items-center gap-3 px-5 py-3.5',
                          href && 'transition-colors hover:bg-ink-soft',
                        )}
                      >
                        <div className="min-w-0 flex-1">
                          <p className="truncate font-display text-base uppercase tracking-wide">
                            {p.name}
                          </p>
                          <p className="truncate font-mono text-[0.65rem] text-paper/50">
                            {p.id === 'vit_verse' ? '7,000+ active users at peak' : platformOf(p)}
                          </p>
                        </div>
                        <StatusBadge status={projectStatus(p)} className="shrink-0" />
                        {href && (
                          <ArrowUpRight className="hidden h-4 w-4 shrink-0 text-paper/40 transition-colors group-hover:text-red sm:block" />
                        )}
                      </Row>
                    </li>
                  )
                })}
              </ul>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  )
}
