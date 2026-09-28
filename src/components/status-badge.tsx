import type { ProjectStatus } from '../data/projects'
import { cn } from '../lib/utils'

const STATUS_STYLES: Record<ProjectStatus['tone'], string> = {
  live: 'text-emerald-300 ring-emerald-400/35',
  progress: 'text-amber-200 ring-amber-400/35',
  retired: 'text-paper/65 ring-paper/20',
  research: 'text-sky-200 ring-sky-400/35',
}

/** Project status pill, designed for dark (ink) surfaces. */
export function StatusBadge({ status, className }: { status: ProjectStatus; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full bg-ink/80 px-2.5 py-1 font-mono text-[0.6rem] uppercase tracking-wider whitespace-nowrap ring-1 ring-inset',
        STATUS_STYLES[status.tone],
        className,
      )}
    >
      <span
        className={cn('h-1.5 w-1.5 rounded-full bg-current', status.tone === 'live' && 'animate-pulse')}
      />
      {status.label}
    </span>
  )
}
