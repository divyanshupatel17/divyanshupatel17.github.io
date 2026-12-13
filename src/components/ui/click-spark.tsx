import { useEffect, useRef } from 'react'

type Spark = { x: number; y: number; angle: number; start: number }

/**
 * Red sparks that burst out from every click or tap (React Bits ClickSpark, trimmed). One fixed,
 * viewport sized canvas that only animates while sparks are alive; off for reduced motion.
 */
export function ClickSpark({
  color = '#d7261e',
  size = 11,
  radius = 24,
  count = 9,
  duration = 420,
}: {
  color?: string
  size?: number
  radius?: number
  count?: number
  duration?: number
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return

    let sparks: Spark[] = []
    let frame = 0

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.round(window.innerWidth * dpr)
      canvas.height = Math.round(window.innerHeight * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }

    const draw = (now: number) => {
      ctx.clearRect(0, 0, window.innerWidth, window.innerHeight)
      ctx.strokeStyle = color
      ctx.lineWidth = 2
      ctx.lineCap = 'round'
      sparks = sparks.filter((s) => {
        const t = (now - s.start) / duration
        if (t >= 1) return false
        const eased = Math.max(0, t) * (2 - Math.max(0, t))
        const d = eased * radius
        const len = size * (1 - eased)
        const cos = Math.cos(s.angle)
        const sin = Math.sin(s.angle)
        ctx.beginPath()
        ctx.moveTo(s.x + d * cos, s.y + d * sin)
        ctx.lineTo(s.x + (d + len) * cos, s.y + (d + len) * sin)
        ctx.stroke()
        return true
      })
      frame = sparks.length ? requestAnimationFrame(draw) : 0
    }

    const onDown = (e: PointerEvent) => {
      if (e.button !== 0) return
      const start = performance.now()
      for (let i = 0; i < count; i++) {
        sparks.push({ x: e.clientX, y: e.clientY, angle: (2 * Math.PI * i) / count, start })
      }
      if (!frame) frame = requestAnimationFrame(draw)
    }

    resize()
    window.addEventListener('resize', resize)
    window.addEventListener('pointerdown', onDown, { passive: true })
    return () => {
      window.removeEventListener('resize', resize)
      window.removeEventListener('pointerdown', onDown)
      cancelAnimationFrame(frame)
    }
  }, [color, size, radius, count, duration])

  return (
    <canvas
      ref={canvasRef}
      aria-hidden
      className="pointer-events-none fixed inset-0 z-[999] block h-screen w-screen"
    />
  )
}
