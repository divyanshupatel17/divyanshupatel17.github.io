import {
  motion,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from 'motion/react'
import { useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'

/*
 * A MacBook style laptop built from CSS 3D planes, no WebGL. Sizes are in container query units
 * (cqw) so the whole model scales with its column. As the card scrolls into view the lid opens
 * and the body turns from 45 degrees (facing right) to facing front. Visitors can also grab it
 * and spin it a full turn left or right; the camera angle itself stays fixed.
 */

const LID_W = 80 // cqw, lid and body share one footprint like the real thing
const LID_H = LID_W * (10 / 16) + 1.6 // a 16:10 screen plus a thin bezel
const BASE_D = LID_H * 1.04
const EDGE = 1.3 // front edge thickness
const LID_T = 0.55 // lid thickness
const DECK_R: [number, number, number, number] = [0.7, 0.7, 2.2, 2.2]
const LID_R: [number, number, number, number] = [1.5, 1.5, 0.4, 0.4]
const ELEVATION = -12 // camera looks slightly down onto the deck
const HINGE_Y = 6 + LID_H // from the top of the stage
const DEG_PER_PX = 0.45

const clamp = (v: number, lo: number, hi: number) => Math.min(hi, Math.max(lo, v))

// Silver aluminium, cool and neutral.
const ALU_TOP = 'linear-gradient(180deg, #cfd1d4 0%, #e1e2e5 18%, #e6e7ea 100%)'
const ALU_BACK = 'linear-gradient(160deg, #e4e5e8, #c8cacd)'

// Keyboard rows as relative key widths. Row 0 is the short function row.
const ROWS: number[][] = [
  Array(14).fill(1),
  [...Array(13).fill(1), 1.5],
  [1.5, ...Array(13).fill(1)],
  [1.8, ...Array(11).fill(1), 1.7],
  [2.3, ...Array(10).fill(1), 2.2],
  [1, 1, 1, 1.25, 5.1, 1.25, 1, 1, 1, 1],
]

function Keyboard() {
  return (
    <div className="flex h-full flex-col gap-[0.32cqw] rounded-[0.5cqw] bg-[#2a2b2d] p-[0.45cqw]">
      {ROWS.map((row, r) => (
        <div key={r} className="flex gap-[0.32cqw]" style={{ flex: r === 0 ? 0.6 : 1 }}>
          {row.map((w, k) => (
            <span
              key={k}
              className="rounded-[0.28cqw] bg-[#0c0c0d] shadow-[inset_0_0.08cqw_0_rgba(255,255,255,0.08)]"
              style={{ flex: w }}
            />
          ))}
        </div>
      ))}
    </div>
  )
}

/** Postmochi's official app icon and wordmark, on the back of the lid like a laptop logo. */
function LidLogo() {
  return (
    <div className="flex flex-col items-center gap-[1.4cqw]">
      <img src="/brand/postmochi-app-icon.svg" alt="" draggable={false} style={{ width: '9cqw', borderRadius: '2.2cqw' }} />
      <img src="/brand/postmochi-wordmark.svg" alt="" draggable={false} style={{ width: '20cqw' }} />
    </div>
  )
}

const grille: CSSProperties = {
  backgroundImage: 'radial-gradient(circle, #6d6f73 0.13cqw, transparent 0.15cqw)',
  backgroundSize: '0.62cqw 0.62cqw',
}

type Radii = [number, number, number, number] // top left, top right, bottom right, bottom left

/** Points round a rounded rectangle, clockwise from the end of the top left corner. */
function outline(w: number, h: number, [tl, tr, br, bl]: Radii, steps = 8) {
  const pts: [number, number][] = []
  const arc = (cx: number, cy: number, r: number, from: number) => {
    for (let i = 0; i <= steps; i++) {
      const a = ((from + (90 * i) / steps) * Math.PI) / 180
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)])
    }
  }
  arc(w - tr, tr, tr, -90)
  arc(w - br, h - br, br, 0)
  arc(bl, h - bl, bl, 90)
  arc(tl, tl, tl, 180)
  return pts
}

/**
 * The rim of a rounded slab: short strips laid along the outline and folded out of the plane, so
 * the corners curve instead of meeting as a box. Each strip is shaded by which way it faces.
 */
