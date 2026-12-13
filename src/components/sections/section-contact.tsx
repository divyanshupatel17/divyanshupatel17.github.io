import { ArrowUpRight, Check, Copy } from 'lucide-react'
import { useState } from 'react'

import { useProfile } from '../../hooks/use-profile'
import { useSocials } from '../ui/icons'
import { Reveal } from '../ui/motion-primitives'
import { ResumeButtons } from '../ui/resume-buttons'

export function SectionContact() {
  const profile = useProfile()
  const socials = useSocials().filter((s) => !s.href.startsWith('mailto:'))
  const email = profile.email?.professional ?? profile.email?.personal
  const [copied, setCopied] = useState(false)

  const copyEmail = async () => {
    if (!email) return
    try {
      await navigator.clipboard.writeText(email)
      setCopied(true)
      setTimeout(() => setCopied(false), 1800)
    } catch {
      window.location.href = `mailto:${email}`
    }
  }

  return (
    <section id="contact" className="pt-28 md:pt-40">
      <div className="shell">
        <Reveal className="border-t border-ink pt-10 md:pt-14">
          <h2 className="max-w-3xl text-[clamp(2.5rem,6vw,4.5rem)] font-semibold leading-[1.02] tracking-[-0.03em]">
            Let&apos;s build something.
          </h2>
          <p className="mt-5 max-w-xl text-[1.1rem] leading-relaxed text-ink-2">
            Open to software engineering, machine learning and full stack roles, and to research
            collaborations.
          </p>

          {email && (
            <div className="mt-10 flex flex-wrap items-center gap-3">
              <a
                href={`mailto:${email}`}
                className="text-[clamp(1.35rem,3vw,2rem)] font-medium tracking-[-0.015em] underline decoration-line decoration-1 underline-offset-[8px] transition-colors duration-150 hover:text-red hover:decoration-red"
              >
                {email}
              </a>
              <button
                type="button"
                onClick={copyEmail}
                aria-label={copied ? 'Email copied' : 'Copy email address'}
                className="grid h-10 w-10 place-items-center rounded-full border border-ink/20 transition-colors duration-150 hover:bg-ink hover:text-paper"
              >
                {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              </button>
              <span aria-live="polite" className="meta">
                {copied ? 'Copied' : ''}
              </span>
            </div>
          )}

          <div className="mt-10 flex flex-wrap items-center gap-x-8 gap-y-4">
            <ResumeButtons />
            <ul className="flex flex-wrap gap-x-6 gap-y-2 text-[0.95rem]">
              {socials.map(({ name, href }) => (
                <li key={name}>
                  <a href={href} target="_blank" rel="noreferrer" className="link-arrow text-ink-2">
                    {name}
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </Reveal>
      </div>
    </section>
  )
}
