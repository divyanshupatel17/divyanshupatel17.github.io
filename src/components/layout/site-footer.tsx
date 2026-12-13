import { Wordmark } from '../ui/wordmark'

export function SiteFooter() {
  return (
    <footer className="mt-28 overflow-hidden md:mt-40">
      <div className="shell">
        <p
          aria-hidden
          className="whitespace-nowrap text-center text-[clamp(2.5rem,12.4vw,9.8rem)] font-semibold leading-[0.8] tracking-[-0.055em]"
        >
          <Wordmark />
        </p>
        <div className="meta flex flex-wrap items-center justify-between gap-3 border-t border-line py-6 mt-8">
          <span>© 2026 Divyanshu Patel</span>
          <span className="order-last w-full text-[0.68rem] leading-relaxed sm:order-none sm:w-auto sm:max-w-md sm:text-center">
            NVIDIA and NVIDIA Inception are trademarks of NVIDIA Corporation.
          </span>
          <a href="#home" className="transition-colors duration-150 hover:text-ink">
            Back to top
          </a>
        </div>
      </div>
    </footer>
  )
}