function EdgeBand({
  w,
  h,
  radii,
  depth,
  centered = false,
  light,
  dark,
  notch = false,
}: {
  w: number
  h: number
  radii: Radii
  depth: number
  centered?: boolean
  light: [number, number, number]
  dark: [number, number, number]
  notch?: boolean
}) {
  const pts = outline(w, h, radii)
  return (
    <>
      {pts.map(([x0, y0], i) => {
        const [x1, y1] = pts[(i + 1) % pts.length]
        const dx = x1 - x0
        const dy = y1 - y0
        const len = Math.hypot(dx, dy)
        if (len < 0.01) return null
        // Outward normal; strips facing the viewer (+y on the deck) catch the most light.
        const t = (dx / len + 1) / 2
        const mix = (k: number) => Math.round(dark[k] + (light[k] - dark[k]) * (1 - t))
        const c = `rgb(${mix(0)}, ${mix(1)}, ${mix(2)})`
        const front = notch && Math.abs(dy) < 0.01 && dx < 0 && len > w / 2
        return (
          <div
            key={i}
            className="absolute"
            style={{
              left: `${x0}cqw`,
              top: `${y0}cqw`,
              width: `${len + 0.04}cqw`,
              height: `${depth}cqw`,
              transformOrigin: '0 0',
              transform: `rotate(${Math.atan2(dy, dx)}rad) rotateX(-90deg)${centered ? ` translateY(${-depth / 2}cqw)` : ''}`,
              background: `linear-gradient(${c}, rgb(${dark.join(',')}))`,
            }}
          >
            {front && (
              <span className="absolute left-1/2 top-0 h-[55%] w-[11%] -translate-x-1/2 rounded-b-[0.8cqw] bg-[#9c9ea2]" />
            )}
          </div>
        )
      })}
    </>
  )
}

