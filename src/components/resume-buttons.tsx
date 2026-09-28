import { ArrowDown, Eye } from 'lucide-react'

import { cn } from '../lib/utils'

export const RESUME_URL = '/resume.pdf'
export const RESUME_FILENAME = 'Divyanshu_Patel_Resume.pdf'

/** View (new tab) + Download pair. `tone` matches the surface it sits on. */
export function ResumeButtons({
  tone = 'dark',
  className,
}: {
  tone?: 'dark' | 'light'
  className?: string
}) {
  const dark = tone === 'dark'
  return (
    <div
      className={cn(
        'inline-flex items-stretch overflow-hidden rounded-full border',
        dark ? 'border-paper/25' : 'border-ink/20',
        className,
      )}
    >
      <a
        href={RESUME_URL}
        target="_blank"
        rel="noreferrer"
        className={cn(
          'label group inline-flex items-center gap-2 px-5 py-3.5 transition-colors sm:px-6',
          dark ? 'text-paper hover:bg-paper hover:text-ink' : 'text-ink hover:bg-ink hover:text-paper',
        )}
      >
        <Eye className="h-3.5 w-3.5" />
        View Resume
      </a>
      <a
        href={RESUME_URL}
        download={RESUME_FILENAME}
        aria-label="Download resume as PDF"
        title="Download PDF"
        className={cn(
          'label group inline-flex items-center gap-2 border-l px-4 py-3.5 transition-colors',
          dark
            ? 'border-paper/25 text-paper hover:bg-red hover:text-primary-foreground'
            : 'border-ink/20 text-ink hover:bg-red hover:text-primary-foreground',
        )}
      >
        <ArrowDown className="h-3.5 w-3.5 transition-transform group-hover:translate-y-0.5" />
        <span className="hidden sm:inline">PDF</span>
      </a>
    </div>
  )
}
