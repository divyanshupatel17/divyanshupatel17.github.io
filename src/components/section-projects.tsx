import { ArrowRight, ArrowUpRight, ExternalLink, FileText, Github, Play } from 'lucide-react'
import { motion, useScroll } from 'motion/react'
import { useEffect, useRef, useState } from 'react'

import { projectCategories, type Project } from '../data/projects'
import { Magnet, Reveal } from './motion-primitives'
import { cn } from '../lib/utils'

const pad = (n: number) => String(n).padStart(2, '0')

// Notable affiliations/tags called out with a filled red chip instead of an outline one.
const HIGHLIGHT_TAGS = new Set(['aws', 'isro', 'hackathon'])

// Where a category counts as "current": its header has scrolled above this share of the viewport.
const ACTIVE_LINE = 0.4

/** Plays only while on screen, so a dozen cards don't decode the same clip at once. */
function PreviewVideo() {
  const ref = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = ref.current
    if (!video) return
    const io = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) video.play().catch(() => {})
        else video.pause()
      },
      { rootMargin: '120px 0px' },
    )
    io.observe(video)
    return () => io.disconnect()
  }, [])

  return (
    <video
      ref={ref}
      src="/videos/project-preview.mp4"
      muted
      loop
      playsInline
      preload="metadata"
      className="absolute inset-0 h-full w-full object-cover opacity-55 transition-opacity duration-500 group-hover:opacity-30 group-focus-within:opacity-30"
    />
  )
}

function ProjectCard({ project, centered }: { project: Project; centered: boolean }) {
  const { links } = project
  const primaryLink = links.website ?? links.playStore ?? links.paper ?? links.presentation ?? links.github

  const linkItems = [
    links.github && { href: links.github, label: 'GitHub', Icon: Github },
    links.playStore && { href: links.playStore, label: 'Play Store', Icon: Play },
    links.website && { href: links.website, label: 'Live Demo', Icon: ExternalLink },
    links.paper && { href: links.paper, label: 'Paper', Icon: FileText },
  ].filter(Boolean) as { href: string; label: string; Icon: typeof Play }[]

  return (
    <Reveal className={cn(centered && 'sm:col-span-2 sm:mx-auto sm:w-[calc(50%-0.5rem)]')}>
      {/* tabIndex lets a tap on touch screens reveal the hover details via focus-within */}
      <div
        tabIndex={0}
        className="group relative aspect-video w-full overflow-hidden rounded-lg border border-border bg-ink-soft outline-none transition-colors hover:border-red/50 focus-within:border-red/50"
      >
        <PreviewVideo />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-ink via-ink/50 to-ink/10 transition-opacity duration-300 group-hover:opacity-90 group-focus-within:opacity-90" />

        {primaryLink && (
          <a
            href={primaryLink}
            target="_blank"
            rel="noreferrer"
            aria-label={`Open ${project.name}`}
            className="absolute right-3 top-3 z-20 grid h-8 w-8 place-items-center rounded-full border border-paper/25 bg-ink/50 text-paper backdrop-blur transition-colors hover:border-red hover:bg-red"
          >
            <ArrowUpRight className="h-4 w-4" />
          </a>
        )}

        <div className="absolute inset-0 z-10 flex flex-col justify-between p-3.5 sm:p-4">
          <div className="pr-10">
            <h3 className="display text-lg text-paper sm:text-2xl">{project.name}</h3>
            <p className="mt-1 line-clamp-2 max-w-sm font-mono text-[0.62rem] leading-snug text-paper/70 transition-all duration-300 sm:text-[0.68rem] group-hover:line-clamp-none group-focus-within:line-clamp-none">
              {project.shortDesc}
            </p>
          </div>

          <div className="flex min-h-0 flex-1 translate-y-1 flex-col justify-end gap-1.5 overflow-hidden py-1.5 opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:translate-y-0 group-focus-within:opacity-100 sm:gap-2 sm:py-2">
            <div className="flex flex-wrap gap-1.5">
              {project.competition && (
                <span className="rounded-full border border-red bg-red px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-wide text-primary-foreground sm:text-[0.58rem]">
                  {project.competition.split(',')[0]}
                </span>
              )}
              {project.tags.map((tag) => (
                <span
                  key={tag}
                  className={cn(
                    'rounded-full border px-2 py-0.5 font-mono text-[0.55rem] uppercase tracking-wide sm:text-[0.58rem]',
                    HIGHLIGHT_TAGS.has(tag.toLowerCase())
                      ? 'border-red bg-red text-primary-foreground'
                      : 'border-paper/30 text-paper/80',
                  )}
                >
                  {tag.replace(/-/g, ' ')}
                </span>
              ))}
            </div>
            <p className="line-clamp-2 max-w-md font-mono text-[0.58rem] leading-relaxed text-paper/60 sm:text-[0.6rem]">
              {project.techStack.join(' · ')}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            {linkItems.length === 0 && (
              <span className="font-mono text-[0.62rem] text-paper/50">No longer online</span>
            )}
            {linkItems.map(({ href, label, Icon }) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1.5 font-mono text-[0.62rem] text-paper/85 transition-colors hover:text-red"
              >
                <Icon className="h-3.5 w-3.5" />
                {label}
              </a>
            ))}
          </div>
        </div>
      </div>
    </Reveal>
  )
}

