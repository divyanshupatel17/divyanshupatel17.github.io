import { ArrowUpRight } from 'lucide-react'

import { journey, type JourneyEntry } from '../../data/journey'
import { cn } from '../../lib/utils'
import { Reveal } from '../ui/motion-primitives'

// Years in order of first appearance, entries grouped under them.
const years = journey.reduce<{ year: string; entries: JourneyEntry[] }[]>((acc, entry) => {
  const group = acc.find((g) => g.year === entry.year)
  if (group) group.entries.push(entry)
  else acc.push({ year: entry.year, entries: [entry] })
  return acc
}, [])

function Entry({ entry }: { entry: JourneyEntry }) {
  return (
    <li className="grid gap-1 border-t border-line py-6 sm:grid-cols-[110px_minmax(0,1fr)] sm:gap-6">
      <p className="meta pt-1">{entry.when ?? ''}</p>
      <div>
        <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
          <h4 className={cn('text-[1.15rem] font-semibold tracking-[-0.01em]', entry.upcoming && 'text-ink-3')}>
            {entry.title}
          </h4>
          {entry.upcoming && <span className="meta">Upcoming</span>}
        </div>
        <p className="mt-0.5 text-[0.95rem] text-ink-3">{entry.place}</p>
        <p className="mt-2 max-w-2xl leading-relaxed text-ink-2">{entry.body}</p>
        {entry.link && (
          <a
            href={entry.link.href}
            target="_blank"
            rel="noreferrer"
            className="link-arrow mt-3 text-[0.92rem] font-medium"
          >
            {entry.link.label}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        )}
      </div>
    </li>
  )
}

export function SectionJourney() {
  return (
    <section id="journey" className="pt-28 md:pt-40">
      <div className="shell grid gap-12 lg:grid-cols-[300px_minmax(0,1fr)] lg:gap-16">
        <Reveal className="lg:sticky lg:top-28 lg:self-start">
          <h2 className="text-[clamp(2.5rem,5.5vw,4rem)] font-semibold leading-none tracking-[-0.03em]">
            Journey
          </h2>
          <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-2">
            From a first product in 2024 to founding a company, with research at ISRO in between.
          </p>
        </Reveal>

        <div className="space-y-12">
          {years.map(({ year, entries }) => (
            <Reveal key={year}>
              <h3 className="text-[1.6rem] font-semibold tracking-[-0.02em] text-ink-3">{year}</h3>
              <ol className="mt-3">
                {entries.map((entry) => (
                  <Entry key={entry.title} entry={entry} />
                ))}
              </ol>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  )
}
