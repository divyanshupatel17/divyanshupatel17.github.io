import { ArrowUpRight } from 'lucide-react'

import { products, research, type Project } from '../../data/projects'
import { cn } from '../../lib/utils'
import { Reveal } from '../ui/motion-primitives'
import { ProjectPreview } from '../preview/project-preview'

const LINK_LABELS: [keyof Project['links'], string][] = [
  ['website', 'Website'],
  ['app', 'Open app'],
  ['waitlist', 'Join the waitlist'],
  ['playStore', 'Google Play'],
  ['github', 'Code'],
  ['paper', 'Paper'],
]

function ProjectLinks({ project }: { project: Project }) {
  const items = LINK_LABELS.filter(([key]) => project.links[key])
  return (
    <ul className="flex flex-wrap gap-x-5 gap-y-1.5 text-[0.92rem]">
      {items.map(([key, label]) => (
        <li key={key}>
          <a href={project.links[key]} target="_blank" rel="noreferrer" className="link-arrow font-medium">
            {label}
            <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </li>
      ))}
    </ul>
  )
}

function Meta({ project }: { project: Project }) {
  return (
    <p className="meta flex flex-wrap items-center gap-x-2">
      {project.status === 'Live' && (
        <span className="inline-flex items-center gap-1.5 text-ink-2">
          <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-ink" />
          Live
        </span>
      )}
      {project.status === 'Beta' && <span className="text-ink-2">Private beta</span>}
      {project.status === 'Prototype' && <span className="text-ink-2">Prototype</span>}
      {project.status !== 'Research' && <span aria-hidden>/</span>}
      <span>{project.role}</span>
      {project.year && (
        <>
          <span aria-hidden>/</span>
          <span>{project.year}</span>
        </>
      )}
    </p>
  )
}

function Featured({ project }: { project: Project }) {
  return (
    // Above the cards that follow, so the 3D laptop can swing over them instead of under.
    <Reveal className="relative z-10">
      <article className="grid gap-8 lg:grid-cols-[minmax(0,1.45fr)_minmax(0,1fr)] lg:items-center lg:gap-12">
        <ProjectPreview preview={project.preview} name={project.name} />
        <div>
          <Meta project={project} />
          <h4 className="mt-3 text-[clamp(2rem,3.6vw,2.75rem)] font-semibold leading-none tracking-[-0.025em]">
            {project.name}
          </h4>
          {project.highlight && (
            <div className="mt-5 flex items-center gap-3">
              {project.badge ? (
                <img src={project.badge.src} alt={project.badge.alt} width={92} height={40} className="h-10 w-auto" />
              ) : (
                <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-red" />
              )}
              <p className="text-[0.95rem] leading-snug text-ink-2">{project.highlight}</p>
            </div>
          )}
          <p className="mt-5 text-[1.05rem] leading-relaxed text-ink-2">{project.shortDesc}</p>
          {project.networks && (
            <p className="mt-4 text-[0.95rem] leading-relaxed">
              <span className="text-ink-3">Publishes to </span>
              {project.networks.join(', ')}
            </p>
          )}
          <p className="meta mt-5">{project.techStack.join(', ')}</p>
          <div className="mt-6">
            <ProjectLinks project={project} />
          </div>
        </div>
      </article>
    </Reveal>
  )
}

function Card({ project, delay }: { project: Project; delay: number }) {
  return (
    <Reveal delay={delay} className="h-full">
      <article className="flex h-full flex-col">
        <ProjectPreview preview={project.preview} name={project.name} />
        <div className="mt-5 flex flex-1 flex-col">
          <Meta project={project} />
          <h4 className="mt-2 text-[1.35rem] font-semibold leading-tight tracking-[-0.015em]">{project.name}</h4>
          <p className="mt-2 leading-relaxed text-ink-2">{project.shortDesc}</p>
          <p className="meta mt-3">{project.techStack.join(', ')}</p>
          <div className="mt-auto pt-4">
            <ProjectLinks project={project} />
          </div>
        </div>
      </article>
    </Reveal>
  )
}

function Group({
  title,
  note,
  projects,
  columns,
}: {
  title: string
  note: string
  projects: Project[]
  columns: string
}) {
  const [first, ...rest] = projects
  return (
    <div>
      <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1 border-t border-ink pt-4">
        <h3 className="text-xl font-semibold tracking-[-0.01em]">{title}</h3>
        <p className="text-[0.95rem] text-ink-3">{note}</p>
      </div>
      <div className="mt-10">
        <Featured project={first} />
      </div>
      <div className={cn('mt-20 grid gap-x-8 gap-y-14 md:mt-28', columns)}>
        {rest.map((p, i) => (
          <Card key={p.id} project={p} delay={(i % 3) * 0.05} />
        ))}
      </div>
    </div>
  )
}

export function SectionWork() {
  return (
    <section id="work" className="pt-28 md:pt-36">
      <div className="shell">
        <Reveal className="max-w-2xl">
          <h2 className="text-[clamp(2.5rem,5.5vw,4rem)] font-semibold leading-none tracking-[-0.03em]">Work</h2>
          <p className="mt-5 text-[1.1rem] leading-relaxed text-ink-2">
            Products I built and still run, and research I have published or presented.
          </p>
        </Reveal>

        <div className="mt-16 space-y-24 md:mt-20 md:space-y-32">
          <Group
            title="Products"
            note={`${products.filter((p) => p.status === 'Live').length} live, used by 15K+ people`}
            projects={products}
            columns="md:grid-cols-2"
          />
          <Group
            title="Research"
            note="ISRO, capstone, papers and national competitions"
            projects={research}
            columns="md:grid-cols-2 lg:grid-cols-3"
          />
        </div>
      </div>
    </section>
  )
}