export function Laptop3D({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)
  const reduce = useReducedMotion()
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'center 48%'] })
  const progress = useSpring(scrollYProgress, { stiffness: 60, damping: 20, mass: 0.8 })

  const scrollYaw = useTransform(progress, [0, 1], reduce ? [0, 0] : [45, 0])
  // 0 is upright; leaning back by the camera elevation makes the screen face the viewer squarely.
  const lid = useTransform(progress, [0, 0.85], reduce ? [-ELEVATION, -ELEVATION] : [-75, -ELEVATION])

  // Drag rotation lives on top of the scroll pose; springs give it weight and a soft stop.
  const dragYawTarget = useMotionValue(0)
  const dragYaw = useSpring(dragYawTarget, { stiffness: 70, damping: 18, mass: 0.9 })
  const yaw = useTransform(() => scrollYaw.get() + dragYaw.get())

  const body = useMotionTemplate`rotateX(${ELEVATION}deg) rotateY(${yaw}deg)`
  const hinge = useMotionTemplate`rotateX(${lid}deg)`

  const drag = useRef<{ x: number; yaw: number; vx: number; t: number } | null>(null)

  const onPointerDown = (e: PointerEvent<HTMLDivElement>) => {
    if (e.button !== 0) return
    e.currentTarget.setPointerCapture(e.pointerId)
    drag.current = { x: e.clientX, yaw: dragYawTarget.get(), vx: 0, t: performance.now() }
  }

  const onPointerMove = (e: PointerEvent<HTMLDivElement>) => {
    const d = drag.current
    if (!d) return
    const now = performance.now()
    const next = d.yaw + (e.clientX - d.x) * DEG_PER_PX
    d.vx = (next - dragYawTarget.get()) / Math.max(1, now - d.t)
    d.t = now
    dragYawTarget.set(next)
  }

  const onPointerUp = () => {
    const d = drag.current
    drag.current = null
    // A flick keeps spinning a little in the same direction.
    if (d && performance.now() - d.t < 80) dragYawTarget.set(dragYawTarget.get() + clamp(d.vx * 260, -180, 180))
  }

  const reset = () => {
    // Back to the nearest whole turn facing front, so it never unwinds several spins.
    dragYawTarget.set(Math.round(dragYawTarget.get() / 360) * 360)
  }

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    const step = { ArrowLeft: -20, ArrowRight: 20 }[e.key]
    if (step) {
      e.preventDefault()
      dragYawTarget.set(dragYawTarget.get() + step)
    } else if (e.key === 'Home' || e.key === 'Escape') {
      reset()
    }
  }

  const plane = 'absolute [transform-style:preserve-3d]'

  return (
    <div
      ref={ref}
      role="img"
      aria-label="Postmochi website on a laptop"
      tabIndex={0}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={onPointerUp}
      onPointerCancel={onPointerUp}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
      onDragStart={(e) => e.preventDefault()}
      className="relative w-full cursor-grab select-none outline-none [container-type:inline-size] [touch-action:pan-y] active:cursor-grabbing focus-visible:ring-2 focus-visible:ring-red/60 rounded-xl"
      style={{ aspectRatio: `100 / ${HINGE_Y + 14}`, perspective: '2400px' }}
    >
      <motion.div
        className={plane}
        style={{ left: '50%', top: `${HINGE_Y}cqw`, width: 0, height: 0, transform: body, willChange: 'transform' }}
      >
        {/* Deck: a horizontal plane reaching toward the viewer from the hinge. */}
        <div
          className={plane}
          style={{
            left: `${-LID_W / 2}cqw`,
            top: 0,
            width: `${LID_W}cqw`,
            height: `${BASE_D}cqw`,
            transformOrigin: 'top center',
            transform: 'rotateX(90deg)',
            background: ALU_TOP,
            borderRadius: DECK_R.map((r) => `${r}cqw`).join(' '),
          }}
        >
          {/* Speaker grilles either side of the keyboard. */}
          <div className="absolute" style={{ ...grille, left: '2.6%', width: '6.2%', top: '5%', height: '41%' }} />
          <div className="absolute" style={{ ...grille, right: '2.6%', width: '6.2%', top: '5%', height: '41%' }} />
          <div className="absolute" style={{ left: '10.4%', right: '10.4%', top: '5%', height: '41%' }}>
            <Keyboard />
          </div>
          {/* Trackpad */}
          <div
            className="absolute left-1/2 -translate-x-1/2 rounded-[1cqw] shadow-[inset_0_0_0_0.1cqw_rgba(0,0,0,0.08)]"
            style={{ top: '51%', width: '45%', height: '42%', background: 'linear-gradient(180deg, #dcdde0, #e3e4e7)' }}
          />
          {/* Rim of the body, curving round the corners, with the thumb cut out at the front. */}
          <EdgeBand w={LID_W} h={BASE_D} radii={DECK_R} depth={EDGE} light={[198, 200, 203]} dark={[150, 152, 156]} notch />
        </div>

        {/* Lid, hinged at its bottom edge. Front is the display, back is the aluminium shell. */}
        <motion.div
          className={plane}
          style={{
            left: `${-LID_W / 2}cqw`,
            bottom: 0,
            width: `${LID_W}cqw`,
            height: `${LID_H}cqw`,
            transformOrigin: 'bottom center',
            transform: hinge,
          }}
        >
          <div
            className="absolute inset-0 bg-[#060606] [backface-visibility:hidden]"
            style={{
              transform: `translateZ(${LID_T / 2}cqw)`,
              borderRadius: LID_R.map((r) => `${r}cqw`).join(' '),
              padding: '0.8cqw 0.8cqw 0.8cqw',
              boxShadow: 'inset 0 0 0 0.16cqw #2b2c2e',
            }}
          >
            <div className="relative h-full overflow-hidden rounded-[0.9cqw] rounded-b-[0.15cqw] bg-screen">
              {/* Camera notch, part of the top bezel. */}
              <span
                aria-hidden
                className="absolute left-1/2 top-0 z-10 flex -translate-x-1/2 items-center justify-center bg-[#060606]"
                style={{ width: '13%', height: '3.6%', borderRadius: '0 0 0.9cqw 0.9cqw' }}
              >
                <span className="h-[0.55cqw] w-[0.55cqw] rounded-full bg-[#16202c] ring-1 ring-white/10" />
              </span>
              {children}
            </div>
          </div>
          <div
            className="absolute inset-0 grid place-items-center [backface-visibility:hidden]"
            style={{
              transform: `rotateY(180deg) translateZ(${LID_T / 2}cqw)`,
              background: ALU_BACK,
              borderRadius: LID_R.map((r) => `${r}cqw`).join(' '),
            }}
          >
            <LidLogo />
          </div>
          {/* Rim of the lid, centred on its thickness so it holds up side on. */}
          <EdgeBand w={LID_W} h={LID_H} radii={LID_R} depth={LID_T} centered light={[206, 208, 211]} dark={[168, 170, 174]} />
          {/* Hinge: a dark band where the lid meets the body. */}
          <div
            className="absolute left-[6%] right-[6%] bottom-0"
            style={{ height: '1.2cqw', transform: 'translateY(100%)', background: 'linear-gradient(180deg, #1a1a1b, #3a3b3d)', borderRadius: '0 0 0.6cqw 0.6cqw' }}
          />
        </motion.div>
      </motion.div>
    </div>
  )
}
