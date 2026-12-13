import { useSocials } from '../ui/icons'
import { Reveal } from '../ui/motion-primitives'
import { ResumeButtons } from '../ui/resume-buttons'

const facts = [
  { value: '15K+', label: 'people using my apps' },
  { value: '4', label: 'products live in production' },
  { value: 'NVIDIA', label: 'Inception program member, via Postmochi' },
  { value: '20+', label: 'hackathons entered' },
]

export function SectionHero() {
  const socials = useSocials()

  return (
    <section id="home" className="pt-28 md:pt-36">
      <div className="shell">
        <div className="grid items-end gap-12 lg:grid-cols-[minmax(0,1fr)_340px] lg:gap-16 xl:grid-cols-[minmax(0,1fr)_380px]">
          <Reveal>
            <p className="flex items-center gap-2 text-[0.95rem] text-ink-3">
              <span aria-hidden className="h-2 w-2 rounded-full bg-red" />
              Looking for software engineering and ML roles
            </p>

            <h1 className="mt-6 text-[clamp(3rem,8.6vw,6.75rem)] font-semibold leading-[0.95] tracking-[-0.035em]">
              Divyanshu Patel
            </h1>

            <p className="mt-7 max-w-2xl text-[clamp(1.25rem,2.2vw,1.6rem)] leading-snug tracking-[-0.01em] text-ink-2">
              Founder and CTO of{' '}
              <a href="https://postmochi.com/" target="_blank" rel="noreferrer" className="text-ink underline decoration-line decoration-1 underline-offset-[6px] transition-colors hover:decoration-red">
                Postmochi
              </a>
              . Computer Science student at VIT Chennai, previously a research trainee at ISRO.
            </p>

            <p className="mt-5 max-w-xl leading-relaxed text-ink-3">
              I take products from idea to production: Android apps on Google Play, a serverless AI
              SaaS, and research in graph neural networks and computer vision.
            </p>

            <div className="mt-9 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="rounded-full bg-ink px-6 py-3 text-[0.95rem] font-medium text-paper transition-colors duration-150 hover:bg-red"
              >
                See my work
              </a>
              <ResumeButtons />
            </div>

            <ul className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem]">
              {socials.map(({ name, href }) => (
                <li key={name}>
                  <a
                    href={href}
                    target={href.startsWith('mailto:') ? undefined : '_blank'}
                    rel="noreferrer"
                    className="link-arrow text-ink-2"
                  >
                    {name}
                  </a>
                </li>
              ))}
            </ul>
          </Reveal>

          <Reveal delay={0.1} className="mx-auto w-full max-w-[340px] lg:mx-0 lg:max-w-none">
            <figure>
              <img
                src="/portrait.webp"
                alt="Divyanshu Patel"
                width={720}
                height={900}
                className="aspect-[4/5] w-full rounded-2xl object-cover"
              />
              <figcaption className="meta mt-3 flex justify-between">
                <span>Chennai, India</span>
                <span>B.Tech CSE, AI and ML, 2027</span>
              </figcaption>
            </figure>
          </Reveal>
        </div>

        <div className="mt-16 grid grid-cols-2 border-t border-line md:mt-20 lg:grid-cols-4">
          {facts.map((f, i) => (
            <div
              key={f.label}
              className={
                'border-line py-6 pr-4 ' +
                (i % 2 === 1 ? 'border-l pl-5 ' : '') +
                (i >= 2 ? 'border-t lg:border-t-0 ' : '') +
                (i === 2 ? 'lg:border-l lg:pl-5' : '')
              }
            >
              <p className="text-[clamp(1.75rem,3vw,2.4rem)] font-semibold leading-none tracking-[-0.02em]">
                {f.value}
              </p>
              <p className="mt-2 text-[0.9rem] leading-snug text-ink-3">{f.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  )
}