export function SectionProjects() {
  const [active, setActive] = useState(0)
  const groupRefs = useRef<(HTMLDivElement | null)[]>([])
  const listRef = useRef<HTMLDivElement>(null)
  const chipRowRef = useRef<HTMLDivElement>(null)
  const chipRefs = useRef<(HTMLButtonElement | null)[]>([])

  const { scrollYProgress } = useScroll({
    target: listRef,
    offset: [`start ${ACTIVE_LINE * 100}%`, `end ${ACTIVE_LINE * 100}%`],
  })

  useEffect(() => {
    const onScroll = () => {
      const line = window.innerHeight * ACTIVE_LINE
      let idx = 0
      groupRefs.current.forEach((el, i) => {
        if (el && el.getBoundingClientRect().top <= line) idx = i
      })
      setActive(idx)
    }
    let frame = 0
    const onScrollFrame = () => {
      if (!frame) frame = requestAnimationFrame(() => {
        frame = 0
        onScroll()
      })
    }
    onScroll()
    window.addEventListener('scroll', onScrollFrame, { passive: true })
    window.addEventListener('resize', onScrollFrame)
    return () => {
      window.removeEventListener('scroll', onScrollFrame)
      window.removeEventListener('resize', onScrollFrame)
      cancelAnimationFrame(frame)
    }
  }, [])

  // Keep the active mobile chip visible without touching the page's vertical scroll.
  useEffect(() => {
    const row = chipRowRef.current
    const chip = chipRefs.current[active]
    if (!row || !chip) return
    row.scrollTo({ left: chip.offsetLeft - row.clientWidth / 2 + chip.offsetWidth / 2, behavior: 'smooth' })
  }, [active])

  const goTo = (i: number) => {
    groupRefs.current[i]?.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }

  return (
    <section id="projects" className="section-pad relative overflow-clip bg-ink">
      <div aria-hidden className="grid-texture absolute inset-0 opacity-50" />

      <div className="relative mx-auto w-full max-w-[1400px] px-5 md:px-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12">
          {/* Pinned index: stays put while the project list scrolls past on the right */}
          <aside className="lg:sticky lg:top-28 lg:self-start">
            <Reveal className="label flex items-center gap-3 text-muted-foreground">
              <span>A Few Things I Built</span>
            </Reveal>

            <h2 className="display mt-3 text-[clamp(2.1rem,4.6vw,3.2rem)]">
              <Reveal>Ideas into</Reveal>
              <Reveal delay={0.08} className="mt-1 flex items-center gap-2">
                <span className="text-red">Real Products.</span>
                <ArrowUpRight className="h-5 w-5 shrink-0 text-paper" />
              </Reveal>
            </h2>

            <nav aria-label="Project categories" className="relative mt-8 hidden lg:flex lg:flex-col">
              <span aria-hidden className="absolute bottom-0 left-0 top-0 w-0.5 bg-border" />
              <motion.span
                aria-hidden
                className="absolute left-0 top-0 h-full w-0.5 origin-top bg-red"
                style={{ scaleY: scrollYProgress }}
              />
              {projectCategories.map((cat, i) => (
                <button
                  key={cat.key}
                  onClick={() => goTo(i)}
                  aria-current={i === active ? 'true' : undefined}
                  className={cn(
                    'label flex items-center justify-between gap-3 py-3 pl-5 text-left transition-colors',
                    i === active ? 'text-paper' : 'text-muted-foreground hover:text-paper',
                  )}
                >
                  <span className="flex items-center gap-2.5">
                    <span
                      className={cn(
                        'h-1.5 w-1.5 rounded-full transition-colors',
                        i === active ? 'bg-red' : 'bg-transparent',
                      )}
                    />
                    {cat.label}
                  </span>
                  <span className="font-mono text-[0.65rem]">{pad(i + 1)}</span>
                </button>
              ))}
            </nav>

            <p className="mt-5 hidden font-mono text-[0.65rem] text-muted-foreground lg:block">
              <span className="text-paper">{pad(active + 1)}</span> / {pad(projectCategories.length)}
              <span className="mx-2 text-red">·</span>
              {projectCategories[active].projects.length} projects
            </p>

            <Reveal delay={0.2} className="mt-8 hidden lg:block">
              <Magnet strength={8}>
                <a
                  href="https://github.com/divyanshupatel17"
                  target="_blank"
                  rel="noreferrer"
                  className="label group inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-2.5 text-paper transition-colors hover:border-red hover:bg-red"
                >
                  <Github className="h-3.5 w-3.5" />
                  View All Projects
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </a>
              </Magnet>
            </Reveal>
          </aside>

          <div ref={listRef} className="relative">
            {/* Mobile: the index becomes a sticky chip bar under the floating nav */}
            <div className="sticky top-[5.5rem] z-40 -mx-5 mb-2 border-y border-border bg-ink/95 md:-mx-10 lg:hidden">
              <div
                ref={chipRowRef}
                className="flex gap-2 overflow-x-auto px-5 py-2.5 [scrollbar-width:none] md:px-10 [&::-webkit-scrollbar]:hidden"
              >
                {projectCategories.map((cat, i) => (
                  <button
                    key={cat.key}
                    ref={(el) => {
                      chipRefs.current[i] = el
                    }}
                    onClick={() => goTo(i)}
                    className={cn(
                      'label shrink-0 rounded-full border px-3.5 py-2 transition-colors',
                      i === active
                        ? 'border-red bg-red text-primary-foreground'
                        : 'border-border text-muted-foreground',
                    )}
                  >
                    {pad(i + 1)} {cat.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-12 lg:space-y-16">
              {projectCategories.map((cat, gi) => (
                <div
                  key={cat.key}
                  ref={(el) => {
                    groupRefs.current[gi] = el
                  }}
                  className="scroll-mt-40 lg:scroll-mt-28"
                >
                  <div className="mb-4 flex items-baseline gap-3 pt-4 lg:pt-0">
                    <span className="font-mono text-xs text-red">{pad(gi + 1)}</span>
                    <h3 className="label text-paper">{cat.label}</h3>
                    <span className="h-px flex-1 bg-border" />
                    <span className="font-mono text-[0.65rem] text-muted-foreground">
                      {pad(cat.projects.length)}
                    </span>
                  </div>
                  <div className="grid gap-4 sm:grid-cols-2">
                    {cat.projects.map((project, i) => (
                      <ProjectCard
                        key={project.id}
                        project={project}
                        centered={cat.projects.length % 2 === 1 && i === cat.projects.length - 1}
                      />
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <a
              href="https://github.com/divyanshupatel17"
              target="_blank"
              rel="noreferrer"
              className="label group mt-10 inline-flex items-center gap-2 rounded-full border border-paper/25 px-5 py-2.5 text-paper transition-colors hover:border-red hover:bg-red lg:hidden"
            >
              <Github className="h-3.5 w-3.5" />
              View All Projects
              <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
            </a>
          </div>
        </div>
      </div>
    </section>
  )
}
