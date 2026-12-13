import { cn } from '../../lib/utils'

/** The lowercase two colour name used in the nav and, very large, in the footer. */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span className={cn('lowercase', className)}>
      divyanshu<span className="text-red"> patel</span>
    </span>
  )
}
