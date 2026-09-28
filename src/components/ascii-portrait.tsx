import type { StudioInput } from 'asciify-engine/studio'
import { useEffect, useRef, useState } from 'react'

import { cn } from '../lib/utils'

// Columns across the portrait: the density shown on first load, before adaptive mode kicked in.
const COLUMNS = 140

const cellSizeFor = (width: number) => Math.min(6, Math.max(3, Math.round(width / COLUMNS)))
const cellsFor = (width: number, height: number, cell: number) =>
  Math.ceil(Math.ceil(width / cell) * Math.ceil(height / cell) * 1.05)

type Studio = Awaited<ReturnType<(typeof import('asciify-engine/studio'))['mountStudio']>>

// Exported from the asciify.org studio editor. Only the backdrop differs: transparent instead of
// solid #080808, so the hero's own background and grid show through with no visible box.
const SETTINGS: StudioInput = {
  version: 1,
  aspectRatio: 'original',
  style: 'dots',
  cellSize: 6,
  charset: ' .:-=+*#%@',
  colorMode: 'accent',
  ink: '#ff0000',
  crop: { x: 0.5, y: 0.5, zoom: 1, rotation: 0 },
  backdrop: { mode: 'transparent', color: '#080808', color2: '#393323', blur: 12, opacity: 1 },
  color: {
    brightness: 0,
    contrast: 1,
    saturation: 1,
    grayscale: 0,
    tint: '#e8b900',
    amount: 0,
    blend: 'source-over',
  },
  dither: {
    algorithm: 'floyd-steinberg',
    palette: 'newsprint',
    colors: ['#080808', '#e8b900'],
    amount: 1,
    scale: 2,
    threshold: 0.5,
    motion: 'none',
    speed: 1,
  },
  mask: { enabled: false, invert: false, shapes: [] },
  lights: [],
  effects: {
    bloom: 0,
    characterBloom: 0,
    grain: 0,
    dust: 0,
    scanlines: 0,
    crt: 0,
    prism: 0,
    vignette: 0,
    glitch: 0,
    pixelate: 0,
    blur: 0,
    blurType: 'gaussian',
    angle: 0,
    focus: 0.5,
    halftone: 0,
  },
  motion: { type: 'caustics', speed: 1 },
  hover: { effect: 'trail', strength: 0.55, radius: 0.2, edgeSafe: false },
}

/**
 * Red dot portrait rendered by asciify-engine's studio (caustics motion, pointer trail). The
 * engine is imported lazily so it never delays first paint, and it sleeps on its own when the
 * canvas is off screen or the tab is hidden.
 */
export function AsciiPortrait({ src, alt, className }: { src: string; alt: string; className?: string }) {
  const wrapRef = useRef<HTMLDivElement>(null)
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const [ready, setReady] = useState(false)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    if (!wrap || !canvas) return

    const controller = new AbortController()
    let studio: Studio | null = null
    let ro: ResizeObserver | null = null
    let disposed = false

    // Backing store at device resolution (capped at 2x) with the same logical cell count, and
    // the cell size scaled to keep the same dot density at every width (about 140 columns).
    let cellSize = 0
    const fit = (instance: Studio) => {
      const { width, height } = wrap.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      instance.resize(Math.max(1, Math.round(width * dpr)), Math.max(1, Math.round(height * dpr)), dpr)
      const next = cellSizeFor(width)
      if (next !== cellSize) {
        cellSize = next
        instance.update({ ...SETTINGS, cellSize })
      }
      // Budget exactly what this grid needs, so no dot ever gets merged into a bigger one.
      instance.setBudget(cellsFor(width, height, cellSize))
    }

    import('asciify-engine/studio')
      .then(async ({ mountStudio }) => {
        if (disposed) return
        const { width, height } = wrap.getBoundingClientRect()
        const cell = cellSizeFor(width)
        const instance = await mountStudio(canvas, src, {
          settings: { ...SETTINGS, cellSize: cell },
          width: Math.max(1, Math.round(width)),
          height: Math.max(1, Math.round(height)),
          maxCells: cellsFor(width, height, cell),
          // Adaptive mode shrinks the cell budget whenever frames run long, which is what made the
          // dots grow after a few seconds. Keep density fixed and run ambient motion at 24fps
          // instead; pointer interaction still renders every frame.
          adaptive: false,
          fps: 24,
          signal: controller.signal,
        })
        if (disposed) {
          instance.destroy()
          return
        }
        studio = instance
        cellSize = cell
        fit(instance)
        ro = new ResizeObserver(() => fit(instance))
        ro.observe(wrap)
        setReady(true)
      })
      .catch(() => {
        /* aborted on unmount, or the engine could not start: the hero simply shows no portrait */
      })

    return () => {
      disposed = true
      controller.abort()
      ro?.disconnect()
      studio?.destroy()
    }
  }, [src])

  return (
    <div ref={wrapRef} role="img" aria-label={alt} className={cn('relative', className)}>
      <canvas
        ref={canvasRef}
        aria-hidden
        className={cn(
          'block h-full w-full transition-opacity duration-700',
          ready ? 'opacity-100' : 'opacity-0',
        )}
      />
    </div>
  )
}
