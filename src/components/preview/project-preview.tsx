import { useEffect, useRef } from 'react'

import type { ProjectPreview as Preview } from '../../data/projects'
import { cn } from '../../lib/utils'
import { Laptop3D } from './laptop-3d'
import { ProjectViz } from './project-viz'

/**
 * Pins every animation inside `el` to the page clock (start time 0), so all previews share one
 * phase: site pages scroll on the same 12 s cycle and the diagrams loop twice in it. Off screen
 * they pause, and snap back into phase when they return.
 */
function useSyncedLoops(ref: React.RefObject<HTMLElement>) {
  useEffect(() => {
    const el = ref.current
    if (!el || !('getAnimations' in el)) return
    const io = new IntersectionObserver(
      ([entry]) => {
        for (const a of el.getAnimations({ subtree: true })) {
          if (entry.isIntersecting) a.startTime = 0
          else a.pause()
        }
      },
      { rootMargin: '80px 0px' },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [ref])
}

function AddressBar({ label }: { label: string }) {
  return (
    <div className="flex h-8 shrink-0 items-center gap-3 border-b border-white/10 bg-screen px-3.5">
      <span aria-hidden className="flex gap-1.5">
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
        <span className="h-2 w-2 rounded-full bg-white/15" />
      </span>
      <span className="truncate font-mono text-[11px] text-white/50">{label}</span>
    </div>
  )
}

function Screen({ preview, name }: { preview: Preview; name: string }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden [container-type:size]">
      {preview.kind === 'site' ? (
        <img
          src={preview.src}
          alt={`${name} website`}
          loading="lazy"
          decoding="async"
          draggable={false}
          className="page-scroll block w-full"
        />
      ) : (
        <ProjectViz name={preview.viz} />
      )}
    </div>
  )
}

/** One frame for every project: a dark screen with its address bar, looping in sync while visible. */
export function ProjectPreview({
  preview,
  name,
  className,
}: {
  preview: Preview
  name: string
  className?: string
}) {
  const ref = useRef<HTMLDivElement>(null)
  useSyncedLoops(ref)

  if (preview.kind === 'site' && preview.device === 'laptop') {
    return (
      <div ref={ref} data-preview className={className}>
        <Laptop3D>
          <Screen preview={preview} name={name} />
        </Laptop3D>
      </div>
    )
  }

  return (
    <div ref={ref} data-preview className={cn('overflow-hidden rounded-xl bg-screen ring-1 ring-ink/10', className)}>
      <AddressBar label={preview.label} />
      <Screen preview={preview} name={name} />
    </div>
  )
}
