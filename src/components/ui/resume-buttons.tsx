import { ArrowDown } from 'lucide-react'

import { cn } from '../../lib/utils'

export const RESUME_URL = '/resume.pdf'
export const RESUME_FILENAME = 'Divyanshu_Patel_Resume.pdf'

/** View the resume in a new tab, or download the PDF directly. */
export function ResumeButtons({ className }: { className?: string }) {
  return (
    <div className={cn('inline-flex items-stretch overflow-hidden rounded-full border border-ink/20', className)}>
      <a
        href={RESUME_URL}
        target="_blank"
        rel="noreferrer"
        className="px-5 py-3 text-[0.95rem] font-medium transition-colors duration-150 hover:bg-ink hover:text-paper"
      >
        View resume
      </a>
      <a
        href={RESUME_URL}
        download={RESUME_FILENAME}
        aria-label="Download resume as PDF"
        title="Download PDF"
        className="grid place-items-center border-l border-ink/20 px-4 transition-colors duration-150 hover:bg-red hover:text-white"
      >
        <ArrowDown className="h-4 w-4" />
      </a>
    </div>
  )
}
