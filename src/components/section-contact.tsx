import { ArrowUpRight, Check, Copy, Mail } from 'lucide-react'
import { useState } from 'react'

import { useProfile } from '../hooks/use-profile'
import { InteractiveGlobe } from './interactive-globe'
import { SiteFooter } from './site-footer'
import { Reveal } from './motion-primitives'
import { ResumeButtons } from './resume-buttons'

export function SectionContact() {
  const profile = useProfile()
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
    <section id="contact" className="relative flex flex-col overflow-hidden bg-ink">
      <div aria-hidden className="grid-texture absolute inset-0 opacity-40" />

      <div className="relative flex flex-col pt-24 md:pt-28">
        <div className="relative mx-auto w-full max-w-[1400px] px-5 md:px-10">
          {/* Globe: large, centered, cropped to just its top dome behind the heading */}
          <div className="absolute inset-x-0 -top-6 z-0 h-[260px] overflow-hidden sm:h-[320px] md:h-[380px] lg:h-[440px]">
            <InteractiveGlobe />
            <div
              aria-hidden
              className="pointer-events-none absolute inset-0"
              style={{
                background: 'linear-gradient(180deg, transparent 55%, var(--ink) 100%)',
              }}
            />
          </div>

          <div className="relative z-10 pb-10 pt-4 md:pb-14">
            <Reveal className="label flex items-center gap-3 text-muted-foreground">
              <span>Let&apos;s Make Something</span>
            </Reveal>

            <div className="mt-3 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_auto] lg:items-end">
              <div>
                <h2 className="display text-[clamp(2.6rem,6vw,4.4rem)]">
                  <Reveal>Get in</Reveal>
                  <Reveal delay={0.08} className="mt-1 text-red md:mt-2">
                    Touch.
                  </Reveal>
                </h2>
                <Reveal delay={0.14}>
                  <p className="mt-3 max-w-md font-mono text-sm leading-relaxed text-muted-foreground">
                    Open to internships, full time roles, research collaborations or just a good
                    conversation. Drop me a hi.
                  </p>
                </Reveal>
              </div>

              <Reveal delay={0.16} className="flex flex-col items-start gap-4 lg:items-end">
                {email && (
                  <div className="flex max-w-full items-stretch overflow-hidden rounded-full border border-border bg-ink/60 backdrop-blur">
                    <a
                      href={`mailto:${email}`}
                      className="group flex min-w-0 items-center gap-3 py-2 pl-2 pr-4 transition-colors hover:text-red"
                    >
                      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-red text-primary-foreground">
                        <Mail className="h-4 w-4" />
                      </span>
                      <span className="truncate font-mono text-xs sm:text-sm">{email}</span>
                      <ArrowUpRight className="h-4 w-4 shrink-0 opacity-60 transition-transform group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
                    </a>
                    <button
                      type="button"
                      onClick={copyEmail}
                      aria-label={copied ? 'Email copied' : 'Copy email address'}
                      className="grid w-12 shrink-0 place-items-center border-l border-border text-paper/70 transition-colors hover:bg-paper hover:text-ink"
                    >
                      {copied ? <Check className="h-4 w-4 text-emerald-400" /> : <Copy className="h-4 w-4" />}
                    </button>
                  </div>
                )}
                <ResumeButtons tone="dark" />
              </Reveal>
            </div>
          </div>
        </div>

        {/* Cinematic DIVYANSHU signoff */}
        <div className="relative z-10">
          <h2
            aria-hidden
            className="display w-full select-none text-center text-[clamp(4rem,19vw,15rem)] leading-[0.82] tracking-tighter"
            style={{
              background: 'linear-gradient(180deg, var(--red) 0%, var(--red-deep) 60%, var(--ink) 100%)',
              WebkitBackgroundClip: 'text',
              backgroundClip: 'text',
              color: 'transparent',
            }}
          >
            Divyanshu
          </h2>
          <span className="sr-only">Divyanshu Patel</span>

          <div className="label relative mt-2 flex flex-wrap items-center justify-center gap-x-4 gap-y-2 px-5 pb-5 text-muted-foreground">
            <span>Keep Exploring</span>
            <span className="text-red">/</span>
            <span>Keep Building</span>
            <span className="text-red">/</span>
            <span>Keep Going</span>
          </div>
        </div>
      </div>

      <SiteFooter />
    </section>
  )
}
